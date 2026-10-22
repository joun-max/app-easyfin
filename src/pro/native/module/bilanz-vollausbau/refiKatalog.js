// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Refinanzierungs-Profile der Banken (Nativ-Port aus
// C:/dev/easyhypo-cowork/public/easybaufi-workflow.html Z. 18463–18730):
// REFI_QUELLEN, REFI_PROFILE_TEMPLATES, refiMarktzinsen sowie die Rechnungen
// calcMittelRefiZins() und calcDarlehenMarge().
//
// Fachlicher Kern (wörtlich aus dem Original-Kommentar): der EK-Anteil geht
// NICHT in den Fremdkapital-Mittelzins ein, sondern wirkt als Hurdle Rate —
// deshalb liefert mittelRefiZins() den FK-Mittelzins und die EK-Kosten getrennt,
// und die Netto-Marge zieht die anteiligen EK-Kosten erst danach ab.
//
// Datenhaltung: die vom Vermittler erfassten Profile liegen im Fall unter
// proAnalyse.bankRefinanzierungen — dieselbe Liste, die glaeubigerOptionen()
// in bilanzDatenquelle.js bereits als Gläubiger-Quelle liest. Perspektivisch
// gehören diese Stammdaten nach Bibi/EasyWissen (Original-Architekturhinweis).
// ─────────────────────────────────────────────────────────────────────────────

/** Schema der erfassbaren Refi-Quellen — stabile IDs für Migration. */
export const REFI_QUELLEN = {
  pfandbriefe: {
    label: 'Pfandbriefe',
    icon: '🏛',
    farbe: '#0177b3',
    beschreibung:
      'Gedeckte Schuldverschreibungen nach PfandBG. Sehr niedrige Marge, aber strenge Beleihungsgrenzen (Hypothekenpfandbriefe: max. 60% BLW).',
    typischerZinsspread: 0.3,
    referenzzinsKey: 'pfandbrief'
  },
  spareinlagen: {
    label: 'Spareinlagen',
    icon: '💰',
    farbe: '#16a34a',
    beschreibung:
      'Sparbücher, Tagesgeld, Festgeld. Niedrige Refi-Kosten bei großen Privatkundenbanken (Sparkassen, Volksbanken). Inkongruenz Laufzeit ↔ Zinsbindung schafft Risiko.',
    typischerZinsspread: 0.5,
    referenzzinsKey: 'tagesgeld'
  },
  bauspar: {
    label: 'Bauspar-Kapitalsammelstelle',
    icon: '🏠',
    farbe: '#dc2626',
    beschreibung:
      'Kollektives Bausparkapital. Nur Bausparkassen (BSpkG). Vorfinanzierung niedrige Marge, Annuitätendarlehen aus zugeteiltem BSV-Stamm bei Tarif-Mindestguthaben.',
    typischerZinsspread: 0,
    referenzzinsKey: 'bauspar',
    nurFuer: 'Bausparkassen'
  },
  lebensversicherung: {
    label: 'Lebensversicherer / VV-Kapital',
    icon: '📜',
    farbe: '#7c3aed',
    beschreibung:
      'Banken in Versicherungs-Konzernen (LBS, R+V, AachenMünchener etc.) refinanzieren teils über LV-Deckungsstöcke. Lange Laufzeiten, niedrige Marge.',
    typischerZinsspread: 0.4,
    referenzzinsKey: 'lv_garantiezins'
  },
  kfw: {
    label: 'KfW-Globalrefinanzierung',
    icon: '🏦',
    farbe: '#0369a1',
    beschreibung:
      'Durchleitkredite KfW (Globaldarlehen, Hausbankprinzip §3 KfWG). Ergibt sich aus konkreten Förderprogramm-Bedingungen. Marge oft deckelt.',
    typischerZinsspread: 0.2,
    referenzzinsKey: 'kfw_global'
  },
  eigenkapital: {
    label: 'Eigenkapital / einbehaltene Gewinne',
    icon: '💎',
    farbe: '#a16207',
    beschreibung:
      'Kein Refi-Aufwand, aber Opportunitätskosten (Eigenkapital-Kosten der Bank, typ. 10-12% Return on Equity). Wird kapitalseitig durch CRR/Basel III limitiert (ø 8%-15% RWA-Quote).',
    typischerZinsspread: null,
    eigenkapitalKosten: 10.0
  },
  anleihen: {
    label: 'Senior-/Subordinated-Anleihen',
    icon: '📊',
    farbe: '#0891b2',
    beschreibung:
      'Bank-Anleihen am Kapitalmarkt. Senior unsecured = höhere Marge als Pfandbriefe, T2/AT1 nochmal höher (subordiniert). Wichtig für Großbanken.',
    typischerZinsspread: 0.8,
    referenzzinsKey: 'bank_senior'
  },
  abs_rmbs: {
    label: 'Forderungsverbriefungen (ABS/RMBS)',
    icon: '📑',
    farbe: '#be123c',
    beschreibung:
      'Asset-Backed / Residential Mortgage-Backed Securities. Refi-Kanal v.a. bei spezialisierten Hypothekenfinanzierern (z.B. Münchener Hyp). True-Sale oder synthetisch.',
    typischerZinsspread: 0.6,
    referenzzinsKey: 'abs_aaa'
  },
  ezb: {
    label: 'EZB-Tender / Hauptrefinanzierung',
    icon: '🇪🇺',
    farbe: '#2563eb',
    beschreibung:
      'Hauptrefinanzierungsgeschäft (MRO), längerfristige Refinanzierungsgeschäfte (LTRO/TLTRO). Qualifizierte Sicherheiten erforderlich.',
    typischerZinsspread: 0,
    referenzzinsKey: 'ezb_mro'
  },
  interbank: {
    label: 'Interbanken-Markt (€STR / Euribor)',
    icon: '🔄',
    farbe: '#475569',
    beschreibung:
      'Kurzfristige Liquidität von anderen Banken. €STR (Tagesgeld), 3M/6M-Euribor für Variable-Tranchen. Nach Lehman/Pandemie weniger genutzt, aber für Spreads relevant.',
    typischerZinsspread: 0.2,
    referenzzinsKey: 'euribor_3m'
  }
};

/** Typische Refi-Profile nach Banktyp (Vorschlags-Templates des Originals). */
export const REFI_PROFILE_TEMPLATES = {
  sparkasse: {
    label: 'Sparkasse / Volksbank (typisches Profil)',
    anteile: { spareinlagen: 60, pfandbriefe: 20, eigenkapital: 10, kfw: 5, interbank: 5 }
  },
  pfandbriefbank: {
    label: 'Pfandbriefbank (z.B. Münchener Hyp, BHW)',
    anteile: { pfandbriefe: 65, anleihen: 15, eigenkapital: 10, abs_rmbs: 5, kfw: 5 }
  },
  bausparkasse: {
    label: 'Bausparkasse',
    anteile: { bauspar: 75, eigenkapital: 10, anleihen: 10, kfw: 5 }
  },
  versicherer_bank: {
    label: 'Versicherer-Bank (z.B. R+V, AachenMünchener)',
    anteile: { lebensversicherung: 55, pfandbriefe: 20, eigenkapital: 15, kfw: 5, anleihen: 5 }
  },
  grossbank: {
    label: 'Großbank (Deutsche Bank, Commerzbank)',
    anteile: {
      spareinlagen: 35,
      anleihen: 25,
      pfandbriefe: 15,
      eigenkapital: 10,
      interbank: 8,
      ezb: 7
    }
  },
  spezial_hypo: {
    label: 'Spezial-Hypothekenbank',
    anteile: { pfandbriefe: 50, abs_rmbs: 25, anleihen: 15, eigenkapital: 10 }
  }
};

/**
 * Marktzinsen der Refi-Quellen. Ausgangswerte wie im Original (Stand Mai 2026,
 * dort als „illustrativ — in Produktion sollte das aus Bundesbank-API live
 * kommen" gekennzeichnet). `pfandbrief` wird jetzt tatsächlich aus der
 * Bundesbank-Zeitreihe überschrieben, sobald der Import in der Karte gelaufen
 * ist (siehe marktzinsenMitBundesbank).
 */
export const REFI_MARKTZINSEN = {
  pfandbrief: 3.4,
  tagesgeld: 2.0,
  bauspar: 1.5,
  lv_garantiezins: 0.25,
  kfw_global: 3.0,
  bank_senior: 3.8,
  abs_rmbs: 3.7,
  ezb_mro: 3.15,
  euribor_3m: 2.9,
  bundesanleihe_10j: 2.6
};

/**
 * Marktzinsen mit dem importierten Bundesbank-Pfandbriefsatz überschreiben.
 * Die abgeleiteten Reihen (Senior/ABS) behalten ihren Abstand zum Pfandbrief,
 * damit ein Import den ganzen Fächer mitzieht statt eine Reihe zu verbiegen.
 */
export function marktzinsenMitBundesbank(pfandbriefProzent) {
  const p = Number(pfandbriefProzent);
  if (!Number.isFinite(p) || p <= 0) return REFI_MARKTZINSEN;
  const delta = p - REFI_MARKTZINSEN.pfandbrief;

  return {
    ...REFI_MARKTZINSEN,
    pfandbrief: p,
    bank_senior: Math.max(0, REFI_MARKTZINSEN.bank_senior + delta),
    abs_rmbs: Math.max(0, REFI_MARKTZINSEN.abs_rmbs + delta),
    bundesanleihe_10j: Math.max(0, REFI_MARKTZINSEN.bundesanleihe_10j + delta)
  };
}

/** getBankRefinanzierung(): Freitext-Bankname, beidseitiges includes. */
export function findeRefiProfil(profile, bankName) {
  if (!bankName) return null;
  const b = String(bankName).toLowerCase().trim();

  return (
    (Array.isArray(profile) ? profile : []).find((r) => {
      const a = String(r?.bankName ?? '')
        .toLowerCase()
        .trim();

      return a && (a === b || a.includes(b) || b.includes(a));
    }) ?? null
  );
}

/**
 * calcMittelRefiZins(): gewichteter FREMDKAPITAL-Mittelzins. Eigenkapital wird
 * separat als Anteil × EK-Kosten zurückgegeben und geht NICHT in den Mittelwert
 * ein (siehe Kopfkommentar).
 */
export function mittelRefiZins(refi, marktzinsen = REFI_MARKTZINSEN) {
  if (!refi?.anteile) {
    return {
      mittelzins: null,
      details: [],
      fkAnteil: 0,
      ekAnteil: 0,
      ekKosten: 0,
      summeProzent: 0
    };
  }
  const details = [];
  let fkSumme = 0;
  let fkGewichtet = 0;
  let ekAnteil = 0;
  let ekKosten = 0;

  Object.entries(refi.anteile).forEach(([key, anteilRoh]) => {
    const quelle = REFI_QUELLEN[key];
    const anteil = Number(anteilRoh) || 0;
    if (!quelle || anteil === 0) return;

    if (quelle.eigenkapitalKosten != null) {
      ekAnteil = anteil;
      ekKosten = quelle.eigenkapitalKosten;
      details.push({ key, label: quelle.label, anteil, zins: ekKosten, beitrag: 0, istEk: true });

      return;
    }

    const zins = quelle.referenzzinsKey ? marktzinsen[quelle.referenzzinsKey] : null;
    if (zins == null) return;
    fkSumme += anteil;
    fkGewichtet += anteil * zins;
    details.push({
      key,
      label: quelle.label,
      anteil,
      zins,
      beitrag: (anteil * zins) / 100,
      istEk: false
    });
  });

  return {
    mittelzins: fkSumme > 0 ? fkGewichtet / fkSumme : null,
    details,
    fkAnteil: fkSumme,
    ekAnteil,
    ekKosten,
    summeProzent: fkSumme + ekAnteil
  };
}

/**
 * calcDarlehenMarge(): Gross-Marge = Sollzins − FK-Mittelzins,
 * Netto-Marge = Gross − (EK-Anteil/100 × EK-Kosten).
 */
export function darlehenMarge(d, profile, marktzinsen = REFI_MARKTZINSEN) {
  if (!d?.geber || !d?.sollzins) return null;
  const refi = findeRefiProfil(profile, d.geber);
  if (!refi) return { marge: null, mittelzins: null, refi: null };
  const r = mittelRefiZins(refi, marktzinsen);
  if (r.mittelzins == null) return { marge: null, mittelzins: null, refi, rechnung: r };

  const sollzins = Number(d.sollzins) || 0;
  const grossMarge = sollzins - r.mittelzins;
  const ekKostenAnteil = (r.ekAnteil / 100) * r.ekKosten;

  return {
    marge: grossMarge,
    nettoMarge: grossMarge - ekKostenAnteil,
    mittelzins: r.mittelzins,
    sollzins,
    ekKostenAnteil,
    refi,
    rechnung: r
  };
}

/** Ampelfarbe der Gross-Marge (Original: <0 rot · <0,5 orange · <1 oliv · sonst grün). */
export function margeFarbe(marge) {
  if (marge == null) return '#9CA3AF';
  if (marge < 0) return '#dc2626';
  if (marge < 0.5) return '#d97706';
  if (marge < 1) return '#65a30d';

  return '#16a34a';
}

/** Anteile eines Profils normalisieren (Summe darf ≠ 100 sein — nur Hinweis). */
export const anteilSumme = (anteile) =>
  Object.values(anteile ?? {}).reduce((s, v) => s + (Number(v) || 0), 0);

// ── Rechtsnahe Texte (wörtlich aus dem Original; jur. Freigabe offen) ────────
export const REFI_HINWEIS_QUELLE = 'Diese Daten werden perspektivisch in EasyWissen zentralisiert.';

export const REFI_ARGUMENT_NEGATIV = (sollzins, mittelzins) =>
  `Sollzins ${sollzins}% liegt UNTER dem typischen FK-Refi-Zins ${mittelzins}% — die Bank ` +
  'schreibt auf diesem Darlehen formal ein Verlustgeschäft. Realistische Erklärung: ' +
  'Altzinsbindung aus Niedrigzinsphase, Cross-Selling, oder Refi-Quellen-Mix mit günstigerem ' +
  'Anteil als hier modelliert.';

export const REFI_ARGUMENT_POSITIV = (sollzins, mittelzins, marge) =>
  `Sollzins ${sollzins}% bei FK-Refi ${mittelzins}% ergibt ${marge}%-Pkt. Gross-Marge — ` +
  'komfortabler Spielraum für Konditionen-Verhandlung.';

export const REFI_PROFIL_LEER = (bank) =>
  `Für ${bank || 'diese Bank'} sind noch keine Refinanzierungs-Daten erfasst. Wenn Sie als ` +
  'Vermittler wissen, wie sich diese Bank refinanziert, können Sie das hier hinterlegen — die ' +
  'Information wird perspektivisch in EasyWissen / BIBi AI zentralisiert.';
