/* ── Unfall & Gesundheit ─────────────────────────────────────────────
   Struktur-Sync mit der blau direkt AMEISE (12.07.2026): Unfall folgt dem
   Elementarprodukt-Muster (Unfall-/Einkommensversicherung, Dynamik,
   Bezugsberechtigte Person, Gesundheitsangaben). Bestehende Keys stabil. */

const unfall = {
  sparte: 'unfall',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        {
          key: 'tarifvariante',
          label: 'Tarifvariante',
          typ: 'select',
          optionen: ['Basis', 'Komfort', 'Premium', 'Kinder-Unfall', 'Senioren-Unfall']
        },
        {
          key: 'geltungsbereich',
          label: 'Geltungsbereich',
          typ: 'select',
          optionen: ['weltweit', 'Europa', 'Deutschland']
        },
        { key: 'dynamik', label: 'Dynamik', typ: 'prozent' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 },
        // Ameise-Elementarprodukt-Merkmale
        {
          key: 'produktart',
          label: 'Produktart',
          typ: 'select',
          optionen: ['Unfallversicherung', 'Einkommensversicherung (Unfallrente)']
        },
        { key: 'oeffentlicherDienst', label: 'VN im öffentlichen Dienst', typ: 'checkbox' },
        { key: 'gesundheitsangaben', label: 'Gesundheitsangaben', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Personen',
      wiederholbar: true,
      felder: [
        { key: 'name', label: 'Name', typ: 'text', spalten: 2 },
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
        { key: 'berufTaetigkeit', label: 'Beruf / Tätigkeit', typ: 'text', spalten: 2 },
        { key: 'gefahrengruppe', label: 'Gefahrengruppe', typ: 'select', optionen: ['A', 'B'] },
        { key: 'grundsumme', label: 'Grundsumme Invalidität', typ: 'eur' },
        { key: 'progression', label: 'Progression', typ: 'prozent' },
        // Ameise: Bezugsberechtigte
        { key: 'bezugsberechtigt', label: 'Bezugsberechtigte Person', typ: 'text', spalten: 2 }
      ]
    },
    {
      titel: 'Leistungen & Versicherungssummen',
      felder: [
        {
          key: 'invaliditaetsleistung',
          label: 'Invaliditätsleistung (Vollinvalidität)',
          typ: 'eur'
        },
        { key: 'todesfallsumme', label: 'Todesfallsumme', typ: 'eur' },
        { key: 'unfallrente', label: 'Unfallrente (monatlich)', typ: 'eur' },
        {
          key: 'unfallrenteAbInvaliditaet',
          label: 'Unfallrente ab Invaliditätsgrad',
          typ: 'prozent'
        },
        { key: 'uebergangsleistung', label: 'Übergangsleistung', typ: 'eur' },
        { key: 'tagegeld', label: 'Tagegeld (pro Tag)', typ: 'eur' },
        { key: 'krankenhaustagegeld', label: 'Krankenhaustagegeld (pro Tag)', typ: 'eur' },
        { key: 'genesungsgeld', label: 'Genesungsgeld (pro Tag)', typ: 'eur' },
        {
          key: 'gliedertaxe',
          label: 'Gliedertaxe',
          typ: 'select',
          optionen: ['Standard', 'verbessert']
        }
      ]
    },
    {
      titel: 'Kosten & Zusatzleistungen',
      felder: [
        { key: 'bergungskosten', label: 'Bergungskosten', typ: 'eur' },
        { key: 'kosmetischeOperationen', label: 'Kosmetische Operationen', typ: 'eur' },
        { key: 'soforthilfeKnochenbruch', label: 'Sofortleistung bei Knochenbruch', typ: 'eur' },
        { key: 'kurkostenbeihilfe', label: 'Kurkostenbeihilfe', typ: 'eur' },
        {
          key: 'mitwirkungsanteilVerzichtAb',
          label: 'Verzicht auf Mitwirkungsanteil ab',
          typ: 'prozent',
          ergaenzt: true
        },
        {
          key: 'rehaManagement',
          label: 'Reha-Management / Assistance',
          typ: 'checkbox',
          ergaenzt: true
        },
        { key: 'roomingIn', label: 'Rooming-in / Mitaufnahme', typ: 'checkbox', ergaenzt: true }
      ]
    }
  ]
};

const dreadDisease = {
  sparte: 'dread-disease',
  sektionen: [
    {
      titel: 'Dread-Disease-Versicherung (schwere Krankheiten)',
      felder: [
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
        { key: 'versicherungssumme', label: 'Versicherungssumme (Einmalleistung)', typ: 'eur' },
        { key: 'anzahlKrankheiten', label: 'Anzahl versicherter Krankheitsbilder', typ: 'zahl' },
        { key: 'wartezeit', label: 'Wartezeit', typ: 'zahl', einheit: 'Monate' },
        {
          key: 'karenzzeitUeberleben',
          label: 'Überlebenszeitraum (Karenz)',
          typ: 'zahl',
          einheit: 'Tage'
        },
        { key: 'endalter', label: 'Endalter', typ: 'zahl', einheit: 'Jahre' },
        { key: 'nachversicherungsgarantie', label: 'Nachversicherungsgarantie', typ: 'checkbox' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Person(en)',
      wiederholbar: true,
      felder: [
        { key: 'name', label: 'Vorname, Name', typ: 'text', spalten: 2 },
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
        { key: 'berufTaetigkeit', label: 'Beruf / Tätigkeit', typ: 'text', spalten: 2 },
        {
          key: 'raucherstatus',
          label: 'Raucherstatus',
          typ: 'select',
          optionen: ['Nichtraucher', 'Raucher']
        }
      ]
    }
  ]
};

const grundfaehigkeiten = {
  sparte: 'grundfaehigkeiten',
  sektionen: [
    {
      titel: 'Grundfähigkeitsversicherung',
      felder: [
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
        { key: 'renteMonatlich', label: 'Monatliche Rente', typ: 'eur' },
        { key: 'leistungsdauerEndalter', label: 'Leistungsdauer bis Endalter', typ: 'zahl' },
        {
          key: 'kategorie',
          label: 'Leistungskatalog',
          typ: 'select',
          optionen: ['Basis-Fähigkeiten', 'erweiterter Katalog', 'Premium inkl. Psyche-Option']
        },
        { key: 'karenzzeit', label: 'Karenzzeit', typ: 'zahl', einheit: 'Monate' },
        { key: 'beitragsdynamik', label: 'Beitragsdynamik', typ: 'prozent' },
        { key: 'leistungsdynamik', label: 'Leistungsdynamik', typ: 'prozent' },
        { key: 'nachversicherungsgarantie', label: 'Nachversicherungsgarantie', typ: 'checkbox' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Person(en)',
      wiederholbar: true,
      felder: [
        { key: 'name', label: 'Vorname, Name', typ: 'text', spalten: 2 },
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
        { key: 'berufTaetigkeit', label: 'Beruf / Tätigkeit', typ: 'text', spalten: 2 }
      ]
    }
  ]
};

export const unfallGesundheitSchemas = [unfall, dreadDisease, grundfaehigkeiten];
