// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Bankkandidaten + BankRegel-Katalog laden (Server).
//
// Gemeinsame Basis von /api/antragsturbo/plan.js und .../wissensabgleich.js,
// damit beide dieselbe Bankliste und dieselbe Regel-Ladereihenfolge sehen
// (deterministischer Sort → stabile aenderungen[] → stabiler variantHash).
//
// Bankliste (wie im Original):
//   1. Anbieter aus den zwischengespeicherten EP2-Angeboten (case.ep2Angebote)
//      und den EasyFin-Angeboten (case.easyfinAngebote), tolerant über
//      normalisiereAnbieter gegen BibiBank aufgelöst.
//   2. Ergänzt um alle übrigen aktiven BibiBank-Einträge.
//   EP2-Anbieter OHNE BibiBank-Eintrag sind nicht persistierbar
//   (AnfrageVariante.bankId = ref BibiBank) und werden als `nichtAufgeloest[]`
//   gemeldet statt still verworfen.
//
// Regel-Scope: nur Regeln des eigenen Mandanten plus globale Regeln ohne
// organizationId. Regeln FREMDER Mandanten dürfen die Kundenangaben nie
// beeinflussen.
//
// NUR aus API-Routen importieren (zieht mongoose).
// ─────────────────────────────────────────────────────────────────────────────
import { verbinde } from '@/server/suiteDb';
import BibiBankModell from '@/server/modelle/BibiBank';
import BankRegelModell from '@/server/modelle/BankRegel';

import { normalisiereAnbieter } from './anbieterNorm';

/** Rohe Anbieternamen aus den gespeicherten Angebots-Ermittlungen des Vorgangs. */
export function anbieterNamenAusCase(caseDoc) {
  const angebote = caseDoc?.ep2Angebote ?? [];
  const ep2Anbieter = (Array.isArray(angebote) ? angebote : []).flatMap((eintrag) =>
    (eintrag?.ergebnisse ?? []).flatMap((erg) => erg?.anbieter ?? [])
  );
  const easyfinAngebote = caseDoc?.easyfinAngebote ?? [];
  const easyfinAnbieter = (Array.isArray(easyfinAngebote) ? easyfinAngebote : []).map((o) => {
    const pa = o?.produktAnbieter ?? {};
    const dg = o?.darlehensgeber ?? {};

    return String(
      o?.anbieter ??
        o?.bank ??
        o?.bankName ??
        o?.institut ??
        pa.name ??
        dg.name ??
        o?.gesellschaft ??
        ''
    );
  });

  return Array.from(new Set([...ep2Anbieter, ...easyfinAnbieter])).filter(Boolean);
}

/**
 * Bankkandidaten des Vorgangs (Reihenfolge = Priorität vor dem Deckel).
 * @returns {Promise<{kandidaten:Array, nichtAufgeloest:string[]}>}
 */
export async function ladeBankKandidaten(caseDoc) {
  await verbinde();

  // BibiBank = firmenweites Wissen (Lesezugriff für alle Authentifizierten).
  const banken = await BibiBankModell.find({ status: 'aktiv' })
    .select('name kategorie reichweite geschaeftsgebiet profil.reichweite profil.geschaeftsgebiet')
    .lean();
  const bankProNorm = new Map();
  for (const b of banken) {
    const k = normalisiereAnbieter(b.name);
    if (k && !bankProNorm.has(k)) bankProNorm.set(k, b);
  }

  const kandidaten = [];
  const benutzt = new Set();
  const nichtAufgeloest = [];

  for (const roh of anbieterNamenAusCase(caseDoc)) {
    const bank = bankProNorm.get(normalisiereAnbieter(roh));
    if (!bank) {
      nichtAufgeloest.push(roh);
      continue;
    }
    const id = String(bank._id);
    if (benutzt.has(id)) continue;
    benutzt.add(id);
    kandidaten.push({ _id: bank._id, name: bank.name, kategorie: bank.kategorie });
  }
  // ⚑ KEIN Rückfall mehr auf „alle aktiven Banken" (Martin 06.09.2026, Fall
  // Majoka: „wieso werden diese regionalen Sparkassen angezeigt? In Europace2
  // werden sie das nicht als Angebot"). Kandidaten sind die Anbieter der
  // Europace-Angebotsermittlung des Falls — die muss vor jedem Turbo-Lauf
  // gezogen sein. Weitere Banken nur als PLZ-Erweiterung, und NUR wenn wir
  // wissen, dass sie die PLZ des Objekts mitgehen (überregional bzw. gepflegtes
  // Geschäftsgebiet enthält die PLZ); ohne dieses Wissen bleibt die Bank weg.
  const plz = objektPlz(caseDoc);
  const erweiterung = [];
  for (const b of banken) {
    const id = String(b._id);
    if (benutzt.has(id)) continue;
    if (!bankGehtPlzMit(b, plz)) continue;
    benutzt.add(id);
    erweiterung.push({
      _id: b._id,
      name: b.name,
      kategorie: b.kategorie,
      quelle: 'plz-erweiterung'
    });
  }

  return {
    kandidaten: [...kandidaten.map((k) => ({ ...k, quelle: 'ep2-angebot' })), ...erweiterung],
    nichtAufgeloest,
    ohneAngebote: anbieterNamenAusCase(caseDoc).length === 0,
    erweiterungen: erweiterung.length
  };
}

/** PLZ des Finanzierungsobjekts (Aggregat aus plattformFall.js bzw. Altmodell). */
function objektPlz(caseDoc) {
  const immo =
    (caseDoc?.immobilien ?? []).find((i) => i?.typ === 'wunsch') ?? caseDoc?.immobilien?.[0];

  return String(immo?.plz ?? caseDoc?.adresse ?? '')
    .trim()
    .slice(0, 5);
}

/**
 * Geht die Bank die PLZ mit? Nur mit belegtem Wissen: `reichweite`
 * überregional/bundesweit, oder ein gepflegtes Geschäftsgebiet (PLZ-Präfixe
 * bzw. Bereiche „68000-69999"), das die PLZ enthält. Fehlt beides → false.
 */
export function bankGehtPlzMit(bank, plz) {
  const reichweite = String(bank?.reichweite ?? bank?.profil?.reichweite ?? '').toLowerCase();
  if (/überregional|ueberregional|bundesweit|national|direktbank/.test(reichweite)) return true;
  if (!plz || plz.length < 2) return false;
  const gebiet = bank?.geschaeftsgebiet ?? bank?.profil?.geschaeftsgebiet ?? [];
  const liste = Array.isArray(gebiet)
    ? gebiet
    : String(gebiet ?? '')
        .split(/[,;\s]+/)
        .filter(Boolean);
  const n = Number(plz);
  for (const eintrag of liste) {
    const e = String(eintrag).trim();
    const bereich = e.match(/^(\d{5})\s*[-–]\s*(\d{5})$/);
    if (bereich && n >= Number(bereich[1]) && n <= Number(bereich[2])) return true;
    if (/^\d{1,5}$/.test(e) && plz.startsWith(e)) return true;
  }

  return false;
}

/**
 * BankRegel-Katalog je Bank (nur aktiv:true), Mandanten-skopiert.
 * Deterministischer Sort (inkl. _id) → stabile Regel-Reihenfolge.
 *
 * @returns {Promise<Record<string, Array>>} bankId-String → Regeln
 */
export async function ladeRegelnProBank(kandidaten, orgId) {
  await verbinde();
  const bankIds = kandidaten.map((k) => k._id);
  if (!bankIds.length) return {};

  const regelDocs = await BankRegelModell.find({
    aktiv: true,
    bankId: { $in: bankIds },
    $or: [{ organizationId: orgId }, { organizationId: null }]
  })
    .sort({ prioritaet: 1, kriterium: 1, feldPfad: 1, _id: 1 })
    .lean();

  const regelnProBank = {};
  for (const regel of regelDocs) {
    const k = String(regel.bankId);
    if (!regelnProBank[k]) regelnProBank[k] = [];
    regelnProBank[k].push(regel);
  }

  return regelnProBank;
}

/**
 * Gepflegte Bank-Rentenformeln (BankRegel »Rentenbetrachtung«, regelKlasse
 * 'annahme') — Grundlage der bankspezifischen Renten-Vorschlagswerte.
 *
 * @param {Array} kandidaten
 * @param {string} orgId
 * @param {(wert:unknown)=>object|null} parser parseRentenFormel
 */
export async function ladeRentenFormeln(kandidaten, orgId, parser) {
  await verbinde();
  const bankIds = kandidaten.map((k) => k._id);
  if (!bankIds.length) return [];

  const regeln = await BankRegelModell.find({
    aktiv: true,
    kriterium: 'Rentenbetrachtung',
    regelKlasse: 'annahme',
    bankId: { $in: bankIds },
    $or: [{ organizationId: orgId }, { organizationId: null }]
  })
    .sort({ _id: 1 })
    .lean();

  const nameProId = new Map(kandidaten.map((k) => [String(k._id), k.name]));

  return regeln
    .map((r) => {
      const formel = parser(r.wert);
      if (!formel) return null;

      return {
        bankId: String(r.bankId),
        bankName: nameProId.get(String(r.bankId)) ?? String(r.bankId),
        formel,
        regelId: String(r._id),
        stand: r.stand || ''
      };
    })
    .filter(Boolean);
}
