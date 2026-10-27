// ─────────────────────────────────────────────────────────────────────────────
// Baukostenplausibilität & Realisierungswahrscheinlichkeit — REGELKERN.
//
// Port von BK_KOSTEN_JE_QM / BK_EMPFOHL_PUFFER / BK_STEIGERUNG_2019_2024 /
// calcBaukosten (easybaufi-workflow.html L15820–15954).
// Richtwerte, Punkteverrechnung und Ampelschwellen EXAKT wie im Original.
// ─────────────────────────────────────────────────────────────────────────────
import { FARBEN } from './rechtstexte';

/** Kosten €/m² Wohnfläche 2024/2025 nach Region und Vorhabenart (Mittelwert). */
export const BK_KOSTEN_JE_QM = {
  neubau_efh: {
    by: 4200,
    bw: 3900,
    be: 3800,
    hh: 4000,
    he: 3700,
    nrw: 3200,
    ni: 3000,
    brem: 3100,
    rp: 3000,
    sl: 2900,
    mv: 2500,
    bb: 2700,
    sn: 2600,
    st: 2500,
    th: 2500,
    sh: 3000
  },
  neubau_mfh: {
    by: 3800,
    bw: 3600,
    be: 3600,
    hh: 3700,
    he: 3400,
    nrw: 3000,
    ni: 2800,
    brem: 2900,
    rp: 2800,
    sl: 2700,
    mv: 2300,
    bb: 2500,
    sn: 2400,
    st: 2300,
    th: 2300,
    sh: 2800
  },
  neubau_etw: {
    by: 4500,
    bw: 4200,
    be: 4200,
    hh: 4400,
    he: 4000,
    nrw: 3600,
    ni: 3300,
    brem: 3400,
    rp: 3200,
    sl: 3100,
    mv: 2800,
    bb: 3000,
    sn: 2900,
    st: 2800,
    th: 2800,
    sh: 3300
  },
  kauf_bestand: {
    by: 500,
    bw: 450,
    be: 600,
    hh: 550,
    he: 500,
    nrw: 400,
    ni: 350,
    brem: 380,
    rp: 350,
    sl: 320,
    mv: 280,
    bb: 320,
    sn: 300,
    st: 280,
    th: 280,
    sh: 380
  },
  kauf_modern: {
    by: 1500,
    bw: 1400,
    be: 1500,
    hh: 1500,
    he: 1400,
    nrw: 1200,
    ni: 1100,
    brem: 1150,
    rp: 1100,
    sl: 1050,
    mv: 900,
    bb: 1000,
    sn: 950,
    st: 900,
    th: 900,
    sh: 1100
  },
  modernisierung: {
    by: 1200,
    bw: 1100,
    be: 1200,
    hh: 1200,
    he: 1100,
    nrw: 950,
    ni: 900,
    brem: 920,
    rp: 900,
    sl: 850,
    mv: 720,
    bb: 800,
    sn: 760,
    st: 720,
    th: 720,
    sh: 880
  },
  kernsanierung: {
    by: 2400,
    bw: 2200,
    be: 2300,
    hh: 2400,
    he: 2200,
    nrw: 2000,
    ni: 1900,
    brem: 1950,
    rp: 1900,
    sl: 1800,
    mv: 1600,
    bb: 1750,
    sn: 1650,
    st: 1600,
    th: 1600,
    sh: 1850
  }
};

/** Baukostenindex-Entwicklung (Statistisches Bundesamt): 2019=100 → 2024 ca. 147. */
export const BK_STEIGERUNG_2019_2024 = 0.47;

/** Empfohlener Planungspuffer je Vorhabenart (Prozent). */
export const BK_EMPFOHL_PUFFER = {
  neubau_efh: 15,
  neubau_mfh: 12,
  neubau_etw: 10,
  kauf_bestand: 20,
  kauf_modern: 18,
  modernisierung: 20,
  kernsanierung: 25
};

export const BK_ART_OPTIONEN = [
  { wert: 'neubau_efh', label: 'Neubau Einfamilienhaus' },
  { wert: 'neubau_mfh', label: 'Neubau Mehrfamilienhaus' },
  { wert: 'neubau_etw', label: 'Neubau Eigentumswohnung' },
  { wert: 'kauf_bestand', label: 'Kauf Bestandsimmobilie' },
  { wert: 'kauf_modern', label: 'Kauf + Modernisierung' },
  { wert: 'modernisierung', label: 'Modernisierung/Sanierung Bestand' },
  { wert: 'kernsanierung', label: 'Kernsanierung' }
];

export const BK_REGION_OPTIONEN = [
  { wert: 'bw', label: 'Baden-Württemberg' },
  { wert: 'by', label: 'Bayern (inkl. München)' },
  { wert: 'be', label: 'Berlin' },
  { wert: 'hh', label: 'Hamburg' },
  { wert: 'he', label: 'Hessen (inkl. Frankfurt)' },
  { wert: 'nrw', label: 'Nordrhein-Westfalen' },
  { wert: 'ni', label: 'Niedersachsen' },
  { wert: 'brem', label: 'Bremen' },
  { wert: 'rp', label: 'Rheinland-Pfalz' },
  { wert: 'sl', label: 'Saarland' },
  { wert: 'mv', label: 'Mecklenburg-Vorpommern' },
  { wert: 'bb', label: 'Brandenburg' },
  { wert: 'sn', label: 'Sachsen' },
  { wert: 'st', label: 'Sachsen-Anhalt' },
  { wert: 'th', label: 'Thüringen' },
  { wert: 'sh', label: 'Schleswig-Holstein' }
];

const AMPEL = {
  gruen: { col: FARBEN.gruenD, bg: FARBEN.gruenBg, brd: FARBEN.gruenBrd },
  gelb: { col: FARBEN.gelb, bg: FARBEN.gelbBg, brd: FARBEN.gelbBrd },
  rot: { col: FARBEN.rot, bg: FARBEN.rotBg, brd: FARBEN.rotBrd }
};

/**
 * Baukosten-Plausibilität.
 *
 * Score startet bei 50 % und wird verrechnet:
 *   Abweichung < −30 % → −40 · < −15 % → −20 · > +30 % → +15 · > +10 % → +5
 *   Puffer < empfohlen−5 → −15 · Puffer ≥ empfohlen → +10
 *   Eigenregie bei neubau_efh/kernsanierung → −10 · GU/Festpreis → +10
 * Clamp 5–95 %. Ampel: ≥70 grün, ≥45 gelb, sonst rot.
 *
 * @returns {null|{prozent:number, ampel:string, text:string, farben:object,
 *                 richtwert:number, minKosten:number, midKosten:number,
 *                 maxKosten:number, kostenMitPuffer:number, punkte:object[]}}
 */
export function calcBaukosten({
  art = '',
  wohnflaeche = 0,
  region = 'nrw',
  kosten = 0,
  puffer = 10,
  gu = 'nein'
} = {}) {
  const wfl = Number(wohnflaeche) || 0;
  const kost = Number(kosten) || 0;
  const puff = Number(puffer) || 0;
  if (!art || (!wfl && !kost)) return null;

  const richtwerte = BK_KOSTEN_JE_QM[art];
  const richtwert = richtwerte?.[region] || richtwerte?.nrw || 2000;
  const empfPuffer = BK_EMPFOHL_PUFFER[art] || 15;

  const minKosten = wfl > 0 ? Math.round(wfl * richtwert * 0.85) : 0;
  const midKosten = wfl > 0 ? Math.round(wfl * richtwert) : 0;
  const maxKosten = wfl > 0 ? Math.round(wfl * richtwert * 1.25) : 0;
  const kostenMitPuffer = kost > 0 ? Math.round(kost * (1 + puff / 100)) : 0;

  let prozent = 50;
  const punkte = [];

  if (kost > 0 && midKosten > 0) {
    const abw = ((kost - midKosten) / midKosten) * 100;
    if (abw < -30) {
      punkte.push({
        col: FARBEN.rot,
        text: `Kalkulation ${Math.abs(Math.round(abw))}% UNTER Marktrichtwert — stark unrealistisch! Kostenunterdeckung wahrscheinlich.`
      });
      prozent -= 40;
    } else if (abw < -15) {
      punkte.push({
        col: FARBEN.gelb,
        text: `Kalkulation ${Math.abs(Math.round(abw))}% unter Marktrichtwert — Risiko einer Kostensteigerung durch Nachträge.`
      });
      prozent -= 20;
    } else if (abw > 30) {
      punkte.push({
        col: FARBEN.gruenD,
        text: `Kalkulation ${Math.round(abw)}% über Marktrichtwert — sehr konservativ, ausreichend Puffer.`
      });
      prozent += 15;
    } else if (abw > 10) {
      punkte.push({
        col: FARBEN.gruenD,
        text: `Kalkulation ${Math.round(abw)}% über Marktrichtwert — realistisch bis konservativ.`
      });
      prozent += 5;
    } else {
      punkte.push({
        col: FARBEN.tealD,
        text: 'Kalkulation liegt im Bereich des Marktrichtwerts (±10%) — plausibel.'
      });
    }
  }

  if (puff < empfPuffer - 5) {
    punkte.push({
      col: FARBEN.gelb,
      text: `Eingeplanter Puffer ${puff}% unter empfohlenem Wert von ${empfPuffer}% für ${art.replace(/_/g, ' ')} — Nachfinanzierungsrisiko!`
    });
    prozent -= 15;
  } else if (puff >= empfPuffer) {
    punkte.push({
      col: FARBEN.gruenD,
      text: `Puffer ${puff}% entspricht Empfehlung von ${empfPuffer}% — gut.`
    });
    prozent += 10;
  }

  if (gu === 'nein' && ['neubau_efh', 'kernsanierung'].includes(art)) {
    punkte.push({
      col: FARBEN.gelb,
      text: 'Eigenregie / Einzelgewerke ohne GU: höheres Koordinationsrisiko und Zeitüberschreitungsrisiko (+15–20% Puffer empfohlen).'
    });
    prozent -= 10;
  }

  if (gu === 'ja') {
    punkte.push({
      col: FARBEN.gruenD,
      text: 'Festpreisvertrag mit GU/Bauträger: Kostenrisiko begrenzt. Bitte Bonität des GU prüfen!'
    });
    prozent += 10;
  }

  punkte.push({
    col: FARBEN.g500,
    text: `Baukostenindex-Steigerung seit 2019: +${Math.round(BK_STEIGERUNG_2019_2024 * 100)}% (Statistisches Bundesamt). Marktrichtwert 2024/2025 für ${art.replace(/_/g, ' ')}, Region: ${String(region).toUpperCase()} = ${richtwert.toLocaleString('de-DE')} €/m².`
  });

  prozent = Math.max(5, Math.min(95, prozent));

  const ampel = prozent >= 70 ? 'gruen' : prozent >= 45 ? 'gelb' : 'rot';
  const text =
    prozent >= 70
      ? 'Realistisch'
      : prozent >= 45
        ? 'Eingeschränkt realistisch'
        : 'Kritisch / Kostenunterdeckung wahrscheinlich';

  return {
    prozent,
    ampel,
    text,
    farben: AMPEL[ampel],
    richtwert,
    empfPuffer,
    minKosten,
    midKosten,
    maxKosten,
    kostenMitPuffer,
    puffer: puff,
    punkte
  };
}

/** Ableitung der Vorhabenart aus dem EP2-Verwendungszweck (Vorbelegung). */
export function baukostenArtAusZweck(ep2Zweck, objektart) {
  const z = String(ep2Zweck ?? '');
  if (z === 'NEUBAU' || z === 'KAUF_NEUBAU_VOM_BAUTRAEGER') {
    if (String(objektart ?? '').includes('WOHNUNG')) return 'neubau_etw';
    if (String(objektart ?? '').includes('MEHRFAMILIEN')) return 'neubau_mfh';

    return 'neubau_efh';
  }
  if (z === 'KAUF') return 'kauf_bestand';
  if (z === 'MODERNISIERUNG_UMBAU_ANBAU') return 'modernisierung';

  return '';
}

/** Bundesland-Kürzel aus einer PLZ ableiten (grob, nur zur Vorbelegung). */
export function regionAusPlz(plz) {
  const p = parseInt(String(plz ?? '').slice(0, 2), 10);
  if (Number.isNaN(p)) return 'nrw';
  if (p <= 2) return 'sn';
  if (p === 3) return 'bb';
  if (p === 4 || p === 5) return 'sn';
  if (p === 6) return 'st';
  if (p === 7) return 'th';
  if (p === 8 || p === 9) return 'sn';
  if (p >= 10 && p <= 14) return 'be';
  if (p >= 15 && p <= 16) return 'bb';
  if (p >= 17 && p <= 19) return 'mv';
  if (p >= 20 && p <= 22) return 'hh';
  if (p >= 23 && p <= 25) return 'sh';
  if (p === 26 || p === 27) return 'ni';
  if (p === 28) return 'brem';
  if (p >= 29 && p <= 31) return 'ni';
  if (p >= 32 && p <= 33) return 'nrw';
  if (p >= 34 && p <= 36) return 'he';
  if (p >= 37 && p <= 38) return 'ni';
  if (p === 39) return 'st';
  if (p >= 40 && p <= 53) return 'nrw';
  if (p >= 54 && p <= 56) return 'rp';
  if (p >= 57 && p <= 59) return 'nrw';
  if (p >= 60 && p <= 65) return 'he';
  if (p >= 66 && p <= 67) return 'sl';
  if (p >= 68 && p <= 69) return 'bw';
  if (p >= 70 && p <= 79) return 'bw';
  if (p >= 80 && p <= 87) return 'by';
  if (p >= 88 && p <= 89) return 'bw';
  if (p >= 90 && p <= 97) return 'by';
  if (p >= 98 && p <= 99) return 'th';

  return 'nrw';
}
