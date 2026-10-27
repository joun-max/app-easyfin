// ─────────────────────────────────────────────────────────────────────────────
// einkommen-kalkulatoren · EINE Lese- und Schreibstelle für Elterngeld und
// Nebenbeschäftigungen (Martin 01.10.2026: „ja umsetzen" — Datenpfade
// bereinigen).
//
// BEFUND: Elterngeld lag an drei Pfaden (proAnalyse.einkommen.elterngeld,
// proAnalyse.elterngeldEintraege, proAnalyse.elterngeld), Nebenbeschäftigungen
// an zwei (proAnalyse.einkommen.nebenbeschaeftigungen,
// proAnalyse.nebenbeschaeftigungen). Einkommensbereich und Vermögensbilanz
// lasen jeweils nur „ihren" Pfad → Liste und Bilanzsumme konnten abweichen.
//
// KANONISCH (Entscheidung, nachvollziehbar):
//   Elterngeld            proAnalyse.einkommen.elterngeld
//   Nebenbeschäftigungen  proAnalyse.einkommen.nebenbeschaeftigungen
// Begründung: Alle Pfade stammen aus demselben Snapshot (31.07.2026), der
// Einkommens-Pfad ist aber der MEISTGENUTZTE (je 4 Leser: Einkommensblock,
// Haushaltsrechnung, vollständige Selbstauskunft, Sozialleistungs-Check bzw.
// Selbständigen-Netto), trägt das vollständige Schema (Elterngeld-Assistent mit
// Variante/Netto/Bezugszeitraum, Nebenbeschäftigungs-Katalog mit Banken-
// Anrechnungslogik) und folgt dem Präzedenzfall Kinder-Zusatz
// (KINDER_ZUSATZ = proAnalyse.einkommen.kinderZusatz, Martin 30.07.).
// proAnalyse.elterngeld hatte keinen Schreiber mehr (nur Altdaten-Leser).
//
// LESEN: kanonischer Pfad + Altpfade als Rückfall, vereinigt ohne Dubletten
// (gleiche id, sonst konservativer Inhaltsabgleich); der kanonische Eintrag
// gewinnt. Bestehende Fälle zeigen so OHNE Speichern weiter alles an.
// SCHREIBEN: nur noch der kanonische Pfad. Beim ersten Schreiben werden die
// Altdaten in den kanonischen Pfad übernommen und die Altpfade geleert
// (Migration-on-write, kein Datenverlust).
//
// Importfrei bis auf feldWerkzeuge — in Node-Assertions direkt ladbar.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad, schreibePfad } from '../../feldWerkzeuge.js';

export const ELTERNGELD_PFAD = 'proAnalyse.einkommen.elterngeld';
/** Altpfade (Reihenfolge = Vorrang): Bilanz-Erfassung, Original-Altpfad. */
export const ELTERNGELD_ALTPFADE = ['proAnalyse.elterngeldEintraege', 'proAnalyse.elterngeld'];

export const NEBENBESCH_PFAD = 'proAnalyse.einkommen.nebenbeschaeftigungen';
/** Altpfad der Bilanz-Erfassung (Kurzerfassung inkl. Original-Feldern). */
export const NEBENBESCH_ALTPFADE = ['proAnalyse.nebenbeschaeftigungen'];

const gefuellt = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const zahl = (v) => {
  const n = Number(v);

  return Number.isFinite(n) ? n : 0;
};
const tag = (v) => String(v ?? '').slice(0, 10);
const jaWert = (v) => v === true || v === 'true' || v === 'ja';

/* ── Normalisierung je Thema (fehlende kanonische Felder ergänzen, nie
      überschreiben; Originalfelder bleiben erhalten) ─────────────────────── */

function normalisiereElterngeld(e) {
  const raus = { ...e };
  // Bilanz-Erfassung führte „von"/„bis" — kanonisch sind bezugVon/bezugBis.
  if (!gefuellt(raus.bezugVon) && gefuellt(e?.von)) raus.bezugVon = e.von;
  if (!gefuellt(raus.bezugBis) && gefuellt(e?.bis)) raus.bezugBis = e.bis;
  // Select-Werte kommen als true/'true' — alle Leser prüfen danach === true.
  raus.bankAnerkannt = jaWert(e?.bankAnerkannt);

  return raus;
}

function normalisiereNebenbesch(n) {
  const raus = { ...n };
  // Antragsteller: kanonisch `at` (Einkommensblock); Bilanz-Kurzerfassung
  // führte `inhaber`, das Original `atIndex` (1/2).
  if (!gefuellt(raus.at)) {
    if (gefuellt(n?.inhaber)) raus.at = n.inhaber;
    else if (gefuellt(n?.atIndex)) raus.at = `at${Number(n.atIndex) === 2 ? 2 : 1}`;
    else raus.at = 'at1';
  }
  // Original-Feld anrechenbarMonat → kanonisch `anrechenbar` (Bankansatz).
  if (!gefuellt(raus.anrechenbar) && gefuellt(n?.anrechenbarMonat)) {
    raus.anrechenbar = n.anrechenbarMonat;
  }

  return raus;
}

/* ── Dubletten: gleiche id — sonst konservativer Inhaltsabgleich ─────────── */

function gleicherElterngeldEintrag(a, b) {
  if (gefuellt(a?.id) && gefuellt(b?.id)) {
    if (String(a.id) === String(b.id)) return true;
  }
  const ba = zahl(a?.betrag);
  const bb = zahl(b?.betrag);
  const va = tag(a?.bezugVon);
  const vb = tag(b?.bezugVon);

  // Derselbe Bezug: gleicher Monatsbetrag UND gleicher Bezugsbeginn.
  return ba > 0 && Math.abs(ba - bb) < 0.005 && !!va && va === vb;
}

/** Monatsbetrag einer Nebenbeschäftigung für den Inhaltsabgleich. */
function nbMonat(n) {
  for (const k of ['monatsbrutto', 'monatsbetrag', 'monatsHonorar', 'mieteMtl', 'betrag']) {
    if (gefuellt(n?.[k])) return zahl(n[k]);
  }

  return 0;
}

function gleicheNebenbeschaeftigung(a, b) {
  if (gefuellt(a?.id) && gefuellt(b?.id)) {
    if (String(a.id) === String(b.id)) return true;
  }
  const ma = nbMonat(a);
  const mb = nbMonat(b);
  const sa = tag(a?.beginnAm ?? a?.seit);
  const sb = tag(b?.beginnAm ?? b?.seit);

  return (
    ma > 0 &&
    Math.abs(ma - mb) < 0.005 &&
    String(a?.at ?? '') === String(b?.at ?? '') &&
    !!sa &&
    sa === sb
  );
}

export const LISTEN_THEMEN = {
  elterngeld: {
    pfad: ELTERNGELD_PFAD,
    altpfade: ELTERNGELD_ALTPFADE,
    idPraefix: 'eg',
    normalisiere: normalisiereElterngeld,
    gleich: gleicherElterngeldEintrag
  },
  nebenbeschaeftigungen: {
    pfad: NEBENBESCH_PFAD,
    altpfade: NEBENBESCH_ALTPFADE,
    idPraefix: 'nb',
    normalisiere: normalisiereNebenbesch,
    gleich: gleicheNebenbeschaeftigung
  }
};

const thema = (name) => {
  const t = LISTEN_THEMEN[name];
  if (!t) throw new Error(`Unbekanntes Listenthema: ${name}`);

  return t;
};

const rohListe = (daten, pfad) => {
  const v = liesPfad(daten, pfad);

  return Array.isArray(v) ? v : [];
};

/** Ist mindestens ein Altpfad des Themas mit Einträgen belegt? */
export function altpfadeBelegt(daten, name) {
  return thema(name).altpfade.some((p) => rohListe(daten, p).length > 0);
}

/**
 * Vereinigte Liste eines Themas: kanonische Einträge zuerst (Index = echter
 * Index im kanonischen Array), danach Altpfad-Einträge ohne Gegenstück.
 * Einträge ohne id erhalten eine STABILE id aus Pfad + Index, damit Bearbeiten/
 * Löschen über die id funktioniert und die Migration sie beibehält.
 */
export function vereinigteListe(daten, name) {
  const t = thema(name);
  const raus = rohListe(daten, t.pfad).map((e, i) =>
    t.normalisiere({ ...e, id: gefuellt(e?.id) ? e.id : `${t.idPraefix}-${i}` })
  );
  t.altpfade.forEach((alt, altNr) => {
    rohListe(daten, alt).forEach((e, i) => {
      const eintrag = t.normalisiere({
        ...e,
        id: gefuellt(e?.id) ? e.id : `${t.idPraefix}-alt${altNr}-${i}`
      });
      if (raus.some((k) => t.gleich(k, eintrag))) return; // kanonisch gewinnt
      raus.push(eintrag);
    });
  });

  return raus;
}

/** Elterngeld — EINE Lesefunktion für alle Leser. */
export const elterngeldListe = (daten) => vereinigteListe(daten, 'elterngeld');

/** Nebenbeschäftigungen — EINE Lesefunktion für alle Leser. */
export const nebenbeschaeftigungenListe = (daten) =>
  vereinigteListe(daten, 'nebenbeschaeftigungen');

/**
 * Sicht für generische Listen-Editoren (PositionsListe liest direkt
 * liesPfad(daten, pfad)): applicantData mit der vereinigten Liste im
 * kanonischen Pfad. Nur lesend — geschrieben wird über kanonischSchreiben().
 */
export function datenMitKanonListe(daten, name) {
  return schreibePfad(daten ?? {}, thema(name).pfad, vereinigteListe(daten, name));
}

/**
 * Schreib-Hülle um `aendere(pfad, wert)` der Pro-Akte: Schreibzugriffe auf den
 * kanonischen Pfad (ganzes Array oder Leaf `<pfad>.<i>.<feld>`) übernehmen,
 * solange noch Altdaten liegen, zuerst die vereinigte Liste in den kanonischen
 * Pfad und leeren die Altpfade (Migration-on-write). Alle anderen Pfade gehen
 * unverändert durch. `aendere` arbeitet funktional auf dem Vorzustand
 * (setApplicantData(prev => …)), mehrere Aufrufe bauen also aufeinander auf.
 */
export function kanonischSchreiben(daten, aendere, name) {
  const t = thema(name);

  return (pfad, wert) => {
    const p = String(pfad ?? '');
    const unterKanon = p === t.pfad || p.startsWith(`${t.pfad}.`);
    if (unterKanon && altpfadeBelegt(daten, name)) {
      // Leaf-Write: Indizes beziehen sich auf die vereinigte Liste → erst
      // übernehmen. Ganzes Array: der Aufrufer hat es aus der vereinigten
      // Liste gebildet, es enthält die Altdaten bereits.
      if (p !== t.pfad) aendere(t.pfad, vereinigteListe(daten, name));
      t.altpfade.forEach((alt) => {
        if (rohListe(daten, alt).length) aendere(alt, []);
      });
    }
    aendere(pfad, wert);
  };
}

/**
 * Reiner Datenschritt der Migration (für Server-/Batch-Läufe und Tests):
 * liefert applicantData mit vereinigter Liste im kanonischen Pfad und
 * geleerten Altpfaden. Ohne Altdaten unverändert.
 */
export function migriereListe(daten, name) {
  if (!altpfadeBelegt(daten, name)) return daten;
  const t = thema(name);
  let raus = schreibePfad(daten, t.pfad, vereinigteListe(daten, name));
  t.altpfade.forEach((alt) => {
    if (rohListe(daten, alt).length) raus = schreibePfad(raus, alt, []);
  });

  return raus;
}

/** Kurzerfassung (Bilanz/Klassik) = Nebenbeschäftigung ohne Katalog-Typ. */
export const istNebenbeschKurzerfassung = (n) => !gefuellt(n?.typ);
