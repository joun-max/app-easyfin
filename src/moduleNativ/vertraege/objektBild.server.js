/**
 * ── Objektbild eines Kundenobjekts: Quellenkaskade ───────────────────────────
 *
 * Martins Auftrag 21.08.2026: „wie auch die Objektbilder entweder gezogen aus
 * easydocs dateien oder streetview oder sonstiger datenquelle, wenn keine daten
 * gefunden wurden AI Bild generierung — anhand der Objektinformationen"
 *
 * REIHENFOLGE (bewusst, von belastbar nach erfunden):
 *   1. `dokument`   — ein echtes Foto aus den Unterlagen des Objekts (EasyDocs:
 *                     Exposé, Objektfoto, Grundbuch-Beiakte mit Bild). Das ist
 *                     die einzige Quelle, die das ECHTE Objekt zeigt.
 *   2. `streetview` — Google Street View Static. Zeigt das echte Haus, darf aber
 *                     laut Google NICHT gespeichert werden — deshalb wird nur
 *                     die Proxy-URL vermerkt, nie das Bild selbst. Braucht
 *                     GOOGLE_MAPS_KEY; fehlt der, wird die Stufe übersprungen.
 *   3. `ki`         — zuletzt: ein aus den Objektdaten GENERIERTES Bild
 *                     (Objektart, Baujahr, Wohnfläche, Ort). Das ist eine
 *                     Illustration, KEIN Abbild des Objekts — die Kachel muss
 *                     das kennzeichnen, sonst hält es jemand für ein Foto.
 *
 * Reine Logik, alias-frei (Assertions laufen mit nacktem `node`).
 */

/** Bilddateiendungen, die wir als Objektfoto akzeptieren. */
const BILD_ENDUNGEN = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * Unterlagen-Typen in absteigender Eignung als Objektbild. Ein Exposé zeigt
 * das Objekt, ein Grundbuchauszug so gut wie nie — deshalb die Rangfolge.
 */
const TYP_RANG = ['objektfoto', 'expose', 'exposé', 'bild', 'foto', 'immobilie'];

function text(w) {
  return String(w ?? '').trim();
}

function istBilddatei(pfad) {
  const p = text(pfad).toLowerCase().split('?')[0];

  return BILD_ENDUNGEN.some((e) => p.endsWith(e));
}

/**
 * Bestes Bild aus den Unterlagen des Objekts.
 *
 * @param {{unterlagen?:Array}} objekt
 * @returns {{url:string, name:string, typ:string}|null}
 */
export function bildAusUnterlagen(objekt) {
  const liste = Array.isArray(objekt?.unterlagen) ? objekt.unterlagen : [];
  const kandidaten = liste
    .map((u) => ({
      url: text(u?.mediaUrl) || text(u?.mediaPath),
      name: text(u?.name),
      typ: text(u?.typ).toLowerCase()
    }))
    .filter((u) => u.url && (istBilddatei(u.url) || istBilddatei(u.name)));

  if (!kandidaten.length) return null;

  // Nach Typ-Rang sortieren; unbekannte Typen hinten, Reihenfolge sonst stabil.
  const rang = (t) => {
    const i = TYP_RANG.findIndex((r) => t.includes(r));

    return i === -1 ? TYP_RANG.length : i;
  };
  const sortiert = [...kandidaten].sort((a, b) => rang(a.typ) - rang(b.typ));

  return sortiert[0];
}

/** Anschrift als eine Zeile — Eingabe für Geokodierung und KI-Beschreibung. */
export function anschriftZeile(objekt) {
  const a = objekt?.anschrift ?? {};

  return [
    [text(a.strasse), text(a.hausnr)].filter(Boolean).join(' '),
    [text(a.plz), text(a.ort)].filter(Boolean).join(' ')
  ]
    .filter(Boolean)
    .join(', ');
}

/** Objektart-Enums lesbar machen (EIN_FAMILIEN_HAUS → Einfamilienhaus). */
export function objektartText(roh) {
  const t = text(roh);
  if (!t) return '';

  return t
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .join('')
    .replace(/^./, (c) => c.toUpperCase());
}

/**
 * Prompt für die KI-Generierung — NUR aus erfassten Objektdaten.
 *
 * Bewusst nüchtern gehalten: keine Menschen, keine Marketing-Ästhetik, keine
 * Hausnummern oder Schilder. Das Bild soll eine sachliche Illustration sein,
 * die niemand mit einem Foto verwechselt, und es darf keine Angaben zeigen,
 * die wir nicht haben.
 */
export function kiPrompt(objekt) {
  const s = objekt?.stammdaten ?? {};
  const art = objektartText(s.objektart) || 'Wohnimmobilie';
  const teile = [
    `Sachliche, fotorealistische Außenansicht: ${art} in Deutschland.`,
    s.baujahr ? `Baujahr etwa ${s.baujahr} — Bauweise und Fassade dieser Epoche.` : '',
    s.flaeche ? `Wohnfläche etwa ${s.flaeche} m² — Größe entsprechend darstellen.` : '',
    text(objekt?.anschrift?.ort)
      ? `Typische Bauweise der Region ${text(objekt.anschrift.ort)}.`
      : '',
    'Tageslicht, neutrale Perspektive von der Straße, keine Menschen, keine Fahrzeuge,',
    'keine Hausnummern, keine Schilder, keine Schrift im Bild.',
    'Querformat, ruhiger Himmel.'
  ];

  return teile.filter(Boolean).join(' ');
}

/**
 * Welche Stufe ist als Nächstes dran?
 *
 * @param {object} objekt
 * @param {{streetviewKey?:boolean, kiKey?:boolean}} faehigkeiten
 * @returns {{quelle:'dokument'|'streetview'|'ki'|'', grund:string}}
 */
export function naechsteQuelle(objekt, faehigkeiten = {}) {
  if (bildAusUnterlagen(objekt)) return { quelle: 'dokument', grund: '' };
  if (!anschriftZeile(objekt)) {
    return {
      quelle: '',
      grund: 'Objekt hat keine Anschrift — kein Straßenbild und keine KI möglich'
    };
  }
  // Mapillary VOR Street View (Martins Entscheidung 24.08.2026: „mapillary ist
  // dann besser"): kostenlos, kein Vertrag, und CC BY-SA erlaubt das Speichern —
  // Street View verbietet genau das und muss bei jedem Aufruf neu geholt werden.
  if (faehigkeiten.mapillaryToken) return { quelle: 'mapillary', grund: '' };
  if (faehigkeiten.streetviewKey) {
    return { quelle: 'streetview', grund: 'Mapillary nicht konfiguriert (MAPILLARY_TOKEN fehlt)' };
  }
  if (faehigkeiten.kiKey) {
    return {
      quelle: 'ki',
      grund: 'Kein Straßenbild-Dienst konfiguriert (MAPILLARY_TOKEN/GOOGLE_MAPS_KEY fehlen)'
    };
  }

  return { quelle: '', grund: 'Weder Straßenbild-Dienst noch KI-Schlüssel hinterlegt' };
}

/** Anzeigetext der Herkunft — die Kachel MUSS die Quelle benennen. */
export const QUELLE_TEXT = {
  dokument: 'Foto aus den Unterlagen',
  mapillary: 'Mapillary — Straßenbild der Community (CC BY-SA 4.0)',
  streetview: 'Street View — Anzeige mit Quellenangabe, keine Speicherung',
  ki: 'KI-Illustration nach Objektdaten — kein echtes Foto',
  upload: 'Manuell hochgeladen'
};

/** Ist die Quelle ein echtes Abbild des Objekts? */
export function istEchtesFoto(quelle) {
  return ['dokument', 'mapillary', 'streetview', 'upload'].includes(quelle);
}

/**
 * Darf das Bild dauerhaft gespeichert werden?
 *
 * Der Unterschied ist lizenzrechtlich, nicht technisch: Mapillary steht unter
 * CC BY-SA 4.0 (Speichern erlaubt, Namensnennung Pflicht), Google Street View
 * untersagt das dauerhafte Ablegen der Bilddaten ausdrücklich. Bei Street View
 * wird deshalb NUR die Proxy-URL vermerkt.
 */
export function darfGespeichertWerden(quelle) {
  return quelle !== 'streetview';
}

/**
 * Alle Quellen, die für dieses Objekt IN FRAGE KOMMEN — für den Vergleich
 * nebeneinander (Martin 24.08.2026: „oder sollten wir ggf. beide ziehen? dann
 * können wir erkennen welche qualität besser ist").
 *
 * Die KI-Stufe ist NICHT dabei: sie kostet je Aufruf Geld und erzeugt kein
 * Abbild des Objekts — sie bleibt ein bewusster Einzelklick im Vergleichsdialog.
 */
export function vergleichsQuellen(objekt, faehigkeiten = {}) {
  const raus = [];
  if (bildAusUnterlagen(objekt)) raus.push('dokument');
  if (anschriftZeile(objekt)) {
    if (faehigkeiten.mapillaryToken) raus.push('mapillary');
    if (faehigkeiten.streetviewKey) raus.push('streetview');
  }

  return raus;
}
