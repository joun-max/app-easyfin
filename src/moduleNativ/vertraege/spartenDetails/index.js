/**
 * ── Detail-Schemata je Sparte (die „versicherten Risiken & Wagnisse"-Maske) ──
 *
 * PORT von C:\dev\easyhypo-cowork\lib\spartenDetails\ (14 Dateien, 2.386 Z.).
 * Die zwölf Schema-Dateien wurden MECHANISCH portiert (nur TypeScript-
 * Annotationen entfernt, kein Inhalt geändert); die Treue ist über einen
 * JSON-Vergleich der Registry gegen den tsx-Dump des Originals nachgewiesen und
 * wird von scripts/vertraegeAssertions.mjs strukturell nachgehalten.
 *
 * Jede Sparte hat über die allgemeinen Vertragsdaten (Status, Gesellschaft,
 * Beitrag, VSN, …) hinaus eine eigene Detailmaske. Statt jede Maske von Hand zu
 * bauen, beschreiben wir sie deklarativ — der generische Renderer
 * (VertragFormular.jsx) erzeugt daraus die UI und speichert die Werte als
 * vertrag.details[sparte] = { … }.
 *
 * Charge 1 (privat + Kern-Finanzierung) wurde aus Branchen-Fachwissen abgeleitet.
 * Charge 2 (12.07.2026): Struktur-Sync mit der blau direkt AMEISE — alle
 * Versicherungssparten des AMEISE-Katalogs haben eine Detailmaske,
 * Sektionen/Feldkataloge folgen der AMEISE-Vertragsansicht. Felder mit
 * `ergaenzt` sind fachliche Zusätze über die AMEISE-/Standard-Praxis hinaus.
 *
 * WICHTIG: Nicht wiederholbare Sektionen liegen FLACH in details[sparte].
 * Key-Kollisionen zwischen Sektionen würden Werte überschreiben — genau das
 * prüft scripts/vertraegeAssertions.mjs (aktuell kollisionsfrei).
 *
 * @typedef {'text'|'zahl'|'eur'|'prozent'|'datum'|'textarea'|'select'|'checkbox'} DetailFeldTyp
 * @typedef {{key: string, label: string, typ: DetailFeldTyp, einheit?: string,
 *   optionen?: string[], spalten?: 1|2|3, placeholder?: string,
 *   ergaenzt?: true}} DetailFeld
 * @typedef {{titel: string, wiederholbar?: boolean, felder: DetailFeld[]}} DetailSektion
 * @typedef {{sparte: string, sektionen: DetailSektion[]}} SpartenDetailSchema
 */
import { energieSchemas } from './energie.js';
import { finanzierungSchemas } from './finanzierung.js';
import { haftpflichtSchemas } from './haftpflicht.js';
import { kfzVerkehrSchemas } from './kfzVerkehr.js';
import { krankenSchemas } from './kranken.js';
import { lebenVorsorgeSchemas } from './lebenVorsorge.js';
import { rechtsschutzSchemas } from './rechtsschutz.js';
import { reiseTierSchemas } from './reiseTier.js';
import { sachGewerbeSchemas } from './sachGewerbe.js';
import { sachPrivatSchemas } from './sachPrivat.js';
import { unfallGesundheitSchemas } from './unfallGesundheit.js';
import { vermoegenSchemas } from './vermoegen.js';

/** @type {SpartenDetailSchema[]} */
const ALLE_SCHEMAS = [
  ...haftpflichtSchemas,
  ...sachPrivatSchemas,
  ...sachGewerbeSchemas,
  ...kfzVerkehrSchemas,
  ...rechtsschutzSchemas,
  ...unfallGesundheitSchemas,
  ...lebenVorsorgeSchemas,
  ...krankenSchemas,
  ...reiseTierSchemas,
  ...vermoegenSchemas,
  ...finanzierungSchemas,
  ...energieSchemas
];

/** Registry: sparte-key → Detailschema (68 Masken). */
export const SPARTEN_DETAILS = Object.fromEntries(ALLE_SCHEMAS.map((s) => [s.sparte, s]));

/** @returns {SpartenDetailSchema|undefined} */
export function getDetailSchema(sparte) {
  return SPARTEN_DETAILS[sparte];
}

export default SPARTEN_DETAILS;
