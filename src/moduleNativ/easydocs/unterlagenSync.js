// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — Bank-Anforderung ⇄ Dokumenten-Katalog ⇄ Unterlagenliste.
//
// MARTINS AUFTRAG (wörtlich): „in easydocs ist jetzt eine checkliste geladen
// worden, aber die Unterlagenliste ist nicht mit den Katalogkategorien gematcht
// worden. sobald ein Angebot in easydocs gewählt wurde müssen alle Dokumente
// die von der Bank angefordert werden mit der Katalogliste abgeglichen werden,
// die die gefordert wind müssen in die Unterlagenliste reingezogen werden. wäre
// ich ein anderes angebot aus muss geprüft werden ob zusätzliche Unterlagen
// angefordert werden müssen aus der Katalogübersicht und diese müssen dann
// zusätzlich in die Unterlagenliste reingezogen werden."
//
// Reine Datei OHNE I/O (kein fetch, kein mongoose): wird vom Browser-Panel UND
// vom Assertionslauf (scripts/easydocsMatchingAssertions.mjs) importiert.
//
// ── WAS HIER PASSIERT ───────────────────────────────────────────────────────
//
//   1. MATCH      Jede Anforderung des gewählten Angebots wird über
//                 katalogTreffer() (checklisteMerge.js: Preset-ID → exakter
//                 Name → normalisierter Name) einer Katalogkategorie
//                 zugeordnet. Nur ein Katalogtreffer liefert die `preset.id`,
//                 die POST /documents/ep2/update-document-slot braucht.
//   2. ZIELSEKTION Der Katalogtyp des Treffers ('antragsteller' | 'immobile' |
//                 'vorhaben') ist gleichzeitig die `categoryId` der
//                 Unterlagenliste. Innerhalb des Typs entscheidet der
//                 Gruppenname der Bank (Antragstellername/Objektlabel), sonst
//                 die Reihenfolge (firstApplicant → erste Sektion). Passt
//                 nichts eindeutig, wird NICHT geraten — die Position landet in
//                 `ohneGruppe` und bleibt Handarbeit.
//   3. ADDITIV    Es entstehen ausschließlich Aufträge zum ANLEGEN. Was schon
//                 in der Zielsektion liegt, erscheint in `vorhanden` (und wird
//                 nur um die Herkunft ergänzt). Ein Angebotswechsel erzeugt
//                 damit automatisch die Delta-Menge: alles, was die neue Bank
//                 zusätzlich verlangt. Gelöscht wird NIE etwas — auch dann
//                 nicht, wenn die neue Bank weniger verlangt.
//   4. HERKUNFT   `herkunftErgaenzen()` schreibt je Position mit, WELCHES
//                 Angebot/WELCHE Bank sie angefordert hat. Mehrere Banken
//                 stehen nebeneinander; ein Eintrag wird nie überschrieben.
//
// Der Zielschlüssel ist derselbe wie in der Checkliste (`p:<PresetId>` bzw.
// `n:<normalisierterName>`), damit Checkliste, Unterlagenliste und
// Herkunftsvermerk dieselbe Position meinen.
// ─────────────────────────────────────────────────────────────────────────────

import { katalogTreffer, normName } from './checklisteMerge.js';

/** Wie eine Bank-Anforderung zu ihrer Katalogkategorie gekommen ist. */
export const ZUORDNUNG_LABEL = {
  katalog: 'Katalogtreffer',
  gelernt: 'aus Bibi-Wissen gelernt',
  ki: 'KI-Zuordnung (geprüft gegen Katalog)'
};

/** Wie die Zielsektion in der Unterlagenliste gefunden wurde. */
export const ZIEL_LABEL = {
  bezugsobjekt: 'EP2-Bezugsobjekt der Bankgruppe (eindeutig)',
  einzige: 'einzige Sektion dieses Typs',
  name: 'Name der Bankgruppe stimmt überein',
  reihenfolge: 'Reihenfolge der Antragsteller (AT1 zuerst)'
};

/** Mindestlänge für einen Teilstring-Vergleich zweier Gruppennamen. */
const TEIL_MIN = 4;

/* ═══════════════════════════════════════════════════════════════════════════
   Index über die bestehende Unterlagenliste
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Alle Schlüssel, unter denen ein bestehender Slot gefunden werden kann.
 * `preset.id` und `key` tragen die Katalog-Preset-ID; der (frei umbenennbare)
 * Anzeigename ist nur die letzte Stufe.
 */
export function slotSchluessel(slot) {
  const schluessel = [];
  const presetId = String(slot?.preset?.id ?? '').trim();
  if (presetId) schluessel.push(`p:${presetId}`);
  const key = String(slot?.key ?? '').trim();
  if (key && key !== presetId) schluessel.push(`p:${key}`);
  const name = normName(slot?.name ?? slot?.preset?.name ?? '');
  if (name) schluessel.push(`n:${name}`);

  return schluessel;
}

/**
 * Index der Unterlagenliste (`documentList` aus
 * GET /documents/{fallId}/customer-slot-group).
 *
 * Anders als baueUnterlagenIndex() in checklisteMerge.js zählt hier JEDER Slot,
 * auch der leere: für die Frage „steht die Position schon in der Liste?" ist ein
 * angelegtes, noch unbefülltes Fach genau der Treffer, den wir nicht doppelt
 * anlegen dürfen.
 *
 * @param {object[]} gruppen
 * @returns {{jeGruppe: Map<string, Set<string>>, alle: Set<string>}}
 */
export function baueSlotIndex(gruppen) {
  const jeGruppe = new Map();
  const alle = new Set();

  (Array.isArray(gruppen) ? gruppen : []).forEach((gruppe) => {
    const id = String(gruppe?.id ?? '');
    const menge = jeGruppe.get(id) ?? new Set();
    (Array.isArray(gruppe?.documentSlots) ? gruppe.documentSlots : [])
      .filter(Boolean)
      .forEach((slot) => {
        slotSchluessel(slot).forEach((s) => {
          menge.add(s);
          alle.add(s);
        });
      });
    jeGruppe.set(id, menge);
  });

  return { jeGruppe, alle };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Zielsektion bestimmen
   ═══════════════════════════════════════════════════════════════════════════ */

/** Kandidatensektionen des passenden Katalogtyps, stabil nach sortOrder. */
function kandidatenSektionen(katalogTyp, gruppen) {
  return (Array.isArray(gruppen) ? gruppen : [])
    .filter((g) => g && String(g.type ?? '') === String(katalogTyp))
    .map((g, i) => ({ gruppe: g, i }))
    .sort((a, b) => {
      const s = Number(a.gruppe?.sortOrder ?? 0) - Number(b.gruppe?.sortOrder ?? 0);

      return s !== 0 ? s : a.i - b.i;
    })
    .map((e) => e.gruppe);
}

/**
 * Zielsektion der Unterlagenliste für eine Bank-Anforderung.
 *
 * Es wird NICHT geraten: ohne Katalogtyp, ohne Sektion dieses Typs oder bei
 * mehreren gleichwertigen Sektionen ohne Namens-/Reihenfolgehinweis kommt null
 * zurück (Aufrufer meldet das als Handarbeit).
 *
 * @param {{position: object, gruppen: object[]}} eingabe
 * @returns {{gruppe: object, art: 'einzige'|'name'|'reihenfolge'}|null}
 */
export function findeZielGruppe({ position, gruppen }) {
  const katalogTyp = String(position?.katalogTyp ?? '').trim();
  if (!katalogTyp) return null;

  const kandidaten = kandidatenSektionen(katalogTyp, gruppen);
  if (!kandidaten.length) return null;

  // Stufe 0 — EP2-Bezugsobjekt. Die Bank gruppiert ihre Anforderungsliste über
  // `bezugsObjektId`; genau diese Id trägt die Sektion der Unterlagenliste als
  // `id`. Stimmen beide überein, ist das Ziel bewiesen und nicht geschätzt.
  // Nur innerhalb des passenden Katalogtyps: ein Immobilien-Slot in einer
  // Antragsteller-Sektion wäre in der Oberfläche unsichtbar, weil dort nach
  // `preset.type` gefiltert wird.
  const bezug = String(position?.bezugsObjektId ?? '').trim();
  if (bezug) {
    const perId = kandidaten.find((g) => String(g?.id ?? '') === bezug);
    if (perId) return { gruppe: perId, art: 'bezugsobjekt' };
  }

  if (kandidaten.length === 1) return { gruppe: kandidaten[0], art: 'einzige' };

  const gesucht = normName(position?.gruppe ?? '');
  if (gesucht) {
    const exakt = kandidaten.find((g) => normName(g?.name) === gesucht);
    if (exakt) return { gruppe: exakt, art: 'name' };

    if (gesucht.length >= TEIL_MIN) {
      const teil = kandidaten.find((g) => {
        const n = normName(g?.name);

        return n && n.length >= TEIL_MIN && (n.includes(gesucht) || gesucht.includes(n));
      });
      if (teil) return { gruppe: teil, art: 'name' };
    }
  }

  // Die Bank gruppiert ihre Liste nach Antragsteller. firstApplicant ist AT1
  // (fachlich: der Antragsteller mit dem höheren Einkommen) und damit die erste
  // Antragsteller-Sektion der Unterlagenliste.
  const rang =
    position?.bankTyp === 'firstApplicant' ? 0 : position?.bankTyp === 'secondApplicant' ? 1 : -1;
  if (rang >= 0 && kandidaten[rang]) return { gruppe: kandidaten[rang], art: 'reihenfolge' };

  return null;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Nachträgliche Zuordnungen (Bibi-Wissen / KI) einarbeiten
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Übernimmt Zuordnungen aus /api/easydocs/unterlagen-match in Positionen, die
 * beim reinen Namensabgleich keinen Katalogtreffer hatten.
 *
 * Jede gemeldete Preset-ID wird GEGEN DEN KATALOG GEPRÜFT. Was der Katalog
 * nicht kennt, wird verworfen — eine erfundene ID würde sonst als Slot in der
 * Akte landen.
 *
 * @param {object[]} positionen
 * @param {Array<{name?:string, code?:string, presetId?:string, art?:string}>} zuordnungen
 */
export function ergaenzeZuordnungen(positionen, zuordnungen) {
  const nachName = new Map();
  const nachCode = new Map();

  (Array.isArray(zuordnungen) ? zuordnungen : []).forEach((z) => {
    const treffer = katalogTreffer({ presetId: z?.presetId });
    if (!treffer) return;

    const eintrag = {
      presetId: treffer.presetId,
      katalogName: treffer.name,
      katalogTyp: treffer.katalogTyp,
      sektion: treffer.sektion,
      art: String(z?.art ?? 'ki')
    };

    const n = normName(z?.name);
    if (n) nachName.set(n, eintrag);
    const code = String(z?.code ?? '').trim();
    if (code) nachCode.set(code, eintrag);
  });

  if (!nachName.size && !nachCode.size) return Array.isArray(positionen) ? positionen : [];

  return (Array.isArray(positionen) ? positionen : []).map((p) => {
    // Maßgeblich ist der KATALOGTREFFER, nicht das bloße Vorhandensein einer
    // presetId: bei einer Bankposition mit `code` steht dort der Bank-Code, auch
    // wenn der Katalog ihn nicht kennt (katalogTyp bleibt dann null). Solche
    // Positionen müssen hier ankommen — sonst erreichen sie die KI-Zuordnung nie
    // und bleiben in der Unterlagenliste liegen.
    if (!p || p.imKatalog === true || p.katalogTyp) return p;
    const code = String(p?.bankCode ?? '').trim();
    const treffer = (code && nachCode.get(code)) || nachName.get(normName(p?.name)) || null;
    if (!treffer) return p;

    return {
      ...p,
      schluessel: `p:${treffer.presetId}`,
      presetId: treffer.presetId,
      imKatalog: true,
      katalogName: treffer.katalogName,
      katalogTyp: treffer.katalogTyp,
      sektion: treffer.sektion ?? p.sektion,
      zuordnungsart: treffer.art
    };
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   Plan: was muss in die Unterlagenliste gezogen werden?
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Vergleicht die Anforderungsliste des gewählten Angebots mit der
 * Unterlagenliste und liefert die Aufträge, die noch fehlen.
 *
 * @param {{positionen: object[], gruppen: object[], antragstellerAnAlle?: boolean}} eingabe
 *   positionen — normalisierte Angebots-Anforderungen (`angebotsUnterlagen` aus
 *                GET /api/easydocs/checkliste), ggf. via ergaenzeZuordnungen
 *                angereichert.
 *   gruppen    — Unterlagenliste (Redux `document.documentList`).
 *   antragstellerAnAlle — Interview-Modus (Martin 20.08.2026: „sie muss
 *                übernommen werden"): die Interview-Checkliste kennt keinen
 *                AT-Bezug (generateChecklist dedupliziert über den Namen).
 *                Statt Antragsteller-Positionen bei ZWEI AT-Sektionen als
 *                „Zielsektion nicht eindeutig" liegenzulassen, wird die
 *                Position in JEDE Antragsteller-Sektion gezogen — die
 *                Basisdokumente des Interviews braucht jeder Antragsteller,
 *                und ein überflüssiges leeres Fach ist löschbar, ein
 *                fehlendes war der gemeldete Fehler. Bankzüge lassen die
 *                Option AUS: dort entscheidet bankTyp/bezugsObjektId.
 * @returns {{auftraege: object[], vorhanden: object[], ohneKatalog: object[],
 *            ohneGruppe: object[]}}
 */
export function planeZuege({ positionen, gruppen, antragstellerAnAlle = false }) {
  const auftraege = [];
  const vorhanden = [];
  const ohneKatalog = [];
  const ohneGruppe = [];

  const index = baueSlotIndex(gruppen);
  const gesehen = new Set();

  (Array.isArray(positionen) ? positionen : []).forEach((p) => {
    const name = String(p?.name ?? '').trim();
    if (!name) return;

    // „Im Katalog" heißt: es gibt einen Treffer MIT Katalogtyp. Eine presetId
    // allein genügt nicht — bei Bankpositionen mit `code` steht dort der
    // Bank-Code, der keine Katalog-Preset-Id sein muss. Ohne diese Prüfung
    // liefen genau diese Positionen als vermeintlich gematcht weiter und
    // scheiterten erst an der Zielsektion („ohne Sektion").
    if (!p?.presetId || !p?.katalogTyp) {
      ohneKatalog.push({
        name,
        bankCode: p?.bankCode ?? null,
        gruppe: p?.gruppe ?? null,
        bankTyp: p?.bankTyp ?? null,
        sektion: p?.sektion ?? null,
        grund: p?.presetId
          ? 'Bank-Code ist keine Katalogkategorie — Zuordnung offen'
          : 'kein Katalogtreffer zum Bank-Wortlaut'
      });

      return;
    }

    const schluessel = String(p?.schluessel ?? `p:${p.presetId}`);

    /** Auftrag bzw. Vorhanden-Vermerk für EINE Zielsektion anlegen. */
    const lege = (zielTreffer) => {
      const gruppeId = String(zielTreffer.gruppe?.id ?? '');
      const marke = `${gruppeId}|${schluessel}`;
      if (gesehen.has(marke)) return;
      gesehen.add(marke);

      const basis = {
        schluessel,
        name: p.katalogName || name,
        bankWortlaut: name,
        presetId: p.presetId,
        bankCode: p?.bankCode ?? null,
        categoryId: p.katalogTyp,
        customerSlotGroupId: gruppeId,
        gruppeName: String(zielTreffer.gruppe?.name ?? ''),
        zielArt: zielTreffer.art,
        zuordnungsart: p?.zuordnungsart ?? 'katalog'
      };

      if (index.jeGruppe.get(gruppeId)?.has(schluessel)) {
        vorhanden.push(basis);

        return;
      }

      auftraege.push({
        ...basis,
        // Nutzlast für POST /documents/ep2/update-document-slot — identisch zum
        // Drag&Drop-Pfad in OutletBody.handleDragEnd (categoryId = Katalogtyp).
        nutzlast: {
          categoryId: p.katalogTyp,
          customerSlotGroupId: gruppeId,
          preset: { id: p.presetId, name: p.katalogName || name }
        }
      });
    };

    const ziel = findeZielGruppe({ position: p, gruppen });
    if (ziel) {
      lege(ziel);

      return;
    }

    // Interview-Modus: AT-Positionen ohne eindeutiges Ziel in JEDE
    // Antragsteller-Sektion (Begründung im Funktionskopf).
    if (antragstellerAnAlle && String(p.katalogTyp) === 'antragsteller') {
      const alle = kandidatenSektionen('antragsteller', gruppen);
      if (alle.length) {
        alle.forEach((gruppe) => lege({ gruppe, art: 'alle-antragsteller' }));

        return;
      }
    }

    const gibtSektionDesTyps = (Array.isArray(gruppen) ? gruppen : []).some(
      (g) => g && String(g.type ?? '') === String(p.katalogTyp)
    );
    ohneGruppe.push({
      name,
      presetId: p.presetId,
      katalogTyp: p?.katalogTyp ?? null,
      gruppe: p?.gruppe ?? null,
      bezugsObjektId: p?.bezugsObjektId ?? null,
      grund: gibtSektionDesTyps
        ? 'Zielsektion der Unterlagenliste nicht eindeutig'
        : `Unterlagenliste hat keine Sektion vom Typ „${p.katalogTyp}"`
    });
  });

  return { auftraege, vorhanden, ohneKatalog, ohneGruppe };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Herkunft: welche Bank hat welche Position angefordert?
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Herkunftseinträge zu einem Plan. Sowohl neu gezogene (`auftraege`) als auch
 * bereits vorhandene (`vorhanden`) Positionen bekommen den Vermerk — sonst
 * fehlte beim Angebotswechsel die zweite Bank an einer Position, die die erste
 * Bank schon verlangt hatte.
 */
export function herkunftEintraege({ auftraege = [], vorhanden = [], angebot = {} }) {
  const am = angebot?.am ?? new Date().toISOString();

  return [...auftraege, ...vorhanden].map((e) => ({
    schluessel: e.schluessel,
    name: e.name,
    presetId: e.presetId ?? null,
    gruppeName: e.gruppeName ?? null,
    bankWortlaut: e.bankWortlaut ?? e.name,
    angebotId: angebot?.angebotId ?? null,
    bankName: angebot?.bankName ?? '',
    am
  }));
}

/**
 * Führt Herkunftsvermerke additiv zusammen.
 *
 * STRENG ADDITIV: kein Eintrag und keine Bank wird entfernt, auch nicht beim
 * Wechsel auf ein Angebot, das die Unterlage nicht verlangt. Doppelte Banken
 * (gleiche Angebots-Id bzw. gleicher Name) werden nur einmal geführt.
 *
 * @param {Record<string, object>} alt
 * @param {object[]} eintraege aus herkunftEintraege()
 */
export function herkunftErgaenzen(alt, eintraege) {
  const neu = {};

  Object.entries(alt && typeof alt === 'object' ? alt : {}).forEach(([schluessel, wert]) => {
    neu[schluessel] = {
      name: String(wert?.name ?? ''),
      presetId: wert?.presetId ?? null,
      banken: (Array.isArray(wert?.banken) ? wert.banken : []).map((b) => ({ ...b }))
    };
  });

  (Array.isArray(eintraege) ? eintraege : []).forEach((e) => {
    const schluessel = String(e?.schluessel ?? '').trim();
    if (!schluessel) return;

    const eintrag = neu[schluessel] ?? {
      name: String(e?.name ?? ''),
      presetId: e?.presetId ?? null,
      banken: []
    };

    const kennung = String(e?.angebotId ?? e?.bankName ?? '').trim();
    const bekannt = eintrag.banken.some(
      (b) => String(b?.angebotId ?? b?.bankName ?? '').trim() === kennung
    );
    if (kennung && !bekannt) {
      eintrag.banken.push({
        angebotId: e?.angebotId ?? null,
        bankName: String(e?.bankName ?? ''),
        gruppe: e?.gruppeName ?? null,
        bankWortlaut: e?.bankWortlaut ?? null,
        am: e?.am ?? new Date().toISOString()
      });
    }

    if (!eintrag.name && e?.name) eintrag.name = String(e.name);
    if (!eintrag.presetId && e?.presetId) eintrag.presetId = e.presetId;

    neu[schluessel] = eintrag;
  });

  return neu;
}

/** Hat sich am Herkunftsstand etwas geändert? (Speichern nur dann.) */
export function herkunftGeaendert(alt, neu) {
  return JSON.stringify(alt ?? {}) !== JSON.stringify(neu ?? {});
}

/**
 * Herkunftseintrag zu einem Slot der Unterlagenliste — für den Chip in der
 * Zeile. Sucht über dieselben Schlüssel wie slotSchluessel().
 */
export function herkunftFuerSlot(herkunft, slot) {
  if (!herkunft || typeof herkunft !== 'object') return null;

  for (const schluessel of slotSchluessel(slot)) {
    const eintrag = herkunft[schluessel];
    if (eintrag && Array.isArray(eintrag.banken) && eintrag.banken.length) return eintrag;
  }

  return null;
}

/** Kurztext für den Chip: „BHW" bzw. „BHW +2". */
export function herkunftKurz(eintrag) {
  const banken = (Array.isArray(eintrag?.banken) ? eintrag.banken : []).filter(Boolean);
  if (!banken.length) return '';
  const erste = String(banken[0]?.bankName ?? '').trim() || 'Bankangebot';

  return banken.length > 1 ? `${erste} +${banken.length - 1}` : erste;
}
