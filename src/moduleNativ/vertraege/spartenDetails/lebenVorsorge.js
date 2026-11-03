/* ── Leben & Vorsorge ─────────────────────────────────────────────
   Struktur-Sync mit der blau direkt AMEISE (12.07.2026), siehe
   docs/specs/ameise-vertragsansicht-referenz.md. Bestehende
   risikoleben-/berufsunfaehigkeit-Sektionen bleiben stabil,
   Ameise-Ergänzungen am Sektions-/Schema-Ende. */

/* Ameise-Wagnis „Versicherte Person" (Vorsorge-Familie). */
const WAGNIS_PERSON_FELDER = [
  { key: 'nachname', label: 'Nachname', typ: 'text' },
  { key: 'vorname', label: 'Vorname', typ: 'text' },
  {
    key: 'geschlecht',
    label: 'Geschlecht',
    typ: 'select',
    optionen: ['männlich', 'weiblich', 'divers']
  },
  { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
  { key: 'berufsbezeichnung', label: 'Berufsbezeichnung', typ: 'text' }
];

const risikoleben = {
  sparte: 'risikoleben',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 },
        // Ameise „Todesfallabsicherung"
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
        { key: 'endalter', label: 'Endalter', typ: 'zahl', einheit: 'Jahre' },
        { key: 'dynamikMin', label: 'Dynamik (min)', typ: 'prozent' },
        { key: 'dynamikMax', label: 'Dynamik (max)', typ: 'prozent' }
      ]
    },
    {
      titel: 'Versicherte Person(en)',
      wiederholbar: true,
      felder: [
        {
          key: 'versichertePerson',
          label: 'Versicherte Person',
          typ: 'text',
          spalten: 2,
          placeholder: 'Vor- und Nachname'
        },
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
        {
          key: 'raucherstatus',
          label: 'Raucherstatus',
          typ: 'select',
          optionen: ['Nichtraucher', 'Raucher']
        },
        {
          key: 'berufTaetigkeit',
          label: 'Beruf / ausgeübte Tätigkeit',
          typ: 'text',
          spalten: 2,
          placeholder: 'z.B. kaufmännischer Angestellter'
        },
        {
          key: 'gesundheitspruefung',
          label: 'Gesundheitsprüfung',
          typ: 'select',
          optionen: [
            'Volle Gesundheitsprüfung',
            'Vereinfachte Gesundheitsprüfung',
            'Ohne Gesundheitsprüfung'
          ]
        },
        { key: 'risikozuschlag', label: 'Risikozuschlag', typ: 'prozent' },
        {
          key: 'erschwerungen',
          label: 'Vorerkrankungen / Erschwerungen / Ausschlüsse',
          typ: 'textarea',
          spalten: 3
        },
        // Ameise-Personenmerkmale
        {
          key: 'geschlecht',
          label: 'Geschlecht',
          typ: 'select',
          optionen: ['männlich', 'weiblich', 'divers']
        },
        { key: 'motorradfahrer', label: 'Motorradfahrer', typ: 'checkbox' }
      ]
    },
    {
      titel: 'Versicherungsleistung & Verlauf',
      felder: [
        {
          key: 'versicherungssumme',
          label: 'Versicherungssumme (Todesfallleistung)',
          typ: 'eur',
          spalten: 2
        },
        { key: 'laufzeit', label: 'Laufzeit', typ: 'zahl', einheit: 'Jahre' },
        {
          key: 'summenverlauf',
          label: 'Summenverlauf',
          typ: 'select',
          optionen: ['konstant', 'linear fallend', 'annuitätisch fallend'],
          spalten: 2
        },
        {
          key: 'annuitaetszins',
          label: 'Annuitätszins (bei fallender Summe)',
          typ: 'prozent',
          ergaenzt: true
        },
        {
          key: 'verbundeneLeben',
          label: 'Verbundene Leben (2. Person mitversichert)',
          typ: 'checkbox',
          spalten: 2
        },
        { key: 'nachversicherungsgarantie', label: 'Nachversicherungsgarantie', typ: 'checkbox' }
      ]
    },
    {
      titel: 'Bezugsrecht & Verwendungszweck',
      felder: [
        {
          key: 'bezugsrecht',
          label: 'Bezugsrecht',
          typ: 'select',
          optionen: ['widerruflich', 'unwiderruflich']
        },
        {
          key: 'bezugsberechtigter',
          label: 'Bezugsberechtigte(r)',
          typ: 'text',
          spalten: 2,
          placeholder: 'z.B. Ehepartner, finanzierende Bank'
        },
        {
          key: 'verknuepfungDarlehen',
          label: 'Verknüpfung Darlehen / Restschuld',
          typ: 'text',
          spalten: 3,
          placeholder: 'Darlehensnummer / abgesichertes Objekt',
          ergaenzt: true
        },
        { key: 'abtretung', label: 'Abtretung an Kreditinstitut', typ: 'checkbox', ergaenzt: true }
      ]
    }
  ]
};

const berufsunfaehigkeit = {
  sparte: 'berufsunfaehigkeit',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        {
          key: 'versicherungsart',
          label: 'Versicherungsart',
          typ: 'select',
          optionen: [
            'Selbstständige Berufsunfähigkeitsversicherung (SBU)',
            'Berufsunfähigkeits-Zusatzversicherung (BUZ)',
            'Erwerbsunfähigkeitsversicherung',
            'Pflegerentenversicherung'
          ]
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 },
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 }
      ]
    },
    {
      titel: 'Versicherte Leistung',
      felder: [
        { key: 'buRenteMonatlich', label: 'BU-Rente monatlich', typ: 'eur' },
        {
          key: 'leistungsdauerEndalter',
          label: 'Leistungsdauer bis Endalter',
          typ: 'zahl',
          placeholder: 'z.B. 67'
        },
        {
          key: 'buGrad',
          label: 'Leistungsauslösender BU-Grad',
          typ: 'prozent',
          placeholder: 'i.d.R. 50'
        },
        { key: 'karenzzeit', label: 'Karenzzeit', typ: 'zahl', einheit: 'Monate' },
        { key: 'beitragsdynamik', label: 'Beitragsdynamik', typ: 'prozent' },
        { key: 'leistungsdynamik', label: 'Leistungsdynamik (im Leistungsfall)', typ: 'prozent' },
        { key: 'nachversicherungsgarantie', label: 'Nachversicherungsgarantie', typ: 'checkbox' },
        // Ameise-Laufzeiten & Bausteine
        { key: 'versicherungsdauerBis', label: 'Versicherungsdauer bis', typ: 'datum' },
        { key: 'leistungsdauerBis', label: 'Leistungsdauer bis', typ: 'datum' },
        { key: 'beitragszahldauerBis', label: 'Beitragszahldauer bis', typ: 'datum' },
        { key: 'beitragsbefreiungBeiBu', label: 'Beitragsbefreiung bei BU', typ: 'checkbox' }
      ]
    },
    {
      titel: 'Berufliche Einstufung',
      felder: [
        { key: 'ausgeuebterBeruf', label: 'Ausgeübter Beruf', typ: 'text', spalten: 2 },
        {
          key: 'beruflicheStellung',
          label: 'Berufliche Stellung',
          typ: 'select',
          optionen: [
            'Angestellter',
            'Arbeiter',
            'Beamter',
            'Selbstständiger',
            'Freiberufler',
            'Auszubildender',
            'Student',
            'Schüler',
            'Hausfrau/Hausmann'
          ]
        },
        {
          key: 'berufsgruppe',
          label: 'Berufsgruppe / Einstufung',
          typ: 'text',
          placeholder: 'z.B. BG 1+',
          ergaenzt: true
        }
      ]
    },
    {
      titel: 'Leistungsprüfung & Bedingungen',
      felder: [
        {
          key: 'prognosezeitraum',
          label: 'Prognosezeitraum',
          typ: 'select',
          optionen: ['6 Monate', '12 Monate']
        },
        {
          key: 'abstrakteVerweisungAusgeschlossen',
          label: 'Verzicht auf abstrakte Verweisung',
          typ: 'checkbox'
        },
        {
          key: 'verzichtKonkreteVerweisung',
          label: 'Verzicht auf konkrete Verweisung',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'rueckwirkendeLeistung',
          label: 'Rückwirkende Leistung ab BU-Beginn',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'weltweiterSchutz',
          label: 'Weltweiter Versicherungsschutz',
          typ: 'checkbox',
          ergaenzt: true
        }
      ]
    },
    {
      titel: 'Gesundheitsprüfung',
      felder: [
        { key: 'risikozuschlag', label: 'Risikozuschlag', typ: 'prozent' },
        {
          key: 'leistungsausschluss',
          label: 'Leistungsausschluss',
          typ: 'text',
          spalten: 2,
          ergaenzt: true
        },
        {
          key: 'gesundheitszustand',
          label: 'Gesundheitszustand / Vorerkrankungen',
          typ: 'textarea',
          spalten: 3
        }
      ]
    }
  ]
};

/* Ameise-Struktur „Rente" als Template der kapitalbildenden Vorsorge-Familie. */
function vorsorgeSchema(sparte, titel, extraFelder = []) {
  return {
    sparte,
    sektionen: [
      {
        titel,
        felder: [
          {
            key: 'art',
            label: 'Art',
            typ: 'select',
            optionen: ['klassisch', 'fondsgebunden', 'hybrid', 'indexgebunden', 'Sonstige']
          },
          { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text', spalten: 2 },
          { key: 'endalter', label: 'Endalter', typ: 'zahl', einheit: 'Jahre' },
          { key: 'dynamik', label: 'Dynamik', typ: 'prozent' },
          { key: 'rentenzahlungsbeginn', label: 'Rentenzahlungsbeginn', typ: 'datum' },
          {
            key: 'lebenslangeRentenzahlung',
            label: 'Lebenslange Rentenzahlungszeit',
            typ: 'checkbox'
          },
          { key: 'rentengarantiezeit', label: 'Rentengarantiezeit', typ: 'zahl', einheit: 'Jahre' },
          {
            key: 'rentenzahlweise',
            label: 'Rentenzahlweise',
            typ: 'select',
            optionen: ['monatlich', 'vierteljährlich', 'halbjährlich', 'jährlich']
          },
          { key: 'garantierterRentenfaktor', label: 'Garantierter Rentenfaktor', typ: 'zahl' },
          ...extraFelder,
          { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
        ]
      },
      {
        titel: 'Flexibler Tarifbeitrag',
        felder: [
          { key: 'tarifbeitrag', label: 'Tarifbeitrag', typ: 'eur' },
          { key: 'beitragGueltigAb', label: 'Beitrag gültig ab', typ: 'datum' },
          { key: 'beitragGueltigBis', label: 'Beitrag gültig bis', typ: 'datum' },
          { key: 'zahlbeitrag', label: 'Zahlbeitrag', typ: 'eur' }
        ]
      },
      {
        titel: 'Versicherte Person(en)',
        wiederholbar: true,
        felder: WAGNIS_PERSON_FELDER
      },
      {
        titel: 'Versicherungssummen & Leistungen',
        felder: [
          { key: 'garantierteKapitalleistung', label: 'Garantierte Kapitalleistung', typ: 'eur' },
          { key: 'mtlGarantierteRente', label: 'Mtl. garantierte Rente', typ: 'eur' },
          {
            key: 'ueberschussbeteiligung',
            label: 'Prognose inkl. Überschüsse',
            typ: 'eur',
            ergaenzt: true
          },
          { key: 'rueckkaufswert', label: 'Aktueller Rückkaufswert', typ: 'eur', ergaenzt: true },
          { key: 'rueckkaufswertStand', label: 'Rückkaufswert Stand', typ: 'datum', ergaenzt: true }
        ]
      }
    ]
  };
}

const rente = vorsorgeSchema('rente', 'Rentenversicherung');
const riesterrente = vorsorgeSchema('riesterrente', 'Riesterrente', [
  {
    key: 'zulagenberechtigt',
    label: 'Zulagenberechtigung',
    typ: 'select',
    optionen: ['unmittelbar', 'mittelbar']
  },
  { key: 'kinderzulagen', label: 'Anzahl Kinderzulagen', typ: 'zahl' }
]);
const kapitalleben = vorsorgeSchema('kapitalleben', 'Kapitallebensversicherung', [
  { key: 'todesfallsumme', label: 'Todesfallsumme', typ: 'eur' },
  {
    key: 'steuerfreiheit2004',
    label: 'Altvertrag (Abschluss vor 2005, steuerfrei)',
    typ: 'checkbox',
    ergaenzt: true
  }
]);
const lebenMitBuz = vorsorgeSchema('leben-mit-buz', 'Lebensversicherung mit BUZ', [
  { key: 'buzRenteMonatlich', label: 'BUZ-Rente monatlich', typ: 'eur' },
  { key: 'buzLeistungsdauerBis', label: 'BUZ-Leistungsdauer bis Endalter', typ: 'zahl' }
]);
const pflegerente = vorsorgeSchema('pflegerente', 'Pflegerentenversicherung', [
  {
    key: 'pflegegradAb',
    label: 'Leistung ab Pflegegrad',
    typ: 'select',
    optionen: ['1', '2', '3', '4', '5']
  },
  { key: 'einmalleistung', label: 'Einmalleistung bei Pflegefall', typ: 'eur' }
]);
const ausbildung = vorsorgeSchema('ausbildung', 'Ausbildungsversicherung', [
  { key: 'beguenstigtesKind', label: 'Begünstigtes Kind', typ: 'text', spalten: 2 },
  { key: 'auszahlungsalter', label: 'Auszahlungsalter', typ: 'zahl', einheit: 'Jahre' }
]);

/* Ameise-Struktur „bAV" (Durchführungsweg etc.). */
const bav = {
  sparte: 'bav',
  sektionen: [
    {
      titel: 'Betriebliche Altersvorsorge',
      felder: [
        {
          key: 'durchfuehrungsweg',
          label: 'Durchführungsweg',
          typ: 'select',
          optionen: [
            'Direktversicherung',
            'Pensionskasse',
            'Pensionsfonds',
            'Unterstützungskasse',
            'Direktzusage'
          ]
        },
        { key: 'vertragsform', label: 'Vertragsform', typ: 'text' },
        {
          key: 'steuerlicheFoerderung',
          label: 'Steuerliche Förderung',
          typ: 'select',
          optionen: [
            '§ 3 Nr. 63 EStG',
            '§ 40b EStG (alt)',
            'Riester (§ 10a EStG)',
            'ohne Förderung'
          ]
        },
        {
          key: 'finanzierungsart',
          label: 'Finanzierungsart',
          typ: 'select',
          optionen: ['arbeitgeberfinanziert', 'Entgeltumwandlung', 'mischfinanziert']
        },
        { key: 'agZuschuss', label: 'AG-Zuschuss', typ: 'prozent', ergaenzt: true },
        {
          key: 'unverfallbarkeit',
          label: 'Unverfallbarkeit',
          typ: 'select',
          optionen: ['sofort (Entgeltumwandlung)', 'gesetzlich', 'vertraglich']
        },
        {
          key: 'zusageart',
          label: 'Zusageart',
          typ: 'select',
          optionen: [
            'Beitragszusage mit Mindestleistung',
            'beitragsorientierte Leistungszusage',
            'Leistungszusage',
            'reine Beitragszusage'
          ]
        },
        { key: 'gruppenvertragsnummer', label: 'Gruppenvertragsnummer', typ: 'text' },
        {
          key: 'traegerunternehmen',
          label: 'Trägerunternehmen (Arbeitgeber)',
          typ: 'text',
          spalten: 2
        },
        {
          key: 'besondererVerwendungszweck',
          label: 'Besonderer Verwendungszweck',
          typ: 'text',
          spalten: 2
        },
        { key: 'tarifbezeichnung', label: 'Tarifbezeichnung', typ: 'text' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Dynamik Beitrag',
      felder: [
        {
          key: 'artDynamik',
          label: 'Art der Dynamik',
          typ: 'select',
          optionen: ['keine', 'prozentual', 'BBG-gekoppelt', 'Sonstige']
        },
        { key: 'dynamikProzentsatz', label: 'Vereinbarter Prozentsatz', typ: 'prozent' },
        { key: 'letzteAnpassung', label: 'Letzte Anpassung', typ: 'datum' }
      ]
    },
    {
      titel: 'Versicherte Person(en)',
      wiederholbar: true,
      felder: [
        ...WAGNIS_PERSON_FELDER,
        { key: 'diensteintritt', label: 'Diensteintritt', typ: 'datum' },
        { key: 'dienstaustritt', label: 'Dienstaustritt', typ: 'datum' }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        { key: 'garantierteKapitalleistung', label: 'Garantierte Kapitalleistung', typ: 'eur' },
        { key: 'mtlGarantierteRente', label: 'Mtl. garantierte Rente', typ: 'eur' }
      ]
    }
  ]
};

const sterbegeld = {
  sparte: 'sterbegeld',
  sektionen: [
    {
      titel: 'Sterbegeldversicherung',
      felder: [
        { key: 'versicherungssumme', label: 'Versicherungssumme', typ: 'eur' },
        { key: 'wartezeit', label: 'Wartezeit', typ: 'zahl', einheit: 'Monate' },
        {
          key: 'beitragszahlungsdauerBis',
          label: 'Beitragszahlung bis Alter',
          typ: 'zahl',
          einheit: 'Jahre'
        },
        { key: 'bezugsberechtigter', label: 'Bezugsberechtigte(r)', typ: 'text', spalten: 2 },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Person(en)',
      wiederholbar: true,
      felder: WAGNIS_PERSON_FELDER
    }
  ]
};

const gebrauchteLeben = {
  sparte: 'gebrauchte-leben',
  sektionen: [
    {
      titel: 'Gebrauchte Lebensversicherung (Zweitmarkt)',
      felder: [
        {
          key: 'urspruenglicherVn',
          label: 'Ursprünglicher Versicherungsnehmer',
          typ: 'text',
          spalten: 2
        },
        { key: 'kaufdatum', label: 'Kaufdatum / Übertragung', typ: 'datum' },
        { key: 'kaufpreis', label: 'Kaufpreis', typ: 'eur' },
        { key: 'ablaufleistungPrognose', label: 'Prognostizierte Ablaufleistung', typ: 'eur' },
        { key: 'ablaufdatum', label: 'Ablaufdatum', typ: 'datum' },
        { key: 'rueckkaufswert', label: 'Aktueller Rückkaufswert', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

export const lebenVorsorgeSchemas = [
  risikoleben,
  berufsunfaehigkeit,
  rente,
  riesterrente,
  kapitalleben,
  lebenMitBuz,
  bav,
  pflegerente,
  ausbildung,
  sterbegeld,
  gebrauchteLeben
];
