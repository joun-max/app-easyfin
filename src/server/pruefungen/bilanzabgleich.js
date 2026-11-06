// ─────────────────────────────────────────────────────────────────────────────
// Bilanzabgleich / Bankbilanzanalyse je Fall.
//
// ⚑ KEIN PORT — NEU KONZIPIERT (und deshalb ausdrücklich als solches markiert).
//
// Befund der Bestandsaufnahme: In easyhypo existiert KEINE Engine, die
// Bankbilanzen auf einen Fall anwendet. Vorhanden ist ausschließlich
// WISSENSBESTAND je Bank —
//   • models/Bibi.ts › BibiBilanz (Collection `bibibilanzs`, unique (bankId,
//     jahr), 207 Dokumente): s3Key/quelleUrl + numerische `kennzahlen`
//     (bilanzsumme, eigenkapital, ekQuote, jahresueberschuss, zinsueberschuss,
//     provisionsueberschuss, verwaltungsaufwand, cir, kernkapitalquote,
//     kundenforderungen, kundeneinlagen, mitarbeiter), Status bleibt 'offen'
//     (es gibt keinen Analyse-Job);
//   • die typgerechte Finanzstärke-Einschätzung, im HTML-Original nur im
//     localStorage-Schlüssel `bibi_bilanz`, in der Suite als Collection
//     `bibifinanzstaerkes` (src/server/modelle/BibiFinanzstaerke.js) —
//     ALLE Kennzahlen dort sind bewusst FREITEXT, gerechnet wird nichts.
// Ein „Abgleich der Bilanzen … und Anwendung auf den jeweiligen Fall" (Auftrag
// Martin Petter: „bitte komplett in easyfin übernehmen, den abgleich der Bilanzen
// und die Bilanzanalyse der Banken mit dem Matching der Regulatorik und
// anwendung auf den jeweiligen Fall") ist in KEINEM der beiden Repos vorhanden.
// Diese Datei ist damit Neubau, nicht Port.
//
// KONSTRUKTIONSPRINZIPIEN
//   1. Vorrang der redaktionellen Einschätzung: Liegt eine BibiFinanzstaerke mit
//      ampel ≠ 'na' vor, GILT SIE. Sie ist von einem Menschen gesetzt; eine
//      gerechnete Ampel darf sie nicht übersteuern. Die Freitext-Kennzahlen
//      werden dabei NICHT interpretiert (Original-Verhalten).
//   2. Nur wenn keine Einschätzung vorliegt, wird aus den numerischen
//      BibiBilanz-Kennzahlen eine Ampel abgeleitet — konservativ: die
//      Gesamtampel der Bank ist die SCHLECHTESTE bewertbare Teilampel.
//   3. Fehlt beides, heißt das ehrlich „keine Bilanzdaten" (ampel 'na') — es
//      wird nichts geschätzt und nichts geraten.
//   4. Veralteter Abschluss (Geschäftsjahr älter als STALENESS_JAHRE) deckelt
//      eine grüne Ampel auf gelb, mit Hinweistext.
//
// ⚑ FACHLICHE FREIGABE OFFEN: Die Schwellenwerte unten sind an
//   aufsichtsrechtlichen Größenordnungen orientiert (CET1/Kernkapitalquote,
//   Leverage-nahe EK-Quote, Cost-Income-Ratio), aber KEINE Rechtsnorm und keine
//   Bankenaufsichts-Bewertung. Sie sind eine Vermittler-Ersteinschätzung zur
//   Bankauswahl und müssen fachlich abgenommen werden, bevor sie
//   kundenwirksam werden.
//
// Reine Funktion OHNE I/O — die Datenbeschaffung liegt in
// ./bilanzKontext.server.js.
// ─────────────────────────────────────────────────────────────────────────────

/** Ampelwerte inkl. „keine Daten". */
export const BILANZ_AMPELN = ['na', 'gruen', 'gelb', 'rot'];

/** Ab diesem Alter des Geschäftsjahres gilt ein Abschluss als veraltet. */
export const STALENESS_JAHRE = 2;

/**
 * Schwellen je Kennzahl (⚑ fachliche Freigabe offen).
 *
 * richtung 'hoch' = höher ist besser (gruen bei wert ≥ gruen),
 * richtung 'tief' = niedriger ist besser (gruen bei wert ≤ gruen).
 * Ein Wert, der weder die grüne noch die gelbe Schwelle erreicht, ist rot.
 */
export const BILANZ_SCHWELLEN = [
  {
    kennzahl: 'kernkapitalquote',
    label: 'Kernkapitalquote (CET1)',
    einheit: '%',
    richtung: 'hoch',
    gruen: 13,
    gelb: 10.5,
    begruendung:
      'Kernkapitalquote ab 13 % liegt komfortabel über den üblichen SREP-Gesamtanforderungen; unter 10,5 % ist der Puffer über der Mindestanforderung dünn.'
  },
  {
    kennzahl: 'ekQuote',
    label: 'Eigenkapitalquote',
    einheit: '%',
    richtung: 'hoch',
    gruen: 6,
    gelb: 4,
    begruendung:
      'Bilanzielle Eigenkapitalquote ab 6 % ist für ein Kreditinstitut solide; unter 4 % nähert sie sich der Leverage-Mindestanforderung (3 % nach Art. 92 CRR).'
  },
  {
    kennzahl: 'cir',
    label: 'Cost-Income-Ratio',
    einheit: '%',
    richtung: 'tief',
    gruen: 70,
    gelb: 85,
    begruendung:
      'Cost-Income-Ratio bis 70 % gilt als effizient; über 85 % bleibt kaum Ertragsspielraum für Risikokosten.'
  },
  {
    kennzahl: 'jahresueberschuss',
    label: 'Jahresüberschuss',
    einheit: '€',
    richtung: 'hoch',
    gruen: 1,
    gelb: 0,
    begruendung: 'Ein positives Jahresergebnis ist die Mindestvoraussetzung für Ertragskraft.'
  }
];

const RANG = { gruen: 0, gelb: 1, rot: 2, na: 3 };

/** Schlechteste (konservativste) Ampel; 'na' zählt NICHT als schlecht. */
function schlechteste(ampeln) {
  let beste = 'na';
  for (const a of ampeln) {
    if (a === undefined || a === 'na') continue;
    if (beste === 'na' || RANG[a] > RANG[beste]) beste = a;
  }

  return beste;
}

/** Beste Ampel über eine Bankliste (na, wenn keine bewertet ist). */
function beste(ampeln) {
  let b = 'na';
  for (const a of ampeln) {
    if (a === undefined || a === 'na') continue;
    if (b === 'na' || RANG[a] < RANG[b]) b = a;
  }

  return b;
}

/** Tolerante Zahl ('1.234,56' | '15,8 %' | 1234.56); undefined statt NaN. */
function zahl(v) {
  if (v === null || v === undefined || v === '' || typeof v === 'boolean') return undefined;
  const n =
    typeof v === 'string'
      ? Number(
          v
            .replace(/[\s€%]/g, '')
            .replace(/\.(?=\d{3}\b)/g, '')
            .replace(',', '.')
        )
      : Number(v);

  return Number.isFinite(n) ? n : undefined;
}

/**
 * Prozentwert normalisieren. Quoten werden in `bibibilanzs` teils als Prozent
 * (6,1) und teils als Bruchteil (0,061) geführt — Werte im Intervall (0, 1]
 * werden deshalb als Bruchteil gelesen und × 100 gerechnet. Dokumentierte
 * Annahme; sie verhindert, dass 0,061 als „0,06 %" fälschlich rot wird.
 */
function prozent(v) {
  const n = zahl(v);
  if (n === undefined) return undefined;

  return n > 0 && n <= 1 ? Math.round(n * 10000) / 100 : n;
}

/** Bewertet EINE Kennzahl gegen ihre Schwelle. */
function bewerteKennzahl(def, rohwert) {
  const wert = def.einheit === '%' ? prozent(rohwert) : zahl(rohwert);
  if (wert === undefined) {
    return { kennzahl: def.kennzahl, label: def.label, wert: undefined, ampel: 'na' };
  }
  const ampel =
    def.richtung === 'hoch'
      ? wert >= def.gruen
        ? 'gruen'
        : wert >= def.gelb
          ? 'gelb'
          : 'rot'
      : wert <= def.gruen
        ? 'gruen'
        : wert <= def.gelb
          ? 'gelb'
          : 'rot';

  return {
    kennzahl: def.kennzahl,
    label: def.label,
    wert,
    einheit: def.einheit,
    ampel,
    schwelle: { gruen: def.gruen, gelb: def.gelb, richtung: def.richtung },
    begruendung: def.begruendung
  };
}

/**
 * Bilanz-/Finanzstärke-Abgleich für die Banken EINES Falls.
 *
 * @param {Array<{bankId:string, bankName?:string}>} banken Banken des Falls
 *   (Angebots-/Darlehensgeber-Kandidaten des Vorgangs)
 * @param {{bilanzen?:Array, finanzstaerken?:Array, heute?:Date}} ctx
 *   bilanzen = BibiBilanz-Dokumente (beliebige Jahre, werden je Bank auf das
 *   jüngste reduziert), finanzstaerken = BibiFinanzstaerke-Dokumente
 * @returns {{stand:string, ampel:string, banken:Array, zaehler:object, hinweis:string}}
 */
export function bewerteBankBilanzen(banken, ctx) {
  const heute = ctx?.heute ?? new Date();
  const jahrHeute = heute.getUTCFullYear();

  // Je Bank das jüngste Bilanzjahr (unique (bankId, jahr) → deterministisch).
  const bilanzProBank = new Map();
  for (const b of ctx?.bilanzen ?? []) {
    const k = String(b.bankId ?? '');
    if (!k) continue;
    const vorhanden = bilanzProBank.get(k);
    if (!vorhanden || Number(b.jahr ?? 0) > Number(vorhanden.jahr ?? 0)) bilanzProBank.set(k, b);
  }
  const staerkeProBank = new Map();
  for (const f of ctx?.finanzstaerken ?? []) {
    const k = String(f.bankId ?? '');
    if (k && !staerkeProBank.has(k)) staerkeProBank.set(k, f);
  }

  const zeilen = (banken ?? []).map((bank) => {
    const id = String(bank.bankId ?? '');
    const bilanz = bilanzProBank.get(id);
    const staerke = staerkeProBank.get(id);
    const hinweise = [];

    const kennzahlen = bilanz?.kennzahlen ?? {};
    const teilAmpeln = BILANZ_SCHWELLEN.map((def) =>
      bewerteKennzahl(def, kennzahlen[def.kennzahl])
    );
    const bewertbar = teilAmpeln.filter((t) => t.ampel !== 'na');
    const bilanzAmpel = schlechteste(bewertbar.map((t) => t.ampel));

    // Prinzip 1: die redaktionelle Einschätzung hat Vorrang.
    const staerkeAmpel = staerke?.ampel && staerke.ampel !== 'na' ? staerke.ampel : undefined;
    let ampel = staerkeAmpel ?? bilanzAmpel;
    const quelle = staerkeAmpel ? 'finanzstaerke' : bilanzAmpel !== 'na' ? 'bilanz' : 'keine';

    if (quelle === 'keine') {
      hinweise.push(
        bilanz
          ? 'Bilanz-Dokument vorhanden, aber keine auswertbaren Kennzahlen (Status „offen": es gibt keinen Analyse-Job, der die PDF-Kennzahlen nachträgt).'
          : 'keine Bilanzdaten'
      );
    }
    if (bilanz && bilanz.status !== 'analysiert') {
      hinweise.push(`Bilanz-Datensatz Status „${bilanz.status ?? 'offen'}" (nicht analysiert).`);
    }

    // Prinzip 4: veralteter Abschluss deckelt Grün auf Gelb.
    const jahr = zahl(bilanz?.jahr);
    let veraltet = false;
    if (jahr !== undefined && jahrHeute - jahr > STALENESS_JAHRE) {
      veraltet = true;
      hinweise.push(
        `Jüngster ausgewerteter Abschluss ist von ${jahr} (älter als ${STALENESS_JAHRE} Jahre) — Aussagekraft eingeschränkt.`
      );
      if (ampel === 'gruen') ampel = 'gelb';
    }

    return {
      bankId: id,
      bankName: bank.bankName ?? id,
      ampel,
      quelle,
      jahr,
      veraltet,
      stand: String(staerke?.stand ?? bilanz?.updatedAt ?? ''),
      typ: staerke?.typ ?? undefined,
      rating: staerke?.rating ?? undefined,
      auswertung: staerke?.auswertung ?? undefined,
      quelleUrl: bilanz?.quelleUrl ?? undefined,
      kennzahlen: bilanz ? { ...kennzahlen } : {},
      teilAmpeln,
      hinweise
    };
  });

  const zaehler = {
    gesamt: zeilen.length,
    gruen: zeilen.filter((z) => z.ampel === 'gruen').length,
    gelb: zeilen.filter((z) => z.ampel === 'gelb').length,
    rot: zeilen.filter((z) => z.ampel === 'rot').length,
    na: zeilen.filter((z) => z.ampel === 'na').length,
    mitBilanz: zeilen.filter((z) => z.quelle === 'bilanz').length,
    mitFinanzstaerke: zeilen.filter((z) => z.quelle === 'finanzstaerke').length,
    veraltet: zeilen.filter((z) => z.veraltet).length
  };

  // Fall-Sicht: Für den Vorgang zählt, ob mindestens EINE tragfähige Bank
  // vorhanden ist — deshalb die BESTE Bank-Ampel, nicht die schlechteste.
  // (Eine schwache Bank unter 150 Kandidaten ist kein Fall-Risiko.)
  const gesamt = beste(zeilen.map((z) => z.ampel));

  return {
    stand: heute.toISOString(),
    ampel: gesamt,
    banken: zeilen,
    zaehler,
    hinweis:
      zaehler.gruen + zaehler.gelb + zaehler.rot === 0
        ? 'Zu keiner Bank des Vorgangs liegen Bilanz- oder Finanzstärke-Daten vor — Bilanzabgleich nicht bewertbar.'
        : `Bilanzabgleich über ${zaehler.gesamt} Bank(en): ${zaehler.mitFinanzstaerke} aus redaktioneller Finanzstärke-Einschätzung, ${zaehler.mitBilanz} aus Jahresabschluss-Kennzahlen, ${zaehler.na} ohne Bilanzdaten.`
  };
}
