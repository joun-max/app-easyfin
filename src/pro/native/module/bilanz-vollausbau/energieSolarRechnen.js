// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Rechenschicht Energieverträge + Solaranlagen (REIN —
// keine React-/DOM-Abhängigkeit, Assertions: scripts/energieSolarAssertions.mjs).
//
// Aufträge Martin 30.09.2026:
//   · „den Reiter Solaranlage bitte herauslösen diese kann auch finanziert
//     werden" → eigene Liste proAnalyse.solaranlagen[] mit Finanzierung je
//     Anlage; Restschuld in die Passiva, Rate in die Ausgaben — OHNE
//     Doppelzählung, wenn dieselbe Finanzierung schon als Verbindlichkeit
//     erfasst ist (Verknüpfung über finanzierung.verbindlichkeitId).
//   · „die strom und gas einnahmen und ausgaben müssen auch in der einnahmen
//     und ausgabenbilanz angezeigt werden" → Strom/Gas-Abschläge der AKTIVEN
//     Energieverträge zählen im Block „Verbraucherverträge / Abos“; Schalter
//     „bereits in Lebenshaltungskosten enthalten“. Einspeisevergütung wird eine
//     eigene Pro-Einnahmeposition (EP2 kennt sie nicht — wie Mietabtretungen).
//   · „kommt es ggf. auf die kw peak an?“ → steuerliche Einordnung nach § 3
//     Nr. 72 EStG (pvSteuerEinordnung): steuerfrei → „Einspeisevergütung
//     (Photovoltaik)", sonst gewerblich (§ 15 EStG) → „Einkünfte aus
//     Gewerbebetrieb (Photovoltaik)" mit manuell erfasstem Gewinn.
//
// Relative Importe MIT Endung (Assertions laufen ohne Bundler).
// ─────────────────────────────────────────────────────────────────────────────

/* ═══════════════════════════════════════════════════════════════════════════
   Hilfen
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Zahl aus Eingabetext — versteht deutsche Dezimalkommas („8,03“, „9,8“) und
 * Tausenderpunkte („1.250,50“). Leeres/Unlesbares → 0.
 */
export function zahlDe(wert) {
  if (typeof wert === 'number') return Number.isFinite(wert) ? wert : 0;
  const s = String(wert ?? '').trim();
  if (!s) return 0;
  const normal = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  const n = Number(normal.replace(/[^\d.+-]/g, ''));

  return Number.isFinite(n) ? n : 0;
}

const gefuellt = (w) => w !== undefined && w !== null && String(w).trim() !== '';
const jaWert = (w) => w === true || w === 'true';
const neinWert = (w) => w === false || w === 'false';
const isoTag = (w) => {
  const s = String(w ?? '').slice(0, 10);

  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
};
const liste = (v) => (Array.isArray(v) ? v : []);
const kwpText = (n) => `${Number(n).toLocaleString('de-DE', { maximumFractionDigits: 2 })} kWp`;

/* ═══════════════════════════════════════════════════════════════════════════
   1 · Energieverträge → Ausgaben „Verbraucherverträge / Abos“
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Monatsbetrag eines Energievertrags: Abschlag/Monat, sonst Jahresbetrag ÷ 12.
 * @returns {{betrag:number, quelle:'monat'|'jahr'|null}}
 */
export function energieVertragMonat(vertrag) {
  const monat = zahlDe(vertrag?.monatBetrag);
  if (monat > 0) return { betrag: monat, quelle: 'monat' };
  const jahr = zahlDe(vertrag?.jahresBetrag);
  if (jahr > 0) return { betrag: jahr / 12, quelle: 'jahr' };

  return { betrag: 0, quelle: null };
}

/**
 * Zählt ein Energievertrag als Strom-/Gas-AUSGABE?
 *   · Status „gekündigt“ → nein (nur aktive Verträge; „bald ablaufend“ läuft noch)
 *   · Art „PV-Einspeisevertrag“ (Altwert 'solar') → nein: das ist kein Bezug,
 *     sondern Einspeisung — die gehört zur Solaranlage (Einnahmenseite).
 * @returns {{ansetzen:boolean, grund:null|'gekuendigt'|'einspeisung'}}
 */
export function energieVertragAnsatz(vertrag) {
  if (String(vertrag?.art ?? '') === 'solar') return { ansetzen: false, grund: 'einspeisung' };
  if (String(vertrag?.status ?? 'aktiv') === 'gekuendigt') {
    return { ansetzen: false, grund: 'gekuendigt' };
  }

  return { ansetzen: true, grund: null };
}

/**
 * Strom-/Gas-Ausgaben aller Energieverträge.
 * @param {object[]} vertraege proAnalyse.energieVertraege
 * @param {{inLebenshaltungEnthalten?:boolean}} [optionen] Schalter „bereits in
 *        Lebenshaltungskosten enthalten — nicht zusätzlich ansetzen"
 */
export function energieAusgabenAuswertung(vertraege, optionen = {}) {
  const zeilen = liste(vertraege).map((v, index) => {
    const { betrag, quelle } = energieVertragMonat(v);
    const { ansetzen, grund } = energieVertragAnsatz(v);

    return {
      index,
      id: v?.id ?? null,
      art: v?.art ?? 'strom',
      anbieter: String(v?.anbieter ?? '').trim(),
      tarif: String(v?.tarif ?? '').trim(),
      betrag,
      quelle,
      ansetzen,
      grund
    };
  });
  const summe = zeilen.filter((z) => z.ansetzen).reduce((s, z) => s + z.betrag, 0);
  const inLebenshaltungEnthalten = optionen?.inLebenshaltungEnthalten === true;

  return {
    zeilen,
    summe,
    angesetzt: inLebenshaltungEnthalten ? 0 : summe,
    inLebenshaltungEnthalten,
    anzahl: zeilen.filter((z) => z.ansetzen).length,
    ausgeschlossen: zeilen.filter((z) => !z.ansetzen).length
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   2 · Steuerliche Einordnung nach § 3 Nr. 72 EStG
   ═══════════════════════════════════════════════════════════════════════════ */

/** Anlagen angeschafft/in Betrieb genommen/erweitert NACH diesem Tag: neue Regel. */
export const PV_STICHTAG_BIS = '2024-12-31';
/** Grenze je Anlage (EFH inkl. Nebengebäude / Nichtwohngebäude, Regel bis 2024). */
export const PV_GRENZE_EFH_KWP = 30;
/** Grenze je Wohn-/Gewerbeeinheit in übrigen Gebäuden (Regel bis 2024). */
export const PV_GRENZE_JE_EINHEIT_BIS_2024_KWP = 15;
/** Grenze je Wohn-/Gewerbeeinheit, gleich welche Gebäudeart (ab 2025). */
export const PV_GRENZE_JE_EINHEIT_AB_2025_KWP = 30;
/** Freigrenze je Steuerpflichtigem bzw. Mitunternehmerschaft. */
export const PV_FREIGRENZE_BETREIBER_KWP = 100;
/** Typischer Jahresertrag in Deutschland (nur für die angezeigte Schätzung). */
export const PV_ERTRAG_KWH_JE_KWP = 950;

export const GEBAEUDEARTEN = [
  { wert: 'efh', label: 'Einfamilienhaus (inkl. Nebengebäude)' },
  { wert: 'mfh', label: 'Mehr-/Zweifamilienhaus' },
  { wert: 'gemischt', label: 'Gemischt genutztes Gebäude' },
  { wert: 'nichtwohn', label: 'Nicht Wohnzwecken dienendes Gebäude' }
];

export const PV_BETREIBER = [
  { wert: 'at1', label: 'AT1' },
  { wert: 'at2', label: 'AT2' },
  { wert: 'gemeinsam', label: 'AT1 und AT2 gemeinsam' },
  { wert: 'gesellschaft', label: 'Gesellschaft (GbR, GmbH …)' }
];

/**
 * EP2-Objektart → Gebäudeart der Einordnung. Doppelhaushälfte und Reihenhaus
 * sind Einfamilienhäuser; Eigentumswohnung liegt in einem Mehrfamilienhaus.
 */
export function gebaeudeartAusEp2(typ) {
  const t = String(typ ?? '').toUpperCase();
  if (['EINFAMILIENHAUS', 'DOPPELHAUSHAELFTE', 'REIHENHAUS'].includes(t)) return 'efh';
  if (['ZWEIFAMILIENHAUS', 'MEHRFAMILIENHAUS', 'EIGENTUMSWOHNUNG'].includes(t)) return 'mfh';

  return '';
}

/** Gruppenschlüssel der 100-kWp-Freigrenze (je Steuerpflichtigem / Mitunternehmerschaft). */
export function pvBetreiberSchluessel(anlage) {
  const b = String(anlage?.betreiber ?? '').trim();
  if (b === 'gesellschaft') {
    const name = String(anlage?.betreiberGesellschaft ?? '')
      .trim()
      .toLowerCase();

    return name ? `gesellschaft:${name}` : 'gesellschaft';
  }

  return b || 'ohne';
}

/** Maßgeblicher Tag: der spätere aus Anschaffung/Inbetriebnahme und Erweiterung. */
export function pvStichtag(anlage) {
  const tage = [isoTag(anlage?.inbetriebnahme), isoTag(anlage?.erweiterungDatum)].filter(Boolean);

  return tage.length ? tage.sort()[tage.length - 1] : '';
}

/**
 * Wert einer Anlage oder — wenn dort leer — Vorgabe aus der verknüpften
 * Immobilie („vorbelegen aus der verknüpften Immobilie, wenn dort erfasst“).
 */
function mitVorgabe(anlage, vorgabe, feld) {
  if (gefuellt(anlage?.[feld])) return { wert: anlage[feld], herkunft: 'anlage' };
  if (gefuellt(vorgabe?.[feld])) return { wert: vorgabe[feld], herkunft: 'immobilie' };

  return { wert: undefined, herkunft: null };
}

/**
 * Steuerliche Einordnung aller Solaranlagen nach § 3 Nr. 72 EStG.
 *
 * Regeln (Vorgabe 30.09.2026):
 *   · Maßgeblich: Bruttonennleistung lt. Marktstammdatenregister (kWp).
 *   · Anschaffung/Inbetriebnahme/Erweiterung NACH 31.12.2024:
 *     steuerfrei bis 30 kWp je Wohn- oder Gewerbeeinheit, gleich welche
 *     Gebäudeart.
 *   · Sonst (2022–2024 und älter — die Befreiung gilt für Einnahmen ab 2022
 *     unabhängig vom Baujahr der Anlage): Einfamilienhaus inkl. Nebengebäude
 *     bzw. nicht Wohnzwecken dienendes Gebäude ≤ 30 kWp; übrige Gebäude
 *     (Mehrfamilienhaus, gemischt genutzt) ≤ 15 kWp je Wohn-/Gewerbeeinheit.
 *     Fehlt das Datum, gilt diese strengere Regel (mit Hinweis).
 *   · Gesamtgrenze 100 kWp je Steuerpflichtigem bzw. Mitunternehmerschaft —
 *     FREIGRENZE: überschritten → ALLE Anlagen dieses Betreibers steuerpflichtig.
 *   · Nicht steuerfrei → Einkünfte aus Gewerbebetrieb (§ 15 EStG).
 *
 * Status je Anlage: 'steuerfrei' | 'gewerblich' | 'offen' (Angabe fehlt, die
 * über das Ergebnis entscheidet — z. B. kWp oder bei > 15 kWp die Gebäudeart).
 *
 * @param {object[]} anlagen   proAnalyse.solaranlagen
 * @param {{objektInfo?: Record<string,{gebaeudeart?:string, wohneinheiten?:number,
 *          gewerbeeinheiten?:number}>}} [kontext]  Vorgaben je immoId
 */
export function pvSteuerEinordnung(anlagen, kontext = {}) {
  const objektInfo = kontext?.objektInfo ?? {};
  const alle = liste(anlagen);

  // Freigrenze: Summe je Betreiber über ALLE erfassten Anlagen mit Leistung.
  const betreiber = {};
  alle.forEach((a) => {
    const kwp = zahlDe(a?.leistungKwp);
    const s = pvBetreiberSchluessel(a);
    betreiber[s] = betreiber[s] ?? { summeKwp: 0, anzahl: 0 };
    betreiber[s].summeKwp += kwp > 0 ? kwp : 0;
    betreiber[s].anzahl += 1;
  });
  Object.values(betreiber).forEach((g) => {
    g.ueberFreigrenze = g.summeKwp > PV_FREIGRENZE_BETREIBER_KWP;
  });

  const ergebnisse = alle.map((a, index) => {
    const kwp = zahlDe(a?.leistungKwp);
    const vorgabe = objektInfo[String(a?.immoId ?? '')] ?? {};
    const art = mitVorgabe(a, vorgabe, 'gebaeudeart');
    const we = mitVorgabe(a, vorgabe, 'wohneinheiten');
    const ge = mitVorgabe(a, vorgabe, 'gewerbeeinheiten');
    const gebaeudeart = String(art.wert ?? '');
    // Einfamilienhaus ohne Angabe = 1 Einheit (gilt als bekannt); sonst
    // mindestens 1 (konservativ) — dann entscheidet die fehlende Angabe.
    const einheitenErfasst = gefuellt(we.wert) || gefuellt(ge.wert) || gebaeudeart === 'efh';
    const einheitenRoh = zahlDe(we.wert) + zahlDe(ge.wert);
    const einheiten = Math.max(1, Math.round(einheitenRoh));
    const stichtag = pvStichtag(a);
    const regel = stichtag && stichtag > PV_STICHTAG_BIS ? 'ab2025' : 'bis2024';
    const schluessel = pvBetreiberSchluessel(a);
    const gruppe = betreiber[schluessel];
    const hinweise = [];
    const gruende = [];

    if (!stichtag) {
      hinweise.push(
        'Datum Anschaffung/Inbetriebnahme fehlt — die strengere Regel bis 31.12.2024 ist angesetzt.'
      );
    }
    if (!gefuellt(a?.betreiber)) hinweise.push('Betreiber fehlt.');

    // ── Grenze je Anlage ────────────────────────────────────────────────────
    let grenzeKwp = null;
    let grenzeText = '';
    let fehlt = '';
    if (regel === 'ab2025') {
      grenzeKwp = PV_GRENZE_JE_EINHEIT_AB_2025_KWP * einheiten;
      grenzeText = `${PV_GRENZE_JE_EINHEIT_AB_2025_KWP} kWp je Einheit × ${einheiten}`;
      if (!einheitenErfasst && kwp > PV_GRENZE_JE_EINHEIT_AB_2025_KWP) {
        fehlt = 'Wohn-/Gewerbeeinheiten fehlen';
      }
    } else if (gebaeudeart === 'efh' || gebaeudeart === 'nichtwohn') {
      grenzeKwp = PV_GRENZE_EFH_KWP;
      grenzeText = `${PV_GRENZE_EFH_KWP} kWp (${
        gebaeudeart === 'efh' ? 'Einfamilienhaus' : 'Nichtwohngebäude'
      }, Regel bis 2024)`;
    } else if (gebaeudeart === 'mfh' || gebaeudeart === 'gemischt') {
      grenzeKwp = PV_GRENZE_JE_EINHEIT_BIS_2024_KWP * einheiten;
      grenzeText = `${PV_GRENZE_JE_EINHEIT_BIS_2024_KWP} kWp je Einheit × ${einheiten} (Regel bis 2024)`;
      if (!einheitenErfasst && kwp > PV_GRENZE_JE_EINHEIT_BIS_2024_KWP) {
        fehlt = 'Wohn-/Gewerbeeinheiten fehlen';
      }
    } else {
      // Gebäudeart unbekannt: bis 15 kWp ist die Anlage in JEDER Gebäudeart frei.
      grenzeKwp = PV_GRENZE_JE_EINHEIT_BIS_2024_KWP;
      grenzeText = `${PV_GRENZE_JE_EINHEIT_BIS_2024_KWP} kWp (Gebäudeart offen)`;
      if (kwp > PV_GRENZE_JE_EINHEIT_BIS_2024_KWP) fehlt = 'Gebäudeart fehlt';
    }

    let status;
    if (!(kwp > 0)) {
      status = 'offen';
      gruende.push('Leistung (kWp lt. Marktstammdatenregister) fehlt');
    } else if (gruppe?.ueberFreigrenze) {
      status = 'gewerblich';
      gruende.push(
        `Freigrenze ${PV_FREIGRENZE_BETREIBER_KWP} kWp je Betreiber überschritten (Σ ${kwpText(
          gruppe.summeKwp
        )}) — alle Anlagen dieses Betreibers sind steuerpflichtig`
      );
    } else if (fehlt) {
      status = 'offen';
      gruende.push(`${fehlt} — bei ${kwpText(kwp)} entscheidet die Angabe`);
    } else if (kwp > grenzeKwp) {
      status = 'gewerblich';
      gruende.push(`${kwpText(kwp)} über der Grenze von ${grenzeText}`);
    } else {
      status = 'steuerfrei';
    }

    const easybizEmpfohlen =
      String(a?.betreiber ?? '') === 'gesellschaft' || !!gruppe?.ueberFreigrenze;

    return {
      index,
      id: a?.id ?? null,
      leistungKwp: kwp,
      stichtag,
      regel,
      gebaeudeart,
      gebaeudeartHerkunft: art.herkunft,
      einheiten,
      einheitenHerkunft: we.herkunft ?? ge.herkunft,
      grenzeKwp,
      grenzeText,
      betreiberSchluessel: schluessel,
      betreiberSummeKwp: gruppe?.summeKwp ?? 0,
      status,
      text:
        status === 'steuerfrei'
          ? 'steuerfrei nach § 3 Nr. 72 EStG'
          : status === 'gewerblich'
            ? `gewerblich (§ 15 EStG) — Grund: ${gruende.join('; ')}`
            : `Einordnung offen — ${gruende.join('; ')}`,
      gruende,
      hinweise,
      easybizEmpfohlen
    };
  });

  return { anlagen: ergebnisse, betreiber };
}

/* ═══════════════════════════════════════════════════════════════════════════
   3 · Einnahmen: Einspeisevergütung (steuerfrei) bzw. Gewerbebetrieb
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Nur angezeigte Schätzung der monatlichen Einspeisevergütung — wird NIE
 * automatisch angesetzt (kein Raten in der Haushaltsrechnung).
 * kWp × 950 kWh × Einspeiseanteil × ct/kWh ÷ 100 ÷ 12.
 */
export function schaetzeEinspeiseverguetungMonat(anlage) {
  const kwp = zahlDe(anlage?.leistungKwp);
  const ct = zahlDe(anlage?.einspeiseverguetungCtKwh);
  if (!(kwp > 0) || !(ct > 0) || !gefuellt(anlage?.eigenverbrauchProzent)) return null;
  const eigen = Math.min(100, Math.max(0, zahlDe(anlage.eigenverbrauchProzent)));

  return (kwp * PV_ERTRAG_KWH_JE_KWP * (1 - eigen / 100) * ct) / 100 / 12;
}

/** Erfasste Einspeisevergütung je Monat: Abschlag/Monat, sonst Jahresabrechnung ÷ 12. */
export function einspeiseverguetungMonat(anlage) {
  const monat = zahlDe(anlage?.einspeiseverguetungMonat);
  if (monat > 0) return { betrag: monat, quelle: 'monat' };
  const jahr = zahlDe(anlage?.einspeiseverguetungJahr);
  if (jahr > 0) return { betrag: jahr / 12, quelle: 'jahr' };

  return { betrag: 0, quelle: null };
}

/**
 * „Von der Bank als Einkommen anerkannt“ — ausdrückliche Angabe an der Anlage,
 * sonst Standard: steuerfrei/offen → anerkannt, wenn eine EEG-Vergütung
 * (Betrag) erfasst ist; gewerblich → anerkannt, wenn ein Gewinn erfasst ist.
 */
export function pvBankAnerkannt(anlage, status) {
  if (jaWert(anlage?.bankAnerkannt)) return true;
  if (neinWert(anlage?.bankAnerkannt)) return false;
  if (status === 'gewerblich') return gefuellt(anlage?.gewinnMonat);

  return einspeiseverguetungMonat(anlage).betrag > 0;
}

/**
 * Zuordnung der Solaranlagen zu den Einnahmepositionen.
 * @param {object[]} anlagen   proAnalyse.solaranlagen
 * @param {ReturnType<typeof pvSteuerEinordnung>} einordnung
 */
export function solarEinnahmenAuswertung(anlagen, einordnung) {
  const alle = liste(anlagen);
  const einspeisung = [];
  const gewerbe = [];
  alle.forEach((a, index) => {
    const e = einordnung?.anlagen?.[index];
    const status = e?.status ?? 'offen';
    const anerkannt = pvBankAnerkannt(a, status);
    const verguetung = einspeiseverguetungMonat(a);
    const basis = {
      index,
      id: a?.id ?? null,
      bezeichnung: String(a?.bezeichnung ?? '').trim() || `Anlage ${index + 1}`,
      leistungKwp: zahlDe(a?.leistungKwp),
      status,
      einordnungText: e?.text ?? '',
      anerkannt,
      verguetung: verguetung.betrag,
      verguetungQuelle: verguetung.quelle
    };
    if (status === 'gewerblich') {
      const gewinnErfasst = gefuellt(a?.gewinnMonat);
      const gewinn = zahlDe(a?.gewinnMonat);
      gewerbe.push({
        ...basis,
        gewinnErfasst,
        gewinn,
        angesetzt: anerkannt && gewinnErfasst ? gewinn : 0
      });
    } else {
      const schaetzung = schaetzeEinspeiseverguetungMonat(a);
      if (verguetung.betrag > 0 || schaetzung !== null) {
        einspeisung.push({
          ...basis,
          schaetzung,
          angesetzt: anerkannt ? verguetung.betrag : 0
        });
      }
    }
  });
  const sum = (arr, k) => arr.reduce((s, x) => s + (Number(x[k]) || 0), 0);

  return {
    einspeisung: {
      zeilen: einspeisung,
      summe: sum(einspeisung, 'verguetung'),
      angesetzt: sum(einspeisung, 'angesetzt')
    },
    gewerbe: {
      zeilen: gewerbe,
      summe: sum(gewerbe, 'gewinn'),
      angesetzt: sum(gewerbe, 'angesetzt')
    }
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   4 · Finanzierung je Anlage → Passiva/Ausgaben (ohne Doppelzählung)
   ═══════════════════════════════════════════════════════════════════════════ */

export const SOLAR_FINANZIERUNGSARTEN = [
  { wert: 'kredit', label: 'Kredit / Darlehen' },
  { wert: 'leasing', label: 'Leasing' },
  { wert: 'miete', label: 'Miete / Mietkauf' },
  { wert: 'pacht', label: 'Pacht' }
];

/**
 * Stabiler Schlüssel einer Verbindlichkeit der VEREINIGTEN Liste
 * (leseBilanzDaten().vereint.verbindlichkeiten): Pro-Id, sonst Klassik-Pfad,
 * sonst Pro-Index (nur Übergang — die Oberfläche vergibt beim Verknüpfen eine
 * Id, siehe SolarAnlagen.jsx).
 */
export function verbindlichkeitSchluessel(v) {
  if (gefuellt(v?.id)) return String(v.id);
  if (gefuellt(v?.klassikPfad)) return String(v.klassikPfad);
  if (v?.proIndex !== undefined && v?.proIndex !== null) return `pro-index-${v.proIndex}`;

  return '';
}

/**
 * Finanzierungen der Solaranlagen.
 *   · Kredit: Restschuld → Passiva (leer → Darlehensbetrag, gekennzeichnet),
 *     Rate → Ausgaben.
 *   · Leasing / Miete / Pacht: keine Restschuld, Rate → Ausgaben.
 *   · „Mit der Finanzierung ablösen“: Rate fällt aus den Ausgaben, Restschuld
 *     bleibt (dieselbe Regel wie bei Verbindlichkeiten).
 *   · Verknüpft mit einer erfassten Verbindlichkeit (verbindlichkeitId oder
 *     solaranlageId an der Verbindlichkeit): zählt NICHT zusätzlich — die
 *     Verbindlichkeit führt. Zeigt die Verknüpfung ins Leere, zählt die
 *     Solar-Finanzierung selbst (nichts fällt still weg).
 *
 * @param {object[]} anlagen            proAnalyse.solaranlagen
 * @param {object[]} verbindlichkeiten  vereint.verbindlichkeiten (Pro + Klassik)
 */
export function solarFinanzierungAuswertung(anlagen, verbindlichkeiten) {
  const verb = liste(verbindlichkeiten);
  const zeilen = [];
  liste(anlagen).forEach((a, index) => {
    const f = a?.finanzierung ?? {};
    if (!jaWert(f?.finanziert)) return;
    const art = String(f?.art ?? '') || 'kredit';
    const kredit = art === 'kredit';
    const linkId = String(f?.verbindlichkeitId ?? '').trim();
    const treffer = verb.find(
      (v) =>
        (linkId && verbindlichkeitSchluessel(v) === linkId) ||
        (gefuellt(a?.id) && String(v?.solaranlageId ?? '') === String(a.id))
    );
    const verknuepft = !!treffer;
    const verknuepfungFehlt = !!linkId && !treffer;
    const restschuldErfasst = gefuellt(f?.restschuld);
    const restschuldRoh = restschuldErfasst ? zahlDe(f.restschuld) : zahlDe(f?.darlehensbetrag);
    const restschuld = kredit ? restschuldRoh : 0;
    const rate = zahlDe(f?.rate);
    const abgeloest = jaWert(f?.abloesen);
    zeilen.push({
      index,
      id: a?.id ?? null,
      bezeichnung: String(a?.bezeichnung ?? '').trim() || `Anlage ${index + 1}`,
      art,
      glaeubiger: String(f?.glaeubiger ?? '').trim(),
      restschuld,
      restschuldAusDarlehensbetrag: kredit && !restschuldErfasst && restschuld > 0,
      rate,
      abgeloest,
      verknuepft,
      verknuepfungFehlt,
      zaehltRestschuld: verknuepft ? 0 : restschuld,
      zaehltRate: verknuepft || abgeloest ? 0 : rate
    });
  });
  const sum = (k) => zeilen.reduce((s, z) => s + z[k], 0);

  return {
    zeilen,
    restschuld: sum('zaehltRestschuld'),
    rate: sum('zaehltRate'),
    rateAbgeloest: zeilen
      .filter((z) => z.abgeloest && !z.verknuepft)
      .reduce((s, z) => s + z.rate, 0),
    anzahl: zeilen.length,
    anzahlVerknuepft: zeilen.filter((z) => z.verknuepft).length
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   5 · PV-Altangaben der Energieverträge (nur lesen, nichts löschen)
   ═══════════════════════════════════════════════════════════════════════════ */

/** PV-Felder, die bis 30.09.2026 im Energievertrag erfasst wurden. */
export const PV_ALT_FELDER = ['pvKwp', 'einspeisverg', 'maloEinspeis'];

export const energieVertragSchluessel = (v, index) =>
  gefuellt(v?.id) ? String(v.id) : `index-${index}`;

/**
 * Energieverträge mit PV-Angaben (Art „PV-Einspeisevertrag“ oder gefüllte
 * PV-Felder). `uebernommen` = es gibt schon eine Solaranlage mit
 * quelleEnergievertrag auf diesen Vertrag.
 */
export function pvAltdaten(energieVertraege, solaranlagen) {
  const quellen = new Set(
    liste(solaranlagen)
      .map((s) => String(s?.quelleEnergievertrag ?? ''))
      .filter(Boolean)
  );

  return liste(energieVertraege)
    .map((v, index) => ({ v, index }))
    .filter(
      ({ v }) => String(v?.art ?? '') === 'solar' || PV_ALT_FELDER.some((p) => gefuellt(v?.[p]))
    )
    .map(({ v, index }) => {
      const schluessel = energieVertragSchluessel(v, index);

      return {
        index,
        schluessel,
        art: v?.art ?? '',
        anbieter: String(v?.anbieter ?? '').trim(),
        pvKwp: v?.pvKwp,
        einspeisverg: v?.einspeisverg,
        maloEinspeis: v?.maloEinspeis,
        monat: String(v?.art ?? '') === 'solar' ? energieVertragMonat(v) : { betrag: 0 },
        uebernommen: quellen.has(schluessel)
      };
    });
}

/**
 * Neue Solaranlage aus den PV-Altangaben eines Energievertrags (Kopie — der
 * Energievertrag bleibt unverändert). Beim PV-Einspeisevertrag ist der
 * Abschlag die Einspeisevergütung.
 */
export function solaranlageAusAltdaten(vertrag, index) {
  const v = vertrag ?? {};
  const solar = String(v?.art ?? '') === 'solar';
  const neu = {
    bezeichnung: String(v?.anbieter ?? '').trim()
      ? `PV (aus Energievertrag ${v.anbieter})`
      : 'PV (aus Energievertrag)',
    betreiber: ['at1', 'at2'].includes(v?.inhaber)
      ? v.inhaber
      : v?.inhaber === 'beide'
        ? 'gemeinsam'
        : undefined,
    leistungKwp: gefuellt(v?.pvKwp) ? v.pvKwp : undefined,
    einspeiseverguetungCtKwh: gefuellt(v?.einspeisverg) ? v.einspeisverg : undefined,
    maloEinspeisung: gefuellt(v?.maloEinspeis) ? v.maloEinspeis : undefined,
    zaehlernummer: solar && gefuellt(v?.zaehlernr) ? v.zaehlernr : undefined,
    netzbetreiber: gefuellt(v?.netzbetreiber) ? v.netzbetreiber : undefined,
    inbetriebnahme: solar && gefuellt(v?.beginn) ? v.beginn : undefined,
    einspeiseverguetungMonat: solar && zahlDe(v?.monatBetrag) > 0 ? v.monatBetrag : undefined,
    einspeiseverguetungJahr: solar && zahlDe(v?.jahresBetrag) > 0 ? v.jahresBetrag : undefined,
    finanzierung: { finanziert: false },
    quelleEnergievertrag: energieVertragSchluessel(v, index)
  };

  return Object.fromEntries(Object.entries(neu).filter(([, w]) => w !== undefined));
}

/* ═══════════════════════════════════════════════════════════════════════════
   6 · Gesamtauswertung für berechneBilanzVoll
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * @param {object} d  leseBilanzDaten()-Ergebnis (energieVertraege,
 *        solaranlagen, solarObjektInfo, energieInLebenshaltungEnthalten)
 * @param {object[]} verbindlichkeiten vereinigte Verbindlichkeiten
 */
export function energieSolarBilanz(d, verbindlichkeiten) {
  const energie = energieAusgabenAuswertung(d?.energieVertraege, {
    inLebenshaltungEnthalten: d?.energieInLebenshaltungEnthalten === true
  });
  const einordnung = pvSteuerEinordnung(d?.solaranlagen, { objektInfo: d?.solarObjektInfo });
  const einnahmen = solarEinnahmenAuswertung(d?.solaranlagen, einordnung);
  const finanzierung = solarFinanzierungAuswertung(d?.solaranlagen, verbindlichkeiten);

  return { energie, einordnung, einnahmen, finanzierung };
}
