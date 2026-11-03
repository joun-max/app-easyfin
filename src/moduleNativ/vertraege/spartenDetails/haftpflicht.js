/* ── Haftpflicht ───────────────────────────────────────────────
   Struktur-Sync mit der blau direkt AMEISE (12.07.2026), siehe
   docs/specs/ameise-vertragsansicht-referenz.md. Bestehende Sektionen/Keys
   bleiben stabil (gespeicherte details!), Ameise-Ergänzungen wurden am
   Sektions-/Schema-Ende angefügt. */

/* Ameise-Wagnis „Versicherte Person" (PHV-Familie). */
const WAGNIS_VERSICHERTE_PERSON = {
  titel: 'Versicherte Person(en)',
  wiederholbar: true,
  felder: [
    { key: 'nachname', label: 'Nachname', typ: 'text' },
    { key: 'vorname', label: 'Vorname', typ: 'text' },
    {
      key: 'geschlecht',
      label: 'Geschlecht',
      typ: 'select',
      optionen: ['männlich', 'weiblich', 'divers']
    },
    { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
    { key: 'berufsbezeichnung', label: 'Berufsbezeichnung', typ: 'text' },
    { key: 'dienststelle', label: 'Dienststelle (öffentl. Dienst)', typ: 'text' },
    { key: 'tarif', label: 'Tarif', typ: 'text' },
    { key: 'diensteintritt', label: 'Diensteintritt', typ: 'datum' }
  ]
};

const hausGrundstueckshaftpflicht = {
  sparte: 'haus-grundstueckshaftpflicht',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versichertes Risiko – Haus & Grundstück',
      wiederholbar: true,
      felder: [
        { key: 'bruttojahresmiete', label: 'Bruttojahresmiete', typ: 'eur' },
        { key: 'anzahlWohnungen', label: 'Anzahl der Wohnungen', typ: 'zahl' },
        { key: 'versicherteObjekte', label: 'Versicherte Objekte', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Gewerbebetriebe (Flächenstaffel)',
      felder: [
        { key: 'gewerbeBis100', label: 'bis 100 qm', typ: 'zahl', einheit: 'Stk.' },
        { key: 'gewerbe101_200', label: 'von 101 bis 200 qm', typ: 'zahl', einheit: 'Stk.' },
        { key: 'gewerbe201_500', label: 'von 201 bis 500 qm', typ: 'zahl', einheit: 'Stk.' }
      ]
    },
    {
      titel: 'Risikoort',
      felder: [
        { key: 'strasse', label: 'Straße', typ: 'text', spalten: 1 },
        { key: 'plz', label: 'PLZ', typ: 'text' },
        { key: 'ort', label: 'Ort', typ: 'text' }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        { key: 'personenschaeden', label: 'Personenschäden', typ: 'eur' },
        { key: 'sachschaeden', label: 'Sachschäden', typ: 'eur' },
        { key: 'vermoegensschaeden', label: 'Vermögensschäden', typ: 'eur' },
        {
          key: 'deckungssummePauschal',
          label: 'Deckungssumme pauschal',
          typ: 'eur',
          ergaenzt: true
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur', ergaenzt: true }
      ]
    }
  ]
};

const privathaftpflicht = {
  sparte: 'privathaftpflicht',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Tarif & versichertes Risiko',
      felder: [
        {
          key: 'personenkreis',
          label: 'Tarif / Personenkreis',
          typ: 'select',
          optionen: ['Single', 'Paar', 'Familie', 'Alleinerziehend', 'Senioren']
        },
        {
          key: 'tarifvariante',
          label: 'Tarifvariante',
          typ: 'select',
          optionen: ['Basis', 'Komfort', 'Premium', 'Top']
        },
        {
          key: 'anzahlMitversichertePersonen',
          label: 'Anzahl mitversicherte Personen',
          typ: 'zahl',
          einheit: 'Personen'
        },
        {
          key: 'geltungsbereich',
          label: 'Geltungsbereich',
          typ: 'select',
          optionen: ['Europa', 'Weltweit']
        },
        {
          key: 'auslandsaufenthaltDauer',
          label: 'Mitversicherung Auslandsaufenthalt',
          typ: 'zahl',
          einheit: 'Monate'
        },
        {
          key: 'vorschaedenAnzahl',
          label: 'Anzahl Vorschäden (5 Jahre)',
          typ: 'zahl',
          einheit: 'Stk.',
          ergaenzt: true
        },
        { key: 'bestLeistungsGarantie', label: 'Best-Leistungs-Garantie', typ: 'checkbox' },
        {
          key: 'versicherungssummeUnbegrenzt',
          label: 'Versicherungssumme unbegrenzt',
          typ: 'checkbox',
          ergaenzt: true
        }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        { key: 'deckungssummePauschal', label: 'Deckungssumme pauschal', typ: 'eur' },
        { key: 'personenschaeden', label: 'Versicherungssumme Personenschäden', typ: 'eur' },
        { key: 'sachschaeden', label: 'Versicherungssumme Sachschäden', typ: 'eur' },
        { key: 'vermoegensschaeden', label: 'Versicherungssumme Vermögensschäden', typ: 'eur' },
        { key: 'mietsachschaedenSumme', label: 'Versicherungssumme Mietsachschäden', typ: 'eur' },
        {
          key: 'schluesselverlustSumme',
          label: 'Versicherungssumme Schlüsselverlust',
          typ: 'eur',
          ergaenzt: true
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        // Ameise: unbegrenzt-Flags je Schadenart
        {
          key: 'personenschaedenUnbegrenzt',
          label: 'unbegrenzte Personenschäden',
          typ: 'checkbox'
        },
        { key: 'sachschaedenUnbegrenzt', label: 'unbegrenzte Sachschäden', typ: 'checkbox' },
        {
          key: 'vermoegensschaedenUnbegrenzt',
          label: 'unbegrenzte Vermögensschäden',
          typ: 'checkbox'
        }
      ]
    },
    {
      titel: 'Mitversicherte Bausteine',
      felder: [
        { key: 'forderungsausfall', label: 'Forderungsausfalldeckung', typ: 'checkbox' },
        {
          key: 'schluesselverlust',
          label: 'Schlüsselverlust (privat / beruflich)',
          typ: 'checkbox'
        },
        { key: 'mietsachschaeden', label: 'Mietsachschäden', typ: 'checkbox' },
        { key: 'gefaelligkeitsschaeden', label: 'Gefälligkeitsschäden', typ: 'checkbox' },
        {
          key: 'deliktunfaehigeKinder',
          label: 'Schäden durch deliktunfähige Kinder',
          typ: 'checkbox'
        },
        { key: 'kleintierhaltung', label: 'Halten zahmer Haustiere / Kleintiere', typ: 'checkbox' },
        {
          key: 'gewaesserschadenAnlagen',
          label: 'Gewässerschäden (Heizöltank / Kleinanlagen)',
          typ: 'checkbox'
        },
        {
          key: 'internetCyber',
          label: 'Internet- / Cyber-Schäden',
          typ: 'checkbox',
          ergaenzt: true
        },
        { key: 'drohnen', label: 'Betrieb von Drohnen', typ: 'checkbox', ergaenzt: true },
        {
          key: 'ehrenamtlicheTaetigkeit',
          label: 'Ehrenamtliche Tätigkeit',
          typ: 'checkbox',
          ergaenzt: true
        },
        {
          key: 'selbststaendigeTaetigkeit',
          label: 'Geringfügige selbstständige Tätigkeit',
          typ: 'checkbox',
          ergaenzt: true
        },
        // Ameise: Diensthaftpflicht (öffentl. Dienst)
        { key: 'diensthaftpflicht', label: 'Diensthaftpflicht (öffentl. Dienst)', typ: 'checkbox' }
      ]
    },
    // Ameise-Wagnis am Ende angefügt (Slug-Stabilität der Altsektionen bleibt)
    WAGNIS_VERSICHERTE_PERSON
  ]
};

const berufshaftpflicht = {
  sparte: 'berufshaftpflicht',
  sektionen: [
    {
      titel: 'Berufshaftpflicht',
      felder: [
        { key: 'beruf', label: 'Versicherter Beruf / Tätigkeit', typ: 'text', spalten: 2 },
        { key: 'tarifname', label: 'Tarifname', typ: 'text' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        {
          key: 'mitversichertePrivathaftpflicht',
          label: 'Privathaftpflicht mitversichert',
          typ: 'checkbox'
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        { key: 'personenschaeden', label: 'Personenschäden', typ: 'eur' },
        { key: 'sachschaeden', label: 'Sachschäden', typ: 'eur' },
        { key: 'vermoegensschaeden', label: 'Vermögensschäden', typ: 'eur' },
        {
          key: 'maximierung',
          label: 'Maximierung (p. a.)',
          typ: 'text',
          ergaenzt: true,
          placeholder: 'z. B. 2-fach'
        }
      ]
    }
  ]
};

/* Ameise-Struktur Betriebshaftpflicht: Wagnis „Firma" mit Betriebskennzahlen. */
const betriebshaftpflicht = {
  sparte: 'betriebshaftpflicht',
  sektionen: [
    {
      titel: 'Betriebshaftpflicht',
      felder: [
        { key: 'tarifname', label: 'Tarifname', typ: 'text' },
        {
          key: 'betriebsartVersicherer',
          label: 'Betriebsartenbezeichnung Versicherer',
          typ: 'text',
          spalten: 2
        },
        {
          key: 'berechnungsgrundlage',
          label: 'Berechnungsgrundlage',
          typ: 'select',
          optionen: ['Lohn- und Gehaltssumme', 'Jahresumsatz', 'Personenzahl', 'Pauschal']
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versichertes Risiko – Firma',
      wiederholbar: true,
      felder: [
        { key: 'betriebsart', label: 'Betriebsart', typ: 'text', spalten: 2 },
        { key: 'anzahlInhaberGf', label: 'Anzahl Inhaber / GF', typ: 'zahl' },
        { key: 'anzahlVollzeit', label: 'Anzahl Vollzeitmitarbeiter', typ: 'zahl' },
        { key: 'anzahlTeilzeit', label: 'Anzahl Teilzeitmitarbeiter', typ: 'zahl' },
        { key: 'lohnGehaltssumme', label: 'Lohn- und Gehaltssumme', typ: 'eur' },
        { key: 'jahresumsatz', label: 'Jahresumsatzsumme', typ: 'eur' },
        { key: 'strasse', label: 'Straße', typ: 'text' },
        { key: 'plz', label: 'PLZ', typ: 'text' },
        { key: 'ort', label: 'Ort', typ: 'text' }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        { key: 'personenschaeden', label: 'Personenschäden', typ: 'eur' },
        { key: 'sachschaeden', label: 'Sachschäden', typ: 'eur' },
        { key: 'vermoegensschaeden', label: 'Vermögensschäden', typ: 'eur' },
        {
          key: 'artVersicherungssumme',
          label: 'Art der Versicherungssumme',
          typ: 'select',
          optionen: ['pauschal', 'getrennt je Schadenart']
        }
      ]
    }
  ]
};

const vermoegensschadenhaftpflicht = {
  sparte: 'vermoegensschadenhaftpflicht',
  sektionen: [
    {
      titel: 'Vermögensschadenhaftpflicht',
      felder: [
        { key: 'taetigkeit', label: 'Versicherte Tätigkeit / Beruf', typ: 'text', spalten: 2 },
        {
          key: 'pflichtversicherung',
          label: 'Pflichtversicherung (z. B. §34d/§34i GewO)',
          typ: 'checkbox'
        },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        {
          key: 'versicherungssummeJeFall',
          label: 'Versicherungssumme je Versicherungsfall',
          typ: 'eur'
        },
        {
          key: 'maximierung',
          label: 'Maximierung (p. a.)',
          typ: 'text',
          placeholder: 'z. B. 2-fach'
        },
        { key: 'nachhaftung', label: 'Nachhaftung', typ: 'zahl', einheit: 'Jahre', ergaenzt: true }
      ]
    }
  ]
};

const gewaesserschadenhaftpflicht = {
  sparte: 'gewaesserschadenhaftpflicht',
  sektionen: [
    {
      titel: 'Gewässerschadenhaftpflicht (Öltank)',
      felder: [
        {
          key: 'anlagenart',
          label: 'Anlagenart',
          typ: 'select',
          optionen: ['Heizöltank oberirdisch', 'Heizöltank unterirdisch', 'Sonstige Anlage']
        },
        { key: 'fassungsvermoegen', label: 'Fassungsvermögen', typ: 'zahl', einheit: 'Liter' },
        { key: 'anzahlTanks', label: 'Anzahl Tanks', typ: 'zahl', einheit: 'Stk.' },
        { key: 'deckungssumme', label: 'Deckungssumme pauschal', typ: 'eur' },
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

/* Tierhalterhaftpflicht-Familie: PHV-Deckung + Tier-Wagnis (Ameise-Tiermuster). */
function tierhalterhaftpflicht(sparte, tierart, rasseLabel) {
  return {
    sparte,
    sektionen: [
      {
        titel: `${tierart}halterhaftpflicht`,
        felder: [
          { key: 'deckungssummePauschal', label: 'Deckungssumme pauschal', typ: 'eur' },
          { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
          { key: 'mietsachschaeden', label: 'Mietsachschäden mitversichert', typ: 'checkbox' },
          { key: 'forderungsausfall', label: 'Forderungsausfalldeckung', typ: 'checkbox' },
          { key: 'fremdhueterrisiko', label: 'Fremdhüterrisiko mitversichert', typ: 'checkbox' },
          { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
        ]
      },
      {
        titel: `Versichertes Tier – ${tierart}`,
        wiederholbar: true,
        felder: [
          { key: 'name', label: 'Name', typ: 'text' },
          { key: 'rasse', label: rasseLabel, typ: 'text' },
          { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
          { key: 'chipnummer', label: 'Tätowier- / Chipnummer', typ: 'text' },
          { key: 'farbe', label: 'Farbe', typ: 'text' },
          { key: 'besondereKennzeichen', label: 'Besondere Kennzeichen', typ: 'text', spalten: 2 }
        ]
      }
    ]
  };
}

const hundehaftpflicht = tierhalterhaftpflicht('hundehaftpflicht', 'Hund', 'Rasse');
const pferdehaftpflicht = tierhalterhaftpflicht('pferdehaftpflicht', 'Pferd', 'Rasse');

const jagdhaftpflicht = {
  sparte: 'jagdhaftpflicht',
  sektionen: [
    {
      titel: 'Jagdhaftpflicht',
      felder: [
        { key: 'jagdscheinNr', label: 'Jagdschein-Nummer', typ: 'text' },
        { key: 'jagdscheinGueltigBis', label: 'Jagdschein gültig bis', typ: 'datum' },
        { key: 'jagdhundeMitversichert', label: 'Jagdhunde mitversichert', typ: 'checkbox' },
        { key: 'anzahlJagdhunde', label: 'Anzahl Jagdhunde', typ: 'zahl', einheit: 'Stk.' },
        { key: 'deckungssummePauschal', label: 'Deckungssumme pauschal', typ: 'eur' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

export const haftpflichtSchemas = [
  hausGrundstueckshaftpflicht,
  privathaftpflicht,
  berufshaftpflicht,
  betriebshaftpflicht,
  vermoegensschadenhaftpflicht,
  gewaesserschadenhaftpflicht,
  hundehaftpflicht,
  pferdehaftpflicht,
  jagdhaftpflicht
];
