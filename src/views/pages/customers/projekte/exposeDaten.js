// ─────────────────────────────────────────────────────────────────────────────
// Exposé zur Projekt-Kachel — Adapter auf die BESTEHENDE Exposé-Erzeugung.
//
// AUFTRAG (Martin, 29.07.26, wörtlich): „ein Projekt sollte möglichst mit einem
// Objekt aus easyimmo verbunden sein, und automatisch ein expose erzeugen".
//
// ── ES WIRD NICHTS NEU GEBAUT ────────────────────────────────────────────────
// Die Suite hat die Exposé-Erzeugung schon:
//   src/moduleNativ/easyimmo/exposePdf.js  → exposePdfErstellen(o)
//     A4-PDF (jsPDF, dynamischer Import), Kopfband, Objektbild, 18 Eckdaten,
//     Provision, Energieausweis, Freitexte, Rechtshinweis, Fußzeile.
//     Portiert aus easyimmo-v2.html Z. 1330–1416.
//   src/moduleNativ/easyimmo/Expose.jsx    → Web-Exposé mit Interessenten-Funnel
//
// Diese Datei ruft exposePdfErstellen() auf und liefert ihm nur den Datensatz.
// Der Generator erwartet die EasyImmo-Feldnamen (str, hausnr, plz, stt, kpW,
// kpS, fl, anzZi, bj, …) — also wird hier NUR gemappt:
//
//   Projekt MIT EasyImmo-Verknüpfung → das EasyImmo-Objekt geht 1:1 hinein
//                                      (Bilder, Flächen, Ausstattung, Texte).
//   Projekt OHNE Verknüpfung         → Ersatzdatensatz aus Projekt- und
//                                      Falldaten (financeObject.immobilie.*).
//
// KUNDENGERICHTETE TEXTE stehen unten als Konstanten — jur. Freigabe offen.
// ─────────────────────────────────────────────────────────────────────────────
// Endung explizit: diese Datei wird auch vom CLI-Runner
// scripts/projektKachelnAssertions.mjs außerhalb des Next-Bundles geladen, wo
// Node die Erweiterung nicht ergänzt (Muster: src/server/konditionen/lauf.js).
import { PROJEKTART_LABEL, adressZeile } from './projektGruppierung.js';

/**
 * Kundengerichtete Exposé-Texte des Projekt-Exposés.
 * ACHTUNG: Diese Texte gehen an Endkunden.
 * // jur. Freigabe offen
 */
export const EXPOSE_TEXTE = {
  /** Kopfzeile, wenn kein EasyImmo-Objekt verknüpft ist. // jur. Freigabe offen */
  entwurfHinweis:
    'Vorläufige Objektzusammenstellung aus den Finanzierungsunterlagen. Die Angaben sind noch ' +
    'nicht durch einen Objektnachweis belegt und dienen ausschließlich der internen Vorbereitung.',

  /** Beschreibungstext-Vorlage ohne EasyImmo-Objekt. // jur. Freigabe offen */
  beschreibungOhneImmo:
    'Diese Zusammenstellung fasst die im Finanzierungsvorgang erfassten Objektangaben zusammen. ' +
    'Eine vollständige Objektbeschreibung, Fotos und Unterlagen ergänzen wir, sobald das Objekt ' +
    'in EasyImmo angelegt ist.',

  /** Hinweiszeile „Sonstiges" im Projekt-Exposé. // jur. Freigabe offen */
  sonstigesHinweis:
    'Alle Flächen-, Preis- und Baujahresangaben stammen aus der Selbstauskunft bzw. den ' +
    'Angaben des Kunden und sind nicht durch uns geprüft.'
};

/** Zahl oder undefined — leere Felder sollen im PDF „—" ergeben, nicht „0 €". */
function zahlOderLeer(n) {
  const v = Number(n);

  return Number.isFinite(v) && v > 0 ? v : undefined;
}

/**
 * Ist zu diesem Projekt ein EasyImmo-Objekt verknüpft?
 * Nur dann kommt das Exposé mit Bildern/Ausstattung aus EasyImmo.
 */
export function hatImmoObjekt(kachel) {
  return Boolean(kachel?.immo && (kachel.immo._id || kachel.immo.id));
}

/**
 * Ersatzdatensatz in EasyImmo-Feldnamen aus Projekt + Fällen.
 *
 * Quellen (belegt):
 *   Projekt   … street/city/zipCode/'@type'/plotSize (AddNewProject.jsx Z. 22–30)
 *   Fall      … financeObject.immobilie.purchasePrice,
 *               financeObject.immobilie.typ.building.{livingSpace,constructionYear,furnishing},
 *               financeObject.immobilie.typ.plotSize
 *               (SeitenPanel.jsx Z. 31–34, ZusatzangabenKatalog/votumPruefung)
 */
export function projektAlsImmoObjekt(kachel, betreuerName = '') {
  const a = kachel?.adresse ?? {};
  const bester = (kachel?.faelle ?? []).find((f) => f.kaufpreis || f.wohnflaeche) ?? null;
  const art = PROJEKTART_LABEL[String(kachel?.projektart ?? '').toUpperCase()] || '';

  const fallZeilen = (kachel?.faelle ?? [])
    .map((f) =>
      [
        f.caseId ? `Vorgang ${f.caseId}` : '',
        f.artLabel,
        f.stageText,
        f.datum ? new Date(f.datum).toLocaleDateString('de-DE') : ''
      ]
        .filter(Boolean)
        .join(' · ')
    )
    .filter(Boolean);

  return {
    // Identität / Kopf
    immoNr: `PROJ-${
      String(kachel?.id ?? '')
        .slice(-6)
        .toUpperCase() || 'NEU'
    }`,
    objekttitel: kachel?.titel || adressZeile(a) || 'Projekt',
    betreuer: betreuerName || '',

    // Adresse
    str: a.strasse || '',
    hausnr: a.hausnr || '',
    plz: a.plz || '',
    stt: a.ort || '',

    // Art / Eckdaten
    objektart: art,
    typ: art,
    vermarktungsart: 'Finanzierungsvorhaben',
    kpW: zahlOderLeer(bester?.kaufpreis ?? kachel?.kaufpreis),
    kpS: undefined,
    fl: zahlOderLeer(bester?.wohnflaeche ?? kachel?.wohnflaeche),
    grundstueck: zahlOderLeer(bester?.grundstueck ?? kachel?.grundstueck),
    bj: bester?.baujahr || '',
    nutzungAktuell: '',

    // Freitexte — kundengerichtet, jur. Freigabe offen (siehe EXPOSE_TEXTE)
    desc: EXPOSE_TEXTE.beschreibungOhneImmo,
    mlsDesc: EXPOSE_TEXTE.entwurfHinweis,
    textSonst: [EXPOSE_TEXTE.sonstigesHinweis, ...fallZeilen].join('\n'),

    /**
     * Ohne EasyImmo-Objekt liegt kein Foto vor.
     * ACHTUNG — dokumentiertes Verhalten des bestehenden Generators
     * (exposePdf.js Z. 86–112): ist `bildUrl` leer, holt er ein KI-Bild über
     * kiBildUrl() (pollinations.ai) und beschriftet es im PDF sichtbar mit
     * „KI-Visualisierung"; schlägt der Abruf fehl, erscheint der Platzhalter
     * „Objektfoto". Der KI-Prompt enthält BEWUSST keine Adresse
     * (rechnen.js Z. 212). Das wird hier nicht umgebaut — exposePdf.js gehört
     * dem EasyImmo-Modul und bleibt unverändert.
     */
    bildUrl: ''
  };
}

/**
 * Exposé zu einer Projekt-Kachel erzeugen.
 * Nutzt bei verknüpftem Objekt dessen Daten, sonst den Ersatzdatensatz.
 *
 * @returns {Promise<{quelle: 'easyimmo'|'projekt'}>}
 */
export async function exposeErzeugen(kachel, betreuerName = '') {
  const { exposePdfErstellen } = await import('@/moduleNativ/easyimmo/exposePdf');

  if (hatImmoObjekt(kachel)) {
    await exposePdfErstellen(kachel.immo);

    return { quelle: 'easyimmo' };
  }

  await exposePdfErstellen(projektAlsImmoObjekt(kachel, betreuerName));

  return { quelle: 'projekt' };
}

export default exposeErzeugen;
