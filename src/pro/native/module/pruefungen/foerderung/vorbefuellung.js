// ─────────────────────────────────────────────────────────────────────────────
// EasyWohnbauförderung — VORBEFÜLLUNG AUS DER AKTE
//
// Ersetzt die Query-Parameter-Übergabe des Originals (openWohnbaufoerderung in
// easybaufi-workflow.html reichte darlehensbetrag, kaufpreis, plz … als
// URL-Parameter an ein iframe). Nativ lesen wir direkt aus applicantData.
//
// Es wird NICHTS geraten: fehlt ein Wert in der Akte, bleibt das Feld leer und
// der Berater sieht es als Lücke (Dauerregel „Akten maximal vollständig
// befüllen" — erst in der Akte suchen, dann nachfordern).
//
// EP2-PFADE (identisch zu votumPruefung.js/selbstauskunftDaten.js):
//   Darlehensbetrag  financeRequirement.loanAmount
//   Eigenkapital     financeRequirement.ownFunds
//   Kaufpreis        financeRequirement.finPurpose.purchasePrice
//                    ersatzweise financeObject.immobilie.purchasePrice
//   PLZ              financeObject.immobilie.address.plz
//   Objektart        financeObject.immobilie.typ.@type   (ImmobilientypEnum)
//   Wohnfläche       financeObject.immobilie.typ.building.livingSpace
//   AT1/AT2          households.0.applicants.first|secondApplicant
//                    .personData.person.firstName/.lastName/.dob
//                    .financialData.monthlyIncome
//   Kinder           households.0.childCapture.children (Array → Länge)
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../../feldWerkzeuge';
import { LEERE_EINGABE, plzZuBundesland } from './foerderPruefung';

const AT1 = 'households.0.applicants.firstApplicant';
const AT2 = 'households.0.applicants.secondApplicant';

/** Ablageort des Ergebnisses in der Akte. */
export const FOERDER_PFAD = 'proAnalyse.foerderpruefung';

/**
 * ImmobilientypEnum → die vier Objektarten der Fördermaske.
 * Typen ohne Entsprechung (Baugrundstück, Zwei-/Mehrfamilienhaus, ohne Typ)
 * werden NICHT zugeordnet — dort trifft der Berater die Auswahl selbst.
 */
const OBJEKTART_AUS_EP2 = {
  EIGENTUMSWOHNUNG: 'Eigentumswohnung',
  EINFAMILIENHAUS: 'Einfamilienhaus',
  DOPPELHAUSHAELFTE: 'Doppelhaushälfte',
  REIHENHAUS: 'Reihenhaus'
};

const text = (v) => {
  const s = v === undefined || v === null ? '' : String(v).trim();

  return s;
};
const zahlText = (v) => {
  const n = Number(v);

  return Number.isFinite(n) && n !== 0 ? String(n) : '';
};

function person(daten, basis) {
  const vorname = text(liesPfad(daten, `${basis}.personData.person.firstName`));
  const nachname = text(liesPfad(daten, `${basis}.personData.person.lastName`));

  return {
    name: [vorname, nachname].filter(Boolean).join(' '),
    geb: text(liesPfad(daten, `${basis}.personData.dob`)).slice(0, 10),
    netto: zahlText(liesPfad(daten, `${basis}.financialData.monthlyIncome`))
  };
}

/**
 * Baut die Eingabemaske aus der Akte auf.
 * @param {object} daten applicantData
 * @returns {{eingabe:object, uebernommen:string[]}} uebernommen = Feldschlüssel,
 *          die aus der Akte kamen (Grundlage der ⇄-Sync-Badges).
 */
export function eingabeAusAkte(daten) {
  const e = { ...LEERE_EINGABE };
  const uebernommen = [];
  const setze = (schluessel, wert) => {
    if (wert === '' || wert === undefined || wert === null) return;
    e[schluessel] = wert;
    uebernommen.push(schluessel);
  };

  setze('darlehensbetrag', zahlText(liesPfad(daten, 'financeRequirement.loanAmount')));
  setze('eigenkapital', zahlText(liesPfad(daten, 'financeRequirement.ownFunds')));
  setze(
    'kaufpreis',
    zahlText(liesPfad(daten, 'financeRequirement.finPurpose.purchasePrice')) ||
      zahlText(liesPfad(daten, 'financeObject.immobilie.purchasePrice'))
  );

  const plz = text(liesPfad(daten, 'financeObject.immobilie.address.plz')).replace(/\D/g, '');
  setze('plz', plz);
  if (plz.length === 5) setze('bundesland', plzZuBundesland(plz) || '');

  const ep2Typ = text(liesPfad(daten, 'financeObject.immobilie.typ.@type'));
  setze('objektart', OBJEKTART_AUS_EP2[ep2Typ] ?? '');
  setze(
    'wohnflaeche',
    zahlText(liesPfad(daten, 'financeObject.immobilie.typ.building.livingSpace'))
  );

  const a1 = person(daten, AT1);
  setze('as1Name', a1.name);
  setze('as1Geb', a1.geb);
  setze('as1Netto', a1.netto);

  if (liesPfad(daten, `${AT2}.personData`)) {
    const a2 = person(daten, AT2);
    setze('as2Name', a2.name);
    setze('as2Geb', a2.geb);
    setze('as2Netto', a2.netto);
  }

  const kinder = liesPfad(daten, 'households.0.childCapture.children');
  if (Array.isArray(kinder) && kinder.length > 0) {
    setze('kinder', kinder.length > 5 ? '5+' : String(kinder.length));
  }

  // Ein bereits gespeicherter Stand gewinnt gegenüber der Erstbefüllung.
  const gespeichert = liesPfad(daten, `${FOERDER_PFAD}.eingabe`);
  if (gespeichert && typeof gespeichert === 'object') {
    return { eingabe: { ...e, ...gespeichert }, uebernommen };
  }

  return { eingabe: e, uebernommen };
}
