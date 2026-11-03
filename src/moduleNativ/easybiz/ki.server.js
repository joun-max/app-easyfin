// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — KI-Texte (NUR aus API-Routen importieren).
//
// Zwei Aufgaben, beide aus dem HTML-Embed portiert:
//   1. auswertung(firmaRegister) — Kurzanalyse der Handelsregisterdaten für den
//      Reiter AUSWERTUNG (Original: runAnalyse/auswPrompt).
//   2. stbMail(...)              — Entwurf der Steuerberater-E-Mail aus den
//      angehakten Unterlagen/Rückfragen (Original: generateStbEmail).
//
// Der Prompt-Wortlaut ist wörtlich übernommen. Modell und SDK folgen dem Muster
// von src/pages/api/ai/beziehung-vorschlag.js: der ANTHROPIC_API_KEY wird
// ausschließlich serverseitig gehalten; das Embed sprach dafür eine
// easyhypo-Route /api/ai/messages an, die es in der Suite nicht gibt.
// ─────────────────────────────────────────────────────────────────────────────
import Anthropic from '@anthropic-ai/sdk';

const MODELL = 'claude-opus-5';
const TIMEOUT_MS = 30000;

function klient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    const fehler = new Error('KI-Auswertung nicht konfiguriert');
    fehler.status = 503;
    fehler.hint = 'ANTHROPIC_API_KEY in der Server-Umgebung setzen.';
    throw fehler;
  }

  return new Anthropic({ apiKey, timeout: TIMEOUT_MS });
}

function anschriftOf(d) {
  const sitz = d?.plzOrt && d.plzOrt !== '—' ? d.plzOrt : d?.sitz || '';

  return { sitz, full: [d?.strasse, sitz].filter((x) => x && x !== '—').join(', ') };
}

function statusOf(d) {
  const aktiv = d?.aktiv !== false;
  const txt =
    { active: 'aktiv', inactive: 'gelöscht/inaktiv', liquidation: 'in Liquidation' }[d?.status] ||
    (aktiv ? 'aktiv' : 'inaktiv');

  return { aktiv, txt };
}

/** Prompt der Firmen-Kurzanalyse — Wortlaut 1:1 aus auswPrompt(). */
export function auswertungsPrompt(d) {
  const a = anschriftOf(d);
  const st = statusOf(d);
  const vert =
    d?.vertreter && d.vertreter.length
      ? d.vertreter.map((v) => v.name + (v.rolle ? ` (${v.rolle})` : '')).join(', ')
      : '–';

  return (
    'Du bist Firmenkunden-Analyst bei einem Finanzierungsvermittler (Kontext: Kapitalbeschaffung / Gewerbekredit). ' +
    'Erstelle eine kompakte, sachliche Kurzanalyse (Plain-Text, max. 280 Wörter, klare Abschnitte mit Überschriften) auf Basis der folgenden Handelsregisterdaten. ' +
    'Decke ab: 1) Einordnung (Rechtsform, Status, Unternehmensalter), 2) Auffälligkeiten/Risiken (z. B. gelöscht/inaktiv, geringes Stammkapital, junges Unternehmen), ' +
    '3) Eignung für Kapitalbeschaffung mit kurzer Begründung, 4) empfohlene nächste Prüfschritte und Unterlagen. ' +
    'Erfinde keine Zahlen; bewerte nur die gegebenen Daten und kennzeichne Unsicherheiten.\n\n' +
    'FIRMENDATEN:\n' +
    `- Name: ${d?.name || '–'}\n` +
    `- Rechtsform: ${d?.rechtsform || '–'}\n` +
    `- Status: ${st.txt}\n` +
    `- HR-Nummer: ${d?.hrNummer || '–'}\n` +
    `- Registergericht: ${d?.registerGericht || '–'}\n` +
    `- Sitz: ${a.full || a.sitz || '–'}\n` +
    `- Stammkapital: ${d?.kapital || '–'}\n` +
    `- Gegründet: ${d?.gruendung ? String(d.gruendung).slice(0, 10) : '–'}\n` +
    `- Unternehmensgegenstand: ${d?.gegenstand || '–'}\n` +
    `- Vertretungsberechtigte: ${vert}\n`
  );
}

/** Kurzanalyse erzeugen → { text, erstelltAm }. */
export async function auswertung(firmaRegister) {
  if (!firmaRegister?.name) {
    return { status: 400, daten: { error: 'Keine Firmendaten für die Analyse' } };
  }
  const antwort = await klient().messages.create({
    model: MODELL,
    max_tokens: 1500,
    messages: [{ role: 'user', content: auswertungsPrompt(firmaRegister) }]
  });
  const text = (antwort.content || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text || '')
    .join('')
    .trim();
  if (!text) return { status: 502, daten: { error: 'Analyse fehlgeschlagen' } };

  return { status: 200, daten: { text, erstelltAm: new Date().toISOString() } };
}

/** Prompt der Steuerberater-E-Mail — Wortlaut 1:1 aus generateStbEmail(). */
export function stbPrompt({ kanzlei, mandant, dokumente, fragen }) {
  const docsText = dokumente.length
    ? `=== FEHLENDE UNTERLAGEN ===\n${dokumente.map((d, i) => `${i + 1}. ${d.label}: ${d.sub || ''}`).join('\n')}`
    : '';
  const fragenText = fragen.length
    ? `=== OFFENE RÜCKFRAGEN AUS BILANZANALYSE ===\n${fragen
        .map((f, i) => `${i + 1}. [${f.kat}] ${f.label}\n   ${f.detail || ''}`)
        .join('\n\n')}`
    : '';

  return `Du bist ein erfahrener Kreditanalyst bei Kredithaus24.
Verfasse eine professionelle, knappe E-Mail auf Deutsch an die Steuerberatungskanzlei "${kanzlei}" bezüglich des Mandanten "${mandant}".

${docsText}

${fragenText}

Regeln:
- Formeller, sachlicher Ton (Sehr geehrte Damen und Herren)
- Fasse fehlende Unterlagen und Rückfragen klar strukturiert zusammen
- Bitte um Rückmeldung innerhalb von 5 Werktagen
- Kredithaus24-Signatur am Ende
- Kein Markdown, nur Plain-Text
- Maximal 350 Wörter`;
}

/** E-Mail-Entwurf erzeugen → { betreff, text }. Versendet NICHTS. */
export async function stbMail(eingabe) {
  const dokumente = Array.isArray(eingabe?.dokumente) ? eingabe.dokumente : [];
  const fragen = Array.isArray(eingabe?.fragen) ? eingabe.fragen : [];
  if (!dokumente.length && !fragen.length) {
    return { status: 400, daten: { error: 'Bitte mindestens einen Punkt auswählen.' } };
  }
  const kanzlei = String(eingabe?.kanzlei || '').trim() || 'die Steuerberatungskanzlei';
  const mandant = String(eingabe?.mandant || '').trim() || 'den Mandanten';

  const antwort = await klient().messages.create({
    model: MODELL,
    max_tokens: 1500,
    messages: [{ role: 'user', content: stbPrompt({ kanzlei, mandant, dokumente, fragen }) }]
  });
  const text = (antwort.content || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text || '')
    .join('')
    .trim();
  if (!text) return { status: 502, daten: { error: 'Entwurf fehlgeschlagen' } };

  // Betreffbildung wörtlich wie im Original (Bedingungsketten inklusive).
  const betreff = `Kreditprüfung ${mandant} – ${dokumente.length ? 'Fehlende Unterlagen &' : ''}${
    fragen.length ? ' Rückfragen' : ''
  }`
    .trim()
    .replace(/–\s*$/, '')
    .trim();

  return { status: 200, daten: { betreff, text } };
}

/** KI-Fehler → { status, daten } (kein Stacktrace nach außen). */
export function kiFehlerAntwort(fehler) {
  if (fehler?.status === 503) {
    return { status: 503, daten: { error: fehler.message, hint: fehler.hint } };
  }

  return { status: 502, daten: { error: 'KI-Dienst nicht erreichbar' } };
}
