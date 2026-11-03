/* ── Finanzierung ─────────────────────────────────────────────── */

const baufinanzierung = {
  sparte: 'baufinanzierung',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Darlehen',
      wiederholbar: true,
      felder: [
        { key: 'darlehensnummer', label: 'Darlehensnummer / Kontonummer', typ: 'text' },
        // Aus der Pro-Darlehenspflege übernommen (Martin 21.08.2026:
        // „übernehme in die Vertragserfassung beim Kunden die Detailansicht der
        // Immobiliendarlehenspflege und sicherheitenpflege aus Easybaufi pro").
        // Feldnamen bewusst wie in der Vertragswelt, Bedeutung wie in Pro:
        // glaeubiger → Gläubiger, restschuldAktuell + Stichtag, Grundschuld je
        // Darlehen (Betrag + Buch/Brief + Rang) und der Objektbezug.
        { key: 'glaeubiger', label: 'Gläubiger / Darlehensgeber', typ: 'text' },
        { key: 'objektbezug', label: 'Besichertes Objekt (Anschrift)', typ: 'text', spalten: 2 },
        {
          key: 'darlehensart',
          label: 'Darlehensart',
          typ: 'select',
          optionen: [
            'Annuitätendarlehen',
            'Endfälliges Darlehen',
            'Volltilgerdarlehen',
            'Forward-Darlehen',
            'KfW-Darlehen',
            'Bauspardarlehen',
            'Bauspar-Kombikredit',
            'Variables Darlehen'
          ]
        },
        {
          key: 'verwendungszweck',
          label: 'Verwendungszweck',
          typ: 'select',
          optionen: [
            'Kauf',
            'Neubau',
            'Modernisierung / Umbau',
            'Anschlussfinanzierung / Prolongation',
            'Umschuldung',
            'Kapitalbeschaffung'
          ]
        },
        { key: 'darlehensbetrag', label: 'Darlehensbetrag (Nominal)', typ: 'eur' },
        { key: 'auszahlungsbetrag', label: 'Auszahlungsbetrag', typ: 'eur', ergaenzt: true },
        { key: 'sollzins', label: 'Sollzins (gebunden)', typ: 'prozent' },
        { key: 'effektiverJahreszins', label: 'Effektiver Jahreszins', typ: 'prozent' },
        { key: 'zinsbindung', label: 'Zinsbindung', typ: 'zahl', einheit: 'Jahre' },
        { key: 'zinsbindungEnde', label: 'Ende der Zinsbindung', typ: 'datum' },
        { key: 'anfaenglicheTilgung', label: 'Anfängliche Tilgung', typ: 'prozent' },
        { key: 'monatlicheRate', label: 'Monatliche Rate', typ: 'eur' },
        { key: 'tilgungsbeginn', label: 'Tilgungsbeginn', typ: 'datum' },
        { key: 'sondertilgungPa', label: 'Sondertilgung p.a.', typ: 'eur' },
        { key: 'tilgungssatzwechsel', label: 'Tilgungssatzwechsel möglich', typ: 'checkbox' },
        {
          key: 'bereitstellungszinsAb',
          label: 'Bereitstellungszins ab',
          typ: 'datum',
          ergaenzt: true
        },
        { key: 'restschuldZinsbindungsende', label: 'Restschuld bei Zinsbindungsende', typ: 'eur' },
        // Stand HEUTE — in Pro der führende Wert der Bilanz (restschuldAktuell).
        // Ohne Stichtag ist eine Restschuld für die Bank wertlos, deshalb beides.
        { key: 'restschuldAktuell', label: 'Restschuld aktuell', typ: 'eur' },
        { key: 'restschuldStand', label: 'Restschuld — Stand vom', typ: 'datum' },
        // Sicherung je Darlehen (Pro: GrundschuldErfassung/DarlehenEditor).
        { key: 'grundschuldbetragDarlehen', label: 'Sichernde Grundschuld', typ: 'eur' },
        {
          key: 'grundschuldart',
          label: 'Grundschuldart',
          typ: 'select',
          optionen: ['Buchgrundschuld', 'Briefgrundschuld']
        },
        {
          key: 'grundschuldrangDarlehen',
          label: 'Rang der sichernden Grundschuld',
          typ: 'select',
          optionen: ['I. Rang', 'II. Rang', 'III. Rang', 'Nachrangig']
        },
        {
          key: 'sicherungszweck',
          label: 'Sicherungszweck (eng / weit)',
          typ: 'select',
          optionen: ['eng', 'weit'],
          ergaenzt: true
        }
      ]
    },
    {
      titel: 'Förderung (KfW / Landesförderung)',
      wiederholbar: true,
      felder: [
        { key: 'foerderprogramm', label: 'Förderprogramm', typ: 'text', spalten: 2 },
        { key: 'foerderbetrag', label: 'Förder- / Darlehensbetrag', typ: 'eur' },
        { key: 'tilgungszuschuss', label: 'Tilgungszuschuss', typ: 'eur', ergaenzt: true },
        { key: 'foerderzins', label: 'Förderzins (Sollzins)', typ: 'prozent' },
        { key: 'foerderlaufzeit', label: 'Laufzeit', typ: 'zahl', einheit: 'Jahre' },
        {
          key: 'tilgungsfreieAnlaufzeit',
          label: 'Tilgungsfreie Anlaufjahre',
          typ: 'zahl',
          einheit: 'Jahre',
          ergaenzt: true
        }
      ]
    },
    {
      titel: 'Objekt & Finanzierungsbedarf',
      felder: [
        {
          key: 'objektart',
          label: 'Objektart',
          typ: 'select',
          optionen: [
            'Eigentumswohnung',
            'Einfamilienhaus',
            'Zweifamilienhaus',
            'Mehrfamilienhaus',
            'Doppelhaushälfte',
            'Reihenhaus',
            'Grundstück',
            'Gewerbeobjekt'
          ]
        },
        {
          key: 'nutzungsart',
          label: 'Nutzungsart',
          typ: 'select',
          optionen: ['Eigennutzung', 'Vermietung', 'Teils eigen / teils vermietet']
        },
        { key: 'wohnflaeche', label: 'Wohnfläche', typ: 'zahl', einheit: 'qm' },
        { key: 'baujahr', label: 'Baujahr', typ: 'zahl' },
        { key: 'kaufpreisHerstellungskosten', label: 'Kaufpreis / Herstellungskosten', typ: 'eur' },
        { key: 'kaufnebenkosten', label: 'Kaufnebenkosten', typ: 'eur' },
        { key: 'gesamtkosten', label: 'Gesamtkosten', typ: 'eur' },
        { key: 'eigenkapital', label: 'Eigenkapital', typ: 'eur' },
        { key: 'gesamtdarlehen', label: 'Gesamtdarlehensbedarf', typ: 'eur' }
      ]
    },
    {
      titel: 'Sicherheit & Beleihung',
      felder: [
        { key: 'beleihungswert', label: 'Beleihungswert', typ: 'eur' },
        { key: 'beleihungsauslauf', label: 'Beleihungsauslauf', typ: 'prozent' },
        { key: 'grundschuldbetrag', label: 'Grundschuldbetrag', typ: 'eur' },
        {
          key: 'grundschuldrang',
          label: 'Rang der Grundschuld',
          typ: 'select',
          optionen: ['I. Rang', 'II. Rang', 'III. Rang', 'Nachrangig']
        },
        { key: 'grundbuch', label: 'Grundbuch / Blatt / Flurstück', typ: 'text', spalten: 2 },
        // Sicherheitenpflege aus Pro (Zusatzsicherheiten/Sicherungszweck):
        // Mietabtretung, Kontoverpfändung und abgetretene Verträge führt die
        // Pro-Akte als eigene Blöcke — hier als Vertragsangaben nachgezogen.
        { key: 'grundschuldEingetragenAm', label: 'Grundschuld eingetragen am', typ: 'datum' },
        {
          key: 'sicherungsgeber',
          label: 'Sicherungsgeber (falls abweichend)',
          typ: 'text',
          spalten: 2
        },
        { key: 'mietabtretung', label: 'Mietabtretung vereinbart', typ: 'checkbox' },
        { key: 'kontoverpfaendung', label: 'Kontoverpfändung vereinbart', typ: 'checkbox' },
        {
          key: 'abgetreteneVertraege',
          label: 'Abgetretene Verträge (LV/Bauspar)',
          typ: 'text',
          spalten: 2,
          ergaenzt: true
        },
        {
          key: 'weitereSicherheiten',
          label: 'Weitere Sicherheiten / Abtretungen',
          typ: 'textarea',
          spalten: 3,
          ergaenzt: true
        }
      ]
    }
  ]
};

const ratenkredit = {
  sparte: 'ratenkredit',
  sektionen: [
    {
      titel: 'Allgemein',
      felder: [
        {
          key: 'kreditart',
          label: 'Kreditart',
          typ: 'select',
          optionen: [
            'Ratenkredit',
            'Autokredit',
            'Umschuldungskredit',
            'Rahmen-/Abrufkredit',
            'Sofortkredit'
          ],
          spalten: 1
        },
        {
          key: 'verwendungszweck',
          label: 'Verwendungszweck',
          typ: 'select',
          optionen: [
            'Umschuldung / Ablösung',
            'Autofinanzierung',
            'Möbel / Einrichtung',
            'Modernisierung / Renovierung',
            'Konsum / Anschaffung',
            'Freie Verwendung'
          ],
          spalten: 1
        },
        {
          key: 'darlehensnehmer',
          label: 'Darlehensnehmer',
          typ: 'select',
          optionen: ['Einzelperson', 'Zwei Darlehensnehmer (gesamtschuldnerisch)'],
          spalten: 1
        },
        { key: 'anmerkungen', label: 'Anmerkungen / Besonderheiten', typ: 'textarea', spalten: 3 }
      ]
    },
    {
      titel: 'Darlehenskonditionen',
      felder: [
        { key: 'nettodarlehensbetrag', label: 'Nettodarlehensbetrag', typ: 'eur', spalten: 1 },
        {
          key: 'gesamtbetrag',
          label: 'Gesamtbetrag (zu zahlender Betrag)',
          typ: 'eur',
          spalten: 1
        },
        { key: 'sollzinsGebunden', label: 'Gebundener Sollzins', typ: 'prozent', spalten: 1 },
        { key: 'effektiverJahreszins', label: 'Effektiver Jahreszins', typ: 'prozent', spalten: 1 },
        { key: 'laufzeit', label: 'Laufzeit', typ: 'zahl', einheit: 'Monate', spalten: 1 },
        { key: 'anzahlRaten', label: 'Anzahl der Raten', typ: 'zahl', einheit: 'Stk.', spalten: 1 },
        { key: 'monatlicheRate', label: 'Monatliche Rate', typ: 'eur', spalten: 1 },
        {
          key: 'schlussrate',
          label: 'Schlussrate (Ballonrate)',
          typ: 'eur',
          spalten: 1,
          ergaenzt: true
        },
        { key: 'ersteRateFaellig', label: 'Erste Rate fällig am', typ: 'datum', spalten: 1 }
      ]
    },
    {
      titel: 'Optionen & Sicherheiten',
      felder: [
        {
          key: 'restschuldversicherung',
          label: 'Restschuldversicherung eingeschlossen',
          typ: 'checkbox',
          spalten: 1
        },
        {
          key: 'sondertilgungMoeglich',
          label: 'Sondertilgung möglich',
          typ: 'checkbox',
          spalten: 1
        },
        {
          key: 'ratenpauseMoeglich',
          label: 'Ratenpause möglich',
          typ: 'checkbox',
          spalten: 1,
          ergaenzt: true
        },
        {
          key: 'sicherheiten',
          label: 'Sicherheiten',
          typ: 'select',
          optionen: [
            'Ohne (Blankokredit)',
            'Gehaltsabtretung',
            'Sicherungsübereignung (Kfz)',
            'Bürgschaft',
            'Sonstige'
          ],
          spalten: 1
        }
      ]
    }
  ]
};

export const finanzierungSchemas = [baufinanzierung, ratenkredit];
