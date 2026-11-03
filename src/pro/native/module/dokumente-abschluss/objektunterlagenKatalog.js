// ─────────────────────────────────────────────────────────────────────────────
// Katalog für „Objektunterlagen bestellen" — Nativ-Port der Datenteile aus
// openObjektunterlagenModal (easybaufi-workflow.html 23804–23812) und der
// Unterlagen-Zuordnung je Abt.-II-Recht (ABT2_RECHTE_TYPEN[x].unterlagen,
// 18204–18440).
//
// Preise wörtlich aus dem Original, alle inkl. MwSt. — Preisänderungen gehören
// hierher und nirgendwo sonst.
// ─────────────────────────────────────────────────────────────────────────────

export const STANDARDDOKS = [
  {
    id: 'grundbuchauszug',
    name: 'Grundbuchauszug (beglaubigt)',
    preis: '32,95',
    empfohlen: true,
    vorausgewaehlt: true
  },
  {
    id: 'flurkarte',
    name: 'Nichtamtliche Flurkarte',
    preis: '29,95',
    empfohlen: false,
    vorausgewaehlt: true
  },
  {
    id: 'teilungserklaerung',
    name: 'Teilungserklärung (WEG)',
    preis: '59,95',
    empfohlen: false,
    vorausgewaehlt: false
  },
  {
    id: 'aufteilungsplan',
    name: 'Aufteilungsplan',
    preis: '59,95',
    empfohlen: false,
    vorausgewaehlt: false
  },
  {
    id: 'eintragungsbewilligung',
    name: 'Eintragungsbewilligung',
    preis: '59,95',
    empfohlen: false,
    vorausgewaehlt: false
  },
  {
    id: 'baulastenverzeichnis',
    name: 'Baulastenverzeichnis',
    preis: '49,95',
    empfohlen: false,
    vorausgewaehlt: false
  },
  {
    id: 'altlastenverzeichnis',
    name: 'Altlastenverzeichnis',
    preis: '49,95',
    empfohlen: false,
    vorausgewaehlt: false
  }
];

export const PREIS_FUSSNOTE = 'alle Preise inkl. Mehrwertsteuer';

/** typKey → benötigte Unterlagen (Wortlaut 1:1 aus ABT2_RECHTE_TYPEN). */
export const ABT2_UNTERLAGEN = {
  wegerecht: [
    'Lageplan mit eingezeichnetem Wegeverlauf',
    'Identität & Kontakt des Berechtigten',
    'Ggf. Zustimmungserklärung des Berechtigten'
  ],
  leitungsrecht: ['Leitungsrechtsvertrag (falls vorhanden)', 'Lageplan mit Leitungsführung'],
  ueberfahrtsrecht: [
    'Lageplan mit betroffener Fläche (m²)',
    'Liste der Berechtigten (z.B. Gemeinschaft)'
  ],
  bebauungsbeschraenkung: [
    'Grundbuchauszug mit exaktem Wortlaut',
    'Baubeschreibung / Bauantrag zur Kollisionsprüfung',
    'Ggf. Genehmigung des Berechtigten für Vorhaben'
  ],
  niesbrauch: [
    'Löschungsbewilligung des Nießbrauchers (notariell)',
    'Nachweis Lebenserwartung (Rentenbarwert-Berechnung)',
    'Notarielle Löschungsurkunde',
    'Ggf. Schenkungsvertrag zur Prüfung'
  ],
  wohnrecht: [
    'Löschungsbewilligung des Berechtigten (notariell)',
    'Notarielle Rangrücktrittserklärung (Alternative)',
    'Wohnflächenangabe der betroffenen Räume',
    'Geburtsdatum des Berechtigten (für Bewertung)'
  ],
  bpers_dienstbarkeit: [
    'Grundbuchauszug mit exaktem Wortlaut',
    'Beschreibung der betroffenen Fläche',
    'Ggf. Zustimmungserklärung des Berechtigten'
  ],
  vorkaufsrecht_privat: [
    'Verzichtserklärung des Berechtigten',
    'Nachweis über Nichtausübung des Vorkaufsrechts',
    'Ggf. aktueller Grundbuchauszug'
  ],
  vorkaufsrecht_gemeinde: [
    'Negativzeugnis der Gemeinde (§ 28 BauGB)',
    'Ausübungsverzicht-Schreiben der Gemeinde',
    'Nachweis Fristablauf (2 Monate ab Mitteilung)'
  ],
  reallast: [
    'Reallastvertrag / Übertragungsvertrag',
    'Nachweis aktuelle Rentenhöhe',
    'Löschungsbewilligung (falls angestrebt)',
    'Geburtsdatum Berechtigter (Bewertung Barwert)'
  ],
  auflassungsvormerkung: [
    'Kaufvertrag (notariell beglaubigt)',
    'Nachweis Kaufpreiszahlung (bei Altbestand)',
    'Aktueller Grundbuchauszug'
  ],
  rangvorbehalt: [
    'Grundbuchauszug mit Rangvorbehalt-Wortlaut',
    'Abstimmung Ranggestaltung mit Notar',
    'Bestätigung der finanzierenden Bank zum Rang'
  ],
  testamentsvollstrecker: [
    'Zustimmung des Testamentsvollstreckers (notariell)',
    'Testamentsvollstreckerzeugnis des Nachlassgerichts',
    'Erbschein',
    'Vollmacht / Genehmigungsurkunde'
  ],
  nacherbenvermerk: [
    'Zustimmung aller Nacherben (notariell beglaubigt)',
    'Erbschein / Testament',
    'Anwesenheit der Nacherben beim Notartermin',
    'Ggf. Gutachten Anwalt / Notar'
  ],
  insolvenz: [
    'Aktueller Grundbuchauszug (< 4 Wochen)',
    'Nachweis Verfahrensstatus (Insolvenzgericht)',
    'Zustimmung Insolvenzverwalter (falls Verfahren läuft)',
    'Aufhebungsbeschluss (falls Verfahren abgeschlossen)'
  ],
  zwangsversteigerung: [
    'Einstellungsbeschluss des Vollstreckungsgerichts',
    'Nachweis Einigung mit Gläubiger',
    'Löschung des ZV-Vermerks im Grundbuch',
    'Aktueller Grundbuchauszug nach Löschung'
  ],
  zwangsverwaltung: [
    'Einstellungsbeschluss des Gerichts',
    'Grundbuchauszug nach Löschung des Vermerks',
    'Nachweis Einigung mit dem Gläubiger'
  ],
  erbbaurecht: [
    'Erbbaurechtsvertrag (vollständig)',
    'Nachweis Restlaufzeit',
    'Aktuelle Erbbauzinsabrechnung',
    'Nachweis Erbbaurechts-Versicherung'
  ],
  sanierungsvermerk: [
    'Sanierungsgenehmigung der Gemeinde (§ 144 BauGB)',
    'Nachweis ob Sanierungsgebiet noch aktiv',
    'Ausgleichsbetragsbescheid der Gemeinde'
  ],
  umlegungsvermerk: [
    'Umlegungsplan (aktueller Stand)',
    'Nachweis Verfahrensstatus bei der Behörde',
    'Voraussichtlicher Abschluss des Verfahrens'
  ],
  baulast: [
    'Auszug aus Baulastenverzeichnis (Bauamt)',
    'Baulastenerklärung im Wortlaut',
    'Lageplan mit betroffener Fläche',
    'Aufhebungserklärung (falls möglich)'
  ],
  altenteil: [
    'Übergabevertrag (notariell, vollständig)',
    'Aufgliederung der einzelnen Komponenten',
    'Geburtsdatum Berechtigte (für Bewertung)',
    'Löschungsbewilligung (falls angestrebt)',
    'Ggf. Versicherungsnachweis Pflegekomponente'
  ],
  realgemeinde: [
    'Satzung der Realgemeinde',
    'Mitgliedsbescheinigung',
    'Ggf. Beitragsnachweise oder Auszahlungsnachweise',
    'Übertragungsdokumentation beim Eigentumswechsel'
  ],
  sonstiges: [
    'Grundbuchauszug mit exaktem Wortlaut',
    'Ggf. Rechtsgutachten Notar / Anwalt',
    'Stellungnahme der Bank zur Finanzierbarkeit'
  ]
};

/**
 * Leitet aus den erfassten Abt.-II-Rechten (proAnalyse.abt2) die zusätzlich
 * benötigten Unterlagen ab — dedupliziert, Reihenfolge stabil.
 * Nur Rechte mit status 'eingetragen' zählen (wie Original 23799).
 */
export function abt2Unterlagen(abt2Liste) {
  const out = [];
  (Array.isArray(abt2Liste) ? abt2Liste : [])
    .filter((r) => !r?.status || r.status === 'eingetragen')
    .forEach((r) => {
      (ABT2_UNTERLAGEN[r?.typKey ?? r?.typ] ?? []).forEach((u) => {
        if (!out.includes(u)) out.push(u);
      });
    });
  return out;
}

/** Summe der ausgewählten Standarddokumente in Euro (Preise als de-Strings). */
export function summeAuswahl(idsGewaehlt) {
  return STANDARDDOKS.filter((d) => idsGewaehlt.includes(d.id)).reduce(
    (s, d) => s + Number(d.preis.replace(',', '.')),
    0
  );
}
