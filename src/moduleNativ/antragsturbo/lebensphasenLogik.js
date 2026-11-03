// ─────────────────────────────────────────────────────────────────────────────
// Bankprüflogik für die LEBENSPHASENPLANUNG — Parser + Bereichsprüfung.
//
// Martins Auftrag (verbatim): „die Lebensphasenplanung so detailliert wie bei
// der BHW machen, ggf. etwas umfangreicher, allerdings prüfen die Banken die
// Lebensphasen unterschiedlich. ein und ausklappbar das modul und wieder nach
// bankauswahl per dropdownmenü die bank auswählbar …, das dann wieder als
// Sachverständigen gutachten erzeugbar."
//
// ── ABLAGE ──────────────────────────────────────────────────────────────────
// Eine Logik ist eine BankRegel (src/server/modelle/BankRegel.js):
//   kriterium   'Lebensphasenplanung'
//   regelKlasse 'annahme'      → mutiert NIE den EP2-Body (bankRegelAnwenden.js)
//   operation   'hinweis', faktentreu false
//   wert        das hier geparste Objekt (Schema.Types.Mixed)
//
// ACHTUNG — BEWUSST KEIN EP2-KATALOGNAME: 'Lebensphasenplanung' steht so NICHT
// im EP2-Finanzierungskriterien-Katalog (anders als
// 'Ansatz Einnahmen aus selbständiger Tätigkeit' in selbstNettoLogik.js oder
// 'Rentenbetrachtung' in feldAbleitung.js). Die Kapitaldienstfähigkeit über die
// Lebensphasen ist eine bankinterne Haushaltsrechnung, für die EP2 kein
// Katalogfeld führt. Das Literal ist deshalb ein EIGENER Kriteriumsschlüssel
// dieser Suite — nicht „aufhübschen“ und nicht gegen einen EP2-Namen tauschen,
// sonst mischen sich zwei fachlich verschiedene Regelbestände in derselben
// Collection.
//
// 1:1-Vorbild ist die Selbständigen-Kalkulationslogik (selbstNettoLogik.js,
// CRUD in api/antragsturbo/bank-regeln.js).
//
// ── ZWEI FUNKTIONEN, ZWEI HÄRTEN ────────────────────────────────────────────
//   parseLebensphasenLogik()  LESEN     — tolerant: Objekt oder JSON-String,
//                                         Unsinn wird verworfen, Ergebnis null
//                                         bei leerer/unlesbarer Regel.
//   pruefeLebensphasenLogik() SCHREIBEN — streng: unplausible Zahlen führen zu
//                                         einer Fehlermeldung (400), damit ein
//                                         Tippfehler beim Pflegen auffällt
//                                         statt still zu verschwinden.
//
// REINE FUNKTIONEN, KEINE IMPORTE — Server (api/antragsturbo/bank-regeln.js),
// Browser (pro/nativ/module/lebensphasen/LebensphasenPlanung.jsx) und
// scripts/lebensphasenAssertions.mjs laden dieselbe Datei.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Kriteriumsschlüssel der BankRegel. KEIN EP2-Katalogname (siehe Kopfkommentar)
 * — die Lebensphasen-Haushaltsrechnung ist ein eigenes, bankinternes Kriterium.
 */
export const LEBENSPHASEN_KRITERIUM = 'Lebensphasenplanung';

/** Typkennung in BankRegel.wert — trennt diese Regel von Rentenformel & Co. */
export const LEBENSPHASEN_TYP = 'lebensphasenLogik';

/** Wie die Rate ab Zinsbindungsende angesetzt wird. */
export const ANSCHLUSS_RATEN_REGELN = ['maxAusBestandUndStress', 'nurStress', 'bestandBleibt'];

export const ANSCHLUSS_RATEN_LABEL = {
  maxAusBestandUndStress: 'Höherer Wert aus bisheriger Rate und Stressrate (BHW-Verfahren)',
  nurStress: 'Immer die Stressrate auf die Restschuld',
  bestandBleibt: 'Bisherige Rate bleibt (kein Anschluss-Stresstest)'
};

/** Wie weit der Betrachtungshorizont reicht. */
export const HORIZONTE = ['volltilgungUndRente', 'volltilgung', 'rente'];

export const HORIZONT_LABEL = {
  volltilgungUndRente: 'bis Volltilgung UND mindestens bis Renteneintritt',
  volltilgung: 'bis zum letzten Darlehensereignis (BHW-Verhalten)',
  rente: 'bis zum letzten Renteneintritt'
};

/**
 * Zulässige Wertebereiche (Spezifikation: Quote 0–100, Zins 0–15,
 * Beträge 0–5000). Bewusst weit: es gibt Banken, die Mieten voll ansetzen,
 * und solche, die gar keinen Anschluss-Stresstest rechnen.
 */
export const LP_GRENZEN = {
  mietanrechnungsQuote: [0, 100],
  anschlussStressZins: [0, 15],
  kfzPauschaleProFahrzeug: [0, 5000],
  kfzAnteilImExistenzminimum: [0, 5000],
  existenzminimumEinePerson: [0, 5000],
  existenzminimumErwachsene: [0, 5000],
  existenzminimumProKind: [0, 5000],
  mindestUeberschuss: [0, 5000],
  kindergeldBisAlter: [0, 30],
  haushaltBisAlter: [0, 40]
};

/** Zahlenfelder der Logik (Reihenfolge = Anzeige im Pflege-Dialog). */
export const LP_ZAHLFELDER = [
  'mietanrechnungsQuote',
  'anschlussStressZins',
  'kfzPauschaleProFahrzeug',
  'kfzAnteilImExistenzminimum',
  'existenzminimumEinePerson',
  'existenzminimumErwachsene',
  'existenzminimumProKind',
  'mindestUeberschuss',
  'kindergeldBisAlter',
  'haushaltBisAlter'
];

export const LP_FELD_LABEL = {
  mietanrechnungsQuote: 'Mietanrechnung (% der Kaltmiete)',
  anschlussStressZins: 'Anschluss-Stresszins (% p. a.)',
  anschlussRatenRegel: 'Rate ab Zinsbindungsende',
  kfzPauschaleProFahrzeug: 'Kfz-Mindestpauschale je Fahrzeug (€)',
  kfzAnteilImExistenzminimum: 'Kfz-Anteil bereits im Existenzminimum (€ je Fahrzeug)',
  existenzminimumEinePerson: 'Existenzminimum 1 Erwachsener (€)',
  existenzminimumErwachsene: 'Existenzminimum 2 Erwachsene (€)',
  existenzminimumProKind: 'Existenzminimum je Kind (€)',
  mindestUeberschuss: 'Geforderter Mindestüberschuss (€)',
  kindergeldBisAlter: 'Kindergeld bis Alter (Jahre)',
  haushaltBisAlter: 'Kind im Haushalt bis Alter (Jahre)',
  horizont: 'Betrachtungshorizont'
};

/** Obergrenzen, damit eine Regel nicht zur Datenhalde wird. */
const MAX_UNTERLAGEN = 40;
const MAX_LABEL = 160;
const MAX_HINWEIS = 400;
const MAX_FREITEXT = 2000;

/** Anforderungsgrade einer Unterlage (identisch zu selbstNettoLogik.js). */
export const LP_UNTERLAGE_ANFORDERUNGEN = ['zwingend', 'alternativ', 'optional'];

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
 * Eine Unterlagen-Zeile normalisieren (welche Nachweise die Bank für die
 * Lebensphasenbetrachtung sehen will — z. B. Renteninformation, Mietverträge).
 * Ohne `label` ist die Zeile wertlos → null.
 */
export function lpUnterlageKanon(roh) {
  const q = typeof roh === 'string' ? { label: roh } : alsObjekt(roh);
  if (!q) return null;
  const label = text(q.label ?? q.name ?? q.unterlage, MAX_LABEL);
  if (!label) return null;
  const anforderungRoh = String(q.anforderung ?? q.pflicht ?? '')
    .toLowerCase()
    .trim();
  const anforderung = LP_UNTERLAGE_ANFORDERUNGEN.includes(anforderungRoh)
    ? anforderungRoh
    : 'zwingend';
  const hinweis = text(q.hinweis, MAX_HINWEIS);

  return { label, anforderung, ...(hinweis ? { hinweis } : {}) };
}

/**
 * TOLERANTER Parser für BankRegel.wert (Lesepfad).
 * Nur tatsächlich gepflegte Felder wandern ins Ergebnis — die Lücken füllt der
 * Rechenkern mit seiner Standard-Näherung (lebensphasenRechnen.js LP_STANDARD).
 *
 * @param {unknown} wert Objekt oder JSON-String
 * @returns {object|null} normalisierte Logik oder null (unlesbar/leer)
 */
export function parseLebensphasenLogik(wert) {
  const v = alsObjekt(wert);
  if (!v) return null;

  // Fremder Typ (z. B. eine Rentenformel) gehört nicht hierher. Fehlt der Typ,
  // wird die Regel akzeptiert — das Kriterium hat sie bereits zugeordnet.
  const typ = String(v.typ ?? '').trim();
  if (typ && typ !== LEBENSPHASEN_TYP) return null;

  const aus = { typ: LEBENSPHASEN_TYP };

  LP_ZAHLFELDER.forEach((feld) => {
    const [min, max] = LP_GRENZEN[feld];
    const n = zahl(v[feld]);
    if (n !== null && n >= min && n <= max) aus[feld] = n;
  });

  const regel = String(v.anschlussRatenRegel ?? '').trim();
  if (ANSCHLUSS_RATEN_REGELN.includes(regel)) aus.anschlussRatenRegel = regel;

  const horizont = String(v.horizont ?? '').trim();
  if (HORIZONTE.includes(horizont)) aus.horizont = horizont;

  const unterlagen = (Array.isArray(v.unterlagen) ? v.unterlagen : [])
    .map(lpUnterlageKanon)
    .filter(Boolean)
    .slice(0, MAX_UNTERLAGEN);
  if (unterlagen.length) aus.unterlagen = unterlagen;

  const freitext = text(v.freitext, MAX_FREITEXT);
  if (freitext) aus.freitext = freitext;

  // Eine Regel ohne einen einzigen verwertbaren Inhalt ist keine Logik.
  const hatInhalt =
    LP_ZAHLFELDER.some((feld) => aus[feld] !== undefined) ||
    !!aus.anschlussRatenRegel ||
    !!aus.horizont ||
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
export function pruefeLebensphasenLogik(roh) {
  const v = alsObjekt(roh);
  if (!v) return { ok: false, wert: null, fehler: ['Prüflogik ist kein Objekt.'] };

  const fehler = [];
  const typ = String(v.typ ?? '').trim();
  if (typ && typ !== LEBENSPHASEN_TYP) {
    fehler.push(`Unbekannter Logik-Typ „${typ}“ — erwartet wird „${LEBENSPHASEN_TYP}“.`);
  }

  LP_ZAHLFELDER.forEach((feld) => {
    if (v[feld] === '' || v[feld] === null || v[feld] === undefined) return;
    const [min, max] = LP_GRENZEN[feld];
    const n = zahl(v[feld]);
    if (n === null || n < min || n > max) {
      fehler.push(`${LP_FELD_LABEL[feld]}: ${min}–${max} erwartet.`);
    }
  });

  const regel = v.anschlussRatenRegel;
  if (regel !== undefined && regel !== null && String(regel).trim() !== '') {
    if (!ANSCHLUSS_RATEN_REGELN.includes(String(regel).trim())) {
      fehler.push(
        `${LP_FELD_LABEL.anschlussRatenRegel}: ${ANSCHLUSS_RATEN_REGELN.join(' | ')} erwartet.`
      );
    }
  }

  const horizont = v.horizont;
  if (horizont !== undefined && horizont !== null && String(horizont).trim() !== '') {
    if (!HORIZONTE.includes(String(horizont).trim())) {
      fehler.push(`${LP_FELD_LABEL.horizont}: ${HORIZONTE.join(' | ')} erwartet.`);
    }
  }

  // Fachliche Kreuzprüfung: der im Existenzminimum enthaltene Kfz-Anteil darf
  // die Pauschale nicht übersteigen — sonst würde die Gegenzeile die Kfz-Kosten
  // ins Positive drehen und der Haushalt „verdient“ am Auto.
  const pausch = zahl(v.kfzPauschaleProFahrzeug);
  const anteil = zahl(v.kfzAnteilImExistenzminimum);
  if (pausch !== null && anteil !== null && anteil > pausch) {
    fehler.push('Kfz-Anteil im Existenzminimum darf die Kfz-Mindestpauschale nicht übersteigen.');
  }

  // Ein Erwachsener darf nicht mehr Existenzminimum brauchen als zwei.
  const eins = zahl(v.existenzminimumEinePerson);
  const zwei = zahl(v.existenzminimumErwachsene);
  if (eins !== null && zwei !== null && eins > zwei) {
    fehler.push('Existenzminimum für 1 Erwachsenen darf nicht über dem für 2 Erwachsene liegen.');
  }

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
      if (anforderung && !LP_UNTERLAGE_ANFORDERUNGEN.includes(anforderung)) {
        fehler.push(
          `Unterlage ${i + 1}: Anforderung muss ${LP_UNTERLAGE_ANFORDERUNGEN.join(' | ')} sein.`
        );
      }
    });
  }

  if (fehler.length) return { ok: false, wert: null, fehler };

  const wert = parseLebensphasenLogik({ ...v, typ: LEBENSPHASEN_TYP });
  if (!wert) {
    return {
      ok: false,
      wert: null,
      fehler: [
        'Die Prüflogik enthält keinen verwertbaren Inhalt — mindestens einen Parameter, eine Unterlage oder einen Freitext angeben.'
      ]
    };
  }

  return { ok: true, wert, fehler: [] };
}

/**
 * Kurztext einer Logik für Dropdown-Fußzeilen und Listen.
 * Nennt nur die tatsächlich gepflegten Abweichungen — nichts wird erfunden.
 */
export function lebensphasenLogikKurztext(logik) {
  const l = parseLebensphasenLogik(logik);
  if (!l) return '';
  const teile = [];
  const komma = (n) => String(n).replace('.', ',');
  if (l.mietanrechnungsQuote !== undefined) teile.push(`Miete ${komma(l.mietanrechnungsQuote)} %`);
  if (l.anschlussStressZins !== undefined) {
    teile.push(`Stresszins ${komma(l.anschlussStressZins)} %`);
  }
  if (l.anschlussRatenRegel) teile.push(ANSCHLUSS_RATEN_LABEL[l.anschlussRatenRegel]);
  if (l.kfzPauschaleProFahrzeug !== undefined) {
    teile.push(`Kfz ${komma(l.kfzPauschaleProFahrzeug)} €`);
  }
  if (l.existenzminimumErwachsene !== undefined) {
    teile.push(`ExMin ${komma(l.existenzminimumErwachsene)} €`);
  }
  if (l.existenzminimumProKind !== undefined) {
    teile.push(`je Kind ${komma(l.existenzminimumProKind)} €`);
  }
  if (l.mindestUeberschuss !== undefined) {
    teile.push(`Mindestüberschuss ${komma(l.mindestUeberschuss)} €`);
  }
  if (l.horizont) teile.push(HORIZONT_LABEL[l.horizont]);
  if (l.unterlagen) teile.push(`${l.unterlagen.length} Unterlagen`);

  return teile.join(' · ');
}

export default parseLebensphasenLogik;
