// ─────────────────────────────────────────────────────────────────────────────
// Kundennotizen — reines Regelwerk (kein Netz, keine Datenbank, kein React).
//
// Martins Auftrag 30.08.2026 zur Kundenakte: „hier ist noch platz für ein
// Kommentarfeld / Notizfeld, dieses sollte mit dem Notizfeld aus Easybaufi
// gemacht sein sowie auch dem Notizfeld der Ameise".
//
// Zusammengeführt werden also ZWEI Vorbilder:
//
//   • EasyBaufi/easyhypo `pages/kunden/[id].jsx` → Notizen als VERLAUF am
//     Kunden ({ text, ts }), Knopf „+ Notiz hinzufügen", Leertext „Für diesen
//     Kunden wurden noch keine Notizen erstellt." (die Übersetzungen dazu
//     liegen seit jeher ungenutzt in public/locales/*.json unter
//     CUSTOMERS.OVERVIEW.NOTES / ADD_NOTE / NO_NOTES — hier werden sie
//     erstmals verwendet).
//   • AMEISE (blau direkt) → die TYPISIERUNG der Notiz: „Sonstiges", „Info",
//     „Warnung", dazu Autor und Zeitpunkt an jedem Eintrag.
//
// ⚑ API-BEFUND 30.08.2026 (deshalb speichert EasyFin selbst):
//   – EasyFin-Plattform-API (Shiv): KEIN Kunden-Notiz-Endpunkt. Notizen gibt
//     es dort nur an Opportunities (POST /opportunities/{key}/notes).
//   – AMEISE MitarbeiterWebservice 1.0: die Doku führt am Kunden ein Feld
//     „Notizen" (KundennotizKompakt { Typ, Text }) — die ECHTE Antwort von
//     GET /kunden/{id} enthält es NICHT (an zwei Bestandskunden gemessen),
//     einen Unterpfad /kunden/{id}/notizen gibt es nicht (404), Version 1.1/2.0
//     existiert nicht.
//   – AMEISE Bestand-API: Notizen nur am VERTRAG (PUT /api/contracts/notes/
//     {contractId}), nicht am Kunden.
//   Die AMEISE-Kundennotizen sind also nur in deren Oberfläche zu sehen —
//   deshalb steht in der Karte der Sprung „In der AMEISE öffnen".
//
// Bewusst OHNE Imports: so lädt das Assertions-Skript die Datei direkt.
// ─────────────────────────────────────────────────────────────────────────────

/** Notiztypen — Reihenfolge und Beschriftung wie in der AMEISE-Maske. */
export const NOTIZ_TYPEN = [
  {
    key: 'sonstiges',
    label: 'Sonstiges',
    icon: 'tabler:note',
    farbe: '#64748b',
    hintergrund: '#f1f5f9'
  },
  {
    key: 'info',
    label: 'Info',
    icon: 'tabler:info-circle',
    farbe: '#0369a1',
    hintergrund: '#e0f2fe'
  },
  {
    key: 'warnung',
    label: 'Warnung',
    icon: 'tabler:alert-triangle',
    farbe: '#b45309',
    hintergrund: '#fef3c7'
  }
];

/** Standardtyp wie in der AMEISE: die Auswahl steht auf „Sonstiges". */
export const NOTIZ_TYP_STANDARD = 'sonstiges';

/** Nur diese Werte dürfen in die Datenbank (Enum des Schemas). */
export const NOTIZ_TYP_KEYS = NOTIZ_TYPEN.map((t) => t.key);

/** Längengrenze einer Notiz — großzügig, aber nicht unbegrenzt. */
export const NOTIZ_MAX_ZEICHEN = 4000;

/** Definition eines Typs (fällt auf „Sonstiges" zurück, nie undefined). */
export function notizTyp(key) {
  const treffer = NOTIZ_TYPEN.find((t) => t.key === String(key ?? '').toLowerCase());

  return treffer ?? NOTIZ_TYPEN[0];
}

/**
 * Eingabe aus dem Formular in einen speicherbaren Satz überführen.
 * → { ok: true, wert: { typ, text } } | { ok: false, fehler }
 *
 * Leere Notizen werden abgewiesen (die AMEISE-Maske speichert sonst leere
 * Kästen); der Typ wird auf einen bekannten Wert gezwungen, damit ein
 * manipulierter Request kein freies Enum in die Sammlung schreibt.
 */
export function pruefeEingabe(eingabe) {
  const text = String(eingabe?.text ?? '').trim();
  if (!text) return { ok: false, fehler: 'Notiztext fehlt' };
  if (text.length > NOTIZ_MAX_ZEICHEN) {
    return { ok: false, fehler: `Notiz ist länger als ${NOTIZ_MAX_ZEICHEN} Zeichen` };
  }
  const rohTyp = String(eingabe?.typ ?? '')
    .trim()
    .toLowerCase();
  const typ = NOTIZ_TYP_KEYS.includes(rohTyp) ? rohTyp : NOTIZ_TYP_STANDARD;

  return { ok: true, wert: { typ, text } };
}

/** Initialen für den Autor-Avatar (AMEISE zeigt dort das Nutzerbild). */
export function initialen(name) {
  return String(name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((teil) => teil[0]?.toUpperCase() ?? '')
    .join('');
}

/** Zeitpunkt für die Liste — deutsch, ohne Sekunden; leer bleibt leer. */
export function zeitpunkt(iso) {
  const wert = String(iso ?? '').trim();
  if (!wert) return '';
  const d = new Date(wert);
  if (Number.isNaN(d.getTime())) return '';

  return d.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Anzeigeform einer gespeicherten Notiz (aus der Route ODER aus Mongo).
 * Kennt die Altform des EasyBaufi-Feldes mit `ts` statt `erstelltAm`, damit
 * mitgezogene easyhypo-Notizen nicht ohne Datum dastehen.
 */
export function alsAnzeige(satz) {
  const typ = notizTyp(satz?.typ);

  return {
    id: String(satz?._id ?? satz?.id ?? ''),
    typ: typ.key,
    typLabel: typ.label,
    text: String(satz?.text ?? ''),
    autorName: String(satz?.autorName ?? '').trim(),
    autorEmail: String(satz?.autorEmail ?? '').trim(),
    erstelltAm: String(satz?.erstelltAm ?? satz?.ts ?? satz?.createdAt ?? '')
  };
}

/** Neueste zuerst — wie die AMEISE-Liste und wie der easyhypo-Verlauf. */
export function sortiere(liste) {
  return [...(Array.isArray(liste) ? liste : [])].sort((a, b) => {
    const za = Date.parse(a?.erstelltAm ?? '') || 0;
    const zb = Date.parse(b?.erstelltAm ?? '') || 0;

    return zb - za;
  });
}

/**
 * Zusammenfassung für den Kartenkopf: Gesamtzahl + Warnungen.
 * Die Warnungszahl trägt die Karte als Plakette — eine Warnung am Kunden soll
 * man sehen, ohne die Liste zu öffnen.
 */
export function verdichte(liste) {
  const sätze = Array.isArray(liste) ? liste : [];

  return {
    gesamt: sätze.length,
    warnungen: sätze.filter((n) => n?.typ === 'warnung').length,
    infos: sätze.filter((n) => n?.typ === 'info').length
  };
}
