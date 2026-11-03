// ─────────────────────────────────────────────────────────────────────────────
// Fallübernahme — REINE Logik (kein Mongo, kein React, kein Netz).
//
// Gegenstück zu fallUebernahme.server.js: dort steckt der Datenzugriff, hier
// die Abbildungsregeln zwischen den Modulen. Getrennt, damit sie ohne laufende
// Datenbank prüfbar sind (scripts/fallUebernahmeAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────

/** Module, aus denen übernommen werden darf (= alle Fallmodule der Suite). */
export const QUELL_MODULE = ['baufi', 'kredit', 'biz', 'mod'];

/** Module, in die übernommen werden darf (die beiden Listen dieser Route). */
export const ZIEL_MODULE = ['biz', 'mod'];

/** Anzeigename je Modul — auch die Oberfläche liest ihn über die API mit. */
export const MODUL_LABEL = {
  baufi: 'EasyBaufi',
  kredit: 'EasyKredit',
  biz: 'EasyBiz',
  mod: 'EasyMod'
};

/**
 * Zweck des neuen Vorgangs. Fest je Ziel statt aus der Quelle übernommen: ein
 * „Kauf" aus EasyBaufi ist im Modernisierungsmodul kein Kauf mehr, und das
 * zweck-Enum des Case kennt ohnehin nur eine feste Liste.
 */
export const ZWECK_JE_ZIEL = { biz: 'Kapitalbeschaffung', mod: 'Modernisierung' };

/** Schlüssel im workflowState je Zielmodul (Bridge-v2-Teilpfade). */
export const STAND_SCHLUESSEL = { biz: 'easybiz', mod: 'easymod' };

/**
 * Teilpfad des Herkunftsvermerks — bewusst NEBEN den Modulständen.
 *
 * `speichereModDaten`/`speichereBizDaten` setzen ihren Teilpfad als GANZES
 * (`$set: { 'workflowState.easymod': {…} }`). Läge die Herkunft darin, wäre sie
 * beim ersten Speichern der Akte weg — und mit ihr der Dublettenschutz. Unter
 * `workflowState.uebernahme` fasst sie kein Modul an.
 */
export const HERKUNFT_PFAD = 'workflowState.uebernahme';

/** Leere Werte aus einem Objekt werfen (undefined/''/null). */
export function nurGefuellt(objekt) {
  return Object.fromEntries(
    Object.entries(objekt).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
}

/**
 * Anzeigename eines Falls — dieselbe Reihenfolge wie in der Fallliste:
 * Firmenname (EasyBiz) → Antragsteller → EasyKredit-Bag → Fallname → Nummer.
 */
export function fallName(fall, antragsteller = []) {
  const ausAt = (antragsteller ?? [])
    .map((a) => `${a.vorname ?? ''} ${a.nachname ?? ''}`.trim() || a.firma || '')
    .filter(Boolean)
    .join(', ');
  const ausKredit = fall?.kreditDaten
    ? `${fall.kreditDaten.vorname ?? ''} ${fall.kreditDaten.nachname ?? ''}`.trim()
    : '';

  return fall?.firmaRegister?.name || ausAt || ausKredit || fall?.name || fall?.vorgangsnummer || '';
}

/**
 * EasyKredit hält die Personendaten flach in `kreditDaten` und schreibt KEINE
 * Antragsteller-Dokumente (siehe modelle/Antragsteller). Für die Übernahme
 * wird daraus Position 1 gebaut — sonst käme aus einem Kreditfall eine leere
 * Akte herüber. Rückgabe ohne `caseId`; die setzt erst der Insert.
 */
export function antragstellerAusKreditDaten(kd = {}) {
  const felder = nurGefuellt({
    vorname: kd.vorname,
    nachname: kd.nachname,
    email: kd.email,
    telefon: kd.telefonPrivat || kd.telefon || kd.mobil,
    geburtsdatum: kd.geburtsdatum,
    strasse: kd.strasse,
    hausnr: kd.hausnummer,
    plz: kd.plz,
    ort: kd.ort,
    staatsangehoerigkeit: kd.staatsangehoerigkeit,
    steuerIdNummer: kd.steuerId,
    beschaeftigungsart: kd.beschaeftigung,
    arbeitgeberName: kd.arbeitgeber,
    beruf: kd.berufsbezeichnung,
    nettoeinkommen: Number(kd.nettoeinkommen) || undefined
  });
  // Anrede nur, wenn sie ins Enum des Antragstellers passt.
  if (['herr', 'frau', 'divers'].includes(String(kd.anrede).toLowerCase())) {
    felder.anrede = String(kd.anrede).toLowerCase();
  }
  if (!felder.vorname && !felder.nachname) return null;

  return { ...felder, position: 1, art: 'person', ...(kd.kundeId ? { kundeId: kd.kundeId } : {}) };
}

/** Antragsteller-Dokument → Startbelegung eines EasyMod-Akten-Antragstellers. */
export function akteAntragsteller(a = {}) {
  return {
    person: nurGefuellt({
      anrede: a.anrede,
      titel: a.titel,
      vorname: a.vorname,
      nachname: a.nachname,
      email: a.email,
      telefon: a.telefon,
      geburtsdatum: a.geburtsdatum,
      geburtsort: a.geburtsort,
      familienstand: a.familienstand,
      nationalitaet: a.staatsangehoerigkeit,
      steuerId: a.steuerIdNummer
    }),
    anschrift: nurGefuellt({
      strasse: a.strasse,
      hausnummer: a.hausnr,
      plz: a.plz,
      ort: a.ort,
      seit: a.wohnhaftSeit
    }),
    beschaeftigung: nurGefuellt({
      art: a.beschaeftigungsart,
      beruf: a.beruf,
      arbeitgeber: a.arbeitgeberName,
      seit: a.arbeitgeberSeit,
      branche: a.branche
    }),
    einkommen: nurGefuellt({ nettoMonat: Number(a.nettoeinkommen) || undefined })
  };
}

/** Immobilie des Quellfalls → `objekt`-Block der EasyMod-Akte. */
export function akteObjekt(immo) {
  if (!immo) return {};

  return nurGefuellt({
    strasse: immo.strasse,
    hausnummer: immo.hausnr,
    plz: immo.plz,
    ort: immo.ort,
    objektart: immo.objektart,
    baujahr: immo.baujahr ? String(immo.baujahr) : '',
    wohnflaeche: immo.wohnflaeche ? String(immo.wohnflaeche) : '',
    grundstueck: immo.grundstuecksgroesse ? String(immo.grundstuecksgroesse) : ''
  });
}

/**
 * Adresse des neuen Vorgangs: die des Quellfalls, sonst aus der Immobilie
 * zusammengesetzt. Leer bleibt leer — geraten wird nichts.
 */
export function uebernahmeAdresse(quelle, immobilie) {
  if (quelle?.adresse) return quelle.adresse;

  return [
    [immobilie?.strasse, immobilie?.hausnr].filter(Boolean).join(' '),
    [immobilie?.plz, immobilie?.ort].filter(Boolean).join(' ')
  ]
    .filter(Boolean)
    .join(', ');
}

/** Antragsteller-Kopie: alles außer den technischen Feldern des Quellsatzes. */
export function antragstellerKopie(quelle, neueCaseId) {
  const kopie = { ...quelle };
  delete kopie._id;
  delete kopie.__v;
  delete kopie.createdAt;
  delete kopie.updatedAt;
  kopie.caseId = neueCaseId;

  return kopie;
}

/**
 * workflowState des neuen Vorgangs. Herkunft immer, Aktenvorbelegung nur für
 * EasyMod (EasyBiz liest seine Firmendaten vom Case selbst).
 */
export function workflowStateFuerUebernahme({ zielModul, herkunft, antragsteller = [], immobilie }) {
  const zustand = { uebernahme: herkunft };
  if (zielModul !== 'mod') return zustand;

  const at1 = antragsteller.find((a) => Number(a.position) === 1);
  const at2 = antragsteller.find((a) => Number(a.position) === 2);
  zustand[STAND_SCHLUESSEL.mod] = {
    antragsteller: {
      at1: at1 ? akteAntragsteller(at1) : {},
      at2: at2 ? akteAntragsteller(at2) : {}
    },
    zweiterAntragsteller: Boolean(at2),
    objekt: akteObjekt(immobilie)
  };

  return zustand;
}
