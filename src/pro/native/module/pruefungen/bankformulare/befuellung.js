// ─────────────────────────────────────────────────────────────────────────────
// Bankformulare — Zuordnung × Falldaten → Füllanweisungen je Blatt.
//
// Reine Datenschicht (kein PDF, kein fs): läuft in API-Route und Assertions.
// Das Schreiben ins PDF macht server/pdf/acroBefuellung.js.
//
// ── ZUORDNUNGSDATEI (public/formulare/banken/<id>.json) ─────────────────────
// {
//   "id", "titel", "typ", "banken": ["…"], "seiten",
//   "je": "objekt" | "vermietetesObjekt"     // optional: ein PDF je Objekt
//   "felder": { "<PDF-Feld>": SPEC },
//   "tabellen": [ { "quelle": "objekt.einheiten", "filter"?: "gewerblich", "filterNicht"?: "…",
//                   "zeilen": [ { "<PDF-Feld>": SPEC }, … ] } ]   // je Zeile
// }
// SPEC ist entweder ein Wortschatz-Schlüssel ("at1.nachname") oder ein Objekt:
//   { "q": Schlüssel | [Schlüssel…], "join": " / ",  // mehrere Werte verbinden
//     "f": "text"|"euro"|"euroGanz"|"zahl"|"zahlGanz"|"prozent"|"datum"|"mmjj"|"mmjjKurz"|"jahr"|"jaNein"|"ttmmjjjj"|"teur" (Tausend Euro, 1 Nachkommastelle),
//     "vor": "Mieter: ",                              // Vortext, nur wenn ein Wert da ist
//     "text": "fester Text",                          // Konstante
//     "wenn": "verheiratet" | true,                   // Ankreuzfeld: an, wenn gleich
//     "werte": { "<Wert>": "<Exportwert>" },          // Optionsgruppe/Auswahlliste/
//                                                     // Ankreuzgruppe unter einem Namen
//     "nurWenn": "gewerblich", "nurWennNicht": "…" }  // Zeilenbedingung (Ja/Nein-Merkmal)
// In Tabellenzeilen gilt ein Schlüssel zuerst relativ zur Zeile ("mieter"),
// sonst global; "#" ist die laufende Nummer.
//
// KAPAZITÄT: Reichen die Zeilen einer Tabelle nicht, entsteht ein WEITERES
// Blatt desselben Formulars mit den Folgezeilen (Kopffelder wiederholt) —
// nichts wird abgeschnitten.
// ─────────────────────────────────────────────────────────────────────────────
import { falldaten, WORTSCHATZ } from './falldaten';

const leer = (v) => v === undefined || v === null || v === '' || v === false;

/** Wert eines Schlüssels im Baum ("at1.nachname", "objekt.einheiten"). */
export function lies(baum, schluessel) {
  return String(schluessel)
    .split('.')
    .reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), baum);
}

const deZahl = (n, stellen, tausender) =>
  new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: stellen,
    maximumFractionDigits: stellen,
    useGrouping: tausender
  }).format(n);

/** Formatierung nach Vorgabe; Zahlen ohne Vorgabe als Euro mit Komma. */
export function formatiere(wert, format) {
  if (leer(wert)) return '';
  if (wert === true) return 'ja';
  const n = typeof wert === 'number' ? wert : NaN;
  switch (format) {
    case 'euro':
      return Number.isFinite(n) ? deZahl(n, 2, true) : String(wert);
    case 'euroGanz':
      return Number.isFinite(n) ? deZahl(Math.round(n), 0, true) : String(wert);
    case 'zahl':
      return Number.isFinite(n)
        ? String(Math.round(n * 100) / 100).replace('.', ',')
        : String(wert);
    case 'zahlGanz':
      return Number.isFinite(n) ? String(Math.round(n)) : String(wert);
    case 'prozent':
      return Number.isFinite(n) ? deZahl(n, 2, false) : String(wert);
    case 'teur':
      return Number.isFinite(n) ? deZahl(Math.round(n / 100) / 10, 1, true) : String(wert);
    case 'mmjj': {
      const m = /^(\d{2})\.(\d{2})\.\d{2}(\d{2})$/.exec(String(wert));
      return m ? `${m[2]}/${m[3]}` : String(wert);
    }
    case 'mmjjKurz': {
      const m = /^(\d{2})\.(\d{2})\.\d{2}(\d{2})$/.exec(String(wert));
      return m ? `${m[2]}${m[3]}` : String(wert);
    }
    case 'ttmmjjjj':
      return String(wert).replace(/\./g, '');
    case 'jahr': {
      const m = /(\d{4})$/.exec(String(wert));
      return m ? m[1] : String(wert);
    }
    case 'jaNein':
      return wert ? 'ja' : 'nein';
    case 'text':
    case 'datum':
      return String(wert);
    default:
      return Number.isFinite(n) ? deZahl(n, 2, true) : String(wert);
  }
}

/** SPEC normalisieren. */
const spec = (s) => (typeof s === 'string' ? { q: s } : (s ?? {}));

/**
 * Wert einer SPEC. `zeile` ist der Zeilenkontext (Tabellen), `index` die
 * Zeilennummer ab 0. Rückgabe: { art: 'text'|'kreuz'|'auswahl', wert, schluessel[] }
 */
export function werteAus(rohSpec, baum, zeile = null, index = 0) {
  const s = spec(rohSpec);
  const schluessel = s.q === undefined ? [] : Array.isArray(s.q) ? s.q : [s.q];
  const holen = (k) => {
    if (k === '#') return String(index + 1);
    if (zeile && !k.includes('.') && k in zeile) return zeile[k];
    if (zeile && k.includes('.')) {
      const relativ = lies(zeile, k);
      if (relativ !== undefined) return relativ;
    }

    return lies(baum, k);
  };

  // Zeilenbedingung: Wert nur, wenn ein Ja/Nein-Merkmal der Zeile zutrifft
  // (z. B. getrennte Spalten „Fläche Wohnen" / „Fläche Gewerbe").
  if (zeile && s.nurWenn && !zeile[s.nurWenn]) return { art: 'text', wert: '', schluessel: [] };
  if (zeile && s.nurWennNicht && zeile[s.nurWennNicht])
    return { art: 'text', wert: '', schluessel: [] };

  let roh;
  if (s.text !== undefined) roh = s.text;
  else if (schluessel.length > 1) {
    roh = schluessel
      .map((k) => formatiere(holen(k), s.f))
      .filter(Boolean)
      .join(s.join ?? ' ');
  } else if (schluessel.length === 1) roh = holen(schluessel[0]);

  if (s.wenn !== undefined) {
    const an =
      s.wenn === true
        ? roh === true || String(roh).toLowerCase() === 'ja'
        : String(roh ?? '').toLowerCase() === String(s.wenn).toLowerCase();

    return { art: 'kreuz', wert: an, schluessel, leer: leer(roh) && roh !== false };
  }
  if (s.werte) {
    const treffer = Object.entries(s.werte).find(
      ([k]) => String(k).toLowerCase() === String(roh ?? '').toLowerCase()
    );

    return {
      art: 'auswahl',
      wert: treffer ? treffer[1] : '',
      schluessel,
      leer: leer(roh) && roh !== false
    };
  }

  const text = typeof roh === 'string' && schluessel.length > 1 ? roh : formatiere(roh, s.f);

  return { art: 'text', wert: text && s.vor ? `${s.vor}${text}` : text, schluessel, leer: !text };
}

/** Klartext eines Schlüssels für Lückenmeldungen. */
const klartext = (k, prefix = '') => {
  const voll = prefix ? `${prefix}[].${k}` : k;
  const generisch = voll.replace(/\[\d+\]/g, '[]');

  return WORTSCHATZ[generisch] ?? WORTSCHATZ[k] ?? k;
};

/** Ein Blatt aus Kopffeldern und den Tabellenzeilen ab `start`. */
function baueBlatt(zuordnung, baum, starts, luecken, mitLuecken) {
  const blatt = { text: {}, kreuz: {}, auswahl: {} };
  const setze = (feld, erg) => {
    if (erg.art === 'kreuz') blatt.kreuz[feld] = erg.wert;
    else if (erg.art === 'auswahl') {
      if (erg.wert) blatt.auswahl[feld] = erg.wert;
    } else if (erg.wert !== '') blatt.text[feld] = erg.wert;
  };

  for (const [feld, s] of Object.entries(zuordnung.felder ?? {})) {
    const erg = werteAus(s, baum);
    setze(feld, erg);
    // Lücke = der QUELLWERT fehlt. Passt ein vorhandener Wert nur nicht zu
    // diesem Kästchen (z. B. Bauweise „massiv" am Kästchen „Holz"), ist das
    // keine Lücke.
    if (mitLuecken && erg.art !== 'kreuz' && erg.leer && erg.schluessel.length && !spec(s).text) {
      erg.schluessel.forEach((k) => luecken.add(klartext(k)));
    }
  }

  let rest = false;
  (zuordnung.tabellen ?? []).forEach((tabelle, t) => {
    const liste = lies(baum, tabelle.quelle);
    // Tabellenfilter: nur Zeilen mit (bzw. ohne) Ja/Nein-Merkmal, z. B. eine
    // Gewerbe-Tabelle neben der Wohnraum-Tabelle aus derselben Einheitenliste.
    const zeilen = (Array.isArray(liste) ? liste : []).filter(
      (z) =>
        (!tabelle.filter || z?.[tabelle.filter]) &&
        (!tabelle.filterNicht || !z?.[tabelle.filterNicht])
    );
    const kapazitaet = (tabelle.zeilen ?? []).length;
    const ab = starts[t] ?? 0;
    zeilen.slice(ab, ab + kapazitaet).forEach((zeile, i) => {
      for (const [feld, s] of Object.entries(tabelle.zeilen[i])) {
        setze(feld, werteAus(s, baum, zeile, ab + i));
      }
    });
    if (zeilen.length > ab + kapazitaet) rest = true;
    if (mitLuecken && !zeilen.length) luecken.add(`${klartext(tabelle.quelle)} — nicht erfasst`);
  });

  return { blatt, rest };
}

/**
 * Füllanweisungen eines Formulars.
 *
 * @param {object} zuordnung Inhalt der Zuordnungsdatei
 * @param {object} daten applicantData inkl. proAnalyse
 * @param {object} [fertigeFalldaten] bereits berechnete falldaten(daten)
 * @returns {{dokumente: {titel: string, blaetter: object[]}[], luecken: string[]}}
 */
export function fuellAnweisungen(zuordnung, daten, fertigeFalldaten) {
  const fall = fertigeFalldaten ?? falldaten(daten);
  const luecken = new Set();

  let kontexte = [{ titel: '', baum: fall }];
  if (zuordnung.je === 'objekt' || zuordnung.je === 'vermietetesObjekt') {
    const objekte = fall.immobilien.filter((o) => zuordnung.je === 'objekt' || o.vermietet);
    if (!objekte.length) {
      luecken.add(
        zuordnung.je === 'vermietetesObjekt'
          ? 'Keine vermietete Bestandsimmobilie erfasst'
          : 'Keine Bestandsimmobilie erfasst'
      );
    }
    kontexte = objekte.map((o) => ({
      titel: o.anschrift || 'Objekt',
      baum: { ...fall, objekt: o }
    }));
    objekte
      .filter((o) => o.einheiten.some((e) => e.ausGesamtmiete))
      .forEach((o) =>
        luecken.add(`${o.anschrift || 'Objekt'}: Mieter je Einheit nicht erfasst — nur Gesamtmiete`)
      );
  }

  const dokumente = kontexte.map(({ titel, baum }) => {
    const blaetter = [];
    const starts = (zuordnung.tabellen ?? []).map(() => 0);
    for (let n = 0; n < 50; n += 1) {
      const { blatt, rest } = baueBlatt(zuordnung, baum, starts, luecken, n === 0);
      blaetter.push(blatt);
      if (!rest) break;
      (zuordnung.tabellen ?? []).forEach((t, i) => {
        starts[i] += (t.zeilen ?? []).length;
      });
    }

    return { titel, blaetter };
  });

  return { dokumente, luecken: [...luecken] };
}

/** Alle in einer Zuordnung genannten PDF-Feldnamen (für die Vorlagenprüfung). */
export function zugeordneteFelder(zuordnung) {
  return [
    ...Object.keys(zuordnung.felder ?? {}),
    ...(zuordnung.tabellen ?? []).flatMap((t) => (t.zeilen ?? []).flatMap((z) => Object.keys(z)))
  ];
}

/** Alle verwendeten Wortschatz-Schlüssel (für die Wortschatzprüfung). */
export function verwendeteSchluessel(zuordnung) {
  const aus = (s, prefix) => {
    const q = spec(s).q;
    const liste = q === undefined ? [] : Array.isArray(q) ? q : [q];

    return liste.map((k) => (prefix && !k.includes('.') && k !== '#' ? `${prefix}[].${k}` : k));
  };

  return [
    ...Object.values(zuordnung.felder ?? {}).flatMap((s) => aus(s)),
    ...(zuordnung.tabellen ?? []).flatMap((t) =>
      (t.zeilen ?? []).flatMap((z) => Object.values(z).flatMap((s) => aus(s, t.quelle)))
    )
  ].filter((k) => k !== '#');
}
