// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Client-Zugriffe der Darlehenskarte. EINZIGE Stelle im
// Browser, die /api/pro/bilanz-vollausbau/referenzzins sowie /api/bibi/banken
// und /api/bibi/wissen für dieses Modul ruft.
// Muster: src/pro/nativ/module/kfz/kfzDienste.js — Suite-Bearer aus
// LocalServices plus same-origin-Cookie (die EasyFin-API prüft stateful,
// Bearer allein → 401 AUTH_FAILED).
// ─────────────────────────────────────────────────────────────────────────────
import LocalServices from '@/services/LocalServices';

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

/**
 * Bundesbank-Import des Referenzzinses.
 * Ersetzt importReferenzzinsBundesbank() des Originals (dort Nachschlagetabelle).
 *
 * @param {{art?: 'pfandbrief'|'bund'|'mfi', jahre?: number, datum?: string}} p
 */
export async function referenzzinsLaden({ art = 'pfandbrief', jahre, datum } = {}) {
  const query = new URLSearchParams({ art });
  if (jahre) query.set('jahre', String(Math.round(jahre)));
  if (datum) query.set('datum', String(datum).slice(0, 10));

  const antwort = await fetch(`/api/pro/bilanz-vollausbau/referenzzins?${query.toString()}`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: kopfzeilen()
  });

  return auswerten(antwort);
}

/**
 * Live-Anreicherung der Sonderprodukte aus Bibi.
 * Port von openSonderprodukteModal(), Original Z. 19063–19078: dort die
 * easyhypo-Routen bibi-banken → Namens-Match → bibi-wiki?bankId=…&kategorie=
 * Konditionen. Diese Pfade existieren in der Suite NICHT (auch nicht mehr über
 * einen Durchreicher, Stand 02.09.2026); hier heißen die Routen
 * /api/bibi/banken (Schnellsuche `q`) und /api/bibi/wissen (Filter `bankId`, `typ`).
 *
 * Schlägt der Aufruf fehl (kein Login, kein Backend), bleibt es beim
 * kuratierten Katalog — genau wie im Original („best effort").
 *
 * @returns {Promise<{bank: object|null, eintraege: object[]}>}
 */
export async function sonderprodukteAnreichern(bankName) {
  const name = String(bankName ?? '').trim();
  if (!name) return { bank: null, eintraege: [] };

  const bAntwort = await fetch(`/api/bibi/banken?q=${encodeURIComponent(name)}&limit=8`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: kopfzeilen()
  });
  const banken = (await auswerten(bAntwort))?.banken ?? [];
  if (!banken.length) return { bank: null, eintraege: [] };

  // Namens-Match wie im Original: beidseitiges includes, damit „ING" auch
  // „ING-DiBa" trifft und „Stadtsparkasse München" auf „Sparkasse" fällt.
  const klein = name.toLowerCase();
  const bank =
    banken.find((b) => {
      const bn = String(b?.name ?? '').toLowerCase();

      return bn === klein || bn.includes(klein) || klein.includes(bn);
    }) ?? banken[0];

  if (!bank?.id) return { bank: null, eintraege: [] };

  const wAntwort = await fetch(
    // typ mehrfach anhängen — wissenSuchen() macht daraus $in; eine
    // Komma-Liste bliebe ein einziger (unbekannter) Typ.
    `/api/bibi/wissen?bankId=${encodeURIComponent(bank.id)}&typ=kondition&typ=produktregel&limit=12`,
    { method: 'GET', credentials: 'same-origin', headers: kopfzeilen() }
  );
  const eintraege = (await auswerten(wAntwort))?.data ?? [];

  return { bank, eintraege };
}
