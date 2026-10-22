// ─────────────────────────────────────────────────────────────────────────────
// Unterhaltsverpflichtungen · REGULÄRE FRIST (rein — ohne React, ohne Importe,
// damit Browser, Lebensphasenplanung und scripts/unterhaltFristAssertions.mjs
// dieselbe Datei laden).
//
// Martin 30.09.2026 (verbatim): „beim Unterhalt immer die reguläre Frist
// berechnen für den Unterhalt, ist für die Lebensphasenplanung wichtig".
//
// ── REGELN (Planannahmen, keine Rechtsberatung) ─────────────────────────────
//   Kindesunterhalt      minderjährig bis zum 18. Geburtstag (§§ 1601 ff.,
//                        1612a BGB), danach Volljährigenunterhalt bis zum
//                        Abschluss der Erstausbildung (§ 1610 Abs. 2 BGB).
//                        Planannahme „reguläres Ende" = 25. Geburtstag (analog
//                        Kindergeldgrenze § 32 Abs. 4 EStG). Der 18. Geburtstag
//                        wird als STUFE ausgewiesen (Neuberechnung, beide
//                        Eltern barunterhaltspflichtig).
//   Betreuungsunterhalt  mindestens bis zum 3. Geburtstag des Kindes (§ 1570
//                        BGB, nicht verheiratete Eltern § 1615l BGB),
//                        Verlängerung nach Billigkeit → Planannahme
//                        3. Geburtstag, mit Hinweis.
//   Trennungsunterhalt   endet mit Rechtskraft der Scheidung (§ 1361 BGB) —
//                        kein berechenbares Datum, Hinweis.
//   Nachehelicher U.     Befristung/Herabsetzung nach § 1578b BGB nur über
//                        Titel/Vereinbarung → nur manuelle Frist, Hinweis.
//   Ehegattenunterhalt   (Bestandswert ohne Unterscheidung) wie Trennungs- bzw.
//                        nachehelicher Unterhalt: keine automatische Frist.
//   Eltern-/Sonstiger    keine gesetzliche Regelfrist.
//
// ── VORRANG ─────────────────────────────────────────────────────────────────
// Ein erfasstes „Befristet bis" (Feld `bis`) gilt IMMER und wird nie
// überschrieben. Die Berechnung schreibt nichts — sie liefert einen
// abgeleiteten Wert für die Anzeige und die Lebensphasenplanung.
// Ein Frist-Datum ist INKLUSIVE: die Zahlung läuft bis einschließlich diesem
// Tag und entfällt ab dem Folgetag.
//
// ── GEBURTSDATUM: NIE RATEN ─────────────────────────────────────────────────
// Verwendet wird es nur, wenn es wörtlich vorliegt:
//   (a) im Empfängertext MIT Kennzeichen („geb. 26.07.2013", „geboren am …",
//       „Geburtsdatum …", „* 26.07.2013") — nur beim Kindesunterhalt, denn nur
//       dort ist der Empfänger das Kind selbst;
//   (b) aus der Kinderliste des Falls (households.0.childCapture.children),
//       wenn der Name GENAU EINES Kindes vollständig im Empfängertext steht.
// Mehrere verschiedene Daten im Text oder ein Widerspruch zwischen (a) und (b)
// → keine Berechnung, Hinweis.
// ─────────────────────────────────────────────────────────────────────────────

export const UNTERHALT_ART = {
  KIND: 'kindesunterhalt',
  BETREUUNG: 'betreuungsunterhalt',
  TRENNUNG: 'trennungsunterhalt',
  NACHEHELICH: 'nachehelicher_unterhalt',
  EHEGATTE: 'ehegattenunterhalt',
  ELTERN: 'elternunterhalt',
  SONSTIG: 'sonstig'
};

export const UNTERHALT_ART_LABEL = {
  kindesunterhalt: 'Kindesunterhalt',
  betreuungsunterhalt: 'Betreuungsunterhalt',
  trennungsunterhalt: 'Trennungsunterhalt',
  nachehelicher_unterhalt: 'Nachehelicher Unterhalt',
  ehegattenunterhalt: 'Ehegattenunterhalt',
  elternunterhalt: 'Elternunterhalt',
  sonstig: 'Sonstige Unterhaltspflicht'
};

/** Planannahmen (Lebensjahr, mit dessen Geburtstag die Frist endet). */
export const UNTERHALT_PLAN = {
  kindRegulaerBisAlter: 25,
  kindVolljaehrigAlter: 18,
  betreuungBisAlter: 3
};

const ERKLAERUNG = {
  kindesunterhalt:
    'Kindesunterhalt: minderjährig bis zum 18. Geburtstag (§§ 1601 ff., 1612a BGB), danach bis ' +
    'zum Abschluss der Erstausbildung (§ 1610 Abs. 2 BGB). Planannahme: Ende mit dem ' +
    '25. Geburtstag (analog Kindergeldgrenze § 32 Abs. 4 EStG). Ab Volljährigkeit wird der ' +
    'Unterhalt oft neu berechnet, beide Eltern haften anteilig.',
  betreuungsunterhalt:
    'Betreuungsunterhalt besteht mindestens bis zum 3. Geburtstag des Kindes (§ 1570 BGB, bei ' +
    'nicht verheirateten Eltern § 1615l BGB); eine Verlängerung nach Billigkeit ist möglich. ' +
    'Planannahme: Ende mit dem 3. Geburtstag.',
  trennungsunterhalt:
    'Trennungsunterhalt endet mit der Rechtskraft der Scheidung (§ 1361 BGB). Ein Datum lässt ' +
    'sich nicht vorab berechnen — ohne „Befristet bis" läuft die Zahlung in der Planung ' +
    'unbefristet.',
  nachehelicher_unterhalt:
    'Nachehelicher Unterhalt kann nach § 1578b BGB befristet oder herabgesetzt werden — ' +
    'maßgeblich ist der Titel oder die Vereinbarung. Frist bitte von Hand in „Befristet bis" ' +
    'eintragen; ohne Eintrag gilt er in der Planung unbefristet.',
  ehegattenunterhalt:
    'Ehegattenunterhalt: Trennungsunterhalt endet mit der Rechtskraft der Scheidung (§ 1361 BGB), ' +
    'nachehelicher Unterhalt ist nur über Titel oder Vereinbarung befristet (§ 1578b BGB). Keine ' +
    'automatische Frist — Art präzisieren oder „Befristet bis" eintragen.',
  ohneRegel:
    'Für diese Unterhaltsart gibt es keine gesetzliche Regelfrist. Ohne „Befristet bis" läuft ' +
    'die Zahlung in der Planung unbefristet.'
};

// ── Datumshelfer (Kalendertage als 'YYYY-MM-DD', Zeitzone Europe/Berlin) ─────

const zwei = (n) => String(n).padStart(2, '0');

function gueltigerTag(jahr, monat, tag) {
  if (!(jahr >= 1000 && jahr <= 2200 && monat >= 1 && monat <= 12 && tag >= 1)) return '';
  const letzter = new Date(jahr, monat, 0).getDate();
  if (tag > letzter) return '';

  return `${jahr}-${zwei(monat)}-${zwei(tag)}`;
}

/** Date → Kalendertag in Europe/Berlin (unabhängig von der Rechner-Zeitzone). */
function berlinerTag(d) {
  try {
    const teile = new Intl.DateTimeFormat('de-DE', {
      timeZone: 'Europe/Berlin',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(d);
    const wert = (typ) => Number(teile.find((t) => t.type === typ)?.value);

    return gueltigerTag(wert('year'), wert('month'), wert('day'));
  } catch (_e) {
    return gueltigerTag(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }
}

/**
 * Beliebige Datumsangabe → 'YYYY-MM-DD' (oder ''). Zeitstempel mit Zone
 * (z. B. Mongo-Geburtsdatum „2013-07-25T22:00:00.000Z") werden als Berliner
 * Kalendertag gelesen — sonst läge der Geburtstag einen Tag zu früh.
 */
export function kalenderTag(v) {
  if (v === null || v === undefined || v === '') return '';
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? '' : berlinerTag(v);
  const s = String(v).trim();
  const de = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (de) return gueltigerTag(Number(de[3]), Number(de[2]), Number(de[1]));
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(.*))?$/);
  if (!iso) return '';
  if (iso[4] && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso[4])) {
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) return berlinerTag(d);
  }

  return gueltigerTag(Number(iso[1]), Number(iso[2]), Number(iso[3]));
}

/** 'YYYY-MM-DD' → 'TT.MM.JJJJ' (oder ''). */
export function deDatum(v) {
  const t = kalenderTag(v);
  if (!t) return '';
  const [j, m, d] = t.split('-');

  return `${d}.${m}.${j}`;
}

/**
 * Jahrestag: Geburtstag + n Jahre. Ein 29.02. fällt in Nicht-Schaltjahren auf
 * den 28.02. (dieselbe Klemmregel wie plusMonate der Lebensphasenplanung).
 */
export function plusJahreTag(v, jahre) {
  const t = kalenderTag(v);
  if (!t) return '';
  const [j, m, d] = t.split('-').map(Number);
  const ziel = j + Number(jahre || 0);
  const letzter = new Date(ziel, m, 0).getDate();

  return gueltigerTag(ziel, m, Math.min(d, letzter));
}

// ── Geburtsdatum ermitteln ──────────────────────────────────────────────────

// Kennzeichen vor dem Datum: „geb.", „geboren (am)", „Geburtsdatum", „Geb.-Datum", „*".
const GEB_MUSTER =
  /(?:\bgeb(?:oren|urtsdatum|\.\s*-?\s*datum|-datum)?\.?\s*:?\s*(?:am\s+)?|\*\s*)(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})/gi;

/**
 * Geburtsdaten, die WÖRTLICH mit Kennzeichen im Text stehen.
 * @returns {string[]} eindeutige Kalendertage in Textreihenfolge
 */
export function geburtsdatenAusText(text) {
  const s = String(text ?? '');
  const tage = [];
  for (const m of s.matchAll(GEB_MUSTER)) {
    const t = gueltigerTag(Number(m[3]), Number(m[2]), Number(m[1]));
    if (t && !tage.includes(t)) tage.push(t);
  }

  return tage;
}

const normiert = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

const woerter = (s) =>
  normiert(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/**
 * Kinder der Kinderliste, deren vollständiger Name (alle Namensteile ab zwei
 * Zeichen) als ganze Wörter im Empfängertext steht. Platzhalternamen
 * („Kind 1" aus kinderVollListe) zählen nicht.
 */
export function kinderImEmpfaenger(empfaenger, kinder) {
  const text = new Set(woerter(empfaenger));
  if (!text.size) return [];

  return (Array.isArray(kinder) ? kinder : []).filter((k) => {
    const name = String(k?.name ?? '').trim();
    if (!name || /^kind\s*\d+$/i.test(name)) return false;
    const teile = woerter(name).filter((w) => w.length >= 2);

    return teile.length > 0 && teile.every((w) => text.has(w));
  });
}

const kindGeburt = (k) =>
  kalenderTag(k?.geb ?? k?.dob ?? k?.dateOfBirth ?? k?.birthDate ?? k?.geburtsdatum ?? '');

/**
 * Geburtsdatum des Kindes, auf das sich eine Unterhaltsposition bezieht.
 *
 * @param {object} eintrag   Unterhaltsposition ({ empfaenger, art, … })
 * @param {Array}  kinder    Kinderliste des Falls ({ name, geb | dob })
 * @param {{mitText?:boolean}} [opt] Text-Datum zulassen (nur Kindesunterhalt)
 * @returns {{iso:string, quelle:string, hinweis:string}}
 */
export function geburtsdatumFuerUnterhalt(eintrag, kinder, { mitText = true } = {}) {
  const empfaenger = String(eintrag?.empfaenger ?? '');
  const ausText = mitText ? geburtsdatenAusText(empfaenger) : [];
  const treffer = kinderImEmpfaenger(empfaenger, kinder);
  const ausListe = treffer.length === 1 ? kindGeburt(treffer[0]) : '';

  if (ausText.length > 1) {
    return {
      iso: '',
      quelle: '',
      hinweis: `Im Empfänger stehen mehrere Geburtsdaten (${ausText
        .map(deDatum)
        .join(', ')}) — nicht eindeutig.`
    };
  }
  if (treffer.length > 1) {
    return {
      iso: '',
      quelle: '',
      hinweis: `Der Empfänger passt auf mehrere Kinder der Kinderliste (${treffer
        .map((k) => k.name)
        .join(', ')}) — nicht eindeutig.`
    };
  }
  const text = ausText[0] ?? '';
  if (text && ausListe && text !== ausListe) {
    return {
      iso: '',
      quelle: '',
      hinweis:
        `Geburtsdatum im Empfänger (${deDatum(text)}) weicht von der Kinderliste ` +
        `(${deDatum(ausListe)}) ab — bitte prüfen.`
    };
  }
  if (text && ausListe) return { iso: text, quelle: 'Empfänger und Kinderliste', hinweis: '' };
  if (text) return { iso: text, quelle: 'Angabe im Empfänger', hinweis: '' };
  if (ausListe) return { iso: ausListe, quelle: `Kinderliste (${treffer[0].name})`, hinweis: '' };
  if (treffer.length === 1) {
    return {
      iso: '',
      quelle: '',
      hinweis: `${treffer[0].name} steht in der Kinderliste, aber ohne Geburtsdatum.`
    };
  }

  return {
    iso: '',
    quelle: '',
    hinweis: mitText
      ? 'Geburtsdatum des Kindes fehlt — im Empfänger „geb. TT.MM.JJJJ" ergänzen oder das Kind ' +
        'mit Geburtsdatum in der Kinderliste erfassen.'
      : 'Kind nicht zuzuordnen — den Namen des Kindes wie in der Kinderliste (mit Geburtsdatum) ' +
        'im Empfänger nennen.'
  };
}

// ── Frist ───────────────────────────────────────────────────────────────────

const artVon = (e) =>
  String(e?.art ?? '')
    .trim()
    .toLowerCase();

/**
 * Reguläre bzw. effektive Frist einer Unterhaltsposition.
 *
 * @param {object} eintrag  { empfaenger, art, betrag, titel, bis }
 * @param {{kinder?:Array, heute?:Date|string}} [kontext]
 * @returns {{
 *   art:string, artLabel:string,
 *   manuell:string, berechnet:string, effektiv:string,   // 'YYYY-MM-DD' oder ''
 *   quelle:'manuell'|'berechnet'|'offen',
 *   geburtsdatum:string, geburtsdatumQuelle:string,
 *   volljaehrig:string, stufen:Array<{tag:string,label:string}>,
 *   grundlage:string, titel:string, kurz:string, erklaerung:string,
 *   hinweis:string, luecke:string, abgelaufen:boolean
 * }}
 */
export function unterhaltFrist(eintrag, { kinder = [], heute } = {}) {
  const e = eintrag ?? {};
  const art = artVon(e);
  const artLabel = UNTERHALT_ART_LABEL[art] ?? 'Unterhalt';
  const manuell = kalenderTag(e.bis);
  const istKind = art === UNTERHALT_ART.KIND;
  const istBetreuung = art === UNTERHALT_ART.BETREUUNG;

  let geburtsdatum = '';
  let geburtsdatumQuelle = '';
  let gebHinweis = '';
  if (istKind || istBetreuung) {
    // Beim Betreuungsunterhalt ist der Empfänger der betreuende Elternteil —
    // ein „geb." im Text könnte dessen Geburtsdatum sein. Dort zählt nur die
    // eindeutige Zuordnung über die Kinderliste.
    const g = geburtsdatumFuerUnterhalt(e, kinder, { mitText: istKind });
    geburtsdatum = g.iso;
    geburtsdatumQuelle = g.quelle;
    gebHinweis = g.hinweis;
  }

  let berechnet = '';
  let grundlage = '';
  let volljaehrig = '';
  const stufen = [];
  if (istKind && geburtsdatum) {
    berechnet = plusJahreTag(geburtsdatum, UNTERHALT_PLAN.kindRegulaerBisAlter);
    volljaehrig = plusJahreTag(geburtsdatum, UNTERHALT_PLAN.kindVolljaehrigAlter);
    grundlage = `${UNTERHALT_PLAN.kindRegulaerBisAlter}. Geburtstag, Planannahme`;
    stufen.push({ tag: volljaehrig, label: 'volljährig' });
  } else if (istBetreuung && geburtsdatum) {
    berechnet = plusJahreTag(geburtsdatum, UNTERHALT_PLAN.betreuungBisAlter);
    grundlage = `${UNTERHALT_PLAN.betreuungBisAlter}. Geburtstag des Kindes, Planannahme`;
  }

  const effektiv = manuell || berechnet;
  const quelle = manuell ? 'manuell' : berechnet ? 'berechnet' : 'offen';
  const heuteTag = kalenderTag(heute || new Date());
  const abgelaufen = Boolean(effektiv && heuteTag && effektiv < heuteTag);

  // ── Texte ──────────────────────────────────────────────────────────────
  const stufenText = volljaehrig ? ` · volljährig ${deDatum(volljaehrig)}` : '';
  let titel;
  let kurz;
  if (manuell) {
    titel = `Befristet bis ${deDatum(manuell)} (erfasst)`;
    kurz =
      `befristet bis ${deDatum(manuell)} (erfasst — hat Vorrang)` +
      (berechnet && berechnet !== manuell
        ? ` · regulär wäre ${deDatum(berechnet)} (${grundlage})`
        : '') +
      stufenText;
  } else if (berechnet) {
    titel = `Reguläre Frist: bis ${deDatum(berechnet)}`;
    kurz = `regulär bis ${deDatum(berechnet)} (${grundlage})${stufenText}`;
  } else if (istKind || istBetreuung) {
    titel = 'Reguläre Frist: nicht berechenbar';
    kurz = `reguläre Frist nicht berechenbar — ${gebHinweis}`;
  } else if (
    [UNTERHALT_ART.TRENNUNG, UNTERHALT_ART.NACHEHELICH, UNTERHALT_ART.EHEGATTE].includes(art)
  ) {
    titel = 'Keine Regelfrist berechenbar';
    kurz =
      art === UNTERHALT_ART.TRENNUNG
        ? 'endet mit Rechtskraft der Scheidung — Datum offen, ggf. „Befristet bis" eintragen'
        : 'Frist nur laut Titel oder Vereinbarung — bitte „Befristet bis" eintragen';
  } else {
    titel = 'Keine Regelfrist';
    kurz = art
      ? 'unbefristet, solange kein „Befristet bis" erfasst ist'
      : 'Art nicht erfasst — unbefristet, solange kein „Befristet bis" erfasst ist';
  }

  const regelText = ERKLAERUNG[art] ?? ERKLAERUNG.ohneRegel;
  const erklaerung = manuell
    ? `Das erfasste „Befristet bis" hat Vorrang und wird nie überschrieben. ${regelText}`
    : regelText;

  let hinweis = '';
  if (abgelaufen) {
    hinweis = `Die Frist ist am ${deDatum(effektiv)} abgelaufen — prüfen, ob die Zahlung noch besteht.`;
  } else if (!manuell && (istKind || istBetreuung) && !berechnet) {
    hinweis = gebHinweis;
  } else if (!manuell && istBetreuung && berechnet) {
    hinweis = 'Verlängerung über den 3. Geburtstag hinaus nach Billigkeit möglich (§ 1570 BGB).';
  }

  // Lücke für die Lebensphasenplanung: nur, wo eine Frist zu erwarten wäre.
  let luecke = '';
  if (!effektiv) {
    if (istKind || istBetreuung) {
      luecke =
        `${artLabel} ohne Frist — ${gebHinweis} Die Zahlung läuft in der Lebensphasenplanung ` +
        'über den gesamten Horizont weiter.';
    } else if (
      [UNTERHALT_ART.TRENNUNG, UNTERHALT_ART.NACHEHELICH, UNTERHALT_ART.EHEGATTE].includes(art)
    ) {
      luecke =
        `${artLabel} ohne „Befristet bis" — das Ende hängt von Scheidung bzw. Titel ab; die ` +
        'Zahlung läuft in der Lebensphasenplanung über den gesamten Horizont weiter.';
    } else if (!art || !UNTERHALT_ART_LABEL[art]) {
      luecke =
        'Unterhaltsart nicht erfasst — keine Regelfrist; die Zahlung läuft in der ' +
        'Lebensphasenplanung über den gesamten Horizont weiter.';
    }
  }

  return {
    art,
    artLabel,
    manuell,
    berechnet,
    effektiv,
    quelle,
    geburtsdatum,
    geburtsdatumQuelle,
    volljaehrig,
    stufen,
    grundlage,
    titel,
    kurz,
    erklaerung,
    hinweis,
    luecke,
    abgelaufen
  };
}

/**
 * Ist die Unterhaltsposition an einem Stichtag noch zu zahlen?
 * Ohne effektive Frist: ja (unbefristet). Die Frist ist inklusive.
 */
export function unterhaltAktivAm(frist, stichtag) {
  const bis = kalenderTag(frist?.effektiv ?? frist?.bis ?? '');
  const tag = kalenderTag(stichtag);
  if (!bis || !tag) return true;

  return tag <= bis;
}

export default unterhaltFrist;
