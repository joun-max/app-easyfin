// ─────────────────────────────────────────────────────────────────────────────
// Feldkataloge der Pro-Analyse-Erfassung (Vermögensbilanz, Kreditanalyse,
// Grundschulden/SZE). Pfade sind RELATIV zur jeweiligen Listenzeile
// (PositionsListe präfixt sie mit `<listenPfad>.<index>.`).
// Kernfelder je Positionsart aus dem Original; volle Detailtiefe (z. B.
// alle 30+ LV-Felder) folgt in einem späteren Ausbauschritt.
// ─────────────────────────────────────────────────────────────────────────────

const INHABER = [
  { wert: 'at1', label: 'AT1' },
  { wert: 'at2', label: 'AT2' },
  { wert: 'beide', label: 'Gemeinschaft' }
];

/**
 * ── Grunddaten aus der Vertragsansicht (Feld-Diff 17.08.2026) ────────────────
 *
 * Diese fünf Felder stehen an JEDEM Vertrag (VertragDetail.jsx, Karte „Grund-
 * und Vertragsdaten") und fehlten in jeder Pro-Position. Sie sind nicht nur
 * Anzeige — zwei davon wirken rechnerisch:
 *
 *   `zahlweise`  Das Betragsfeld der Position heißt „/ Monat". Ein jährlich
 *                gezahlter Beitrag landete ungerechnet als Monatsbetrag, also
 *                bis 12× zu hoch. `vertragMeta.monatsbeitrag()` rechnet das um
 *                und wird auf der Ausgabenseite bereits genutzt
 *                (vertragAusgabenMapping.vertragZuPosition).
 *   `status`     'storniert'/'ruhend' darf nicht als Aktivum zählen.
 *                LEER heißt weiterhin „zählt" — sonst würden bestehende, von
 *                Hand erfasste Positionen still aus der Bilanz fallen.
 *
 * `vertragId`/`herkunft` sind KEINE Eingabefelder: sie werden von der Übernahme
 * aus dem Vertragsbestand gesetzt und dienen dem Dublettenschutz — dieselbe
 * Bauform wie auf der Ausgabenseite.
 */
export const VERTRAG_STATUS = [
  { wert: 'aktiv', label: 'aktiv' },
  { wert: 'beantragt', label: 'beantragt' },
  { wert: 'ruhend', label: 'ruhend / beitragsfrei' },
  { wert: 'mitversichert', label: 'mitversichert' },
  { wert: 'storniert', label: 'storniert' }
];

export const VERTRAG_ZAHLWEISE = [
  { wert: 'monatlich', label: 'monatlich' },
  { wert: 'vierteljaehrlich', label: 'vierteljährlich' },
  { wert: 'halbjaehrlich', label: 'halbjährlich' },
  { wert: 'jaehrlich', label: 'jährlich' },
  { wert: 'einmalig', label: 'einmalig' }
];

export const GRUNDDATEN_FELDER = [
  { pfad: 'produkt', label: 'Produkt / Tarif', typ: 'text' },
  {
    pfad: 'status',
    label: 'Vertragsstatus',
    typ: 'select',
    optionen: VERTRAG_STATUS,
    tipp: 'Leer = zählt wie bisher mit. Ausdrücklich „storniert" nimmt die Position aus den Aktiva — der Wert steht dem Kunden dann nicht mehr zu.'
  },
  {
    pfad: 'zahlweise',
    label: 'Zahlweise',
    typ: 'select',
    optionen: VERTRAG_ZAHLWEISE,
    tipp: 'Bezieht sich auf das Beitragsfeld. Leer wird als „monatlich" gelesen — so, wie das Feld bisher gemeint war.'
  },
  { pfad: 'beginn', label: 'Vertragsbeginn', typ: 'datum' },
  { pfad: 'vertragstyp', label: 'Vertragstyp', typ: 'text' }
];

export const BANKKONTO_FELDER = [
  {
    pfad: 'art',
    label: 'Kontoart',
    typ: 'select',
    optionen: ['Girokonto', 'Tagesgeldkonto', 'Festgeldkonto', 'Sparbuch', 'Sparkonto'].map(
      (w) => ({
        wert: w,
        label: w
      })
    )
  },
  { pfad: 'bank', label: 'Bank / Institut', typ: 'text' },
  { pfad: 'iban', label: 'IBAN', typ: 'text' },
  { pfad: 'saldo', label: 'Kontostand', typ: 'betrag' },
  {
    pfad: 'saldoStand',
    label: 'Kontostand per',
    typ: 'datum',
    tipp: 'Stichtag des Kontoauszugs. Ohne Datum ist ein Kontostand für die Bank kein Nachweis.'
  },
  { pfad: 'zins', label: 'Zins p.a. (%)', typ: 'text' },
  // Festgeld: die Fälligkeit entscheidet, ob das Geld zum Notartermin
  // VERFÜGBAR ist — für die Eigenkapitalprüfung wichtiger als der Betrag.
  { pfad: 'faelligkeit', label: 'Fälligkeit (Festgeld)', typ: 'datum' },
  {
    pfad: 'prolongation',
    label: 'Automatische Prolongation',
    typ: 'select',
    optionen: [
      { wert: 'ja', label: 'Ja' },
      { wert: 'nein', label: 'Nein' }
    ],
    tipp: 'Verlängert sich das Festgeld automatisch, ist das Kapital zum Auszahlungstermin nicht verfügbar — es zählt dann nicht als Eigenkapital.'
  },
  { pfad: 'dispolimit', label: 'Dispolimit', typ: 'betrag' },
  {
    pfad: 'dispozins',
    label: 'Dispozins (%)',
    typ: 'text',
    tipp: 'Ein ausgeschöpfter Dispo ist eine Verbindlichkeit, kein Guthaben. Negativen Kontostand als Verbindlichkeit erfassen, nicht als negatives Guthaben.'
  },
  { pfad: 'inhaber', label: 'Inhaber', typ: 'select', optionen: INHABER },
  // ANSCHLUSS PSD2 (Martin, 17.08.2026): Bank und Depot werden mit der
  // PSD2-Kontoabfrage nochmals vertieft — Saldo und Stichtag kämen dann aus
  // easyKonto statt von Hand. Die Feldnamen `saldo`/`saldoStand` sind deshalb
  // bewusst neutral gehalten und passen auf einen XS2A-Kontoumsatz.
  ...GRUNDDATEN_FELDER
];

export const BAUSPAR_FELDER = [
  { pfad: 'gesellschaft', label: 'Bausparkasse', typ: 'text' },
  { pfad: 'vnr', label: 'Vertragsnummer', typ: 'text' },
  { pfad: 'summe', label: 'Bausparsumme', typ: 'betrag' },
  { pfad: 'stand', label: 'Guthaben (Stand)', typ: 'betrag' },
  { pfad: 'sparzins', label: 'Sparzins (%)', typ: 'text' },
  { pfad: 'beginn', label: 'Beginn', typ: 'datum' },
  { pfad: 'inhaber', label: 'Inhaber', typ: 'select', optionen: INHABER },
  {
    pfad: 'abgetreten',
    label: 'Abgetreten',
    typ: 'select',
    optionen: [
      { wert: 'ja', label: 'Ja' },
      { wert: 'nein', label: 'Nein' }
    ]
  },
  // Bauspar hat als einzige Position KEINEN fachlichen Diff: für die Sparte
  // `bausparen` existiert in spartenDetails/ gar keine Detailmaske, die
  // Vertragsansicht zeigt dort nur Grunddaten. `beginn` steht oben schon.
  ...GRUNDDATEN_FELDER.filter((f) => f.pfad !== 'beginn')
];

export const LV_FELDER = [
  {
    pfad: 'art',
    label: 'Produktart',
    typ: 'select',
    optionen: [
      { wert: 'klv', label: 'Kapital-LV' },
      { wert: 'flv', label: 'Fondsgebundene LV' },
      { wert: 'prv', label: 'Private Rentenversicherung' },
      { wert: 'riester', label: 'Riester' },
      { wert: 'ruerup', label: 'Rürup' },
      { wert: 'bav', label: 'Betriebliche Altersvorsorge' },
      { wert: 'bu', label: 'Berufsunfähigkeit' },
      { wert: 'risiko', label: 'Risiko-LV' }
    ]
  },
  { pfad: 'gv', label: 'Gesellschaft', typ: 'text' },
  { pfad: 'vnr', label: 'Versicherungsnummer', typ: 'text' },
  { pfad: 'beitrag', label: 'Beitrag / Monat', typ: 'betrag' },
  { pfad: 'rkw', label: 'Rückkaufswert', typ: 'betrag' },
  // Stichtag zum Rückkaufswert. Wichtigstes Einzelfeld des Diffs: der RKW geht
  // über proAnalyseRechnen.js direkt in die Aktiva, und ohne Stichtag nimmt ihn
  // keine Bank an. Quelle: `rueckkaufswertStand` aller Vorsorge-Sparten.
  {
    pfad: 'rkwStand',
    label: 'Rückkaufswert per',
    typ: 'datum',
    tipp: 'Stichtag der Standmitteilung. Banken verlangen einen datierten Nachweis; ein Rückkaufswert ohne Datum wird regelmäßig zurückgewiesen.'
  },
  { pfad: 'ablauf', label: 'Ablaufleistung (garantiert)', typ: 'betrag' },
  // Bewusst ZWEI Felder: die Bank rechnet mit der garantierten Leistung, die
  // Beratung zeigt die Prognose. Ein gemeinsames Feld würde beides vermischen.
  {
    pfad: 'ablaufPrognose',
    label: 'Ablaufleistung inkl. Überschüsse (Prognose)',
    typ: 'betrag',
    tipp: 'Unverbindliche Hochrechnung des Versicherers. Nur die garantierte Leistung ist bankfest — dieses Feld dient der Beratung, nicht der Kalkulation.'
  },
  { pfad: 'todesfallsumme', label: 'Todesfallsumme', typ: 'betrag' },
  { pfad: 'renteMtl', label: 'Garantierte Rente / Monat', typ: 'betrag' },
  { pfad: 'rentenbeginn', label: 'Rentenzahlungsbeginn', typ: 'datum' },
  {
    pfad: 'bezugsrecht',
    label: 'Bezugsrecht',
    typ: 'select',
    optionen: [
      { wert: 'widerruflich', label: 'widerruflich' },
      { wert: 'unwiderruflich', label: 'unwiderruflich' }
    ]
  },
  { pfad: 'bezugsberechtigter', label: 'Bezugsberechtigte(r)', typ: 'text' },
  // Pro kannte bisher nur `inhaber` (at1/at2/beide). Ist ein Kind oder ein
  // Elternteil versichert, war die Zuordnung damit schlicht falsch.
  { pfad: 'versichertePerson', label: 'Versicherte Person', typ: 'text' },
  { pfad: 'versichertePersonGeb', label: 'Versicherte Person geboren am', typ: 'datum' },
  { pfad: 'tarif', label: 'Tarifbezeichnung', typ: 'text' },
  {
    pfad: 'altvertrag2005',
    label: 'Altvertrag (Abschluss vor 2005)',
    typ: 'select',
    optionen: [
      { wert: 'ja', label: 'Ja' },
      { wert: 'nein', label: 'Nein' }
    ],
    tipp: 'Verträge mit Abschluss vor dem 01.01.2005 sind bei mindestens 12 Jahren Laufzeit und 5 Jahren Beitragszahlung in der Ablaufleistung steuerfrei (§ 20 EStG a. F.). Der Unterschied liegt regelmäßig im fünfstelligen Bereich.'
  },
  { pfad: 'inhaber', label: 'Inhaber', typ: 'select', optionen: INHABER },
  ...GRUNDDATEN_FELDER
];

export const DEPOT_FELDER = [
  { pfad: 'bank', label: 'Depotbank', typ: 'text' },
  { pfad: 'depotnr', label: 'Depotnummer', typ: 'text' },
  // Infobutton-Sweep 03.08. (Gruppe A3): `tipp` ist ein optionales Zusatzfeld,
  // das FeldKatalog als ⓘ am Label rendert. Der Text steht hier und nicht in
  // BilanzVollausbau.jsx, weil BEIDE Verbraucher (Pro-Vollausbau und die
  // klassische VermoegensBilanz) denselben Katalog rendern.
  {
    pfad: 'marktwert',
    label: 'Marktwert',
    typ: 'betrag',
    tipp: 'Für Kreditvergabe relevant: aktueller Gesamtmarktwert. Nicht der Einstandswert! Bei schwankungsreichen Depots (Einzelaktien) zählen viele Banken nur 50–70% als Sicherheit. ETF-Depots werden meist höher angerechnet.'
  },
  {
    pfad: 'marktwertStand',
    label: 'Marktwert per',
    typ: 'datum',
    tipp: 'Stichtag des Depotauszugs. Bei schwankungsreichen Depots verlangt die Bank einen aktuellen Stand — ein Wert ohne Datum wird nicht anerkannt.'
  },
  { pfad: 'einstand', label: 'Einstandswert', typ: 'betrag' },
  { pfad: 'sparrate', label: 'Sparrate / Monat', typ: 'betrag' },
  { pfad: 'inhaber', label: 'Inhaber', typ: 'select', optionen: INHABER },
  // ANSCHLUSS PSD2 (Martin, 17.08.2026): wie bei den Bankkonten wird das Depot
  // mit der PSD2-Abfrage vertieft. Die Fondspositionsebene der Vertragsansicht
  // (investment-fonds: WKN/ISIN, Anteile, Agio) bleibt bewusst DRAUSSEN — eine
  // Positionsebene unter der Position sprengt die Vermögensübersicht.
  ...GRUNDDATEN_FELDER
];

export const SACHWERT_FELDER = [
  {
    pfad: 'kat',
    label: 'Kategorie',
    typ: 'select',
    optionen: [
      { wert: 'gold', label: '🥇 Gold (Barren/Münzen)' },
      { wert: 'silber', label: '🥈 Silber' },
      { wert: 'bitcoin', label: '₿ Bitcoin' },
      { wert: 'ethereum', label: 'Ξ Ethereum' },
      { wert: 'kunst', label: '🖼 Kunst' },
      { wert: 'uhren', label: '⌚ Uhren' },
      { wert: 'oldtimer', label: '🚗 Oldtimer' },
      { wert: 'wein', label: '🍷 Wein' },
      { wert: 'sonstig_sw', label: 'Sonstiges' }
    ]
  },
  { pfad: 'beschr', label: 'Beschreibung', typ: 'text' },
  {
    pfad: 'marktwert',
    label: 'Marktwert',
    typ: 'betrag',
    tipp: 'Geschätzter oder geprüfter aktueller Marktwert. Für Kreditvergabe: Banken kalkulieren Sachwerte meist sehr konservativ (30–60% Beleihungswert). Edelmetalle meist besser beleihbar als alternative Assets.'
  },
  { pfad: 'einstand', label: 'Einstandswert', typ: 'betrag' },
  {
    pfad: 'verwahr',
    label: 'Verwahrort',
    typ: 'text',
    tipp: 'Wichtige Dokumente: Bei Gold → Kaufbeleg, Zertifikat. Bei Krypto → Exchange-Nachweis, Wallet-Adresse + Saldo-Screenshot. Bei Kunst → Gutachten. Bei Oldtimer → KFZ-Brief, Gutachten. Bei Beteiligungen → Gesellschaftsvertrag, Beteiligungsnachweis.'
  },
  { pfad: 'inhaber', label: 'Inhaber', typ: 'select', optionen: INHABER }
];

export const FAHRZEUG_FELDER = [
  {
    pfad: 'typ',
    label: 'Typ',
    typ: 'select',
    optionen: [
      { wert: 'pkw', label: 'PKW' },
      { wert: 'suv', label: 'SUV' },
      { wert: 'transpo', label: 'Transporter' },
      { wert: 'lkw', label: 'LKW' },
      { wert: 'motorrad', label: 'Motorrad' },
      { wert: 'wohnmob', label: 'Wohnmobil' },
      { wert: 'boot', label: 'Boot' },
      { wert: 'sonstig', label: 'Sonstiges' }
    ]
  },
  { pfad: 'marke', label: 'Marke', typ: 'text' },
  { pfad: 'modell', label: 'Modell', typ: 'text' },
  { pfad: 'baujahr', label: 'Baujahr', typ: 'text' },
  { pfad: 'km', label: 'Laufleistung (km)', typ: 'text' },
  { pfad: 'marktwert', label: 'Marktwert', typ: 'betrag' },
  { pfad: 'finanziert', label: 'Finanziert', typ: 'bool' }
];

export const BETEILIGUNG_FELDER = [
  { pfad: 'firma', label: 'Firma', typ: 'text' },
  { pfad: 'rechtsform', label: 'Rechtsform', typ: 'text' },
  { pfad: 'hrNr', label: 'HR-Nummer', typ: 'text' },
  {
    pfad: 'art',
    label: 'Art der Beteiligung',
    typ: 'select',
    optionen: [
      { wert: 'gmbh', label: 'GmbH-Anteil' },
      { wert: 'kg', label: 'KG-Anteil' },
      { wert: 'genossenschaft', label: 'Genossenschaftsanteil' },
      { wert: 'still', label: 'Stille Beteiligung' },
      { wert: 'sonstige', label: 'Sonstige' }
    ],
    tipp: 'Bestimmt Haftung und Beleihbarkeit. Ein KG-Anteil haftet anders als ein GmbH-Anteil; stille Beteiligungen sind praktisch nicht beleihbar.'
  },
  { pfad: 'gesamtwert', label: 'Firmen-Gesamtwert', typ: 'betrag' },
  {
    pfad: 'anteil',
    label: 'Anteil (%)',
    typ: 'text',
    tipp: 'Anteil des Halters: bei direkter Beteiligung der Anteil des Kunden, bei „gehalten über" der Anteil der Mutterfirma.'
  },
  { pfad: 'anteilswert', label: 'Anteilswert', typ: 'betrag' },
  {
    pfad: 'zeichnungssumme',
    label: 'Zeichnungssumme',
    typ: 'betrag',
    tipp: 'Eine noch nicht eingezahlte Einlage ist eine Verbindlichkeit, kein Vermögen — Differenz zum Anteilswert beachten.'
  },
  // ANSCHLUSS EASYBIZ (Martin, 17.08.2026): Beteiligungen leiten sich aus
  // EasyBiz ab (Kunde -> EasyBiz -> EasyBaufi). `firma`/`hrNr` sind deshalb
  // bewusst so benannt, dass sie auf einen EasyBiz-Unternehmensdatensatz
  // passen; die Übernahme von dort ist der nächste Schritt.
  {
    pfad: 'mitgesellschafter',
    label: 'Mitgesellschafter',
    typ: 'text',
    tipp: 'Weitere Gesellschafter mit Anteil, z. B. „Pascal Brechtel 50 %". Erscheint in der Beteiligungsgrafik.'
  },
  // Grunddaten für Firmen (Martin 30.09.2026): Vertragsbeginn ist hier das
  // Gründungsdatum (gleicher Pfad `beginn`, keine Datenmigration); Zahlweise
  // und Vertragstyp ergeben bei einer Beteiligung keinen Sinn.
  ...GRUNDDATEN_FELDER.filter((f) => !['zahlweise', 'vertragstyp'].includes(f.pfad)).map((f) =>
    f.pfad === 'beginn'
      ? { ...f, label: 'Gründungsdatum' }
      : f.pfad === 'produkt'
        ? { ...f, label: 'Bemerkung / Bewertung' }
        : f
  )
];

/**
 * Beteiligungsfelder JE POSITION: „gehalten über" bietet die übrigen
 * Beteiligungen an (Mutterfirma) — Grundlage der Beteiligungsgrafik
 * (module/beteiligungen/beteiligungsStruktur.js).
 */
export const beteiligungFelder = (liste) => (position) => {
  const andere = (Array.isArray(liste) ? liste : []).filter(
    (b) => b?.id && b.id !== position?.id && String(b.firma ?? '').trim()
  );
  const gehalten = {
    pfad: 'gehaltenUeber',
    label: 'Gehalten über',
    typ: 'select',
    optionen: [
      { wert: '', label: 'direkt (Kunde selbst)' },
      ...andere.map((b) => ({ wert: b.id, label: b.firma }))
    ],
    tipp: 'Mittelbare Beteiligung: Die Firma gehört einer anderen erfassten Firma. Ihr Wert steckt dann im Wert der Mutter — Anteilswert hier 0 lassen, sonst zählt er doppelt.'
  };
  const i = BETEILIGUNG_FELDER.findIndex((f) => f.pfad === 'gesamtwert');

  return [...BETEILIGUNG_FELDER.slice(0, i), gehalten, ...BETEILIGUNG_FELDER.slice(i)];
};

export const VERBINDLICHKEIT_FELDER = [
  {
    pfad: 'typ',
    label: 'Art',
    typ: 'select',
    optionen: [
      { wert: 'rk', label: 'Ratenkredit / Leasing' },
      { wert: 'pk', label: 'Privatkredit' },
      { wert: 'rah', label: 'Rahmenkredit' },
      { wert: 'kk', label: 'Kreditkarte' },
      { wert: 'av', label: 'Andere Verbindlichkeit' },
      { wert: 'bue', label: 'Bürgschaft (Eventualverbindlichkeit)' }
    ]
  },
  { pfad: 'glaeubiger', label: 'Gläubiger', typ: 'text' },
  { pfad: 'darlehensbetrag', label: 'Ursprungsbetrag', typ: 'betrag' },
  { pfad: 'restschuld', label: 'Restschuld', typ: 'betrag' },
  { pfad: 'rate', label: 'Rate / Monat', typ: 'betrag' }
];

export const IMMO_ANALYSE_FELDER = [
  {
    pfad: 'typ',
    label: 'Objektart',
    typ: 'select',
    optionen: [
      { wert: 'bestand', label: 'Bestandsimmobilie (zählt in Aktiva)' },
      { wert: 'wunsch', label: 'Wunschimmobilie (Finanzierungsobjekt)' }
    ]
  },
  { pfad: 'str', label: 'Straße', typ: 'text' },
  { pfad: 'nr', label: 'Nr.', typ: 'text' },
  { pfad: 'plz', label: 'PLZ', typ: 'text' },
  { pfad: 'ort', label: 'Ort', typ: 'text' },
  { pfad: 'marktwert', label: 'Marktwert', typ: 'betrag' },
  { pfad: 'flaeche', label: 'Wohnfläche (m²)', typ: 'text' },
  { pfad: 'mieteinnahmen', label: 'Mieteinnahmen / Monat', typ: 'betrag' }
];

// immoId-Select wird zur Laufzeit mit den erfassten Objekten befüllt.
export const darlehenFelder = (immoOptionen) => [
  { pfad: 'immoId', label: 'Immobilie', typ: 'select', optionen: immoOptionen },
  {
    pfad: 'art',
    label: 'Darlehensart',
    typ: 'select',
    optionen: [
      'Immobiliendarlehen',
      'Bauspardarlehen',
      'KfW',
      'Nachrangdarlehen',
      'Endfälliges Darlehen'
    ].map((w) => ({ wert: w, label: w }))
  },
  { pfad: 'geber', label: 'Darlehensgeber', typ: 'text' },
  { pfad: 'darlehensbetrag', label: 'Darlehensbetrag', typ: 'betrag' },
  { pfad: 'sollzins', label: 'Sollzins p.a. (%)', typ: 'text' },
  { pfad: 'rate', label: 'Rate / Monat', typ: 'betrag' },
  { pfad: 'zinsbindungJahre', label: 'Zinsbindung (Jahre)', typ: 'text' },
  { pfad: 'laufzeitJahre', label: 'Laufzeit (Jahre)', typ: 'text' },
  { pfad: 'bindStart', label: 'Zinsbindungsbeginn', typ: 'datum' },
  { pfad: 'restschuldAktuell', label: 'Aktuelle Restschuld (manuell)', typ: 'betrag' }
];

export const grundschuldFelder = (immoOptionen) => [
  { pfad: 'immoId', label: 'Immobilie', typ: 'select', optionen: immoOptionen },
  {
    pfad: 'typ',
    label: 'Grundschuldart',
    typ: 'select',
    optionen: [
      { wert: 'buch', label: '📗 Buchgrundschuld' },
      { wert: 'brief', label: '📜 Briefgrundschuld' }
    ]
  },
  { pfad: 'glaeubigerName', label: 'Gläubiger (Bank)', typ: 'text' },
  { pfad: 'betrag', label: 'Grundschuldbetrag', typ: 'betrag' },
  { pfad: 'zins', label: 'Nominalzins formell (%)', typ: 'text' },
  {
    pfad: 'rang',
    label: 'Rangstelle Abt. III',
    typ: 'select',
    optionen: [
      { wert: '1', label: '1. Rang' },
      { wert: '2', label: '2. Rang' },
      { wert: '3', label: '3. Rang' },
      { wert: '4', label: '4. Rang' },
      { wert: '5+', label: '≥5. Rang' },
      { wert: 'vorbehalt', label: 'Rangvorbehalt' },
      { wert: 'ruecktritt', label: 'Rangrücktritt' }
    ]
  },
  {
    pfad: 'szTyp',
    label: 'Sicherungszweckerklärung',
    typ: 'select',
    optionen: [
      { wert: 'eng', label: 'Enge Zweckerklärung (nur dieses Darlehen)' },
      { wert: 'weit', label: 'Weite Zweckerklärung (alle Bankforderungen)' }
    ]
  },
  { pfad: 'szVorhanden', label: 'SZE-Dokument liegt vor', typ: 'bool' },
  // Lücke des Originals bewusst geschlossen: § 800 ZPO ist hier erfassbar.
  { pfad: 'par800', label: '§ 800 ZPO Vollstreckungsunterwerfung', typ: 'bool' },
  { pfad: 'par800Datum', label: 'Unterwerfung vom', typ: 'datum' },
  { pfad: 'briefVerbleib', label: 'Briefverbleib (bei Brief-GS)', typ: 'text' },
  { pfad: 'amtsgericht', label: 'Amtsgericht', typ: 'text' },
  { pfad: 'blatt', label: 'Grundbuchblatt', typ: 'text' },
  { pfad: 'nr', label: 'Lfd. Nr. Abt. III', typ: 'text' }
];
