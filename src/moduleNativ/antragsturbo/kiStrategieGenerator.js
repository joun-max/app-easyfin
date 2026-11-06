// ─────────────────────────────────────────────────────────────────────────────
// KI-Strategie-Auslese — die KI erkennt Optimierungsstrategien SELBST.
//
// Martin 30.08.2026, verbatim: „erstelle eine Optimierungsstrategie AI
// erstellung, die die AI anhand Ihrer Datenbank und auslesung der
// Annahmebedingungen selbst erkennt und Vorschlägt. Hier sollte möglichst das
// openrouter Kimi K3 modell für verwendet werden."
//
// WAS DIE KI BEKOMMT (alles aus der eigenen Datenbank, nichts erfunden):
//   · die Fall-Signale (strategien.js#berechneSignale) — anonymisiert, keine
//     Namen, keine Adressen, keine Geburtsdaten,
//   · die ANNAHMEBEDINGUNGEN der Banken (BankRegel regelKlasse 'annahme'):
//     Kriterium, Bereich, Feldpfad, Bedingung, Schwere, Stand,
//   · die bereits bekannten Katalog-Strategien (nur id + Name), damit sie
//     nicht doppelt vorgeschlagen werden.
//
// COMPLIANCE — das Wichtigste an dieser Datei:
//   · KI-Vorschläge sind NIE auto-anlagefähig. `autoAnlageGeeignet` wird nach
//     der Antwort hart auf false gesetzt, egal was das Modell schreibt.
//   · Ein Vorschlag, der eine Falschangabe verlangt, wird VERWORFEN, nicht
//     bloß markiert (nichtFaktentreu → aussortiert).
//   · Jeder Vorschlag trägt `quelle: 'ki'` und muss mindestens eine
//     Annahmebedingung nennen, auf die er sich stützt (`stuetztSichAuf`).
//     Vorschläge ohne Beleg fliegen raus — sonst entstünde eine plausibel
//     klingende Erfindung.
//
// Reine Logik: kein Netz, kein mongoose, kein React. Der Aufruf sitzt in
// src/pages/api/antragsturbo/ki-strategien.js.
// ─────────────────────────────────────────────────────────────────────────────

/** Standard-Modell laut Martins Ansage (30.08.) — 1 Mio. Kontext, stark im Regelabgleich. */
export const KI_MODELL = 'moonshotai/kimi-k3';

/**
 * Auswählbare Modelle für die KI-Auslese (Martin 06.09.2026: „lasse hier auch
 * noch mal eine Auswahl der AI zu, ggf. finden die AIs unterschiedliche
 * Varianten"). OpenRouter-IDs — sie laufen alle über den OpenRouter-Zugang der
 * Organisation (bibiKi.js). Reihenfolge = Reihenfolge im Mehrfach-Lauf.
 */
export const KI_MODELL_AUSWAHL = [
  { id: 'moonshotai/kimi-k3', label: 'Kimi K3 (Standard, 1 Mio. Kontext)' },
  { id: 'moonshotai/kimi-k2.6', label: 'Kimi K2.6 (schnell)' },
  { id: 'anthropic/claude-opus-5', label: 'Claude Opus 5' },
  { id: 'anthropic/claude-sonnet-5', label: 'Claude Sonnet 5' }
];

/** Kennung für „alle Modelle nacheinander, Vorschläge zusammenführen". */
export const KI_MEHRFACH_LAUF = 'alle';

/** Modell-Liste aus der Anfrage: bekannte IDs, freie OpenRouter-IDs oder 'alle'. */
export function modelleAusAnfrage(modelle) {
  const roh = Array.isArray(modelle) ? modelle : typeof modelle === 'string' ? [modelle] : [];
  const gewaehlt = [];
  for (const m of roh) {
    const id = String(m ?? '').trim();
    if (!id) continue;
    if (id === KI_MEHRFACH_LAUF) {
      for (const k of KI_MODELL_AUSWAHL) if (!gewaehlt.includes(k.id)) gewaehlt.push(k.id);
      continue;
    }
    if (/^[a-z0-9-]+\/[a-z0-9._:-]+$/i.test(id) && !gewaehlt.includes(id)) gewaehlt.push(id);
  }

  return gewaehlt.length ? gewaehlt.slice(0, 6) : [KI_MODELL];
}

/** Vergleichsschlüssel eines Vorschlags — Name/Id ohne Groß-/Kleinschreibung, Umlaute, Satzzeichen. */
export function vorschlagsSchluessel(v) {
  const norm = (s) =>
    String(s ?? '')
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const id = norm(v?.id);
  const name = norm(v?.name);

  return name || id;
}

/**
 * Mehrere KI-Läufe zu EINER Vorschlagsliste zusammenführen.
 * Gleicher Name/Id über Modelle hinweg = ein Vorschlag mit `modelle[]` und
 * `konsens` (Anzahl Modelle). Reihenfolge: Konsens absteigend, dann Konfidenz,
 * dann Laufreihenfolge. Verworfene werden je Lauf beibehalten (mit Modell).
 *
 * @param {Array<{modell:string, vorschlaege?:object[], verworfen?:object[], fehler?:string, dauerMs?:number}>} laeufe
 */
export function fuegeKiLaeufeZusammen(laeufe) {
  const proSchluessel = new Map();
  const verworfen = [];
  const uebersicht = [];
  let reihenfolge = 0;
  for (const lauf of laeufe ?? []) {
    const modell = String(lauf?.modell ?? '');
    uebersicht.push({
      modell,
      anzahl: lauf?.vorschlaege?.length ?? 0,
      verworfen: lauf?.verworfen?.length ?? 0,
      dauerMs: lauf?.dauerMs,
      ...(lauf?.fehler ? { fehler: lauf.fehler } : {})
    });
    for (const w of lauf?.verworfen ?? []) verworfen.push({ ...w, modell });
    for (const v of lauf?.vorschlaege ?? []) {
      const key = vorschlagsSchluessel(v);
      if (!key) continue;
      const alt = proSchluessel.get(key);
      if (alt) {
        if (!alt.modelle.includes(modell)) alt.modelle.push(modell);
        alt.konsens = alt.modelle.length;
        // Belege vereinigen — mehr Grundlage, gleiche Aussage.
        for (const s of v.stuetztSichAuf ?? [])
          if (!alt.stuetztSichAuf.includes(s)) alt.stuetztSichAuf.push(s);
        if ((v.confidence ?? 0) > (alt.confidence ?? 0)) alt.confidence = v.confidence;
      } else {
        proSchluessel.set(key, {
          ...v,
          stuetztSichAuf: [...(v.stuetztSichAuf ?? [])],
          modelle: [modell],
          konsens: 1,
          reihenfolge: reihenfolge++
        });
      }
    }
  }
  const vorschlaege = [...proSchluessel.values()].sort(
    (a, b) =>
      b.konsens - a.konsens ||
      (b.confidence ?? 0) - (a.confidence ?? 0) ||
      a.reihenfolge - b.reihenfolge
  );

  return { vorschlaege, verworfen, laeufe: uebersicht };
}

/** Deckel: mehr Regeln passen zwar in 1 Mio. Kontext, kosten aber unnötig. */
export const MAX_REGELN_IM_PROMPT = 400;

/** Höchstzahl Vorschläge je Lauf — mehr liest ohnehin niemand durch. */
export const MAX_VORSCHLAEGE = 8;

/**
 * JSON-Schema der KI-Antwort. Bewusst eng: jedes Feld hat eine Entsprechung im
 * bestehenden Katalog (strategieRegeln.json), damit KI- und Katalog-Strategien
 * in derselben Karte gerendert werden können.
 */
export const KI_ANTWORT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['vorschlaege'],
  properties: {
    vorschlaege: {
      type: 'array',
      maxItems: MAX_VORSCHLAEGE,
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'id',
          'name',
          'kategorie',
          'kurz',
          'effektBeschreibung',
          'feldWirkung',
          'infobox',
          'bankKandidatenTyp',
          'kalkHinweis',
          'faktentreu',
          'confidence',
          'stuetztSichAuf',
          'ausgeloestDurchSignale'
        ],
        properties: {
          id: {
            type: 'string',
            description: 'kebab-case, eindeutig, ohne Umlaute, z. B. mieteinnahmen-mietpool-split'
          },
          name: { type: 'string' },
          kategorie: { type: 'string' },
          kurz: { type: 'string', description: 'Ein Satz: was die Strategie tut.' },
          effektBeschreibung: {
            type: 'string',
            description: 'Was sich am Fall/EP2-Body ändert, fachlich präzise.'
          },
          feldWirkung: {
            type: 'string',
            description: 'Konkrete Feldpfade und Werte, die zu setzen wären.'
          },
          infobox: {
            type: 'string',
            description: 'Kundenverständliche Erklärung, ohne Fachjargon.'
          },
          bankKandidatenTyp: {
            type: 'string',
            description: 'Welche Banken das laut den gelieferten Annahmebedingungen mitmachen.'
          },
          kalkHinweis: {
            type: 'string',
            description: 'Wo der Nutzen wirklich herkommt und was dagegen spricht.'
          },
          faktentreu: {
            type: 'boolean',
            description:
              'true nur, wenn die Strategie OHNE jede Falschangabe auskommt. Im Zweifel false.'
          },
          confidence: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          stuetztSichAuf: {
            type: 'array',
            minItems: 1,
            description:
              'Kriterien-Namen aus den gelieferten Annahmebedingungen, auf die sich der Vorschlag stützt. Nichts erfinden.',
            items: { type: 'string' }
          },
          ausgeloestDurchSignale: {
            type: 'array',
            description: 'Namen der Fall-Signale, die den Vorschlag auslösen.',
            items: { type: 'string' }
          }
        }
      }
    }
  }
};

export const KI_SYSTEM_PROMPT = [
  'Du bist Analyst für deutsche Immobilienfinanzierung und arbeitest für einen Vermittler nach § 34i GewO.',
  '',
  'AUFGABE: Finde aus den gelieferten Bank-ANNAHMEBEDINGUNGEN und den Fall-Signalen',
  'Optimierungsstrategien, die im vorhandenen Katalog NOCH FEHLEN. Eine Strategie ist ein',
  'konkreter, umsetzbarer Weg, den Fall so zu strukturieren oder zu erfassen, dass er bei',
  'mindestens einer Bank besser oder überhaupt durchgeht.',
  '',
  'HARTE REGELN — Verstöße machen den Vorschlag unbrauchbar:',
  '1. FAKTENTREUE. Niemals eine Strategie vorschlagen, die eine unwahre Angabe verlangt.',
  '   Kein geschöntes Einkommen, keine falsche Objektart, keine erfundene Eigennutzung,',
  '   kein PLZ-Routing zu einer nicht zuständigen Filiale. Setze faktentreu=false, wenn du',
  '   dir nicht sicher bist — solche Vorschläge werden aussortiert.',
  '2. BELEGPFLICHT. Jeder Vorschlag muss sich auf mindestens ein Kriterium aus den',
  '   gelieferten Annahmebedingungen stützen (stuetztSichAuf). Erfinde KEINE Kriterien und',
  '   KEINE Banknamen, die nicht in den Daten stehen.',
  '3. KEINE DOPPLUNG. Ist die Idee im mitgelieferten Katalog schon vorhanden (auch unter',
  '   anderem Namen), schlage sie NICHT erneut vor.',
  '4. KEINE ZAHLEN ERFINDEN. Nenne keine Zinssätze, Beleihungsgrenzen oder Fördersummen,',
  '   die nicht in den Daten stehen. Beschreibe stattdessen die Richtung der Wirkung.',
  '5. KEIN VERKAUFSDRUCK. Der kalkHinweis muss auch benennen, was GEGEN die Strategie',
  '   spricht — Kosten, Risiken, Nachweisaufwand.',
  '',
  'Die infobox ist für den Kunden geschrieben: kurze Sätze, keine Paragraphen, kein Jargon.',
  'Sie ist ein Entwurf und geht vor Kundenverwendung in die juristische Freigabe.',
  '',
  'Findest du nichts Belastbares, gib eine leere Liste zurück. Eine leere Antwort ist',
  'deutlich besser als ein erfundener Vorschlag.'
].join('\n');

/**
 * Annahmebedingungen kompakt für den Prompt — nur was für die Auslese zählt.
 * Der `bedingung`-Mixed wird auf 400 Zeichen JSON gekürzt: die Struktur ist
 * aussagekräftig, der Volltext einzelner Regeln nicht.
 */
export function regelnFuerPrompt(regeln, bankNameProId, deckel = MAX_REGELN_IM_PROMPT) {
  return (Array.isArray(regeln) ? regeln : [])
    .filter((r) => r?.regelKlasse === 'annahme' && r?.aktiv !== false)
    .slice(0, deckel)
    .map((r) => ({
      bank: bankNameProId?.get?.(String(r.bankId)) ?? String(r.bankId ?? ''),
      kriterium: r.kriterium ?? '',
      bereich: r.bereich ?? '',
      feldPfad: r.feldPfad ?? '',
      schwere: r.schwere ?? 'info',
      bedingung:
        r.bedingung === undefined || r.bedingung === null
          ? ''
          : JSON.stringify(r.bedingung).slice(0, 400),
      stand: r.stand ?? '',
      quelle: r.quelle ?? ''
    }));
}

/**
 * Der Nutzer-Prompt. Signale, Annahmebedingungen und die bekannten Katalog-Ideen
 * gehen als JSON hinein — kompakter und eindeutiger als Fließtext.
 */
export function baueKiPrompt({ signale, regeln, katalogNamen, bekannteKategorien }) {
  return [
    'FALL-SIGNALE (anonymisiert, aus der Vorgangsdatenbank abgeleitet):',
    JSON.stringify(signale ?? {}, null, 1),
    '',
    `ANNAHMEBEDINGUNGEN DER BANKEN (${regeln.length} Regeln aus dem Bibi-Regelwerk):`,
    JSON.stringify(regeln ?? [], null, 1),
    '',
    'BEREITS IM KATALOG VORHANDEN (nicht erneut vorschlagen):',
    (katalogNamen ?? []).map((n) => `- ${n}`).join('\n') || '- (Katalog leer)',
    '',
    'VORHANDENE KATEGORIEN (bevorzugt wiederverwenden, statt neue zu erfinden):',
    (bekannteKategorien ?? []).map((k) => `- ${k}`).join('\n') || '- (keine)',
    '',
    `Gib höchstens ${MAX_VORSCHLAEGE} Vorschläge zurück — lieber wenige belastbare als viele vage.`
  ].join('\n');
}

/**
 * Antwort der KI prüfen und in Katalog-Form bringen.
 *
 * Aussortiert werden:
 *  · Vorschläge ohne id oder Namen,
 *  · nicht-faktentreue Vorschläge (Compliance: gar nicht erst anzeigen),
 *  · Vorschläge ohne Beleg in `stuetztSichAuf`,
 *  · Vorschläge, deren Belege in den gelieferten Kriterien NICHT vorkommen
 *    (das ist der Halluzinations-Filter),
 *  · Dubletten zu bereits bekannten Katalog-ids.
 *
 * @returns {{vorschlaege:Array, verworfen:Array}}
 */
export function pruefeKiAntwort(antwort, { bekannteIds = new Set(), bekannteKriterien } = {}) {
  const roh = Array.isArray(antwort?.vorschlaege) ? antwort.vorschlaege : [];
  const kriterienSet =
    bekannteKriterien instanceof Set
      ? bekannteKriterien
      : new Set((bekannteKriterien ?? []).map((k) => String(k).toLowerCase()));

  const vorschlaege = [];
  const verworfen = [];
  const gesehen = new Set();

  for (const v of roh) {
    const id = String(v?.id ?? '').trim();
    const name = String(v?.name ?? '').trim();
    if (!id || !name) {
      verworfen.push({ id, name, grund: 'Ohne id oder Namen — nicht zuordenbar.' });
      continue;
    }
    if (bekannteIds.has(id) || gesehen.has(id)) {
      verworfen.push({ id, name, grund: 'Bereits im Katalog bzw. doppelt vorgeschlagen.' });
      continue;
    }
    if (v?.faktentreu !== true) {
      // Compliance-Gate: nicht-faktentreue KI-Vorschläge werden gar nicht erst
      // angezeigt. Anders als beim gepflegten Katalog gibt es hier keine
      // „nur mit Bankfreigabe"-Ausnahme — dafür fehlt die menschliche Prüfung.
      verworfen.push({ id, name, grund: 'Nicht faktentreu — Compliance-Gate.' });
      continue;
    }
    const belege = (Array.isArray(v?.stuetztSichAuf) ? v.stuetztSichAuf : [])
      .map((b) => String(b ?? '').trim())
      .filter(Boolean);
    if (belege.length === 0) {
      verworfen.push({ id, name, grund: 'Kein Beleg in den Annahmebedingungen genannt.' });
      continue;
    }
    // Halluzinations-Filter: mindestens ein Beleg muss wirklich existieren.
    const belegte = kriterienSet.size
      ? belege.filter((b) => kriterienSet.has(b.toLowerCase()))
      : belege;
    if (belegte.length === 0) {
      verworfen.push({
        id,
        name,
        grund: `Belege nicht in den gelieferten Kriterien gefunden (${belege.join(', ')}).`
      });
      continue;
    }

    gesehen.add(id);
    vorschlaege.push({
      id,
      name,
      kategorie: String(v.kategorie ?? 'KI-Vorschlag'),
      kurz: String(v.kurz ?? ''),
      effektArt: 'ki_vorschlag',
      effektBeschreibung: String(v.effektBeschreibung ?? ''),
      feldWirkung: String(v.feldWirkung ?? ''),
      infobox: String(v.infobox ?? ''),
      bankKandidatenTyp: String(v.bankKandidatenTyp ?? ''),
      kalkHinweis: String(v.kalkHinweis ?? ''),
      provisionHinweis:
        'KI-Vorschlag — vor jeder Nutzung fachlich prüfen. Vergütung unverändert aus dem Darlehen.',
      verifyInBibi: `Belege prüfen: ${belegte.join(' · ')}`,
      faktentreu: true,
      // HART auf false, unabhängig von der Modellantwort: ein KI-Vorschlag
      // darf niemals ohne menschliche Prüfung in eine EP2-Anlage laufen.
      autoAnlageGeeignet: false,
      autoAnlageEffektiv: false,
      confidence: ['hoch', 'mittel', 'niedrig'].includes(v.confidence) ? v.confidence : 'niedrig',
      quelle: 'ki',
      stuetztSichAuf: belegte,
      ausgeloestDurchSignale: (Array.isArray(v.ausgeloestDurchSignale)
        ? v.ausgeloestDurchSignale
        : []
      ).map(String)
    });
  }

  return { vorschlaege, verworfen };
}
