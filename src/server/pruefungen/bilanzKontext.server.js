// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen — Datenbeschaffung für den Bilanzabgleich (NUR aus API-Routen).
//
// Liest die beiden VORHANDENEN Suite-Bestände je Bank:
//   • BibiBilanz          (`bibibilanzs`, unique (bankId, jahr)) — numerische
//     Jahresabschluss-Kennzahlen; firmenweites Wissen, deshalb OHNE
//     Mandantenfilter gelesen (wie /api/bibi/analysen-bilanzen und
//     bankKontext.server.js: BibiBank/BibiBilanz sind Firmenwissen).
//   • BibiFinanzstaerke   (`bibifinanzstaerkes`, unique (organizationId,
//     bankId)) — die redaktionelle Einschätzung; MANDANTEN-skopiert, weil sie
//     pro Mandant gepflegt wird (siehe /api/bibi/analysen-finanzstaerke).
//
// Es wird ausschließlich gelesen. Kein Schreiblauf, kein S3-Zugriff.
// ─────────────────────────────────────────────────────────────────────────────
import { verbinde } from '@/server/suiteDb';
import BibiBilanzModell from '@/server/modelle/BibiBilanz';
import BibiFinanzstaerkeModell from '@/server/modelle/BibiFinanzstaerke';

/**
 * Bilanz- und Finanzstärke-Dokumente zu den Banken eines Vorgangs.
 *
 * @param {Array<{bankId?:string}>} banken
 * @param {string} orgId Mandant (für BibiFinanzstaerke)
 * @returns {Promise<{bilanzen:Array, finanzstaerken:Array}>}
 */
export async function ladeBilanzKontext(banken, orgId) {
  const bankIds = [...new Set((banken ?? []).map((b) => String(b?.bankId ?? '')).filter(Boolean))];
  if (bankIds.length === 0) return { bilanzen: [], finanzstaerken: [] };

  await verbinde();

  const [bilanzen, finanzstaerken] = await Promise.all([
    BibiBilanzModell.find({ bankId: { $in: bankIds } })
      .select('bankId jahr status kennzahlen quelleUrl analyseText updatedAt')
      .sort({ bankId: 1, jahr: -1 })
      .lean(),
    orgId
      ? BibiFinanzstaerkeModell.find({ organizationId: orgId, bankId: { $in: bankIds } })
          .select('bankId ampel typ jahr rating auswertung quelle stand updatedAt')
          .sort({ bankId: 1 })
          .lean()
      : Promise.resolve([])
  ]);

  return { bilanzen, finanzstaerken };
}
