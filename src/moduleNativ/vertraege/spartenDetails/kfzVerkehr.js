/* ── KFZ & Verkehr ─────────────────────────────────────────────
   Struktur-Sync mit der blau direkt AMEISE (12.07.2026), inkl. der
   GDV-Kataloge aus der Bearbeiten-Maske (SF-Einstufungsgrund, Deckungsart,
   Kennzeichenart, Abstellplatz, Nutzerkreis, Fahrtzweck, Halter/Fahrer).
   Siehe docs/specs/ameise-vertragsansicht-referenz.md. Bestehende
   kfz-pkw-Sektionen/Keys bleiben stabil; Ameise-Ergänzungen am Ende. */

const SF_KLASSEN = ['M', '0', 'S', '1/2', ...Array.from({ length: 60 }, (_, i) => String(i + 1))];

const SF_EINSTUFUNGSGRUENDE = [
  'Kein Einstufungsgrund',
  'Zweitwagenregelung / Zweitkradregelung',
  'Ehegattenregelung',
  'Führerscheinregelung',
  'Verbesserte Zweitwagenregelung',
  'Sondereinstufung für Fahranfänger',
  'Fahrzeugwechsel',
  'Versichererwechsel',
  'SFR-Übertragung gemäß TB 28.1',
  'SFR-Übertragung gemäß TB 26.4',
  'Nochmals verbesserte Zweitwagenregelung',
  'Besondere Vereinbarung',
  'Fremderstwagen (Zweitwagen-Minus)',
  'Arbeitgeber-Plus',
  'Ohne Vorvertrag',
  'Mit Vorvertrag',
  'Eltern-Kind-Regelung',
  'Dienstwagen',
  'Erstversicherung',
  'Tarifumstellung',
  'Begleitetes Fahren ab 17',
  'Einbringung einer natürlichen Person in eine Firma',
  'freie SF-Einstufung (Angleichung an KH)',
  'Betriebsübernahme',
  'Zusatzfahrer'
];

const DECKUNGSARTEN_KH = [
  'Unbegrenzte Deckung',
  'Gesetzliche Mindestdeckungssummen',
  'Sonstige Deckungssummen',
  '2,5 Mio. € Personen / 1 Mio. € pauschal Sach- u. Vermögensschäden',
  '50 Mio. € pauschal / 8 Mio. € je Person',
  '100 Mio. € pauschal / 8 Mio. € je Person',
  '100 Mio. € pauschal / 10 Mio. € je Person',
  '100 Mio. € pauschal / 12 Mio. € je Person',
  '100 Mio. € pauschal / 15 Mio. € je Person'
];

const HALTER_FAHRER_ROLLEN = [
  'Versicherungsnehmer',
  'Ehe-/Lebenspartner',
  'Sohn/Tochter des Versicherungsnehmers',
  'behindertes Kind',
  'Leasinggeber',
  'Kind',
  'Elternteil',
  'Enkelkind',
  'Arbeitgeber',
  'Mitarbeiter',
  'Geschäftsführer',
  'Firma',
  'Firmeninhaber',
  'Autohaus',
  'Sonstiger Verwandter',
  'Sonstige'
];

const FAHRTZWECKE = [
  'Privat oder Verwaltungstätigkeiten',
  'Kundendienst',
  'Handel-/Handwerksbetrieb',
  'Lieferdienst',
  'Kurierdienst',
  'Warenlieferung gegen Entgelt für Dritte',
  'Warenlieferung ohne Entgelt',
  'Taxi',
  'Personenmietwagen',
  'Gewerblicher Reiseverkehr',
  'Spedition',
  'Pflegedienst',
  'Arzneimittel-Auslieferung',
  'Automatenbestückung',
  'Automobilhandel',
  'Fahrzeug der Geschäftsführung',
  'Schausteller',
  'Selbstfahrervermietung',
  'Soziale Zwecke',
  'Sonstiges'
];

const ABSTELLPLAETZE = [
  'Garage (beliebiger Typ)',
  'abschließbare Einzel-/Doppelgarage',
  'Mehrfach-/Tiefgarage (nicht abschließbar)',
  'Carport',
  'gesichertes Grundstück / Carport',
  'gesichertes Grundstück',
  'öffentlicher Stellplatz',
  'nicht vorhanden'
];

/* Ameise-Zusatzsektionen der KFZ-Familie (werden je Variante wiederverwendet). */
const SEKTION_EVB = {
  titel: 'Elektronische Versicherungsbestätigung (eVB)',
  felder: [
    { key: 'evbNummer', label: 'eVB-Nummer', typ: 'text' },
    { key: 'evbErstellt', label: 'Erstellt', typ: 'datum' },
    { key: 'evbGueltigBis', label: 'Gültig bis', typ: 'datum' }
  ]
};

const SEKTION_HALTER_FAHRER = {
  titel: 'Halter & Fahrer',
  felder: [
    { key: 'halter', label: 'Halter', typ: 'select', optionen: HALTER_FAHRER_ROLLEN },
    { key: 'fahrer', label: 'Fahrer', typ: 'select', optionen: HALTER_FAHRER_ROLLEN },
    { key: 'zulassungAufHalter', label: 'Zulassung auf Halter', typ: 'checkbox' }
  ]
};

const kfzPkw = {
  sparte: 'kfz-pkw',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Fahrzeug',
      felder: [
        {
          key: 'amtlKennzeichen',
          label: 'Amtliches Kennzeichen',
          typ: 'text',
          placeholder: 'z.B. K-AB 1234'
        },
        {
          key: 'kennzeichenart',
          label: 'Kennzeichenart',
          typ: 'select',
          optionen: [
            'Normalkennzeichen',
            'Saisonkennzeichen',
            'Wechselkennzeichen',
            'Kurzzeitkennzeichen',
            'Oldtimerkennzeichen (H)',
            'Ausfuhrkennzeichen',
            'Behördenkennzeichen',
            'behördliches Saisonkennzeichen',
            'rotes Kennzeichen',
            'Versicherungskennzeichen',
            'rotes Versicherungskennzeichen'
          ]
        },
        {
          key: 'saisonzeitraum',
          label: 'Saisonzeitraum',
          typ: 'text',
          placeholder: 'z.B. 03 - 10',
          ergaenzt: true
        },
        {
          key: 'herstellerTyp',
          label: 'Hersteller / Typ',
          typ: 'text',
          placeholder: 'z.B. VW Golf 2.0 TDI'
        },
        { key: 'hsn', label: 'HSN', typ: 'text', placeholder: 'z.B. 0603' },
        { key: 'tsn', label: 'TSN', typ: 'text', placeholder: 'z.B. BNA' },
        { key: 'fahrgestellnummer', label: 'Fahrgestellnummer (FIN)', typ: 'text' },
        { key: 'erstzulassung', label: 'Erstzulassung', typ: 'datum' },
        { key: 'leistungKw', label: 'Leistung', typ: 'zahl', einheit: 'kW' },
        { key: 'hubraum', label: 'Hubraum', typ: 'zahl', einheit: 'ccm' },
        { key: 'listenpreis', label: 'Listenneupreis', typ: 'eur' },
        {
          key: 'halterabweichend',
          label: 'Halter abweichend vom Versicherungsnehmer',
          typ: 'checkbox'
        },
        // Ameise-Wagniswerte (PKW-Wagnis)
        { key: 'tachostand', label: 'Tachostand', typ: 'zahl', einheit: 'km' },
        { key: 'neuwert', label: 'Neuwert', typ: 'eur' },
        { key: 'wiederbeschaffungswert', label: 'Wiederbeschaffungswert', typ: 'eur' },
        { key: 'zeitwert', label: 'Zeitwert', typ: 'eur' },
        { key: 'flotte', label: 'Flotte', typ: 'checkbox' },
        {
          key: 'wagniskennziffer',
          label: 'Wagniskennziffer (GDV)',
          typ: 'text',
          placeholder: 'z.B. 112'
        }
      ]
    },
    {
      titel: 'Deckung & Selbstbeteiligung',
      felder: [
        {
          key: 'deckungsart',
          label: 'Deckungsart',
          typ: 'select',
          optionen: ['Haftpflicht', 'Teilkasko', 'Vollkasko']
        },
        { key: 'sbTeilkasko', label: 'SB Teilkasko', typ: 'eur' },
        { key: 'sbVollkasko', label: 'SB Vollkasko', typ: 'eur' },
        { key: 'werkstattbindung', label: 'Werkstattbindung', typ: 'checkbox' },
        { key: 'rabattschutz', label: 'Rabattschutz', typ: 'checkbox' },
        {
          key: 'neuwertentschaedigung',
          label: 'Neuwertentschädigung',
          typ: 'select',
          optionen: ['Keine', '6 Monate', '12 Monate', '24 Monate', '36 Monate']
        },
        { key: 'kfzSchutzbrief', label: 'Kfz-Schutzbrief', typ: 'checkbox', ergaenzt: true },
        {
          key: 'gapDeckung',
          label: 'GAP-Deckung (Leasing/Finanzierung)',
          typ: 'checkbox',
          ergaenzt: true
        },
        // Ameise-Haftpflichtdeckung (GDV)
        {
          key: 'deckungsartKh',
          label: 'Deckungssummen KH (GDV)',
          typ: 'select',
          optionen: DECKUNGSARTEN_KH
        }
      ]
    },
    {
      titel: 'Schadenfreiheit & Einstufung',
      felder: [
        {
          key: 'sfKlasseHaftpflicht',
          label: 'SF-Klasse Haftpflicht',
          typ: 'select',
          optionen: SF_KLASSEN
        },
        {
          key: 'sfKlasseVollkasko',
          label: 'SF-Klasse Vollkasko',
          typ: 'select',
          optionen: SF_KLASSEN
        },
        { key: 'schadenfreieJahre', label: 'Schadenfreie Jahre', typ: 'zahl', einheit: 'Jahre' },
        {
          key: 'typklasseHaftpflicht',
          label: 'Typklasse Haftpflicht',
          typ: 'text',
          placeholder: 'z.B. 17'
        },
        {
          key: 'typklasseTeilkasko',
          label: 'Typklasse Teilkasko',
          typ: 'text',
          placeholder: 'z.B. 22'
        },
        {
          key: 'typklasseVollkasko',
          label: 'Typklasse Vollkasko',
          typ: 'text',
          placeholder: 'z.B. 18'
        },
        { key: 'regionalklasse', label: 'Regionalklasse', typ: 'text', placeholder: 'z.B. 9' },
        { key: 'vorversicherer', label: 'Vorversicherer', typ: 'text', ergaenzt: true },
        // Ameise: SF-Herkunft (GDV)
        {
          key: 'sfEinstufungsgrund',
          label: 'SF-Einstufungsgrund',
          typ: 'select',
          optionen: SF_EINSTUFUNGSGRUENDE
        },
        {
          key: 'sfSondereinstufung',
          label: 'SF-Sondereinstufung',
          typ: 'select',
          optionen: SF_KLASSEN
        },
        { key: 'grundjahr', label: 'Grundjahr', typ: 'zahl', placeholder: 'z.B. 2018' },
        { key: 'praemieHaftpflicht', label: 'Prämie Haftpflicht (brutto)', typ: 'eur' }
      ]
    },
    {
      titel: 'Nutzung & Tarifmerkmale',
      felder: [
        { key: 'jaehrlFahrleistung', label: 'Jährliche Fahrleistung', typ: 'zahl', einheit: 'km' },
        {
          key: 'naechtlicherStellplatz',
          label: 'Nächtlicher Stellplatz',
          typ: 'select',
          optionen: ABSTELLPLAETZE
        },
        {
          key: 'finanzierungsart',
          label: 'Eigentum / Finanzierung / Leasing',
          typ: 'select',
          optionen: ['Eigentum (lastenfrei)', 'Finanzierung', 'Leasing']
        },
        {
          key: 'nutzerkreis',
          label: 'Nutzerkreis',
          typ: 'select',
          optionen: [
            'Nur Versicherungsnehmer',
            'Ehe-/Lebenspartner',
            'Familie',
            'Familienfahrer',
            'Sohn',
            'Tochter',
            'Beliebiger Fahrerkreis'
          ]
        },
        { key: 'juengsterFahrerGeburtsjahr', label: 'Geburtsjahr jüngster Fahrer', typ: 'zahl' },
        {
          key: 'fuehrerscheinerwerb',
          label: 'Führerscheinerwerb (Jahr)',
          typ: 'zahl',
          ergaenzt: true
        },
        {
          key: 'jaehrlicheKilometerstand',
          label: 'Aktueller Kilometerstand',
          typ: 'zahl',
          einheit: 'km',
          ergaenzt: true
        },
        // Ameise-Nutzungsmerkmale
        {
          key: 'nutzungsart',
          label: 'Nutzungsart',
          typ: 'select',
          optionen: [
            'ausschließlich privat',
            'überwiegend privat',
            'privat und geschäftlich',
            'überwiegend geschäftlich',
            'ausschließlich geschäftlich',
            'Taxi',
            'Vermietung',
            'Landwirtschaft',
            'Sonstige'
          ]
        },
        { key: 'begleitetesFahren', label: 'Begleitetes Fahren (BF17)', typ: 'checkbox' },
        { key: 'betriebsausgabe', label: 'Betriebsausgabe', typ: 'checkbox' },
        { key: 'geschaeftsfuehrungsfahrzeug', label: 'Geschäftsführungsfahrzeug', typ: 'checkbox' },
        { key: 'winterdienst', label: 'Winterdienst', typ: 'checkbox' },
        { key: 'fahrtzweck', label: 'Fahrtzweck', typ: 'select', optionen: FAHRTZWECKE },
        { key: 'tarifgruppe', label: 'Tarifgruppe (z. B. B, A, L)', typ: 'text' },
        { key: 'vorsteuerabzugsberechtigt', label: 'Vorsteuerabzugsberechtigt', typ: 'checkbox' }
      ]
    },
    SEKTION_EVB,
    SEKTION_HALTER_FAHRER
  ]
};

/* Fabrik für die weiteren KFZ-Varianten: gleiche Ameise-Struktur, ohne
   Alt-Datenlast (neue Sparten). Kasko-/SF-Sektionen wie PKW. */
function kfzVariante(sparte, fahrzeugLabel, extras = []) {
  return {
    sparte,
    sektionen: [
      {
        titel: 'Allgemein',
        felder: [
          { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
        ]
      },
      {
        titel: `Fahrzeug – ${fahrzeugLabel}`,
        felder: [
          { key: 'amtlKennzeichen', label: 'Amtliches Kennzeichen', typ: 'text' },
          {
            key: 'kennzeichenart',
            label: 'Kennzeichenart',
            typ: 'select',
            optionen: [
              'Normalkennzeichen',
              'Saisonkennzeichen',
              'Wechselkennzeichen',
              'Kurzzeitkennzeichen',
              'Oldtimerkennzeichen (H)',
              'Ausfuhrkennzeichen',
              'Behördenkennzeichen',
              'Versicherungskennzeichen'
            ]
          },
          { key: 'herstellerTyp', label: 'Hersteller / Typ', typ: 'text', spalten: 2 },
          { key: 'hsn', label: 'HSN', typ: 'text' },
          { key: 'tsn', label: 'TSN', typ: 'text' },
          { key: 'fahrgestellnummer', label: 'Fahrgestellnummer (FIN)', typ: 'text' },
          { key: 'erstzulassung', label: 'Erstzulassung', typ: 'datum' },
          { key: 'leistungKw', label: 'Leistung', typ: 'zahl', einheit: 'kW' },
          { key: 'neuwert', label: 'Neuwert', typ: 'eur' },
          { key: 'zeitwert', label: 'Zeitwert', typ: 'eur' },
          { key: 'wagniskennziffer', label: 'Wagniskennziffer (GDV)', typ: 'text' }
        ]
      },
      {
        titel: 'Deckung & Schadenfreiheit',
        felder: [
          {
            key: 'deckungsart',
            label: 'Deckungsart',
            typ: 'select',
            optionen: ['Haftpflicht', 'Teilkasko', 'Vollkasko']
          },
          {
            key: 'deckungsartKh',
            label: 'Deckungssummen KH (GDV)',
            typ: 'select',
            optionen: DECKUNGSARTEN_KH
          },
          { key: 'sbTeilkasko', label: 'SB Teilkasko', typ: 'eur' },
          { key: 'sbVollkasko', label: 'SB Vollkasko', typ: 'eur' },
          {
            key: 'sfKlasseHaftpflicht',
            label: 'SF-Klasse Haftpflicht',
            typ: 'select',
            optionen: SF_KLASSEN
          },
          {
            key: 'sfKlasseVollkasko',
            label: 'SF-Klasse Vollkasko',
            typ: 'select',
            optionen: SF_KLASSEN
          },
          {
            key: 'sfEinstufungsgrund',
            label: 'SF-Einstufungsgrund',
            typ: 'select',
            optionen: SF_EINSTUFUNGSGRUENDE
          },
          { key: 'schutzbrief', label: 'Schutzbrief', typ: 'checkbox' }
        ]
      },
      {
        titel: 'Nutzung',
        felder: [
          {
            key: 'nutzungsart',
            label: 'Nutzungsart',
            typ: 'select',
            optionen: [
              'ausschließlich privat',
              'überwiegend privat',
              'privat und geschäftlich',
              'überwiegend geschäftlich',
              'ausschließlich geschäftlich',
              'Landwirtschaft',
              'Vermietung',
              'Sonstige'
            ]
          },
          {
            key: 'jaehrlFahrleistung',
            label: 'Jährliche Fahrleistung',
            typ: 'zahl',
            einheit: 'km'
          },
          {
            key: 'naechtlicherStellplatz',
            label: 'Nächtlicher Stellplatz',
            typ: 'select',
            optionen: ABSTELLPLAETZE
          },
          { key: 'fahrtzweck', label: 'Fahrtzweck', typ: 'select', optionen: FAHRTZWECKE },
          {
            key: 'nutzerkreis',
            label: 'Nutzerkreis',
            typ: 'select',
            optionen: [
              'Nur Versicherungsnehmer',
              'Ehe-/Lebenspartner',
              'Familie',
              'Beliebiger Fahrerkreis'
            ]
          }
        ]
      },
      ...extras,
      SEKTION_EVB,
      SEKTION_HALTER_FAHRER
    ]
  };
}

const kfzGewerblichePkw = kfzVariante('kfz-gewerbliche-pkw', 'gewerblicher PKW', [
  {
    titel: 'Gewerbliche Merkmale',
    felder: [
      {
        key: 'betriebsart',
        label: 'Betriebsart',
        typ: 'select',
        optionen: ['Eigenbetrieb', 'Nebenbetrieb', 'Lohnbetrieb']
      },
      { key: 'selbstfahrervermiet', label: 'Selbstfahrervermietung', typ: 'checkbox' },
      { key: 'geschaeftsfuehrungsfahrzeug', label: 'Geschäftsführungsfahrzeug', typ: 'checkbox' },
      { key: 'vorsteuerabzugsberechtigt', label: 'Vorsteuerabzugsberechtigt', typ: 'checkbox' }
    ]
  }
]);

const kfzLkw = kfzVariante('kfz-lkw', 'LKW', [
  {
    titel: 'LKW-Merkmale',
    felder: [
      { key: 'zulGesamtgewicht', label: 'Zul. Gesamtgewicht', typ: 'zahl', einheit: 'kg' },
      { key: 'nutzlast', label: 'Nutzlast', typ: 'zahl', einheit: 'kg' },
      {
        key: 'gueterart',
        label: 'Güterart / Verkehrsart',
        typ: 'select',
        optionen: ['Werkverkehr', 'gewerblicher Güterverkehr', 'Gefahrgut', 'Sonstiges']
      }
    ]
  }
]);

const kfzMotorraeder = kfzVariante('kfz-motorraeder', 'Motorrad', [
  {
    titel: 'Motorrad-Merkmale',
    felder: [
      { key: 'hubraum', label: 'Hubraum', typ: 'zahl', einheit: 'ccm' },
      {
        key: 'saisonkennzeichenVon',
        label: 'Saison von (Monat)',
        typ: 'select',
        optionen: [
          'Januar',
          'Februar',
          'März',
          'April',
          'Mai',
          'Juni',
          'Juli',
          'August',
          'September',
          'Oktober',
          'November',
          'Dezember'
        ]
      },
      {
        key: 'saisonkennzeichenBis',
        label: 'Saison bis (Monat)',
        typ: 'select',
        optionen: [
          'Januar',
          'Februar',
          'März',
          'April',
          'Mai',
          'Juni',
          'Juli',
          'August',
          'September',
          'Oktober',
          'November',
          'Dezember'
        ]
      }
    ]
  }
]);

const kfzAnhaenger = kfzVariante('kfz-anhaenger', 'Anhänger', [
  {
    titel: 'Anhänger-Merkmale',
    felder: [
      {
        key: 'anhaengerart',
        label: 'Anhängerart',
        typ: 'select',
        optionen: ['Pkw-Anhänger', 'Wohnwagen', 'Pferdeanhänger', 'Bootsanhänger', 'Sonstiger']
      },
      { key: 'zulGesamtgewicht', label: 'Zul. Gesamtgewicht', typ: 'zahl', einheit: 'kg' }
    ]
  }
]);

const kfzTraktoren = kfzVariante('kfz-traktoren', 'Traktor / Zugmaschine', [
  {
    titel: 'Traktor-Merkmale',
    felder: [
      {
        key: 'betriebsart',
        label: 'Betriebsart',
        typ: 'select',
        optionen: ['Eigenbetrieb', 'Nebenbetrieb', 'Lohnbetrieb']
      },
      { key: 'winterdienst', label: 'Winterdienst', typ: 'checkbox' }
    ]
  }
]);

const kfzWohnmobile = kfzVariante('kfz-wohnmobile', 'Wohnmobil', [
  {
    titel: 'Wohnmobil-Merkmale',
    felder: [
      {
        key: 'aufbauart',
        label: 'Aufbauart',
        typ: 'select',
        optionen: ['Kastenwagen', 'Teilintegriert', 'Vollintegriert', 'Alkoven', 'Sonstiges']
      },
      { key: 'zulGesamtgewicht', label: 'Zul. Gesamtgewicht', typ: 'zahl', einheit: 'kg' },
      {
        key: 'inhaltMitversichert',
        label: 'Inhalt / Campingzubehör mitversichert',
        typ: 'checkbox'
      }
    ]
  }
]);

const boot = {
  sparte: 'boot',
  sektionen: [
    {
      titel: 'Boot / Wassersportfahrzeug',
      felder: [
        {
          key: 'bootsart',
          label: 'Bootsart',
          typ: 'select',
          optionen: [
            'Motorboot',
            'Segelboot',
            'Segelyacht',
            'Motoryacht',
            'Schlauchboot',
            'Jetski',
            'Sonstiges'
          ]
        },
        { key: 'name', label: 'Bootsname', typ: 'text' },
        { key: 'herstellerModell', label: 'Hersteller / Modell', typ: 'text', spalten: 2 },
        { key: 'baujahr', label: 'Baujahr', typ: 'zahl' },
        { key: 'laenge', label: 'Länge', typ: 'zahl', einheit: 'm' },
        { key: 'motorleistung', label: 'Motorleistung', typ: 'zahl', einheit: 'kW' },
        { key: 'rumpfnummer', label: 'Rumpf-/Registriernummer', typ: 'text' },
        { key: 'liegeplatz', label: 'Liegeplatz / Revier', typ: 'text', spalten: 2 },
        {
          key: 'fahrtgebiet',
          label: 'Fahrtgebiet',
          typ: 'select',
          optionen: ['Binnengewässer', 'Küstengewässer', 'Mittelmeer', 'Weltweit']
        }
      ]
    },
    {
      titel: 'Deckung',
      felder: [
        {
          key: 'deckungsart',
          label: 'Deckung',
          typ: 'select',
          optionen: ['Haftpflicht', 'Kasko', 'Haftpflicht + Kasko']
        },
        {
          key: 'kaskoVersicherungssumme',
          label: 'Kasko-Versicherungssumme (fester Taxwert)',
          typ: 'eur'
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung Kasko', typ: 'eur' },
        { key: 'deckungssummeHaftpflicht', label: 'Deckungssumme Haftpflicht', typ: 'eur' },
        { key: 'trailerMitversichert', label: 'Trailer mitversichert', typ: 'checkbox' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

export const kfzVerkehrSchemas = [
  kfzPkw,
  kfzGewerblichePkw,
  kfzLkw,
  kfzMotorraeder,
  kfzAnhaenger,
  kfzTraktoren,
  kfzWohnmobile,
  boot
];
