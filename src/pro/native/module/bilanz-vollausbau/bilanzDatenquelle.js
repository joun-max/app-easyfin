// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Einzige Lesestelle zwischen applicantData (EP2-Struktur)
// und der Rechenschicht. Bestandsobjekte kommen 1:1 aus dem EP2-Bestand des
// Antragstellers (keine Doppelerfassung), Pro-Zusatzdaten aus proAnalyse.*.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge.js';
import { vereinigeBestandsObjekte } from '../../proAnalyseRechnen.js';
import {
  getNebenbeschMonatsbetrag,
  kgOptionenAusDaten,
  kinderVollListe
} from '../einkommen-kalkulatoren/einkommenRechnen.js';
import {
  elterngeldListe,
  nebenbeschaeftigungenListe
} from '../einkommen-kalkulatoren/einkommenListen.js';
import {
  HERKUNFT_KLASSIK,
  HERKUNFT_PRO,
  betragAus,
  gleichePosition,
  klassikObjektDarlehen,
  klassikObjektGrundschulden,
  leseKlassikBilanz,
  vereinigePositionen
} from './klassikMatching.js';
import { klassikGrundschuldenOhneProGegenstueck } from './grundschuldZuordnung.js';
import {
  finanzierungsobjektAlsImmobilie,
  klassikFinanzierungsobjektDarlehen
} from './finanzierungsobjektSicherheiten.js';
import { FINANZIERUNGSOBJEKT_ID, FINANZIERUNGSOBJEKT_ZUSATZ } from './objektSicherheiten.js';
import {
  gebaeudeartAusEp2,
  pvSteuerEinordnung,
  solarEinnahmenAuswertung
} from './energieSolarRechnen.js';

export const P = 'proAnalyse';
export const AT1 = 'households.0.applicants.firstApplicant';
export const AT2 = 'households.0.applicants.secondApplicant';
export const EP2_BESTAND =
  'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';
export const EP2_KINDER = 'households.0.childCapture.children';
// EP2-Zielpfade der Ausgabenseite (Original-Feldmapping Z. 19632–19633)
export const EP2_AUSGABEN = 'households.0.financialSituation.ausgaben';

const liste = (daten, pfad) => {
  const v = liesPfad(daten, pfad);
  return Array.isArray(v) ? v : [];
};

/**
 * EINZIGER Pfad der Kinder-Zusatzangaben ({kindergeld, wohnhaft, erwartet,
 * termin}) — identisch zu KindergeldBlock.jsx und haushaltsEinkommen.js.
 * Martins Auftrag 30.07.: „kinder sind jetzt doppelt erfasst bzw. Dargestellt,
 * bitte logisch zusammenfassen" — es darf nur EINE Zusatzquelle geben.
 */
export const KINDER_ZUSATZ = `${'proAnalyse'}.einkommen.kinderZusatz`;
/** Altpfade, die vor der Zusammenführung geschrieben wurden (nur noch lesen). */
export const KINDER_ZUSATZ_ALT = ['proAnalyse.kinderZusatz', 'proAnalyse.kindZusatz'];

/** Kinder-Zusatzliste: neuer Pfad, sonst Altpfade (Reihenfolge = Vorrang). */
export function kinderZusatzListe(daten) {
  const neu = liesPfad(daten, KINDER_ZUSATZ);
  if (Array.isArray(neu) && neu.length) return neu;
  for (const alt of KINDER_ZUSATZ_ALT) {
    const v = liesPfad(daten, alt);
    if (Array.isArray(v) && v.length) return v;
  }
  return [];
}

/**
 * ALLE bestehenden Immobiliendarlehen des Falls: Pro-Erfassung
 * (proAnalyse.immoDarlehen) VEREINIGT mit den Klassik-Darlehen der
 * Bestandsobjekte (existingImmobilien[i].loanListCapture) und des
 * Finanzierungsobjekts (financeObject.loanListCapture, Immobilie-Reiter
 * „Sind Rechte in Abteilung III …").
 *
 * Martin 06.08.2026: „die darlehen werden nicht automatisch in die
 * Vermögensbilanz übernommen" — bis dahin rechnete die Bilanz nur die
 * Pro-Liste; Klassik-Darlehen erschienen zwar je Objekt (Sicherheiten-
 * Abschnitt), fehlten aber in Verbindlichkeiten und Kreditraten.
 *
 * Dubletten:
 *   · Pro ↔ Klassik nur innerhalb DESSELBEN Objekts (gleiche immoId) —
 *     dieselbe Regel wie im Objekt-Sicherheiten-Abschnitt.
 *   · Anschluss-Doppel: dasselbe Darlehen am Finanzierungsobjekt UND an einer
 *     Bestandsimmobilie erfasst → die objektzugeordnete Bestandserfassung
 *     führt, der FO-Eintrag fällt weg (gleichePosition, objektübergreifend).
 */
export function vereinigteImmoDarlehen(daten, immobilien) {
  const klassikBestand = (Array.isArray(immobilien) ? immobilien : []).flatMap((im, i) =>
    klassikObjektDarlehen(daten, i, im?.id)
  );
  const klassikFo = klassikFinanzierungsobjektDarlehen(daten).filter(
    (f) => !klassikBestand.some((b) => gleichePosition(b, f))
  );
  return vereinigePositionen(
    liste(daten, `${P}.immoDarlehen`),
    [...klassikBestand, ...klassikFo],
    (a, b) => String(a?.immoId ?? '') === String(b?.immoId ?? '') && gleichePosition(a, b)
  );
}

/**
 * Aktivwert des FINANZIERUNGSOBJEKTS (Martin 06.08.2026: „ziehe den
 * FO-Marktwert als Aktiva-Zeile nach // ja"): Der Marktwert zählt NUR, wenn in
 * der übergebenen (vereinigten) Darlehensliste bestehende FO-Darlehen stehen —
 * dann gehört das Objekt dem Kunden (Anschlussfinanzierung/Kapitalbeschaffung)
 * und Restschuld wie Wert gehören BEIDE in die Bilanz. Beim Kauf ohne
 * bestehende Darlehen bleibt das Objekt Gegenstand des laufenden Vorgangs und
 * zählt nicht (der Marktwert-Rückfall wäre dort der Kaufpreis).
 */
export function finanzierungsobjektAktivwert(daten, immoDarlehenListe) {
  const hatDarlehen = (Array.isArray(immoDarlehenListe) ? immoDarlehenListe : []).some(
    (x) => String(x?.immoId ?? '') === FINANZIERUNGSOBJEKT_ID
  );
  if (!hatDarlehen) return 0;
  return Number(finanzierungsobjektAlsImmobilie(daten)?.marktwert) || 0;
}

/**
 * Liest alle für berechneBilanzVoll() nötigen Werte aus applicantData.
 *
 * ── KLASSIK ↔ PRO (Martins Auftrag 30.07.) ─────────────────────────────────
 * Zusätzlich zu den Pro-Listen (proAnalyse.*) werden die Positionen der
 * klassischen Erfassung (households.0.financialSituation.*) gelesen und mit
 * ihnen VEREINIGT — je Fall, lesend, ohne Datenumzug (klassikMatching.js).
 *
 * Ergebnisstruktur bewusst zweigleisig:
 *   `<liste>`         = NUR Pro-Positionen → Schreibpfade bleiben unverändert
 *                       (BilanzVollausbau.neuePosition() hängt an diese Arrays
 *                       an; eine Klassik-Position darin würde beim nächsten „+"
 *                       nach proAnalyse.* kopiert werden — genau das nicht!)
 *   `vereint.<liste>` = Pro + Klassik, dedupliziert → Rechengrundlage
 *   `klassik.*`       = die normalisierten Klassik-Positionen für die Anzeige
 */
/**
 * Vergleich für reine Betragspositionen: gleicher (positiver) Betrag auf den
 * Cent, und der Pro-Eintrag hat noch keine Klassik-Position aufgenommen.
 */
export function gleicherBetrag(pro, klassikPos) {
  if (pro?.auchKlassik) return false;
  const a = betragAus(pro?.betrag);
  const b = betragAus(klassikPos?.betrag);

  return a > 0 && b > 0 && Math.abs(a - b) < 0.005;
}

/**
 * Nebenbeschäftigung Pro ↔ Klassik-Nebeneinkunft: gleicher (positiver)
 * Monatsbetrag auf den Cent, Pro-Eintrag hat noch keine Klassik-Position
 * aufgenommen. Die Klassik führt nur amountMonthly — ohne diesen Abgleich zählte
 * eine im Einkommensbereich erfasste Tätigkeit neben ihrer Klassik-Zeile doppelt.
 */
export function gleicherNebenbeschBetrag(pro, klassikPos) {
  if (pro?.auchKlassik) return false;
  const a = getNebenbeschMonatsbetrag(pro);
  const b = betragAus(klassikPos?.betrag);

  return a > 0 && b > 0 && Math.abs(a - b) < 0.005;
}

/**
 * Die Klassik führt „andere Versicherungsausgaben" und „andere Ausgaben" als
 * EIN Summenfeld (leseKlassikBilanz macht daraus genau eine Position); die
 * Pro-Liste ist itemisiert (z. B. je Police aus „Aus Verträgen übernehmen").
 * Deshalb: Summe aller Pro-Beträge == Klassik-Summe → die Klassik-Position ist
 * die Zusammenfassung der Pro-Einträge und entfällt (alle Pro-Einträge werden
 * als auchKlassik markiert). Sonst Rückfall auf den 1:1-Vergleich je Betrag.
 * (Review 30.09.2026: Klassik 150 € + Pro [100 €, 50 €] zählte 300 €.)
 */
export function vereinigeSummenfeld(pro, klassik) {
  const proListe = Array.isArray(pro) ? pro : [];
  const klassikListe = Array.isArray(klassik) ? klassik : [];
  const klassikSumme = klassikListe.reduce((s, k) => s + betragAus(k?.betrag), 0);
  const proSumme = proListe.reduce((s, x) => s + betragAus(x?.betrag), 0);
  if (proListe.length > 1 && klassikListe.length === 1 && klassikSumme > 0) {
    if (Math.abs(proSumme - klassikSumme) < 0.005) {
      const k = klassikListe[0];

      return {
        liste: proListe.map((x, index) => ({
          ...x,
          herkunft: x?.herkunft ?? HERKUNFT_PRO,
          proIndex: index,
          auchKlassik: true,
          klassikPfad: x?.klassikPfad ?? k?.klassikPfad,
          klassikBlock: x?.klassikBlock ?? k?.klassikBlock
        })),
        dubletten: 1
      };
    }
  }

  return vereinigePositionen(proListe, klassikListe, gleicherBetrag);
}

/**
 * Vorgaben der Solaranlagen-Einordnung je Objekt (immoId → Gebäudeart,
 * Wohn-/Gewerbeeinheiten), gelesen aus der Immobilie: EP2-Objektart
 * (immobilie.typ['@type']) und Einheiten (typ.noOfResiUnitsInProperty /
 * noOfCommUnitsInProperty), Pro-Zusatz (wohneinheitenAnzahl /
 * gewerbeeinheitenAnzahl) hat Vorrang. Ids wie vereinigeBestandsObjekte
 * (`ep2-<i>`) bzw. FINANZIERUNGSOBJEKT_ID. Nur lesend.
 */
export function solarObjektInfo(daten) {
  const zahlOderLeer = (...werte) => {
    const w = werte.find((x) => x !== undefined && x !== null && String(x).trim() !== '');

    return w === undefined ? undefined : Number(w) || 0;
  };
  const info = (immobilie, zusatz) => {
    const typ = immobilie?.typ ?? {};

    return {
      gebaeudeart: gebaeudeartAusEp2(typ?.['@type']) || undefined,
      wohneinheiten: zahlOderLeer(zusatz?.wohneinheitenAnzahl, typ?.noOfResiUnitsInProperty),
      gewerbeeinheiten: zahlOderLeer(zusatz?.gewerbeeinheitenAnzahl, typ?.noOfCommUnitsInProperty)
    };
  };
  const zusatzListe = liesPfad(daten, `${P}.objektZusatz`);
  const raus = {};
  liste(daten, EP2_BESTAND).forEach((e, i) => {
    const z = (Array.isArray(zusatzListe) ? zusatzListe[i] : zusatzListe?.[i]) ?? {};
    raus[`ep2-${i}`] = info(e?.immobilie ?? e, z);
  });
  raus[FINANZIERUNGSOBJEKT_ID] = info(
    liesPfad(daten, 'financeObject.immobilie'),
    liesPfad(daten, FINANZIERUNGSOBJEKT_ZUSATZ) ?? {}
  );

  return raus;
}

/**
 * PV-Einnahmen direkt aus applicantData (Einspeisevergütung bzw. Gewerbe) —
 * für Dokumente/Exporte, die nicht die ganze Bilanz rechnen (Selbstauskunft).
 * Dieselbe Rechnung wie berechneBilanzVoll (energieSolarBilanz).
 */
export function pvEinnahmenAusDaten(daten) {
  const anlagen = liste(daten, `${P}.solaranlagen`);
  const einordnung = pvSteuerEinordnung(anlagen, { objektInfo: solarObjektInfo(daten) });

  return solarEinnahmenAuswertung(anlagen, einordnung);
}

export function leseBilanzDaten(daten) {
  const immobilien = vereinigeBestandsObjekte(
    liesPfad(daten, EP2_BESTAND),
    liesPfad(daten, `${P}.objektZusatz`)
  );
  // Zusätzlich in der Pro-Analyse erfasste Objekte (z. B. Wunschobjekt zur
  // Gegenrechnung) — nur wenn ausdrücklich angelegt.
  const extraObjekte = liste(daten, `${P}.immobilienExtra`);
  const klassik = leseKlassikBilanz(daten);

  // ── Vereinigung je Positionsart (EP2/Klassik-Wert führend bei Dubletten) ──
  const vereine = (proKey, klassikListe) =>
    vereinigePositionen(liste(daten, `${P}.${proKey}`), klassikListe);
  const bank = vereine('bankKonten', klassik.bankKonten);
  const bauspar = vereine('bausparVertraege', klassik.bausparVertraege);
  const lv = vereine('lvVertraege', klassik.lvVertraege);
  const depot = vereine('depotVermoegen', klassik.depotVermoegen);
  const sachwerte = vereine('sachwertVermoegen', klassik.sachwertVermoegen);
  const verb = vereine('verbindlichkeiten', klassik.verbindlichkeiten);
  // Nebenbeschäftigungen: EINE Lesestelle (einkommenListen — kanonisch
  // proAnalyse.einkommen.nebenbeschaeftigungen, Altpfad proAnalyse.
  // nebenbeschaeftigungen als Rückfall). Klassik-Nebeneinkünfte kennen nur den
  // Monatsbetrag → gleicher Monatsbetrag = dieselbe Tätigkeit (wie Unterhalt).
  const nebenbeschPro = nebenbeschaeftigungenListe(daten);
  const nebenbesch = vereinigePositionen(
    nebenbeschPro,
    klassik.nebenbeschaeftigungen,
    gleicherNebenbeschBetrag
  );
  // Reine BETRAGSPOSITIONEN (Unterhalt, andere Versicherungen, andere
  // Ausgaben): Die Klassik kennt dort nur den Betrag, kein Darlehensmerkmal —
  // gleichePosition() fand deshalb nie eine Dublette, und eine in Pro mit
  // Empfänger nachgetragene Verpflichtung zählte doppelt (Fall 102398:
  // Unterhalt 800 € → 1.600 €; Martin 30.09.2026). Gleicher Betrag = dieselbe
  // Position; ein Pro-Eintrag nimmt höchstens EINE Klassik-Position auf
  // (auchKlassik), damit zwei gleich hohe Klassik-Beträge nicht beide in
  // einem Pro-Eintrag verschwinden.
  const unterhalt = vereinigePositionen(
    liste(daten, `${P}.ausgaben.unterhaltsverpflichtungen`),
    klassik.unterhaltsverpflichtungen,
    gleicherBetrag
  );
  const sonstVers = vereinigeSummenfeld(
    liste(daten, `${P}.ausgaben.sonstigeVersicherungen`),
    klassik.sonstigeVersicherungen
  );
  const andereAusg = vereinigeSummenfeld(
    liste(daten, `${P}.ausgaben.andereAusgaben`),
    klassik.andereAusgaben
  );
  // Immobiliendarlehen: Pro + Klassik (Bestandsobjekte + Finanzierungsobjekt).
  const immoDarl = vereinigteImmoDarlehen(daten, immobilien);
  // Objektkopf des Finanzierungsobjekts (Marktwert/Miete + Herkunft) — die
  // Rechenschicht zählt den Marktwert nur bei erfassten FO-Darlehen.
  const finanzierungsobjekt = finanzierungsobjektAlsImmobilie(daten);

  // Einzelbeträge: Pro-Eingabe hat Vorrang, sonst greift der Klassik-Wert.
  const mietProRoh = liesPfad(daten, `${P}.ausgaben.summeMietausgaben`);
  const mietProGesetzt = mietProRoh !== undefined && String(mietProRoh).trim() !== '';
  const pkvProRoh = liesPfad(daten, `${P}.ausgaben.privateKrankenversicherung`);
  const pkvProGesetzt = pkvProRoh !== undefined && String(pkvProRoh).trim() !== '';

  const dublettenGesamt =
    bank.dubletten +
    bauspar.dubletten +
    lv.dubletten +
    depot.dubletten +
    sachwerte.dubletten +
    verb.dubletten +
    nebenbesch.dubletten +
    unterhalt.dubletten +
    sonstVers.dubletten +
    andereAusg.dubletten +
    immoDarl.dubletten;

  // ── Kinder: EINE Zusatzquelle (proAnalyse.einkommen.kinderZusatz) ─────────
  // KindergeldBlock/haushaltsEinkommen schreiben dorthin; die früheren Pfade
  // proAnalyse.kinderZusatz und proAnalyse.kindZusatz werden nur noch als
  // Altdaten-Rückfall gelesen, damit bestehende Fälle ihr „wohnhaft"-Kennzeichen
  // nicht verlieren.
  const zusatzRoh = kinderZusatzListe(daten);
  const kinder = kinderVollListe(liste(daten, EP2_KINDER), zusatzRoh).map((k) => ({
    ...k,
    // beide Feldnamen belegen: bilanzRechnenVoll prüft childBenefit ODER
    // kindergeld — nach dem Abwählen im Pro-Block darf es nicht weiterzählen.
    childBenefit: k.kindergeld
  }));

  // ── Grundschulden: Pro-Erfassung + aus Klassik-Darlehen ABGELEITETE ───────
  // Martin 04.08.2026: „die Vollstreckungsanalyse scheint nicht aktiv zu sein?
  // woran liegt es?" — der Button hängt an der Grundschuldliste; ein Fall,
  // dessen Grundschuld nur am KLASSIK-Darlehen hängt (Felder mortgage /
  // primaryDebtType), lieferte in proAnalyse.grundschulden nichts.
  // Die Ableitung existiert objektweise bereits
  // (klassikMatching.grundschuldAusKlassikDarlehen, Kennzeichen
  // `zinsAngenommen` + GS_ZINS_ANNAHME) und wird hier über ALLE Bestandsobjekte
  // vereinigt — dieselbe Logik wie im Objekt-Sicherheiten-Abschnitt.
  // NUR LESEND: der Schreibpfad proAnalyse.grundschulden bleibt unverändert,
  // die abgeleiteten Einträge tragen nurLesen: true.
  const grundschuldenPro = liste(daten, `${P}.grundschulden`);
  // Grundschuld EINMAL (Martin 30.09.2026): je Objekt gegen das Pro-Register
  // inkl. Verknüpfungen filtern (grundschuldZuordnung.js).
  const paareGs = liste(daten, `${P}.darlehenGrundschuld`);
  const grundschuldenKlassik = immobilien.flatMap((im, i) =>
    klassikGrundschuldenOhneProGegenstueck(
      klassikObjektGrundschulden(klassikObjektDarlehen(daten, i, im?.id)),
      grundschuldenPro.filter((p) => String(p?.immoId ?? '') === String(im?.id ?? '')),
      paareGs
    )
  );
  const grundschuldenVereint = [...grundschuldenPro, ...grundschuldenKlassik];

  // Kindergeld-Optionen (Beschäftigung des BERECHTIGTEN + Beamten-Gate) —
  // EINE Leseregel aus einkommenRechnen.kgOptionenAusDaten().
  const kgOpt = kgOptionenAusDaten(daten);

  return {
    immobilien: [...immobilien, ...extraObjekte],
    finanzierungsobjekt,
    klassik,
    dubletten: dublettenGesamt,
    vereint: {
      grundschulden: grundschuldenVereint,
      immoDarlehen: immoDarl.liste,
      bankKonten: bank.liste,
      bausparVertraege: bauspar.liste,
      lvVertraege: lv.liste,
      depotVermoegen: depot.liste,
      sachwertVermoegen: sachwerte.liste,
      verbindlichkeiten: verb.liste,
      nebenbeschaeftigungen: nebenbesch.liste,
      unterhaltsverpflichtungen: unterhalt.liste,
      sonstigeVersicherungen: sonstVers.liste,
      andereAusgaben: andereAusg.liste
    },
    // Klassik-Einnahmearten ohne Pro-Gegenstück (Zusatzrente, Ehegattenunterhalt,
    // variables Einkommen, andere Einnahmen) — additive Einnahmenzeilen.
    klassikEinnahmen: klassik.einnahmen,
    mietausgabenHerkunft: mietProGesetzt
      ? HERKUNFT_PRO
      : klassik.mietausgaben
        ? HERKUNFT_KLASSIK
        : null,
    mietausgabenEntfaellt: !mietProGesetzt && !!klassik.mietausgaben?.entfaelltMitFinanzierung,
    pkvHerkunft: pkvProGesetzt ? HERKUNFT_PRO : klassik.pkv ? HERKUNFT_KLASSIK : null,
    bankKonten: liste(daten, `${P}.bankKonten`),
    bausparVertraege: liste(daten, `${P}.bausparVertraege`),
    lvVertraege: liste(daten, `${P}.lvVertraege`),
    depotVermoegen: liste(daten, `${P}.depotVermoegen`),
    sachwertVermoegen: liste(daten, `${P}.sachwertVermoegen`),
    fahrzeuge: liste(daten, `${P}.fahrzeuge`),
    beteiligungen: liste(daten, `${P}.beteiligungen`),
    immoDarlehen: liste(daten, `${P}.immoDarlehen`),
    verbindlichkeiten: liste(daten, `${P}.verbindlichkeiten`),
    grundschulden: liste(daten, `${P}.grundschulden`),
    darlehenGrundschuld: liste(daten, `${P}.darlehenGrundschuld`),
    mietAbtretungen: liste(daten, `${P}.mietAbtretungen`),
    kontoVerpfaendungen: liste(daten, `${P}.kontoVerpfaendungen`),
    energieVertraege: liste(daten, `${P}.energieVertraege`),
    // Schalter „bereits in Lebenshaltungskosten enthalten — nicht zusätzlich
    // ansetzen" für die Strom-/Gas-Abschläge (Martin 30.09.2026).
    energieInLebenshaltungEnthalten:
      liesPfad(daten, `${P}.ausgaben.energieInLebenshaltungEnthalten`) === true,
    // Solaranlagen / Photovoltaik — eigene Liste seit 30.09.2026 („den Reiter
    // Solaranlage bitte herauslösen"); Vorgaben je Objekt für § 3 Nr. 72 EStG.
    solaranlagen: liste(daten, `${P}.solaranlagen`),
    solarObjektInfo: solarObjektInfo(daten),
    psd2Vertraege: liste(daten, `${P}.psd2Vertraege`),
    verbraucherVertraege: liste(daten, `${P}.verbraucherVertraege`),
    // Kanonische Listen inkl. Altpfad-Rückfall (einkommenListen.js).
    nebenbeschaeftigungen: nebenbeschPro,
    elterngeldEintraege: elterngeldListe(daten),
    unterhaltsverpflichtungen: liste(daten, `${P}.ausgaben.unterhaltsverpflichtungen`),
    sonstigeVersicherungen: liste(daten, `${P}.ausgaben.sonstigeVersicherungen`),
    andereAusgaben: liste(daten, `${P}.ausgaben.andereAusgaben`),
    // Rohwert des Pro-Eingabefelds (AusgabenSpalte zeigt ihn unverändert an).
    mietausgabenPro: mietProRoh,
    pkvBeitragPro: pkvProRoh,
    // Rechenwerte: Pro-Eingabe führend, sonst Klassik-Erfassung.
    mietausgaben: mietProGesetzt ? mietProRoh : (klassik.mietausgaben?.betrag ?? undefined),
    pkvBeitrag: pkvProGesetzt ? pkvProRoh : (klassik.pkv?.betrag ?? undefined),
    lebenshaltung: liesPfad(daten, `${P}.lebenshaltung`),
    kinder,
    kindZusatz: zusatzRoh,
    // Beschäftigung des Kindergeldberechtigten (nicht AT1!) + Beamten-Gate:
    // bilanzRechnenVoll rechnete bisher mit at1Art — die Auswahl im
    // KindergeldBlock blieb dadurch ohne Wirkung (Martin 04.08.: „Kindergeld
    // scheint immer gleich zu bleiben auch bei beamten"). Fällt die Angabe,
    // bleibt at1Art der Rückfall (Bestandsverhalten).
    kgBeschaeftigung: kgOpt.beschaeftigung,
    kgInBezuegenEnthalten: kgOpt.inBezuegenEnthalten,
    at1NettoRoh: liesPfad(daten, `${AT1}.financialData.monthlyIncome`),
    at2NettoRoh: liesPfad(daten, `${AT2}.financialData.monthlyIncome`),
    at1Art: liesPfad(daten, `${AT1}.financialData.occupation.@type`),
    at2Art: liesPfad(daten, `${AT2}.financialData.occupation.@type`),
    // istNeuerFall(): ohne jede erfasste Kernangabe bleibt die LHK-Pauschale 0.
    // Klassik zählt mit — ein Fall mit Klassik-Vermögen ist NICHT „neu".
    neuerFall:
      !liesPfad(daten, `${AT1}.financialData.monthlyIncome`) &&
      bank.liste.length === 0 &&
      immobilien.length === 0
  };
}

/** Anzeigename eines Antragstellers (Fallback „Antragsteller 1/2"). */
export function atName(daten, basis, fallback) {
  const n = [
    liesPfad(daten, `${basis}.personData.person.firstName`),
    liesPfad(daten, `${basis}.personData.person.lastName`)
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
  return n || fallback;
}

/** Objekt-Optionen für Selects („Straße Nr., Ort (Immobilie n)"). */
export function immoOptionen(immobilien) {
  return (immobilien || []).map((im, i) => ({
    wert: im?.id ?? `immo-${i + 1}`,
    label:
      [[im?.str, im?.nr].filter(Boolean).join(' '), im?.ort].filter(Boolean).join(', ') ||
      `Immobilie ${i + 1}`
  }));
}

/**
 * Gläubiger-Vorschlagsliste (getGlaeubigerOptionen, Original Z. 20623–20629):
 * dedupliziert und deutsch sortiert aus Darlehensgebern, Grundschuld-Gläubigern
 * und Bank-Refinanzierungen.
 */
export function glaeubigerOptionen(d) {
  const namen = [
    ...(d.immoDarlehen || []).map((x) => x?.geber),
    ...(d.grundschulden || []).map((x) => x?.glaeubigerName),
    ...(d.bankRefinanzierungen || []).map((x) => x?.bankName)
  ]
    .map((s) => String(s ?? '').trim())
    .filter(Boolean);
  return [...new Set(namen)].sort((a, b) => a.localeCompare(b, 'de'));
}
