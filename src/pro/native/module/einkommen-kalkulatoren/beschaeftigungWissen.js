// ─────────────────────────────────────────────────────────────────────────────
// Wissensbasis je Beschäftigungsart (Nativ-Port von showBeschaeftHinweis /
// BESCHAEFT_INFO, easybaufi-workflow.html Z. 10483–10560) + Besoldungs-
// Prüfhilfe des Beamtenmodus (Z. 12311–12371).
// Die Fachtexte sind WÖRTLICH übernommen und liegen als zentrale Konstanten;
// die HTML-Auszeichnung des Originals ist in Struktur (absaetze/punkte)
// überführt — kein dangerouslySetInnerHTML.
// HINWEIS: Kundennahe/rechtsnahe Texte — jur. Freigabe offen.
// ─────────────────────────────────────────────────────────────────────────────

export const BESCHAEFT_INFO = {
  minijob: {
    color: '#0177b3',
    bg: '#eff6ff',
    border: '#bfdbfe',
    icon: 'ℹ',
    title: 'Minijob (geringfügige Beschäftigung) – ab 2024',
    absaetze: [
      'Max. 556 €/Monat (2024: erhöht auf 556 € entsprechend Mindestlohn 12,41 €/h × 10h/Woche). Arbeitnehmer zahlt keine Steuern, keine Sozialversicherungspflicht (außer Rentenversicherung, opt-out möglich).',
      'Kreditrelevanz: Minijob-Einkommen wird von Banken in der Regel nur berücksichtigt wenn unbefristet und hauptberuflich. Hinweis: Übt der Kunde neben dem Minijob eine Hauptbeschäftigung aus → kein Anrechnungsproblem.'
    ],
    punkte: []
  },
  midijob: {
    color: 'var(--ef-ton-text-teal)',
    bg: '#f0fdfa',
    border: 'rgba(14,116,144,.3)',
    icon: 'ℹ',
    title: 'Midijob / Übergangsbereich – ab 2024',
    absaetze: [
      '556,01 € – 2.000 € / Monat. Arbeitnehmer zahlt reduzierte Sozialversicherungsbeiträge (gleitender Übergang). Volle Sozialversicherung erst ab 2.001 €.',
      'Kreditrelevanz: Midijob-Einkommen wird als normales Einkommen gewertet wenn unbefristet. Steuerlich: Lohnsteuer fällt normal an. Wichtig für Kalkulation: Nettoeinkommen erhöht sich im Übergangsbereich stärker als brutto.'
    ],
    punkte: []
  },
  beamter: {
    color: 'var(--ef-ton-text-gelb)',
    bg: '#fffbeb',
    border: '#fde68a',
    icon: '⚖',
    title: 'Beamter / Beamtin — wichtige Besonderheiten für die Einkommensprüfung',
    absaetze: [
      'Kein monatlicher Lohnzettel: Beamte erhalten nur bei Änderungen (Beförderung, Stufenaufstieg, Heirat, Kinderzuschlag) einen neuen Besoldungsnachweis. Ein aktueller Bescheid kann also Monate oder Jahre alt sein — das ist normal und kein Warnsignal.',
      'Prüfstrategie für Banken:'
    ],
    punkte: [
      'Aktuellster Besoldungsnachweis anfordern (nicht Lohnzettel) — enthält Grundgehalt, Familienzuschlag, Stellenzulage',
      'Ernennungsurkunde / Beamtenstatus: Nachweis über Verbeamtung auf Lebenszeit / Probe / Zeit',
      'Besoldungsgruppe (A4–A16, B1–B11, C/W für Professoren) und Erfahrungsstufe (1–6) aus Bescheid ablesen',
      'Besoldungstabellen des jeweiligen Bundeslandes prüfen (BBesG / LBesG) → Nettogehalt aus Brutto hochrechnen',
      'Bei Pensionsanspruch: kein Rentenversicherungsabzug → höheres Netto als bei Angestellten gleichen Bruttos',
      'Familienzuschlag (§§ 39–41 BBesG) für Verheiratete und Kinder ist dauerhaft → kreditrelevant'
    ],
    fazit:
      '→ Besoldungsnachweis + Ernennungsurkunde anfordern. Kein klassischer Lohnzettel-Upload — stattdessen Besoldungsbescheinigung hochladen.'
  },
  soldat: {
    color: 'var(--ef-ton-text-gelb)',
    bg: '#fffbeb',
    border: '#fde68a',
    icon: '⚖',
    title: 'Soldat/in — Besoldung nach BBesG',
    absaetze: [
      'Wie im Beamtenverhältnis: Besoldung statt Lohnzettel, Familienzuschlag nach §§ 39–41 BBesG über den Dienstherrn, kein Rentenversicherungsabzug.',
      'Kreditrelevanz: Bei Verpflichtung auf Zeit (SaZ) ist die Restdienstzeit entscheidend — Banken prüfen die Anschlussperspektive.'
    ],
    punkte: []
  },
  freiberufler: {
    color: '#7C3AED',
    bg: '#f5f3ff',
    border: 'rgba(124,58,237,.3)',
    icon: '📊',
    title: 'Freiberufler / Selbstständig — Einkommensprüfung',
    absaetze: [
      'Keine Lohnzettel. Einkommen wird aus Einkommensteuerbescheiden (letzte 2–3 Jahre) und BWA (Betriebswirtschaftliche Auswertung) ermittelt. Der Nettoeinkommen-Kalkulator ist für diese Beschäftigungsart nicht anwendbar — bitte Einkommen manuell aus EÜR / Steuerbescheid eintragen.'
    ],
    punkte: []
  },
  selbststaendig: {
    color: '#7C3AED',
    bg: '#f5f3ff',
    border: 'rgba(124,58,237,.3)',
    icon: '📊',
    title: 'Selbstständig (GmbH/AG) — Einkommensprüfung',
    absaetze: [
      'Kein Lohnzettel-Upload anwendbar. Banken prüfen: Jahresabschlüsse (2–3 Jahre), Gehaltsbescheinigung aus eigener GmbH, KöSt-Bescheide. GF-Gehalt aus Gesellschaftervertrag + tatsächliche Ausschüttungen. Einkommen manuell eintragen.'
    ],
    punkte: []
  },
  arbeitslos: {
    color: 'var(--ef-ton-text-rot)',
    bg: '#fef2f2',
    border: '#fca5a5',
    icon: '⛔',
    title: 'Arbeitslos / ALG — Kreditrelevanz',
    absaetze: [
      'ALG I (Arbeitslosengeld) ist befristet (12–24 Monate) und wird von den meisten Banken nicht als nachhaltiges Einkommen anerkannt. ALG II (Bürgergeld) ist grundsätzlich nicht kreditrelevant. Finanzierung bei Arbeitslosigkeit in der Regel nicht darstellbar — bitte Kunden entsprechend beraten.'
    ],
    punkte: []
  },
  hausfrau: {
    color: 'var(--ef-text-leise)',
    bg: '#F9FAFB',
    border: '#D1D5DB',
    icon: 'ℹ',
    title: 'Hausfrau / Hausmann — kein eigenes Einkommen',
    absaetze: [
      'Kein eigenes Erwerbseinkommen. Für die Haushaltsrechnung wird nur das Einkommen des Partners berücksichtigt. Ggf. Kindergeld als anerkanntes Einkommen eintragen. Kein Lohnzettel-Upload erforderlich.'
    ],
    punkte: []
  },
  oeffentlich: {
    color: 'var(--ef-ton-text-blau)',
    bg: '#EFF6FF',
    border: '#BFDBFE',
    icon: 'ℹ',
    title: 'Öffentlicher Dienst (TV-L / TVöD) – nicht verbeamtet',
    absaetze: [
      'Normales Kindergeld über Familienkasse. Einkommen nach TV-L / TVöD-Entgelttabelle. Sehr sichere Beschäftigung (Kündigungsschutz im öffentlichen Dienst).',
      'Für Kreditkalkulation: Nettoeinkommen aus Gehaltsnachweis, Befristungen prüfen (TVöD erlaubt Befristungen bis zu 2 Jahren ohne Sachgrund).'
    ],
    punkte: [],
    fazit: '→ Arbeitgeber über DATEV/Transparenzregister prüfen.'
  }
};

// ── Beamten-/Besoldungsmodus des Kalkulators ────────────────────────────────
export const BESOLDUNG_EINLEITUNG =
  'Beamtinnen und Beamte erhalten keinen monatlichen Lohnzettel wie Angestellte. Ein neuer Besoldungsbescheid wird nur bei Änderungen ausgestellt — Beförderung, Stufenaufstieg, Familienzuschlag-Änderung, neue Besoldungstabelle. Ein mehrere Monate alter Bescheid ist vollständig kreditrelevant.';

export const BESOLDUNG_CHECKLISTE = [
  { text: 'Aktuellster Besoldungsnachweis / -bescheid', pflicht: true },
  { text: 'Ernennungsurkunde (Lebenszeit / Probe / Zeit)', pflicht: true },
  { text: 'Ausweis der Besoldungsgruppe + Erfahrungsstufe', pflicht: true },
  { text: 'Nachweise Familienzuschlag (Heiratsurkunde, Geburtsurkunden)', pflicht: true },
  { text: 'Dienstzeugnis / Personalausweis des Dienstherrn', pflicht: true },
  { text: 'Letzte Steuererklärung (empfohlen zur Plausibilisierung)', pflicht: false }
];

export const BESOLDUNG_PRUEFMETHODIK = [
  'Besoldungsgruppe + Stufe aus Bescheid ablesen → aktuelles Brutto via BBesG-Tabelle des jeweiligen Bundeslandes verifizieren',
  'Netto aus Brutto hochrechnen: Beamte zahlen keine RV/AV/PV → ca. 8–10% höheres Netto als Angestellte gleiches Brutto',
  'Familienzuschlag aus §§ 39–41 BBesG addieren (Stufe 1: ~160 €, je weiteres Kind ~110 €)',
  'Pensionsanspruch prüfen: Verbeamtung auf Lebenszeit → kein Liquidationsrisiko für Bank',
  'PSD2-Kontoabgleich: monatliche Besoldungseingänge vergleichen (Betrag sollte konstant sein)'
];

export const BESOLDUNG_TITEL = 'Besonderheit Beamtenverhältnis — kein monatlicher Lohnzettel';
export const BESOLDUNG_UPLOAD_LABEL = 'Besoldungsnachweis hochladen (PDF oder Scan):';
export const LOHN_UPLOAD_LABEL =
  'Lade bis zu 24 Lohnabrechnungen hoch (PDF oder Bild). Die KI extrahiert alle relevanten Positionen automatisch.';

export const NK_MAX_DATEIEN = 24;

// Zentrale Hinweistexte des Kalkulators (rechtsnah — jur. Freigabe offen).
export const NK_METHODIK_HINWEIS =
  'Berechnungsmethodik: Als Mindest-Netto wird konservativ der niedrigste Grundgehalt-Nettowert aller ' +
  'eingereichten Abrechnungen angesetzt. Variable Anteile (Überstunden, Schicht-, Nachtzulagen, Prämien) ' +
  'gelten nur dann als nachhaltig, wenn mindestens 12 Abrechnungen vorliegen und in mindestens 75 % der ' +
  'Monate variable Anteile enthalten sind. Die Auswertung ist eine Vermittler-Ersteinschätzung und ersetzt ' +
  'keine Bankprüfung.';

export const NK_KI_HINWEIS =
  'Die Extraktion erfolgt automatisiert aus dem hochgeladenen Dokument. Die Werte sind vor der Übernahme ' +
  'in den Vorgang stichprobenartig gegen das Original zu prüfen.';
