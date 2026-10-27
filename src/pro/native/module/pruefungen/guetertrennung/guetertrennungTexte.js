// ─────────────────────────────────────────────────────────────────────────────
// Gütertrennung — ZENTRALE RECHTS- UND KUNDENTEXTE (GT_KB)
//
// ⚖ jur. Freigabe offen
// Alle Texte dieser Datei sind rechtsnah bzw. gehen an Kunden und Notare. Sie
// sind WÖRTLICH aus dem easyhypo-Original übernommen
// (C:/dev/easyhypo-cowork/public/easybaufi-workflow.html, Z. 27060–27687,
// Objekt GT_KB inkl. GT_KB.steuer und GT_KB.steuer.gestaltung) und stehen NUR
// HIER, damit die juristische Freigabe an einer einzigen Stelle nachgezogen
// werden kann.
//
// BESTANDSREGEL (dokumentiert, nicht verändert): Das Original lief bewusst OHNE
// juristische Freigabe live. Die Freigabe ist weiter OFFEN und muss nachgehalten
// werden — bis dahin sind alle Ausgaben (PDF, Druck, Anschreiben) als Entwurf zu
// behandeln.
//
// Rechtsbasis laut Original-Kommentarkopf: adversarial geprüfte Recherche
// (BGB, GNotKG Tabelle B, ErbStG, VersAusglG, BeurkG). Stand 2026.
// HINWEIS: Informations-/Vorbereitungshilfe, KEINE Rechtsberatung (RDG).
//
// Keine Textänderung ohne Rücksprache.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Anker-Id des Gütertrennungs-Akkordeons im Prüfungen-Reiter.
 * Sprungziel des Buttons im Antragsteller-Tab (URL-Fragment) — steht hier,
 * damit beide Seiten dieselbe Konstante benutzen und der Antragsteller-Tab
 * nicht PruefungenTab.jsx importieren muss.
 */
export const GT_ANKER = 'pruefung-guetertrennung';

/** Schrittfolge des Original-Wizards (GT_STEPS) + 8. Tab „Häufige Fragen". */
export const GT_SCHRITTE = [
  'Überblick',
  'Vergleich',
  'Eignungs-Check',
  'Baufinanzierung',
  'Steuer & Veranlagung',
  'Ablauf & Kosten',
  'Notar-Anfrage',
  'Häufige Fragen'
];

/** Modulfarben des Originals (Kopf-Gradient #5B21B6 → #7C3AED). */
export const GT_FARBEN = {
  lilaTief: '#5B21B6',
  lila: '#7C3AED',
  lilaAktion: '#6D28D9',
  lilaBg: '#F5F3FF',
  lilaBrd: '#DDD6FE',
  lilaText: '#4C1D95',
  gelbBg: '#FEF3C7',
  gelbBrd: '#FCD34D',
  gelbText: '#78350F',
  gelbTitel: '#92400E',
  blauBg: '#EFF6FF',
  blauBrd: '#BFDBFE',
  blauText: '#1E3A8A',
  blauHinweis: '#1E40AF',
  gruenBg: '#ECFDF5',
  gruenBrd: '#A7F3D0',
  gruenText: '#065F46',
  tealText: '#0F766E',
  tealBg: '#F0FDFA',
  tealChip: '#CCFBF1'
};

export const GT_KB = {
  definitionen: [
    {
      begriff: 'Zugewinngemeinschaft — der gesetzliche Normalfall',
      rg: '§§ 1363, 1364 BGB',
      text: 'Wer heiratet, ohne notariell etwas anderes zu vereinbaren, lebt automatisch in Zugewinngemeinschaft. Beide Vermögen bleiben während der Ehe getrennt; jeder verwaltet sein Vermögen selbst. Ausgeglichen wird nur der während der Ehe erzielte Vermögenszuwachs (Zugewinn) – und das erst bei Scheidung oder Tod.'
    },
    {
      begriff: 'Zugewinnausgleich',
      rg: '§§ 1373, 1378 BGB',
      text: 'Bei Ende der Zugewinngemeinschaft zahlt der Partner mit dem höheren Zuwachs dem anderen die Hälfte des Überschusses. Ausgeglichen wird die Differenz der Zuwächse – nicht das gesamte Vermögen.'
    },
    {
      begriff: 'Gütertrennung',
      rg: '§ 1414 BGB',
      text: 'Bewusst per Ehevertrag gewählte Abweichung: Die Vermögen bleiben vollständig getrennt, jeder bleibt Allein\u00adeigentümer und -verwalter. Es findet weder bei Scheidung noch im Todesfall ein Zugewinnausgleich statt.'
    },
    {
      begriff: 'Modifizierte Zugewinngemeinschaft — oft der ausgewogenere Weg',
      rg: '§ 1408 Abs. 1 BGB; § 5 ErbStG',
      text: 'Der gesetzliche Güterstand bleibt im Kern bestehen, einzelne Wirkungen werden angepasst (z.B. Betriebsvermögen aus dem Ausgleich herausnehmen oder Ausgleich nur für den Scheidungsfall ausschließen). So bleibt der Erbschaftsteuer-Vorteil (§ 5 ErbStG) für den Todesfall erhalten.'
    },
    {
      begriff: 'Gütergemeinschaft (selten)',
      rg: '§§ 1415 ff. BGB',
      text: 'Nur per Ehevertrag; Vermögen wird grundsätzlich gemeinschaftliches Gesamtgut. Für Unternehmer/Haftungsschutz meist ungeeignet, da das Gesamtgut auch für Schulden des anderen haftet.'
    },
    {
      begriff: 'Ehevertrag',
      rg: '§§ 1408, 1410, 125 BGB',
      text: 'Die notariell zu beurkundende Vereinbarung über den Güterstand. Erforderlich ist die gleichzeitige Anwesenheit beider Partner vor dem Notar. Privatschriftlich ist er nichtig. Vor oder jederzeit während der Ehe schließbar, änderbar, aufhebbar.'
    },
    {
      begriff: 'Versorgungsausgleich',
      rg: '§§ 6–8 VersAusglG',
      text: 'Ausgleich der in der Ehe erworbenen Rentenanwartschaften bei Scheidung. WICHTIG: vom Güterstand unabhängig – Gütertrennung schließt ihn NICHT aus. Ein Ausschluss braucht eine eigene, gesondert beurkundete Vereinbarung und unterliegt richterlicher Kontrolle.'
    },
    {
      begriff: 'Schlüsselgewalt',
      rg: '§ 1357 BGB',
      text: 'Geschäfte zur angemessenen Deckung des täglichen Lebensbedarfs verpflichten beide Partner als Gesamtschuldner – unabhängig vom Güterstand und auch bei Gütertrennung. Entfällt bei Getrenntleben.'
    },
    {
      begriff: 'Pflichtteil / Ehegattenerbrecht',
      rg: '§§ 1931, 2303 BGB',
      text: 'Bei Gütertrennung gilt die Grundquote (1/4 neben Kindern, § 1931 Abs. 1) ohne die pauschale Viertel-Erhöhung der Zugewinngemeinschaft (§ 1371 Abs. 1). Sonderregel bei 1–2 Kindern: § 1931 Abs. 4 BGB.'
    }
  ],

  vergleich: [
    {
      m: 'Eintritt / Begründung',
      z: 'Automatisch bei Eheschließung (Normalfall)',
      g: 'Nur durch notariellen Ehevertrag',
      mo: 'Notarieller Ehevertrag, der den gesetzlichen Güterstand beibehält und einzelne Punkte anpasst'
    },
    {
      m: 'Vermögen während der Ehe',
      z: 'Getrennt; Verfügungsschranken §§ 1365, 1369 BGB',
      g: 'Vollständig getrennt, keine Verfügungsschranken',
      mo: 'Getrennt wie im gesetzlichen Güterstand'
    },
    {
      m: 'Zugewinnausgleich bei Scheidung',
      z: 'Ja – hälftiger Ausgleich des Überschusses',
      g: 'Nein – kein Ausgleich',
      mo: 'Nach Vereinbarung (z.B. ausgeschlossen oder begrenzt)'
    },
    {
      m: 'Erbschaftsteuer (Todesfall)',
      z: 'Fiktiver Zugewinnausgleich steuerfrei (§ 5 ErbStG) ✓ Vorteil',
      g: 'Kein steuerfreier Ausgleich ✗ tendenziell nachteilig',
      mo: 'Steuervorteil § 5 ErbStG bleibt erhalten ✓'
    },
    {
      m: 'Gesetzliches Ehegattenerbrecht',
      z: 'Erbteil +1/4 neben Kindern (§ 1371 Abs. 1)',
      g: 'Keine Erhöhung; 1/4, Sonderregel § 1931 Abs. 4',
      mo: 'Wie Zugewinngemeinschaft'
    },
    {
      m: 'Schutz Unternehmer/Selbstständige',
      z: 'Betriebszuwachs fließt in den Ausgleich – Liquiditätsrisiko',
      g: 'Unternehmen vollständig vom Ausgleich getrennt',
      mo: 'Gezielter Schutz: Betrieb herausnehmbar, übrige Vorteile bleiben'
    },
    {
      m: 'Haftung für Schulden des Partners',
      z: 'Keine automatische Mithaftung',
      g: 'Keine automatische Mithaftung – identisch',
      mo: 'Keine automatische Mithaftung – identisch'
    },
    {
      m: 'Versorgungsausgleich',
      z: 'Findet statt',
      g: 'Findet statt (nicht durch Gütertrennung ausgeschlossen!)',
      mo: 'Findet statt, falls nicht gesondert ausgeschlossen'
    },
    {
      m: 'Verbreitung',
      z: 'Der gesetzliche Regelfall (Mehrheit der Ehen)',
      g: 'Bewusste Sondergestaltung',
      mo: 'In der Notarpraxis häufig empfohlene Mittellösung'
    }
  ],

  eignung: [
    {
      f: 'Ist ein Partner selbstständig/Unternehmer/Freiberufler und soll der Betrieb vom Ausgleich getrennt bleiben?',
      i: 'Schutz des Betriebsvermögens vor hoher Ausgleichszahlung – oft reicht dafür schon die modifizierte Zugewinngemeinschaft.',
      t: 'modifiziert'
    },
    {
      f: 'Soll der Betrieb geschützt werden, OHNE den Erbschaftsteuervorteil im Todesfall zu verlieren?',
      i: 'Die modifizierte Zugewinngemeinschaft schließt den Ausgleich nur für die Scheidung aus und erhält § 5 ErbStG.',
      t: 'modifiziert'
    },
    {
      f: 'Bestehen sehr große Vermögens- oder Einkommensunterschiede?',
      i: 'Klare Trennung kann gewünscht sein; dagegen spricht oft der Erbschaftsteuer-Nachteil – abwägen.',
      t: 'guetertrennung'
    },
    {
      f: 'Zweitehe / Patchwork mit Kindern aus früheren Beziehungen?',
      i: 'Klare Vermögenstrennung kann Konflikte um Vermögen und Erbe entschärfen.',
      t: 'guetertrennung'
    },
    {
      f: 'Internationale Ehe mit grenzüberschreitendem Vermögen?',
      i: 'Eine ausdrückliche Güterstandswahl schafft Rechtssicherheit über mehrere Rechtsordnungen.',
      t: 'guetertrennung'
    },
    {
      f: 'Wird ein Partner längere Zeit Haushalt/Kinder übernehmen und auf Karriere verzichten?',
      i: 'Reine Gütertrennung würde diesen Partner vom Vermögenszuwachs ausschließen – die (modifizierte) Zugewinngemeinschaft ist hier meist fairer.',
      t: 'zugewinn'
    },
    {
      f: 'Wollen Sie vor allem den Erbschaftsteuervorteil für den überlebenden Partner erhalten?',
      i: 'Dieser Vorteil (§ 5 ErbStG) besteht nur in der Zugewinngemeinschaft.',
      t: 'zugewinn'
    },
    {
      f: 'Wollen Sie nur verhindern, für Schulden des Partners automatisch mitzuhaften?',
      i: 'Dafür ist Gütertrennung NICHT nötig – eine automatische Mithaftung gibt es in keinem Güterstand. Verbreiteter Irrtum.',
      t: 'mythos'
    },
    {
      f: 'Sind Sie unverheiratet und überlegen einen „Gütertrennungsvertrag"?',
      i: 'Ein Ehevertrag ist nur für Verheiratete möglich. Unverheiratete leben ohnehin in vollständiger Trennung; sinnvoll ist allenfalls ein Partnerschaftsvertrag.',
      t: 'mythos'
    }
  ],

  baufi: [
    {
      th: 'Haftung für das Baudarlehen',
      w: 'Die Haftung folgt allein der Unterschrift unter dem Darlehensvertrag – NICHT dem Güterstand. Wer nicht unterschreibt, haftet grundsätzlich nicht. In Zugewinngemeinschaft wie bei Gütertrennung gleich.',
      h: 'Mythos: „Ohne Gütertrennung hafte ich für die Kreditschulden meines Partners." Falsch – keine automatische eheliche Mithaftung (§ 1364 BGB).'
    },
    {
      th: 'Gemeinsame Darlehensaufnahme',
      w: 'Unterschreiben beide als Darlehensnehmer, haften sie als Gesamtschuldner: Die Bank kann die volle Rate von jedem verlangen (insgesamt nur einmal) – güterstandsunabhängig.',
      h: 'Im Innenverhältnis je zur Hälfte (§ 426 BGB); nach Trennung kann die Rechtsprechung das anpassen.'
    },
    {
      th: 'Eigentum / Grundbuch',
      w: 'Wer Eigentümer wird, richtet sich nach Auflassung und Grundbucheintrag, nicht nach dem Güterstand. Gemeinsamer Kauf → meist hälftiges Bruchteilsmiteigentum.',
      h: 'Das Grundbuch ist maßgeblich – unabhängig davon, wer den Kredit zahlt. Eigentum und Finanzierungsbeitrag können auseinanderfallen.'
    },
    {
      th: 'Grundschuldbestellung',
      w: 'Die Grundschuld als Sicherheit ist güterstandsunabhängig. Bei gemeinsamem Eigentum bestellen beide Miteigentümer die Grundschuld.',
      h: 'Bei Alleineigentum in Zugewinngemeinschaft kann ausnahmsweise die Zustimmung nach § 1365 BGB nötig sein, wenn die Immobilie nahezu das ganze Vermögen ausmacht (Faustregel > ca. 85–90 %). Bei Gütertrennung greift § 1365 BGB nicht.'
    },
    {
      th: 'Bank-Sicht / Kreditbewilligung',
      w: 'Gütertrennung ist aus Banksicht weder klarer Vor- noch Nachteil. Entscheidend sind Darlehensnehmer-/Eigentümerstellung und die Haushaltsrechnung (Bonität).',
      h: 'Die Kreditwürdigkeitsprüfung folgt aus §§ 505a, 505b BGB (flankiert durch § 18a KWG) – nicht aus dem Güterstand.'
    },
    {
      th: 'Scheidung & gemeinsame Immobilie',
      w: 'Bei Miteigentum muss die Immobilie auseinandergesetzt werden, wenn keine Einigung gelingt. Jeder kann die Aufhebung verlangen, notfalls per Teilungsversteigerung – güterstandsunabhängig.',
      h: 'Der andere kann die Versteigerung vorübergehend einstellen lassen (z.B. Kindeswohl, § 180 ZVG) – das verzögert, hebt das Auseinandersetzungsrecht aber nicht dauerhaft auf.'
    },
    {
      th: 'Alleinübernahme nach Trennung',
      w: 'Will ein Partner Immobilie und Darlehen allein übernehmen, muss der andere aus der Haftung entlassen werden. Das geht nur mit Zustimmung der Bank (Schuldnerwechsel), die die Bonität neu prüft.',
      h: 'Kein Automatismus: ohne Bankzustimmung haftet der ausziehende Partner weiter (§§ 415, 423 BGB).'
    },
    {
      th: 'Selbstständige als Kreditnehmer',
      w: 'In der Zugewinngemeinschaft kann der Betriebs-Wertzuwachs in den Ausgleich fließen und im Scheidungsfall eine hohe Zahlung auslösen – ein Liquiditätsrisiko, das auch die Finanzierung belasten kann.',
      h: 'Gütertrennung oder – meist ausgewogener – die modifizierte Zugewinngemeinschaft (Betrieb herausnehmen) schützen gezielt.'
    },
    {
      th: 'Mithaftung / Bürgschaft des Partners',
      w: 'Ist nur ein Partner Darlehensnehmer, kann die Bank zusätzlich Mithaftung/Bürgschaft des anderen verlangen. Das folgt aus eigener vertraglicher Verpflichtung, nicht aus dem Güterstand.',
      h: 'Eine Angehörigen-Mithaftung kann sittenwidrig/nichtig sein, wenn der Partner krass überfordert ist und im Wesentlichen aus emotionaler Verbundenheit unterschreibt (§ 138 BGB).'
    },
    {
      th: 'Unverheiratete Paare',
      w: 'Kein Güterstand: Eigentum nach Grundbuch, Haftung nach Vertrag, Auseinandersetzung nach §§ 749 ff. BGB. Güterrechtliche Mechanismen greifen nicht.',
      h: 'Ein Partnerschaftsvertrag (zu Immobilien notariell sinnvoll) zur Regelung gemeinsamer Vermögensgegenstände ist empfehlenswert.'
    }
  ],

  ablauf: [
    {
      t: 'Bedarf klären & Güterstand wählen',
      b: 'Reine Gütertrennung oder modifizierte Zugewinngemeinschaft? Dieses Modul hilft bei der ersten Einordnung. Die verbindliche Beratung leistet der Notar (ggf. Fachanwalt/Steuerberater).'
    },
    {
      t: 'Unverbindliche Voranfrage an einen Notar',
      b: 'Eckdaten schildern und um Entwurf, Kostenvoranschlag und Terminvorschläge bitten. Eine bloße Voranfrage ist grundsätzlich gebührenfrei (Gebühren erst bei Beurkundung oder gesondertem Entwurfsauftrag).'
    },
    {
      t: 'Vermögensübersicht & Unterlagen vorbereiten',
      b: 'Der Notar braucht für Geschäftswert und Belehrung eine grobe Vermögensübersicht beider (Aktiva/Verbindlichkeiten je Partner getrennt), Personalien, Eheschließungsdatum und ggf. Angaben zu Immobilie/Unternehmen (§ 95 GNotKG).'
    },
    {
      t: 'Vertragsentwurf prüfen',
      b: 'Bei Verbraucherverträgen soll der Entwurf i.d.R. ca. 2 Wochen vor dem Termin vorliegen (§ 17 Abs. 2a BeurkG). Bei einseitiger Benachteiligung eigene anwaltliche Beratung dringend empfehlenswert.'
    },
    {
      t: 'Beurkundungstermin – beide gleichzeitig anwesend',
      b: 'Der Ehevertrag muss bei gleichzeitiger Anwesenheit beider Partner beurkundet werden (§ 1410 BGB). Der Notar prüft die Identität (Lichtbildausweis), belehrt neutral über die Tragweite (§ 17 BeurkG, § 14 BNotO).'
    },
    {
      t: 'Vorlesen, Genehmigen, Unterschreiben',
      b: 'Die Niederschrift wird vorgelesen, genehmigt und von beiden sowie dem Notar eigenhändig unterschrieben (§ 13 BeurkG). Mit der Beurkundung ist der Güterstand wirksam.'
    },
    {
      t: 'Keine Registereintragung mehr nötig',
      b: 'Das Güterrechtsregister wurde zum 1.1.2023 abgeschafft – eine Eintragung ist weder möglich noch erforderlich. Drittschutz nach neuem § 1412 BGB. Spätere Änderung/Aufhebung jederzeit per neuem notariellen Ehevertrag.'
    }
  ],

  kosten: {
    regel:
      'Geschäftswert = Summe des Reinvermögens beider Partner (Aktiva minus Verbindlichkeiten). Schulden werden je Partner nur bis zur Hälfte des eigenen Vermögens abgezogen (es verbleibt mind. der halbe Vermögenswert). Für einen den Güterstand regelnden Ehevertrag gilt ein gesetzlicher Mindestgeschäftswert von 30.000 € (§ 100 Abs. 1 GNotKG).',
    satz: 'Beurkundung eines Ehevertrags = 2,0-Gebühr nach KV Nr. 21100 GNotKG (Tabelle B). Dieselbe Gebühr fällt bei einer späteren Änderung/Aufhebung an.',
    hinweise: [
      'Zur 2,0-Gebühr kommen Auslagen (Dokumenten-/Postpauschale) und 19 % Umsatzsteuer (KV Nr. 32014 GNotKG) hinzu.',
      'Die Notarkosten sind gesetzlich zwingend – der Notar darf weder mehr noch weniger fordern (§ 125 GNotKG); Gebührenvereinbarungen sind unzulässig.',
      'Eine unverbindliche Voranfrage/Terminanfrage ist grundsätzlich gebührenfrei; ein gesondert beauftragter Entwurf kann gebührenpflichtig werden.',
      'Die Berechnung hier ist ein unverbindlicher Schätzwert. Maßgeblich ist der Kostenvoranschlag des Notars im Einzelfall.'
    ]
  },

  checkliste: [
    'Gültiger amtlicher Lichtbildausweis beider Partner (Identitätsfeststellung, § 10 BeurkG)',
    'Heiratsurkunde bzw. Eheschließungsdatum – oder Hinweis, dass die Heirat erst geplant ist',
    'Personalien beider: Namen, Geburtsdaten, Anschriften, Staatsangehörigkeit, Familienstand',
    'Vermögensübersicht beider Partner, getrennt nach Aktiva und Verbindlichkeiten (für den Geschäftswert)',
    'Angaben zu Immobilien (auch geplanter Kauf/Finanzierung) und deren Werten',
    'Angaben zu Unternehmensbeteiligungen / Betriebsvermögen, falls vorhanden',
    'Festgelegter Regelungswunsch: reine Gütertrennung oder modifizierte Zugewinngemeinschaft',
    'Zusatzwünsche zu Versorgungsausgleich und nachehelichem Unterhalt notieren',
    'Vertragsentwurf des Notars rechtzeitig (ca. 2 Wochen vorab) prüfen',
    'Bei Bedarf eigene anwaltliche/steuerliche Beratung organisieren'
  ],

  // ⚠ Im easyhypo-Original TOTE DATEN: GT_KB.faq wurde in keinem der 7 Steps und
  // in keinem Export gerendert. In der Suite ist daraus der 8. Tab
  // „Häufige Fragen" geworden (Martins „noch nicht vollständig").
  faq: [
    {
      q: 'Hafte ich ohne Gütertrennung automatisch für die Schulden meines Partners?',
      a: 'Nein. In keinem Güterstand entsteht eine automatische eheliche Mithaftung (§ 1364 BGB). Mithaftung entsteht nur durch eigene Unterschrift (z.B. Darlehensvertrag) oder bei Geschäften des täglichen Lebensbedarfs (§ 1357 BGB). Gütertrennung ist dagegen weder nötig noch hilfreich.'
    },
    {
      q: 'Schließt Gütertrennung den Versorgungsausgleich aus?',
      a: 'Nein. Der Versorgungsausgleich ist vom Güterstand unabhängig und bleibt bestehen. Ein Ausschluss braucht eine ausdrückliche, gesondert beurkundete Vereinbarung, die der richterlichen Kontrolle unterliegt.'
    },
    {
      q: 'Ist Gütertrennung immer die beste Lösung?',
      a: 'Nein. Der Normalfall ist die Zugewinngemeinschaft. Reine Gütertrennung kann den haushaltsführenden Partner benachteiligen und kostet im Erbfall den steuerfreien Zugewinnausgleich (§ 5 ErbStG). Häufig ist die modifizierte Zugewinngemeinschaft ausgewogener.'
    },
    {
      q: 'Was kostet ein Ehevertrag beim Notar?',
      a: 'Eine 2,0-Gebühr nach Geschäftswert (Reinvermögen beider, mind. 30.000 €). Beispiele netto: 50.000 € → 330 €, 100.000 € → 546 €, 250.000 € → 1.070 €, 500.000 € → 1.870 €. Plus Auslagen und 19 % USt. Gesetzlich festgelegt, nicht verhandelbar (§ 125 GNotKG).'
    },
    {
      q: 'Muss der Güterstand in ein Register eingetragen werden?',
      a: 'Nein. Das Güterrechtsregister wurde zum 1.1.2023 abgeschafft. Eine Eintragung ist weder möglich noch nötig (Drittschutz nach § 1412 BGB).'
    },
    {
      q: 'Beeinflusst der Güterstand, ob ich eine Baufinanzierung bekomme?',
      a: 'Der Güterstand ist für die Bank weder klarer Vor- noch Nachteil. Entscheidend sind Darlehensnehmer-/Eigentümerstellung und Bonität. Die Haftung folgt der Unterschrift, nicht dem Güterstand.'
    },
    {
      q: 'Wem gehört die Immobilie – nach dem Güterstand?',
      a: 'Nein. Eigentum richtet sich nach dem Grundbuch (Auflassung und Eintragung). Kaufen beide gemeinsam, entsteht meist hälftiges Miteigentum – unabhängig davon, wer den Kredit zahlt.'
    },
    {
      q: 'Können wir den Ehevertrag später ändern?',
      a: 'Ja. Jederzeit durch einen neuen, ebenfalls notariell zu beurkundenden Ehevertrag (§§ 1408, 1410 BGB). Dabei fällt erneut eine 2,0-Gebühr an.'
    },
    {
      q: 'Brauchen wir als unverheiratetes Paar einen Gütertrennungsvertrag?',
      a: 'Nein. Ein Ehevertrag setzt eine Ehe voraus. Unverheiratete leben ohnehin in vollständiger Vermögenstrennung. Sinnvoll ist allenfalls ein Partnerschaftsvertrag, um z.B. die gemeinsame Immobilie zu regeln.'
    },
    {
      q: 'Gilt das auch für eingetragene Lebenspartnerschaften?',
      a: 'Ja. Eingetragene Lebenspartner leben kraft Gesetzes in Zugewinngemeinschaft (§ 6 LPartG) und können per Lebenspartnerschaftsvertrag Gütertrennung oder Modifikationen vereinbaren. Neue Lebenspartnerschaften sind seit 1.10.2017 nicht mehr begründbar.'
    }
  ],

  disclaimer:
    'Dieses Tool dient ausschließlich der allgemeinen Information und Vorbereitung. Es stellt keine Rechtsberatung dar und ersetzt sie nicht. Die individuelle Gestaltung eines Ehevertrags erfordert die rechtliche Prüfung des Einzelfalls; diese ist nach dem Rechtsdienstleistungsgesetz (§§ 2, 3 RDG) Notaren und Rechtsanwälten vorbehalten. Verbindliche Beratung, güterrechtliche Gestaltung und die zwingend erforderliche notarielle Beurkundung erfolgen ausschließlich durch einen Notar – bei Bedarf ergänzt durch einen Fachanwalt für Familienrecht bzw. einen Steuerberater. Dargestellte Gebühren/Berechnungen sind unverbindliche Beispiele; maßgeblich sind die gesetzlichen Vorschriften (insb. GNotKG) und die Berechnung im konkreten Fall.',

  mythen: [
    'Der gesetzliche Normalfall ist die Zugewinngemeinschaft – Gütertrennung ist die bewusste Abweichung per notariellem Ehevertrag.',
    'Mythos Mithaftung: In keinem Güterstand haftet man automatisch für die Schulden des Partners. Wer haftet, entscheidet die Unterschrift unter dem Vertrag.',
    'Mythos Versorgungsausgleich: Gütertrennung schließt ihn NICHT aus – dafür braucht es eine gesonderte, beurkundete Vereinbarung.',
    'Mythos „immer besser": Reine Gütertrennung kann den haushaltsführenden Partner benachteiligen und kostet im Erbfall den Steuervorteil nach § 5 ErbStG.',
    'Für die Baufinanzierung gilt: Haftung folgt der Unterschrift, Eigentum folgt dem Grundbuch – beides güterstandsunabhängig.'
  ]
};

// ── Steuer & Veranlagung (GT_KB.steuer) ──────────────────────────────────────
GT_KB.steuer = {
  leit: 'Die steuerliche Veranlagung (Zusammen- oder Einzelveranlagung) und der Splittingvorteil hängen allein vom Bestehen der Ehe bzw. eingetragenen Lebenspartnerschaft ab (§ 26 EStG) — NICHT vom Güterstand. Gütertrennung kostet keinen Splittingvorteil: Monats- und Jahresnetto sind identisch zur Zugewinngemeinschaft. Güterrecht (wem gehört was) und Steuer-Veranlagungsrecht (Verhältnis zum Finanzamt) sind zwei getrennte Welten.',
  kern: [
    'ZENTRAL: Veranlagungsart und Splittingvorteil sind güterstandsunabhängig. Gütertrennung (§ 1414 BGB) kostet keinen Splittingvorteil — der Güterstand ist im Steuergesetz kein Tatbestandsmerkmal (§ 26 EStG). Monats- und Jahresnetto sind identisch zur Zugewinngemeinschaft.',
    'Güterrecht und Steuerrecht sind getrennte Rechtsgebiete: Das Güterrecht regelt nur die Vermögenszuordnung unter den Ehegatten, das Veranlagungsrecht das Verhältnis zum Finanzamt. Der Irrtum ‚Gütertrennung = getrennte Veranlagung / kein Splitting\u2019 ist falsch.',
    'Schutz vor Mithaftung für Steuerschulden des Partners läuft NICHT über den Güterstand, sondern steuerrechtlich: über die Einzelveranlagung (§ 26a EStG, ohne Splittingvorteil) oder den Aufteilungsantrag (§§ 268 ff. AO, mit Splittingvorteil). Zusammenveranlagte sind Gesamtschuldner (§ 44 AO).',
    'Die Lohnsteuerklasse (IV/IV, III/V, IV mit Faktor) ändert nur das Monatsnetto, nicht die identische Jahressteuer bei Zusammenveranlagung. Für die Bank-Haushaltsrechnung zählt das echte Jahresnetto nach Splitting, nicht ein durch III/V aufgeblähtes Monatsnetto.',
    'Eingetragene Lebenspartner sind den Ehegatten steuerlich vollständig gleichgestellt (§ 2 Abs. 8 EStG) — alle Aussagen zu Splitting, Veranlagung und Grunderwerbsteuer gelten entsprechend.',
    'Mieteinkünfte und Schuldzinsenabzug folgen güterstandsunabhängig allein dem wirtschaftlichen Eigentum (§ 21 EStG, § 39 AO); für den vollen Zinsabzug sollten Eigentümer und Darlehensnehmer identisch sein (Drittaufwand-Risiko).',
    'Übertragungen zwischen Ehegatten/Lebenspartnern sind grunderwerbsteuerfrei (§ 3 Nr. 4 GrEStG) — auch bei Gütertrennung; Geschwister und nichteheliche Partner sind dagegen nicht befreit.'
  ],
  defs: [
    {
      begriff: 'Zusammenveranlagung',
      rg: '§ 26 Abs. 1/3, § 26b EStG',
      text: 'Ehegatten/eingetragene Lebenspartner werden gemeinsam als ein Steuerpflichtiger behandelt: Einkünfte werden zusammengerechnet und auf das gemeinsame Einkommen wird der Splittingtarif angewandt. Wählbar, wenn beide unbeschränkt steuerpflichtig sind, nicht dauernd getrennt leben und diese Voraussetzungen im Jahr vorlagen. Ohne Wahl wird kraft Vermutung zusammenveranlagt. Völlig unabhängig vom Güterstand.'
    },
    {
      begriff: 'Einzelveranlagung',
      rg: '§ 26a EStG',
      text: 'Jeder Ehegatte wird nur mit seinem eigenen Einkommen nach dem Grundtarif besteuert; kein Splittingvorteil, aber auch keine gesamtschuldnerische Mithaftung. Kann als Vorfeld-Schutz gegen Mithaftung dienen, kostet aber den Splittingvorteil. Sonderausgaben/außergewöhnliche Belastungen werden dem wirtschaftlich Tragenden zugerechnet, auf Antrag hälftig geteilt.'
    },
    {
      begriff: 'Splittingverfahren / Splittingvorteil',
      rg: '§ 32a Abs. 5 EStG',
      text: 'Das gemeinsame zu versteuernde Einkommen wird halbiert, darauf der Grundtarif angewandt und das Ergebnis verdoppelt. Wegen der Steuerprogression kann das nie zu mehr Steuer führen als die getrennte Veranlagung. Der Vorteil ist bei stark unterschiedlichen Einkommen am größten und bei gleich hohen Einkommen nahe null. Hängt allein von § 26 EStG ab — der Güterstand ist ohne Belang.'
    },
    {
      begriff: 'Lohnsteuerklassen (IV/IV, III/V, Faktor)',
      rg: '§ 38b, § 39f EStG',
      text: 'Steuern nur den unterjährigen Lohnsteuerabzug als Vorauszahlung, nicht die endgültige Jahressteuer. III/V erhöht das Monatsnetto des Höherverdieners, führt bei ungleichen Einkommen aber meist zur Nachzahlung. IV/IV behandelt jeden wie einen Ledigen. Das Faktorverfahren (IV/IV mit Faktor) verteilt den Splittingvorteil bereits monatlich realistisch. Wahl güterstandsunabhängig, jederzeit änderbar (§ 39 Abs. 6 EStG).'
    },
    {
      begriff: 'Gesamtschuldnerschaft bei Zusammenveranlagung',
      rg: '§ 44 AO i.V.m. § 26b EStG',
      text: 'Zusammenveranlagte schulden die gemeinsame Einkommensteuer (samt SolZ/KiSt) jeweils in voller Höhe; das Finanzamt darf nur einmal fordern. Folgt aus der Veranlagungsform, NICHT aus dem Güterstand — Gütertrennung schützt davor nicht. Gilt auch nach Trennung/Scheidung für Nachforderungen aus früheren Zusammenveranlagungs-Bescheiden.'
    },
    {
      begriff: 'Aufteilungsantrag (Schutz vor Mithaftung)',
      rg: '§§ 268, 270, 278 AO',
      text: 'Auf Antrag wird die gesamtschuldnerische Steuer für die Vollstreckung aufgeteilt, sodass jeder nur für seinen Anteil herangezogen wird — der Splittingvorteil bleibt erhalten. Maßstab ist die fiktive Einzelveranlagung (§ 270 AO). Zulässig erst nach Bekanntgabe des Leistungsgebots (Zahlungsaufforderung). Wichtige Lücke: Bei unentgeltlichen Zuwendungen zwischen den Ehegatten nach Steuerentstehung kann das Finanzamt trotz Aufteilung weiter zugreifen (§ 278 Abs. 2 AO).'
    },
    {
      begriff: 'Einkünftezurechnung bei Immobilien (Vermietung)',
      rg: '§ 21 EStG, § 39 AO',
      text: 'Mieteinkünfte, Abschreibung und der Schuldzinsenabzug werden dem wirtschaftlichen Eigentümer zugerechnet, der den Mietvertrag trägt — nicht dem, der die Mieten kassiert, und güterstandsunabhängig. Für den vollen Zinsabzug sollten Eigentümer und Darlehensnehmer identisch sein, sonst droht Verlust wegen Drittaufwands (BFH GrS 2/97).'
    },
    {
      begriff: 'Grunderwerbsteuer-Befreiung im Familienkreis',
      rg: '§ 3 Nr. 4/5/6 GrEStG',
      text: 'Steuerfrei ist der Grundstückserwerb durch den Ehegatten/eingetragenen Lebenspartner (auch bei Gütertrennung), durch den früheren Ehegatten im Rahmen der Scheidungsauseinandersetzung sowie durch Verwandte in gerader Linie und gleichgestellte Stiefkinder. NICHT befreit: Geschwister (Seitenlinie) sowie Verlobte und nichteheliche Partner.'
    },
    {
      begriff: 'Gütertrennung (Abgrenzung zum Steuerrecht)',
      rg: '§ 1414 BGB',
      text: 'Ehevertraglicher Güterstand ohne Zugewinnausgleich, Vermögen bleiben getrennt. Ein zivilrechtliches Instrument (relevant für Zugewinnausgleich und private Gläubiger), aber KEIN steuerliches Mittel: Es ändert weder das Recht auf Zusammenveranlagung/Splitting noch schützt es vor steuerlicher Mithaftung und ist für die Einkünftezurechnung irrelevant. Übrigens sind auch in der Zugewinngemeinschaft die Vermögen getrennt (§ 1363 Abs. 2 BGB).'
    }
  ],
  baufi: [
    {
      thema: 'Splittingvorteil bleibt bei Gütertrennung voll erhalten — kein Finanzierungsnachteil',
      wirkung:
        'Der Splittingvorteil hängt allein von § 26 Abs. 1 EStG ab (bestehende Ehe/Lebenspartnerschaft, unbeschränkte Steuerpflicht, kein dauerndes Getrenntleben). Der Güterstand ist kein Tatbestandsmerkmal — Gütertrennung kostet keinen Cent Splittingvorteil. Damit bleibt das für die Tragfähigkeit der Rate maßgebliche Haushaltsnetto unverändert.',
      hinweis:
        'Der Vorteil ist bei stark unterschiedlichen Einkommen (z.B. Alleinverdiener) am größten und bei gleich hohen Einkommen nahe null. Größenordnungen (grob 9.000–12.000 € im Spitzenfall) sind nur tarifabhängige, jährlich schwankende Faustzahlen.'
    },
    {
      thema: 'Steuerklassenwahl steuert nur das Monatsnetto — nicht die Jahressteuer',
      wirkung:
        'Bei Zusammenveranlagung ist die Jahressteuer in allen drei Steuerklassen-Kombinationen identisch; die Steuerklasse verschiebt nur die Liquidität. Ein Wechsel des Hauptverdieners in Klasse III kann das ausgewiesene Monatsnetto erhöhen und eine Haushaltsrechnung optisch verbessern, wenn die Bank auf den laufenden Lohnsteuerabzug abstellt — wirtschaftlich entsteht aber kein höheres Einkommen.',
      hinweis:
        'III/V und das Faktorverfahren lösen Pflicht zur Steuererklärung aus (§ 46 Abs. 2 Nr. 3/3a EStG); aus III/V können spürbare Nachzahlungen folgen. Für eine seriöse Haushaltsrechnung ist das veranlagte Jahresnetto belastbarer. Stand 2026: Klassen III/V bestehen fort, eine Pflichtumstellung aufs Faktorverfahren ist nicht in Kraft (tagesaktuell prüfen).'
    },
    {
      thema: 'Schutz vor Mithaftung für Steuerschulden läuft NICHT über den Güterstand',
      wirkung:
        'Zusammenveranlagte sind Gesamtschuldner der gemeinsamen Einkommensteuer; das Finanzamt kann die gesamte Steuer von jedem fordern — auch vom Partner ohne Eigeneinkommen (§ 44 AO). Gütertrennung schützt davor nicht. Schutz bietet die Einzelveranlagung (§ 26a EStG, ohne Splitting) oder — unter Erhalt des Splittings — der Aufteilungsantrag (§§ 268 ff. AO).',
      hinweis:
        'Der Aufteilungsantrag ist erst nach Bekanntgabe des Leistungsgebots zulässig (§ 269 Abs. 2 AO), Maßstab ist die fiktive Einzelveranlagung (§ 270 AO). Bei unentgeltlichen Zuwendungen zwischen den Ehegatten nach Steuerentstehung greift das Finanzamt trotz Aufteilung weiter (§ 278 Abs. 2 AO) — der Schutz ist nicht absolut.'
    },
    {
      thema: 'Vermietete Immobilie: Einkünfte & Schuldzinsen folgen dem Eigentum',
      wirkung:
        'Mieteinkünfte, Abschreibung und Werbungskosten (Finanzierungszinsen) werden dem wirtschaftlichen Eigentümer zugerechnet (§ 21 EStG, § 39 AO) — nicht dem Güterstand und nicht dem, der die Mieten kassiert. Für den optimalen Zinsabzug sollten Eigentümer, Vermieter und Darlehensnehmer dieselbe Person sein und die Zahlung vom Eigentümerkonto laufen.',
      hinweis:
        'Trägt der Nicht-Eigentümer die Zinsen für ein allein dem anderen gehörendes Objekt, droht Verlust des Abzugs wegen Drittaufwands. Zahlt ein Dritter nur die Schuld des Eigentümers (Abkürzung des Zahlungswegs), bleibt der Abzug; schließt er den Darlehensvertrag selbst ab (Abkürzung des Vertragswegs), wird er bei Darlehen nicht anerkannt (BFH IX R 24/03). Bei Miteigentum anteilige Zurechnung.'
    },
    {
      thema: 'Grunderwerbsteuer-Befreiung bei Übertragungen zwischen Ehegatten',
      wirkung:
        'Der Grundstückserwerb zwischen Ehegatten/eingetragenen Lebenspartnern ist grunderwerbsteuerfrei — auch bei Gütertrennung (§ 3 Nr. 4 GrEStG). Befreit ist auch der Erwerb durch den früheren Ehegatten im Rahmen der Scheidungsauseinandersetzung und durch Verwandte in gerader Linie. Bei Umstrukturierungen der Eigentumsverhältnisse rund um die Finanzierung bares Geld wert.',
      hinweis:
        'Nicht befreit: Erwerb unter Geschwistern sowie zwischen Verlobten oder nichtehelichen Partnern — diese Übertragungen lösen Grunderwerbsteuer aus. Der Irrtum, jede Übertragung unter Verwandten sei steuerfrei, ist falsch.'
    },
    {
      thema: 'Einkommensnachweis bei Selbstständigen',
      wirkung:
        'Bei Selbstständigen ist nicht der Lohnsteuerabzug maßgeblich, sondern das im Einkommensteuerbescheid ausgewiesene Ergebnis bzw. der Gewinn — üblicherweise als Durchschnitt der letzten 2–3 Jahre. Banken ziehen ESt-Bescheide, BWA und Jahresabschlüsse heran.',
      hinweis:
        'Das steuerliche Ergebnis ist Ausgangspunkt, wird aber um nicht zahlungswirksame oder einmalige Positionen (Abschreibungen, außerordentliche Erträge) bereinigt. Auch hier ist der Güterstand ohne Einfluss.'
    }
  ],
  faq: [
    {
      frage: 'Verliere ich bei Gütertrennung das Ehegattensplitting?',
      antwort:
        'Nein. Der Splittingvorteil ist vollständig güterstandsunabhängig. Voraussetzung ist nur eine bestehende Ehe/eingetragene Lebenspartnerschaft, unbeschränkte Steuerpflicht beider und kein dauerndes Getrenntleben (§ 26 Abs. 1 EStG). Ob Zugewinngemeinschaft, Gütertrennung oder modifizierte Zugewinngemeinschaft — für das Splitting spielt es keine Rolle; der Güterstand kommt im Steuergesetz dafür gar nicht vor.'
    },
    {
      frage: 'Warum hört man dann ständig ‚Gütertrennung bedeutet getrennte Steuer\u2019?',
      antwort:
        'Das ist ein verbreiteter Irrtum, der zwei Rechtsgebiete verwechselt. Das Güterrecht (§§ 1363 ff., 1414 BGB) regelt nur, wem welches Vermögen gehört und ob ein Zugewinnausgleich stattfindet. Das Veranlagungsrecht (§§ 26, 26b EStG) regelt das Verhältnis zum Finanzamt. Beides ist nicht aneinander gebunden — Gütertrennung schließt weder Zusammenveranlagung noch Splittingtarif aus.'
    },
    {
      frage: 'Schützt mich Gütertrennung vor Haftung für Steuerschulden meines Partners?',
      antwort:
        'Nein. Bei Zusammenveranlagung sind beide Gesamtschuldner; das Finanzamt kann die volle Steuer von jedem fordern (§ 44 AO) — unabhängig vom Güterstand. Schutz bietet die Einzelveranlagung (§ 26a EStG, ohne Splitting) oder der Aufteilungsantrag (§§ 268 ff. AO, mit Splitting), der die Vollstreckung auf den eigenen Anteil begrenzt. Ausnahme: § 278 Abs. 2 AO bei unentgeltlichen Zuwendungen nach Steuerentstehung.'
    },
    {
      frage: 'Welche Steuerklassen-Kombination spart bei Zusammenveranlagung am meisten?',
      antwort:
        'Keine. Die Jahressteuer ist in IV/IV, III/V und IV-Faktor identisch — die Steuerklasse verschiebt nur das Monatsnetto. III/V erhöht das Monatsnetto des Hauptverdieners, führt aber meist zur Nachzahlung (und Pflicht zur Steuererklärung). Das Faktorverfahren verteilt den Splittingvorteil schon monatlich realistisch. Der echte Vorteil ist allein der steuerklassenunabhängige Splittingvorteil. Klassenwechsel ist jederzeit möglich (§ 39 Abs. 6 EStG).'
    },
    {
      frage: 'Wir kaufen gemeinsam und haben Gütertrennung — Nachteile für die Finanzierung?',
      antwort:
        'Steuerlich nicht. Sie nutzen den vollen Splittingvorteil (er erhöht das verfügbare Haushaltsnetto) und die Grunderwerbsteuer-Befreiung bei Übertragungen untereinander (§ 3 Nr. 4 GrEStG). Wichtig für die Bank-Haushaltsrechnung: auf das tatsächliche Jahresnetto nach Splitting abstellen, nicht auf ein durch III/V künstlich erhöhtes Monatsnetto.'
    },
    {
      frage: 'Wir vermieten eine Immobilie — wer setzt die Finanzierungszinsen ab?',
      antwort:
        'Die Mieteinkünfte und der Zinsabzug werden dem wirtschaftlichen Eigentümer zugerechnet, der den Mietvertrag trägt (§ 21 EStG, § 39 AO) — güterstandsunabhängig. Für den vollen Abzug sollten Eigentümer und Darlehensnehmer dieselbe Person sein und die Zahlung vom Eigentümerkonto laufen. Trägt der Nicht-Eigentümer die Zinsen, kann der Abzug wegen Drittaufwands verloren gehen (BFH GrS 2/97). Bei Miteigentum: anteilig.'
    },
    {
      frage: 'Fällt bei Kauf oder Übertragung zwischen uns Grunderwerbsteuer an?',
      antwort:
        'Zwischen Ehegatten/eingetragenen Lebenspartnern ist der Erwerb grunderwerbsteuerfrei — auch bei Gütertrennung (§ 3 Nr. 4 GrEStG). Befreit ist ebenso die Übertragung an den früheren Ehegatten bei der Scheidungsauseinandersetzung (§ 3 Nr. 5 GrEStG) und an Verwandte in gerader Linie (§ 3 Nr. 6 GrEStG). Nicht befreit: Geschwister sowie Verlobte/nichteheliche Partner.'
    },
    {
      frage: 'Gilt im Jahr der Heirat schon das Splitting, und was gilt im Trennungsjahr?',
      antwort:
        'Im Jahr der Eheschließung gilt das Splitting für das ganze Kalenderjahr — eine Mindestdauer der Ehe ist nicht nötig (§ 26 Abs. 1 EStG). Im Trennungsjahr ist die Zusammenveranlagung noch zulässig, wenn die Voraussetzungen wenigstens an einem Tag vorlagen. Erst ab dem Folgejahr der dauernden Trennung ist nur noch Einzelveranlagung möglich. Den Splittingtarif über die intakte Ehe hinaus gibt es nur in Sonderfällen (Verwitwetensplitting im Jahr nach dem Tod, § 32a Abs. 6 EStG).'
    }
  ],
  disclaimer:
    'Diese Informationen dienen ausschließlich der allgemeinen Orientierung und sind KEINE Steuerberatung. Eine verbindliche steuerliche Beurteilung des Einzelfalls — insbesondere zur Veranlagungs- und Steuerklassenwahl, zur Einkünftezurechnung bei Vermietung, zum Schuldzinsenabzug, zu Grunderwerbsteuer-Befreiungen und zum Schutz vor Mithaftung (Aufteilungsantrag) — darf nur durch einen Steuerberater oder eine nach § 2 StBerG befugte Person erfolgen. Steuerrecht ändert sich laufend; genannte Beträge sind tarifabhängige, jährlich schwankende Näherungswerte. Bitte ziehen Sie vor verbindlichen Entscheidungen Ihren Steuerberater hinzu.'
};

// 9-zeilige Matrix „Gestaltungsentscheidungen — Haftung & Steuerlast"
GT_KB.steuer.gestaltung = [
  {
    entscheidung: 'Gütertrennung statt Zugewinngemeinschaft (§ 1414 BGB)',
    haftung:
      'Keine Änderung der Schuld-/Darlehenshaftung — in keinem Güterstand entsteht automatische eheliche Mithaftung (§ 1364 BGB). Wirkt nur auf den Zugewinnausgleich (Scheidung/Tod).',
    steuer:
      'Einkommensteuer/Splitting unverändert (güterstandsunabhängig, § 26 EStG). Nachteil im Erbfall: kein steuerfreier fiktiver Zugewinnausgleich (§ 5 ErbStG).'
  },
  {
    entscheidung: 'Modifizierte Zugewinngemeinschaft (§ 1408 BGB)',
    haftung:
      'Wie Gütertrennung — keine automatische Mithaftung; schützt z.B. das Unternehmen gezielt im Scheidungsfall.',
    steuer: 'Erhält den Erbschaftsteuer-Vorteil des § 5 ErbStG (anders als reine Gütertrennung).'
  },
  {
    entscheidung: 'Zusammenveranlagung (§ 26b EStG)',
    haftung:
      'Beide sind Gesamtschuldner der gemeinsamen Einkommensteuer (§ 44 AO) — das Finanzamt kann die volle Steuer von jedem fordern.',
    steuer:
      'Splittingvorteil (§ 32a Abs. 5 EStG) — bei ungleichen Einkommen deutlich niedrigere Jahressteuer.'
  },
  {
    entscheidung: 'Einzelveranlagung (§ 26a EStG)',
    haftung: 'Keine gesamtschuldnerische Mithaftung — jeder schuldet nur seine eigene Steuer.',
    steuer: 'Kein Splittingvorteil — bei ungleichen Einkommen i.d.R. höhere Gesamtsteuer.'
  },
  {
    entscheidung: 'Aufteilungsantrag bei Zusammenveranlagung (§§ 268 ff. AO)',
    haftung:
      'Begrenzt die Vollstreckung auf den eigenen Anteil (wirksamer Mithaftungsschutz). Ausnahme: § 278 Abs. 2 AO bei unentgeltlichen Zuwendungen unter den Ehegatten.',
    steuer: 'Splittingvorteil bleibt erhalten (anders als bei der Einzelveranlagung).'
  },
  {
    entscheidung: 'Steuerklassenwahl III/V vs. IV-Faktor (§ 39f EStG)',
    haftung: 'Keine Auswirkung auf die Haftung.',
    steuer:
      'Jahressteuer identisch — nur Monatsnetto/Liquidität verschoben; III/V mit Nachzahlungs- und Pflicht zur Steuererklärung (§ 46 EStG).'
  },
  {
    entscheidung: 'Gemeinsame Darlehensaufnahme (beide unterschreiben)',
    haftung:
      'Gesamtschuldner gegenüber der Bank (§ 421 BGB) — die volle Rate ist von jedem forderbar (insgesamt nur einmal).',
    steuer: 'Bei Vermietung: Zinsabzug anteilig je Miteigentümer (§ 21 EStG, § 39 AO).'
  },
  {
    entscheidung: 'Nur ein Partner als Darlehensnehmer (+ ggf. Mithaftung/Bürgschaft)',
    haftung:
      'Nur der Unterzeichner haftet; eine zusätzlich verlangte Angehörigen-Bürgschaft kann bei krasser Überforderung sittenwidrig und nichtig sein (§ 138 BGB).',
    steuer:
      'Zinsabzug nur beim Eigentümer/Darlehensnehmer — Drittaufwand-Risiko bei Vermietung (BFH GrS 2/97).'
  },
  {
    entscheidung: 'Allein- vs. Miteigentum / Übertragung zwischen Partnern',
    haftung:
      'Bei Alleineigentum in Zugewinngemeinschaft ggf. Zustimmung nach § 1365 BGB nötig; die Grundschuld bestellen alle Eigentümer.',
    steuer:
      'Einkünfte und Schuldzinsen folgen dem Eigentum (§ 21 EStG, § 39 AO); Übertragung unter Ehegatten ist grunderwerbsteuerfrei (§ 3 Nr. 4 GrEStG).'
  }
];

// ── Einzeltexte der Oberfläche (wörtlich) ────────────────────────────────────

export const GT_TITEL = '⚖ Gütertrennung — Beratung & Notar-Vorbereitung';
export const GT_BADGE = 'Informations- & Vorbereitungshilfe · keine Rechtsberatung';

export const GT_LEITKASTEN_UEBERBLICK =
  'Gesetzlicher Normalfall = Zugewinngemeinschaft. Sie gilt automatisch, wenn nichts vereinbart ' +
  'wird. Gütertrennung ist die bewusste Abweichung per notariellem Ehevertrag. Häufig ist die ' +
  'modifizierte Zugewinngemeinschaft der ausgewogenere Mittelweg.';

export const GT_KERNSATZ_BAUFI =
  'Kernsatz für die Finanzierung: Haftung folgt der Unterschrift unter dem Darlehensvertrag, ' +
  'Eigentum folgt dem Grundbuch — beides ist güterstandsunabhängig.';

export const GT_EIGNUNG_FUSSNOTE =
  'Dies ist eine automatisierte Ersteinschätzung und ersetzt keine Rechtsberatung. Verbindlich ' +
  'berät und gestaltet ausschließlich der Notar (ggf. Fachanwalt/Steuerberater).';

export const GT_EIGNUNG_MYTHOS_WARNUNG =
  'Eine Ihrer „Ja"-Antworten beruht auf einem verbreiteten Irrtum (z.B. Mithaftung oder Vertrag ' +
  'bei Unverheirateten). Gütertrennung löst diese Punkte nicht. Details siehe Überblick.';

export const GT_KOSTEN_FUSSZEILE =
  'Unverbindlicher Schätzwert. Maßgeblich ist der Kostenvoranschlag des Notars.';

export const GT_KOSTEN_BODEN_HINWEIS = 'Mindestgeschäftswert 30.000 € angewandt';

export const GT_NOTAR_GEBUEHRENFREI_KASTEN =
  'Eine unverbindliche Voranfrage ist grundsätzlich gebührenfrei. Verbindliche Beratung, ' +
  'Gestaltung und Beurkundung erfolgen ausschließlich durch den Notar.';

export const GT_NOTARSUCHE_FEHLER =
  'Automatische Suche derzeit nicht verfügbar. Bitte Notar/Notarin manuell eintragen (z.B. über ' +
  'das Notarverzeichnis der Bundesnotarkammer, notar.de).';

export const GT_MAIL_BETREFF = 'Voranfrage: Ehevertrag / Güterrechtliche Regelung';

export const GT_WUNSCH_OPTIONEN = [
  { wert: 'guetertrennung', label: 'Reine Gütertrennung (§ 1414 BGB)' },
  { wert: 'modifiziert', label: 'Modifizierte Zugewinngemeinschaft (§ 1408 BGB)' }
];

/** Langtext der gewünschten Regelung im Anschreiben (gtBuildAnschreiben). */
export const GT_WUNSCH_TEXT = {
  guetertrennung: 'reine Gütertrennung (§ 1414 BGB)',
  modifiziert:
    'modifizierte Zugewinngemeinschaft (Beibehaltung des gesetzlichen Güterstands mit ' +
    'Anpassungen, § 1408 BGB)'
};

/** Bezeichnung der gewünschten Regelung im PDF-Export (gtExportPdf). */
export const GT_WUNSCH_LABEL = {
  guetertrennung: 'Reine Gütertrennung (§ 1414 BGB)',
  modifiziert: 'Modifizierte Zugewinngemeinschaft (§ 1408 BGB)'
};

export const GT_UEBERNAHME_HINWEIS = (vermoegenText, schuldenText) =>
  `✓ Aus Selbstauskunft übernommen: Vermögen ${vermoegenText}, Schulden ${schuldenText}. ` +
  'Das ist die Haushaltssumme (in Partner 1 eingetragen) — bei Bedarf auf Partner 1/2 aufteilen.';

/**
 * Anschreiben an den Notar — Text WÖRTLICH aus gtBuildAnschreiben().
 * ⚖ jur. Freigabe offen; geht an Dritte (Notariat).
 *
 * @param {object} p
 * @param {string} p.beteiligte  Vorformatierte Beteiligtenzeilen (1 pro Zeile)
 * @param {string} p.familienstand
 * @param {'guetertrennung'|'modifiziert'} p.wunsch
 * @param {string} p.vermoegensBlock  Optionaler Vermögensblock (leer = weglassen)
 * @param {string} p.namen  „Name AT1 · Name AT2"
 */
export function anschreibenText({ beteiligte, familienstand, wunsch, vermoegensBlock, namen }) {
  return (
    'Sehr geehrte Damen und Herren,\n\n' +
    'im Zusammenhang mit einer geplanten Immobilienfinanzierung möchten wir unsere ' +
    'güterrechtlichen Verhältnisse durch einen Ehevertrag regeln und bitten Sie um ein Angebot.\n\n' +
    `Gewünschte Regelung: ${GT_WUNSCH_TEXT[wunsch] ?? GT_WUNSCH_TEXT.guetertrennung}.\n\n` +
    `Beteiligte:\n${beteiligte}\n` +
    `Familienstand / Ehe: ${familienstand}\n` +
    (vermoegensBlock || '') +
    '\nWir bitten um:\n' +
    '- einen Vertragsentwurf,\n' +
    '- einen Kostenvoranschlag (2,0-Gebühr nach GNotKG),\n' +
    '- Terminvorschläge für die Beurkundung (beide Partner anwesend).\n\n' +
    'Uns ist bewusst, dass die verbindliche Beratung und die Beurkundung ausschließlich durch Sie ' +
    'als Notar/Notarin erfolgen.\n\n' +
    `Mit freundlichen Grüßen\n${namen || '[Namen]'}`
  );
}

/** Platzhalter, wenn keine Antragstellerdaten vorliegen (Original-Wortlaut). */
export const GT_BETEILIGTE_PLATZHALTER =
  '1) [Name, geb. Datum, Anschrift, Kontakt]\n2) [Name, geb. Datum, Anschrift, Kontakt]';

export const GT_FAMILIENSTAND_PLATZHALTER = '[verheiratet / Heirat geplant]';
