// ─────────────────────────────────────────────────────────────────────────────
// Rechtekatalog Abteilung II — Nativ-Port von ABT2_RECHTE_TYPEN
// (easybaufi-workflow.html Z. 18204–18445). Alle deutschen Texte WÖRTLICH aus
// dem Original: Name, Rechtsnorm, Beschreibung, Auswirkung, Bankprüfung
// (Kernfrage/Prüfschritte/Dealbreaker) und Wertabzug-Hinweis.
//
// BEWUSST NICHT hier: die Unterlagen-Listen je Recht — die liegen bereits in
// module/dokumente-abschluss/objektunterlagenKatalog.js (ABT2_UNTERLAGEN) und
// werden von dort gelesen. Ein zweiter Satz derselben Listen würde beim
// Bestelldialog und im Beratungspanel auseinanderlaufen.
//
// Fachlich tragend: `ampel` (rot/gelb/gruen) und bankPruefung.kategorie
// ('blockierend' > 'kritisch' > 'pruefung' > 'standard'). Zwangsversteigerung,
// Zwangsverwaltung, Insolvenz, Nacherben- und Testamentsvollstreckervermerk
// sind blockierend — ohne Erledigung keine Grundschuldeintragung/Auszahlung.
// ─────────────────────────────────────────────────────────────────────────────
import { ABT2_UNTERLAGEN } from '../dokumente-abschluss/objektunterlagenKatalog';

export const ABT2_RECHTE_TYPEN = [
  // ─── GRUNDDIENSTBARKEITEN (§ 1018 BGB) ───────────────
  {
    key: 'wegerecht',
    gruppe: 'Grunddienstbarkeiten',
    icon: '🚗',
    name: 'Wegerecht',
    legal: '§ 1018 BGB',
    beschr:
      'Recht einer anderen Person, einem Nachbargrundstück oder der Gemeinde, über das belastete Grundstück zu gehen oder zu fahren (z.B. als einziger Zugang zu einem Hinterliegergrundstück).',
    auswirkung:
      'Meist finanzierbar wenn auf Nebenweg. Kritisch wenn die Zufahrt zum Hauptgebäude belastet ist oder der Berechtigte unbekannt ist. Banken fordern ggf. Nachnachweise über Zustimmung des Berechtigten. Beleihungswert kann leicht sinken.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Ist die Hauptzufahrt zum Gebäude betroffen?',
      pruefschritte: [
        'Lage des Wegerechts im Lageplan prüfen',
        'Berechtigten identifizieren und kontaktieren',
        'Bei kritischer Lage: schriftliche Bestätigung über aktuelle Nutzungspraxis einholen'
      ],
      dealbreaker:
        'Wenn einzige Zufahrt zum Hauptgebäude und Berechtigter unbekannt — Bank kann ablehnen'
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 0,
      max: 3,
      einheit: '%',
      hinweis: 'Standard 0–1%, bis 3% wenn Hauptzufahrt belastet'
    }
  },
  {
    key: 'leitungsrecht',
    gruppe: 'Grunddienstbarkeiten',
    icon: '⚡',
    name: 'Leitungsrecht (Versorgung)',
    legal: '§ 1018 BGB',
    beschr:
      'Versorgungsunternehmen (Strom, Gas, Wasser, Telekommunikation) darf Leitungen über oder unter dem Grundstück verlegen und unterhalten.',
    auswirkung:
      'Technisch unproblematisch für die Finanzierung. Versorgungsleitungen gehören zum Standard. Keine negativen Auswirkungen auf Beleihungswert, wenn Baufreiheit nicht eingeschränkt.',
    ampel: 'gruen',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'standard',
      kernfrage: 'Wird die Bebaubarkeit eingeschränkt?',
      pruefschritte: ['Leitungsverlauf im Lageplan einsehen', 'Mit Bauplanung abgleichen'],
      dealbreaker: ''
    },
    wertabzugFaktor: {
      typ: 'kein',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Standardrecht — kein Wertabzug'
    }
  },
  {
    key: 'ueberfahrtsrecht',
    gruppe: 'Grunddienstbarkeiten',
    icon: '🔄',
    name: 'Überfahrtsrecht / Geh- und Fahrrecht',
    legal: '§ 1018 BGB',
    beschr:
      'Ähnlich dem Wegerecht, aber häufig für mehrere Berechtigte (z.B. ganze Reihenhaussiedlung). Kann Einschränkungen für Eigennutzung, Bebauung oder Fahrzeugabstellplätze bedeuten.',
    auswirkung:
      'Prüfung: Welche Fläche ist betroffen? Ist die Nutzbarkeit der Immobilie eingeschränkt? Banken akzeptieren dies meist, können aber Wertabzug beim Beleihungswert vornehmen.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Wie groß ist die Fläche und wie viele Berechtigte?',
      pruefschritte: [
        'Betroffene Fläche in m² ermitteln',
        'Zahl der Berechtigten klären',
        'Gemeinschaftsverwaltung dokumentieren'
      ],
      dealbreaker: ''
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 0,
      max: 2,
      einheit: '%',
      hinweis: 'Bei Reihenhaussiedlungen meist 0%, bei Großanlagen bis 2%'
    }
  },
  {
    key: 'bebauungsbeschraenkung',
    gruppe: 'Grunddienstbarkeiten',
    icon: '🚫',
    name: 'Bebauungsbeschränkung / Baubeschränkung',
    legal: '§ 1018 BGB',
    beschr:
      'Verbot oder Einschränkung der Bebauung des Grundstücks — z.B. kein Neubau, maximale Firsthöhe, Abstandsverpflichtung zum Nachbargrundstück, Denkmalschutz-ähnliche Bindung.',
    auswirkung:
      'Kritisch für Neubauprojekte und Modernisierungen. Kann den Beleihungswert signifikant mindern. Bank prüft, ob das geplante Vorhaben trotzdem realisierbar ist. In Einzelfällen Ablehnung.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'kritisch',
      kernfrage: 'Ist das geplante Bauvorhaben mit der Beschränkung vereinbar?',
      pruefschritte: [
        'Wortlaut der Beschränkung exakt erfassen',
        'Mit Bauantrag/Baubeschreibung abgleichen',
        'Genehmigung des Berechtigten einholen falls nötig'
      ],
      dealbreaker: 'Bei Kollision mit Vorhaben: Genehmigung Berechtigter zwingend, sonst Ablehnung'
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 5,
      max: 25,
      einheit: '%',
      hinweis: 'Stark abhängig von Einschränkungsgrad — bei Vollblockade individuell bis 100%'
    }
  },

  // ─── NIESBRAUCH & WOHNRECHT ───────────────────────────
  {
    key: 'niesbrauch',
    gruppe: 'Nießbrauch & Wohnrecht',
    icon: '👴',
    name: 'Nießbrauch',
    legal: '§§ 1030–1067 BGB',
    beschr:
      'Der Nießbraucher hat das vollständige Nutzungsrecht an der Immobilie — er darf sie bewohnen, vermieten und alle Erträge einbehalten. Der Eigentümer kann das Objekt nicht selbst nutzen. Oft bei Schenkung/Erbschaft mit Vorbehalt eingetragen.',
    auswirkung:
      '⚠ KRITISCH für Bankfinanzierung! Das Objekt kann nicht als eigengenutzt finanziert werden. Mieteinnahmen stehen dem Nießbraucher zu, nicht dem Eigentümer-Kreditnehmer. Die meisten Banken lehnen eine Finanzierung mit bestehendem Nießbrauch ab oder verlangen dessen Löschung vor Auszahlung.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'blockierend',
      kernfrage: 'Liegt eine notarielle Löschungsbewilligung vor Auszahlung vor?',
      pruefschritte: [
        'Lebensalter Nießbraucher klären',
        'Rentenbarwert berechnen',
        'Notarielle Löschungsbewilligung beim Notar anfordern',
        'Treuhand-Auflage für Auszahlung gegen Löschungsnachweis'
      ],
      dealbreaker: 'Ohne Löschungsbewilligung lehnen die meisten Banken ab'
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 30,
      max: 70,
      einheit: '%',
      hinweis:
        'Berechnung über Rentenbarwert × Restlebenserwartung — typisch 50% des Beleihungswerts'
    }
  },
  {
    key: 'wohnrecht',
    gruppe: 'Nießbrauch & Wohnrecht',
    icon: '🏠',
    name: 'Wohnrecht (§ 1093 BGB)',
    legal: '§ 1093 BGB',
    beschr:
      'Recht einer bestimmten Person, eine definierte Wohnung oder bestimmte Räume im Gebäude lebenslang oder befristet zu bewohnen. Häufig bei Eltern nach Übertragung an Kinder. Nicht übertragbar und nicht vererblich.',
    auswirkung:
      'Kritisch wenn die betroffene Fläche > 30% der Wohnfläche oder die Hauptwohnung betrifft. Banken verlangen oft Löschung oder notarielle Rangrücktrittserklärung. Beleihungswert sinkt erheblich.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'kritisch',
      kernfrage: 'Wie groß ist die betroffene Wohnfläche und das Lebensalter des Berechtigten?',
      pruefschritte: [
        'Betroffene Wohnfläche in m² und Anteil an Gesamtfläche ermitteln',
        'Geburtsdatum Berechtigter dokumentieren',
        'Löschungsbewilligung oder Rangrücktritt einholen',
        'Bei >30% Fläche: Bank-Sondergenehmigung'
      ],
      dealbreaker: 'Bei Hauptwohnung oder >30% Fläche meist Löschung gefordert'
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 10,
      max: 40,
      einheit: '%',
      hinweis: 'Berechnung: Anteil Wohnfläche × Restlebenserwartung-Faktor'
    }
  },
  {
    key: 'bpers_dienstbarkeit',
    gruppe: 'Nießbrauch & Wohnrecht',
    icon: '👤',
    name: 'Beschränkte persönliche Dienstbarkeit',
    legal: '§§ 1090–1093 BGB',
    beschr:
      'Dienstbarkeit zugunsten einer bestimmten Person (nicht zugunsten eines Grundstücks). Umfasst z.B. Nutzungsrechte für Weideflächen, Stellplatzrechte, Lagerrechte. Erlischt mit dem Tod des Berechtigten.',
    auswirkung:
      'Abhängig von Umfang und Art. Stellplatzrechte: meist unproblematisch. Nutzungsrechte die Teile des Objekts blockieren: prüfbedürftig. Wertabzug je nach Einschränkung.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Was wird konkret eingeschränkt — Stellplatz, Lager oder Wohnnutzung?',
      pruefschritte: [
        'Wortlaut + Umfang exakt prüfen',
        'Betroffene Fläche im Lageplan markieren',
        'Bei Wohnnutzungs-Einschränkung: ähnlich Wohnrecht behandeln'
      ],
      dealbreaker: ''
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 0,
      max: 5,
      einheit: '%',
      hinweis: 'Stellplatz/Lager 0–2%, einschränkende Nutzungen 3–5%'
    }
  },
  {
    key: 'altenteil',
    gruppe: 'Nießbrauch & Wohnrecht',
    icon: '🌾',
    name: 'Altenteil / Leibgeding',
    legal: 'Art. 96 EGBGB (Landesrecht)',
    beschr:
      'Klassisches landwirtschaftliches Leibgeding bei Hofübergabe — Mischrecht aus Wohnrecht (eigene Wohnung), Reallast (Naturalleistungen wie Brennholz, Lebensmittel) und Pflegeverpflichtung. Häufig in Bayern, Baden-Württemberg, Niedersachsen — meist mit notariellem Übergabevertrag.',
    auswirkung:
      'Komplexes Mischrecht: Wohnrechtsteil + Reallastenteil + Pflegeteil müssen einzeln bewertet werden. Banken behandeln meist sehr restriktiv — entweder Löschung oder hoher Wertabzug. Pflegeteil ist besonders schwer zu beziffern.',
    ampel: 'rot',
    hatBetrag: true,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'kritisch',
      kernfrage: 'Können alle Komponenten quantifiziert oder gelöscht werden?',
      pruefschritte: [
        'Wohnrechtsteil: betroffene Fläche × Altenteil-Faktor',
        'Reallastenteil: Naturalwert pro Jahr × Restlebenserwartung',
        'Pflegeteil: pauschal 200-400 €/Monat × Restlebenserwartung',
        'Notarielle Löschungsbewilligung als Best-Case'
      ],
      dealbreaker: 'Bei nicht quantifizierbarem Pflegeteil ohne Löschung: oft Ablehnung'
    },
    wertabzugFaktor: {
      typ: 'individuell',
      min: 15,
      max: 50,
      einheit: '%',
      hinweis: 'Summe aller Komponenten — typisch 25–35% des Beleihungswerts ohne Löschung'
    }
  },

  // ─── VORKAUFSRECHTE ──────────────────────────────────
  {
    key: 'vorkaufsrecht_privat',
    gruppe: 'Vorkaufsrechte',
    icon: '🤝',
    name: 'Dingliches Vorkaufsrecht (privat)',
    legal: '§§ 1094–1104 BGB',
    beschr:
      'Der Berechtigte (z.B. ein Mieter, Nachbar, früherer Eigentümer) kann beim Verkauf des Grundstücks in den abgeschlossenen Kaufvertrag eintreten und das Grundstück zu denselben Konditionen erwerben.',
    auswirkung:
      'Für laufende Finanzierung meist unproblematisch (Recht ist eingetragen, aber Kauf ist abgewickelt). Kritisch wenn unklar ob Recht nach Kauf noch besteht. Vor Kaufabschluss: Klärung ob Vorkaufsrecht ausgeübt wird.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Liegt eine Verzichtserklärung des Berechtigten zum aktuellen Kauf vor?',
      pruefschritte: [
        'Berechtigten identifizieren und anschreiben',
        'Verzichtserklärung einholen',
        'Bei Schweigen: 2-Monatsfrist abwarten'
      ],
      dealbreaker: 'Ohne Verzichtserklärung bzw. abgelaufene Frist keine Auszahlung'
    },
    wertabzugFaktor: {
      typ: 'kein',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Nach Verzichtserklärung kein Wertabzug'
    }
  },
  {
    key: 'vorkaufsrecht_gemeinde',
    gruppe: 'Vorkaufsrechte',
    icon: '🏛',
    name: 'Gemeindliches / behördliches Vorkaufsrecht',
    legal: '§§ 24–28 BauGB',
    beschr:
      'Gemeinden können in bestimmten Gebieten (Sanierungsgebiete, Umlegungsgebiete, Bebauungsplangebiete) ein gesetzliches Vorkaufsrecht ausüben. Wird gelegentlich als Vermerk eingetragen.',
    auswirkung:
      'Vor Kaufabschluss unbedingt prüfen ob die Gemeinde das Recht ausübt (Frist 2 Monate). Nach Ausübungsverzicht unproblematisch für Finanzierung.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Liegt das Negativzeugnis (§ 28 BauGB) der Gemeinde vor?',
      pruefschritte: [
        'Negativzeugnis-Antrag bei der Gemeinde',
        '2-Monatsfrist abwarten',
        'Eingang Negativzeugnis dokumentieren'
      ],
      dealbreaker: 'Ohne Negativzeugnis bzw. Fristablauf keine Auszahlung'
    },
    wertabzugFaktor: {
      typ: 'kein',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Nach Negativzeugnis kein Wertabzug'
    }
  },

  // ─── REALLASTEN ───────────────────────────────────────
  {
    key: 'reallast',
    gruppe: 'Reallasten',
    icon: '💶',
    name: 'Reallast',
    legal: '§§ 1105–1112 BGB',
    beschr:
      'Der Grundstückseigentümer ist verpflichtet, aus dem Grundstück wiederkehrende Leistungen zu erbringen — z.B. eine monatliche Geldrente (Leibrente), Naturalleistungen oder Pflege einer Person. Häufig bei Übertragung gegen Rentenleistung.',
    auswirkung:
      '⚠ Erhebliche Auswirkung auf Haushaltsrechnung! Die Reallast reduziert den verfügbaren Cashflow. Banken berechnen sie als laufende Belastung. Beleihungswert sinkt. Höhe und Bezugsperson klären.',
    ampel: 'rot',
    hatBetrag: true,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'kritisch',
      kernfrage: 'Wie hoch ist die laufende Belastung pro Monat und an wen geht sie?',
      pruefschritte: [
        'Aktuelle Höhe und Turnus der Leistungen ermitteln',
        'Geburtsdatum Berechtigter (Barwert-Berechnung)',
        'In Haushaltsrechnung als Verbindlichkeit ansetzen',
        'Löschungsbewilligung einholen wenn machbar'
      ],
      dealbreaker: 'Bei zu hoher Cashflow-Belastung: HHR negativ, Kredit nicht tragfähig'
    },
    wertabzugFaktor: {
      typ: 'individuell',
      min: 0,
      max: 0,
      einheit: '€',
      hinweis: 'Jahreswert × Faktor (5–15 je nach Lebensalter Berechtigter) als Wertabzug'
    }
  },

  // ─── VORMERKUNGEN ────────────────────────────────────
  {
    key: 'auflassungsvormerkung',
    gruppe: 'Vormerkungen',
    icon: '📋',
    name: 'Auflassungsvormerkung',
    legal: '§ 883 BGB',
    beschr:
      'Sichert den Anspruch auf Eigentumsübertragung des Erwerbers ab dem Zeitpunkt des Kaufvertragsabschlusses bis zur Eintragung ins Grundbuch. Schützt den Käufer vor zwischenzeitlichen Verfügungen des Verkäufers.',
    auswirkung:
      'Beim laufenden Erwerb vollkommen normal und finanzierungsrelevant: Die Bank finanziert erst nach/mit Eintragung der Auflassungsvormerkung. Im Altbestand: Prüfen ob noch aktuell — ggf. Löschung fordern.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'standard',
      kernfrage: 'Aktiver Erwerb oder Altbestand?',
      pruefschritte: [
        'Aktualität prüfen (Datum Eintragung)',
        'Bei Altbestand: Löschung im Zuge der neuen Auflassung'
      ],
      dealbreaker: ''
    },
    wertabzugFaktor: {
      typ: 'kein',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Bei aktivem Erwerb finanzierungsrelevant, kein Wertabzug'
    }
  },
  {
    key: 'rangvorbehalt',
    gruppe: 'Vormerkungen',
    icon: '🔢',
    name: 'Rangvorbehalt',
    legal: '§ 881 BGB',
    beschr:
      'Der Eigentümer behält sich beim Eintragen eines Rechts vor, später ein anderes Recht mit besserem Rang einzutragen. Ermöglicht flexible Ranggestaltung für zukünftige Finanzierungen.',
    auswirkung:
      'Grundsätzlich neutral. Relevant wenn Bank im 1. Rang finanzieren möchte — Prüfen ob Rangvorbehalt den gewünschten Rang sichert oder blockiert.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage:
        'Welcher Rang ist vorbehalten und welcher Rang wird für die Finanzierung benötigt?',
      pruefschritte: [
        'Wortlaut Rangvorbehalt analysieren',
        'Mit Notar Rangbestellung abstimmen',
        'Bestätigung Bank zum Rang einholen'
      ],
      dealbreaker:
        'Wenn 1. Rang erforderlich aber durch Vorbehalt blockiert: Klärung mit allen Beteiligten'
    },
    wertabzugFaktor: {
      typ: 'kein',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Neutrales Recht — Rangposition prüfen, kein Wertabzug'
    }
  },

  // ─── VERFÜGUNGSBESCHRÄNKUNGEN ─────────────────────────
  {
    key: 'testamentsvollstrecker',
    gruppe: 'Verfügungsbeschränkungen',
    icon: '⚖️',
    name: 'Testamentsvollstreckervermerk',
    legal: '§ 52 GBO',
    beschr:
      'Der eingesetzte Testamentsvollstrecker verwaltet den Nachlass — darunter auch Immobilien. Der Erbe kann ohne Zustimmung des Testamentsvollstreckers nicht über das Grundstück verfügen und es nicht belasten.',
    auswirkung:
      '⛔ Finanzierungssperren: Ohne Zustimmung des Testamentsvollstreckers kann keine Grundschuld eingetragen werden. Klärung und ggf. Genehmigung durch Testamentsvollstrecker erforderlich. Kann Finanzierung erheblich verzögern.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'blockierend',
      kernfrage:
        'Wird die notarielle Zustimmung des Testamentsvollstreckers vor Auszahlung vorliegen?',
      pruefschritte: [
        'Testamentsvollstreckerzeugnis prüfen',
        'Schriftliche Zustimmung des TV einholen (notariell)',
        'Beim Notartermin: Vollmacht/Anwesenheit sichern'
      ],
      dealbreaker: 'Ohne TV-Zustimmung keine Grundschuldeintragung möglich'
    },
    wertabzugFaktor: {
      typ: 'blockierend',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Blockierend bis Zustimmung — kein Standard-Wertabzug'
    }
  },
  {
    key: 'nacherbenvermerk',
    gruppe: 'Verfügungsbeschränkungen',
    icon: '📜',
    name: 'Nacherbenvermerk',
    legal: '§ 51 GBO',
    beschr:
      'Der Vorerbe ist in seiner Verfügungsfreiheit eingeschränkt — er kann das Grundstück nicht ohne Zustimmung der Nacherben belasten oder veräußern. Die Nacherben erben bei Tod des Vorerben oder nach Ablauf der Frist.',
    auswirkung:
      '⛔ Stark einschränkend! Ohne Zustimmung aller Nacherben keine Grundschuldeintragung möglich. Nacherben müssen am Notartermin mitwirken. Komplexe Erbkonstellation — Anwalt einschalten.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'blockierend',
      kernfrage: 'Stimmen alle Nacherben der Belastung notariell zu?',
      pruefschritte: [
        'Nacherbenliste vollständig ermitteln',
        'Notarielle Zustimmungserklärung von ALLEN Nacherben',
        'Anwesenheit am Notartermin sichern',
        'Bei rechtlicher Komplexität: Anwalt einschalten'
      ],
      dealbreaker: 'Auch nur eine fehlende Nacherbenzustimmung blockiert die Eintragung'
    },
    wertabzugFaktor: {
      typ: 'blockierend',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Blockierend bis vollständige Zustimmung'
    }
  },
  {
    key: 'insolvenz',
    gruppe: 'Verfügungsbeschränkungen',
    icon: '🚨',
    name: 'Insolvenz- / Insolvenzeröffnungsvermerk',
    legal: '§ 23 GBO, § 32 InsO',
    beschr:
      'Eröffnung eines Insolvenzverfahrens über das Vermögen des Eigentümers. Der Insolvenzverwalter übernimmt die Verwaltungs- und Verfügungsbefugnis über das Grundstück.',
    auswirkung:
      '⛔ FINANZIERUNGSSPERRE! Verfügungen des Schuldners über das Grundstück sind unwirksam. Finanzierung nur über den Insolvenzverwalter möglich — in der Praxis kaum realisierbar. Klärung ob Vermerk aktuell ist.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'blockierend',
      kernfrage: 'Ist das Insolvenzverfahren noch aktiv oder bereits aufgehoben?',
      pruefschritte: [
        'Aktuellen Status beim Insolvenzgericht erfragen',
        'Aufhebungsbeschluss anfordern (falls beendet)',
        'Bei laufendem Verfahren: Zustimmung des Insolvenzverwalters'
      ],
      dealbreaker: 'Bei aktivem Verfahren in der Praxis fast immer Ablehnung'
    },
    wertabzugFaktor: {
      typ: 'blockierend',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Blockierend bis Aufhebung des Verfahrens'
    }
  },
  {
    key: 'zwangsversteigerung',
    gruppe: 'Verfügungsbeschränkungen',
    icon: '🔨',
    name: 'Zwangsversteigerungsvermerk',
    legal: '§ 20 ZVG',
    beschr:
      'Das Gericht hat die Zwangsversteigerung des Grundstücks angeordnet. Ab diesem Zeitpunkt sind bestimmte Verfügungen des Eigentümers dem Gläubiger gegenüber unwirksam.',
    auswirkung:
      '⛔ AKUTES WARNSIGNAL! Finanzierung nur möglich wenn die Zwangsversteigerung abgewendet und der Vermerk gelöscht wird. Unverzüglich klären. In der Regel Ablehnung durch Bank.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'blockierend',
      kernfrage: 'Ist die Zwangsversteigerung abgewendet und der Vermerk gelöscht?',
      pruefschritte: [
        'Einigung mit Gläubiger nachweisen',
        'Einstellungsbeschluss des Gerichts',
        'Löschung des Vermerks im Grundbuch',
        'Aktueller Grundbuchauszug nach Löschung'
      ],
      dealbreaker: 'Solange Vermerk eingetragen: Bank lehnt ab'
    },
    wertabzugFaktor: {
      typ: 'blockierend',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Blockierend bis Vermerk-Löschung'
    }
  },
  {
    key: 'zwangsverwaltung',
    gruppe: 'Verfügungsbeschränkungen',
    icon: '🏚',
    name: 'Zwangsverwaltungsvermerk',
    legal: '§ 146 ZVG',
    beschr:
      'Ein Zwangsverwalter übernimmt die Verwaltung des Grundstücks (v.a. Mieteinnahmen) zur Schuldentilgung. Der Eigentümer verliert die Nutzungsbefugnis.',
    auswirkung:
      '⛔ Warnsignal: Mieteinnahmen fließen nicht mehr an den Eigentümer. Cashflow für Haushaltsrechnung weggebrochen. Bank wird in der Regel ablehnen bis Vermerk gelöscht.',
    ampel: 'rot',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'blockierend',
      kernfrage: 'Ist die Zwangsverwaltung beendet und der Vermerk gelöscht?',
      pruefschritte: [
        'Aufhebungsbeschluss',
        'Mietzahlungsfluss wiederhergestellt',
        'Vermerk-Löschung im Grundbuch'
      ],
      dealbreaker: 'Mit aktivem Vermerk fließen Mieten an den Verwalter — keine HHR-tauglich'
    },
    wertabzugFaktor: {
      typ: 'blockierend',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Blockierend bis Vermerk-Löschung'
    }
  },

  // ─── SONSTIGE BESCHRÄNKUNGEN ──────────────────────────
  {
    key: 'erbbaurecht',
    gruppe: 'Sonstige Beschränkungen',
    icon: '🏗',
    name: 'Erbbaurecht (Grundstück ist Erbbaurechtsgeber)',
    legal: 'ErbbauRG',
    beschr:
      'Das Grundstück ist mit einem Erbbaurecht belastet — ein Dritter (Erbbauberechtigter) hat das Recht, auf dem Grundstück ein Gebäude zu errichten und zu nutzen (typisch: 50-99 Jahre). Der Eigentümer erhält Erbbauzins.',
    auswirkung:
      'Für die Finanzierung des Erbbaurechtgebers (Grundstückseigentümers): prüfbedürftig. Für Finanzierung des Erbbauberechtigten: Bank finanziert i.d.R. nur auf das Erbbaugebäude. Restlaufzeit des Erbbaurechts entscheidend.',
    ampel: 'gelb',
    hatBetrag: true,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'kritisch',
      kernfrage: 'Wie hoch ist die Restlaufzeit und der jährliche Erbbauzins?',
      pruefschritte: [
        'Erbbaurechtsvertrag vollständig prüfen',
        'Restlaufzeit ermitteln (Mindestlaufzeit > Tilgungslaufzeit + 10 Jahre)',
        'Erbbauzins-Anpassungsklausel analysieren',
        'Heimfall- und Veräußerungsklauseln prüfen'
      ],
      dealbreaker: 'Restlaufzeit < 40 Jahre: viele Banken lehnen ab'
    },
    wertabzugFaktor: {
      typ: 'individuell',
      min: 10,
      max: 40,
      einheit: '%',
      hinweis: 'Berechnung über Restlaufzeit × Erbbauzins-Barwert'
    }
  },
  {
    key: 'sanierungsvermerk',
    gruppe: 'Sonstige Beschränkungen',
    icon: '🏘',
    name: 'Sanierungsvermerk',
    legal: '§ 143 Abs. 2 BauGB',
    beschr:
      'Das Grundstück liegt in einem förmlich festgelegten Sanierungsgebiet (§ 142 BauGB). Bestimmte Rechtsgeschäfte und Baumaßnahmen bedürfen der Genehmigung der Gemeinde.',
    auswirkung:
      'Prüfung ob Sanierungsgebiet aktiv oder aufgehoben. Aktiv: Genehmigungspflichten für Kauf und Umbau beachten. Für Finanzierung: oft unproblematisch, aber Kaufpreisabfrage erforderlich (Genehmigung durch Gemeinde vor Abschluss).',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Ist das Sanierungsgebiet noch aktiv und liegt die Sanierungsgenehmigung vor?',
      pruefschritte: [
        'Aktualität des Sanierungsgebiets bei der Gemeinde prüfen',
        'Sanierungsgenehmigung (§ 144 BauGB) für Kauf einholen',
        'Eventuelle Ausgleichsbeträge dokumentieren'
      ],
      dealbreaker: 'Ohne Genehmigung: Kauf nicht wirksam — keine Auszahlung'
    },
    wertabzugFaktor: {
      typ: 'kein',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Nach Genehmigung kein Wertabzug'
    }
  },
  {
    key: 'umlegungsvermerk',
    gruppe: 'Sonstige Beschränkungen',
    icon: '📐',
    name: 'Umlegungsvermerk',
    legal: '§ 54 BauGB',
    beschr:
      'Das Grundstück ist in ein Umlegungsverfahren (Flurbereinigung für Bauland) einbezogen. Das Grundstück kann sich in Lage, Form oder Größe ändern.',
    auswirkung:
      'Unsicherheit über endgültige Grundstücksgrenzen. Bank finanziert meist erst nach Abschluss des Umlegungsverfahrens. Laufzeit des Verfahrens klären.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Wann ist der voraussichtliche Abschluss des Umlegungsverfahrens?',
      pruefschritte: [
        'Aktuellen Verfahrensstand bei Behörde erfragen',
        'Voraussichtlichen Abschlusszeitpunkt dokumentieren',
        'Bei Großverfahren: Wartezeit einkalkulieren'
      ],
      dealbreaker: 'Bei laufender Umlegung Finanzierung oft erst nach Abschluss'
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 0,
      max: 5,
      einheit: '%',
      hinweis: 'Wegen Unsicherheit bei Grundstücksgrenzen leichter Abzug möglich'
    }
  },
  {
    key: 'realgemeinde',
    gruppe: 'Sonstige Beschränkungen',
    icon: '🌳',
    name: 'Realgemeinde / Gemeinheitsrechte',
    legal: 'Realgemeindegesetze der Länder',
    beschr:
      'Historisch verwurzelte Mitnutzungsrechte an gemeinschaftlichen Wäldern, Weiden, Gewässern oder Wegen (Allmende). Häufig in Niedersachsen, Hessen, NRW. Das belastete oder berechtigte Grundstück hat Anteile an Realgemeinde-Vermögen — meist mit dem Eigentum verbunden.',
    auswirkung:
      'In den meisten Fällen ein Vermögensbestandteil (Recht), keine Belastung. Klärung: Wird die Realgemeinde noch aktiv betrieben? Gibt es Renditen? Übertragbarkeit beim Eigentumswechsel? Selten kritisch für Finanzierung.',
    ampel: 'gruen',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'standard',
      kernfrage: 'Ist das Recht übertragbar und wie wirkt es sich auf Cashflow aus?',
      pruefschritte: [
        'Satzung der Realgemeinde einsehen',
        'Übertragbarkeit klären',
        'Eventuelle Beiträge oder Renditen dokumentieren'
      ],
      dealbreaker: ''
    },
    wertabzugFaktor: {
      typ: 'kein',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Meist neutral oder leicht positiv (Vermögenswert)'
    }
  },

  // ─── ÖFFENTLICH-RECHTLICHE LASTEN (NICHT im Grundbuch — Baulastenverzeichnis) ─
  {
    key: 'baulast',
    gruppe: 'Öffentlich-rechtliche Lasten',
    icon: '🏗️',
    name: 'Baulast (öffentlich-rechtlich)',
    legal: '§ 80 NBauO / Landesbauordnungen',
    beschr:
      'Öffentlich-rechtliche Verpflichtung des Eigentümers gegenüber der Bauaufsichtsbehörde — NICHT im Grundbuch, sondern im Baulastenverzeichnis (beim Bauamt). Beispiele: Abstandsflächen-Übernahme, Erschließungslast, Vereinigungsbaulast, Stellplatzbaulast, Anbaulast.',
    auswirkung:
      'Häufig unproblematisch (Standardregelung), kann aber Bebaubarkeit oder Nutzung einschränken. Banken verlangen Auszug aus dem Baulastenverzeichnis. Wichtig: Baulast bindet auch nach Eigentumswechsel — ohne Aufhebung dauerhaft.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: false,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Welche Art Baulast und schränkt sie das Vorhaben ein?',
      pruefschritte: [
        'Baulastenverzeichnis-Auszug anfordern',
        'Wortlaut analysieren (z.B. Stellplatz, Abstand, Erschließung)',
        'Mit Baubeschreibung abgleichen'
      ],
      dealbreaker: 'Bei Anbaulast oder Beschränkung des Vorhabens: Sondergenehmigung Bank'
    },
    wertabzugFaktor: {
      typ: 'prozent_beleihungswert',
      min: 0,
      max: 5,
      einheit: '%',
      hinweis: 'Standard-Baulasten 0%, einschränkende Lasten bis 5%'
    }
  },

  // ─── SONSTIGES ────────────────────────────────────────
  {
    key: 'sonstiges',
    gruppe: 'Sonstiges',
    icon: '📝',
    name: 'Sonstiges Recht / Vermerk',
    legal: '–',
    beschr:
      'Alle weiteren Einträge in Abteilung II die nicht den obigen Kategorien entsprechen. Bitte den genauen Wortlaut aus dem Grundbuchauszug eintragen.',
    auswirkung:
      'Bitte individuell bewerten. Grundbuchauszug zur Prüfung beifügen und ggf. Notar oder Anwalt einschalten.',
    ampel: 'gelb',
    hatBetrag: false,
    hatBefristung: true,
    bankPruefung: {
      kategorie: 'pruefung',
      kernfrage: 'Was ist der genaue Wortlaut und welche Auswirkungen hat er?',
      pruefschritte: [
        'Wortlaut aus Grundbuch exakt erfassen',
        'Notar/Anwalt-Gutachten einholen',
        'Stellungnahme der Bank zur Finanzierbarkeit'
      ],
      dealbreaker: 'Individuell nach Bank-Stellungnahme'
    },
    wertabzugFaktor: {
      typ: 'individuell',
      min: 0,
      max: 0,
      einheit: '%',
      hinweis: 'Bewertung im Einzelfall'
    }
  }
];

/** Alle gültigen Typ-Schlüssel — auch das Enum der KI-Analyse. */
export const ABT2_TYP_KEYS = ABT2_RECHTE_TYPEN.map((t) => t.key);

// ── Benötigte weiterführende Dokumente je Rechtstyp ─────────────────────────
// Martins Auftrag (verbatim): „oder des erweiterten notwendigen dokumentes
// welches ja automatisch vorgeschlagen wird, nachdem das grundbuch gelesen
// wurde."
//
// BEWUSSTE ABWEICHUNG von „Liste additiv in abt2Katalog eintragen": die
// Unterlagenlisten je Recht existieren bereits EINMAL in
// module/dokumente-abschluss/objektunterlagenKatalog.js (ABT2_UNTERLAGEN) und
// speisen von dort den Bestelldialog und das Beratungspanel. Ein zweiter Satz
// derselben Listen würde auseinanderlaufen — genau davor warnt der Kopf dieser
// Datei. Deshalb wird hier NICHT kopiert, sondern abgeleitet: dieselbe Quelle,
// zusätzlich als Upload-Slot-Beschriftung nutzbar.
const GENERISCHES_DOKUMENT = 'Eintragungsbewilligung (Abt. II)';

/**
 * Weiterführende Dokumente, die zu einem Abt.-II-Recht angefordert/hochgeladen
 * werden müssen. Unbekannte Typen fallen auf das generische Dokument zurück —
 * nichts wird erfunden.
 *
 * @param {string} typKey  Schlüssel aus ABT2_TYP_KEYS
 * @returns {string[]}
 */
export function benoetigteDokumente(typKey) {
  const liste = ABT2_UNTERLAGEN[typKey];
  if (Array.isArray(liste) && liste.length > 0) return [...liste];
  return [GENERISCHES_DOKUMENT];
}

/**
 * Dokumentvorschläge für eine ganze Rechteliste (z. B. direkt nach der
 * Grundbuch-Lesung): je Recht ein Block mit den benötigten Dokumenten.
 * Reihenfolge = Reihenfolge der Rechte; `rechtId` bleibt der Anker für die
 * Upload-Slots am jeweiligen Recht.
 */
export function dokumentVorschlaege(rechte) {
  return (Array.isArray(rechte) ? rechte : []).map((r, i) => {
    const key = r?.typKey ?? r?.typ;
    const t = abt2Typ(key);
    return {
      rechtId: r?.id ?? `abt2-${i}`,
      typKey: t.key,
      name: t.name,
      ampel: t.ampel,
      dokumente: benoetigteDokumente(t.key)
    };
  });
}

/** Gruppen in Katalogreihenfolge (für optgroup im Erfassungsdialog). */
export const ABT2_GRUPPEN = [...new Set(ABT2_RECHTE_TYPEN.map((t) => t.gruppe))];

/** Typ nachschlagen; unbekannte Schlüssel fallen auf 'sonstiges' zurück. */
export function abt2Typ(key) {
  return (
    ABT2_RECHTE_TYPEN.find((t) => t.key === key) ??
    ABT2_RECHTE_TYPEN.find((t) => t.key === 'sonstiges')
  );
}

export const AMPEL_FARBE = { rot: '#ef4444', gelb: '#f59e0b', gruen: '#22c55e' };
export const AMPEL_HINTERGRUND = { rot: '#fef2f2', gelb: '#fef9c3', gruen: '#f0fdf4' };
export const AMPEL_TEXT = {
  rot: 'var(--ef-ton-text-rot)',
  gelb: '#854d0e',
  gruen: 'var(--ef-ton-text-gruen)'
};

export const KATEGORIE_LABEL = {
  blockierend: '⛔ Blockierend',
  kritisch: '⚠ Kritisch',
  pruefung: '🔍 Prüfung',
  standard: '✓ Standard'
};

/**
 * Gesamtampel eines Objekts: Es zählt das schärfste Recht mit Status
 * 'eingetragen'. Gelöschte oder löschungsbewilligte Rechte bewerten wir
 * bewusst NICHT als Risiko — sie werden bis zur Auszahlung erledigt.
 */
export function abt2Gesamtampel(rechte) {
  const aktiv = (Array.isArray(rechte) ? rechte : []).filter(
    (r) => !r?.status || r.status === 'eingetragen' || r.status === 'unbekannt'
  );
  if (aktiv.some((r) => abt2Typ(r.typ).ampel === 'rot')) return 'rot';
  if (aktiv.some((r) => abt2Typ(r.typ).ampel === 'gelb')) return 'gelb';
  if (aktiv.length > 0) return 'gruen';
  return null;
}

/** Blockierende Rechte (Bank kann ohne Erledigung nicht auszahlen). */
export function abt2Blockierer(rechte) {
  return (Array.isArray(rechte) ? rechte : []).filter(
    (r) =>
      (!r?.status || r.status === 'eingetragen' || r.status === 'unbekannt') &&
      abt2Typ(r.typ).bankPruefung.kategorie === 'blockierend'
  );
}
