// Portiert aus easyhypo: lib/bibi/extractVertriebsinfo.ts (Logik 1:1, Typen entfernt).
//
// ⚑ NUR SERVERSEITIG verwenden (API-Route / getServerSideProps): liest
//   process.env.ANTHROPIC_API_KEY. Deshalb bewusst NICHT aus index.js
//   re-exportiert — sonst landet der Aufruf im Client-Bundle.
/**
 * KI-Anreicherung für Bibi-Mail-Ingest (Spec S3 / Vertriebsinfo-Mailauslese).
 *
 * Extrahiert aus einer Vertriebsinfo-Mail strukturierte Felder (Bank,
 * Änderungsart, Gültigkeit, Stichpunkt-Zusammenfassung) via Anthropic Messages
 * API (raw fetch, keine SDK-Abhängigkeit — Repo-Konvention).
 *
 * Best-effort: Bei fehlendem Key, HTTP-Fehler, Timeout oder Refusal wird `null`
 * zurückgegeben — der Ingest speichert dann unverändert den Rohtext. Die
 * Extraktion darf den Ingest NIE scheitern lassen.
 *
 * Env: ANTHROPIC_API_KEY, optional BIBI_EXTRACT_MODEL
 * (Default 'claude-haiku-4-5' — günstig; auf 'claude-opus-4-8' setzbar).
 */

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';
const DEFAULT_MODEL = 'claude-haiku-4-5';
const TEXT_MAX = 12000; // Zeichen Mailtext, die an die Extraktion gehen

export const VERTRIEBSINFO_ARTEN = [
  'Konditionsänderung',
  'Verfügbarkeit',
  'Aktion',
  'Schulung',
  'Prozess',
  'Sonstiges'
];

/**
 * @typedef {Object} VertriebsinfoExtrakt
 * @property {string} bank
 * @property {string} art              eine der VERTRIEBSINFO_ARTEN
 * @property {string} zusammenfassung  Markdown-Stichpunkte (deutsch)
 * @property {string} gueltigAb        ISO-Datum 'YYYY-MM-DD' oder ''
 * @property {string} gueltigBis       ISO-Datum 'YYYY-MM-DD' oder ''
 * @property {string[]} tags
 */

const SYSTEM_PROMPT = [
  'Du extrahierst aus einer Vertriebs-/Konditions-E-Mail eines Baufinanzierungs-',
  'Pools oder einer Bank strukturierte Eckdaten für eine interne Wissensdatenbank.',
  'Antworte ausschließlich über das vorgegebene JSON-Format. Regeln:',
  '- "bank": Name der absendenden Bank/Gesellschaft, normalisiert (z. B. "HUK",',
  '  "Sparkasse Bremen"). Leerstring, wenn nicht erkennbar.',
  '- "art": grobe Einordnung der Nachricht.',
  '- "zusammenfassung": 1–6 deutsche Markdown-Stichpunkte ("- ...") mit den',
  '  konkreten Fakten (was ändert sich, Zinssatz/Beleihung/Programm, Region).',
  '  Keine Floskeln, keine Anrede, keine Wiederholung des Betreffs.',
  '- "gueltigAb"/"gueltigBis": ISO-Datum YYYY-MM-DD, sonst Leerstring. Nicht raten.',
  '- "tags": 0–6 kurze Schlagworte (klein, ohne #), z. B. "zins", "beleihung".'
].join('\n');

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    bank: { type: 'string' },
    art: { type: 'string', enum: [...VERTRIEBSINFO_ARTEN] },
    zusammenfassung: { type: 'string' },
    gueltigAb: { type: 'string' },
    gueltigBis: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } }
  },
  required: ['bank', 'art', 'zusammenfassung', 'gueltigAb', 'gueltigBis', 'tags']
};

/**
 * true, wenn die Extraktion aktiv ist (Key gesetzt).
 * @returns {boolean}
 */
export function extractionConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function normalizeDate(v) {
  if (typeof v !== 'string') return '';
  const m = v.match(/^\d{4}-\d{2}-\d{2}/);

  return m ? m[0] : '';
}

/**
 * Vertriebsinfo-Mail → strukturierter Extrakt (oder null, wenn nicht möglich).
 * @param {{betreff?: string, von?: string, text?: string}} input
 * @returns {Promise<VertriebsinfoExtrakt|null>}
 */
export async function extractVertriebsinfo(input) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  if (!input?.betreff && !input?.text) return null;

  const model = process.env.BIBI_EXTRACT_MODEL || DEFAULT_MODEL;
  const userInhalt =
    `Betreff: ${input.betreff || ''}\n` +
    `Von: ${input.von || ''}\n\n` +
    `${(input.text || '').slice(0, TEXT_MAX)}`;

  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': ANTHROPIC_VERSION
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userInhalt }],
        output_config: { format: { type: 'json_schema', schema: SCHEMA } }
      }),
      signal: AbortSignal.timeout(20_000)
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error(`[bibi] Anthropic-Extraktion HTTP ${res.status}: ${body.slice(0, 300)}`);

      return null;
    }

    const data = await res.json();
    if (data?.stop_reason === 'refusal') return null;

    const textBlock = Array.isArray(data?.content)
      ? data.content.find((b) => b?.type === 'text')
      : null;
    if (!textBlock?.text) return null;

    const parsed = JSON.parse(textBlock.text);
    const art = VERTRIEBSINFO_ARTEN.includes(parsed?.art) ? parsed.art : 'Sonstiges';
    const tags = Array.isArray(parsed?.tags)
      ? parsed.tags
          .filter((t) => typeof t === 'string' && t.trim())
          .map(String)
          .slice(0, 6)
      : [];

    return {
      bank: typeof parsed?.bank === 'string' ? parsed.bank.trim() : '',
      art,
      zusammenfassung:
        typeof parsed?.zusammenfassung === 'string' ? parsed.zusammenfassung.trim() : '',
      gueltigAb: normalizeDate(parsed?.gueltigAb),
      gueltigBis: normalizeDate(parsed?.gueltigBis),
      tags
    };
  } catch (e) {
    console.error('[bibi] Vertriebsinfo-Extraktion fehlgeschlagen:', e?.message || e);

    return null;
  }
}
