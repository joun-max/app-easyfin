// ─────────────────────────────────────────────────────────────────────────────
// Mietkauf — Kategorien, Vertragsgestaltung und Auswirkung auf den Finanzbedarf
//
// Reines Regelwerk (kein React), prüfbar über `npm run test:mietkauf`.
//
// WARUM DAS EIN EIGENER PRÜFPUNKT IST
// Beim Mietkauf steht im Kaufvertrag der VOLLE Kaufpreis, obwohl ein Teil über
// die Mietzeit schon abgezahlt ist. Wer den Vorgang naiv erfasst, bekommt einen
// Kapitalbedarf, den es nicht gibt — und je nach Variante ist die
// Grunderwerbsteuer längst entrichtet oder fällt nur auf den erworbenen
// Bruchteil an. Der Prüfpunkt hält beides fest und rechnet es in dieselben
// EP2-Felder wie die Handeingabe:
//
//   <kaufpreisPfad>                                    voller Kaufpreis
//   finPurpose.otherCosts.settledCosts                 bereits angerechnete Beträge
//   finPurpose.incidentalCosts.realEstateTransferTax   je nach Steuerzeitpunkt
//
// Die Begründung liegt als Suite-Zusatz in proAnalyse.finanzbedarf.mietkauf.
//
// Alle Rechts- und Steuerhinweise sind interne Beraterinformation, KEINE
// Rechtsberatung und kein freigegebener Kunden- oder Banktext.
// ─────────────────────────────────────────────────────────────────────────────

/** Ablagepfad des Prüfpunkts in der Akte. */
export const PFAD_MIETKAUF = 'proAnalyse.finanzbedarf.mietkauf';

/**
 * Wann entsteht die Grunderwerbsteuer?
 *  VERTRAGSSCHLUSS   schon mit dem beurkundeten Kaufvertrag — beim späteren
 *                    Vollzug fällt KEINE weitere Steuer an
 *  OPTIONSAUSUEBUNG  erst wenn der Mieter sein Ankaufsrecht ausübt
 *  JE_TRANCHE        bei jedem Anteilserwerb erneut, auf die jeweilige
 *                    Gegenleistung
 */
export const STEUERZEITPUNKT = {
  VERTRAGSSCHLUSS: 'VERTRAGSSCHLUSS',
  OPTIONSAUSUEBUNG: 'OPTIONSAUSUEBUNG',
  JE_TRANCHE: 'JE_TRANCHE'
};

/** Gesetzestexte zum Ausklappen (amtliche Werke, § 5 UrhG; gekürzt). */
export const MIETKAUF_NORMEN = {
  BGB_311B: {
    kurz: '§ 311b Abs. 1 BGB',
    titel: 'Beurkundungszwang bei Grundstücksverträgen',
    text: 'Ein Vertrag, durch den sich der eine Teil verpflichtet, das Eigentum an einem Grundstück zu übertragen oder zu erwerben, bedarf der notariellen Beurkundung. Ein ohne Beachtung dieser Form geschlossener Vertrag wird seinem ganzen Inhalt nach gültig, wenn die Auflassung und die Eintragung in das Grundbuch erfolgen.'
  },
  BGB_883: {
    kurz: '§ 883 Abs. 1 BGB',
    titel: 'Auflassungsvormerkung',
    text: 'Zur Sicherung des Anspruchs auf Einräumung oder Aufhebung eines Rechts an einem Grundstück oder eines das Grundstück belastenden Rechts kann eine Vormerkung in das Grundbuch eingetragen werden. Die Eintragung einer Vormerkung ist auch zur Sicherung eines künftigen oder eines bedingten Anspruchs zulässig.'
  },
  BGB_307: {
    kurz: '§ 307 Abs. 1 BGB',
    titel: 'Inhaltskontrolle — Verfallklauseln',
    text: 'Bestimmungen in Allgemeinen Geschäftsbedingungen sind unwirksam, wenn sie den Vertragspartner des Verwenders entgegen den Geboten von Treu und Glauben unangemessen benachteiligen. Eine unangemessene Benachteiligung kann sich auch daraus ergeben, dass die Bestimmung nicht klar und verständlich ist.'
  },
  GREST_1_1_1: {
    kurz: '§ 1 Abs. 1 Nr. 1 GrEStG',
    titel: 'Steuer entsteht mit dem Verpflichtungsgeschäft',
    text: 'Der Grunderwerbsteuer unterliegen ein Kaufvertrag oder ein anderes Rechtsgeschäft, das den Anspruch auf Übereignung eines inländischen Grundstücks begründet. Maßgeblich ist damit bereits der schuldrechtliche Vertrag, nicht erst die Eintragung im Grundbuch.'
  },
  GREST_GEGENLEISTUNG: {
    kurz: '§ 8 Abs. 1, § 9 Abs. 1 Nr. 1 GrEStG',
    titel: 'Bemessungsgrundlage ist die Gegenleistung',
    text: '§ 8 Abs. 1: Die Steuer bemisst sich nach dem Wert der Gegenleistung. — § 9 Abs. 1 Nr. 1: Als Gegenleistung gelten bei einem Kauf der Kaufpreis einschließlich der vom Käufer übernommenen sonstigen Leistungen und der dem Verkäufer vorbehaltenen Nutzungen.'
  },
  USTG_4_9A: {
    kurz: '§ 4 Nr. 9 Buchst. a UStG, § 9 UStG',
    titel: 'Umsatzsteuer beim Grundstücksumsatz',
    text: '§ 4 Nr. 9 Buchst. a: Steuerfrei sind die Umsätze, die unter das Grunderwerbsteuergesetz fallen. — § 9 Abs. 1: Der Unternehmer kann einen Umsatz, der nach § 4 Nr. 9 Buchst. a steuerfrei ist, als steuerpflichtig behandeln, wenn der Umsatz an einen anderen Unternehmer für dessen Unternehmen ausgeführt wird.'
  },
  AO_39: {
    kurz: '§ 39 Abs. 2 Nr. 1 AO',
    titel: 'Wirtschaftliches Eigentum',
    text: 'Übt ein anderer als der Eigentümer die tatsächliche Herrschaft über ein Wirtschaftsgut in der Weise aus, dass er den Eigentümer im Regelfall für die gewöhnliche Nutzungsdauer von der Einwirkung auf das Wirtschaftsgut wirtschaftlich ausschließen kann, so ist ihm das Wirtschaftsgut zuzurechnen.'
  },
  WEG_3: {
    kurz: '§ 1008 BGB, § 3 WEG',
    titel: 'Bruchteils- und Wohnungseigentum',
    text: '§ 1008 BGB: Steht das Eigentum an einer Sache mehreren nach Bruchteilen zu, so gelten die Vorschriften über die Gemeinschaft. — § 3 WEG: Das Miteigentum an einem Grundstück kann durch Vertrag der Miteigentümer in der Weise beschränkt werden, dass jedem der Miteigentümer Sondereigentum eingeräumt wird.'
  }
};

/**
 * Mietkauf-Kategorien.
 *
 *  - `anteilig`        true = Erwerb in Tranchen (Anteilsmietkauf)
 *  - `steuerzeitpunkt` wann die Grunderwerbsteuer entsteht
 *  - `gestaltung`      wie der Vertrag typischerweise aufgebaut ist
 *  - `bank`            was das für die Finanzierung bedeutet
 */
export const MIETKAUF_ARTEN = [
  {
    wert: 'KLASSISCH',
    label: 'Klassischer Mietkauf — Kaufvertrag mit späterem Vollzug',
    anteilig: false,
    steuerzeitpunkt: STEUERZEITPUNKT.VERTRAGSSCHLUSS,
    hinweis:
      'Kaufvertrag wird sofort notariell geschlossen, Übereignung erfolgt erst nach Ablauf der Mietzeit bzw. mit Zahlung des Restkaufpreises. Der Kaufpreis steht ab Tag 1 fest.',
    gestaltung:
      'Ein einziger beurkundeter Vertrag: Kaufpreis fix, Mietzahlung in Nutzungsentgelt (Zinsanteil) und Kaufpreisrate (Tilgungsanteil) aufgeteilt, Auflassungsvormerkung für den Mietkäufer, Restkaufpreis samt Fälligkeit und Finanzierungsvorbehalt geregelt.',
    steuer:
      'Steuerlich: Grunderwerbsteuer entsteht bereits mit dem beurkundeten Kaufvertrag — beim späteren Vollzug fällt KEINE weitere an. Ist sie schon entrichtet, gehört sie nicht mehr in den Finanzbedarf.',
    bank: 'Die Bank finanziert nur den Restkaufpreis; angerechnete Raten sind bereits beglichene Kosten. Beleihungswert bezieht sich auf das ganze Objekt.',
    norm: 'GREST_1_1_1'
  },
  {
    wert: 'OPTION',
    label: 'Optionsmietkauf — Mietvertrag mit Ankaufsrecht',
    anteilig: false,
    steuerzeitpunkt: STEUERZEITPUNKT.OPTIONSAUSUEBUNG,
    hinweis:
      'Der Mieter hat ein Recht, aber keine Pflicht zum Kauf. Gegen eine Optionsprämie wird der Kaufpreis für eine Frist festgeschrieben; angerechnet wird meist nur die Prämie, nicht die laufende Miete.',
    gestaltung:
      'Mietvertrag plus notariell beurkundetes, befristetes Kaufangebot des Verkäufers. Zu regeln: Optionsfrist, Optionsprämie und ihre Anrechnung, Preisanpassung (fix oder indexiert), Vormerkung zur Sicherung des Ankaufsrechts.',
    steuer:
      'Steuerlich: Grunderwerbsteuer entsteht erst mit Ausübung der Option — dann auf den vollen Kaufpreis einschließlich angerechneter Prämie. Vorher fällt keine an.',
    bank: 'Vor Ausübung besteht kein Eigentumsanspruch — eine Beleihung ist praktisch erst mit Optionsausübung möglich.',
    norm: 'GREST_1_1_1'
  },
  {
    wert: 'ANTEILSMIETKAUF',
    label: 'Anteilsmietkauf — Erwerb in Tranchen (Miteigentumsanteile)',
    anteilig: true,
    steuerzeitpunkt: STEUERZEITPUNKT.JE_TRANCHE,
    hinweis:
      'Der Mietkäufer erwirbt schrittweise Miteigentumsanteile, etwa 5–10 % pro Jahr, und zahlt für den noch nicht erworbenen Rest weiter Nutzungsentgelt. Verbreitet bei Genossenschaften und kommunalen Modellen.',
    gestaltung:
      'Rahmenvertrag mit Erwerbsplan (Tranchengröße, Termine, Preisformel) plus je Tranche eine beurkundete Anteilsübertragung. Zu regeln: Nutzungsentgelt für den Restanteil, Verwaltung und Instandhaltung der Bruchteilsgemeinschaft, Vorkaufsrecht, Ausstieg und Rückabwicklung.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt bei JEDER Tranche erneut an — jeweils nur auf die Gegenleistung für den erworbenen Anteil. Den in diesem Vorgang erworbenen Anteil erfassen, den Rest als befreit ausweisen.',
    bank: 'Beleihungsobjekt ist nur der erworbene Bruchteil. Viele Banken verlangen die Mitwirkung des Verkäufers und eine Grundschuld am Gesamtobjekt — vor Einreichung klären.',
    norm: 'WEG_3'
  },
  {
    wert: 'FINANZIERUNGSMIETKAUF',
    label: 'Finanzierungs-/Gewerbemietkauf über eine Mietkaufgesellschaft',
    anteilig: false,
    steuerzeitpunkt: STEUERZEITPUNKT.VERTRAGSSCHLUSS,
    hinweis:
      'Eine Mietkaufgesellschaft oder Bank kauft das Objekt und gibt es im Vollamortisationsmodell weiter. Der Mietkäufer trägt Chancen und Risiken — wirtschaftliches Eigentum liegt bei ihm.',
    gestaltung:
      'Mietkaufvertrag mit fester Laufzeit, Vollamortisation und Restwert von typischerweise 0 €, Eigentumsübergang automatisch mit der letzten Rate. Zu regeln: Zinsanpassung, Sicherheiten, Kündigungs- und Verwertungsklauseln.',
    steuer:
      'Steuerlich: Zurechnung beim Mietkäufer — er bilanziert und schreibt ab, der Zinsanteil ist Aufwand. Die Umsatzsteuer auf den Kaufteil wird sofort in voller Höhe fällig, nicht ratierlich.',
    bank: 'Konkurriert mit der klassischen Bankfinanzierung; Restschuld und Ablösewert der Mietkaufgesellschaft für den Vergleich anfordern.',
    norm: 'AO_39'
  },
  {
    wert: 'GEFOERDERT',
    label: 'Genossenschaftlicher / geförderter Mietkauf (kommunal, WBG)',
    anteilig: true,
    steuerzeitpunkt: STEUERZEITPUNKT.OPTIONSAUSUEBUNG,
    hinweis:
      'Wohnungsbaugesellschaften und Genossenschaften bieten Mietkauf mit Förderung an, häufig mit Belegungsbindung, Einkommensgrenzen und gedeckeltem Kaufpreis.',
    gestaltung:
      'Förder- und Bindungsvereinbarung plus Mietkaufvertrag. Zu regeln: Bindungsfrist, Nachzahlungs- oder Rückforderungsklauseln bei vorzeitigem Verkauf, Genossenschaftsanteile und ihre Anrechnung.',
    steuer:
      'Steuerlich: Grunderwerbsteuer entsteht mit dem Erwerb bzw. der Optionsausübung. Fördermittel mindern die Gegenleistung nur, wenn sie vom Verkäufer und nicht vom Käufer stammen.',
    bank: 'Bindungen und Rückforderungsklauseln in die Bankunterlagen — sie beeinflussen Beleihungswert und Verwertbarkeit.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'RUECKMIETKAUF',
    label: 'Rückmietverkauf mit Rückkaufoption (Sale-and-rent-back)',
    anteilig: false,
    steuerzeitpunkt: STEUERZEITPUNKT.OPTIONSAUSUEBUNG,
    hinweis:
      'Der bisherige Eigentümer verkauft, bleibt als Mieter wohnen und behält ein Rückkaufrecht — meist ein Liquiditätsmodell in einer Notlage.',
    gestaltung:
      'Kaufvertrag plus Mietvertrag plus beurkundetes Rückkaufrecht. Zu regeln: Rückkaufpreis und Frist, Sicherung durch Vormerkung, Wohnrecht. Sittenwidrigkeit prüfen, wenn der Kaufpreis deutlich unter dem Verkehrswert liegt.',
    steuer:
      'Steuerlich: Grunderwerbsteuer fällt ZWEIMAL an — beim Verkauf und beim Rückkauf. Beim Verkauf innerhalb der Zehnjahresfrist droht zusätzlich ein privates Veräußerungsgeschäft, sofern keine Eigennutzung greift.',
    bank: 'Sehr erklärungsbedürftig. Herkunft des ursprünglichen Verkaufs und Verwendung des Erlöses lückenlos dokumentieren.',
    norm: 'GREST_1_1_1'
  },
  {
    wert: 'ERBBAU_MIETKAUF',
    label: 'Mietkauf am Gebäude bei Erbbaurecht am Grundstück',
    anteilig: false,
    steuerzeitpunkt: STEUERZEITPUNKT.VERTRAGSSCHLUSS,
    hinweis:
      'Erworben wird das Gebäude bzw. das Erbbaurecht, das Grundstück bleibt beim Erbbaurechtsgeber. Laufend fällt zusätzlich Erbbauzins an.',
    gestaltung:
      'Mietkaufvertrag über das Erbbaurecht plus Zustimmung des Erbbaurechtsgebers zur Veräußerung und Belastung. Zu regeln: Restlaufzeit, Heimfallregelung, Erbbauzinsanpassung.',
    steuer:
      'Steuerlich: Erbbaurechte stehen Grundstücken gleich, die Grunderwerbsteuer fällt regulär an. Zur Gegenleistung zählt auch der kapitalisierte Erbbauzins.',
    bank: 'Restlaufzeit muss die Darlehenslaufzeit deutlich überschreiten; Zustimmung und Stillhalteerklärung des Erbbaurechtsgebers gehören in die Unterlagen.',
    norm: 'GREST_GEGENLEISTUNG'
  }
];

/** Kategorie-Definition zu einem Schlüssel; undefined bei unbekanntem Schlüssel. */
export function mietkaufArtNachWert(wert) {
  return MIETKAUF_ARTEN.find((a) => a.wert === wert);
}

/** Gesetzestext zu einer Kategorie. */
export function normZuMietkaufArt(wert) {
  const schluessel = mietkaufArtNachWert(wert)?.norm;
  return schluessel ? MIETKAUF_NORMEN[schluessel] : undefined;
}

/**
 * Prüfpunkte für die Akte. `nurArten` leer = gilt für jede Kategorie.
 * `kritisch` = ohne diesen Punkt geht der Vorgang nicht zur Bank.
 */
export const MIETKAUF_PRUEFPUNKTE = [
  {
    wert: 'BEURKUNDUNG',
    label: 'Kaufteil notariell beurkundet (§ 311b BGB)',
    kritisch: true,
    nurArten: [],
    hinweis:
      'Auch ein Vorvertrag, ein Ankaufsrecht oder eine bloße Anrechnungszusage muss beurkundet sein. Ohne Beurkundung ist der Kaufteil nichtig — geheilt wird erst mit Auflassung und Eintragung.',
    norm: 'BGB_311B'
  },
  {
    wert: 'VORMERKUNG',
    label: 'Auflassungsvormerkung zugunsten des Mietkäufers eingetragen',
    kritisch: true,
    nurArten: [],
    hinweis:
      'Ohne Vormerkung sind die angerechneten Zahlungen bei Insolvenz oder Weiterverkauf des Verkäufers ungesichert. Rang in Abteilung II prüfen.',
    norm: 'BGB_883'
  },
  {
    wert: 'ANRECHNUNGSQUOTE',
    label: 'Aufteilung der Rate in Nutzungsentgelt und Kaufpreisrate schriftlich geregelt',
    kritisch: true,
    nurArten: [],
    hinweis:
      'Nur der Kaufpreisanteil mindert den Restkaufpreis. Ohne saubere Aufteilung lässt sich weder der Finanzbedarf noch die steuerliche Behandlung belegen.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'VERFALLKLAUSEL',
    label: 'Verfallklausel bei Scheitern geprüft (§ 307 BGB)',
    kritisch: false,
    nurArten: [],
    hinweis:
      'Klauseln, nach denen alle angerechneten Beträge ersatzlos beim Verkäufer verbleiben, sind in vorformulierten Verträgen regelmäßig unwirksam. Rückabwicklung und Wertersatz sollten geregelt sein.',
    norm: 'BGB_307'
  },
  {
    wert: 'GREST_ENTRICHTET',
    label: 'Grunderwerbsteuer bereits entrichtet — Unbedenklichkeitsbescheinigung liegt vor',
    kritisch: false,
    nurArten: ['KLASSISCH', 'FINANZIERUNGSMIETKAUF', 'ERBBAU_MIETKAUF'],
    hinweis:
      'Beim klassischen Mietkauf entsteht die Steuer schon mit dem Kaufvertrag. Ist sie gezahlt, darf sie nicht erneut in den Finanzbedarf — sonst rechnet die Akte sie doppelt.',
    norm: 'GREST_1_1_1'
  },
  {
    wert: 'TRANCHENPLAN',
    label: 'Erwerbsplan der Tranchen mit Preisformel und Terminen vorhanden',
    kritisch: true,
    nurArten: ['ANTEILSMIETKAUF', 'GEFOERDERT'],
    hinweis:
      'Ohne verbindlichen Plan lässt sich weder die Grunderwerbsteuer je Tranche noch der künftige Kapitalbedarf beziffern. Grundbuch- und Notarkosten fallen bei jeder Tranche erneut an.',
    norm: 'WEG_3'
  },
  {
    wert: 'BRUCHTEIL_BELEIHBAR',
    label: 'Beleihung des Bruchteils mit der Bank geklärt',
    kritisch: true,
    nurArten: ['ANTEILSMIETKAUF'],
    hinweis:
      'Eine Grundschuld nur am Miteigentumsanteil akzeptieren die wenigsten Banken. Meist braucht es die Mitwirkung des Verkäufers und eine Gesamtgrundschuld.',
    norm: 'WEG_3'
  },
  {
    wert: 'UST_OPTION',
    label: 'Umsatzsteuerliche Behandlung geklärt (Option nach § 9 UStG)',
    kritisch: false,
    nurArten: ['FINANZIERUNGSMIETKAUF', 'ERBBAU_MIETKAUF'],
    hinweis:
      'Beim gewerblichen Mietkauf wird die Umsatzsteuer auf den Kaufteil sofort in voller Höhe fällig — das ist ein eigener Liquiditätsbedarf neben dem Kaufpreis.',
    norm: 'USTG_4_9A'
  },
  {
    wert: 'BINDUNGSFRIST',
    label: 'Förder- und Belegungsbindungen samt Rückforderungsklauseln erfasst',
    kritisch: false,
    nurArten: ['GEFOERDERT'],
    hinweis:
      'Bindungen mindern die Verwertbarkeit und damit den Beleihungswert. Rückforderungen bei vorzeitigem Verkauf gehören in die Kalkulation.',
    norm: 'GREST_GEGENLEISTUNG'
  },
  {
    wert: 'VERKEHRSWERT_PLAUSIBEL',
    label: 'Kaufpreis gegen den Verkehrswert plausibilisiert',
    kritisch: false,
    nurArten: ['RUECKMIETKAUF', 'GEFOERDERT'],
    hinweis:
      'Beim Rückmietverkauf ist ein Preis deutlich unter Wert ein Sittenwidrigkeitsrisiko; die Bank verlangt hier regelmäßig ein Gutachten.',
    norm: 'GREST_GEGENLEISTUNG'
  }
];

/** Prüfpunkte, die für diese Kategorie gelten. */
export function pruefpunkteFuerArt(art) {
  return MIETKAUF_PRUEFPUNKTE.filter((p) => !p.nurArten.length || p.nurArten.includes(art));
}

function zahl(wert) {
  const n = Number(wert);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Auswirkung des Mietkaufs auf den Finanzbedarf.
 *
 * @param {string} art                    Kategorie-Schlüssel
 * @param {number} kaufpreisGesamt        voller Kaufpreis laut Vertrag
 * @param {number} bereitsAngerechnet     schon auf den Kaufpreis angerechnete Beträge
 * @param {number} anteilErworben         nur Anteilsmietkauf: erworbener Anteil in %
 * @param {boolean} grestEntrichtet       Grunderwerbsteuer bereits gezahlt?
 * @param {number} regelSatz              regulärer Landessatz in %
 * @param {number} beglicheneKostenIst    aktueller Stand „bereits beglichene Kosten"
 * @param {number} fruehereAnrechnung     was ein früherer Lauf schon eingestellt hat
 */
export function mietkaufAuswirkung({
  art,
  kaufpreisGesamt,
  bereitsAngerechnet = 0,
  anteilErworben,
  grestEntrichtet = false,
  regelSatz = 0,
  beglicheneKostenIst = 0,
  fruehereAnrechnung = 0
} = {}) {
  const definition = mietkaufArtNachWert(art);
  if (!definition) return { fehler: 'Bitte eine Mietkauf-Kategorie wählen.' };

  const kaufpreis = zahl(kaufpreisGesamt);
  if (kaufpreis <= 0) return { fehler: 'Bitte den vollen Kaufpreis laut Vertrag erfassen.' };

  const angerechnet = zahl(bereitsAngerechnet);
  if (angerechnet < 0) return { fehler: 'Angerechnete Beträge können nicht negativ sein.' };
  if (angerechnet > kaufpreis) {
    return { fehler: 'Die angerechneten Beträge übersteigen den Kaufpreis — bitte prüfen.' };
  }

  let anteil = 100;
  if (definition.anteilig) {
    anteil = zahl(anteilErworben);
    if (anteil <= 0 || anteil > 100) {
      return {
        fehler: 'Bitte den in diesem Vorgang erworbenen Anteil zwischen 1 und 100 % angeben.'
      };
    }
  }

  const basis = Math.max(0, zahl(beglicheneKostenIst) - zahl(fruehereAnrechnung));
  const satzNachAnteil = Number(((zahl(regelSatz) * anteil) / 100).toFixed(4));

  // Steuerfeld: bereits entrichtet → 0 € fest; Anteilserwerb → reduzierter Satz;
  // sonst bleibt der reguläre Satz stehen.
  let steuerFeld;
  if (grestEntrichtet) {
    steuerFeld = { unit: 'EURO', worth: 0, angewandterSatz: 0 };
  } else if (definition.anteilig) {
    steuerFeld =
      satzNachAnteil > 0
        ? { unit: 'PROZENT', worth: satzNachAnteil, angewandterSatz: satzNachAnteil }
        : { unit: 'EURO', worth: 0, angewandterSatz: 0 };
  } else {
    steuerFeld = {
      unit: 'PROZENT',
      worth: zahl(regelSatz),
      angewandterSatz: zahl(regelSatz)
    };
  }

  return {
    fehler: null,
    kaufpreisNeu: kaufpreis,
    restkaufpreis: Number((kaufpreis - angerechnet).toFixed(2)),
    anrechnung: angerechnet,
    beglicheneKostenNeu: Number((basis + angerechnet).toFixed(2)),
    anteilErworben: anteil,
    steuerFeld,
    steuerzeitpunkt: definition.steuerzeitpunkt
  };
}

/**
 * Offene Pflicht-Prüfpunkte dieser Kategorie.
 * @param {object} erledigt  Map { punktSchluessel: true }
 */
export function offeneKritischePunkte(art, erledigt = {}) {
  return pruefpunkteFuerArt(art).filter((p) => p.kritisch && !erledigt[p.wert]);
}

/** Kurzfassung für die Plakette in der Aktionsleiste. */
export function mietkaufPlakette(gespeichert) {
  if (!gespeichert?.art) return null;
  const definition = mietkaufArtNachWert(gespeichert.art);
  if (!definition) return null;
  const teile = [definition.label.split(' — ')[0]];
  if (definition.anteilig && gespeichert.anteilErworben) {
    teile.push(`${gespeichert.anteilErworben} % erworben`);
  }
  if (gespeichert.anrechnung > 0) teile.push('Anrechnung erfasst');
  const offen = offeneKritischePunkte(gespeichert.art, gespeichert.pruefpunkte).length;
  if (offen > 0) teile.push(`${offen} Pflichtpunkt${offen === 1 ? '' : 'e'} offen`);
  return teile.join(' · ');
}

/* ── Vertragsentwurf ─────────────────────────────────────────────────────────
   Erzeugt aus den Beraterauswahlen einen strukturierten ENTWURF des
   Mietkaufvertrags. Zwingend zu wissen:
   · Ein Mietkaufvertrag über ein Grundstück ist NUR mit notarieller
     Beurkundung wirksam (§ 311b BGB) — der Entwurf ist eine Arbeits- und
     Besprechungsgrundlage für den Notartermin, nie das fertige Dokument.
   · Rechtstexte gelten erst nach juristischer Freigabe als final
     (Martins Dauerregel) — jeder Entwurf trägt den Vermerk unübersehbar.     */

const eurText = (n) =>
  Number.isFinite(Number(n)) && n !== '' && n !== null
    ? `${Number(n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
    : '____________';

const LUECKE = '____________';

/**
 * @param {object} e Eingaben
 * @param {string} e.art               Kategorie-Schlüssel aus MIETKAUF_ARTEN
 * @param {number} e.kaufpreisGesamt   voller Kaufpreis laut Vertrag
 * @param {number} [e.bereitsAngerechnet]
 * @param {number} [e.anteilErworben]  nur anteilige Modelle, in %
 * @param {boolean} [e.grestEntrichtet]
 * @param {number} [e.monatsrate]      Gesamtrate der Mietphase
 * @param {number} [e.kaufpreisanteilRate]  Kaufpreisanteil der Rate
 * @param {number} [e.laufzeitMonate]
 * @param {{name?:string, anschrift?:string}} [e.verkaeufer]
 * @param {{name?:string, anschrift?:string}[]} [e.kaeufer]
 * @param {string} [e.objektAdresse]
 * @returns {{fehler:string}|{fehler:null, titel:string, vermerk:string,
 *          praeambel:string, paragraphen:{ueberschrift:string, text:string}[],
 *          schluss:string}}
 */
export function mietkaufVertragsEntwurf(e = {}) {
  const definition = mietkaufArtNachWert(e.art);
  if (!definition) return { fehler: 'Bitte zuerst eine Mietkauf-Kategorie wählen.' };
  if (!(Number(e.kaufpreisGesamt) > 0)) {
    return { fehler: 'Bitte den vollen Kaufpreis erfassen — ohne ihn gibt es keinen Entwurf.' };
  }

  const kp = Number(e.kaufpreisGesamt);
  const anger = Number(e.bereitsAngerechnet) || 0;
  const rest = Number((kp - anger).toFixed(2));
  const anteilig = Boolean(definition.anteilig);
  const anteil = Number(e.anteilErworben) || 0;

  const verk = e.verkaeufer?.name?.trim() || LUECKE;
  const verkAn = e.verkaeufer?.anschrift?.trim() || LUECKE;
  const kaeuferListe = (Array.isArray(e.kaeufer) ? e.kaeufer : [])
    .map((k) => [k?.name?.trim(), k?.anschrift?.trim()].filter(Boolean).join(', '))
    .filter(Boolean);
  const kaeuferText = kaeuferListe.length ? kaeuferListe.join(' und ') : LUECKE;
  const objekt = e.objektAdresse?.trim() || LUECKE;

  const paragraphen = [];

  paragraphen.push({
    ueberschrift: '§ 1 Vertragsgegenstand',
    text:
      `Gegenstand dieses Vertrags ist das Objekt ${objekt}, eingetragen im Grundbuch von ${LUECKE}, Blatt ${LUECKE}` +
      (anteilig
        ? `, hiervon zunächst ein Miteigentumsanteil von ${anteil > 0 ? `${anteil} %` : LUECKE} nach Maßgabe des Erwerbsplans in § 4.`
        : '.') +
      ` ${definition.hinweis}`
  });

  paragraphen.push({
    ueberschrift: '§ 2 Kaufpreis und Anrechnung',
    text:
      `Der Gesamtkaufpreis beträgt ${eurText(kp)}. Auf den Kaufpreis werden bereits geleistete Beträge in Höhe von ${eurText(anger)} angerechnet; der verbleibende Restkaufpreis beträgt ${eurText(rest)}. ` +
      `Die laufende Zahlung von ${eurText(e.monatsrate)} monatlich teilt sich auf in ein Nutzungsentgelt von ${eurText(
        e.monatsrate != null && e.kaufpreisanteilRate != null
          ? Number(e.monatsrate) - Number(e.kaufpreisanteilRate)
          : undefined
      )} und eine auf den Kaufpreis anzurechnende Kaufpreisrate von ${eurText(e.kaufpreisanteilRate)}. Die Anrechnung wird jährlich abgerechnet und dem Käufer schriftlich bestätigt.`
  });

  paragraphen.push({
    ueberschrift: '§ 3 Miet- und Nutzungsphase',
    text: `Die Nutzungsphase beginnt am ${LUECKE} und läuft über ${
      Number(e.laufzeitMonate) > 0 ? `${Number(e.laufzeitMonate)} Monate` : LUECKE
    }. Während der Nutzungsphase trägt der Käufer die verbrauchsabhängigen Kosten; Instandhaltungslasten werden wie folgt verteilt: ${LUECKE}. ${definition.gestaltung}`
  });

  if (definition.steuerzeitpunkt === STEUERZEITPUNKT.OPTIONSAUSUEBUNG) {
    paragraphen.push({
      ueberschrift: '§ 4 Ankaufsrecht (Option)',
      text: `Der Verkäufer räumt dem Käufer ein bis zum ${LUECKE} befristetes Ankaufsrecht zum festgeschriebenen Kaufpreis nach § 2 ein. Die Optionsprämie beträgt ${eurText(anger || undefined)} und wird bei Ausübung vollständig auf den Kaufpreis angerechnet; bei Nichtausübung verbleibt sie beim Verkäufer. Das Ankaufsrecht wird durch Vormerkung nach § 883 BGB gesichert.`
    });
  } else if (anteilig) {
    paragraphen.push({
      ueberschrift: '§ 4 Erwerbsplan (Tranchen)',
      text: `Der Käufer erwirbt das Objekt in Tranchen nach folgendem Erwerbsplan: jährlich mindestens ${LUECKE} % Miteigentumsanteil zum anteiligen Kaufpreis nach § 2, erstmals zum ${LUECKE}. Jede Anteilsübertragung bedarf der notariellen Beurkundung; das Nutzungsentgelt reduziert sich mit jeder Tranche entsprechend dem noch nicht erworbenen Anteil. Für die Bruchteilsgemeinschaft gelten §§ 1008 ff. BGB; Verwaltung und Lasten werden im Verhältnis der Anteile getragen.`
    });
  } else {
    paragraphen.push({
      ueberschrift: '§ 4 Eigentumsübergang',
      text: `Die Auflassung erfolgt nach vollständiger Zahlung des Restkaufpreises nach § 2, spätestens zum ${LUECKE}. Besitz, Nutzen und Lasten gehen mit Beginn der Nutzungsphase über; das Eigentum geht mit Eintragung im Grundbuch über.`
    });
  }

  paragraphen.push({
    ueberschrift: '§ 5 Sicherung des Käufers',
    text: 'Zur Sicherung des Übereignungsanspruchs wird zugunsten des Käufers eine Auflassungsvormerkung (§ 883 BGB) im Grundbuch eingetragen. Der Verkäufer verpflichtet sich, das Objekt ohne Zustimmung des Käufers weder zu belasten noch zu veräußern.'
  });

  const grestSatzText =
    e.grestEntrichtet === true
      ? 'Die Grunderwerbsteuer für diesen Erwerb ist bereits entrichtet; eine Unbedenklichkeitsbescheinigung liegt vor.'
      : anteilig
        ? 'Die Grunderwerbsteuer entsteht je Tranche auf die jeweilige Gegenleistung und wird vom Käufer getragen.'
        : `${definition.steuer.replace(/^Steuerlich:\s*/, '')}`;
  paragraphen.push({
    ueberschrift: '§ 6 Steuern und Kosten',
    text: `${grestSatzText} Die Kosten der Beurkundung und des Grundbuchvollzugs trägt ${LUECKE}.`
  });

  paragraphen.push({
    ueberschrift: '§ 7 Scheitern des Vertrags, Rückabwicklung',
    text:
      'Kommt es nicht zum vollständigen Eigentumserwerb, werden die auf den Kaufpreis angerechneten Beträge abzüglich eines angemessenen Nutzungsentgelts erstattet. Ein entschädigungsloser Verfall sämtlicher Kaufpreisraten ist ausgeschlossen (Maßstab § 307 BGB). Die Einzelheiten der Rückabwicklung regeln die Parteien wie folgt: ' +
      LUECKE
  });

  paragraphen.push({
    ueberschrift: '§ 8 Form, Beurkundung, Salvatorische Klausel',
    text: 'Dieser Vertrag bedarf zu seiner Wirksamkeit der notariellen Beurkundung (§ 311b Abs. 1 BGB); bis dahin entfaltet dieser Entwurf keine Bindungswirkung. Sollten einzelne Bestimmungen unwirksam sein, bleibt der Vertrag im Übrigen wirksam.'
  });

  return {
    fehler: null,
    titel: `Mietkaufvertrag — Entwurf (${definition.label.split(' — ')[0]})`,
    vermerk:
      'ENTWURF · Arbeitsgrundlage für den Notartermin — keine Rechtsberatung, juristische Freigabe ausstehend. Wirksam erst mit notarieller Beurkundung (§ 311b BGB).',
    praeambel: `Zwischen ${verk}, ${verkAn} — nachfolgend „Verkäufer" — und ${kaeuferText} — nachfolgend „Käufer" — wird der folgende Mietkaufvertrag geschlossen:`,
    paragraphen,
    schluss:
      'Ort, Datum: ____________          Verkäufer: ____________          Käufer: ____________'
  };
}

/** Entwurf als druckbaren Fließtext (für Druckfenster und Ablage). */
export function vertragAlsText(entwurf) {
  if (!entwurf || entwurf.fehler) return '';
  return [
    entwurf.titel,
    entwurf.vermerk,
    '',
    entwurf.praeambel,
    '',
    ...entwurf.paragraphen.map((p) => `${p.ueberschrift}\n${p.text}`),
    '',
    entwurf.schluss
  ].join('\n\n');
}

/* ── Gestaltungsvarianten (drei nebeneinander) ───────────────────────────────
   Deterministische Standard-Varianten — zugleich der Rückfall der KI-Route
   /api/pro/mietkauf/vertragsvorschlaege, wenn kein Anthropic-Schlüssel
   erreichbar ist. Struktur identisch mit der KI-Antwort.                     */
export const VERTRAGS_VARIANTEN_FALLBACK = [
  {
    titel: 'Käuferfreundlich',
    leitidee:
      'Maximale Absicherung des Mietkäufers: hohe Anrechnungsquote, klare Rückzahlung bei Scheitern, Sonderkündigungsrechte.',
    schwerpunkte: ['Hohe Anrechnung', 'Rücktrittsschutz', 'Sondertilgung'],
    klauseln: [
      {
        ueberschrift: 'Sondertilgungsrecht',
        text: 'Der Käufer ist berechtigt, den Restkaufpreis jederzeit ganz oder teilweise vorzeitig zu tilgen; je Kalenderjahr sind Sonderzahlungen bis ______ € ohne Entschädigung zulässig. Sonderzahlungen mindern den Restkaufpreis taggenau.'
      },
      {
        ueberschrift: 'Rückzahlung bei Scheitern',
        text: 'Kommt der Vertrag nicht zum Vollzug, erstattet der Verkäufer sämtliche auf den Kaufpreis angerechneten Beträge binnen ______ Wochen; einzubehalten ist allein ein marktübliches Nutzungsentgelt von ______ € je Monat der tatsächlichen Nutzung.'
      },
      {
        ueberschrift: 'Sonderkündigungsrecht des Käufers',
        text: 'Bei Arbeitslosigkeit, Berufsunfähigkeit oder Tod eines Käufers können der Käufer bzw. seine Erben den Vertrag mit einer Frist von drei Monaten beenden; § 7 (Rückabwicklung) gilt entsprechend.'
      }
    ]
  },
  {
    titel: 'Ausgewogen',
    leitidee:
      'Faire Risikoteilung zwischen den Parteien: Indexierung, geteilte Instandhaltung, beidseitige Schutzrechte.',
    schwerpunkte: ['Risikoteilung', 'Indexmiete', 'Instandhaltung geteilt'],
    klauseln: [
      {
        ueberschrift: 'Instandhaltungsteilung',
        text: 'Schönheitsreparaturen und Kleininstandhaltung bis ______ € je Einzelfall trägt der Käufer; Dach und Fach sowie Maßnahmen darüber trägt der Verkäufer bis zum Eigentumsübergang.'
      },
      {
        ueberschrift: 'Anpassung des Nutzungsentgelts',
        text: 'Das Nutzungsentgelt ist an den Verbraucherpreisindex gekoppelt; eine Anpassung erfolgt frühestens nach zwölf Monaten und höchstens einmal jährlich. Die Kaufpreisrate bleibt unverändert.'
      },
      {
        ueberschrift: 'Beidseitiger Rücktrittsschutz',
        text: 'Der Rücktritt ist nur nach erfolgloser Nachfristsetzung von ______ Wochen zulässig. Angerechnete Beträge werden nach § 7 erstattet; weitergehende pauschale Vertragsstrafen sind ausgeschlossen.'
      }
    ]
  },
  {
    titel: 'Bank- und verkäuferfest',
    leitidee:
      'Auf Finanzierbarkeit und Verwertungssicherheit gebaut: klare Fälligkeiten, Sicherheiten, Informationsrechte der finanzierenden Bank.',
    schwerpunkte: ['Finanzierbarkeit', 'Sicherheiten', 'Zahlungsdisziplin'],
    klauseln: [
      {
        ueberschrift: 'Finanzierungsmitwirkung',
        text: 'Der Verkäufer wirkt an der Endfinanzierung des Käufers mit, insbesondere durch Rangrücktritt und Löschungsbewilligung Zug um Zug gegen Zahlung des Restkaufpreises sowie durch Belastungsvollmacht für die finanzierende Bank.'
      },
      {
        ueberschrift: 'Verzugsfolgen',
        text: 'Gerät der Käufer mit mehr als zwei Kaufpreisraten in Verzug, ruht die Anrechnung; ab der dritten offenen Rate ist der Verkäufer nach Nachfristsetzung zum Rücktritt berechtigt. § 7 (Rückabwicklung) bleibt unberührt.'
      },
      {
        ueberschrift: 'Informations- und Nachweispflichten',
        text: 'Der Käufer weist auf Verlangen einmal jährlich seine Bonität in geeigneter Form nach; der Verkäufer erteilt der finanzierenden Bank Auskunft über den Stand der Anrechnung.'
      }
    ]
  }
];

/**
 * Mischt eine Gestaltungsvariante in den Basisentwurf: Die geprüften §§ 1–8
 * bleiben unangetastet, die Klauseln der Variante werden als eigener
 * Paragraph „Besondere Vereinbarungen" angehängt.
 */
export function vertragMitVariante(entwurf, variante) {
  if (!entwurf || entwurf.fehler || !variante) return entwurf;
  const nummer = entwurf.paragraphen.length + 1;
  return {
    ...entwurf,
    titel: `${entwurf.titel} · Gestaltung: ${variante.titel}`,
    paragraphen: [
      ...entwurf.paragraphen,
      {
        ueberschrift: `§ ${nummer} Besondere Vereinbarungen — ${variante.titel}`,
        text: (Array.isArray(variante.klauseln) ? variante.klauseln : [])
          .map((k, i) => `${nummer}.${i + 1} ${k.ueberschrift}: ${k.text}`)
          .join(' ')
      }
    ]
  };
}
