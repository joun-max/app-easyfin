// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — persistenter Firmenwert-Stand (REINE Rechenfunktion).
//
// Martin 30.09.2026: „Das bereinigte Gesamtvermögen muss nach vollständiger
// Dateneingabe immer automatisch ermittelt werden." Der Firmenwert einer
// EasyBiz-Firma wurde bisher nur im Browser gerechnet (Firmenwert.jsx) und
// nirgends gespeichert — Kundenliste, Kundenakte und der Vermögenskern kamen
// an ihn nicht heran. Beim Speichern der Arbeitsdaten (speichereBizDaten)
// schreibt der Server deshalb workflowState.easybiz.firmenwertStand.
//
// FORMELN: unverändert aus rechnen.js (firmenwert/anteilsWerte). Hier wird
// NICHT nachgerechnet, nur zusammengesetzt; der Stand speichert den Wert
// ungerundet, damit er streng gleich zur Anzeige im Browser ist.
//
// NAV / HOLDING-LOOK-THROUGH (nur Methode 2 „Substanzwert" + lookThrough:true):
//   wirksame Aktiva = aktiva − beteiligungsBuchwert + Σ (Tochter.gesamt × Quote)
//   Töchter = EasyBiz-Firmen, in deren Gesellschafterliste diese Firma steht;
//   die Quote kommt NUR aus den Gesellschaftern der Tochter. Gerechnet wird mit
//   firmenwert(2, { ...eingaben, aktiva: aktivaEff }) — dieselbe Formel, nur
//   die Eingabe ist ergänzt. Zyklen (A hält B hält A) zählen mit 0 und machen
//   den Stand vorläufig; Ketten tiefer als MAX_TIEFE werden abgeschnitten.
//
// Kein Mongo, kein Netz: Laden/Speichern steht in firmenwertStand.server.js.
// Relative Importe MIT Endung, damit die Assertions ohne Bundler laufen.
// ─────────────────────────────────────────────────────────────────────────────
import { namensSchluessel } from '../../moduleNativ/easybiz/fynbizImport.js';
import { anteilsWerte, firmenwert } from '../../moduleNativ/easybiz/rechnen.js';

/** Version der Rechenregeln — ein älterer Stand wird neu gerechnet. */
export const FIRMENWERT_STAND_VERSION = 2;

/** Methodenname je Index (Reihenfolge wie FW_METHODEN / rechnen.firmenwert). */
export const METHODEN_LABEL = [
  'EBITDA-Multiplikator',
  'Ertragswert',
  'Substanzwert',
  'DCF',
  'Marktwert'
];

/** Das EINE wertbildende Pflichtfeld je Methode (Standards wie mult/kapzins zählen nicht). */
export const WERTFELD_JE_METHODE = ['ebitda', 'ertrag', 'aktiva', 'fcf', 'markt'];

/** Tiefste Holdingkette, die der Look-through noch durchrechnet. */
export const MAX_TIEFE = 5;

/** Toleranz der Σ-Prüfung der Gesellschafteranteile (Rundung 33,33 × 3). */
export const ANTEIL_TOLERANZ = 0.5;

/** Organ-Rollen der Kundenbeziehungen, die eine Beteiligung anzeigen. */
export const ORGAN_TYPEN = ['INHABER', 'GESCHAEFTSFUEHRER_GESELLSCHAFTER', 'GESELLSCHAFTER'];

const text = (w) => String(w ?? '').trim();
const leer = (w) => w === undefined || w === null || String(w).trim() === '';
const zahl = (w) => parseFloat(w) || 0;

/** HR-Nummer normalisiert („HRB 32 819 (AG Landau)" → „HRB32819"). */
export function hrSchluessel(hr) {
  const roh = text(hr).toUpperCase();
  if (!roh) return '';
  const m = /\b(HR\s*[AB]|GNR|PR|VR)\s*[:.]?\s*(\d[\d\s.]*)/.exec(roh);
  if (m) return `${m[1].replace(/\s+/g, '')}${m[2].replace(/[^\d]/g, '')}`;

  return roh.replace(/[^A-Z0-9]/g, '');
}

/** Hinweis-Eintrag; stufe 'vorlaeufig' macht den Stand unvollständig. */
export function hinweis(code, stufe, meldung) {
  return { code, stufe, text: meldung };
}

/**
 * Kennungen einer Firma, stärkste zuerst: App-API-Profil, Kundenstamm, Vorgang.
 * Dieselben Präfixe wie vermoegensKern.firmenIdentitaet — `pfad` besteht aus
 * genau diesen Kennungen.
 */
export function firmenKennungen({ externeKundeId, kundeId, caseId } = {}) {
  const k = [];
  if (text(externeKundeId)) k.push(`ext:${text(externeKundeId)}`);
  if (text(kundeId)) k.push(`kd:${text(kundeId)}`);
  if (text(caseId)) k.push(`case:${text(caseId)}`);

  return k;
}

/**
 * Weiche Kennungen einer Firma (HR-Nummer, normalisierter Name) — dieselben
 * Präfixe wie vermoegensKern.firmenIdentitaet. Sie stehen zusätzlich im `pfad`
 * einer Holding, damit ein Pro-Eintrag (kennt nur hr:/nm:) als mittelbar
 * erkannt wird, und sie deduplizieren Töchter ohne gemeinsame Id.
 */
export function weicheKennungen({ hrNr, name } = {}) {
  const k = [];
  const hr = hrSchluessel(hrNr);
  if (hr) k.push(`hr:${hr}`);
  const nm = namensSchluessel(name);
  if (nm) k.push(`nm:${nm}`);

  return k;
}

/** Stärkste Kennung einer Firma ('' ohne jede Id). */
export function hauptKennung(firma) {
  return firmenKennungen(firma)[0] ?? '';
}

/**
 * Fehlende wertbildende Eingaben der Methode.
 * Nur das Hauptfeld zählt: FW_START belegt mult/kapzins/wachs/diskont mit
 * Standards — ein frischer Vorgang ergäbe sonst „0 €" (Scheingenauigkeit).
 *
 * @returns {string[]} leere Liste = vollständig
 */
export function pflichtEingabenFehlen(methode, eingaben) {
  const feld = WERTFELD_JE_METHODE[Number(methode)];
  if (!feld) return ['methode'];
  const roh = eingaben?.[feld];
  if (leer(roh) || !Number.isFinite(parseFloat(roh))) return [feld];

  return [];
}

/** Methode als Index 0–4 oder null (FW_START: 0). */
function methodeAus(fw) {
  const roh = fw?.methode ?? 0;
  const n = Number(roh);

  return Number.isInteger(n) && n >= 0 && n < METHODEN_LABEL.length ? n : null;
}

/**
 * Tochterbeiträge für den Look-through.
 *
 * @param {Array} toechter [{ externeKundeId, kundeId, caseId, name, hrNr, anteil,
 *                          stand: { gesamt, vollstaendig, pfad, tiefe } | null }]
 * @param {Set<string>} eigeneKennungen
 */
function tochterBeitraege(toechter, eigeneKennungen, hinweise) {
  const liste = [];
  const pfad = new Set();
  let tiefe = 0;
  let summe = 0;
  const gesehen = new Set();

  (Array.isArray(toechter) ? toechter : []).forEach((t, i) => {
    const kennungen = firmenKennungen(t);
    const weiche = weicheKennungen({ hrNr: t?.hrNr, name: t?.name });
    const schluessel = kennungen[0] || weiche[0] || `idx:${i}`;
    // Dieselbe Tochter mit zwei Vorgängen (Dublette) zählt nur einmal — auch
    // ohne gemeinsame Id (Altbestand ohne Stand): dann über HR-Nummer/Name.
    const alle = [...kennungen, ...weiche];
    if (alle.some((k) => gesehen.has(k)) || gesehen.has(schluessel)) {
      hinweise.push(
        hinweis(
          'TOCHTER_DUBLETTE',
          'info',
          `${text(t?.name) || 'Eine Tochter'} ist mehrfach als EasyBiz-Vorgang erfasst — zählt nur einmal.`
        )
      );

      return;
    }
    alle.forEach((k) => gesehen.add(k));
    gesehen.add(schluessel);

    const anteil = zahl(t?.anteil);
    const tPfad = Array.isArray(t?.stand?.pfad) ? t.stand.pfad.map(String) : [];
    const name = text(t?.name) || 'Tochter';
    const eintrag = {
      externeKundeId: text(t?.externeKundeId) || null,
      kundeId: text(t?.kundeId) || null,
      caseId: text(t?.caseId) || null,
      name,
      anteil,
      wert: 0,
      gezaehlt: false,
      grund: null,
      pfad: tPfad
    };

    const zyklus =
      kennungen.some((k) => eigeneKennungen.has(k)) || tPfad.some((k) => eigeneKennungen.has(k));
    if (zyklus) {
      eintrag.grund = 'zyklus';
      hinweise.push(
        hinweis(
          'ZYKLUS',
          'vorlaeufig',
          `Beteiligungskreis über ${name} — der Beitrag zählt mit 0, sonst zählte der Wert doppelt.`
        )
      );
    } else if (Number(t?.stand?.tiefe ?? 0) >= MAX_TIEFE) {
      eintrag.grund = 'tiefe';
      hinweise.push(
        hinweis(
          'TIEFE_UEBERSCHRITTEN',
          'vorlaeufig',
          `Holdingkette über ${name} tiefer als ${MAX_TIEFE} Ebenen — abgeschnitten.`
        )
      );
    } else if (anteil <= 0) {
      eintrag.grund = 'ohne_anteil';
      hinweise.push(
        hinweis(
          'TOCHTER_OHNE_ANTEIL',
          'info',
          `${name} führt diese Firma als Gesellschafter ohne Anteil — kein Look-through-Beitrag.`
        )
      );
    } else if (t?.stand?.gesamt === null || t?.stand?.gesamt === undefined) {
      eintrag.grund = 'ohne_firmenwert';
      hinweise.push(
        hinweis(
          'TOCHTER_OHNE_FIRMENWERT',
          'vorlaeufig',
          `Für ${name} ist noch kein Firmenwert ermittelt — Beitrag vorerst 0.`
        )
      );
    } else {
      eintrag.wert = (Number(t.stand.gesamt) * anteil) / 100;
      eintrag.gezaehlt = true;
      summe += eintrag.wert;
      alle.forEach((k) => pfad.add(k));
      tPfad.forEach((k) => pfad.add(k));
      tiefe = Math.max(tiefe, Number(t.stand.tiefe ?? 0) + 1);
      if (t.stand.vollstaendig === false) {
        hinweise.push(
          hinweis(
            'TOCHTER_VORLAEUFIG',
            'vorlaeufig',
            `Der Firmenwert von ${name} ist selbst noch vorläufig.`
          )
        );
      }
    }
    liste.push(eintrag);
  });

  return { liste, pfad, tiefe, summe };
}

/**
 * Gesellschafterzeile ohne Kunden-Id automatisch zuordnen: genau EINE
 * Organ-Beziehung der Firma mit demselben normalisierten Namen.
 */
function zuordnen(zeile, organe) {
  const schluessel = namensSchluessel(zeile?.name);
  if (!schluessel) return null;
  const treffer = new Map();
  for (const o of Array.isArray(organe) ? organe : []) {
    if (!ORGAN_TYPEN.includes(String(o?.typ ?? ''))) continue;
    const id = text(o?.externeKundeId);
    if (id && namensSchluessel(o?.name) === schluessel) treffer.set(id, o);
  }

  return treffer.size === 1 ? [...treffer.keys()][0] : null;
}

/**
 * Firmenwert-Stand einer EasyBiz-Firma.
 *
 * @param {object} p
 * @param {object} p.firmenwert  bizDaten.firmenwert (FW_START-Form, optional
 *                               lookThrough, beteiligungsBuchwert, stichtag)
 * @param {{externeKundeId?, kundeId?, caseId?, name?}} p.eigene
 * @param {Array}  [p.toechter]  siehe tochterBeitraege
 * @param {Array}  [p.organe]    [{ externeKundeId, name, typ }] (Firmen-VermoegensStand.beziehungen)
 * @param {Date}   [p.jetzt]
 */
export function berechneFirmenwertStand({
  firmenwert: fw,
  eigene = {},
  toechter = [],
  organe = [],
  jetzt = new Date()
} = {}) {
  const hinweise = [];
  const methodeIdx = methodeAus(fw);
  const eingaben = { ...(fw?.eingaben ?? {}) };
  const eigeneKennungen = new Set(firmenKennungen(eigene));

  const lookThroughGewuenscht = fw?.lookThrough === true;
  const nav = lookThroughGewuenscht && methodeIdx === 2;
  if (lookThroughGewuenscht && !nav) {
    hinweise.push(
      hinweis(
        'LOOKTHROUGH_NUR_SUBSTANZ',
        'info',
        'Look-through gilt nur für den Substanzwert (NAV) — bei dieser Methode nicht angewendet.'
      )
    );
  }

  // ── Look-through ──────────────────────────────────────────────────────────
  const lt = nav
    ? tochterBeitraege(toechter, eigeneKennungen, hinweise)
    : { liste: [], pfad: new Set(), tiefe: 0, summe: 0 };
  const buchwert = nav ? zahl(fw?.beteiligungsBuchwert) : 0;
  const aktivaEff = nav ? zahl(eingaben.aktiva) - buchwert + lt.summe : null;

  // ── Pflichteingaben ───────────────────────────────────────────────────────
  let fehlt = methodeIdx === null ? ['methode'] : pflichtEingabenFehlen(methodeIdx, eingaben);
  // Reine Holding: ohne eigene Aktiva, aber mit gezählten Töchtern ist der NAV bestimmt.
  if (nav && fehlt.length && fehlt[0] === 'aktiva' && lt.liste.some((t) => t.gezaehlt)) fehlt = [];
  if (fehlt.length) {
    hinweise.push(
      hinweis(
        'FIRMENWERT_FEHLT',
        'vorlaeufig',
        methodeIdx === null
          ? 'Bewertungsmethode unbekannt — kein Firmenwert.'
          : `Pflichtangabe „${fehlt.join(', ')}" für ${METHODEN_LABEL[methodeIdx]} fehlt — kein Firmenwert.`
      )
    );
  }

  const gesamt = fehlt.length
    ? null
    : firmenwert(methodeIdx, nav ? { ...eingaben, aktiva: String(aktivaEff) } : eingaben);

  // ── Gesellschafter ────────────────────────────────────────────────────────
  const roheZeilen = Array.isArray(fw?.gesellschafter) ? fw.gesellschafter : [];
  const { zeilen, vermoegen } = anteilsWerte(gesamt ?? 0, roheZeilen);
  let summeAnteile = 0;
  let mitAnteil = 0;
  const anteile = zeilen.map((z) => {
    const ohneAnteil = leer(z?.anteil);
    if (!ohneAnteil) {
      summeAnteile += z.prozent;
      mitAnteil += 1;
    }
    let externeKundeId = text(z?.externeKundeId);
    const kundeId = text(z?.kundeId);
    let zuordnung = externeKundeId || kundeId ? 'id' : null;
    if (!zuordnung) {
      const auto = zuordnen(z, organe);
      if (auto) {
        externeKundeId = auto;
        zuordnung = 'beziehung+name';
      } else if (!ohneAnteil && z.prozent > 0) {
        hinweise.push(
          hinweis(
            'GESELLSCHAFTER_OHNE_KUNDE',
            'warnung',
            `Gesellschafter „${text(z?.name) || 'ohne Name'}" ist keinem Kunden zugeordnet — sein Anteil erscheint in keiner Personenbilanz.`
          )
        );
      }
    }

    return {
      id: text(z?.id) || null,
      externeKundeId: externeKundeId || null,
      kundeId: kundeId || null,
      name: text(z?.name),
      anteil: ohneAnteil ? null : z.prozent,
      alsVermoegen: Boolean(z?.alsVermoegen),
      wert: gesamt === null ? null : z.wert,
      zuordnung
    };
  });
  const leereZeilen = zeilen.length - mitAnteil;
  if (leereZeilen > 0) {
    hinweise.push(
      hinweis(
        'GESELLSCHAFTER_OHNE_ANTEIL',
        'info',
        `${leereZeilen} Gesellschafterzeile(n) ohne Anteil — bei der Σ-Prüfung ignoriert.`
      )
    );
  }

  let anteilePruefung = 'ok';
  if (summeAnteile > 100 + ANTEIL_TOLERANZ) {
    anteilePruefung = 'ueber_100';
    hinweise.push(
      hinweis(
        'ANTEILE_UEBER_100',
        'vorlaeufig',
        `Gesellschafteranteile ergeben ${summeAnteile.toLocaleString('de-DE')} % (> 100 %).`
      )
    );
  } else if (summeAnteile < 100 - ANTEIL_TOLERANZ) {
    anteilePruefung = 'unter_100';
    hinweise.push(
      hinweis(
        'GESELLSCHAFTER_UNVOLLSTAENDIG',
        'vorlaeufig',
        `Gesellschafteranteile ergeben ${summeAnteile.toLocaleString('de-DE')} % — Gesellschafterliste unvollständig.`
      )
    );
  }

  const pfad = [...new Set([...firmenKennungen(eigene).slice(0, 1), ...lt.pfad])];

  // Forderungen gegen Gesellschafter, die in den Aktiva NICHT mehr stehen
  // (Review 30.09.2026, Konstellation „Verbindlichkeit der Person ggü. eigener
  // Holding"): null = nicht beantwortet, 0 = in den Aktiva enthalten,
  // > 0 = Betrag bereits herausgerechnet. Der Vermögenskern kürzt damit nur
  // EINE Seite (vermoegensKern: KONZERNINTERN).
  const forderungRoh = fw?.gesellschafterForderungAbgezogen;
  const forderungAbgezogen =
    methodeIdx === 2 && !leer(forderungRoh) && Number.isFinite(parseFloat(forderungRoh))
      ? Math.max(0, parseFloat(forderungRoh))
      : null;

  return {
    version: FIRMENWERT_STAND_VERSION,
    gesamt,
    methode: nav ? 'NAV' : methodeIdx === null ? null : METHODEN_LABEL[methodeIdx],
    methodeIdx,
    stichtag: text(fw?.stichtag) || null,
    berechnetAm: (jetzt instanceof Date ? jetzt : new Date(jetzt)).toISOString(),
    externeKundeId: text(eigene?.externeKundeId) || null,
    kundeId: text(eigene?.kundeId) || null,
    caseId: text(eigene?.caseId) || null,
    name: text(eigene?.name),
    aktivaEff: methodeIdx === 2 ? (nav ? aktivaEff : zahl(eingaben.aktiva)) : null,
    passiva: methodeIdx === 2 ? zahl(eingaben.passiva) : null,
    beteiligungsBuchwert: nav ? buchwert : null,
    gesellschafterForderungAbgezogen: forderungAbgezogen,
    pfad,
    tiefe: lt.tiefe,
    vollstaendig: !hinweise.some((h) => h.stufe === 'vorlaeufig'),
    hinweise,
    lookThrough: lt.liste,
    anteile,
    summeAnteile,
    anteilePruefung,
    alsVermoegenSumme: gesamt === null ? null : vermoegen
  };
}

/**
 * Hat sich der vermögensrelevante Teil des Stands geändert? Der Autosave
 * speichert alle ~1 s — die Folgearbeit (Holdings, Firmen-Stand, Personen
 * veraltet) lohnt nur, wenn sich Wert, Anteile, Look-through oder
 * Vollständigkeit wirklich bewegt haben. Ohne alten Stand: geändert.
 */
export function standGeaendert(alt, neu) {
  if (!alt || !neu) return Boolean(alt) !== Boolean(neu);
  const kern = (s) =>
    JSON.stringify([
      s.version,
      s.gesamt,
      s.methode,
      s.vollstaendig,
      s.externeKundeId,
      s.kundeId,
      s.gesellschafterForderungAbgezogen ?? null,
      (s.anteile ?? []).map((a) => [a.externeKundeId, a.kundeId, a.anteil, a.alsVermoegen, a.wert]),
      (s.lookThrough ?? []).map((t) => [t.externeKundeId, t.caseId, t.anteil, t.wert, t.gezaehlt]),
      (s.hinweise ?? []).map((h) => h.code)
    ]);

  return kern(alt) !== kern(neu);
}

/**
 * Nutzlast für workflowState.easybiz: ein vom Client mitgeschickter
 * firmenwertStand wird IMMER verworfen (der Autosave schickt den ganzen
 * biz-Zustand, darin der Stand vom letzten Laden) und durch den Serverstand
 * ersetzt. Ohne Serverstand fehlt das Feld.
 */
export function bizDatenFuerSpeichern(bizDaten, stand) {
  const rest = { ...(bizDaten && typeof bizDaten === 'object' ? bizDaten : {}) };
  delete rest.firmenwertStand;

  return stand ? { ...rest, firmenwertStand: stand } : rest;
}
