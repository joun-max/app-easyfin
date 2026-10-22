// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · LESER des FINANZIERUNGSOBJEKTS für die Sicherheiten- und
// Grundbuchlogik (04.08.2026, additiv).
//
// Auftrag Martin (verbatim): „im hauptreiter immobilien, fehlt unter der
// Darlehenserfassung die gesamte neue Logik wie im Antragssteller"
//
// Im Antragsteller-Reiter hängt ObjektSicherheitenAbschnitt je BESTANDSimmobilie
// (Index in existingImmobilien). Das Finanzierungsobjekt hat keinen solchen
// Index — es trägt die feste Kennung FINANZIERUNGSOBJEKT_ID
// ('finanzierungsobjekt', objektSicherheiten.js).
//
// ABLAGE (kollisionsfrei, KEINE Doppelrechnung):
//   proAnalyse.immoDarlehen[]        Analyse-Darlehen, immoId='finanzierungsobjekt'
//   proAnalyse.grundschulden[]       Grundschulden Abt. III, dito
//   proAnalyse.darlehenGrundschuld[] Verknüpfungen (id-basiert, objektneutral)
//   proAnalyse.finanzierungsobjektZusatz.*  EIGENER Zweig für Marktwert, Miete,
//       Grundbuchdaten und Abteilung II — NICHT proAnalyse.objektZusatz, denn
//       das ist ein Index-ARRAY (schreibePfad() würde einen String-Schlüssel als
//       kopie[NaN] ablegen und beim JSON-Speichern verlieren).
//
// Bilanz-Anbindung (geändert 06.08.2026, Martin: „die darlehen werden nicht
// automatisch in die Vermögensbilanz übernommen"): Die BESTEHENDEN Darlehen des
// Finanzierungsobjekts (Klassik-Block UND proAnalyse.immoDarlehen mit immoId
// 'finanzierungsobjekt', dedupliziert) zählen in der Vermögensbilanz als
// heutige Verbindlichkeit + laufende Rate (berechneBilanzVoll:
// foImmoRestschuld/foImmoRaten, Zulieferung via
// bilanzDatenquelle.vereinigteImmoDarlehen). Die NEUE Finanzierung liegt nie in
// immoDarlehen → keine Doppelung mit dem laufenden Vorgang. Der Klassik-Block
// im Immobilie-Reiter (financeObject.loanListCapture) bleibt unverändert die
// für EP2 führende Quelle.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge.js';
import { klassikDarlehenAlsPro } from './klassikMatching.js';
import {
  FINANZIERUNGSOBJEKT_ID,
  FINANZIERUNGSOBJEKT_KEINE_DARLEHEN,
  FINANZIERUNGSOBJEKT_KLASSIK_LOANS,
  FINANZIERUNGSOBJEKT_KLASSIK_TYP,
  FINANZIERUNGSOBJEKT_ZUSATZ
} from './objektSicherheiten.js';

/** Beschriftung des Klassik-Blocks im Immobilie-Reiter (Hinweis „in Klassik"). */
export const FO_KLASSIK_BLOCK = 'Immobilie — bestehende Darlehen des Finanzierungsobjektes';

/**
 * Das Finanzierungsobjekt in derselben Form wie vereinigeBestandsObjekte()
 * (id/typ/str/nr/plz/ort/marktwert/mieteinnahmen + Herkunftskennungen). Damit
 * rechnen die vorhandenen Objektrechner (objektAuslauf, freieGrundschuld,
 * freieGrundschuldDetail, RangfolgeUebersicht) unverändert damit.
 *
 * Klassik-Quellen (belegt in services/selbstauskunftKlassik.js Z. 774–816):
 *   financeObject.immobilie.address.{street,houseNo,plz,ort}
 *   financeObject.immobilie.typ.building.use.reside.typeOfUse.rentalIncomeNetColdMonthly
 *   financeRequirement.finPurpose.purchasePrice  (Ersatzwert beim Kauf)
 * Pro-Übersteuerung: proAnalyse.finanzierungsobjektZusatz.{marktwert,mieteinnahmen}
 */
export function finanzierungsobjektAlsImmobilie(daten) {
  const adr = liesPfad(daten, 'financeObject.immobilie.address') ?? {};
  const reside = liesPfad(daten, 'financeObject.immobilie.typ.building.use.reside');
  const zusatz = liesPfad(daten, FINANZIERUNGSOBJEKT_ZUSATZ) ?? {};

  // Erster BELEGTE Wert gewinnt. Der erfasste Marktwert des Vorhabens
  // (Basisangaben.jsx, finPurpose.marketValueFinancingObject) steht vorn — er
  // wurde bis 02.10.2026 übergangen, die Analyse fiel auf den Kaufpreis
  // zurück. Basisangaben speichert ihn als String, ein leerer String darf
  // den Rückfall nicht blockieren (deshalb kein `??`).
  const klassikMarktwert =
    [
      'financeRequirement.finPurpose.marketValueFinancingObject',
      'financeObject.immobilie.marketValue',
      'financeObject.marketValue',
      'financeRequirement.finPurpose.purchasePrice'
    ]
      .map((pfad) => Number(liesPfad(daten, pfad)) || 0)
      .find((wert) => wert > 0) || 0;
  const klassikMiete = Number(reside?.typeOfUse?.rentalIncomeNetColdMonthly) || 0;

  return {
    id: FINANZIERUNGSOBJEKT_ID,
    typ: 'finanzierungsobjekt',
    str: adr?.street ?? '',
    nr: adr?.houseNo ?? '',
    plz: adr?.plz ?? '',
    ort: adr?.ort ?? '',
    marktwert: Number(zusatz?.marktwert) || klassikMarktwert,
    mieteinnahmen: Number(zusatz?.mieteinnahmen) || klassikMiete,
    marktwertKlassik: klassikMarktwert,
    marktwertHerkunft: Number(zusatz?.marktwert) ? 'pro' : klassikMarktwert ? 'klassik' : null,
    mieteinnahmenKlassik: klassikMiete,
    mieteinnahmenHerkunft: Number(zusatz?.mieteinnahmen) ? 'pro' : klassikMiete ? 'klassik' : null
  };
}

/**
 * Die Klassik-Darlehen AM FINANZIERUNGSOBJEKT (einfacher Block im
 * Immobilie-Reiter: „Sind Rechte in Abteilung III im Grundbuch oder weitere
 * Darlehen vorhanden?") in Pro-Darlehensform — read-only wie bei den
 * Bestandsobjekten (klassikObjektDarlehen). Rechenkern unverändert:
 * klassikDarlehenAlsPro() aus klassikMatching.js.
 */
export function klassikFinanzierungsobjektDarlehen(daten, heuteIso) {
  const roh = liesPfad(daten, FINANZIERUNGSOBJEKT_KLASSIK_LOANS);
  return (Array.isArray(roh) ? roh : [])
    .map((d, i) => ({
      ...klassikDarlehenAlsPro(d, i, 'fo', FINANZIERUNGSOBJEKT_ID, heuteIso),
      id: `klassik-darl-fo-${i}`,
      klassikBlock: FO_KLASSIK_BLOCK,
      klassikPfad: `${FINANZIERUNGSOBJEKT_KLASSIK_LOANS}.${i}`,
      objektTyp: 'finanzierungsobjekt',
      objektIndex: undefined
    }))
    .filter(
      (d) => d.restschuldAktuell > 0 || d.darlehensbetrag > 0 || d.zinsbindungBis || d.laufzeitende
    );
}

/**
 * Hat der Nutzer im Klassik-Block „keine bestehenden Darlehen des
 * Finanzierungsobjektes" bestätigt? (Diskriminator, den Immobile.jsx/
 * handleNoLoans schreibt — hier nur gelesen.)
 */
export function finanzierungsobjektOhneDarlehen(daten) {
  return (
    String(liesPfad(daten, FINANZIERUNGSOBJEKT_KLASSIK_TYP) ?? '') ===
    FINANZIERUNGSOBJEKT_KEINE_DARLEHEN
  );
}

/** Kern-Platzhalterwerte des Objektkopfs (analog klassikObjektKern). */
export function finanzierungsobjektKern(daten) {
  const im = finanzierungsobjektAlsImmobilie(daten);
  return {
    klassikPfad: 'financeObject.immobilie',
    marktwert: im.marktwertKlassik,
    mieteinnahmen: im.mieteinnahmenKlassik
  };
}
