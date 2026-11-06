// ─────────────────────────────────────────────────────────────────────────────
// Beschaffungswege — DRITTER Weg der Dokumentbeschaffung neben „Bibi erstellen"
// und „Anfordern…".
//
// AUSGANGSLAGE: Die Bedarfsmatrix kannte bisher nur zwei Zustände —
// `bibiGenerierbar: true` (Bibi erzeugt einen Entwurf) oder Fremdnachweis
// (ausschließlich „Anfordern…"). Damit endeten Zeilen wie Kaufvertragsentwurf,
// Grundbuchauszug, Exposé oder Energieausweis in einer Sackgasse, OBWOHL die
// Suite für genau diese Unterlagen längst ein Modul hat: Notarbestellung
// (ObjektunterlagenModal + KI-Notarvergleich + Anfragemail), EasyImmo
// (Exposé/Objektunterlagen), die Pro-Vermögensübersicht, EasyEnergie.
//
// DIESER KATALOG ist die SSoT „welche Unterlage kommt aus welchem Modul".
//
// ⚑ COMPLIANCE — der Modulweg ist NAVIGATION, keine Erzeugung:
//   Ein Beschaffungsweg macht eine Bedarfszeile NIEMALS selbst grün. Er führt in
//   das Modul, das die Unterlage erzeugt (Exposé) oder bestellt (Notar); das
//   Dokument landet auf dem normalen Weg in der Akte und wird dort wie jedes
//   andere geprüft. Insbesondere entsteht dadurch KEIN Generator für
//   Fremdnachweise — Gehaltsabrechnung, BWA, Baugenehmigung und Mietverträge
//   haben bewusst keinen Modulweg.
//
// ⚑ `status: 'geplant'` ist ehrlich gemeint: das Modul ist konzipiert/gebaut,
//   in DIESER Auslieferung aber nicht erreichbar (EasyEnergie liegt in
//   easyhypo-cowork, die 3D-Besichtigung ist Planung). Der Knopf bleibt sichtbar
//   und gesperrt, mit Klartext im Tooltip — dieselbe Regel wie beim gesperrten
//   Generator in DokumentPanel.jsx: nie stille Wirkungslosigkeit.
// ─────────────────────────────────────────────────────────────────────────────
// Dateiendungen ausgeschrieben: dieses Modul wird auch direkt von Node geladen
// (scripts/beschaffungswegAssertions.mjs, ESM ohne Bundler-Auflösung).

/**
 * Zielmodule. `url(kontext)` baut den Deeplink; `caseId` ist der Vorgang.
 *
 * Die Pro-Akte springt über `?ansicht=pro&bereich=<BEREICHE.wert>` (siehe
 * pages/easybaufi/[id]/index.jsx und ProAkteNativ.jsx); `aktion` öffnet
 * zusätzlich den Dialog im Zielbereich (AbschlussPanel).
 */
export const ZIEL_MODULE = {
  notarbestellung: {
    label: 'Objektunterlagen & Notar',
    ort: 'Pro-Akte · Dokumente & Abschluss',
    status: 'verfuegbar',
    url: ({ caseId }) =>
      caseId
        ? `/easybaufi/${encodeURIComponent(caseId)}?ansicht=pro&bereich=abschluss&aktion=objektunterlagen`
        : ''
  },
  vermoegensuebersicht: {
    label: 'Vermögensübersicht',
    ort: 'Pro-Akte · Gesamtbetrachtung der Haushalte',
    status: 'verfuegbar',
    url: ({ caseId }) =>
      caseId ? `/easybaufi/${encodeURIComponent(caseId)}?ansicht=pro&bereich=gesamt` : ''
  },
  easyimmo: {
    label: 'EasyImmo',
    ort: 'Modul EasyImmo',
    status: 'verfuegbar',
    url: ({ caseId, aktion }) => {
      const p = new URLSearchParams({ von: 'antragsturbo' });
      if (caseId) p.set('fall', String(caseId));
      if (aktion) p.set('aktion', String(aktion));

      return `/pro/easyimmo?${p.toString()}`;
    }
  },
  easyenergie: {
    label: 'EasyEnergie',
    ort: 'Modul EasyEnergie (Energieausweis nach GEG)',
    // Gebaut in easyhypo-cowork, in dieser Auslieferung nicht ausgerollt.
    status: 'geplant',
    hinweis:
      'Der Energieausweis-Rechner (GEG, Verbrauchs- und Bedarfsausweis) ist gebaut, aber in dieser ' +
      'Auslieferung noch nicht ausgerollt. Ausstellen darf ohnehin nur eine nach § 88 GEG berechtigte ' +
      'Person mit DIBt-Registriernummer — bis dahin bleibt der Weg „Anfordern…".',
    url: () => ''
  },
  easyimmo3d: {
    label: 'EasyImmo · 3D-Rundgang',
    ort: 'Modul EasyImmo (Online-Besichtigung)',
    status: 'geplant',
    hinweis:
      'Die 3D-/360°-Online-Besichtigung ist als EasyImmo-Option geplant (Repo-Auswahl läuft). ' +
      'Solange sie nicht steht, wird der Rundgang beim Makler angefordert.',
    url: () => ''
  }
};

/**
 * Beschaffungsweg je Bedarfs-Key (dokumentSoll).
 *
 * `knopf` ist die Aufschrift, `zweck` der Tooltip — beides bewusst so formuliert,
 * dass klar bleibt, WER die Unterlage am Ende liefert.
 */
export const BESCHAFFUNGS_WEG = {
  kaufvertrag_entwurf: {
    modul: 'notarbestellung',
    knopf: '⚖ Notar beauftragen…',
    zweck:
      'Kaufvertragsentwurf über den Notar: KI-Notarvergleich, Auswahl und vorbereitete Anfragemail ' +
      'an die Kanzlei. Den Entwurf erstellt der Notar — wir beauftragen und halten nach.'
  },
  grundbuchauszug: {
    modul: 'notarbestellung',
    knopf: '⚖ Über Notar bestellen…',
    zweck:
      'Beglaubigter Grundbuchauszug über die Notarbestellung (Standarddokument im Bestellkorb, ' +
      'Preis inkl. MwSt.). Alternativ weiter beim Verkäufer anfordern.'
  },
  teilungserklaerung: {
    modul: 'notarbestellung',
    knopf: '⚖ Über Notar bestellen…',
    zweck:
      'Teilungserklärung (WEG) und Aufteilungsplan stehen im Bestellkorb der Notarbestellung — ' +
      'schneller als der Weg über die Hausverwaltung.'
  },
  expose: {
    modul: 'easyimmo',
    knopf: '🏠 In EasyImmo erzeugen…',
    zweck:
      'Exposé aus dem EasyImmo-Objekt erzeugen (Exposé-PDF) oder ein fremdes Portal-Exposé über ' +
      'ScoutID/Link importieren — die Eckdaten füllen dabei nur leere Objektfelder.'
  },
  grundriss: {
    modul: 'easyimmo',
    knopf: '🏠 Aus EasyImmo holen…',
    zweck:
      'Grundrisse hängen am EasyImmo-Objekt (Exposé-Import bringt sie mit). Von dort in die Akte ' +
      'übernehmen, statt sie erneut beim Verkäufer anzufragen.'
  },
  videobesichtigung: {
    modul: 'easyimmo',
    knopf: '🏠 In EasyImmo hinterlegen…',
    zweck:
      'Objektvideo/Videobesichtigung am EasyImmo-Objekt hinterlegen. Ersetzt keine Besichtigung ' +
      'durch den Gutachter, beschleunigt aber die Objektbeurteilung der Bank.'
  },
  rundgang3d: {
    modul: 'easyimmo3d',
    knopf: '🏠 3D-Rundgang…',
    zweck: '360°-/3D-Online-Besichtigung als EasyImmo-Option.'
  },
  energieausweis: {
    modul: 'easyenergie',
    knopf: '⚡ EasyEnergie…',
    zweck:
      'Energieausweis nach GEG (Verbrauchs- oder Bedarfsausweis) im EasyEnergie-Modul erstellen.'
  },
  eigenkapitalnachweis: {
    modul: 'vermoegensuebersicht',
    knopf: '💠 Vermögensübersicht…',
    zweck:
      'Vermögenspositionen in der Pro-Akte vervollständigen — sie speisen die Bibi-Aufstellung. ' +
      'Den Nachweis selbst liefern weiterhin Konto-/Depotauszüge.'
  }
};

/** Rohdefinition des Wegs (ohne URL) — null, wenn die Zeile keinen Modulweg hat. */
export function wegDefinition(dokumentSollKey) {
  const weg = BESCHAFFUNGS_WEG[String(dokumentSollKey ?? '')];
  if (!weg) return null;
  const ziel = ZIEL_MODULE[weg.modul];

  return ziel ? { ...weg, ziel } : null;
}

/**
 * Beschaffungsweg einer Bedarfszeile, fertig für die API-Antwort.
 *
 * @param {string} dokumentSollKey Bedarfs-Key aus DOKUMENT_SOLL
 * @param {{caseId?: string}} [kontext]
 * @returns {null|{modul:string,label:string,ort:string,knopf:string,zweck:string,status:string,ziel:string,hinweis:string}}
 */
export function beschaffungsWeg(dokumentSollKey, kontext = {}) {
  const def = wegDefinition(dokumentSollKey);
  if (!def) return null;
  const url = def.ziel.status === 'verfuegbar' ? def.ziel.url(kontext) : '';

  return {
    modul: def.modul,
    label: def.ziel.label,
    ort: def.ziel.ort,
    knopf: def.knopf,
    zweck: def.zweck,
    // Ohne Ziel-URL ist der Weg faktisch nicht begehbar — dann gilt er als
    // 'geplant', damit die Oberfläche keinen toten Knopf anbietet.
    status: url ? def.ziel.status : 'geplant',
    ziel: url,
    hinweis: def.ziel.hinweis ?? ''
  };
}
