// ─────────────────────────────────────────────────────────────────────────────
// §34i / §34k / §34c Lizenz-Check — REGELKERN (reines JS, ohne DOM/React).
//
// Port von liz34AllUpdate / liz34AllCalc / liz34Inkonsistenzen /
// liz34Label(Zweck) / liz34TextbausteinStrukturiert aus
// easybaufi-workflow.html (L16158–16517). Entscheidungsreihenfolge, Schwellen
// und Formulierungen sind EXAKT übernommen — Änderungen nur nach juristischer
// Prüfung.
//
// Die abgelöste Alt-Variante liz34Calc(atId) (Rollen A–F, Darlehensnehmer-Typ)
// wird bewusst NICHT nachgebaut; ihre tragenden Rechtsfiguren stehen als
// ALTVARIANTE_RECHTSFIGUREN in rechtstexte.js und werden unten als Hinweise
// eingespielt.
// ─────────────────────────────────────────────────────────────────────────────
import {
  ALTVARIANTE_RECHTSFIGUREN,
  AT_34_HINWEISE,
  FARBEN,
  ZWECK_34_HINWEISE
} from './rechtstexte';

/** Auswahl „Wie handelt AT1 beim Darlehensabschluss?" (Original-Reihenfolge). */
export const AT1_EIGENSCHAFT_OPTIONEN = [
  { wert: 'verbraucher', label: 'Privat / als Verbraucher (§13 BGB)' },
  { wert: 'unternehmer', label: 'Als Unternehmer (§14 BGB) — gewerblicher Zweck' },
  {
    wert: 'gesellschafter_passiv',
    label: 'Gesellschafter/Beteiligte Person — rein privater Darlehensgrund'
  },
  { wert: 'gesellschafter_aktiv', label: 'Gesellschafter/GF — Darlehen hat Unternehmensbezug' },
  { wert: 'selbst_privat', label: 'Selbstständig / Freiberufler — Darlehen rein privat' },
  { wert: 'selbst_geschaeft', label: 'Selbstständig / Freiberufler — Darlehen für Geschäftszweck' },
  { wert: 'jurperson', label: 'Juristische Person (GmbH / AG / UG als Darlehensnehmer)' }
];

/** Auswahl AT2 — ohne „jurperson", dafür mit der Ehepartner-Konstellation. */
export const AT2_EIGENSCHAFT_OPTIONEN = [
  { wert: 'kein_at2', label: 'Kein AT2 vorhanden' },
  { wert: 'verbraucher', label: 'Privat / als Verbraucher (§13 BGB)' },
  { wert: 'unternehmer', label: 'Als Unternehmer (§14 BGB) — gewerblicher Zweck' },
  { wert: 'gesellschafter_passiv', label: 'Gesellschafter — rein privater Darlehensgrund' },
  { wert: 'gesellschafter_aktiv', label: 'Gesellschafter/GF — Darlehen hat Unternehmensbezug' },
  { wert: 'selbst_privat', label: 'Selbstständig / Freiberufler — Darlehen rein privat' },
  { wert: 'selbst_geschaeft', label: 'Selbstständig / Freiberufler — Darlehen für Geschäftszweck' },
  {
    wert: 'ehepartner_hinweis',
    label: 'Ehepartner haftet mit — kein eigener wirtschaftlicher Vorteil'
  }
];

/** Auswahl Mittelverwendung (Schritt 2). */
export const ZWECK_OPTIONEN = [
  { wert: 'eigenheim', label: 'Eigenheim — Kauf / Bau / Modernisierung (mit Grundschuld)' },
  { wert: 'vermietung', label: 'Kapitalanlage / Vermietung (mit Grundschuld)' },
  {
    wert: 'modernisierung_blank',
    label: 'Modernisierung / Renovierung — unbesichert (kein Grundpfandrecht)'
  },
  { wert: 'ratenkredit', label: 'Konsumkredit / Ratenkredit — freie Verwendung' },
  { wert: 'gewerbe', label: 'Gewerbliche Investition / Betriebsmittel / Liquidität' },
  { wert: 'anteile', label: 'Anteilskauf / Einlage / Gesellschafterdarlehen' },
  { wert: 'umschuldung', label: 'Umschuldung eines bestehenden Verbraucherkredits' },
  { wert: 'unklar', label: 'Unklar' }
];

export const EXISTENZGRUENDUNG_OPTIONEN = [
  { wert: 'ja', label: 'Ja' },
  { wert: 'nein', label: 'Nein' },
  { wert: 'na', label: 'N. A.' }
];

export const EHEVORTEIL_OPTIONEN = [
  { wert: 'ja', label: 'Ja – Miteigentum / Mitnutzung' },
  { wert: 'nein', label: 'Nein – haftet nur mit' },
  { wert: 'unklar', label: 'Unklar' }
];

export const JA_NEIN_UNKLAR = [
  { wert: 'ja', label: '✓ Ja' },
  { wert: 'nein', label: '✗ Nein' },
  { wert: 'unklar', label: '?' }
];

/** Eigenschaften, die AT1 zum Unternehmer machen (jurperson nur bei AT1). */
const UNTERNEHMER_AT1 = ['unternehmer', 'gesellschafter_aktiv', 'selbst_geschaeft', 'jurperson'];
const UNTERNEHMER_AT2 = ['unternehmer', 'gesellschafter_aktiv', 'selbst_geschaeft'];

/** Zwecke mit Immobiliarbezug (Schritt-3-Prüfung nach §491 Abs. 3 BGB). */
export const IMMOBILIAR_ZWECKE = ['eigenheim', 'vermietung', 'umschuldung'];

/** Existenzgründungs-Grenze §§ 491–512 BGB. */
export const EXISTENZGRUENDUNG_GRENZE = 75000;

/** Stichtag §34k GewO. */
export const STICHTAG_34K = '20.11.2026';

export function liz34Label(eig) {
  return (
    {
      verbraucher: 'Verbraucher',
      unternehmer: 'Unternehmer',
      gesellschafter_passiv: 'Gesellschafter passiv',
      gesellschafter_aktiv: 'GGF / Gesellschafter aktiv',
      selbst_privat: 'Selbstständig — privat',
      selbst_geschaeft: 'Selbstständig — Geschäft',
      jurperson: 'Juristische Person',
      ehepartner_hinweis: 'Ehepartner-Mithaftung'
    }[eig] || eig
  );
}

export function liz34LabelZweck(z) {
  return (
    {
      eigenheim: 'Eigenheim',
      vermietung: 'Kapitalanlage',
      modernisierung_blank: 'Modernisierung unbesichert',
      ratenkredit: 'Ratenkredit',
      gewerbe: 'Gewerbe',
      anteile: 'Anteilskauf',
      umschuldung: 'Umschuldung',
      unklar: 'unklar'
    }[z] || z
  );
}

// ── Self-Audit: Widersprüche zwischen AT-Eigenschaft und Zweck ───────────────
export function liz34Inkonsistenzen(at1Eig, at2Eig, zweck) {
  const ink = [];
  const isAktivUntern = (e) =>
    ['gesellschafter_aktiv', 'selbst_geschaeft', 'unternehmer', 'jurperson'].includes(e);
  const isPrivat = (e) => ['verbraucher', 'gesellschafter_passiv', 'selbst_privat'].includes(e);
  const isPrivatZweck = (z) =>
    ['eigenheim', 'umschuldung', 'ratenkredit', 'modernisierung_blank'].includes(z);
  const isGewerbeZweck = (z) => ['gewerbe', 'anteile'].includes(z);

  if (isAktivUntern(at1Eig) && isPrivatZweck(zweck)) {
    ink.push(
      `AT1 handelt als Unternehmer (${liz34Label(at1Eig)}), aber Zweck ist privat (${liz34LabelZweck(zweck)}). Bank könnte Verschleierung des gewerblichen Zwecks vermuten — Privatzweck eindeutig dokumentieren.`
    );
  }
  if (isAktivUntern(at2Eig) && isPrivatZweck(zweck)) {
    ink.push(
      `AT2 handelt als Unternehmer (${liz34Label(at2Eig)}), aber Zweck ist privat. Klärung des Mitdarlehensnehmer-Verhältnisses notwendig.`
    );
  }
  if (isPrivat(at1Eig) && isGewerbeZweck(zweck)) {
    ink.push(
      `AT1 ist als Verbraucher deklariert, aber Zweck ist gewerblich (${liz34LabelZweck(zweck)}). Eigenschaft AT1 prüfen — bei gewerblicher Mittelverwendung handelt AT1 typischerweise als Unternehmer.`
    );
  }
  if (
    at1Eig === 'gesellschafter_aktiv' &&
    zweck &&
    !['gewerbe', 'anteile'].includes(zweck) &&
    zweck !== 'unklar'
  ) {
    ink.push(
      'AT1 ist „Gesellschafter mit Unternehmensbezug", aber Zweck ist nicht gewerblich. Entweder Eigenschaft auf „Gesellschafter — rein privat" ändern oder Zweck als gewerblich klassifizieren.'
    );
  }

  return ink;
}

// ── Sichtbarkeitssteuerung (Port von liz34AllUpdate) ────────────────────────
/**
 * Liefert die Anzeigelogik des Akkordeons: Hinweisboxen, Auto-Statuszeile und
 * bedingte Sichtbarkeit von Schritt 2b / Schritt 3.
 */
export function liz34Sichtbarkeit({ at1Eig = '', at2Eig = 'kein_at2', zweck = '' } = {}) {
  const istUnternehmAt1 = UNTERNEHMER_AT1.includes(at1Eig);
  const istUnternehmAt2 = UNTERNEHMER_AT2.includes(at2Eig);
  const alleVerbraucher = !istUnternehmAt1 && !istUnternehmAt2 && !!at1Eig;

  const exgrRelevant =
    [
      'selbst_privat',
      'selbst_geschaeft',
      'gesellschafter_aktiv',
      'gesellschafter_passiv',
      'unternehmer'
    ].includes(at1Eig) ||
    [
      'selbst_privat',
      'selbst_geschaeft',
      'gesellschafter_aktiv',
      'gesellschafter_passiv',
      'unternehmer'
    ].includes(at2Eig) ||
    ['gewerbe', 'anteile'].includes(zweck);
  const eheRelevant = at2Eig === 'ehepartner_hinweis';

  return {
    hinweisAt1: at1Eig ? (AT_34_HINWEISE[at1Eig] ?? null) : null,
    hinweisAt2: at2Eig && at2Eig !== 'kein_at2' ? (AT_34_HINWEISE[at2Eig] ?? null) : null,
    hinweisZweck: zweck ? (ZWECK_34_HINWEISE[zweck] ?? null) : null,
    istUnternehmAt1,
    istUnternehmAt2,
    alleVerbraucher,
    statusZeile: !at1Eig
      ? null
      : istUnternehmAt1 || istUnternehmAt2
        ? {
            bg: FARBEN.rotBg,
            brd: '#fca5a5',
            col: FARBEN.rot,
            text: '✗ Mindestens ein Darlehensnehmer handelt als Unternehmer → §34c GewO. §34i nicht möglich.'
          }
        : {
            bg: FARBEN.gruenBg,
            brd: FARBEN.gruenBrd,
            col: FARBEN.gruenD,
            text: '✓ Alle Darlehensnehmer = Verbraucher §13 BGB → §34i grundsätzlich möglich (wenn Immobiliarbezug + Besicherung).'
          },
    zeigeImmoCheck: alleVerbraucher && IMMOBILIAR_ZWECKE.includes(zweck),
    zeigeZusatzBlock: exgrRelevant || eheRelevant,
    zeigeExistenzgruendung: exgrRelevant,
    zeigeEhepartner: eheRelevant
  };
}

// ── Bank-Textbaustein (fünfteilig) ──────────────────────────────────────────
export function liz34TextbausteinStrukturiert(ctx) {
  const {
    lizenz,
    at1Eig,
    at2Eig,
    zweck,
    gde,
    besi,
    wohn,
    mixedConsumer,
    exgrAktiv,
    exgrBetrag,
    eheVorteil,
    hinweise,
    inkonsistenzen,
    immobiliarbezug,
    absender = 'Kredithaus24'
  } = ctx;

  const lines = [];
  lines.push('Betreff: Einordnung Erlaubnispflicht (§34i / §34k / §34c GewO)');
  lines.push('');
  lines.push('Sehr geehrte Damen und Herren,');
  lines.push('');
  lines.push(
    'für den vorliegenden Vermittlungsvorgang ergibt sich aus den erfassten Angaben folgende Einordnung:'
  );
  lines.push('');
  lines.push('I. Darlehensnehmer-Profil');
  lines.push('  AT1: ' + liz34Label(at1Eig));
  if (at2Eig && at2Eig !== 'kein_at2') {
    lines.push('  AT2: ' + liz34Label(at2Eig));
  }
  if (mixedConsumer) {
    lines.push(
      '  ⚠ Gemischtes Antragsteller-Profil: einer der Darlehensnehmer handelt unternehmerisch, der andere als Verbraucher.'
    );
  }
  lines.push('');
  lines.push('II. Mittelverwendung');
  lines.push('  Zweck: ' + liz34LabelZweck(zweck));
  if (immobiliarbezug) {
    lines.push('  §491 Abs. 3 BGB Pflichtvoraussetzungen:');
    lines.push(
      '    Nr. 1 — Erwerb/Erhaltung Eigentum Grundstück/Gebäude: ' +
        (gde === 'ja' ? 'erfüllt' : gde === 'nein' ? 'nicht erfüllt' : 'offen')
    );
    lines.push(
      '    Nr. 2 — Dingliche Besicherung durch Immobilie: ' +
        (besi === 'ja' ? 'erfüllt' : besi === 'nein' ? 'nicht erfüllt' : 'offen')
    );
    lines.push(
      '    Nr. 3 — Wohnnutzung überwiegt (>50%): ' +
        (wohn === 'ja' ? 'erfüllt' : wohn === 'nein' ? 'nicht erfüllt' : 'offen')
    );
  }
  lines.push('');
  lines.push('III. Einordnung');
  lines.push('  Ergebnis: ' + lizenz);
  if (exgrAktiv && exgrBetrag !== null && exgrBetrag !== undefined) {
    lines.push(
      '  Sondertatbestand: Existenzgründung — Nettodarlehensbetrag ' +
        Number(exgrBetrag).toLocaleString('de-DE') +
        ' €.'
    );
    if (Number(exgrBetrag) <= EXISTENZGRUENDUNG_GRENZE) {
      lines.push(
        '  Hinweis: Bei Existenzgründungen bis 75.000 € gelten gemäß §§ 491–512 BGB verbraucherschutzähnliche Vorschriften.'
      );
    }
  }
  if (eheVorteil === 'nein') {
    lines.push(
      '  ⚠ Hinweis Ehepartner-Mithaftung: Da AT2 keinen eigenen wirtschaftlichen Vorteil aus dem Darlehen zieht, wird empfohlen, AT2 als Sicherungsgeber statt als Mitdarlehensnehmer einzubinden (BGH-Rechtsprechung zur Sittenwidrigkeit).'
    );
  }
  if (hinweise && hinweise.length) {
    lines.push('');
    lines.push('IV. Weitere Hinweise');
    hinweise.forEach((h) => lines.push('  - ' + h));
  }
  if (inkonsistenzen && inkonsistenzen.length) {
    lines.push('');
    lines.push('V. Prüfpunkte (intern dokumentiert)');
    inkonsistenzen.forEach((i) => lines.push('  - ' + i));
  }
  lines.push('');
  lines.push('Mit freundlichen Grüßen');
  lines.push(absender);

  return lines.join('\n');
}

/** Ampel-Stile des Ergebnisbanners (1:1 aus dem Original). */
export const LIZENZ_STILE = {
  gruen: {
    bg: FARBEN.gruenBg,
    brd: FARBEN.gruenBrd,
    col: 'var(--ef-ton-text-gruen)',
    gbg: 'linear-gradient(135deg,#14532d,#16a34a)',
    icon: '✅',
    lbl: 'Eindeutig §34i'
  },
  blau34k: {
    bg: FARBEN.lilaBg,
    brd: 'rgba(124,58,237,.5)',
    col: FARBEN.lila,
    gbg: 'linear-gradient(135deg,#4C1D95,#7C3AED)',
    icon: '🔵',
    lbl: '§34k (ab 11/2026)'
  },
  rot: {
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot,
    gbg: 'linear-gradient(135deg,#7f1d1d,#dc2626)',
    icon: '❌',
    lbl: '§34c erforderlich'
  },
  gelb: {
    bg: FARBEN.gelbBg,
    brd: FARBEN.gelbBrd,
    col: FARBEN.gelb,
    gbg: 'linear-gradient(135deg,#78350f,#d97706)',
    icon: '⚠',
    lbl: 'Prüfen / Unklar'
  }
};

/**
 * KERNENTSCHEIDUNG §34i / §34k / §34c.
 *
 * Reine Funktion — Reihenfolge der Fälle exakt wie liz34AllCalc:
 *   1. mixedConsumer      → gelb  §34c (gemischtes Profil)
 *   2. hatUnternehmer     → rot   §34c
 *   3. Zweck gewerbe/anteile → rot §34c
 *   4. ratenkredit/modernisierung_blank + alle Verbraucher → blau §34k
 *   5. Immobiliarbezug + alle Verbraucher → §491 Abs. 3 auswerten
 *   6. Restfälle          → gelb  unklar / unvollständig
 *
 * @returns {{lizenz:string, ampel:string, lclass:string, grund:string,
 *            hinweise:string[], fehlend:string[], inkonsistenzen:string[],
 *            textbaustein:string, statusCode:string,
 *            mixedConsumer:boolean, alleVerbraucher:boolean,
 *            immobiliarbezug:boolean}}
 */
export function liz34AllCalc(eingabe = {}) {
  const {
    at1Eig = '',
    at2Eig = 'kein_at2',
    zweck = '',
    gde = '',
    besi = '',
    wohn = '',
    exgr = '',
    exgrBetrag = null,
    eheVorteil = '',
    absender = 'Kredithaus24'
  } = eingabe;

  let lizenz = '';
  let ampel = '';
  let lclass = '';
  let grund = '';
  const hinweise = [];
  const fehlend = [];

  const istUnternehmAt1 = UNTERNEHMER_AT1.includes(at1Eig);
  const istUnternehmAt2 = UNTERNEHMER_AT2.includes(at2Eig);
  const hatUnternehmer = istUnternehmAt1 || istUnternehmAt2;
  const at2Aktiv = !!at2Eig && at2Eig !== 'kein_at2';
  const alleVerbraucher = !hatUnternehmer && !!at1Eig;
  const mixedConsumer = at2Aktiv && istUnternehmAt1 !== istUnternehmAt2;

  if (!at1Eig) fehlend.push('Eigenschaft AT1 (Schritt 1)');
  if (!zweck) fehlend.push('Mittelverwendung (Schritt 2)');

  const inkonsistenzen = liz34Inkonsistenzen(at1Eig, at2Eig, zweck);

  // Existenzgründung-Sondertatbestand (§§ 491–512 BGB)
  const exgrAktiv = exgr === 'ja';
  const betrag =
    exgrBetrag === null || exgrBetrag === undefined || exgrBetrag === ''
      ? null
      : Number(exgrBetrag);
  if (exgrAktiv) {
    if (betrag === null || Number.isNaN(betrag)) {
      fehlend.push('Nettodarlehensbetrag bei Existenzgründung');
    } else if (betrag <= EXISTENZGRUENDUNG_GRENZE) {
      hinweise.push(
        'Existenzgründung mit Darlehen ≤ 75.000 € → §§ 491–512 BGB verbraucherschutzähnliche Vorschriften anwendbar (auch wenn als Unternehmer eingestuft).'
      );
    } else {
      hinweise.push(
        'Existenzgründung mit Darlehen > 75.000 € → keine Sonderregeln, reguläre Unternehmer-Einordnung.'
      );
    }
  }

  // Ehepartner-Strukturwarnung (BGH-Sittenwidrigkeit)
  if (at2Eig === 'ehepartner_hinweis') {
    if (!eheVorteil) {
      fehlend.push('Wirtschaftlicher Vorteil Ehepartner');
    } else if (eheVorteil === 'nein') {
      hinweise.push(
        'Ehepartner als Mitdarlehensnehmer ohne eigenen wirtschaftlichen Vorteil → BGH-Sittenwidrigkeitsrisiko! Empfehlung: AT2 als Sicherungsgeber statt Mitdarlehensnehmer prüfen.'
      );
    } else if (eheVorteil === 'unklar') {
      hinweise.push(
        'Wirtschaftlicher Vorteil Ehepartner unklar → klären, sonst Risiko der Sittenwidrigkeit (BGH).'
      );
    }
  }

  const immobiliarbezug = IMMOBILIAR_ZWECKE.includes(zweck);

  // ═══ KERNENTSCHEIDUNG ═══
  if (mixedConsumer) {
    ampel = 'gelb';
    lizenz = '§34c GewO (gemischtes Antragsteller-Profil)';
    lclass = 'gelb';
    const verbraucher = istUnternehmAt1 ? 'AT2' : 'AT1';
    const unternehmer = istUnternehmAt1 ? 'AT1' : 'AT2';
    grund = `Gemischtes Antragsteller-Profil: ${unternehmer} handelt unternehmerisch, ${verbraucher} als Verbraucher. §34i greift nur, wenn ALLE Darlehensnehmer Verbraucher sind. Vorsorglich §34c GewO. Bank-Compliance prüfen, ob Konstellation als Konsumenten- oder Geschäftsfinanzierung läuft.`;
    hinweise.push(
      `Gemischte Konstellation: ${unternehmer} = unternehmerisch, ${verbraucher} = Verbraucher. Vorsorglich §34c — gegebenenfalls strukturieren (z.B. nur Verbraucher als DN, Unternehmer als Bürge).`
    );
  } else if (hatUnternehmer) {
    ampel = 'rot';
    lizenz = '§34c GewO';
    lclass = 'rot';
    const wer = istUnternehmAt1 ? 'AT1' : 'AT2';
    grund = `${wer} handelt als Unternehmer i.S.d. §14 BGB (${
      AT_34_HINWEISE[istUnternehmAt1 ? at1Eig : at2Eig]?.text || ''
    }). Es liegt kein Immobiliar-Verbraucherdarlehen vor. §34c GewO ist die erforderliche Vermittler-Erlaubnis.`;
  } else if (['gewerbe', 'anteile'].includes(zweck)) {
    ampel = 'rot';
    lizenz = '§34c GewO';
    lclass = 'rot';
    grund =
      'Gewerbliche Mittelverwendung (' +
      liz34LabelZweck(zweck) +
      ') → Unternehmer §14 BGB → §34c GewO. Unabhängig von der Verbrauchereigenschaft der Antragsteller.';
  } else if (['ratenkredit', 'modernisierung_blank'].includes(zweck) && alleVerbraucher) {
    ampel = 'blau';
    lizenz = '§34k GewO (ab 20.11.2026) — derzeit §34c';
    lclass = 'blau34k';
    grund =
      'Allgemeines Verbraucherdarlehen ohne Immobiliarbezug. Verbraucher als Darlehensnehmer bestätigt. Ab 20.11.2026 ist §34k GewO erforderlich (löst §34c für diesen Bereich ab). Bis dahin: §34c.';
    hinweise.push(
      'Alte-Hasen-Regelung: §34c-Inhaber mit Tätigkeit seit 01.01.2021 → §34k beantragen bis 31.05.2027, keine Sachkundeprüfung.'
    );
    hinweise.push(
      '§34k-Erlaubnis kann aktuell noch nicht beantragt werden (Gesetz noch nicht verabschiedet, Stand März 2026).'
    );
  } else if (immobiliarbezug && alleVerbraucher) {
    if (!gde) fehlend.push('Erwerb/Erhaltung Grundstück/Gebäude (Schritt 3, Nr. 1)');
    if (!besi) fehlend.push('Dingliche Besicherung (Schritt 3, Nr. 2)');
    if (!wohn) fehlend.push('Wohnnutzung überwiegt (Schritt 3, Nr. 3)');

    if (gde === 'ja' && besi === 'ja' && wohn === 'ja') {
      ampel = 'gruen';
      lizenz = '§34i GewO';
      lclass = 'gruen';
      grund =
        'Alle Voraussetzungen des §491 Abs.3 BGB erfüllt: Alle Darlehensnehmer sind Verbraucher (§13 BGB) + Erwerb/Erhaltung Grundstück/Gebäude (Nr.1) + dingliche Besicherung (Nr.2) + Wohnnutzung überwiegt (Nr.3). §34i GewO ist die zutreffende Vermittler-Erlaubnis.';
    } else if (gde === 'ja' && besi === 'ja' && wohn === 'nein') {
      ampel = 'gelb';
      lizenz = '§34c GewO (Gewerbeimmobilie)';
      lclass = 'gelb';
      grund =
        'Verbraucher + Grundstücksbezug + Besicherung vorhanden, aber Gewerbeimmobilie als Sicherheit (Wohnnutzung nicht überwiegend). §34i nur bei Wohnimmobilien als Sicherheit → §34c empfohlen.';
    } else if (gde === 'ja' && besi === 'nein') {
      ampel = 'gelb';
      lizenz = '§34k GewO (ab 11/2026) — derzeit §34c';
      lclass = 'blau34k';
      grund =
        'Grundstücksbezug vorhanden, aber keine dingliche Besicherung (§491 Abs.3 Nr.2 fehlt). Unbesichertes Verbraucherdarlehen mit Wohnzweck → §34k ab 20.11.2026, derzeit §34c.';
    } else if (fehlend.length > 0 || [gde, besi, wohn].some((v) => v === 'unklar')) {
      ampel = 'gelb';
      lizenz = 'Unklar — Schritt 3 vervollständigen';
      lclass = 'gelb';
      grund =
        'Verbraucher bestätigt und Immobiliarbezug angegeben — bitte alle drei §491 Abs.3 BGB Felder ausfüllen.';
    } else {
      ampel = 'rot';
      lizenz = '§34c GewO';
      lclass = 'rot';
      grund = '§491 Abs.3 BGB nicht vollständig erfüllt → §34c GewO.';
    }
  } else if (alleVerbraucher && zweck === 'unklar') {
    ampel = 'gelb';
    lizenz = 'Unklar';
    lclass = 'gelb';
    grund = 'Verbraucher bestätigt — bitte Mittelverwendung konkretisieren.';
  } else if (fehlend.length > 0 || !at1Eig || !zweck) {
    ampel = 'gelb';
    lizenz = 'Angaben unvollständig';
    lclass = 'gelb';
    grund = 'Bitte alle Pflichtfelder ausfüllen.';
  }

  // Rechtsfiguren aus der abgelösten Alt-Variante als Zusatzhinweis, wo sie
  // fachlich greifen (Personengesellschaft / Organstellung ohne Beteiligung).
  if (
    ['gesellschafter_aktiv', 'gesellschafter_passiv'].includes(at1Eig) ||
    ['gesellschafter_aktiv', 'gesellschafter_passiv'].includes(at2Eig)
  ) {
    ALTVARIANTE_RECHTSFIGUREN.forEach((h) => hinweise.push(h));
  }

  const textbaustein = liz34TextbausteinStrukturiert({
    lizenz,
    at1Eig,
    at2Eig,
    zweck,
    gde,
    besi,
    wohn,
    mixedConsumer,
    exgrAktiv,
    exgrBetrag: betrag,
    eheVorteil,
    hinweise,
    inkonsistenzen,
    immobiliarbezug,
    absender
  });

  return {
    lizenz,
    ampel,
    lclass,
    grund,
    hinweise,
    fehlend,
    inkonsistenzen,
    textbaustein,
    statusCode: statusCodeAus(lclass, lizenz),
    mixedConsumer,
    alleVerbraucher,
    immobiliarbezug
  };
}

/**
 * Strukturierter Statuscode statt Textparsing (Schwäche des Originals: die
 * EP2-Pille las den gerenderten Text von #all-34-result).
 * @returns {'34i'|'34k'|'34c'|'unklar'|''}
 */
function statusCodeAus(lclass, lizenz) {
  if (!lizenz) return '';
  if (lclass === 'gruen') return '34i';
  if (lclass === 'blau34k') return '34k';
  if (lclass === 'rot') return '34c';
  if (lizenz.startsWith('§34c')) return '34c';

  return 'unklar';
}

/** Pillen-Label für die EP2-Kompaktleiste (aus dem Statuscode, nicht aus Text). */
export function liz34PillenLabel(statusCode) {
  return (
    {
      '34i': { text: '§34i Wohnbaufi ✓', farbe: FARBEN.gruenD, bg: FARBEN.gruenBg },
      '34k': { text: '§34k Konsum ✓', farbe: FARBEN.lila, bg: FARBEN.lilaBg },
      '34c': { text: '§34c Gewerbe/Biz', farbe: FARBEN.rot, bg: FARBEN.rotBg },
      unklar: { text: 'Unklar ⚠', farbe: FARBEN.gelb, bg: FARBEN.gelbBg }
    }[statusCode] ?? null
  );
}
