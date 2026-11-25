// ─────────────────────────────────────────────────────────────────────────────
// Verträge — EINZIGE Datenzugriffsschicht der Oberfläche (Browser-Seite).
//
// Die Oberfläche spricht ausschliesslich die eigenen /api/vertraege/*- und
// /api/blaudirekt/abgleich-Routen an; die greifen serverseitig DIREKT über
// mongoose auf die easyhypo-Datenbank zu (src/server/suiteDb.js +
// src/server/modelle/Vertrag.js). Genau derselbe Bestand, den easyhypo
// unter /kunden/[id] im Reiter „Verträge" zeigt (Übergangs-Datenbank).
//
// Kein localStorage für Fachdaten — die Persistenz ist vollständig serverseitig.
// Gelesen wird nur der Suite-Bearer (Muster: moduleNativ/antragsturbo).
// ───────────────────────────────────────────────────────────────────────────── // hr@dmaxos.com

const BASIS = '/api/vertraege';

const LOGIN_HINWEIS = 'Nicht angemeldet — bitte in der Suite einloggen.';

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

function qs(params) {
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
  const antwort = await fetch(pfad, {
    method,
    // Der `sessionId`-Cookie muss mitlaufen: die EasyFin-API prüft den Token
    // stateful (siehe moduleNativ/easybiz/sitzung.server.js).
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (antwort.status === 204) return null;
  const d = await antwort.json().catch(() => ({}));
  if (antwort.status === 401) throw new Error(d?.error || LOGIN_HINWEIS);
  if (!antwort.ok) {
    const fehler = new Error(d?.error || `HTTP ${antwort.status}`);
    fehler.status = antwort.status;
    fehler.daten = d;
    throw fehler;
  }

  return d;
}

/* ── Kundenbrücke ─────────────────────────────────────────────────────────── */

/**
 * Ist dieser Suite-Kunde mit einem easyhypo-Kundensatz verknüpft?
 * `profil` liefert die Signale für die Vorschlagssuche, falls nicht.
 *
 * @param {string} externeKundeId Kunden-Id der EasyFin-API (Route /customers/<id>/…)
 * @param {{vorname?, nachname?, firma?, geburtsdatum?, email?, plz?, strasse?}} [profil]
 */
export function brueckeLaden(externeKundeId, profil = {}) {
  return ruf(`${BASIS}/bruecke${qs({ externeKundeId, ...profil })}`);
}

/**
 * EINEN Bestandskandidaten diesem Kunden zuordnen (Knopf „Zuordnen").
 *
 * Schreibt genau eine Verknüpfung. Steht für den Kunden schon eine ANDERE
 * Zuordnung, antwortet die Route mit 409 und `daten.bestehend` — dann muss die
 * Oberfläche die bestehende Zuordnung zeigen und den Aufruf mit
 * `uebersteuern: true` wiederholen. Nichts wird stillschweigend überschrieben.
 *
 * @param {{externeKundeId: string, kundeId: string, uebersteuern?: boolean,
 *   profil?: object}} p `profil` liefert nur den Signalbeleg (Server rechnet neu).
 */
export function brueckeSetzen({ externeKundeId, kundeId, uebersteuern = false, profil = {} }) {
  return ruf(`${BASIS}/bruecke`, {
    method: 'POST',
    body: { externeKundeId, kundeId, ...(uebersteuern ? { uebersteuern: true } : {}), ...profil }
  });
}

/* ── Verträge ─────────────────────────────────────────────────────────────── */

/** Vertragsliste des Kunden (neueste zuerst). */
export function vertraegeLaden(externeKundeId, { limit = 200 } = {}) {
  return ruf(`${BASIS}${qs({ externeKundeId, limit })}`);
}

/** Neuen Vertrag/Antrag anlegen (vertragstyp: fremd | eigen | serviciert). */
export function vertragAnlegen(daten) {
  return ruf(BASIS, { method: 'POST', body: daten });
}

/** Vertrag teilweise aktualisieren — nur übergebene Felder werden gesetzt. */
export function vertragSpeichern(vertragId, aenderungen) {
  return ruf(`${BASIS}/${vertragId}`, { method: 'PATCH', body: aenderungen });
}

/** Einzelnen Vertrag löschen (Rückfrage stellt die Oberfläche). */
export function vertragLoeschen(vertragId) {
  return ruf(`${BASIS}/${vertragId}`, { method: 'DELETE' });
}

/* ── Ereignisverlauf ──────────────────────────────────────────────────────── */

export function ereignisseLaden(vertragId, { limit = 100 } = {}) {
  return ruf(`${BASIS}/events${qs({ vertragId, limit })}`);
}

/** Notiz zum Vertrag (Quelle 'vermittler' setzt der Server). */
export function ereignisAnlegen({ vertragId, titel, detail, typ = 'notiz' }) {
  return ruf(`${BASIS}/events`, { method: 'POST', body: { vertragId, titel, detail, typ } });
}

/* ── Bestandsdokumente (Verlauf/Historie am Bestandskunden) ───────────────── */

/** Metadaten der Bestandsdokumente (kundedocuments) über die Brücke — nur lesen. */
export function bestandsdokumenteLaden(externeKundeId, { limit = 200 } = {}) {
  return ruf(`${BASIS}/dokumente${qs({ externeKundeId, limit })}`);
}

/* ── Dokument→Vertrag-Zuordnung + KI-Auslese ──────────────────────────────── */

/**
 * Automatische Zuordnung aller noch nicht zugeordneten Dokumente des Kunden —
 * nur eindeutige Signale (VSN, eindeutige Gesellschaft), nichts wird geraten.
 */
export function dokumenteZuordnen(externeKundeId) {
  return ruf(`${BASIS}/dokumente-zuordnen`, { method: 'POST', body: { externeKundeId } });
}

/** Manuelle Zuordnung EINES Dokuments (vertragId null hebt sie wieder auf). */
export function dokumentVertragSetzen(dokumentId, vertragId) {
  return ruf(`${BASIS}/dokumente/${dokumentId}`, { method: 'PATCH', body: { vertragId } });
}

/**
 * KI-Auslese der zugeordneten Dokumente EINES Vertrags — ergänzt serverseitig
 * ausschliesslich leere Vertragsfelder (nichts wird überschrieben).
 */
export function vertragKiAuslese(vertragId) {
  return ruf(`${BASIS}/ki-auslese`, { method: 'POST', body: { vertragId } });
}

/* ── Bestandsobjekte (EasyBaufi-Antragsteller-Bestand) ────────────────────── */

/** Objekte + Darlehen/Grundschulden + Vermögensübersicht — nur lesen. */
export function bestandsobjekteLaden(externeKundeId) {
  return ruf(`${BASIS}/bestandsobjekte${qs({ externeKundeId })}`);
}

/**
 * Detailkredit- & Sicherheitenansicht EINES Objekts — live aus der Fallakte
 * (Auslauf, freier Beleihungsraum, Live-Restschuld, § 489, Abt. II,
 * Wohneinheiten). Wird erst beim Aufklappen der Kachel geholt.
 *
 * @param {{fallId:string, immoRef:string, caseId?:string}[]} quellen
 *        Quellfälle der Kachel, jüngster zuerst.
 */
export function objektSicherheitenLaden(quellen) {
  return ruf(`${BASIS}/objekt-sicherheiten${qs({ quellen: JSON.stringify(quellen ?? []) })}`);
}

/* ── Kundenobjekt-Zentrale (Plaketten) ────────────────────────────────────── */

/** Gespeicherte Kundenobjekte (Plaketten-Kacheln) — nur lesen. */
export function kundenobjekteLaden(externeKundeId) {
  return ruf(`${BASIS}/kundenobjekte${qs({ externeKundeId })}`);
}

/**
 * Importlauf der Objekt-Zentrale (HANDOVER Teil 1): sammelt Bestands- und
 * Finanzierungsobjekte aus allen EasyFin-Fällen des Kunden und upsertet die
 * KundenObjekte (Plakette bleibt bei Re-Import stabil). NUR auf Klick.
 */
export function kundenobjekteImportieren(externeKundeId) {
  return ruf(`${BASIS}/kundenobjekte`, { method: 'POST', body: { externeKundeId } });
}

/**
 * Besitz-Bestätigung einer Objektkachel (Martin 12.08.2026: „Besitz bestätigen
 * muss auswählbar sein") — nur Aufwertung offen→broker→grundbuch; Rückstufung
 * beantwortet die Route mit 409.
 */
export function kundenobjektBestaetigen(externeKundeId, objektId, status = 'broker') {
  return ruf(`${BASIS}/kundenobjekte`, {
    method: 'PATCH',
    body: { externeKundeId, objektId, status }
  });
}

/** Kundenobjekt löschen (Plakette bleibt verbraucht; Re-Import legt neu an). */
export function kundenobjektLoeschen(externeKundeId, objektId) {
  return ruf(`${BASIS}/kundenobjekte`, {
    method: 'DELETE',
    body: { externeKundeId, objektId }
  });
}

/** EasyImmo-Exposé am Kundenobjekt verankern (Teil 4; wird nur EINMAL gesetzt). */
export function kundenobjektExposeSetzen(externeKundeId, objektId, easyImmoExposeId) {
  return ruf(`${BASIS}/kundenobjekte`, {
    method: 'PATCH',
    body: { externeKundeId, objektId, easyImmoExposeId }
  });
}

/**
 * Objektart manuell wechseln (Martin 20.08.2026: „einen button … das ein
 * Bestandsobjekt noch ein Projekt ist"). Der Importlauf stuft nur
 * projekt→bestand automatisch hoch — der manuelle Rückweg läuft hierüber.
 */
export function kundenobjektArtSetzen(externeKundeId, objektId, art) {
  return ruf(`${BASIS}/kundenobjekte`, {
    method: 'PATCH',
    body: { externeKundeId, objektId, art }
  });
}

/**
 * Eigentümer aus der Kundendatenbank zuordnen (Martin 20.08.2026);
 * eigentuemer = { kundeId, name } setzt, null entfernt die Zuordnung.
 */
/**
 * Objektbild ermitteln (Martin 21.08.2026) — Kaskade Unterlagen → Street View
 * → KI. `quelle` leer lässt die Route selbst wählen; ein gesetzter Wert
 * erzwingt eine Stufe (z. B. „neu generieren").
 */
/**
 * ALLE verfügbaren Bildquellen nebeneinander holen — zum Vergleich, ohne zu
 * speichern (Martin 24.08.2026: „dann können wir erkennen welche qualität
 * besser ist"). Die KI ist bewusst nicht dabei, sie kostet je Aufruf Geld.
 */
/**
 * Street-View-Bild über den Proxy laden und als Objekt-URL zurückgeben.
 *
 * WARUM NICHT DIREKT als `background: url(...)`: Der Proxy verlangt eine
 * geprüfte Sitzung, ein Hintergrundbild schickt aber keinen Bearer-Token mit —
 * die Kachel blieb weiß (Befund 24.08.2026). Deshalb wird das Bild hier mit
 * Token geholt und als Blob-URL eingehängt. Der Aufrufer muss die URL beim
 * Aufräumen mit `URL.revokeObjectURL` freigeben.
 */
export async function objektBildProxyLaden(pfad) {
  const token = suiteToken();
  const antwort = await fetch(pfad, {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  if (!antwort.ok) throw new Error(`Bild nicht ladbar (HTTP ${antwort.status})`);

  return URL.createObjectURL(await antwort.blob());
}

export function objektBildKandidaten(externeKundeId, objektId) {
  return ruf(`${BASIS}/objekt-bild`, {
    method: 'POST',
    body: { externeKundeId, objektId, alle: true }
  });
}

export function objektBildErmitteln(externeKundeId, objektId, quelle = '') {
  return ruf(`${BASIS}/objekt-bild`, {
    method: 'POST',
    body: { externeKundeId, objektId, quelle }
  });
}

/**
 * Bestandsdarlehen als Verträge übernehmen. OHNE `anlegen` ist es eine reine
 * Vorschau — geschrieben wird erst mit `anlegen: true`.
 */
export function darlehenUebernahme(externeKundeId, anlegen = false) {
  return ruf(`${BASIS}/darlehen-uebernahme`, {
    method: 'POST',
    body: { externeKundeId, anlegen }
  });
}

export function kundenobjektEigentuemerSetzen(externeKundeId, objektId, eigentuemer) {
  return ruf(`${BASIS}/kundenobjekte`, {
    method: 'PATCH',
    body: { externeKundeId, objektId, eigentuemer }
  });
}

/**
 * Grundbuch-Gegencheck (Teil 6): Auszug als base64 zur KI-Analyse der
 * Abteilung I — reine Analyse, setzt selbst KEINEN Status. Bei passt=true
 * bestätigt die Oberfläche über kundenobjektBestaetigen(…, 'grundbuch').
 */
export function grundbuchGegencheck(externeKundeId, objektId, datei, zusatzNamen) {
  return ruf(`${BASIS}/grundbuch-gegencheck`, {
    method: 'POST',
    body: {
      externeKundeId,
      objektId,
      dateiBase64: datei.base64,
      dateiTyp: datei.typ,
      dateiName: datei.name,
      ...(Array.isArray(zusatzNamen) && zusatzNamen.length ? { zusatzNamen } : {})
    }
  });
}

/**
 * Plaketten-Lookup der Fallansicht (HANDOVER Teil 3, lesend): matcht die
 * Objektadresse des Falls auf ein KundenObjekt. → { treffer|null }
 */
export function plaketteSuchen({ strasse, hausnr, plz, ort }) {
  return ruf(`${BASIS}/plakette${qs({ strasse, hausnr, plz, ort })}`);
}

/* ── blau-direkt-Sync ─────────────────────────────────────────────────────── */

/**
 * Auto-Brücke direkt nach dem blau-direkt-Kundenimport: die blaudirekt-Kunden-Id
 * macht die Zuordnung deterministisch; mit AMEISE-Anbindung werden die Verträge
 * sofort mitimportiert. Best-effort — Fehler brechen den Import nicht.
 */
export function importBrueckeAnlegen({ externeKundeId, blaudirektId, profil = {} }) {
  return ruf('/api/blaudirekt/import-bruecke', {
    method: 'POST',
    body: { externeKundeId, blaudirektId, profil }
  });
}

/** Lazy-Vertragssync des verknüpften AMEISE-Kunden (Server drosselt selbst). */
export function bestandSyncKunde(externeKundeId, { force = false } = {}) {
  return ruf('/api/blaudirekt/sync-kunde', {
    method: 'POST',
    body: { externeKundeId, ...(force ? { force: true } : {}) }
  });
}

/* ── blau-direkt-Abgleich ─────────────────────────────────────────────────── */

/**
 * VORSCHAU des Kundenabgleichs — schreibt garantiert nichts.
 * Ergebnis: { zusammenfassung, gematcht[], unsicher[], nurSuite[], nurBlaudirekt[] }
 */
/**
 * KEIN `limit`-Standard mehr (17.08.2026). Vorher stand hier `limit = 500` und
 * wurde immer mitgeschickt. Serverseitig gilt
 * `Number(body.limit) || SUITE_LIMIT_STANDARD` — eine mitgesendete 500 ist
 * truthy und gewinnt. Die Anhebung auf 20.000 in abgleich.js lief deshalb ins
 * Leere; die Oberfläche zeigte weiter „Suite-Kunden: 500" samt Kappungs-Hinweis,
 * und jeder Kunde jenseits der ersten 500 blieb ungematcht (Martins Befund am
 * Kunden Baluch). Ohne Feld entscheidet allein der Server.
 */
export function abgleichVorschau({ limit } = {}) {
  return ruf('/api/blaudirekt/abgleich', {
    method: 'POST',
    body: { trocken: true, ...(limit ? { limit } : {}) }
  });
}

/**
 * SCHREIBLAUF: legt die fehlenden Verknüpfungen der eindeutigen Treffer an.
 * Nur nach ausdrücklicher Bestätigung im Dialog aufrufen — additiv, es wird
 * nichts überschrieben oder gelöscht.
 */
/* ── Kunden-Massenimport (Bestand → Suite) ────────────────────────────────── */

/**
 * VORSCHAU des Massenimports — schreibt garantiert nichts.
 * Ergebnis: { zusammenfassung, kandidaten[], hinweis }
 */
export function massenimportVorschau({ nurMitVertraegen = true, max } = {}) {
  return ruf('/api/blaudirekt/kunden-massenimport', {
    method: 'POST',
    body: { nurMitVertraegen, ...(max ? { max } : {}) }
  });
}

/**
 * SCHREIBLAUF: legt fehlende Suite-Kunden aus dem blau-direkt-Bestand an und
 * setzt deren Brücken. Nur nach ausdrücklicher Bestätigung aufrufen — additiv,
 * es wird nichts überschrieben oder gelöscht.
 */
export function massenimportAnlegen({ nurMitVertraegen = true, max } = {}) {
  return ruf('/api/blaudirekt/kunden-massenimport', {
    method: 'POST',
    body: { anlegen: true, nurMitVertraegen, ...(max ? { max } : {}) }
  });
}

/** Ohne `limit`-Standard — Begründung siehe abgleichVorschau(). */
export function abgleichZuordnen({ limit, externeKundeIds } = {}) {
  return ruf('/api/blaudirekt/abgleich', {
    method: 'POST',
    body: {
      zuordnen: true,
      ...(limit ? { limit } : {}),
      ...(externeKundeIds ? { externeKundeIds } : {})
    }
  });
}

/**
 * Bestandsdokument ÖFFNEN (Datei holen und in einem Tab anzeigen).
 *
 * Warum nicht einfach `<a href="/api/vertraege/dokumente/<id>/datei">`?
 * Eine Browser-Navigation trägt keinen Authorization-Header. Die Route fällt
 * dann auf das `sessionId`-Cookie zurück (sitzung() nimmt es seit 03.09.2026
 * von sich aus an; der frühere Schalter `cookieGenuegt` ist entfallen), und
 * genau dieser Weg scheitert auf der Vorserie: der serverseitige
 * POST {api}/auth/refresh mit dem Cookie liefert keinen frischen Token →
 * 401 „Sitzung ungültig oder abgelaufen" für JEDES Bestandsdokument, obwohl
 * die Sitzung im Browser gültig ist (30.08.2026 live belegt: derselbe Aufruf
 * MIT Bearer liefert 200 und 537 KB PDF).
 *
 * Deshalb holt die Oberfläche die Datei auf demselben Weg wie alle anderen
 * Daten — mit Bearer — und zeigt sie aus einem Blob an. Der Cookie-Weg der
 * Route bleibt als Rückfall bestehen (geteilte Links, Handy).
 *
 * @param {string} dokumentId  Id aus der Bestandsliste (`doc.id`)
 * @param {Window|null} [fenster]  vorab im Klick synchron geöffneter Tab —
 *   ohne ihn blockt der Browser das späte window.open() als Popup.
 */
export async function bestandsdokumentOeffnen(dokumentId, fenster = null) {
  const token = suiteToken();
  let antwort;
  try {
    antwort = await fetch(`${BASIS}/dokumente/${dokumentId}/datei`, {
      credentials: 'include',
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
    });
  } catch (fehler) {
    if (fenster && !fenster.closed) fenster.close();
    throw new Error(`Dokument nicht erreichbar: ${fehler.message}`);
  }
  if (!antwort.ok) {
    const d = await antwort.json().catch(() => ({}));
    if (fenster && !fenster.closed) fenster.close();
    throw new Error(
      d?.error || (antwort.status === 401 ? LOGIN_HINWEIS : `HTTP ${antwort.status}`)
    );
  }
  const blob = await antwort.blob();
  const url = URL.createObjectURL(blob);
  if (fenster && !fenster.closed) fenster.location.href = url;
  else window.open(url, '_blank', 'noopener');
  // Erst freigeben, wenn der Tab die Datei geladen hat — sofortiges revoke
  // zeigt im neuen Tab eine leere Seite.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
