/* ── Rechtsschutz ─────────────────────────────────────────────
   Struktur-Sync mit der blau direkt AMEISE (12.07.2026): Elementarprodukte
   Privat-/Firmenrechtsschutz, Umfang-Bausteine je Ja/Nein, SB-Split nach
   empfohlenem/freiem Anwalt. Bestehende Keys stabil, Ergänzungen am Ende. */

const rechtsschutz = {
  sparte: 'rechtsschutz',
  sektionen: [
    {
      titel: 'Versicherte Bausteine / Leistungsarten',
      felder: [
        { key: 'bausteinPrivat', label: 'Privat-Rechtsschutz', typ: 'checkbox' },
        { key: 'bausteinBeruf', label: 'Berufs-Rechtsschutz', typ: 'checkbox' },
        { key: 'bausteinVerkehr', label: 'Verkehrs-Rechtsschutz', typ: 'checkbox' },
        {
          key: 'bausteinWohnenMiete',
          label: 'Wohnungs- & Grundstücks-Rechtsschutz (Mieter)',
          typ: 'checkbox'
        },
        {
          key: 'bausteinVermieter',
          label: 'Vermieter-Rechtsschutz',
          typ: 'checkbox',
          ergaenzt: true
        },
        { key: 'bausteinSteuer', label: 'Steuer-Rechtsschutz (vor Gerichten)', typ: 'checkbox' },
        {
          key: 'bausteinHinweise',
          label: 'Hinweise zu Bausteinen / Leistungsarten',
          typ: 'textarea',
          spalten: 3
        },
        // Ameise-Bausteine
        { key: 'bausteinFahrzeug', label: 'Fahrzeug-Rechtsschutz', typ: 'checkbox' },
        { key: 'bausteinSpezialstraf', label: 'Spezial-Straf-Rechtsschutz', typ: 'checkbox' }
      ]
    },
    {
      titel: 'Versicherter Personenkreis & mitversicherte Risiken',
      felder: [
        {
          key: 'personenkreis',
          label: 'Versicherter Personenkreis',
          typ: 'select',
          optionen: [
            'Single',
            'Single mit Kind(ern)',
            'Familie',
            'Paar ohne Kinder',
            'Senior',
            'Senior Familie',
            'Senior Single'
          ]
        },
        {
          key: 'berufsstatus',
          label: 'Berufsstatus (versichert)',
          typ: 'select',
          optionen: [
            'Arbeitnehmer/Angestellte',
            'Beamte/öffentlicher Dienst',
            'Selbstständig/Freiberufler',
            'Rentner/Pensionär',
            'Nicht erwerbstätig'
          ]
        },
        {
          key: 'anzahlMitversicherteFahrzeuge',
          label: 'Anzahl mitversicherter Fahrzeuge',
          typ: 'zahl',
          einheit: 'Stk.'
        },
        {
          key: 'fahrerschutzEingeschlossen',
          label: 'Fahrer-Rechtsschutz eingeschlossen',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'personenkreisHinweise',
          label: 'Anmerkungen zum versicherten Personenkreis',
          typ: 'textarea',
          spalten: 3
        },
        // Ameise: Kennzeichen des mitversicherten Fahrzeugs
        { key: 'kennzeichen', label: 'Kennzeichen (Fahrzeug-RS)', typ: 'text' }
      ]
    },
    {
      titel: 'Deckung & Konditionen',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme / Deckungssumme', typ: 'eur' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'wartezeit', label: 'Wartezeit', typ: 'zahl', einheit: 'Monate' },
        {
          key: 'geltungsbereich',
          label: 'Geographischer Geltungsbereich',
          typ: 'select',
          optionen: ['Deutschland', 'Europa', 'Welt']
        },
        {
          key: 'telefonischeRechtsberatung',
          label: 'Telefonische Rechtsberatung',
          typ: 'checkbox'
        },
        {
          key: 'mediation',
          label: 'Mediation / außergerichtliche Streitbeilegung',
          typ: 'checkbox'
        },
        { key: 'freieAnwaltswahl', label: 'Freie Anwaltswahl', typ: 'checkbox' },
        // Ameise: SB-Split + unbegrenzte Deckung
        {
          key: 'sbEmpfohlenerAnwalt',
          label: 'SB bei empfohlenem Anwalt des Versicherers',
          typ: 'eur'
        },
        { key: 'sbFreieAnwaltswahl', label: 'SB bei freier Anwaltswahl', typ: 'eur' },
        { key: 'deckungssummeUnbegrenzt', label: 'Unbegrenzte Deckungssumme', typ: 'checkbox' }
      ]
    }
  ]
};

const rechtsschutzFirmen = {
  sparte: 'rechtsschutz-firmen',
  sektionen: [
    {
      titel: 'Firmen-Rechtsschutz',
      felder: [
        { key: 'firmierung', label: 'Firmierung', typ: 'text', spalten: 2 },
        { key: 'betriebsart', label: 'Betriebsart / Branche', typ: 'text' },
        { key: 'anzahlMitarbeiter', label: 'Anzahl Mitarbeiter', typ: 'zahl' },
        { key: 'lohnGehaltssumme', label: 'Lohn- und Gehaltssumme', typ: 'eur' },
        { key: 'jahresumsatz', label: 'Jahresumsatz', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Bausteine',
      felder: [
        { key: 'bausteinFirma', label: 'Firmen-Rechtsschutz (Betrieb)', typ: 'checkbox' },
        {
          key: 'bausteinArbeitgeber',
          label: 'Arbeitgeber-Rechtsschutz (Arbeitsrecht)',
          typ: 'checkbox'
        },
        {
          key: 'bausteinVerkehrFuhrpark',
          label: 'Verkehrs-Rechtsschutz Fuhrpark',
          typ: 'checkbox'
        },
        { key: 'bausteinImmobilien', label: 'Firmen-Immobilien-Rechtsschutz', typ: 'checkbox' },
        { key: 'bausteinStrafrecht', label: 'Spezial-Straf-Rechtsschutz', typ: 'checkbox' },
        {
          key: 'bausteinVertragsrecht',
          label: 'Firmen-Vertrags-Rechtsschutz',
          typ: 'checkbox',
          ergaenzt: true
        },
        { key: 'bausteinInkasso', label: 'Inkasso-Rechtsschutz', typ: 'checkbox', ergaenzt: true }
      ]
    },
    {
      titel: 'Deckung & Konditionen',
      felder: [
        { key: 'deckungssumme', label: 'Deckungssumme', typ: 'eur' },
        { key: 'deckungssummeUnbegrenzt', label: 'Unbegrenzte Deckungssumme', typ: 'checkbox' },
        {
          key: 'sbEmpfohlenerAnwalt',
          label: 'SB bei empfohlenem Anwalt des Versicherers',
          typ: 'eur'
        },
        { key: 'sbFreieAnwaltswahl', label: 'SB bei freier Anwaltswahl', typ: 'eur' },
        { key: 'wartezeit', label: 'Wartezeit', typ: 'zahl', einheit: 'Monate' },
        {
          key: 'geltungsbereich',
          label: 'Geographischer Geltungsbereich',
          typ: 'select',
          optionen: ['Deutschland', 'Europa', 'Welt']
        }
      ]
    }
  ]
};

export const rechtsschutzSchemas = [rechtsschutz, rechtsschutzFirmen];
