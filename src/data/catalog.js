export const categories = [
  {
    type: 'antragsteller',
    name: 'Antragsteller',
    presets: [
      {
        id: 'Anmeldebestaetigung',
        name: 'Anmeldebestätigung Meldeamt',
        role: ''
      },
      {
        id: 'Unterlage_Arbeitgeber',
        name: 'Arbeitgeber Unterlagen',
        role: ''
      },
      {
        id: 'Ausweis',
        name: 'Ausweisdokument, Reisepass',
        role: ''
      },
      {
        id: 'Darlehensantrag',
        name: 'Immobiliendarlehens-Antrag oder -Vertrag',
        role: ''
      },
      {
        id: 'Bauspar_Jahreskontoauszug',
        name: 'Jahreskontoauszug zum Bausparvertrag',
        role: ''
      },
      {
        id: 'BWA',
        name: 'BWA, Bilanz, GuV',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Ehevertrag',
        name: 'Ehevertrag',
        role: ['LAWYER', 'NOTER']
      },
      {
        id: 'Einkommensteuer',
        name: 'Einkommensteuer',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Einkommensteuerbescheid',
        name: 'Einkommensteuerbescheid',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Elterngeldbescheid',
        name: 'Elterngeldbescheid',
        role: ''
      },
      {
        id: 'Eroeffnung_Girokonto',
        name: 'Eröffnung Girokonto',
        role: ''
      },
      {
        id: 'Foerderdarlehen',
        name: 'Förderdarlehen, -Antrag, -Zusage',
        role: ''
      },
      {
        id: 'Anschriftenaenderung',
        name: 'Formular Anschriftenänderung',
        role: ''
      },
      {
        id: 'Legitimationspruefung',
        name: 'Formular Legitimationsprüfung',
        role: ''
      },
      {
        id: 'Kontoauszug',
        name: 'Kontoauszug, Finanzstatus, Eigenkapital',
        role: ''
      },
      {
        id: 'Krankenversicherungsnachweis',
        name: 'Krankenversicherungsnachweis',
        role: ''
      },
      {
        id: 'Inkasso',
        name: 'Kündigung, Forderung',
        role: ['LAWYER']
      },
      {
        id: 'Gehaltsabrechnung',
        name: 'Lohn/Gehaltsabrechnung',
        role: ''
      },
      {
        id: 'Grunderwerbsteuer',
        name: 'Grunderwerbsteuer, Grundsteuer',
        role: ''
      },
      {
        id: 'Lohnsteuerbescheinigung',
        name: 'Lohnsteuerbescheinigung',
        role: ''
      },
      {
        id: 'Mietvertrag',
        name: 'Mietvertrag',
        role: ''
      },
      {
        id: 'Bausparantrag',
        name: 'Neuer Bausparantrag',
        role: ''
      },
      {
        id: 'Nachrangdarlehen',
        name: 'Privatdarlehen, -Antrag, -Zusage',
        role: ''
      },
      {
        id: 'Altersvorsorge',
        name: 'Private oder betriebliche Altersvorsorge',
        role: ''
      },
      {
        id: 'Ratenschutzversicherung',
        name: 'Ratenschutz-, Restschuldversicherung',
        role: ''
      },
      {
        id: 'Rentenbescheid',
        name: 'Rentenbescheid',
        role: ''
      },
      {
        id: 'Renteninformation',
        name: 'Renteninformation',
        role: ''
      },
      {
        id: 'Scheidungsbeschluss',
        name: 'Scheidungsbeschluss',
        role: ['LAWYER']
      },
      {
        id: 'Scheidungsfolgevereinbarung',
        name: 'Scheidungsfolgevereinbarung',
        role: ['LAWYER', 'NOTER']
      },
      {
        id: 'Selbstauskunft',
        name: 'Selbstauskunft, Schufa',
        role: ''
      },
      {
        id: 'SEPA_Mandat',
        name: 'SEPA Lastschriftmandat',
        role: ''
      },
      {
        id: 'Sonstige_Einnahmen',
        name: 'Sonstige Einnahmen',
        role: ''
      },
      {
        id: 'Unterhaltsnachweis',
        name: 'Unterhaltsnachweis',
        role: ['LAWYER']
      },
      {
        id: 'Vermoegensuebersicht',
        name: 'Vermögensübersicht',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Zustimmungserklaerung',
        name: 'Zustimmungserklärung',
        role: ['NOTER', 'LAWYER']
      }
    ]
  },
  {
    type: 'immobile',
    name: 'Immobilien',
    presets: [
      {
        id: 'Abgeschlossenheit',
        name: 'Abgeschlossenheitsbescheinigung',
        role: ['ARCHITECT']
      },
      {
        id: 'Saldenmitteilung',
        name: 'Ablöseschreiben, Saldenmitteilung',
        role: ''
      },
      {
        id: 'Besichtigungsauftrag',
        name: 'Auftrag Objektbesichtigung',
        role: ''
      },
      {
        id: 'Bauantrag',
        name: 'Bauantrag, Bauanzeige',
        role: ['ARCHITECT']
      },
      {
        id: 'Baubeschreibung',
        name: 'Baubeschreibung',
        role: ['ARCHITECT']
      },
      {
        id: 'Baugenehmigung',
        name: 'Baugenehmigung',
        role: ['MAKLER', 'ARCHITECT']
      },
      {
        id: 'Baulasten',
        name: 'Baulastenverzeichnis',
        role: ['MAKLER', 'NOTER', 'ARCHITECT']
      },
      {
        id: 'Bauplan',
        name: 'Bauplan, Grundriss',
        role: ['ARCHITECT']
      },
      {
        id: 'Baurechtsauskunft',
        name: 'Baurechtliche Auskunft',
        role: ['ARCHITECT']
      },
      {
        id: 'Berechnungen',
        name: 'Bauwerksberechnungen, Wohnfläche',
        role: ['MAKLER', 'ARCHITECT']
      },
      {
        id: 'Besichtigungsbericht',
        name: 'Besichtigungsbericht',
        role: ''
      },
      {
        id: 'Energieausweis',
        name: 'Energieausweis',
        role: ['MAKLER']
      },
      {
        id: 'Erbbaurechtsvertrag',
        name: 'Erbbaurechtsvertrag',
        role: ['NOTER']
      },
      {
        id: 'Erschliessung',
        name: 'Erschließungsnachweis',
        role: ['ARCHITECT']
      },
      {
        id: 'Expose',
        name: 'Exposé',
        role: ['MAKLER']
      },
      {
        id: 'Plankarten',
        name: 'Flurkarte, Lageplan',
        role: ['MAKLER']
      },
      {
        id: 'Freistellungsvereinbarung',
        name: 'Freistellungsvereinbarung Bauträger',
        role: ''
      },
      {
        id: 'Gebaeudeversicherung',
        name: 'Gebäudeversicherung',
        role: ''
      },
      {
        id: 'Grundbuchauszug',
        name: 'Grundbuchauszug',
        role: ['NOTER', 'LAWYER']
      },
      {
        id: 'Grunderwerbsteuer',
        name: 'Grunderwerbsteuer, Grundsteuer',
        role: ''
      },
      {
        id: 'Grundschuldbestellung',
        name: 'Grundschuldbestellung oder Löschung',
        role: ['NOTER']
      },
      {
        id: 'Darlehensantrag',
        name: 'Immobiliendarlehens-Antrag oder -Vertrag',
        role: ['TAX_EDITOR', 'LAWYER']
      },
      {
        id: 'Kontoauszug',
        name: 'Kontoauszug, Finanzstatus, Eigenkapital',
        role: ''
      },
      {
        id: 'Kostenaufstellung',
        name: 'Kostenaufstellung',
        role: ['ARCHITECT']
      },
      {
        id: 'Mietvertrag',
        name: 'Mietvertrag',
        role: ['MAKLER']
      },
      {
        id: 'Kaufvertrag',
        name: 'Notarieller Immobilien-Kaufvertrag',
        role: ['NOTER']
      },
      {
        id: 'Teilungserklaerung',
        name: 'Notarielle Teilungserklärung',
        role: ['NOTER']
      },
      {
        id: 'Objektfotos',
        name: 'Objektfotos',
        role: ['MAKLER']
      },
      {
        id: 'Nachrangdarlehen',
        name: 'Privatdarlehen, -Antrag, -Zusage',
        role: ''
      },
      {
        id: 'Privatkreditvertrag',
        name: 'Ratenkreditvertrag',
        role: ''
      },
      {
        id: 'Sicherungsvereinbarung',
        name: 'Sicherungsvereinbarung für Grundschuld',
        role: ['NOTER', 'LAWYER']
      },
      {
        id: 'Werkvertrag',
        name: 'Werkvertrag, Bauvertrag',
        role: ['ARCHITECT']
      },
      {
        id: 'Wertgutachten',
        name: 'Wertgutachten',
        role: ''
      },
      {
        id: 'Wertindikation',
        name: 'Wertindikation',
        role: ''
      },
      {
        id: 'Zahlungsabruf',
        name: 'Zahlungsabruf und Baufortschritt',
        role: ['ARCHITECT']
      },
      {
        id: 'Zustimmungserklaerung',
        name: 'Zustimmungserklärung',
        role: ''
      }
    ]
  },
  {
    type: 'vorhaben',
    name: 'Vorhaben',
    presets: [
      {
        id: 'Saldenmitteilung',
        name: 'Ablöseschreiben, Saldenmitteilung',
        role: ''
      },
      {
        id: 'Abloesevollmacht',
        name: 'Ablösevollmacht',
        role: ['NOTER']
      },
      {
        id: 'Abtretung',
        name: 'Abtretungen',
        role: ['NOTER']
      },
      {
        id: 'Finanzierungsvorschlag_Antwort',
        name: 'Antwortschreiben zum Finanzierungsvorschlag',
        role: ''
      },
      {
        id: 'Begleitschreiben',
        name: 'Begleitschreiben, Schriftverkehr',
        role: ''
      },
      {
        id: 'Beratungsdokument',
        name: 'Beratungsdokumente für Vertrieb',
        role: ''
      },
      {
        id: 'Beratungsprotokoll',
        name: 'Beratungsprotokoll, Ratenschutz',
        role: ''
      },
      {
        id: 'Bausparvertrag',
        name: 'Bestehender Bausparvertrag',
        role: ''
      },
      {
        id: 'DVV_VVI',
        name: 'DVV / VVI',
        role: ''
      },
      {
        id: 'Darlehensantrag',
        name: 'Immobiliendarlehens-Antrag oder -Vertrag',
        role: ''
      },
      {
        id: 'Einkommensteuer',
        name: 'Einkommensteuer',
        role: ''
      },
      {
        id: 'Empfangsbestaetigung',
        name: 'Empfangsbestätigung',
        role: ''
      },
      {
        id: 'Erlaeuterungsprotokoll',
        name: 'Erläuterungsprotokoll',
        role: ''
      },
      {
        id: 'ESM',
        name: 'Europäisches Standardisiertes Merkblatt',
        role: ''
      },
      {
        id: 'Expose',
        name: 'Exposé',
        role: ''
      },
      {
        id: 'Faelligkeitsmitteilung',
        name: 'Fälligkeitsmitteilung Notar',
        role: ['NOTER']
      },
      {
        id: 'Finanzierungsvorschlag',
        name: 'Finanzierungsvorschlag',
        role: ''
      },
      {
        id: 'Finanzierungszusage',
        name: 'Finanzierungszusage',
        role: ''
      },
      {
        id: 'Gebaeudeversicherung',
        name: 'Gebäudeversicherung',
        role: ''
      },
      {
        id: 'KfW_Antrag',
        name: 'KfW Antrag',
        role: ''
      },
      {
        id: 'KfW_Durchfuehrungsbestaetigung',
        name: 'KfW Bestätigung nach Durchführung',
        role: ''
      },
      {
        id: 'KfW_Antragsbestaetigung',
        name: 'KfW Bestätigung zum Antrag (online)',
        role: ''
      },
      {
        id: 'Kontoauszug',
        name: 'Kontoauszug, Finanzstatus, Eigenkapital',
        role: ''
      },
      {
        id: 'Kostenaufstellung',
        name: 'Kostenaufstellung',
        role: ''
      },
      {
        id: 'Inkasso',
        name: 'Kündigung, Forderung',
        role: ''
      },
      {
        id: 'Bausparantrag',
        name: 'Neuer Bausparantrag',
        role: ''
      },
      {
        id: 'Kaufvertrag',
        name: 'Notarieller Immobilien-Kaufvertrag',
        role: ''
      },
      {
        id: 'Ratenschutzversicherung',
        name: 'Ratenschutz-, Restschuldversicherung',
        role: ''
      },
      {
        id: 'Selbstauskunft',
        name: 'Selbstauskunft, Schufa',
        role: ''
      },
      {
        id: 'Sonstiges',
        name: 'Sonstiges',
        role: ''
      },
      {
        id: 'Uebergabeprotokoll',
        name: 'Übergabeprotokoll',
        role: ''
      },
      {
        id: 'Ueberweisungsbeleg',
        name: 'Überweisungsbeleg',
        role: ''
      },
      {
        id: 'Vermittlerabfrage',
        name: 'Vermittlerabfrage',
        role: ''
      },
      {
        id: 'Zahlungsabruf',
        name: 'Zahlungsabruf und Baufortschritt',
        role: ''
      },
      {
        id: 'Zahlungsplan',
        name: 'Zahlungsplan',
        role: ''
      },
      {
        id: 'Zustellungsvollmacht',
        name: 'Zustellungsvollmacht',
        role: ['NOTER']
      }
    ]
  }
];

export const CustomerDocumentType = {
  Anmeldebestaetigung: 'Anmeldebestaetigung',
  Unterlage_Arbeitgeber: 'Unterlage_Arbeitgeber',
  Ausweis: 'Ausweis',
  Darlehensantrag: 'Darlehensantrag',
  Bauspar_Jahreskontoauszug: 'Bauspar_Jahreskontoauszug',
  BWA: 'BWA',
  Ehevertrag: 'Ehevertrag',
  Einkommensteuer: 'Einkommensteuer',
  Einkommensteuerbescheid: 'Einkommensteuerbescheid',
  Elterngeldbescheid: 'Elterngeldbescheid',
  Eroeffnung_Girokonto: 'Eroeffnung_Girokonto',
  Foerderdarlehen: 'Foerderdarlehen',
  Anschriftenaenderung: 'Anschriftenaenderung',
  Legitimationspruefung: 'Legitimationspruefung',
  Kontoauszug: 'Kontoauszug',
  Krankenversicherungsnachweis: 'Krankenversicherungsnachweis',
  Inkasso: 'Inkasso',
  Gehaltsabrechnung: 'Gehaltsabrechnung',
  Grunderwerbsteuer: 'Grunderwerbsteuer',
  Lohnsteuerbescheinigung: 'Lohnsteuerbescheinigung',
  Mietvertrag: 'Mietvertrag',
  Bausparantrag: 'Bausparantrag',
  Nachrangdarlehen: 'Nachrangdarlehen',
  Altersvorsorge: 'Altersvorsorge',
  Ratenschutzversicherung: 'Ratenschutzversicherung',
  Rentenbescheid: 'Rentenbescheid',
  Renteninformation: 'Renteninformation',
  Scheidungsbeschluss: 'Scheidungsbeschluss',
  Scheidungsfolgevereinbarung: 'Scheidungsfolgevereinbarung',
  Selbstauskunft: 'Selbstauskunft',
  SEPA_Mandat: 'SEPA_Mandat',
  Sonstige_Einnahmen: 'Sonstige_Einnahmen',
  Unterhaltsnachweis: 'Unterhaltsnachweis',
  Vermoegensuebersicht: 'Vermoegensuebersicht',
  Zustimmungserklaerung: 'Zustimmungserklaerung'
};

export const documentCategoy = [
  'Ausbildung',
  'Baufinanzierung',
  'Bausparen',
  'Bauversicherung',
  'bAV',
  'Berufshaftpflicht',
  'Berufsunfähigkeit',
  'Betriebshaftpflicht',
  'bKV',
  'Boot',
  'Cyber',
  'Dread Disease',
  'Elektronik',
  'Ertragsausfall',
  'Gebäude (gewerblich)',
  'gebrauchte Leben',
  'gesetzliche Krankenkasse',
  'Gewässerschadenhaftpflicht',
  'Glasbruch',
  'Grundfähigkeiten',
  'Haus- & Grundstückshaftpflicht',
  'Hausrat',
  'Hundehaftpflicht',
  'Inhalt',
  'Investment-Fonds',
  'Jagdhaftpflicht',
  'Kapitalleben',
  'Kaution',
  'KFZ - Anhänger',
  'KFZ - gewerbliche PKW',
  'KFZ - LKW',
  'KFZ - Motorräder',
  'KFZ - PKW',
  'KFZ - Traktoren',
  'KFZ - Wohnmobile',
  'Kombination',
  'Krankenvoll',
  'Krankenzusatz',
  'Kredit',
  'Lebensversicherung mit BUZ',
  'MultiRisk (gewerblich)',
  'Pferdehaftpflicht',
  'Pflegerente',
  'Praxistagegeld',
  'Privathaftpflicht',
  'Rechtsschutz',
  'Rechtsschutz für Firmen',
  'Reise',
  'Reisekranken',
  'Rente',
  'Riesterrente',
  'Risikoleben',
  'sonst. ohne.  Vst.',
  'Sonstiges',
  'Sterbegeld',
  'Technische',
  'Tierleben /-kranken',
  'Transport',
  'Unbekannt',
  'Unfall',
  'Vermögensschadenhaftpflicht',
  'Wohngebäude'
];

// ['Abgeschlossenheitsbescheinigung', 'Ablöseschreiben, Saldenmitteilung', 'Auftrag Objektbesichtigung', 'Bauantrag, Bauanzeige', 'Baubeschreibung', 'Baugenehmigung', 'Baulastenverzeichnis', 'Bauplan, Grundriss', 'Baurechtliche Auskunft', 'Bauwerksberechnungen, Wohnfläche', 'Besichtigungsbericht', 'Energieausweis', 'Erbbaurechtsvertrag', 'Erschließungsnachweis', 'Exposé', 'Flurkarte, Lageplan', 'Freistellungsvereinbarung Bauträger', 'Gebäudeversicherung', 'Grundbuchauszug (alle Abteilungen, < 4 Wochen)', 'Grunderwerbsteuer, Grundsteuer', 'Grundschuldbestellung oder Löschung', 'Grundakte beim Amtsgericht', 'Immobiliendarlehens-Antrag oder -Vertrag', 'Kontoauszug, Finanzstatus, Eigenkapital', 'Kostenaufstellung', 'Mietvertrag', 'Notarieller Immobilien-Kaufvertrag', 'Notarielle Teilungserklärung', 'Objektfotos', 'Privatdarlehen, -Antrag, -Zusage', 'Ratenkreditvertrag', 'Sicherungsvereinbarung für Grundschuld', 'Werkvertrag, Bauvertrag', 'Wertgutachten', 'Wertindikation', 'Zahlungsabruf und Baufortschritt', 'Zustimmungserklärung', 'Grundbuchauszug (alle Abt., < 4 Wochen)', 'Grundakte beim Amtsgericht', 'Lageplan / amtliche Flurkarte', 'Abt. II – Lageplan mit eingezeichnetem Wegeverlauf (Wegerecht)', 'Abt. II – Identität & Kontaktdaten des Berechtigten', 'Abt. II – Zustimmungserklärung des Berechtigten', 'Abt. II – Leitungsrechtsvertrag', 'Abt. II – Lageplan mit Leitungsführung', 'Abt. II – Lageplan mit betroffener Fläche (Überfahrtsrecht)', 'Abt. II – Liste der Berechtigten (Überfahrtsrecht / Gemeinschaft)', 'Abt. II – Genehmigung des Berechtigten (Bebauungsbeschränkung)', 'Abt. II – Löschungsbewilligung Nießbraucher (notariell)', 'Abt. II – Nachweis Lebenserwartung / Rentenbarwert-Berechnung', 'Abt. II – Notarielle Löschungsurkunde (Nießbrauch)', 'Abt. II – Schenkungsvertrag', 'Abt. II – Löschungsbewilligung Wohnrecht (notariell)', 'Abt. II – Notarielle Rangrücktrittserklärung (Wohnrecht)', 'Abt. II – Wohnflächenangabe betroffener Räume (m²)', 'Abt. II – Geburtsdatum des Berechtigten (Barwert)', 'Abt. II – Beschreibung der betroffenen Fläche (Dienstbarkeit)', 'Abt. II – Verzichtserklärung Vorkaufsrecht (privat)', 'Abt. II – Nachweis Nichtausübung Vorkaufsrecht', 'Abt. II – Negativzeugnis der Gemeinde (§ 28 BauGB)', 'Abt. II – Ausübungsverzicht der Gemeinde', 'Abt. II – Nachweis Fristablauf Vorkaufsrecht (2 Monate)', 'Abt. II – Reallastvertrag / Übertragungsvertrag', 'Abt. II – Nachweis aktuelle Rentenhöhe (Reallast)', 'Abt. II – Löschungsbewilligung Reallast', 'Abt. II – Kaufvertrag (notariell, Auflassungsvormerkung)', 'Abt. II – Nachweis Kaufpreiszahlung (Auflassungsvormerkung)', 'Abt. II – Abstimmung Ranggestaltung mit Notar', 'Abt. II – Bestätigung der finanzierenden Bank zum Rang', 'Abt. II – Zustimmung Testamentsvollstrecker (notariell)', 'Abt. II – Testamentsvollstreckerzeugnis Nachlassgericht', 'Abt. II – Erbschein', 'Abt. II – Vollmacht / Genehmigungsurkunde', 'Abt. II – Zustimmung aller Nacherben (notariell beglaubigt)', 'Abt. II – Testament / Erbschein (Nacherbenvermerk)', 'Abt. II – Nachweis Verfahrensstatus Insolvenzgericht', 'Abt. II – Zustimmung Insolvenzverwalter', 'Abt. II – Aufhebungsbeschluss Insolvenzverfahren', 'Abt. II – Einstellungsbeschluss Zwangsversteigerungsgericht', 'Abt. II – Nachweis Einigung mit Gläubiger (ZV)', 'Abt. II – Löschung Zwangsversteigerungs-/Zwangsverwaltungsvermerk', 'Abt. II – Grundbuchauszug nach Löschung des Vermerks', 'Abt. II – Erbbaurechtsvertrag (vollständig)', 'Abt. II – Nachweis Restlaufzeit Erbbaurecht (mind. 20 J.)', 'Abt. II – Aktuelle Erbbauzinsabrechnung', 'Abt. II – Nachweis Erbbaurechts-Versicherung', 'Abt. II – Sanierungsgenehmigung der Gemeinde (§ 144 BauGB)', 'Abt. II – Nachweis Sanierungsgebiet aktiv', 'Abt. II – Ausgleichsbetragsbescheid (Sanierung)', 'Abt. II – Umlegungsplan (aktueller Stand)', 'Abt. II – Nachweis Verfahrensstatus Umlegung', 'Abt. II – Schriftliche Auskunft voraussichtlicher Abschluss Umlegung', 'Abt. II – Rechtsgutachten Notar / Anwalt (Sonstiges Recht)', 'Abt. II – Stellungnahme Bank zur Finanzierbarkeit']
