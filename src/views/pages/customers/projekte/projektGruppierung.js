// ─────────────────────────────────────────────────────────────────────────────
// Projektübersicht der Kundenansicht — reine Zuordnungslogik (ohne React).
//
// AUFTRAG (Martin, 29.07.26, wörtlich):
//   „überarbeite die Projektübersicht in der Kundenansicht, hier sollten wir
//    eine Kacheloptik der Projekte führen, und wenn man die kachel öffnet
//    sieht man alle mit dem projekt verbundenen cases"
//   „ein Projekt sollte möglichst mit einem Objekt aus easyimmo verbunden
//    sein, und automatisch ein expose erzeugen"
//
// ── DATENLAGE (belegt, nicht geraten) ────────────────────────────────────────
// 1. Projekte SIND eine echte Entität des Shiv-Backends:
//      GET    <configs.api>/customers/:id/projects        → ListProjects()
//      POST   <configs.api>/customers/:id/project/add     → AddProject()
//      DELETE <configs.api>/customers/:id/project/:pid/delete
//    (src/services/api/private/Customer.js Z. 241–283). Felder laut
//    Anlageformular src/views/components/forms/AddNewProject.jsx Z. 22–30:
//    '@type' (Immobilienart), additionalAddress, street, city, zipCode,
//    country, plotSize — plus createdAt/_id vom Backend.
//
// 2. Cases eines Kunden:
//      GET <configs.api>/customers/:id/loan-applications  → loanApplications()
//    Listenfelder laut src/pages/customers/[id]/angebote/index.jsx Z. 147–194:
//    _id, caseId, '@type' ('REAL_ESTATE' → /easybaufi/:id, 'PERSONAL' →
//    /easykredit/:id), purpose, updatedAt, name, salutation.
//
// 3. ES GIBT KEIN Projekt-Feld AM CASE. Die Listenantwort enthält keine
//    Projekt-Id und kein Objekt. Die Verbindung Projekt↔Case entsteht deshalb
//    über die OBJEKTADRESSE des Falls:
//      GET <configs.api>/loan-applications/:id/show → showLoanApplicationApi()
//      financeObject.immobilie.address.{street,houseNo,plz,ort}
//    (belegt in src/pro/nativ/SeitenPanel.jsx Z. 31–34,
//     src/pro/nativ/module/pruefungen/votumPruefung.js Z. 153–154).
//
// 4. Das Signal-Muster ist ABSICHTLICH identisch zu
//    src/server/opportunities/zinsAnalyse.js Z. 216–226 (schluesselTeil) und
//    Z. 989–998 (Objektschlüssel aus street+houseNo+ort). Diese Datei wird
//    NICHT verändert — das Muster ist hier eigenständig nachgebaut, weil
//    zinsAnalyse.js serverseitig ist (Node-Bordmittel, Suite-API-Sitzung) und
//    im Browser-Bundle nichts zu suchen hat.
//
// 5. Martins Dauerregel „pro Kunde immer nur ein Fall pro Objekt" wird NICHT
//    erzwungen, sondern sichtbar gemacht: mehrere Fälle an einem Objekt
//    bekommen einen Warn-Chip (Muster: BestandsOpportunities.jsx / die
//    doppelObjekte-Liste in zinsAnalyse.js — beide Dateien unverändert).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Schlüsselteil normalisieren (klein, ohne Umlaute/Sonderzeichen).
 * Wortgleich zu zinsAnalyse.js Z. 216 — bewusst dupliziert, siehe Kopf (4).
 */
export function schluesselTeil(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/** Erster nicht-leerer Wert aus mehreren Feldnamen (Backend-Schreibweisen). */
function feld(obj, ...namen) {
  for (const n of namen) {
    const v = obj?.[n];
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
  }

  return '';
}

/** Verschachtelten Pfad lesen ('a.b.c'), ohne bei Lücken zu werfen. */
export function liesPfad(obj, pfad) {
  return String(pfad)
    .split('.')
    .reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), obj);
}

/**
 * Straßenbezeichnung vereinheitlichen.
 *
 * Grund: dieselbe Adresse steht je Quelle unterschiedlich abgekürzt da —
 * EasyImmo/Portal „Hauptstr.", Backend-Projekt „Hauptstraße", EP2-Import
 * „Hauptstrasse". Ohne diesen Schritt matchte kein einziger dieser Fälle.
 * Vereinheitlicht werden ausschließlich die Straßen-Endungen; alles andere
 * bleibt unangetastet (Kürzel wie „Pl." oder „Al." sind selten und würden
 * mehr Fehltreffer erzeugen als sie einsparen).
 *
 * Nur am Wortende (vor '-' oder Zeichenende) — „strassenberg" bleibt so, wie es
 * ist.
 */
function strassenNorm(schluessel) {
  return schluessel.replace(/(?:strasse|straße|str)(?=-|$)/g, 'str');
}

/**
 * Objektschlüssel einer Adresse.
 *
 * `stark` folgt zinsAnalyse.js (Straße + Hausnummer + Ort). `schwach` ergänzt
 * die PLZ statt des Ortes — Ortsnamen weichen zwischen Backend, EasyImmo und
 * EP2-Import ab („Frankfurt" vs. „Frankfurt am Main"), die PLZ nicht.
 * Beide Schlüssel sind '' wenn keine Straße erfasst ist; ohne Straße wird
 * NICHT zugeordnet (raten wäre schlimmer als nicht zuordnen).
 */
export function objektSchluessel({ strasse, hausnr, plz, ort } = {}) {
  const str = strassenNorm(schluesselTeil(`${strasse ?? ''} ${hausnr ?? ''}`));
  if (!str) return { stark: '', schwach: '' };

  return {
    stark: `${str}--${schluesselTeil(ort)}`,
    schwach: `${str}--${schluesselTeil(plz)}`
  };
}

/** Adresse eines Backend-Projekts (ListProjects) auf eine Normalform bringen. */
export function projektAdresse(p = {}) {
  return {
    strasse: feld(p, 'street', 'strasse'),
    hausnr: feld(p, 'building', 'houseNo', 'hausnr'),
    zusatz: feld(p, 'additionalAddress', 'address1'),
    plz: feld(p, 'zipCode', 'plz'),
    ort: feld(p, 'city', 'ort'),
    land: feld(p, 'country', 'land')
  };
}

/** Objektadresse eines Falls (financeObject.immobilie.address). */
export function fallAdresse(fall = {}) {
  const a = liesPfad(fall, 'financeObject.immobilie.address') ?? {};

  return {
    strasse: feld(a, 'street', 'strasse'),
    hausnr: feld(a, 'houseNo', 'hausnr', 'building'),
    plz: feld(a, 'plz', 'zipCode'),
    ort: feld(a, 'ort', 'city')
  };
}

/** Objektadresse eines EasyImmo-Objekts (Feldnamen des ImmoObjekt-Modells). */
export function immoAdresse(o = {}) {
  return {
    strasse: feld(o, 'str', 'strasse', 'street'),
    hausnr: feld(o, 'hausnr', 'houseNo'),
    plz: feld(o, 'plz', 'zipCode'),
    ort: feld(o, 'stt', 'ort', 'city')
  };
}

/** Anzeigeadresse „Straße Nr., PLZ Ort" (leere Teile fallen weg). */
export function adressZeile(a = {}) {
  const zeile1 = `${a.strasse ?? ''} ${a.hausnr ?? ''}`.trim();
  const zeile2 = `${a.plz ?? ''} ${a.ort ?? ''}`.trim();

  return [zeile1, zeile2].filter(Boolean).join(', ');
}

/** Fall-Art → Zielroute der Suite. Unbekannte Arten bekommen KEINEN Link. */
export function fallArt(rohTyp) {
  const t = String(rohTyp ?? '').toUpperCase();
  if (t === 'REAL_ESTATE') return { schluessel: 'baufi', label: 'EasyBaufi', basis: '/easybaufi' };
  if (t === 'PERSONAL') return { schluessel: 'kredit', label: 'EasyKredit', basis: '/easykredit' };

  return { schluessel: 'unbekannt', label: 'Vorgang', basis: '' };
}

/** Projektart-Chip aus dem Immobilientyp des Projekts. */
export const PROJEKTART_LABEL = {
  BAUGRUNDSTUECK: 'Baugrundstück',
  DOPPELHAUSHAELFTE: 'Doppelhaushälfte',
  EIGENTUMSWOHNUNG: 'Eigentumswohnung',
  EINFAMILIENHAUS: 'Einfamilienhaus',
  IMMOBILIE_OHNE_TYP: 'Immobilie ohne Typ',
  MEHRFAMILIENHAUS: 'Mehrfamilienhaus',
  REIHENHAUS: 'Reihenhaus',
  ZWEIFAMILIENHAUS: 'Zweifamilienhaus'
};

export function projektartLabel(typ) {
  const t = String(typ ?? '').toUpperCase();

  return PROJEKTART_LABEL[t] || (t ? t.replace(/_/g, ' ').toLowerCase() : 'ohne Angabe');
}

// Stage-Reihenfolge und Beschriftungen kommen aus der Registry — eine Quelle
// suiteweit (src/utils/stageKatalog.js). Hier nur weitergereicht, damit die
// bisherigen Importwege dieser Datei unverändert bleiben.
// Relativ mit .js-Endung, weil scripts/projektKachelnAssertions.mjs diese
// Datei direkt mit Node lädt — dort gibt es den „@/"-Alias nicht.
import {
  STAGE_LABELS as STAGE_LABEL,
  stageArt,
  stageLabel,
  stageRang
} from '../../../../utils/stageKatalog.js';

// stageLabel wird in dieser Datei auch selbst benutzt (fallEintrag) — deshalb
// importiert UND weitergereicht, nicht nur re-exportiert.
export { STAGE_LABEL, stageLabel };

/**
 * Fortgeschrittenste Stage einer Fall-Liste.
 * ANTRAG_ERFOLGLOS gilt bewusst NICHT als „am weitesten" — ein erfolgloser
 * Antrag darf die Kachel nicht als Endstand beschriften, solange ein anderer
 * Fall am selben Objekt noch läuft.
 */
export function fuehrendeStage(faelle = []) {
  let best = '';
  let bestRang = -1;
  for (const f of faelle) {
    const s = String(f?.stage ?? '').toUpperCase();
    if (!s || s === 'ANTRAG_ERFOLGLOS') continue;
    // Unbekannte Stage → -1 (die Registry liefert null; null würde beim
    // Vergleich als 0 gelten und die führende Stage fälschlich überschreiben).
    const r = stageRang(s) ?? -1;
    if (r > bestRang) {
      bestRang = r;
      best = s;
    }
  }
  if (best) return best;

  // Nur erfolglose (oder gar keine) Stages vorhanden.
  return String(faelle.find((f) => f?.stage)?.stage ?? '').toUpperCase();
}

/**
 * Gilt ein Fall als abgeschlossen? Über die Gruppenart der Registry
 * (ABSCHLUSS + BESTAND → 'abschluss'), nicht über eine eigene Stage-Liste.
 */
export function istAbgeschlossen(stage) {
  return stageArt(stage) === 'abschluss';
}

/**
 * Fall-Liste einer Kachel sortieren: abgeschlossene Vorgänge IMMER zuerst
 * (Martins Regel), danach nach Prozessrang absteigend (der am weitesten
 * fortgeschrittene Fall zuerst), zuletzt Fälle ohne Stage; Gleichstand nach
 * Datum absteigend.
 */
export function faelleSortieren(faelle = []) {
  return [...faelle].sort((a, b) => {
    const fertigA = istAbgeschlossen(a?.stage) ? 1 : 0;
    const fertigB = istAbgeschlossen(b?.stage) ? 1 : 0;
    if (fertigA !== fertigB) return fertigB - fertigA;
    const rangA = stageRang(a?.stage) ?? -1;
    const rangB = stageRang(b?.stage) ?? -1;
    if (rangA !== rangB) return rangB - rangA;

    return String(b?.datum ?? '').localeCompare(String(a?.datum ?? ''));
  });
}

/** Zahl aus tolerantem Rohwert; 0 wenn nicht lesbar. */
function zahl(v) {
  const n = Number(
    String(v ?? '')
      .replace(/[^\d.,-]/g, '')
      .replace(/\.(?=\d{3}\b)/g, '')
      .replace(',', '.')
  );

  return Number.isFinite(n) ? n : 0;
}

/**
 * Einen Fall auf die Kachel-Darstellung reduzieren.
 * `liste` = Eintrag aus /customers/:id/loan-applications,
 * `detail` = optionale Vollakte aus /loan-applications/:id/show.
 */
export function fallEintrag(liste = {}, detail = null) {
  const id = feld(liste, '_id', 'id') || feld(detail ?? {}, '_id', 'id');
  const art = fallArt(feld(liste, '@type') || feld(detail ?? {}, '@type'));
  const adresse = detail ? fallAdresse(detail) : { strasse: '', hausnr: '', plz: '', ort: '' };
  const stage = feld(liste, 'stage') || feld(detail ?? {}, 'stage');

  return {
    id,
    caseId: feld(liste, 'caseId') || feld(detail ?? {}, 'caseId') || id,
    art: art.schluessel,
    artLabel: art.label,
    href: art.basis && id ? `${art.basis}/${id}` : '',
    stage,
    stageText: stageLabel(stage),
    purpose: feld(liste, 'purpose'),
    datum: feld(liste, 'updatedAt', 'createdAt') || feld(detail ?? {}, 'updatedAt', 'createdAt'),
    adresse,
    kaufpreis: zahl(liesPfad(detail, 'financeObject.immobilie.purchasePrice')),
    wohnflaeche: zahl(liesPfad(detail, 'financeObject.immobilie.typ.building.livingSpace')),
    grundstueck: zahl(liesPfad(detail, 'financeObject.immobilie.typ.plotSize')),
    baujahr: feld(
      { v: liesPfad(detail, 'financeObject.immobilie.typ.building.constructionYear') },
      'v'
    ),
    detailGeladen: Boolean(detail)
  };
}

/**
 * Passendes EasyImmo-Objekt zu einem Schlüsselpaar suchen.
 *
 * Ergebnis: { objekt, sicher } — `sicher` nur bei GENAU EINEM Treffer über den
 * starken Schlüssel. Mehrere Treffer oder nur ein schwacher Treffer gelten als
 * unsicher; die Kachel bietet dann die manuelle Auswahl an. Es wird NIE
 * automatisch gespeichert (Schreiblauf erst auf Nutzerklick).
 */
export function immoTreffer(schluessel, immoObjekte = []) {
  if (!schluessel?.stark) return { objekt: null, sicher: false, kandidaten: [] };

  const stark = [];
  const schwach = [];
  for (const o of immoObjekte) {
    const k = objektSchluessel(immoAdresse(o));
    if (!k.stark) continue;
    if (k.stark === schluessel.stark) stark.push(o);
    else if (k.schwach && k.schwach === schluessel.schwach) schwach.push(o);
  }

  if (stark.length === 1) return { objekt: stark[0], sicher: true, kandidaten: stark };
  if (stark.length > 1) return { objekt: null, sicher: false, kandidaten: stark };
  if (schwach.length) return { objekt: null, sicher: false, kandidaten: schwach };

  return { objekt: null, sicher: false, kandidaten: [] };
}

/**
 * Projekt-Kacheln bauen.
 *
 * AUFTRAG (Martin, 05.08.26): die Immobilie des Falls (Hauptreiter) gilt immer
 * als Projekt. Vorgänge, deren Objektadresse zu keinem angelegten Projekt
 * passt, werden deshalb automatisch über ihre Adresse zu Objekt-Kacheln
 * gruppiert (mehrere Vorgänge am selben Objekt → EINE Kachel). Kacheln mit
 * mindestens einem abgeschlossenen Vorgang sind „Bestandsobjekte", der Rest
 * „geplante Projekte". Abgeschlossene Vorgänge stehen in jeder Liste oben.
 *
 * @param {object}   eingabe
 * @param {object[]} eingabe.projekte     ListProjects(...).data.projects
 * @param {object[]} eingabe.faelle       Ergebnis von fallEintrag() je Case
 * @param {object[]} eingabe.immoObjekte  EasyImmo-Objekte des Mandanten
 * @param {object}   eingabe.verknuepfungen  { [projektId]: immoObjektId } (gespeichert)
 * @returns {{kacheln: object[], geplant: object[], bestand: object[], ohneZuordnung: object[]}}
 */
export function projektKachelnBauen({
  projekte = [],
  faelle = [],
  immoObjekte = [],
  verknuepfungen = {}
} = {}) {
  const immoNachId = new Map(
    immoObjekte.map((o) => [String(o?._id ?? o?.id ?? ''), o]).filter(([k]) => k)
  );

  /** Gemeinsamer Kachel-Rest (EasyImmo-Match, Stage, Kennzahlen aus Fällen). */
  const kachelBauen = ({ id, adresse, schluessel, zugeordnet, basis }) => {
    const gespeicherteId = String(verknuepfungen?.[id] ?? '');
    const gespeichert = gespeicherteId ? (immoNachId.get(gespeicherteId) ?? null) : null;
    const auto = gespeichert
      ? { objekt: null, sicher: false, kandidaten: [] }
      : immoTreffer(schluessel, immoObjekte);

    const sortiert = faelleSortieren(zugeordnet);
    const stage = fuehrendeStage(sortiert);
    const kaufpreis = Math.max(0, ...sortiert.map((f) => f.kaufpreis || 0));
    const wohnflaeche = Math.max(0, ...sortiert.map((f) => f.wohnflaeche || 0));

    return {
      id,
      adresse,
      adressZeile: adressZeile(adresse),
      schluessel,
      faelle: sortiert,
      anzahlFaelle: sortiert.length,
      /** Martins Regel: „pro Kunde immer nur ein Fall pro Objekt". */
      mehrfachWarnung: sortiert.length > 1,
      stage,
      stageText: stageLabel(stage),
      /** Bestandsobjekt, sobald EIN Vorgang am Objekt abgeschlossen ist. */
      bestand: sortiert.some((f) => istAbgeschlossen(f.stage)),
      kaufpreis,
      /** Nur aus den Fällen — das Projektschema kennt keine Wohnfläche. */
      wohnflaeche,
      immo: gespeichert ?? auto.objekt,
      immoQuelle: gespeichert ? 'manuell' : auto.objekt ? 'auto' : '',
      immoSicher: Boolean(gespeichert) || auto.sicher,
      immoKandidaten: gespeichert ? [] : auto.kandidaten,
      ...basis
    };
  };

  const kacheln = projekte.map((p, index) => {
    const id = feld(p, '_id', 'id') || `projekt-${index}`;
    const adresse = projektAdresse(p);
    const schluessel = objektSchluessel(adresse);

    // Fälle desselben Objekts — starker Schlüssel zuerst, dann schwach.
    const zugeordnet = faelle.filter((f) => {
      const k = objektSchluessel(f.adresse);
      if (!k.stark) return false;

      return (
        (schluessel.stark && k.stark === schluessel.stark) ||
        (schluessel.schwach && k.schwach === schluessel.schwach)
      );
    });

    return kachelBauen({
      id,
      adresse,
      schluessel,
      zugeordnet,
      basis: {
        titel: adresse.zusatz || adressZeile(adresse) || 'Projekt ohne Adresse',
        projektart: feld(p, '@type', 'type'),
        projektartLabel: projektartLabel(feld(p, '@type', 'type')),
        grundstueck: zahl(feld(p, 'plotSize')),
        createdAt: feld(p, 'createdAt', 'DATUM'),
        quelle: 'projekt',
        loeschbar: true,
        roh: p
      }
    });
  });

  // Fälle, die zu keinem angelegten Projekt passen: die Objektadresse des
  // Falls gilt selbst als Projekt → automatische Objekt-Kachel je Adresse.
  const zugeordneteIds = new Set(kacheln.flatMap((k) => k.faelle.map((f) => f.id)));
  const uebrig = faelle.filter((f) => !zugeordneteIds.has(f.id));

  const nachSchluessel = new Map();
  const ohneZuordnung = [];
  for (const f of uebrig) {
    const k = objektSchluessel(f.adresse);
    if (!k.stark) {
      // Ohne Objektadresse (EasyKredit planmäßig, Baufi ohne Detail) bleibt
      // der Fall sichtbar unzugeordnet — raten wäre schlimmer als nicht
      // zuordnen.
      ohneZuordnung.push(f);
      continue;
    }
    if (!nachSchluessel.has(k.stark)) nachSchluessel.set(k.stark, { schluessel: k, faelle: [] });
    nachSchluessel.get(k.stark).faelle.push(f);
  }

  for (const { schluessel, faelle: gruppe } of nachSchluessel.values()) {
    const adresse = gruppe.find((f) => f.adresse?.strasse)?.adresse ?? {};
    kacheln.push(
      kachelBauen({
        id: `objekt-${schluessel.stark}`,
        adresse,
        schluessel,
        zugeordnet: gruppe,
        basis: {
          titel: adressZeile(adresse) || 'Objekt ohne Adresse',
          projektart: '',
          projektartLabel: 'Immobilie',
          grundstueck: Math.max(0, ...gruppe.map((f) => f.grundstueck || 0)),
          createdAt: '',
          quelle: 'fall',
          /** Kein Backend-Projekt dahinter — Löschen gäbe es nichts zu löschen. */
          loeschbar: false,
          roh: null
        }
      })
    );
  }

  return {
    kacheln,
    geplant: kacheln.filter((k) => !k.bestand),
    bestand: kacheln.filter((k) => k.bestand),
    ohneZuordnung: faelleSortieren(ohneZuordnung)
  };
}

export default projektKachelnBauen;
