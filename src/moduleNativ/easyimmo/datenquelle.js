// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — einziger Datenzugriffspunkt des Moduls.
//
// Die Objektdaten liegen in der Suite-Datenbank (dieselbe Mongo wie easyhypo,
// Modelle ImmoObjekt und Kunde). Seit dem Datenschicht-Umzug greift die Suite
// DIREKT darauf zu:
// die Routen unter src/pages/api/easyimmo/hypo/ lesen und schreiben über
// @/server/suiteDb (mongoose), statt HTTP-Anfragen an easyhypo weiterzureichen.
//
//   GET/POST              /api/easyimmo/hypo/immo-objekte           nativ
//   GET/PATCH/PUT/DELETE  /api/easyimmo/hypo/immo-objekte/:id       nativ
//   GET/POST              /api/easyimmo/hypo/kunden                 nativ
//   GET/POST              /api/easyimmo/hypo/kunden/:id/baufi-projekte  nativ
//   GET                   /api/easyimmo/hypo/auth/me                nativ
//   POST                  /api/easyimmo/hypo/immo-objekte/:id/workflow  nativ
//
// Pfade und Antwortformen sind gegenüber der Proxy-Zeit unverändert — für die
// Modulseite ändert sich nichts.
//
// Auch der Reservierungs-Workflow ist nativ: Die Aktionen 'easyfin-link' und
// 'besichtigung' verschicken ihre E-Mails über den portierten System-Mailer
// (src/server/mailer.js, SMTP-Env wie in easyhypo) und legen die
// EasyBaufi-Vorgänge (Case/Antragsteller/Immobilie/Lead) direkt über die
// portierten Modelle an — siehe
// src/pages/api/easyimmo/hypo/immo-objekte/[id]/workflow.js.
// Einen Durchreicher an die alte easyhypo-App gibt es seit 03.09.2026 nicht
// mehr — das Modul kennt keinen easyhypo-Server.
//
// Anmeldung: Die nativen Routen prüfen den Suite-Bearer-Token serverseitig
// (validate-token) und lösen daraus den easyhypo-Mandanten auf. Der Token wird
// deshalb bei jedem Aufruf mitgeschickt (suiteToken() aus ./suiteToken.js —
// gemeinsam mit ExposeImportBlock.jsx, das /api/easyimmo/expose-import direkt
// ruft; Muster wie in src/moduleNativ/easyref/datenquelle.js).
//
// Kein weiterer localStorage-Zustand: die Sitzungszustände (Kalender-Konten,
// Exposé-Interessent, Kalendermonat) bleiben bewusst im React-State.
// ─────────────────────────────────────────────────────────────────────────────
import { suiteToken } from './suiteToken';

/** Same-Origin-Präfix der EasyImmo-Datenrouten (nativ). */
const PROXY = '/api/easyimmo/hypo';

/** Fehler mit HTTP-Status, damit der Aufrufer 401 → Demo-Modus erkennen kann. */
export class ApiFehler extends Error {
  constructor(nachricht, status) {
    super(nachricht);
    this.name = 'ApiFehler';
    this.status = status;
  }
}

async function api(pfad, opt = {}) {
  const token = suiteToken();
  let antwort;
  try {
    antwort = await fetch(`${PROXY}${pfad}`, {
      ...opt,
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        // Ohne Token antworten die nativen Routen mit 401 → Modul schaltet in
        // den Demo-Modus (siehe unten).
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opt.headers ?? {})
      }
    });
  } catch (e) {
    throw new ApiFehler('Datenzugriff nicht erreichbar', 0);
  }

  if (antwort.status === 204) return null;

  const j = await antwort.json().catch(() => ({}));

  if (antwort.status === 401) throw new ApiFehler('Nicht angemeldet', 401);
  if (!antwort.ok)
    throw new ApiFehler(j?.error || j?.message || `HTTP ${antwort.status}`, antwort.status);

  return j;
}

/** Server-Dokument → UI-Objekt (id als String, wie fromServer im Original). */
export function vomServer(d) {
  return { ...d, id: String(d?._id ?? d?.id ?? '') };
}

// ── Objekte ──────────────────────────────────────────────────────────────────

/**
 * Objektliste laden. Anders als das Original (limit=200-Vollladung) wird hier
 * serverseitig geblättert; die Metadaten kommen mit zurück.
 * filter: { q, status, vermarktungsart, vf, betreuer }
 */
export async function objekteLaden({
  seite = 1,
  limit = 50,
  sortierung = '-updatedAt',
  filter = {}
} = {}) {
  const params = new URLSearchParams();
  params.set('page', String(seite));
  params.set('limit', String(Math.min(200, Math.max(1, limit))));
  params.set('sort', sortierung);
  ['q', 'status', 'vermarktungsart', 'vf', 'betreuer'].forEach((k) => {
    const v = filter[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') params.set(k, String(v).trim());
  });

  const j = await api(`/immo-objekte?${params.toString()}`);
  const liste = Array.isArray(j?.data) ? j.data : [];
  return {
    liste: liste.map(vomServer),
    seite: Number(j?.page ?? seite),
    limit: Number(j?.limit ?? limit),
    gesamt: Number(j?.total ?? liste.length),
    seiten: Number(j?.totalPages ?? 1)
  };
}

/** Einzelobjekt (Detailansicht / Reload nach Workflow). */
export async function objektLaden(id) {
  const j = await api(`/immo-objekte/${encodeURIComponent(id)}`);
  return vomServer(j?.data ?? j);
}

/** Anlage — die Objektnummer vergibt der Server (IMMO-<10000+n+1>). */
export async function objektAnlegen(daten) {
  const j = await api('/immo-objekte', { method: 'POST', body: JSON.stringify(daten) });
  return vomServer(j?.data ?? j);
}

/** Teiländerung (jede Feldänderung des Karten-Editors). */
export async function objektAendern(id, patch) {
  const j = await api(`/immo-objekte/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch)
  });
  return vomServer(j?.data ?? j);
}

/** Löschen — im Original bewusst NICHT verdrahtet, hier für spätere Nutzung. */
export function objektLoeschen(id) {
  return api(`/immo-objekte/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// ── Interessenten ────────────────────────────────────────────────────────────
//
// ACHTUNG (Lost-Update): Das Original schreibt die KOMPLETTE interessenten-Liste
// per PATCH zurück. Solange es keine Sub-Route
//   POST/PATCH/DELETE /api/immo-objekte/:id/interessenten
// gibt, bleibt dieses Verhalten erhalten — gekapselt an genau einer Stelle,
// damit die Umstellung später ein Einzeiler ist.
export function interessentenSchreiben(id, interessenten) {
  return objektAendern(id, { interessenten });
}

// ── Workflow (Reservierungs-/Finanzierungsstrecke) ───────────────────────────

/**
 * POST /api/easyimmo/hypo/immo-objekte/:id/workflow (nativ)
 * action: 'easyfin-link' | 'sa-eingegangen' | 'bewertung' | 'reservierung'
 *       | 'aufheben' | 'verkauft' | 'besichtigung'
 */
export function workflow(id, nutzlast) {
  return api(`/immo-objekte/${encodeURIComponent(id)}/workflow`, {
    method: 'POST',
    body: JSON.stringify(nutzlast)
  });
}

// ── Kundenstamm (Interessent / Eigentümer) ───────────────────────────────────

/** Kundensuche für die Auswahl-Modale (max. 15 Treffer wie im Original). */
export async function kundenSuchen(q, limit = 15) {
  const params = new URLSearchParams();
  params.set('limit', String(limit));
  if (q) params.set('q', q);
  const j = await api(`/kunden?${params.toString()}`);
  const liste = Array.isArray(j?.data) ? j.data : Array.isArray(j) ? j : [];
  return liste.map((k) => {
    const name = [k.vorname, k.nachname].filter(Boolean).join(' ') || k.firmenname || '—';
    const mail = (k.kontakte || []).find((x) => x.typ === 'email');
    const tel = (k.kontakte || []).find((x) => x.typ === 'mobil' || x.typ === 'telefon');
    return {
      id: String(k._id),
      name,
      kontakt: mail ? mail.wert : '',
      tel: tel ? tel.wert : '',
      cid: k.customerId || ''
    };
  });
}

/** Neuen Privatkunden anlegen (Modal „Neuen Kunden anlegen"). */
export async function kundeAnlegen({ vorname, nachname, email, telefon }) {
  const kontakte = [
    email ? { typ: 'email', wert: email, favorit: true } : null,
    telefon ? { typ: 'mobil', wert: telefon } : null
  ].filter(Boolean);
  const j = await api('/kunden', {
    method: 'POST',
    body: JSON.stringify({ kundentyp: 'privatkunde', vorname, nachname, kontakte })
  });
  return j?.data ?? j;
}

/** Objekt als Bestandsimmobilie beim Eigentümer-Kunden übernehmen. */
export function alsBestandsimmobilie(kundeId, immoObjektId) {
  return api(`/kunden/${encodeURIComponent(kundeId)}/baufi-projekte`, {
    method: 'POST',
    body: JSON.stringify({
      action: 'import-immo',
      immoObjektId,
      phase: 'bestand',
      status: 'Bestand'
    })
  });
}

// ── Partner-ID für den Widget-Einbettungscode ────────────────────────────────

export async function partnerIdLaden() {
  try {
    const j = await api('/auth/me');
    return (j?.user && j.user.sub) || '';
  } catch (e) {
    return '';
  }
}

// ── Straßenbild-Recherche (Street View / Mapillary) ─────────────────────────

/**
 * Sucht zur Objektadresse ein echtes Straßenbild.
 *
 * Läuft NICHT über den /hypo-Präfix, sondern über die eigene Suite-Route
 * /api/easyimmo/strassenbild — dort liegen die Anbieter-Schlüssel serverseitig
 * (GOOGLE_MAPS_KEY, MAPILLARY_TOKEN), damit sie nicht im Browser landen.
 *
 * → { adresse, geo, streetview: { verfuegbar, stand, bildUrl, uebernahmeErlaubt },
 *     mapillary: { verfuegbar, bildUrl, autor, lizenz, stand, uebernahmeErlaubt } }
 */
export async function strassenbildSuchen(objektId) {
  const token = suiteToken();
  const r = await fetch(`/api/easyimmo/strassenbild?objekt=${encodeURIComponent(objektId)}`, {
    credentials: 'same-origin',
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  }).catch(() => null);
  if (!r) throw new ApiFehler('Straßenbild-Dienst nicht erreichbar', 0);
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new ApiFehler('Nicht angemeldet', 401);
  if (!r.ok) throw new ApiFehler(j?.error || `HTTP ${r.status}`, r.status);

  return j;
}

// ── KI-Texte (Pollinations Text-API — kein Key, läuft über den Browser) ──────

/**
 * Drei Texte parallel. Rückgabe: { desc?, textLage?, textAusst? } oder null,
 * wenn keiner der Texte die 30-Zeichen-Mindestlänge erreicht.
 */
export async function kiTexteHolen(prompts) {
  const base = 'https://text.pollinations.ai/';
  const clean = (t) =>
    String(t || '')
      .replace(/^["'\s]+|["'\s]+$/g, '')
      .slice(0, 1500);
  try {
    const [d, l, a] = await Promise.all(
      [
        fetch(base + encodeURIComponent(prompts.desc)),
        fetch(base + encodeURIComponent(prompts.textLage)),
        fetch(base + encodeURIComponent(prompts.textAusst))
      ].map((p) => p.then((r) => (r.ok ? r.text() : '')).catch(() => ''))
    );
    const patch = {};
    if (clean(d).length > 30) patch.desc = clean(d);
    if (clean(l).length > 30) patch.textLage = clean(l);
    if (clean(a).length > 30) patch.textAusst = clean(a);
    return Object.keys(patch).length ? patch : null;
  } catch (e) {
    return null;
  }
}
