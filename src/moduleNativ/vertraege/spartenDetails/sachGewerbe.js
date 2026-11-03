/* ── Sach & Gewerbe ─────────────────────────────────────────────
   Abgeleitet aus den Ameise-Archetypen (Betriebshaftpflicht-Wagnis „Firma",
   Wohngebäude-Wagnis) — siehe docs/specs/ameise-vertragsansicht-referenz.md.
   Cyber hat in der Ameise KEIN Detail-Template; die Maske hier ist eine
   fachliche Ergänzung. */

const SEKTION_BETRIEBSSTAETTE = {
  titel: 'Betriebsstätte / Risikoort',
  felder: [
    { key: 'betriebsart', label: 'Betriebsart / Branche', typ: 'text', spalten: 2 },
    { key: 'strasse', label: 'Straße', typ: 'text' },
    { key: 'plz', label: 'PLZ', typ: 'text' },
    { key: 'ort', label: 'Ort', typ: 'text' }
  ]
};

const gebaeudeGewerblich = {
  sparte: 'gebaeude-gewerblich',
  sektionen: [
    {
      titel: 'Gewerbliche Gebäudeversicherung',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme', typ: 'eur' },
        { key: 'wert1914', label: 'Versicherungswert 1914', typ: 'zahl', einheit: 'Mark' },
        { key: 'baujahr', label: 'Baujahr', typ: 'zahl' },
        {
          key: 'bauartklasse',
          label: 'Bauartklasse',
          typ: 'select',
          optionen: ['BAK I', 'BAK II', 'BAK III', 'BAK IV', 'BAK V']
        },
        { key: 'nutzflaeche', label: 'Nutzfläche', typ: 'zahl', einheit: 'qm' },
        { key: 'gebaeudenutzung', label: 'Gebäudenutzung', typ: 'text', spalten: 2 },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'gefahrFeuer', label: 'Feuer', typ: 'checkbox' },
        { key: 'gefahrLeitungswasser', label: 'Leitungswasser', typ: 'checkbox' },
        { key: 'gefahrSturmHagel', label: 'Sturm / Hagel', typ: 'checkbox' },
        { key: 'gefahrElementar', label: 'Elementar', typ: 'checkbox' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

const bauversicherung = {
  sparte: 'bauversicherung',
  sektionen: [
    {
      titel: 'Bauleistungs- / Bauversicherung',
      felder: [
        { key: 'bauvorhaben', label: 'Bauvorhaben', typ: 'text', spalten: 2 },
        { key: 'bausumme', label: 'Bausumme', typ: 'eur' },
        { key: 'bauzeitVon', label: 'Bauzeit von', typ: 'datum' },
        { key: 'bauzeitBis', label: 'Bauzeit bis', typ: 'datum' },
        {
          key: 'bauherrenhaftpflicht',
          label: 'Bauherrenhaftpflicht eingeschlossen',
          typ: 'checkbox'
        },
        { key: 'feuerrohbau', label: 'Feuerrohbauversicherung eingeschlossen', typ: 'checkbox' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Baustelle / Risikoort',
      felder: [
        { key: 'strasse', label: 'Straße', typ: 'text' },
        { key: 'plz', label: 'PLZ', typ: 'text' },
        { key: 'ort', label: 'Ort', typ: 'text' }
      ]
    }
  ]
};

const inhalt = {
  sparte: 'inhalt',
  sektionen: [
    {
      titel: 'Inhaltsversicherung (Geschäftsinhalt)',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme Inhalt', typ: 'eur' },
        { key: 'betriebseinrichtung', label: 'Betriebseinrichtung', typ: 'eur' },
        { key: 'warenVorraete', label: 'Waren / Vorräte', typ: 'eur' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'gefahrFeuer', label: 'Feuer', typ: 'checkbox' },
        { key: 'gefahrEinbruchdiebstahl', label: 'Einbruchdiebstahl', typ: 'checkbox' },
        { key: 'gefahrLeitungswasser', label: 'Leitungswasser', typ: 'checkbox' },
        { key: 'gefahrSturmHagel', label: 'Sturm / Hagel', typ: 'checkbox' },
        { key: 'gefahrElementar', label: 'Elementar', typ: 'checkbox' },
        {
          key: 'betriebsunterbrechung',
          label: 'Kleine Betriebsunterbrechung (BU) eingeschlossen',
          typ: 'checkbox'
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

const multiriskGewerblich = {
  sparte: 'multirisk-gewerblich',
  sektionen: [
    {
      titel: 'MultiRisk (gewerblich)',
      felder: [
        { key: 'tarifname', label: 'Tarif / Produktname', typ: 'text', spalten: 2 },
        { key: 'versicherungssumme', label: 'Gesamtversicherungssumme', typ: 'eur' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Eingeschlossene Bausteine',
      felder: [
        { key: 'bausteinInhalt', label: 'Inhalt / Sach', typ: 'checkbox' },
        { key: 'bausteinBetriebshaftpflicht', label: 'Betriebshaftpflicht', typ: 'checkbox' },
        { key: 'bausteinBetriebsunterbrechung', label: 'Betriebsunterbrechung', typ: 'checkbox' },
        { key: 'bausteinElektronik', label: 'Elektronik', typ: 'checkbox' },
        { key: 'bausteinGlas', label: 'Glas', typ: 'checkbox' },
        { key: 'bausteinTransport', label: 'Transport / Werkverkehr', typ: 'checkbox' }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

const elektronik = {
  sparte: 'elektronik',
  sektionen: [
    {
      titel: 'Elektronikversicherung',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme', typ: 'eur' },
        {
          key: 'geraetegruppen',
          label: 'Versicherte Gerätegruppen',
          typ: 'textarea',
          spalten: 3,
          placeholder: 'z. B. IT-Anlagen, Medizintechnik, Bürotechnik'
        },
        {
          key: 'pauschalOderEinzel',
          label: 'Deckungsform',
          typ: 'select',
          optionen: ['Pauschaldeckung', 'Einzelverzeichnis']
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'softwareDaten', label: 'Software / Daten mitversichert', typ: 'checkbox' },
        { key: 'mehrkosten', label: 'Mehrkosten mitversichert', typ: 'checkbox' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

const technische = {
  sparte: 'technische',
  sektionen: [
    {
      titel: 'Technische Versicherung (Maschinen etc.)',
      felder: [
        {
          key: 'art',
          label: 'Art',
          typ: 'select',
          optionen: [
            'Maschinenversicherung (stationär)',
            'Maschinenversicherung (fahrbar)',
            'Montageversicherung',
            'Maschinen-BU',
            'Sonstige'
          ]
        },
        { key: 'versicherungssumme', label: 'Versicherungssumme', typ: 'eur' },
        {
          key: 'maschinenverzeichnis',
          label: 'Maschinen- / Anlagenverzeichnis',
          typ: 'textarea',
          spalten: 3
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

const ertragsausfall = {
  sparte: 'ertragsausfall',
  sektionen: [
    {
      titel: 'Ertragsausfall- / Betriebsunterbrechungsversicherung',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme (Rohertrag)', typ: 'eur' },
        { key: 'haftzeit', label: 'Haftzeit', typ: 'zahl', einheit: 'Monate' },
        { key: 'karenzzeit', label: 'Karenzzeit', typ: 'zahl', einheit: 'Tage' },
        {
          key: 'ausloesendeGefahren',
          label: 'Auslösende Gefahren',
          typ: 'textarea',
          spalten: 3,
          placeholder: 'z. B. Feuer, Leitungswasser, Maschinenbruch'
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

/* Cyber: in der Ameise ohne Detail-Template — Maske ist fachliche Ergänzung. */
const cyber = {
  sparte: 'cyber',
  sektionen: [
    {
      titel: 'Cyber-Versicherung',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme', typ: 'eur', ergaenzt: true },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur', ergaenzt: true },
        { key: 'jahresumsatz', label: 'Jahresumsatz (Bemessung)', typ: 'eur', ergaenzt: true },
        {
          key: 'eigenschaeden',
          label: 'Eigenschäden (Datenwiederherstellung, BU)',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'drittschaeden',
          label: 'Drittschäden (Haftpflicht)',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'cyberBetrug',
          label: 'Cyber-Betrug / Social Engineering',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'krisendienstleister',
          label: 'Incident Response / Krisendienstleister',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'mfaVorhanden',
          label: 'Multi-Faktor-Authentifizierung vorhanden',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'backupKonzept',
          label: 'Backup-Konzept vorhanden',
          typ: 'checkbox',
          ergaenzt: true
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

const transport = {
  sparte: 'transport',
  sektionen: [
    {
      titel: 'Transportversicherung',
      felder: [
        {
          key: 'art',
          label: 'Art',
          typ: 'select',
          optionen: [
            'Werkverkehr',
            'Warentransport',
            'Frachtführerhaftung (§ 7a GüKG)',
            'Valoren',
            'Sonstige'
          ]
        },
        {
          key: 'versicherungssumme',
          label: 'Versicherungssumme / Maximum je Transport',
          typ: 'eur'
        },
        { key: 'warenart', label: 'Warenart', typ: 'text', spalten: 2 },
        {
          key: 'geltungsbereich',
          label: 'Geltungsbereich',
          typ: 'select',
          optionen: ['Deutschland', 'Europa', 'Weltweit']
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    SEKTION_BETRIEBSSTAETTE
  ]
};

const kaution = {
  sparte: 'kaution',
  sektionen: [
    {
      titel: 'Kautionsversicherung / Bürgschaft',
      felder: [
        {
          key: 'art',
          label: 'Art der Bürgschaft',
          typ: 'select',
          optionen: ['Mietkaution', 'Vertragserfüllung', 'Gewährleistung', 'Anzahlung', 'Sonstige']
        },
        { key: 'buergschaftssumme', label: 'Bürgschafts- / Kautionssumme', typ: 'eur' },
        { key: 'beguenstigter', label: 'Begünstigter (Gläubiger)', typ: 'text', spalten: 2 },
        { key: 'avalrahmen', label: 'Avalrahmen gesamt', typ: 'eur' },
        { key: 'avalprovision', label: 'Avalprovision p. a.', typ: 'prozent' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

export const sachGewerbeSchemas = [
  gebaeudeGewerblich,
  bauversicherung,
  inhalt,
  multiriskGewerblich,
  elektronik,
  technische,
  ertragsausfall,
  cyber,
  transport,
  kaution
];
