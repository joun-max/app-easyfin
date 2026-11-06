// ─────────────────────────────────────────────────────────────────────────────
// Strategie-Merge — Basiskatalog aus dem Code + Overlay aus der Datenbank.
//
// Martin 30.08.2026: „Sie auch erweitern oder anpassen kann".
//
// DIE EINE STELLE, an der aus JSON-Basis und `strategieregels` der effektive
// Katalog entsteht. Läuft serverseitig, bevor die Engine rechnet — es gibt
// keinen zweiten Weg und damit keine zwei Wahrheiten.
//
// REGELN, in dieser Reihenfolge:
//  1. Abschaltungen sammeln  — basisId gesetzt + aktiv:false → diese Basisregel
//     verschwindet aus dem effektiven Katalog.
//  2. Overlays anwenden      — basisId gesetzt + status 'aktiv': NUR die Felder
//     aus `ueberschriebeneFelder` werden ersetzt. Alles andere bleibt Basis.
//  3. Eigene Regeln anhängen — nur wenn die id im Basiskatalog frei ist. Bei
//     Kollision gewinnt der Code; die eigene Regel wird verworfen, nicht still
//     übernommen.
//  4. Unbrauchbares wegwerfen — ohne name, kategorie oder Bedingung wirft
//     `localeCompare` in strategien.js und reißt das ganze Panel mit.
//
// COMPLIANCE, nicht verhandelbar: `faktentreu`, `nurMitBankfreigabe` und
// `autoAnlageGeeignet` werden bei Overlays IMMER aus der Basis gezogen, egal
// was im Overlay-Dokument steht. Sonst wäre der Pflegedialog ein Weg, ein Gate
// zu umgehen. Bei eigenen Regeln gelten die Werte des Dokuments — dort gibt es
// keine Basis, aus der man ziehen könnte, und der Default ist der strengste.
//
// Reine Logik: kein mongoose, kein React, alias-frei — damit `node` sie in den
// Assertions prüfen kann.
// ─────────────────────────────────────────────────────────────────────────────

/** Felder, die ein Overlay überhaupt setzen darf (Whitelist, siehe Modell). */
export const UEBERSCHREIBBARE_FELDER = [
  'name',
  'kategorie',
  'kurz',
  'anwendbarWenn',
  'effektArt',
  'effektBeschreibung',
  'feldWirkung',
  'infobox',
  'bankKandidatenTyp',
  'kalkHinweis',
  'provisionHinweis',
  'verifyInBibi',
  'confidence',
  // S7 (25.09.2026): Bankwissen je Strategie im Vokabular von
  // docs/wissen/strategie-bank-vokabular.json. Overlay-fähig, weil Bank-
  // Voraussetzungen fachlich nachgeschärft werden, ohne dass der Code sich ändert.
  'bankVoraussetzungen',
  'dialogKriterien',
  'wissensfragen'
];

/** Compliance-Felder — nie aus einem Overlay, immer aus der Basis. */
export const COMPLIANCE_FELDER = ['faktentreu', 'nurMitBankfreigabe', 'autoAnlageGeeignet'];

/**
 * Fingerabdruck einer Basisregel: ändert sich, sobald ihre Wirkung fachlich
 * anders wird. Bewusst NICHT über das ganze Objekt — Tippfehlerkorrekturen in
 * `infobox` sollen keine Anpassung zur Prüfung zwingen.
 *
 * In v1 nur geschrieben; die Auswertung kommt später ohne Migration dazu.
 */
export function basisFingerabdruck(regel) {
  if (!regel) return '';
  const kern = {
    anwendbarWenn: regel.anwendbarWenn ?? [],
    faktentreu: regel.faktentreu === true,
    autoAnlageGeeignet: regel.autoAnlageGeeignet === true,
    nurMitBankfreigabe: regel.nurMitBankfreigabe === true,
    effektArt: regel.effektArt ?? ''
  };

  return JSON.stringify(kern);
}

/** Trägt der Eintrag alles, was die Engine und die Sortierung brauchen? */
function istBrauchbar(regel) {
  return Boolean(
    regel &&
    typeof regel.id === 'string' &&
    regel.id &&
    typeof regel.name === 'string' &&
    regel.name &&
    typeof regel.kategorie === 'string' &&
    regel.kategorie &&
    Array.isArray(regel.anwendbarWenn) &&
    regel.anwendbarWenn.length > 0
  );
}

/** Bedingungen aus einem Overlay säubern — unbrauchbare Zeilen fliegen raus. */
function saubereBedingungen(liste) {
  return (Array.isArray(liste) ? liste : [])
    .map((b) => ({
      signal: String(b?.signal ?? '').trim(),
      op: String(b?.op ?? '').trim(),
      wert: String(b?.wert ?? '')
    }))
    .filter((b) => b.signal && b.op);
}

/** Quellen einer Bank-Voraussetzung (strategieBankMatch.js#pruefeVoraussetzung). */
const VORAUSSETZUNG_QUELLEN = ['ep2', 'regel', 'qp'];

/**
 * Die S7-Wissensfelder aus einem Overlay säubern. Sie fließen ungeprüft in den
 * Matcher und in den Dialog-Prompt — Nicht-Arrays und Einträge ohne Schlüssel
 * werden deshalb verworfen, statt eine Strategie still „unbekannt" zu machen.
 * `undefined` = Feld unbrauchbar, die Basis gilt weiter.
 */
function saubereWissensfeld(feld, wert) {
  if (!Array.isArray(wert)) return undefined;
  if (feld === 'dialogKriterien') {
    return [...new Set(wert.map((k) => String(k ?? '').trim()).filter(Boolean))];
  }
  if (feld === 'wissensfragen') {
    return wert
      .map((f) => ({
        kriterium: String(f?.kriterium ?? '').trim(),
        frage: String(f?.frage ?? '').trim()
      }))
      .filter((f) => f.kriterium && f.frage);
  }

  // bankVoraussetzungen: bekannte Quelle + der passende Schlüssel.
  return wert.filter((vs) => {
    if (!vs || typeof vs !== 'object') return false;
    const quelle = String(vs.quelle ?? '');
    if (!VORAUSSETZUNG_QUELLEN.includes(quelle)) return false;
    const schluessel = quelle === 'ep2' ? vs.kriterium : quelle === 'regel' ? vs.typ : vs.slug;

    return Boolean(String(schluessel ?? '').trim());
  });
}

const WISSENSFELDER = ['bankVoraussetzungen', 'dialogKriterien', 'wissensfragen'];

/**
 * Effektiven Katalog bauen.
 *
 * @param {Array} basis    Regeln aus strategieRegeln.json
 * @param {Array} overlays Dokumente aus `strategieregels` (lean)
 * @returns {{regeln: Array, meldungen: Array}} `meldungen` benennt jede
 *          Abweichung, die verworfen wurde — nichts verschwindet stillschweigend.
 */
export function baueEffektivenKatalog(basis, overlays = []) {
  const basisRegeln = Array.isArray(basis) ? basis : [];
  const docs = (Array.isArray(overlays) ? overlays : []).filter(Boolean);
  const meldungen = [];

  const basisProId = new Map(basisRegeln.map((r) => [r.id, r]));

  // ── 1. Abschaltungen ──────────────────────────────────────────────────────
  const abgeschaltet = new Set();
  for (const d of docs) {
    if (!d.basisId || d.aktiv !== false) continue;
    if (!basisProId.has(d.basisId)) {
      meldungen.push({
        art: 'abschaltung-ohne-basis',
        regelId: d.regelId ?? '',
        text: `Abschaltung zeigt auf »${d.basisId}«, die es im Katalog nicht (mehr) gibt.`
      });
      continue;
    }
    abgeschaltet.add(d.basisId);
  }

  // ── 2. Overlays je Basisregel (letztes gewinnt, deterministisch sortiert) ──
  const overlayProBasis = new Map();
  for (const d of docs) {
    if (!d.basisId || d.status !== 'aktiv' || d.aktiv === false) continue;
    overlayProBasis.set(d.basisId, d);
  }

  const regeln = [];
  for (const b of basisRegeln) {
    if (abgeschaltet.has(b.id)) continue;

    const d = overlayProBasis.get(b.id);
    if (!d) {
      regeln.push({ ...b, herkunft: 'basis' });
      continue;
    }

    const felder = (d.ueberschriebeneFelder ?? []).filter((f) =>
      UEBERSCHREIBBARE_FELDER.includes(f)
    );
    const abgelehnt = (d.ueberschriebeneFelder ?? []).filter(
      (f) => !UEBERSCHREIBBARE_FELDER.includes(f)
    );
    if (abgelehnt.length) {
      meldungen.push({
        art: 'feld-nicht-ueberschreibbar',
        regelId: d.regelId ?? b.id,
        text: `Nicht überschreibbar und deshalb ignoriert: ${abgelehnt.join(', ')}.`
      });
    }

    const zusammen = { ...b };
    for (const f of felder) {
      const wert = d.inhalt?.[f];
      if (wert === undefined || wert === null) continue;
      if (WISSENSFELDER.includes(f)) {
        const sauber = saubereWissensfeld(f, wert);
        if (sauber !== undefined) zusammen[f] = sauber;
        continue;
      }
      zusammen[f] = f === 'anwendbarWenn' ? saubereBedingungen(wert) : wert;
    }

    // Compliance-Gates HART aus der Basis — unabhängig vom Overlay-Dokument.
    for (const f of COMPLIANCE_FELDER) zusammen[f] = b[f];

    if (!istBrauchbar(zusammen)) {
      meldungen.push({
        art: 'overlay-unbrauchbar',
        regelId: d.regelId ?? b.id,
        text: `Anpassung an »${b.id}« ergibt keine gültige Regel — die Basisregel gilt weiter.`
      });
      regeln.push({ ...b, herkunft: 'basis' });
      continue;
    }

    regeln.push({
      ...zusammen,
      herkunft: 'basis-angepasst',
      regelDocId: String(d._id ?? ''),
      angepassteFelder: felder,
      global: !d.organizationId,
      stand: d.stand || b.stand || ''
    });
  }

  // ── 3. Eigene Regeln ──────────────────────────────────────────────────────
  const belegteIds = new Set(basisRegeln.map((r) => r.id));
  for (const d of docs) {
    if (d.basisId) continue; // Overlay, keine Neuanlage
    if (d.status !== 'aktiv' || d.aktiv === false) continue;

    const id = String(d.regelId ?? '').trim();
    if (!id) {
      meldungen.push({ art: 'eigene-ohne-id', regelId: '', text: 'Eigene Regel ohne id.' });
      continue;
    }
    if (belegteIds.has(id)) {
      // Der Code gewinnt. Eine eigene Regel darf eine Basisregel niemals
      // verdecken — sonst wäre nicht mehr erkennbar, was eigentlich gilt.
      meldungen.push({
        art: 'id-kollision',
        regelId: id,
        text: `Eigene Regel »${id}« kollidiert mit dem Basiskatalog — der Code gilt.`
      });
      continue;
    }

    const eigen = {
      ...(d.inhalt ?? {}),
      id,
      anwendbarWenn: saubereBedingungen(d.inhalt?.anwendbarWenn),
      faktentreu: d.faktentreu === true,
      nurMitBankfreigabe: d.nurMitBankfreigabe === true,
      autoAnlageGeeignet: d.autoAnlageGeeignet === true,
      herkunft: d.quelle === 'manuell' ? 'eigen' : `eigen-${d.quelle}`,
      regelDocId: String(d._id ?? ''),
      global: !d.organizationId,
      stand: d.stand || ''
    };

    // Wissensfelder wie bei Overlays säubern; Unbrauchbares fällt weg.
    for (const f of WISSENSFELDER) {
      if (eigen[f] === undefined || eigen[f] === null) continue;
      const sauber = saubereWissensfeld(f, eigen[f]);
      if (sauber === undefined) delete eigen[f];
      else eigen[f] = sauber;
    }

    if (!istBrauchbar(eigen)) {
      meldungen.push({
        art: 'eigene-unbrauchbar',
        regelId: id,
        text: `Eigene Regel »${id}« hat keinen Namen, keine Kategorie oder keine Bedingung.`
      });
      continue;
    }

    belegteIds.add(id);
    regeln.push(eigen);
  }

  return { regeln, meldungen };
}

/** Zählt, was das Overlay am Basiskatalog verändert hat — für die Fußzeile. */
export function mergeZaehler(regeln) {
  const liste = Array.isArray(regeln) ? regeln : [];

  return {
    gesamt: liste.length,
    basis: liste.filter((r) => r.herkunft === 'basis').length,
    angepasst: liste.filter((r) => r.herkunft === 'basis-angepasst').length,
    eigen: liste.filter((r) => String(r.herkunft ?? '').startsWith('eigen')).length
  };
}
