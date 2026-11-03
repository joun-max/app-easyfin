// ─────────────────────────────────────────────────────────────────────────────
// Angebots-Kennzahlen & Normalisierung — Nativ-Port von offerDetail, odHash,
// sollNum, offerKey, getBankColor und ep2ResultsToOffers
// (easybaufi-workflow.html 7760–7786, 8233–8298).
//
// Alle Formeln 1:1 aus dem Original, insbesondere der Lebensphasen-/
// Tragfähigkeitsblock (Stresszins 6,0 %, Rentenniveau 55 %, Einkommensschock
// −20 %, Belastungsquoten-Ampel <35 grün / ≤45 gelb / darüber rot).
//
// ⚠ EHRLICHKEIT: Im Original werden mehrere Kennzahlen deterministisch aus
// einem Hash abgeleitet (score, paramsAus, margeNominal, grundbuch) — das sind
// KEINE Bankdaten. Sie sind hier unverändert übernommen, aber über
// `geschaetzt: true` und `quellen` markiert, damit die UI sie nicht als
// EP2-Werte ausgibt.
// ─────────────────────────────────────────────────────────────────────────────

export const eurFmt = (n) =>
  Number(n || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
  ' €';

/** "705.000,00" → 705000 (deutsche Zahlenschreibweise). */
export const deNum = (v) =>
  parseFloat(
    String(v ?? '')
      .replace(/\./g, '')
      .replace(',', '.')
  ) || 0;

/** Zinsangabe "3,45" → 3.45 */
export const sollNum = (v) => parseFloat(String(v ?? '').replace(',', '.')) || 0;

export function odHash(s) {
  let h = 0;
  const str = String(s ?? '');
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Dedup-Schlüssel gegen gespeicherte Vorschläge (Original 7802). */
export const offerKey = (o) => `${o?.bank}|${o?.poolId}|${o?.soll}`;

/** Deterministische Bankfarbe (stabil je Name). */
export function getBankColor(name) {
  const paletten = [
    { bg: '#dbeafe', text: '#1d4ed8' },
    { bg: '#dcfce7', text: 'var(--ef-ton-text-gruen)' },
    { bg: 'var(--ef-ton-gelb)', text: 'var(--ef-ton-text-gelb)' },
    { bg: '#ede9fe', text: 'var(--ef-ton-text-lila)' },
    { bg: 'var(--ef-ton-rot)', text: 'var(--ef-ton-text-rot)' },
    { bg: '#ccfbf1', text: 'var(--ef-ton-text-teal)' }
  ];
  return paletten[odHash(name) % paletten.length];
}

export const poolNowStamp = () =>
  new Date().toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });

/**
 * EP2-POST-Antwort → interne Angebotsstruktur (Original 7760).
 * Fallback-Kette Ergebnis-Ebene → Darlehenszeilen-Ebene bleibt erhalten,
 * ebenso die ANGEPASST-Ampel und die Sortierung nach Sollzins.
 */
export function ep2ResultsToOffers(resp) {
  const out = [];
  let uid = 500;
  const fmtP = (v) => (v == null || isNaN(v) ? '—' : Number(v).toFixed(2).replace('.', ','));
  const fmtE = (v) =>
    v == null || isNaN(v)
      ? '—'
      : Number(v).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  (resp?.data ?? []).forEach((entry) => {
    (entry?.ergebnisse ?? []).forEach((e) => {
      const dz = e?.darlehenZeilen?.[0] ?? {};
      const bank = e?.anbieter?.[0] || dz.produktAnbieter || entry.account || 'EP2-Angebot';
      const soll = e?.sollZins != null ? e.sollZins : dz.sollZins;
      const rate = e?.rateMonatlich != null ? e.rateMonatlich : dz.rateMonatlich;
      const summe = e?.darlehensSumme != null ? e.darlehensSumme : dz.darlehensSumme;
      out.push({
        id: uid++,
        live: true,
        bank,
        pool: entry.account || 'EP2',
        poolId: entry.partnerId || String(entry.accountId ?? ''),
        accountIdLive: String(entry.accountId ?? ''),
        ermittlungsId: entry.ermittlungsId || '',
        ergebnisNr: String(e?.ergebnisNr ?? ''),
        typ: dz.produktTyp || 'Annuitätendarlehen',
        soll: fmtP(soll),
        eff: fmtP(e?.effektivZins),
        rate: fmtE(rate),
        ba: '—',
        sum: fmtE(summe),
        aff: '—',
        status: e?.anpassungsStatus === 'ANGEPASST' ? 'red' : 'green',
        zinsbindung: '—',
        tilgung: '—',
        sonder: '—',
        bzFrei: '—',
        anpassungsStatus: e?.anpassungsStatus ?? null,
        source: null
      });
    });
  });
  out.sort((a, b) => (sollNum(a.soll) || 99) - (sollNum(b.soll) || 99));
  return out;
}

/**
 * Vollständige Detailableitung eines Angebots.
 *
 * @param {object} o    Angebot (normalisiert)
 * @param {object} hh   Haushaltszahlen aus der Akte:
 *                      {nettoeinkommen, miete, lhk, sonstigeRaten}
 *                      Fehlende Werte fallen auf die Original-Annahmen zurück
 *                      (3000 / 15 / 990 / 241,66) — dann ist `haushaltEcht`
 *                      false und die UI muss das kenntlich machen.
 */
export function offerDetail(o, hh = {}) {
  const summe = deNum(o?.sum) || 232000;
  const soll = sollNum(o?.soll) || 0;
  const eff = sollNum(o?.eff) || 0;
  const baPct = sollNum(o?.ba) || 100;
  const tilg = 2.0;
  const zb = 10;
  const im = soll / 1200;
  const rateMtl = (summe * ((soll + tilg) / 100)) / 12;

  // Restschuld am Ende der Zinsbindung + kalkulatorische Volltilgungsdauer
  let restschuld;
  let nMon;
  if (im > 0) {
    const pow120 = Math.pow(1 + im, 120);
    restschuld = Math.max(0, summe * pow120 - rateMtl * ((pow120 - 1) / im));
    const logArg = 1 - (summe * im) / rateMtl;
    nMon = logArg > 0 && logArg < 1 ? -Math.log(logArg) / Math.log(1 + im) : 600;
  } else {
    restschuld = Math.max(0, summe - rateMtl * 120);
    nMon = rateMtl > 0 ? summe / rateMtl : 600;
  }
  const laufzeitJ = Math.round(nMon / 12);

  const h = odHash(`${o?.bank}|${o?.poolId}|${o?.soll}`);
  const score = 6 + (h % 4); // 6..9 von 10 — abgeleitet, KEIN Bankwert
  const paramsAus = 2 + (h % 3);
  const einstandNominal = +eff.toFixed(2);
  const margeNominal = -(0.05 + (h % 3) * 0.05);
  const grundbuch = 400 + (h % 4) * 45;
  const beleihwert = Math.round(summe / (baPct / 100));
  const konditionsauslauf = Math.min(100, Math.round(baPct + 2));
  const bewirtschaftung = Math.round(beleihwert * 0.001133 * 100) / 100;

  const haushaltEcht = Number(hh.nettoeinkommen) > 0;
  const nettoeinkommen = Number(hh.nettoeinkommen) || 3000;
  const miete = Number(hh.miete) || 15;
  const lhk = Number(hh.lhk) || 990;
  const sonstigeRaten = Number(hh.sonstigeRaten) || 241.66;

  const summeEinkommen = nettoeinkommen + miete;
  const belastungAntrag = Math.round((rateMtl + sonstigeRaten) * 100) / 100;
  const summeAusgaben = Math.round((belastungAntrag + bewirtschaftung) * 100) / 100;
  const ueberschuss = Math.round((summeEinkommen - summeAusgaben - lhk) * 100) / 100;

  // Tilgungsplan je Jahr über den Zinsbindungszeitraum
  let bal = summe;
  const sched = [];
  for (let y = 1; y <= zb; y++) {
    let z = 0;
    let t = 0;
    const anfang = bal;
    for (let mIdx = 0; mIdx < 12; mIdx++) {
      const zi = bal * im;
      const ti = rateMtl - zi;
      bal -= ti;
      z += zi;
      t += ti;
    }
    sched.push({
      jahr: y,
      anfang,
      zinsen: z,
      tilgung: t,
      rate: rateMtl * 12,
      ende: Math.max(0, bal)
    });
  }

  // ── Lebensphasen / Tragfähigkeit ─────────────────────────────────────────
  const stressZins = 6.0;
  const rateAnschluss = restschuld > 0 ? (restschuld * ((stressZins + tilg) / 100)) / 12 : 0;
  const rentenNetto = Math.round(nettoeinkommen * 0.55) + miete;
  const schockNetto = Math.round(summeEinkommen * 0.8);
  const gesamtzinsen = Math.max(0, rateMtl * nMon - summe);
  const quoteOf = (bel, eink) => (eink > 0 ? Math.round((bel / eink) * 1000) / 10 : 0);

  const lebensphasen = {
    zinsbindungJ: zb,
    restschuld,
    stressZins,
    rateAnschluss,
    deltaRateAnschluss: rateAnschluss - rateMtl,
    gesamtzinsen,
    kalkLaufzeitJ: laufzeitJ,
    belastungAktuell: belastungAntrag,
    quoteAktuell: quoteOf(belastungAntrag, summeEinkommen),
    rentenNetto,
    quoteRente: quoteOf(belastungAntrag, rentenNetto),
    schockNetto,
    quoteSchock: quoteOf(belastungAntrag, schockNetto)
  };

  return {
    summe,
    soll,
    eff,
    tilg,
    zb,
    rateMtl,
    restschuld,
    laufzeitJ,
    score,
    paramsAus,
    einstandNominal,
    margeNominal,
    grundbuch,
    beleihwert,
    konditionsauslauf,
    bewirtschaftung,
    belastungAntrag,
    sonstigeRaten,
    nettoeinkommen,
    miete,
    summeEinkommen,
    lhk,
    summeAusgaben,
    ueberschuss,
    ba: baPct,
    sched,
    lebensphasen,
    haushaltEcht,
    /** Kennzahlen ohne Bankbeleg — für die Quellenkennzeichnung in der UI. */
    geschaetzt: ['score', 'paramsAus', 'margeNominal', 'grundbuch'],
    stand: poolNowStamp()
  };
}

/** Ampelfarbe der Belastungsquote (<35 grün · ≤45 gelb · darüber rot). */
export function quotenAmpel(q) {
  return q < 35 ? '#16a34a' : q <= 45 ? '#f59e0b' : '#dc2626';
}

export function quotenText(q) {
  return q < 35 ? 'tragfähig (grün)' : q <= 45 ? 'grenzwertig (gelb)' : 'kritisch (rot)';
}
