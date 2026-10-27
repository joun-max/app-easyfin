// ─────────────────────────────────────────────────────────────────────────────
// selbststaendigenNetto — Rechenkern des Nettoeinkommen-Kalkulators für
// Selbständige, Freiberufler und Unternehmer (Ableitung aus der Bilanz-/
// Ertragslage statt aus Lohnabrechnungen).
//
// WARUM: nkBerechnen (einkommenRechnen.js) rechnet ausschließlich über
// Lohnzettel (grundgehaltNetto je Monat). Für 'selbststaendig'/'freiberufler'
// steht deshalb in KEIN_KALKULATOR — der Einkommen-Block zeigte bisher nur
// „Kalkulator nicht anwendbar". Dieser Kern schließt die Lücke: er leitet das
// anrechenbare Netto aus Gewinn (Steuerbescheid/EÜR/Jahresabschluss), BWA und
// den bankübliche Korrekturen ab.
//
// REINE FUNKTIONEN, KEINE IMPORTE — damit scripts/selbststaendigenNettoAssertions.mjs
// die Datei unverändert laden kann.
//
// Rechenweg (bankübliche Näherung, siehe HINWEIS_BANKUEBLICH):
//   1. je Jahr: bereinigterGewinn = Gewinn + AfA × AfA-Anteil (nicht zahlungswirksam)
//   2. gewichteter Ø: Vorjahr 3 · Vorvorjahr 2 · laufendes Jahr 1
//      Kappung auf das Vorjahr, wenn die Ertragslage fällt (Vorjahr < Vorvorjahr)
//   3. Anteil des AT über die Beteiligungsquote (nur Mehrpersonen-Rechtsformen)
//   4a. transparente Rechtsform: − ESt/Soli (§ 32a EStG) − GewSt − KV/PV − AV
//   4b. Kapitalgesellschaft: GF-Gehalt (netto) + anteilige Ausschüttung
//       nach Abgeltungsteuer − KV/PV − AV
//   5. Sicherheitsabschlag 10–25 % (Default 15 %)
//   6. Historien-Staffel der Banken (< 24 Mon. 0 % · < 36 Mon. 50 %) und
//      1-Auftraggeber-Risiko → anrechenbares Monatsnetto
//
// SCHRITTE 1–6 SIND PARAMETRIERBAR: `eingabe.bankLogik` überschreibt Gewichte,
// AfA-Anteil, Abschlag, AV-Pauschale, Historien-Staffel und 1-Auftraggeber-
// Faktor mit der Kalkulationslogik einer konkreten Bank (Auswahl im Widget,
// gepflegt als BankRegel »Ansatz Einnahmen aus selbständiger Tätigkeit«).
// Ohne dieses Feld ist das Ergebnis unverändert (wendeBankLogikAn).
// ─────────────────────────────────────────────────────────────────────────────

// jur. Freigabe offen
export const HINWEIS_BANKUEBLICH =
  'Bankübliche Näherung — maßgeblich ist die Einkommensermittlung der Bank.';

// ── Steuersätze ─────────────────────────────────────────────────────────────
// Identisch zu STEUER.ausschuett / STEUER.thesGmbH in moduleNativ/easytax/engine.js;
// hier bewusst lokal, damit der Kern importfrei bleibt.
export const KAPESt_SOLI = 0.26375; // Abgeltungsteuer 25 % + SolZ 5,5 %
export const KST_SOLI = 0.15825; // Körperschaftsteuer 15 % + SolZ 5,5 %

// § 32a EStG, Veranlagungszeitraum 2025 (Grundfreibetrag 12.096 €).
export const GRUNDFREIBETRAG = 12096;
// SolzG § 3: Freigrenze auf die tarifliche ESt, Milderungszone 11,9 %.
export const SOLI_SATZ = 0.055;
export const SOLI_MILDERUNG = 0.119;
export const SOLI_FREIGRENZE = 19950; // Einzelveranlagung 2025 (Splitting: × 2)

// Gewichte des gewichteten Durchschnitts.
export const GEWICHT = { vorjahr: 3, vorvorjahr: 2, laufend: 1 };

// Sicherheitsabschlag.
export const ABSCHLAG_DEFAULT = 15;
export const ABSCHLAG_MIN = 10;
export const ABSCHLAG_MAX = 25;

// AfA-Anteil, der als zahlungswirksam anerkannt wird (Rest bleibt Reinvestition).
export const AFA_ANTEIL_DEFAULT = 50;

// Altersvorsorge-Pauschale: EP2-Bankregel „Ansatz nach Abzug von privater
// Krankenversicherung und pauschal 10 % Altersvorsorge" (Quelle: EP2-
// Finanzierungskriterien, Memory ep2-finanzierungskriterien-extraktion).
export const AV_PAUSCHALE_PROZENT = 10;

// Historien-Staffel — 1:1 aus getNebenbeschAnrechenbar('selbststaendig_neben')
// in einkommenRechnen.js (Original easybaufi-workflow.html). Der dortige
// 80-%-Ansatz („Sicherheitsabschlag bei Selbständigen") wird hier vom frei
// wählbaren Sicherheitsabschlag übernommen und deshalb als 100 % geführt.
export const HISTORIE_MIN_MONATE = 24;
export const HISTORIE_VOLL_MONATE = 36;
export const EIN_AUFTRAGGEBER_FAKTOR = 0.5;

// ── Bankspezifische Kalkulationslogik ───────────────────────────────────────
// Martins Auftrag: „die Ausweisung des Nettos sollte per dropdown nach der
// jeweiligen bankkalkulationslogik auswählbar sein."
// Eine gepflegte BankRegel (kriterium »Ansatz Einnahmen aus selbständiger
// Tätigkeit«, regelKlasse 'annahme', Parser in
// src/moduleNativ/antragsturbo/selbstNettoLogik.js) liefert die Parameter über
// `eingabe.bankLogik`. OHNE bankLogik bleibt es EXAKT bei der banküblichen
// Näherung dieses Moduls — bewiesen in scripts/bankLogikAssertions.mjs.
//
// Die Bankvorgabe schlägt dabei auch die Nutzerwerte für Sicherheitsabschlag und
// AfA-Anteil: wer die Logik einer Bank wählt, will deren Rechnung, nicht die
// eigene. Deshalb gilt für Bankwerte die WEITERE Spanne 0–50 % Abschlag (die
// Modul-Spanne 10–25 % ist eine Empfehlung für die manuelle Einstellung, keine
// Bankvorschrift — es gibt Banken ohne jeden Abschlag).
export const BANK_ABSCHLAG_MIN = 0;
export const BANK_ABSCHLAG_MAX = 50;
export const BANK_AFA_MIN = 0;
export const BANK_AFA_MAX = 100;
/** Obergrenze der Historien-Parameter (50 Jahre) — schützt vor Tippfehlern. */
export const BANK_HISTORIE_MAX = 600;

export const monateSeitDatum = (datumISO) => {
  if (!datumISO) return null;
  const d = new Date(datumISO);
  if (Number.isNaN(d.getTime())) return null;

  return (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
};

/**
 * Anrechnungsfaktor aus Historie und Auftraggeberstruktur.
 * Ohne erfasste Historie bleibt der Faktor 1 (tolerantes Lesen) — die fehlende
 * Angabe wird als Warnung geführt, nicht als 0-Anrechnung.
 *
 * `minMonate` / `vollMonate` / `einAuftraggeberFaktor` sind optional und
 * stammen aus der gewählten Bank-Kalkulationslogik; fehlen sie, gelten die
 * Modulkonstanten (24 / 36 / 0,5).
 */
export function historienFaktor({
  monate,
  hauptauftraggeber,
  minMonate,
  vollMonate,
  einAuftraggeberFaktor
}) {
  const m = monate === null || monate === undefined ? null : Number(monate);
  const grenzeMin = Number.isFinite(Number(minMonate)) ? Number(minMonate) : HISTORIE_MIN_MONATE;
  const grenzeVoll = Number.isFinite(Number(vollMonate))
    ? Number(vollMonate)
    : HISTORIE_VOLL_MONATE;
  const agFaktor = Number.isFinite(Number(einAuftraggeberFaktor))
    ? Number(einAuftraggeberFaktor)
    : EIN_AUFTRAGGEBER_FAKTOR;
  let faktor = 1;
  let hinweis = 'Historie nicht erfasst — keine Kürzung angesetzt';

  if (m !== null && Number.isFinite(m)) {
    if (m < grenzeMin) {
      faktor = 0;
      hinweis = `0 % (nur ${Math.round(m)} Monate Historie, Banken verlangen ≥ ${grenzeMin})`;
    } else if (m < grenzeVoll) {
      faktor = 0.5;
      hinweis = `50 % (${Math.round(m)} Monate Historie, < ${grenzeVoll} Monate)`;
    } else {
      faktor = 1;
      hinweis = `100 % (${Math.round(m)} Monate Historie)`;
    }
  }

  const einer = !!hauptauftraggeber && !String(hauptauftraggeber).match(/[,;]|\bund\b|\b&\b/);
  if (einer) {
    faktor *= agFaktor;
    // Wortlaut bleibt für den Regelfall 0,5 unverändert („halbiert"); eine
    // abweichende Bankvorgabe wird als Faktor ausgeschrieben.
    hinweis +=
      agFaktor === 0.5
        ? ' · halbiert wegen 1-Auftraggeber-Risiko (§ 7 SGB IV)'
        : ` · Faktor ${agFaktor} wegen 1-Auftraggeber-Risiko (§ 7 SGB IV)`;
  }

  return { faktor, hinweis, einAuftraggeber: einer, monate: m };
}

// Rechtsform-Kategorien (Werte aus module/antragsteller-basis/firmaDaten.js).
// 'transparent'  → Gewinn ist Einkommen des Antragstellers (Einkommensteuer)
// 'kapital'      → Gewinn bleibt in der Gesellschaft; Einkommen = GF-Gehalt + Ausschüttung
export const RECHTSFORM_TRANSPARENT = ['frei', 'einzel', 'gbr', 'kg', 'gmbhco'];
export const RECHTSFORM_KAPITAL = ['ug', 'gmbh', 'ag'];
// Rechtsformen, bei denen die Beteiligungsquote den Gewinnanteil steuert.
export const RECHTSFORM_MEHRPERSONEN = ['gbr', 'kg', 'gmbhco'];

export function rechtsformKategorie(rechtsform) {
  const r = String(rechtsform || '').toLowerCase();
  if (RECHTSFORM_KAPITAL.includes(r)) return 'kapital';
  if (RECHTSFORM_TRANSPARENT.includes(r)) return 'transparent';

  return 'transparent'; // Default: Einzelunternehmer/Freiberufler
}

export const istKapitalgesellschaft = (rechtsform) => rechtsformKategorie(rechtsform) === 'kapital';

// ── Hilfen ──────────────────────────────────────────────────────────────────
const zahl = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);

  return Number.isFinite(n) ? n : null;
};
const zahl0 = (v) => zahl(v) ?? 0;
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export function begrenzeAbschlag(v, min = ABSCHLAG_MIN, max = ABSCHLAG_MAX) {
  const n = zahl(v);
  if (n === null) return ABSCHLAG_DEFAULT;

  return Math.min(max, Math.max(min, n));
}

/** Zahl innerhalb einer Spanne oder null (außerhalb = „nicht gepflegt"). */
function zahlIn(v, min, max) {
  const n = zahl(v);

  return n !== null && n >= min && n <= max ? n : null;
}

/**
 * Gewichte des gewichteten Durchschnitts — Bankvorgabe je Jahr, sonst GEWICHT.
 * Negative Werte und Unsinn fallen auf die Modulvorgabe zurück.
 */
function gewichteKanon(roh) {
  if (!roh || typeof roh !== 'object' || Array.isArray(roh)) return { ...GEWICHT };
  const nimm = (feld) => zahlIn(roh[feld], 0, Number.MAX_SAFE_INTEGER) ?? GEWICHT[feld];

  return {
    vorjahr: nimm('vorjahr'),
    vorvorjahr: nimm('vorvorjahr'),
    laufend: nimm('laufend')
  };
}

/**
 * Effektive Rechenparameter aus Modulvorgabe, Nutzereingabe und — falls gewählt
 * — der Kalkulationslogik einer Bank.
 *
 * Rangfolge:
 *   1. gepflegte Bankvorgabe (schlägt auch die Nutzerwerte für Abschlag/AfA)
 *   2. Nutzereingabe im Widget (afaAnteilProzent, abschlagProzent)
 *   3. Modulkonstanten (bankübliche Näherung)
 *
 * Tolerant: unplausible Bankwerte werden IGNORIERT (Rückfall auf Rangstufe 2/3),
 * nicht gekappt — eine halb gepflegte Regel darf keine stille Fantasiezahl
 * erzeugen. Die harte Bereichsprüfung sitzt beim Speichern
 * (moduleNativ/antragsturbo/selbstNettoLogik.js → pruefeSelbstNettoLogik).
 *
 * @param {object} eingabe Eingabe von berechneSelbststaendigenNetto
 * @param {object|null} [logik] überschreibt eingabe.bankLogik (optional)
 */
export function wendeBankLogikAn(eingabe = {}, logik) {
  const e = eingabe ?? {};
  const roh = logik === undefined ? e.bankLogik : logik;
  const l = roh && typeof roh === 'object' && !Array.isArray(roh) ? roh : null;

  const afaBank = l ? zahlIn(l.afaAnteilProzent, BANK_AFA_MIN, BANK_AFA_MAX) : null;
  const abschlagBank = l ? zahlIn(l.abschlagProzent, BANK_ABSCHLAG_MIN, BANK_ABSCHLAG_MAX) : null;
  const avBank = l ? zahlIn(l.avPauschaleProzent, 0, 100) : null;
  const histMin = l ? zahlIn(l.historieMinMonate, 0, BANK_HISTORIE_MAX) : null;
  const histVoll = l ? zahlIn(l.historieVollMonate, 0, BANK_HISTORIE_MAX) : null;
  const agFaktor = l ? zahlIn(l.einAuftraggeberFaktor, 0, 1) : null;

  return {
    aktiv: !!l,
    bankName: String(l?.bankName ?? '').trim(),
    bankId: String(l?.bankId ?? ''),
    regelId: String(l?.regelId ?? ''),
    stand: String(l?.stand ?? ''),
    gewichte: gewichteKanon(l?.gewichte),
    gewichteVorgabe: !!(l?.gewichte && typeof l.gewichte === 'object'),
    afaAnteilProzent: afaBank ?? zahl(e.afaAnteilProzent) ?? AFA_ANTEIL_DEFAULT,
    afaVorgabe: afaBank !== null,
    abschlagProzent: abschlagBank ?? begrenzeAbschlag(e.abschlagProzent),
    abschlagVorgabe: abschlagBank !== null,
    avPauschaleProzent: avBank ?? AV_PAUSCHALE_PROZENT,
    historieMinMonate: histMin ?? HISTORIE_MIN_MONATE,
    historieVollMonate: histVoll ?? HISTORIE_VOLL_MONATE,
    einAuftraggeberFaktor: agFaktor ?? EIN_AUFTRAGGEBER_FAKTOR
  };
}

/** Fußnote des Kalkulators — nennt die aktive Bank-Kalkulationslogik. */
export function hinweisMitLogik(bankName) {
  const name = String(bankName ?? '').trim();

  return name ? `${HINWEIS_BANKUEBLICH} Kalkulationslogik: ${name}.` : HINWEIS_BANKUEBLICH;
}

/**
 * Tarifliche Einkommensteuer nach § 32a Abs. 1 EStG (VZ 2025).
 * splitting = true → Splittingverfahren (§ 32a Abs. 5 EStG): 2 × ESt(zvE / 2).
 */
export function estTarif(zvE, splitting = false) {
  const x = Math.max(0, Math.floor(Number(zvE) || 0));
  if (splitting) return r2(2 * estTarif(x / 2, false));
  if (x <= GRUNDFREIBETRAG) return 0;
  if (x <= 17443) {
    const y = (x - GRUNDFREIBETRAG) / 10000;

    return r2((932.3 * y + 1400) * y);
  }
  if (x <= 68480) {
    const z = (x - 17443) / 10000;

    return r2((176.64 * z + 2397) * z + 1015.13);
  }
  if (x <= 277825) return r2(0.42 * x - 10911.92);

  return r2(0.45 * x - 19246.67);
}

/** Solidaritätszuschlag inkl. Milderungszone (§ 4 SolzG). */
export function soliZuschlag(est, splitting = false) {
  const e = Math.max(0, Number(est) || 0);
  const grenze = SOLI_FREIGRENZE * (splitting ? 2 : 1);
  if (e <= grenze) return 0;

  return r2(Math.min(SOLI_SATZ * e, SOLI_MILDERUNG * (e - grenze)));
}

/** ESt + Soli in einem Schritt. */
export function estUndSoli(zvE, splitting = false) {
  const est = estTarif(zvE, splitting);

  return { est, soli: soliZuschlag(est, splitting), summe: r2(est + soliZuschlag(est, splitting)) };
}

/**
 * Gewichteter Durchschnitt der Ertragslage.
 * Nur Jahre MIT Wert gehen ein; fehlende Jahre verschieben die Gewichte nicht,
 * sie fallen samt Gewicht heraus (Vorjahr bleibt damit immer das stärkste Jahr).
 * Fällt die Ertragslage (Vorjahr < Vorvorjahr), wird der Durchschnitt auf das
 * Vorjahr gekappt — Banken rechnen dann mit dem aktuellsten, schwächeren Jahr.
 *
 * `gewichte` ist optional (Bank-Kalkulationslogik); ohne Angabe gilt GEWICHT.
 */
export function gewichteterGewinn({ vorjahr, vorvorjahr, laufend, gewichte }) {
  const G = gewichteKanon(gewichte);
  const paare = [
    ['vorjahr', zahl(vorjahr), G.vorjahr],
    ['vorvorjahr', zahl(vorvorjahr), G.vorvorjahr],
    ['laufend', zahl(laufend), G.laufend]
  ].filter(([, wert]) => wert !== null);

  if (!paare.length) return { wert: 0, jahre: 0, gewichte: {}, gekappt: false };

  const summeGewicht = paare.reduce((s, [, , g]) => s + g, 0);
  // Alle Gewichte 0 (denkbare Bankvorgabe) → ungewichtetes Mittel statt NaN.
  const roh =
    summeGewicht > 0
      ? paare.reduce((s, [, w, g]) => s + w * g, 0) / summeGewicht
      : paare.reduce((s, [, w]) => s + w, 0) / paare.length;

  const vj = zahl(vorjahr);
  const vvj = zahl(vorvorjahr);
  const fallend = vj !== null && vvj !== null && vj < vvj;
  const wert = fallend ? Math.min(roh, vj) : roh;

  return {
    wert: r2(wert),
    roh: r2(roh),
    jahre: paare.length,
    gewichte: Object.fromEntries(paare.map(([k, , g]) => [k, g])),
    summeGewicht,
    gekappt: fallend && wert < roh,
    fallend
  };
}

/**
 * Anrechenbares Netto aus der Bilanz-/Ertragslage.
 *
 * Eingaben (alle optional und tolerant — fehlende Felder werden als „nicht
 * erfasst" behandelt, nicht als 0):
 *   rechtsform                Wert aus RECHTSFORM_OPTIONEN (firmaDaten.js)
 *   gewinnVorjahr/-Vorvorjahr €/Jahr aus Steuerbescheid, EÜR, Jahresabschluss
 *   gewinnLaufend             €/Jahr, aus der BWA hochgerechnet (vorläufig)
 *   afaVorjahr/-Vorvorjahr/-Laufend  €/Jahr Abschreibungen je Jahr
 *   afaAnteilProzent          Anteil der AfA, der als zahlungswirksam gilt (Default 50)
 *   einkommensteuer           €/Jahr ESt+Soli lt. Bescheid (überschreibt die Schätzung)
 *   splitting                 Zusammenveranlagung für die ESt-Schätzung
 *   gewerbesteuer             €/Jahr, falls im Gewinn noch nicht abgezogen
 *   kvpvMonat                 €/Monat KV/PV als Selbstzahler
 *   altersvorsorgeMonat       €/Monat Basis-/Rürup-/Versorgungswerk
 *   gfGehaltNettoMonat        €/Monat GF-Gehalt NETTO (Kapitalgesellschaft)
 *   ausschuettungJahr         €/Jahr Bruttoausschüttung der Gesellschaft (gesamt)
 *   ausschuettungAusGewinn    true → Ausschüttung aus Ø-Gewinn nach KSt ableiten
 *   beteiligungAtProzent      % Anteil des AT (fehlt tolerant → 100 %)
 *   abschlagProzent           Sicherheitsabschlag 10–25 (Default 15)
 *   altersvorsorgePauschal    true → 10 % des Gewinnanteils statt Monatsbetrag
 *   selbstSeit / monateHistorie  Historien-Staffel 24/36 Monate
 *   hauptauftraggeber         Freitext; nur ein Auftraggeber → Faktor 0,5
 *   bankLogik                 Kalkulationslogik der gewählten Bank (optional):
 *                             { bankName, gewichte:{vorjahr,vorvorjahr,laufend},
 *                               afaAnteilProzent, abschlagProzent,
 *                               avPauschaleProzent, historieMinMonate,
 *                               historieVollMonate, einAuftraggeberFaktor }
 *                             — ohne dieses Feld rechnet der Kern EXAKT wie
 *                             bisher (siehe wendeBankLogikAn).
 */
export function berechneSelbststaendigenNetto(eingabe = {}) {
  const e = eingabe ?? {};
  const kategorie = rechtsformKategorie(e.rechtsform);
  const kapital = kategorie === 'kapital';
  const rechtsform = String(e.rechtsform || '').toLowerCase();

  const logik = wendeBankLogikAn(e);
  const afaAnteil = logik.afaAnteilProzent / 100;
  const abschlag = logik.abschlagProzent;
  const warnungen = [];
  const herleitung = [];
  const zeile = (art, label, wert, hinweis) => herleitung.push({ art, label, wert, hinweis });

  // ── 1. Gewinne + AfA-Rückrechnung je Jahr ────────────────────────────────
  const jahre = [
    ['vorjahr', 'Gewinn Vorjahr', zahl(e.gewinnVorjahr), zahl(e.afaVorjahr)],
    ['vorvorjahr', 'Gewinn Vorvorjahr', zahl(e.gewinnVorvorjahr), zahl(e.afaVorvorjahr)],
    ['laufend', 'Vorläufiger Gewinn lfd. Jahr (BWA)', zahl(e.gewinnLaufend), zahl(e.afaLaufend)]
  ];
  const bereinigt = {};
  jahre.forEach(([k, , gewinn, afa]) => {
    bereinigt[k] = gewinn === null ? null : r2(gewinn + (afa ?? 0) * afaAnteil);
  });

  const gGewinn = gewichteterGewinn({
    vorjahr: zahl(e.gewinnVorjahr),
    vorvorjahr: zahl(e.gewinnVorvorjahr),
    laufend: zahl(e.gewinnLaufend),
    gewichte: logik.gewichte
  });
  const gBereinigt = gewichteterGewinn({
    vorjahr: bereinigt.vorjahr,
    vorvorjahr: bereinigt.vorvorjahr,
    laufend: bereinigt.laufend,
    gewichte: logik.gewichte
  });

  jahre.forEach(([, label, gewinn, afa]) => {
    if (gewinn === null) return;
    zeile(
      'plus',
      label,
      gewinn,
      afa
        ? `+ AfA ${Math.round(afa).toLocaleString('de-DE')} € × ${Math.round(afaAnteil * 100)} %`
        : undefined
    );
  });

  if (gGewinn.jahre === 0)
    warnungen.push('Kein Gewinn erfasst — Ergebnis ist noch nicht belastbar.');
  if (zahl(e.gewinnVorjahr) === null && gGewinn.jahre > 0)
    warnungen.push('Vorjahresgewinn fehlt — Banken verlangen das letzte abgeschlossene Jahr.');
  if (zahl(e.gewinnVorvorjahr) === null && gGewinn.jahre > 0)
    warnungen.push(
      'Vorvorjahr fehlt — der Durchschnitt stützt sich nur auf ein bzw. zwei Jahre (Banken fordern regelmäßig zwei bis drei).'
    );
  if (gGewinn.gekappt)
    warnungen.push(
      'Fallende Ertragslage — der Durchschnitt wurde auf das Vorjahr gekappt (konservative Bankpraxis).'
    );

  const afaSumme = jahre.reduce(
    (s, [, , gewinn, afa]) => (gewinn === null ? s : s + (afa ?? 0)),
    0
  );
  // Label EINMAL gebaut — Wortlaut identisch zur bisherigen Fassung, die
  // Gewichte kommen jetzt aus der aktiven Logik (Standard = 3 · 2 · 1).
  const gewichtLabel =
    `Ø Gewinn gewichtet (${gGewinn.jahre} Jahr${gGewinn.jahre === 1 ? '' : 'e'}, ` +
    `Vorjahr ${logik.gewichte.vorjahr}× · Vorvorjahr ${logik.gewichte.vorvorjahr}× · ` +
    `lfd. ${logik.gewichte.laufend}×)`;
  if (afaSumme > 0) zeile('zwischen', gewichtLabel, gGewinn.wert);
  zeile(
    'zwischen',
    afaSumme > 0
      ? `Ø bereinigt (+ AfA-Anteil ${Math.round(afaAnteil * 100)} % als nicht zahlungswirksam)`
      : gewichtLabel,
    gBereinigt.wert
  );

  // ── 2. Anteil des Antragstellers ─────────────────────────────────────────
  const quoteRoh = zahl(e.beteiligungAtProzent);
  const quoteRelevant = RECHTSFORM_MEHRPERSONEN.includes(rechtsform) || kapital;
  if (quoteRelevant && quoteRoh === null)
    warnungen.push('Beteiligungsquote nicht erfasst — es wird mit 100 % gerechnet.');
  const quote = quoteRelevant && quoteRoh !== null ? Math.max(0, Math.min(100, quoteRoh)) / 100 : 1;

  const gewinnAnteil = r2(gGewinn.wert * (kapital ? 1 : quote));
  const bereinigtAnteil = r2(gBereinigt.wert * (kapital ? 1 : quote));
  if (!kapital && quote !== 1)
    zeile(
      'zwischen',
      `Gewinnanteil des Antragstellers (${Math.round(quote * 100)} %)`,
      bereinigtAnteil
    );

  // ── 3. Abzüge und Regime ─────────────────────────────────────────────────
  const kvpvJahr = r2(zahl0(e.kvpvMonat) * 12);
  // Pauschale nur bei transparenten Rechtsformen — dort ist der Gewinnanteil die
  // Bezugsgröße der EP2-Regel. Bei Kapitalgesellschaften zählt das GF-Gehalt,
  // dessen Vorsorgeanteil bereits im Netto steckt.
  const avPauschal = !!e.altersvorsorgePauschal && !kapital;
  const avJahr = avPauschal
    ? r2(Math.max(0, bereinigtAnteil) * (logik.avPauschaleProzent / 100))
    : r2(zahl0(e.altersvorsorgeMonat) * 12);
  const vorsorgeJahr = r2(kvpvJahr + avJahr);

  let nettoJahr = 0;
  let steuer = { est: 0, soli: 0, summe: 0 };
  let steuerBasis = 0;
  let steuerQuelle = 'schaetzung';
  let ausschuettungBrutto = 0;
  let ausschuettungAnteil = 0;
  let ausschuettungNetto = 0;
  let gfNettoJahr = 0;
  const gewSt = r2(zahl0(e.gewerbesteuer));

  if (kapital) {
    gfNettoJahr = r2(zahl0(e.gfGehaltNettoMonat) * 12);
    if (gfNettoJahr > 0)
      zeile(
        'plus',
        'Geschäftsführergehalt (netto × 12)',
        gfNettoJahr,
        'aus dem Angestellten-Kalkulator'
      );
    else
      warnungen.push(
        'Kein GF-Gehalt erfasst — bei Kapitalgesellschaften ist das Geschäftsführergehalt der tragende Einkommensteil.'
      );

    const ausschEingabe = zahl(e.ausschuettungJahr);
    if (ausschEingabe !== null) {
      ausschuettungBrutto = ausschEingabe;
    } else if (e.ausschuettungAusGewinn) {
      ausschuettungBrutto = r2(gGewinn.wert * (1 - KST_SOLI));
      zeile(
        'zwischen',
        `Ausschüttungsfähiger Gewinn nach KSt + SolZ (${(KST_SOLI * 100).toFixed(3)} %)`,
        ausschuettungBrutto
      );
    }
    ausschuettungAnteil = r2(ausschuettungBrutto * quote);
    ausschuettungNetto = r2(ausschuettungAnteil * (1 - KAPESt_SOLI));
    if (ausschuettungBrutto > 0) {
      zeile(
        'plus',
        `Ausschüttung anteilig (${Math.round(quote * 100)} % von ${Math.round(ausschuettungBrutto).toLocaleString('de-DE')} €)`,
        ausschuettungAnteil
      );
      zeile(
        'minus',
        `Abgeltungsteuer + SolZ (${(KAPESt_SOLI * 100).toFixed(3)} %)`,
        -r2(ausschuettungAnteil - ausschuettungNetto)
      );
    }
    if (kvpvJahr > 0) zeile('minus', 'Kranken-/Pflegeversicherung (Selbstzahler)', -kvpvJahr);
    if (avJahr > 0) zeile('minus', 'Altersvorsorge', -avJahr);

    nettoJahr = r2(gfNettoJahr + ausschuettungNetto - vorsorgeJahr);
    warnungen.push(
      'Kapitalgesellschaft: der Gesellschaftsgewinn ist NICHT Einkommen des Antragstellers — angerechnet werden GF-Gehalt und Ausschüttung; die Ertragslage belegt nur die Tragfähigkeit.'
    );
  } else {
    steuerBasis = Math.max(0, r2(gewinnAnteil - vorsorgeJahr));
    const manuell = zahl(e.einkommensteuer);
    if (manuell !== null) {
      steuer = { est: manuell, soli: 0, summe: r2(manuell) };
      steuerQuelle = 'bescheid';
      zeile('minus', 'Einkommensteuer + SolZ (lt. Bescheid)', -steuer.summe);
    } else {
      steuer = estUndSoli(steuerBasis, !!e.splitting);
      zeile(
        'minus',
        `Einkommensteuer + SolZ (§ 32a EStG, ${e.splitting ? 'Splitting' : 'Grundtarif'})`,
        -steuer.summe,
        `Bemessungsgrundlage ${Math.round(steuerBasis).toLocaleString('de-DE')} €`
      );
    }
    if (gewSt > 0) zeile('minus', 'Gewerbesteuer', -gewSt);
    if (kvpvJahr > 0) zeile('minus', 'Kranken-/Pflegeversicherung (Selbstzahler)', -kvpvJahr);
    if (avJahr > 0)
      zeile(
        'minus',
        avPauschal
          ? `Altersvorsorge pauschal ${logik.avPauschaleProzent} % (EP2-Bankregel)`
          : 'Altersvorsorge',
        -avJahr
      );

    nettoJahr = r2(bereinigtAnteil - steuer.summe - gewSt - vorsorgeJahr);
  }

  // ── 4. Sicherheitsabschlag ───────────────────────────────────────────────
  const nettoVorAbschlag = Math.max(0, nettoJahr);
  if (nettoJahr < 0)
    warnungen.push(
      'Rechnerisch negatives Netto — Eingaben prüfen; Ergebnis wurde auf 0 € begrenzt.'
    );
  zeile('zwischen', 'Netto vor Sicherheitsabschlag (€ / Jahr)', r2(nettoVorAbschlag));
  const abschlagBetrag = r2(nettoVorAbschlag * (abschlag / 100));
  zeile(
    'minus',
    `Sicherheitsabschlag ${abschlag} %${
      logik.abschlagVorgabe && logik.bankName ? ` (Vorgabe ${logik.bankName})` : ''
    }`,
    -abschlagBetrag
  );
  const nachAbschlag = r2(nettoVorAbschlag - abschlagBetrag);

  // ── 5. Historien-/Auftraggeberfaktor (Bankregel des Bestands-Moduls) ─────
  const monate = zahl(e.monateHistorie) ?? monateSeitDatum(e.selbstSeit);
  const hist = historienFaktor({
    monate,
    hauptauftraggeber: e.hauptauftraggeber,
    minMonate: logik.historieMinMonate,
    vollMonate: logik.historieVollMonate,
    einAuftraggeberFaktor: logik.einAuftraggeberFaktor
  });
  if (hist.faktor !== 1)
    zeile('minus', `Anrechnung Historie: ${hist.hinweis}`, -r2(nachAbschlag * (1 - hist.faktor)));
  if (monate === null || monate === undefined)
    warnungen.push(
      `Dauer der Selbständigkeit nicht erfasst — die ${logik.historieMinMonate}-/${logik.historieVollMonate}-Monats-Staffel der Banken wurde nicht angesetzt.`
    );
  else if (hist.faktor === 0)
    warnungen.push(
      `Historie unter ${logik.historieMinMonate} Monaten — Banken rechnen das Einkommen regelmäßig NICHT an.`
    );
  if (hist.einAuftraggeber)
    warnungen.push(
      'Nur ein Hauptauftraggeber erkannt — Scheinselbständigkeits-Risiko (§ 7 SGB IV), Anrechnung halbiert.'
    );

  const anrechenbarJahr = r2(nachAbschlag * hist.faktor);
  const anrechenbarMonat = r2(anrechenbarJahr / 12);
  zeile('ergebnis', 'Anrechenbares Nettoeinkommen (€ / Monat)', anrechenbarMonat);

  return {
    kategorie,
    kapital,
    quote: r2(quote * 100),
    quoteAngenommen: quoteRelevant && quoteRoh === null,
    afaAnteilProzent: Math.round(afaAnteil * 100),
    bereinigteGewinne: bereinigt,
    gewinnGewichtet: gGewinn.wert,
    gewinnGewichtetRoh: gGewinn.roh ?? 0,
    bereinigtGewichtet: gBereinigt.wert,
    gewinnAnteil,
    bereinigtAnteil,
    jahreVerwendet: gGewinn.jahre,
    gewichte: gGewinn.gewichte,
    gekappt: !!gGewinn.gekappt,
    fallend: !!gGewinn.fallend,
    steuerBasis,
    steuer,
    steuerQuelle,
    gewerbesteuer: gewSt,
    kvpvJahr,
    altersvorsorgeJahr: avJahr,
    vorsorgeJahr,
    gfNettoJahr,
    ausschuettungBrutto: r2(ausschuettungBrutto),
    ausschuettungAnteil,
    ausschuettungNetto,
    nettoJahrVorAbschlag: r2(nettoVorAbschlag),
    abschlagProzent: abschlag,
    abschlagBetrag,
    nachAbschlagJahr: nachAbschlag,
    altersvorsorgePauschal: avPauschal,
    historienFaktor: hist.faktor,
    historienHinweis: hist.hinweis,
    historienMonate: hist.monate,
    einAuftraggeber: hist.einAuftraggeber,
    anrechenbarJahr,
    anrechenbarMonat,
    herleitung,
    warnungen,
    // Aktive Kalkulationslogik (Standard: aktiv false, bankName leer) — die
    // Oberfläche liest daraus die Vorgabe-Chips und sperrt Slider/AfA-Feld.
    bankLogik: logik,
    bankLogikAktiv: logik.aktiv,
    bankLogikName: logik.bankName,
    hinweis: hinweisMitLogik(logik.aktiv ? logik.bankName : '')
  };
}

export default berechneSelbststaendigenNetto;
