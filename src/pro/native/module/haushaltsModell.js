// ─────────────────────────────────────────────────────────────────────────────
// Haushalte & Beteiligte — DATENSCHICHT (reine Funktionen, kein React).
//
// Nativ-Port von weitereHaushalte[]/hhDisplayName/getHaushalteBilanzData/
// atNettoMonat/atHatName/calcKindergeldHaushalt aus easybaufi-workflow.html.
//
// ── Datenhaltungs-Entscheidung (bewusst, dokumentiert) ──────────────────────
// Das Original hält Zusatzhaushalte in einem eigenen Array `weitereHaushalte`
// mit flacher Feld-Map (ID-Präfix hh2-at1-netto …), das über workflowState
// persistiert wird. Nativ ist das ÜBERFLÜSSIG: applicantData.households ist
// bereits ein EP2-Array. Deshalb gilt hier:
//
//   Haushalt 1        = households[0]            (AT1 = firstApplicant, AT2 = secondApplicant)
//   Haushalt 2..n     = households[1..]          (gleiche Struktur, gleiche Feldtiefe)
//   AT3 / AT4         = je EIGENER Haushalt, markiert über households[k].proHerkunft
//
// Damit entfallen hhBindPersistence/hhRestoreValues/setupCaseHaushalte
// ersatzlos (React-State = Quelle, Fall-Ladepfad setzt applicantData komplett),
// und die Feldtiefe der Zusatzhaushalte ist per Konstruktion identisch mit
// Haushalt 1 (antragstellerGruppen(basis) ist pfadgenerisch).
//
// `proHerkunft` ist bewusst ein Marker AM Haushalt und keine feste Index-
// Konvention: Löschen eines Haushalts darf die AT3/AT4-Zuordnung der
// Beteiligten nicht zerschießen.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge.js';
import { elterngeldListe as leseElterngeld } from '../einkommen-kalkulatoren/einkommenListen.js';
import { computeHaushaltBilanz, vereinigeBestandsObjekte } from '../../proAnalyseRechnen.js';
import {
  finanzierungsobjektAktivwert,
  vereinigteImmoDarlehen
} from '../bilanz-vollausbau/bilanzDatenquelle.js';
import {
  EK,
  calcKindergeldHaushalt as calcKgKern,
  istBeamtenKindergeld,
  kinderVollListe
} from '../einkommen-kalkulatoren/einkommenRechnen.js';
import {
  KG_AB3_HINWEIS,
  KG_LABEL_BEAMTER,
  KG_LABEL_STANDARD,
  midijobUeber,
  midijobUnter,
  minijobUeber
} from './texte.js';

export const HAUSHALTE = 'households';
export const P_ANALYSE = 'proAnalyse';

/** Marker am Haushalt: woher stammt er? */
export const HERKUNFT_MANUELL = 'manuell';
export const HERKUNFT_AT3 = 'at3';
export const HERKUNFT_AT4 = 'at4';

/** Ein leerer Haushalt in EP2-Form (AT2-Slot bleibt bewusst leer). */
export function leererHaushalt(herkunft = HERKUNFT_MANUELL) {
  return {
    proHerkunft: herkunft,
    applicants: { firstApplicant: { personData: { person: {} } } }
  };
}

export function haushalteListe(daten) {
  const h = liesPfad(daten, HAUSHALTE);

  return Array.isArray(h) ? h : [];
}

/** Pfad-Basis einer Antragsteller-Spalte. slot: 'first' | 'second'. */
export function atBasis(index, slot = 'first') {
  return `${HAUSHALTE}.${index}.applicants.${slot === 'second' ? 'secondApplicant' : 'firstApplicant'}`;
}

/** Ist die Spalte belegt? (atHatName-Pendant: Vor- ODER Nachname gesetzt) */
export function atHatName(daten, basis) {
  const v = String(liesPfad(daten, `${basis}.personData.person.firstName`) ?? '').trim();
  const n = String(liesPfad(daten, `${basis}.personData.person.lastName`) ?? '').trim();

  return !!(v || n);
}

/** Vollständiger Anzeigename einer Spalte, sonst Fallback (atP-Pendant). */
export function atAnzeigeName(daten, basis, fallback = '') {
  const v = String(liesPfad(daten, `${basis}.personData.person.firstName`) ?? '').trim();
  const n = String(liesPfad(daten, `${basis}.personData.person.lastName`) ?? '').trim();

  return `${v} ${n}`.trim() || fallback;
}

/**
 * Anzeigename eines Haushalts (hhDisplayName, Original Z. 2969):
 * bei zwei Namen „Name1 und Name2", sonst der vorhandene, sonst „– und –".
 */
export function hhAnzeigeName(daten, index) {
  const n1 = atAnzeigeName(daten, atBasis(index, 'first'));
  const n2 = atAnzeigeName(daten, atBasis(index, 'second'));
  if (n1 && n2) return `${n1} und ${n2}`;

  return n1 || n2 || '– und –';
}

// ── AT-Slots 1..4 ───────────────────────────────────────────────────────────
// 1 = Haushalt 1 / AT1, 2 = Haushalt 1 / AT2, 3+4 = je eigener Haushalt.

export function atSlotBasis(daten, slot) {
  const n = Number(slot);
  if (n === 1) return atBasis(0, 'first');
  if (n === 2) return atBasis(0, 'second');
  const marker = n === 3 ? HERKUNFT_AT3 : n === 4 ? HERKUNFT_AT4 : null;
  if (!marker) return null;
  const idx = haushalteListe(daten).findIndex((h) => h?.proHerkunft === marker);

  return idx >= 0 ? atBasis(idx, 'first') : null;
}

/** Existiert der Slot bereits als befüllte Spalte? */
export function atSlotBelegt(daten, slot) {
  const basis = atSlotBasis(daten, slot);

  return !!basis && atHatName(daten, basis);
}

/**
 * firmaBeteiligterFreierATSlot (Original Z. 11475) — EP2-Haushaltsregel:
 * 'at1'  (gemeinsame Haushaltsführung) → ausschließlich Slot 2
 * 'eigen'                              → Slot 3 oder 4
 * ohne Angabe                          → 2..4
 * 0 = kein freier Platz.
 * `belegtExtern` = bereits an Beteiligte vergebene Slots (über ALLE Spalten).
 */
export function freierATSlot(daten, belegtExtern, haushalt) {
  const belegt = new Set((belegtExtern ?? []).map(Number));
  const frei = (n) => !belegt.has(n) && !atSlotBelegt(daten, n);
  if (haushalt === 'at1') return frei(2) ? 2 : 0;
  if (haushalt === 'eigen') {
    for (let n = 3; n <= 4; n += 1) if (frei(n)) return n;

    return 0;
  }
  for (let m = 2; m <= 4; m += 1) if (frei(m)) return m;

  return 0;
}

/**
 * Legt bei Bedarf den Trägerhaushalt für AT3/AT4 an und liefert
 * { households, basis } — households nur setzen, wenn geändert.
 */
export function stelleAtSlotBereit(daten, slot) {
  const vorhanden = atSlotBasis(daten, slot);
  if (vorhanden) return { households: null, basis: vorhanden };
  const n = Number(slot);
  if (n !== 3 && n !== 4) return { households: null, basis: null };
  const liste = haushalteListe(daten);
  const neu = [...liste];
  if (neu.length === 0) neu.push(leererHaushalt(HERKUNFT_MANUELL));
  neu.push(leererHaushalt(n === 3 ? HERKUNFT_AT3 : HERKUNFT_AT4));

  return { households: neu, basis: atBasis(neu.length - 1, 'first') };
}

// ── Haushalte anlegen / entfernen ───────────────────────────────────────────

/** addAntragstellerHaushalt (Original Z. 3013) — liefert das neue Array. */
export function haushaltAnlegen(daten) {
  const liste = haushalteListe(daten);
  const neu = liste.length ? [...liste] : [{}];
  neu.push(leererHaushalt(HERKUNFT_MANUELL));

  return neu;
}

/**
 * removeHaushalt (Original Z. 3021) — Haushalt 1 (Index 0) ist NICHT löschbar.
 * Anders als im Original werden Nummern nicht eingefroren: die Identität der
 * AT3/AT4-Haushalte hängt am Marker proHerkunft, nicht am Index.
 */
export function haushaltEntfernen(daten, index) {
  const liste = haushalteListe(daten);
  if (index <= 0 || index >= liste.length) return liste;

  return liste.filter((_h, i) => i !== index);
}

// ── Einkommens-Normalisierung (atNettoMonat, Original Z. 2661) ──────────────
// Selbständige und Freiberufler erfassen ihr Netto als JAHRESWERT.

export const NETTO_JAHRESBASIS = ['SELBSTSTAENDIGER', 'FREIBERUFLER'];

export function beschaeftigungArt(daten, basis) {
  return String(liesPfad(daten, `${basis}.financialData.occupation.@type`) ?? '');
}

export function atNettoIstJahreswert(daten, basis) {
  return NETTO_JAHRESBASIS.includes(beschaeftigungArt(daten, basis));
}

/** Monats-Netto einer Spalte — EINZIGE Quelle für alle Haushaltsrechnungen. */
export function atNettoMonat(daten, basis) {
  const v = Number(liesPfad(daten, `${basis}.financialData.monthlyIncome`)) || 0;

  return atNettoIstJahreswert(daten, basis) ? v / 12 : v;
}

// ── Minijob / Midijob (Grenzen 2025, Original Z. 10646) ─────────────────────
export const MINIJOB_GRENZE = 556;
export const MIDIJOB_MAX = 2000;

/**
 * Beschäftigungsarten, die es im EP2-Katalog nicht als eigenen Wert gibt,
 * werden über proAnalyse.beschaeftigungZusatz[<basis>] geführt (Pro-Zusatz).
 */
export function beschaeftigungZusatz(daten, basis) {
  const liste = liesPfad(daten, `${P_ANALYSE}.beschaeftigungZusatz`);

  return (Array.isArray(liste) ? liste : []).find((e) => e?.spalte === basis) ?? null;
}

export function pruefeMiniMidi(netto, typ) {
  const f = (v) => Number(v || 0).toLocaleString('de-DE');
  if (typ === 'minijob' && netto > MINIJOB_GRENZE)
    return { warn: true, text: minijobUeber(f(netto), MINIJOB_GRENZE) };
  if (typ === 'midijob' && netto > MIDIJOB_MAX)
    return { warn: true, text: midijobUeber(f(netto), MIDIJOB_MAX) };
  if (typ === 'midijob' && netto <= MINIJOB_GRENZE)
    return { warn: true, text: midijobUnter(f(netto), MINIJOB_GRENZE) };

  return { warn: false, text: '' };
}

// ── Kindergeld / Familienzuschlag (Original Z. 11948–12005) ─────────────────
// EINE Rechenquelle für alle Ansichten. Martins Auftrag 30.07.: „bitte diesen
// abschnitt auch direkt mit der einen Kinderabfrage matchen" — die frühere
// eigene Rechnung hier lief mit KG_STANDARD = 250 € und einem EIGENEN
// Zusatzpfad (proAnalyse.kinderZusatz), während KindergeldBlock/
// haushaltsEinkommen mit 259 € (§ 66 EStG ab 01.01.2026) und
// proAnalyse.einkommen.kinderZusatz rechnen. Ergebnis war ein echter
// Rechenfehler (250 statt 259 € je Kind). Konstanten und Kern kommen jetzt
// ausschließlich aus einkommenRechnen.js.
export { KG_BEAMTER, KG_STANDARD } from '../einkommen-kalkulatoren/einkommenRechnen.js';

/** EINZIGER Schreib-/Lesepfad der Kinder-Zusatzangaben (wie KindergeldBlock). */
export const KINDER_ZUSATZ = `${EK}.kinderZusatz`;
/** Altpfade vor der Zusammenführung — nur noch lesend als Rückfall. */
export const KINDER_ZUSATZ_ALT = [`${P_ANALYSE}.kinderZusatz`, `${P_ANALYSE}.kindZusatz`];

/** Pfad des Zusatzfelds eines Kindes (Schreibziel der Checkboxen). */
export const kinderZusatzPfad = (index, feld) => `${KINDER_ZUSATZ}.${index}.${feld}`;

export function kinderListe(daten) {
  const k = liesPfad(daten, `${HAUSHALTE}.0.childCapture.children`);

  return Array.isArray(k) ? k : [];
}

/** Zusatzliste: neuer Pfad, sonst Altpfade (bestehende Fälle behalten ihre Flags). */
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
 * „wohnhaft" (Kind lebt im Haushalt) hat im EP2-Kindsatz kein Feld — der
 * Pro-Zusatz liegt index-parallel unter proAnalyse.einkommen.kinderZusatz.
 * Fehlt der Eintrag, gilt das Kind als im Haushalt wohnhaft (Regelfall).
 */
export function kindWohnhaft(daten, index) {
  const z = kinderZusatzListe(daten)[index]?.wohnhaft;

  return z === undefined || z === null || z === '' ? true : !!z;
}

/**
 * Zusammengeführte Kinderliste — identisch zu KindergeldBlock.jsx und
 * haushaltsEinkommen.js: EP2-Stammdaten + Pro-Zusatzflags. Default für
 * Kindergeld ist das EP2-Feld childBenefit, für wohnhaft „ja".
 */
export function kinderVoll(daten) {
  return kinderVollListe(kinderListe(daten), kinderZusatzListe(daten));
}

/**
 * Beschäftigung, die über Kindergeld vs. Familienzuschlag entscheidet:
 * die im Kindergeld-Block gewählte Beschäftigung des Berechtigten hat Vorrang,
 * sonst AT1 (EP2-Enum bzw. Pro-Zusatzart).
 */
export function kgBeschaeftigung(daten) {
  const gewaehlt = liesPfad(daten, `${EK}.kindergeld.beschaeftigung`);
  if (gewaehlt) return String(gewaehlt);
  const basis = atBasis(0, 'first');

  return String(beschaeftigungZusatz(daten, basis)?.art || beschaeftigungArt(daten, basis) || '');
}

/** Beamten-/Soldaten-Prüfung für den Familienzuschlag (isBeamter-Pendant). */
export function istBeamter(daten) {
  return istBeamtenKindergeld(kgBeschaeftigung(daten));
}

/**
 * calcKindergeldHaushalt: nur Kinder mit Kindergeld-Kennzeichen UND wohnhaft;
 * Rangfolge 1./2./ab 3. Kind. Bei Beamten/Soldaten greift der kindbezogene
 * Familienzuschlag § 40 BBesG, sonst Kindergeld § 66 EStG.
 *
 * Reiner Adapter: die Rangfolge- und Betragslogik liegt in
 * einkommenRechnen.calcKindergeldHaushalt() — dieselbe Funktion, die
 * KindergeldBlock.jsx und haushaltsEinkommen.js benutzen. Hier wird nur die
 * zusammengeführte Kinderliste beschafft und der Kinderindex durchgereicht
 * (die Anzeige verlinkt darüber die Checkbox-Zeile).
 */
export function calcKindergeldHaushalt(daten) {
  const roh = kinderVoll(daten);
  // Beamten-Gate durchreichen (Martin 04.08.: „Kindergeld scheint immer gleich
  // zu bleiben auch bei beamten") — steckt der Familienzuschlag bereits in den
  // Bezügen, liefert der Kern total 0 (bruttoTotal bleibt für die Anzeige).
  const ergebnis = calcKgKern(roh, kgBeschaeftigung(daten), {
    inBezuegenEnthalten: daten?.proAnalyse?.einkommen?.kindergeld?.inBezuegenEnthalten === true
  });
  const detail = ergebnis.detail.map((d) => ({
    ...d,
    hinweis: d.hinweis || (d.rang >= 3 && ergebnis.beamter ? KG_AB3_HINWEIS : ''),
    typ: d.typ || (ergebnis.beamter ? KG_LABEL_BEAMTER : KG_LABEL_STANDARD)
  }));

  return { ...ergebnis, detail };
}

/**
 * Elterngeld — delegiert an die EINE Lesestelle (einkommenListen: kanonisch
 * proAnalyse.einkommen.elterngeld, Altpfade proAnalyse.elterngeldEintraege
 * und proAnalyse.elterngeld als Rückfall).
 */
export function elterngeldListe(daten) {
  return leseElterngeld(daten);
}

export function elterngeldAnerkannt(daten) {
  return elterngeldListe(daten)
    .filter((e) => !!e?.bankAnerkannt)
    .reduce((s, e) => s + (Number(e?.betrag) || 0), 0);
}

// ── Bilanz-Datenschicht über ALLE Haushalte ─────────────────────────────────

/** Vermögens-/Verbindlichkeits-Arrays des Falls (liegen konsolidiert an Haushalt 1). */
export function bestandsDaten(daten) {
  const P = P_ANALYSE;
  const immobilien = vereinigeBestandsObjekte(
    liesPfad(
      daten,
      `${HAUSHALTE}.0.financialSituation.existingImmobilienCapture.existingImmobilien`
    ),
    liesPfad(daten, `${P}.objektZusatz`)
  );

  const immoDarlehen = vereinigteImmoDarlehen(daten, immobilien).liste;

  return {
    bankKonten: liesPfad(daten, `${P}.bankKonten`) ?? [],
    bausparVertraege: liesPfad(daten, `${P}.bausparVertraege`) ?? [],
    lvVertraege: liesPfad(daten, `${P}.lvVertraege`) ?? [],
    depotVermoegen: liesPfad(daten, `${P}.depotVermoegen`) ?? [],
    sachwertVermoegen: liesPfad(daten, `${P}.sachwertVermoegen`) ?? [],
    fahrzeuge: liesPfad(daten, `${P}.fahrzeuge`) ?? [],
    beteiligungen: liesPfad(daten, `${P}.beteiligungen`) ?? [],
    immobilien,
    // Wie die Vermögensbilanz: Pro + Klassik (Bestandsobjekte + Finanzierungs-
    // objekt), Dubletten raus — Martin 06.08.2026: „die darlehen werden nicht
    // automatisch in die Vermögensbilanz übernommen".
    immoDarlehen,
    // FO-Marktwert als Aktivposten, nur bei erfassten FO-Darlehen (sonst 0) —
    // Gegenstück zur FO-Restschuld in immoDarlehen (computeHaushaltBilanz).
    finanzierungsobjektWert: finanzierungsobjektAktivwert(daten, immoDarlehen),
    verbindlichkeiten: liesPfad(daten, `${P}.verbindlichkeiten`) ?? []
  };
}

/**
 * getHaushalteBilanzData (Original Z. 2471) — ein Eintrag je Haushalt:
 *   Haushalt 1 = volle Vermögens-/Verbindlichkeitslage + at1/at2-Netto
 *   Haushalt 2..n = NUR Einkommen (nurEinkommen:true)
 * AT3/AT4-Haushalte tragen den Zusatz „· ATn (eigener Haushalt)".
 */
export function getHaushalteBilanzData(daten) {
  const liste = haushalteListe(daten);
  const g = {
    ...bestandsDaten(daten),
    at1Netto: atNettoMonat(daten, atBasis(0, 'first')),
    at2Netto: atNettoMonat(daten, atBasis(0, 'second'))
  };
  const name1 = atAnzeigeName(daten, atBasis(0, 'first'));
  const ergebnis = [{ index: 1, name: name1 || 'Haushalt 1', basisIndex: 0, data: g }];

  liste.slice(1).forEach((h, i) => {
    const idx = i + 1;
    const netto1 = atNettoMonat(daten, atBasis(idx, 'first'));
    const netto2 = atNettoMonat(daten, atBasis(idx, 'second'));
    const eigen = h?.proHerkunft === HERKUNFT_AT3 || h?.proHerkunft === HERKUNFT_AT4;
    if (eigen) {
      const at = h.proHerkunft === HERKUNFT_AT3 ? 3 : 4;
      const nm = atAnzeigeName(daten, atBasis(idx, 'first'), `Antragsteller ${at}`);
      if (!atHatName(daten, atBasis(idx, 'first')) && !netto1) return;
      ergebnis.push({
        index: ergebnis.length + 1,
        name: `${nm} · AT${at} (eigener Haushalt)`,
        nurEinkommen: true,
        basisIndex: idx,
        data: { at1Netto: netto1, at2Netto: 0 }
      });

      return;
    }
    ergebnis.push({
      index: ergebnis.length + 1,
      name: hhAnzeigeName(daten, idx),
      nurEinkommen: true,
      basisIndex: idx,
      data: { at1Netto: netto1, at2Netto: netto2 }
    });
  });

  return ergebnis;
}

/**
 * computeHaushaltBilanz mit AT3/AT4-Einkommen (Original Z. 2518 zählt
 * at1..at4 zu den Einnahmen; proAnalyseRechnen.js summiert nur at1+at2).
 * Wrapper statt Eingriff in die bestehende Rechenschicht.
 */
export function computeHaushaltBilanzVoll(d) {
  const b = computeHaushaltBilanz(d);
  const extra = (Number(d?.at3Netto) || 0) + (Number(d?.at4Netto) || 0);
  if (!extra) return b;
  const einnahmen = b.einnahmen + extra;

  return { ...b, einnahmen, ueberschuss: einnahmen - b.schuldendienst };
}

/** Konsolidierung über alle Haushalte (renderGesamtTab, Original Z. 2569). */
export function konsolidiere(haushalte) {
  const T = {
    aktiva: {},
    passiva: {},
    aktivaTotal: 0,
    passivaTotal: 0,
    einnahmen: 0,
    schuldendienst: 0,
    mietSum: 0
  };
  haushalte.forEach((h) => {
    Object.keys(h.b.aktiva).forEach((k) => {
      T.aktiva[k] = (T.aktiva[k] || 0) + h.b.aktiva[k];
    });
    Object.keys(h.b.passiva).forEach((k) => {
      T.passiva[k] = (T.passiva[k] || 0) + h.b.passiva[k];
    });
    T.aktivaTotal += h.b.aktivaTotal;
    T.passivaTotal += h.b.passivaTotal;
    T.einnahmen += h.b.einnahmen;
    T.schuldendienst += h.b.schuldendienst;
    T.mietSum += h.b.mietSum;
  });
  T.reinvermoegen = T.aktivaTotal - T.passivaTotal;
  T.ekQuote = T.aktivaTotal > 0 ? (T.reinvermoegen / T.aktivaTotal) * 100 : 0;
  T.ueberschuss = T.einnahmen - T.schuldendienst;

  return T;
}

/** Fertige Haushaltsliste inkl. Bilanz je Haushalt + Konsolidierung. */
export function haushaltsBilanzen(daten) {
  const hh = getHaushalteBilanzData(daten).map((h) => ({
    ...h,
    b: computeHaushaltBilanzVoll(h.data)
  }));

  return { hh, T: konsolidiere(hh) };
}
