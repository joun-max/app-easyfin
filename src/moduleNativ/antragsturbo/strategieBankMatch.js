// ─────────────────────────────────────────────────────────────────────────────
// Strategie-×-Bank-Matching — Port von easyhypo/lib/antrag/strategieBankMatch.ts,
// erweitert um das BANKWISSEN (S7, Martin 25.09.2026).
//
// Reine Funktion OHNE I/O: bewertet die case-weiten Strategie-Vorschläge für
// EINE Bank. Zwei Ebenen, das Wissen sticht die Heuristik:
//
//   1. WISSEN   `bankVoraussetzungen` der Strategie gegen das Annahmeprofil der
//               Bank (EP2-Finanzierungskriterien-Status, Annahme-Regeln,
//               Qualitypool-Kriterien). Ergebnis je Strategie: passt · passtNicht ·
//               unbekannt — mit Belegen (Kriterium, Status, Stand, Zitat) und den
//               offenen Fragen, die Dialog und Bankcheck stellen.
//   2. HEURISTIK Freitext-Feld `bankKandidatenTyp` (Name > Kategorie > „alle") —
//               nur noch für Strategien ohne Voraussetzungen bzw. als Zusatzgrund.
//
// Kein Treffer ⇒ Strategie erscheint bei dieser Bank NICHT (sie bleibt im
// case-weiten Panel sichtbar). Nichts wird erfunden: fehlt der Bank eine
// Aussage, ist das Ergebnis „unbekannt", nie „passt".
//
// Diese Datei ist bewusst frei von Server-Importen: sie läuft im Browser
// (Varianten-Tabelle) und serverseitig identisch. Das Profil liefert
// bankWissen.server.js (Server) bzw. /api/antragsturbo/strategie-bankmatch.
// ─────────────────────────────────────────────────────────────────────────────

/** Explizite Markt-weite Formulierungen im Katalog. */
const ALLE_RX =
  /\b(nahezu alle|praktisch alle|alle (banken|institute|darlehensbanken|wohnbaufinanzierer)|breiter standard)/i;

/** Namens-Aliase, die als eigenständige Kürzel im Katalogtext auftauchen. */
const NAME_ALIASE = [
  [/\bing\b|ing[- ]diba/i, /\bing\b/i],
  [/\bdsl\b/i, /\bdsl\b/i],
  [/\bpsd\b/i, /\bpsd\b/i],
  [/\bsparda\b/i, /\bsparda\b/i],
  [/\blbs\b/i, /\blbs\b/i],
  [/\bbhw\b/i, /\bbhw\b/i],
  [/\bdkb\b/i, /\bdkb\b/i],
  [/\bkfw\b/i, /\bkfw\b/i],
  [/münchener hyp|muenchener hyp/i, /münchener hyp|muenchener hyp/i],
  [/schwäbisch hall|schwaebisch hall/i, /schwäbisch hall|schwaebisch hall/i],
  [/\bwüstenrot\b|\bwuestenrot\b/i, /wüstenrot|wuestenrot/i],
  [/\bhanseatic\b/i, /hanseatic/i],
  [/\bsantander\b/i, /santander/i],
  [/\ballianz\b/i, /allianz/i],
  [/\bcommerzbank\b/i, /commerzbank/i],
  [/deutsche bank/i, /deutsche bank|db\/dsl|db\b/i],
  [/\bdegussa\b/i, /degussa/i],
  [/\bdebeka\b/i, /debeka/i],
  [/\bumweltbank\b/i, /umweltbank/i],
  [/\bgls\b/i, /\bgls\b/i]
];

/** Stopwörter, die in Banknamen keine Identität tragen. */
const NAME_STOPWORT = new Set([
  'bank',
  'banken',
  'ag',
  'eg',
  'kg',
  'gmbh',
  'se',
  'die',
  'der',
  'und',
  '&',
  'bausparkasse',
  'bausparen',
  'lebensversicherung',
  'versicherung',
  'hypothekenbank',
  'baden',
  'württemberg',
  'wuerttemberg',
  'hessen',
  'bayern',
  'nord',
  'süd',
  'sued',
  'west',
  'ost'
]);

/** Bibi-Kategorie → Katalogtext-Begriffe. */
const KATEGORIE_RX = {
  Sparkassen: /sparkasse|landesbank/i,
  Volksbanken: /volks-?\s?\/?\s?raiffeisen|volksbank|genossenschaft|psd|sparda/i,
  Privatbanken:
    /geschäftsbank|geschaeftsbank|direktbank|privatbank|hypothekenbank|pfandbrief|überregional|ueberregional|annuitätenbank|annuitaetenbank/i,
  Bausparkassen: /bauspar|lbs/i,
  Versicherungen: /versicherer|versicherungs|policendarlehen/i,
  Pools: /\bpool|europace|baufinex|bipro/i
};

/** Signifikante Namens-Tokens (≥ 4 Zeichen, keine Stopwörter). */
function nameTokens(bankName) {
  return String(bankName ?? '')
    .toLowerCase()
    .replace(/[()/,.-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 4 && !NAME_STOPWORT.has(t));
}

/** Heuristischer Grund aus `bankKandidatenTyp` — name > kategorie > alle, sonst null. */
function heuristikGrund(v, bank) {
  const bankName = String(bank?.name ?? '');
  const text = String(v?.bankKandidatenTyp ?? '');
  if (!text) return null;
  for (const [bankRx, textRx] of NAME_ALIASE) {
    if (bankRx.test(bankName) && textRx.test(text)) return 'name';
  }
  if (nameTokens(bankName).some((t) => text.toLowerCase().includes(t))) return 'name';
  const kategorieRx = KATEGORIE_RX[String(bank?.kategorie ?? '')];
  if (kategorieRx && kategorieRx.test(text)) return 'kategorie';
  if (ALLE_RX.test(text)) return 'alle';

  return null;
}

// ═════════════════════════════════════════════════════════════════════════════
// Ebene 1 — Bankwissen
// ═════════════════════════════════════════════════════════════════════════════

/** EP2-Status, den eine Bank je Kriterium in Europace pflegt. */
export const EP2_STATUS = ['MACHBAR', 'NICHT_MACHBAR', 'VORBEHALTLICH', 'INFORMATION'];

/** Ergebnisse der Bewertung Strategie × Bank. */
export const BEWERTUNG = {
  PASST: 'passt',
  PASST_NICHT: 'passtNicht',
  UNBEKANNT: 'unbekannt',
  OHNE_VORAUSSETZUNG: 'ohneVoraussetzung'
};

/**
 * Regeltyp einer Annahme-Regel bestimmen. Compiler-Regeln tragen ihn in
 * `wert.regelTyp`; ältere/manuelle Regeln werden über Kriterium + Feldpfad
 * zugeordnet (Tabelle = Umkehrung von wissensCompiler.ts#mappeRegel).
 */
const PFAD_ZU_TYP = [
  ['kennzahlen.beleihungsauslaufProzent', 'lt', 'max_beleihungsauslauf_prozent'],
  ['kennzahlen.darlehensbedarf', 'gt', 'min_darlehen_eur'],
  ['kennzahlen.darlehensbedarf', 'lt', 'max_darlehen_eur'],
  ['finanzierungsbedarf.finanzierungszweck.kaufpreis', 'gt', 'min_kaufpreis_eur'],
  ['finanzierungsbedarf.finanzierungszweck.kaufpreis', 'lt', 'max_kaufpreis_eur'],
  ['kennzahlen.haushaltsNettoeinkommen', 'gt', 'min_haushaltsnetto_eur'],
  ['kennzahlen.alterAeltesterAntragsteller', 'lt', 'max_alter_antragsteller_jahre'],
  ['kennzahlen.alterJuengsterAntragsteller', 'gt', 'min_alter_antragsteller_jahre'],
  ['kennzahlen.eigenkapitalQuoteProzent', 'gt', 'min_eigenkapital_prozent'],
  ['finanzierungsobjekt.immobilie.typ.gebaeude.baujahr', 'gt', 'min_baujahr'],
  ['kennzahlen.objektalter', 'lt', 'max_objektalter_jahre'],
  [
    'finanzierungsobjekt.immobilie.typ.gebaeude.nutzung.wohnen.gesamtflaeche',
    'gt',
    'min_wohnflaeche_m2'
  ],
  ['kennzahlen.wohneinheiten', 'lt', 'max_wohneinheiten'],
  ['kennzahlen.hatSelbststaendigen', 'eq', 'selbststaendige_nicht_akzeptiert'],
  [
    'finanzierungsobjekt.immobilie.typ.gebaeude.nutzung.wohnen.nutzungsart.@type',
    'ne',
    'vermietung_nicht_akzeptiert'
  ],
  ['kennzahlen.hatProbezeit', 'eq', 'probezeit_nicht_akzeptiert'],
  ['kennzahlen.hatBefristung', 'eq', 'befristung_nicht_akzeptiert'],
  ['kennzahlen.hatGewerbeanteil', 'eq', 'gewerbeanteil_nicht_akzeptiert'],
  ['kennzahlen.erbbaurecht', 'eq', 'erbbaurecht_nicht_akzeptiert'],
  ['kennzahlen.denkmalgeschuetzt', 'eq', 'denkmal_nicht_akzeptiert'],
  ['kennzahlen.hatAuslaendischeStaatsangehoerigkeit', 'eq', 'auslaender_nicht_akzeptiert'],
  ['kennzahlen.plzPraefix2', 'ne', 'plz_praefix_ausschluss']
];

export function regelTypVon(regel) {
  const explizit = String(regel?.wert?.regelTyp ?? '').trim();
  if (explizit) return explizit;
  const b = regel?.bedingung;
  const liste = Array.isArray(b) ? b : b ? [b] : [];
  for (const bed of liste) {
    const pfad = String(bed?.pfad ?? regel?.feldPfad ?? '');
    const op = String(bed?.op ?? '');
    if (pfad === 'finanzierungsobjekt.immobilie.typ.@type' && op === 'ne')
      return 'objektart_ausschluss';
    if (pfad === 'finanzierungsbedarf.finanzierungszweck.@type' && op === 'ne')
      return 'zweck_ausschluss';
    const t = PFAD_ZU_TYP.find(([p, o]) => p === pfad && o === op);
    if (t) return t[2];
  }

  return '';
}

/**
 * Die Schwelle der Bank aus einer Regelbedingung zurückrechnen. Der Compiler
 * schreibt `lt w+0.05` / `lt w+1` für Maxima und `gt w-0.05` / `gt w-1` für
 * Minima (bankRegelAnwenden kennt kein ≤/≥). Umkehrung mit derselben Toleranz.
 */
export function bankSchwelle(regel) {
  const b = Array.isArray(regel?.bedingung) ? regel.bedingung[0] : regel?.bedingung;
  const w = Number(b?.wert);
  if (!Number.isFinite(w)) return undefined;
  const bruch = Math.abs(w - Math.round(w));
  if (b.op === 'lt') return bruch > 0 && bruch < 0.1 ? Math.round(w - 0.05) : w - 1;
  if (b.op === 'gt') return bruch > 0 && bruch < 0.1 ? Math.round(w + 0.05) : w + 1;

  return w;
}

/** Aktive Annahme-Regeln eines Profils zu einem Regeltyp. */
function regelnZuTyp(profil, typ) {
  return (profil?.regeln ?? []).filter(
    (r) =>
      r && r.aktiv !== false && (r.regelKlasse ?? 'annahme') === 'annahme' && regelTypVon(r) === typ
  );
}

function kurzText(text, max = 240) {
  const t = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();

  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

/**
 * Eine Voraussetzung gegen das Bankprofil prüfen.
 *
 * @returns {{erfuellt: true|false|null, status?: string, wert?: unknown, text?: string, stand?: string, quelleDetail?: string}}
 *   erfuellt null = Bank hat dazu keine Aussage (unbekannt).
 */
/**
 * Ausdrückliche Aussage (Vermittler oder geprüfte Extraktion) zu einem Regeltyp
 * bzw. Qualitypool-Slug — der Loader legt sie unter demselben Schlüssel in
 * `profil.ep2` ab (Beobachtung mit parameter = Schlüssel). Sie sticht die
 * Ableitung aus Regeln/Freitext: wer die Bank gefragt hat, weiß es.
 */
function ausdrueckliche(profil, schluessel) {
  const e = profil?.ep2?.[String(schluessel ?? '')];
  if (!e || !['manuell', 'annahmeprofil'].includes(String(e.quelleDetail ?? ''))) return null;
  if (e.status === 'MACHBAR' || e.status === 'VORBEHALTLICH') {
    return {
      erfuellt: true,
      status: e.status,
      text: kurzText(e.text),
      stand: e.stand,
      quelleDetail: e.quelleDetail
    };
  }
  if (e.status === 'NICHT_MACHBAR') {
    return {
      erfuellt: false,
      status: e.status,
      text: kurzText(e.text),
      stand: e.stand,
      quelleDetail: e.quelleDetail
    };
  }

  return null;
}

export function pruefeVoraussetzung(vs, profil) {
  const quelle = String(vs?.quelle ?? '');
  if (quelle === 'regel' || quelle === 'qp') {
    const aussage = ausdrueckliche(profil, quelle === 'regel' ? vs.typ : vs.slug);
    if (aussage) return aussage;
  }

  if (quelle === 'ep2') {
    const eintrag = profil?.ep2?.[String(vs.kriterium ?? '')];
    if (!eintrag || !eintrag.status) return { erfuellt: null };
    const erwartet = Array.isArray(vs.erwartet) && vs.erwartet.length ? vs.erwartet : ['MACHBAR'];
    // INFORMATION ohne ausdrückliche Erwartung = Text liegt vor, Entscheidung offen.
    if (eintrag.status === 'INFORMATION' && !erwartet.includes('INFORMATION')) {
      return {
        erfuellt: null,
        status: eintrag.status,
        text: kurzText(eintrag.text),
        stand: eintrag.stand
      };
    }

    return {
      erfuellt: erwartet.includes(eintrag.status),
      status: eintrag.status,
      text: kurzText(eintrag.text),
      stand: eintrag.stand,
      quelleDetail: 'Europace Finanzierungskriterien'
    };
  }

  if (quelle === 'regel') {
    const typ = String(vs.typ ?? '');
    const treffer = regelnZuTyp(profil, typ);
    const op = String(vs.op ?? '');
    if (op === 'absent' || op === 'present') {
      const vorhanden = treffer.length > 0;
      const r = treffer[0];

      return {
        erfuellt: op === 'absent' ? !vorhanden : vorhanden,
        // Nur ein belegtes „vorhanden" ist eine Bankaussage; „nicht vorhanden" ist
        // schwaches Wissen — wird trotzdem als erfüllt gewertet, aber ohne Beleg.
        ...(r
          ? {
              text: kurzText(r?.wert?.beleg ?? r?.wert?.aussage ?? r.kriterium),
              stand: r.stand,
              quelleDetail: r.quelle
            }
          : { quelleDetail: 'keine Regel hinterlegt' })
      };
    }
    if (!treffer.length) return { erfuellt: null };
    // Bei mehreren Regeln desselben Typs gilt die strengste Bankgrenze.
    const schwellen = treffer.map(bankSchwelle).filter((s) => Number.isFinite(s));
    if (!schwellen.length) return { erfuellt: null };
    const istMax = /^max_/.test(typ);
    const grenze = istMax ? Math.min(...schwellen) : Math.max(...schwellen);
    const soll = Number(vs.wert);
    if (!Number.isFinite(soll)) return { erfuellt: null, wert: grenze };
    const r = treffer[0];

    return {
      erfuellt: op === 'gte' ? grenze >= soll : op === 'lte' ? grenze <= soll : null,
      wert: grenze,
      text: kurzText(r?.wert?.beleg ?? r?.wert?.aussage ?? ''),
      stand: r.stand,
      quelleDetail: r.quelle
    };
  }

  if (quelle === 'qp') {
    const wert = profil?.qp?.[String(vs.slug ?? '')];
    if (wert === undefined || wert === null || String(wert).trim() === '')
      return { erfuellt: null };
    const muster = String(vs.muster ?? '').trim();
    if (!muster) return { erfuellt: null, wert: kurzText(wert) };
    let rx;
    try {
      rx = new RegExp(muster, 'i');
    } catch {
      return { erfuellt: null, wert: kurzText(wert) };
    }

    return {
      erfuellt: rx.test(String(wert)),
      wert: kurzText(wert),
      quelleDetail: 'Qualitypool-Kriterien'
    };
  }

  return { erfuellt: null };
}

/**
 * Bewertet EINE Strategie für EINE Bank anhand des Annahmeprofils.
 *
 * @param {object} strategie  Katalogeintrag (mit `bankVoraussetzungen`, `wissensfragen`)
 * @param {{ep2?:object, regeln?:Array, qp?:object}} profil  Bankwissen (bankWissen.server.js)
 * @returns {{ergebnis:string, pflicht:{erfuellt:number, verletzt:number, offen:number}, belege:Array, offeneFragen:Array}}
 */
export function bewerteStrategieFuerBank(strategie, profil) {
  const vsListe = Array.isArray(strategie?.bankVoraussetzungen)
    ? strategie.bankVoraussetzungen
    : [];
  if (!vsListe.length) {
    return {
      ergebnis: BEWERTUNG.OHNE_VORAUSSETZUNG,
      pflicht: { erfuellt: 0, verletzt: 0, offen: 0 },
      belege: [],
      offeneFragen: []
    };
  }

  const belege = [];
  const pflicht = { erfuellt: 0, verletzt: 0, offen: 0 };
  const offeneKriterien = new Set();

  for (const vs of vsListe) {
    const p = pruefeVoraussetzung(vs, profil);
    const schluessel = vs.kriterium ?? vs.typ ?? vs.slug ?? '';
    belege.push({
      quelle: vs.quelle,
      kriterium: schluessel,
      pflicht: vs.pflicht === true,
      erwartet: vs.erwartet ?? (vs.op ? `${vs.op} ${vs.wert ?? ''}`.trim() : (vs.muster ?? '')),
      erfuellt: p.erfuellt,
      status: p.status ?? '',
      wert: p.wert,
      text: p.text ?? '',
      stand: p.stand ?? '',
      quelleDetail: p.quelleDetail ?? '',
      hinweis: vs.hinweis ?? ''
    });
    if (vs.pflicht !== true) continue;
    if (p.erfuellt === true) pflicht.erfuellt += 1;
    else if (p.erfuellt === false) pflicht.verletzt += 1;
    else {
      pflicht.offen += 1;
      offeneKriterien.add(schluessel);
    }
  }

  // „passt" braucht mindestens EINE positive Bankaussage — eine Strategie, deren
  // Voraussetzungen alle unbekannt sind (oder die nur Eignungskriterien ohne
  // Treffer hat), ist offen, nicht bestätigt. Sonst gälte jede Strategie ohne
  // Pflichtkriterium bei jeder Bank als passend (Smoke 26.09.2026).
  // INFORMATION ist Text, keine Machbarkeit — zählt weder positiv noch negativ.
  const positiv = belege.some((b) => b.erfuellt === true && b.status !== 'INFORMATION');
  const ergebnis =
    pflicht.verletzt > 0
      ? BEWERTUNG.PASST_NICHT
      : pflicht.offen > 0 || !positiv
        ? BEWERTUNG.UNBEKANNT
        : BEWERTUNG.PASST;
  // Ohne Pflichtkriterium fragt der Bankcheck nach den offenen Eignungskriterien
  // (höchstens zwei), sonst bliebe die Strategie für immer „offen".
  if (!pflicht.offen && !positiv) {
    for (const b of belege) {
      if (offeneKriterien.size >= 2) break;
      if ((b.erfuellt === null || b.status === 'INFORMATION') && b.kriterium) {
        offeneKriterien.add(b.kriterium);
      }
    }
  }

  const fragen = Array.isArray(strategie?.wissensfragen) ? strategie.wissensfragen : [];
  const offeneFragen = fragen
    .filter((f) => offeneKriterien.has(String(f?.kriterium ?? '')))
    .map((f) => ({ kriterium: String(f.kriterium), frage: String(f.frage ?? '') }));
  // Pflichtkriterien ohne gepflegte Frage bekommen eine generische, damit der
  // Bankcheck nie eine Lücke verschweigt.
  for (const k of offeneKriterien) {
    if (!offeneFragen.some((f) => f.kriterium === k)) {
      offeneFragen.push({
        kriterium: k,
        frage: `Wie steht die Bank zu „${k}"? (für „${strategie?.name ?? strategie?.id ?? ''}")`
      });
    }
  }

  return { ergebnis, pflicht, belege, offeneFragen };
}

/**
 * Alle Strategien einer Bank bewerten — getrennt nach Ergebnis.
 *
 * @returns {{passend:Array, unbekannt:Array, ausgeschlossen:Array, ohneVoraussetzung:Array}}
 *   jeder Eintrag = Strategie + `bankBewertung`.
 */
export function strategienBankBewertung(vorschlaege, profil) {
  const raus = { passend: [], unbekannt: [], ausgeschlossen: [], ohneVoraussetzung: [] };
  for (const v of vorschlaege ?? []) {
    const bankBewertung = bewerteStrategieFuerBank(v, profil);
    const eintrag = { ...v, bankBewertung };
    if (bankBewertung.ergebnis === BEWERTUNG.PASST) raus.passend.push(eintrag);
    else if (bankBewertung.ergebnis === BEWERTUNG.PASST_NICHT) raus.ausgeschlossen.push(eintrag);
    else if (bankBewertung.ergebnis === BEWERTUNG.UNBEKANNT) raus.unbekannt.push(eintrag);
    else raus.ohneVoraussetzung.push(eintrag);
  }
  const sortiere = (l) => l.sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'));
  Object.values(raus).forEach(sortiere);

  return raus;
}

/** Offene Wissensfragen einer Bank über alle Strategien — dedupliziert je Kriterium. */
export function offeneWissensfragen(vorschlaege, profil) {
  const proKriterium = new Map();
  for (const v of vorschlaege ?? []) {
    const b = bewerteStrategieFuerBank(v, profil);
    for (const f of b.offeneFragen) {
      const alt = proKriterium.get(f.kriterium);
      if (alt) {
        if (!alt.strategien.includes(v.name)) alt.strategien.push(v.name);
      } else {
        proKriterium.set(f.kriterium, {
          kriterium: f.kriterium,
          frage: f.frage,
          strategien: [v.name]
        });
      }
    }
  }

  return [...proKriterium.values()].sort((a, b) => b.strategien.length - a.strategien.length);
}

// ═════════════════════════════════════════════════════════════════════════════
// Ebene 1 + 2 kombiniert — die Liste für die Variantenzeile
// ═════════════════════════════════════════════════════════════════════════════

/**
 * Filtert die Strategie-Vorschläge auf eine Bank herunter.
 *
 * Mit `profil` (Bankwissen): Strategien mit Voraussetzungen werden bewertet —
 * `passtNicht` fällt raus, `passt` steht vorn (matchGrund 'wissen'), `unbekannt`
 * dahinter (matchGrund 'wissen-offen'). Strategien ohne Voraussetzungen und
 * Banken ohne Profil laufen wie bisher über den Katalogtext (name > kategorie >
 * alle). Prioritäts-Reihenfolge: wissen > wissen-offen > name > kategorie > alle.
 */
export function strategienFuerBank(vorschlaege, bank, profil) {
  const treffer = [];
  for (const v of vorschlaege ?? []) {
    const heuristik = heuristikGrund(v, bank);
    const hatVoraussetzungen =
      Array.isArray(v?.bankVoraussetzungen) && v.bankVoraussetzungen.length > 0;

    if (profil && hatVoraussetzungen) {
      const bankBewertung = bewerteStrategieFuerBank(v, profil);
      if (bankBewertung.ergebnis === BEWERTUNG.PASST_NICHT) continue;
      treffer.push({
        ...v,
        bankBewertung,
        matchGrund: bankBewertung.ergebnis === BEWERTUNG.PASST ? 'wissen' : 'wissen-offen',
        heuristikGrund: heuristik ?? ''
      });
      continue;
    }

    if (heuristik) treffer.push({ ...v, matchGrund: heuristik });
  }

  const rang = { wissen: 0, 'wissen-offen': 1, name: 2, kategorie: 3, alle: 4 };

  return treffer.sort(
    (a, b) => rang[a.matchGrund] - rang[b.matchGrund] || a.name.localeCompare(b.name, 'de')
  );
}
