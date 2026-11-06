/**
 * ── Kundenliste, Spalte „Bereinigtes Gesamtvermögen" — reine Rechenlogik ────
 *
 * Wird von POST /api/kunden/vermoegen benutzt (die Route lädt nur, hier wird
 * gerechnet). Reine Logik, alias-frei, nur relative Importe mit .js-Endung —
 * scripts/vermoegenSpalteAssertions.mjs lädt diese Datei mit nacktem `node`.
 *
 * S0 „Sofortschutz Kundenliste" (Analyse 30.09.2026, easybiz-plan.json →
 * plattformFix): die Spalte zählte JEDEN Suite-Vorgang des Kunden. Folgen:
 *   • ein EasyBiz-/EasyMod-Vorgang (Firmen) ergab „0 €" statt „-"
 *     (Scheingenauigkeit — dort gibt es keine Haushaltsbilanz),
 *   • Wunsch-Objekte eines Kaufs standen als Vermögen in der Summe,
 *   • dasselbe Bestandsobjekt/Darlehen in mehreren Fällen zählte mehrfach.
 *
 * REGELN (je Kunde):
 *  1. Es zählen nur Baufi-Vorgänge: `modul` NICHT 'biz'/'mod'. Zusätzlich
 *     zählen Antragsturbo-Bankvarianten (`turboVariante`) nicht — sie sind
 *     vollständige Kopien des Quellvorgangs und in keiner Fallliste sichtbar
 *     (Case.js: „`turboVariante.$exists: false` ist der Filter, den JEDE
 *     Fallliste setzen muss"). Ohne Case-Dokument (verwaiste Antragsteller)
 *     zählt ein Vorgang ebenfalls nicht.
 *  2. Kein zählender Vorgang → null (Liste zeigt „-" wie jede leere Zelle), nie 0.
 *  3. Immobilien nur als Bestandsobjekt: typ 'bestand' — ODER das
 *     Finanzierungsobjekt (typ 'wunsch') eines Vorgangs, dessen Zweck Eigentum
 *     voraussetzt (Anschlussfinanzierung, Umschuldung, Modernisierung,
 *     Kapitalbeschaffung). Grund: dort ist das „Vorhaben"-Objekt längst im
 *     Eigentum und trägt die Bestandsdarlehen (ep2Mapping.finanzierungszweck
 *     hängt genau diese Darlehen an das Wunsch-Objekt). Ein Kauf-/Neubau-Objekt
 *     ist dagegen noch nicht Vermögen.
 *  4. Darlehen zählen, wenn ihr Objekt (immobilieId) als Bestandsobjekt zählt
 *     oder im Vorgang nicht auflösbar ist (wie bisher). Hängt ein Darlehen an
 *     einem ausgeschlossenen Kauf-Objekt, fällt es mit dem Objekt heraus —
 *     sonst stünde die Schuld ohne Gegenwert in der Bilanz.
 *  5. Dubletten über Fälle: je Identität gewinnt EIN Vorgang; innerhalb dieses
 *     Vorgangs zählen alle Einträge mit derselben Identität (zwei Wohnungen im
 *     selben Haus bleiben zwei). Gewinner nach der Quellenregel der
 *     Vermögensübersicht (vermoegenQuelle.server.js: „die aktuellste mit den
 *     vollständigsten Objekten" — ein frisch angelegter, noch leerer Fall
 *     verdrängt NIE eine gepflegte Akte), Review 30.09.2026:
 *       Objekt:   1. Wert vorhanden (marktwert ∥ kaufpreis > 0)
 *                 2. mehr Darlehen mit Betrag an diesem Objekt (vollständiger)
 *                 3. jüngerer Vorgang (updatedAt)
 *       Darlehen: 1. Wert vorhanden (Restschuld-Kette > 0), 2. jünger.
 *     Identitäten:
 *       Objekt:   Adress-Slug (objektSchluessel aus projektGruppierung.js —
 *                 dieselbe Identität wie die Bestandsobjekt-Zentrale), stark
 *                 Straße+Nr+Ort, schwach Straße+Nr+PLZ, plus Wohneinheit.
 *                 OHNE Straße keine Identität → zählt je Vorgang (nie raten,
 *                 Regel A1 der Objekt-Zentrale).
 *       Darlehen: Darlehens-/Kontonummer (Trenner egal) UND — nur wenn sein
 *                 Objekt eine Identität hat — Gläubiger + Objekt +
 *                 Darlehensbetrag (darlehenSchluessel aus darlehenAlsVertrag.js).
 *                 Ohne Nummer und ohne Objekt-Identität zählt es je Vorgang,
 *                 genau wie sein Objekt (nie über Fälle raten).
 *  6. Darlehen folgen ihrem Objekt: hängt ein Darlehen an einem Bestandsobjekt
 *     MIT Identität, zählt es nur aus dem Vorgang, dessen Objekt gewonnen hat.
 *     Objektwert und Schulden stammen damit aus derselben Quelle — sonst
 *     mischte die Summe den Wert des einen mit den Darlehen des anderen Falls
 *     (Vorzeichenwechsel, Befund Review 30.09.2026).
 *  Bausparverträge, Fahrzeuge und Verbindlichkeiten bleiben unverändert
 *  (Summe über alle zählenden Vorgänge).
 *
 * Formeln unverändert: Immobilie = marktwert ∥ kaufpreis; Darlehen =
 * restschuldAktuell ∥ restschuldAbloese ∥ restschuldImportiert ∥
 * darlehensbetrag; Verbindlichkeit = restschuld ∥ betrag; Bauspar =
 * sparguthaben; Fahrzeug = marktwert. Gerundet auf ganze Euro.
 */
import { darlehenSchluessel, nummerForm } from '../vertraege/darlehenAlsVertrag.js';
import {
  objektSchluessel,
  schluesselTeil
} from '../../views/pages/customers/projekte/projektGruppierung.js';

/** Module, deren Vorgänge keine Haushaltsbilanz tragen (EasyBiz/EasyMod). */
export const NICHT_ZAEHLENDE_MODULE = ['biz', 'mod'];

/** Vorgangszwecke, bei denen das Finanzierungsobjekt schon Eigentum ist. */
export const ZWECKE_MIT_EIGENTUM = [
  'Anschlussfinanzierung',
  'Umschuldung',
  'Modernisierung',
  'Modernisieren',
  'Kapitalbeschaffung'
];

const text = (w) => String(w ?? '').trim();
const idText = (w) => String(w ?? '');

/** Summe wie bisher: nicht-numerische Werte zählen 0. */
function summe(liste, wert) {
  return liste.reduce((s, x) => s + (Number(wert(x)) || 0), 0);
}

/** Wert einer Immobilie — dieselbe Formel wie in der Summe (marktwert ∥ kaufpreis). */
export function immobilienWert(immo) {
  return Number(immo?.marktwert ?? immo?.kaufpreis) || 0;
}

/** Schuld eines Darlehens — dieselbe Restschuld-Kette wie in der Summe. */
export function darlehenWert(d) {
  return (
    Number(
      d?.restschuldAktuell ?? d?.restschuldAbloese ?? d?.restschuldImportiert ?? d?.darlehensbetrag
    ) || 0
  );
}

/** Zählt dieser Vorgang für die Vermögensspalte (Regel 1)? */
export function zaehltFuerVermoegen(fall) {
  if (!fall || typeof fall !== 'object') return false;
  if (NICHT_ZAEHLENDE_MODULE.includes(text(fall.modul))) return false;
  if (fall.turboVariante) return false;

  return true;
}

/** Ist die Immobilie im Rahmen ihres Vorgangs ein Bestandsobjekt (Regel 3)? */
export function istBestandsobjekt(immo, fall) {
  if (immo?.typ === 'bestand') return true;

  return immo?.typ === 'wunsch' && ZWECKE_MIT_EIGENTUM.includes(text(fall?.zweck));
}

/**
 * Identitätsschlüssel eines Objekts (Regel 5). Mehrere Schlüssel, weil Ort
 * und PLZ je Quelle unterschiedlich gepflegt sind — ein Treffer auf EINEN
 * genügt. Leere Liste = keine Identität (ohne Straße).
 */
export function immobilienSchluessel(immo) {
  const k = objektSchluessel({
    strasse: immo?.strasse,
    hausnr: immo?.hausnr,
    plz: immo?.plz,
    ort: immo?.ort
  });
  if (!k.stark) return [];

  const we = schluesselTeil(immo?.wohneinheitBezeichnung);
  const zusatz = we ? `|we:${we}` : '';
  const liste = [];
  if (text(immo?.ort)) liste.push(`adr-o:${k.stark}${zusatz}`);
  if (text(immo?.plz)) liste.push(`adr-p:${k.schwach}${zusatz}`);
  if (!liste.length) liste.push(`adr-s:${k.stark}${zusatz}`);

  return liste;
}

/** Darlehens-/Kontonummer eines Darlehens (Details zuerst, IBAN als Rest). */
export function darlehenNummer(d) {
  const det = d?.details && typeof d.details === 'object' ? d.details : {};

  return text(det.darlehensnummer || det.kontonummer || det.vertragsnummer || d?.iban);
}

/**
 * Identitätsschlüssel eines Darlehens (Regel 5).
 *
 * Die Nummer ist eindeutig. Die Merkmale (Gläubiger + Objekt + Betrag) gibt
 * es NUR, wenn das Objekt eine Identität hat — je Objektschlüssel eine
 * Variante, damit Ort-/PLZ-Abweichungen zwischen Fällen nicht zur Dublette
 * führen. Sie kommen AUCH bei vorhandener Nummer mit: führt ein Fall die
 * Nummer und der andere nicht (oder IBAN hier, Darlehensnummer dort), treffen
 * sich beide über die Merkmale.
 *
 * Ohne Nummer und ohne Objekt-Identität → [] (zählt je Vorgang wie sein
 * Objekt). Bis zum Review 30.09.2026 fiel das Objekt dann auf '' zurück, und
 * `merkmale:<geber>||<betrag>` legte Darlehen verschiedener Objekte über
 * Fälle zusammen (Standardbeträge wie KfW 100.000 €).
 */
export function darlehenSchluesselListe(d, immo) {
  const nr = nummerForm(darlehenNummer(d));
  const objektTeile = immo ? immobilienSchluessel(immo) : [];
  const merkmale = objektTeile
    .map((objekt) => darlehenSchluessel({ geber: d?.geber, objekt, betrag: d?.darlehensbetrag }))
    .filter(Boolean);

  return nr ? [`nr:${nr}`, ...merkmale] : merkmale;
}

function zeitwert(fall) {
  const t = Date.parse(fall?.updatedAt ?? fall?.createdAt ?? '');

  return Number.isFinite(t) ? t : 0;
}

/** Güte-Vektoren lexikografisch vergleichen (größer = besser, fehlend = 0). */
function vergleicheGuete(a, b) {
  const laenge = Math.max(a.length, b.length);
  for (let i = 0; i < laenge; i++) {
    const d = (Number(b[i]) || 0) - (Number(a[i]) || 0);
    if (d) return d;
  }

  return 0;
}

/**
 * Dubletten über Vorgänge entfernen (Regel 5): je Identität gewinnt EIN
 * Vorgang — zuerst nach Güte, dann der jüngere, zuletzt stabil nach caseId.
 * ALLE Einträge des Gewinners mit dieser Identität zählen, die der übrigen
 * Vorgänge nicht. Einträge ohne Schlüssel zählen immer.
 *
 * @param {Array<{caseId:any}>} eintraege
 * @param {(e:object)=>string[]} schluesselVon
 * @param {Map<string, object>} faelle  caseId → Vorgang (für die Reihenfolge)
 * @param {(e:object)=>number[]} [guete]  Güte je Eintrag (lexikografisch, größer =
 *        besser); ohne Angabe entscheidet nur das Alter
 */
export function einmalJeIdentitaet(eintraege, schluesselVon, faelle, guete = () => []) {
  const sortiert = (eintraege ?? [])
    .map((e, index) => {
      const caseId = idText(e?.caseId);
      const g = guete(e);

      return {
        e,
        index,
        caseId,
        guete: Array.isArray(g) ? g : [g],
        zeit: zeitwert(faelle?.get(caseId))
      };
    })
    .sort(
      (a, b) =>
        vergleicheGuete(a.guete, b.guete) ||
        b.zeit - a.zeit ||
        (a.caseId < b.caseId ? 1 : a.caseId > b.caseId ? -1 : 0) ||
        a.index - b.index
    );

  const gruppeJeSchluessel = new Map();
  const gewinnerJeGruppe = [];
  const behalten = [];

  for (const { e, caseId } of sortiert) {
    const schluessel = schluesselVon(e) ?? [];
    if (!schluessel.length) {
      behalten.push(e);
      continue;
    }
    let gruppe = schluessel.map((k) => gruppeJeSchluessel.get(k)).find((g) => g !== undefined);
    if (gruppe === undefined) {
      gruppe = gewinnerJeGruppe.length;
      gewinnerJeGruppe.push(caseId);
    }
    for (const k of schluessel) if (!gruppeJeSchluessel.has(k)) gruppeJeSchluessel.set(k, gruppe);
    if (gewinnerJeGruppe[gruppe] === caseId) behalten.push(e);
  }

  return behalten;
}

/**
 * Bereinigtes Gesamtvermögen EINES Kunden.
 *
 * @param {object} p
 * @param {object[]} p.faelle             Vorgänge des Kunden (_id, modul, zweck, updatedAt, turboVariante)
 * @param {object[]} [p.immobilien]       Immobilien (caseId, typ, Adresse, marktwert, kaufpreis)
 * @param {object[]} [p.darlehen]         Darlehen (caseId, immobilieId, geber, Nummer, Beträge)
 * @param {object[]} [p.verbindlichkeiten]
 * @param {object[]} [p.bausparvertraege]
 * @param {object[]} [p.fahrzeuge]
 * @returns {{aktiva:number, passiva:number, nettovermoegen:number}|null}
 *          null, wenn kein Vorgang zählt (Liste: „-").
 */
export function kundenVermoegen({
  faelle = [],
  immobilien = [],
  darlehen = [],
  verbindlichkeiten = [],
  bausparvertraege = [],
  fahrzeuge = []
} = {}) {
  const zaehlende = new Map();
  for (const f of faelle ?? []) {
    if (zaehltFuerVermoegen(f)) zaehlende.set(idText(f._id), f);
  }
  if (!zaehlende.size) return null;

  const imFall = (x) => zaehlende.has(idText(x?.caseId));

  const immosImFall = (immobilien ?? []).filter(imFall);
  const immoJeId = new Map(immosImFall.map((i) => [idText(i._id), i]));
  const bestand = immosImFall.filter((i) => istBestandsobjekt(i, zaehlende.get(idText(i.caseId))));
  const bestandIds = new Set(bestand.map((i) => idText(i._id)));

  // Darlehen: an Bestandsobjekten oder ohne auflösbares Objekt (Regel 4).
  const darlehenRelevant = (darlehen ?? []).filter(imFall).filter((d) => {
    const ref = idText(d?.immobilieId);
    if (!ref || !immoJeId.has(ref)) return true;

    return bestandIds.has(ref);
  });

  // Güte eines Objekts: Wert vorhanden, dann Zahl der Darlehen mit Betrag daran.
  const darlehenMitWertJeObjekt = new Map();
  for (const d of darlehenRelevant) {
    const ref = idText(d?.immobilieId);
    if (ref && darlehenWert(d) > 0) {
      darlehenMitWertJeObjekt.set(ref, (darlehenMitWertJeObjekt.get(ref) ?? 0) + 1);
    }
  }
  const objektGuete = (i) => [
    immobilienWert(i) > 0 ? 1 : 0,
    darlehenMitWertJeObjekt.get(idText(i._id)) ?? 0
  ];

  // Objekte: nur Bestand, je Identität einmal (Regel 5).
  const immosGezaehlt = einmalJeIdentitaet(bestand, immobilienSchluessel, zaehlende, objektGuete);
  const gezaehlteImmoIds = new Set(immosGezaehlt.map((i) => idText(i._id)));

  // Darlehen folgen ihrem Objekt (Regel 6): an einem Bestandsobjekt MIT
  // Identität zählt nur das Darlehen aus dem Gewinnerfall dieses Objekts.
  const darlehenAmGewinner = darlehenRelevant.filter((d) => {
    const immo = immoJeId.get(idText(d?.immobilieId));
    if (!immo || !immobilienSchluessel(immo).length) return true;

    return gezaehlteImmoIds.has(idText(immo._id));
  });
  const darlehenGezaehlt = einmalJeIdentitaet(
    darlehenAmGewinner,
    (d) => darlehenSchluesselListe(d, immoJeId.get(idText(d?.immobilieId))),
    zaehlende,
    (d) => [darlehenWert(d) > 0 ? 1 : 0]
  );

  const aktiva =
    summe(immosGezaehlt, immobilienWert) +
    summe((bausparvertraege ?? []).filter(imFall), (x) => x.sparguthaben) +
    summe((fahrzeuge ?? []).filter(imFall).filter((f) => f?.alsVermoegen !== false), (f) => f.marktwert); /* Fahrzeuge mit alsVermoegen:false (Betriebsvermögen einer Firma, Wert steckt in der Beteiligung) zählen nicht (Martin 01.10.2026) */
  const passiva =
    summe(darlehenGezaehlt, darlehenWert) +
    summe((verbindlichkeiten ?? []).filter(imFall), (v) => v.restschuld ?? v.betrag);

  return {
    aktiva: Math.round(aktiva),
    passiva: Math.round(passiva),
    nettovermoegen: Math.round(aktiva - passiva)
  };
}
