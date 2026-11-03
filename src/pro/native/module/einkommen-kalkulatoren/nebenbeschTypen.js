// ─────────────────────────────────────────────────────────────────────────────
// NEBENBESCH_TYPEN — deklarative Typ-Registry der Nebenbeschäftigungs-
// Schemata (Nativ-Port aus easybaufi-workflow.html Z. 19092–19360).
// FAKT: das Original enthält 11 Typen (minijob, midijob, zweite_anstellung,
// selbststaendig_neben, werkvertrag, uebungsleiter, ehrenamt, miete_neben,
// pv_eeg, nachhilfe, influencer) — die im Bauplan genannte „12" ist ein
// Zählfehler; hier ist 1:1 portiert, nichts erfunden.
// Je Typ: Label, Icon, Farbe, Rechtsnorm, Feldliste (typ/required/min/max/
// showIf/hint), Bonitäts-Erläuterung und validate(). Die Shared-Fields
// (Bankeingang-Nachweis = Cash-Penalty-Schalter + Notizen) werden über
// getEffectiveNbSchema an JEDEN Typ angehängt.
// Rechtsnahe Erläuterungstexte sind wörtlich übernommen (jur. Freigabe offen).
// ─────────────────────────────────────────────────────────────────────────────

export const NEBENBESCH_TYPEN = {
  minijob: {
    label: 'Minijob (geringfügige Beschäftigung)',
    icon: '💼',
    color: '#10b981',
    norm: '§ 8 Abs. 1 SGB IV',
    fields: [
      {
        key: 'arbeitgeber',

        new_key: 'employer',

        label: 'Arbeitgeber',

        type: 'text',

        required: true
      },

      { key: 'taetigkeit', new_key: 'activity', label: 'Tätigkeit', type: 'text' },

      {
        key: 'beginnAm',
        new_key: 'startDate',
        label: 'Beschäftigt seit',
        type: 'date',
        required: true
      },

      {
        key: 'monatsbrutto',
        new_key: 'monthlyGross',

        label: 'Monatsbrutto',

        type: 'eur',

        required: true,

        max: 556,

        hint: 'Maximalgrenze 556 € (2025) — darüber Midijob/SV-pflichtig'
      },

      {
        key: 'wochenstunden',
        new_key: 'weeklyHours',

        label: 'Stunden/Woche',

        type: 'number',

        hint: 'Bei Mindestlohn 12,82 € (2025): max. \~10,5 h/Woche'
      },

      {
        key: 'pauschalsteuer',
        new_key: 'flatTaxPaidByEmployer',

        label: 'Pauschalsteuer 2% AG',

        type: 'radio',

        options: [
          ['ja', 'Ja, AG zahlt'],

          ['nein', 'Nein, individ. besteuert']
        ]
      },

      {
        key: 'rvBefreiung',
        new_key: 'pensionInsuranceExemption',

        label: 'RV-Befreiungsantrag gestellt?',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein', 'Nein']
        ]
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Vorhandene Nachweise',

        type: 'multi',

        options: [
          'Arbeitsvertrag',

          'Lohnzettel letzte 3 Monate',

          'Pauschalsteuer-Bescheinigung',

          'RV-Bescheid'
        ]
      }
    ],
    bonitaet:
      'Banken rechnen Minijob-Einkommen typischerweise zu 100% an, ABER nur bei nachweislich ≥12 Monaten Bestand. Manche Banken (vor allem konservative wie Sparkassen und KfW-Partner) erkennen Minijob nur als ergänzendes Argument, nicht als Hauptbonität.',
    validate: (v) => {
      const errors = [];
      if (Number(v.monthlyGross) > 556)
        errors.push('Über 556 € → kein Minijob mehr (§ 8 SGB IV). Als "Midijob" erfassen.');
      return errors;
    }
  },

  midijob: {
    label: 'Midijob / Übergangsbereich (538–2.000 €)',
    icon: '💼',
    color: '#3b82f6',
    norm: '§ 20 Abs. 2 SGB IV',
    fields: [
      {
        key: 'arbeitgeber',
        new_key: 'employer',
        label: 'Arbeitgeber',
        type: 'text',
        required: true
      },

      { key: 'taetigkeit', new_key: 'activity', label: 'Tätigkeit', type: 'text' },

      {
        key: 'beginnAm',
        new_key: 'startDate',
        label: 'Beschäftigt seit',
        type: 'date',
        required: true
      },

      {
        key: 'monatsbrutto',
        new_key: 'monthlyGross',

        label: 'Monatsbrutto',

        type: 'eur',

        required: true,

        min: 556.01,

        max: 2000,

        hint: 'Übergangsbereich 556,01–2.000 € (2025)'
      },

      {
        key: 'monatsnetto',
        new_key: 'monthlyNet',

        label: 'Monatsnetto (effektiv)',

        type: 'eur',

        required: true,

        hint: 'Reduzierter AN-Anteil zur SV — siehe Lohnabrechnung'
      },

      { key: 'wochenstunden', new_key: 'weeklyHours', label: 'Stunden/Woche', type: 'number' },

      {
        key: 'unbefristet',
        new_key: 'permanent',

        label: 'Unbefristet?',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein', 'Nein, befristet bis…']
        ]
      },

      {
        key: 'befristungBis',
        new_key: 'contractEndDate',

        label: 'Befristung bis',

        type: 'date',

        showIf: (v) => v._unbefristet_ === 'nein'
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Vorhandene Nachweise',

        type: 'multi',

        options: ['Arbeitsvertrag', 'Lohnzettel letzte 3 Monate', 'SV-Bescheinigung']
      }
    ],
    bonitaet:
      'Im Übergangsbereich werden Midijobs voll als Einkommen anerkannt, da SV-pflichtig. Bei Unbefristung volle Anrechnung. Bei Befristung wird die Restlaufzeit beachtet — typisch nur bis Ende der Befristung anrechenbar.',
    validate: (v) => {
      const errors = [];
      const b = Number(v.monthlyGross);
      if (b <= 556) errors.push('Bis 556 € ist es Minijob, nicht Midijob.');
      if (b > 2000)
        errors.push('Über 2.000 € → reguläre Beschäftigung, nicht mehr Übergangsbereich.');
      return errors;
    }
  },

  zweite_anstellung: {
    label: 'Zweite SV-pflichtige Anstellung',
    icon: '🏢',
    color: '#6366f1',
    norm: '§ 7 SGB IV',
    fields: [
      {
        key: 'arbeitgeber',
        new_key: 'employer',
        label: 'Arbeitgeber (Zweit-AG)',
        type: 'text',
        required: true
      },

      {
        key: 'hauptgenehmigt',
        new_key: 'mainEmployerApproval',

        label: 'Hauptarbeitgeber-Genehmigung',

        type: 'radio',

        options: [
          ['ja', 'Ja, schriftl.'],

          ['nicht_noetig', 'Nicht erforderlich (Vertrag)'],

          ['offen', 'Noch ausstehend']
        ],

        required: true,

        hint: 'Bei AT/Beamten oft genehmigungspflichtig'
      },

      { key: 'taetigkeit', new_key: 'activity', label: 'Tätigkeit', type: 'text' },

      {
        key: 'beginnAm',
        new_key: 'startDate',
        label: 'Beschäftigt seit',
        type: 'date',
        required: true
      },

      {
        key: 'monatsbrutto',
        new_key: 'monthlyGross',
        label: 'Monatsbrutto',
        type: 'eur',
        required: true
      },

      {
        key: 'monatsnetto',
        new_key: 'monthlyNet',

        label: 'Monatsnetto',

        type: 'eur',

        required: true,

        hint: 'Bei zweitem AG meist Steuerklasse VI (höhere Abzüge!)'
      },

      {
        key: 'steuerklasse',
        new_key: 'taxClass',

        label: 'Steuerklasse Zweit-AG',

        type: 'select',

        options: [
          ['VI', 'Klasse VI (Standard 2. AG)'],

          ['I', 'Klasse I'],

          ['III', 'Klasse III'],

          ['IV', 'Klasse IV'],

          ['V', 'Klasse V']
        ],

        default: 'VI'
      },

      {
        key: 'wochenstunden',
        new_key: 'weeklyHours',

        label: 'Stunden/Woche',

        type: 'number',

        hint: 'Gesamt + Hauptjob nicht über 48h/Woche (ArbZG)'
      },

      {
        key: 'unbefristet',
        new_key: 'permanent',

        label: 'Unbefristet?',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein', 'Nein']
        ]
      },

      {
        key: 'befristungBis',
        new_key: 'contractEndDate',

        label: 'Befristung bis',

        type: 'date',

        showIf: (v) => v._unbefristet_ === 'nein'
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: ['Arbeitsvertrag', 'Lohnzettel letzte 3 Monate', 'Genehmigung Haupt-AG']
      }
    ],
    bonitaet:
      'Zweite SV-pflichtige Stelle wird voll angerechnet, ABER Banken prüfen kritisch: (1) Hauptarbeitgeber-Genehmigung muss vorliegen, (2) Steuerklasse VI führt zu deutlich niedrigerem Netto, (3) bei AT-Verträgen ist Nebentätigkeit oft untersagt und kann bei Aufdeckung zur Kündigung führen. Konservative Anrechnung empfohlen.',
    validate: (v) => {
      const errors = [];
      if (v.mainEmployerApproval === 'offen')
        errors.push(
          'Genehmigung des Hauptarbeitgebers ausstehend — Bank wird das Einkommen vorsichtig bewerten oder gar nicht anrechnen.'
        );
      return errors;
    }
  },

  selbststaendig_neben: {
    label: 'Selbständige Nebentätigkeit / Gewerbe / Freelance',
    icon: '🛠',
    color: '#f59e0b',
    norm: '§ 18 EStG / § 15 EStG',
    fields: [
      {
        key: 'taetigkeit',
        new_key: 'activity',
        label: 'Art der Tätigkeit',
        type: 'text',
        required: true
      },

      {
        key: 'rechtsform',
        new_key: 'legalStructure',

        label: 'Rechtsform',

        type: 'select',

        options: [
          ['einzeluntern', 'Einzelunternehmer / Gewerbe'],

          ['freiberufler', 'Freiberufler (§ 18 EStG)'],

          ['kleinuntern', 'Kleinunternehmer (§ 19 UStG)'],

          ['gbr', 'GbR']
        ]
      },

      {
        key: 'beginnAm',
        new_key: 'startDate',

        label: 'Selbständig seit',

        type: 'date',

        required: true,

        hint: 'Für Bonität wichtig: ≥ 24 Monate Historie für volle Anrechnung'
      },

      {
        key: 'gewerbeschein',
        new_key: 'businessRegistrationAvailable',

        label: 'Gewerbeschein vorhanden',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein_freib', 'Nein (Freiberufler)']
        ]
      },

      {
        key: 'gewinnVorjahr',
        new_key: 'previousYearProfit',

        label: 'Gewinn Vorjahr (vor Steuer)',

        type: 'eur',

        required: true,

        hint: 'Aus Steuerbescheid oder EÜR'
      },

      {
        key: 'gewinnVorvorjahr',
        new_key: 'yearBeforePreviousProfit',

        label: 'Gewinn Vorvorjahr',

        type: 'eur',

        hint: 'Bei < 24 Monaten Historie nicht erforderlich'
      },

      {
        key: 'gewinnLaufend',
        new_key: 'currentYearProfit',

        label: 'Vorl. Gewinn lfd. Jahr',

        type: 'eur',

        hint: 'Aus aktueller BWA'
      },

      { key: 'umsatzVorjahr', new_key: 'annualRevenue', label: 'Umsatz Vorjahr', type: 'eur' },

      {
        key: 'hauptauftraggeber',
        new_key: 'mainClient',

        label: 'Hauptauftraggeber',

        type: 'text',

        hint: 'Bei nur 1 Kunde: Scheinselbständigkeit-Risiko nach § 7 SGB IV'
      },

      {
        key: 'hauptarbeitgeberInformiert',
        new_key: 'mainEmployerInformed',

        label: 'Hauptarbeitgeber informiert',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein', 'Nein'],

          ['nicht_noetig', 'Nicht erforderlich']
        ]
      },

      {
        key: 'krankenversicherung',
        new_key: 'healthInsurance',

        label: 'Krankenversicherung',

        type: 'select',

        options: [
          ['gkv_haupt', 'GKV (über Hauptjob)'],

          ['gkv_freiwillig', 'GKV freiwillig'],

          ['pkv', 'PKV']
        ]
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: [
          'Steuerbescheid Vorjahr',

          'Steuerbescheid Vorvorjahr',

          'EÜR / BWA',

          'Gewerbeanmeldung',

          'Honorarverträge'
        ]
      }
    ],
    bonitaet:
      'Banken verlangen mindestens 24 Monate Selbständigkeits-Historie für volle Anrechnung. Berechnungsbasis ist der gewichtete Durchschnittsgewinn (Vorjahr+Vorvorjahr / 2). Bei nur einem Hauptauftraggeber droht Scheinselbständigkeit (§ 7 SGB IV) — die Bank wird kritisch prüfen. Achtung: Selbständige Einkünfte werden oft mit einem Sicherheitsabschlag von 10–25% angesetzt.',
    validate: (v) => {
      const errors = [];
      const beginn = v.startDate ? new Date(v.startDate) : null;
      if (beginn && !isNaN(beginn.getTime())) {
        const monate = (Date.now() - beginn.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
        if (monate < 24)
          errors.push(
            `Nur ${Math.round(monate)} Monate Historie — volle Anrechnung typisch erst ab 24 Monaten.`
          );
      }
      return errors;
    }
  },

  werkvertrag: {
    label: 'Werk-/Honorarvertrag (einzelne Aufträge)',
    icon: '📝',
    color: '#8b5cf6',
    norm: '§ 631 BGB / § 611a BGB',
    fields: [
      {
        key: 'auftraggeber',
        new_key: 'client',
        label: 'Auftraggeber',
        type: 'text',
        required: true
      },

      {
        key: 'taetigkeit',
        new_key: 'activity',
        label: 'Art der Leistung',
        type: 'text',
        required: true
      },

      {
        key: 'vertragsart',
        new_key: 'contractType',

        label: 'Vertragstyp',

        type: 'select',

        options: [
          ['werkvertrag', 'Werkvertrag (Erfolg geschuldet)'],

          ['honorar', 'Honorarvertrag'],

          ['rahmenvertrag', 'Rahmenvertrag mit Abrufen']
        ],

        required: true
      },

      {
        key: 'honorarGesamt',
        new_key: 'totalContractValue',
        label: 'Honorar-Volumen',
        type: 'eur',
        required: true
      },

      {
        key: 'monatsHonorar',
        new_key: 'averageMonthlyFee',

        label: '∅ Monatshonorar',

        type: 'eur',

        hint: 'Volumen / Laufzeit in Monaten'
      },

      {
        key: 'beginnAm',
        new_key: 'startDate',
        label: 'Vertragsbeginn',
        type: 'date',
        required: true
      },

      { key: 'endeAm', new_key: 'endDate', label: 'Vertragsende', type: 'date' },

      {
        key: 'wiederkehrend',
        new_key: 'recurring',

        label: 'Wiederkehrend?',

        type: 'radio',

        options: [
          ['ja', 'Ja, regelmäßig'],

          ['einmalig', 'Einmaliger Auftrag']
        ],

        required: true
      },

      {
        key: 'scheinselbst',
        new_key: 'falseSelfEmploymentRisk',

        label: 'Scheinselbständigkeit-Risiko geprüft',

        type: 'radio',

        options: [
          ['kein_risiko', 'Kein Risiko (mehrere AGs)'],

          ['risiko', 'Risiko (1 AG)'],

          ['unklar', 'Nicht geprüft']
        ]
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: ['Werkvertrag', 'Rechnungen letzte 12 Monate', 'Kontoauszüge mit Eingängen']
      }
    ],
    bonitaet:
      'Werk- und Honorarverträge werden zurückhaltend bewertet. Einmalige Aufträge fließen NICHT in die Bonität ein. Wiederkehrende Verträge mit ≥ 12 Monaten Historie und mehreren Auftraggebern werden anteilig angerechnet. Bei nur einem Auftraggeber: Scheinselbständigkeitsrisiko (§ 7 SGB IV) — Bank lehnt oft Anrechnung ab.',
    validate: (v) => {
      const errors = [];
      if (v.recurring === 'einmalig')
        errors.push('Einmalige Aufträge fließen i.d.R. NICHT in die Bonität ein.');
      if (v.falseSelfEmploymentRisk === 'risiko')
        errors.push('Scheinselbständigkeit-Risiko: Bank wird Anrechnung kritisch prüfen.');
      return errors;
    }
  },

  uebungsleiter: {
    label: 'Übungsleiterpauschale',
    icon: '🏃',
    color: '#14b8a6',
    norm: '§ 3 Nr. 26 EStG',
    fields: [
      {
        key: 'auftraggeber',
        new_key: 'client',
        label: 'Verein / Träger',
        type: 'text',
        required: true
      },

      {
        key: 'taetigkeit',
        new_key: 'activity',

        label: 'Tätigkeit',

        type: 'select',

        options: [
          ['trainer', 'Übungsleiter / Trainer'],

          ['ausbilder', 'Ausbilder / Erzieher'],

          ['kuenstler', 'Künstlerische Tätigkeit'],

          ['pflege', 'Pflege alter / behinderter Menschen']
        ],

        required: true
      },

      { key: 'beginnAm', new_key: 'startDate', label: 'Tätig seit', type: 'date' },

      {
        key: 'jahresbetrag',
        new_key: 'annualAmount',

        label: 'Jahresbetrag',

        type: 'eur',

        required: true,

        max: 3000,

        hint: 'Steuerfrei bis 3.000 € pro Jahr (2025)'
      },

      { key: 'monatsbetrag', new_key: 'monthlyAmount', label: '∅ Monatsbetrag', type: 'eur' },

      {
        key: 'gemeinnuetzig',
        new_key: 'nonProfitOrganization',

        label: 'Träger gemeinnützig?',

        type: 'radio',

        options: [
          ['ja', 'Ja, anerkannt'],

          ['nein', 'Nein']
        ],

        required: true,

        hint: 'Pflichtkriterium! Sonst kein § 3 Nr. 26 EStG'
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: ['Vereinsbescheinigung', 'Gemeinnützigkeitsbescheid', 'Honorarübersicht']
      }
    ],
    bonitaet:
      'Bis 3.000 € pro Jahr steuerfrei (§ 3 Nr. 26 EStG, 2025). Banken erkennen die Übungsleiterpauschale meist NICHT als bonitätsrelevant an, da klein und unregelmäßig. Bei höheren Beträgen über die Pauschale hinaus → Selbständige Nebentätigkeit erfassen.',
    validate: (v) => {
      const errors = [];
      if (Number(v.annualAmount) > 3000)
        errors.push(
          'Über 3.000 € → Überschuss ist steuerpflichtig. Empfehlung: separat als selbständige Nebentätigkeit erfassen.'
        );
      if (v.nonProfitOrganization === 'nein')
        errors.push(
          'Ohne gemeinnützigen Träger gilt § 3 Nr. 26 EStG nicht. Erfassung als selbständige Nebentätigkeit empfohlen.'
        );
      return errors;
    }
  },

  ehrenamt: {
    label: 'Ehrenamtspauschale',
    icon: '🤝',
    color: '#06b6d4',
    norm: '§ 3 Nr. 26a EStG',
    fields: [
      {
        key: 'auftraggeber',
        new_key: 'client',
        label: 'Verein / Organisation',
        type: 'text',
        required: true
      },

      {
        key: 'taetigkeit',
        new_key: 'activity',

        label: 'Funktion',

        type: 'text',

        required: true,

        hint: 'Z.B. Vorstand, Kassenprüfer, Schriftführer'
      },

      {
        key: 'jahresbetrag',
        new_key: 'annualAmount',

        label: 'Jahresbetrag',

        type: 'eur',

        required: true,

        max: 840,

        hint: 'Steuerfrei bis 840 € pro Jahr (2025)'
      },

      {
        key: 'gemeinnuetzig',
        new_key: 'nonProfitOrganization',

        label: 'Träger gemeinnützig?',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein', 'Nein']
        ],

        required: true
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: ['Vereinsbescheinigung', 'Auszahlungsnachweis']
      }
    ],
    bonitaet:
      'Bis 840 € pro Jahr steuerfrei (§ 3 Nr. 26a EStG). Aufgrund der Geringfügigkeit für Bonität nicht relevant — Erfassung primär für vollständige Cashflow-Übersicht.',
    validate: (v) => {
      const errors = [];
      if (Number(v.annualAmount) > 840) errors.push('Über 840 € → Überschuss steuerpflichtig.');
      return errors;
    }
  },

  miete_neben: {
    label: 'Vermietung als Neben-Einkünfte',
    icon: '🏠',
    color: '#84cc16',
    norm: '§ 21 EStG',
    fields: [
      {
        key: 'objektBeschreibung',
        new_key: 'propertyDescription',

        label: 'Objekt-Beschreibung',

        type: 'text',

        required: true,

        hint: 'Z.B. „Garage Hauptstr. 5", „Zimmer in WG", „Ferienwohnung XY"'
      },

      {
        key: 'mietart',
        new_key: 'rentalType',

        label: 'Mietart',

        type: 'select',

        options: [
          ['dauer', 'Dauerhafte Vermietung'],

          ['ferien', 'Ferienvermietung'],

          ['untermiete', 'Untervermietung'],

          ['stellplatz', 'Stellplatz / Garage'],

          ['gewerbe_neben', 'Gewerbliche Vermietung']
        ],

        required: true
      },

      {
        key: 'mieteMtl',
        new_key: 'monthlyRent',
        label: 'Mtl. Mieteinnahme (kalt)',
        type: 'eur',
        required: true
      },

      {
        key: 'mieteJahr',
        new_key: 'annualRent',

        label: '∑ Jahresmiete',

        type: 'eur',

        hint: 'Bei Ferienvermietung wichtig (saisonal)'
      },

      { key: 'beginnAm', new_key: 'startDate', label: 'Vermietet seit', type: 'date' },

      {
        key: 'eigentumProzent',
        new_key: 'ownershipPercentage',
        label: 'Eigentumsanteil %',
        type: 'number',
        default: 100
      },

      {
        key: 'kostenJahr',
        new_key: 'annualExpenses',

        label: 'Bewirtschaftungskosten p.a.',

        type: 'eur',

        hint: 'Steuerlich abziehbar'
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: ['Mietvertrag', 'Anlage V der Steuererklärung', 'Mieteingang-Kontoauszüge']
      }
    ],
    bonitaet:
      'Bei dauerhafter Vermietung: typischer Anrechnungssatz 70–80% der Mieteinnahmen (Bank rechnet mit Mietausfall, Reparaturen, Leerstand). Ferienvermietung wird oft nur zu 50% angerechnet, da saisonal volatil. Wenn Objekt selbst bereits als Bestandsimmobilie erfasst ist: Doppelerfassung vermeiden!',
    // kontext.bestandMitMiete = Anzahl Bestandsimmobilien mit Mieteinnahmen
    // (im Original globale `immobilien`-Variable; nativ als Kontext übergeben).
    validate: (v, kontext) => {
      const errors = [];
      const bestand = Number(kontext?.bestandMitMiete) || 0;
      if (bestand > 0)
        errors.push(
          `⚠ Achtung: ${bestand} Bestandsimmobilie(n) mit Mieteinnahmen schon erfasst. Bei gleichem Objekt nicht doppelt eintragen.`
        );
      return errors;
    }
  },

  pv_eeg: {
    label: 'Photovoltaik / EEG-Vergütung',
    icon: '☀',
    color: '#eab308',
    norm: 'EEG 2023, § 19',
    fields: [
      {
        key: 'anlagenleistung',
        new_key: 'systemCapacity',
        label: 'Anlagenleistung kWp',
        type: 'number',
        required: true
      },

      {
        key: 'inbetriebnahme',
        new_key: 'commissioningDate',

        label: 'Inbetriebnahme',

        type: 'date',

        required: true,

        hint: 'Bestimmt EEG-Vergütungssatz und Laufzeit (20 Jahre)'
      },

      {
        key: 'verguetungSatz',
        new_key: 'feedInTariff',

        label: 'EEG-Satz €/kWh',

        type: 'number',

        step: 0.01,

        hint: 'Z.B. 8,2 ct für Volleinspeisung 2024'
      },

      {
        key: 'einspeiseart',
        new_key: 'feedInModel',

        label: 'Einspeise-Modell',

        type: 'select',

        options: [
          ['voll', 'Volleinspeisung'],

          ['ueberschuss', 'Überschusseinspeisung'],

          ['eigen', 'Eigenverbrauch + Einspeisung']
        ],

        required: true
      },

      {
        key: 'jahresertrag',
        new_key: 'annualYield',
        label: '∅ Jahresertrag €',
        type: 'eur',
        required: true
      },

      {
        key: 'standort',
        new_key: 'installationLocation',

        label: 'Standort der Anlage',

        type: 'text',

        hint: 'Welche Immobilie / welches Dach'
      },

      {
        key: 'eigenkapital',
        new_key: 'equityFinanced',

        label: 'Eigenkapital-finanziert?',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein_kfw', 'Nein, KfW-Kredit'],

          ['nein_anderer', 'Nein, andere Finanzierung']
        ]
      },

      {
        key: 'restlaufzeit',
        new_key: 'remainingYears',

        label: 'EEG-Restlaufzeit Jahre',

        type: 'number',

        hint: 'Auto-berechnet aus Inbetriebnahme + 20J'
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: [
          'EEG-Inbetriebnahme-Protokoll',

          'Letzte Abrechnung Netzbetreiber',

          'Steuerbescheid mit Anlage G/V'
        ]
      }
    ],
    bonitaet:
      'EEG-Vergütung ist 20 Jahre garantiert (rechtlich gesichert) — daher Anrechnung 70–90% des Jahresertrags je nach Restlaufzeit. Nach Auslaufen der EEG-Förderung sinkt das Einkommen drastisch. Bank prüft, ob die Anlage durch eine Finanzierung belastet ist (mindert Netto-Cashflow). Bei steuerlicher Liebhaberei (Anlagen ≤ 10 kWp) entfällt teilweise die Steuerpflicht ab 2023.',
    validate: (v) => {
      const errors = [];
      if (v.commissioningDate) {
        const inb = new Date(v.commissioningDate);
        if (!isNaN(inb.getTime())) {
          const restJahre = 20 - (Date.now() - inb.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
          if (restJahre < 5)
            errors.push(
              `Nur noch ${Math.round(restJahre)} Jahre EEG-Vergütung übrig — Bank wird stark abdiskontieren.`
            );
        }
      }
      return errors;
    }
  },

  nachhilfe: {
    label: 'Nachhilfe / Privatunterricht',
    icon: '📚',
    color: '#ec4899',
    norm: '§ 18 EStG (selbständig) oder § 3 Nr. 26 EStG',
    fields: [
      {
        key: 'fachgebiet',
        new_key: 'subjectArea',
        label: 'Fachgebiet',
        type: 'text',
        required: true
      },

      {
        key: 'modus',
        new_key: 'teachingMode',

        label: 'Modus',

        type: 'select',

        options: [
          ['privat_selbst', 'Privat / selbständig'],

          ['ueber_institut', 'Über Nachhilfeinstitut'],

          ['uebungsleiter', 'Im Rahmen § 3 Nr. 26 EStG (Trainer)']
        ],

        required: true
      },

      { key: 'stundensatz', new_key: 'hourlyRate', label: 'Stundensatz €', type: 'eur' },

      { key: 'stundenWoche', new_key: 'weeklyHours', label: '∅ Stunden/Woche', type: 'number' },

      {
        key: 'monatsbrutto',
        new_key: 'monthlyGross',
        label: '∅ Monats-Einnahme',
        type: 'eur',
        required: true
      },

      { key: 'beginnAm', new_key: 'startDate', label: 'Tätig seit', type: 'date' },

      {
        key: 'gewerbeangemeldet',
        new_key: 'businessRegistered',

        label: 'Gewerbe angemeldet?',

        type: 'radio',

        options: [
          ['ja', 'Ja'],

          ['nein', 'Nein, Freiberufler']
        ]
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: ['Honorarnachweise', 'Steuerbescheid', 'Vertrag mit Institut']
      }
    ],
    bonitaet:
      'Wenn über Institut: meist als Selbständige Nebentätigkeit anrechenbar (24-Monats-Regel, siehe oben). Privatunterricht ohne Belege wird oft NICHT angerechnet — Bank verlangt Nachweise via Steuerbescheid. Über § 3 Nr. 26 EStG nur bis 3.000 € jährlich steuerfrei.'
  },

  influencer: {
    label: 'Influencer / Content Creator',
    icon: '📱',
    color: '#f97316',
    norm: '§ 15 EStG (gewerblich) / § 18 EStG (künstl.)',
    fields: [
      {
        key: 'plattformen',
        new_key: 'platforms',

        label: 'Plattform(en)',

        type: 'multi',

        options: [
          'Instagram',

          'TikTok',

          'YouTube',

          'Twitch',

          'Substack',

          'Patreon',

          'OnlyFans',

          'LinkedIn',

          'Andere'
        ],

        required: true
      },

      { key: 'handle', new_key: 'socialMediaHandle', label: 'Handle / Channel', type: 'text' },

      { key: 'follower', new_key: 'followers', label: '∑ Follower', type: 'number' },

      { key: 'beginnAm', new_key: 'startDate', label: 'Aktiv seit', type: 'date', required: true },

      {
        key: 'monetarisierung',
        new_key: 'monetizationSources',

        label: 'Einkommensquellen',

        type: 'multi',

        options: [
          'Werbeeinnahmen Plattform',

          'Bezahlte Kooperationen',

          'Produktverkauf',

          'Abo / Patreon',

          'Affiliate'
        ]
      },

      {
        key: 'rechtsform',
        new_key: 'legalStructure',

        label: 'Rechtsform',

        type: 'select',

        options: [
          ['einzeluntern', 'Einzelunternehmer (Gewerbe)'],

          ['freiberufler', 'Freiberufler (künstler.)'],

          ['kleinuntern', 'Kleinunternehmer'],

          ['gmbh', 'GmbH']
        ]
      },

      {
        key: 'gewinnVorjahr',
        new_key: 'previousYearProfit',
        label: 'Gewinn Vorjahr',
        type: 'eur',
        required: true
      },

      {
        key: 'gewinnVorvorjahr',
        new_key: 'yearBeforePreviousProfit',
        label: 'Gewinn Vorvorjahr',
        type: 'eur'
      },

      {
        key: 'gewinnLaufend',
        new_key: 'currentYearProfit',
        label: 'Vorl. Gewinn lfd. Jahr',
        type: 'eur'
      },

      {
        key: 'finanzamtBranche',
        new_key: 'taxClassification',

        label: 'Finanzamt-Klassifikation',

        type: 'select',

        options: [
          ['gewerblich', 'Gewerblich'],

          ['kuenstlerisch', 'Künstlerisch (KSK?)'],

          ['gemischt', 'Gemischt']
        ]
      },

      {
        key: 'nachweis',
        new_key: 'proof',

        label: 'Nachweise',

        type: 'multi',

        options: ['Steuerbescheid', 'EÜR / BWA', 'Plattform-Auszahlungs-Statements', 'Verträge']
      }
    ],
    bonitaet:
      'Banken bewerten Influencer-Einkünfte sehr zurückhaltend (Marktvolatilität, Abhängigkeit von Algorithmen). Volle Anrechnung typisch erst ab 3 Jahren Historie und 6-stelligem Jahresumsatz. Kleinere Creator: Sicherheitsabschlag 30–50%. Bei Plattformrisiko (z.B. nur 1 Plattform) noch kritischer.'
  }
};

// ── Shared Fields für ALLE Typen ────────────────────────────────────────────
// 'bankeingangNachweisbar' ist der Cash-Penalty-Schalter der Anrechnungslogik.
export const NEBENBESCH_SHARED_FIELDS = [
  {
    key: 'bankeingangNachweisbar',
    new_key: 'bankDepositVerifiable',
    label: 'Eingang per Überweisung nachweisbar?',
    type: 'radio',
    // required: true,
    options: [
      ['ja', 'Ja, vollständig per Bank'],
      ['nein', 'Nein, bar / nicht nachweisbar']
    ],
    hint: 'Banken rechnen Einnahmen ohne Bankeingang i.d.R. nicht oder nur reduziert an.'
  },
  {
    key: 'notizen',
    new_key: 'notes',
    label: 'Notizen / Bemerkungen',
    type: 'text'
  }
];

export function getEffectiveNbSchema(typ) {
  const base = NEBENBESCH_TYPEN[typ];
  if (!base) return null;
  return { ...base, fields: [...base.fields, ...NEBENBESCH_SHARED_FIELDS] };
}

export const NEBENBESCH_TYP_LISTE = Object.entries(NEBENBESCH_TYPEN).map(([wert, s]) => ({
  wert,
  label: s.label,
  icon: s.icon,
  color: s.color,
  norm: s.norm
}));

// Pflichtfeld-Prüfung (blockierend) + schema.validate() (Warnung, zweistufig).
export function pruefeNebenbesch(typ, werte, kontext) {
  const schema = getEffectiveNbSchema(typ);
  if (!schema) return { fehlend: [], warnungen: [] };
  const sichtbar = schema.fields.filter((f) => !f.showIf || f.showIf(werte));
  const fehlend = sichtbar
    .filter((f) => f.required)
    .filter((f) => {
      const v = werte?.[f.new_key];
      if (f.type === 'multi') return !Array.isArray(v) || v.length === 0;
      return v === undefined || v === null || String(v).trim() === '';
    })
    .map((f) => f.new_key);
  const warnungen =
    typeof schema.validate === 'function' ? schema.validate(werte || {}, kontext) : [];
  return { fehlend, warnungen: Array.isArray(warnungen) ? warnungen : [] };
}
