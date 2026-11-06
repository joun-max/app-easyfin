// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — Pflichtunterlagen je BESTANDSOBJEKT (bankunabhängig).
//
// MARTINS AUFTRAG (wörtlich): „bei bestandsobjekten unabhängig von der Bank
// immer den aktuellen Grundbuchauszug fordern sowie die mit den
// bestandsobjekten verbundenen Darlehen und Mietverträge"
//
// Das ist eine Hausregel, keine Bankanforderung: Sie gilt auch dann, wenn das
// gewählte Angebot diese Unterlagen nicht verlangt, und sie bleibt beim
// Angebotswechsel stehen (Quelle 'bestandsobjekt', Stufe 2 in
// QUELLE_PRIORITAET — der Wortlaut eines echten Bankangebots (3) gewinnt bei
// der Anzeige, die Position selbst verschwindet nie).
//
// Reine Datei OHNE I/O: der Vorgang ist in der Checklisten-Route ohnehin
// geladen; hier wird nur gelesen.
//
// ── WARUM JE OBJEKT UND NICHT EINMAL PAUSCHAL ───────────────────────────────
// Jede Bestandsimmobilie ist eine eigene Sektion der Unterlagenliste. Die
// Positionen tragen deshalb `bezugsObjektId` (Id der Immobilie) und `gruppe`
// (die Adresse als Sektionsname) — beides nutzt
// unterlagenSync.findeZielGruppe(), um den Slot in genau dieser Sektion
// anzulegen statt in einer beliebigen Immobilien-Sektion.
//
// ── KATALOGTYP ──────────────────────────────────────────────────────────────
// `katalogTyp: 'immobile'` ist Pflicht: die Preset-Id „Darlehensantrag" gibt es
// im Katalog dreimal (Antragsteller, Immobilie, Vorhaben). Ohne Typ gewinnt der
// zuletzt gelesene Eintrag ('vorhaben'), und der Darlehensbeleg landete beim
// Vorhaben statt beim Objekt.
// ─────────────────────────────────────────────────────────────────────────────

import { katalogTreffer } from './checklisteMerge.js';

/**
 * Die drei bankunabhängigen Pflichtunterlagen je Bestandsobjekt.
 * `presetId` sind echte Katalog-Ids aus src/data/catalog.js (Typ `immobile`).
 */
export const BESTANDS_PFLICHT = [
  {
    presetId: 'Grundbuchauszug',
    hinweis: 'Bestandsobjekt: aktueller Auszug (üblich: nicht älter als 3 Monate)'
  },
  {
    presetId: 'Darlehensantrag',
    hinweis: 'Bestandsobjekt: Darlehensvertrag/-antrag der auf dem Objekt lastenden Finanzierung'
  },
  {
    presetId: 'Mietvertrag',
    hinweis: 'Bestandsobjekt: Mietverträge der vermieteten Einheiten'
  }
];

/** Erste belegte Angabe aus einer Reihe von Kandidaten. */
function ersteAngabe(...werte) {
  return werte.find((w) => w !== undefined && w !== null && String(w).trim() !== '') ?? '';
}

/** Adresse eines Bestandsobjekts als Sektionsname („Straße Nr Ort"). */
function objektLabel(eintrag) {
  const immobilie = eintrag?.immobilie ?? eintrag ?? {};
  const adresse = immobilie?.adresse ?? immobilie?.address ?? {};
  const strasse = ersteAngabe(adresse?.strasse, adresse?.street);
  const nummer = ersteAngabe(adresse?.hausnummer, adresse?.houseNo, adresse?.houseNumber);
  const ort = ersteAngabe(adresse?.ort, adresse?.city);

  return [strasse, nummer, ort].filter(Boolean).join(' ').trim();
}

/**
 * Bestandsimmobilien des Falls.
 *
 * Beide Datenformen werden gelesen: der EasyFin-Antragsdatensatz (englische
 * Feldnamen, `data.households[…]`) und die EP2-Ressource (deutsche Feldnamen,
 * `haushalte[…]`) — die Checklisten-Route sieht je nach Fall das eine oder das
 * andere, und die Sektionen der Unterlagenliste entstehen aus derselben Quelle
 * (documentController.getCustomerList bzw. provideLoanApplicationData).
 *
 * @param {object} vorgang
 * @returns {Array<{id: string, label: string}>}
 */
export function bestandsObjekteAusFall(vorgang) {
  const haushalte = [
    ...(Array.isArray(vorgang?.data?.households) ? vorgang.data.households : []),
    ...(Array.isArray(vorgang?.haushalte) ? vorgang.haushalte : []),
    ...(Array.isArray(vorgang?.data?.haushalte) ? vorgang.data.haushalte : [])
  ];

  const roh = haushalte.flatMap((h) => {
    const englisch = h?.financialSituation?.existingImmobilienCapture?.existingImmobilien;
    const deutsch = h?.finanzielleSituation?.bestehendeImmobilienErfassung?.bestehendeImmobilien;

    return [
      ...(Array.isArray(englisch) ? englisch : []),
      ...(Array.isArray(deutsch) ? deutsch : [])
    ];
  });

  const gesehen = new Set();

  return roh
    .map((eintrag) => ({
      // Die Sektion der Unterlagenliste trägt je nach Quelle `id` (EP2) oder
      // `_id` (Antragsdatensatz) — beide kommen hier in Frage.
      id: String(ersteAngabe(eintrag?.id, eintrag?._id)),
      label: objektLabel(eintrag)
    }))
    .filter((o) => {
      // Ohne Id UND ohne Adresse gäbe es keinen Anker für die Zielsektion —
      // dann lieber nichts anfordern als in der falschen Sektion landen.
      if (!o.id && !o.label) return false;
      const schluessel = o.id || o.label.toLowerCase();
      if (gesehen.has(schluessel)) return false;
      gesehen.add(schluessel);

      return true;
    });
}

/**
 * Rohpositionen für die Checkliste: je Bestandsobjekt die drei Pflichtunterlagen.
 *
 * @param {Array<{id: string, label: string}>} objekte aus bestandsObjekteAusFall()
 * @returns {object[]} Rohpositionen für normalisierePosition()/fuehreZusammen()
 */
export function bestandsObjektPositionen(objekte) {
  return (Array.isArray(objekte) ? objekte : []).flatMap((objekt) =>
    BESTANDS_PFLICHT.map((pflicht) => ({
      // Anzeigename aus dem Katalog (Typ `immobile`), damit Checkliste und
      // angelegtes Fach dieselbe Bezeichnung tragen. Fällt der Katalogeintrag
      // weg, bleibt die Preset-Id als Rückfall stehen.
      name:
        katalogTreffer({ presetId: pflicht.presetId, typ: 'immobile' })?.name ?? pflicht.presetId,
      presetId: pflicht.presetId,
      katalogTyp: 'immobile',
      sektion: 'immobilien',
      quelle: 'bestandsobjekt',
      pflicht: true,
      bezugsObjektId: objekt.id || undefined,
      gruppe: objekt.label || undefined,
      hinweis: objekt.label ? `${pflicht.hinweis} — ${objekt.label}` : pflicht.hinweis
    }))
  );
}
