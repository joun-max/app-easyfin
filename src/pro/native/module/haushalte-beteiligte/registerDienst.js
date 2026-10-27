// ─────────────────────────────────────────────────────────────────────────────
// Client-Zugriff auf den Handelsregister-Proxy der Pro-Akte.
// EINZIGE Stelle im Browser, die /api/pro/haushalte-beteiligte/firmen ruft.
// Muster wörtlich wie src/moduleNativ/easybiz/datenquelle.js (Suite-Bearer +
// same-origin-Cookie, damit die stateful Token-Prüfung der EasyFin-API greift).
// ─────────────────────────────────────────────────────────────────────────────
import LocalServices from '@/services/LocalServices';

const BASIS = '/api/pro/haushalte-beteiligte/firmen';

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

async function ruf(params) {
  const token = suiteToken();
  const antwort = await fetch(`${BASIS}?${new URLSearchParams(params).toString()}`, {
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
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

/** openFirmaCheck-Pendant: Trefferliste zum Firmennamen. */
export async function sucheFirma(name, limit = 8) {
  const daten = await ruf({ suche: name, limit: String(limit) });

  return Array.isArray(daten?.treffer) ? daten.treffer : [];
}

/**
 * firmaWaehlen-Pendant: Detailsatz zum Treffer. Fällt wie im Original auf die
 * Trefferdaten zurück, wenn der Detailabruf scheitert — der Nutzer soll seine
 * Auswahl nicht verlieren, nur weil openregister.de gerade zickt.
 */
export async function holeFirmaDetail(treffer) {
  let detail = null;
  try {
    const j = await ruf({ id: treffer?.companyId ?? '' });
    if (j?.gefunden) detail = j;
  } catch {
    detail = null;
  }
  if (!detail) {
    detail = {
      gefunden: true,
      name: treffer?.name ?? '',
      rechtsform: treffer?.rechtsform ?? null,
      hrNummer: treffer?.hrNummer ?? null,
      registerGericht: treffer?.ort ?? null,
      companyId: treffer?.companyId ?? null,
      vertreter: []
    };
  }
  detail.companyId = detail.companyId || treffer?.companyId || null;
  detail.abgefragtAm = new Date().toISOString();

  return detail;
}
