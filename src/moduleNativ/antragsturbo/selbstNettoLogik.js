// ─────────────────────────────────────────────────────────────────────────────
// Bankkalkulationslogik für Selbständigen-Netto — Parser + Bereichsprüfung.
//
// Martins Auftrag (verbatim): „die Ausweisung des Nettos sollte per dropdown
// nach der jeweiligen bankkalkulationslogik auswählbar sein. wäre sparkasse
// vorderpfalz dann berechnet bibi das nettoeinkommen anhand der vorgegeben
// berechnungslogik der sparkasse vorderpfalz, oder auch anderer in der
// Wissensdatenbank hinterlegten logiken. auch die checkliste die für die
// jeweilige bank für die Selbständigen ist muss dann kurz hier erscheinen […]
// manche banken wollen vielleicht den JA25 zwingend haben die andere sagt uns
// reicht auch ein vorläufiger oder eine BWA incl. Susa, dass ist wichtig oder
// businessplan."
//
// ── ABLAGE ──────────────────────────────────────────────────────────────────
// Eine Logik ist eine BankRegel (src/server/modelle/BankRegel.js):
//   kriterium   'Ansatz Einnahmen aus selbständiger Tätigkeit'  (EP2-Katalogname)
//   regelKlasse 'annahme'      → mutiert NIE den EP2-Body (bankRegelAnwenden.js)
//   operation   'hinweis', faktentreu false
//   wert        das hier geparste Objekt (Schema.Types.Mixed)
//
// 1:1-Vorbild ist die Rentenformel (parseRentenFormel in feldAbleitung.js,
// Laden in bankKontext.server.js, CRUD in api/antragsturbo/bank-regeln.js).
//
// ── ZWEI FUNKTIONEN, ZWEI HÄRTEN ────────────────────────────────────────────
//   parseSelbstNettoLogik()  LESEN  — tolerant: Objekt oder JSON-String,
//                                     Unsinn wird verworfen, Ergebnis null bei
//                                     leerer/unlesbarer Regel.
//   pruefeSelbstNettoLogik() SCHREIBEN — streng: unplausible Zahlen führen zu
//                                     einer Fehlermeldung (400), damit ein
//                                     Tippfehler beim Pflegen auffällt statt
//                                     still zu verschwinden.
//
// REINE FUNKTIONEN, KEINE IMPORTE — Server (api/antragsturbo/bank-regeln.js),
// Browser (pro/nativ/module/einkommen-kalkulatoren/SelbstaendigenNettoBlock.jsx)
// und scripts/bankLogikAssertions.mjs laden dieselbe Datei.
// ─────────────────────────────────────────────────────────────────────────────

/** EP2-Katalogname des Kriteriums — genau so heißt es in den EP2-Finanzierungskriterien. */
export const SELBST_NETTO_KRITERIUM = 'Ansatz Einnahmen aus selbständiger Tätigkeit';

/** Typkennung in BankRegel.wert — trennt diese Regel von der Rentenformel. */
export const SELBST_NETTO_TYP = 'selbstNettoLogik';

/** Anforderungsgrade einer Unterlage (Checkliste im Widget). */
export const UNTERLAGE_ANFORDERUNGEN = ['zwingend', 'alternativ', 'optional'];

export const UNTERLAGE_LABEL = {
  zwingend: 'zwingend',
  alternativ: 'alternativ',
  optional: 'optional'
};

/**
 * Zulässige Wertebereiche. Bewusst weiter als die Modul-Empfehlung
 * (Sicherheitsabschlag 10–25 %): es gibt Banken ohne jeden Abschlag.
 */
export const LOGIK_GRENZEN = {
  abschlagProzent: [0, 50],
  afaAnteilProzent: [0, 100],
  avPauschaleProzent: [0, 100],
  historieMinMonate: [0, 600],
  historieVollMonate: [0, 600],
  einAuftraggeberFaktor: [0, 1],
  gewicht: [0, 100]
};

/** Zahlenfelder der Logik (Reihenfolge = Anzeige im Pflege-Dialog). */
export const LOGIK_ZAHLFELDER = [
  'afaAnteilProzent',
  'abschlagProzent',
  'avPauschaleProzent',
  'historieMinMonate',
  'historieVollMonate',
  'einAuftraggeberFaktor'
];

export const LOGIK_FELD_LABEL = {
  'gewichte.vorjahr': 'Gewicht Vorjahr',
  'gewichte.vorvorjahr': 'Gewicht Vorvorjahr',
  'gewichte.laufend': 'Gewicht laufendes Jahr',
  afaAnteilProzent: 'AfA-Anteil anerkannt (%)',
  abschlagProzent: 'Sicherheitsabschlag (%)',
  avPauschaleProzent: 'Altersvorsorge-Pauschale (%)',
  historieMinMonate: 'Mindest-Historie (Monate)',
  historieVollMonate: 'Volle Anrechnung ab (Monate)',
  einAuftraggeberFaktor: 'Faktor bei einem Auftraggeber (0–1)'
};

/** Obergrenzen, damit eine Regel nicht zur Datenhalde wird. */
const MAX_UNTERLAGEN = 40;
const MAX_LABEL = 160;
const MAX_HINWEIS = 400;
const MAX_FREITEXT = 2000;

const zahl = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);

  return Number.isFinite(n) ? n : null;
};

const text = (v, max) =>
  String(v ?? '')
    .trim()
    .slice(0, max);

/** Objekt oder JSON-String → Objekt (oder null). */
function alsObjekt(wert) {
  let v = wert;
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v);
    } catch {
      return null;
    }
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;

  return v;
}

/**
 * Eine Unterlagen-Zeile normalisieren.
 * Ohne `label` ist die Zeile wertlos → null. Unbekannte Anforderungsgrade
 * werden auf 'zwingend' gesetzt, denn eine Bank, die eine Unterlage nennt,
 * verlangt sie im Zweifel.
 */
export function unterlageKanon(roh) {
  const q = typeof roh === 'string' ? { label: roh } : alsObjekt(roh);
  if (!q) return null;
  const label = text(q.label ?? q.name ?? q.unterlage, MAX_LABEL);
  if (!label) return null;
  const anforderungRoh = String(q.anforderung ?? q.pflicht ?? '')
    .toLowerCase()
    .trim();
  const anforderung = UNTERLAGE_ANFORDERUNGEN.includes(anforderungRoh)
    ? anforderungRoh
    : 'zwingend';
  const hinweis = text(q.hinweis, MAX_HINWEIS);

  return { label, anforderung, ...(hinweis ? { hinweis } : {}) };
}

/**
 * TOLERANTER Parser für BankRegel.wert (Lesepfad).
 *
 * @param {unknown} wert Objekt oder JSON-String
 * @returns {object|null} normalisierte Logik oder null (unlesbar/leer)
 */
export function parseSelbstNettoLogik(wert) {
  const v = alsObjekt(wert);
  if (!v) return null;

  // Fremder Typ (z. B. eine Rentenformel) gehört nicht hierher. Fehlt der Typ,
  // wird die Regel akzeptiert — das Kriterium hat sie bereits zugeordnet.
  const typ = String(v.typ ?? '').trim();
  if (typ && typ !== SELBST_NETTO_TYP) return null;

  const aus = { typ: SELBST_NETTO_TYP };

  const gRoh = alsObjekt(v.gewichte);
  if (gRoh) {
    const [gMin, gMax] = LOGIK_GRENZEN.gewicht;
    const gewichte = {};
    ['vorjahr', 'vorvorjahr', 'laufend'].forEach((feld) => {
      const n = zahl(gRoh[feld]);
      if (n !== null && n >= gMin && n <= gMax) gewichte[feld] = n;
    });
    if (Object.keys(gewichte).length) aus.gewichte = gewichte;
  }

  LOGIK_ZAHLFELDER.forEach((feld) => {
    const [min, max] = LOGIK_GRENZEN[feld];
    const n = zahl(v[feld]);
    if (n !== null && n >= min && n <= max) aus[feld] = n;
  });

  const unterlagen = (Array.isArray(v.unterlagen) ? v.unterlagen : [])
    .map(unterlageKanon)
    .filter(Boolean)
    .slice(0, MAX_UNTERLAGEN);
  if (unterlagen.length) aus.unterlagen = unterlagen;

  const freitext = text(v.freitext, MAX_FREITEXT);
  if (freitext) aus.freitext = freitext;

  // Eine Regel ohne einen einzigen verwertbaren Inhalt ist keine Logik.
  const hatInhalt =
    !!aus.gewichte ||
    LOGIK_ZAHLFELDER.some((feld) => aus[feld] !== undefined) ||
    !!aus.unterlagen ||
    !!aus.freitext;

  return hatInhalt ? aus : null;
}

/**
 * STRENGE Prüfung für den Schreibpfad.
 * Unplausible Zahlen sind hier ein Fehler (der Pflegende soll es merken);
 * unbekannte Felder werden still verworfen.
 *
 * @param {unknown} roh
 * @returns {{ok:boolean, wert:object|null, fehler:string[]}}
 */
export function pruefeSelbstNettoLogik(roh) {
  const v = alsObjekt(roh);
  if (!v) return { ok: false, wert: null, fehler: ['Kalkulationslogik ist kein Objekt.'] };

  const fehler = [];
  const typ = String(v.typ ?? '').trim();
  if (typ && typ !== SELBST_NETTO_TYP) {
    fehler.push(`Unbekannter Logik-Typ „${typ}“ — erwartet wird „${SELBST_NETTO_TYP}“.`);
  }

  const gRoh = alsObjekt(v.gewichte);
  if (gRoh) {
    const [gMin, gMax] = LOGIK_GRENZEN.gewicht;
    ['vorjahr', 'vorvorjahr', 'laufend'].forEach((feld) => {
      if (gRoh[feld] === '' || gRoh[feld] === null || gRoh[feld] === undefined) return;
      const n = zahl(gRoh[feld]);
      if (n === null || n < gMin || n > gMax) {
        fehler.push(`${LOGIK_FELD_LABEL[`gewichte.${feld}`]}: ${gMin}–${gMax} erwartet.`);
      }
    });
  }

  LOGIK_ZAHLFELDER.forEach((feld) => {
    if (v[feld] === '' || v[feld] === null || v[feld] === undefined) return;
    const [min, max] = LOGIK_GRENZEN[feld];
    const n = zahl(v[feld]);
    if (n === null || n < min || n > max) {
      fehler.push(`${LOGIK_FELD_LABEL[feld]}: ${min}–${max} erwartet.`);
    }
  });

  if (v.unterlagen !== undefined && !Array.isArray(v.unterlagen)) {
    fehler.push('Unterlagen müssen als Liste übergeben werden.');
  }
  if (Array.isArray(v.unterlagen)) {
    if (v.unterlagen.length > MAX_UNTERLAGEN) {
      fehler.push(`Höchstens ${MAX_UNTERLAGEN} Unterlagen je Bank.`);
    }
    v.unterlagen.forEach((u, i) => {
      const q = typeof u === 'string' ? { label: u } : alsObjekt(u);
      const label = text(q?.label ?? q?.name ?? q?.unterlage, MAX_LABEL);
      const anforderung = String(q?.anforderung ?? '')
        .toLowerCase()
        .trim();
      if (!label) fehler.push(`Unterlage ${i + 1}: Bezeichnung fehlt.`);
      if (anforderung && !UNTERLAGE_ANFORDERUNGEN.includes(anforderung)) {
        fehler.push(
          `Unterlage ${i + 1}: Anforderung muss ${UNTERLAGE_ANFORDERUNGEN.join(' | ')} sein.`
        );
      }
    });
  }

  if (fehler.length) return { ok: false, wert: null, fehler };

  const wert = parseSelbstNettoLogik({ ...v, typ: SELBST_NETTO_TYP });
  if (!wert) {
    return {
      ok: false,
      wert: null,
      fehler: [
        'Die Logik enthält keinen verwertbaren Inhalt — mindestens einen Parameter, eine Unterlage oder einen Freitext angeben.'
      ]
    };
  }

  return { ok: true, wert, fehler: [] };
}

/**
 * Kurztext einer Logik für Dropdown-Fußzeilen und Listen.
 * Nennt nur die tatsächlich gepflegten Abweichungen — nichts wird erfunden.
 */
export function logikKurztext(logik) {
  const l = parseSelbstNettoLogik(logik);
  if (!l) return '';
  const teile = [];
  if (l.gewichte) {
    const g = l.gewichte;
    teile.push(
      `Gewichtung ${[g.vorjahr, g.vorvorjahr, g.laufend]
        .map((w) => (w === undefined ? '–' : w))
        .join(' · ')}`
    );
  }
  if (l.afaAnteilProzent !== undefined) teile.push(`AfA ${l.afaAnteilProzent} %`);
  if (l.abschlagProzent !== undefined) teile.push(`Abschlag ${l.abschlagProzent} %`);
  if (l.avPauschaleProzent !== undefined) teile.push(`AV-Pauschale ${l.avPauschaleProzent} %`);
  if (l.historieMinMonate !== undefined) teile.push(`ab ${l.historieMinMonate} Mon.`);
  if (l.historieVollMonate !== undefined) teile.push(`voll ab ${l.historieVollMonate} Mon.`);
  if (l.einAuftraggeberFaktor !== undefined) {
    teile.push(`1 Auftraggeber × ${l.einAuftraggeberFaktor}`);
  }
  if (l.unterlagen) teile.push(`${l.unterlagen.length} Unterlagen`);

  return teile.join(' · ');
}

/**
 * Sucht in einem EP2-Kriterienblock (Bibi-Wissen typ 'kriterium',
 * daten.kriterien[]) den Eintrag zum Ansatz selbständiger Einkünfte.
 * Umlaut- und schreibweisentolerant, weil der Katalogtext aus EP2 kommt.
 */
export function findeEp2Kriterium(kriterien) {
  // Umlaute UND ihre ae/oe/ue-Umschreibung auf denselben Buchstaben ziehen —
  // EP2-Kataloge und Importe schreiben beides („selbständiger“/„selbstaendiger“).
  // Wird auf BEIDE Seiten des Vergleichs angewandt, deshalb unschädlich.
  const flach = (s) =>
    String(s ?? '')
      .toLowerCase()
      .replace(/ä/g, 'a')
      .replace(/ö/g, 'o')
      .replace(/ü/g, 'u')
      .replace(/ß/g, 'ss')
      .replace(/ae/g, 'a')
      .replace(/oe/g, 'o')
      .replace(/ue/g, 'u')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const ziel = flach(SELBST_NETTO_KRITERIUM);
  const liste = Array.isArray(kriterien) ? kriterien : [];

  return (
    liste.find((k) => flach(k?.kriterium) === ziel) ??
    liste.find((k) => {
      const f = flach(k?.kriterium);

      return f.includes('selbstandig') && (f.includes('ansatz') || f.includes('einnahmen'));
    }) ??
    null
  );
}

export default parseSelbstNettoLogik;
