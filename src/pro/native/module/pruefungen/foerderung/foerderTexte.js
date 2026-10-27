// ─────────────────────────────────────────────────────────────────────────────
// EasyWohnbauförderung — ZENTRALE RECHTSNAHE UND KUNDENGERICHTETE TEXTE
//
// ⚖ JURISTISCHE FREIGABE OFFEN. Alle Formulierungen dieser Datei gehen an
// Kunden oder beschreiben Förderrecht. Sie stehen NUR HIER, damit die Freigabe
// an einer einzigen Stelle nachgezogen werden kann — analog rechtstexte.js des
// Bereichs „Prüfungen".
//
// Die Texte sind wörtlich aus der Vorlage
// C:/dev/easyhypo-cowork/public/easywohnbaufoerderung.html übernommen.
// Keine Änderung ohne Rücksprache.
// ─────────────────────────────────────────────────────────────────────────────

/** Pflichthinweis unter jedem Ergebnis — wird nicht ausgeblendet. */
export const DISCLAIMER_FOERDERUNG =
  'Unverbindliche Vorprüfung auf Basis hinterlegter Programmdaten — keine Förderzusage ' +
  'und keine Rechtsberatung. Verbindlich sind allein die Förderrichtlinien der zuständigen ' +
  'Landesförderbank und der Bescheid der örtlichen Bewilligungsbehörde. Konditionen sind ' +
  'nicht tagesaktuell verifiziert.';

/** Pflichthinweis der Online-Fördercheck-Simulation. */
export const DISCLAIMER_FOERDERCHECK = (institut) =>
  `⚠️ EasyFin-Simulation des Förderchecks von ${institut}. Daten vorausgefüllt. Unverbindlich.`;

/** Hinweis am KI-Ergebnis der Förderamtssuche. */
export const HINWEIS_KI_RECHERCHE =
  'Rechercheergebnis einer Websuche — keine amtliche Auskunft. Zuständigkeit und Kontaktdaten ' +
  'vor der Antragstellung bei der Bewilligungsbehörde bestätigen lassen.';

/** Neutral-Start: Kopfzeile und Feature-Kacheln. */
export const START = {
  titel: 'EasyWohnbauförderung',
  untertitel:
    'Soziale Wohnbauförderung · 16 Bundesländer · 19 Programme / PLZ oder Bundesland eingeben — die App startet bundeslandneutral.',
  badge: '16 BL · KI-Suche · Neutral',
  kacheln: [
    { i: '🔍', t: 'KI-Suche Wohnförderstellen per PLZ' },
    { i: '⚠️', t: 'Zwischenfinanzierungsprüfung' },
    { i: '🏠', t: 'Erst- / Zweiterwerb-Logik' },
    { i: '✅', t: 'Vollständige Förderprüfung' },
    { i: '🤰', t: 'Ungeborenes ab 6. Monat' },
    { i: '🗺️', t: 'Inter-BL Belegenheitsprinzip' }
  ]
};

/** Erst-/Zweiterwerb — Erklärtext und die beiden Auswahlkacheln. */
export const ERWERB = {
  info:
    'Ersterwerb: Neubau, Erstbezug, erste Immobilie — alle Programme. Zweiterwerb: Bestandskauf. ' +
    'Bayern: höherer Fördersatz (40 %). NRW: ausgeschlossen.',
  erst: {
    icon: '🏠',
    label: 'Ersterwerb',
    desc: 'Alle Programme. Bayern: 30 % der förderfähigen Kosten.'
  },
  zweit: {
    icon: '🔑',
    label: 'Zweiterwerb',
    desc: 'Bayern: 40 % Fördersatz. NRW-Programme NICHT verfügbar.'
  }
};

/** Interbundesland-Förderung — vier Aussagen, wörtlich. */
export const INTER_BL = [
  {
    i: '⚖️',
    t: 'Belegenheitsprinzip — strikt',
    d: 'Förderung gilt ausschließlich für das Bundesland des Objektstandorts — unabhängig vom Wohnsitz.'
  },
  {
    i: '❌',
    t: 'Kombination aus zwei Bundesländern?',
    d: 'Nein. Für dasselbe Objekt kann keine Förderung aus zwei BL kombiniert werden.'
  },
  {
    i: '✅',
    t: 'Pendler: Wohnsitz BL-A, Objekt BL-B?',
    d: 'Maßgeblich ist Objektstandort. Förderbank des Objekt-BL ist zuständig.'
  },
  {
    i: '💡',
    t: 'Grenzstrategie',
    d: 'Lohnt Vergleich: Bayern GES 3,5 % vs. NRW 6,5 %. Erhebliche Unterschiede möglich.'
  }
];

/** Ungeborenes-Hinweis der Haushaltskarte. */
export const HINWEIS_UNGEBORENES =
  '🤰 Ungeborenes ab 6. Schwangerschaftsmonat — Ab dem 6. Monat als Haushaltsmitglied ' +
  'anrechenbar → erhöht Einkommensgrenze.';

/** Zweistufiger Förderweg — Prozesskasten der Antragstrecke, wörtlich. */
export const PROZESS = {
  titel: '🔄 Zweistufiger Förderweg',
  info: 'Stufe 1: Lokale Bewilligungsbehörde befürwortet. Stufe 2: Landesförderbank gibt Förderzusage + Auszahlung.',
  stufe1: {
    badge: 'Stufe 1 – Lokal',
    name: '🏛 Örtliche Wohnförderstelle',
    desc: 'Kreis/kreisfreie Stadt — prüft Bedarf, EK, Objekt.',
    leer: '→ PLZ eingeben für KI-Suche'
  },
  stufe2: {
    badge: 'Stufe 2 – Landesbank',
    desc: 'Prüft Bonität, erteilt Förderzusage, zahlt aus.'
  }
};

/** Die drei Pflicht-Einwilligungen vor Einreichung, wörtlich. */
export const EINWILLIGUNGEN = [
  {
    k: 'dsgvo',
    t: 'DSGVO-Einwilligung für Weitergabe an Bewilligungsbehörde und Landesförderbank'
  },
  { k: 'proto', t: 'Beratungsprotokoll erhalten' },
  { k: 'vollm', t: 'Vollmacht zur Antragstellung durch EasyFin' }
];

/**
 * ⚠ Der Antrag wird NICHT an eine Behörde übermittelt. Die Antragstrecke
 * erzeugt einen Vorgang in der Akte; die Einreichung erfolgt weiterhin
 * manuell über die Formulare der Landesförderbank.
 */
export const HINWEIS_KEIN_VERSAND =
  'Es wird nichts an eine Behörde gesendet. Der Antrag wird in der Akte dokumentiert — ' +
  'die Einreichung bei Wohnförderstelle und Landesförderbank erfolgt weiterhin manuell ' +
  'über die verlinkten Formulare.';

/** Ergebnis des Förderchecks je Ampelstufe. */
export const CHECK_ERGEBNIS = {
  ok: { i: '✅', t: 'Voraussichtlich förderfähig' },
  grenz: { i: '⚠️', t: 'Grenzbereich — Beratung empfohlen' },
  nein: { i: '❌', t: 'Voraussetzungen nicht erfüllt' },
  nrwZweit: '✕ NRW gilt NUR für Ersterwerb/Neubau.',
  naechsterSchritt:
    'Nächster Schritt: Antrag VOR Kaufvertragsabschluss bei lokaler Bewilligungsbehörde stellen.'
};
