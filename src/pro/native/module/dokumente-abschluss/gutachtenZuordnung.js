// ─────────────────────────────────────────────────────────────────────────────
// Gutachten-Zuordnung — client-sicherer Kompakt-Port von
// easyhypo/lib/sachverstaendige/zuordnung.ts + qualifikationsKatalog.ts.
//
// 13 Datenfelder; je Bankvorschlag entstehen pro Feld ZWEI Gutachten
// (kurz + lang), gezeichnet von der federführenden SV-Rolle. `registerUrl`
// ist der amtliche Sucheinstieg für „SV finden" (IHK-SVV-Suchmaske u. a.) —
// die eigentliche Datenbank sind unsere Collections sachverstaendige/
// svgutachtenauftraege (EIGENE DB, Register nur Recherche-Quelle).
//
// Vollversion (Zulassung, Fachnormen, Honorare, darfNicht) lebt im
// easyhypo-Repo; hier nur, was UI und Vorschlags-Engine brauchen.
// ─────────────────────────────────────────────────────────────────────────────

const SVV_SUCHE = 'https://svv.ihk.de/svw-suche/4931566/suche-extern';
const BRAK_SUCHE = 'https://www.bundesweites-amtliches-anwaltsverzeichnis.de';

export const GUTACHTEN_FELDER = [
  {
    key: 'rente',
    label: 'Rente / Renteneintritt',
    gutachtenNr: ['A6'],
    rolleKey: 'rentenberater',
    rolleLabel: 'Rentenberater (§ 10 RDG)',
    gegenzeichnung: 'Aktuar (DAV)',
    registerName: 'Rechtsdienstleistungsregister (BfJ)',
    registerUrl:
      'https://www.bundesjustizamt.de/DE/Themen/ZentraleRegister/Rechtsdienstleistungsregister/Registersuche/Registersuche_node.html',
    kurz: 'Renteneinkommen + Kapitaldienst ab Eintritt, gegen das Renten-Kriterium der Bank.',
    lang: 'Vollprognose gesetzlich/betrieblich/privat mit Stresstest und Anlagenband.'
  },
  {
    key: 'einkommen',
    label: 'Einkommen (nichtselbständig)',
    gutachtenNr: ['A1', 'A2'],
    rolleKey: 'steuerberater',
    rolleLabel: 'Steuerberater (StB)',
    gegenzeichnung: 'Fachanwalt Arbeitsrecht',
    registerName: 'Steuerberaterverzeichnis (BStBK)',
    registerUrl: 'https://steuerberaterverzeichnis.berufs-org.de',
    kurz: 'Nachhaltiges Netto aus 3 Nachweisen mit Spanne; variable Bezüge nach Bankregel.',
    lang: '12-Monats-Realeinkommen inkl. LSt-Bescheinigung, Tarif-Nachhaltigkeit, Befristung.'
  },
  {
    key: 'restnutzungszeit',
    label: 'Restnutzungsdauer (ImmoWertV)',
    gutachtenNr: ['I2'],
    rolleKey: 'sv_immobilienbewertung',
    rolleLabel: 'Immobilienbewerter (ö.b.u.v. / HypZert)',
    gegenzeichnung: 'Bausachverständiger',
    registerName: 'IHK-SVV (bundesweit)',
    registerUrl: SVV_SUCHE,
    kurz: 'RND nach § 4 Abs. 3 + Anlage 2 ImmoWertV, Wirkung auf den Ertragswert.',
    lang: 'Vollgutachten mit Besichtigung, Modernisierungshistorie und RND-Sensitivität.'
  },
  {
    key: 'energieausweis',
    label: 'Energieausweis / Energetik',
    gutachtenNr: ['I19'],
    rolleKey: 'energieeffizienz_experte',
    rolleLabel: 'Energieberater (§ 88 GEG / dena)',
    gegenzeichnung: '',
    registerName: 'dena-Expertenliste',
    registerUrl: 'https://www.energie-effizienz-experten.de',
    kurz: 'Effizienzklasse + energetischer Wertzu-/-abschlag fürs Bankprofil.',
    lang: 'Ausgestellter Ausweis (Registriernummer) + Sanierungsfahrplan mit Förderkulisse.'
  },
  {
    key: 'modernisierungskosten',
    label: 'Modernisierungskosten',
    gutachtenNr: ['I4', 'V1', 'V3'],
    rolleKey: 'sv_bauschaeden',
    rolleLabel: 'Bausachverständiger / Architekt',
    gegenzeichnung: 'Immobilienbewerter',
    registerName: 'IHK-SVV (bundesweit)',
    registerUrl: SVV_SUCHE,
    kurz: 'Kostenrahmen nach DIN 276, Plausibilität, Puffer, IH-Stau.',
    lang: 'Vollkosten inkl. Eigenleistungsdeckel je Bank und fiktivem Baujahr.'
  },
  {
    key: 'einnahmen_selbstaendigkeit',
    label: 'Einnahmen aus Selbständigkeit',
    gutachtenNr: ['A3', 'A4'],
    rolleKey: 'steuerberater',
    rolleLabel: 'Steuerberater (StB)',
    gegenzeichnung: '',
    registerName: 'Steuerberaterverzeichnis (BStBK)',
    registerUrl: 'https://steuerberaterverzeichnis.berufs-org.de',
    kurz: 'Anrechenbares Netto nach Bankmethode (2 J./3 J./schlechtestes Jahr).',
    lang: 'Mehrjahres-Ertragsanalyse mit Trend, Entnahmen und Fortführungsprognose.'
  },
  {
    key: 'bilanzanalyse',
    label: 'Bilanzanalyse (GGF)',
    gutachtenNr: ['A5'],
    rolleKey: 'wirtschaftspruefer',
    rolleLabel: 'Wirtschaftsprüfer (WP)',
    gegenzeichnung: 'Steuerberater',
    registerName: 'WPK-Berufsregister',
    registerUrl: 'https://www.wpk.de',
    kurz: 'EK-Quote, EBITDA, KDF, entnahmefähiges Ergebnis auf Bankkennzahlen gemappt.',
    lang: 'Vollanalyse 3 Abschlüsse inkl. Verrechnungskonten und BWA-Brücke.'
  },
  {
    key: 'sicherungszweckerklaerung',
    label: 'Sicherungszweckerklärung',
    gutachtenNr: ['I18'],
    rolleKey: 'fachanwalt_bankrecht',
    rolleLabel: 'Fachanwalt Bankrecht',
    gegenzeichnung: 'Notar',
    registerName: 'BRAK-Anwaltsverzeichnis',
    registerUrl: BRAK_SUCHE,
    kurz: 'Klassifikation eng/weit, Haftungsumfang, Nachverhandlungsempfehlung.',
    lang: 'AGB-Vollprüfung, Übersicherung, Freigabeanspruch, § 1192 Abs. 1a BGB.'
  },
  {
    key: 'regulatorik',
    label: 'Regulatorik (§ 18 KWG, § 505a/b BGB)',
    gutachtenNr: ['P7'],
    rolleKey: 'compliance_bankaufsicht',
    rolleLabel: 'Bankaufsichts-/Compliance-SV',
    gegenzeichnung: 'Fachanwalt Bankrecht',
    registerName: 'BaFin-Datenbank',
    registerUrl: 'https://portal.mvp.bafin.de/database/InstInfo/',
    kurz: 'Ampel je Bankvorschlag: Prüfpflichten, erfüllende Unterlagen, offene Auflagen.',
    lang: 'Vollgutachten EBA/MaRisk/KWG inkl. GwG-Herkunft und Kriterien-Abgleich.'
  },
  {
    key: 'niederlassungserlaubnis',
    label: 'Niederlassungserlaubnis / Titel',
    gutachtenNr: ['A28'],
    rolleKey: 'fachanwalt_migrationsrecht',
    rolleLabel: 'Fachanwalt Migrationsrecht',
    gegenzeichnung: '',
    registerName: 'BRAK-Anwaltsverzeichnis',
    registerUrl: BRAK_SUCHE,
    kurz: 'Titelart, Befristung, Verlängerungswahrscheinlichkeit gegen das Bankkriterium.',
    lang: 'Vollbewertung § 9 AufenthG-Anspruch + Prognose über die Darlehenslaufzeit.'
  },
  {
    key: 'guetertrennung',
    label: 'Gütertrennung / Güterstand',
    gutachtenNr: ['A30'],
    rolleKey: 'notar',
    rolleLabel: 'Notar',
    gegenzeichnung: 'Fachanwalt Familienrecht',
    registerName: 'Notarsuche (BNotK)',
    registerUrl: 'https://www.notar.de/notarsuche',
    kurz: 'Güterstand + Wirkung auf Mitverpflichtung und § 1365-Zustimmung.',
    lang: 'Vollprüfung Ehevertrag (§ 1410 BGB) + Haftungsarchitektur + GNotKG-Kosten.'
  },
  {
    key: 'wohnort',
    label: 'Wohnort / Wohnsitz',
    gutachtenNr: ['A28'],
    rolleKey: 'meldebehoerde',
    rolleLabel: 'Meldebehörde (amtlich)',
    gegenzeichnung: 'Steuerberater (DBA)',
    registerName: 'Verwaltungsportal Bund',
    registerUrl: 'https://verwaltung.bund.de',
    kurz: 'Amtliche Meldebescheinigung gegen das Wohnsitz-Kriterium der Bank.',
    lang: 'Zusätzlich steuerliche Ansässigkeit (AO/DBA) bei Grenzgängern.'
  },
  {
    key: 'kontoauszug',
    label: 'Kontoauszug / Umsätze',
    gutachtenNr: ['A21', 'P1'],
    rolleKey: 'kontoforensiker',
    rolleLabel: 'Konto-/Dokumentenforensiker',
    gegenzeichnung: 'Steuerberater',
    registerName: 'IHK-SVV (bundesweit)',
    registerUrl: SVV_SUCHE,
    kurz: 'Ist-Lebenshaltung + Verpflichtungen (PSD2), Abgleich mit der Bankpauschale.',
    lang: 'Forensische Vollanalyse: Echtheit, verdeckte Raten, GwG-feste EK-Herkunft.'
  }
];

export const GUTACHTEN_FELD_KEYS = GUTACHTEN_FELDER.map((f) => f.key);

export function gutachtenFeld(key) {
  return GUTACHTEN_FELDER.find((f) => f.key === key) ?? null;
}
