// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Rechen-Engine. 1:1-Port der „Live-Engine v3.5" aus
// easyhypo/public/easymod.html (dort Zeilen 2067–2333, eingeschlossen in eine
// IIFE und damit nicht wiederverwendbar). Reine Funktionen, keine DOM-, React-
// oder Netzabhängigkeit.
//
// PORT-TREUE IST PFLICHT. Sämtliche Rundungs-, Vorzeichen- und Reihenfolge-
// Eigenheiten des Originals sind bewusst übernommen; ein „aufgeräumter" Nachbau
// weicht in den Cent-Stellen ab und damit in den Kundenunterlagen:
//   • round2() rundet mit Number.EPSILON — jede Zwischengröße wird gerundet.
//   • Monatszins = Jahreszins/100/12 (lineare Zwölftelung, KEINE Effektivzins-
//     Umrechnung).
//   • Der Direkt-Tilgungsplan führt Salden NEGATIV. Das schlägt bis in die
//     Vorzeichen der Tabellen durch.
//   • shouldChargeYearFee() bekommt yearCounts übergeben, benutzt es aber nicht.
//   • estimateMonthsByPayment() deckelt bei 600 Monaten.
//
// Verifiziert gegen das Original über einen Regressionslauf, der die
// Original-Funktionen zeilenweise aus easymod.html in einen vm-Kontext lädt und
// feldweise vergleicht: 281 Felder/Assertions, 0 Abweichungen (29.07.2026).
//
// ZUSCHNITT 06.08.2026 (Martin): Bauspar-Kombikredit und Bausparvertrag sind
// aus EasyMod entfernt. Damit entfielen computeBausparOffer(),
// computeComboOffer(), summarizeSavingsRows() und summarizePhaseRows() — rund
// 500 Zeilen Zwei-Phasen-Logik. Die verbliebenen Formeln des Blankokredits
// sind UNVERÄNDERT port-treu; einzige bewusste Abweichung vom Original ist
// tariffMatchesInput() (Begründung dort). Die Zahlen der Kundenunterlagen
// ändern sich durch den Zuschnitt nicht.
//
// Die Helfer countMonthsByYear(), shouldChargeYearFee() und
// estimateMonthsByPayment() bleiben exportiert: sie gehören zum Port und
// werden gebraucht, sobald weitere Produktformen dazukommen.
// ─────────────────────────────────────────────────────────────────────────────

import { tarifDecktMassnahmen } from './modernisierung';

/* ── Mathe-/Datumshelfer ──────────────────────────────────────────────────── */

/** Kaufmännisch auf 2 Nachkommastellen, mit EPSILON-Korrektur wie im Original. */
export function round2(v) {
  return Math.round((Number(v) + Number.EPSILON) * 100) / 100;
}

/** Summe über eine Liste (Original: sumBy). */
export function sumBy(arr, fn) {
  return arr.reduce((acc, item) => acc + fn(item), 0);
}

/**
 * Annuität. `finalInstallment` (Schlussrate) wird auf den Startzeitpunkt
 * abgezinst und vom Kapital abgezogen.
 */
export function annuityPayment(principal, ratePerMonth, months, finalInstallment) {
  if (months <= 0) return 0;
  if (ratePerMonth === 0) return round2(Math.max(0, principal - finalInstallment) / months);
  const discountedFinal =
    finalInstallment > 0 ? finalInstallment / Math.pow(1 + ratePerMonth, months) : 0;
  const adj = Math.max(0, principal - discountedFinal);

  return round2((adj * ratePerMonth) / (1 - Math.pow(1 + ratePerMonth, -months)));
}

/**
 * Laufzeit aus einer gegebenen Rate schätzen. Reicht die Rate nicht einmal für
 * die Zinsen, liefert das Original den Deckel 600 — hier unverändert.
 */
export function estimateMonthsByPayment(principal, ratePerMonth, payment) {
  if (payment <= 0) return 0;
  if (ratePerMonth === 0) return Math.ceil(principal / payment);
  let balance = principal;
  let months = 0;
  while (balance > 0 && months < 600) {
    const i = balance * ratePerMonth;
    const p = payment - i;
    if (p <= 0) return 600;
    balance -= p;
    months++;
  }

  return months;
}

/** Monate addieren; alle Termine sind auf den 1. des Monats normiert. */
export function addMonths(date, count) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

/** Monatsdifferenz zweier Termine. */
export function monthDiff(start, end) {
  return (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
}

/** 'YYYY-MM' → Monatserster; alles andere → aktueller Monat. */
export function parseMonthInput(value) {
  if (value && /^\d{4}-\d{2}$/.test(value)) {
    const [y, m] = value.split('-').map(Number);

    return new Date(y, m - 1, 1);
  }
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), 1);
}

/** Anzahl der Phase-1-Monate je Kalenderjahr (Basis der Jahresentgelt-Quotelung). */
export function countMonthsByYear(startDate, totalMonths) {
  const counts = {};
  for (let i = 0; i < totalMonths; i++) {
    const d = addMonths(startDate, i);
    counts[d.getFullYear()] = (counts[d.getFullYear()] || 0) + 1;
  }

  return counts;
}

/**
 * Jahresentgelt fällt im letzten Monat eines Kalenderjahres bzw. im letzten
 * Monat der Phase an. Der vierte Parameter (yearCounts) steht nur der
 * Signaturtreue wegen hier — das Original wertet ihn nicht aus.
 */
export function shouldChargeYearFee(date, startDate, totalMonths /* , yearCounts */) {
  const nextDate = addMonths(date, 1);
  const isLast = monthDiff(startDate, date) === totalMonths - 1;

  return isLast || nextDate.getFullYear() !== date.getFullYear();
}

/** 'MM / YYYY' (Original: formatMonth). */
export function formatMonth(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');

  return `${m} / ${date.getFullYear()}`;
}

/** „3 Jahre, 4 Monate" (Original: formatDurationYearsMonths). */
export function formatDurationYearsMonths(totalMonths) {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years && months) return `${years} Jahre, ${months} Monate`;
  if (years) return `${years} Jahre`;

  return `${months} Monate`;
}

/* ── Planverdichtung ──────────────────────────────────────────────────────── */
// Erstes Kalenderjahr monatsweise, danach Jahressummen, zum Schluss eine
// Gesamtzeile. Die Vorzeichenwechsel (-interest, -fees, -balance) sind
// Anzeigelogik des Originals und bleiben Bestandteil des Datenformats.

/** Verdichtung des Direkt-Tilgungsplans. */
export function summarizeDirectRows(rows) {
  if (!rows.length) return [];
  const firstYear = rows[0].date.getFullYear();
  const out = [];
  const yearly = {};
  rows.forEach((row) => {
    const year = row.date.getFullYear();
    if (year === firstYear) {
      out.push({
        label: formatMonth(row.date),
        payment: row.payment,
        principal: row.principal,
        interest: -row.interest,
        fees: row.fees,
        balance: -row.balance
      });

      return;
    }
    if (!yearly[year])
      yearly[year] = { payment: 0, principal: 0, interest: 0, fees: 0, balance: 0 };
    yearly[year].payment += row.payment;
    yearly[year].principal += row.principal;
    yearly[year].interest += row.interest;
    yearly[year].fees += row.fees;
    yearly[year].balance = row.balance;
  });
  Object.keys(yearly)
    .sort()
    .forEach((year) => {
      const row = yearly[year];
      out.push({
        label: year,
        payment: round2(row.payment),
        principal: round2(row.principal),
        interest: -round2(row.interest),
        fees: round2(row.fees),
        balance: -round2(row.balance)
      });
    });

  return out;
}

/* ── Sofortkredit / Blankodarlehen (direct) ───────────────────────────────── */

/**
 * ACHTUNG Laufzeit: die Obergrenze fällt auf 240 zurück, wenn maxDirectTerm
 * fehlt — nicht auf den Formular-Default 120. Original-Verhalten.
 */
export function computeDirectOffer(tariff, input) {
  const amount = input.amount;
  const startDate = parseMonthInput(input.startMonth);
  const nomRate = (tariff.blankoNominalRate || 0) / 100 / 12;
  const termMonths = Math.max(
    Math.round(tariff.minDirectTerm || 24),
    Math.min(input.termMonths, Math.round(tariff.maxDirectTerm || 240))
  );
  const processingFee = tariff.blankoProcessingFee || 0;
  const monthlyFee = tariff.blankoMonthlyFee || 0;
  const finalInstallment = tariff.blankoFinalInstallment || 0;
  const overridePayment = tariff.blankoMonthlyPaymentOverride || 0;
  const monthly =
    overridePayment > 0
      ? overridePayment
      : annuityPayment(amount, nomRate, termMonths, finalInstallment);
  const rows = [];
  let balance = round2(-amount);
  for (let i = 1; i <= termMonths; i++) {
    const date = addMonths(startDate, i - 1);
    const interest = round2(balance * nomRate); // negativ, weil der Saldo negativ geführt wird
    const scheduled = i === termMonths && finalInstallment > 0 ? finalInstallment : monthly;
    let principal = Math.max(0, round2(scheduled - -interest));
    if (principal > -balance) principal = -balance;
    balance = round2(balance + principal);
    rows.push({
      date,
      payment: round2(scheduled + monthlyFee),
      principal,
      interest,
      fees: monthlyFee,
      balance
    });
    if (balance >= 0) break;
  }
  const directSchedule = summarizeDirectRows(rows);
  const totalCost = round2(processingFee + sumBy(rows, (r) => r.payment) - amount);
  const endDate = rows[rows.length - 1].date;

  const zinsGesamt = round2(sumBy(rows, (r) => -r.interest));
  const gebuehrenGesamt = round2(processingFee + sumBy(rows, (r) => r.fees || 0));
  const summeRaten = round2(processingFee + sumBy(rows, (r) => r.payment));
  const auszahlung = round2(
    amount * ((tariff.payoutPercent != null ? tariff.payoutPercent : 100) / 100)
  );
  const gesparteSicherungskosten = round2(
    (tariff.groundChargeCost || 0) + (tariff.appraisalCost || 0) + (tariff.notaryCost || 0)
  );
  const halbzeit = rows[Math.min(rows.length - 1, Math.ceil(rows.length / 2) - 1)];
  const restschuldHalbzeit = halbzeit ? round2(-halbzeit.balance) : 0;
  const zinsProTausend = amount > 0 ? round2(zinsGesamt / (amount / 1000)) : 0;
  const zinsAnteilProzent = summeRaten > 0 ? round2((zinsGesamt / summeRaten) * 100) : 0;
  const effektivAufschlag = round2(
    (tariff.blankoEffectiveRate || 0) - (tariff.blankoNominalRate || 0)
  );

  return {
    ...tariff,
    type: 'direct',
    amount,
    monthlyPayment: round2(monthly + monthlyFee),
    termMonths: rows.length,
    endDate,
    totalCost,
    startBurden: round2(monthly + monthlyFee),
    sortEffectiveRate: tariff.blankoEffectiveRate || tariff.blankoNominalRate || 0,
    totalMonths: rows.length,
    directSchedule,
    zinsGesamt,
    gebuehrenGesamt,
    summeRaten,
    auszahlung,
    gesparteSicherungskosten,
    restschuldHalbzeit,
    zinsProTausend,
    zinsAnteilProzent,
    effektivAufschlag,
    tilgungGesamt: round2(amount)
  };
}

/**
 * Produktabhängige Weiche (Original: computeOffer).
 *
 * Seit dem Zuschnitt auf das Modernisierungsdarlehen (Martin 06.08.2026) gibt
 * es nur noch eine Produktart. Die Funktion bleibt als Einstiegspunkt bestehen,
 * damit trefferliste() und die Aufrufer unverändert weiterlaufen.
 */
export function computeOffer(tariff, input) {
  return computeDirectOffer(tariff, input);
}

/* ── Filter / Sortierung ──────────────────────────────────────────────────── */

/**
 * Passt ein Tarif zu den Kundenangaben? (Original: tariffMatchesInput)
 *
 * ZUSCHNITT MARTIN 06.08.2026 — diese Funktion ist die EINZIGE Stelle des
 * Rechenkerns, die bewusst vom Original abweicht. Grund: die Bedingungen, die
 * sie prüfte, hingen an Feldern, die es für ein Modernisierungsdarlehen ohne
 * Grundschuld nicht mehr gibt.
 *   ENTFALLEN: productType-Vergleich (es gibt nur noch 'direct'),
 *              minTitleYears/maxTitleYears (Eigentumsumschreibung),
 *              allowedOwnershipRelations (Eigentumsraster),
 *              die ownership-Sonderregel von partnerRule.
 *   NEU:       Abdeckung der gewählten Maßnahmenarten.
 * Die RECHENFORMELN oberhalb bleiben unangetastet port-treu.
 */
export function tariffMatchesInput(tariff, input) {
  if (input.amount < (tariff.minAmount || 0)) return false;
  if (tariff.maxAmount > 0 && input.amount > tariff.maxAmount) return false;
  if (tariff.purpose !== 'beides' && tariff.purpose !== input.purpose) return false;
  if (!tarifDecktMassnahmen(tariff, input.massnahmenArten)) return false;
  // 'required_if_partner_owner' fiel mit dem Eigentumsraster weg und wird wie
  // 'optional' behandelt — ohne Grundschuld gibt es kein Partner-Eigentum
  // mehr zu prüfen.
  if (tariff.partnerRule === 'required' && !input.partnerObligated) return false;

  return true;
}

/** Sortiervergleich (Original: compareOffers). */
export function compareOffers(a, b, sortMode) {
  if (sortMode === 'startBurden') return a.startBurden - b.startBurden;
  if (sortMode === 'effectiveRate')
    return (a.sortEffectiveRate || 999) - (b.sortEffectiveRate || 999);
  if (sortMode === 'totalTerm') return a.totalMonths - b.totalMonths;

  return a.totalCost - b.totalCost;
}

/**
 * Komplette Trefferliste: filtern, rechnen, sortieren — genau die Reihenfolge
 * aus renderCustomerOffers() des Originals.
 */
export function trefferliste(tarife, input) {
  return (Array.isArray(tarife) ? tarife : [])
    .filter((t) => tariffMatchesInput(t, input))
    .map((t) => computeOffer(t, input))
    .sort((a, b) => compareOffers(a, b, input.sortMode));
}
