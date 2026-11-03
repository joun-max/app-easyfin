// ─────────────────────────────────────────────────────────────────────────────
// Verträge — automatische Zuordnung eingehender Dokumente (reine Logik).
//
// Auftrag Martin 07.08.2026: „bitte die Dokumente die eingehen den Verträgen
// zuordnen sodass in der Vertragsübersicht dann darunter die Dokumente
// erscheinen".
//
// Es wird NICHTS geraten (Grundsatz des Vertragsbereichs): zugeordnet wird nur
// bei einem eindeutigen Signal —
//   1. VSN:          die Vertrags-/Versicherungsscheinnummer (≥ 5 Zeichen,
//                    normalisiert) steht im Dokumentnamen, und genau EIN
//                    Vertrag trägt sie.
//   2. Gesellschaft: ein signifikantes Namenswort der Gesellschaft steht im
//                    Dokumentnamen, genau EINE Gesellschaft des Bestands passt,
//                    und der Kunde hat genau EINEN Vertrag dieser Gesellschaft.
// Alles Mehrdeutige bleibt „offen" und wird in der Oberfläche manuell
// zugeordnet (PATCH /api/vertraege/dokumente/:id).
//
// Importfrei (kein React, kein Netz, keine DB) — wird von
// scripts/vertragDokumenteAssertions.mjs direkt als ESM geladen.
// ─────────────────────────────────────────────────────────────────────────────

/** Text → Vergleichsschlüssel: klein, ohne Umlaute und Sonderzeichen. */
export function kennung(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, '');
}

/** VSN normalisiert — unter 5 Zeichen zu kollisionsträchtig, dann ''. */
export function vsnKennung(nummer) {
  const k = kennung(nummer);

  return k.length >= 5 ? k : '';
}

/**
 * Namenswörter ohne Rechtsform-/Branchenfüller — „Allianz Lebensversicherungs-AG"
 * → ['allianz']. Nur Wörter ≥ 4 Zeichen zählen als Signal.
 */
const FUELLWOERTER = new Set([
  'versicherung',
  'versicherungen',
  'versicherungs',
  'versicherungsverein',
  'lebensversicherung',
  'lebensversicherungs',
  'krankenversicherung',
  'krankenversicherungs',
  'allgemeine',
  'deutsche',
  'deutscher',
  'gruppe',
  'holding',
  'gmbh',
  'gegenseitigkeit',
  'aktiengesellschaft',
  'niederlassung',
  'direktion'
]);

export function gesellschaftsWoerter(gesellschaft) {
  return String(gesellschaft ?? '')
    .split(/[^\p{L}\p{N}]+/u)
    .map((w) => kennung(w))
    .filter((w) => w.length >= 4 && !FUELLWOERTER.has(w));
}

/**
 * Makler-/Kundendokumente (Martins Hinweis 07.08.2026: „Maklervollmacht
 * Maklervertrag, sind vertragsdokumente zwischen Broker und Kunde"): sie
 * gehören zum Kunden, NIE zu einem Versicherungsvertrag — weder automatisch
 * noch als Vorschlag in der manuellen Zuordnung.
 */
const KUNDENDOKUMENT_SIGNALE = [
  'maklervertrag',
  'maklervollmacht',
  'maklerauftrag',
  'betreuungsauftrag',
  'ausweiskopie',
  'personalausweis',
  'reisepass',
  'fuehrerschein',
  'legitimation',
  'gwg',
  'geldwaesche',
  'datenschutz',
  'erstinformation'
];

export function istKundendokument(dok) {
  const h = kennung(`${dok?.name ?? ''} ${dok?.dokumentTyp ?? ''} ${dok?.kategorie ?? ''}`);

  return KUNDENDOKUMENT_SIGNALE.some((s) => h.includes(s));
}

/**
 * Eindeutigen Vertrag zu einem Dokument finden.
 *
 * @param {{name?:string, dokumentTyp?:string}} dok
 * @param {Array<{_id:any, nummer?:string, gesellschaft?:string}>} vertraege
 *        NUR echte Verträge übergeben (virtuelle `easybaufi:`-Zeilen vorher
 *        herausfiltern — sie sind keine Zuordnungsziele).
 * @returns {{vertragId:string, grund:'vsn'|'gesellschaft'}|null}
 */
export function findeVertragFuerDokument(dok, vertraege) {
  if (istKundendokument(dok)) return null; // Makler↔Kunde-Dokument, kein Vertragsziel
  const heuhaufen = kennung(`${dok?.name ?? ''} ${dok?.dokumentTyp ?? ''}`);
  if (!heuhaufen) return null;

  // 1. VSN — stärkstes Signal.
  const vsnTreffer = (vertraege ?? []).filter((v) => {
    const vsn = vsnKennung(v.nummer);

    return vsn && heuhaufen.includes(vsn);
  });
  if (vsnTreffer.length === 1) return { vertragId: String(vsnTreffer[0]._id), grund: 'vsn' };
  if (vsnTreffer.length > 1) return null; // mehrdeutig — nicht raten

  // 2. Gesellschaft — nur wenn genau EINE Gesellschaft passt und der Kunde
  //    genau EINEN Vertrag dieser Gesellschaft hat.
  const jeGesellschaft = new Map();
  for (const v of vertraege ?? []) {
    const g = kennung(v.gesellschaft);
    if (!g) continue;
    if (!jeGesellschaft.has(g)) jeGesellschaft.set(g, { vertraege: [], woerter: [] });
    const eintrag = jeGesellschaft.get(g);
    eintrag.vertraege.push(v);
    if (!eintrag.woerter.length) eintrag.woerter = gesellschaftsWoerter(v.gesellschaft);
  }
  const passende = [...jeGesellschaft.values()].filter((e) =>
    e.woerter.some((w) => heuhaufen.includes(w))
  );
  if (passende.length === 1 && passende[0].vertraege.length === 1) {
    return { vertragId: String(passende[0].vertraege[0]._id), grund: 'gesellschaft' };
  }

  return null;
}

/**
 * Kompletter Lauf über alle nicht zugeordneten Dokumente eines Kunden.
 * Makler-/Kundendokumente laufen getrennt heraus — sie sind kein „offener"
 * Zuordnungsfall, sondern bleiben bewusst am Kunden.
 *
 * @returns {{zuordnungen:Array<{dokumentId:string, vertragId:string,
 *           grund:string, name:string}>, offen:string[], kundendokumente:string[]}}
 */
export function zuordnungsLauf(dokumente, vertraege) {
  const zuordnungen = [];
  const offen = [];
  const kundendokumente = [];
  for (const dok of dokumente ?? []) {
    if (istKundendokument(dok)) {
      kundendokumente.push(String(dok._id));
      continue;
    }
    const treffer = findeVertragFuerDokument(dok, vertraege);
    if (treffer) {
      zuordnungen.push({
        dokumentId: String(dok._id),
        vertragId: treffer.vertragId,
        grund: treffer.grund,
        name: String(dok.name ?? '')
      });
    } else {
      offen.push(String(dok._id));
    }
  }

  return { zuordnungen, offen, kundendokumente };
}

export const ZUORDNUNG_GRUND_LABEL = {
  vsn: 'Versicherungsscheinnummer im Dokumentnamen',
  gesellschaft: 'Gesellschaft eindeutig im Dokumentnamen'
};
