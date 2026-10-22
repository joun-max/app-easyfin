// ─────────────────────────────────────────────────────────────────────────────
// objektSicht — Kennzahlen und Positionen EINER Bestandsimmobilie als reine
// Funktion (ohne React).
//
// Herkunft: Bis 01.10.2026 stand genau diese Zusammensetzung zweimal als
// Komponentencode — im Kopf von ObjektSicherheitenAbschnitt (Bestandszweig) und
// in der Zusammenfassungstabelle von ImmoKreditAnalyse. Für die vollständige
// Selbstauskunft (Martin 01.10.2026: „alle informationen und darstellungen aus
// der Selbstauskunft pro in dem PDF") braucht der Druck dieselben Werte —
// deshalb liegt die Zusammensetzung jetzt HIER und ImmoKreditAnalyse nutzt sie.
// Es wird NICHTS neu gerechnet: jede Zahl kommt aus den bestehenden Funktionen
// (objektDarlehenSummen, objektAuslauf, freieGrundschuld, freieGrundschuld-
// Detail, klassikGrundschuldenOhneProGegenstueck, grundschuldZuordnung,
// abt2Gesamtampel) mit unveränderten Eingaben.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge.js';
import { freieGrundschuld, objektAuslauf } from '../../proAnalyseRechnen.js';
import { abt2Gesamtampel } from './abt2Katalog.js';
import { freieGrundschuldDetail } from './bilanzRechnenVoll.js';
import {
  grundschuldZuordnung,
  klassikGrundschuldenOhneProGegenstueck
} from './grundschuldZuordnung.js';
import { gleichePosition, klassikObjektDarlehen, klassikObjektGrundschulden } from './klassikMatching.js';
import { darlehenDesObjekts, grundschuldenDesObjekts, objektDarlehenSummen } from './objektSicherheiten.js';

const P = 'proAnalyse';
const EP2_BESTAND = 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';

/**
 * @param {object} daten   applicantData
 * @param {object} roh     leseBilanzDaten(daten)
 * @param {object} im      Objekt aus vereinigeBestandsObjekte (id 'ep2-<i>')
 * @param {number} i       Index in existingImmobilien (== objektZusatz-Index)
 */
export function objektSicht(daten, roh, im, i) {
  const darlehen = Array.isArray(roh?.immoDarlehen) ? roh.immoDarlehen : [];
  const grundschulden = Array.isArray(roh?.grundschulden) ? roh.grundschulden : [];
  const paare = liesPfad(daten, `${P}.darlehenGrundschuld`);

  const kDarlehen = klassikObjektDarlehen(daten, i, im?.id);
  const kGs = klassikObjektGrundschulden(kDarlehen);
  const sicht = darlehenDesObjekts(darlehen, im?.id);
  const kDarlehenNeu = kDarlehen.filter((k) => !sicht.some((p) => gleichePosition(p.eintrag, k)));
  const gsSicht = grundschuldenDesObjekts(grundschulden, im?.id);
  const kGsNeu = klassikGrundschuldenOhneProGegenstueck(
    kGs,
    gsSicht.map((p) => p.eintrag),
    paare
  );

  const darlehenAlle = [...darlehen, ...kDarlehenNeu];
  const grundschuldenAlle = [...grundschulden, ...kGsNeu];
  const darlehenObjekt = [...sicht.map((e) => e.eintrag), ...kDarlehenNeu];
  const grundschuldenObjekt = [...gsSicht.map((e) => e.eintrag), ...kGsNeu];

  const summen = objektDarlehenSummen(darlehenObjekt);
  const aus = objektAuslauf(im, grundschuldenAlle);
  const frei = freieGrundschuld(im, darlehenAlle, grundschuldenAlle);
  const freiDetail = freieGrundschuldDetail(grundschuldenObjekt, [im], darlehenAlle);
  const abt2 = liesPfad(daten, `${P}.objektZusatz.${i}.abt2`) ?? {};
  const rechte = Array.isArray(abt2.rechte) ? abt2.rechte : [];
  const loans = liesPfad(daten, `${EP2_BESTAND}.${i}.loanListCapture.loanList`);
  const zuordnung = grundschuldZuordnung({
    loans: Array.isArray(loans) ? loans : [],
    objektIndex: i,
    grundschulden,
    paare: Array.isArray(paare) ? paare : []
  });

  return {
    nr: i + 1,
    im,
    adresse: [im?.str, im?.nr, im?.ort].filter(Boolean).join(' ') || `Immobilie ${i + 1}`,
    marktwert: im?.marktwert || null,
    kDarlehen,
    kDarlehenNeu,
    sicht,
    darlehenObjekt,
    gsSicht,
    kGsNeu,
    grundschuldenObjekt,
    darlehenAlle,
    grundschuldenAlle,
    summen,
    restschuld: summen.restschuld,
    rate: summen.rate,
    anzahlDarlehen: summen.anzahl,
    anzahlGs: gsSicht.length + kGsNeu.length,
    auslauf: aus,
    auslaufNom: aus.auslaufNom,
    auslaufKap: aus.auslaufKap,
    frei,
    freiDetail,
    abt2Zusatz: abt2,
    rechte,
    abt2: abt2Gesamtampel(rechte),
    zuordnung
  };
}

/** Gesamtzeile der Zusammenfassung (ImmoKreditAnalyse) — Summen über objektSicht(). */
export function objektSichtGesamt(zeilen) {
  return (Array.isArray(zeilen) ? zeilen : []).reduce(
    (a, z) => ({
      marktwert: a.marktwert + (Number(z.marktwert) || 0),
      restschuld: a.restschuld + (Number(z.restschuld) || 0),
      rate: a.rate + (Number(z.rate) || 0),
      frei: a.frei + (Number(z.frei) || 0),
      darlehen: a.darlehen + z.anzahlDarlehen,
      gs: a.gs + z.anzahlGs
    }),
    { marktwert: 0, restschuld: 0, rate: 0, frei: 0, darlehen: 0, gs: 0 }
  );
}
