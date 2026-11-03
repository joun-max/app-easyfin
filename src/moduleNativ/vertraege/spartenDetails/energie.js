/* ── Energie (Strom / Gas / Wärmepumpenstrom / Nachtspeicher / Autostrom) ──
   Feldparität mit easyPower / Bibi-Produktanbieterpflege
   (public/easypower-modul.html): arbeitspreisCtKwh, grundpreisMonat,
   preisgarantieTyp, oekoTyp, … Die allgemeinen Vertragsdaten (Gesellschaft =
   Anbieter, Produkt = Tarifname, Nummer, Beitrag = Abschlag bei Zahlweise
   monatlich, Beginn, Kündigungsfrist) liegen erstklassig am Vertrag. */

const PREISGARANTIE_OPTIONEN = [
  'keine',
  'Plus (alle Bestandteile außer Steuern)',
  'Standard (Energie + Netzentgelte)',
  'Minimum (nur Energiepreis)'
];

function lieferstelleSektion(mitZaehlerart) {
  const felder = [
    { key: 'lieferstelleStrasse', label: 'Lieferstelle – Straße / Nr.', typ: 'text', spalten: 2 },
    { key: 'lieferstellePlz', label: 'PLZ', typ: 'text' },
    { key: 'lieferstelleOrt', label: 'Ort', typ: 'text' },
    { key: 'marktlokationsId', label: 'Marktlokations-ID (MaLo)', typ: 'text' },
    { key: 'zaehlernummer', label: 'Zählernummer', typ: 'text' }
  ];
  if (mitZaehlerart) {
    felder.push({
      key: 'zaehlerart',
      label: 'Zählerart',
      typ: 'select',
      optionen: ['Eintarifzähler', 'Zweitarifzähler (HT/NT)', 'Smart Meter (iMS)']
    });
  }
  felder.push(
    { key: 'lieferbeginn', label: 'Lieferbeginn', typ: 'datum' },
    { key: 'vorversorger', label: 'Vorversorger', typ: 'text' },
    {
      key: 'kuendigungVorvertragDurch',
      label: 'Kündigung Vorvertrag durch',
      typ: 'select',
      optionen: ['Anbieter (Wechselservice)', 'Kunde selbst'],
      ergaenzt: true
    }
  );
  return { titel: 'Lieferstelle & Zähler', felder };
}

function verbrauchPreiseSektion(mitHtNt) {
  const felder = [
    { key: 'jahresverbrauchKwh', label: 'Jahresverbrauch', typ: 'zahl', einheit: 'kWh' }
  ];
  if (mitHtNt) {
    felder.push(
      { key: 'jahresverbrauchHtKwh', label: 'Jahresverbrauch HT', typ: 'zahl', einheit: 'kWh' },
      { key: 'jahresverbrauchNtKwh', label: 'Jahresverbrauch NT', typ: 'zahl', einheit: 'kWh' }
    );
  }
  felder.push(
    {
      key: 'preismodell',
      label: 'Preismodell',
      typ: 'select',
      optionen: ['Festpreis', 'Flex / dynamisch (Börsenpreis)']
    },
    { key: 'arbeitspreisCtKwh', label: 'Arbeitspreis', typ: 'zahl', einheit: 'ct/kWh' }
  );
  if (mitHtNt) {
    felder.push(
      { key: 'arbeitspreisHtCtKwh', label: 'Arbeitspreis HT', typ: 'zahl', einheit: 'ct/kWh' },
      { key: 'arbeitspreisNtCtKwh', label: 'Arbeitspreis NT', typ: 'zahl', einheit: 'ct/kWh' }
    );
  }
  felder.push(
    { key: 'grundpreisMonat', label: 'Grundpreis / Monat', typ: 'eur' },
    {
      key: 'geschaetzterArbeitspreisAb2MonatCt',
      label: 'Geschätzter Arbeitspreis ab 2. Monat (Flex)',
      typ: 'zahl',
      einheit: 'ct/kWh',
      ergaenzt: true
    }
  );
  return { titel: 'Verbrauch & Preise', felder };
}

const boniSektion = {
  titel: 'Boni & Rabatte',
  felder: [
    { key: 'neukundenbonus', label: 'Neukundenbonus', typ: 'eur' },
    { key: 'sofortbonus', label: 'Sofortbonus', typ: 'eur' },
    { key: 'grundpreisrabattMonat', label: 'Grundpreisrabatt / Monat', typ: 'eur' },
    { key: 'arbeitspreisrabattCtKwh', label: 'Arbeitspreisrabatt', typ: 'zahl', einheit: 'ct/kWh' },
    {
      key: 'bonusbedingungen',
      label: 'Bonusbedingungen (Fälligkeit, Entfall)',
      typ: 'textarea',
      spalten: 3,
      ergaenzt: true
    }
  ]
};

const garantieLaufzeitSektion = {
  titel: 'Preisgarantie & Laufzeit',
  felder: [
    {
      key: 'preisgarantieTyp',
      label: 'Preisgarantie-Typ',
      typ: 'select',
      optionen: PREISGARANTIE_OPTIONEN
    },
    { key: 'preisgarantieMonate', label: 'Preisgarantie', typ: 'zahl', einheit: 'Monate' },
    { key: 'preisgarantieBis', label: '… oder Preisgarantie bis', typ: 'datum' },
    {
      key: 'mindestvertragslaufzeitMonate',
      label: 'Mindestvertragslaufzeit',
      typ: 'zahl',
      einheit: 'Monate'
    },
    {
      key: 'verlaengerung',
      label: 'Verlängerung nach Erstlaufzeit',
      typ: 'text',
      placeholder: 'z. B. unbefristet, monatlich kündbar'
    },
    {
      key: 'naechstmoeglicheKuendigung',
      label: 'Nächstmögliche Kündigung',
      typ: 'datum',
      ergaenzt: true
    }
  ]
};

function oekoSektion(sparte) {
  return {
    titel: 'Öko & Herkunft',
    felder: [
      {
        key: 'oekoTyp',
        label: 'Ökotyp',
        typ: 'select',
        optionen:
          sparte === 'gas'
            ? ['keiner', 'Klimagas (CO2-kompensiert)', 'Biogas']
            : ['keiner', 'Ökostrom Basis', 'Ökostrom KlimaPlus']
      },
      {
        key: 'oekoSiegel',
        label: 'Öko-Siegel / Zertifikat',
        typ: 'text',
        placeholder: 'z. B. TÜV NORD'
      }
    ]
  };
}

/* ── Schemas je Energiesparte ─────────────────────────────────── */

const strom = {
  sparte: 'strom',
  sektionen: [
    lieferstelleSektion(true),
    verbrauchPreiseSektion(false),
    boniSektion,
    garantieLaufzeitSektion,
    oekoSektion('strom')
  ]
};

const gas = {
  sparte: 'gas',
  sektionen: [
    lieferstelleSektion(false),
    verbrauchPreiseSektion(false),
    boniSektion,
    garantieLaufzeitSektion,
    oekoSektion('gas')
  ]
};

const waermepumpenstrom = {
  sparte: 'waermepumpenstrom',
  sektionen: [
    lieferstelleSektion(true),
    {
      titel: 'Wärmepumpe',
      felder: [
        {
          key: 'messung',
          label: 'Art der Messung',
          typ: 'select',
          optionen: ['Separater Zähler', 'Gemeinsamer Zähler mit Haushalt']
        },
        {
          key: 'inbetriebnahmeWaermepumpe',
          label: 'Inbetriebnahme Wärmepumpe',
          typ: 'select',
          optionen: ['vor 01.01.2024 (§ 14a alt)', 'ab 01.01.2024 (§ 14a neu)']
        }
      ]
    },
    verbrauchPreiseSektion(true),
    boniSektion,
    garantieLaufzeitSektion,
    oekoSektion('strom')
  ]
};

const nachtspeicherheizung = {
  sparte: 'nachtspeicherheizung',
  sektionen: [
    lieferstelleSektion(true),
    {
      titel: 'Nachtspeicherheizung',
      felder: [
        {
          key: 'messung',
          label: 'Art der Messung',
          typ: 'select',
          optionen: ['Separater Zähler', 'Gemeinsamer Zähler mit Haushalt']
        },
        { key: 'heizleistungKw', label: 'Heizleistung', typ: 'zahl', einheit: 'kW', ergaenzt: true }
      ]
    },
    verbrauchPreiseSektion(true),
    boniSektion,
    garantieLaufzeitSektion,
    oekoSektion('strom')
  ]
};

const autostrom = {
  sparte: 'autostrom',
  sektionen: [
    lieferstelleSektion(true),
    {
      titel: 'Autostrom',
      felder: [
        {
          key: 'tarifmodell',
          label: 'Tarifmodell',
          typ: 'select',
          optionen: ['Separater Autostromtarif (eigener Zähler)', 'Kombitarif mit Haushaltsstrom']
        },
        { key: 'wallbox', label: 'Wallbox (Modell / Leistung)', typ: 'text', ergaenzt: true },
        {
          key: 'fahrleistungKmJahr',
          label: 'Jährliche Fahrleistung',
          typ: 'zahl',
          einheit: 'km',
          ergaenzt: true
        }
      ]
    },
    verbrauchPreiseSektion(false),
    boniSektion,
    garantieLaufzeitSektion,
    oekoSektion('strom')
  ]
};

export const energieSchemas = [strom, gas, waermepumpenstrom, nachtspeicherheizung, autostrom];
