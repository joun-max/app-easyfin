// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen — Fall-Kontext nachladen (NUR aus API-Routen importieren).
//
// Warum diese Datei existiert:
// caseVoll.server.js (Antragsturbo) lädt bewusst verkürzt nur Case +
// Antragsteller + Immobilien + Darlehen + Kinder. easyhypos getCaseFull
// (services/caseService.ts) lädt zusätzlich Verbindlichkeit,
// Nebenbeschaeftigung, Bausparvertrag, Fahrzeug u. a. Genau diese Collections
// braucht die portierte Prüfkette:
//
//   • Verbindlichkeit       → Σ Raten in haushaltsrechnung() (Regulatorik-Regeln
//                             1 und 2 — der EINZIGE Blocker-Befund) sowie
//                             Kapitaldienst/DSTI/Haushaltsüberschuss im Votum.
//                             Ohne diese Collection wäre Σ Raten = 0 und die
//                             Haushaltsrechnung fälschlich zu positiv.
//   • Nebenbeschaeftigung   → einkommen.sonstigesMtl je Antragsteller
//   • Bausparvertrag        → vermoegen.bausparSumme
//   • Fahrzeug              → vermoegen.fahrzeugSumme
//
// Statt caseVoll.server.js (gemeinsame Datei des Antragsturbo-Moduls) zu ändern,
// wird der Kontext hier ADDITIV ergänzt: `ergaenzeFallKontext` nimmt das
// vorhandene Aggregat und hängt die fehlenden Listen an. Reiner Lesezugriff.
//
// Nicht nachgeladen (in easyhypo Teil von CaseFull, hier ungenutzt): Konto,
// Grundschuld, DarlehenGrundschuld, MietAbtretung, KontoVerpfaendung — keine der
// beiden Engines liest sie. Das Bankguthaben kommt wie im Original aus
// Case.bankguthaben.
// ─────────────────────────────────────────────────────────────────────────────
import { katalogLaden } from '@/moduleNativ/bibi/analysen/regulierung';

import { verbinde } from '@/server/suiteDb';
import BausparvertragModell from '@/server/modelle/Bausparvertrag';
import FahrzeugModell from '@/server/modelle/Fahrzeug';
import NebenbeschaeftigungModell from '@/server/modelle/Nebenbeschaeftigung';
import VerbindlichkeitModell from '@/server/modelle/Verbindlichkeit';

/**
 * Ergänzt ein Voll-Aggregat um die Collections, die caseVoll.server.js auslässt.
 * Bereits vorhandene Listen werden NICHT überschrieben.
 *
 * @param {object} full Aggregat aus ladeCaseVoll()
 * @returns {Promise<object>} dasselbe Aggregat + verbindlichkeiten,
 *   nebenbeschaeftigungen, bausparvertraege, fahrzeuge
 */
export async function ergaenzeFallKontext(full) {
  if (!full?._id) return full;
  await verbinde();

  const caseId = full._id;
  const [verbindlichkeiten, nebenbeschaeftigungen, bausparvertraege, fahrzeuge] = await Promise.all(
    [
      VerbindlichkeitModell.find({ caseId }).sort({ _id: 1 }).lean(),
      NebenbeschaeftigungModell.find({ caseId }).sort({ _id: 1 }).lean(),
      BausparvertragModell.find({ caseId }).sort({ _id: 1 }).lean(),
      FahrzeugModell.find({ caseId }).sort({ _id: 1 }).lean()
    ]
  );

  return {
    ...full,
    verbindlichkeiten: full.verbindlichkeiten ?? verbindlichkeiten,
    nebenbeschaeftigungen: full.nebenbeschaeftigungen ?? nebenbeschaeftigungen,
    bausparvertraege: full.bausparvertraege ?? bausparvertraege,
    fahrzeuge: full.fahrzeuge ?? fahrzeuge
  };
}

/**
 * Regulierungskatalog für die Katalog-Auflösung der Regulatorik-Engine
 * (katalogId/quelleUrl je Befund). Datenbasis ist der Abzug
 * src/moduleNativ/bibi/analysen/daten/regulierungKatalog.json — derselbe Stand
 * wie easyhypo lib/regulierung/katalogDaten.json (69 Einträge, Stand
 * 2026-07-08). Modulcache in regulierung.js, kein Netz, keine DB.
 *
 * ⚑ Der Abzug muss nach jeder Katalogpflege in easyhypo neu gezogen werden
 *   (offener Punkt, siehe Kopfkommentar von regulierung.js).
 *
 * @returns {Promise<{stand:string, eintraege:Array}>}
 */
export async function regulierungsKatalogLaden() {
  const katalog = await katalogLaden();

  return { stand: katalog?.stand ?? '', eintraege: katalog?.eintraege ?? [] };
}
