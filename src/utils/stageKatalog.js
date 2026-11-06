// ─────────────────────────────────────────────────────────────────────────────
// Zentrale Stage-Registry der EasyFin-Suite („Stageoptimierung")
//
// EINE Quelle der Wahrheit für Stage-Wert, deutsches Label, Gruppe, Reihenfolge
// und Farbe. Vorher lagen dieselben Informationen in fünf Kopien:
//   • src/utils/LoanAppEnums.js            (LoanAppStagesEnum, i18n-Elemente)
//   • public/locales/de.json  Block EASY_BAUFI (Labels)
//   • src/utils/hepler.js                  (colorCode, RGB-Tripel)
//   • src/views/pages/kanban/KanbanBoard.jsx (defaultCols, Titel mit Tippfehlern)
//   • src/views/pages/customers/projekte/projektGruppierung.js (STAGE_LABEL/RANG)
// zusätzlich vier abweichende Label-Ableitungen in den Filterköpfen
// (getStageName()) und in easyhypo (Case.stage, 4 Kleinbuchstaben-Werte).
//
// WICHTIG — Backend-Wahrheit (nicht verhandelbar):
// Der Stage-String liegt im geschlossenen EasyFin-Backend (Shiv). Dort gilt
//   stage: { type: String, enum: keys(LoanAppStagesEnum), default: 'BERATUNG_ANTRAGSTELLER' }
// mit GENAU acht Werten; im Produktionsbestand hängen daran 548 loan_applications
// bzw. 2.236 applications sowie die komplette activity_logs-Historie
// (oldStage/newStage). Diese acht Strings werden deshalb NIE umbenannt.
//
// Der einzige Schreibpfad ist POST /loan-applications/{id}/kanban/update-stage.
// Er schreibt per findOneAndUpdate OHNE runValidators — ein unbekannter Stage-
// String würde also mit HTTP 200 persistiert, wäre danach aber überall
// unsichtbar (Kanban gruppiert über die Enum-Keys) und würde jeden späteren
// .save()-Pfad auf dem Dokument mit einem Validierungsfehler brechen.
// Deshalb: alles, was das Backend-Enum heute nicht kennt, steht hier mit
// aktiv:false und wird von der UI NICHT zur Auswahl angeboten („backend-offen").
//
// Der geplante Voll-Katalog (18 Werte) ist die belegte Vereinigungsmenge aus
//   [A] EasyFin-Backend-Enum ...... 8 Werte, aktiv
//   [B] easyhypo Case.stage ....... beratung|antrag|laufend|vollst (+archiv nur
//                                   im HTML-Prototyp), siehe ALIASSE
//   [C] easyhypo Projekt-Phasen ... PHASEN[] in components/BaufiProjekte.jsx:
//       Anbahnung, Beratung, Selbstauskunft, Antrag, Prüfung, Zusage,
//       Notartermin, Auszahlung, Bestand, Anschlussfinanzierung
// → 10 zusätzliche Werte, alle aktiv:false, bis Shiv das Backend-Enum erweitert.
// ─────────────────────────────────────────────────────────────────────────────

/** Prozessgruppen. `art` speist die Auswertungen (Dashboard/Opportunities). */
export const GRUPPEN = [
  {
    id: 'LEAD',
    label: 'Lead',
    reihenfolge: 1,
    art: 'offen',
    farbe: '#64748B',
    icon: 'tabler:inbox'
  },
  {
    id: 'BERATUNG',
    label: 'Beratung',
    reihenfolge: 2,
    art: 'offen',
    farbe: '#0177B3',
    icon: 'tabler:message-circle'
  },
  {
    id: 'UNTERLAGEN',
    label: 'Unterlagen',
    reihenfolge: 3,
    art: 'offen',
    farbe: '#14818C',
    icon: 'tabler:folder'
  },
  {
    id: 'EINREICHUNG',
    label: 'Einreichung',
    reihenfolge: 4,
    art: 'offen',
    farbe: '#016192',
    icon: 'tabler:send'
  },
  {
    id: 'ENTSCHEIDUNG',
    label: 'Entscheidung',
    reihenfolge: 5,
    art: 'offen',
    farbe: '#B26A00',
    icon: 'tabler:gavel'
  },
  {
    id: 'ABSCHLUSS',
    label: 'Abschluss',
    reihenfolge: 6,
    art: 'abschluss',
    farbe: '#1E8A4C',
    icon: 'tabler:circle-check'
  },
  {
    id: 'BESTAND',
    label: 'Bestand',
    reihenfolge: 7,
    art: 'abschluss',
    farbe: '#6B3FA0',
    icon: 'tabler:home-2'
  },
  {
    id: 'VERLOREN',
    label: 'Verloren',
    reihenfolge: 8,
    art: 'verloren',
    farbe: '#C0392B',
    icon: 'tabler:circle-x'
  }
];

/**
 * Der Voll-Katalog.
 *
 * wert        — Backend-String. Bei aktiv:true EXAKT der Wert aus dem
 *               Shiv-Enum; niemals ändern.
 * label       — einziges deutsches Label (ersetzt alle Alt-Varianten).
 * gruppe      — GRUPPEN.id
 * reihenfolge — Prozessrang. Die acht aktiven Werte behalten die Reihenfolge
 *               des bestehenden STAGE_RANG (projektGruppierung.js), damit
 *               fuehrendeStage() dieselbe „jüngste" Stage bestimmt wie bisher.
 * farbe       — Hex im Farbton der Gruppe.
 * aktiv       — true  = Backend-Enum kennt den Wert (schreibbar)
 *               false = geplant / „backend-offen": NICHT anbieten, nur anzeigen
 * quelle      — Herkunftsnachweis
 */
export const STAGES = [
  {
    wert: 'UNBEARBEITETER_LEAD',
    label: 'Unbearbeiteter Lead',
    gruppe: 'LEAD',
    reihenfolge: 10,
    farbe: '#64748B',
    icon: 'tabler:inbox',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum'
  },
  {
    wert: 'ANBAHNUNG',
    label: 'Anbahnung',
    gruppe: 'LEAD',
    reihenfolge: 20,
    farbe: '#7C8CA3',
    icon: 'tabler:user-search',
    aktiv: false,
    quelle: 'easyhypo PHASEN[0] (BaufiProjekte.jsx)'
  },
  {
    wert: 'BERATUNG_ANTRAGSTELLER',
    label: 'Beratung Antragsteller',
    gruppe: 'BERATUNG',
    reihenfolge: 30,
    farbe: '#0177B3',
    icon: 'tabler:message-circle',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum (Default) + easyhypo beratung + PHASEN[1]'
  },
  {
    wert: 'SELBSTAUSKUNFT',
    label: 'Selbstauskunft',
    gruppe: 'BERATUNG',
    reihenfolge: 40,
    farbe: '#3B96C6',
    icon: 'tabler:writing-sign',
    aktiv: false,
    quelle: 'easyhypo PHASEN[2]'
  },
  {
    wert: 'DOKUMENTE_ZUSAMMENSTELLEN',
    // Vorher drei Varianten: „Dokumentenmanagement" (de.json),
    // „Dokumente zusammenstellen" (projektGruppierung.js, KanbanBoard.jsx).
    label: 'Dokumente zusammenstellen',
    gruppe: 'UNTERLAGEN',
    reihenfolge: 50,
    farbe: '#14818C',
    icon: 'tabler:folder',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum'
  },
  {
    wert: 'ANTRAG_EINGEREICHT',
    label: 'Antrag eingereicht',
    gruppe: 'EINREICHUNG',
    reihenfolge: 60,
    farbe: '#0F6FA0',
    icon: 'tabler:send',
    aktiv: false,
    quelle: 'easyhypo Case.stage=antrag (Label easybaufi-workflow.html) + PHASEN[3]'
  },
  {
    wert: 'LAUFENDER_ANTRAG',
    label: 'Laufender Antrag',
    gruppe: 'EINREICHUNG',
    reihenfolge: 70,
    farbe: '#016192',
    icon: 'tabler:clipboard-check',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum (wird beim Speichern eines EP2-Angebots automatisch gesetzt)'
  },
  {
    wert: 'PRUEFUNG',
    label: 'Prüfung',
    gruppe: 'ENTSCHEIDUNG',
    reihenfolge: 80,
    farbe: '#B26A00',
    icon: 'tabler:building-bank',
    aktiv: false,
    quelle: 'easyhypo PHASEN[4]'
  },
  {
    wert: 'ZUSAGE',
    label: 'Zusage',
    gruppe: 'ENTSCHEIDUNG',
    reihenfolge: 90,
    farbe: '#8A7400',
    icon: 'tabler:gavel',
    aktiv: false,
    quelle: 'easyhypo PHASEN[5]'
  },
  {
    wert: 'UNTERSCHRIEBENER_VERTRAG',
    label: 'Unterschriebener Vertrag',
    gruppe: 'ABSCHLUSS',
    reihenfolge: 100,
    farbe: '#2E9E63',
    icon: 'tabler:file-check',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum'
  },
  {
    wert: 'NOTARTERMIN',
    label: 'Notartermin',
    gruppe: 'ABSCHLUSS',
    reihenfolge: 110,
    farbe: '#23935A',
    icon: 'tabler:writing-sign',
    aktiv: false,
    quelle: 'easyhypo PHASEN[6]'
  },
  {
    wert: 'AUSZAHLUNG',
    label: 'Auszahlung',
    gruppe: 'ABSCHLUSS',
    reihenfolge: 120,
    farbe: '#1E8A4C',
    icon: 'tabler:cash',
    aktiv: false,
    quelle: 'easyhypo PHASEN[7]'
  },
  {
    wert: 'TEILZAHLUNG_PROVISION',
    label: 'Teilzahlung Provision',
    gruppe: 'ABSCHLUSS',
    reihenfolge: 130,
    farbe: '#177A42',
    icon: 'tabler:cash',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum'
  },
  {
    wert: 'ERFOLGREICHER_ABSCHLUSS',
    label: 'Erfolgreicher Abschluss',
    gruppe: 'ABSCHLUSS',
    reihenfolge: 140,
    farbe: '#0F6B38',
    icon: 'tabler:circle-check',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum'
  },
  {
    wert: 'VOLLSTAENDIGKEIT',
    label: 'Vollständigkeit',
    gruppe: 'ABSCHLUSS',
    reihenfolge: 150,
    farbe: '#0B5C30',
    icon: 'tabler:clipboard-check',
    aktiv: false,
    quelle: 'easyhypo Case.stage=vollst (EasyRef-Kandidaten)'
  },
  {
    wert: 'BESTAND',
    label: 'Bestand',
    gruppe: 'BESTAND',
    reihenfolge: 160,
    farbe: '#6B3FA0',
    icon: 'tabler:home-2',
    aktiv: false,
    quelle: 'easyhypo PHASEN[8] (schaltet dort zusätzlich phase=bestand)'
  },
  {
    wert: 'ANSCHLUSSFINANZIERUNG',
    label: 'Anschlussfinanzierung',
    gruppe: 'BESTAND',
    reihenfolge: 170,
    farbe: '#57318A',
    icon: 'tabler:home-2',
    aktiv: false,
    quelle: 'easyhypo PHASEN[9]'
  },
  {
    wert: 'ANTRAG_ERFOLGLOS',
    // vorher „Antrag Erfolglos" (de.json) vs. „Antrag erfolglos" (projektGruppierung.js)
    label: 'Antrag erfolglos',
    gruppe: 'VERLOREN',
    reihenfolge: 180,
    farbe: '#C0392B',
    icon: 'tabler:circle-x',
    aktiv: true,
    quelle: 'EasyFin-Backend-Enum'
  }
];

/** Neutrale Farbe für unbekannte Stage-Werte — nie crashen, nie „pauschal rot". */
export const NEUTRALE_FARBE = '#9E9E9E';

/**
 * Alt-Werte fremder Systeme, die auf einen Katalogwert abgebildet werden.
 * Alles, was `normalisiereStage()` schon trifft (z. B. 'Prüfung' → 'PRUEFUNG',
 * 'Anschlussfinanzierung' → 'ANSCHLUSSFINANZIERUNG'), braucht hier keinen
 * Eintrag. Aufgeführt sind nur die echten Abweichungen.
 */
export const ALIASSE = {
  // easyhypo Case.stage (models/Case.ts:45-50, 4 Kleinbuchstaben-Werte)
  BERATUNG: 'BERATUNG_ANTRAGSTELLER',
  ANTRAG: 'ANTRAG_EINGEREICHT',
  LAUFEND: 'LAUFENDER_ANTRAG',
  VOLLST: 'VOLLSTAENDIGKEIT',
  // easyhypo-Projektphasen mit anderem Wortlaut
  SELBSTAUSKUENFTE: 'SELBSTAUSKUNFT',
  ANTRAGSPHASE: 'ANTRAG_EINGEREICHT',
  LAUFENDE_FINANZIERUNG: 'LAUFENDER_ANTRAG',
  VOLLSTAENDIG: 'VOLLSTAENDIGKEIT'
};

/**
 * Werte ohne Katalog-Gegenstück, die trotzdem lesbar beschriftet werden.
 * `archiv` existiert ausschließlich im HTML-Prototyp
 * (public/easybaufi-workflow.html:2285-2291) und ist im Case-Enum NICHT
 * erlaubt — deshalb kein Katalogeintrag, nur ein Label.
 */
export const ZUSATZ_LABEL = {
  ARCHIV: 'Archiviert',
  ARCHIVIERT: 'Archiviert'
};

/** Rohwert → Katalogschlüssel: Umlaute, Trennzeichen, Groß-/Kleinschreibung. */
export function normalisiereStage(wert) {
  return String(wert ?? '')
    .trim()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/Ä/g, 'Ae')
    .replace(/Ö/g, 'Oe')
    .replace(/Ü/g, 'Ue')
    .replace(/ß/g, 'ss')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const NACH_WERT = new Map(STAGES.map((s) => [s.wert, s]));
const GRUPPE_NACH_ID = new Map(GRUPPEN.map((g) => [g.id, g]));

/** Katalog in Prozessreihenfolge. */
export const STAGES_SORTIERT = [...STAGES].sort((a, b) => a.reihenfolge - b.reihenfolge);

/** Nur die heute vom Backend akzeptierten Stages — Basis jeder Auswahl. */
export const STAGES_AKTIV = STAGES_SORTIERT.filter((s) => s.aktiv);

/** Geplant, aber vom Backend-Enum noch nicht akzeptiert. */
export const STAGES_BACKEND_OFFEN = STAGES_SORTIERT.filter((s) => !s.aktiv);

export const STAGE_WERTE = STAGES_SORTIERT.map((s) => s.wert);
export const STAGE_WERTE_AKTIV = STAGES_AKTIV.map((s) => s.wert);

/** Registry-Eintrag zu einem beliebigen Rohwert (auch Alt-Wert) oder null. */
export function stageEintrag(wert) {
  const k = normalisiereStage(wert);
  if (!k) return null;

  return NACH_WERT.get(k) || NACH_WERT.get(ALIASSE[k]) || null;
}

/** Deutsches Label. Unbekanntes wird lesbar gemacht statt verschluckt. */
export function stageLabel(wert) {
  const e = stageEintrag(wert);
  if (e) return e.label;
  const k = normalisiereStage(wert);
  if (!k) return '';
  if (ZUSATZ_LABEL[k]) return ZUSATZ_LABEL[k];

  // Unbekannt: Rohwert lesbar zeigen (z. B. neuer Backend-Wert), nie leer.
  return k
    .split('_')
    .map((t) => t.charAt(0) + t.slice(1).toLowerCase())
    .join(' ');
}

/** Gruppen-Id ('' wenn unbekannt). */
export function stageGruppe(wert) {
  return stageEintrag(wert)?.gruppe || '';
}

export function stageGruppeLabel(wert) {
  return GRUPPE_NACH_ID.get(stageGruppe(wert))?.label || '';
}

export function gruppeEintrag(gruppenId) {
  return GRUPPE_NACH_ID.get(String(gruppenId ?? '').toUpperCase()) || null;
}

/** Farbe als Hex — Gruppenfarbton, neutral bei unbekanntem Wert. */
export function stageFarbe(wert) {
  return stageEintrag(wert)?.farbe || NEUTRALE_FARBE;
}

function hexNachRgbTripel(hex) {
  const h = String(hex || '').replace('#', '');
  const v = h.length === 3 ? h.replace(/(.)/g, '$1$1') : h;
  const n = parseInt(v, 16);
  if (!Number.isFinite(n)) return '158, 158, 158';

  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/**
 * Farbe als RGB-Tripel-String ('1, 119, 179') — Format, das die bestehenden
 * Chips per `rgba(${...},.1)` erwarten (hepler.js colorCode).
 */
export function stageFarbeRgb(wert) {
  return hexNachRgbTripel(stageFarbe(wert));
}

/** Prozessrang oder null bei unbekanntem Wert. */
export function stageRang(wert) {
  const e = stageEintrag(wert);

  return e ? e.reihenfolge : null;
}

/** Akzeptiert das Backend diesen Wert heute? */
export function stageAktiv(wert) {
  return Boolean(stageEintrag(wert)?.aktiv);
}

export function istBekannteStage(wert) {
  return stageEintrag(wert) !== null;
}

/** 'offen' | 'abschluss' | 'verloren' | '' */
export function stageArt(wert) {
  return gruppeEintrag(stageGruppe(wert))?.art || '';
}

/**
 * Gruppen mit ihren Stages — Vorlage für gruppierte Selects und für die
 * Pipeline-Spalten. Standardmäßig nur die schreibbaren Stages.
 */
export function gruppenMitStages({ nurAktive = true } = {}) {
  return [...GRUPPEN]
    .sort((a, b) => a.reihenfolge - b.reihenfolge)
    .map((g) => ({
      ...g,
      stages: STAGES_SORTIERT.filter((s) => s.gruppe === g.id && (!nurAktive || s.aktiv))
    }))
    .filter((g) => g.stages.length > 0);
}

/** Nur schreibbare Stages, gruppiert — der Normalfall für die UI. */
export const GRUPPEN_MIT_STAGES = gruppenMitStages();

/**
 * Auswertungsklassen aus der Registry (aktive Stages).
 * Ersetzt die handgepflegten Listen im Dashboard, bei denen LAUFENDER_ANTRAG
 * in KEINER Gruppe stand (46 Prod-Fälle fielen dort aus jeder Kategorie).
 */
export const STAGES_NACH_ART = STAGES_AKTIV.reduce(
  (acc, s) => {
    const art = gruppeEintrag(s.gruppe)?.art || 'offen';
    acc[art] = acc[art] || [];
    acc[art].push(s.wert);

    return acc;
  },
  { offen: [], abschluss: [], verloren: [] }
);

/**
 * RGB-Tripel-Map über ALLE Katalogwerte — abwärtskompatibler Ersatz für
 * `colorCode` aus src/utils/hepler.js, damit bestehende Chips ohne Umbau die
 * Gruppenfarbe bekommen (vorher u. a. ANTRAG_ERFOLGLOS grün,
 * ERFOLGREICHER_ABSCHLUSS magenta, BERATUNG_ANTRAGSTELLER rot).
 */
export const STAGE_FARB_CODES = STAGES.reduce((acc, s) => {
  acc[s.wert] = hexNachRgbTripel(s.farbe);

  return acc;
}, {});

/** Label-Map (Wert → Label) für Stellen, die ein einfaches Objekt brauchen. */
export const STAGE_LABELS = STAGES.reduce((acc, s) => {
  acc[s.wert] = s.label;

  return acc;
}, {});
