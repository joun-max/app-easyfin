// ─────────────────────────────────────────────────────────────────────────────
// Baujahr & Ausstattung der Bestandsimmobilien — Schätzlogik (REIN).
//
// Martin 30.09.2026: „baujahr und ausstattung aller zusatzimmobilien immer
// ausfüllen, wenn man das baujahr nicht weis, dass ein geschätztes baujahr
// daneben angeben, unter dem baujahr den Button geschätztes Baujahr, bzw.
// ermittelt anhand von". Freigegebene Logik (Chat 30.09.): Stufen in fester
// Reihenfolge, jede liefert eine Spanne mit Quelle; übernommen wird die Mitte
// der engsten (geschnittenen) Spanne. Ein später erfasster Beleg überschreibt
// die Schätzung.
//
// Ablage:
//   Klassik  households.<h>.financialSituation.existingImmobilienCapture
//            .existingImmobilien.<i>.immobilie.typ.building.constructionYear
//            / .furnishing  → die ZAHL bzw. der Enum-Wert (EP2 braucht ihn)
//   Pro      proAnalyse.objektZusatz.<i>.baujahrSchaetzung / .ausstattungSchaetzung
//            → { wert, von, bis, methode, quelle, begruendung, ts }
//            plus die Eingaben der Stufen (afaSatz, kfwProgramm, kfwJahr,
//            erstbezugJahr, marktdatenBaujahr, marktdatenQuelle,
//            vermittlerBaujahr, vermittlerToleranz, vermittlerBegruendung,
//            vergleichsmieteQm).
// „Geschätzt" heißt: Schätzung vorhanden UND der Klassik-Wert ist genau der
// geschätzte Wert. Steht dort etwas anderes, gilt der Klassik-Wert als Beleg.
//
// Alias-frei, damit `node` die Logik in Assertions laden kann.
// ─────────────────────────────────────────────────────────────────────────────

export const AUSSTATTUNG_OPTIONEN = [
  { wert: 'EINFACH', label: 'einfach' },
  { wert: 'MITTEL', label: 'mittel' },
  { wert: 'GEHOBEN', label: 'gehoben' },
  { wert: 'STARK_GEHOBEN', label: 'stark gehoben' }
];

export const AFA_OPTIONEN = [
  { wert: '2', label: '2 % linear (fertiggestellt 1925–2022)' },
  { wert: '2.5', label: '2,5 % linear (fertiggestellt vor 1925)' },
  { wert: '3', label: '3 % linear (fertiggestellt ab 2023)' },
  { wert: '5', label: '5 % degressiv, § 7 Abs. 5a EStG (Baubeginn ab 10/2023)' },
  { wert: '7b', label: 'Sonder-AfA § 7b EStG (Neubau ab 2018)' }
];

export const KFW_OPTIONEN = [
  { wert: 'sanierung', label: 'Sanierung (z. B. 151/152, 261/262, BEG EM)' },
  { wert: 'neubau', label: 'Neubau (z. B. 153, 297/298, 261 Neubau-Zweig)' }
];

/** Objektarten ohne Gebäude — Baujahr und Ausstattung entfallen. */
const OHNE_GEBAEUDE = new Set(['BAUGRUNDSTUECK', 'GRUNDSTUECK', 'UNBEBAUTES_GRUNDSTUECK']);

/** Untergrenze einer offenen Spanne „vor 1925" (Altbaubestand). */
const ALTBAU_UNTERGRENZE = 1850;

const zahl = (w) => {
  if (w === null || w === undefined || w === '') return null;
  const n = Number(String(w).replace(',', '.'));

  return Number.isFinite(n) ? n : null;
};

const jahr = (w) => {
  const n = zahl(w);

  return n !== null && n >= 1000 && n <= 2200 ? Math.round(n) : null;
};

const spanne = (von, bis) => ({ von: Math.min(von, bis), bis: Math.max(von, bis) });

const aktuellesJahr = (heute) => (heute instanceof Date ? heute : new Date()).getFullYear();

const gebaeude = (item) => item?.immobilie?.typ?.building ?? {};

/** Hat das Objekt überhaupt ein Gebäude? */
export function hatGebaeude(item) {
  const typ = String(item?.immobilie?.typ?.['@type'] ?? '').toUpperCase();

  return !OHNE_GEBAEUDE.has(typ);
}

// ── Baujahr ─────────────────────────────────────────────────────────────────

/**
 * Alle Stufen der Baujahr-Ermittlung für ein Bestandsobjekt.
 * Jede Stufe: { schluessel, label, verfuegbar, von, bis, quelle, hinweis }.
 * `verfuegbar=false` heißt: keine Angabe erfasst (die Oberfläche bietet dort
 * die Eingabe an).
 *
 * @param {object} item     Eintrag aus existingImmobilien
 * @param {object} zusatz   proAnalyse.objektZusatz[i]
 * @param {{heute?: Date}} [opts]
 */
export function baujahrStufen(item, zusatz = {}, opts = {}) {
  const z = zusatz ?? {};
  const jetzt = aktuellesJahr(opts.heute);
  const b = gebaeude(item);
  const stufen = [];

  // 1. Beleg
  const klassik = jahr(b.constructionYear);
  const belegt = klassik !== null && !istSchaetzungAktiv(klassik, z.baujahrSchaetzung);
  stufen.push({
    schluessel: 'beleg',
    label: 'Beleg (Kaufvertrag, Exposé, Energieausweis, Gutachten)',
    verfuegbar: belegt,
    ...(belegt ? spanne(klassik, klassik) : {}),
    quelle: belegt ? 'erfasstes Baujahr' : '',
    hinweis: belegt ? '' : 'kein belegtes Baujahr erfasst'
  });

  // 2. Steuererklärung — AfA-Satz der Anlage V
  const afa = String(z.afaSatz ?? '');
  const afaSpanne = {
    2: spanne(1925, 2022),
    2.5: spanne(ALTBAU_UNTERGRENZE, 1924),
    3: spanne(2023, jetzt),
    5: spanne(2023, jetzt),
    '7b': spanne(2018, jetzt)
  }[afa === '7b' ? '7b' : zahl(afa)];
  stufen.push({
    schluessel: 'afa',
    label: 'Steuererklärung (Anlage V, AfA-Satz)',
    verfuegbar: Boolean(afaSpanne),
    ...(afaSpanne ?? {}),
    quelle: afaSpanne ? `AfA ${AFA_OPTIONEN.find((o) => o.wert === afa)?.label ?? afa}` : '',
    hinweis: afaSpanne ? '' : 'AfA-Satz aus der Anlage V eintragen'
  });

  // 3. Finanzierungsindizien — KfW-Programm und Erstbezug
  const kfwJahr = jahr(z.kfwJahr);
  let kfw = null;
  if (z.kfwProgramm === 'neubau' && kfwJahr) {
    kfw = { ...spanne(kfwJahr - 1, kfwJahr + 2), quelle: `KfW-Neubauförderung ${kfwJahr}` };
  } else if (z.kfwProgramm === 'sanierung' && kfwJahr) {
    // Sanierungsprogramme setzen einen Bauantrag mindestens 5 Jahre vor dem
    // Antrag voraus → Altbau; die Untergrenze bleibt offen.
    kfw = {
      ...spanne(ALTBAU_UNTERGRENZE, kfwJahr - 5),
      quelle: `KfW-Sanierungsförderung ${kfwJahr} (Gebäude mind. 5 Jahre alt)`
    };
  }
  const erstbezug = jahr(z.erstbezugJahr);
  if (erstbezug) {
    kfw = { ...spanne(erstbezug - 1, erstbezug), quelle: `Erstbezug ${erstbezug}` };
  }
  const modJahr = jahr(b.modernizationCapture?.year);
  if (!kfw && modJahr) {
    kfw = {
      ...spanne(ALTBAU_UNTERGRENZE, modJahr - 1),
      quelle: `Modernisierung ${modJahr} erfasst (Gebäude älter)`
    };
  }
  stufen.push({
    schluessel: 'finanzierung',
    label: 'Finanzierungsindizien (KfW, Erstbezug, Modernisierung)',
    verfuegbar: Boolean(kfw),
    ...(kfw ?? {}),
    quelle: kfw?.quelle ?? '',
    hinweis: kfw ? '' : 'KfW-Programm/-Jahr oder Erstbezugsjahr eintragen'
  });

  // 4. Marktdaten (z. B. Europace-Objektwertabfrage)
  const markt = jahr(z.marktdatenBaujahr);
  stufen.push({
    schluessel: 'marktdaten',
    label: 'Marktdaten (Objektwertabfrage)',
    verfuegbar: Boolean(markt),
    ...(markt ? spanne(markt, markt) : {}),
    quelle: markt ? z.marktdatenQuelle || 'Marktdatenabfrage' : '',
    hinweis: markt ? '' : 'Baujahr aus der Marktdatenabfrage eintragen'
  });

  // 5. Vermittler-Schätzung — nur mit Begründung
  const verm = jahr(z.vermittlerBaujahr);
  const begruendung = String(z.vermittlerBegruendung ?? '').trim();
  const toleranz = Math.max(0, zahl(z.vermittlerToleranz) ?? 5);
  const vermOk = Boolean(verm && begruendung);
  stufen.push({
    schluessel: 'vermittler',
    label: 'Vermittler-Schätzung',
    verfuegbar: vermOk,
    ...(vermOk ? spanne(verm - toleranz, verm + toleranz) : {}),
    quelle: vermOk ? `Vermittler: ${begruendung}` : '',
    hinweis: verm && !begruendung ? 'Begründung ist Pflicht' : 'Jahr und Begründung eintragen'
  });

  return stufen;
}

/**
 * Vorschlag aus den Stufen: Ein Beleg gewinnt immer. Sonst werden die
 * verfügbaren Spannen geschnitten; ist der Schnitt leer, gilt die engste
 * Spanne. Wert = Mitte (gerundet).
 *
 * @returns {null|{wert,von,bis,methode,quelle}}
 */
export function baujahrVorschlag(stufen) {
  const da = (stufen ?? []).filter((s) => s.verfuegbar);
  if (!da.length) return null;
  const beleg = da.find((s) => s.schluessel === 'beleg');
  if (beleg) {
    return {
      wert: beleg.von,
      von: beleg.von,
      bis: beleg.bis,
      methode: 'beleg',
      quelle: beleg.quelle
    };
  }
  const von = Math.max(...da.map((s) => s.von));
  const bis = Math.min(...da.map((s) => s.bis));
  if (von <= bis) {
    return {
      wert: Math.round((von + bis) / 2),
      von,
      bis,
      methode: da.map((s) => s.schluessel).join('+'),
      quelle: da.map((s) => s.quelle).join('; ')
    };
  }
  const engste = [...da].sort((a, b) => a.bis - a.von - (b.bis - b.von))[0];

  return {
    wert: Math.round((engste.von + engste.bis) / 2),
    von: engste.von,
    bis: engste.bis,
    methode: engste.schluessel,
    quelle: `${engste.quelle} (Angaben widersprechen sich — engste Spanne gewählt)`
  };
}

/** Eine Stufe als eigenen Vorschlag (Knopf „übernehmen" je Zeile). */
export function stufeAlsVorschlag(stufe) {
  if (!stufe?.verfuegbar) return null;

  return {
    wert: Math.round((stufe.von + stufe.bis) / 2),
    von: stufe.von,
    bis: stufe.bis,
    methode: stufe.schluessel,
    quelle: stufe.quelle
  };
}

function istSchaetzungAktiv(klassikWert, schaetzung) {
  if (!schaetzung || typeof schaetzung !== 'object') return false;

  return String(schaetzung.wert ?? '') === String(klassikWert ?? '') && klassikWert !== null;
}

/**
 * Status des Baujahrs: 'entfaellt' | 'belegt' | 'geschaetzt' | 'fehlt'.
 */
export function baujahrStatus(item, zusatz = {}) {
  if (!hatGebaeude(item)) return 'entfaellt';
  const klassik = jahr(gebaeude(item).constructionYear);
  if (klassik === null) return 'fehlt';

  return istSchaetzungAktiv(klassik, zusatz?.baujahrSchaetzung) ? 'geschaetzt' : 'belegt';
}

/**
 * Darf eine Schätzung in das Klassik-Feld geschrieben werden? Nur, wenn dort
 * noch nichts steht oder der Wert selbst eine Schätzung ist — ein Beleg
 * (von Hand erfasster Wert) wird NIE überschrieben (Martin 30.09.2026: der
 * Schätzwert darf echte Werte nicht verdrängen).
 *
 * @param {'entfaellt'|'belegt'|'geschaetzt'|'fehlt'} status  baujahrStatus / ausstattungStatus
 */
export function schaetzungUebernehmbar(status) {
  return status === 'fehlt' || status === 'geschaetzt';
}

/** Kurztext für den gelben Chip, z. B. „geschätzt · 1965 ±10". */
export function baujahrChip(schaetzung) {
  if (!schaetzung) return '';
  const w = jahr(schaetzung.wert);
  if (w === null) return '';
  const von = jahr(schaetzung.von) ?? w;
  const bis = jahr(schaetzung.bis) ?? w;
  const pm = Math.max(w - von, bis - w);

  return pm > 0 ? `geschätzt · ${w} ±${pm}` : `geschätzt · ${w}`;
}

// ── Ausstattung ─────────────────────────────────────────────────────────────

const ausstattungLabel = (w) => AUSSTATTUNG_OPTIONEN.find((o) => o.wert === w)?.label ?? w;

/**
 * Stufen der Ausstattungs-Ableitung. Das Baujahr (belegt ODER geschätzt)
 * fließt ein. Reihenfolge = Priorität; `ausstattungVorschlag` nimmt die
 * erste verfügbare Stufe.
 */
export function ausstattungStufen(item, zusatz = {}, opts = {}) {
  const z = zusatz ?? {};
  const jetzt = aktuellesJahr(opts.heute);
  const b = gebaeude(item);
  const stufen = [];

  const klassik = b.furnishing || null;
  const belegt = Boolean(klassik) && !istAusstattungGeschaetzt(klassik, z.ausstattungSchaetzung);
  stufen.push({
    schluessel: 'beleg',
    label: 'Beleg (Exposé, Gutachten, Baubeschreibung)',
    verfuegbar: belegt,
    wert: belegt ? klassik : null,
    quelle: belegt ? 'erfasste Ausstattung' : '',
    hinweis: belegt ? '' : 'keine belegte Ausstattung erfasst'
  });

  const bj = jahr(b.constructionYear);
  const neubau = bj !== null && bj >= 2015;
  stufen.push({
    schluessel: 'neubau',
    label: 'Neubau (Baujahr ab 2015)',
    verfuegbar: neubau,
    wert: neubau ? 'GEHOBEN' : null,
    quelle: neubau ? `Baujahr ${bj}` : '',
    hinweis: neubau ? '' : 'Baujahr vor 2015 oder unbekannt'
  });

  const mod = b.modernizationCapture ?? {};
  const modJahr = jahr(mod.year);
  const modHoch = mod.grade === 'HOCH' && modJahr !== null && modJahr >= jetzt - 15;
  const kfwSan = z.kfwProgramm === 'sanierung' && jahr(z.kfwJahr) !== null;
  const modVerfuegbar = modHoch || kfwSan;
  stufen.push({
    schluessel: 'modernisierung',
    label: 'Umfassende/energetische Modernisierung',
    verfuegbar: modVerfuegbar,
    wert: modVerfuegbar ? 'GEHOBEN' : null,
    quelle: modHoch
      ? `Modernisierung ${modJahr}, Grad hoch`
      : kfwSan
        ? `KfW-Sanierung ${jahr(z.kfwJahr)}`
        : '',
    hinweis: modVerfuegbar ? '' : 'keine umfassende Modernisierung erfasst'
  });

  const reside = b.use?.reside ?? {};
  const miete = zahl(reside.typeOfUse?.rentalIncomeNetColdMonthly);
  const flaeche = zahl(reside.totalArea);
  const vergleich = zahl(z.vergleichsmieteQm);
  let mietWert = null;
  let mietQuelle = '';
  if (miete && flaeche && vergleich) {
    const qm = miete / flaeche;
    const verhaeltnis = qm / vergleich;
    if (verhaeltnis >= 1.2) mietWert = 'GEHOBEN';
    else if (verhaeltnis <= 0.8) mietWert = 'EINFACH';
    else mietWert = 'MITTEL';
    mietQuelle = `Miete ${qm.toFixed(2).replace('.', ',')} €/m² vs. Vergleich ${vergleich
      .toFixed(2)
      .replace('.', ',')} €/m²`;
  }
  stufen.push({
    schluessel: 'miete',
    label: 'Mietniveau im Vergleich zur örtlichen Miete',
    verfuegbar: Boolean(mietWert),
    wert: mietWert,
    quelle: mietQuelle,
    hinweis: mietWert ? '' : 'Vergleichsmiete €/m² eintragen (Miete und Fläche nötig)'
  });

  const altbau = bj !== null && bj < 1950 && !modJahr && !kfwSan;
  stufen.push({
    schluessel: 'altbau',
    label: 'Altbau ohne Modernisierung',
    verfuegbar: altbau,
    wert: altbau ? 'EINFACH' : null,
    quelle: altbau ? `Baujahr ${bj}, keine Modernisierung erfasst` : '',
    hinweis: altbau ? '' : 'kein unmodernisierter Altbau'
  });

  stufen.push({
    schluessel: 'standard',
    label: 'Standardannahme',
    verfuegbar: true,
    wert: 'MITTEL',
    quelle: 'keine Belege — Standardannahme „mittel"',
    hinweis: ''
  });

  return stufen;
}

export function ausstattungVorschlag(stufen) {
  const s = (stufen ?? []).find((x) => x.verfuegbar);
  if (!s) return null;

  return { wert: s.wert, methode: s.schluessel, quelle: s.quelle };
}

function istAusstattungGeschaetzt(klassik, schaetzung) {
  if (!schaetzung || typeof schaetzung !== 'object') return false;

  return Boolean(klassik) && schaetzung.wert === klassik;
}

export function ausstattungStatus(item, zusatz = {}) {
  if (!hatGebaeude(item)) return 'entfaellt';
  const klassik = gebaeude(item).furnishing || null;
  if (!klassik) return 'fehlt';

  return istAusstattungGeschaetzt(klassik, zusatz?.ausstattungSchaetzung) ? 'geschaetzt' : 'belegt';
}

export function ausstattungChip(schaetzung) {
  if (!schaetzung?.wert) return '';

  return `geschätzt · ${ausstattungLabel(schaetzung.wert)}`;
}

// ── Vollständigkeit ─────────────────────────────────────────────────────────

const objektName = (item, i) => {
  const a = item?.immobilie?.address ?? {};
  const adr = [a.street, a.houseNo].filter(Boolean).join(' ');

  return `Obj. ${i + 1}${adr ? ` (${adr})` : ''}`;
};

/**
 * Bereich „Bestandsimmobilien — Baujahr & Ausstattung" für die
 * Vollständigkeitsanalyse. Geschätzte Werte zählen als befüllt, stehen aber
 * in `geschaetzt` (gelb, „bitte bestätigen"). Ohne Bestandsobjekte mit
 * Gebäude: null (der Bereich erscheint nicht).
 */
export function bestandsobjekteStatus(applicantData, haushaltIndex = 0) {
  const liste =
    applicantData?.households?.[haushaltIndex]?.financialSituation?.existingImmobilienCapture
      ?.existingImmobilien;
  if (!Array.isArray(liste) || !liste.length) return null;
  const zusaetze = applicantData?.proAnalyse?.objektZusatz ?? [];
  let gesamt = 0;
  let gefuellt = 0;
  const fehlt = [];
  const geschaetzt = [];
  liste.forEach((item, i) => {
    const z = zusaetze?.[i] ?? {};
    for (const [label, status] of [
      ['Baujahr', baujahrStatus(item, z)],
      ['Ausstattung', ausstattungStatus(item, z)]
    ]) {
      if (status === 'entfaellt') continue;
      gesamt += 1;
      if (status === 'fehlt') fehlt.push(`${objektName(item, i)}: ${label}`);
      else gefuellt += 1;
      if (status === 'geschaetzt') geschaetzt.push(`${objektName(item, i)}: ${label}`);
    }
  });
  if (!gesamt) return null;

  return {
    prozent: Math.round((gefuellt / gesamt) * 100),
    fehlt,
    geschaetzt
  };
}

/** Datensatz einer übernommenen Schätzung (mit Zeitstempel). */
export function schaetzungDatensatz(vorschlag, { begruendung = '', heute } = {}) {
  const d = heute instanceof Date ? heute : new Date();

  return {
    ...vorschlag,
    begruendung,
    ts: d.toISOString()
  };
}
