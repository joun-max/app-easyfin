// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — EINZIGER Datenzugang der Oberfläche (Browser).
//
// Das Original (public/bibi-modul.html) arbeitete gegen den localStorage:
// bibiApiSync() lief EINMAL vor dem Render, schrieb das API-Ergebnis in
// `bibi_banks` & Co., danach lief die ganze Kartei nur noch gegen den Browser.
// Ein Zurückschreiben in die Datenbank gab es NICHT — jede Bearbeitung blieb im
// Browser liegen und wurde beim nächsten Reload überschrieben.
//
// Nativ ist der localStorage vollständig weg. Alle Aufrufe gehen an eigene
// Suite-Routen unter /api/bibi/banken/*, die direkt über mongoose auf die
// easyhypo-Datenbank zugreifen (src/server/suiteDb.js).
//
// Kein iframe, kein Cross-Origin, keine CDN.
// ─────────────────────────────────────────────────────────────────────────────

const BASIS = '/api/bibi/banken';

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

function suchstring(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    p.set(k, String(v));
  });
  const s = p.toString();

  return s ? `?${s}` : '';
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
  if (!antwort.ok) {
    const fehler = new Error(daten?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    throw fehler;
  }

  return daten;
}

/* ── Anbieterliste & Detailsatz ───────────────────────────────────────────── */

/** Gesamtbestand der Kartei (keine Sortierung — Speicherreihenfolge wie im Original). */
export function bankenLaden({ status, kategorie } = {}) {
  return ruf(`${suchstring({ status, kategorie })}`);
}

/** Ein Anbieter inkl. Profil, Produkten, Kontakten, Notizen, Dokumenten. */
export function bankLaden(id) {
  return ruf(`/${encodeURIComponent(id)}`);
}

/** Neuen Produktanbieter anlegen. */
export function bankAnlegen(daten) {
  return ruf('', { method: 'POST', body: daten });
}

/**
 * Stammsatz und/oder Partnerprofil speichern.
 * @param {string} id
 * @param {{ stamm?: object, profil?: object }} daten
 */
export function bankSpeichern(id, daten) {
  return ruf(`/${encodeURIComponent(id)}`, { method: 'PATCH', body: daten });
}

/* ── Kinddaten: Kontakte · Notizen · Produkte ─────────────────────────────── */

export function unterdatenLaden(art, bankId) {
  return ruf(`/unterdaten${suchstring({ art, bankId })}`);
}

export function unterdatenAnlegen(art, bankId, daten) {
  return ruf(`/unterdaten${suchstring({ art })}`, { method: 'POST', body: { ...daten, bankId } });
}

export function unterdatenLoeschen(art, id) {
  return ruf(`/unterdaten${suchstring({ art, id })}`, { method: 'DELETE' });
}

/* ── Analysen (read-only, firmenweit) ─────────────────────────────────────── */

export function bilanzenLaden(bankId) {
  return ruf(`/analysen${suchstring({ art: 'bilanzen', bankId })}`);
}

export function zinsrasterLaden(bankId) {
  return ruf(`/analysen${suchstring({ art: 'zinsraster', bankId })}`);
}

export function qpKriterienLaden(bankId) {
  return ruf(`/analysen${suchstring({ art: 'qp-kriterien', bankId })}`);
}

/* ── Reverse Engineering ──────────────────────────────────────────────────── */

export function reverseLaden(bankId, produktName) {
  return ruf(`/reverse${suchstring({ bankId, produktName })}`);
}

export function hinweiseErfassen(daten) {
  return ruf('/reverse?aktion=hinweise', { method: 'POST', body: daten });
}

/** Erzeugt NUR einen Entwurf — es wird nichts versendet. */
export function anfrageEntwurf(bankId) {
  return ruf('/reverse?aktion=anfrage', { method: 'POST', body: { bankId } });
}

/* ── Logos ────────────────────────────────────────────────────────────────── */

/**
 * Direkt einbettbare Logo-URL (<img src=…>). Fällt serverseitig auf einen
 * deterministisch eingefärbten Initialen-SVG zurück.
 */
export function logoUrl({ bankId, name } = {}) {
  return `${BASIS}/logo${suchstring({ bankId, name })}`;
}
