// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Bank-Auflösung mit Mandantenschutz (NUR aus API-Routen).
//
// Jede Analysen-Route bekommt eine `bankId` aus dem Browser. Bevor irgendetwas
// gelesen oder geschrieben wird, muss geprüft werden, dass diese Bank zum
// aufgelösten Mandanten gehört — sonst wäre die bankId ein offener Schlüssel in
// fremde Bestände.
//
// Scoping-Regel (Spiegel von easyhypo lib/apiHandler.ts):
//   • Bank mit `organizationId` → muss der orgId des Nutzers entsprechen.
//   • Bank OHNE `organizationId` → Stammdaten-Fallback: sichtbar für alle.
//     Diese Dokumente stammen aus frühen Seeds, bevor das Feld gepflegt wurde;
//     sie hart auszuschließen würde Bestandsbanken unsichtbar machen.
//
// Die Folge-Dokumente (BibiBilanz, BibiFinanzstaerke, BibiKriterium,
// BibiZinsraster) hängen an genau einer bankId — ist die Bank freigegeben, sind
// es auch sie. Deshalb wird dort nur nach bankId gefiltert und nicht zusätzlich
// nach organizationId (was Datensätze mit leerem Feld still verschlucken würde).
//
// AUSNAHME seit 02.09.2026 (Nachbesserung): BibiBeobachtung und BibiWikiEintrag
// tragen mandantengebundene Inhalte — EP2-Fallhinweise (analysen-reverse.js
// schreibt die orgId des erfassenden Mandanten, auch an Stammdaten-Banken ohne
// organizationId) und Kundenmails aus dem Postfach (quelle 'mail'). Sie werden
// deshalb zusätzlich über mandantenSicht() gelesen: ohne organizationId ODER
// eigene organizationId — nie die eines fremden Mandanten.
// ─────────────────────────────────────────────────────────────────────────────
import mongoose from 'mongoose';

import { verbinde } from '@/server/suiteDb';
import BibiBankModell from '@/server/modelle/BibiBank';

export const FEHLER_BANK = {
  fehlt: 'bankId erforderlich',
  ungueltig: 'bankId ist keine gültige ObjectId',
  unbekannt: 'Bank nicht gefunden'
};

/**
 * Ist der Wert eine gültige Mongo-ObjectId (24 Hex)?
 * @param {string} wert
 * @returns {boolean}
 */
export function istObjectId(wert) {
  return (
    mongoose.Types.ObjectId.isValid(String(wert ?? '')) && /^[0-9a-fA-F]{24}$/.test(String(wert))
  );
}

/**
 * Bank auflösen und gegen den Mandanten prüfen. Gibt bei Fehlern direkt die
 * Antwort aus und liefert null zurück.
 *
 * @param {object} res
 * @param {string} bankId
 * @param {{orgId: string}} mandant
 * @returns {Promise<object|null>} Bank-Dokument (lean) oder null
 */
export async function bankOderAntwort(res, bankId, mandant) {
  const id = String(bankId ?? '').trim();
  if (!id) {
    res.status(400).json({ error: FEHLER_BANK.fehlt });

    return null;
  }
  if (!istObjectId(id)) {
    res.status(400).json({ error: FEHLER_BANK.ungueltig });

    return null;
  }

  await verbinde();

  const bank = await BibiBankModell.findOne({
    _id: id,
    $or: [
      { organizationId: mandant.orgId },
      { organizationId: { $exists: false } },
      { organizationId: null }
    ]
  })
    .select('name kategorie logoUrl farbe organizationId')
    .lean();

  if (!bank) {
    res.status(404).json({ error: FEHLER_BANK.unbekannt });

    return null;
  }

  return bank;
}

/**
 * Mandantensicht auf die Folge-Dokumente einer Bank (BibiBeobachtung,
 * BibiWikiEintrag): firmenweite Datensätze (organizationId fehlt/null) plus die
 * des eigenen Mandanten — nie die fremder Mandanten. Dieselbe Regel wie
 * wissenSuchen() in src/server/bibiWissen.js. Per Spread in einen
 * Gleichheitsfilter mischen: { bankId, ...mandantenSicht(mandant.orgId) }.
 *
 * @param {string} orgId
 * @returns {{ $or: object[] }}
 */
export function mandantenSicht(orgId) {
  return {
    $or: [
      { organizationId: { $exists: false } },
      { organizationId: null },
      { organizationId: orgId }
    ]
  };
}
