// ─────────────────────────────────────────────────────────────────────────────
// Exposé-Parser — Eckdaten aus Seiten-HTML (reine Logik, kein Netz, kein React).
//
// Getrennt von der Route src/pages/api/easyimmo/expose-import.js, damit der
// Auswerter ohne Next-Bundle prüfbar ist (scripts/exposeImportAssertions.mjs).
// Endung im Import explizit: der CLI-Runner löst den @-Alias nicht auf
// (gleiches Muster wie views/pages/customers/projekte/exposeDaten.js).
//
// Reihenfolge der Quellen: JSON-LD (schema.org) → OpenGraph → sichtbarer Text.
// ─────────────────────────────────────────────────────────────────────────────
import { PORTAL } from './exposeQuelle.js';

/** Erster Treffer einer Regex-Gruppe, sonst ''. */
const treffer = (text, muster) => (text.match(muster) || [])[1] || '';

/** Alle JSON-LD-Blöcke einer Seite als Objekte (defekte Blöcke werden übergangen). */
const jsonLdBloecke = (html) => {
  const funde = [];
  const regex = /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    try {
      const roh = JSON.parse(m[1].trim());
      (Array.isArray(roh) ? roh : [roh]).forEach((e) => {
        if (e && typeof e === 'object') funde.push(e);
        if (Array.isArray(e?.['@graph'])) funde.push(...e['@graph']);
      });
    } catch {
      /* defekter Block — der nächste zählt */
    }
  }

  return funde;
};

/** HTML-Entities und Tags aus einem Textstück entfernen. */
const nurText = (roh) =>
  String(roh ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Aus dem Seiten-HTML die Exposé-Eckdaten ziehen. Reihenfolge der Quellen:
 * JSON-LD (am verlässlichsten) → OpenGraph → sichtbarer Text.
 */
export const auswerteHtml = (html, portal) => {
  const expose = {};
  const setze = (feld, wert) => {
    if (wert === null || wert === undefined) return;
    const w = typeof wert === 'string' ? nurText(wert) : wert;
    if (w === '' || expose[feld]) return;
    expose[feld] = w;
  };

  // ── JSON-LD ───────────────────────────────────────────────────────────────
  jsonLdBloecke(html).forEach((e) => {
    const typ = String(e['@type'] || '').toLowerCase();
    if (!/(residence|apartment|house|product|offer|realestate|singlefamily|place)/.test(typ))
      return;

    setze('titel', e.name);
    setze('beschreibung', e.description);

    const adr = e.address || e.itemOffered?.address || {};
    setze('strasse', String(adr.streetAddress || '').replace(/\s+\d+[a-z]?$/i, ''));
    setze('hausnummer', treffer(String(adr.streetAddress || ''), /\s(\d+[a-z]?)$/i));
    setze('plz', adr.postalCode);
    setze('ort', adr.addressLocality);

    const angebot = e.offers || e.itemOffered?.offers || {};
    setze('kaufpreis', angebot.price ?? e.price);
    setze('wohnflaeche', e.floorSize?.value ?? e.floorSize);
    setze('zimmer', e.numberOfRooms?.value ?? e.numberOfRooms);
    setze('baujahr', e.yearBuilt);
    if (typeof e.image === 'string') expose.bilder = [e.image];
    if (Array.isArray(e.image)) expose.bilder = e.image.filter((b) => typeof b === 'string');
  });

  // ── OpenGraph / Meta ──────────────────────────────────────────────────────
  setze('titel', treffer(html, /<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i));
  setze(
    'beschreibung',
    treffer(html, /<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i)
  );
  const ogBild = treffer(html, /<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i);
  if (ogBild && !expose.bilder?.length) expose.bilder = [ogBild];
  setze('titel', treffer(html, /<title[^>]*>([^<]+)<\/title>/i));

  // ── Sichtbarer Text: Eckdaten, die Portale einheitlich beschriften ────────
  const text = nurText(html.replace(/<script[\s\S]*?<\/script>/gi, ' '));
  setze('kaufpreis', treffer(text, /Kaufpreis[^\d]{0,20}([\d.,]+)\s*(?:€|EUR)/i));
  setze('wohnflaeche', treffer(text, /Wohnfl(?:ä|ae)che[^\d]{0,20}([\d.,]+)\s*m/i));
  setze(
    'grundstueck',
    treffer(text, /Grundst(?:ü|ue)ck(?:sfl(?:ä|ae)che)?[^\d]{0,20}([\d.,]+)\s*m/i)
  );
  setze('zimmer', treffer(text, /Zimmer[^\d]{0,20}([\d.,]+)/i));
  setze('baujahr', treffer(text, /Baujahr[^\d]{0,20}((?:19|20)\d{2})/i));
  setze(
    'objektart',
    treffer(text, /(?:Objekttyp|Haustyp|Wohnungstyp|Art)[:\s]{1,3}([A-Za-zÄÖÜäöüß -]{4,30})/)
  );
  setze('zustand', treffer(text, /Zustand[:\s]{1,3}([A-Za-zÄÖÜäöüß -]{4,30})/));

  // Kleinanzeigen führt PLZ/Ort im Kopf der Anzeige.
  if (portal === PORTAL.KLEINANZEIGEN && !expose.plz) {
    const ortsZeile = treffer(html, /id="viewad-locality"[^>]*>([^<]+)</i);
    setze('plz', treffer(ortsZeile, /(\d{5})/));
    setze('ort', nurText(ortsZeile).replace(/\d{5}/, '').trim());
  }

  return expose;
};
