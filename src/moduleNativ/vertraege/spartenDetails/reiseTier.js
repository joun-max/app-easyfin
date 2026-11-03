/* ── Reise & Tier ─────────────────────────────────────────────
   Struktur-Sync mit der blau direkt AMEISE (12.07.2026), siehe
   docs/specs/ameise-vertragsansicht-referenz.md. */

const reise = {
  sparte: 'reise',
  sektionen: [
    {
      titel: 'Reiseversicherung',
      felder: [
        { key: 'buchung', label: 'Buchung (Datum)', typ: 'datum' },
        { key: 'anreise', label: 'Anreise', typ: 'datum' },
        { key: 'abreise', label: 'Abreise', typ: 'datum' },
        { key: 'reisetage', label: 'Reisetage', typ: 'zahl', einheit: 'Tage' },
        { key: 'reiseziel', label: 'Reiseziel', typ: 'text', spalten: 2 },
        { key: 'reisepreis', label: 'Reisepreis', typ: 'eur' },
        { key: 'gepaeckwert', label: 'Gepäckwert', typ: 'eur' },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versicherte Personen',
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
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        {
          key: 'reisekrankenEinmalig',
          label: 'Einmalige Reisekrankenversicherung',
          typ: 'checkbox'
        },
        {
          key: 'reisekrankenJaehrlich',
          label: 'Jährliche Reisekrankenversicherung',
          typ: 'checkbox'
        },
        { key: 'reisegepaeck', label: 'Reisegepäck', typ: 'eur' },
        { key: 'reiseruecktritt', label: 'Reiserücktritt', typ: 'eur' },
        { key: 'reiseabbruch', label: 'Reiseabbruch', typ: 'eur' },
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur', ergaenzt: true }
      ]
    }
  ]
};

const tierlebenKranken = {
  sparte: 'tierleben-kranken',
  sektionen: [
    {
      titel: 'Tiervorsorge',
      felder: [
        { key: 'selbstbeteiligung', label: 'Selbstbeteiligung', typ: 'eur' },
        {
          key: 'prozentualeSelbstbeteiligung',
          label: 'Prozentuale Selbstbeteiligung',
          typ: 'prozent'
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Versichertes Tier',
      wiederholbar: true,
      felder: [
        { key: 'tierart', label: 'Tierart', typ: 'select', optionen: ['Hund', 'Katze', 'Pferd'] },
        { key: 'name', label: 'Name', typ: 'text' },
        { key: 'zuchtname', label: 'Zuchtname', typ: 'text' },
        { key: 'rasse', label: 'Rasse', typ: 'text' },
        {
          key: 'geschlecht',
          label: 'Geschlecht',
          typ: 'select',
          optionen: ['männlich', 'weiblich', 'Hengst', 'Stute', 'Wallach']
        },
        { key: 'chipnummer', label: 'Tätowier- / Chipnummer', typ: 'text' },
        { key: 'schulterhoehe', label: 'Schulterhöhe', typ: 'zahl', einheit: 'cm' },
        { key: 'farbe', label: 'Farbe', typ: 'text' },
        { key: 'geburtsdatum', label: 'Geburtsdatum', typ: 'datum' },
        { key: 'besondereKennzeichen', label: 'Besondere Kennzeichen', typ: 'text', spalten: 2 }
      ]
    },
    {
      titel: 'Versicherungssummen & Leistungen',
      felder: [
        { key: 'krankenversicherung', label: 'Krankenversicherung (Jahreslimit)', typ: 'eur' },
        { key: 'lebensversicherung', label: 'Lebensversicherung (Todesfall)', typ: 'eur' },
        { key: 'opVersicherung', label: 'OP-Versicherung', typ: 'eur' },
        { key: 'transportversicherung', label: 'Transportversicherung', typ: 'eur' }
      ]
    }
  ]
};

export const reiseTierSchemas = [reise, tierlebenKranken];
