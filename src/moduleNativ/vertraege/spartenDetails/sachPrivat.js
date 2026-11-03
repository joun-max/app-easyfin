/* ── Sach – Privat ─────────────────────────────────────────────
   Struktur-Sync mit der blau direkt AMEISE (12.07.2026), siehe
   docs/specs/ameise-vertragsansicht-referenz.md. Bestehende Sektionen/Keys
   bleiben stabil; Ameise-Ergänzungen am Sektions-/Schema-Ende. */

const hausrat = {
  sparte: 'hausrat',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 },
        // Ameise „Sach"-Kopf
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text' },
        { key: 'tariflinie', label: 'Tariflinie', typ: 'text' },
        { key: 'bedingungen', label: 'Bedingungen (Stand)', typ: 'text' },
        { key: 'oeffentlicherDienst', label: 'VN im öffentlichen Dienst', typ: 'checkbox' }
      ]
    },
    {
      titel: 'Versichertes Risiko - Wohnung',
      felder: [
        { key: 'wohnflaeche', label: 'Wohnfläche', typ: 'zahl', einheit: 'qm' },
        { key: 'anzahlZimmer', label: 'Anzahl Zimmer', typ: 'zahl', einheit: 'Stk.' },
        {
          key: 'lageWohnung',
          label: 'Lage der Wohnung',
          typ: 'select',
          optionen: [
            'Erdgeschoss',
            'Etagenwohnung',
            'Dachgeschoss',
            'Einfamilienhaus',
            'Doppelhaushälfte',
            'Reihenhaus',
            'Mehrfamilienhaus'
          ]
        },
        {
          key: 'bauartklasse',
          label: 'Bauartklasse (BAK)',
          typ: 'select',
          optionen: ['BAK I (massiv, hart)', 'BAK II', 'BAK III', 'BAK IV', 'BAK V (leicht, weich)']
        },
        { key: 'staendigBewohnt', label: 'Ständig bewohnt', typ: 'checkbox' },
        {
          key: 'sicherungen',
          label: 'Sicherungen / Sicherheitsmerkmale',
          typ: 'textarea',
          spalten: 3,
          placeholder: 'z.B. einbruchhemmende Tür, Alarmanlage, Sicherungsschlösser'
        },
        // Ameise-Risikoadresse + Sicherungseinrichtung
        { key: 'risikoStrasse', label: 'Risikoadresse: Straße', typ: 'text' },
        { key: 'risikoPlz', label: 'Risikoadresse: PLZ', typ: 'text' },
        { key: 'risikoOrt', label: 'Risikoadresse: Ort', typ: 'text' },
        { key: 'fenstersicherung', label: 'Fenstersicherung', typ: 'checkbox' },
        { key: 'alarmanlage', label: 'Alarmanlage', typ: 'checkbox' },
        { key: 'tuerensicherung', label: 'Türensicherungen', typ: 'checkbox' },
        { key: 'sicherheitsstufe', label: 'Sicherheitsstufe', typ: 'text' }
      ]
    },
    {
      titel: 'Versicherungssumme',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme (Hausrat)', typ: 'eur' },
        {
          key: 'unterversicherungsverzicht',
          label: 'Unterversicherungsverzicht (qm-Pauschale)',
          typ: 'checkbox'
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'vorschaeden', label: 'Vorschäden (letzte 5 Jahre)', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Gefahren',
      felder: [
        { key: 'gefahrFeuer', label: 'Feuer', typ: 'checkbox' },
        { key: 'gefahrLeitungswasser', label: 'Leitungswasser', typ: 'checkbox' },
        { key: 'gefahrEinbruchdiebstahl', label: 'Einbruchdiebstahl / Raub', typ: 'checkbox' },
        { key: 'gefahrSturmHagel', label: 'Sturm / Hagel', typ: 'checkbox' },
        { key: 'gefahrElementar', label: 'Erweiterte Elementargefahren', typ: 'checkbox' },
        { key: 'ueberspannungsschaeden', label: 'Überspannungsschäden (Blitz)', typ: 'checkbox' },
        {
          key: 'grobeFahrlaessigkeit',
          label: 'Grobe Fahrlässigkeit mitversichert',
          typ: 'checkbox'
        },
        {
          key: 'grobeFahrlaessigkeitQuote',
          label: 'Entschädigungsquote grobe Fahrlässigkeit',
          typ: 'prozent'
        }
      ]
    },
    {
      titel: 'Erweiterungen & Sublimits',
      felder: [
        { key: 'fahrraddiebstahlVs', label: 'Fahrraddiebstahl-Versicherungssumme', typ: 'eur' },
        { key: 'wertsachenSublimit', label: 'Wertsachen-Sublimit', typ: 'eur' },
        {
          key: 'wertsachenAnteilProzent',
          label: 'Wertsachen-Sublimit (% der VS)',
          typ: 'prozent',
          ergaenzt: true
        },
        { key: 'aussenversicherungVs', label: 'Außenversicherung', typ: 'eur', ergaenzt: true },
        {
          key: 'glasbruchEingeschlossen',
          label: 'Glasbruch eingeschlossen',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'diebstahlAusKfz',
          label: 'Diebstahl aus Kfz mitversichert',
          typ: 'checkbox',
          ergaenzt: true
        },
        { key: 'hotelkosten', label: 'Hotelkosten nach Schaden', typ: 'eur', ergaenzt: true },
        // Ameise-Einschlüsse mit Betragsgrenzen
        { key: 'elektronikEingeschlossen', label: 'Elektronik eingeschlossen', typ: 'checkbox' },
        { key: 'elektronikBis', label: 'Elektronik bis', typ: 'eur' },
        { key: 'wertsachenerhoehung', label: 'Wertsachenerhöhung', typ: 'checkbox' }
      ]
    },
    // Ameise „Gefahrenerhöhungen" (neue Sektion am Ende)
    {
      titel: 'Gefahrenerhöhungen',
      felder: [
        { key: 'tageUnbewohnt', label: 'Anzahl Tage unbewohnt', typ: 'zahl', einheit: 'Tage' },
        { key: 'unterStrassenniveau', label: 'Unter Straßenniveau', typ: 'checkbox' },
        {
          key: 'gefaehrdungNachbarschaft',
          label: 'Besondere Gefährdung Nachbarschaft',
          typ: 'checkbox'
        },
        {
          key: 'gefahrenerhoehung',
          label: 'Gefahrenerhöhung (Beschreibung)',
          typ: 'textarea',
          spalten: 3
        }
      ]
    }
  ]
};

const wohngebaeude = {
  sparte: 'wohngebaeude',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 },
        // Ameise-Kopf
        { key: 'gefahrenerhoehung', label: 'Gefahrenerhöhung', typ: 'text', spalten: 2 },
        {
          key: 'ablehnungAndereGesellschaft',
          label: 'Ablehnung durch andere Gesellschaft',
          typ: 'checkbox'
        }
      ]
    },
    {
      titel: 'Versichertes Gebäude',
      felder: [
        { key: 'strasse', label: 'Straße und Hausnummer', typ: 'text', spalten: 2 },
        { key: 'plz', label: 'PLZ', typ: 'text' },
        { key: 'ort', label: 'Ort', typ: 'text', spalten: 2 },
        { key: 'baujahr', label: 'Baujahr', typ: 'zahl' },
        { key: 'wohnflaeche', label: 'Wohnfläche', typ: 'zahl', einheit: 'qm' },
        { key: 'anzahlWohneinheiten', label: 'Anzahl Wohneinheiten', typ: 'zahl', einheit: 'Stk.' },
        {
          key: 'gebaeudetyp',
          label: 'Gebäudetyp',
          typ: 'select',
          optionen: [
            'Einfamilienhaus',
            'Zweifamilienhaus',
            'Mehrfamilienhaus',
            'Doppelhaushälfte',
            'Reihenhaus',
            'Wohnung / Eigentumswohnung'
          ]
        },
        {
          key: 'nutzung',
          label: 'Nutzung',
          typ: 'select',
          optionen: ['Eigennutzung', 'vermietet', 'gemischt genutzt', 'unbewohnt / leerstehend']
        },
        {
          key: 'unterkellerung',
          label: 'Unterkellerung',
          typ: 'select',
          optionen: ['voll unterkellert', 'teilunterkellert', 'nicht unterkellert']
        },
        // Ameise-Gebäudemerkmale
        { key: 'staendigBewohnt', label: 'Ständig bewohnt', typ: 'checkbox' },
        { key: 'vnIstBewohner', label: 'VN ist Bewohner', typ: 'checkbox' },
        { key: 'denkmalschutz', label: 'Denkmalschutz', typ: 'checkbox' },
        { key: 'lehmHolzwaende', label: 'Lehm- oder Holzwände', typ: 'checkbox' },
        { key: 'solaranlage', label: 'Solaranlage (Solarthermie)', typ: 'checkbox' },
        { key: 'schwimmbadSauna', label: 'Schwimmbad / Sauna / Whirlpool', typ: 'checkbox' },
        { key: 'anzahlGaragen', label: 'Anzahl Garagen', typ: 'zahl', einheit: 'Stk.' },
        { key: 'anzahlCarports', label: 'Anzahl Carports', typ: 'zahl', einheit: 'Stk.' }
      ]
    },
    {
      titel: 'Bauausführung',
      felder: [
        {
          key: 'bauartklasse',
          label: 'Bauartklasse (BAK)',
          typ: 'select',
          optionen: [
            'BAK I (massiv, hart)',
            'BAK II',
            'BAK III',
            'BAK IV',
            'BAK V (Fertigbau)',
            'Fachwerk'
          ]
        },
        { key: 'dachung', label: 'Dachung', typ: 'select', optionen: ['hart', 'weich'] },
        { key: 'fertighaus', label: 'Fertighaus', typ: 'checkbox' }
      ]
    },
    {
      titel: 'Versicherte Gefahren',
      felder: [
        { key: 'gefahrFeuer', label: 'Feuer (Brand, Blitzschlag, Explosion)', typ: 'checkbox' },
        { key: 'gefahrLeitungswasser', label: 'Leitungswasser', typ: 'checkbox' },
        { key: 'gefahrSturmHagel', label: 'Sturm / Hagel', typ: 'checkbox' },
        { key: 'gefahrElementar', label: 'Elementarschäden', typ: 'checkbox' },
        { key: 'gefahrGlasbruch', label: 'Glasbruch', typ: 'checkbox' },
        { key: 'gefahrUeberspannung', label: 'Überspannung durch Blitz', typ: 'checkbox' },
        {
          key: 'groberFahrlaessigkeitVerzicht',
          label: 'Verzicht auf Einrede der groben Fahrlässigkeit',
          typ: 'checkbox'
        },
        // Ameise: unbenannte Gefahren
        { key: 'gefahrUnbenannt', label: 'Unbenannte Gefahren', typ: 'checkbox' }
      ]
    },
    {
      titel: 'Versicherungssummen & Selbstbeteiligung',
      felder: [
        {
          key: 'wert1914',
          label: 'Versicherungswert 1914',
          typ: 'zahl',
          einheit: 'Mark',
          ergaenzt: true
        },
        { key: 'versicherungssumme', label: 'Versicherungssumme (gleitender Neuwert)', typ: 'eur' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        {
          key: 'selbstbeteiligungElementar',
          label: 'Selbstbeteiligung Elementar',
          typ: 'eur',
          ergaenzt: true
        },
        { key: 'unterversicherungsverzicht', label: 'Unterversicherungsverzicht', typ: 'checkbox' }
      ]
    },
    // Ameise: Photovoltaik + Sanierungen (neue Sektionen am Ende)
    {
      titel: 'Photovoltaikanlage',
      felder: [
        { key: 'pvVorhanden', label: 'Photovoltaikanlage vorhanden', typ: 'checkbox' },
        { key: 'pvAnschaffungsjahr', label: 'Anschaffungsjahr', typ: 'zahl' },
        { key: 'pvAnschaffungskosten', label: 'Anschaffungskosten', typ: 'eur' }
      ]
    },
    {
      titel: 'Sanierungen',
      wiederholbar: true,
      felder: [
        {
          key: 'art',
          label: 'Art der Sanierung',
          typ: 'select',
          optionen: [
            'Dach',
            'Heizung',
            'Elektrik',
            'Wasserleitungen / Rohre',
            'Fenster',
            'Fassade / Dämmung',
            'Sonstige'
          ]
        },
        { key: 'jahr', label: 'Jahr der Sanierung', typ: 'zahl' },
        { key: 'kosten', label: 'Kosten', typ: 'eur' }
      ]
    }
  ]
};

const glasbruch = {
  sparte: 'glasbruch',
  sektionen: [
    {
      titel: 'Glasversicherung',
      felder: [
        {
          key: 'objektart',
          label: 'Versichertes Objekt',
          typ: 'select',
          optionen: ['Wohnung', 'Einfamilienhaus', 'Gewerbeobjekt', 'Wintergarten', 'Sonstiges']
        },
        { key: 'wohnflaeche', label: 'Wohn-/Nutzfläche', typ: 'zahl', einheit: 'qm' },
        {
          key: 'gebaeudeUndMobiliarverglasung',
          label: 'Gebäude- und Mobiliarverglasung',
          typ: 'checkbox'
        },
        { key: 'wintergarten', label: 'Wintergarten / Glasanbau mitversichert', typ: 'checkbox' },
        { key: 'glaskeramikKochflaechen', label: 'Glaskeramik-Kochflächen', typ: 'checkbox' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Risikoort',
      felder: [
        { key: 'strasse', label: 'Straße', typ: 'text' },
        { key: 'plz', label: 'PLZ', typ: 'text' },
        { key: 'ort', label: 'Ort', typ: 'text' }
      ]
    }
  ]
};

export const sachPrivatSchemas = [hausrat, wohngebaeude, glasbruch];
