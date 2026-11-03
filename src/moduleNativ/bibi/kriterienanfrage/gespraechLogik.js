// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Gespräch mit dem Kreditentscheider — reine Logik (ohne DB/React).
//
// Martin 01.10.2026: „Erstelle für jede Bank in Bibi einen Chat zur Abfrage,
// wenn ich beim Kreditentscheider bin, sodass ich dann dazu die Fragen mit ihm
// durchgehen kann."
//
// Fragenliste je Bank, wichtigste zuerst:
//   1. S7-Wissensfragen (strategieRegeln.json → offeneWissensfragen), sortiert
//      nach Zahl der Strategien, die an der Antwort hängen — konkrete,
//      bankseitig formulierte Fragen.
//   2. Offene EP2-Katalogkriterien (69er Soll-Katalog), erst „Machbarkeit",
//      dann „Information" — Kriterien, die schon als Wissensfrage kamen, nicht
//      doppelt.
//
// Einordnung einer Antwort trifft der Vermittler per Knopf (kein KI-Zwang im
// Termin): MACHBAR | VORBEHALTLICH | NICHT_MACHBAR → Bankaussage (zählt im
// Matcher), INFORMATION → reiner Banktext (Wiki), zählt nicht als Machbarkeit.
// ─────────────────────────────────────────────────────────────────────────────

export const EINORDNUNGEN = [
  { wert: 'MACHBAR', label: 'Machbar', farbe: 'success' },
  { wert: 'VORBEHALTLICH', label: 'Unter Vorbehalt', farbe: 'warning' },
  { wert: 'NICHT_MACHBAR', label: 'Nicht machbar', farbe: 'error' },
  { wert: 'INFORMATION', label: 'Nur Info', farbe: 'info' }
];

export const EINORDNUNG_WERTE = EINORDNUNGEN.map((e) => e.wert);

/** Einordnungen, die als Bankaussage in den Strategie-Matcher gehen. */
export const AUSSAGE_EINORDNUNGEN = ['MACHBAR', 'VORBEHALTLICH', 'NICHT_MACHBAR'];

/** Frage zu einem EP2-Katalogkriterium (bankseitig, Sie-Form). */
export function kriteriumFrage(k) {
  return k.typ === 'Machbarkeit'
    ? `Ist „${k.name}" bei Ihnen machbar — und wenn ja, unter welchen Bedingungen?`
    : `Wie handhaben Sie „${k.name}"? Welche Regelung gilt bei Ihnen?`;
}

/**
 * @param {Array<{kriterium:string, frage:string, strategien:string[]}>} wissensfragen
 * @param {Array<{name:string, bereich:string, typ:string}>} katalogLuecken
 * @returns {Array<{key,art,kriterium,frage,bereich,grund,status}>}
 */
export function fragenZusammenstellen(wissensfragen = [], katalogLuecken = []) {
  const fragen = [];
  const schonDa = new Set();

  for (const w of wissensfragen) {
    const kriterium = String(w?.kriterium ?? '').trim();
    if (!kriterium || schonDa.has(kriterium.toLowerCase())) continue;
    schonDa.add(kriterium.toLowerCase());
    const strategien = Array.isArray(w.strategien) ? w.strategien : [];
    fragen.push({
      key: `wf:${kriterium}`,
      art: 'wissensfrage',
      kriterium,
      frage: String(w.frage ?? '').trim() || `Wie handhaben Sie „${kriterium}"?`,
      bereich: '',
      grund: strategien.length
        ? `Entscheidet über ${strategien.length} Strategie${strategien.length === 1 ? '' : 'n'}: ${strategien.slice(0, 3).join(', ')}${strategien.length > 3 ? ' …' : ''}`
        : 'Offene Wissensfrage aus dem Strategiekatalog',
      status: 'offen'
    });
  }

  const rang = (k) => (k.typ === 'Machbarkeit' ? 0 : 1);
  const luecken = [...katalogLuecken].sort((a, b) => rang(a) - rang(b));
  for (const k of luecken) {
    if (schonDa.has(String(k.name).toLowerCase())) continue;
    schonDa.add(String(k.name).toLowerCase());
    fragen.push({
      key: `kat:${k.name}`,
      art: 'kriterium',
      kriterium: k.name,
      frage: kriteriumFrage(k),
      bereich: k.bereich || '',
      grund: `EP2-Kriterium (${k.bereich || '—'}, ${k.typ}) — für diese Bank noch ohne Angabe`,
      status: 'offen'
    });
  }

  return fragen;
}

/** Nächste offene Frage (Reihenfolge der Liste) oder null. */
export function naechsteFrage(fragen = []) {
  return fragen.find((f) => f.status === 'offen') ?? null;
}

export function fortschritt(fragen = []) {
  const gesamt = fragen.length;
  const beantwortet = fragen.filter((f) => f.status === 'beantwortet').length;
  const uebersprungen = fragen.filter((f) => f.status === 'uebersprungen').length;

  return { gesamt, beantwortet, uebersprungen, offen: gesamt - beantwortet - uebersprungen };
}

const LABEL = Object.fromEntries(EINORDNUNGEN.map((e) => [e.wert, e.label]));

/** Text, der als Bankaussage/Wiki gespeichert wird — mit Gesprächsbeleg. */
export function aussageText({ antwort, partner, datum }) {
  const wer = [partner?.name, partner?.funktion].filter(Boolean).join(', ');

  return `${String(antwort ?? '').trim()}\n— Gespräch${wer ? ` mit ${wer}` : ''} am ${datum}`;
}

/** Protokoll für die Bank-Notiz beim Abschluss. */
export function protokollText(g, datum) {
  const wer = [g.partner?.name, g.partner?.funktion].filter(Boolean).join(', ');
  const { beantwortet, uebersprungen, offen } = fortschritt(g.fragen);
  const zeilen = [
    `Gespräch${wer ? ` mit ${wer}` : ''} am ${datum} — ${beantwortet} beantwortet, ${uebersprungen} übersprungen, ${offen} offen.`
  ];
  for (const f of g.fragen.filter((x) => x.status === 'beantwortet')) {
    zeilen.push(`• ${f.kriterium}: ${LABEL[f.einordnung] || f.einordnung} — ${f.antwort}`);
  }
  if (g.notizen?.length) {
    zeilen.push('', 'Notizen:');
    for (const n of g.notizen) zeilen.push(`• ${n.text}`);
  }

  return zeilen.join('\n');
}
