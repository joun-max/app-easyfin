// ─────────────────────────────────────────────────────────────────────────────
// kfz · Client-Zugriff auf /api/pro/kfz/*. EINZIGE Stelle im Browser, die diese
// Routen ruft. Muster: src/pro/nativ/module/antragsteller-basis/dienste.js —
// Suite-Bearer + same-origin-Cookie, weil die EasyFin-API stateful prüft
// (Bearer allein → 401 AUTH_FAILED).
// ─────────────────────────────────────────────────────────────────────────────
import LocalServices from '@/services/LocalServices';

const BASIS = '/api/pro/kfz';

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

function kopfzeilen(extra = {}) {
  const token = suiteToken();

  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra
  };
}

async function auswerten(antwort) {
  const text = await antwort.text();
  let daten = null;
  try {
    daten = text ? JSON.parse(text) : null;
  } catch {
    daten = null;
  }
  if (!antwort.ok) {
    const fehler = new Error(daten?.hint || daten?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    throw fehler;
  }

  return daten;
}

/** Datei → base64 (ohne data:-Präfix), wie im Original per FileReader. */
export function dateiAlsBase64(datei) {
  return new Promise((aufloesen, ablehnen) => {
    const leser = new FileReader();
    leser.onload = () => aufloesen(String(leser.result).split(',')[1] || '');
    leser.onerror = () => ablehnen(new Error('Datei konnte nicht gelesen werden'));
    leser.readAsDataURL(datei);
  });
}

/** fzStartScan(): Fahrzeugschein/-brief per Vision auslesen. */
export async function scheinAnalysieren({ base64, mediaType, dateiname }) {
  const antwort = await fetch(`${BASIS}/schein-analyse`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: kopfzeilen({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ base64, mediaType, dateiname })
  });

  return auswerten(antwort);
}

/** fzKiWert(): KI-Wertindikation (Opus) zum erfassten Fahrzeug. */
export async function wertIndikation({
  typ,
  marke,
  modell,
  baujahr,
  km,
  farbe,
  zustand,
  erfassterMarktwert,
  kennzeichen
}) {
  const antwort = await fetch(`${BASIS}/wertindikation`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: kopfzeilen({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      typ,
      marke,
      modell,
      baujahr,
      km,
      farbe,
      zustand,
      erfassterMarktwert,
      kennzeichen
    })
  });

  return auswerten(antwort);
}

/** Einheitlicher Klartext für die typischen Fehlerlagen der beiden Routen. */
export function fehlerText(fehler, standard) {
  if (fehler?.status === 401) {
    return 'Sitzung abgelaufen — bitte neu anmelden. Es wurde nichts ausgewertet.';
  }
  if (fehler?.status === 503) {
    return 'ANTHROPIC_API_KEY ist auf dem Server nicht gesetzt — es wurde nichts ausgewertet.';
  }
  if (fehler?.status === 413) return 'Datei zu groß (maximal 4 MB).';
  if (fehler?.status === 415) return 'Nur PDF, JPG, PNG oder WEBP werden ausgewertet.';

  return fehler?.message || standard;
}
