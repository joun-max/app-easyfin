// ─────────────────────────────────────────────────────────────────────────────
// Bankformulare — Register der XFA-Vordrucke (OSPlus/Sparkassen).
//
// Dynamische XFA-PDFs haben keine AcroForm-Felder; sie werden über das
// datasets-Paket befüllt (server/pdf/xfaBefuellung.js, wie Naspa und die
// Sparkassen-Selbstauskunft). Ihre Zuordnung ist deshalb Code statt JSON:
// je Formular eine Funktion (daten, fall) → Datensätze für befuelleXfa().
//
// Katalog-Eintrag: public/formulare/banken/<id>.json mit
//   { "id", "titel", "typ", "banken", "format": "xfa" }
// Vorlage: vorlagen/bankformulare/<id>.pdf (entschlüsselt).
//
// Rückgabe je Formular:
//   { dokumente: [{ titel, xfa: { werte, listen, parallelListen, zellen,
//                                 instanzen, pfade, knotenAnlegen,
//                                 zuLeerenPraefixe } }], luecken: [] }
// ─────────────────────────────────────────────────────────────────────────────
import {
  ID as BREMEN_MIETE,
  sparkasseBremenMietaufstellung
} from './xfa/sparkasseBremenMietaufstellung';
import {
  ID as BREMEN_VERMOEGEN,
  sparkasseBremenVermoegensaufstellung
} from './xfa/sparkasseBremenVermoegensaufstellung';
import {
  ID as NUERNBERG_BANKENSPIEGEL,
  sparkasseNuernbergBankenspiegel
} from './xfa/sparkasseNuernbergBankenspiegel';
import {
  ID as AUGSBURG_BANKENSPIEGEL,
  sskAugsburgBankenspiegel
} from './xfa/sskAugsburgBankenspiegel';

/** @type {Record<string, (daten: object, fall: object) => {dokumente: object[], luecken: string[]}>} */
export const XFA_FORMULARE = {
  [BREMEN_MIETE]: sparkasseBremenMietaufstellung,
  [BREMEN_VERMOEGEN]: sparkasseBremenVermoegensaufstellung,
  [AUGSBURG_BANKENSPIEGEL]: sskAugsburgBankenspiegel,
  [NUERNBERG_BANKENSPIEGEL]: sparkasseNuernbergBankenspiegel
};
