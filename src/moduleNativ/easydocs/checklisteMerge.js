// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — Zusammenführung der Dokumenten-Checkliste aus mehreren Quellen.
//
// Reine Datei OHNE I/O (kein mongoose, kein fetch): wird von der API-Route
// UND vom Browser-Panel importiert, damit Abgleich und Anzeige dieselbe
// Normalisierung benutzen.
//
// ── QUELLEN UND PRIORITÄT (vom Auftrag vorgegeben) ──────────────────────────
//
//   3 'angebot'   Echte Anforderungsliste der Bank zum gespeicherten
//                 EP2-Angebot (GET /documents/{fallId}/bank-required-documents).
//                 Das ist der Wortlaut, den die Bank tatsächlich verlangt.
//   2 'bankregel' Gelerntes Bankwissen: BankRegel-Einträge mit Unterlagenbezug
//                 und Bibi-Wissen (typ 'dokument'/'produktregel') zur Bank.
//   1 'katalog'   Fall-Defaults ohne Bankbezug: Antragsturbo-Bedarfsmatrix
//                 (DOKUMENT_SOLL) und die Interview-Ableitung.
//
// Höhere Priorität gewinnt die Anzeige (Name, Pflicht-Kennzeichen, Hinweis);
// die Herkunft aller beitragenden Quellen bleibt in `quellen[]` sichtbar. Es
// wird NIE etwas entfernt, wenn eine Bank weniger verlangt — genau wie im
// easyhypo-Vorbild (switchBank ergänzt nur).
//
// ── MATCH-SCHLÜSSEL ─────────────────────────────────────────────────────────
//
// Belastbar ist die EP2-Dokumentkategorie-ID (`preset.id` in src/data/catalog.js,
// identisch mit `kategorie.id` in src/data/ep2Document.js). Deshalb:
//   1. exakte Preset-ID (Bank-`code`, Katalog-Key),
//   2. exakter Anzeigename (strikt, wie easyhypos getRequirementStatus —
//      verhindert, dass „Einkommensteuerbescheid" auf „Einkommensteuer" matcht),
//   3. normalisierter Name (Kleinschreibung, Umlaute aufgelöst, Satzzeichen weg)
//      — nur als letzte Stufe, damit Bank-Wortlaute überhaupt andocken.
// Findet nichts davon, bleibt die Position mit ihrem Bank-Wortlaut stehen und
// wird als „nicht im Katalog" gekennzeichnet. Es wird nichts geraten.
// ─────────────────────────────────────────────────────────────────────────────

// Relativ statt über den @-Alias, damit die Datei auch im reinen
// Node-Assertionslauf (scripts/easydocsAssertions.mjs) ladbar bleibt.
import { categories } from '../../data/catalog.js';

/** Anzeigereihenfolge der Sektionen. */
export const SEKTIONEN = ['antragsteller', 'immobilien', 'vorhaben', 'business'];

/** Quelle → Priorität (größer gewinnt). */
export const QUELLE_PRIORITAET = {
  angebot: 3,
  bankregel: 2,
  // Rechteprüfung Abteilung II: aus den am Objekt erfassten Grundbuchrechten
  // abgeleitet (src/moduleNativ/easydocs/abt2DokumentBedarf.js). Stufe 2 wie
  // 'bankregel' — das ist keine Katalog-Vermutung, sondern folgt aus einem
  // konkret erfassten Recht; den Wortlaut des echten Bankangebots (3) soll es
  // aber nicht übersteuern.
  rechtepruefung: 2,
  // Hausregel für Bestandsimmobilien (bestandsobjektBedarf.js): Grundbuchauszug,
  // verbundene Darlehen und Mietverträge werden IMMER verlangt, unabhängig
  // davon, ob eine Bank sie in ihrer Liste führt. Stufe 2 wie 'rechtepruefung' —
  // sie folgt aus erfassten Objekten, soll aber den Wortlaut eines echten
  // Bankangebots (3) nicht übersteuern.
  bestandsobjekt: 2,
  katalog: 1,
  interview: 1
};

/** Quelle → Klartext für die Oberfläche. */
export const QUELLE_LABEL = {
  angebot: 'Bankangebot (EP2)',
  bankregel: 'Bankwissen (Bibi)',
  rechtepruefung: 'Rechteprüfung Abt. II',
  bestandsobjekt: 'Bestandsobjekt (Pflicht)',
  katalog: 'Katalog-Standard',
  interview: 'Interview'
};

/** Katalogtyp (catalog.js) → Checklisten-Sektion. */
const KATALOG_TYP_ZU_SEKTION = {
  antragsteller: 'antragsteller',
  immobile: 'immobilien',
  vorhaben: 'vorhaben',
  // Gewerbliche Unterlagen (catalog.js `type: 'business'`). Ohne diese Zeile
  // fiel jeder Business-Treffer über den Default auf 'vorhaben' zurück — und ohne
  // Business-Kategorie im Katalog gab es überhaupt keinen Treffer, sodass die
  // Interview-Positionen der Selbständigen als „nicht im Katalog" endeten und
  // nie als Fach angefordert werden konnten.
  business: 'business'
};

/** Gruppentyp der Bank-Anforderungsliste → Checklisten-Sektion. */
const BANK_TYP_ZU_SEKTION = {
  firstApplicant: 'antragsteller',
  secondApplicant: 'antragsteller',
  object: 'immobilien'
};

/**
 * Namen für den Vergleich vereinheitlichen: Kleinschreibung, Umlaute aufgelöst,
 * alles Nicht-Alphanumerische zu einem Leerzeichen. Klammerzusätze der Banken
 * („(max. 90 Tage alt)") fliegen raus — sie sind Fristangaben, keine andere
 * Unterlage.
 */
export function normName(text) {
  return (
    String(text ?? '')
      .toLowerCase()
      .replace(/\([^)]*\)/g, ' ')
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      // Übrige Akzente (Exposé, Bauträger-Fremdwörter) auf den Grundbuchstaben
      // reduzieren — sonst würde „Exposé" zu „expos" und träfe „Expose" nie.
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Katalog-Index (einmalig aufgebaut)
   ═══════════════════════════════════════════════════════════════════════════ */

function baueKatalogIndex() {
  const nachId = new Map();
  // Dieselbe Preset-Id kommt in mehreren Kategorien vor („Darlehensantrag" liegt
  // unter Antragsteller, Immobilie UND Vorhaben). `nachId` behält nur den
  // zuletzt gelesenen Typ — wer den Typ kennt, sucht deshalb über `nachIdTyp`.
  const nachIdTyp = new Map();
  const nachName = new Map();
  const nachNorm = new Map();

  (categories ?? []).forEach((kategorie) => {
    const sektion = KATALOG_TYP_ZU_SEKTION[kategorie?.type] ?? 'vorhaben';
    (kategorie?.presets ?? []).forEach((preset) => {
      const eintrag = {
        presetId: String(preset?.id ?? ''),
        name: String(preset?.name ?? ''),
        sektion,
        katalogTyp: String(kategorie?.type ?? ''),
        rolle: preset?.role ?? ''
      };
      if (!eintrag.presetId || !eintrag.name) return;
      nachId.set(eintrag.presetId, eintrag);
      nachIdTyp.set(`${eintrag.presetId}|${eintrag.katalogTyp}`, eintrag);
      // Erster Treffer gewinnt: Namen kommen im Katalog mehrfach vor
      // (z. B. „Grundbuchauszug" unter Immobilie und Vorhaben).
      if (!nachName.has(eintrag.name)) nachName.set(eintrag.name, eintrag);
      const norm = normName(eintrag.name);
      if (norm && !nachNorm.has(norm)) nachNorm.set(norm, eintrag);
    });
  });

  return { nachId, nachIdTyp, nachName, nachNorm };
}

const KATALOG = baueKatalogIndex();

/**
 * Katalogeintrag zu Preset-ID oder Name (siehe Match-Stufen oben) oder null.
 *
 * @param {{presetId?:string, name?:string, typ?:string}} eingabe
 *   typ — gewünschter Katalogtyp ('antragsteller'|'immobile'|'vorhaben'|
 *         'business'). Nur nötig, wenn dieselbe Preset-Id in mehreren
 *         Kategorien vorkommt: „Darlehensantrag" gibt es unter Antragsteller,
 *         Immobilie und Vorhaben, und ohne Typ gewinnt der zuletzt gelesene.
 *         Für ein Bestandsobjekt muss der Slot aber unter `immobile` entstehen.
 */
export function katalogTreffer({ presetId, name, typ }) {
  const id = String(presetId ?? '').trim();
  const wunschTyp = String(typ ?? '').trim();
  if (id && wunschTyp && KATALOG.nachIdTyp.has(`${id}|${wunschTyp}`)) {
    return KATALOG.nachIdTyp.get(`${id}|${wunschTyp}`);
  }
  if (id && KATALOG.nachId.has(id)) return KATALOG.nachId.get(id);

  const roh = String(name ?? '').trim();
  if (roh && KATALOG.nachName.has(roh)) return KATALOG.nachName.get(roh);

  const norm = normName(roh);
  if (norm && KATALOG.nachNorm.has(norm)) return KATALOG.nachNorm.get(norm);

  return null;
}

/** Alle Katalogeinträge (für Diagnose/Anzeige). */
export function katalogEintraege() {
  return [...KATALOG.nachId.values()];
}

/* ═══════════════════════════════════════════════════════════════════════════
   Positionen bauen
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Eine Rohposition in die Normalform bringen.
 *
 * @param {{name:string, sektion?:string, quelle:string, presetId?:string,
 *          bankCode?:string, pflicht?:boolean, hinweis?:string,
 *          gruppe?:string, ruleId?:string, erledigtQuelle?:boolean}} roh
 */
export function normalisierePosition(roh) {
  const name = String(roh?.name ?? '').trim();
  if (!name) return null;

  // `roh.katalogTyp` ist der GEWÜNSCHTE Typ der Quelle (z. B. Bestandsobjekt →
  // 'immobile'). Er entscheidet nur bei mehrdeutigen Preset-Ids mit.
  const treffer = katalogTreffer({ presetId: roh?.presetId, name, typ: roh?.katalogTyp });
  // ACHTUNG: ohne Katalogtreffer bleibt hier der BANK-Code als presetId stehen —
  // der ist KEINE Katalog-Preset-Id. Alles, was weiterverarbeitet (KI-Zuordnung,
  // Slot anlegen), muss deshalb `imKatalog`/`katalogTyp` prüfen und nicht bloß
  // das Vorhandensein von presetId.
  const presetId = treffer?.presetId ?? String(roh?.presetId ?? '').trim();
  const sektion =
    (SEKTIONEN.includes(roh?.sektion) ? roh.sektion : null) ?? treffer?.sektion ?? 'vorhaben';

  return {
    // Stabiler Schlüssel: Preset-ID, sonst normalisierter Name. Er trägt die
    // Erledigt-Markierung über Bankwechsel und Neuladen hinweg.
    schluessel: presetId ? `p:${presetId}` : `n:${normName(name)}`,
    name,
    sektion,
    presetId: presetId || null,
    imKatalog: Boolean(treffer),
    katalogName: treffer?.name ?? null,
    bankCode: roh?.bankCode ? String(roh.bankCode) : null,
    gruppe: roh?.gruppe ? String(roh.gruppe) : null,
    // EP2-Bezugsobjekt der Bankgruppe (Antragsteller-/Objekt-/Vorhaben-Id). Sie
    // ist zugleich die `id` der Zielsektion in der Unterlagenliste — der einzige
    // eindeutige Kupplungsschlüssel zwischen Bankliste und Sektion.
    bezugsObjektId: roh?.bezugsObjektId ? String(roh.bezugsObjektId) : null,
    // Katalogtyp des Treffers ('antragsteller' | 'immobile' | 'vorhaben') — er
    // IST die `categoryId` der Unterlagenliste, deshalb wird er mitgeführt
    // (src/moduleNativ/easydocs/unterlagenSync.js zieht daraus die Zielsektion).
    katalogTyp: treffer?.katalogTyp ?? null,
    // Gruppentyp der Bank-Anforderungsliste (firstApplicant/secondApplicant/
    // object) — entscheidet bei mehreren Antragstellern über die Zielsektion.
    bankTyp: roh?.bankTyp ? String(roh.bankTyp) : null,
    pflicht: roh?.pflicht === true,
    hinweis: String(roh?.hinweis ?? ''),
    ruleId: roh?.ruleId ? String(roh.ruleId) : null,
    quelle: String(roh?.quelle ?? 'katalog'),
    quellen: [String(roh?.quelle ?? 'katalog')],
    // Von der Quelle bereits als erledigt gemeldet (Bank-Haken in EP2).
    erledigtQuelle: roh?.erledigtQuelle === true
  };
}

/**
 * Führt Rohpositionen aus allen Quellen zusammen.
 *
 * Zusammenführung statt Ersetzung: gleicher Schlüssel ⇒ ein Eintrag, dessen
 * Anzeige von der höchstpriorisierten Quelle stammt. Pflicht und
 * erledigtQuelle sind ODER-verknüpft (eine Bank, die es verlangt, macht es
 * verbindlich; ein gesetzter Haken bleibt gesetzt).
 *
 * @param {Array<object>} rohPositionen
 * @returns {{positionen:object[], sektionen:object, anzahl:number}}
 */
export function fuehreZusammen(rohPositionen) {
  const karte = new Map();

  (rohPositionen ?? []).forEach((roh) => {
    const pos = normalisierePosition(roh);
    if (!pos) return;

    const vorhanden = karte.get(pos.schluessel);
    if (!vorhanden) {
      karte.set(pos.schluessel, pos);

      return;
    }

    const alt = QUELLE_PRIORITAET[vorhanden.quelle] ?? 0;
    const neu = QUELLE_PRIORITAET[pos.quelle] ?? 0;
    const quellen = [...new Set([...vorhanden.quellen, ...pos.quellen])];

    if (neu > alt) {
      karte.set(pos.schluessel, {
        ...pos,
        quellen,
        pflicht: vorhanden.pflicht || pos.pflicht,
        erledigtQuelle: vorhanden.erledigtQuelle || pos.erledigtQuelle,
        // Den Hinweis der schwächeren Quelle nicht verlieren, wenn die stärkere
        // keinen hat.
        hinweis: pos.hinweis || vorhanden.hinweis,
        ruleId: pos.ruleId ?? vorhanden.ruleId
      });
    } else {
      karte.set(pos.schluessel, {
        ...vorhanden,
        quellen,
        pflicht: vorhanden.pflicht || pos.pflicht,
        erledigtQuelle: vorhanden.erledigtQuelle || pos.erledigtQuelle,
        hinweis: vorhanden.hinweis || pos.hinweis,
        ruleId: vorhanden.ruleId ?? pos.ruleId
      });
    }
  });

  const positionen = [...karte.values()].sort((a, b) => {
    const s = SEKTIONEN.indexOf(a.sektion) - SEKTIONEN.indexOf(b.sektion);
    if (s !== 0) return s;
    const p = (QUELLE_PRIORITAET[b.quelle] ?? 0) - (QUELLE_PRIORITAET[a.quelle] ?? 0);
    if (p !== 0) return p;

    return a.name.localeCompare(b.name, 'de');
  });

  const sektionen = Object.fromEntries(SEKTIONEN.map((s) => [s, []]));
  positionen.forEach((p) => sektionen[p.sektion].push(p));

  return { positionen, sektionen, anzahl: positionen.length };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Quellen-Adapter
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Bank-Anforderungsliste des EP2-Angebots → Rohpositionen.
 *
 * Struktur laut src/views/pages/easyDocs/molecules/BankDocument.jsx:
 *   bankDocumentList = { <bezugsObjektId>: { type, label, data: [{code, text, status}] } }
 *
 * Der SCHLÜSSEL ist die EP2-Bezugsobjekt-Id (documentController.bankRequiredDocuments
 * gruppiert die Bankliste über `groupByBezugsObjektId`). Dieselbe Id trägt die
 * zugehörige Sektion der Unterlagenliste als `id` (customerList in
 * provideLoanApplicationData). Sie wird deshalb mitgeführt: damit findet
 * unterlagenSync.findeZielGruppe() die Zielsektion eindeutig, ohne über
 * Namensähnlichkeit oder Antragstellerreihenfolge raten zu müssen.
 */
export function ausAngebot(bankDocumentList) {
  const gruppen = bankDocumentList && typeof bankDocumentList === 'object' ? bankDocumentList : {};

  return Object.entries(gruppen).flatMap(([bezugsObjektId, gruppe]) => {
    const sektion = BANK_TYP_ZU_SEKTION[gruppe?.type] ?? 'vorhaben';
    const gruppenLabel = String(gruppe?.label ?? '');

    return (Array.isArray(gruppe?.data) ? gruppe.data : [])
      .map((eintrag) => ({
        name: String(eintrag?.text ?? '').trim(),
        sektion,
        quelle: 'angebot',
        presetId: eintrag?.code ? String(eintrag.code) : undefined,
        bankCode: eintrag?.code ? String(eintrag.code) : undefined,
        gruppe: gruppenLabel,
        bezugsObjektId: bezugsObjektId ? String(bezugsObjektId) : undefined,
        bankTyp: gruppe?.type ? String(gruppe.type) : undefined,
        // Was die Bank in ihrer Liste führt, ist für sie verbindlich.
        pflicht: true,
        erledigtQuelle: eintrag?.status === true
      }))
      .filter((p) => p.name);
  });
}

/**
 * Antragsturbo-Bedarfsmatrix (ermittleDokumentBedarf) → Rohpositionen.
 * Die Bedarfsmatrix kennt keine Sektionen — der Katalogtreffer entscheidet,
 * sonst landet die Position unter „Vorhaben".
 */
export function ausBedarf(bedarf) {
  return (Array.isArray(bedarf) ? bedarf : [])
    .map((b) => ({
      name: String(b?.label ?? '').trim(),
      quelle: 'katalog',
      pflicht: b?.pflicht === true,
      hinweis: b?.standardRolle ? `Zuliefernde Rolle: ${b.standardRolle}` : ''
    }))
    .filter((p) => p.name);
}

/** Interview-Ergebnis (generateChecklist) → Rohpositionen. */
export function ausInterview(checklist) {
  const c = checklist && typeof checklist === 'object' ? checklist : {};

  return SEKTIONEN.flatMap((sektion) =>
    (Array.isArray(c[sektion]) ? c[sektion] : [])
      .map((item) => ({
        name: String(item?.name ?? '').trim(),
        sektion,
        quelle: 'interview',
        ruleId: item?.ruleId
      }))
      .filter((p) => p.name)
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Abgleich gegen die Unterlagenliste (läuft im Browser, damit ein frischer
   Upload sofort zählt — die Liste steht dort ohnehin im Redux-Store)
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Baut den Suchindex aus der Kunden-Unterlagenliste
 * (`documentList` aus GET /documents/{fallId}/customer-slot-group).
 *
 * Ein Slot zählt nur als Beleg, wenn tatsächlich etwas darin liegt: `documents`
 * bzw. `pages` nicht leer. Ein angelegter, aber leerer Slot ist KEIN Nachweis —
 * sonst gilt eine Unterlage als vorhanden, weil jemand ein Fach beschriftet hat.
 */
export function baueUnterlagenIndex(documentList) {
  const ids = new Set();
  const namen = new Set();

  (Array.isArray(documentList) ? documentList : []).forEach((kategorie) => {
    (Array.isArray(kategorie?.documentSlots) ? kategorie.documentSlots : []).forEach((slot) => {
      const belegt =
        (Array.isArray(slot?.documents) && slot.documents.length > 0) ||
        (Array.isArray(slot?.pages) && slot.pages.length > 0) ||
        Number(slot?.documentCount ?? slot?.pageCount ?? 0) > 0;
      if (!belegt) return;

      if (slot?.key) ids.add(String(slot.key));
      if (slot?.preset?.id) ids.add(String(slot.preset.id));
      const name = normName(slot?.name ?? slot?.preset?.name ?? '');
      if (name) namen.add(name);
    });
  });

  return { ids, namen };
}

/**
 * Markiert Positionen als belegt, wenn die Unterlagenliste einen gefüllten Slot
 * dazu hat, und übernimmt die manuell gesetzten Haken.
 *
 * @param {object[]} positionen aus fuehreZusammen()
 * @param {{ids:Set<string>, namen:Set<string>}} index aus baueUnterlagenIndex()
 * @param {Record<string, boolean>} erledigtManuell schluessel → true
 */
export function markiereStatus(positionen, index, erledigtManuell = {}) {
  const ids = index?.ids ?? new Set();
  const namen = index?.namen ?? new Set();

  return (positionen ?? []).map((p) => {
    const belegt =
      (p.presetId && ids.has(p.presetId)) ||
      (p.bankCode && ids.has(p.bankCode)) ||
      namen.has(normName(p.katalogName ?? p.name));
    const manuell = erledigtManuell?.[p.schluessel] === true;

    return {
      ...p,
      belegt: Boolean(belegt),
      erledigtManuell: manuell,
      // Erledigt ist eine ODER-Verknüpfung: hochgeladen ODER abgehakt ODER von
      // der Bank bereits bestätigt. Nichts davon geht beim Bankwechsel verloren.
      erledigt: Boolean(belegt || manuell || p.erledigtQuelle)
    };
  });
}

/** Fortschritt einer Positionsliste. */
export function fortschritt(positionen) {
  const gesamt = positionen?.length ?? 0;
  const erledigt = (positionen ?? []).filter((p) => p.erledigt).length;

  return { gesamt, erledigt, offen: gesamt - erledigt };
}
