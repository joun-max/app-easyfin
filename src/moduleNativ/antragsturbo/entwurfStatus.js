// ─────────────────────────────────────────────────────────────────────────────
// Bibi-Entwürfe — Freigabe-Statusmaschine (reine Funktionen, kein I/O).
//
// EIN Vokabular für Server (dokument-freigabe.js), Oberfläche (DokumentPanel/
// EntwurfDialog) und Assertions. Die Namen sind die des bestehenden Schemas
// (KundeDocument.freigabe.status) — es wird KEIN zweites Statusfeld erfunden:
//
//   entwurf      Bibi hat erzeugt, niemand hat geprüft            (Startzustand)
//   geprueft     zur Freigabe vorgelegt / inhaltlich durchgesehen
//   freigegeben  ZÄHLT ALS NACHWEIS (dokumentBedarf.js)           (Endzustand)
//   abgelehnt    verworfen, darf nicht verwendet werden           (Endzustand)
//
// „zur Freigabe" aus der Bau-Spezifikation ist genau `geprueft` — der Zustand
// existierte im easyhypo-Schema bereits, ein Synonym hätte zwei Wahrheiten
// erzeugt. Die Oberfläche zeigt ihn als „Zur Freigabe" an (LABEL unten).
//
// COMPLIANCE-KERN:
//  - Nachweis-Wirkung hat AUSSCHLIESSLICH `freigegeben` (zaehltAlsNachweis).
//  - Ein freigegebener Entwurf ist gesperrt: keine Textänderung, kein
//    Rückschritt. Wer ihn ändern will, erzeugt eine neue Version.
//  - Verlangt der Dokumenttyp eine Gegenzeichnung (z. B. Architekt), ist die
//    Freigabe ohne Namen der prüfenden Person unzulässig (gegenzeichnungFehlt).
// ─────────────────────────────────────────────────────────────────────────────

export const ENTWURF_STATUS = ['entwurf', 'geprueft', 'freigegeben', 'abgelehnt'];

/** Erlaubte Übergänge. Endzustände (freigegeben/abgelehnt) haben keine Ausgänge. */
export const UEBERGAENGE = {
  entwurf: ['geprueft', 'freigegeben', 'abgelehnt'],
  geprueft: ['freigegeben', 'abgelehnt'],
  freigegeben: [],
  abgelehnt: []
};

/** Anzeigetexte der Stände (Oberfläche + Status-Chip). */
export const STATUS_LABEL = {
  entwurf: 'Entwurf',
  geprueft: 'Zur Freigabe',
  freigegeben: 'Freigegeben (zählt als Nachweis)',
  abgelehnt: 'Abgelehnt'
};

/** Chip-Farben [Schrift, Hintergrund] wie im Antragsturbo-Theme. */
export const STATUS_FARBE = {
  entwurf: ['#6D4C00', '#FFF8E1'],
  geprueft: ['#0D47A1', '#E3F2FD'],
  freigegeben: ['#1B5E20', '#E8F5E9'],
  abgelehnt: ['#B71C1C', '#FFEBEE']
};

/** Unbekannte/leere Stände gelten als 'entwurf' (Altdokumente ohne Feld). */
export function normStatus(status) {
  const s = String(status ?? '').trim();

  return ENTWURF_STATUS.includes(s) ? s : 'entwurf';
}

/** Nur `freigegeben` zählt als erbrachter Nachweis. */
export function zaehltAlsNachweis(status) {
  return normStatus(status) === 'freigegeben';
}

/** Endzustand? (kein Übergang mehr möglich, Text gesperrt) */
export function istEndzustand(status) {
  return UEBERGAENGE[normStatus(status)].length === 0;
}

/** Darf der Dokumenttext in diesem Stand noch bearbeitet werden? */
export function textBearbeitbar(status) {
  return !istEndzustand(status);
}

/**
 * Prüft einen Statuswechsel.
 *
 * @param {string} von                aktueller Stand
 * @param {string} nach               Zielstand
 * @param {{gegenzeichnungErforderlich?:boolean, gegenzeichnungErledigt?:boolean,
 *          gegenzeichnungDurch?:string}} [ctx]
 * @returns {{ok:true} | {ok:false, code:string, fehler:string}}
 */
export function pruefeUebergang(von, nach, ctx = {}) {
  const vonN = normStatus(von);
  const nachN = String(nach ?? '').trim();

  if (!ENTWURF_STATUS.includes(nachN)) {
    return { ok: false, code: 'unbekannt', fehler: `Unbekannter Freigabe-Stand „${nachN}".` };
  }
  if (vonN === nachN) {
    return {
      ok: false,
      code: 'unveraendert',
      fehler: `Der Entwurf steht bereits auf „${STATUS_LABEL[nachN]}".`
    };
  }
  if (istEndzustand(vonN)) {
    return {
      ok: false,
      code: 'endzustand',
      fehler: `„${STATUS_LABEL[vonN]}" ist abgeschlossen — für Änderungen einen neuen Entwurf erzeugen.`
    };
  }
  if (!UEBERGAENGE[vonN].includes(nachN)) {
    return {
      ok: false,
      code: 'unzulaessig',
      fehler: `Wechsel von „${STATUS_LABEL[vonN]}" auf „${STATUS_LABEL[nachN]}" ist nicht vorgesehen.`
    };
  }
  if (
    nachN === 'freigegeben' &&
    ctx.gegenzeichnungErforderlich === true &&
    ctx.gegenzeichnungErledigt !== true &&
    !String(ctx.gegenzeichnungDurch ?? '').trim()
  ) {
    return {
      ok: false,
      code: 'gegenzeichnungFehlt',
      fehler: 'Gegenzeichnung fehlt — Name der prüfenden Person angeben.'
    };
  }

  return { ok: true };
}
