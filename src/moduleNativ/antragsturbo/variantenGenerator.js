// ─────────────────────────────────────────────────────────────────────────────
// Varianten-Generator — Port von easyhypo/lib/antrag/variantenGenerator.ts.
//
// Dry-run: baut pro Bank einen bankspezifisch angepassten EP2-Kundenangaben-
// Body als Vorschau zur menschlichen Freigabe. KEINE EP2-Calls, KEINE DB-Writes
// — die Persistenz (AnfrageVariante, status 'geplant') macht die API-Route
// src/pages/api/antragsturbo/plan.js.
//
// Ablauf je Bank:
//   1. Basis-Body EINMAL via mapCaseToKundenangaben(caseFull, opts.account).
//   2. wendeBankRegelnAn(basis, regelnDieserBank) — deep-cloned, auditiert und
//      Compliance-gefiltert (nur faktentreu=true; alles andere → pruefFlags).
//   3. variantHash = sha256(caseId|bankId|JSON(aenderungen)) → Idempotenz.
//
// Deckel: opts.maxVarianten (Default MAX_VARIANTEN = 150). Bei Überschreitung
// wird die Bankliste in Eingabereihenfolge abgeschnitten und
// { gesamtBanken, abgeschnitten } gemeldet — dieser Generator priorisiert
// bewusst nicht.
// ─────────────────────────────────────────────────────────────────────────────
import { createHash } from 'crypto';

import { mapCaseToKundenangaben } from './ep2Mapping';
import { normalisiereAnbieter } from './anbieterNorm';
import { wendeBankRegelnAn } from './bankRegelAnwenden';

/** Obergrenze Varianten pro Lauf. */
export const MAX_VARIANTEN = 150;

/** Regel-Lookup mit toleranter Namensauflösung. */
function baueRegelIndex(regelnProBank) {
  const index = new Map();
  for (const [schluessel, regeln] of Object.entries(regelnProBank ?? {})) {
    if (!Array.isArray(regeln)) continue;
    if (!index.has(schluessel)) index.set(schluessel, regeln);
    const norm = normalisiereAnbieter(schluessel);
    if (norm && !index.has(norm)) index.set(norm, regeln);
  }

  return index;
}

function regelnFuerBank(index, bank) {
  const perId =
    bank._id !== undefined && bank._id !== null ? index.get(String(bank._id)) : undefined;
  if (perId) return perId;
  const perName = index.get(bank.name);
  if (perName) return perName;
  const norm = normalisiereAnbieter(bank.name);

  return (norm && index.get(norm)) || [];
}

/** Deterministischer Idempotenz-Hash. */
function berechneVariantHash(caseId, bankId, aenderungen) {
  return createHash('sha256')
    .update(`${caseId}|${bankId}|${JSON.stringify(aenderungen)}`)
    .digest('hex');
}

/**
 * Baut die Varianten-Vorschau für einen Case (Dry-run, rein in-memory).
 *
 * @param {object} caseFull      vollständiger Vorgang
 * @param {Array}  banken        Bank-Kandidaten ({ _id, name, produktKey })
 * @param {object} regelnProBank BankRegel-Sätze, Schlüssel = bankId-String oder Bankname
 * @param {{account:object, maxVarianten?:number, now?:Date}} opts
 */
export function baueVarianten(caseFull, banken, regelnProBank, opts) {
  const caseId = String(caseFull?._id ?? caseFull?.vorgangsnummer ?? '');
  const max = Math.max(1, Math.floor(opts?.maxVarianten ?? MAX_VARIANTEN));

  // Ungültige Kandidaten (weder Name noch _id) fallen vor dem Deckel raus.
  const gueltige = (banken ?? []).filter(
    (b) => !!b && (String(b.name ?? '').trim() !== '' || (b._id !== undefined && b._id !== null))
  );
  const gesamtBanken = gueltige.length;
  const genutzte = gueltige.slice(0, max);
  const abgeschnitten = gesamtBanken > genutzte.length;

  // Basis-Body EINMAL bauen — wendeBankRegelnAn deep-cloned je Bank.
  const basis = mapCaseToKundenangaben(caseFull, opts.account);
  const regelIndex = baueRegelIndex(regelnProBank);

  const varianten = genutzte.map((bank) => {
    const bankName = String(bank.name ?? '').trim() || String(bank._id);
    const bankId =
      bank._id !== undefined && bank._id !== null
        ? String(bank._id)
        : normalisiereAnbieter(bankName);
    const regeln = regelnFuerBank(regelIndex, bank);
    const { angepasst, aenderungen, pruefFlags } = wendeBankRegelnAn(basis, regeln, {
      now: opts?.now
    });

    return {
      bankId,
      bankName,
      produktKey: bank.produktKey || undefined,
      kundenangabenBody: angepasst,
      aenderungen,
      pruefFlags,
      variantHash: berechneVariantHash(caseId, bankId, aenderungen)
    };
  });

  return { varianten, gesamtBanken, abgeschnitten };
}
