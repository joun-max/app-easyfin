// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Fallzugriff (SERVER).
//
// Seit 06.09.2026 ist der Quellfall des Turbos der PLATTFORM-Fall
// (`applications` der EasyFin-App-DB), nicht mehr die easyhypo-Kopie in
// `cases` (Martin: „nichts haben wir mit easyhypo noch zu tun … alles auf
// EasyFin"). `caseId` in allen Turbo-Routen ist deshalb die Plattform-Id
// (applications._id) — dieselbe Id wie in der EasyBaufi-Fallliste und der
// Pro-Akte (/easybaufi/[id]).
//
// Die Übersetzung ins Aggregat der Rechenkerne macht src/server/plattformFall.js;
// hier wird nur geladen, mandantengeprüft und der Suite-eigene Turbo-Zustand
// (modelle/TurboAkte.js) angeheftet. Die Signatur der Lader ist bewusst
// `(caseId, mandant)` mit dem GANZEN Mandanten aus mandantOderAntwort(): der
// Sichtbarkeitsfilter braucht die Plattform-Kennungen (companyId, Rolle), nicht
// nur die Suite-orgId. Eine nackte orgId reicht nicht mehr — dann kommt null
// (fail closed), kein Fall eines fremden Mandanten.
// ─────────────────────────────────────────────────────────────────────────────
import { Types } from 'mongoose';

import { verbinde } from '@/server/suiteDb';
import {
  ep2AngeboteAusPlattform,
  fallAusPlattformDoc,
  ladePlattformDoc
} from '@/server/plattformFall';
import { verbindeEasyfinApp } from '@/server/easyfinAppDb';
import { ladeTurboAkte } from '@/server/modelle/TurboAkte';
import BeteiligterModell from '@/server/modelle/Beteiligter';
import KundeDocumentModell from '@/server/modelle/KundeDocument';

/** 24-stellige ObjectId? (Plattform-Ids sind ObjectIds.) */
export function istObjectId(wert) {
  return Types.ObjectId.isValid(String(wert ?? '')) && /^[0-9a-fA-F]{24}$/.test(String(wert ?? ''));
}

/** Mandant mit Plattform-Kennungen? Eine reine orgId-Zeichenkette genügt nicht. */
function mandantGueltig(mandant) {
  return Boolean(mandant && typeof mandant === 'object' && mandant.plattform && mandant.orgId);
}

/**
 * Fall (Kopf + alle Fachdaten) — das vollständige Aggregat.
 *
 * Plattform-Dokument → Aggregat (plattformFall.js), dann Turbo-Zustand aus der
 * Suite-DB (Strategie-Dialog, workflowState) und die Beteiligten (Case-Rollen-
 * Adressbuch, caseId als Zeichenkette) anheften.
 *
 * @param {string} caseId   Plattform-Id (applications._id)
 * @param {object} mandant  aus mandantOderAntwort()
 * @returns {Promise<object|null>}
 */
export async function ladeCaseVoll(caseId, mandant) {
  if (!mandantGueltig(mandant) || !istObjectId(caseId)) return null;
  const doc = await ladePlattformDoc(caseId, mandant);
  if (!doc) return null;

  const fall = fallAusPlattformDoc(doc, { orgId: mandant.orgId });
  // Europace-Angebote des Falls (Plattform: europace_offers) — die Bankkandidaten
  // des Antragsturbos (Martin 06.09.2026: Angebote-API muss bei jedem Lauf gezogen sein).
  const plattformDb = (await verbindeEasyfinApp()).db;
  const { ep2Angebote, angebote } = await ep2AngeboteAusPlattform(plattformDb, fall._id);

  await verbinde();
  const [akte, beteiligte] = await Promise.all([
    ladeTurboAkte(fall._id, mandant.orgId),
    BeteiligterModell.find({ caseId: String(fall._id), organizationId: mandant.orgId })
      .sort({ _id: 1 })
      .lean()
  ]);

  return {
    ...fall,
    ep2Angebote,
    angebote,
    easyfinAngebote: [],
    beteiligte,
    workflowState: akte?.workflowState ?? {},
    turboStrategieDialog: akte?.turboStrategieDialog ?? {}
  };
}

/**
 * Nur der Fallkopf (Existenz- und Mandantenprüfung, Name, Nummer, Stage).
 *
 * Liefert dasselbe Aggregat wie ladeCaseVoll — die Plattform hält alles in
 * EINEM Dokument, eine getrennte „leichte" Abfrage spart hier nichts. Die
 * Funktion bleibt, damit die Routen ihren Vorspann (`caseDoc`-Prüfung) behalten.
 */
export async function ladeCase(caseId, mandant) {
  return ladeCaseVoll(caseId, mandant);
}

/**
 * Dokumente des Vorgangs. `caseId` liegt in KundeDocument als String vor
 * (Konvention von easyhypo, jetzt die Plattform-Id) — deshalb String-Filter.
 *
 * @param {string} caseId
 * @param {boolean} [vollstaendig] auch Entwurfs-/Freigabefelder
 */
export async function ladeDokumente(caseId, vollstaendig = false) {
  await verbinde();
  const felder = vollstaendig
    ? 'name kategorie dokumentTyp entwurf generatorKey dokumentSoll freigabe gegenzeichnung version mimeType s3Key analyseStatus createdAt'
    : 'name kategorie dokumentTyp';

  return KundeDocumentModell.find({ caseId: String(caseId) })
    .select(felder)
    .sort({ createdAt: -1, _id: -1 })
    .lean();
}
