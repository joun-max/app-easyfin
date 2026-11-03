// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — EINZIGER Datenzugang der Oberfläche (Browser-Seite).
//
// Der Original-Stand hielt die Tarife im localStorage
// (`modernisierung_widget_tariffs_v4`, Legacy `…_v3`). Nativ liegen sie in der
// easyhypo-Datenbank (Collection `easymodtarifs`, mandantengetrennt über orgId);
// die Routen unter /api/easymod/* greifen dort DIREKT über mongoose zu
// (src/server/suiteDb.js + src/server/modelle/EasyModTarif.js).
//
// localStorage wird nur noch EINMAL gelesen: altbestandLesen() holt einen
// eventuell vorhandenen v4-/v3-Stand aus dem Browser, damit er über den
// Import-Weg in die Datenbank übernommen werden kann. Geschrieben wird dorthin
// nichts mehr.
//
// Kein iframe, kein Cross-Origin: alle Aufrufe gehen an eigene Suite-Routen.
// ─────────────────────────────────────────────────────────────────────────────
import { BEISPIEL_TARIFE, BLANKO_KATALOG } from './konstanten';
import { normalisiereTarif, nurKatalogfelder } from './formatierung';

const BASIS = '/api/easymod';

/** Schlüssel des Original-Stands im Browser (nur noch zum Auslesen). */
export const ALTBESTAND_SCHLUESSEL = 'modernisierung_widget_tariffs_v4';
/** Vorgängerschlüssel; wird berücksichtigt, wenn v4 fehlt. */
export const ALTBESTAND_SCHLUESSEL_LEGACY = ['modernisierung_widget_tariffs_v3'];

/** Bearer-Token des eingeloggten Suite-Nutzers (nur im Browser vorhanden). */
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

async function ruf(pfad, { method = 'GET', body } = {}) {
  const token = suiteToken();
  const antwort = await fetch(`${BASIS}${pfad}`, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const daten = await antwort.json().catch(() => ({}));

  return { ok: antwort.ok, status: antwort.status, daten };
}

/* ── Tarife ───────────────────────────────────────────────────────────────── */

/**
 * Alle Tarife des Mandanten.
 *
 * Fällt die Datenbank oder die Sitzung aus, kommt die Oberfläche mit den
 * Demo-Tarifen weiter (quelle: 'beispiel') — sie bleibt dann bedienbar und
 * zeigt den Hinweis, statt leer dazustehen. Gespeichert wird in dem Fall
 * nichts; jeder Schreibversuch meldet den Fehler ehrlich durch.
 */
export async function ladeTarife() {
  const rueckfall = {
    ok: false,
    tarife: BEISPIEL_TARIFE.map(normalisiereTarif),
    quelle: 'beispiel',
    hinweis:
      'Tarife konnten nicht geladen werden — angezeigt werden die mitgelieferten Demo-Tarife. Änderungen werden nicht gespeichert.'
  };
  try {
    const { ok, daten } = await ruf('/tarife');
    if (!ok || !Array.isArray(daten?.tarife)) {
      return { ...rueckfall, hinweis: daten?.error || rueckfall.hinweis };
    }

    // Die Route antwortet bei Sitzungs- oder DB-Ausfall bewusst mit HTTP 200
    // und `{ tarife: [], quelle: 'fallback' }` statt mit einem Fehlerstatus —
    // ihr Kopfkommentar sagt dazu: „die Oberfläche zeigt dann ihre Demo-Tarife
    // und bleibt bedienbar". Genau das ist bis 06.08.2026 NICHT passiert: der
    // Rückfall hing allein an `!ok`, und 200 + leeres Array lief glatt durch.
    // Die Beratung stand dann vor „Kein Treffer — prüfe den Betrag", ohne zu
    // erfahren, dass überhaupt keine Tarife geladen wurden.
    if (daten.quelle === 'fallback') {
      return { ...rueckfall, hinweis: daten.hinweis || rueckfall.hinweis };
    }

    return {
      ok: true,
      tarife: daten.tarife.map(normalisiereTarif),
      quelle: daten.quelle || 'datenbank',
      hinweis: daten.hinweis || ''
    };
  } catch {
    return rueckfall;
  }
}

/** Neuen Tarif anlegen. Liefert den normalisierten Datensatz zurück. */
export async function legeTarifAn(tarif) {
  const { ok, daten } = await ruf('/tarife', { method: 'POST', body: nurKatalogfelder(tarif) });

  return { ok, tarif: daten?.tarif ? normalisiereTarif(daten.tarif) : null, fehler: daten?.error };
}

/** Bestehenden Tarif überschreiben. */
export async function aktualisiereTarif(id, tarif) {
  const { ok, daten } = await ruf(`/tarife/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: nurKatalogfelder(tarif)
  });

  return { ok, tarif: daten?.tarif ? normalisiereTarif(daten.tarif) : null, fehler: daten?.error };
}

/** Tarif löschen. */
export async function loescheTarif(id) {
  const { ok, daten } = await ruf(`/tarife/${encodeURIComponent(id)}`, { method: 'DELETE' });

  return { ok, fehler: daten?.error };
}

/**
 * Mehrere Tarife auf einmal übernehmen — der Weg für JSON-Import,
 * „Demo-Tarife laden" und die Einmal-Übernahme des localStorage-Altbestands.
 *
 * `ersetzen: true` löscht den bisherigen Bestand des Mandanten vorher. Das
 * entspricht dem Original (handleImport() ersetzte das gesamte Array), ist aber
 * destruktiv — die Oberfläche fragt vorher nach.
 */
export async function importiereTarife(liste, { ersetzen = true } = {}) {
  const { ok, daten } = await ruf('/tarife', {
    method: 'POST',
    body: { ersetzen, tarife: (liste || []).map(nurKatalogfelder) }
  });

  return {
    ok,
    tarife: Array.isArray(daten?.tarife) ? daten.tarife.map(normalisiereTarif) : [],
    fehler: daten?.error
  };
}

/**
 * Altbestand aus dem Browser-localStorage (v4, sonst v3). Wird NICHT
 * geschrieben und nicht gelöscht — nur angeboten, damit ein Nutzer, der den
 * alten iframe-Stand benutzt hat, seine Tarife übernehmen kann.
 */
export function altbestandLesen() {
  if (typeof window === 'undefined') return null;
  const versuche = [ALTBESTAND_SCHLUESSEL, ...ALTBESTAND_SCHLUESSEL_LEGACY];
  for (const schluessel of versuche) {
    try {
      const roh = window.localStorage.getItem(schluessel);
      if (!roh) continue;
      const geparst = JSON.parse(roh);
      if (Array.isArray(geparst) && geparst.length) {
        return { schluessel, tarife: geparst.map(normalisiereTarif) };
      }
    } catch {
      /* kaputter Eintrag — nächsten Schlüssel probieren */
    }
  }

  return null;
}

/* ── Blankodarlehen ───────────────────────────────────────────────────────── */

/**
 * Blanko-Katalog. Bei nicht erreichbarer Route greift der mitgelieferte
 * Katalog (identisch zum Serverstand) — die Karten bleiben sichtbar.
 */
export async function ladeBlankoProdukte() {
  try {
    const { ok, daten } = await ruf('/blanko-produkte');
    if (!ok || !Array.isArray(daten?.produkte) || !daten.produkte.length) {
      return { produkte: BLANKO_KATALOG, quelle: 'fallback' };
    }

    return { produkte: daten.produkte, quelle: daten.quelle || 'katalog' };
  } catch {
    return { produkte: BLANKO_KATALOG, quelle: 'fallback' };
  }
}

/**
 * Aus Bibi gelerntes Blanko-Wissen zu einem Anbieter (additiv).
 * Fehler und leere Ergebnisse führen zu einer leeren Liste — der Block bleibt
 * dann unsichtbar, genau wie im Original.
 */
export async function ladeBlankoWissen(anbieter) {
  const name = String(anbieter || '').trim();
  if (!name) return [];
  try {
    const { ok, daten } = await ruf(`/blanko-wissen?anbieter=${encodeURIComponent(name)}`);
    if (!ok || !Array.isArray(daten?.hinweise)) return [];

    return daten.hinweise.filter((h) => h && String(h).trim()).map((h) => String(h));
  } catch {
    return [];
  }
}

/**
 * Logo-Quelle eines Anbieters. Explizites logoUrl gewinnt, sonst der
 * namensbasierte Bibi-Logo-Endpunkt (/api/bibi/banken/logo). Der liefert immer
 * ein Bild — kuratiertes Marken-SVG, Favicon oder Initialen-Platzhalter.
 *
 * Der Pfad trug bis 06.08.2026 kein banken-Segment und zeigte damit auf eine
 * Route, die es in dieser App nie gab — weshalb hier durchgehend keine
 * Anbieterlogos ankamen. Seit 02.09.2026 sind ALLE Bibi-Routen nativ
 * (/api/bibi/*), ein Durchreicher existiert nicht mehr.
 */
export function logoQuelle(produkt) {
  if (produkt?.logoUrl) return produkt.logoUrl;
  if (produkt?.anbieter) {
    return `/api/bibi/banken/logo?name=${encodeURIComponent(produkt.anbieter)}`;
  }

  return '';
}
