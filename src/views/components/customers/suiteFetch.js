/**
 * fetch() gegen die Suite-Routen (/api/kunden/…) mit Bearer aus dem
 * localStorage + Cookie-Sitzung — dasselbe Muster wie in der
 * Kundenzusammenführung (customers/[id]/kundenzusammenfuhrung). Liefert
 * { ok, status, daten } und wirft NIE (Netzwerkfehler ⇒ ok:false, status 0).
 */
export function suiteToken() {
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

export async function suiteFetch(url, { method = 'GET', body } = {}) {
  try {
    const token = suiteToken();
    const antwort = await fetch(url, {
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const daten = await antwort.json().catch(() => ({}));

    return { ok: antwort.ok, status: antwort.status, daten };
  } catch (fehler) {
    return { ok: false, status: 0, daten: { error: fehler?.message || 'Netzwerkfehler' } };
  }
}

/** Fehlertext einer Antwort (Klartext der Route, sonst HTTP-Status). */
export const fehlerText = (r) =>
  typeof r?.daten?.error === 'string' ? r.daten.error : `HTTP ${r?.status ?? 0}`;
