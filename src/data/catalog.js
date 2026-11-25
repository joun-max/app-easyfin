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
      },
      // ── Rechteprüfung Abteilung II Grundbuch ──────────────────────────────
      // Nachweise, die je erfasster Abt.-II-Rechtsart zu prüfen sind. Quelle
      // der Zuordnung: ABT2_UNTERLAGEN in
      // src/pro/nativ/module/dokumente-abschluss/objektunterlagenKatalog.js
      // (Wortlaut aus dem easyhypo-Rechtekatalog ABT2_RECHTE_TYPEN), übersetzt
      // in src/moduleNativ/easydocs/abt2DokumentBedarf.js.
      //
      // ID-Namensraum `Abt2_` wie `Biz_` bei den gewerblichen Unterlagen: die
      // IDs sind kategorieübergreifend der Schlüssel des Katalogindex
      // (baueKatalogIndex in checklisteMerge.js hat EINE Map, letzter gewinnt) —
      // ein Präfix hält sie kollisionsfrei.
      // Alle role '' = der Kunde liefert; Notar/Gemeinde-Unterlagen laufen in
      // der Praxis über ihn.
      {
        id: 'Abt2_Eintragungsbewilligung',
        name: 'Eintragungsbewilligung (Abt. II)',
        role: ''
      },
      {
        id: 'Abt2_ZustimmungBerechtigter',
        name: 'Zustimmungserklärung Berechtigter (Abt. II)',
        role: ''
      },
      {
        id: 'Abt2_Loeschungsbewilligung',
        name: 'Löschungsbewilligung (Abt. II)',
        role: ''
      },
      {
        id: 'Abt2_Rangruecktritt',
        name: 'Rangrücktrittserklärung',
        role: ''
      },
      {
        id: 'Abt2_Dienstbarkeitsvertrag',
        name: 'Dienstbarkeits-, Leitungsrechtsvertrag',
        role: ''
      },
      {
        id: 'Abt2_Rentenbarwert',
        name: 'Rentenbarwert-Berechnung (Lebenserwartung)',
        role: ''
      },
      {
        id: 'Abt2_Rentenhoehe',
        name: 'Nachweis Rentenhöhe (Reallast, Altenteil)',
        role: ''
      },
      {
        id: 'Abt2_Reallastvertrag',
        name: 'Reallast-, Übertragungsvertrag',
        role: ''
      },
      {
        id: 'Abt2_Uebergabevertrag',
        name: 'Übergabevertrag Altenteil',
        role: ''
      },
      {
        id: 'Abt2_PflegeVersicherung',
        name: 'Versicherungsnachweis Pflegekomponente',
        role: ''
      },
      {
        id: 'Abt2_Schenkungsvertrag',
        name: 'Schenkungsvertrag',
        role: ''
      },
      {
        id: 'Abt2_VerzichtVorkaufsrecht',
        name: 'Verzichtserklärung Vorkaufsrecht',
        role: ''
      },
      {
        id: 'Abt2_Negativzeugnis',
        name: 'Negativzeugnis der Gemeinde (§ 28 BauGB)',
        role: ''
      },
      {
        id: 'Abt2_Kaufpreiszahlung',
        name: 'Nachweis Kaufpreiszahlung',
        role: ''
      },
      {
        id: 'Abt2_Erbschein',
        name: 'Erbschein, Testament',
        role: ''
      },
      {
        id: 'Abt2_TvZeugnis',
        name: 'Testamentsvollstreckerzeugnis',
        role: ''
      },
      {
        id: 'Abt2_TvZustimmung',
        name: 'Zustimmung Testamentsvollstrecker',
        role: ''
      },
      {
        id: 'Abt2_NacherbenZustimmung',
        name: 'Zustimmung der Nacherben',
        role: ''
      },
      {
        id: 'Abt2_Vollmacht',
        name: 'Vollmacht, Genehmigungsurkunde',
        role: ''
      },
      {
        id: 'Abt2_Insolvenznachweis',
        name: 'Nachweise Insolvenzverfahren',
        role: ''
      },
      {
        id: 'Abt2_Einstellungsbeschluss',
        name: 'Einstellungsbeschluss Vollstreckungsgericht',
        role: ''
      },
      {
        id: 'Abt2_GlaeubigerEinigung',
        name: 'Nachweis Einigung mit Gläubiger',
        role: ''
      },
      {
        id: 'Abt2_Erbbauzins',
        name: 'Erbbauzins-Nachweis',
        role: ''
      },
      {
        id: 'Abt2_Sanierungsgenehmigung',
        name: 'Sanierungsgenehmigung (§ 144 BauGB)',
        role: ''
      },
      {
        id: 'Abt2_Ausgleichsbetrag',
        name: 'Ausgleichsbetragsbescheid der Gemeinde',
        role: ''
      },
      {
        id: 'Abt2_Umlegungsplan',
        name: 'Umlegungsplan',
        role: ''
      },
      {
        id: 'Abt2_BaulastAufhebung',
        name: 'Aufhebungserklärung Baulast',
        role: ''
      },
      {
        id: 'Abt2_Realgemeinde',
        name: 'Satzung, Mitgliedsbescheinigung Realgemeinde',
        role: ''
      },
      {
        id: 'Abt2_RealgemeindeNachweise',
        name: 'Beitrags-, Auszahlungsnachweise Realgemeinde',
        role: ''
      },
      {
        id: 'Abt2_Rechtsgutachten',
        name: 'Rechtsgutachten Abt. II (Notar, Anwalt)',
        role: ''
      },
      {
        id: 'Abt2_Bankstellungnahme',
        name: 'Stellungnahme der Bank zu Abt. II',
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
  },
  // ───────────────────────────────────────────────────────────────────────────
  // Business (gewerbliche/selbständige Antragsteller).
  //
  // MARTINS AUFTRAG (wörtlich): „ergänze in easydocs den
  // dokumentenforderungskatalog von easyhypo docs für die Gewerblichen Kunden.
  // Sodass in der nachbeantragungslogik beim Steuerberater und Kunden die
  // fehlenden Firmendokumente beantragt werden können."
  //
  // Wortlaut 1:1 aus dem easyhypo-Katalog (components/gesamtsoftware.jsx,
  // CATS.Business) — damit die Interview-Positionen mit section 'business'
  // (src/moduleNativ/easydocs/interviewRegeln.js: b-freiberufler, b-gewerbe,
  // b-gmbh, b-jung-selbststaendig) über katalogTreffer() andocken und als Fach
  // angefordert werden können. Vorher lief jede Business-Position als
  // `imKatalog: false`.
  //
  // role: ['TAX_EDITOR'] markiert die Unterlagen, die der STEUERBERATER liefert
  // — RequestDocumentsReview.generateDocuments() hakt genau diese in der
  // Nachforderungs-Mail an den Steuerberater automatisch an. Alles Übrige
  // liefert der Kunde selbst (role: '').
  //
  // Die Preset-IDs tragen bewusst den Präfix `Biz_`: die übrigen IDs sind
  // EP2-Dokumentkategorien (src/data/ep2Document.js) und dürfen nicht
  // überschrieben werden — der Katalog-Index in checklisteMerge.js führt die IDs
  // in EINER Map (letzter Eintrag gewinnt).
  // ───────────────────────────────────────────────────────────────────────────
  {
    type: 'business',
    name: 'Business',
    presets: [
      {
        id: 'Biz_Jahresabschluss',
        name: 'Jahresabschluss',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_BWA',
        name: 'Betriebswirtschaftliche Auswertung (BWA)',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_EUER',
        name: 'Einnahmenüberschussrechnung (EÜR)',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Bilanz',
        name: 'Bilanz',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Bankenspiegel',
        name: 'Bankenspiegel',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Businessplan',
        name: 'Business Plan',
        role: ''
      },
      {
        id: 'Biz_Creditreform',
        name: 'Creditreformauskunft (ggf. Bürgel)',
        role: ''
      },
      {
        id: 'Biz_Disponachweis',
        name: 'Disponachweis',
        role: ''
      },
      {
        id: 'Biz_Einkommensteuerbescheid',
        name: 'Einkommensteuerbescheid',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Einkommensteuererklaerung',
        name: 'Einkommensteuererklärung',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Gesellschaftsvertrag',
        name: 'Gesellschaftsvertrag',
        role: ''
      },
      {
        id: 'Biz_Gesellschafterliste',
        name: 'Gesellschafterliste',
        role: ''
      },
      {
        id: 'Biz_Gewerbeanmeldung',
        name: 'Gewerbe- / Kammeranmeldung oder alternativer Nachweis',
        role: ''
      },
      {
        id: 'Biz_Handelsregisterauszug',
        name: 'Handelsregisterauszug',
        role: ''
      },
      {
        id: 'Biz_Investitionsplanung',
        name: 'Investitionsplanung',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Kontoauszuege_Geschaeftskonto',
        name: 'Kontoauszüge (Geschäftskonto – mind. 90 Tage bis max. 6 Monate alt)',
        role: ''
      },
      {
        id: 'Biz_Kontoauszug_ESt_Vorauszahlung',
        name: 'Kontoauszug über die Bezahlung der letzten Einkommensteuervorauszahlung',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_ESt_Vorauszahlungsbescheid',
        name: '(ESt) Vorauszahlungsbescheid',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Lieferantenrechnung',
        name: 'Lieferantenrechnung',
        role: ''
      },
      {
        id: 'Biz_Lieferantenangebot',
        name: 'Lieferanten- oder Herstellerangebot',
        role: ''
      },
      {
        id: 'Biz_Liquiditaetsplanung',
        name: 'Liquiditätsplanung',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Objektunterlagen',
        name: 'Objektunterlagen Immobilie',
        role: ''
      },
      {
        id: 'Biz_Organigramm',
        name: 'Organigramm',
        role: ''
      },
      {
        id: 'Biz_Personalausweis',
        name: 'Personalausweis',
        role: ''
      },
      {
        id: 'Biz_Sonstige',
        name: 'Sonstige',
        role: ''
      },
      {
        id: 'Biz_SuSa',
        name: 'Summen- und Saldenliste (SuSa)',
        role: ['TAX_EDITOR']
      },
      {
        id: 'Biz_Vermoegensnachweis',
        name: 'Vermögensnachweis',
        role: ''
      },
      {
        id: 'Biz_Vertrauliche_Selbstauskunft',
        name: 'Vertrauliche Selbstauskunft',
        role: ''
      },
      {
        id: 'Biz_Vorhabenbeschreibung',
        name: 'Vorhabenbeschreibung',
        role: ''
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
