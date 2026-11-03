// ─────────────────────────────────────────────────────────────────────────────
// Gutachten-PDF vom Server holen (Briefbogen „dezent"), herunterladen und die
// EasyDocs-Ablage melden — EIN Weg für Netto-, Renten- und Erlaubnis-Gutachten.
//
// Die Routen (/api/pro/gutachten/*) legen das PDF automatisch in der Akte ab
// und melden das im Kopf `X-EasyDocs` (abgelegt:<fach> | fehler:<grund>).
// Der Download kommt immer — die Ablage darf scheitern, nie das Gutachten.
// ─────────────────────────────────────────────────────────────────────────────

const LOGIN_HINWEIS = 'Keine gültige Sitzung — bitte neu anmelden.';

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

/** Kopf `X-EasyDocs` → { abgelegt:boolean, fach:string, grund:string }. */
export function easyDocsStatus(kopf) {
  const roh = String(kopf ?? '');
  const [art, rest = ''] = roh.split(':');
  let text = '';
  try {
    text = decodeURIComponent(rest);
  } catch {
    text = rest;
  }
  if (art === 'abgelegt') return { abgelegt: true, fach: text, grund: '' };

  return { abgelegt: false, fach: '', grund: text || (roh ? 'unbekannt' : 'keine Rückmeldung') };
}

/**
 * @param {string} pfad  z. B. '/api/pro/gutachten/netto'
 * @param {object} body
 * @param {string} [dateinameRueckfall]
 * @returns {Promise<{ dateiname:string, easyDocs:{abgelegt,fach,grund}, logo:'eingesetzt'|'fehlt' }>}
 */
export async function gutachtenPdfLaden(pfad, body, dateinameRueckfall = 'Gutachten.pdf') {
  const token = suiteToken();
  const antwort = await fetch(pfad, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(body ?? {})
  });
  if (!antwort.ok) {
    const d = await antwort.json().catch(() => ({}));
    throw new Error(
      d?.error || (antwort.status === 401 ? LOGIN_HINWEIS : `HTTP ${antwort.status}`)
    );
  }
  const blob = await antwort.blob();
  const kopf = antwort.headers.get('Content-Disposition') || '';
  const dateiname = /filename="([^"]+)"/.exec(kopf)?.[1] || dateinameRueckfall;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);

  return {
    dateiname,
    easyDocs: easyDocsStatus(antwort.headers.get('X-EasyDocs')),
    logo: antwort.headers.get('X-Logo') === 'eingesetzt' ? 'eingesetzt' : 'fehlt'
  };
}

/** Einheitlicher Meldetext nach dem Download (für toast). */
export function ablageMeldung(ergebnis) {
  const e = ergebnis?.easyDocs;
  if (!e) return 'PDF erstellt.';

  return e.abgelegt
    ? `PDF erstellt und in EasyDocs abgelegt${e.fach ? ` (${e.fach})` : ''}.`
    : `PDF erstellt — Ablage in EasyDocs nicht möglich: ${e.grund}.`;
}
