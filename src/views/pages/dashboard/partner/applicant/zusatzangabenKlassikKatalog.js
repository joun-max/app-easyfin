// ─────────────────────────────────────────────────────────────────────────────
// Zusatzangaben (Klassik) · Zeilenkatalog — 1:1 nach Europace2/BaufiSmart
//
// Auftrag Martin 02.09.2026: „die Klassikvariante sollte möglichst identisch
// mit der Europace2-Ansicht sein … bei Zusatzangaben fehlende Felder im
// Antragsteller". Bisher hatte Klassik FÜNF fest verdrahtete Sektionen
// (AdditionalInfoING, AdditionalInformation, AdditionalInfoMHB, AdditionlInfoCar,
// AdditionInfoNoLiving) — ohne Bankzuordnung und ohne die Blöcke DSL, MHB,
// IB.SH sowie die Haushalts-Blöcke ING/Santander.
//
// QUELLE DER WAHRHEIT (Feldumfang, Feldnamen, Wertelisten):
//   Europace Kundenangaben-API, kundenangaben-openapi.yaml (github.com/europace/
//   baufismart-kundenangaben-api) — Schemas ZusatzangabenKunde,
//   ZusatzangabenKundeIng/Mhb/Dsl/Ibsh, ZusatzangabenHaushalt,
//   ZusatzangabenHaushaltIng/Santander/Dsl, Legitimationsdaten.
// ZEILENSCHNITT (welche Bank fragt was): EP2-Ansicht des easyhypo-Originals
//   (public/easybaufi-workflow.html renderBankZusatz(), Gruppen 1–6 — vom
//   Musterfall Doe1/Musterfrau1 abgenommen) + je eine Zeile für die Blöcke,
//   die EP2 zusätzlich kennt (MHB, IB.SH).
//
// DATENPFADE — dieselben wie bisher in Klassik und wie in Pro
// (pro/nativ/module/zusatzangaben/zusatzKatalog.js), damit kein zweiter
// Datenbestand entsteht:
//   Kunde     households[hh].applicants[at].additionalInfo.industry              (EP2 branche)
//             …additionalInfo.identificationData                                 (legitimationsdaten)
//             …additionalInfo.additional_informationProProduct_provider[@type]   (zusatzangabenProProduktanbieter)
//   Haushalt  households[hh].additionInfo.noOfCars                               (kfzAnzahl)
//             households[hh].additionInfo.costOfLivingMonthly                    (lebenshaltungskostenMonatlich)
//             households[hh].additionInfo.additional_informationProProduct_provider[@type]
//                                                                                 (zusatzangabenProProduktanbieter — NEU,
//                                                                                  Feldnamen 1:1 EP2; Persistenz braucht
//                                                                                  die Schema-/Export-Ergänzung im
//                                                                                  Suite-Backend, s. Übergabe)
//
// Diese Datei ist bewusst frei von JSX/Aliassen, damit sie in den
// Assertions-Skripten (scripts/zusatzangabenKlassikAssertions.mjs) direkt
// importierbar ist.
// ─────────────────────────────────────────────────────────────────────────────

/** EP2-@type-Werte, die die Kundenangaben-API kennt (Kunde + Haushalt). */
export const EP2_TYPEN_KUNDE = [
  'ZUSATZANGABEN_KUNDE_ING',
  'ZUSATZANGABEN_KUNDE_MHB',
  'ZUSATZANGABEN_KUNDE_DSL',
  'ZUSATZANGABEN_KUNDE_IBSH'
];

export const EP2_TYPEN_HAUSHALT = [
  'ZUSATZANGABEN_HAUSHALT_ING',
  'ZUSATZANGABEN_HAUSHALT_SANTANDER',
  'ZUSATZANGABEN_HAUSHALT_DSL'
];

/** ZusatzangabenKundeMhb.branche — sechs Werte (nicht die 15 der Kunde-Branche!). */
export const MHB_BRANCHE_OPTIONEN = [
  { wert: 'VERARBEITENDES_GEWERBE', label: 'Verarbeitendes Gewerbe' },
  { wert: 'BAU', label: 'Bau' },
  { wert: 'HANDEL', label: 'Handel' },
  { wert: 'VERKEHR_INFORMATION', label: 'Verkehr / Information' },
  { wert: 'DIENSTLEISTUNG', label: 'Dienstleistung' },
  { wert: 'SONSTIGES', label: 'Sonstiges' }
];

/** PolitischExponiertePerson.status (IB.SH). */
export const PEP_STATUS_OPTIONEN = [
  { wert: 'POLITISCH_EXPONIERTE_PERSON_KEIN_BEZUG', label: 'Kein Bezug' },
  { wert: 'POLITISCH_EXPONIERTE_PERSON_SELBST', label: 'Antragsteller ist selbst PEP' },
  { wert: 'POLITISCH_EXPONIERTE_PERSON_NAHESTEHEND', label: 'Nahestehende Person einer PEP' }
];

/** SantanderVerbindlichkeiten — sieben Positionen à {hoehe, kontonummer, anrechnungFuerBlankoanteil}. */
export const SANTANDER_VERBINDLICHKEITEN = [
  { schluessel: 'buergschaft', label: 'Bürgschaft' },
  { schluessel: 'dispokredit', label: 'Dispokredit' },
  { schluessel: 'immobilienkredit', label: 'Immobilienkredit' },
  { schluessel: 'kfwHausbankenwechsel', label: 'KfW-Hausbankenwechsel' },
  { schluessel: 'kkKredit', label: 'Kontokorrentkredit' },
  { schluessel: 'konsumentenkredit', label: 'Konsumentenkredit' },
  { schluessel: 'kreditkarte', label: 'Kreditkarte' }
];

/** SantanderVermoegenswerte — acht Positionen à {guthaben, kontonummer}. */
export const SANTANDER_VERMOEGEN = [
  { schluessel: 'bankUndSparguthaben', label: 'Bank- und Sparguthaben' },
  { schluessel: 'bausparvertrag', label: 'Bausparvertrag' },
  { schluessel: 'lebensversicherungFondsgebunden', label: 'Lebensversicherung (fondsgebunden)' },
  {
    schluessel: 'lebensversicherungKapitalgebunden',
    label: 'Lebensversicherung (kapitalgebunden)'
  },
  { schluessel: 'rentenversicherungFondsgebunden', label: 'Rentenversicherung (fondsgebunden)' },
  {
    schluessel: 'rentenversicherungKapitalgebunden',
    label: 'Rentenversicherung (kapitalgebunden)'
  },
  { schluessel: 'sonstigesVermoegen', label: 'Sonstiges Vermögen' },
  { schluessel: 'wertpapiereAktien', label: 'Wertpapiere / Aktien' }
];

/**
 * Bausteine, aus denen sich die Zeilen zusammensetzen. Jeder Baustein nennt
 * seine Ebene (kunde = je Antragsteller, haushalt = einmal je Haushalt), den
 * EP2-Bezug und die Felder, die er erfasst.
 */
export const BAUSTEINE = {
  ING_KUNDE: {
    ebene: 'kunde',
    ep2: 'ZUSATZANGABEN_KUNDE_ING',
    felder: [
      'berufsgruppe',
      'branche',
      'geburtsland',
      'weitereStaatsangehoerigkeitenErfassung',
      'privateKrankenversicherungMonatlicheAusgaben'
    ]
  },
  ING_HAUSHALT: {
    ebene: 'haushalt',
    ep2: 'ZUSATZANGABEN_HAUSHALT_ING',
    felder: ['anzahlErwachseneImHaushalt', 'anzahlKinderNichtImHaushalt']
  },
  BRANCHE: { ebene: 'kunde', ep2: 'ZusatzangabenKunde.branche', felder: ['branche'] },
  AUSWEIS: {
    ebene: 'kunde',
    ep2: 'ZusatzangabenKunde.legitimationsdaten',
    felder: ['ausweisart', 'ausweisnummer', 'ausstellungsdatum', 'ausstellendeBehoerde']
  },
  KFZ: { ebene: 'haushalt', ep2: 'ZusatzangabenHaushalt.kfzAnzahl', felder: ['kfzAnzahl'] },
  LHK: {
    ebene: 'haushalt',
    ep2: 'ZusatzangabenHaushalt.lebenshaltungskostenMonatlich',
    // ZUSATZANGABEN_HAUSHALT_DSL trägt laut API nur noch dasselbe Feld
    // („Früher als Zusatzangabe für die DSL-Bank zu finden, heute für alle
    // gültig") — deshalb kein eigener Block, der Haushaltswert deckt ihn ab.
    deckt: ['ZUSATZANGABEN_HAUSHALT_DSL'],
    felder: ['lebenshaltungskostenMonatlich']
  },
  DSL_KUNDE: {
    ebene: 'kunde',
    ep2: 'ZUSATZANGABEN_KUNDE_DSL',
    felder: ['beschaeftigungImOeffentlichenDienst', 'bruttoVorjahresEinkommen']
  },
  MHB_KUNDE: { ebene: 'kunde', ep2: 'ZUSATZANGABEN_KUNDE_MHB', felder: ['branche'] },
  IBSH_KUNDE: {
    ebene: 'kunde',
    ep2: 'ZUSATZANGABEN_KUNDE_IBSH',
    felder: ['politischExponiertePerson']
  },
  SANTANDER_HAUSHALT: {
    ebene: 'haushalt',
    ep2: 'ZUSATZANGABEN_HAUSHALT_SANTANDER',
    felder: ['bemerkungen', 'verbindlichkeiten', 'vermoegen']
  }
};

/**
 * Die Zeilen in Dokumentreihenfolge — jede Zeile = eine Bank bzw. Bankgruppe
 * (Logos wie in EP2), aufklappbar über „+".
 */
export const ZUSATZ_ZEILEN = [
  {
    id: 'ing',
    titel: 'ING',
    banken: ['ING'],
    herkunft: 'EP2-Ansicht Gruppe 1 · API ZusatzangabenKundeIng + ZusatzangabenHaushaltIng',
    bausteine: ['ING_KUNDE', 'ING_HAUSHALT']
  },
  {
    id: 'spk-ing-dkb-santander',
    titel: 'Sparkasse · ING · DKB · Santander',
    banken: ['Sparkasse', 'ING', 'DKB', 'Santander Consumer Bank'],
    herkunft:
      'EP2-Ansicht Gruppe 2 · API ZusatzangabenKunde.branche, kfzAnzahl, lebenshaltungskostenMonatlich',
    bausteine: ['BRANCHE', 'KFZ', 'LHK']
  },
  {
    id: 'db-hvb-bhw-wuestenrot-santander',
    titel: 'Deutsche Bank · HypoVereinsbank · BHW · Wüstenrot · Santander',
    banken: [
      'Deutsche Bank',
      'HypoVereinsbank',
      'BHW Bausparkasse',
      'Wüstenrot',
      'Santander Consumer Bank'
    ],
    herkunft: 'EP2-Ansicht Gruppe 3 · API kfzAnzahl + ZusatzangabenHaushaltSantander',
    bausteine: ['KFZ', 'SANTANDER_HAUSHALT']
  },
  {
    id: 'commerzbank',
    titel: 'Commerzbank',
    banken: ['Commerzbank'],
    herkunft: 'EP2-Ansicht Gruppe 4 · API ZusatzangabenKunde.branche',
    bausteine: ['BRANCHE']
  },
  {
    id: 'ausweis',
    titel: 'Legitimationsdaten',
    banken: [
      'Allianz',
      'ING',
      'DKB',
      'BHW Bausparkasse',
      'Wüstenrot',
      'Sparkasse',
      'Commerzbank',
      'Münchener Hypothekenbank',
      'AXA',
      'DSL Bank',
      'Deutsche Bank'
    ],
    herkunft: 'EP2-Ansicht Gruppe 5 · API ZusatzangabenKunde.legitimationsdaten',
    bausteine: ['AUSWEIS']
  },
  {
    id: 'dsl-dkb-bhw',
    titel: 'DSL Bank · DKB · BHW',
    banken: ['DSL Bank', 'DKB', 'BHW Bausparkasse'],
    herkunft:
      'EP2-Ansicht Gruppe 6 · API ZusatzangabenKundeDsl, kfzAnzahl, lebenshaltungskostenMonatlich',
    bausteine: ['DSL_KUNDE', 'KFZ', 'LHK']
  },
  {
    id: 'mhb',
    titel: 'Münchener Hypothekenbank',
    banken: ['Münchener Hypothekenbank'],
    herkunft: 'API ZusatzangabenKundeMhb (in der EP2-Ansicht des Originals ohne eigene Gruppe)',
    bausteine: ['MHB_KUNDE']
  },
  {
    id: 'ibsh',
    titel: 'IB.SH',
    banken: ['IB.SH'],
    herkunft: 'API ZusatzangabenKundeIbsh — politisch exponierte Person (GwG)',
    bausteine: ['IBSH_KUNDE']
  }
];

/** Alle @type-Werte, die der Katalog tatsächlich erfasst (für die Assertions). */
export function erfassteEp2Typen() {
  const typen = new Set();
  ZUSATZ_ZEILEN.forEach((zeile) =>
    zeile.bausteine.forEach((name) => {
      const baustein = BAUSTEINE[name];
      if (!baustein) return;
      if (baustein.ep2?.startsWith('ZUSATZANGABEN_')) typen.add(baustein.ep2);
      (baustein.deckt ?? []).forEach((t) => typen.add(t));
    })
  );

  return [...typen];
}
