// ─────────────────────────────────────────────────────────────────────────────
// Client-Zugriffe der Projektübersicht (Kundenansicht).
//
// Drei Quellen, bewusst getrennt:
//   1. Projekte + Fälle   → EasyFin-API (Shiv-Backend) über die bestehenden
//                           Services in src/services/api/private/*  — hier NICHT
//                           gekapselt, die Seite ruft sie direkt auf.
//   2. EasyImmo-Objekte   → src/moduleNativ/easyimmo/datenquelle.js
//                           (objekteLaden → GET /api/easyimmo/hypo/immo-objekte).
//                           Bewusst WIEDERVERWENDET statt nachgebaut.
//   3. Verknüpfungen      → /api/kundenprojekte/verknuepfung (diese Datei).
//
// Muster übernommen aus src/views/pages/customers/kundenanlageDienste.js:
// Suite-Bearer + same-origin-Cookie, weil die EasyFin-API stateful prüft
// (Bearer allein → 401 AUTH_FAILED) und die Suite-Route beides durchreicht.
// ─────────────────────────────────────────────────────────────────────────────
import { objekteLaden } from '@/moduleNativ/easyimmo/datenquelle';
import LocalServices from '@/services/LocalServices';

const BASIS = '/api/kundenprojekte';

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
  const roh = await antwort.text();
  let daten = null;
  try {
    daten = roh ? JSON.parse(roh) : null;
  } catch {
    daten = null;
  }
  if (!antwort.ok) {
    const fehler = new Error(daten?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    throw fehler;
  }

  return daten;
}

/** Gespeicherte Verknüpfungen des Kunden: { projektId: immoObjektId }. */
export async function verknuepfungenLaden(kundeId) {
  const antwort = await fetch(
    `${BASIS}/verknuepfung?externeKundeId=${encodeURIComponent(kundeId)}`,
    { credentials: 'same-origin', headers: kopfzeilen() }
  );

  return auswerten(antwort);
}

/** Verknüpfung setzen — NUR aus einer Nutzeraktion heraus aufrufen. */
export async function verknuepfungSetzen({
  kundeId,
  projektId,
  immoObjektId,
  quelle = 'manuell',
  adressSchluessel = ''
}) {
  const antwort = await fetch(`${BASIS}/verknuepfung`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: kopfzeilen({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      externeKundeId: kundeId,
      externeProjektId: projektId,
      immoObjektId,
      quelle,
      adressSchluessel
    })
  });

  return auswerten(antwort);
}

/** Verknüpfung lösen (löscht NUR den Verweis, nie das EasyImmo-Objekt). */
export async function verknuepfungLoesen({ kundeId, projektId }) {
  const antwort = await fetch(
    `${BASIS}/verknuepfung?externeKundeId=${encodeURIComponent(kundeId)}` +
      `&externeProjektId=${encodeURIComponent(projektId)}`,
    { method: 'DELETE', credentials: 'same-origin', headers: kopfzeilen() }
  );

  return auswerten(antwort);
}

/**
 * EasyImmo-Objekte des Mandanten (für Auto-Match und manuelle Auswahl).
 * Fehler werden zu einer leeren Liste — ohne EasyImmo-Zugang (401 →
 * Demo-Modus des Moduls) muss die Projektübersicht trotzdem funktionieren.
 */
export async function immoObjekteLaden(limit = 200) {
  try {
    const { liste } = await objekteLaden({ seite: 1, limit, sortierung: '-updatedAt' });

    return Array.isArray(liste) ? liste : [];
  } catch {
    return [];
  }
}
