// ─────────────────────────────────────────────────────────────────────────────
// Sozialleistungen — Akte → Fakten für den geführten Check (reine Leselogik).
//
// Bis 01.10.2026 stand diese Funktion im Komponentencode SozialleistungenBlock.jsx.
// Herausgelöst (unverändert), damit die vollständige Selbstauskunft dasselbe
// Check-Ergebnis drucken kann wie die Pro-Akte — ohne zweite Rechnung.
// ─────────────────────────────────────────────────────────────────────────────
import { familienstandKanon } from '@/utils/personKataloge';
import { liesPfad } from '../../feldWerkzeuge';
import {
  BESCHAEFT_LABEL,
  EK,
  alterAusGeb,
  beschaeftSchluessel,
  calcKindergeldHaushalt,
  kinderVollListe,
  nettoMonat
} from './einkommenRechnen';
import { elterngeldListe as leseElterngeld } from './einkommenListen';

const KINDER_PFAD = 'households.0.childCapture.children';
const AT = (at, rest) => `households.0.applicants.${at}.${rest}`;
const OBJEKT_NUTZUNG_PFAD = 'financeObject.immobilie.typ.building.use.reside.typeOfUse.@type';

// EP2-Schalter der Kinderzeile: Boolean oder String 'true' (ChildrenForm.jsx).
const istAn = (w) => w === true || w === 'true';

/**
 * Akte → Fakten für den geführten Check (reine Leselogik, keine Schreibwege).
 * Kinder zählen nur, wenn sie im Haushalt leben (wohnhaft ≠ false).
 */
export function akteFakten(daten, erfasst) {
  const kinderRoh = liesPfad(daten, KINDER_PFAD);
  const zusatzRoh = liesPfad(daten, `${EK}.kinderZusatz`);
  const kinderVoll = kinderVollListe(
    Array.isArray(kinderRoh) ? kinderRoh : [],
    Array.isArray(zusatzRoh) ? zusatzRoh : []
  ).filter((k) => k?.wohnhaft !== false);

  const kg = liesPfad(daten, `${EK}.kindergeld`) ?? {};
  // calcKindergeldHaushalt liefert ein Objekt — der frühere Vergleich
  // `kgSumme > 0` war deshalb immer false und empfahl Kindergeld auch dann,
  // wenn es längst erfasst war. Maßgeblich ist die Zahl der Bezugskinder.
  const kgInfo = calcKindergeldHaushalt(kinderVoll, kg.beschaeftigung ?? '', {
    inBezuegenEnthalten: kg.inBezuegenEnthalten === true
  });

  const atFakten = (schluessel, rolle) => {
    const occ = liesPfad(daten, AT(schluessel, 'financialData.occupation.@type'));
    const schl = beschaeftSchluessel(occ);

    return {
      rolle,
      name: [
        liesPfad(daten, AT(schluessel, 'personData.person.firstName')),
        liesPfad(daten, AT(schluessel, 'personData.person.lastName'))
      ]
        .filter(Boolean)
        .join(' '),
      beschaeftigung: schl,
      beschaeftigungLabel: BESCHAEFT_LABEL[schl] ?? '',
      netto: nettoMonat(liesPfad(daten, AT(schluessel, 'financialData.monthlyIncome')), occ) || 0,
      alter: alterAusGeb(liesPfad(daten, AT(schluessel, 'personData.dob')))
    };
  };

  const at2Vorhanden = Boolean(
    liesPfad(daten, AT('secondApplicant', 'personData.person.firstName')) ||
      Number(liesPfad(daten, AT('secondApplicant', 'financialData.monthlyIncome')) || 0) > 0
  );
  const at1 = atFakten('firstApplicant', 'AT1');
  const at2 = at2Vorhanden ? atFakten('secondApplicant', 'AT2') : null;
  const elterngeldListe = leseElterngeld(daten);

  return {
    familienstand: familienstandKanon(
      liesPfad(daten, AT('firstApplicant', 'personData.maritalStatus.@type'))
    ),
    at2Vorhanden,
    antragsteller: at2 ? [at1, at2] : [at1],
    kinder: kinderVoll.map((k) => ({
      name: k?.name ?? '',
      alter: alterAusGeb(k?.geb ?? k?.dob ?? null),
      erwartet: k?.erwartet === true,
      unterhalt: istAn(k?.ismaintenance) || Number(k?.maintenance) > 0
    })),
    kindergeldErfasst: kgInfo.anzahl > 0 || kg.inBezuegenEnthalten === true,
    elterngeldErfasst: Array.isArray(elterngeldListe) && elterngeldListe.length > 0,
    nettoHaushalt: at1.netto + (at2?.netto ?? 0),
    objektNutzung: String(liesPfad(daten, OBJEKT_NUTZUNG_PFAD) ?? '').toUpperCase(),
    erfassteTypen: erfasst.map((e) => e?.typ).filter(Boolean)
  };
}

