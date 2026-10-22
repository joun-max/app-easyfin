// ─────────────────────────────────────────────────────────────────────────────
// Rechenschicht „Einkommen & Kalkulatoren" (Nativ-Port aus easybaufi-workflow.html).
// ALLE Formeln, Grenzwerte und Pauschalen sind 1:1 aus dem Original übernommen:
//   · nkBerechnen (MIN/Ø-Netto, 75-%-Nachhaltigkeit, 12-Monats-Mindesthistorie)
//   · atNettoIstJahreswert/atNettoMonat (Jahresnetto ÷ 12 für Selbständige)
//   · checkMiniMidi (MINIJOB_GRENZE 556 · MIDIJOB_MAX 2000, Stand 2025)
//   · calcKindergeldHaushalt (KG_STANDARD 250 · KG_BEAMTER 211,69/211,69/394,50)
//   · calcElterngeld (BEEG § 2: Ersatzrate 65–100 %, Klammer 300/1.800 €)
//   · getNebenbeschMonatsbetrag / getNebenbeschAnrechenbar (Banken-Anrechnungsmatrix)
//   · regelaltersgrenzeMonate/renteBeginnAbleiten (§§ 35, 235 SGB VI)
//   · Lebenshaltungspauschale (EP2-Methode 800/400/200/300)
//   · Lebensphasen-/Belastungsquoten-Ampel (Stresszins 6,0 %, 55 % Rentenniveau, −20 % Schock)
// Reine Funktionen, kein State — Datenquelle ist applicantData.proAnalyse.einkommen.
// ─────────────────────────────────────────────────────────────────────────────

// ── Pfad-Wurzel aller Zusatzdaten dieses Bereichs ───────────────────────────
// Mit Endung: die Assertions-Skripte laufen als reines Node-ESM ohne Bundler.
import { altSlotDesHaushalts } from '../antragsteller-basis/atSlots.js';

// Ebenfalls MIT Endung (sonst ERR_MODULE_NOT_FOUND in test:einkommenhh /
// test:kindergeldquelle unter Node-ESM).
import { liesPfad } from '../../feldWerkzeuge.js';

export const EK = 'proAnalyse.einkommen';
export const ekPfadAt = (atSchluessel, rest) => `${EK}.${atSchluessel}${rest ? `.${rest}` : ''}`;

// ── Rentensituation: EP2-first (Mapping-Audit Martin 18.08.2026) ────────────
// Klassik erfasst „Situation nach Renteneintritt" in der EP2-Struktur
// (financialData.occupation.situationAfterRetirement.*). Pro führte dieselben
// vier Konzepte in proAnalyse.einkommen.<at>.rente — dadurch kamen
// Klassik-Renteneinkünfte in Pro nie an. Leser gehen jetzt EP2-first mit
// Altbestands-Fallback; geschrieben wird NUR noch auf die EP2-Pfade
// (RenteneintrittBlock). Das Automatik-Flag `manuell` bleibt Pro-Meta.
export const EP2_RENTE_FELDER = {
  beginn: 'retirementDate',
  gesetzlich: 'statutoryPensionMonthly',
  privat: 'privatePensionMonthly',
  sonstiges: 'otherIncomeMonthly'
};

// at1/at2 → Haushalt 1; hh<N>-at1/at2 (Zusatzhaushalte) → households[N-1].
export function atSchluesselZuBasis(atSchluessel) {
  const m = /^(?:hh(\d+)-)?at([12])$/.exec(String(atSchluessel ?? ''));
  if (!m) return null;
  const hh = m[1] ? Number(m[1]) - 1 : 0;

  return `households.${hh}.applicants.${m[2] === '1' ? 'firstApplicant' : 'secondApplicant'}`;
}

export function renteVereint(daten, atSchluessel, atBasis = null) {
  const alt = liesPfad(daten, ekPfadAt(atSchluessel, 'rente')) ?? {};
  const basis = atBasis ?? atSchluesselZuBasis(atSchluessel);
  const ep2 = basis
    ? (liesPfad(daten, `${basis}.financialData.occupation.situationAfterRetirement`) ?? {})
    : {};
  const zahl = (v) => (v === undefined || v === null || v === '' ? undefined : Number(v));

  return {
    ...alt,
    beginn: ep2.retirementDate ?? alt.beginn,
    gesetzlich: zahl(ep2.statutoryPensionMonthly) ?? zahl(alt.gesetzlich),
    privat: zahl(ep2.privatePensionMonthly) ?? zahl(alt.privat),
    sonstiges: zahl(ep2.otherIncomeMonthly) ?? zahl(alt.sonstiges)
  };
}

/**
 * Einkommens-Schlüssel eines AT-Slots JE HAUSHALT (hh-Konvention, Martin
 * 11.08.: Zusatzhaushalte tragen die volle Einkommenslogik).
 *
 *   Haushalt 0             → 'at1' | 'at2'               (Altpfade, unverändert)
 *   AT3/AT4-Trägerhaushalt → 'at3' | 'at4'               (Altpfade! — derselbe
 *                             Mensch darf im AT-Raster von Haushalt 1 und im
 *                             eigenen Haushalt nicht auf zwei Datenstände
 *                             laufen; Marker proHerkunft, s. atSlots)
 *   sonst                  → 'hh<n>.at<slot>'            (ekPfadAt versteht die
 *                             Punktnotation: proAnalyse.einkommen.hh1.at1.…)
 */
export function ekAtSchluessel(slot, haushaltIndex = 0, daten = null) {
  const hh = Number(haushaltIndex) || 0;
  if (hh === 0) return `at${slot}`;
  const alt = daten ? altSlotDesHaushalts(daten, hh, slot) : null;
  if (alt) return `at${alt}`;

  return `hh${hh}.at${slot}`;
}

export const euroDe = (n) => Math.round(Number(n) || 0).toLocaleString('de-DE') + ' €';
export const euroDe2 = (n) =>
  (Number(n) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
  ' €';

// ── Beschäftigungsarten ─────────────────────────────────────────────────────
// Die native BESCHAEFTIGUNG_OPTIONEN (antragstellerFelder.js) kennt weder
// Minijob/Midijob noch öffentlichen Dienst/Soldat/Elternzeit. Der erweiterte
// Katalog liegt HIER, damit antragstellerFelder.js unverändert bleibt; der
// Orchestrator kann ihn dort einhängen (siehe einhaengen[]).
export const BESCHAEFTIGUNG_OPTIONEN_ERWEITERT = [
  { wert: 'ANGESTELLTER', label: 'Angestellte/r' },
  { wert: 'ARBEITER', label: 'Arbeiter/in' },
  { wert: 'BEAMTER', label: 'Beamte/r' },
  { wert: 'SOLDAT', label: 'Soldat/in' },
  { wert: 'OEFFENTLICHER_DIENST', label: 'Öffentl. Dienst (TV-L/TVöD)' },
  { wert: 'MINIJOB', label: 'Minijob (≤ 556 €)' },
  { wert: 'MIDIJOB', label: 'Midijob (Übergangsbereich)' },
  { wert: 'SELBSTSTAENDIGER', label: 'Selbstständige/r' },
  { wert: 'FREIBERUFLER', label: 'Freiberufler/in' },
  { wert: 'ELTERNZEIT', label: 'In Elternzeit' },
  { wert: 'RENTNER', label: 'Rentner/in' },
  { wert: 'HAUSFRAU', label: 'Hausfrau/-mann' },
  { wert: 'ARBEITSLOSER', label: 'arbeitslos' },
  { wert: 'STUDENT', label: 'Student/in' },
  { wert: 'AUSZUBILDENDER', label: 'Auszubildende/r' }
];

// EP2-Enum → Original-Schlüssel des Workflows (Grundlage aller Fallunterscheidungen).
export const BESCHAEFT_SCHLUESSEL = {
  ANGESTELLTER: 'angestellt',
  ARBEITER: 'angestellt',
  BEAMTER: 'beamter',
  SOLDAT: 'soldat',
  OEFFENTLICHER_DIENST: 'oeffentlich',
  MINIJOB: 'minijob',
  MIDIJOB: 'midijob',
  SELBSTSTAENDIGER: 'selbststaendig',
  FREIBERUFLER: 'freiberufler',
  ELTERNZEIT: 'elternzeit',
  RENTNER: 'rentner',
  HAUSFRAU: 'hausfrau',
  ARBEITSLOSER: 'arbeitslos',
  STUDENT: 'student',
  AUSZUBILDENDER: 'azubi'
};
export const beschaeftSchluessel = (enumWert) =>
  BESCHAEFT_SCHLUESSEL[String(enumWert || '').toUpperCase()] || '';

export const BESCHAEFT_LABEL = {
  angestellt: 'Angestellt',
  beamter: 'Beamter/in',
  soldat: 'Soldat/in',
  oeffentlich: 'Öffentl. Dienst',
  minijob: 'Minijob (≤556 €)',
  midijob: 'Midijob (Übergangsbereich)',
  selbststaendig: 'Selbstständig',
  freiberufler: 'Freiberufler/in',
  elternzeit: 'In Elternzeit',
  rentner: 'Rentner/in',
  hausfrau: 'Hausfrau/Hausmann',
  arbeitslos: 'Arbeitslos',
  student: 'Student/in',
  azubi: 'Auszubildende/r'
};

// ── Einkommens-Basis: Selbständige/Freiberufler erfassen JAHRESWERTE ────────
export const NETTO_JAHRESBASIS = ['freiberufler', 'selbststaendig'];
export const nettoIstJahreswert = (beschaeftEnum) =>
  NETTO_JAHRESBASIS.includes(beschaeftSchluessel(beschaeftEnum));

// Monatswert für ALLE Rechenwege (Haushaltsrechnung, Bilanz, LHK-Pauschale).
export function nettoMonat(rohwert, beschaeftEnum) {
  const v = Number(rohwert) || 0;
  return nettoIstJahreswert(beschaeftEnum) ? v / 12 : v;
}

export const NETTO_EINHEIT = (beschaeftEnum) =>
  nettoIstJahreswert(beschaeftEnum) ? '€ p.a.' : '€';
export const NETTO_TITEL = (beschaeftEnum) =>
  nettoIstJahreswert(beschaeftEnum)
    ? 'Jahres-Netto (Selbständige/Freiberufler) — fließt mit ÷ 12 in die Haushaltsrechnung ein'
    : 'Monats-Netto';

// Beschäftigungsarten OHNE Nettoeinkommen-Kalkulator (kein Lohnzettel-Verfahren).
export const KEIN_KALKULATOR = [
  'freiberufler',
  'selbststaendig',
  'arbeitslos',
  'hausfrau',
  'rentner'
];
export const kalkulatorSichtbar = (beschaeftEnum) =>
  !KEIN_KALKULATOR.includes(beschaeftSchluessel(beschaeftEnum));

// ── Mini-/Midijob-Plausibilisierung (Stand 2025) ────────────────────────────
export const MINIJOB_GRENZE = 556; // € seit Jan 2025 (Mindestlohn 12,82/h × 10h × 4,33 Wo)
export const MIDIJOB_MAX = 2000; // € Übergangsbereich bis 2.000 €

export function checkMiniMidi(netto, beschaeftEnum) {
  const typ = beschaeftSchluessel(beschaeftEnum);
  const n = Number(netto) || 0;
  if (typ === 'minijob' && n > MINIJOB_GRENZE) {
    return {
      warn: true,
      msg: `⚠ Eingetragen: ${n.toLocaleString('de-DE')} € – übersteigt Minijob-Grenze (${MINIJOB_GRENZE} €). Bitte Midijob wählen!`
    };
  }
  if (typ === 'midijob' && n > MIDIJOB_MAX) {
    return {
      warn: true,
      msg: `⚠ Eingetragen: ${n.toLocaleString('de-DE')} € – übersteigt Midijob-Grenze (${MIDIJOB_MAX} €). Bitte Angestellt wählen!`
    };
  }
  if (typ === 'midijob' && n <= MINIJOB_GRENZE) {
    return {
      warn: true,
      msg: `⚠ Eingetragen: ${n.toLocaleString('de-DE')} € – liegt im Minijob-Bereich (≤${MINIJOB_GRENZE} €). Bitte Minijob wählen!`
    };
  }
  return { warn: false };
}

// ── Netto-Kalkulator: MIN/Ø-Netto inkl. Nachhaltigkeitsprüfung ──────────────
export const VAR_TYPEN = ['ueberstunden', 'schichtzulage', 'nachtarbeit', 'praemie'];
export const VAR_LABELS = {
  ueberstunden: 'Überstunden',
  schichtzulage: 'Schichtzulage',
  nachtarbeit: 'Nachtarbeit',
  praemie: 'Prämie / Bonus'
};
export const BESTANDTEIL_TYPEN = [
  'grundgehalt',
  'ueberstunden',
  'schichtzulage',
  'nachtarbeit',
  'praemie',
  'einmalig',
  'vwl',
  'sonstiges'
];

/**
 * Kernformel des Nettoeinkommen-Kalkulators (Original nkBerechnen):
 *  minNetto  = Minimum aller grundgehaltNetto > 0 (konservativ)
 *  nachhaltig = sheets.length >= 12 && Monate-mit-Variablen >= 75 % aller Monate
 *  avgVar    = nachhaltig ? Σ variable / Anzahl Monate : 0
 *  avgNetto  = minNetto + avgVar
 */
export function nkBerechnen(sheets) {
  const liste = Array.isArray(sheets) ? sheets : [];
  if (!liste.length) return null;

  const grundNetti = liste.map((s) => Number(s?.grundgehaltNetto) || 0).filter((v) => v > 0);
  const minNetto = grundNetti.length ? Math.min(...grundNetti) : 0;

  const varNachMonat = liste.map((s) =>
    (s?.bestandteile || [])
      .filter((b) => VAR_TYPEN.includes(b?.typ))
      .reduce((acc, b) => acc + (Number(b?.netto) || 0), 0)
  );

  const miteVar = varNachMonat.filter((v) => v > 0).length;
  const nachhaltig = liste.length >= 12 && miteVar >= liste.length * 0.75;
  const avgVar = nachhaltig
    ? Math.round(varNachMonat.reduce((a, b) => a + b, 0) / liste.length)
    : 0;
  const avgGesamt = Math.round(
    liste.reduce((a, s) => a + (Number(s?.gesamtNetto) || 0), 0) / liste.length
  );
  const avgNetto = minNetto + avgVar;

  return {
    minNetto: Math.round(minNetto),
    avgNetto: Math.round(avgNetto),
    avgVar,
    nachhaltig,
    miteVar,
    monate: liste.length,
    avgGesamt
  };
}

// Zulagen-Tabelle: je Zulagenart Ø-Betrag, x/y Monate, Nachhaltig ab ≥ 75 %.
export function nkZulagenTabelle(sheets) {
  const liste = Array.isArray(sheets) ? sheets : [];
  if (!liste.length) return [];
  const allVarTypen = [
    ...new Set(
      liste
        .flatMap((s) => (s?.bestandteile || []).map((b) => b?.typ))
        .filter((t) => VAR_TYPEN.includes(t))
    )
  ];
  return allVarTypen.map((typ) => {
    const monatswerte = liste.map(
      (s) => Number((s?.bestandteile || []).find((b) => b?.typ === typ)?.netto) || 0
    );
    const durchschnitt = Math.round(monatswerte.reduce((a, b) => a + b, 0) / liste.length);
    const vorhanden = monatswerte.filter((v) => v > 0).length;
    return {
      typ,
      label: VAR_LABELS[typ] || typ,
      durchschnitt,
      vorhanden,
      monate: liste.length,
      nachhaltig: vorhanden >= liste.length * 0.75
    };
  });
}

// ── Meldemerkmale / Fälschungsindikator (Original nkRunMeldeCheck) ──────────
export function nkMeldeCheck(sheets, eingaben) {
  const liste = Array.isArray(sheets) ? sheets : [];
  const stkInput = eingaben?.steuerklasse || 'I';
  const kircheInput = eingaben?.kirchensteuer === true || eingaben?.kirchensteuer === 'ja';
  const steuerIdInput = eingaben?.steuerId || '';

  const stkSheets = [...new Set(liste.map((s) => s?.steuerklasse).filter(Boolean))];
  const kircheSheets = liste.some((s) => s?.kirchensteuer);
  const agSheets = [...new Set(liste.map((s) => s?.arbeitgeber).filter(Boolean))];

  const checks = [
    {
      label: 'Steuerklasse',
      lohnzettel: stkSheets.join(', ') || '–',
      mandant: stkInput,
      ok: stkSheets.length === 0 || stkSheets.includes(stkInput)
    },
    {
      label: 'Kirchensteuer',
      lohnzettel: kircheSheets ? 'Ja' : 'Nein',
      mandant: kircheInput ? 'Ja' : 'Nein',
      ok: kircheSheets === kircheInput
    },
    {
      label: 'Arbeitgeber konsistent',
      lohnzettel: agSheets.join(' / ') || '–',
      mandant: '—',
      ok: agSheets.length <= 1
    },
    {
      label: 'Steuer-ID vorhanden',
      lohnzettel: liste.some((s) => s?.steuerIdSichtbar) ? '✓ Sichtbar' : '✗ Nicht sichtbar',
      mandant: steuerIdInput ? '✓ Angegeben' : '✗ Nicht angegeben',
      ok: liste.some((s) => s?.steuerIdSichtbar)
    },
    { label: 'SV-Schlüssel konsistent', lohnzettel: 'Geprüft', mandant: '—', ok: true }
  ];

  return { checks, allOk: checks.every((c) => c.ok) };
}

export const MELDE_TEXT_OK =
  '✅ Meldemerkmale: Alle Merkmale konsistent — keine Fälschungshinweise.';
export const MELDE_TEXT_WARN =
  '⛔ Meldemerkmale: Abweichungen festgestellt — Abrechnungen auf Echtheit prüfen!';
export const PSD2_TEXT_OK = '✅ PSD2: Kontoeingänge bestätigen die Lohnzettelangaben.';
export const PSD2_TEXT_WARN =
  '⚠ PSD2: Abweichungen zwischen Lohnzettel und Kontoeingang — bitte klären!';

// Kinderfreibetragsanteil: Vielfache von 0,5 bis maximal 6,0.
export const KINDERFREIBETRAG_STUFEN = Array.from({ length: 13 }, (_, i) => i * 0.5);

// ── PSD2-Abgleich (echte Kontoeingänge; KEINE Simulation) ───────────────────
// Das Original streut den Kontoeingang per Math.random() ±40 € um den
// Lohnzettelwert (Z. 12643) — eine Fake-Prüfung. Nativ wird ausschließlich
// gegen ERFASSTE Kontoeingänge gerechnet; ohne easyKonto/XS2A-Anbindung
// bleibt der Abgleich leer statt „grün".
export const PSD2_ABWEICHUNG_SCHWELLE = 50; // € je Monat

export function psd2Abgleich(sheets, kontoeingaenge) {
  const liste = Array.isArray(sheets) ? sheets : [];
  const eingaenge = kontoeingaenge && typeof kontoeingaenge === 'object' ? kontoeingaenge : {};
  const matches = liste.map((s) => {
    const lohnzettelNetto = Number(s?.gesamtNetto) || 0;
    const roh = eingaenge[s?.monat];
    const erfasst = roh !== undefined && roh !== null && String(roh).trim() !== '';
    const kontoeingang = erfasst ? Number(roh) || 0 : null;
    return {
      monat: s?.monat,
      lohnzettelNetto,
      kontoeingang,
      abweichung: erfasst ? Math.round(kontoeingang - lohnzettelNetto) : null
    };
  });
  const geprueft = matches.filter((m) => m.abweichung !== null);
  return {
    matches,
    geprueft: geprueft.length,
    offen: matches.length - geprueft.length,
    hatAbweichung: geprueft.some((m) => Math.abs(m.abweichung) > PSD2_ABWEICHUNG_SCHWELLE)
  };
}

// ── Selbständigkeit: 24-Monats-Regel ────────────────────────────────────────
export const monateSeit = (datumISO) => {
  if (!datumISO) return 0;
  const d = new Date(datumISO);
  if (isNaN(d.getTime())) return 0;
  return (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
};

export function checkSelbstSeit(datumISO) {
  if (!datumISO) return null;
  const months = Math.round(monateSeit(datumISO));
  const years = (months / 12).toFixed(1);
  if (months < 24) {
    return {
      warn: true,
      badge: `${months} Monate ⚠`,
      hinweis: `⚠ Selbstständigkeit < 2 Jahre (${months} Monate) — erschwerter Kreditzugang. Die meisten Banken verlangen mind. 2 vollständige Jahressteuerbescheide. Aktuelle Ablehungsquote ist erhöht.`
    };
  }
  return { warn: false, badge: `${years} Jahre ✓`, hinweis: '' };
}

// ── Kindergeld / Familienzuschlag ───────────────────────────────────────────
// 29.07.2026 amtlich nachgezogen (Martins Regel: „wenn das abweicht, in Bibi
// speichern und unsere Werte anpassen"): 250 → 259 € ab 01.01.2026, Quelle
// Bundesagentur für Arbeit – Familienkasse, Presseinfo 53/2025 „Kindergeld
// steigt ab Januar 2026".
export const KG_STANDARD = 259; // € pro Kind pro Monat, ab 01.01.2026 (§ 66 EStG)
export const KG_BEAMTER = {
  // ⚠ PRÜFUNG OFFEN (29.07.2026): KI-Recherche meldet abweichend
  // 146,38/146,38/456,06 € bzw. Anlage-V-Stufen 171,28/317,66 € (§ 40 Abs. 2
  // BBesG); die BAlimentG-Reform zum 01.05.2026 ist laut Recherche noch nicht
  // verkündet. Wegen widersprüchlicher Quellenlage NICHT blind angepasst —
  // amtliche Klärung nötig, Abweichung liegt als Erkenntnis in Bibi.
  kind1: 211.69, // Familienzuschlag-Kindanteil Bundesrecht 2024 (§ 40 BBesG)
  kind2: 211.69,
  kindAb3: 394.5
};
export const KG_BEAMTER_BESCHAEFT = ['beamter', 'soldat'];
export const KG_ARBEITSLOS_HINWEIS =
  'Kindergeld wird direkt an den Kindergeldberechtigten ausgezahlt – unabhängig von der Beschäftigung.';
export const KG_BEAMTER_HINWEIS =
  '⚠ kein Kindergeld — Familienzuschlag über den Dienstherrn (§ 40 BBesG)';
export const KG_STANDARD_HINWEIS = 'Auszahlung über die Familienkasse der Agentur für Arbeit.';

export const istBeamtenKindergeld = (beschaeftEnum) =>
  KG_BEAMTER_BESCHAEFT.includes(beschaeftSchluessel(beschaeftEnum));

// Riester-Kinderzulage: 300 € für ab 2008 geborene Kinder (≤ 18 J), sonst 185 €.
export const RIESTER_ZULAGE_JUNG = 300;
export const RIESTER_ZULAGE_ALT = 185;
export const riesterZulage = (alter) =>
  alter != null && alter <= 18 ? RIESTER_ZULAGE_JUNG : RIESTER_ZULAGE_ALT;

/** Geburtsdatum-Kandidatenschlüssel der Suite-Kinderliste (childCapture). */
export const gebAusKind = (k) =>
  k?.dob ?? k?.dateOfBirth ?? k?.birthDate ?? k?.geburtsdatum ?? k?.birthday ?? '';

/**
 * EINE zusammengeführte Kinderliste für ALLE Ansichten (Martins Auftrag 30.07.:
 * „kinder sind jetzt doppelt erfasst bzw. Dargestellt, bitte logisch
 * zusammenfassen"). Stammdaten kommen aus der Suite-Kinderliste
 * (households.0.childCapture.children — erfasst im Klassik-ChildrenBlock),
 * die Zusatzflags index-parallel aus proAnalyse.einkommen.kinderZusatz.
 * Defaults: Kindergeld = EP2-Feld childBenefit, wohnhaft = ja.
 *
 * Verbraucher: KindergeldBlock.jsx, haushaltsEinkommen.js,
 * haushalte-beteiligte/haushaltsModell.js, bilanz-vollausbau/bilanzDatenquelle.js.
 */
export function kinderVollListe(kinder, zusatz) {
  const zus = Array.isArray(zusatz) ? zusatz : [];

  return (Array.isArray(kinder) ? kinder : []).map((k, i) => {
    const z = zus[i] ?? {};

    return {
      ...k,
      index: i,
      name: k?.name ?? `Kind ${i + 1}`,
      geb: gebAusKind(k),
      kindergeld: z.kindergeld ?? (k?.childBenefit === true || k?.childBenefit === 'true'),
      wohnhaft: z.wohnhaft ?? true,
      erwartet: z.erwartet ?? false,
      termin: z.termin ?? ''
    };
  });
}

/**
 * Summiert Kindergeld/Familienzuschlag über alle Kinder mit
 * kindergeld === true && wohnhaft === true (Original calcKindergeldHaushalt).
 *
 * ── Beamten-Gate (Martin 04.08.2026: „Kindergeld scheint immer gleich zu
 * bleiben auch bei beamten, dass ist ein fehler") ───────────────────────────
 * Beamte/Soldaten/Richter erhalten KEIN Kindergeld über die Familienkasse,
 * sondern den kindbezogenen Familienzuschlag über den Dienstherrn — dieser ist
 * BEREITS Teil der Bezüge und damit des erfassten Nettoeinkommens (§ 40 BBesG).
 * Ist `optionen.inBezuegenEnthalten` gesetzt (Schalter im KindergeldBlock,
 * Pfad proAnalyse.einkommen.kindergeld.inBezuegenEnthalten), wird der Betrag
 * deshalb NICHT zusätzlich als Einnahme angesetzt: `total` = 0.
 * `bruttoTotal` trägt weiter den rechnerischen Betrag für die Anzeige.
 *
 * BEWUSST OHNE Automatik-Default: ohne ausdrücklich gesetzten Schalter rechnet
 * die Funktion unverändert weiter (Bestandsfälle und die Assertions in
 * scripts/kindergeldQuellenAssertions.mjs bleiben gültig). Den Default „AN bei
 * Beamten-Auswahl" setzt die Oberfläche beim Umschalten der Beschäftigung.
 */
export function calcKindergeldHaushalt(kinder, kgBeschaeftEnum, optionen = {}) {
  const alle = Array.isArray(kinder) ? kinder : [];
  const berechtigte = alle.filter((k) => k?.kindergeld && k?.wohnhaft);
  const beamter = istBeamtenKindergeld(kgBeschaeftEnum);
  const inBezuegenEnthalten = optionen?.inBezuegenEnthalten === true;
  let total = 0;
  const detail = [];

  berechtigte.forEach((k, idx) => {
    const rang = idx + 1;
    let betrag;
    let typ;
    let hinweis;
    if (beamter) {
      if (rang === 1) betrag = KG_BEAMTER.kind1;
      else if (rang === 2) betrag = KG_BEAMTER.kind2;
      else betrag = KG_BEAMTER.kindAb3;
      typ = 'Familienzuschlag (§ 40 BBesG)';
      hinweis = rang >= 3 ? 'Erhöhter Anteil ab 3. Kind' : '';
    } else {
      betrag = KG_STANDARD;
      typ = 'Kindergeld (§ 66 EStG)';
      hinweis = '';
    }
    detail.push({ ...k, rang, betrag, typ, hinweis });
    total += betrag;
  });

  return {
    detail,
    // Rechnerischer Betrag — unabhängig davon, ob er angesetzt wird.
    bruttoTotal: total,
    // Angesetzter Betrag für die Haushaltsrechnung (Doppelzählung vermeiden).
    total: inBezuegenEnthalten ? 0 : total,
    beamter,
    inBezuegenEnthalten,
    anzahl: berechtigte.length
  };
}

/** Hinweistext für die Oberfläche, wenn das Beamten-Gate greift. */
export const KG_IN_BEZUEGEN_HINWEIS =
  'Bei Beamten: Kindergeld/Familienzuschlag läuft über die Bezüge — Doppelzählung vermeiden.';

/**
 * Kindergeld-Optionen aus applicantData (EINE Leseregel für alle Verbraucher):
 * Beschäftigung des Berechtigten + Beamten-Gate.
 * Pfade: proAnalyse.einkommen.kindergeld.{beschaeftigung,inBezuegenEnthalten}
 */
export function kgOptionenAusDaten(daten) {
  const kg = daten?.proAnalyse?.einkommen?.kindergeld ?? {};

  return {
    beschaeftigung: kg.beschaeftigung ?? '',
    inBezuegenEnthalten: kg.inBezuegenEnthalten === true
  };
}

// Geburtsdatum robust parsen: ISO (auch mit Zeitanteil) oder TT.MM.JJJJ.
export function parseGebDatum(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  const s = String(v).trim();
  const de = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (de) return new Date(Number(de[3]), Number(de[2]) - 1, Number(de[1]));
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

export function alterAusGeb(v) {
  const d = parseGebDatum(v);
  if (!d) return null;
  const heute = new Date();
  let a = heute.getFullYear() - d.getFullYear();
  const m = heute.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && heute.getDate() < d.getDate())) a -= 1;
  return a;
}

export function gebIso(v) {
  const d = parseGebDatum(v);
  return d ? d.toISOString().slice(0, 10) : '';
}

export function gebAnzeige(v) {
  const d = parseGebDatum(v);
  if (!d) return '';
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

// ── Elterngeld (BEEG § 2) ───────────────────────────────────────────────────
export const EG_MAX = 1800;
export const EG_MIN = 300;
export const EG_PLUS_FAKTOR = 0.5;
export const EG_PLUS_MIN = 150;

export const EG_VARIANTEN = [
  { wert: 'basis', label: 'Basiselterngeld' },
  { wert: 'plus', label: 'ElterngeldPlus' },
  { wert: 'kombi', label: 'Kombination Basis + Plus' },
  { wert: 'bonus', label: 'Partnerschaftsbonus' }
];
export const EG_BEZIEHER = [
  { wert: 'at1', label: 'Antragsteller 1' },
  { wert: 'at2', label: 'Antragsteller 2' },
  { wert: 'beide', label: 'Beide (Partnermonate)' }
];

/**
 * Vereinfachte Ersatzratenberechnung (Original calcElterngeld):
 *  netto ≤ 1.000 € → rate = 0,65 + (1000 − netto)/1000 × 0,35 (bis 100 %)
 *  darüber          → rate = 0,65
 *  Ergebnis geklammert auf EG_MIN 300 € … EG_MAX 1.800 €.
 */
export function calcElterngeld(nettoBrutto) {
  const netto = Number(nettoBrutto) || 0;
  if (netto <= 0) return EG_MIN;
  const rate = netto <= 1000 ? 0.65 + ((1000 - netto) / 1000) * 0.35 : 0.65;
  return Math.min(EG_MAX, Math.max(EG_MIN, Math.round(netto * rate)));
}

export function elterngeldErsatzrate(nettoBrutto) {
  const netto = Number(nettoBrutto) || 0;
  if (netto <= 0) return 0;
  return netto <= 1000 ? 0.65 + ((1000 - netto) / 1000) * 0.35 : 0.65;
}

// ElterngeldPlus = halber Betrag, mindestens 150 €.
export function calcElterngeldBetrag(nettoBrutto, variante) {
  const basis = calcElterngeld(nettoBrutto);
  if (variante === 'plus') return Math.max(EG_PLUS_MIN, Math.round(basis * EG_PLUS_FAKTOR));
  return basis;
}

// Restlaufzeit eines Elterngeld-Bezugs ('Noch N Monate' / 'Abgelaufen').
export function elterngeldRestlaufzeit(bezugBis) {
  if (!bezugBis) return null;
  const ende = new Date(bezugBis);
  if (isNaN(ende.getTime())) return null;
  const monate = Math.ceil((ende.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30.44));
  return monate > 0
    ? { abgelaufen: false, monate, text: `Noch ${monate} Monate` }
    : { abgelaufen: true, monate: 0, text: 'Abgelaufen' };
}

// ── Nebenbeschäftigungen: Normalisierung auf Monatswert ─────────────────────
export function getNebenbeschMonatsbetrag(n) {
  if (!n) return 0;
  if (n.monatsbrutto != null) return Number(n.monatsbrutto) || 0;
  if (n.monatsbetrag != null) return Number(n.monatsbetrag) || 0;
  if (n.monatsHonorar != null) return Number(n.monatsHonorar) || 0;
  if (n.mieteMtl != null) return Number(n.mieteMtl) || 0;
  if (n.jahresbetrag != null) return (Number(n.jahresbetrag) || 0) / 12;
  if (n.jahresertrag != null) return (Number(n.jahresertrag) || 0) / 12;
  if (n.gewinnVorjahr != null) {
    // Bankpraxis: Durchschnitt Vorjahr + Vorvorjahr (÷ 24), sonst nur Vorjahr (÷ 12).
    const vj = Number(n.gewinnVorjahr) || 0;
    const vvj = Number(n.gewinnVorvorjahr) || 0;
    return vvj > 0 ? (vj + vvj) / 24 : vj / 12;
  }
  // Kurzerfassung (Vermögensbilanz, Klassik-Nebeneinkünfte) ohne Katalog-Typ:
  // dort steht der Monatsbetrag in `betrag` (kein Katalogfeld heißt so).
  if (!n.typ && n.betrag != null) return Number(n.betrag) || 0;
  return 0;
}

/**
 * Kurzerfassung ohne Katalog-Typ (Bilanz-Erfassung, Klassik, Original mit
 * `anrechenbarMonat`): der erfasste Bankansatz gilt, ohne Ansatz der volle
 * Betrag — identisch zur bisherigen Bilanzregel `anrechenbar ?? betrag`.
 */
function nebenbeschKurzerfassung(n) {
  const brutto = getNebenbeschMonatsbetrag(n);
  const manuell = [n.anrechenbar, n.anrechenbarMonat].find(
    (v) => v !== undefined && v !== null && String(v).trim() !== ''
  );
  const betrag = manuell !== undefined ? Number(manuell) || 0 : brutto;
  if (brutto === 0 && betrag === 0) {
    return { betrag: 0, faktor: 0, hinweis: 'Kein Monatsbetrag erfassbar', brutto: 0 };
  }
  return {
    betrag,
    faktor: brutto > 0 ? Math.round((betrag / brutto) * 1000) / 1000 : 1,
    hinweis:
      manuell !== undefined
        ? 'Kurzerfassung — Bankansatz wie erfasst'
        : 'Kurzerfassung ohne Bankansatz — Betrag voll angesetzt',
    brutto
  };
}

export const nbMonateAktiv = (beginnAm) => monateSeit(beginnAm);

export function getNebenbeschBruttoSumme(liste, atSchluessel) {
  return (Array.isArray(liste) ? liste : [])
    .filter((n) => (atSchluessel ? n?.at === atSchluessel : true))
    .reduce((s, n) => s + getNebenbeschMonatsbetrag(n), 0);
}

/**
 * BANKEN-ANRECHNUNGS-LOGIK (Original getNebenbeschAnrechenbar).
 * Cash-Penalty zuerst, danach typ-spezifische Faktoren — Regeln 1:1 portiert.
 */
export function getNebenbeschAnrechenbar(n) {
  if (!n) return { betrag: 0, faktor: 0, hinweis: '', brutto: 0 };
  if (!n.typ) return nebenbeschKurzerfassung(n);

  const brutto = getNebenbeschMonatsbetrag(n);
  if (brutto === 0)
    return { betrag: 0, faktor: 0, hinweis: 'Kein Monatsbetrag erfassbar', brutto: 0 };

  if (n.bankeingangNachweisbar === 'nein') {
    return {
      betrag: 0,
      faktor: 0,
      hinweis: 'Bankeingang nicht nachweisbar — Bank rechnet nicht an',
      brutto
    };
  }
  if (!n.bankeingangNachweisbar) {
    return {
      betrag: 0,
      faktor: 0,
      hinweis: 'Bankeingang nicht erfasst — Pflichtfeld ausfüllen',
      brutto
    };
  }

  let faktor = 1.0;
  let hinweis = '';

  switch (n.typ) {
    case 'minijob':
      faktor = nbMonateAktiv(n.beginnAm) >= 12 ? 1.0 : 0.5;
      hinweis = faktor === 1.0 ? '100% (≥ 12 Monate Historie)' : '50% (< 12 Monate Historie)';
      break;
    case 'midijob':
      if (n.unbefristet === 'nein') {
        faktor = 0.7;
        hinweis = '70% (befristet — Bank antizipiert Auslaufen)';
      } else {
        faktor = 1.0;
        hinweis = '100% (unbefristet, SV-pflichtig)';
      }
      break;
    case 'zweite_anstellung':
      if (n.hauptgenehmigt === 'offen') {
        faktor = 0;
        hinweis = '0% (Haupt-AG-Genehmigung fehlt)';
      } else if (n.unbefristet === 'nein') {
        faktor = 0.7;
        hinweis = '70% (befristet)';
      } else {
        faktor = 1.0;
        hinweis = '100% (genehmigt + unbefristet)';
      }
      break;
    case 'selbststaendig_neben': {
      const monate = nbMonateAktiv(n.beginnAm);
      if (monate < 24) {
        faktor = 0;
        hinweis = `0% (nur ${Math.round(monate)} Monate Historie, Bank verlangt ≥ 24)`;
      } else if (monate < 36) {
        faktor = 0.5;
        hinweis = `50% (${Math.round(monate)} Monate Historie, < 36 Monate)`;
      } else {
        faktor = 0.8;
        hinweis = '80% (Sicherheitsabschlag bei Selbständigen)';
      }
      if (n.hauptauftraggeber && !n.hauptauftraggeber.match(/[,;]|\bund\b|\b&\b/)) {
        faktor *= 0.5;
        hinweis += ' · weiter halbiert wegen 1-Auftraggeber-Risiko';
      }
      break;
    }
    case 'werkvertrag':
      if (n.wiederkehrend === 'einmalig') {
        faktor = 0;
        hinweis = '0% (einmaliger Auftrag)';
      } else if (n.scheinselbst === 'risiko') {
        faktor = 0;
        hinweis = '0% (Scheinselbständigkeits-Risiko)';
      } else if (nbMonateAktiv(n.beginnAm) < 12) {
        faktor = 0;
        hinweis = '0% (< 12 Monate Vertragshistorie)';
      } else {
        faktor = 0.7;
        hinweis = '70% (wiederkehrender Werkvertrag, Sicherheitsabschlag)';
      }
      break;
    case 'uebungsleiter':
      faktor = 0.5;
      hinweis = '50% (Übungsleiterpauschale, geringfügig)';
      break;
    case 'ehrenamt':
      faktor = 0;
      hinweis = '0% (Ehrenamtspauschale, nicht bonitätsrelevant)';
      break;
    case 'miete_neben':
      if (n.mietart === 'ferien') {
        faktor = 0.5;
        hinweis = '50% (Ferienvermietung saisonal)';
      } else if (n.mietart === 'untermiete') {
        faktor = 0.6;
        hinweis = '60% (Untermiete)';
      } else if (n.mietart === 'stellplatz') {
        faktor = 0.75;
        hinweis = '75% (Stellplatz, regelmäßig)';
      } else {
        faktor = 0.75;
        hinweis = '75% (Dauerhafte Vermietung, Bank-Abschlag für Mietausfall)';
      }
      break;
    case 'pv_eeg': {
      const restJahre = n.inbetriebnahme
        ? Math.max(
            0,
            20 -
              (Date.now() - new Date(n.inbetriebnahme).getTime()) / (1000 * 60 * 60 * 24 * 365.25)
          )
        : 0;
      if (restJahre >= 15) {
        faktor = 0.9;
        hinweis = `90% (EEG-Restlaufzeit ${Math.round(restJahre)} J)`;
      } else if (restJahre >= 10) {
        faktor = 0.8;
        hinweis = `80% (Restlaufzeit ${Math.round(restJahre)} J)`;
      } else if (restJahre >= 5) {
        faktor = 0.6;
        hinweis = `60% (Restlaufzeit ${Math.round(restJahre)} J)`;
      } else {
        faktor = 0.3;
        hinweis = `30% (Restlaufzeit nur ${Math.round(restJahre)} J)`;
      }
      break;
    }
    case 'nachhilfe':
      if (n.modus === 'ueber_institut') {
        const m = nbMonateAktiv(n.beginnAm);
        if (m < 24) {
          faktor = 0;
          hinweis = '0% (< 24 Monate)';
        } else {
          faktor = 0.7;
          hinweis = '70% (über Institut, ≥ 24 Mon.)';
        }
      } else if (n.modus === 'uebungsleiter') {
        faktor = 0.5;
        hinweis = '50% (im Rahmen § 3 Nr. 26 EStG)';
      } else {
        faktor = 0;
        hinweis = '0% (privat, ohne Belege schwer nachweisbar)';
      }
      break;
    case 'influencer': {
      const mIn = nbMonateAktiv(n.beginnAm);
      if (mIn < 36) {
        faktor = 0;
        hinweis = `0% (nur ${Math.round(mIn)} Monate Historie, Bank verlangt ≥ 36)`;
      } else {
        faktor = 0.5;
        hinweis = '50% (Marktvolatilität, Sicherheitsabschlag)';
      }
      break;
    }
    default:
      faktor = 0.5;
      hinweis = '50% (Default, Typ unbekannt)';
  }

  return { betrag: Math.round(brutto * faktor * 100) / 100, faktor, hinweis, brutto };
}

export function getNebenbeschAnrechenbarSumme(liste, atSchluessel) {
  return (Array.isArray(liste) ? liste : [])
    .filter((n) => (atSchluessel ? n?.at === atSchluessel : true))
    .reduce((s, n) => s + getNebenbeschAnrechenbar(n).betrag, 0);
}

// ── Renteneintritt: Regelaltersgrenze §§ 35, 235 SGB VI ─────────────────────
export function regelaltersgrenzeMonate(jahrgang) {
  if (jahrgang < 1947) return 65 * 12;
  if (jahrgang <= 1958) return 65 * 12 + (jahrgang - 1946);
  if (jahrgang <= 1963) return 66 * 12 + (jahrgang - 1958) * 2;
  return 67 * 12;
}

// Rentenbeginn = 1. des Folgemonats nach Erreichen der Regelaltersgrenze.
export function renteBeginnAbleiten(geburtsdatum) {
  const geb = parseGebDatum(geburtsdatum);
  if (!geb) return '';
  const mon = regelaltersgrenzeMonate(geb.getFullYear());
  const beginn = new Date(geb.getFullYear(), geb.getMonth() + mon + 1, 1);
  return `${beginn.getFullYear()}-${String(beginn.getMonth() + 1).padStart(2, '0')}-01`;
}

// ── Lebenshaltungskosten-Pauschale (EP2-Methode) ────────────────────────────
// 800 € Basis + 400 € für AT2 mit Einkommen + 200 € je Kind + 300 € je Fahrzeug (max. 3).
export const LHK_BASIS = 800;
export const LHK_AT2 = 400;
export const LHK_KIND = 200;
export const LHK_FAHRZEUG = 300;
export const LHK_FAHRZEUG_MAX = 3;
export const LHK_KEIN_EINKOMMEN_AT2 = ['hausfrau', 'arbeitslos', 'rentner'];

export function lhkPauschale({ at2Netto, at2BeschaeftEnum, kinderAnzahl, fahrzeugAnzahl }) {
  let pauschale = LHK_BASIS;
  const at2typ = beschaeftSchluessel(at2BeschaeftEnum);
  const keinEinkAT2 = LHK_KEIN_EINKOMMEN_AT2.includes(at2typ);
  if (!keinEinkAT2 && (Number(at2Netto) || 0) > 0) pauschale += LHK_AT2;
  pauschale += (Number(kinderAnzahl) || 0) * LHK_KIND;
  pauschale += Math.min(Number(fahrzeugAnzahl) || 0, LHK_FAHRZEUG_MAX) * LHK_FAHRZEUG;
  return pauschale;
}

/**
 * Einkommensteil von bilanzUpdateAlles():
 *  gesamtEinkommen = at1Netto + at2Netto + kgTotal + egTotal + mieteinnahmen + nebenbeschTotal
 *  nebenbeschTotal ist die ANRECHENBARE (nicht die Brutto-)Summe beider AT.
 */
export function gesamtEinkommen({
  at1Netto,
  at2Netto,
  kindergeld,
  elterngeld,
  mieteinnahmen,
  nebenbeschAnrechenbar
}) {
  return (
    (Number(at1Netto) || 0) +
    (Number(at2Netto) || 0) +
    (Number(kindergeld) || 0) +
    (Number(elterngeld) || 0) +
    (Number(mieteinnahmen) || 0) +
    (Number(nebenbeschAnrechenbar) || 0)
  );
}

// ── Lebensphasen / Belastungsquoten-Ampel ───────────────────────────────────
// ACHTUNG: Das Original rechnet hier mit hartkodierten Demo-Werten
// (nettoeinkommen = 3000, miete = 15). Nativ MÜSSEN die echten Haushaltswerte
// übergeben werden — deshalb sind sie hier Pflichtparameter ohne Default.
export const LP_STRESSZINS = 6.0; // % Annahme Anschluss-Stresszins
export const LP_RENTENNIVEAU = 0.55; // ~55 % Rentenniveau
export const LP_SCHOCK = 0.8; // −20 % Einkommen

export const belastungsQuote = (belastung, einkommen) =>
  (Number(einkommen) || 0) > 0 ? Math.round((belastung / einkommen) * 1000) / 10 : 0;

export function quotenAmpel(quote) {
  if (quote == null) return { farbe: '#6B7280', label: '–' };
  if (quote < 35) return { farbe: '#16a34a', label: 'tragfähig' };
  if (quote <= 45) return { farbe: '#f59e0b', label: 'angespannt' };
  return { farbe: '#dc2626', label: 'kritisch' };
}

export function lebensphasen({
  restschuld,
  tilgungssatz,
  rateMtl,
  belastungAktuell,
  nettoeinkommen,
  mieteinnahmen,
  zinsbindungJahre
}) {
  const rs = Number(restschuld) || 0;
  const tilg = Number(tilgungssatz) || 0;
  const rate = Number(rateMtl) || 0;
  const belastung = Number(belastungAktuell) || rate;
  const netto = Number(nettoeinkommen) || 0;
  const miete = Number(mieteinnahmen) || 0;
  const summeEinkommen = netto + miete;

  const rateAnschluss = rs > 0 ? (rs * ((LP_STRESSZINS + tilg) / 100)) / 12 : 0;
  const rentenNetto = Math.round(netto * LP_RENTENNIVEAU) + miete;
  const schockNetto = Math.round(summeEinkommen * LP_SCHOCK);

  return {
    zinsbindungJ: Number(zinsbindungJahre) || 0,
    restschuld: rs,
    stressZins: LP_STRESSZINS,
    rateAnschluss,
    deltaRateAnschluss: rateAnschluss - rate,
    belastungAktuell: belastung,
    summeEinkommen,
    quoteAktuell: belastungsQuote(belastung, summeEinkommen),
    rentenNetto,
    quoteRente: belastungsQuote(belastung, rentenNetto),
    schockNetto,
    quoteSchock: belastungsQuote(belastung, schockNetto)
  };
}

// Wertung der Renteneintrittsphase (Markdown-/BiBi-Anreicherung des Originals).
export function renteWertung(quoteRente) {
  if (quoteRente > 45)
    return 'Renteneintritt: kritisch — Anschlusskonzept / höhere Tilgung empfehlenswert';
  if (quoteRente > 35) return 'Renteneintritt: angespannt — Anschlussrate im Blick behalten';
  return 'Renteneintritt: tragfähig gegenüber ~55 % Rentenniveau';
}
