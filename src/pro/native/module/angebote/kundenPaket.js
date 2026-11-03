// ─────────────────────────────────────────────────────────────────────────────
// Angebotspräsentation an den KUNDEN — reine Logik (kein React, kein Fetch).
//
// Auftrag Martin 13.08.2026: „Angebotspräsentation für den Kunden mit
// anschreiben und Dokumentenhinzufügen wie in EP, PDF Dateien müssen erzeugt
// werden können wie in EP2 aber mit eigenem Design, die Dokumente die in
// Easybaufi pro erzeugt werden können sollen hier ebenfalls versandtbar sein
// direkt per checkbutton, schreiben an Kunden per KI erstellen lassen, sodass
// es ein sehr individualisiertes anschreiben ist."
// Go am 18.08.2026: KI-Anschreiben mit Schlüssel, PIN-Schutz entfällt.
//
// Bisher erzeugte angebotsVersandMail() (angeboteLogik.js:409) NUR Betreff und
// Fliesstext ohne jede Anlage — der Kundenweg konnte damit weniger als der
// Bankweg (einreichungsPaket.js), obwohl der Kunde das Ergebnis präsentiert
// bekommen soll. Diese Datei liefert die Bausteine dafür:
//   · Anschreiben-Vorlagen als Ausgangspunkt (der Berater bearbeitet sie),
//   · welche Unterlagen dem KUNDEN angeboten werden — bewusst eine ANDERE
//     Auswahl als der Bank (siehe KUNDEN_SPERRE),
//   · Betreff und Text MIT Anlagenverzeichnis.
//
// ══ KEIN AUTOVERSAND ═════════════════════════════════════════════════════════
// Es entsteht ein ENTWURF. Der Wortlaut ist Kundenkommunikation und steht unter
// juristischem Freigabevorbehalt — dieselbe Bedingung wie im Bankweg
// (einreichungsPaket.js:19-22).
// ─────────────────────────────────────────────────────────────────────────────
import {
  GRUPPEN_LABEL,
  GRUPPEN_REIHENFOLGE,
  klassifiziereUnterlage,
  nachGruppen,
  waehleAnhaenge
} from './einreichungsPaket';

/* ═══════════════════════════════════════════════════════════════════════════
   Was der Kunde bekommen darf
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Serverseitig erzeugbare Anlagen des KUNDENwegs.
 *
 * `pflicht` gilt nur für die Präsentation selbst — sie IST die Nachricht und
 * entsteht deshalb IMMER (Martin 18.08.2026: „die immer generiert wird").
 * Alles Weitere ist vorbelegt („incl. aller dokumente"), lässt sich aber
 * einzeln abwählen — der Berater behält die Hand darauf.
 */
export const ERZEUGBAR_KUNDE = [
  {
    key: 'praesentation',
    label: 'Grafische Angebotspräsentation (Anschreiben, Karten, Diagramme)',
    datei: 'Finanzierungsangebote',
    pflicht: true,
    standard: true
  },
  {
    key: 'darlehensangebot',
    label: 'Konditionsübersicht je Angebot',
    datei: 'Konditionsuebersicht',
    pflicht: false,
    standard: true
  },
  {
    key: 'selbstauskunft',
    label: 'Selbstauskunft (Ihre erfassten Angaben)',
    datei: 'Selbstauskunft',
    pflicht: false,
    standard: true
  },
  // Martin 19.08.2026: die DVV/VVI SOLL dem Kunden anhakbar sein — sie ist die
  // vorvertragliche Information des VERMITTLERS an den Verbraucher (§ 655a BGB
  // / Art. 247 EGBGB), gehört also gerade zum Kunden. Die Kundenfassung wird
  // ohne den Bank-Entwurfsvermerk erzeugt (anlagen.baueVviPdf, fuerKunde) und
  // bleibt wie jeder Kundentext unter juristischem Freigabevorbehalt. Bewusst
  // nicht vorbelegt: der Berater hakt sie an, wenn die Angaben vollständig sind.
  {
    key: 'vvi',
    label: 'DVV / VVI — Vorvertragliche Informationen des Vermittlers',
    datei: 'DVV-VVI',
    pflicht: false,
    standard: false
  }
];

/**
 * ══ KUNDEN_SPERRE ═══════════════════════════════════════════════════════════
 * Historie: Bis 18.08.2026 waren die Bonitätsunterlagen nicht vorbelegt, bis
 * 19.08.2026 war die DVV/VVI ganz gesperrt (Begründung damals: der Bank-
 * Entwurfsvermerk „noch nicht zur Aushändigung an Verbraucher"). Martin hat
 * beides ausdrücklich anders entschieden — „incl. aller dokumente" (18.08.)
 * und DVV/VVI per Checkbox für den Kunden (19.08.); die Kundenfassung der
 * DVV/VVI entsteht seither ohne den Bankvermerk. Beide Schalter bleiben als
 * Mechanik bestehen, stehen aber leer.
 */
export const KUNDEN_SPERRE = Object.freeze({
  erzeugt: [],
  gruppenNichtVorbelegt: []
});

/** Anzeigenamen der Dokumentgruppen im Kundendialog. */
export const KUNDEN_GRUPPEN_LABEL = Object.freeze({
  ...GRUPPEN_LABEL,
  erzeugt: 'Von EasyFin erzeugt',
  vorhaben: 'Unterlagen zur Finanzierung',
  objekt: 'Unterlagen zum Objekt',
  bonitaet: 'Ihre Einkommens- und Bonitätsunterlagen'
});

/**
 * EasyDocs-Bestand in die Auswahlliste des Kundendialogs überführen.
 *
 * Anders als im Bankweg wird hier NICHTS automatisch mitgeschickt: jeder
 * Eintrag trägt `standard`, und nur was dort true ist, startet angehakt.
 * Dokumente ohne Datei (reine Analysevermerke) fliegen raus — sie sind kein
 * Anhang (einreichungsPaket.js:274-299 begründet das für den Bankweg gleich).
 *
 * @param {object[]} dokumente KundeDocument-Sätze
 * @returns {{eintraege:object[], ohneDatei:number}}
 */
export function kundenUnterlagen(dokumente) {
  const eintraege = [];
  let ohneDatei = 0;

  for (const doc of Array.isArray(dokumente) ? dokumente : []) {
    const { gruppe, sektion, herkunft } = klassifiziereUnterlage(doc);
    if (!doc?.s3Key) {
      ohneDatei += 1;
      continue;
    }

    eintraege.push({
      quelle: 'easydocs',
      gruppe,
      sektion,
      herkunft,
      name: String(doc?.name ?? '').trim() || 'Unbenanntes Dokument',
      kategorie: String(doc?.kategorie ?? ''),
      dokumentTyp: String(doc?.dokumentTyp ?? ''),
      s3Key: String(doc?.s3Key ?? ''),
      mimeType: String(doc?.mimeType ?? 'application/pdf'),
      groesse: Number(doc?.dateiGroesse) || 0,
      kundeDocumentId: doc?._id ? String(doc._id) : '',
      standard: !KUNDEN_SPERRE.gruppenNichtVorbelegt.includes(gruppe)
    });
  }

  return { eintraege, ohneDatei };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Anschreiben — Vorlagen als Ausgangspunkt
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Vorlagen für das Anschreiben.
 *
 * Sie sind bewusst KURZ und neutral: der Berater bearbeitet sie ohnehin, und
 * die KI-Fassung (api/pro/angebote/anschreiben-ki) ersetzt den Rumpf komplett.
 * Ohne Schlüssel bleibt hiermit ein voll benutzbarer Dialog — das war die
 * Bedingung aus der Abstimmung vom 13.08.
 *
 * `{n}` wird durch die Zahl der Angebote ersetzt, `{objekt}` durch die
 * Objektadresse (leer → der Satz entfällt, statt „für " zu schreiben).
 */
export const ANSCHREIBEN_VORLAGEN = [
  {
    key: 'erstangebot',
    label: 'Erstes Angebot',
    text:
      'vielen Dank für das offene Gespräch und Ihr Vertrauen. Wir haben den Markt für Sie ' +
      'geprüft und {n} für Ihre Situation zusammengestellt{objekt}.\n\n' +
      'Auf den folgenden Seiten sehen Sie die Konditionen im Überblick — Zinsbindung, ' +
      'monatliche Rate und Gesamtkosten sind so aufbereitet, dass Sie die Angebote direkt ' +
      'nebeneinanderlegen können.'
  },
  {
    key: 'vergleich',
    label: 'Vergleich mehrerer Wege',
    text:
      'wie besprochen haben wir mehrere Finanzierungswege für Sie durchgerechnet. Die ' +
      'Zusammenstellung zeigt {n}{objekt} — nicht nur das günstigste, sondern die, die ' +
      'fachlich zu Ihrem Vorhaben passen.\n\n' +
      'Unterschiede stecken oft nicht im Zinssatz allein, sondern in Tilgungsfreiheit, ' +
      'Sondertilgungsrechten und Bereitstellungszinsen. Genau darauf gehen wir gemeinsam ein.'
  },
  {
    key: 'nachfassen',
    label: 'Nachfassen / Aktualisierung',
    text:
      'die Konditionen am Markt haben sich bewegt, deshalb erhalten Sie hier den ' +
      'aktualisierten Stand: {n}{objekt}.\n\n' +
      'Die Angaben ersetzen die vorherige Übersicht. Wenn sich an Ihrer Planung etwas ' +
      'geändert hat, rechnen wir das gern kurzfristig neu.'
  }
];

/** Vorlage anwenden — ohne belegte Werte bleibt der Satz sauber statt lückenhaft. */
export function vorlageText(key, { anzahl = 1, objekt = '' } = {}) {
  const vorlage = ANSCHREIBEN_VORLAGEN.find((v) => v.key === key) ?? ANSCHREIBEN_VORLAGEN[0];
  const n =
    Number(anzahl) === 1 ? 'ein Finanzierungsangebot' : `${Number(anzahl)} Finanzierungsangebote`;

  return vorlage.text.replace(/\{n\}/g, n).replace(/\{objekt\}/g, objekt ? ` für ${objekt}` : '');
}

/**
 * Anrede des Kunden.
 *
 * Gleiche Haltung wie im Bankweg (einreichungsPaket.anrede): gebeugt wird nur,
 * was belegt ist. Der Fall führt `anrede` als Feld ('Herr'/'Frau'); fehlt es,
 * bleibt es bei der neutralen Formel — eine falsche Anrede im ersten Satz einer
 * Kundenmail ist schlimmer als eine unpersönliche.
 *
 * @param {{anrede?:string, nachname?:string, name?:string}} [kunde]
 * @param {{anrede?:string, nachname?:string, name?:string}} [zweiter]
 * @returns {string}
 */
export function kundenAnrede(kunde = null, zweiter = null) {
  const form = (p) => {
    const anrede = String(p?.anrede ?? '').trim();
    const nachname =
      String(p?.nachname ?? '').trim() ||
      String(p?.name ?? '')
        .trim()
        .split(/\s+/)
        .slice(-1)[0] ||
      '';
    if (!nachname) return '';
    if (/^(frau|f)$/i.test(anrede)) return `Sehr geehrte Frau ${nachname}`;
    if (/^(herr|m)$/i.test(anrede)) return `Sehr geehrter Herr ${nachname}`;

    return '';
  };

  const erste = form(kunde);
  const zweite = form(zweiter);

  if (erste && zweite) return `${erste}, ${zweite.replace(/^Sehr geehrte[r]? /, '')},`;
  if (erste) return `${erste},`;

  return 'Guten Tag,';
}

/* ═══════════════════════════════════════════════════════════════════════════
   Angebote als Text
   ═══════════════════════════════════════════════════════════════════════════ */

const eur = (n) => `${Number(n).toLocaleString('de-DE')} €`;
const pz = (n) => `${Number(n).toLocaleString('de-DE')} %`;

/** Datum deutsch, tolerant gegenüber ISO-String und Date. */
function datumDe(wert) {
  const t = wert instanceof Date ? wert.getTime() : Date.parse(String(wert ?? ''));

  return Number.isFinite(t) ? new Date(t).toLocaleDateString('de-DE') : '';
}

/**
 * Bezeichnung eines Angebots im Kundendokument.
 *
 * Der Kunde soll über „Plan A / Plan B" sprechen können, ohne Bankennamen
 * verwechseln zu müssen — die Bank steht daneben, nicht statt dessen.
 */
export function planName(index) {
  const buchstabe = String.fromCharCode(65 + (Number(index) || 0));

  return `Plan ${buchstabe}`;
}

/**
 * Eine Angebotszeile als Kennzahlenpaare — eine Quelle für PDF und Mailtext,
 * damit beide nicht auseinanderlaufen.
 *
 * @param {object} zeile Angebotszeile der Pro-Liste
 * @returns {Array<[string,string]>}
 */
export function angebotsKennzahlen(zeile) {
  const paare = [];
  const auslauf = zeile?.beleihung?.['0']?.auslauf ?? zeile?.beleihungsAuslauf;

  if (zeile?.sollZins) paare.push(['Sollzins p. a.', pz(zeile.sollZins)]);
  if (zeile?.effektivZins) paare.push(['Effektiver Jahreszins', pz(zeile.effektivZins)]);
  if (zeile?.rateMonatlich) paare.push(['Monatliche Rate', eur(zeile.rateMonatlich)]);
  if (zeile?.darlehensSumme) paare.push(['Darlehenssumme', eur(zeile.darlehensSumme)]);
  if (zeile?.zinsBindung?.jahre) paare.push(['Zinsbindung', `${zeile.zinsBindung.jahre} Jahre`]);
  if (auslauf) paare.push(['Beleihungsauslauf', pz(auslauf)]);
  if (zeile?.annahmeFrist) paare.push(['Angebot gültig bis', datumDe(zeile.annahmeFrist)]);

  return paare;
}

/** Eine ausgewählte Zeile als Textblock der Mailübersicht. */
function textBlock(zeile, index) {
  const name = zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? 'Angebot';
  const zeilen = [`${planName(index)} — ${name}`];

  for (const [label, wert] of angebotsKennzahlen(zeile)) {
    zeilen.push(`   ${label}: ${wert}`);
  }
  if (!zeile?.sollZins) {
    zeilen.push('   Kondition auf Anfrage (individuelle Prüfung)');
  }

  return zeilen.join('\n');
}

/* ═══════════════════════════════════════════════════════════════════════════
   Betreff und Text
   ═══════════════════════════════════════════════════════════════════════════ */

/** Betreff — ohne Bankennamen, der gehört nicht in die Betreffzeile des Kunden. */
export function kundenBetreff({ anzahl = 1, fallNummer = '', objekt = '' } = {}) {
  const kopf =
    Number(anzahl) === 1
      ? 'Ihr Finanzierungsangebot'
      : `Ihre ${Number(anzahl)} Finanzierungsangebote`;
  const zusatz = objekt || (fallNummer ? `Vorgang ${fallNummer}` : '');

  return zusatz ? `${kopf} — ${zusatz}` : kopf;
}

/**
 * Vollständiger Entwurfstext an den Kunden.
 *
 * @param {object} p
 * @param {object[]} [p.zeilen]      ausgewählte Angebotszeilen
 * @param {string} [p.anrede]        fertige Anredezeile (kundenAnrede)
 * @param {string} [p.rumpf]         Anschreiben (Vorlage, Editor oder KI)
 * @param {object} [p.vermittler]
 * @param {object[]} [p.anhaenge]
 * @param {object[]} [p.nichtAngehaengt] Anlagen, die nicht in die Mail passten
 * @param {boolean} [p.kennzahlenImText] Konditionen zusätzlich als Text (Standard: true)
 * @param {string} [p.signaturText]  Klartext der zentralen E-Mail-Signatur (ersetzt Name/Firma)
 * @returns {string}
 */
export function kundenText({
  zeilen = [],
  anrede = 'Guten Tag,',
  rumpf = '',
  vermittler = {},
  anhaenge = [],
  nichtAngehaengt = [],
  kennzahlenImText = true,
  signaturText = ''
} = {}) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const text = [];

  text.push(anrede);
  text.push('');
  if (rumpf.trim()) {
    text.push(rumpf.trim());
    text.push('');
  }

  if (kennzahlenImText && liste.length) {
    text.push(liste.length === 1 ? 'Ihr Angebot im Überblick:' : 'Ihre Angebote im Überblick:');
    text.push('');
    liste.forEach((z, i) => {
      text.push(textBlock(z, i));
      text.push('');
    });
  }

  // ── Anlagenverzeichnis ────────────────────────────────────────────────────
  const gruppen = nachGruppen(anhaenge);
  if (gruppen.length) {
    text.push(`Anlagen (${anhaenge.length}):`);
    for (const g of gruppen) {
      text.push(`  ${KUNDEN_GRUPPEN_LABEL[g.gruppe] ?? g.label}:`);
      g.anlagen.forEach((a) => text.push(`    - ${a.label ?? a.name}`));
    }
    text.push('');
  }

  if (nichtAngehaengt.length) {
    text.push(
      nichtAngehaengt.length === 1
        ? 'Eine weitere Unterlage ist für den Mailversand zu umfangreich — wir stellen sie ' +
            'Ihnen auf Wunsch gern gesondert zur Verfügung.'
        : `${nichtAngehaengt.length} weitere Unterlagen sind für den Mailversand zu umfangreich — ` +
            'wir stellen sie Ihnen auf Wunsch gern gesondert zur Verfügung.'
    );
    text.push('');
  }

  // ── Pflichthinweis. Steht IMMER, unabhängig vom Anschreiben. ──────────────
  text.push(
    'Die Angaben sind eine unverbindliche Übersicht auf Basis der uns vorliegenden Daten. ' +
      'Die vorvertraglichen Pflichtangaben (Europäisches Standardisiertes Merkblatt, ESIS) ' +
      'erhalten Sie mit dem verbindlichen Angebot des jeweiligen Instituts.'
  );
  text.push('');
  text.push('Gerne gehen wir die Angebote gemeinsam durch — melden Sie sich jederzeit.');
  text.push('');
  text.push('Mit freundlichen Grüßen');
  if (signaturText.trim()) {
    // Zentrale Signatur des Beraters (Signatur-Editor) statt Name/Firma.
    text.push(...signaturText.trim().split(/\r?\n/));
  } else {
    text.push(vermittler?.name || 'Martin Petter');
    text.push(vermittler?.firma || 'Kredithaus24');
    if (vermittler?.telefon) text.push(vermittler.telefon);
    if (vermittler?.email) text.push(vermittler.email);
  }

  return text.join('\n');
}

/**
 * Gesamtaufruf: Empfänger, Betreff und Text in EINEM Objekt — gleiche
 * Rückgabeform wie einreichungsEntwurf() (einreichungsPaket.js:576) und
 * angebotsVersandMail() (angeboteLogik.js:409), damit die Oberfläche alle
 * Wege gleich behandeln kann.
 */
export function kundenEntwurf(p) {
  return {
    an: p?.kunde?.email ?? '',
    betreff: kundenBetreff({
      anzahl: (p?.zeilen ?? []).length,
      fallNummer: p?.fallNummer ?? '',
      objekt: p?.objekt ?? ''
    }),
    text: kundenText(p)
  };
}

/** Anhangsauswahl des Bankwegs unverändert weiterverwenden (gleiche Grenzen). */
export { waehleAnhaenge, GRUPPEN_REIHENFOLGE };
