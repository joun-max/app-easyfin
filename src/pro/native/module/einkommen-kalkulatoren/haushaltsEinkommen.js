// ─────────────────────────────────────────────────────────────────────────────
// sammleHaushaltsEinkommen — eine Quelle für ALLE Einnahmen des Haushalts
// (Nativ-Port des Einkommensteils von bilanzUpdateEinkommen /
// bilanzUpdateAlles). Liefert die Einzelzeilen für die Anzeige UND die
// Summen, die computeHaushaltBilanz bisher fehlen:
//   Netto AT1/AT2 (über nettoMonat, also Jahres-Netto ÷ 12)
//   + Kindergeld/Familienzuschlag + Elterngeld (nur bankAnerkannt)
//   + Mieteinnahmen + Nebenbeschäftigungen (ANRECHENBAR, nicht brutto)
//   + Zusatzrente / Ehegattenunterhalt aus den EP2-Finanzgruppen
//   − Lebenshaltungskosten (manuell hat Vorrang vor EP2-Pauschale)
// Reine Lesefunktion auf applicantData — kein State, keine Seiteneffekte.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import {
  BESCHAEFT_LABEL,
  EK,
  beschaeftSchluessel,
  calcKindergeldHaushalt,
  checkMiniMidi,
  ekPfadAt,
  gesamtEinkommen,
  getNebenbeschAnrechenbar,
  getNebenbeschBruttoSumme,
  kinderVollListe,
  lhkPauschale,
  nettoIstJahreswert,
  nettoMonat
} from './einkommenRechnen';
import { elterngeldListe, nebenbeschaeftigungenListe } from './einkommenListen';

const AT1 = 'households.0.applicants.firstApplicant';
const AT2 = 'households.0.applicants.secondApplicant';
const FS = 'households.0.financialSituation';

// EP2-Beträge liegen mal als Zahl, mal als { amount } vor.
const betrag = (v) => {
  if (v == null) return 0;
  if (typeof v === 'object') return Number(v.amount ?? v.betrag ?? v.value) || 0;
  return Number(v) || 0;
};

const summeListe = (v) =>
  Array.isArray(v) ? v.reduce((s, x) => s + betrag(x?.amount ?? x), 0) : betrag(v);

export function sammleHaushaltsEinkommen(daten) {
  const atInfo = (basis, schluessel, fallbackName) => {
    const beschaeftEnum = liesPfad(daten, `${basis}.financialData.occupation.@type`);
    const roh = liesPfad(daten, `${basis}.financialData.monthlyIncome`);
    const netto = nettoMonat(roh, beschaeftEnum);
    const name =
      [
        liesPfad(daten, `${basis}.personData.person.firstName`),
        liesPfad(daten, `${basis}.personData.person.lastName`)
      ]
        .filter(Boolean)
        .join(' ') || fallbackName;
    return {
      schluessel,
      name,
      beschaeftEnum,
      beschaeftLabel: BESCHAEFT_LABEL[beschaeftSchluessel(beschaeftEnum)] ?? '',
      rohwert: Number(roh) || 0,
      jahresbasis: nettoIstJahreswert(beschaeftEnum),
      netto,
      nettoMin: Number(liesPfad(daten, ekPfadAt(schluessel, 'nettoMin'))) || 0,
      nettoAvg: Number(liesPfad(daten, ekPfadAt(schluessel, 'nettoAvg'))) || 0,
      warnung: checkMiniMidi(netto, beschaeftEnum)
    };
  };

  const at2Vorhanden = !!liesPfad(daten, `${AT2}.personData`);
  const at1 = atInfo(AT1, 'at1', 'Antragsteller 1');
  const at2 = at2Vorhanden ? atInfo(AT2, 'at2', '2. Antragsteller') : null;

  // Kinder + Pro-Zusatzflags (kindergeld/wohnhaft) — EINE gemeinsame Liste
  // (kinderVollListe), identisch zu KindergeldBlock und Haushaltsübersicht.
  const kinderRoh = liesPfad(daten, 'households.0.childCapture.children') ?? [];
  const zusatzRoh = liesPfad(daten, `${EK}.kinderZusatz`);
  const kinder = kinderVollListe(kinderRoh, zusatzRoh);
  const kgBeschaeft = liesPfad(daten, `${EK}.kindergeld.beschaeftigung`);
  // Beamten-Gate mitgeben (Martin 04.08.: „Kindergeld scheint immer gleich zu
  // bleiben auch bei beamten"): steckt der Familienzuschlag schon in den
  // Bezügen, liefert der Rechenkern total 0 — sonst Doppelzählung.
  const kindergeld = calcKindergeldHaushalt(kinder, kgBeschaeft, {
    inBezuegenEnthalten: liesPfad(daten, `${EK}.kindergeld.inBezuegenEnthalten`) === true
  });

  // Elterngeld — NUR bankanerkannte Einträge
  // EINE Lesestelle (einkommenListen): kanonischer Pfad + Altpfade.
  const elterngeldAktiv = elterngeldListe(daten).filter(
    (e) => e?.bankAnerkannt === true
  );
  const elterngeldTotal = elterngeldAktiv.reduce((s, e) => s + (Number(e.betrag) || 0), 0);

  // Nebenbeschäftigungen — brutto vs. anrechenbar
  const nebenbesch = nebenbeschaeftigungenListe(daten);
  const nebenbeschBrutto = getNebenbeschBruttoSumme(nebenbesch);
  const nebenbeschAnrechenbar = nebenbesch.reduce(
    (s, n) => s + getNebenbeschAnrechenbar(n).betrag,
    0
  );

  // Mieteinnahmen aus den erfassten Bestandsimmobilien (EP2 + Pro-Zusatz)
  const bestand = liesPfad(daten, `${FS}.existingImmobilienCapture.existingImmobilien`) ?? [];
  const objektZusatz = liesPfad(daten, 'proAnalyse.objektZusatz');
  const mieteinnahmen = (Array.isArray(bestand) ? bestand : []).reduce((s, e, i) => {
    const im = e?.immobilie ?? e ?? {};
    const z = (Array.isArray(objektZusatz) ? objektZusatz[i] : objektZusatz?.[i]) ?? {};
    // Klassik-Nutzungserfassung (reside.typeOfUse.rentalIncomeNetColdMonthly)
    // zaehlt mit (Mapping-Audit 18.08.2026) - vorher blieben Klassik-Mieten 0.
    return (
      s +
      (Number(
        z?.mieteinnahmen ??
          im?.rentalIncome ??
          im?.typ?.building?.use?.reside?.typeOfUse?.rentalIncomeNetColdMonthly
      ) || 0)
    );
  }, 0);

  // EP2-Finanzgruppen: Zusatzrente / Ehegattenunterhalt / Nebeneinkünfte-Sammelfeld
  const zusatzrente = summeListe(
    liesPfad(daten, `${FS}.incomes.totalUnlimitedSupplementaryPensionsMonthly`)
  );
  const ehegattenunterhalt = summeListe(liesPfad(daten, `${FS}.incomes.totalSpousalSupport`));
  const nebeneinkuenfteEp2 = summeListe(
    liesPfad(daten, `${FS}.incomes.incomeFromSidelineActivities`)
  );

  // Lebenshaltungskosten: manuelle Eingabe hat Vorrang vor der EP2-Pauschale.
  const fahrzeuge = liesPfad(daten, 'proAnalyse.fahrzeuge');
  // Klassik-Zusatzangaben (households.0.additionInfo) wirken in die Pauschale
  // und als erfasste Lebenshaltung (Mapping-Audit 18.08.2026).
  const kfzKlassik = Number(liesPfad(daten, 'households.0.additionInfo.noOfCars')) || 0;
  const lhkKlassikRoh = liesPfad(daten, 'households.0.additionInfo.costOfLivingMonthly');
  const pauschale = lhkPauschale({
    at2Netto: at2?.netto ?? 0,
    at2BeschaeftEnum: at2?.beschaeftEnum,
    kinderAnzahl: kindergeld.detail.length,
    fahrzeugAnzahl: Math.max(Array.isArray(fahrzeuge) ? fahrzeuge.length : 0, kfzKlassik)
  });
  const lhkManuellRoh = liesPfad(daten, `${EK}.lhkManuell`);
  const lhkManuell = lhkManuellRoh !== undefined && String(lhkManuellRoh).trim() !== '';
  const lhkKlassik = lhkKlassikRoh !== undefined && String(lhkKlassikRoh).trim() !== '';
  const lhk = lhkManuell
    ? Number(lhkManuellRoh) || 0
    : lhkKlassik
      ? Number(lhkKlassikRoh) || 0
      : pauschale;

  const total = gesamtEinkommen({
    at1Netto: at1.netto,
    at2Netto: at2?.netto ?? 0,
    kindergeld: kindergeld.total,
    elterngeld: elterngeldTotal,
    mieteinnahmen,
    // + EP2-Nebeneinkuenfte (incomeFromSidelineActivities) - wurden angezeigt,
    // aber nie addiert (Mapping-Audit 18.08.2026).
    nebenbeschAnrechenbar:
      nebenbeschAnrechenbar + zusatzrente + ehegattenunterhalt + nebeneinkuenfteEp2
  });

  return {
    at1,
    at2,
    at2Vorhanden,
    kindergeld,
    elterngeldAktiv,
    elterngeldTotal,
    nebenbesch,
    nebenbeschBrutto,
    nebenbeschAnrechenbar,
    nebeneinkuenfteEp2,
    mieteinnahmen,
    zusatzrente,
    ehegattenunterhalt,
    lhk,
    lhkPauschale: pauschale,
    lhkManuell,
    gesamtEinkommen: total
  };
}
