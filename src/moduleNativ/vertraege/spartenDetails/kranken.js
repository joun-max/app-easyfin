/* ── Kranken ──────────────────────────────────────────────────────────
   Struktur-Sync aus der blau direkt AMEISE (12.07.2026), siehe
   docs/specs/ameise-vertragsansicht-referenz.md. Krankenvoll folgt der
   Ameise-Familienmaske (VN + Ehepartner + Kinder als wiederholbare
   Personenzeilen), Krankenzusatz dem Elementarprodukt-Muster. */

const KV_ART_OPTIONEN = [
  'GKV - pflichtversichert',
  'GKV - familienversichert',
  'GKV - freiwillig versichert',
  'PKV',
  'Heilfürsorge',
  'ausländische GKV'
];

const krankenvoll = {
  sparte: 'krankenvoll',
  sektionen: [
    {
      titel: 'Private Krankenversicherung',
      felder: [
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
        { key: 'vorversicherung', label: 'Vorversicherung', typ: 'text' },
        { key: 'besonderheiten', label: 'Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Personen',
      wiederholbar: true,
      felder: [
        {
          key: 'rolle',
          label: 'Rolle',
          typ: 'select',
          optionen: ['Erwachsener (VN)', 'Ehepartner', 'Kind', '2. Kind', '3. Kind', '4. Kind']
        },
        { key: 'name', label: 'Vorname, Name', typ: 'text', spalten: 2 },
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
        {
          key: 'geschlecht',
          label: 'Geschlecht',
          typ: 'select',
          optionen: ['männlich', 'weiblich']
        },
        { key: 'beitragKv', label: 'Beitrag KV', typ: 'eur' },
        { key: 'beitragPv', label: 'Beitrag PV (Pflegepflicht)', typ: 'eur' },
        {
          key: 'tarife',
          label: 'Versicherte Tarife',
          typ: 'text',
          spalten: 3,
          placeholder: 'z. B. Ambulant/Stationär/Zahn-Bausteine'
        },
        { key: 'sbGesamt', label: 'SB gesamt', typ: 'eur' },
        { key: 'sbAmbulant', label: 'SB ambulant', typ: 'eur' },
        { key: 'krankengeld1', label: 'Krankengeld (EUR/Tag)', typ: 'eur' },
        { key: 'krankengeld1AbTag', label: 'Krankengeld ab Tag', typ: 'zahl' },
        { key: 'krankengeld2', label: '2. Krankengeld (EUR/Tag)', typ: 'eur' },
        { key: 'krankengeld2AbTag', label: '2. Krankengeld ab Tag', typ: 'zahl' },
        { key: 'krankenhaustagegeld', label: 'Krankenhaustagegeld (EUR/Tag)', typ: 'eur' }
      ]
    },
    {
      titel: 'Beihilfe & Ergänzungen',
      felder: [
        { key: 'beihilfeberechtigt', label: 'Beihilfeberechtigt', typ: 'checkbox', ergaenzt: true },
        { key: 'beihilfesatz', label: 'Beihilfesatz', typ: 'prozent', ergaenzt: true },
        {
          key: 'beitragsentlastungstarif',
          label: 'Beitragsentlastungstarif (mtl.)',
          typ: 'eur',
          ergaenzt: true
        }
      ]
    }
  ]
};

const krankenzusatz = {
  sparte: 'krankenzusatz',
  sektionen: [
    {
      titel: 'Art der Krankenversicherung (Grundschutz)',
      felder: [
        {
          key: 'kvArt',
          label: 'Art der Krankenversicherung',
          typ: 'select',
          optionen: KV_ART_OPTIONEN,
          spalten: 2
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Zusatztarife (Elementarprodukte)',
      wiederholbar: true,
      felder: [
        {
          key: 'art',
          label: 'Baustein',
          typ: 'select',
          optionen: [
            'Zahnzusatz',
            'Stationärer Zusatz-Tarif',
            'Ambulanter Zusatz-Tarif',
            'Krankentagegeld',
            'Pflegezusatz',
            'Sonstige Zusatztarife'
          ]
        },
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
        { key: 'tarifbeitrag', label: 'Tarifbeitrag', typ: 'eur' },
        {
          key: 'leistung',
          label: 'Leistung / Erstattungssatz',
          typ: 'text',
          spalten: 2,
          ergaenzt: true
        }
      ]
    }
  ]
};

const bkv = {
  sparte: 'bkv',
  sektionen: [
    {
      titel: 'Betriebliche Krankenversicherung',
      felder: [
        {
          key: 'traegerunternehmen',
          label: 'Trägerunternehmen (Arbeitgeber)',
          typ: 'text',
          spalten: 2
        },
        { key: 'gruppenvertragsnummer', label: 'Gruppenvertragsnummer', typ: 'text' },
        {
          key: 'finanzierungsart',
          label: 'Finanzierung',
          typ: 'select',
          optionen: ['arbeitgeberfinanziert', 'arbeitnehmerfinanziert', 'mischfinanziert']
        },
        { key: 'budgetProJahr', label: 'Gesundheitsbudget pro Jahr', typ: 'eur', ergaenzt: true },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Bausteine',
      wiederholbar: true,
      felder: [
        {
          key: 'art',
          label: 'Baustein',
          typ: 'select',
          optionen: [
            'Zahnzusatz',
            'Stationär',
            'Ambulant',
            'Vorsorge',
            'Krankentagegeld',
            'Sonstiges'
          ]
        },
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
        { key: 'tarifbeitrag', label: 'Tarifbeitrag', typ: 'eur' }
      ]
    }
  ]
};

const gesetzlicheKrankenkasse = {
  sparte: 'gesetzliche-krankenkasse',
  sektionen: [
    {
      titel: 'Gesetzliche Krankenversicherung',
      felder: [
        {
          key: 'kvArt',
          label: 'Versichertenstatus',
          typ: 'select',
          optionen: ['pflichtversichert', 'familienversichert', 'freiwillig versichert'],
          spalten: 2
        },
        { key: 'versichertennummer', label: 'Versichertennummer', typ: 'text' },
        { key: 'zusatzbeitrag', label: 'Zusatzbeitrag', typ: 'prozent' },
        {
          key: 'wahltarife',
          label: 'Wahltarife / Bonusprogramme',
          typ: 'textarea',
          spalten: 3,
          ergaenzt: true
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

const praxistagegeld = {
  sparte: 'praxistagegeld',
  sektionen: [
    {
      titel: 'Praxisausfall / Praxistagegeld',
      felder: [
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
        { key: 'tagegeld', label: 'Tagegeld (EUR/Tag)', typ: 'eur' },
        { key: 'karenzzeitTage', label: 'Karenzzeit', typ: 'zahl', einheit: 'Tage' },
        { key: 'leistungsdauer', label: 'Leistungsdauer', typ: 'zahl', einheit: 'Monate' },
        { key: 'praxisTaetigkeit', label: 'Praxis / Tätigkeit', typ: 'text', spalten: 2 },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

const reisekranken = {
  sparte: 'reisekranken',
  sektionen: [
    {
      titel: 'Reisekrankenversicherung',
      felder: [
        {
          key: 'art',
          label: 'Art',
          typ: 'select',
          optionen: ['einmalige Reisekrankenversicherung', 'jährliche Reisekrankenversicherung'],
          spalten: 2
        },
        {
          key: 'geltungsbereich',
          label: 'Geltungsbereich',
          typ: 'select',
          optionen: ['weltweit', 'weltweit ohne USA/Kanada', 'Europa']
        },
        { key: 'maxReisedauer', label: 'Max. Reisedauer je Reise', typ: 'zahl', einheit: 'Tage' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'ruecktransport', label: 'Medizinisch sinnvoller Rücktransport', typ: 'checkbox' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Personen',
      wiederholbar: true,
      felder: [
        { key: 'name', label: 'Vorname, Name', typ: 'text', spalten: 2 },
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' }
      ]
    }
  ]
};

export const krankenSchemas = [
  krankenvoll,
  krankenzusatz,
  bkv,
  gesetzlicheKrankenkasse,
  praxistagegeld,
  reisekranken
];
