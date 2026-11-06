// ─────────────────────────────────────────────────────────────────────────────
// Zusatzangaben · BASIS-KATALOG der bankindividuellen Abfragen
//
// Vereinigt zwei Quellen, die bisher nebeneinander her gelaufen sind:
//
//   A) das easyhypo-Original  public/easybaufi-workflow.html
//      · renderBankZusatz()      Z. 2702–2844  (Antragsteller, Gruppen 1–6)
//      · renderImmoBankZusatz()  Z. 2846–2959  (Immobilie,     Gruppen A–I)
//      · bankTile()/_BANKS/ZA    Z. 2703–2744  (25 Bankschlüssel, Logokacheln)
//      Befund: reine Attrappe — renderImmoBankZusatz() erzeugt Inputs OHNE
//      id/name/onchange, bei renderBankZusatz() ist laut Bridge-Audit
//      (docs/bridge-v2/audit-result.json) EINZIG `at1-branche2` auf ein
//      Modellfeld gemappt. Deshalb bekommt hier JEDES Feld einen echten Pfad.
//
//   B) EasyFin Suite-Klassisch (dieselbe Codebasis, MUI-Formulare)
//      · views/pages/dashboard/partner/applicant/AdditionalInfoING.jsx,
//        AdditionalInfoMHB.jsx, AdditionalInformation.jsx, AdditionlInfoCar.jsx,
//        AdditionInfoNoLiving.jsx
//      · views/components/forms/additionInfoHaushold/{Ing,MhbSector}.jsx
//      · views/components/forms/banks/AditionalInfoForm.jsx
//      · views/components/forms/ImmobileAdditionalInfo/{index,LoanValueInfo,
//        IngBank,EffectiveIncreasingCost,Modernization,Genopace,DslBank}.jsx
//
// ── GRUNDREGEL: PFADE WIEDERVERWENDEN, NICHT NEU ERFINDEN ───────────────────
// Wo Klassisch bereits einen EP2-Pfad schreibt, steht hier GENAU dieser Pfad.
// Pro und Klassisch teilen sich damit dieselben Daten — wer in Pro die Branche
// setzt, sieht sie in Klassisch und im EP2-Export. Nur Felder, die es in EP2
// bzw. in Klassisch nachweislich NICHT gibt (Original-Gruppen E/H/I,
// Restschuldversicherung, Kfz-Kosten, Erwachsene im Haushalt), landen additiv
// unter `proAnalyse.zusatzangaben.<bankId>…` und sind mit
// `additiv: true` gekennzeichnet.
//
// ── PLATZHALTER IN PFADEN ───────────────────────────────────────────────────
//   {hh}  Haushaltsindex   (0 = Haushalt 1; Original kannte NUR Haushalt 1 —
//                           Lücke aus der Spezifikation, hier behoben)
//   {at}  firstApplicant | secondApplicant
//   Provider-Arrays (@type-diskriminiert) werden NICHT im Pfad indiziert; die
//   Gruppe nennt `providerTyp`, der Index wird zur Laufzeit aufgelöst
//   (zusatzPfade.js → providerIndex()).
//
// ── HERKUNFT ────────────────────────────────────────────────────────────────
// Jedes Feld trägt `herkunft` (Fundstelle) — daraus wird der Herkunfts-Chip in
// der Oberfläche. Jede Gruppe trägt `banken` (Anzeigename + ggf. belegte
// Europace-Plakette). Erfundene Plaketten gibt es hier nicht: belegt sind nur
// die vier IDs aus src/data/offer.js; alle weiteren kommen über den
// dynamischen Katalog aus Bibi nach (siehe /api/pro/zusatzangaben/katalog).
// ─────────────────────────────────────────────────────────────────────────────
import {
  AdditionlInfoINGProffesianlGroupEnum,
  BuildingFurnishingEnum,
  floorOptionsENUM,
  industriesMHBEnum
} from '@/utils/LoanAppEnums';
import { countries } from '@/utils/hepler';

/* ═══════════════════════════════════════════════════════════════════════════
   Optionslisten
   ═══════════════════════════════════════════════════════════════════════════ */

const ausEnum = (enumObjekt) =>
  Object.keys(enumObjekt).map((schluessel) => ({
    wert: schluessel,
    label: enumObjekt[schluessel]
  }));

/** Branche — industriesMHBEnum, identisch in Ing.jsx und MhbSector.jsx. */
export const OPT_BRANCHE = ausEnum(industriesMHBEnum);

/** ING „Weitere Auswahlmöglichkeiten" inkl. der Übernahme-Option. */
export const OPT_BERUFSGRUPPE = [
  { wert: 'PREVIOUS', label: 'Bisherige Auswahl übernehmen' },
  ...ausEnum(AdditionlInfoINGProffesianlGroupEnum)
];

export const OPT_LAND = countries.map((l) => ({ wert: l.code, label: l.label }));

export const OPT_WEITERE_STAATSANGEHOERIGKEIT = [
  { wert: 'VORHANDENE_WEITERE_STAATSANGEHOERIGKEITEN', label: 'Ja' },
  { wert: 'KEINE_WEITERE_STAATSANGEHOERIGKEITEN', label: 'Nein' }
];

export const OPT_AUSWEISART = [
  { wert: 'PERSONALAUSWEIS', label: 'Personalausweis' },
  { wert: 'REISEPASS', label: 'Reisepass' },
  { wert: 'ANDERE_AUSWEISART', label: 'Anderer Ausweis' }
];

/** Wohnlage — Original: gehoben | mittel | einfach (Klassisch: BuildingFurnishingEnum). */
export const OPT_WOHNLAGE = [
  { wert: BuildingFurnishingEnum.GEHOBEN, label: 'gehoben' },
  { wert: BuildingFurnishingEnum.MITTEL, label: 'mittel' },
  { wert: BuildingFurnishingEnum.EINFACH, label: 'einfach' }
];

/** Ausstattung der Immobilie (Original: Mittel/Einfach/Gehoben/Luxus). */
export const OPT_AUSSTATTUNG = [
  { wert: BuildingFurnishingEnum.STARK_GEHOBEN, label: 'Stark gehoben' },
  { wert: BuildingFurnishingEnum.GEHOBEN, label: 'Gehoben' },
  { wert: BuildingFurnishingEnum.MITTEL, label: 'Mittel' },
  { wert: BuildingFurnishingEnum.EINFACH, label: 'Einfach' }
];

/** ING-Basisangaben Ausstattung (eigene Skala, IngBank.jsx Z. 221–230). */
export const OPT_ING_AUSSTATTUNG = [
  { wert: 'STANDARD', label: 'Standard' },
  { wert: 'GEHOBEN', label: 'Gehoben' },
  { wert: 'UEBERDURCHSCHNITTLICH', label: 'überdurchschnittlich' }
];

export const OPT_GESCHOSS = ausEnum(floorOptionsENUM);

export const OPT_EIGENNUTZUNG = [
  { wert: true, label: 'Vorhanden' },
  { wert: false, label: 'Nicht vorhanden' }
];

export const OPT_GEWERKEVERGABE = [
  { wert: 'ARCHITEKT', label: 'Vergabe einzeln über Architekten' },
  { wert: 'BAUFIRMA', label: 'Beauftragung einer Baufirma' }
];

/* ═══════════════════════════════════════════════════════════════════════════
   Pfad-Bausteine
   ═══════════════════════════════════════════════════════════════════════════ */

/** AT-Provider-Array (@type-diskriminiert) — Ing.jsx Z. 98–111. */
const AT_PROVIDER =
  'households.{hh}.applicants.{at}.additionalInfo.additional_informationProProduct_provider';
/** Ausweisdaten — AditionalInfoForm.jsx Z. 45 (KEIN Provider-Array). */
const AT_AUSWEIS = 'households.{hh}.applicants.{at}.additionalInfo.identificationData';
/** MHB-Branche liegt NICHT im Provider-Array — MhbSector.jsx Z. 33–39. */
const AT_BRANCHE_MHB = 'households.{hh}.applicants.{at}.additionalInfo.industry';
/** Haushaltsbezogene Zusatzangaben — AdditionlInfoCar.jsx Z. 42–45. */
const HH_ZUSATZ = 'households.{hh}.additionInfo';

const IMMO_ZUSATZ = 'financeObject.immobilie.additionalInformation';
const IMMO_PROVIDER = `${IMMO_ZUSATZ}.additionalInformationProProductProvider`;
const IMMO_BELEIHUNG = `${IMMO_ZUSATZ}.mortgageLendingValueInformation`;
const IMMO_PANGV = `${IMMO_ZUSATZ}.effectiveinterestincreasingcosts`;
const IMMO_MODERNISIERUNG = `${IMMO_ZUSATZ}.modernization`;

/** Additive Ablage für Felder ohne belegten EP2-Pfad. */
const EIGEN = 'proAnalyse.zusatzangaben';

/**
 * Kanonisches Fachfeld „Branche": Klassisch schreibt es an ZWEI Stellen
 * (ING-Provider `industry` und `additionalInfo.industry` für MHB), das Original
 * hatte es VIERFACH (Gruppen 1, 2, 4 + Selbstständigen-Block). Ohne
 * Konsolidierung überschreiben sich die Bankgruppen gegenseitig — genau die
 * Kollision, vor der das Bridge-Audit warnt. Lösung: ein Feld, ein Wert, beide
 * Pfade werden geschrieben (Spiegel).
 */
const BRANCHE_SPIEGEL = [AT_BRANCHE_MHB];

/* ═══════════════════════════════════════════════════════════════════════════
   Bereich ANTRAGSTELLER
   ═══════════════════════════════════════════════════════════════════════════ */

const G_ING = {
  id: 'at-ing',
  ebene: 'antragsteller',
  titel: 'Zusatzangaben Kunde · ING',
  banken: [{ name: 'ING' }],
  providerBasis: AT_PROVIDER,
  providerTyp: 'ZUSATZANGABEN_KUNDE_ING',
  herkunft: 'Original Gruppe 1 (Z. 2749–2771) + Klassisch AdditionalInfoING/Ing.jsx',
  anzeigen: [
    {
      label: 'Bisher ausgewählt',
      pfad: 'households.{hh}.applicants.{at}.financialData.occupation.@type',
      hinweis: 'Beschäftigungsart aus dem Antragsteller-Reiter'
    },
    {
      label: 'Staatsangehörigkeit',
      pfad: 'households.{hh}.applicants.{at}.personData.nationality'
    }
  ],
  felder: [
    {
      pfad: 'professionGroup',
      label: 'Weitere Auswahlmöglichkeiten',
      typ: 'select',
      optionen: OPT_BERUFSGRUPPE,
      herkunft: 'Original Gruppe 1 · Klassisch Ing.jsx professionGroup'
    },
    {
      pfad: 'industry',
      label: 'Branche',
      typ: 'select',
      optionen: OPT_BRANCHE,
      kanonisch: 'branche',
      spiegel: BRANCHE_SPIEGEL,
      herkunft: 'Original Gruppe 1/2/4 · Klassisch Ing.jsx industry (kanonisch)'
    },
    {
      pfad: 'birthLand',
      label: 'Geburtsland',
      typ: 'select',
      optionen: OPT_LAND,
      herkunft: 'Original Gruppe 1 · Klassisch Ing.jsx birthLand'
    },
    {
      pfad: 'otherNatinality.@type',
      label: 'Sind weitere Staatsangehörigkeiten vorhanden?',
      typ: 'select',
      optionen: OPT_WEITERE_STAATSANGEHOERIGKEIT,
      herkunft: 'Original Gruppe 1 · Klassisch Ing.jsx otherNatinality'
    },
    {
      pfad: 'otherNatinality.otherNatinalities.0',
      label: 'Weitere Staatsangehörigkeit 1',
      typ: 'select',
      optionen: OPT_LAND,
      herkunft: 'Klassisch Ing.jsx (max. zwei weitere)'
    },
    {
      pfad: 'otherNatinality.otherNatinalities.1',
      label: 'Weitere Staatsangehörigkeit 2',
      typ: 'select',
      optionen: OPT_LAND,
      herkunft: 'Klassisch Ing.jsx (max. zwei weitere)'
    },
    {
      pfad: 'privateHealthMonthlyExpense',
      label: 'Ausgaben für Private Krankenversicherung — davon für diesen Antragsteller',
      typ: 'betrag',
      herkunft: 'Klassisch Ing.jsx privateHealthMonthlyExpense (im Original nicht vorhanden)'
    }
  ],
  haushaltFelder: [
    {
      pfad: `${EIGEN}.haushalt.{hh}.erwachsene`,
      label: 'Anzahl der im Haushalt lebenden Erwachsenen',
      typ: 'text',
      additiv: true,
      herkunft: 'Original Gruppe 1 (id hh-erwachsene) — kein EP2-Pfad belegt'
    }
  ]
};

const G_SPK_ING_DKB_SANT = {
  id: 'at-spk-ing-dkb-santander',
  ebene: 'antragsteller',
  titel: 'Zusatzangaben Kunde & Haushalt · Sparkasse / ING / DKB / Santander',
  banken: [
    { name: 'Sparkasse' },
    { name: 'ING' },
    { name: 'DKB' },
    { name: 'Santander Consumer Bank' }
  ],
  herkunft: 'Original Gruppe 2 (Z. 2774–2790, ZA.g2)',
  felder: [
    {
      pfad: `${AT_PROVIDER}#ZUSATZANGABEN_KUNDE_ING.industry`,
      label: 'Branche',
      typ: 'select',
      optionen: OPT_BRANCHE,
      kanonisch: 'branche',
      spiegel: BRANCHE_SPIEGEL,
      herkunft: 'Original Gruppe 2 (at1-branche2 — einziges gemapptes Feld des Bridge-Audits)'
    }
  ],
  haushaltFelder: [
    {
      pfad: `${HH_ZUSATZ}.noOfCars`,
      label: 'Anzahl der KFZ im Haushalt',
      typ: 'text',
      kanonisch: 'kfzAnzahl',
      herkunft: 'Original Gruppe 2/3/6 · Klassisch AdditionlInfoCar noOfCars (kanonisch)'
    },
    {
      pfad: `${HH_ZUSATZ}.costOfLivingMonthly`,
      label: 'Lebenshaltungskosten',
      typ: 'betrag',
      kanonisch: 'lebenshaltung',
      herkunft: 'Original Gruppe 2/6 · Klassisch AdditionInfoNoLiving costOfLivingMonthly'
    },
    {
      pfad: `${EIGEN}.haushalt.{hh}.restschuldversicherung`,
      label: 'Kosten Restschuldversicherung',
      typ: 'betrag',
      additiv: true,
      herkunft: 'Original Gruppe 2 (id hh-rsv2) — kein EP2-Pfad belegt'
    }
  ]
};

const G_DB_HVB_BHW_WUEST_SANT = {
  id: 'at-db-hvb-bhw-wuest-santander',
  ebene: 'antragsteller',
  titel: 'Zusatzangaben Haushalt · Deutsche Bank / HypoVereinsbank / BHW / Wüstenrot / Santander',
  banken: [
    { name: 'Deutsche Bank' },
    { name: 'HypoVereinsbank' },
    { name: 'BHW Bausparkasse' },
    { name: 'Wüstenrot' },
    { name: 'Santander Consumer Bank' }
  ],
  herkunft: 'Original Gruppe 3 (Z. 2793–2795, ZA.g3)',
  felder: [],
  haushaltFelder: [
    {
      pfad: `${HH_ZUSATZ}.noOfCars`,
      label: 'Anzahl der KFZ im Haushalt',
      typ: 'text',
      kanonisch: 'kfzAnzahl',
      herkunft: 'Original Gruppe 3 (id hh-kfz3) · Klassisch noOfCars (kanonisch)'
    }
  ]
};

const G_COBA = {
  id: 'at-commerzbank',
  ebene: 'antragsteller',
  titel: 'Zusatzangaben Kunde · Commerzbank',
  banken: [{ name: 'Commerzbank' }],
  herkunft: 'Original Gruppe 4 (Z. 2798–2802, ZA.g4)',
  felder: [
    {
      pfad: `${AT_PROVIDER}#ZUSATZANGABEN_KUNDE_ING.industry`,
      label: 'Branche',
      typ: 'select',
      optionen: OPT_BRANCHE,
      kanonisch: 'branche',
      spiegel: BRANCHE_SPIEGEL,
      herkunft: 'Original Gruppe 4 (at1-branche4/at2-branche4 — Bridge-Audit: missingIds)'
    }
  ]
};

const G_AUSWEIS = {
  id: 'at-ausweis',
  ebene: 'antragsteller',
  titel: 'Ausweisdaten',
  banken: [
    { name: 'Allianz', plakette: 'ALLIANZ' },
    { name: 'ING' },
    { name: 'DKB' },
    { name: 'BHW Bausparkasse' },
    { name: 'Wüstenrot' },
    { name: 'Sparkasse' },
    { name: 'Commerzbank' },
    { name: 'Münchener Hypothekenbank' },
    { name: 'AXA' },
    { name: 'DSL Bank' },
    { name: 'Deutsche Bank' }
  ],
  basis: AT_AUSWEIS,
  herkunft:
    'Original Gruppe 5 (Z. 2805–2819, ZA.g5) + Klassisch AdditionalInformation/AditionalInfoForm.jsx',
  felder: [
    {
      pfad: 'idType.@type',
      label: 'Ausweisart',
      typ: 'select',
      optionen: OPT_AUSWEISART,
      herkunft: 'Original Gruppe 5 · Klassisch identificationData.idType'
    },
    {
      pfad: 'idType.typ',
      label: 'Bezeichnung anderer Ausweis',
      typ: 'text',
      herkunft: 'Klassisch AditionalInfoForm.jsx (nur bei ANDERE_AUSWEISART)'
    },
    {
      pfad: 'idNumber',
      label: 'Ausweisnummer',
      typ: 'text',
      herkunft: 'Original Gruppe 5 (atN-ausweisnr) · Klassisch idNumber'
    },
    {
      pfad: 'issueDate',
      label: 'Ausstellungsdatum',
      typ: 'datum',
      herkunft: 'Original Gruppe 5 (atN-ausweisdat) · Klassisch issueDate'
    },
    {
      pfad: 'issueAuthority',
      label: 'Ausstellende Behörde',
      typ: 'text',
      herkunft: 'Original Gruppe 5 (atN-ausweisbeh) · Klassisch issueAuthority'
    }
  ]
};

const G_DSL_DKB_BHW = {
  id: 'at-dsl-dkb-bhw',
  ebene: 'antragsteller',
  titel: 'Zusatzangaben Haushalt · DSL Bank / DKB / BHW',
  banken: [{ name: 'DSL Bank' }, { name: 'DKB' }, { name: 'BHW Bausparkasse' }],
  herkunft: 'Original Gruppe 6 (Z. 2822–2828, ZA.g6)',
  felder: [],
  haushaltFelder: [
    {
      pfad: `${HH_ZUSATZ}.noOfCars`,
      label: 'Anzahl der KFZ im Haushalt',
      typ: 'text',
      kanonisch: 'kfzAnzahl',
      herkunft: 'Original Gruppe 6 (id hh-kfz6) · Klassisch noOfCars (kanonisch)'
    },
    {
      pfad: `${EIGEN}.haushalt.{hh}.kfzKosten`,
      label: 'Kfz-Kosten',
      typ: 'betrag',
      additiv: true,
      herkunft: 'Original Gruppe 6 (id hh-kfzkosten6) — kein EP2-Pfad belegt'
    },
    {
      pfad: `${HH_ZUSATZ}.costOfLivingMonthly`,
      label: 'Lebenshaltungskosten',
      typ: 'betrag',
      kanonisch: 'lebenshaltung',
      herkunft: 'Original Gruppe 6 (id hh-lhk6) · Klassisch costOfLivingMonthly (kanonisch)'
    }
  ]
};

const G_MHB = {
  id: 'at-mhb',
  ebene: 'antragsteller',
  titel: 'Zusatzangaben Kunde · Münchener Hypothekenbank',
  banken: [{ name: 'Münchener Hypothekenbank' }],
  herkunft: 'Klassisch AdditionalInfoMHB/MhbSector.jsx (im Original ohne eigene Gruppe)',
  ep2Typ: 'ZUSATZANGABEN_KUNDE_MHB',
  felder: [
    {
      pfad: AT_BRANCHE_MHB,
      label: 'Branche',
      typ: 'select',
      optionen: OPT_BRANCHE,
      kanonisch: 'branche',
      spiegel: [`${AT_PROVIDER}#ZUSATZANGABEN_KUNDE_ING.industry`],
      herkunft: 'Klassisch MhbSector.jsx additionalInfo.industry (kanonisch)'
    }
  ]
};

const G_OFFEN_AT = {
  id: 'at-offene-typen',
  ebene: 'antragsteller',
  titel: 'Bekannte, aber unausgebaute EP2-Blöcke (Kunde & Haushalt)',
  banken: [{ name: 'DSL Bank' }, { name: 'ING' }, { name: 'Santander Consumer Bank' }],
  status: 'offen',
  herkunft: 'LoanAppEnums.js Z. 44–54 (AddInfoCustomersProEnum / AddInfoHouseHoldProEnum)',
  hinweis:
    'ZUSATZANGABEN_KUNDE_DSL, ZUSATZANGABEN_HAUSHALT_ING, ZUSATZANGABEN_HAUSHALT_SANTANDER und ' +
    'ZUSATZANGABEN_HAUSHALT_DSL sind als EP2-Typ deklariert, haben aber weder im Original noch in ' +
    'Klassisch eigene Felder. Die Suite bildet Santander/DSL-Haushalt heute pauschal auf ' +
    'noOfCars/costOfLivingMonthly ab. Die echten Felder müssen aus EP2 geerntet werden ' +
    '(siehe /api/pro/zusatzangaben/katalog · dynamischer Teil).',
  felder: []
};

/* ═══════════════════════════════════════════════════════════════════════════
   Bereich IMMOBILIE
   ═══════════════════════════════════════════════════════════════════════════ */

const I_BELEIHUNG = {
  id: 'immo-beleihungswert',
  ebene: 'immobilie',
  titel: 'Immobilie und Grundstück',
  banken: [
    { name: 'Sparkasse' },
    { name: 'DKB' },
    { name: 'Allianz', plakette: 'ALLIANZ' },
    { name: 'LBS', plakette: 'LBS_HESSEN_THUERINGEN' },
    { name: 'SAB' },
    { name: 'Berliner Landesbank' }
  ],
  weitereBanken: '+ weitere',
  basis: IMMO_BELEIHUNG,
  herkunft: 'Original Gruppe A (Z. 2859–2870) + Klassisch ImmobileAdditionalInfo/LoanValueInfo.jsx',
  felder: [
    {
      pfad: 'financeObject.immobilie.typ.building.furnishing',
      label: 'Ausstattung',
      typ: 'select',
      optionen: OPT_AUSSTATTUNG,
      absolut: true,
      herkunft: 'Klassisch LoanValueInfo.jsx typ.building.furnishing'
    },
    {
      pfad: 'residentialLocation',
      label: 'Wohnlage',
      typ: 'select',
      optionen: OPT_WOHNLAGE,
      herkunft: 'Original Gruppe A · Klassisch mortgageLendingValueInformation.residentialLocation'
    },
    {
      pfad: 'cubature',
      label: 'Kubatur (m³)',
      typ: 'text',
      herkunft: 'Original Gruppe A · Klassisch cubature'
    },
    {
      pfad: 'comparativeRentForLivingSpacePerSquareM',
      label: 'Vergleichsmiete je m²-Wohnfläche',
      typ: 'betrag',
      herkunft: 'Original Gruppe A · Klassisch comparativeRentForLivingSpacePerSquareM'
    },
    {
      pfad: 'comparativeRentForCommercialSpacePerSquareM',
      label: 'Vergleichsmiete je m²-Gewerbefläche',
      typ: 'betrag',
      herkunft: 'Klassisch LoanValueInfo.jsx (im Original nur im bankunabhängigen Block)'
    },
    {
      pfad: 'marketPurchasePricePerSquareM',
      label: 'Marktüblicher m²-Kaufpreis',
      typ: 'betrag',
      herkunft: 'Original Gruppe A · Klassisch marketPurchasePricePerSquareM'
    },
    {
      pfad: 'financeObject.immobilie.typ.plotSize',
      label: 'Grundstücksgröße (m²)',
      typ: 'text',
      absolut: true,
      herkunft: 'Original Gruppe A · Klassisch LoanValueInfo.jsx typ.plotSize'
    },
    {
      pfad: 'noBuildingLandArea',
      label: 'Davon kein Bauland (m²)',
      typ: 'text',
      herkunft: 'Original Gruppe A · Klassisch noBuildingLandArea'
    },
    {
      pfad: 'landValue',
      label: 'Bodenrichtwert',
      typ: 'betrag',
      hinweis: 'Amtlicher Bodenrichtwert je m² gemäß Gutachterausschuss (§ 196 BauGB).',
      herkunft: 'Original Gruppe A (Tooltip § 196 BauGB) · Klassisch landValue'
    }
  ]
};

const I_ING = {
  id: 'immo-ing',
  ebene: 'immobilie',
  titel: 'Basisangaben und Modernisierungen · ING',
  banken: [{ name: 'ING' }],
  providerBasis: IMMO_PROVIDER,
  providerTyp: 'ZUSATZANGABEN_IMMOBILIE_ING',
  herkunft: 'Original Gruppe B (Z. 2873–2881) + Klassisch ImmobileAdditionalInfo/IngBank.jsx',
  felder: [
    {
      pfad: 'collateralObject.build.equipment',
      label: 'Ausstattung',
      typ: 'select',
      optionen: OPT_ING_AUSSTATTUNG,
      herkunft: 'Original Gruppe B · Klassisch collateralObject.build.equipment'
    },
    {
      pfad: 'collateralObject.build.elevatorAvailable',
      label: 'Aufzug vorhanden?',
      typ: 'bool',
      herkunft: 'Original Gruppe B · Klassisch collateralObject.build.elevatorAvailable'
    },
    {
      pfad: 'collateralObject.floor',
      label: 'Geschoss',
      typ: 'select',
      optionen: OPT_GESCHOSS,
      herkunft: 'Original Gruppe B (Eigentumswohnung) · Klassisch collateralObject.floor'
    },
    {
      pfad: 'collateralObject.build.developmentFinancing',
      label: 'Das Grundstück wurde von der ING vorab finanziert',
      typ: 'bool',
      herkunft: 'Klassisch IngBank.jsx developmentFinancing (im Original nicht vorhanden)'
    },
    ...[
      ['nuclearRemediation', 'Kernsanierung'],
      ['floorWallStairs', 'Bodenbeläge, Wandbekleidung oder Treppenhaus'],
      ['badWc', 'Bäder und WCs, Fliesen oder Sanitärobjekte'],
      ['CentralHeating', 'Heizung (Brenner, ggf. Kessel)'],
      ['electricityWasteWaterRadiator', 'Strom, (Ab-) Wasser, Heizungsleitung oder Heizkörper'],
      ['window', 'Fenster (Rahmen oder Isolierung)'],
      ['thermalInsulation', 'Wärmedämmung'],
      ['dach', 'Dach (Eindeckung oder Wärmedämmung)'],
      ['roomLayout', 'Raumaufteilung (Grundriss, Zimmergrößen)']
    ].map(([schluessel, label]) => ({
      pfad: `collateralObject.build.modernization.${schluessel}`,
      label,
      typ: 'bool',
      gruppe: 'Umfang der bereits durchgeführten oder anstehenden Modernisierungen',
      herkunft: `Original Gruppe B · Klassisch IngBank.jsx modernization.${schluessel}`
    }))
  ]
};

const I_DSL = {
  id: 'immo-dsl',
  ebene: 'immobilie',
  titel: 'Immobilie · DSL Bank',
  banken: [{ name: 'DSL Bank' }],
  providerBasis: IMMO_PROVIDER,
  providerTyp: 'ZUSATZANGABEN_IMMOBILIE_DSL',
  herkunft: 'Original Gruppe C (Z. 2884–2890) + Klassisch ImmobileAdditionalInfo/DslBank.jsx',
  felder: [
    {
      pfad: `${IMMO_BELEIHUNG}.residentialLocation`,
      label: 'Wohnlage',
      typ: 'select',
      optionen: OPT_WOHNLAGE,
      absolut: true,
      herkunft: 'Original Gruppe C · Klassisch DslBank.jsx landValue.residentialLocation'
    },
    {
      pfad: `${IMMO_BELEIHUNG}.cubature`,
      label: 'Kubatur (m³)',
      typ: 'text',
      absolut: true,
      herkunft: 'Original Gruppe C · Klassisch DslBank.jsx landValue.cubature'
    },
    {
      pfad: `${IMMO_BELEIHUNG}.comparativeRentForLivingSpacePerSquareM`,
      label: 'Vergleichsmiete je m²-Wohnfläche',
      typ: 'betrag',
      absolut: true,
      herkunft: 'Original Gruppe C · Klassisch DslBank.jsx landValue.…LivingSpace…'
    },
    {
      pfad: `${IMMO_BELEIHUNG}.comparativeRentForCommercialSpacePerSquareM`,
      label: 'Vergleichsmiete je m²-Gewerbefläche',
      typ: 'betrag',
      absolut: true,
      herkunft: 'Klassisch DslBank.jsx landValue.…CommercialSpace…'
    },
    {
      pfad: 'managementCostAnnually',
      label: 'Bewirtschaftungskosten',
      typ: 'betrag',
      herkunft: 'Original Gruppe C · Klassisch DslBank.jsx provider.managementCostAnnually'
    }
  ]
};

/** Genopace/BelWertV — Original Gruppe D + Klassisch Genopace.jsx. */
const genopaceFeld = (pfad, label, typ, gruppe, extra = {}) => ({
  pfad: `adjustmentsAccordingToBelWertV.${pfad}`,
  label,
  typ,
  gruppe,
  herkunft: `Original Gruppe D · Klassisch Genopace.jsx ${pfad}`,
  ...extra
});

const I_GENOPACE = {
  id: 'immo-genopace',
  ebene: 'immobilie',
  titel: 'Beleihungswertermittlung nach BelWertV · Genopace',
  banken: [
    { name: 'Volksbank Raiffeisenbank' },
    { name: 'DZ HYP' },
    { name: 'Münchener Hypothekenbank' },
    { name: 'Sparda-Bank' }
  ],
  providerBasis: IMMO_PROVIDER,
  providerTyp: 'ZUSATZANGABEN_IMMOBILIE_GENOPACE',
  herkunft: 'Original Gruppe D (Z. 2893–2917) + Klassisch ImmobileAdditionalInfo/Genopace.jsx',
  hinweis: 'Möchtest du Anpassungen nach BelWertV vornehmen? Leere Felder = keine Anpassungen.',
  felder: [
    genopaceFeld(
      'mortgageValueDetails.generalValuation.remainingUsefulLifeInYears',
      'Restnutzungsdauer (Jahre)',
      'text',
      'Allgemeine Wertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.deductionForValueAdjustment.amount',
      'Abzug zur Werteanpassung',
      'betrag',
      'Allgemeine Wertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.deductionForValueAdjustment.reason',
      'Abzug wegen',
      'text',
      'Allgemeine Wertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.safetyDiscount',
      'Sicherheitsabschlag (%)',
      'text',
      'Allgemeine Wertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.selfUsageCapability',
      'Eigennutzungsfähigkeit',
      'select',
      'Allgemeine Wertermittlung',
      { optionen: OPT_EIGENNUTZUNG }
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.details.landInterestRate',
      'Liegenschaftszins (%)',
      'text',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.details.capitalizationRate',
      'Kapitalisierungszins (%)',
      'text',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.details.administrationCosts',
      'Verwaltungskosten',
      'betrag',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.details.maintenanceCosts',
      'Instandhaltungskosten',
      'betrag',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.details.rentalLossRisk',
      'Mietausfallwagnis (%)',
      'text',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.details.nonAllocableOperatingCosts',
      'Nicht umlagefähige Betriebskosten',
      'betrag',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.details.modernizationRisk',
      'Modernisierungsrisiko',
      'betrag',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.garageOperatingCosts',
      'Bewirtschaftungskosten Garage',
      'betrag',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.residential.parkingSpaceOperatingCosts',
      'Bewirtschaftungskosten Stellplätze',
      'betrag',
      'Ertragswertermittlung — Wohnwirtschaftlich'
    ),
    genopaceFeld(
      'incomeValueEstimation.commercial.landInterestRate',
      'Liegenschaftszins (%)',
      'text',
      'Ertragswertermittlung — Gewerblich'
    ),
    genopaceFeld(
      'incomeValueEstimation.commercial.capitalizationRate',
      'Kapitalisierungszins (%)',
      'text',
      'Ertragswertermittlung — Gewerblich'
    ),
    genopaceFeld(
      'incomeValueEstimation.commercial.administrationCosts',
      'Verwaltungskosten',
      'betrag',
      'Ertragswertermittlung — Gewerblich'
    ),
    genopaceFeld(
      'incomeValueEstimation.commercial.maintenanceCosts',
      'Instandhaltungskosten',
      'betrag',
      'Ertragswertermittlung — Gewerblich'
    ),
    genopaceFeld(
      'incomeValueEstimation.commercial.rentalLossRisk',
      'Mietausfallwagnis (%)',
      'text',
      'Ertragswertermittlung — Gewerblich'
    ),
    genopaceFeld(
      'incomeValueEstimation.commercial.nonAllocableOperatingCosts',
      'Nicht umlagefähige Betriebskosten',
      'betrag',
      'Ertragswertermittlung — Gewerblich'
    ),
    genopaceFeld(
      'incomeValueEstimation.commercial.modernizationRisk',
      'Modernisierungsrisiko',
      'betrag',
      'Ertragswertermittlung — Gewerblich'
    ),
    genopaceFeld(
      'assetValueEstimation.externalFacilities',
      'Außenanlagen (%)',
      'text',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'assetValueEstimation.ancillaryBuildingCosts',
      'Baunebenkosten (%)',
      'text',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'assetValueEstimation.regionalFactor',
      'Regionalfaktor',
      'text',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'assetValueEstimation.assetValueSustainabilityFactor',
      'Sachwertfaktor / Nachhaltigkeitsfaktor',
      'text',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.parkingSpace',
      'Stellplatz',
      'betrag',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.carport',
      'Carport',
      'betrag',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.garage',
      'Garage',
      'betrag',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'mortgageValueDetails.generalValuation.undergroundGarage',
      'Tiefgarage',
      'betrag',
      'Sachwertermittlung'
    ),
    genopaceFeld(
      'reasonForChanges',
      'Begründung der vorgenommenen Anpassungen',
      'text',
      'Sachwertermittlung',
      { spalten: { xs: 12 } }
    )
  ]
};

const I_VALUE = {
  id: 'immo-value-referenzadresse',
  ebene: 'immobilie',
  titel: 'Value-Beleihungswertermittlung',
  banken: [
    { name: 'Volksbank Raiffeisenbank' },
    { name: 'DZ HYP' },
    { name: 'R+V' },
    { name: 'SAB' },
    { name: 'Sparda-Bank' }
  ],
  basis: `${EIGEN}.value`,
  herkunft: 'Original Gruppe E (Z. 2920–2927) — in Klassisch NICHT vorhanden',
  hinweis:
    'Sprengnetter-Value-Verfahren — Referenzobjekt für die automatisierte Wertermittlung. ' +
    'Leer lassen = keine Referenzadresse verwenden.',
  felder: [
    { pfad: 'strasse', label: 'Straße', typ: 'text', additiv: true, herkunft: 'Original Gruppe E' },
    { pfad: 'hausnummer', label: 'Nr.', typ: 'text', additiv: true, herkunft: 'Original Gruppe E' },
    { pfad: 'plz', label: 'PLZ', typ: 'text', additiv: true, herkunft: 'Original Gruppe E' },
    { pfad: 'ort', label: 'Ort', typ: 'text', additiv: true, herkunft: 'Original Gruppe E' },
    {
      pfad: 'anmerkung',
      label: 'Anmerkung',
      typ: 'text',
      additiv: true,
      spalten: { xs: 12 },
      herkunft: 'Original Gruppe E'
    }
  ]
};

const I_PANGV = {
  id: 'immo-pangv',
  ebene: 'immobilie',
  titel: 'Effektivzinsbeeinflussende Kosten (PAngV)',
  banken: [
    { name: 'Sparkasse' },
    { name: 'DKB' },
    { name: 'Volksbank Raiffeisenbank' },
    { name: 'Allianz', plakette: 'ALLIANZ' },
    { name: 'DSL Bank' }
  ],
  weitereBanken: '+ viele weitere',
  basis: IMMO_PANGV,
  herkunft:
    'Original Gruppe F (Z. 2929–2940) + Klassisch ImmobileAdditionalInfo/EffectiveIncreasingCost.jsx',
  hinweis: 'Möchtest du Anpassungen nach PAngV vornehmen? Leere Felder = keine Anpassungen.',
  felder: [
    {
      pfad: 'landRegistryEntryCostsOne',
      label: 'Grundbucheintragungskosten',
      typ: 'betrag',
      herkunft: 'Original Gruppe F · Klassisch landRegistryEntryCostsOne'
    },
    {
      pfad: 'residentialBuildingInsurance',
      label: 'Wohngebäudeversicherung',
      typ: 'betrag',
      herkunft: 'Original Gruppe F · Klassisch residentialBuildingInsurance'
    },
    {
      pfad: 'otherCosts.amountOneTime',
      label: 'Sonstige Kosten',
      typ: 'betrag',
      herkunft: 'Original Gruppe F · Klassisch otherCosts.amountOneTime'
    },
    {
      pfad: 'otherCosts.designation',
      label: 'Erläuterung sonstige Kosten',
      typ: 'text',
      herkunft: 'Original Gruppe F · Klassisch otherCosts.designation'
    }
  ]
};

const I_MODERNISIERUNG = {
  id: 'immo-modernisierung',
  ebene: 'immobilie',
  titel: 'Umfang der bereits durchgeführten oder anstehenden Modernisierungen',
  banken: [{ name: 'OLB' }],
  basis: IMMO_MODERNISIERUNG,
  herkunft:
    'Original Gruppe G (Z. 2943–2946) + Klassisch ImmobileAdditionalInfo/Modernization.jsx ' +
    '(dort Label „Interior design" statt „Innenausbau" — hier deutsch wie im Original)',
  felder: [
    ['coreRenovation', 'Kernsanierung'],
    ['roofRenewal', 'Dacherneuerung'],
    ['window', 'Verbesserung der Fenster'],
    ['piping', 'Verbesserung der Rohrleitungen'],
    ['roomLayout', 'Wesentliche Grundrissänderung'],
    ['heating', 'Modernisierung der Heizung'],
    ['thermalInsulation', 'Außenwanddämmung'],
    ['bathrooms', 'Modernisierung der Bäder'],
    ['interiorFittings', 'Innenausbau']
  ].map(([schluessel, label]) => ({
    pfad: schluessel,
    label,
    typ: 'bool',
    herkunft: `Original Gruppe G · Klassisch Modernization.jsx ${schluessel}`
  }))
};

const I_IBSH = {
  id: 'immo-ibsh',
  ebene: 'immobilie',
  titel: 'Angaben zur Gewerkevergabe und Heizung · IB.SH',
  banken: [{ name: 'IB.SH' }],
  basis: `${EIGEN}.ibsh`,
  herkunft: 'Original Gruppen H und I (Z. 2949–2956) — in Klassisch NICHT vorhanden',
  felder: [
    {
      pfad: 'gewerkevergabe',
      label: 'Angaben zur Gewerkevergabe',
      typ: 'select',
      optionen: OPT_GEWERKEVERGABE,
      additiv: true,
      herkunft: 'Original Gruppe H'
    },
    {
      pfad: 'baujahrHeizung',
      label: 'Baujahr Heizung',
      typ: 'text',
      additiv: true,
      herkunft: 'Original Gruppe I'
    }
  ]
};

const I_OFFEN = {
  id: 'immo-offene-typen',
  ebene: 'immobilie',
  titel: 'Bekannter, aber unausgebauter EP2-Block (Immobilie)',
  banken: [{ name: 'Santander Consumer Bank' }],
  status: 'offen',
  herkunft: 'LoanAppEnums.js Z. 55–60 (AddInfoRealEstateProEnum)',
  hinweis:
    'ZUSATZANGABEN_IMMOBILIE_SANTANDER ist als EP2-Typ deklariert, hat aber weder im Original ' +
    'noch in Klassisch ein Formular. Felder müssen aus EP2 geerntet werden.',
  felder: []
};

/* ═══════════════════════════════════════════════════════════════════════════
   EasyFin-Zusatzfelder für Bankformulare zum Finanzierungsobjekt
   (Martin 02.10.2026: „Bei uns ist es das Kaufobjekt: Immobilie: wenn felder
   fehlen, dann führe ein Easyfin Zusatzfeld ein … zusatzfelder für banken wenn
   banken es brauchen … aber alles Easyfin zusatzfelder").

   EIN gemeinsamer Zweig proAnalyse.zusatzangaben.objekt.* — ein Feld wie der
   Feuerversicherungswert wird einmal erfasst und von jedem Bankformular
   gelesen (bankformulare/falldaten.js → fo.*). Jede Bankzeile bündelt nur,
   welche Felder diese Bank zusätzlich zu den EP2-Objektdaten verlangt. Was EP2
   schon kennt (Bauweise, Keller, Dachgeschoss, Grundbuch, Erbbaurecht,
   Stellplätze, Modernisierungen, Energieausweis), wird NICHT doppelt erfasst.
   ═══════════════════════════════════════════════════════════════════════════ */

const OBJEKT_EIGEN = `${EIGEN}.objekt`;

const alsOptionen = (liste) => liste.map((w) => ({ wert: w, label: w }));

const OPT_DACHFORM = alsOptionen(['Flachdach', 'Satteldach 30°', 'Satteldach 45°', 'Sonstige']);
const OPT_STRASSENLAGE = [
  { wert: 'Hauptstraße', label: 'an einer Hauptstraße' },
  { wert: 'Nebenstraße', label: 'an einer Nebenstraße' }
];
const OPT_FASSADE = [
  { wert: 'einfach verputzt', label: 'einfach verputzt' },
  { wert: 'Wärmedämmung verputzt', label: 'mit Wärmedämmung und verputzt' },
  { wert: 'verklinkert', label: 'verklinkert' }
];
const OPT_DECKEN = alsOptionen(['Holz', 'Stahlbeton']);
const OPT_HEIZUNGSART = alsOptionen(['Einzelöfen', 'Etagenheizung', 'Zentralheizung']);
const OPT_WAENDE = alsOptionen(['einfach gestrichen', 'Tapeten', 'Fliesen']);
const OPT_ANSPRECHPARTNER = [
  { wert: 'Kreditnehmer', label: 'Kreditnehmer' },
  { wert: 'Verkäufer', label: 'Eigentümer/Verkäufer' },
  { wert: 'Mieter', label: 'Mieter' },
  { wert: 'Makler', label: 'Verwalter/Makler' }
];

/** Feldfabrik für die additiven Objekt-Zusatzfelder. */
const oz = (pfad, label, typ = 'text', extra = {}) => ({
  pfad,
  label,
  typ,
  additiv: true,
  herkunft: 'EasyFin-Zusatzfeld (Bankformulare, 02.10.2026)',
  ...extra
});

const OZ_BESICHTIGUNG = [
  oz('besichtigungAnsprechpartner', 'Ansprechpartner Besichtigung', 'select', {
    optionen: OPT_ANSPRECHPARTNER
  }),
  oz('besichtigungName', 'Name Ansprechpartner'),
  oz('besichtigungTelefon', 'Telefon Ansprechpartner')
];

/* ── Welle 2 (Objekt-Formulare): Baubeschreibung, Wohnung, Kaufvertrag ─────
   Zusammengeführt aus dem Bedarf von 53 Objektbögen/Baubeschreibungen/
   Kaufabsichtserklärungen (02.10.2026). Feste EasyFin-Auswahllisten; jeder
   Bankbogen bildet sie in seiner Zuordnung auf die eigenen Kästchen ab. */

const OPT_DACHEINDECKUNG = alsOptionen([
  'Tonziegel',
  'Betondachsteine',
  'Schiefer',
  'Metall/Blech',
  'Bitumen/Dachpappe',
  'Faserzement',
  'Gründach',
  'Reet',
  'Sonstige'
]);
const OPT_FENSTERMATERIAL = alsOptionen([
  'Kunststoff',
  'Holz',
  'Holz/Alu',
  'Aluminium',
  'Sonstige'
]);
const OPT_VERGLASUNGSART = alsOptionen(['einfach', 'zweifach', 'dreifach']);
const OPT_HEIZENERGIE = alsOptionen([
  'Gas',
  'Öl',
  'Fernwärme',
  'Wärmepumpe',
  'Pellets/Holz',
  'Strom/Nachtspeicher',
  'Blockheizkraftwerk',
  'Sonstige'
]);
const OPT_WARMWASSER = alsOptionen([
  'über die Heizung (zentral)',
  'Durchlauferhitzer/Boiler (dezentral)',
  'Solarthermie',
  'Wärmepumpe',
  'Sonstige'
]);
const OPT_AUSSENWAENDE = alsOptionen([
  'Mauerwerk (Ziegel/Kalksandstein)',
  'Porenbeton',
  'Beton',
  'Holz/Holzständer',
  'Fachwerk',
  'Fertigteile',
  'Sonstige'
]);
const OPT_ETAGE = alsOptionen([
  'Souterrain',
  'Erdgeschoss',
  '1. Obergeschoss',
  '2. Obergeschoss',
  '3. Obergeschoss',
  '4. Obergeschoss',
  '5. Obergeschoss oder höher',
  'Dachgeschoss'
]);
const OPT_TREPPEN = alsOptionen(['Holz', 'Stahlbeton', 'Stahl', 'Naturstein/Fliesen', 'Sonstige']);
const OPT_FUSSBODENBELAG = alsOptionen([
  'Teppich',
  'Fliesen',
  'Parkett',
  'Laminat',
  'Naturstein',
  'Vinyl/PVC',
  'Sonstige'
]);
const OPT_STUFE3 = alsOptionen(['einfach', 'mittel', 'gehoben']);
const OPT_GEBIETSART = alsOptionen([
  'reines Wohngebiet',
  'allgemeines Wohngebiet',
  'Mischgebiet',
  'Dorfgebiet',
  'Gewerbegebiet',
  'Außenbereich'
]);
const OPT_ENERGIESTANDARD = alsOptionen([
  'Bestand ohne besonderen Standard',
  'GEG/EnEV-Standard',
  'Effizienzhaus 70',
  'Effizienzhaus 55',
  'Effizienzhaus 40',
  'Passivhaus'
]);
const OPT_ZAHLUNGSABWICKLUNG = alsOptionen(['Direktzahlung', 'Notaranderkonto']);

const I_OBJEKT_COBA = {
  id: 'immo-objekt-commerzbank',
  ebene: 'immobilie',
  titel: 'Selbstauskunft zum Beleihungsobjekt · Commerzbank',
  banken: [{ name: 'Commerzbank' }],
  basis: OBJEKT_EIGEN,
  herkunft: 'Commerzbank „Selbstauskunft zum Beleihungsobjekt" (Bankbibliothek)',
  hinweis:
    'Nur was EP2 nicht kennt. Objektart, Nutzung, Baujahr, Grundbuch, Erbbaurecht, Wohnfläche, ' +
    'Keller, Dachgeschoss und Stellplätze kommen aus dem Immobilie-Reiter.',
  felder: [
    oz('feuerversicherungswert', 'Feuerversicherungswert (Wert 1914)', 'betrag'),
    oz('feuerversicherungGesellschaft', 'Feuerversicherung: Gesellschaft / Vertrags-Nr.'),
    oz('umbauAnbauJahr', 'Umbau/Anbau im Jahr'),
    oz('anzahlZimmer', 'Anzahl der Zimmer'),
    oz('stellplatzNr', 'Garagen-/Stellplatz-Nr.'),
    oz('miteigentumStellplatz', 'Miteigentumsanteil Stellplatz'),
    oz('sondernutzungGarten', 'Sondernutzungsrecht Garten', 'bool'),
    oz('sondernutzungStellplatz', 'Sondernutzungsrecht Stellplatz', 'bool'),
    oz('bruttogrundflaeche', 'Bruttogrundfläche (m²)'),
    oz('aussenLaenge', 'Außenmaß Länge (m)'),
    oz('aussenBreite', 'Außenmaß Breite (m)'),
    oz('geschosseInklKeller', 'Anzahl Geschosse inkl. Keller'),
    oz('anbauLaenge', 'Anbau Länge (m)'),
    oz('anbauBreite', 'Anbau Breite (m)'),
    oz('anbauHoehe', 'Anbau Höhe (m)'),
    oz('dachform', 'Dachform', 'select', { optionen: OPT_DACHFORM }),
    oz('spitzboden', 'Spitzboden mit mind. 1,25 m Höhe', 'bool'),
    oz('balkon', 'Balkon', 'bool'),
    oz('loggia', 'Loggia', 'bool'),
    oz('terrasse', 'Terrasse', 'bool'),
    oz('schwimmbad', 'Frei-/Hallenschwimmbad', 'bool'),
    oz('sauna', 'Sauna', 'bool'),
    oz('kamin', 'Offener Kamin/Kachelofen', 'bool'),
    oz('aufzug', 'Aufzug', 'bool'),
    oz('oepnvNah', 'Busse und Bahnen in der Nähe', 'bool'),
    oz('strassenlage', 'Lage an Haupt- oder Nebenstraße', 'select', { optionen: OPT_STRASSENLAGE }),
    oz('versorgungStrom', 'Versorgung: Strom', 'bool'),
    oz('versorgungGas', 'Versorgung: Gas', 'bool'),
    oz('versorgungWasser', 'Versorgung: Wasser', 'bool'),
    oz('versorgungFernwaerme', 'Versorgung: Fernwärme', 'bool'),
    oz('versorgungKanal', 'Entsorgung: Kanalanschluss', 'bool'),
    oz('versorgungKabel', 'Kabelanschluss', 'bool'),
    oz('umgebungEfh', 'Umgebung: Einfamilienhäuser', 'bool'),
    oz('umgebungZfh', 'Umgebung: Zweifamilienhäuser', 'bool'),
    oz('umgebungMfh', 'Umgebung: Mehrfamilienhäuser', 'bool'),
    oz('umgebungGewerbe', 'Umgebung: Gewerbebetriebe', 'bool'),
    oz('umgebungWald', 'Umgebung: Wald', 'bool'),
    oz('umgebungLandwirtschaft', 'Umgebung: Landwirtschaft', 'bool'),
    oz('fassade', 'Fassadenmauerwerk', 'select', { optionen: OPT_FASSADE }),
    oz('decken', 'Deckenart', 'select', { optionen: OPT_DECKEN }),
    oz('verglasungsart', 'Verglasung', 'select', { optionen: OPT_VERGLASUNGSART }),
    oz('fussbodenbelag', 'Fußböden vorherrschend', 'select', { optionen: OPT_FUSSBODENBELAG }),
    oz('heizungsart', 'Beheizung', 'select', { optionen: OPT_HEIZUNGSART }),
    oz('sonderausstattung', 'Sonderausstattung (Alarmanlage, Gegensprechanlage, el. Rollläden …)'),
    oz('separatesWc', 'Zusätzliches separates WC', 'bool'),
    oz('waende', 'Wände vorherrschend', 'select', { optionen: OPT_WAENDE }),
    oz('maengelFeuchtigkeit', 'Mängel: Feuchtigkeitsschäden bekannt', 'bool'),
    oz('maengelFeuchtigkeitWo', 'Feuchtigkeitsschäden — wo?'),
    oz('maengelRisse', 'Mängel: Mauerrisse bekannt', 'bool'),
    oz('maengelRisseWo', 'Mauerrisse — wo?'),
    oz('umbauGeplant', 'Umbauten/An-/Ausbauten/Renovierungen geplant', 'bool'),
    oz('umbauGeplantWelche', 'Geplante Maßnahmen — welche?'),
    ...OZ_BESICHTIGUNG
  ]
};

const I_OBJEKT_LBS_NO = {
  id: 'immo-objekt-lbs-nordost',
  ebene: 'immobilie',
  titel: 'Objektbogen · LBS NordOst',
  banken: [{ name: 'LBS NordOst' }],
  basis: OBJEKT_EIGEN,
  herkunft: 'LBS NordOst Objektbogen zur Anlage Kreditantrag (Bankbibliothek)',
  hinweis:
    'Bauweise, Geschosse, Keller, Dachgeschoss, Stellplätze und der Umfang der Modernisierungen ' +
    'kommen aus dem Immobilie-Reiter; hier nur die Zusatzangaben.',
  felder: [
    oz('dachgeschossAusbauProzent', 'Dachgeschoss ausgebaut zu (%)'),
    oz('teilunterkellertProzent', 'Teilunterkellert zu (%)'),
    oz('sonstigeBestandteile', 'Sonstige Gebäudebestandteile'),
    oz('garageBaujahr', 'Baujahr Garage'),
    oz('carportBaujahr', 'Baujahr Carport'),
    oz('stellplatzBaujahr', 'Baujahr Stellplatz'),
    oz('kostenDach', 'Modernisierungskosten Dach', 'betrag'),
    oz('kostenFenster', 'Modernisierungskosten Fenster', 'betrag'),
    oz('kostenLeitungen', 'Modernisierungskosten Leitungssysteme', 'betrag'),
    oz('kostenHeizung', 'Modernisierungskosten Heizung', 'betrag'),
    oz('kostenDaemmung', 'Modernisierungskosten Wärmedämmung', 'betrag'),
    oz('kostenBaeder', 'Modernisierungskosten Bäder', 'betrag'),
    oz('kostenInnenausbau', 'Modernisierungskosten Innenausbau', 'betrag'),
    oz('kostenGrundriss', 'Modernisierungskosten Grundriss', 'betrag'),
    oz('modernisierungMassnahme', 'Modernisierung: Beschreibung der Maßnahme'),
    oz('besichtigungTelefon', 'Telefon für die Terminvereinbarung (Besichtigung)')
  ]
};

const I_OBJEKT_BAUBESCHREIBUNG = {
  id: 'immo-objekt-baubeschreibung',
  ebene: 'immobilie',
  titel: 'Baubeschreibung & Objektdetails · viele Banken',
  banken: [
    { name: 'DKB' },
    { name: 'HypoVereinsbank' },
    { name: 'AXA' },
    { name: 'Volksbank Raiffeisenbank' },
    { name: 'Sparkasse' },
    { name: 'Sparda-Bank' },
    { name: 'PSD Bank' },
    { name: 'Consors Finanz' }
  ],
  weitereBanken: '+ viele weitere',
  basis: OBJEKT_EIGEN,
  herkunft:
    'Zusammengeführter Bedarf der Baubeschreibungen/Objektbögen (Bankbibliothek, 02.10.2026)',
  hinweis:
    'Einmal erfassen — jede Baubeschreibung und jeder Objektbogen liest diese Angaben. ' +
    'Bauweise, Keller, Dachgeschoss, Modernisierungen und Energieausweis kommen aus dem Immobilie-Reiter.',
  felder: [
    oz('etage', 'Etage der Wohnung (ETW)', 'select', { optionen: OPT_ETAGE }),
    oz('anzahlBaeder', 'Anzahl Bäder'),
    oz('badausstattung', 'Ausstattung der Bäder', 'select', { optionen: OPT_STUFE3 }),
    oz('dacheindeckung', 'Dacheindeckung', 'select', { optionen: OPT_DACHEINDECKUNG }),
    oz('aussenwaende', 'Außenwände', 'select', { optionen: OPT_AUSSENWAENDE }),
    oz('fenstermaterial', 'Fenster (Rahmen)', 'select', { optionen: OPT_FENSTERMATERIAL }),
    oz('verglasungsart', 'Verglasung', 'select', { optionen: OPT_VERGLASUNGSART }),
    oz('rolllaeden', 'Rollläden', 'bool'),
    oz('heizenergie', 'Heizung — Energieträger', 'select', { optionen: OPT_HEIZENERGIE }),
    oz('fussbodenheizung', 'Fußbodenheizung', 'bool'),
    oz('warmwasser', 'Warmwasserbereitung', 'select', { optionen: OPT_WARMWASSER }),
    oz('photovoltaik', 'Photovoltaikanlage', 'bool'),
    oz('solarthermie', 'Solarthermie', 'bool'),
    oz('fussbodenbelag', 'Fußböden vorherrschend', 'select', { optionen: OPT_FUSSBODENBELAG }),
    oz('treppen', 'Treppen', 'select', { optionen: OPT_TREPPEN }),
    oz('elektroausstattung', 'Elektroausstattung', 'select', { optionen: OPT_STUFE3 }),
    oz('daemmungDach', 'Dach gedämmt', 'bool'),
    oz('daemmungFassade', 'Außenwände gedämmt', 'bool'),
    oz('energiestandard', 'Energiestandard', 'select', { optionen: OPT_ENERGIESTANDARD }),
    oz('wintergarten', 'Wintergarten', 'bool'),
    oz('einbaukueche', 'Einbauküche', 'bool'),
    oz('barrierefrei', 'Barrierefrei', 'bool'),
    oz('kellerWohnzwecke', 'Keller zu Wohnzwecken ausgebaut', 'bool'),
    oz('umbauterRaum', 'Umbauter Raum (m³)'),
    oz('gebietsart', 'Gebietsart', 'select', { optionen: OPT_GEBIETSART }),
    oz('restarbeiten', 'Restarbeiten / noch ausstehende Arbeiten (Neubau)'),
    oz('fertigstellung', 'Fertigstellung / Bezugsfertigkeit (Neubau)')
  ]
};

const I_OBJEKT_KAUFVERTRAG = {
  id: 'immo-objekt-kaufvertrag',
  ebene: 'immobilie',
  titel: 'Kaufvertrag & Verkäufer · DKB / PSD / Volksbanken',
  banken: [{ name: 'DKB' }, { name: 'PSD Bank' }, { name: 'Volksbank Raiffeisenbank' }],
  basis: OBJEKT_EIGEN,
  herkunft: 'Kaufabsichtserklärungen und Objektdatenblätter (Bankbibliothek, 02.10.2026)',
  felder: [
    oz('verkaeuferName', 'Verkäufer (Name)'),
    oz('verkaeuferAnschrift', 'Verkäufer (Anschrift)'),
    oz('notarName', 'Notar (Name)'),
    oz('notarAnschrift', 'Notar (Anschrift)'),
    oz('kaufpreisStellplatz', 'Kaufpreis Stellplatz/Garage', 'betrag'),
    oz('inventarMitverkauft', 'Inventar wird mitverkauft', 'bool'),
    oz('inventarWert', 'Wert des Inventars', 'betrag'),
    oz('besitzuebergang', 'Besitzübergang / Schlüsselübergabe (Datum)'),
    oz('bezugsfrei', 'Bezugsfrei bei Übergabe', 'bool'),
    oz('zahlungsabwicklung', 'Zahlungsabwicklung', 'select', { optionen: OPT_ZAHLUNGSABWICKLUNG }),
    oz('erschliessungOffen', 'Offene Erschließungsbeiträge', 'betrag')
  ]
};

/* ═══════════════════════════════════════════════════════════════════════════
   Bereich VORHABEN

   BEFUND (Spezifikation, verifiziert): im Vorhaben-Reiter gibt es HEUTE keinen
   bankindividuellen Zusatzangaben-Block — weder im Original (renderVorTab(),
   Z. 5041–5293) noch in Klassisch (Vorhaban.jsx enthält keine additionalInfo-
   Referenz). Der Helfer zusBankChips() (Z. 5342–5345, Kommentar „welche
   Produktanbieter einen Zusatzangaben-Block verlangen (EP2-Muster)") ist
   definiert, wird aber NIRGENDWO aufgerufen — er war für genau diesen Zweck
   gebaut. Deshalb hier: der eine belegbare bankabhängige Inhalt plus ein
   ehrlicher Offen-Block statt erfundener KfW-/Bauspar-Felder.
   ═══════════════════════════════════════════════════════════════════════════ */

const V_GIRO = {
  id: 'vorhaben-girokonto',
  ebene: 'vorhaben',
  titel: 'Sonderkonditionen für Girokonten',
  banken: [],
  basis: `${EIGEN}.vorhaben`,
  herkunft:
    'Original Vorhaben-Reiter Z. 5246–5250 (bankabhängig, dort nicht als Zusatzangabe gruppiert)',
  felder: [
    {
      pfad: 'girokontoBanken',
      label: 'Bei welchen Banken besteht ein Girokonto?',
      typ: 'text',
      additiv: true,
      spalten: { xs: 12, md: 8 },
      herkunft: 'Original Z. 5246 „Bestehende Girokonten"'
    },
    {
      pfad: 'wechselbereitschaft',
      label: 'Wechselbereitschaft',
      typ: 'bool',
      additiv: true,
      herkunft: 'Original Z. 5250'
    }
  ]
};

const V_OFFEN = {
  id: 'vorhaben-offen',
  ebene: 'vorhaben',
  titel: 'Bankindividuelle Zusatzangaben zum Finanzierungswunsch',
  banken: [],
  status: 'offen',
  herkunft: 'BEFUND aus der Quellenanalyse (Original Z. 5041–5293, Klassisch Vorhaban.jsx)',
  hinweis:
    'Weder das Original noch Klassisch erfassen im Vorhaben-Reiter bankindividuelle ' +
    'Zusatzangaben. Welche Angaben EP2 je Plakette am Finanzierungsbaustein verlangt ' +
    '(Verdachtskandidaten: KfW-Antragsberechtigung/Effizienzstufe, Bauspar-Tarif- und ' +
    'Zuteilungsdaten, Förderdarlehen der Landesbanken, Objektdaten für IB.SH/L-Bank/SAB), ' +
    'ist NICHT aus dem Code ableitbar und muss aus EP2 geerntet werden. Bis dahin bleibt ' +
    'dieser Block bewusst leer — erfundene Felder wären schlimmer als keine.',
  felder: []
};

/* ═══════════════════════════════════════════════════════════════════════════
   Export
   ═══════════════════════════════════════════════════════════════════════════ */

export const KATALOG_ANTRAGSTELLER = [
  G_ING,
  G_SPK_ING_DKB_SANT,
  G_DB_HVB_BHW_WUEST_SANT,
  G_COBA,
  G_AUSWEIS,
  G_DSL_DKB_BHW,
  G_MHB,
  G_OFFEN_AT
];

export const KATALOG_IMMOBILIE = [
  I_BELEIHUNG,
  I_ING,
  I_DSL,
  I_GENOPACE,
  I_VALUE,
  I_PANGV,
  I_MODERNISIERUNG,
  I_IBSH,
  I_OBJEKT_COBA,
  I_OBJEKT_LBS_NO,
  I_OBJEKT_BAUBESCHREIBUNG,
  I_OBJEKT_KAUFVERTRAG,
  I_OFFEN
];

export const KATALOG_VORHABEN = [V_GIRO, V_OFFEN];

export const BEREICHE = {
  antragsteller: KATALOG_ANTRAGSTELLER,
  immobilie: KATALOG_IMMOBILIE,
  vorhaben: KATALOG_VORHABEN
};

/** Basis-Katalog eines Bereichs (statischer Teil, ohne Bibi-Anreicherung). */
export function basisKatalog(bereich) {
  return BEREICHE[bereich] ?? [];
}

/** Alle Gruppen aller Bereiche — Grundlage der Wissenssenke. */
export function alleGruppen() {
  return Object.entries(BEREICHE).flatMap(([bereich, gruppen]) =>
    gruppen.map((g) => ({ ...g, bereich }))
  );
}

export default BEREICHE;
