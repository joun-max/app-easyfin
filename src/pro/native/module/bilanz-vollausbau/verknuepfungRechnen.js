// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · m:n-Verknüpfung Darlehen ↔ Grundschuld, Auto-Match,
// Verknüpfungskonflikte, Zusatzsicherheiten und die vollständige
// Konflikt-Kaskade K1–K5 (Original Z. 19877–19991 und 20120–20194).
// Reine Funktionen — die Tabelle liegt in proAnalyse.darlehenGrundschuld.
// ─────────────────────────────────────────────────────────────────────────────
import { MATCH_PUNKTE } from './bilanzKonstanten';
import { zahl } from './bilanzRechnenVoll';

const gleich = (a, b) => String(a) === String(b);
const klein = (s) =>
  String(s ?? '')
    .toLowerCase()
    .trim();

// ── m:n-Helfer (Original Z. 19876–19891) ────────────────────────────────────
export function getGrundschuldenForDarlehen(paare, grundschulden, darlehenId) {
  const ids = (paare || [])
    .filter((p) => gleich(p?.darlehenId, darlehenId))
    .map((p) => String(p?.grundschuldId));
  return (grundschulden || []).filter((gs) => ids.includes(String(gs?.id)));
}

export function getDarlehenForGrundschuld(paare, immoDarlehen, grundschuldId) {
  const ids = (paare || [])
    .filter((p) => gleich(p?.grundschuldId, grundschuldId))
    .map((p) => String(p?.darlehenId));
  return (immoDarlehen || []).filter((d) => ids.includes(String(d?.id)));
}

/**
 * Dublettenfreies Anlegen — gibt IMMER ein neues Array zurück (React-tauglich).
 * `meta` (optional, seit 01.10.2026): { quelle, belegt, seit } — woher die
 * Verknüpfung stammt (Zweckerklärung, Sicherheitenliste, manuell, Auto-Match)
 * und ob sie dokumentarisch belegt ist. Wird im Hover der Grundschuldkarte
 * gezeigt (Martin: „beim Hovern … muss erläutert werden wie das jeweilige
 * darlehen mit der Grundschuld verknüpft ist").
 */
export function linkDarlehenGrundschuld(paare, darlehenId, grundschuldId, meta) {
  const vorhanden = (paare || []).some(
    (p) => gleich(p?.darlehenId, darlehenId) && gleich(p?.grundschuldId, grundschuldId)
  );
  if (vorhanden) return [...(paare || [])];
  const eintrag = { darlehenId, grundschuldId };
  if (meta && typeof meta === 'object') {
    if (meta.quelle) eintrag.quelle = String(meta.quelle);
    if (meta.belegt !== undefined) eintrag.belegt = !!meta.belegt;
    eintrag.seit = meta.seit || new Date().toISOString().slice(0, 10);
  }
  return [...(paare || []), eintrag];
}

/** Verknüpfungseintrag (mit Meta) zu einem Paar — für Hover/Erläuterung. */
export function verknuepfungVon(paare, darlehenId, grundschuldId) {
  return (
    (paare || []).find(
      (p) => gleich(p?.darlehenId, darlehenId) && gleich(p?.grundschuldId, grundschuldId)
    ) || null
  );
}

export function unlinkDarlehenGrundschuld(paare, darlehenId, grundschuldId) {
  return (paare || []).filter(
    (p) => !(gleich(p?.darlehenId, darlehenId) && gleich(p?.grundschuldId, grundschuldId))
  );
}

/** Verwaiste Paare entfernen (removeGrundschuld-Nachlauf). */
export function bereinigeVerknuepfungen(paare, immoDarlehen, grundschulden) {
  const dIds = (immoDarlehen || []).map((d) => String(d?.id));
  const gIds = (grundschulden || []).map((g) => String(g?.id));
  return (paare || []).filter(
    (p) => dIds.includes(String(p?.darlehenId)) && gIds.includes(String(p?.grundschuldId))
  );
}

// ── Auto-Match-Heuristik (Original Z. 19906–19950) ──────────────────────────
// Gleiche Immobilie ist Pflichtkriterium (+40); identischer Gläubiger +40,
// Namens-Teilstring +25; Betragsverhältnis 0,95–1,15 +20 · 0,85–1,30 +10 ·
// < 0,85 −10. Ab Score 50 wird ein Vorschlag ausgegeben, absteigend sortiert.
export function autoMatchVorschlaege(immoDarlehen, grundschulden, paare) {
  const vorschlaege = [];
  (immoDarlehen || []).forEach((d) => {
    if (getGrundschuldenForDarlehen(paare, grundschulden, d?.id).length > 0) return;

    (grundschulden || []).forEach((gs) => {
      if (getDarlehenForGrundschuld(paare, immoDarlehen, gs?.id).length > 0) return;

      let score = 0;
      const gruende = [];

      const sameImmo = gs?.immoId && d?.immoId && gleich(gs.immoId, d.immoId);
      if (!sameImmo) return; // ohne gleiche Immobilie kein Match
      score += MATCH_PUNKTE.gleicheImmobilie;
      gruende.push('Gleiche Immobilie');

      const dGeber = klein(d?.geber);
      const gsName = klein(gs?.glaeubigerName);
      if (dGeber && gsName) {
        if (dGeber === gsName) {
          score += MATCH_PUNKTE.identischerGlaeubiger;
          gruende.push('Identischer Gläubiger');
        } else if (dGeber.includes(gsName) || gsName.includes(dGeber)) {
          score += MATCH_PUNKTE.aehnlicherGlaeubiger;
          gruende.push('Ähnlicher Gläubigername');
        }
      }

      const dBetrag = zahl(d?.darlehensbetrag);
      const gsBetrag = zahl(gs?.betrag);
      if (dBetrag > 0 && gsBetrag > 0) {
        const ratio = gsBetrag / dBetrag;
        const pct = Math.round(ratio * 100);
        if (ratio >= 0.95 && ratio <= 1.15) {
          score += MATCH_PUNKTE.betragPasst;
          gruende.push(`Betrag passt (GS ${pct}% des Darlehens)`);
        } else if (ratio >= 0.85 && ratio <= 1.3) {
          score += MATCH_PUNKTE.betragPlausibel;
          gruende.push(`Betrag plausibel (GS ${pct}%)`);
        } else if (ratio < 0.85) {
          score += MATCH_PUNKTE.betragZuKlein;
          gruende.push(`⚠ GS deutlich kleiner als Darlehen (${pct}%)`);
        }
      }

      if (score >= MATCH_PUNKTE.schwelle)
        vorschlaege.push({ darlehenId: d?.id, grundschuldId: gs?.id, score, gruende });
    });
  });
  return vorschlaege.sort((a, b) => b.score - a.score);
}

// ── Verknüpfungs-Konflikte und -Hinweise (Original Z. 19953–19991) ───────────
//
// ÜBERARBEITET 01.10.2026 (Martin, Fall 102398: „41 Unstimmigkeiten — wie lösen
// wir die auf?"): Die alte Prüfung verglich JEDE Grundschuld einzeln mit dem
// Darlehen und meldete jede objektfremde Grundschuld als Konflikt. Bei
// Gesamtbesicherung (Sparkasse Karlsruhe: ein Darlehen ↔ 9 Grundschulden auf
// mehreren Objekten, weite Zweckerklärung) ergab das 41 falsche Meldungen.
//
// Jetzt zwei Schweregrade:
//   schwere 'konflikt' — verwaiste Verknüpfung, Bankname passt nicht
//   schwere 'hinweis'  — Fremdobjekt-Sicherheit (je Darlehen EIN Hinweis),
//                        Blankoanteil (Σ ALLER verknüpften Grundschulden < 90 %
//                        des Darlehensbetrags — nicht mehr je Grundschuld)
export function findVerknuepfungsKonflikte(paare, immoDarlehen, grundschulden, immobilien) {
  const konflikte = [];
  const label = (id) => {
    const im = (immobilien || []).find((i) => gleich(i?.id, id));
    return (
      [[im?.str, im?.nr].filter(Boolean).join(' '), im?.ort].filter(Boolean).join(', ') ||
      String(id ?? '–')
    );
  };
  const euro = (n) => Math.round(zahl(n)).toLocaleString('de-DE') + ' €';
  const jeDarlehen = new Map(); // darlehenId → { d, gs: [] }

  (paare || []).forEach((p) => {
    const d = (immoDarlehen || []).find((x) => gleich(x?.id, p?.darlehenId));
    const gs = (grundschulden || []).find((x) => gleich(x?.id, p?.grundschuldId));
    if (!d || !gs) {
      konflikte.push({
        typ: 'orphan',
        schwere: 'konflikt',
        text: `Verwaiste Verknüpfung: ${p?.darlehenId} ↔ GS-${p?.grundschuldId} — ein Eintrag wurde gelöscht.`
      });
      return;
    }
    const dGeber = klein(d.geber);
    const gsName = klein(gs.glaeubigerName);
    if (dGeber && gsName && !dGeber.includes(gsName) && !gsName.includes(dGeber)) {
      konflikte.push({
        typ: 'unstimmig_bank',
        schwere: 'konflikt',
        darlehenId: d.id,
        grundschuldId: gs.id,
        text: `Bankname-Abweichung: Darlehen "${d.geber}" ↔ Grundschuld "${gs.glaeubigerName}". Treuhandkonstellation oder Erfassungsfehler?`
      });
    }
    if (!jeDarlehen.has(d.id)) jeDarlehen.set(d.id, { d, gs: [] });
    jeDarlehen.get(d.id).gs.push(gs);
  });

  jeDarlehen.forEach(({ d, gs }) => {
    const fremd = gs.filter((g) => g.immoId && d.immoId && !gleich(g.immoId, d.immoId));
    if (fremd.length) {
      const objekte = [...new Set(fremd.map((g) => label(g.immoId)))];
      konflikte.push({
        typ: 'fremdobjekt',
        schwere: 'hinweis',
        darlehenId: d.id,
        text: `Darlehen ${d.geber || '–'} · ${euro(d.darlehensbetrag)} (${label(d.immoId)}) ist zusätzlich über ${fremd.length} Grundschuld${fremd.length > 1 ? 'en' : ''} auf ${objekte.map((o) => `"${o}"`).join(', ')} gesichert (Gesamtbesicherung / Fremdobjekt-Sicherheit — bei Verkauf eines dieser Objekte Pfandfreigabe nötig).`
      });
    }
    const dBetrag = zahl(d.darlehensbetrag);
    const gsSumme = gs.reduce((sum, g) => sum + zahl(g.betrag), 0);
    if (dBetrag > 0 && gsSumme > 0 && gsSumme < dBetrag * 0.9) {
      konflikte.push({
        typ: 'blanko',
        schwere: 'hinweis',
        darlehenId: d.id,
        text: `Darlehen ${d.geber || '–'} · ${euro(dBetrag)}: verknüpfte Grundschulden decken nur ${euro(gsSumme)} (${Math.round((gsSumme / dBetrag) * 100)} %) — Blankoanteil ${euro(dBetrag - gsSumme)}. Weitere Grundschuld oder Zusatzsicherheit prüfen.`
      });
    }
  });

  return konflikte;
}

// ── Rang-Nachbarschaft (Original Z. 20044–20056) ────────────────────────────
export const eigenerRangVon = (gs) => parseInt(gs?.rang, 10) || 99;

export const getVorrangigeGS = (alle, immoId, rang) =>
  (alle || []).filter((g) => gleich(g?.immoId, immoId) && eigenerRangVon(g) < rang);

export const getNachrangigeGS = (alle, immoId, rang) =>
  (alle || []).filter((g) => gleich(g?.immoId, immoId) && eigenerRangVon(g) > rang);

// ── Zusatzsicherheiten (Original Z. 20120–20124) ────────────────────────────
// Port-Verbesserung: primär über glaeubigerId, Fallback auf den Klarnamen
// (das Original matcht ausschließlich über den tippfehleranfälligen Namen).
export function getZusatzSicherheiten(mietAbtretungen, kontoVerpfaendungen, gs) {
  const passt = (x) =>
    gleich(x?.immoId, gs?.immoId) &&
    (x?.glaeubigerId && gs?.glaeubigerId
      ? gleich(x.glaeubigerId, gs.glaeubigerId)
      : klein(x?.glaeubigerName) === klein(gs?.glaeubigerName));
  return {
    mietAbtretungen: (mietAbtretungen || []).filter(passt),
    kontoVerpfaendungen: (kontoVerpfaendungen || []).filter(passt)
  };
}

// ── Konflikt-Kaskade K1–K5 (Original Z. 20127–20194) ────────────────────────
export function ermittleVollstreckungsKonflikte(gs, kontext) {
  const { grundschulden, mietAbtretungen, kontoVerpfaendungen } = kontext || {};
  const konflikte = [];
  const rang = eigenerRangVon(gs);
  const nachrangige = getNachrangigeGS(grundschulden, gs?.immoId, rang);
  const zusatz = getZusatzSicherheiten(mietAbtretungen, kontoVerpfaendungen, gs);
  const meineMA = zusatz.mietAbtretungen;

  // K1: Mietabtretung kann durch Zwangsverwaltung verdrängt werden
  if (meineMA.length > 0 && nachrangige.length > 0) {
    konflikte.push({
      typ: 'zwangsverwaltung_verdraengt_mietabtretung',
      severity: 'warning',
      titel: 'Mietabtretung kann durch Zwangsverwaltung verdrängt werden',
      text: `Bei Mietabtretung über ${zahl(meineMA[0]?.monatsbetrag).toLocaleString('de-DE')} €/Monat: Wenn ein nachrangiger Gläubiger (${nachrangige.map((g) => g?.glaeubigerName || '–').join(', ')}) eine Zwangsverwaltung beantragt, fließen die Mieten ab Anordnung an den Verwalter (§ 152 ZVG) — nicht mehr direkt an den Gläubiger.`,
      norm: '§ 152 ZVG'
    });
  }

  // K2: Stille Mietabtretung — Anfechtungsrisiko in Insolvenz
  const stilleMA = meineMA.filter((m) => m?.typ === 'still' && !m?.angezeigtAm);
  if (stilleMA.length > 0) {
    konflikte.push({
      typ: 'stille_mietabtretung_insolvenz',
      severity: 'warning',
      titel: 'Stille Mietabtretung — Anfechtungsrisiko in Insolvenz',
      text: 'Eine stille Mietabtretung wurde dem Mieter nicht angezeigt. Im Insolvenzfall des Eigentümers kann der Insolvenzverwalter die Anfechtung versuchen oder die Mieten zur Masse ziehen. Empfehlung: Bei Krisensignalen offen anzeigen, bevor Insolvenz eröffnet wird.',
      norm: '§§ 130–132 InsO'
    });
  }

  // K3: Weite SZE bei Verkauf
  if (gs?.szTyp === 'weit') {
    konflikte.push({
      typ: 'weite_sze',
      severity: 'info',
      titel: 'Weite Sicherungszweckerklärung',
      text: 'Diese Grundschuld sichert "alle Forderungen aus der Geschäftsverbindung" — nicht nur das aktuelle Darlehen. Bei Verkauf der Immobilie muss die Bank ALLE offenen Forderungen freigeben oder eine konkrete Pfandfreigabeerklärung ausstellen. Bei Refinanzierung: Sicherungszweck-Eingrenzung verhandeln.',
      norm: 'BGH-Rspr. zur SZE'
    });
  }

  // K4: § 800 ZPO fehlt
  if (!gs?.par800) {
    konflikte.push({
      typ: 'kein_par800',
      severity: 'warning',
      titel: 'Keine Vollstreckungsunterwerfung nach § 800 ZPO',
      text: 'Ohne notarielle Unterwerfungsklausel hat dieser Gläubiger keinen sofort vollstreckbaren Titel. Vor Zwangsversteigerung ist eine Klage erforderlich (Dauer typ. 1–3 Jahre). Bei Bankgrundschulden Standard, bei Privatdarlehen oft nicht vorhanden.',
      norm: '§ 800 ZPO'
    });
  }

  // K5: Briefgrundschuld unbekannter Verbleib
  if (gs?.typ === 'brief' && klein(gs?.briefVerbleib).includes('unbekannt')) {
    konflikte.push({
      typ: 'brief_unbekannt',
      severity: 'critical',
      titel: 'Briefgrundschuld — Verbleib des Briefes unbekannt',
      text: 'Bei der Briefgrundschuld ist der Brief Voraussetzung der Vollstreckung. Bei unklarem Verbleib: Aufgebotsverfahren erforderlich (§§ 1162, 1170 BGB; §§ 466 ff. FamFG) — Dauer mehrere Monate. Vor Refinanzierung dringend klären oder Umwandlung in Buchgrundschuld beantragen.',
      norm: '§§ 1162, 1170 BGB'
    });
  }

  return konflikte;
}

// ── Zeitstrahl-Stufen (buildVollstreckungsZeitstrahl, Original Z. 20305–20334)
// Abgeleitet aus der Rang-1-Grundschuld: § 800 ZPO (Titel sofort vs. Klage),
// Briefverbleib (Aufgebotsverfahren), Vermietung (Zwangsverwaltung).
export function vollstreckungsZeitstrahl(gsListe, immobilien) {
  const g1 = (gsListe || [])[0] || {};
  const klageNoetig = !g1.par800;
  const briefUnklar =
    g1.typ === 'brief' &&
    (!g1.szVorhanden || /unbekannt|unklar/i.test(String(g1.briefVerbleib || '')));
  const vermietet = (immobilien || []).some(
    (im) => gleich(im?.id, g1.immoId) && zahl(im?.mieteinnahmen) > 0
  );
  const shiftMin = (klageNoetig ? 12 : 0) + (briefUnklar ? 6 : 0);
  const shiftMax = (klageNoetig ? 36 : 0) + (briefUnklar ? 12 : 0);

  const stufen = [
    {
      key: 'verzug',
      m: 'Monat 0–2',
      t: 'Zahlungsverzug & Mahnlauf',
      d: 'Rate(n) offen (§ 286 BGB Verzug). Bank mahnt, meldet i. d. R. an die SCHUFA. Letzte Phase für eine einvernehmliche Lösung (Stundung, Umschuldung, freihändiger Verkauf).',
      c: '#f59e0b'
    },
    {
      key: 'darlehenskuendigung',
      m: 'Monat 2–4',
      t: 'Kündigung des Darlehens & Fälligstellung',
      d: 'Ab 2 ausstehenden Raten und ≥ 2,5 % des Nennbetrags kündigt die Bank (§ 498 BGB) und stellt die gesamte Restschuld sofort fällig.',
      c: '#f97316'
    },
    {
      key: 'grundschuldkuendigung',
      m: 'Monat 2–8',
      t: 'Kündigung der Grundschuld',
      d: 'Die Sicherungsgrundschuld wird gekündigt — fällig erst 6 Monate nach Kündigung (§ 1193 BGB). Läuft parallel zur Darlehenskündigung.',
      c: '#f97316'
    },
    klageNoetig
      ? {
          key: 'klage',
          m: '+12–36 Monate',
          t: '⚠ Titel muss erst erstritten werden (keine § 800-ZPO-Unterwerfung!)',
          d: `${g1.glaeubigerName || 'Der Gläubiger'} hat KEINE sofort vollstreckbare Urkunde — es braucht ein Klage-Urteil als Vollstreckungstitel (Verfahrensdauer 1–3 Jahre). Das verschiebt alle folgenden Schritte.`,
          c: '#dc2626',
          warn: true
        }
      : {
          key: 'titel',
          m: 'Monat 4–6',
          t: 'Titel liegt vor (§ 800 ZPO)',
          d: 'Die notarielle Vollstreckungsunterwerfung im Grundbuch ist der Titel — vollstreckbare Ausfertigung wird angefordert, keine Klage nötig.',
          c: '#84cc16'
        },
    ...(briefUnklar
      ? [
          {
            key: 'aufgebot',
            m: '+6–12 Monate',
            t: '⚠ Aufgebotsverfahren (Briefverbleib unklar)',
            d: 'Ohne den physischen Grundschuldbrief keine Vollstreckung aus der Briefgrundschuld — Aufgebotsverfahren zur Kraftloserklärung nötig (§§ 1162 BGB, 466 ff. FamFG).',
            c: '#dc2626',
            warn: true
          }
        ]
      : []),
    {
      key: 'zvantrag',
      m: `Monat ${8 + shiftMin}–${10 + shiftMax}`,
      t: 'ZV-Antrag & Anordnung',
      d: 'Antrag beim Vollstreckungsgericht; Anordnungsbeschluss + Zwangsversteigerungsvermerk in Abt. II des Grundbuchs — ab jetzt öffentlich sichtbar.',
      c: '#7c3aed'
    },
    ...(vermietet
      ? [
          {
            key: 'zwangsverwaltung',
            m: 'parallel möglich',
            t: 'Zwangsverwaltung (§§ 146 ff. ZVG)',
            d: 'Der Gläubiger kann zusätzlich Zwangsverwaltung beantragen: ein Verwalter zieht die Mieten ein (§ 152 ZVG) — der Miet-Cashflow des Eigentümers bricht sofort weg; stille Mietabtretungen werden verdrängt.',
            c: '#0e7490'
          }
        ]
      : []),
    {
      key: 'verkehrswert',
      m: `Monat ${12 + shiftMin}–${16 + shiftMax}`,
      t: 'Verkehrswert-Festsetzung',
      d: 'Gericht bestellt Sachverständigen und setzt den Verkehrswert fest (§ 74a ZVG) — Basis für die Wertgrenzen im ersten Termin.',
      c: '#7c3aed'
    },
    {
      key: 'termin',
      m: `Monat ${18 + shiftMin}–${24 + shiftMax}`,
      t: '1. Versteigerungstermin',
      d: 'Geringstes Gebot = Verfahrenskosten + vorrangige Rechte (§ 44 ZVG). Im 1. Termin gelten die 5/10- und 7/10-Grenzen (§§ 85a, 74a ZVG); ohne Zuschlag folgt ein 2. Termin ohne Grenzen (+3–6 Monate).',
      c: '#be185d'
    },
    {
      key: 'zuschlag',
      m: `Monat ${20 + shiftMin}–${30 + shiftMax}`,
      t: 'Zuschlag & Erlösverteilung',
      d: 'Mit dem Zuschlag geht das Eigentum über (§ 90 ZVG). Der Erlös wird streng nach Rangfolge verteilt — Nachränge erhalten nur den Rest.',
      c: 'var(--ef-ton-text-gruen)'
    }
  ];

  const dauer = `${20 + shiftMin}–${30 + shiftMax} Monate${klageNoetig ? ' (verlängert: Titel per Klage)' : ''}${briefUnklar ? ' (verlängert: Aufgebotsverfahren)' : ''}`;
  return { stufen, dauer, klageNoetig, briefUnklar, vermietet };
}
