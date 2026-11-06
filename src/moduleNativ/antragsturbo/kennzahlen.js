// ─────────────────────────────────────────────────────────────────────────────
// Kennzahlen-Schicht für die Bank-Regelbewertung (Antragsturbo — Wissens-Compiler).
//
// Ergänzt eine KOPIE des EP2-Kundenangaben-Bodys um einen Wurzel-Block
// `kennzahlen`, damit Annahme-Regeln (BankRegel regelKlasse 'annahme') Schwellen
// prüfen können, die im EP2-Body selbst kein Feld haben: Beleihungsauslauf,
// Alter, Haushaltsnetto, Eigenkapitalquote, Objektalter, Probezeit …
//
// Die Bedingungs-Grammatik von bankRegelAnwenden.js löst ein erstes Pfadsegment,
// das auf Wurzelebene existiert, ab Wurzel auf — `kennzahlen.x` funktioniert
// deshalb ohne Änderung an der Engine. Gegenstück in easyhypo:
// lib/antrag/kennzahlen.ts (Wissens-Compiler, 06.09.2026).
//
// COMPLIANCE:
//  · Der angereicherte Body ist NUR für die Bewertung (kriterienMatrix /
//    bankMachbarkeit / Prüf-Flags). Er geht NIE an EP2 und wird NIE als
//    kundenangabenSnapshot persistiert.
//  · Werte aus Annahmen (Darlehensbedarf ohne expliziten Wunschbetrag,
//    Beleihungsauslauf ohne Beleihungswert) stehen in `geschaetzt[]`. Regeln
//    darauf bleiben weiche Signale (schwere max. 'muss'), nie harte Sperren.
//
// Reine Logik: kein Netz, kein mongoose, kein React, alias-frei.
// ─────────────────────────────────────────────────────────────────────────────

function zahl(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v === 'string' && v.trim()) {
    const n = Number(v.replace(/[.\s€]/g, '').replace(',', '.'));

    return Number.isFinite(n) ? n : undefined;
  }

  return undefined;
}

function alterInJahren(geburtsdatum, heute) {
  if (typeof geburtsdatum !== 'string' || !geburtsdatum) return undefined;
  const g = new Date(geburtsdatum);
  if (Number.isNaN(g.getTime())) return undefined;
  let alter = heute.getFullYear() - g.getFullYear();
  const m = heute.getMonth() - g.getMonth();
  if (m < 0 || (m === 0 && heute.getDate() < g.getDate())) alter -= 1;

  return alter >= 0 && alter < 130 ? alter : undefined;
}

function summeBausteine(body) {
  const ka = body?.kundenangaben ?? body ?? {};
  const bausteine = ka?.finanzierungsbedarf?.finanzierungsbausteine;
  if (!Array.isArray(bausteine)) return undefined;
  let s = 0;
  let n = 0;
  for (const b of bausteine) {
    const v = zahl(b?.darlehensbetrag);
    if (v !== undefined) {
      s += v;
      n += 1;
    }
  }

  return n ? s : undefined;
}

/**
 * Kennzahlen aus dem Vorgang (CaseFull) + optional dem Basis-Body ableiten.
 *
 * @param {object} full   Vorgang (antragsteller[], immobilien[], darlehen[], …)
 * @param {object} [body] EP2-Basis-Body (expliziter Wunschbetrag hat Vorrang)
 * @param {Date}   [heute]
 */
export function berechneKennzahlen(full, body, heute = new Date()) {
  const geschaetzt = [];
  const antragsteller = (full?.antragsteller ?? []).filter(Boolean);
  const alter = antragsteller
    .map((a) => alterInJahren(a.geburtsdatum, heute))
    .filter((x) => x !== undefined);
  const netto = antragsteller.map((a) => zahl(a.nettoeinkommen)).filter((x) => x !== undefined);

  const immobilien = (full?.immobilien ?? []).filter(Boolean);
  const objekt = immobilien.find((i) => i.typ === 'wunsch') ?? immobilien[0];

  const kaufpreis = zahl(objekt?.kaufpreis) ?? zahl(objekt?.marktwert);
  const marktwert = zahl(objekt?.marktwert);
  const eigenkapital = zahl(full?.bankguthaben);

  let kaufnebenkosten;
  if (kaufpreis !== undefined && full?.kaufnebenkosten) {
    const k = full.kaufnebenkosten;
    const prozent =
      (zahl(k.grunderwerbsteuerProzent) ?? 0) +
      (zahl(k.notarProzent) ?? 0) +
      (zahl(k.maklerProzent) ?? 0);
    kaufnebenkosten = Math.round((kaufpreis * prozent) / 100);
  }

  const darlehen = (full?.darlehen ?? []).filter(Boolean);
  const restschuld = darlehen.reduce(
    (s, d) => s + (zahl(d.restschuldAbloese) ?? zahl(d.restschuldAktuell) ?? 0),
    0
  );

  let darlehensbedarf = body ? summeBausteine(body) : undefined;
  const zweck = String(full?.zweck ?? '');
  if (darlehensbedarf === undefined) {
    if ((zweck === 'Anschlussfinanzierung' || zweck === 'Umschuldung') && restschuld > 0) {
      darlehensbedarf = Math.round(restschuld);
      geschaetzt.push('darlehensbedarf');
    } else if (
      kaufpreis !== undefined &&
      zweck !== 'Modernisierung' &&
      zweck !== 'Modernisieren' &&
      zweck !== 'Kapitalbeschaffung'
    ) {
      darlehensbedarf = Math.max(
        0,
        Math.round(kaufpreis + (kaufnebenkosten ?? 0) - (eigenkapital ?? 0))
      );
      geschaetzt.push('darlehensbedarf');
    }
  }

  const beleihungsbasis = marktwert ?? kaufpreis;
  let beleihungsauslaufProzent;
  if (darlehensbedarf !== undefined && beleihungsbasis) {
    beleihungsauslaufProzent = Math.round((darlehensbedarf / beleihungsbasis) * 1000) / 10;
    if (geschaetzt.includes('darlehensbedarf') || marktwert === undefined) {
      geschaetzt.push('beleihungsauslaufProzent');
    }
  }

  let eigenkapitalQuoteProzent;
  if (eigenkapital !== undefined && kaufpreis) {
    eigenkapitalQuoteProzent =
      Math.round((eigenkapital / (kaufpreis + (kaufnebenkosten ?? 0))) * 1000) / 10;
  }

  const baujahr = zahl(objekt?.baujahr);
  const plz = objekt?.plz ? String(objekt.plz).trim() : undefined;

  return {
    anzahlAntragsteller: antragsteller.length,
    alterAeltesterAntragsteller: alter.length ? Math.max(...alter) : undefined,
    alterJuengsterAntragsteller: alter.length ? Math.min(...alter) : undefined,
    haushaltsNettoeinkommen: netto.length ? netto.reduce((a, b) => a + b, 0) : undefined,
    mieteinnahmenMonatlich:
      objekt && (objekt.nutzung === 'vermietet' || objekt.nutzung === 'beides')
        ? zahl(objekt.mieteinnahmen)
        : undefined,
    hatSelbststaendigen: antragsteller.some((a) =>
      /selbst|freiberuf/i.test(String(a.beschaeftigungsart ?? ''))
    ),
    hatProbezeit: antragsteller.some((a) => /^(ja|true|1)$/i.test(String(a.probezeit ?? ''))),
    hatBefristung: antragsteller.some((a) => a.beschaeftigungsStatus === 'befristet'),
    hatAuslaendischeStaatsangehoerigkeit: antragsteller.some((a) => {
      const s = String(a.staatsangehoerigkeit ?? '')
        .trim()
        .toLowerCase();

      return Boolean(s) && !/^(de|deu|deutsch|deutschland|germany)$/.test(s);
    }),
    kaufpreis,
    marktwert,
    wohnflaeche: zahl(objekt?.flaeche),
    baujahr,
    objektalter:
      baujahr !== undefined && baujahr > 1000 ? heute.getFullYear() - baujahr : undefined,
    plz,
    plzPraefix2: plz && plz.length >= 2 ? plz.slice(0, 2) : undefined,
    wohneinheiten: zahl(objekt?.wohneinheitenAnzahl),
    hatGewerbeanteil: Boolean(
      objekt &&
      (objekt.gewerbeflaeche === true ||
        (zahl(objekt.gewerbeeinheitenAnzahl) ?? 0) > 0 ||
        objekt.nutzung === 'gewerblich')
    ),
    erbbaurecht: Boolean(objekt?.erbbaurecht),
    denkmalgeschuetzt: Boolean(objekt?.denkmalgeschuetzt),
    eigenkapital,
    kaufnebenkosten,
    darlehensbedarf,
    beleihungsauslaufProzent,
    eigenkapitalQuoteProzent,
    restschuldBestehend: restschuld > 0 ? Math.round(restschuld) : undefined,
    geschaetzt
  };
}

/**
 * KOPIE des Bodys mit Wurzel-Block `kennzahlen` (undefined-Werte weggelassen,
 * damit `exists`-Bedingungen ehrlich „fehlt" melden).
 */
export function ergaenzeKennzahlen(body, full, heute = new Date()) {
  const kopie = JSON.parse(JSON.stringify(body ?? {}));
  const kz = berechneKennzahlen(full, body, heute);
  const bereinigt = {};
  for (const [k, v] of Object.entries(kz)) if (v !== undefined) bereinigt[k] = v;
  kopie.kennzahlen = bereinigt;

  return kopie;
}

/** Feld-Labels für Nachforderungen / Anzeige (fehlendeDatenpunkte). */
export const KENNZAHL_LABELS = {
  'kennzahlen.alterAeltesterAntragsteller': 'Geburtsdatum Antragsteller (Alter)',
  'kennzahlen.alterJuengsterAntragsteller': 'Geburtsdatum Antragsteller (Alter)',
  'kennzahlen.haushaltsNettoeinkommen': 'Nettoeinkommen der Antragsteller',
  'kennzahlen.mieteinnahmenMonatlich': 'Kaltmiete des Objekts',
  'kennzahlen.kaufpreis': 'Kaufpreis / Herstellungskosten',
  'kennzahlen.marktwert': 'Marktwert des Objekts',
  'kennzahlen.wohnflaeche': 'Wohnfläche',
  'kennzahlen.baujahr': 'Baujahr',
  'kennzahlen.objektalter': 'Baujahr',
  'kennzahlen.plz': 'PLZ des Objekts',
  'kennzahlen.plzPraefix2': 'PLZ des Objekts',
  'kennzahlen.wohneinheiten': 'Anzahl Wohneinheiten',
  'kennzahlen.eigenkapital': 'Eigenkapital (Bank-/Sparguthaben)',
  'kennzahlen.darlehensbedarf': 'Darlehensbedarf (Wunschbetrag oder Kaufpreis/Eigenkapital)',
  'kennzahlen.beleihungsauslaufProzent': 'Beleihungsauslauf (Darlehen, Marktwert/Kaufpreis)',
  'kennzahlen.eigenkapitalQuoteProzent': 'Eigenkapitalquote (Eigenkapital, Kaufpreis)',
  'kennzahlen.restschuldBestehend': 'Restschuld bestehender Darlehen'
};
