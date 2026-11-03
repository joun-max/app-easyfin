// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — einziger Datenzugriffspunkt der Oberfläche.
//
// Der Browser spricht ausschließlich die eigenen Suite-Routen an:
//   POST /api/bibi/chat   → Antworttext (Anthropic-SDK, Persona serverseitig)
//   POST /api/bibi/speak  → Vertonung + Viseme-Spur (ElevenLabs, optional)
//
// Kein Schlüssel gelangt in den Client. Kein direkter Aufruf zu api.anthropic.com
// oder api.elevenlabs.io — beides läuft über die Routen, die Auth, Rate-Limit
// und Wissenskontext beisteuern.
//
// Es wird NICHTS persistiert: der Gesprächsverlauf lebt nur im React-State des
// Bereichs (bewusst — kein Kunden-/Personenbezug landet in der Datenbank), die
// Kalibrierung ebenfalls (kein localStorage, Suite-Bauregel).
// ─────────────────────────────────────────────────────────────────────────────

const BASIS = '/api/bibi';

/** Bearer-Token des eingeloggten Suite-Nutzers (Muster: easyref/datenquelle.js). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

async function ruf(pfad, koerper) {
  const token = suiteToken();
  const antwort = await fetch(`${BASIS}${pfad}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(koerper ?? {})
  });
  const daten = await antwort.json().catch(() => ({}));

  return { ok: antwort.ok, status: antwort.status, daten };
}

/**
 * Frage an Bibi stellen.
 *
 * @param {Array<{role:'user'|'assistant', content:string}>} messages voller Verlauf
 * @param {{stimme?: boolean}} [opt] stimme = true → Antwort wird vorgelesen
 *        (die Route trimmt die Persona dann auf reine Fließrede)
 * @returns {Promise<{ok:boolean, status:number, text:string, refused:boolean,
 *                    hinweis:string, fehler:string, quellen:Array<object>,
 *                    wissenBanken:string[], wissenHinweis:string}>}
 */
export async function frageStellen(messages, { stimme = false } = {}) {
  const { ok, status, daten } = await ruf('/chat', { messages, stimme: Boolean(stimme) });

  return {
    ok: ok && typeof daten?.text === 'string' && daten.text.length > 0,
    status,
    text: String(daten?.text ?? ''),
    refused: Boolean(daten?.refused),
    hinweis: String(daten?.hinweis ?? ''),
    fehler: daten?.error ? String(daten.error) : '',
    // Additive Felder der Route (seit 30.07.2026): welche Wissenseinträge in die
    // Antwort einflossen. Fehlen sie (Altstand der Route), bleibt es bei leeren
    // Listen — die Fußnote wird dann einfach nicht gezeigt.
    quellen: Array.isArray(daten?.quellen) ? daten.quellen : [],
    wissenBanken: Array.isArray(daten?.wissenBanken) ? daten.wissenBanken : [],
    wissenHinweis: String(daten?.wissenHinweis ?? ''),
    // Lernstrecke (31.07.2026): erkannte Vermittlermeldungen + Bestätigungssatz.
    lernen: Array.isArray(daten?.lernen) ? daten.lernen : [],
    lernHinweis: String(daten?.lernHinweis ?? '')
  };
}

/**
 * Antworttext vertonen (nur wenn die Sprachausgabe eingeschaltet ist).
 *
 * @param {string} text
 * @returns {Promise<{ok:boolean, audio:string, mime:string,
 *                    visemes:Array<{t:number,end:number,v:string}>, fehler:string}>}
 */
export async function textVertonen(text) {
  const { ok, daten } = await ruf('/speak', { text });

  return {
    ok: ok && typeof daten?.audio === 'string' && daten.audio.length > 0,
    audio: String(daten?.audio ?? ''),
    mime: String(daten?.mime ?? 'audio/mpeg'),
    visemes: Array.isArray(daten?.visemes) ? daten.visemes : [],
    fehler: daten?.error ? String(daten.error) : ''
  };
}
