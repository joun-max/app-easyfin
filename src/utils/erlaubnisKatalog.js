// ─────────────────────────────────────────────────────────────────────────────
// Vermittler — Erlaubnis-Katalog (§ 34 GewO)
//
// REINE DATEN, kein mongoose, kein Netzaufruf: diese Datei wird sowohl vom
// Mongoose-Modell (src/server/modelleHypo/Compliance.js) als auch von den
// API-Routen unter src/pages/api/vermittler/* importiert. Deshalb darf hier
// NIE etwas aus src/server/ hereinkommen — sonst zieht der Browser-Bundle
// mongoose mit (gleiche Bauform wie src/utils/biberName.js, das aus
// src/server/modelleHypo/BiberEinstellung.js importiert wird).
//
// Port von easyhypo/components/vermittlerApp.jsx:9-92 (ERLAUBNIS_KATALOG, 10
// Einträge) + GWG_PFLICHTIG (:902). Die Zahlen (Mindestdeckungen, Pflicht-
// stunden) sind Rechtsstand aus dem easyhypo-Prototyp und stehen bis zur
// juristischen Freigabe unter Vorbehalt — sie werden hier NUR gespiegelt, nicht
// neu erfunden.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Feingranularer Erlaubnis-Katalog. Der Schlüssel (`erlaubnisKey`) ist die
 * Parität zum easyhypo-Frontend; `paragraph` ist der grobe Wert, den das
 * portierte Mongoose-Schema `Erlaubnis.paragraph` führt (easyhypo-Enum).
 *
 * Bedeutung der Felder:
 *   paragraph        … Wert für Erlaubnis.paragraph (easyhypo-Enum-Fassung)
 *   wbUmfang         … Pflichtstunden Weiterbildung je Zyklus
 *   wbZyklusJahre    … Länge des Weiterbildungszyklus in Jahren
 *   sachkunde        … Sachkundeprüfung erforderlich
 *   vshPflicht       … Berufshaftpflicht gesetzlich vorgeschrieben
 *   registerPflicht  … Eintragung im Vermittlerregister (DIHK) erforderlich
 *   vshMinEinzel     … gesetzliche Mindestdeckung je Schadenfall (EUR)
 *   vshMinJahr       … gesetzliche Mindestdeckung je Jahr (EUR)
 */

export const ERLAUBNIS_BEREICHE = [
  { key: 'gewo34', label: 'Gewerbeerlaubnisse nach § 34 ff. GewO' },
  { key: 'aufsicht', label: 'Finanzaufsicht (BaFin: KWG, WpIG, ZAG)' },
  { key: 'steuern', label: 'Steuern & Wirtschaftsprüfung' },
  { key: 'recht', label: 'Recht & Rechtsdienstleistung' },
  { key: 'fachanwalt', label: 'Fachanwaltschaften (FAO)' },
  { key: 'immobilien', label: 'Immobilien: Bewertung & Verwaltung' },
  { key: 'energie_bau', label: 'Energieberatung, Planen & Bauen' }
];

/** Gemeinsame Katalogfelder einer Berufszulassung (siehe Dateikopf). */
function beruf(bereich, kurz, label, zitat, rechtsgrundlage, extra = {}) {
  const { bhvPflicht = false, bhvHinweis = '', wbUmfang = 0, wbZyklusJahre = 1, ...rest } = extra;

  return {
    paragraph: 'beruf',
    bereich,
    label,
    kurz,
    zitat,
    wbUmfang,
    wbZyklusJahre,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage,
    bhvPflicht,
    vshHinweis:
      bhvHinweis ||
      (bhvPflicht
        ? 'Eigene Berufshaftpflicht gesetzlich vorgeschrieben'
        : 'Keine gesetzliche Berufshaftpflicht'),
    ...rest
  };
}

const BRAO_BHV = 'Eigene Berufshaftpflicht gesetzlich vorgeschrieben (§ 51 BRAO)';
const STB_BHV = 'Eigene Berufshaftpflicht gesetzlich vorgeschrieben (§ 67 StBerG)';
const RDG_BHV = 'Berufshaftpflicht Registrierungsvoraussetzung (§ 12 RDG)';
const LAND_BHV = 'Berufshaftpflicht je nach Landesrecht vorgeschrieben';
const EEE_WB = 'Fortbildungsnachweise nach Regelheft der Expertenliste';
const EEE_ZITAT = 'Energieeffizienz-Expertenliste des Bundes';
const EEE_STELLE = 'Listung durch die dena (BAFA / KfW)';

/** Fachanwaltschaft nach FAO — 15 Zeitstunden Fortbildung je Kalenderjahr. */
const fachanwalt = (key, gebiet) => [
  `fa_${key}`,
  beruf('fachanwalt', 'FA', `Fachanwalt für ${gebiet}`, '§ 43c BRAO i. V. m. FAO', '§ 15 FAO', {
    wbUmfang: 15,
    wbZyklusJahre: 1,
    bhvHinweis: 'Berufshaftpflicht über die Anwaltszulassung (§ 51 BRAO)',
    hinweis: 'Setzt die Zulassung als Rechtsanwalt voraus.'
  })
];


const BERUFS_KATALOG = Object.fromEntries([
  // ── Finanzaufsicht ─────────────────────────────────────────────────────────
  [
    'kwg_32',
    beruf(
      'aufsicht',
      '§ 32 KWG',
      'Kredit- / Finanzdienstleistungsinstitut',
      '§ 32 KWG',
      'Erlaubnis der BaFin'
    )
  ],
  [
    'wpig_15',
    beruf('aufsicht', '§ 15 WpIG', 'Wertpapierinstitut', '§ 15 WpIG', 'Erlaubnis der BaFin')
  ],
  [
    'wpig_3_2',
    beruf(
      'aufsicht',
      '§ 3 Abs. 2 WpIG',
      'Vertraglich gebundener Vermittler (Haftungsdach)',
      '§ 3 Abs. 2 WpIG',
      'Anzeige durch das haftende Institut, BaFin-Register',
      { hinweis: 'Haftungsdach unter „Umfang / Einschränkung" eintragen.' }
    )
  ],
  ['zag_10', beruf('aufsicht', '§ 10 ZAG', 'Zahlungsinstitut', '§ 10 ZAG', 'Erlaubnis der BaFin')],

  // ── Steuern & Wirtschaftsprüfung ───────────────────────────────────────────
  [
    'stb',
    beruf(
      'steuern',
      'StB',
      'Steuerberater/in',
      '§§ 35 ff. StBerG',
      'Bestellung durch die Steuerberaterkammer',
      {
        bhvPflicht: true,
        bhvHinweis: STB_BHV,
        wbHinweis: 'Allgemeine Fortbildungspflicht (StBerG), keine feste Stundenzahl'
      }
    )
  ],
  [
    'stbv',
    beruf(
      'steuern',
      'StBv',
      'Steuerbevollmächtigte/r',
      'StBerG',
      'Bestandsberuf, Steuerberaterkammer',
      {
        bhvPflicht: true,
        bhvHinweis: STB_BHV
      }
    )
  ],
  [
    'fb_intsteuer',
    beruf(
      'steuern',
      'Fachberater',
      'Fachberater/in für Internationales Steuerrecht',
      'Fachberaterordnung der BStBK',
      'Verleihung durch die Steuerberaterkammer'
    )
  ],
  [
    'fb_zoll',
    beruf(
      'steuern',
      'Fachberater',
      'Fachberater/in für Zölle und Verbrauchsteuern',
      'Fachberaterordnung der BStBK',
      'Verleihung durch die Steuerberaterkammer'
    )
  ],
  [
    'lohi',
    beruf(
      'steuern',
      'LoHi',
      'Beratungsstellenleiter/in Lohnsteuerhilfeverein',
      '§ 23 StBerG',
      'Anerkennung des Vereins durch die Aufsichtsbehörde'
    )
  ],
  [
    'bibu',
    beruf(
      'steuern',
      'BiBu',
      'Geprüfte/r Bilanzbuchhalter/in',
      'BilBuchhFPrV · Befugnisse nach § 6 Nr. 4 StBerG',
      'IHK-Fortbildungsprüfung'
    )
  ],
  [
    'wp',
    beruf(
      'steuern',
      'WP',
      'Wirtschaftsprüfer/in',
      'WPO',
      'Bestellung durch die Wirtschaftsprüferkammer',
      {
        bhvPflicht: true,
        bhvHinweis: 'Eigene Berufshaftpflicht gesetzlich vorgeschrieben (§ 54 WPO)',
        wbHinweis: 'Fortbildungspflicht nach WPO / Berufssatzung WP/vBP'
      }
    )
  ],
  [
    'vbp',
    beruf(
      'steuern',
      'vBP',
      'Vereidigte/r Buchprüfer/in',
      'WPO',
      'Bestellung durch die Wirtschaftsprüferkammer',
      {
        bhvPflicht: true,
        bhvHinweis: 'Eigene Berufshaftpflicht gesetzlich vorgeschrieben (WPO)'
      }
    )
  ],

  // ── Recht & Rechtsdienstleistung ───────────────────────────────────────────
  [
    'ra',
    beruf(
      'recht',
      'RA',
      'Rechtsanwalt / Rechtsanwältin',
      'BRAO',
      'Zulassung durch die Rechtsanwaltskammer',
      {
        bhvPflicht: true,
        bhvHinweis: BRAO_BHV,
        wbHinweis: 'Allgemeine Fortbildungspflicht (BRAO), keine feste Stundenzahl'
      }
    )
  ],
  [
    'syndikus_ra',
    beruf(
      'recht',
      'Syndikus-RA',
      'Syndikusrechtsanwalt / -anwältin',
      '§ 46 BRAO',
      'Zulassung durch die Rechtsanwaltskammer'
    )
  ],
  [
    'notar',
    beruf('recht', 'Notar', 'Notar/in', 'BNotO', 'Bestellung durch die Landesjustizverwaltung', {
      bhvPflicht: true,
      bhvHinweis: 'Eigene Berufshaftpflicht gesetzlich vorgeschrieben (§ 19a BNotO)'
    })
  ],
  [
    'patentanwalt',
    beruf(
      'recht',
      'PA',
      'Patentanwalt / Patentanwältin',
      'PAO',
      'Zulassung durch die Patentanwaltskammer',
      {
        bhvPflicht: true,
        bhvHinweis: 'Eigene Berufshaftpflicht gesetzlich vorgeschrieben (PAO)'
      }
    )
  ],
  [
    'rdg_inkasso',
    beruf(
      'recht',
      '§ 10 RDG',
      'Inkassodienstleistungen',
      '§ 10 Abs. 1 Nr. 1 RDG',
      'Registrierung im Rechtsdienstleistungsregister',
      {
        bhvPflicht: true,
        bhvHinweis: RDG_BHV
      }
    )
  ],
  [
    'rdg_rente',
    beruf(
      'recht',
      '§ 10 RDG',
      'Rentenberatung',
      '§ 10 Abs. 1 Nr. 2 RDG',
      'Registrierung im Rechtsdienstleistungsregister',
      {
        bhvPflicht: true,
        bhvHinweis: RDG_BHV
      }
    )
  ],
  [
    'rdg_ausland',
    beruf(
      'recht',
      '§ 10 RDG',
      'Rechtsdienstleistungen in ausländischem Recht',
      '§ 10 Abs. 1 Nr. 3 RDG',
      'Registrierung im Rechtsdienstleistungsregister',
      {
        bhvPflicht: true,
        bhvHinweis: RDG_BHV
      }
    )
  ],
  [
    'mediator',
    beruf(
      'recht',
      'Mediator',
      'Zertifizierte/r Mediator/in',
      '§ 6 MediationsG · ZMediatAusbV',
      'ZMediatAusbV',
      {
        wbUmfang: 40,
        wbZyklusJahre: 4
      }
    )
  ],

  // ── Fachanwaltschaften (FAO, 24 Gebiete) ───────────────────────────────────
  fachanwalt('agrar', 'Agrarrecht'),
  fachanwalt('arbeit', 'Arbeitsrecht'),
  fachanwalt('bank', 'Bank- und Kapitalmarktrecht'),
  fachanwalt('bau', 'Bau- und Architektenrecht'),
  fachanwalt('erb', 'Erbrecht'),
  fachanwalt('familie', 'Familienrecht'),
  fachanwalt('rechtsschutz', 'gewerblichen Rechtsschutz'),
  fachanwalt('handel', 'Handels- und Gesellschaftsrecht'),
  fachanwalt('it', 'Informationstechnologierecht'),
  fachanwalt('insolvenz', 'Insolvenz- und Sanierungsrecht'),
  fachanwalt('int_wirtschaft', 'Internationales Wirtschaftsrecht'),
  fachanwalt('medizin', 'Medizinrecht'),
  fachanwalt('miet', 'Miet- und Wohnungseigentumsrecht'),
  fachanwalt('migration', 'Migrationsrecht'),
  fachanwalt('sozial', 'Sozialrecht'),
  fachanwalt('sport', 'Sportrecht'),
  fachanwalt('steuer', 'Steuerrecht'),
  fachanwalt('straf', 'Strafrecht'),
  fachanwalt('transport', 'Transport- und Speditionsrecht'),
  fachanwalt('urheber', 'Urheber- und Medienrecht'),
  fachanwalt('vergabe', 'Vergaberecht'),
  fachanwalt('verkehr', 'Verkehrsrecht'),
  fachanwalt('versicherung', 'Versicherungsrecht'),
  fachanwalt('verwaltung', 'Verwaltungsrecht'),

  // ── Immobilien: Bewertung & Verwaltung ─────────────────────────────────────
  [
    'sv_36',
    beruf(
      'immobilien',
      '§ 36 GewO',
      'Öffentlich bestellte/r und vereidigte/r Sachverständige/r',
      '§ 36 GewO',
      'Bestellung durch IHK / HWK / Kammer',
      {
        hinweis:
          'Sachgebiet (z. B. Bewertung bebauter und unbebauter Grundstücke) unter „Umfang" eintragen.'
      }
    )
  ],
  [
    'sv_zert',
    beruf(
      'immobilien',
      'ISO 17024',
      'Zertifizierte/r Immobiliengutachter/in (HypZert, DIAZert, Sprengnetter …)',
      'DIN EN ISO/IEC 17024',
      'Personenzertifizierung durch akkreditierte Stelle',
      { wbHinweis: 'Befristet, Rezertifizierung nach Vorgaben der Zertifizierungsstelle' }
    )
  ],
  [
    'weg_verwalter',
    beruf(
      'immobilien',
      '§ 26a WEG',
      'Zertifizierte/r Verwalter/in (WEG)',
      '§ 26a WEG · ZertVerwV',
      'IHK-Prüfung'
    )
  ],

  // ── Energieberatung, Planen & Bauen ────────────────────────────────────────
  [
    'eee_wg',
    beruf(
      'energie_bau',
      'EEE',
      'Energieeffizienz-Experte/in Wohngebäude (BEG, EBW / iSFP)',
      EEE_ZITAT,
      EEE_STELLE,
      { wbHinweis: EEE_WB }
    )
  ],
  [
    'eee_nwg',
    beruf(
      'energie_bau',
      'EEE',
      'Energieeffizienz-Experte/in Nichtwohngebäude (BEG, EBN)',
      EEE_ZITAT,
      EEE_STELLE,
      { wbHinweis: EEE_WB }
    )
  ],
  [
    'eee_denkmal',
    beruf('energie_bau', 'EEE', 'Energieeffizienz-Experte/in Baudenkmal', EEE_ZITAT, EEE_STELLE, {
      wbHinweis: EEE_WB
    })
  ],
  [
    'energieauditor',
    beruf(
      'energie_bau',
      'EDL-G',
      'Energieauditor/in (DIN EN 16247)',
      '§ 8b EDL-G',
      'Registrierung beim BAFA'
    )
  ],
  [
    'geg_88',
    beruf(
      'energie_bau',
      '§ 88 GEG',
      'Ausstellungsberechtigung Energieausweis',
      '§ 88 GEG',
      'Qualifikation nach GEG'
    )
  ],
  [
    'architekt',
    beruf(
      'energie_bau',
      'Architekt',
      'Architekt/in (Kammereintragung)',
      'Architektengesetz des Landes',
      'Eintragung in die Architektenliste',
      {
        bhvHinweis: LAND_BHV
      }
    )
  ],
  [
    'ingenieur',
    beruf(
      'energie_bau',
      'Ingenieur',
      'Beratende/r Ingenieur/in (Kammereintragung)',
      'Ingenieurgesetz des Landes',
      'Eintragung bei der Ingenieurkammer',
      {
        bhvHinweis: LAND_BHV
      }
    )
  ],
  [
    'bauvorlage',
    beruf(
      'energie_bau',
      'Bauvorlage',
      'Bauvorlageberechtigung',
      'Landesbauordnung (vgl. § 65 MBO)',
      'Architekten- / Ingenieurkammer'
    )
  ],
  [
    'pruefsv',
    beruf(
      'energie_bau',
      'Prüf-SV',
      'Prüfingenieur/in bzw. Prüfsachverständige/r (Bautechnik)',
      'Prüfverordnung des Landes',
      'Anerkennung durch Land / Kammer'
    )
  ],
  [
    'hwk_meister',
    beruf(
      'energie_bau',
      '§ 7 HwO',
      'Eintragung in die Handwerksrolle (Meister)',
      '§ 7 HwO',
      'Handwerkskammer',
      {
        hinweis: 'Gewerk unter „Umfang" eintragen.'
      }
    )
  ]
]);

const GEWO34_KATALOG = {
  '34c_nr1': {
    paragraph: '34c',
    label: 'Immobilienvermittlung',
    kurz: '§ 34c Nr. 1',
    zitat: '§ 34c Abs. 1 Nr. 1 GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – Empfehlung: ≥ 250.000 € / 500.000 €'
  },
  '34c_nr2': {
    paragraph: '34c',
    label: 'Darlehensvermittlung (Gewerbe & Verbraucher)',
    kurz: '§ 34c Nr. 2',
    zitat: '§ 34c Abs. 1 Nr. 2 GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – dringend empfohlen',
    hinweis: 'Verbraucherkredite wandern ab 20.11.2026 in § 34k. Übergangsfrist bis 31.05.2027.'
  },
  '34c_nr3a': {
    paragraph: '34c',
    label: 'Bauträger',
    kurz: '§ 34c Nr. 3a',
    zitat: '§ 34c Abs. 1 Nr. 3a GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – Empfehlung: ≥ 500.000 € / 1.000.000 €'
  },
  '34c_nr3b': {
    paragraph: '34c',
    label: 'Baubetreuer',
    kurz: '§ 34c Nr. 3b',
    zitat: '§ 34c Abs. 1 Nr. 3b GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: '§ 15 MaBV (Weiterbildung)',
    vshHinweis: 'Keine gesetzliche Pflicht – Empfehlung: ≥ 500.000 € / 1.000.000 €'
  },
  '34c_nr4': {
    paragraph: '34c',
    label: 'Wohnimmobilienverwalter',
    kurz: '§ 34c Nr. 4',
    zitat: '§ 34c Abs. 1 Nr. 4 GewO',
    wbUmfang: 20,
    wbZyklusJahre: 3,
    sachkunde: false,
    vshPflicht: true,
    registerPflicht: false,
    vshMinEinzel: 500000,
    vshMinJahr: 1000000,
    rechtsgrundlage: '§ 15 MaBV',
    vshHinweis: 'Pflicht gem. § 15 MaBV'
  },
  '34d': {
    paragraph: '34d',
    label: 'Versicherungsvermittlung',
    kurz: '§ 34d',
    zitat: '§ 34d GewO',
    wbUmfang: 15,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 1300380,
    vshMinJahr: 1924560,
    rechtsgrundlage: '§ 9 VersVermV',
    vshHinweis: 'Pflicht gem. § 9 VersVermV (indexiert, Stand 2024/2025)',
    iddNummer: true
  },
  '34d_abs2': {
    paragraph: '34d',
    label: 'Versicherungsberatung',
    kurz: '§ 34d Abs. 2',
    zitat: '§ 34d Abs. 2 GewO',
    wbUmfang: 15,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 1300380,
    vshMinJahr: 1924560,
    rechtsgrundlage: '§ 9 VersVermV',
    vshHinweis: 'Pflicht gem. § 9 VersVermV (wie § 34d)',
    iddNummer: true
  },
  '34f': {
    paragraph: '34f',
    label: 'Finanzanlagenvermittlung',
    kurz: '§ 34f',
    zitat: '§ 34f GewO',
    wbUmfang: 15,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 1276000,
    vshMinJahr: 1919000,
    rechtsgrundlage: '§ 9 FinVermV',
    vshHinweis: 'Pflicht gem. § 9 FinVermV'
  },
  '34h': {
    paragraph: '34h',
    label: 'Honorar-Finanzanlagenberatung',
    kurz: '§ 34h',
    zitat: '§ 34h GewO',
    wbUmfang: 15,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 1276000,
    vshMinJahr: 1919000,
    rechtsgrundlage: '§ 9 FinVermV',
    vshHinweis: 'Pflicht gem. § 9 FinVermV (identisch zu § 34f)'
  },
  '34i': {
    paragraph: '34i',
    label: 'Immobiliardarlehensvermittlung',
    kurz: '§ 34i',
    zitat: '§ 34i GewO',
    wbUmfang: 20,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 460000,
    vshMinJahr: 750000,
    rechtsgrundlage: '§ 9 ImmVermV',
    vshHinweis: 'Pflicht gem. § 9 ImmVermV'
  },
  '34k': {
    paragraph: '34k',
    label: 'Verbraucherkreditvermittlung',
    kurz: '§ 34k',
    zitat: '§ 34k GewO (ab 20.11.2026)',
    wbUmfang: 5,
    wbZyklusJahre: 1,
    sachkunde: true,
    vshPflicht: true,
    registerPflicht: true,
    vshMinEinzel: 460000,
    vshMinJahr: 750000,
    rechtsgrundlage: 'DarlVermV (noch nicht final)',
    vshHinweis: 'Verordnung (DarlVermV) noch nicht final – voraussichtlich analog § 34i',
    hinweis: 'Neu ab 20.11.2026. Alte-Hasen-Regel für § 34c-Bestand mit Antrag bis 31.05.2027.'
  },
  // Übrige Erlaubnisse des § 34-Blocks (Martin 23.09.2026: „vollständige
  // liste nach den 34er lizenzen") — ohne feste Weiterbildung, ohne
  // Vermittler-VSH; ihre eigenen Versicherungspflichten stehen im Hinweis.
  '34_pfand': {
    paragraph: '34',
    label: 'Pfandleihgewerbe',
    kurz: '§ 34',
    zitat: '§ 34 GewO',
    wbUmfang: 0,
    wbZyklusJahre: 1,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: 'PfandlV',
    vshHinweis: 'Versicherung der Pfänder nach PfandlV'
  },
  '34a': {
    paragraph: '34a',
    label: 'Bewachungsgewerbe',
    kurz: '§ 34a',
    zitat: '§ 34a GewO',
    wbUmfang: 0,
    wbZyklusJahre: 1,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: 'BewachV',
    bhvPflicht: true,
    vshHinweis: 'Eigene Haftpflicht gesetzlich vorgeschrieben (BewachV)',
    hinweis:
      'Unterrichtung bzw. Sachkundeprüfung und Bewacherregister statt DIHK-Vermittlerregister.'
  },
  '34b': {
    paragraph: '34b',
    label: 'Versteigerergewerbe',
    kurz: '§ 34b',
    zitat: '§ 34b GewO',
    wbUmfang: 0,
    wbZyklusJahre: 1,
    sachkunde: false,
    vshPflicht: false,
    registerPflicht: false,
    vshMinEinzel: 0,
    vshMinJahr: 0,
    rechtsgrundlage: 'VerstV',
    vshHinweis: 'Keine gesetzliche Berufshaftpflicht'
  }
};

export const ERLAUBNIS_KATALOG = {
  ...Object.fromEntries(
    Object.entries(GEWO34_KATALOG).map(([key, k]) => [key, { bereich: 'gewo34', ...k }])
  ),
  ...BERUFS_KATALOG
};

/** Alle Katalog-Schlüssel (Enum-Quelle für Erlaubnis.erlaubnisKey). */
export const ERLAUBNIS_KEYS = Object.keys(ERLAUBNIS_KATALOG);

/**
 * Grobe Paragraphen-Werte. `34c`, `34d`, `34f`, `34i` stammen 1:1 aus
 * easyhypo/models/Compliance.ts:8; `34h` und `34k` sind die dokumentierte
 * additive Erweiterung (Begründung im Modell-Kopfkommentar).
 */
export const ERLAUBNIS_PARAGRAPHEN = [
  '34c',
  '34d',
  '34f',
  '34h',
  '34i',
  '34k',
  '34',
  '34a',
  '34b',
  'beruf'
];

/** Paragraphen, die easyhypo selbst kennt — alles darüber ist Suite-Erweiterung. */
export const ERLAUBNIS_PARAGRAPHEN_EASYHYPO = ['34c', '34d', '34f', '34i'];

/**
 * Erlaubnisse mit GwG-Pflicht (§ 6 Abs. 2 Nr. 6 GwG) — Port von
 * easyhypo/components/vermittlerApp.jsx:902.
 */

export const GWG_PFLICHTIG = [
  '34c_nr1',
  '34d',
  '34f',
  '34i',
  '34k',
  // Berufszulassungen mit GwG-Pflicht (§ 2 Abs. 1 Nr. 1–3, 10, 12 GwG)
  'kwg_32',
  'wpig_15',
  'zag_10',
  'stb',
  'stbv',
  'wp',
  'vbp',
  'ra',
  'notar',
  'patentanwalt'
];

/** Rechtsformen des Vermittlers (Port vermittlerApp.jsx:2488-2531, 15 Werte). */
export const RECHTSFORMEN = [
  'natuerlich',
  'einzelunternehmen',
  'gmbh',
  'ug',
  'ag',
  'se',
  'gbr',
  'ohg',
  'kg',
  'partg',
  'partg_mbb',
  'gmbh_co_kg',
  'ug_co_kg',
  'ag_co_kg',
  'gmbh_co_ohg'
];


/** Rechtsformen, die eine Gesellschafts-Dokumentenmappe erzwingen (HR, GV, …). */
export const RECHTSFORMEN_JURISTISCH = [
  'gmbh',
  'ug',
  'ag',
  'se',
  'ohg',
  'kg',
  'partg',
  'partg_mbb',
  'gmbh_co_kg',
  'ug_co_kg',
  'ag_co_kg',
  'gmbh_co_ohg'
];

/** Vertragstypen der Partneranbindung (Port vermittlerApp.jsx:128-143). */
export const VERTRAGSTYPEN = ['', 'handelsmakler_93', 'vertriebspartner_84'];

/** Ausweisarten. `reisepass` erzwingt zusätzlich eine Meldebescheinigung. */
export const AUSWEIS_TYPEN = ['', 'personalausweis', 'reisepass'];

/** Katalog-Eintrag zu einem Schlüssel oder null (nichts raten). */
export function erlaubnis(key) {
  return ERLAUBNIS_KATALOG[String(key ?? '')] ?? null;
}

/** Grober Paragraph zu einem Katalog-Schlüssel ('34c_nr4' → '34c'). */
export function paragraphZuKey(key) {
  return erlaubnis(key)?.paragraph ?? '';
}

/** Ist der Schlüssel im Katalog? */
export function istErlaubnisKey(key) {
  return Object.prototype.hasOwnProperty.call(ERLAUBNIS_KATALOG, String(key ?? ''));
}

/**
 * Aufsichtsbehörden-Katalog für das Erlaubnis-Formular (Martin 12.08.2026,
 * verbatim: „alle aufsichtsbehörden hier als dropdown hinterlegen … sortiert
 * nach bundesland"). Seit der Zuständigkeitsübertragung sind die IHKs die
 * Regel-Aufsicht für § 34d/34f/34h/34i; § 34c liegt je nach Land beim
 * Gewerbeamt/Kreis. Das Feld bleibt freeSolo — Sonderfälle (Landesdirektionen,
 * Bezirksregierungen) sind weiter als Freitext möglich.
 */
export const AUFSICHTSBEHOERDEN = [
  {
    land: 'Bundesweit / Sonstige',
    name: 'BaFin — Bundesanstalt für Finanzdienstleistungsaufsicht'
  },
  { land: 'Bundesweit / Sonstige', name: 'Örtliches Gewerbeamt / Kreisordnungsbehörde (§ 34c)' },
  { land: 'Bundesweit / Sonstige', name: 'Bezirksregierung (§ 34c-Altzuständigkeit)' },
  { land: 'Baden-Württemberg', name: 'IHK Region Stuttgart' },
  { land: 'Baden-Württemberg', name: 'IHK Bodensee-Oberschwaben' },
  { land: 'Baden-Württemberg', name: 'IHK Heilbronn-Franken' },
  { land: 'Baden-Württemberg', name: 'IHK Hochrhein-Bodensee' },
  { land: 'Baden-Württemberg', name: 'IHK Karlsruhe' },
  { land: 'Baden-Württemberg', name: 'IHK Nordschwarzwald' },
  { land: 'Baden-Württemberg', name: 'IHK Ostwürttemberg' },
  { land: 'Baden-Württemberg', name: 'IHK Reutlingen' },
  { land: 'Baden-Württemberg', name: 'IHK Rhein-Neckar' },
  { land: 'Baden-Württemberg', name: 'IHK Schwarzwald-Baar-Heuberg' },
  { land: 'Baden-Württemberg', name: 'IHK Südlicher Oberrhein' },
  { land: 'Baden-Württemberg', name: 'IHK Ulm' },
  { land: 'Bayern', name: 'IHK Aschaffenburg' },
  { land: 'Bayern', name: 'IHK für München und Oberbayern' },
  { land: 'Bayern', name: 'IHK für Niederbayern in Passau' },
  { land: 'Bayern', name: 'IHK für Oberfranken Bayreuth' },
  { land: 'Bayern', name: 'IHK Nürnberg für Mittelfranken' },
  { land: 'Bayern', name: 'IHK Regensburg für Oberpfalz / Kelheim' },
  { land: 'Bayern', name: 'IHK Schwaben (Augsburg)' },
  { land: 'Bayern', name: 'IHK Würzburg-Schweinfurt (Mainfranken)' },
  { land: 'Bayern', name: 'IHK zu Coburg' },
  { land: 'Berlin', name: 'IHK Berlin' },
  { land: 'Brandenburg', name: 'IHK Cottbus' },
  { land: 'Brandenburg', name: 'IHK Ostbrandenburg (Frankfurt/Oder)' },
  { land: 'Brandenburg', name: 'IHK Potsdam' },
  { land: 'Bremen', name: 'Handelskammer Bremen — IHK für Bremen und Bremerhaven' },
  { land: 'Hamburg', name: 'Handelskammer Hamburg' },
  { land: 'Hessen', name: 'IHK Darmstadt Rhein Main Neckar' },
  { land: 'Hessen', name: 'IHK Frankfurt am Main' },
  { land: 'Hessen', name: 'IHK Fulda' },
  { land: 'Hessen', name: 'IHK Gießen-Friedberg' },
  { land: 'Hessen', name: 'IHK Hanau-Gelnhausen-Schlüchtern' },
  { land: 'Hessen', name: 'IHK Kassel-Marburg' },
  { land: 'Hessen', name: 'IHK Lahn-Dill' },
  { land: 'Hessen', name: 'IHK Limburg' },
  { land: 'Hessen', name: 'IHK Offenbach am Main' },
  { land: 'Hessen', name: 'IHK Wiesbaden' },
  {
    land: 'Mecklenburg-Vorpommern',
    name: 'IHK Neubrandenburg für das östliche Mecklenburg-Vorpommern'
  },
  { land: 'Mecklenburg-Vorpommern', name: 'IHK zu Rostock' },
  { land: 'Mecklenburg-Vorpommern', name: 'IHK zu Schwerin' },
  { land: 'Niedersachsen', name: 'IHK Braunschweig' },
  { land: 'Niedersachsen', name: 'IHK Hannover' },
  { land: 'Niedersachsen', name: 'IHK Lüneburg-Wolfsburg' },
  { land: 'Niedersachsen', name: 'IHK Oldenburg' },
  { land: 'Niedersachsen', name: 'IHK Osnabrück - Emsland - Grafschaft Bentheim' },
  { land: 'Niedersachsen', name: 'IHK Stade für den Elbe-Weser-Raum' },
  { land: 'Niedersachsen', name: 'IHK für Ostfriesland und Papenburg' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Aachen' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Arnsberg, Hellweg-Sauerland' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Bonn/Rhein-Sieg' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Düsseldorf' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Köln' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Lippe zu Detmold' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Mittleres Ruhrgebiet (Bochum)' },
  {
    land: 'Nordrhein-Westfalen',
    name: 'IHK Mittlerer Niederrhein (Krefeld-Mönchengladbach-Neuss)'
  },
  { land: 'Nordrhein-Westfalen', name: 'IHK Nord Westfalen (Münster)' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Ostwestfalen zu Bielefeld' },
  { land: 'Nordrhein-Westfalen', name: 'IHK Siegen' },
  { land: 'Nordrhein-Westfalen', name: 'IHK zu Dortmund' },
  { land: 'Nordrhein-Westfalen', name: 'IHK zu Essen (Essen, Mülheim, Oberhausen)' },
  { land: 'Nordrhein-Westfalen', name: 'Bergische IHK (Wuppertal-Solingen-Remscheid)' },
  { land: 'Nordrhein-Westfalen', name: 'Niederrheinische IHK (Duisburg-Wesel-Kleve)' },
  { land: 'Nordrhein-Westfalen', name: 'Südwestfälische IHK zu Hagen' },
  { land: 'Rheinland-Pfalz', name: 'IHK Koblenz' },
  { land: 'Rheinland-Pfalz', name: 'IHK Pfalz (Ludwigshafen)' },
  { land: 'Rheinland-Pfalz', name: 'IHK Rheinhessen (Mainz)' },
  { land: 'Rheinland-Pfalz', name: 'IHK Trier' },
  { land: 'Saarland', name: 'IHK Saarland' },
  { land: 'Sachsen', name: 'IHK Chemnitz' },
  { land: 'Sachsen', name: 'IHK Dresden' },
  { land: 'Sachsen', name: 'IHK zu Leipzig' },
  { land: 'Sachsen-Anhalt', name: 'IHK Halle-Dessau' },
  { land: 'Sachsen-Anhalt', name: 'IHK Magdeburg' },
  { land: 'Schleswig-Holstein', name: 'IHK Flensburg' },
  { land: 'Schleswig-Holstein', name: 'IHK zu Kiel' },
  { land: 'Schleswig-Holstein', name: 'IHK zu Lübeck' },
  { land: 'Thüringen', name: 'IHK Erfurt' },
  { land: 'Thüringen', name: 'IHK Ostthüringen zu Gera' },
  { land: 'Thüringen', name: 'IHK Südthüringen (Suhl)' }
];

export function katalogNachBereich() {
  return ERLAUBNIS_BEREICHE.map((b) => ({
    ...b,
    eintraege: Object.entries(ERLAUBNIS_KATALOG).filter(([, k]) => k.bereich === b.key)
  })).filter((b) => b.eintraege.length);
}

