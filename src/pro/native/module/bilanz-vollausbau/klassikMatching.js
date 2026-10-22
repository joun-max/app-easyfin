// ─────────────────────────────────────────────────────────────────────────────
// KLASSIK ↔ PRO — MATCHING-KERN DER VERMÖGENSBILANZ
//
// MARTINS AUFTRAG (verbatim, 30.07.): „dieser teil ist die Vermögensbilanz,
// dieser muss aus der klassischen ansicht in die Pro Ansicht Vermögensbilanz
// gematcht werden von jedem fall" — und für die Objektsicht: „Immobiliendaten
// und Kreditdaten liegen beide vor, aber sie sind nicht gematcht. case 100511.
// wir müssen noch einen weg finden die Immobilienangaben mit den
// Sicherungsangaben stärker grafisch zu verbinden".
//
// ── PRINZIP: VEREINIGUNG, KEIN DATENUMZUG ───────────────────────────────────
// Die Klassik-Erfassung (views/pages/dashboard/partner/applicant/
// FinancialGroups.jsx + views/components/forms/financialGroups/**) schreibt
// über Formik/submitForms in households.0.financialSituation.*. Diese Datei
// LIEST diese Pfade und bildet sie auf die Feldnamen der Pro-Rechenschicht ab.
// Es wird NICHTS kopiert, migriert oder gelöscht — genau wie
// vereinigeBestandsObjekte() in proAnalyseRechnen.js.
//
// ── DEDUPE ÜBER ZAHLEN, NIE ÜBER NAMEN ──────────────────────────────────────
// Muster ist gleichesDarlehen() aus src/server/opportunities/zinsAnalyse.js
// (dort belegt: dasselbe Darlehen stand in zwei Fällen einmal als
// „LBS_BAYERN_ANNU", einmal als „LBS - Annuitätendarlehen"). Deshalb entscheiden
// Betrag/Rate/Termin/Zins; der Gläubigername ist nur SEKUNDÄRES Signal und darf
// allein nie zusammenführen. Ein vorhandenes UND abweichendes Signal trennt
// sofort; für einen Treffer braucht es mindestens zwei übereinstimmende.
//
// Diese Datei ist bewusst frei von React UND von Node-Modulen (kein `fs`) —
// zinsAnalyse.js importiert `node:fs` und ist deshalb im Browser-Bundle nicht
// verwendbar. Der Regelkern liegt hier doppelt, aber portiert und mit
// Assertions abgesichert (scripts/klassikProMatchingAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────

export const HERKUNFT_KLASSIK = 'klassik';
export const HERKUNFT_PRO = 'pro';

/** Formeller Grundschuldzins für abgeleitete Klassik-Grundschulden (wie neueGrundschuld). */
export const GS_ZINS_ANNAHME = 18;

const FS = 'households.0.financialSituation';

/** Vermessene EP2-/Klassik-Zielpfade (Stand 30.07.2026, alle im Repo belegt). */
export const KLASSIK_PFAD = {
  // ── Aktiva (FinancialGroups.jsx Z. 599–878) ──
  bank: `${FS}.assets.totalBankAndSavingsBalance`,
  depot: `${FS}.assets.totalPortfolioAssets`,
  bauspar: `${FS}.assets.buildingSavingContracts`,
  lv: `${FS}.assets.lifeOrPensionInsurance`,
  sparplan: `${FS}.assets.totalSavingsPlans`,
  andereAktiva: `${FS}.assets.totalOtherAssets`,
  // ── Einnahmen (Z. 880–1069) ──
  nebeneinkuenfte: `${FS}.incomes.incomeFromSidelineActivities`,
  zusatzrente: `${FS}.incomes.totalUnlimitedSupplementaryPensionsMonthly`,
  ehegattenunterhalt: `${FS}.incomes.totalSpousalSupport`,
  variablesEinkommen: `${FS}.incomes.totalVariableIncomeMonthly`,
  andereEinnahmen: `${FS}.incomes.totalOtherIncomeMonthly`,
  // ── Ausgaben (Z. 1071–1264) ──
  mietausgaben: `${FS}.expenses.totalRentalExpenses`,
  unterhalt: `${FS}.expenses.maintenanceObligationsMonthly`,
  pkv: `${FS}.expenses.totalPrivateHealthInsurancesMonthly`,
  andereAusgaben: `${FS}.expenses.totalOtherExpensesMonthly`,
  sonstigeVersicherungen: `${FS}.expenses.totalOtherInsuranceExpensesMonthly`,
  // ── Verbindlichkeiten (Z. 1266–1430) ──
  ratenkredite: `${FS}.liabilities.installmentLoans`,
  privatkredite: `${FS}.liabilities.personalLoan`,
  andereVerbindlichkeiten: `${FS}.liabilities.otherLiabilities`,
  // ── Bestandsimmobilien + deren Klassik-Darlehen ──
  bestand: `${FS}.existingImmobilienCapture.existingImmobilien`
};

/** Beschriftung der Klassik-Blöcke für den „In Klassik bearbeiten"-Hinweis. */
export const KLASSIK_BLOCK_LABEL = {
  bank: 'Vermögen › Bank- und Sparkontostand',
  depot: 'Vermögen › Wertpapiere / Aktien',
  bauspar: 'Vermögen › Bausparvertrag',
  lv: 'Vermögen › Lebens-/Rentenversicherung',
  sparplan: 'Vermögen › Sparpläne',
  andereAktiva: 'Vermögen › Andere Vermögenswerte',
  nebeneinkuenfte: 'Einkommen › Nebenbeschäftigung',
  zusatzrente: 'Einkommen › Dauerhafte Zusatzrente',
  ehegattenunterhalt: 'Einkommen › Ehegattenunterhalt',
  variablesEinkommen: 'Einkommen › Variables Einkommen',
  andereEinnahmen: 'Einkommen › Andere Einnahmen',
  mietausgaben: 'Ausgaben › Mietausgaben',
  unterhalt: 'Ausgaben › Unterhaltsverpflichtungen',
  pkv: 'Ausgaben › Private Krankenversicherung',
  andereAusgaben: 'Ausgaben › Andere Ausgaben',
  sonstigeVersicherungen: 'Ausgaben › Andere Versicherungsausgaben',
  ratenkredite: 'Verbindlichkeiten › Ratenkredit / Leasing',
  privatkredite: 'Verbindlichkeiten › Privatkredit',
  andereVerbindlichkeiten: 'Verbindlichkeiten › Andere Verbindlichkeiten',
  bestand: 'Bestandsimmobilien'
};

/**
 * ADDITIV 04.08.2026 — EP2-Feldparität der Klassik-Finanzgruppen.
 *
 * MARTINS AUFTRAG (verbatim, 04.08.): „gehe nochmal für klassik 1zu1 die
 * datenfelder in europace2 drüber und gleiche Sie mit den Klassikdatenfeldern ab
 * und den beschriftungen der Felder […] bei wertpapiere aktien fehlt z.b. das
 * zweite feld Dividenden, es muss 100% Deckungsgleich sein mit EP2".
 *
 * Grundlage ist die Live-Inventur des EP2-Testvorgangs N76SKV (alle 19
 * Positionen aufgeklappt). Die Positions-Pfade stehen unverändert oben in
 * KLASSIK_PFAD; hier kommen die FELD-Pfade dazu, die in der Klassik-Erfassung
 * gefehlt haben oder anders beschriftet waren. Bestehende Einträge bleiben
 * unangetastet (Klassik↔Pro-Bilanz-Vertrag).
 *
 * Einheiten: `zinsertrag` und `dividenden` sind JAHRESWERTE, alles andere
 * monatlich — die Labels weisen das aus (EP2-Inventur, Regel 2).
 */
export const KLASSIK_FELD_PFAD = {
  zinsertrag: `${KLASSIK_PFAD.bank}.intIncomeYearly`,
  dividenden: `${KLASSIK_PFAD.depot}.dividends`,
  mieteEntfaelltMitFinanzierung: `${KLASSIK_PFAD.mietausgaben}.withFinancing`,
  nebentaetigkeitBeginn: `${KLASSIK_PFAD.nebeneinkuenfte}[].startOfActivity`,
  // Kommentar-Freitext — EP2 hat ihn bei GENAU diesen 8 Positionen.
  kommentarAndereAktiva: `${KLASSIK_PFAD.andereAktiva}.comment`,
  kommentarZusatzrente: `${KLASSIK_PFAD.zusatzrente}.comment`,
  kommentarAndereEinnahmen: `${KLASSIK_PFAD.andereEinnahmen}.comment`,
  kommentarAndereAusgaben: `${KLASSIK_PFAD.andereAusgaben}.comment`,
  kommentarSonstigeVersicherungen: `${KLASSIK_PFAD.sonstigeVersicherungen}.comment`,
  kommentarRatenkredite: `${KLASSIK_PFAD.ratenkredite}[].comment`,
  kommentarPrivatkredite: `${KLASSIK_PFAD.privatkredite}[].comment`,
  kommentarAndereVerbindlichkeiten: `${KLASSIK_PFAD.andereVerbindlichkeiten}.comment`
};

/**
 * ADDITIV 04.08.2026 — EP2-wörtliche Feldbeschriftungen je Position.
 *
 * EP2 benutzt NICHT überall „Betrag": Guthaben · Marktwert · Angesparter Betrag ·
 * Sparbeitrag · Rückkaufswert · Prämie · Aktueller Wert · Beitrag · Betrag ·
 * Rate · Gläubiger · Aktuelle Restschuld · Laufzeitende (EP2-Inventur, Regel 1 —
 * häufigste Fehlerquelle). Die i18n-Werte in public/locales/de.json sind auf
 * genau diesen Kanon gesetzt; diese Tabelle ist die prüfbare Referenz dazu
 * (scripts/finanzgruppenParitaetAssertions.mjs).
 *
 * Zwei dokumentierte Abweichungen von EP2 (Entscheidung Martin):
 *  (a) EP2 schreibt „Beginn der Nebentaetigkeit" OHNE Umlaut — wir schreiben
 *      korrekt „Beginn der Nebentätigkeit".
 *  (b) EP2-interne Inkonsistenzen (Singular/Plural „Sonstige
 *      Verbindlichkeit(en)", Spacing „Lebens- / Rentenversicherung" vs.
 *      „Lebens-/ Rentenversicherung") werden NICHT nachgebaut, sondern
 *      einheitlich geschrieben.
 */
export const KLASSIK_FELD_LABEL = {
  bank: ['Guthaben', 'Zinsertrag (jährlich)'],
  depot: ['Marktwert', 'Dividenden (jährlich)'],
  bauspar: ['Angesparter Betrag', 'Sparbeitrag'],
  lv: ['Rückkaufswert', 'Prämie'],
  sparplan: ['Aktueller Wert', 'Beitrag'],
  andereAktiva: ['Aktueller Wert', 'Kommentar'],
  nebeneinkuenfte: ['Betrag', 'Beginn der Nebentätigkeit'],
  zusatzrente: ['Betrag', 'Kommentar'],
  ehegattenunterhalt: ['Betrag'],
  variablesEinkommen: ['Betrag'],
  andereEinnahmen: ['Betrag', 'Kommentar'],
  mietausgaben: ['Betrag', 'Entfallen mit Finanzierung'],
  unterhalt: ['Betrag'],
  pkv: ['Betrag'],
  andereAusgaben: ['Betrag', 'Kommentar'],
  sonstigeVersicherungen: ['Betrag', 'Kommentar'],
  ratenkredite: ['Rate', 'Gläubiger', 'Aktuelle Restschuld', 'Laufzeitende', 'Kommentar'],
  privatkredite: ['Rate', 'Gläubiger', 'Aktuelle Restschuld', 'Laufzeitende', 'Kommentar'],
  andereVerbindlichkeiten: ['Rate', 'Gläubiger', 'Aktuelle Restschuld', 'Laufzeitende', 'Kommentar']
};

/** ADDITIV: EP2-wörtliche Positionstitel (Basis: Inventur N76SKV). */
export const KLASSIK_POSITION_TITEL_EP2 = {
  bank: 'Bank- und Sparguthaben',
  depot: 'Wertpapiere / Aktien',
  bauspar: 'Bausparvertrag',
  lv: 'Lebens-/Rentenversicherung',
  sparplan: 'Sparpläne',
  andereAktiva: 'Sonstiges Vermögen',
  nebeneinkuenfte: 'Einkünfte aus Nebentätigkeit',
  zusatzrente: 'Unbefristete Zusatzrente',
  ehegattenunterhalt: 'Ehegattenunterhalt',
  variablesEinkommen: 'Variable Einkünfte',
  andereEinnahmen: 'Sonstige Einnahmen',
  mietausgaben: 'Mietausgaben',
  unterhalt: 'Unterhaltsverpflichtungen',
  pkv: 'Private Krankenversicherung',
  andereAusgaben: 'Sonstige Ausgaben',
  sonstigeVersicherungen: 'Sonstige Versicherungsausgaben',
  ratenkredite: 'Ratenkredit / Leasing',
  privatkredite: 'Privates Darlehen',
  andereVerbindlichkeiten: 'Sonstige Verbindlichkeiten'
};

/** ADDITIV: Positionen mit Mehrfacherfassung („+" bleibt) — EP2-Inventur Regel 4. */
export const KLASSIK_MEHRFACH = [
  'bauspar',
  'lv',
  'nebeneinkuenfte',
  'unterhalt',
  'ratenkredite',
  'privatkredite'
];

/** ADDITIV: Positionen mit Kommentar-Freitext — EP2-Inventur Regel 3 (genau 8). */
export const KLASSIK_MIT_KOMMENTAR = [
  'andereAktiva',
  'zusatzrente',
  'andereEinnahmen',
  'andereAusgaben',
  'sonstigeVersicherungen',
  'ratenkredite',
  'privatkredite',
  'andereVerbindlichkeiten'
];

/* ═══════════════════════════════════════════════════════════════════════════
   Kleinkram
   ═══════════════════════════════════════════════════════════════════════════ */

export function liesPfadRoh(objekt, pfad) {
  if (!objekt || !pfad) return undefined;
  return String(pfad)
    .split('.')
    .reduce((akt, teil) => (akt === null || akt === undefined ? undefined : akt[teil]), objekt);
}

/**
 * EP2-Beträge liegen mal als Zahl, mal als { amount } vor (Muster
 * haushaltsEinkommen.js Z. 96). Textwerte mit Komma werden deutsch gelesen.
 */
export function betragAus(v) {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'object') return betragAus(v.amount ?? v.betrag ?? v.value ?? v.current);
  if (typeof v === 'string') {
    const t = v.trim().replace(/\s/g, '');
    const n = t.includes(',') ? Number(t.replace(/\./g, '').replace(',', '.')) : Number(t);
    return Number.isFinite(n) ? n : 0;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

const listeAus = (v) => (Array.isArray(v) ? v : []);

/** ADDITIV 04.08.2026: Kommentar-Freitext einer EP2-Position (Body-Key `comment`). */
const kommentarAus = (v) =>
  v && typeof v === 'object' && typeof v.comment === 'string' ? v.comment : '';

const gefuellt = (v) => v !== undefined && v !== null && String(v).trim() !== '';

/** Datum auf YYYY-MM-DD ('' wenn unbrauchbar) — wie isoTag in zinsAnalyse.js. */
export function isoTag(wert) {
  if (!wert) return '';
  const d = new Date(wert);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

const monatVon = (iso) =>
  String(iso ?? '')
    .slice(0, 10)
    .slice(0, 7);

/** Name normalisieren (klein, ohne Umlaute/Rechtsformzusätze) — SEKUNDÄRSIGNAL. */
export function namensKern(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/\b(ag|eg|gmbh|kg|se|bank|direkt|deutschland)\b/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

/* ═══════════════════════════════════════════════════════════════════════════
   Dedupe — Port von gleichesDarlehen() (zinsAnalyse.js Z. 561–589)
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Sind zwei erfasste Positionen dieselbe Position?
 *
 * Signale: Termin (monatsgenau, Zinsbindungs- bzw. Laufzeitende), Betrag
 * (Restschuld sonst Ursprungsbetrag; Toleranz ±1 % bzw. ±500 €), Rate (±5 €),
 * Sollzins (±0,05 pp). Jedes vorhandene UND abweichende Signal trennt sofort.
 * Für einen Treffer braucht es ≥ 2 übereinstimmende Signale; steht nur EIN
 * Zahlensignal zur Verfügung, zählt ein übereinstimmender Gläubigername als
 * zweites (sekundär — allein nie ausreichend).
 *
 * Grenzfall wie im Server-Original: zwei echte Zwillingspositionen mit
 * identischen Zahlen und Terminen fallen zusammen — dokumentierter Kompromiss.
 */
export function gleichePosition(a, b) {
  const zbA = monatVon(a?.zinsbindungBis);
  const zbB = monatVon(b?.zinsbindungBis);
  const ltA = monatVon(a?.laufzeitende);
  const ltB = monatVon(b?.laufzeitende);
  let termin = null;
  if (zbA && zbB) termin = zbA === zbB;
  else if (ltA && ltB) termin = ltA === ltB;
  if (termin === false) return false;

  const betragA = betragAus(a?.restschuld ?? a?.restschuldAktuell) || betragAus(a?.darlehensbetrag);
  const betragB = betragAus(b?.restschuld ?? b?.restschuldAktuell) || betragAus(b?.darlehensbetrag);
  const betragNah =
    betragA > 0 && betragB > 0
      ? Math.abs(betragA - betragB) <= Math.max(500, 0.01 * Math.max(betragA, betragB))
      : null;
  if (betragNah === false) return false;

  const rateA = betragAus(a?.rate);
  const rateB = betragAus(b?.rate);
  const rateNah = rateA > 0 && rateB > 0 ? Math.abs(rateA - rateB) <= 5 : null;
  if (rateNah === false) return false;

  const zinsA = betragAus(a?.sollzins);
  const zinsB = betragAus(b?.sollzins);
  const zinsNah = zinsA > 0 && zinsB > 0 ? Math.abs(zinsA - zinsB) <= 0.051 : null;
  if (zinsNah === false) return false;

  const positive = [termin, betragNah, rateNah, zinsNah].filter((s) => s === true).length;
  if (positive >= 2) return true;

  // Sekundärsignal: nur wenn genau ein Zahlensignal trägt.
  if (positive === 1) {
    const nA = namensKern(a?.glaeubiger ?? a?.geber ?? a?.gesellschaft ?? a?.bank);
    const nB = namensKern(b?.glaeubiger ?? b?.geber ?? b?.gesellschaft ?? b?.bank);
    if (gleicherNamensKern(nA, nB)) return true;
  }
  return false;
}

/**
 * Namensvergleich für das SEKUNDÄRSIGNAL: identisch oder Präfix (ab 3 Zeichen).
 * Belegter Grund: dieselbe Bank steht in beiden Welten unterschiedlich lang —
 * „ING" vs. „ING-DiBa AG", „LBS Süd" vs. „LBS". Weil dieses Signal nur ZUSAMMEN
 * mit einem übereinstimmenden Zahlensignal zählt, ist die Präfix-Toleranz
 * unkritisch; allein führt der Name nie zu einem Merge.
 */
export function gleicherNamensKern(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length < 3 || b.length < 3) return false;

  return a.startsWith(b) || b.startsWith(a);
}

/**
 * Grundschulden: kein Termin, keine Rate — hier tragen Objektbezug und Betrag.
 * Beides muss stimmen (2 Signale), der Gläubiger ist auch hier sekundär.
 */
export function gleicheGrundschuld(a, b) {
  const idA = a?.immoId === undefined || a?.immoId === null ? '' : String(a.immoId);
  const idB = b?.immoId === undefined || b?.immoId === null ? '' : String(b.immoId);
  if (idA && idB && idA !== idB) return false;
  const bA = betragAus(a?.betrag);
  const bB = betragAus(b?.betrag);
  if (!(bA > 0) || !(bB > 0)) return false;
  const nah = Math.abs(bA - bB) <= Math.max(500, 0.01 * Math.max(bA, bB));
  if (!nah) return false;
  return !!(idA && idB && idA === idB);
}

/**
 * VEREINIGUNG: Pro-Positionen bleiben führend und schreibbar, Klassik-Positionen
 * kommen zusätzlich dazu — Dubletten fallen weg und werden am Pro-Eintrag als
 * `auchKlassik` vermerkt (damit die UI „auch in Klassik erfasst" zeigen kann).
 *
 * @param {Array} pro      Pro-Liste (proAnalyse.*) — Reihenfolge/Index bleibt
 * @param {Array} klassik  normalisierte Klassik-Positionen
 * @param {(a,b)=>boolean} [vergleich]
 * @returns {{liste:Array, dubletten:number}}
 */
export function vereinigePositionen(pro, klassik, vergleich = gleichePosition) {
  const proListe = listeAus(pro).map((eintrag, index) => ({
    ...eintrag,
    herkunft: eintrag?.herkunft ?? HERKUNFT_PRO,
    proIndex: index
  }));
  const raus = [...proListe];
  let dubletten = 0;
  listeAus(klassik).forEach((k) => {
    const treffer = raus.find((p) => p.herkunft !== HERKUNFT_KLASSIK && vergleich(p, k));
    if (treffer) {
      dubletten += 1;
      treffer.auchKlassik = true;
      treffer.klassikPfad = treffer.klassikPfad ?? k.klassikPfad;
      treffer.klassikBlock = treffer.klassikBlock ?? k.klassikBlock;
      // Lücken der Pro-Position aus der Klassik-Erfassung füllen (nie überschreiben).
      ['glaeubiger', 'rate', 'restschuld', 'laufzeitende', 'zinsbindungBis', 'sollzins'].forEach(
        (feld) => {
          if (!gefuellt(treffer[feld]) && gefuellt(k[feld])) treffer[feld] = k[feld];
        }
      );
      return;
    }
    raus.push({ ...k, herkunft: HERKUNFT_KLASSIK });
  });
  return { liste: raus, dubletten };
}

/** Nur die Positionen einer Herkunft. */
export const nurHerkunft = (liste, herkunft) =>
  listeAus(liste).filter((p) => (p?.herkunft ?? HERKUNFT_PRO) === herkunft);

/* ═══════════════════════════════════════════════════════════════════════════
   Klassik-Positionen der Vermögensbilanz lesen
   ═══════════════════════════════════════════════════════════════════════════ */

const basis = (schluessel, index) => ({
  herkunft: HERKUNFT_KLASSIK,
  klassikBlock: KLASSIK_BLOCK_LABEL[schluessel],
  klassikPfad:
    index === undefined ? KLASSIK_PFAD[schluessel] : `${KLASSIK_PFAD[schluessel]}.${index}`,
  // Klassik-Positionen werden in der Pro-Bilanz NICHT editiert (Formik-Pipeline,
  // _id-Abgleich gegen importData) — die Pro-Ansicht zeigt sie schreibgeschützt.
  nurLesen: true
});

/**
 * Alle Klassik-Positionen eines Falls, abgebildet auf die Feldnamen der
 * Pro-Rechenschicht (bilanzRechnenVoll.js).
 *
 * @param {object} daten applicantData
 */
export function leseKlassikBilanz(daten) {
  const g = (pfad) => liesPfadRoh(daten, pfad);

  // ── AKTIVA ───────────────────────────────────────────────────────────────
  const bankRoh = g(KLASSIK_PFAD.bank);
  const bankKonten = [];
  if (bankRoh && betragAus(bankRoh.creditBalance) !== 0) {
    bankKonten.push({
      ...basis('bank'),
      art: 'Bank- und Sparguthaben',
      bank: 'aus Bestandserfassung',
      saldo: betragAus(bankRoh.creditBalance),
      zinsertragJahr: betragAus(bankRoh.intIncomeYearly)
    });
  }

  const depotRoh = g(KLASSIK_PFAD.depot);
  const sparplanRoh = g(KLASSIK_PFAD.sparplan);
  const depotVermoegen = [];
  if (depotRoh && betragAus(depotRoh.depositValue) !== 0) {
    depotVermoegen.push({
      ...basis('depot'),
      bank: 'Wertpapiere / Aktien',
      marktwert: betragAus(depotRoh.depositValue),
      dividende: betragAus(depotRoh.dividends)
    });
  }
  if (sparplanRoh && betragAus(sparplanRoh.currentValue) !== 0) {
    depotVermoegen.push({
      ...basis('sparplan'),
      bank: 'Sparpläne',
      marktwert: betragAus(sparplanRoh.currentValue),
      sparrate: betragAus(sparplanRoh.amountMonthly)
    });
  }

  const bausparVertraege = listeAus(g(KLASSIK_PFAD.bauspar))
    .map((b, i) => ({
      ...basis('bauspar', i),
      gesellschaft: b?.savingsBank ?? 'Bausparvertrag',
      vnr: b?.contractNumber ?? '',
      summe: betragAus(b?.buildingSavingsSum),
      stand: betragAus(b?.savedAmount),
      beitrag: betragAus(b?.contributionMonthly),
      beginn: isoTag(b?.startOfContract),
      zuteilung: isoTag(b?.allocationDate)
    }))
    .filter((b) => b.stand !== 0 || b.beitrag !== 0 || b.summe !== 0);

  const lvVertraege = listeAus(g(KLASSIK_PFAD.lv))
    .map((v, i) => {
      const d = v?.detailsIfAdditionalSafety ?? {};
      return {
        ...basis('lv', i),
        gv: d?.insuranceCompany ?? 'Lebens-/Rentenversicherung',
        art: d?.typeOfInsurance ?? '',
        vnr: d?.contractNumber ?? '',
        rkw: betragAus(v?.repuchaseValue),
        beitrag: betragAus(v?.premiumMonthly),
        versSumme: betragAus(d?.sumInsured),
        ablaufdatum: isoTag(d?.endOfContract)
      };
    })
    .filter((v) => v.rkw !== 0 || v.beitrag !== 0);

  const andereRoh = g(KLASSIK_PFAD.andereAktiva);
  const sachwertVermoegen = [];
  if (andereRoh && betragAus(andereRoh.currentValue) !== 0) {
    sachwertVermoegen.push({
      ...basis('andereAktiva'),
      kat: 'sonstiges',
      bezeichnung: 'Andere Vermögenswerte',
      marktwert: betragAus(andereRoh.currentValue),
      kommentar: kommentarAus(andereRoh)
    });
  }

  // ── VERBINDLICHKEITEN ────────────────────────────────────────────────────
  const verbAus = (v, schluessel, index, typ) => ({
    ...basis(schluessel, index),
    typ,
    glaeubiger: v?.creditor ?? '',
    restschuld: betragAus(v?.residualDebt),
    rate: betragAus(v?.rateMonthly),
    intervall: 'monatlich',
    laufzeitende: isoTag(v?.endOfTerm),
    kommentar: kommentarAus(v)
  });
  const verbindlichkeiten = [
    ...listeAus(g(KLASSIK_PFAD.ratenkredite)).map((v, i) => verbAus(v, 'ratenkredite', i, 'rk')),
    ...listeAus(g(KLASSIK_PFAD.privatkredite)).map((v, i) => verbAus(v, 'privatkredite', i, 'pk'))
  ];
  const andereVerb = g(KLASSIK_PFAD.andereVerbindlichkeiten);
  if (andereVerb && (betragAus(andereVerb.residualDebt) || betragAus(andereVerb.rateMonthly))) {
    verbindlichkeiten.push(verbAus(andereVerb, 'andereVerbindlichkeiten', undefined, 'av'));
  }
  const verbLeerRaus = verbindlichkeiten.filter((v) => v.restschuld !== 0 || v.rate !== 0);

  // ── EINNAHMEN ────────────────────────────────────────────────────────────
  const nebenbeschaeftigungen = listeAus(g(KLASSIK_PFAD.nebeneinkuenfte))
    .map((n, i) => ({
      ...basis('nebeneinkuenfte', i),
      bezeichnung: 'Nebenbeschäftigung (Bestandserfassung)',
      art: 'sonstiges',
      betrag: betragAus(n?.amountMonthly),
      // Klassik kennt keinen Bankabschlag — der erfasste Betrag gilt als
      // anrechenbar (Pro-Positionen rechnen weiter mit `anrechenbar`).
      anrechenbar: betragAus(n?.amountMonthly),
      beginn: isoTag(n?.startOfActivity)
    }))
    .filter((n) => n.betrag !== 0);

  const einnahmen = [
    ['zusatzrente', 'Dauerhafte Zusatzrente', betragAus(g(KLASSIK_PFAD.zusatzrente))],
    ['ehegattenunterhalt', 'Ehegattenunterhalt', betragAus(g(KLASSIK_PFAD.ehegattenunterhalt))],
    ['variablesEinkommen', 'Variables Einkommen', betragAus(g(KLASSIK_PFAD.variablesEinkommen))],
    ['andereEinnahmen', 'Andere Einnahmen', betragAus(g(KLASSIK_PFAD.andereEinnahmen))]
  ]
    .filter(([, , betrag]) => betrag !== 0)
    .map(([schluessel, label, betrag]) => ({
      ...basis(schluessel),
      schluessel,
      label,
      betrag,
      kommentar: kommentarAus(g(KLASSIK_PFAD[schluessel]))
    }));

  // ── AUSGABEN ─────────────────────────────────────────────────────────────
  const mietRoh = g(KLASSIK_PFAD.mietausgaben);
  const mietausgaben = mietRoh
    ? {
        ...basis('mietausgaben'),
        betrag: betragAus(mietRoh.amountMonthly),
        // „Entfallen mit Finanzierung" — Klassik-Karte zeigt Yes/No. Die Ausgabe
        // besteht HEUTE weiter und zählt im Cashflow; das Kennzeichen wird für
        // die Anzeige/Vorschau durchgereicht, nicht heimlich abgezogen.
        entfaelltMitFinanzierung: !!mietRoh.withFinancing
      }
    : null;

  const pkvRoh = betragAus(g(KLASSIK_PFAD.pkv));
  const pkv = pkvRoh !== 0 ? { ...basis('pkv'), betrag: pkvRoh } : null;

  // Unterhaltsverpflichtungen sind in der Klassik ein Array von ZAHLEN
  // (FinancialGroups.jsx Z. 1135: FormatNumber(item)).
  const unterhaltsverpflichtungen = listeAus(g(KLASSIK_PFAD.unterhalt))
    .map((u, i) => ({
      ...basis('unterhalt', i),
      art: 'unterhalt',
      empfaenger: typeof u === 'object' ? (u?.empfaenger ?? '') : '',
      betrag: betragAus(u)
    }))
    .filter((u) => u.betrag !== 0);

  const sonstVersRoh = betragAus(g(KLASSIK_PFAD.sonstigeVersicherungen));
  const sonstigeVersicherungen =
    sonstVersRoh !== 0
      ? [
          {
            ...basis('sonstigeVersicherungen'),
            sparte: 'sonstiges',
            gesellschaft: 'Andere Versicherungsausgaben',
            betrag: sonstVersRoh,
            kommentar: kommentarAus(g(KLASSIK_PFAD.sonstigeVersicherungen))
          }
        ]
      : [];

  const andereAusgRoh = betragAus(g(KLASSIK_PFAD.andereAusgaben));
  const andereAusgaben =
    andereAusgRoh !== 0
      ? [
          {
            ...basis('andereAusgaben'),
            bezeichnung: 'Andere Ausgaben',
            betrag: andereAusgRoh,
            kommentar: kommentarAus(g(KLASSIK_PFAD.andereAusgaben))
          }
        ]
      : [];

  return {
    bankKonten,
    depotVermoegen,
    bausparVertraege,
    lvVertraege,
    sachwertVermoegen,
    verbindlichkeiten: verbLeerRaus,
    nebenbeschaeftigungen,
    einnahmen,
    mietausgaben,
    pkv,
    unterhaltsverpflichtungen,
    sonstigeVersicherungen,
    andereAusgaben
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Objektbezug: Klassik-Darlehen und -Grundschulden je Bestandsimmobilie
   ═══════════════════════════════════════════════════════════════════════════ */

/** Gläubigername aus der EP2-Struktur (lender ist Objekt ODER String). */
export function klassikGeber(d) {
  const l = d?.lender;
  if (typeof l === 'string') return l;
  return String(l?.name ?? l?.productProvider ?? d?.productProvider ?? '').trim();
}

/** Monatsabstand heute → iso (nie negativ), wie monthsBetween der Rechenschicht. */
function monateAbHeute(iso, heute) {
  if (!iso) return 0;
  const s = new Date(heute);
  const e = new Date(iso);
  if (Number.isNaN(e.getTime())) return 0;
  let m = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  if (e.getDate() < s.getDate()) m -= 1;
  return Math.max(0, m);
}

/**
 * Ein Klassik-Darlehen einer Bestandsimmobilie auf die Pro-Darlehensform
 * abbilden (Port von normalisiereKlassikDarlehen, zinsAnalyse.js Z. 415).
 *
 * Die Klassik kennt keinen Zinsbindungs-BEGINN, nur die Endtermine. Damit
 * analysiereDarlehen() rechnen kann, wird ein Ersatzdarlehen „ab heute"
 * gebildet: Start = heute, Betrag = aktuelle Restschuld, Zinsbindung/Laufzeit =
 * Restmonate bis zu den erfassten Endterminen. Die ECHTEN Endtermine bleiben
 * unverändert erhalten.
 */
export function klassikDarlehenAlsPro(d, index, objektIndex, immoId, heuteIso) {
  const heute = heuteIso ?? new Date().toISOString().slice(0, 10);
  const zinsbindungBis = isoTag(d?.interestRateFixedUntil);
  const laufzeitende = isoTag(d?.endOfTerm);
  const restschuld = betragAus(d?.residualDebt?.current) || betragAus(d?.loanAmount);
  const monateZb = monateAbHeute(zinsbindungBis, heute);
  const monateEnde = monateAbHeute(laufzeitende, heute);
  const gsArt =
    String(d?.primaryDebtType ?? '') === 'BRIEF_GRUNDSCHULD'
      ? 'brief'
      : String(d?.primaryDebtType ?? '') === 'BUCH_GRUNDSCHULD'
        ? 'buch'
        : '';

  return {
    id: `klassik-darl-${objektIndex}-${index}`,
    herkunft: HERKUNFT_KLASSIK,
    klassikBlock: KLASSIK_BLOCK_LABEL.bestand,
    klassikPfad: `${KLASSIK_PFAD.bestand}.${objektIndex}.loanListCapture.loanList.${index}`,
    nurLesen: true,
    immoId,
    objektTyp: 'bestand',
    objektIndex,
    art: String(d?.['@type'] ?? d?.type ?? 'Immobiliendarlehen'),
    geber: klassikGeber(d),
    darlehensbetrag: betragAus(d?.loanAmount) || restschuld,
    sollzins: betragAus(d?.targetInterest),
    rate: betragAus(d?.monthlyRate),
    restschuldAktuell: restschuld,
    restschuldAbloese: betragAus(d?.residualDebt?.forTheReplacementDate),
    zinsbindungBis,
    laufzeitende,
    // Ersatzgrößen für analysiereDarlehen() — als Annahme gekennzeichnet.
    bindStart: heute,
    zinsbindungJahre: monateZb > 0 ? Math.round((monateZb / 12) * 100) / 100 : undefined,
    laufzeitJahre: monateEnde > 0 ? Math.round((monateEnde / 12) * 100) / 100 : undefined,
    abHeuteGerechnet: true,
    kontonummer: d?.loanAccountNumber ?? '',
    grundschuldBetrag: betragAus(d?.mortgage),
    grundschuldArt: gsArt
  };
}

/** Alle Klassik-Darlehen EINER Bestandsimmobilie (leere Erfassungszeilen raus). */
export function klassikObjektDarlehen(daten, objektIndex, immoId, heuteIso) {
  const liste = liesPfadRoh(
    daten,
    `${KLASSIK_PFAD.bestand}.${objektIndex}.loanListCapture.loanList`
  );
  return listeAus(liste)
    .map((d, i) => klassikDarlehenAlsPro(d, i, objektIndex, immoId, heuteIso))
    .filter(
      (d) => d.restschuldAktuell > 0 || d.darlehensbetrag > 0 || d.zinsbindungBis || d.laufzeitende
    );
}

/**
 * Grundschuld-Eintrag aus einem Klassik-Darlehen ableiten: das Klassik-Darlehen
 * trägt Grundschuldbetrag (`mortgage`) und Grundschuldart (`primaryDebtType`).
 * Der dingliche Zins ist in der Klassik nicht erfasst — es gilt derselbe
 * formelle Ansatz wie bei neu angelegten Pro-Grundschulden (GS_ZINS_ANNAHME),
 * gekennzeichnet über `zinsAngenommen`.
 */
export function grundschuldAusKlassikDarlehen(d) {
  const betrag = betragAus(d?.grundschuldBetrag);
  if (!(betrag > 0)) return null;
  return {
    id: `klassik-gs-${d.objektIndex}-${String(d.id).split('-').pop()}`,
    herkunft: HERKUNFT_KLASSIK,
    klassikBlock: KLASSIK_BLOCK_LABEL.bestand,
    klassikPfad: d.klassikPfad,
    nurLesen: true,
    immoId: d.immoId,
    betrag,
    typ: d.grundschuldArt || 'buch',
    glaeubigerName: d.geber,
    zins: GS_ZINS_ANNAHME,
    zinsAngenommen: true,
    szTyp: 'eng',
    szVorhanden: true,
    par800: false,
    ausDarlehen: d.id
  };
}

/**
 * Alle aus den Klassik-Darlehen eines Objekts abgeleiteten Grundschulden —
 * jede Grundschuld EINMAL.
 *
 * Martin 30.09.2026 (Fall 102398, Ludwigstr. 40): „für alle kleinen
 * förderdarlehen wurde hier die Grundschuld über die 594400 erfasst […] die
 * Grundschulden werden so doppelt gezählt". Eine Grundschuld sichert mehrere
 * Darlehen gemeinsam (§ 1191 BGB, Zweckerklärung); steht derselbe Betrag
 * desselben Gläubigers an mehreren Zeilen eines Objekts, ist das EINE
 * Grundschuld. Die Zeilen landen in `ausDarlehenListe`
 * (Zuordnungslogik: grundschuldZuordnung.js).
 */
export function klassikObjektGrundschulden(klassikDarlehen) {
  const geberKey = (s) =>
    String(s ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9äöüß]/g, '');
  const raus = [];
  listeAus(klassikDarlehen)
    .map((d) => grundschuldAusKlassikDarlehen(d))
    .filter(Boolean)
    .forEach((g) => {
      const gk = geberKey(g.glaeubigerName);
      const gleich = raus.find((x) => {
        const xk = geberKey(x.glaeubigerName);
        return (
          String(x.immoId ?? '') === String(g.immoId ?? '') &&
          Math.abs(x.betrag - g.betrag) <= Math.max(500, 0.01 * Math.max(x.betrag, g.betrag)) &&
          (!xk || !gk || xk === gk)
        );
      });
      if (gleich) {
        gleich.ausDarlehenListe.push(g.ausDarlehen);
        gleich.anzahlDarlehen += 1;
      } else {
        raus.push({ ...g, ausDarlehenListe: [g.ausDarlehen], anzahlDarlehen: 1 });
      }
    });

  return raus;
}

/**
 * Klassik-Kerndaten einer Bestandsimmobilie für den Objektkopf
 * (Marktwert · Wohnfläche · Nutzung · Miete) — Pfade wie in
 * services/selbstauskunftKlassik.js Z. 758–765.
 */
export const NUTZUNGSART_LABEL = {
  EIGENGENUTZT: 'Eigengenutzt',
  VERMIETET: 'Vermietet',
  TEILVERMIETET: 'Teilvermietet'
};

export function klassikObjektKern(daten, objektIndex) {
  const e = liesPfadRoh(daten, `${KLASSIK_PFAD.bestand}.${objektIndex}`);
  if (!e) return null;
  const reside = e?.immobilie?.typ?.building?.use?.reside;
  const nutzungRoh = reside?.typeOfUse?.['@type'] ?? '';
  return {
    klassikPfad: `${KLASSIK_PFAD.bestand}.${objektIndex}`,
    marktwert: betragAus(e?.marketValue ?? e?.immobilie?.marketValue),
    wohnflaeche: betragAus(reside?.totalArea),
    nutzung: NUTZUNGSART_LABEL[nutzungRoh] ?? nutzungRoh,
    mieteinnahmen: betragAus(reside?.typeOfUse?.rentalIncomeNetColdMonthly),
    vermieteteFlaeche: betragAus(reside?.typeOfUse?.rentedSpace),
    darlehenAnzahl: listeAus(e?.loanListCapture?.loanList).length
  };
}
