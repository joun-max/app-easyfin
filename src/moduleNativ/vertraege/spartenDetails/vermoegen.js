/* ── Vermögen & Bank + Kombination ─────────────────────────────
   Investment-Fonds strukturgleich zur blau direkt AMEISE (12.07.2026):
   Fondspositionen mit Fondsart, WKN/ISIN, Depot, Sparleistung inkl. Agio.
   Bank-Sparten (PRO) und Kombination sind fachliche Ergänzungen. */

const investmentFonds = {
  sparte: 'investment-fonds',
  sektionen: [
    {
      titel: 'Depot',
      felder: [
        { key: 'depotnummer', label: 'Vertragsnummer / Depotnummer', typ: 'text' },
        { key: 'depotfuehrendeStelle', label: 'Depotführende Stelle', typ: 'text', spalten: 2 },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Fondspositionen',
      wiederholbar: true,
      felder: [
        {
          key: 'fondsart',
          label: 'Fondsart',
          typ: 'select',
          optionen: [
            'Aktienfonds',
            'Geldmarktfonds',
            'Rentenfonds',
            'Dachfonds',
            'Gemischte Fonds',
            'ETF',
            'Immobilienfonds'
          ]
        },
        { key: 'fondsname', label: 'Fondsname', typ: 'text', spalten: 2 },
        { key: 'wknIsin', label: 'WKN / ISIN', typ: 'text' },
        { key: 'anteile', label: 'Anteile', typ: 'zahl' },
        { key: 'sparleistungMtl', label: 'Monatliche Sparleistung', typ: 'eur' },
        { key: 'agio', label: 'Agio', typ: 'prozent' },
        { key: 'aktuellerWert', label: 'Aktueller Wert', typ: 'eur' }
      ]
    }
  ]
};

const depot = {
  sparte: 'depot',
  sektionen: [
    {
      titel: 'Wertpapierdepot',
      felder: [
        { key: 'depotnummer', label: 'Depotnummer', typ: 'text' },
        { key: 'bankBroker', label: 'Bank / Broker', typ: 'text', spalten: 2 },
        { key: 'depotwert', label: 'Aktueller Depotwert', typ: 'eur' },
        { key: 'depotwertStand', label: 'Stand', typ: 'datum' },
        { key: 'sparplanMtl', label: 'Sparplan monatlich', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

const beteiligung = {
  sparte: 'beteiligung',
  sektionen: [
    {
      titel: 'Beteiligung',
      felder: [
        { key: 'gesellschaftName', label: 'Beteiligungsgesellschaft', typ: 'text', spalten: 2 },
        {
          key: 'art',
          label: 'Art',
          typ: 'select',
          optionen: [
            'GmbH-Anteil',
            'KG-Anteil',
            'Genossenschaftsanteil',
            'Stille Beteiligung',
            'Sonstige'
          ]
        },
        { key: 'beteiligungsquote', label: 'Beteiligungsquote', typ: 'prozent' },
        { key: 'zeichnungssumme', label: 'Zeichnungssumme', typ: 'eur' },
        { key: 'aktuellerWert', label: 'Aktueller Wert', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    }
  ]
};

const girokonto = {
  sparte: 'girokonto',
  sektionen: [
    {
      titel: 'Girokonto',
      felder: [
        { key: 'iban', label: 'IBAN', typ: 'text', spalten: 2 },
        { key: 'bank', label: 'Bank', typ: 'text' },
        { key: 'kontomodell', label: 'Kontomodell', typ: 'text' },
        { key: 'grundgebuehr', label: 'Grundgebühr (mtl.)', typ: 'eur' },
        { key: 'dispozins', label: 'Dispozins', typ: 'prozent' }
      ]
    }
  ]
};

const tagesgeld = {
  sparte: 'tagesgeld',
  sektionen: [
    {
      titel: 'Tagesgeld',
      felder: [
        { key: 'bank', label: 'Bank', typ: 'text', spalten: 2 },
        { key: 'kontonummer', label: 'Konto-/Referenznummer', typ: 'text' },
        { key: 'guthaben', label: 'Aktuelles Guthaben', typ: 'eur' },
        { key: 'zinssatz', label: 'Zinssatz p. a.', typ: 'prozent' }
      ]
    }
  ]
};

const festgeld = {
  sparte: 'festgeld',
  sektionen: [
    {
      titel: 'Festgeld',
      felder: [
        { key: 'bank', label: 'Bank', typ: 'text', spalten: 2 },
        { key: 'anlagebetrag', label: 'Anlagebetrag', typ: 'eur' },
        { key: 'zinssatz', label: 'Zinssatz p. a.', typ: 'prozent' },
        { key: 'faelligkeit', label: 'Fälligkeit', typ: 'datum' },
        { key: 'prolongation', label: 'Automatische Prolongation', typ: 'checkbox' }
      ]
    }
  ]
};

const kombination = {
  sparte: 'kombination',
  sektionen: [
    {
      titel: 'Kombinationsvertrag (Bündel)',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Enthaltene Sparten',
      wiederholbar: true,
      felder: [
        { key: 'sparte', label: 'Sparte', typ: 'text' },
        { key: 'beitrag', label: 'Beitragsanteil', typ: 'eur' },
        { key: 'versicherungssumme', label: 'Versicherungssumme', typ: 'eur' },
        { key: 'hinweis', label: 'Hinweis', typ: 'text', spalten: 2 }
      ]
    }
  ]
};

export const vermoegenSchemas = [
  investmentFonds,
  depot,
  beteiligung,
  girokonto,
  tagesgeld,
  festgeld,
  kombination
];
