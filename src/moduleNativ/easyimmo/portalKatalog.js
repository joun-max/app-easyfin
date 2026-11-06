// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo — Pushliste der Immobilienportale (Auftrag Martin 31.07.2026:
// „Website verbinden … Liste der am häufigsten verwendeten … als pushliste …
// sodass jeder Makler seine zugangsdaten oder APIs selbst pflegen kann").
//
// OpenImmo (XML-Standard des OpenImmo e.V., Übertragung klassisch per FTP/SFTP)
// ist der Branchenstandard für den Objektexport — die meisten Portale nehmen
// OpenImmo-Pakete entgegen; ImmobilienScout24 fährt zusätzlich eine eigene
// REST-API. Je Portal stehen hier: Übertragungsweg, die Zugangsdaten-Felder,
// die der Makler SELBST pflegt (verschlüsselte Ablage, /api/easyimmo/portale),
// und der Doku-Einstieg.
//
// ⚑ Doku-Angaben konservativ: wo die Schnittstellenbeschreibung nur im
//   Kundenbereich des Portals liegt, steht das ausdrücklich im Hinweis statt
//   eines geratenen Links. (Recherche-Nachtrag mit exakten URLs folgt.)
// ─────────────────────────────────────────────────────────────────────────────

/** Übertragungswege der Pushliste. */
export const UEBERTRAGUNG = {
  OPENIMMO_FTP: 'openimmo-ftp',
  REST_API: 'rest-api',
  WIDGET: 'widget'
};

export const UEBERTRAGUNG_LABEL = {
  [UEBERTRAGUNG.OPENIMMO_FTP]: 'OpenImmo-XML per FTP/SFTP',
  [UEBERTRAGUNG.REST_API]: 'REST-API',
  [UEBERTRAGUNG.WIDGET]: 'Widget/Einbettung'
};

/** Standard-Zugangsfelder einer OpenImmo-FTP-Anbindung. */
const OPENIMMO_FTP_FELDER = [
  { feld: 'ftpHost', label: 'FTP-/SFTP-Host', typ: 'text' },
  { feld: 'ftpBenutzer', label: 'FTP-Benutzername', typ: 'text' },
  { feld: 'ftpPasswort', label: 'FTP-Passwort', typ: 'passwort' },
  { feld: 'anbieterNr', label: 'Anbieter-/Kundennummer (OpenImmo anbieternr)', typ: 'text' }
];

/**
 * Pushliste — die in Deutschland am häufigsten von Maklern beschickten
 * Portale. `standard: true` = in der Pushliste vorausgewählt.
 */
export const PORTAL_PUSHLISTE = [
  {
    schluessel: 'immoscout24',
    name: 'ImmobilienScout24',
    uebertragung: UEBERTRAGUNG.REST_API,
    standard: true,
    zugangsfelder: [
      { feld: 'apiKey', label: 'API-Key (Consumer Key)', typ: 'text' },
      { feld: 'apiSecret', label: 'API-Secret (Consumer Secret)', typ: 'passwort' },
      { feld: 'kundennummer', label: 'Scout-Kundennummer', typ: 'text' }
    ],
    dokuHinweis:
      'IS24 Import/Export-REST-API (OAuth). Entwicklerzugang und Doku: api.immobilienscout24.de — Freischaltung des API-Zugangs beim Scout-Kundenservice beantragen. Alternativ Übertragung über zertifizierte OpenImmo-Softwarepartner.'
  },
  {
    schluessel: 'immowelt',
    name: 'Immowelt / Immonet',
    uebertragung: UEBERTRAGUNG.OPENIMMO_FTP,
    standard: true,
    zugangsfelder: OPENIMMO_FTP_FELDER,
    dokuHinweis:
      'OpenImmo-XML-Import per FTP (ein Zugang bedient Immowelt und Immonet). FTP-Zugangsdaten und Importrichtlinie stellt der Immowelt-Kundenservice im Kundenbereich bereit.'
  },
  {
    schluessel: 'kleinanzeigen',
    name: 'Kleinanzeigen Immobilien',
    uebertragung: UEBERTRAGUNG.OPENIMMO_FTP,
    standard: true,
    zugangsfelder: OPENIMMO_FTP_FELDER,
    dokuHinweis:
      'Gewerbliche Anbieter übertragen per OpenImmo-Schnittstelle (Pro-/Immobilien-Paket nötig). Zugangsdaten kommen nach Freischaltung aus dem Kleinanzeigen-Geschäftskundenbereich.'
  },
  {
    schluessel: 'ohne-makler',
    name: 'ohne-makler.net',
    uebertragung: UEBERTRAGUNG.OPENIMMO_FTP,
    standard: false,
    zugangsfelder: OPENIMMO_FTP_FELDER,
    dokuHinweis: 'OpenImmo-Import; Zugangsdaten nach Registrierung beim Portal.'
  },
  {
    schluessel: 'wohnungsboerse',
    name: 'wohnungsboerse.net',
    uebertragung: UEBERTRAGUNG.OPENIMMO_FTP,
    standard: false,
    zugangsfelder: OPENIMMO_FTP_FELDER,
    dokuHinweis: 'OpenImmo-Import; Freischaltung über den Portal-Support.'
  },
  {
    schluessel: 'ivd24',
    name: 'ivd24immobilien.de',
    uebertragung: UEBERTRAGUNG.OPENIMMO_FTP,
    standard: false,
    zugangsfelder: OPENIMMO_FTP_FELDER,
    dokuHinweis:
      'Portal des IVD (nur für Mitglieder): OpenImmo-Übertragung, Zugangsdaten über ivd24/IVD-Mitgliederservice.'
  },
  {
    schluessel: '1a-immobilienmarkt',
    name: '1A-Immobilienmarkt.de',
    uebertragung: UEBERTRAGUNG.OPENIMMO_FTP,
    standard: false,
    zugangsfelder: OPENIMMO_FTP_FELDER,
    dokuHinweis: 'OpenImmo-FTP-Import; Zugang über den Portal-Support.'
  },
  {
    schluessel: 'eigene-website',
    name: 'Eigene Website (Widget)',
    uebertragung: UEBERTRAGUNG.WIDGET,
    standard: false,
    zugangsfelder: [],
    dokuHinweis:
      'Kein Zugang nötig — Einbettungscode aus der Karte „Angebots-Widget" verwenden (zeigt die eigenen freigegebenen Objekte).'
  }
];

/** Kurzinfo zum Standard, erscheint über der Pushliste. */
export const OPENIMMO_HINWEIS =
  'OpenImmo ist der XML-Branchenstandard für Objektübertragungen (openimmo.de, aktuelles Schema beim OpenImmo e.V. — Nutzung lizenzpflichtig registrieren). Übertragen wird üblicherweise als ZIP (XML + Bilder) per FTP/SFTP in dem vom Portal vorgegebenen Rhythmus.';

/** Portal per Schlüssel finden. */
export function portalAus(schluessel) {
  return PORTAL_PUSHLISTE.find((p) => p.schluessel === String(schluessel ?? '')) ?? null;
}

/**
 * Zugangsdaten gegen den Katalog prüfen: nur bekannte Felder, Pflicht = alle
 * Katalogfelder ausgefüllt (fürs Speichern reicht Teilpflege NICHT — halbe
 * FTP-Zugänge produzieren nur Fehlversuche).
 *
 * @returns {{ok:boolean, fehlend:string[], bereinigt:object}}
 */
export function zugangPruefen(schluessel, daten) {
  const portal = portalAus(schluessel);
  if (!portal) return { ok: false, fehlend: ['portal'], bereinigt: {} };

  const bereinigt = {};
  const fehlend = [];
  for (const f of portal.zugangsfelder) {
    const wert = String(daten?.[f.feld] ?? '').trim();
    if (!wert) fehlend.push(f.feld);
    else bereinigt[f.feld] = wert;
  }

  return { ok: fehlend.length === 0, fehlend, bereinigt };
}
