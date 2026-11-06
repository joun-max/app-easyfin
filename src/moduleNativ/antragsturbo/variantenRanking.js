// ─────────────────────────────────────────────────────────────────────────────
// Varianten-Ranking — „die Varianten-Fälle müssen aus dem gesamten Wissen von
// Bibi und den aktuellen Konditionen aus EP2 (und Prohyp) ermittelt werden"
// (Martin 06.09.2026).
//
// Ordnet die im Dry-run gebauten Varianten nach Erfolgsaussicht und wählt die
// Top-N für die Persistenz. Signale, deterministisch und in `begruendung`
// nachlesbar:
//   1. Bank-Machbarkeit (bankMachbarkeit.js) — K.O.-gesperrte und rote Banken
//      werden AUSGESCHLOSSEN, nie als „Scheinvariante" angelegt.
//   2. Aktuelle Kondition: Bank hat ein Angebot in der EP2-Ergebnisliste
//      (case.ep2Angebote), bei easyfin.io (case.easyfinAngebote) oder Prohyp
//      → Bonus; innerhalb gleicher Punkte gewinnt der günstigere Effektivzins.
//   3. Wissenstiefe: Anzahl bewerteter Annahme-Regeln (belegtes Bibi-Wissen).
//   4. Gelbe Banken ohne jede Regel und ohne Angebot sind unbelegt → Malus.
//
// Prohyp: Es gibt (noch) keine Prohyp-Angebotsschnittstelle. Signale mit
// quelle 'prohyp' werden bereits berücksichtigt, sobald ein Importweg sie in
// case.easyfinAngebote (quelle:'prohyp') ablegt — kein Codeeingriff nötig.
//
// Reine Logik: kein Netz, kein mongoose, kein React, alias-frei.
// ─────────────────────────────────────────────────────────────────────────────

export const RANKING_BONUS = {
  angebot: 30, // Bank hat eine aktuelle Kondition (EP2/easyfin/Prohyp)
  regelJe: 1.5, // je bewerteter Annahme-Regel
  regelMax: 15, // Deckel Wissenstiefe
  gruen: 10, // Ampel grün
  ohneWissenOhneAngebot: -40 // gelb ohne Regel und ohne Angebot: unbelegt
};

/**
 * @param {Array<{bankId:string, bankName:string, variantHash:string}>} varianten
 * @param {Map<string, object>} machbarkeit  variantHash → BankMachbarkeit
 * @param {Map<string, {quelle:string, effektivzins?:number, sollzins?:number}>} konditionen  normalisierter Anbietername ODER bankId → Signal
 * @param {{deckel:number, bankNorm?: (bankName:string)=>string}} opts
 */
export function rankeVarianten(varianten, machbarkeit, konditionen, opts) {
  const ausgeschlossen = [];
  const bewertet = [];
  const norm = typeof opts?.bankNorm === 'function' ? opts.bankNorm : (s) => String(s ?? '');

  for (const v of varianten ?? []) {
    const m = machbarkeit?.get?.(v.variantHash);
    const k = konditionen?.get?.(v.bankId) ?? konditionen?.get?.(norm(v.bankName));
    if (m?.koGesperrt) {
      ausgeschlossen.push({
        bankId: v.bankId,
        bankName: v.bankName,
        grund: `K.O.: ${(m.koKriterien ?? []).map((x) => x.kriterium).join(', ') || 'Ausschlusskriterium'}`
      });
      continue;
    }
    if (m?.ampel === 'rot') {
      ausgeschlossen.push({
        bankId: v.bankId,
        bankName: v.bankName,
        grund: 'Machbarkeit rot (Regulatorik/Regeln)'
      });
      continue;
    }
    const score = Number.isFinite(m?.machbarkeitScore) ? m.machbarkeitScore : 50;
    const regelAnzahl = Number(m?.regelAnzahl ?? 0);
    let punkte = score;
    const gruende = [`Machbarkeit ${score}${m ? ` (${m.ampel})` : ' (ohne Bewertung)'}`];
    if (k) {
      punkte += RANKING_BONUS.angebot;
      gruende.push(
        `Angebot ${k.quelle}${
          Number.isFinite(k.effektivzins) ? ` ${Number(k.effektivzins).toFixed(2)} % eff.` : ''
        }`
      );
    }
    if (regelAnzahl > 0) {
      punkte += Math.min(RANKING_BONUS.regelMax, regelAnzahl * RANKING_BONUS.regelJe);
      gruende.push(`${regelAnzahl} Bibi-Regel(n) bewertet`);
    }
    if (m?.ampel === 'gruen') punkte += RANKING_BONUS.gruen;
    if (!k && regelAnzahl === 0) {
      punkte += RANKING_BONUS.ohneWissenOhneAngebot;
      gruende.push('kein Bibi-Wissen, kein Angebot — unbelegt');
    }
    bewertet.push({
      variante: v,
      punkte: Math.round(punkte * 10) / 10,
      begruendung: gruende.join(' · '),
      kondition: k ?? undefined,
      zins: Number.isFinite(k?.effektivzins)
        ? k.effektivzins
        : Number.isFinite(k?.sollzins)
          ? k.sollzins
          : 99
    });
  }

  bewertet.sort(
    (a, b) =>
      b.punkte - a.punkte ||
      a.zins - b.zins ||
      String(a.variante.bankName).localeCompare(String(b.variante.bankName), 'de')
  );
  const deckel = Math.max(1, Number(opts?.deckel) || 1);
  const ausgewaehlt = bewertet.slice(0, deckel).map((b, i) => ({
    ...b.variante,
    ranking: { rang: i + 1, punkte: b.punkte, begruendung: b.begruendung, kondition: b.kondition }
  }));

  return { ausgewaehlt, ausgeschlossen, abgeschnitten: Math.max(0, bewertet.length - deckel) };
}

/**
 * Konditions-Signale aus den zwischengespeicherten Angeboten des Vorgangs je
 * normalisiertem Anbietername. Tolerant gegenüber Shape-Varianten — Zinsfelder
 * aus dem Ergebnis oder dessen erstem Darlehensbaustein; günstigster
 * Effektivzins je Anbieter gewinnt.
 *
 * @param {unknown[]} ep2Angebote      case.ep2Angebote (Ermittlungen mit ergebnisse[].anbieter[])
 * @param {unknown[]} easyfinAngebote  case.easyfinAngebote (auch quelle:'prohyp')
 * @param {(name:string)=>string} normalisiere
 */
export function konditionenAusAngeboten(ep2Angebote, easyfinAngebote, normalisiere) {
  const out = new Map();
  const zahl = (v) => {
    const n = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);

    return Number.isFinite(n) && n > 0 && n < 30 ? n : undefined;
  };
  const merke = (name, sig) => {
    const k = normalisiere(String(name ?? ''));
    if (!k) return;
    const alt = out.get(k);
    if (!alt || (sig.effektivzins ?? 99) < (alt.effektivzins ?? 99)) out.set(k, sig);
  };
  const zinsAus = (o) => {
    const d0 = (Array.isArray(o?.darlehen) ? o.darlehen[0] : undefined) ?? {};

    return {
      effektivzins: zahl(
        o?.effektivzins ??
          o?.effektivZins ??
          o?.effektivzinsProzent ??
          d0?.effektivzins ??
          d0?.effektivZins
      ),
      sollzins: zahl(o?.sollzins ?? o?.sollZins ?? o?.nominalzins ?? d0?.sollzins ?? d0?.sollZins)
    };
  };
  for (const eintrag of Array.isArray(ep2Angebote) ? ep2Angebote : []) {
    for (const erg of Array.isArray(eintrag?.ergebnisse) ? eintrag.ergebnisse : []) {
      const z = zinsAus(erg);
      for (const a of Array.isArray(erg?.anbieter) ? erg.anbieter : []) {
        merke(a, {
          quelle: 'ep2',
          ...z,
          produktName: typeof erg?.produktName === 'string' ? erg.produktName : undefined
        });
      }
    }
  }
  for (const o of Array.isArray(easyfinAngebote) ? easyfinAngebote : []) {
    const pa = o?.produktAnbieter ?? {};
    const dg = o?.darlehensgeber ?? {};
    const name = String(
      o?.anbieter ??
        o?.bank ??
        o?.bankName ??
        o?.institut ??
        pa?.name ??
        dg?.name ??
        o?.gesellschaft ??
        ''
    );
    if (name) merke(name, { quelle: String(o?.quelle ?? 'easyfin'), ...zinsAus(o) });
  }

  return out;
}

/**
 * Kandidaten so ordnen, dass der Evaluations-Deckel die wissensreichen Banken
 * sicher erreicht: Banken mit Angebot → Banken mit Annahme-Regeln (viele zuerst)
 * → Rest. Stabil, damit variantHash/aenderungen reproduzierbar bleiben.
 */
export function ordneKandidaten(kandidaten, regelnProBank, konditionen, normalisiere) {
  const gewicht = (k) => {
    const id = String(k?._id ?? '');
    const hatAngebot =
      konditionen?.has?.(normalisiere(String(k?.name ?? ''))) || konditionen?.has?.(id);
    const regeln = (regelnProBank?.[id] ?? []).filter((r) => r?.regelKlasse === 'annahme').length;

    return (hatAngebot ? 1_000_000 : 0) + regeln;
  };

  return (kandidaten ?? [])
    .map((k, i) => ({ k, i, g: gewicht(k) }))
    .sort((a, b) => b.g - a.g || a.i - b.i)
    .map((x) => x.k);
}
