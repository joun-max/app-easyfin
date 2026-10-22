// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Master-Recalc der Vermögensbilanz (Port von
// bilanzUpdateAlles() + bilanzUpdateEinkommen(), easybaufi-workflow.html
// Z. 10649–11061). Reine Funktionen ohne State/DOM — Eingabe ist der aus
// applicantData gelesene Datensatz, Ausgabe ein vollständiges Kennzahlobjekt.
//
// Gegenüber computeHaushaltBilanz() (proAnalyseRechnen.js) geschlossene Lücken:
//   · freier Beleihungsraum je Objekt (freieGrundschuldGesamt) — seit 11.08.2026
//     NACHRICHTLICH neben der Bilanz, nicht mehr im Vermögen (s. u.)
//   · Ausgabenseite (Kreditraten, Energie, PSD2, LV, Bauspar, LHK, weitere)
//   · Einnahmen: Kindergeld/Familienzuschlag, Elterngeld, Nebenbeschäftigung
//   · Intervall-Normalisierung der Verbindlichkeitsraten
//   · Jahres-Netto Selbständige/Freiberufler ÷ 12
//   · Bestand/Wunsch-Filter für Immobiliendarlehen
// ─────────────────────────────────────────────────────────────────────────────
import {
  KG_BEAMTEN_ARTEN,
  KG_BEAMTER,
  KG_LABEL_BEAMTER,
  KG_LABEL_STANDARD,
  KG_STANDARD,
  LHK,
  MIDIJOB_MAX,
  MINIJOB_GRENZE,
  NETTO_JAHRESBASIS
} from './bilanzKonstanten.js';
import { FINANZIERUNGSOBJEKT_ID } from './objektSicherheiten.js';
import { getNebenbeschAnrechenbar } from '../einkommen-kalkulatoren/einkommenRechnen.js';
import { energieSolarBilanz } from './energieSolarRechnen.js';

export const zahl = (v) => Number(v) || 0;
export const summe = (arr, key) =>
  Array.isArray(arr) ? arr.reduce((s, x) => s + zahl(x?.[key]), 0) : 0;

/**
 * Fahrzeuge, die als Vermögen zählen (Martin 01.10.2026, Fall 102398: Ferrari
 * ist Betriebsvermögen der FS Vermögensverwaltung GmbH, sein Wert steckt im
 * Substanzwert der Beteiligung). `alsVermoegen: false` nimmt das Fahrzeug aus
 * jeder Vermögenssumme, fehlt das Feld, zählt es wie bisher.
 */
export const fahrzeugeAlsVermoegen = (arr) =>
  Array.isArray(arr) ? arr.filter((f) => f?.alsVermoegen !== false) : [];

export const euroF = (n) =>
  zahl(n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
export const euroK = (n) => Math.round(zahl(n)).toLocaleString('de-DE') + ' €';

// ── Beschäftigungsart normalisieren ─────────────────────────────────────────
// EP2 liefert Großschreibung (ANGESTELLTER, FREIBERUFLER …), das Original
// arbeitet mit Kleinschreibung (angestellt, freiberufler …). Beide Formen
// werden auf die Original-Schlüssel abgebildet.
const EP2_BESCHAEFT = {
  ANGESTELLTER: 'angestellt',
  ARBEITER: 'arbeiter',
  BEAMTER: 'beamter',
  SOLDAT: 'soldat',
  SELBSTSTAENDIGER: 'selbststaendig',
  FREIBERUFLER: 'freiberufler',
  RENTNER: 'rentner',
  HAUSFRAU: 'hausfrau',
  ARBEITSLOSER: 'arbeitslos',
  STUDENT: 'student',
  AUSZUBILDENDER: 'azubi',
  MINIJOB: 'minijob',
  MIDIJOB: 'midijob'
};
export function beschaeftigungsArt(rohwert) {
  const v = String(rohwert ?? '').trim();
  if (!v) return '';
  return EP2_BESCHAEFT[v.toUpperCase()] ?? v.toLowerCase();
}

// ── atNettoIstJahreswert / atNettoMonat (Original Z. 2659–2668) ─────────────
// Für Freiberufler/Selbstständige gilt das Nettofeld als JAHRES-Netto und
// fließt mit ÷ 12 in jede Haushaltsrechnung ein.
export const nettoIstJahreswert = (art) => NETTO_JAHRESBASIS.includes(beschaeftigungsArt(art));

export function nettoMonat(rohNetto, art) {
  const v = zahl(rohNetto);
  return nettoIstJahreswert(art) ? v / 12 : v;
}

// Einheit + Hinweistext für die UI (atNettoBasisUiUpdate, Z. 2670–2688)
export function nettoBasisHinweis(rohNetto, art) {
  const jahres = nettoIstJahreswert(art);
  const v = zahl(rohNetto);
  if (!jahres) return { einheit: '€', hinweis: '', titel: 'Monats-Netto' };
  return {
    einheit: '€ p.a.',
    titel:
      'Jahres-Netto (Selbständige/Freiberufler) — fließt mit ÷ 12 in die Haushaltsrechnung ein',
    hinweis:
      v > 0
        ? `Jahres-Netto erkannt → in der Haushaltsrechnung: ${Math.round(v / 12).toLocaleString('de-DE')} €/Monat`
        : 'Bitte Jahres-Netto eingeben (Selbständige) — Umrechnung auf Monat erfolgt automatisch.'
  };
}

// ── checkMiniMidi (Original Z. 10671–10684) ─────────────────────────────────
export function checkMiniMidi(netto, artRoh) {
  const typ = beschaeftigungsArt(artRoh);
  const n = zahl(netto);
  const f = n.toLocaleString('de-DE');
  if (typ === 'minijob' && n > MINIJOB_GRENZE)
    return {
      warn: true,
      msg: `⚠ Eingetragen: ${f} € – übersteigt Minijob-Grenze (${MINIJOB_GRENZE} €). Bitte Midijob wählen!`
    };
  if (typ === 'midijob' && n > MIDIJOB_MAX)
    return {
      warn: true,
      msg: `⚠ Eingetragen: ${f} € – übersteigt Midijob-Grenze (${MIDIJOB_MAX} €). Bitte Angestellt wählen!`
    };
  if (typ === 'midijob' && n <= MINIJOB_GRENZE)
    return {
      warn: true,
      msg: `⚠ Eingetragen: ${f} € – liegt im Minijob-Bereich (≤${MINIJOB_GRENZE} €). Bitte Minijob wählen!`
    };
  return { warn: false, msg: '' };
}

// ── isBeamter / calcKindergeldHaushalt (Original Z. 11968–12004) ────────────
export const istBeamter = (artRoh) => KG_BEAMTEN_ARTEN.includes(beschaeftigungsArt(artRoh));

/**
 * @param kinder  EP2-Kinder (households.0.childCapture.children) mit
 *                {name, dateOfBirth, childBenefit} — childBenefit = Kindergeld.
 * @param zusatz  proAnalyse.kindZusatz — index-parallel {wohnhaft:boolean}.
 *                Fehlt der Eintrag, gilt das Kind als im Haushalt wohnhaft
 *                (EP2 kennt kein Wohnhaft-Flag).
 * @param artAT1  Beschäftigungsart des KINDERGELDBERECHTIGTEN (bestimmt
 *                Kindergeld vs. Familienzuschlag); Rückfall auf AT1.
 * @param optionen {inBezuegenEnthalten} — Beamten-Gate: der Familienzuschlag
 *                steckt bereits in den Bezügen (§ 40 BBesG) und wird dann NICHT
 *                zusätzlich als Einnahme angesetzt (Martin 04.08.2026:
 *                „Kindergeld scheint immer gleich zu bleiben auch bei beamten,
 *                dass ist ein fehler"). `bruttoTotal` bleibt der rechnerische
 *                Betrag, `total` ist der angesetzte — identische Semantik wie
 *                einkommenRechnen.calcKindergeldHaushalt().
 */
export function calcKindergeldHaushalt(kinder, zusatz, artAT1, optionen = {}) {
  const liste = Array.isArray(kinder) ? kinder : [];
  const zus = Array.isArray(zusatz) ? zusatz : [];
  const berechtigte = liste.filter((k, i) => {
    const kg = k?.childBenefit === true || k?.childBenefit === 'true' || k?.kindergeld === true;
    const wohnhaft = zus[i]?.wohnhaft !== false;
    return kg && wohnhaft;
  });
  const beamter = istBeamter(artAT1);
  let total = 0;
  const detail = [];
  berechtigte.forEach((k, idx) => {
    const rang = idx + 1; // 1. Kind, 2. Kind, …
    let betrag;
    let typ;
    let hinweis = '';
    if (beamter) {
      if (rang === 1) betrag = KG_BEAMTER.kind1;
      else if (rang === 2) betrag = KG_BEAMTER.kind2;
      else betrag = KG_BEAMTER.kindAb3;
      typ = KG_LABEL_BEAMTER;
      hinweis = rang >= 3 ? 'Erhöhter Anteil ab 3. Kind' : '';
    } else {
      betrag = KG_STANDARD;
      typ = KG_LABEL_STANDARD;
    }
    detail.push({ ...k, rang, betrag, typ, hinweis });
    total += betrag;
  });
  const inBezuegenEnthalten = optionen?.inBezuegenEnthalten === true;
  return {
    detail,
    bruttoTotal: total,
    total: inBezuegenEnthalten ? 0 : total,
    beamter,
    inBezuegenEnthalten,
    anzahl: berechtigte.length
  };
}

// ── Bestands-/Wunsch-Filter für Immobiliendarlehen (Original Z. 22161–22172) ─
// Wunschimmobilien-Darlehen bleiben bewusst außen vor — sie sind Gegenstand
// des laufenden Vermittlungsvorgangs.
const bestandsIds = (immobilien) =>
  (Array.isArray(immobilien) ? immobilien : [])
    .filter((i) => i?.typ === 'bestand')
    .map((i) => String(i?.id));

export function getBestandsImmoDarlehenSumme(immoDarlehen, immobilien) {
  const ids = bestandsIds(immobilien);
  return summe(
    (immoDarlehen || []).filter((d) => ids.includes(String(d?.immoId))),
    'restschuldAktuell'
  );
}
export function getBestandsImmoRatenSumme(immoDarlehen, immobilien) {
  const ids = bestandsIds(immobilien);
  return summe(
    (immoDarlehen || []).filter((d) => ids.includes(String(d?.immoId))),
    'rate'
  );
}

// ── Verbindlichkeitsraten-Normalisierung (Original Z. 10888–10897) ──────────
// quartalsweise ÷ 3 · jährlich/annuell ÷ 12 · sonst monatlich.
// ACHTUNG: „halbjährlich" fällt im Original in den Monats-Default — 1:1 portiert.
export function rateMonatlich(rate, intervall) {
  const int = String(intervall || 'mtl').toLowerCase();
  const r = zahl(rate);
  if (int.startsWith('qua')) return r / 3;
  if (int.startsWith('jäh') || int.startsWith('jah') || int.startsWith('ann')) return r / 12;
  return r;
}

// ── Freier Beleihungsraum je Objekt inkl. Rechenweg (Original Z. 10794–10882,
//    fachlich korrigiert am 11.08.2026 — Auftrag Martin: „Beides: Anzeige +
//    Formel") ─────────────────────────────────────────────────────────────────
//
// (1) WARUM OHNE ZINSAUFSCHLAG: Das Original addierte auf den freien Spielraum
//     „2 × kapitalisierter Grundschuldzins" (Σ GS-Betrag × Zins % × 2). Der
//     dingliche Zins erweitert aber den SICHERUNGSRAHMEN der BESTEHENDEN
//     Grundschuld zugunsten des BESTEHENDEN Gläubigers (er wird in der
//     Erlösverteilung mit dem Kapital zusammen bedient) — er schafft KEINEN
//     freien Beleihungsraum für einen neuen Gläubiger. Fall 102357 zeigte den
//     Effekt: ein um 125.052,80 € ÜBERbelastetes Mehrfamilienhaus wies durch den
//     Aufschlag 263.747,56 € „freie Grundschuld" aus. Verschärfend kommt hinzu,
//     dass der Zinssatz bei aus Klassik-Darlehen abgeleiteten Grundschulden gar
//     nicht erfasst, sondern mit 18 % ANGENOMMEN ist (GS_ZINS_ANNAHME,
//     klassikMatching.js) — Kennzeichen `zinsAngenommen`.
//     Der Betrag geht nicht verloren: er bleibt als eigenes Feld
//     (gsZinsKapitalisiert/sicherungsrahmen) für die Sicherungsrahmen-Anzeige.
//
// (2) WARUM ÜBER DIE OBJEKTE STATT ÜBER DIE GRUNDSCHULDEN: Vorher lief die
//     Schleife über die immoIds der GRUNDSCHULDliste. Ein LASTENFREIES Objekt
//     kommt dort nicht vor und lieferte 0,00 € — genau verkehrt herum, denn es
//     hat den größten freien Raum (Fall 102357: EFH Oberstraße 57,
//     294.791,00 × 80 % = 235.832,80 €, keine Grundschuld, keine Restschuld).
//
// @param optionen.nurBestand  true (Vermögensbilanz): Zeilen für ALLE Objekte
//        mit typ 'bestand' — dieselbe Abgrenzung wie die Aktiva-Zeile
//        „Immobilien (Bestand)"; Grundschulden ohne passendes Bestandsobjekt
//        behalten ihre eigene Zeile (Marktwert 0 → freier Raum 0), damit eine
//        fehlzugeordnete Grundschuld sichtbar bleibt.
//        Ohne Option (Objekt-Sicherheiten-Abschnitt, EIN Objekt je Aufruf):
//        Zeilen nur für Objekte mit erfasster Grundschuld — unverändertes
//        Verhalten. Sonst wiese das Finanzierungsobjekt eines KAUFS „80 % des
//        Kaufpreises freier Beleihungsraum" aus, obwohl es gerade erst
//        finanziert wird.
export function freieGrundschuldDetail(grundschulden, immobilien, immoDarlehen, optionen = {}) {
  const gsAlle = Array.isArray(grundschulden) ? grundschulden : [];
  const immoAlle = Array.isArray(immobilien) ? immobilien : [];
  const detail = [];
  let gesamt = 0;

  const gsIds = [
    ...new Set(
      gsAlle
        .map((g) => g?.immoId)
        .filter(Boolean)
        .map(String)
    )
  ];
  const bestandsObjekte = immoAlle.filter((im) => String(im?.typ ?? '') === 'bestand');
  const bestandsIdListe = bestandsObjekte.map((im) => String(im?.id)).filter(Boolean);
  const immoIds = optionen?.nurBestand
    ? [...bestandsIdListe, ...gsIds.filter((id) => !bestandsIdListe.includes(id))]
    : gsIds;
  if (immoIds.length === 0) return { detail, gesamt };

  immoIds.forEach((immoId) => {
    const gsImmo = gsAlle.filter((g) => String(g?.immoId) === String(immoId));
    const im = immoAlle.find((i) => String(i?.id) === String(immoId));
    const marktwert = zahl(im?.marktwert);
    const beleihungswert = marktwert * 0.8;

    // BELEGREGEL (Martin 11.08.2026, Auswahl „nur mit Beleg"): Ein Objekt gilt
    // erst dann als lastenfrei, wenn das auch in den Daten steht. Ein leerer
    // Darlehens-Formularrumpf (`restschuldAktuell: null`) heißt „Frage geöffnet,
    // nichts eingetragen" — NICHT „keine Lasten". Ohne diese Regel wies der
    // Bestand 587 Objekte mit 187,9 Mio. € freien Raum aus, die auf nicht
    // erfassten Daten ruhten; belegt waren nur 24 Objekte mit echter Restschuld 0.
    const darlehenDesObjekts = (immoDarlehen || []).filter(
      (d) => String(d?.immoId) === String(immoId)
    );
    // Inhaltsprüfung, NICHT Typprüfung: klassikMatching.betragAus() macht aus
    // `residualDebt.current: null` eine 0 (klassikMatching.js:228). Ein Test auf
    // „ist eine Zahl" ginge dem leeren Rumpf deshalb auf den Leim. Erfasst ist
    // ein Darlehen erst, wenn irgendein Feld inhaltlich gefüllt ist — dann
    // zählt auch eine echte Restschuld 0 (abbezahltes Darlehen) als Beleg.
    const erfassteDarlehen = darlehenDesObjekts.filter(
      (d) =>
        zahl(d?.restschuldAktuell) > 0 ||
        zahl(d?.darlehensbetrag) > 0 ||
        zahl(d?.rate) > 0 ||
        String(d?.art ?? '').trim() !== '' ||
        String(d?.geber ?? '').trim() !== ''
    );
    // Beleg ist: erfasste Darlehen (auch mit 0 €), eine ausdrückliche
    // Lastenfrei-Erklärung am Objekt, oder eine eingetragene Grundschuld —
    // dann liegt nachweislich eine Last vor und der 50-%-Rückfall greift.
    const lastenfreiErklaert = im?.lastenfrei === true || im?.keineLasten === true;
    const belegt = erfassteDarlehen.length > 0 || lastenfreiErklaert || gsImmo.length > 0;

    let restschuld = summe(erfassteDarlehen, 'restschuldAktuell');
    // Fallback: ohne erfasste Darlehen konservative 50-%-Annahme auf die GS-Summe
    if (restschuld === 0 && gsImmo.length > 0) restschuld = summe(gsImmo, 'betrag') * 0.5;

    // Σ (GS-Betrag × GS-Zins/100 × 2) — zweifache Kapitalisierung. Seit
    // 11.08.2026 NICHT mehr Teil des freien Raums, sondern Bestandteil des
    // Sicherungsrahmens der bestehenden Grundschulden (s. Kopfkommentar (1)).
    const gsBetrag = summe(gsImmo, 'betrag');
    const gsZinsKapitalisiert = gsImmo.reduce((s, g) => {
      const betrag = parseFloat(g?.betrag) || 0;
      const zins = parseFloat(g?.zins) || 18;
      return s + betrag * (zins / 100) * 2;
    }, 0);
    // Mindestens eine Grundschuld mit ANGENOMMENEM Zins (18 %) statt erfasstem —
    // die Anzeige kennzeichnet das, damit der Rahmen nicht als Messwert gilt.
    const zinsAngenommen = gsImmo.some((g) => g?.zinsAngenommen === true);

    const freierSpielraum = beleihungswert - restschuld;
    // Ohne Beleg KEINE Zahl: die Zeile bleibt sichtbar (damit man das Objekt
    // findet und die Darlehensfrage nachträgt), zählt aber mit 0 € und wird in
    // der Anzeige als „Darlehen nicht erfasst — Raum unbekannt" gekennzeichnet.
    const geklemmt = belegt ? Math.max(0, freierSpielraum) : 0;
    detail.push({
      immoId,
      immo:
        [im?.str, im?.nr].filter(Boolean).join(' ').trim() ||
        im?.label ||
        im?.ort ||
        String(immoId),
      marktwert,
      beleihungswert,
      restschuld,
      gsBetrag,
      gsZinsKapitalisiert,
      // Nominalbetrag + kapitalisierter dinglicher Zins = Sicherungsrahmen der
      // BESTEHENDEN Grundschulden (nachrichtlich, kein freier Raum).
      sicherungsrahmen: gsBetrag + gsZinsKapitalisiert,
      zinsAngenommen,
      freierSpielraum: geklemmt,
      belegt,
      gsCount: gsImmo.length
    });
    gesamt += geklemmt;
  });
  return { detail, gesamt };
}

// ── LHK-Pauschale nach EP2-Methode (Original Z. 10961–10985) ────────────────
// Basis 800 € (0 € bei neuem/leerem Fall), +400 € AT2 mit Erwerbseinkommen,
// +200 € je Kind, +300 € je Fahrzeug (höchstens drei).
export function lhkPauschale({ neuerFall, at2Art, at2Netto, kinderAnzahl, fahrzeugAnzahl }) {
  let p = neuerFall ? 0 : LHK.basis;
  if (p > 0) {
    const typ = beschaeftigungsArt(at2Art);
    const keinEinkAT2 = LHK.ohneEinkommenAT2.includes(typ);
    if (!keinEinkAT2 && zahl(at2Netto) > 0) p += LHK.at2;
    p += zahl(kinderAnzahl) * LHK.jeKind;
    p += Math.min(zahl(fahrzeugAnzahl), LHK.maxFahrzeuge) * LHK.jeFahrzeug;
  }
  return p;
}

// ── Master-Recalc ───────────────────────────────────────────────────────────
/**
 * Vollständige Bilanz-, Einnahmen- und Ausgabenrechnung.
 * @param d Datensatz mit den aus applicantData gelesenen Listen/Werten
 *          (siehe leseBilanzDaten in bilanzDatenquelle.js).
 */
export function berechneBilanzVoll(d) {
  // Vereinigte Liste (Pro + Klassik, dedupliziert) — Rückfall auf die reine
  // Pro-Liste, damit Altaufrufer/Assertions ohne `vereint` weiter funktionieren.
  const V = (key) => (Array.isArray(d?.vereint?.[key]) ? d.vereint[key] : d?.[key]);

  // Immobiliendarlehen: vereinigte Liste (Pro + Klassik der Bestandsobjekte und
  // des Finanzierungsobjekts, Dubletten raus — bilanzDatenquelle). Martin
  // 06.08.2026: „die darlehen werden nicht automatisch in die Vermögensbilanz
  // übernommen" — vorher rechnete hier nur proAnalyse.immoDarlehen.
  const immoDarlAlle = Array.isArray(V('immoDarlehen')) ? V('immoDarlehen') : [];
  // BESTEHENDE Darlehen des Finanzierungsobjekts (Abt.-III-Block im
  // Immobilie-Reiter bzw. Übernahme/SZE). Die NEUE Finanzierung liegt nie in
  // immoDarlehen — keine Doppelung mit dem laufenden Vermittlungsvorgang.
  const foDarlehen = immoDarlAlle.filter((x) => String(x?.immoId ?? '') === FINANZIERUNGSOBJEKT_ID);

  // ── AKTIVA ────────────────────────────────────────────────────────────────
  const aktiva = {
    immoBestand: summe(
      (d.immobilien || []).filter((i) => i?.typ === 'bestand'),
      'marktwert'
    ),
    // Marktwert des Finanzierungsobjekts — zählt NUR mit erfassten
    // FO-Bestandsdarlehen (Objekt gehört dem Kunden, z. B. Anschluss-
    // finanzierung). Sonst bliebe das EK um den Objektwert zu niedrig,
    // weil die FO-Restschuld seit 06.08.2026 in den Passiva steht.
    finanzierungsobjekt: foDarlehen.length > 0 ? zahl(d.finanzierungsobjekt?.marktwert) : 0,
    bank: summe(V('bankKonten'), 'saldo'),
    bauspar: summe(V('bausparVertraege'), 'stand'),
    lv: summe(V('lvVertraege'), 'rkw'),
    depot: summe(V('depotVermoegen'), 'marktwert'),
    sachwerte: summe(V('sachwertVermoegen'), 'marktwert'),
    fahrzeugW: summe(fahrzeugeAlsVermoegen(d.fahrzeuge), 'marktwert'),
    beteilig: summe(d.beteiligungen, 'anteilswert')
  };
  const gesamtVermoegen = Object.values(aktiva).reduce((s, v) => s + v, 0);

  // Freier Beleihungsraum der BESTANDSobjekte (nurBestand: true — dieselbe
  // Abgrenzung wie die Aktiva-Zeile „Immobilien (Bestand)"). Auftrag Martin
  // 11.08.2026: Der Betrag ist FINANZIERUNGSKAPAZITÄT und zählt NICHT ins
  // Vermögen — er wird nachrichtlich unter der Bilanz ausgewiesen.
  const gs = freieGrundschuldDetail(V('grundschulden'), d.immobilien, immoDarlAlle, {
    nurBestand: true
  });
  const freieGrundschuldGesamt = gs.gesamt;
  // Nur noch RÜCKWÄRTSKOMPATIBEL: Vermögen, Summe Aktiva und Eigenkapital
  // rechnen seit 11.08.2026 mit gesamtVermoegen. Feld bleibt, damit Altaufrufer
  // nicht auf undefined laufen — neue Auswertungen bitte gesamtVermoegen nehmen.
  const gesamtVermoegenInklGS = gesamtVermoegen + freieGrundschuldGesamt;

  // ── PASSIVA ───────────────────────────────────────────────────────────────
  const verbListe = Array.isArray(V('verbindlichkeiten')) ? V('verbindlichkeiten') : [];
  let verbRestschuld = summe(verbListe, 'restschuld');
  // „Ablösen?"-Kennzeichen: eine mit der Finanzierung abgelöste Verbindlichkeit
  // belastet den künftigen Haushalt nicht mehr — ihre Rate fällt aus der
  // Ausgabenrechnung, die Restschuld bleibt als heutige Verbindlichkeit stehen
  // (sie wird ja mitfinanziert). Ohne Kennzeichen rechnet alles wie bisher.
  const verbAbgeloest = verbListe.filter((v) => v?.abloesen === true || v?.abloesen === 'true');
  const verbRatenAbgeloest = verbAbgeloest.reduce(
    (s, v) => s + rateMonatlich(v?.rate, v?.intervall),
    0
  );
  let verbRaten = verbListe.reduce(
    (s, v) =>
      v?.abloesen === true || v?.abloesen === 'true' ? s : s + rateMonatlich(v?.rate, v?.intervall),
    0
  );
  // Raten NUR der Verbraucherkredite — festgehalten VOR der Addition der
  // Immobilienraten. Auftrag Martin 11.08.2026: Die Passivzeile
  // „Verbindlichkeiten" zeigt daneben passiva.verbind, das ebenfalls nur die
  // Verbraucherkredite enthält; die Unterzeile darf keine andere
  // Grundgesamtheit meinen (Fall 102357: 0,00 € Restschuld, darunter aber
  // 6.308,17 € „monatliche Belastung" — das waren die Immobilienraten).
  const verbRatenVerbraucher = verbRaten;

  const bestandsImmoRestschuld = getBestandsImmoDarlehenSumme(immoDarlAlle, d.immobilien);
  const bestandsImmoRaten = getBestandsImmoRatenSumme(immoDarlAlle, d.immobilien);
  // FO-Darlehen (s. o.): heutige Verbindlichkeit + laufende Rate.
  const foImmoRestschuld = summe(foDarlehen, 'restschuldAktuell');
  const foImmoRaten = summe(foDarlehen, 'rate');
  verbRestschuld += bestandsImmoRestschuld + foImmoRestschuld;
  verbRaten += bestandsImmoRaten + foImmoRaten;

  // Energieverträge + Solaranlagen (energieSolarRechnen.js, Martin 30.09.2026).
  // Solar-Finanzierungen, die mit einer Verbindlichkeit verknüpft sind, zählen
  // dort — hier nur der Rest (keine Doppelzählung).
  const es = energieSolarBilanz(d, verbListe);
  const solarRestschuld = es.finanzierung.restschuld;
  verbRestschuld += solarRestschuld;

  const passiva = {
    immoDarl: bestandsImmoRestschuld + foImmoRestschuld,
    verbind: summe(verbListe, 'restschuld'),
    // Kredite finanzierter Solaranlagen (ohne verknüpfte Verbindlichkeiten).
    solar: solarRestschuld
  };

  // ── EINNAHMEN (monatlich) ────────────────────────────────────────────────
  const at1Netto = nettoMonat(d.at1NettoRoh, d.at1Art);
  const at2Netto = nettoMonat(d.at2NettoRoh, d.at2Art);
  // Beschäftigung des KINDERGELDBERECHTIGTEN führt (bilanzDatenquelle liest
  // proAnalyse.einkommen.kindergeld.beschaeftigung); ohne Angabe bleibt at1Art
  // der Rückfall — Bestandsfälle rechnen unverändert.
  const kg = calcKindergeldHaushalt(d.kinder, d.kindZusatz, d.kgBeschaeftigung || d.at1Art, {
    inBezuegenEnthalten: d.kgInBezuegenEnthalten === true
  });
  const kgTotal = kg.total;
  // Elterngeld: vereinigte Liste (einkommenListen.elterngeldListe, kanonisch
  // proAnalyse.einkommen.elterngeld) — nur bankanerkannte Einträge.
  const egAktiv = (d.elterngeldEintraege || []).filter(
    (e) => e?.bankAnerkannt === true || e?.bankAnerkannt === 'true'
  );
  const egTotal = summe(egAktiv, 'betrag');
  const mieteinnahmen = summe(d.immobilien, 'mieteinnahmen');
  const mietCount = (d.immobilien || []).filter((i) => zahl(i?.mieteinnahmen) > 0).length;
  // Nebenbeschäftigungen: Σ ANRECHENBAR (nicht brutto — die Bank rechnet reduziert).
  // EINE Rechenregel mit dem Einkommensbereich (getNebenbeschAnrechenbar):
  // Katalog-Einträge nach Banken-Anrechnungslogik, Kurzerfassung/Klassik
  // weiter mit `anrechenbar ?? betrag` → Bilanzsumme = Listensumme.
  const nebenbeschTotal = (V('nebenbeschaeftigungen') || []).reduce(
    (s, n) => s + zahl(getNebenbeschAnrechenbar(n).betrag),
    0
  );
  // Klassik-Einnahmearten ohne Pro-Gegenstück: Dauerhafte Zusatzrente,
  // Ehegattenunterhalt, variables Einkommen, andere Einnahmen
  // (households.0.financialSituation.incomes.* — siehe klassikMatching.js).
  const klassikEinnahmen = Array.isArray(d.klassikEinnahmen) ? d.klassikEinnahmen : [];
  const klassikEinnahmenTotal = summe(klassikEinnahmen, 'betrag');
  // Photovoltaik: steuerfreie Anlagen → Einspeisevergütung, gewerbliche →
  // Gewinn (§ 15 EStG). Angesetzt nur, was die Bank als Einkommen anerkennt.
  const einspeiseverguetung = es.einnahmen.einspeisung.angesetzt;
  const pvGewerbe = es.einnahmen.gewerbe.angesetzt;
  const gesamtEinkommen =
    at1Netto +
    at2Netto +
    kgTotal +
    egTotal +
    mieteinnahmen +
    nebenbeschTotal +
    klassikEinnahmenTotal +
    einspeiseverguetung +
    pvGewerbe;

  // ── AUSGABEN (monatlich) ─────────────────────────────────────────────────
  // Strom/Gas: Abschlag (sonst Jahresbetrag ÷ 12) der AKTIVEN Bezugsverträge —
  // gezählt im Block „Verbraucherverträge / Abos" (Martin 30.09.2026), 0 wenn
  // „bereits in Lebenshaltungskosten enthalten". Vorher: Σ monatBetrag ALLER
  // Verträge als eigene Zeile, inkl. gekündigter und PV-Einspeiseverträge.
  const energie = es.energie.angesetzt;
  const psd2Ausg = (d.psd2Vertraege || []).reduce(
    (s, v) => s + zahl(v?.betrag ?? v?.betragMonat),
    0
  );
  const lvBeitraege = summe(V('lvVertraege'), 'beitrag');
  const bausparBeitr = summe(V('bausparVertraege'), 'beitrag');
  // Neubau gegenüber dem Original: bislang nicht erfassbare Ausgabenarten.
  const mietausgaben = zahl(d.mietausgaben);
  const unterhalt = summe(V('unterhaltsverpflichtungen'), 'betrag');
  const pkv = zahl(d.pkvBeitrag);
  const sonstVers = summe(V('sonstigeVersicherungen'), 'betrag');
  const andereAusgaben = summe(V('andereAusgaben'), 'betrag');
  const verbraucherAbos = summe(d.verbraucherVertraege, 'monatBetrag');
  const verbrauchervertraege = verbraucherAbos + energie;
  // Raten/Leasing/Miete/Pacht der Solaranlagen (ohne abgelöste und ohne mit
  // Verbindlichkeiten verknüpfte — die stecken in den Kreditraten).
  const solarFinanzierung = es.finanzierung.rate;

  const pauschale = lhkPauschale({
    neuerFall: !!d.neuerFall,
    at2Art: d.at2Art,
    at2Netto,
    kinderAnzahl: kg.detail.length,
    fahrzeugAnzahl: (d.fahrzeuge || []).length
  });
  const lhkManuell = d.lebenshaltung !== undefined && String(d.lebenshaltung).trim() !== '';
  const lhk = lhkManuell ? zahl(d.lebenshaltung) : pauschale;

  const ausgabenGesamt =
    verbRaten +
    psd2Ausg +
    lvBeitraege +
    bausparBeitr +
    mietausgaben +
    unterhalt +
    pkv +
    sonstVers +
    andereAusgaben +
    verbrauchervertraege +
    solarFinanzierung +
    lhk;

  // ── SALDEN & QUOTEN ──────────────────────────────────────────────────────
  // Eigenkapital = Vermögen − Verbindlichkeiten. Bis 11.08.2026 stand hier
  // gesamtVermoegenInklGS: das zählte das Immobilien-Eigenkapital DOPPELT, denn
  // der Marktwert steht bereits vollständig in den Aktiva und die Restschuld
  // vollständig in den Passiva — der freie Beleihungsraum ist genau deren
  // Differenz (Auftrag Martin 11.08.2026).
  const ekValue = gesamtVermoegen - verbRestschuld;
  const ekHatDaten = gesamtVermoegen > 0 || verbRestschuld > 0;
  const cashflow = gesamtEinkommen - ausgabenGesamt;
  const cfHatDaten = gesamtEinkommen > 0 || ausgabenGesamt > 0;

  const ekQuote = ekHatDaten && gesamtVermoegen > 0 ? (ekValue / gesamtVermoegen) * 100 : null;
  const sparQuote = cfHatDaten && gesamtEinkommen > 0 ? (cashflow / gesamtEinkommen) * 100 : null;

  return {
    aktiva,
    // Vermögen der Bilanz: EP2-Pill, Kachel VERMÖGEN, Summe Aktiva und
    // Eigenkapital rechnen seit 11.08.2026 alle mit DIESEM Wert.
    gesamtVermoegen,
    // Freier Beleihungsraum — nachrichtlich UNTER der Bilanz, kein Vermögen.
    freieGrundschuldGesamt,
    freieGrundschuldDetail: gs.detail,
    // Altfeld (gesamtVermoegen + freier Beleihungsraum). Wird in der Anzeige
    // nicht mehr verwendet; bleibt nur für Altaufrufer stehen.
    gesamtVermoegenInklGS,
    passiva,
    bestandsImmoRestschuld,
    bestandsImmoRaten,
    foImmoRestschuld,
    foImmoRaten,
    verbRestschuld,
    verbRaten,
    // Raten ohne Immobilienanteil — gehört zur Passivzeile „Verbindlichkeiten"
    // (dort steht daneben passiva.verbind, ebenfalls ohne Immobiliendarlehen).
    verbRatenVerbraucher,
    einnahmen: {
      at1Netto,
      at2Netto,
      kindergeld: kgTotal,
      kindergeldDetail: kg,
      elterngeld: egTotal,
      elterngeldEintraege: egAktiv,
      mieteinnahmen,
      mietCount,
      nebenbeschaeftigung: nebenbeschTotal,
      klassik: klassikEinnahmen,
      klassikTotal: klassikEinnahmenTotal,
      einspeiseverguetung,
      pvGewerbe
    },
    gesamtEinkommen,
    // Jede Ausgabenzeile genau EINMAL: Strom/Gas steckt seit 30.09.2026 in
    // `verbrauchervertraege` (eigener Schlüssel `energie` entfällt, sonst
    // doppelt); die Aufteilung steht in `ausgabenDetail`.
    ausgaben: {
      kreditraten: verbRaten,
      solarFinanzierung,
      psd2: psd2Ausg,
      lvBeitraege,
      bausparBeitr,
      mietausgaben,
      unterhalt,
      pkv,
      sonstVers,
      andereAusgaben,
      verbrauchervertraege,
      lebenshaltung: lhk
    },
    ausgabenDetail: {
      verbraucherAbos,
      energie,
      energieBrutto: es.energie.summe,
      energieInLebenshaltungEnthalten: es.energie.inLebenshaltungEnthalten
    },
    ausgabenGesamt,
    // Rohauswertung Energie/Solar (Zeilen, Einordnung, Finanzierung) für die
    // Anzeige in Ausgaben-/Einnahmenspalte und im Solar-Abschnitt.
    energieSolar: es,
    solarRestschuld,
    // Mit der Finanzierung abgelöste Verbindlichkeiten: Anzahl + entfallende Rate
    // (Kennzeichen `abloesen` an der Position).
    abgeloesteVerbindlichkeiten: verbAbgeloest.length,
    abgeloesteRaten: verbRatenAbgeloest,
    lhkPauschale: pauschale,
    lhkManuell,
    ekValue,
    ekHatDaten,
    ekQuote,
    cashflow,
    cfHatDaten,
    sparQuote
  };
}

// ── Anzeige-Helfer: „–" bei komplett leerem Fall (Original Z. 10996–11020) ──
export const anzeigeWert = (wert, hatDaten) => (hatDaten ? euroF(wert) : '–');
export const anzeigeSaldo = (wert, hatDaten, plusZeichen) =>
  hatDaten ? (wert >= 0 ? (plusZeichen ? '+' : '') : '−') + euroF(Math.abs(wert)) : '–';

// Balkenbreite 0–100 % (Klemmung wie Original Z. 11027 / 11043)
export const balkenBreite = (quote) =>
  quote == null ? 0 : Math.max(0, Math.min(100, Math.round(quote)));
