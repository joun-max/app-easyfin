// ─────────────────────────────────────────────────────────────────────────────
// Volksbank-pur-Vordruck — Mapping der Pro-Analyse auf den Original-Fragebogen
// „Darlehensnehmer mit gewerblichen Einkünften" (Volksbank pur eG, Stand
// 04.07.2024, 4 Seiten). Gleiche Bauart wie bhwFormular.js: reine
// Datenschicht, JSX-frei, läuft in API-Routen und Assertions.
//
// Quelle der Vorlage: Intranet-Dokumentenbibliothek „Finanzierungslösungen /
// Volksbank pur eG / Anträge" → public/formulare/fragebogen-gewerblich-volksbank-pur.pdf
//
// Der Vordruck ist ein FLACHES PDF ohne Formularfelder — befüllt wird per
// Koordinaten-Overlay (server/pdf/overlayBefuellung.js). Die Koordinaten unten
// stammen aus dem Linien-/Beschriftungsraster des Content-Streams (PDF-
// Userspace, A4 hoch 595,3 × 841,9, Ursprung unten links, y = Baseline) und
// gelten exakt für die Fassung „Stand 04.07.2024".
//
// GRUNDREGEL (wie im gesamten Pro-Zweig): nichts raten. Befüllt werden nur
// die Stammdaten des Betriebs, die die Suite erfasst (Firma, Rechtsform,
// Register, Branche/Tätigkeit, Gründung, selbständig seit). Der Fragebogen
// besteht im Übrigen aus EINSCHÄTZUNGEN des Unternehmers (künftige
// Entwicklung, Investitionen, Kundenstruktur, Risiken S. 2–4) — die trägt der
// Kunde selbst ein; sie werden als Lücke gemeldet, nie vorformuliert.
// ─────────────────────────────────────────────────────────────────────────────
import { industriesMHBEnum } from '../../../../utils/loanAppKataloge';
import { liesPfad } from '../../feldWerkzeuge';
import { RECHTSFORM_OPTIONEN } from '../antragsteller-basis/firmaDaten';
import { datumDe } from '../dokumente-abschluss/selbstauskunftDaten';
import { atName } from './sparkassenAnlagen';
import { AT1, AT2 } from './sparkassenFormular';

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());

/** Kennungen der Vordrucke — dieselben Werte nimmt die API-Route entgegen. */
export const VOLKSBANK_VORDRUCKE = [
  {
    schluessel: 'fragebogenGewerblich',
    titel: 'Fragebogen gewerbliche Einkünfte',
    vorlage: 'fragebogen-gewerblich-volksbank-pur.pdf'
  }
];

/* ═══════════════════════════════════════════════════════════════════════════
   Layout (public/formulare/fragebogen-gewerblich-volksbank-pur.pdf)

   Antwortspalte x 221,1–562,6; geschrieben wird ab x 224 eine Zeile UNTER
   dem Zellenlabel (Label-Baseline − 12). Über der Tabelle (Tabellenkopf
   739,2, Kopfband 756,9) steht auf jeder Seite eine Kennzeile — der
   Vordruck selbst trägt nirgends den Namen des Darlehensnehmers, lose Blätter
   wären sonst keinem Fall zuzuordnen.
   ═══════════════════════════════════════════════════════════════════════════ */

const BREITE = 334;

export const VB = {
  kennzeile: { x: 32.6, y: 744.5, maxBreite: 530, groesse: 7.5 },
  // Seite 1 „Geschäftsstrategie": Zelle 719,4–657,0, Label-Baseline 709,5.
  branche1: { x: 224, y: 697.5, maxBreite: BREITE, groesse: 9 },
  branche2: { x: 224, y: 686, maxBreite: BREITE, groesse: 9 },
  branche3: { x: 224, y: 674.5, maxBreite: BREITE, groesse: 9 },
  // „Gründung/Wie lange am Markt": Zelle 657,0–594,7, Label 647,2.
  gruendung: { x: 224, y: 635.2, maxBreite: BREITE, groesse: 9 },
  // „Unternehmensleitung — seit wann selbständig": Zelle 469,9–407,6, Label 460,1.
  leitungY: [448.1, 436.6, 425.1],
  leitung: { x: 224, maxBreite: BREITE, groesse: 9 }
};

/** Beschäftigungsarten mit eigenem Betrieb (EP2-Schreibweise). */
const SELBSTAENDIG_ARTEN = ['SELBSTSTAENDIGER', 'FREIBERUFLER'];

/** Rechtsformen ohne eigene Gesellschaftsgründung: Betrieb beginnt mit der Tätigkeit. */
const GRUENDUNG_GLEICH_TAETIGKEIT = ['frei', 'einzel'];

const RECHTSFORM_LABEL = Object.fromEntries(RECHTSFORM_OPTIONEN.map((o) => [o.wert, o.label]));

/** Branche: EP2-Enum (additionalInfo.industry) → Klartext; Freitext bleibt. */
const brancheKlartext = (wert) => industriesMHBEnum[wert] ?? wert;

/**
 * Datumswert als ISO-Text — Datumsfelder kommen je nach Weg als String,
 * Date oder Mongo-Extended-JSON ({$date}) an.
 */
export function isoText(wert) {
  if (wert instanceof Date) return Number.isNaN(wert.getTime()) ? '' : wert.toISOString();
  if (wert && typeof wert === 'object' && '$date' in wert) return isoText(new Date(wert.$date));

  return txt(wert);
}

/** Overlay-Eintrag aus einer Layoutstelle + Text (leer → weggelassen). */
const stelle = (seite, lage, text, y) =>
  txt(text) === '' ? null : { seite, ...lage, ...(y !== undefined ? { y } : {}), text: txt(text) };

/**
 * Volle Jahre zwischen einem ISO-Datum und dem Stichtag — reine Ableitung.
 * Ungültige oder künftige Daten → null.
 */
export function volleJahre(iso, stichtag = new Date()) {
  const s = String(iso ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [j, m, t] = s.split('-').map(Number);
  let jahre = stichtag.getFullYear() - j;
  const monat = stichtag.getMonth() + 1;
  if (monat < m || (monat === m && stichtag.getDate() < t)) jahre -= 1;

  return jahre >= 0 ? jahre : null;
}

/** „seit 11 Jahren am Markt" bzw. „seit unter einem Jahr am Markt". */
function amMarkt(iso, stichtag) {
  const jahre = volleJahre(iso, stichtag);
  if (jahre === null) return '';
  if (jahre === 0) return 'seit unter einem Jahr am Markt';

  return `seit ${jahre} ${jahre === 1 ? 'Jahr' : 'Jahren'} am Markt`;
}

/** Datum deutsch; reine Jahreszahl bleibt Jahreszahl. */
const datumOderJahr = (wert) => {
  const s = txt(wert);
  if (/^\d{4}$/.test(s)) return s;

  return datumDe(s.slice(0, 10));
};

/**
 * Betriebsangaben eines Antragstellers. Pro-Spalte zuerst
 * (proAnalyse.antragsteller.at<n>.selbstaendig.*), dann Klassik/EP2-Pfade.
 */
export function betriebVon(daten, basis, slot) {
  const g = (rest) => isoText(liesPfad(daten, `${basis}.${rest}`));
  const pro = (rest) =>
    isoText(liesPfad(daten, `proAnalyse.antragsteller.at${slot}.selbstaendig.${rest}`));

  const art = g('financialData.occupation.@type').toUpperCase();
  if (!SELBSTAENDIG_ARTEN.includes(art)) return null;

  // Rechtsform bei Freiberuflern fachlich festgelegt (wie AntragstellerSpalte).
  const rechtsform = pro('rechtsform') || (art === 'FREIBERUFLER' ? 'frei' : '');
  const seit = (
    pro('seit') ||
    g('financialData.occupation.independentActivity.workingSince') ||
    g('financialData.occupation.employmentType.employedSince') ||
    g('financialData.occupation.employedSince')
  ).slice(0, 10);
  const beteiligung = pro('beteiligungAtProzent');

  return {
    name: atName(daten, basis),
    // Klassik-Erfassung (Applicant1.jsx) schreibt die Firma Selbständiger
    // nach independentActivity.company — in den Bestandsfällen der Regelfall.
    firma:
      pro('firma') ||
      g('financialData.occupation.independentActivity.company') ||
      g('financialData.occupation.employmentType.employer.name') ||
      g('financialData.occupation.employer.name'),
    rechtsform,
    rechtsformLabel: RECHTSFORM_LABEL[rechtsform] ?? rechtsform,
    hrNummer: pro('hrNummer'),
    amtsgericht: pro('amtsgericht'),
    branche: brancheKlartext(
      g('financialData.occupation.employmentType.employer.branch') ||
        g('financialData.occupation.employer.branch') ||
        g('additionalInfo.industry')
    ),
    taetigkeit: g('financialData.occupation.profession'),
    seit,
    seitAusRegister: pro('seitQuelle') === 'register',
    geschaeftsfuehrer:
      liesPfad(daten, `proAnalyse.antragsteller.at${slot}.selbstaendig.geschaeftsfuehrer`) === true,
    beteiligung: beteiligung && Number.isFinite(Number(beteiligung)) ? Number(beteiligung) : null
  };
}

/** Zeilen der Zelle „Branche/Unternehmenszweck" — nur Erfasstes. */
function brancheZeilen(b) {
  const register = [b.hrNummer, b.amtsgericht && `AG ${b.amtsgericht}`].filter(Boolean).join(' ');
  const zusatz = [b.rechtsformLabel, register].filter(Boolean).join(', ');
  const zeile1 = b.firma ? `${b.firma}${zusatz ? ` (${zusatz})` : ''}` : zusatz;

  return [
    zeile1,
    b.branche && `Branche: ${b.branche}`,
    b.taetigkeit && b.taetigkeit !== b.branche && `Tätigkeit: ${b.taetigkeit}`
  ].filter(Boolean);
}

/**
 * Gründungsdatum des Betriebs — NUR wenn es belegt ist: aus dem
 * Handelsregister übernommen (seitQuelle 'register') oder bei Freiberuflern/
 * Einzelunternehmen, deren Betrieb mit der Tätigkeit beginnt. Bei
 * Gesellschaften mit manuell erfasstem „selbständig seit" kann die
 * Tätigkeit vor der Gründung liegen → leer + Lücke.
 */
function gruendungVon(b) {
  if (!b.seit) return '';
  if (!b.seitAusRegister && !GRUENDUNG_GLEICH_TAETIGKEIT.includes(b.rechtsform)) return '';

  return b.seit;
}

/** Zeile „selbständig bzw. geschäftsleitend seit" eines Inhabers. */
function leitungZeile(b, mitName) {
  const teile = [
    b.seit ? `selbständig seit ${datumOderJahr(b.seit)}` : '',
    b.geschaeftsfuehrer ? 'geschäftsführend' : '',
    b.beteiligung !== null ? `Beteiligung ${String(b.beteiligung).replace('.', ',')} %` : ''
  ].filter(Boolean);
  if (!teile.length) return '';

  return `${mitName && b.name ? `${b.name}: ` : ''}${teile.join(', ')}`;
}

/**
 * @param {object} daten applicantData inkl. proAnalyse
 * @param {{stichtag?: Date}} [optionen] Stichtag für „wie lange am Markt" (Tests)
 * @returns {{betriebe: Array<{titel: string, eintraege: object[]}>, luecken: string[], anzahl: object}}
 */
export function fragebogenGewerblich(daten, { stichtag = new Date() } = {}) {
  const kandidaten = [betriebVon(daten, AT1, 1), betriebVon(daten, AT2, 2)].filter(Boolean);
  if (!kandidaten.length) {
    return {
      betriebe: [],
      luecken: ['Kein selbständiger Antragsteller im Fall'],
      anzahl: { betriebe: 0 }
    };
  }

  // Beide Antragsteller im SELBEN Betrieb → ein gemeinsamer Fragebogen mit
  // beiden Inhabern; verschiedene Firmen → je Betrieb ein eigener.
  const gleicheFirma =
    kandidaten.length === 2 &&
    kandidaten[0].firma &&
    kandidaten[0].firma.toLowerCase() === kandidaten[1].firma.toLowerCase();
  const gruppen = gleicheFirma ? [kandidaten] : kandidaten.map((k) => [k]);

  const luecken = [];
  const betriebe = gruppen.map((inhaber) => {
    const [b] = inhaber;
    const wer =
      inhaber
        .map((i) => i.name)
        .filter(Boolean)
        .join(' / ') || 'Antragsteller';
    if (!b.firma) luecken.push(`${wer}: Firmenname fehlt`);
    if (!b.branche && !b.taetigkeit) luecken.push(`${wer}: Branche/Tätigkeit fehlt`);
    inhaber.forEach((i) => {
      if (!i.seit) luecken.push(`${i.name || 'Antragsteller'}: „Selbständig seit" fehlt`);
    });

    const gruendung = gruendungVon(b);
    if (b.seit && !gruendung) {
      luecken.push(
        `${wer}: Gründungsdatum der Gesellschaft nicht belegt (Firmen-Check/Register übernehmen)`
      );
    }

    const eintraege = [];
    const kennung = [`Darlehensnehmer: ${wer}`, b.firma && `Firma: ${b.firma}`]
      .filter(Boolean)
      .join(' · ');
    [1, 2, 3, 4].forEach((seite) => eintraege.push(stelle(seite, VB.kennzeile, kennung)));

    const zeilen = brancheZeilen(b);
    [VB.branche1, VB.branche2, VB.branche3].forEach((lage, i) =>
      eintraege.push(stelle(1, lage, zeilen[i]))
    );

    if (gruendung) {
      const markt = amMarkt(gruendung, stichtag);
      eintraege.push(
        stelle(1, VB.gruendung, `${datumOderJahr(gruendung)}${markt ? ` – ${markt}` : ''}`)
      );
    }

    inhaber
      .map((i) => leitungZeile(i, inhaber.length > 1))
      .filter(Boolean)
      .slice(0, VB.leitungY.length)
      .forEach((zeile, i) => eintraege.push(stelle(1, VB.leitung, zeile, VB.leitungY[i])));

    return { titel: b.firma || wer, eintraege: eintraege.filter(Boolean) };
  });

  luecken.push(
    'Mitarbeiterzahl und Qualifikation der Geschäftsleitung werden in der Suite nicht erfasst',
    'Einschätzungen des Unternehmers (künftige Entwicklung, Investitionen, Kundenstruktur, Risiken S. 2–4) trägt der Kunde selbst ein'
  );

  return {
    betriebe,
    luecken: [...new Set(luecken)],
    anzahl: { betriebe: betriebe.length }
  };
}

/** Übersicht für die Oberfläche — EINE Lesestelle für Vorschau und Datei. */
export function volksbankUebersicht(daten) {
  const fragebogen = fragebogenGewerblich(daten);

  return { fragebogenGewerblich: fragebogen, luecken: fragebogen.luecken };
}
