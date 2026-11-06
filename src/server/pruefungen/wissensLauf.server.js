// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen — gemeinsamer Lauf „Regulatorik + Votum + Bilanzabgleich".
//
// EINE Stelle, die die drei Engines für EINEN Vorgang ausführt. Genutzt von
//   • /api/antragsturbo/wissensabgleich.js  (der Wissensabgleich-Block; dort
//     ersetzt das Ergebnis die beiden gelben „läuft weiterhin in easyhypo"-
//     Hinweise, weil wissensabgleich.js bei belegtem ctx.regulatorik /
//     ctx.votum automatisch auf verfuegbar:true umschaltet)
//   • /api/pro/wissensabgleich.js            (persistenzfreie Prüf-Route)
//
// Reihenfolge ist fachlich zwingend: pruefeRegulatorik → baueKreditvotum
// (das Votum ist der Konsument der Regulatorik, nie umgekehrt).
//
// Die Kurzform (regulatorikKurz/votumKurz) ist genau der flache Vertrag, den
// src/moduleNativ/antragsturbo/wissensabgleich.js erwartet (ampel, Zähler,
// katalogStand bzw. ampel, punkte, risikenHoch).
//
// NUR aus API-Routen importieren (zieht mongoose über die Kontext-Lader).
// ─────────────────────────────────────────────────────────────────────────────
import { wissenSpeichern } from '@/server/bibiWissen';

import { bewerteBankBilanzen } from './bilanzabgleich';
import { ladeBilanzKontext } from './bilanzKontext.server';
import { ergaenzeFallKontext, regulierungsKatalogLaden } from './fallKontext.server';
import { baueKreditvotum } from './kreditvotum';
import { pruefeRegulatorik } from './regulatorik';

/** Höchstzahl an Wissens-Einträgen je Lauf (Schutz gegen 150-Bank-Fluten). */
const LERN_DECKEL = 25;

/**
 * Führt die komplette Prüfkette für einen Vorgang aus.
 *
 * @param {object} p
 * @param {object} p.full        Aggregat aus ladeCaseVoll() (wird ergänzt)
 * @param {string} p.orgId       Mandant (Pflicht für den Bilanz-Kontext)
 * @param {Array}  [p.dokumente] Dokumentliste des Vorgangs
 * @param {Array}  [p.banken]    [{bankId, bankName}] — Banken des Vorgangs
 * @param {Date}   [p.heute]     Prüfzeitpunkt (deterministische Tests)
 * @param {string} [p.bearbeiter]
 * @returns {Promise<{regulatorik:object, votum:object, bilanzabgleich:object,
 *   regulatorikKurz:object, votumKurz:object, fullErgaenzt:object}>}
 */
export async function fuehrePruefungenAus({
  full,
  orgId,
  dokumente,
  banken,
  heute,
  bearbeiter
} = {}) {
  const stichtag = heute ?? new Date();
  const fullErgaenzt = await ergaenzeFallKontext(full);
  const katalog = await regulierungsKatalogLaden();

  // ── (a) Regulatorik: 14 Regeln gegen den Fall ───────────────────────────
  const regulatorik = pruefeRegulatorik(fullErgaenzt, {
    dokumente,
    heute: stichtag,
    katalogEintraege: katalog.eintraege,
    katalogStand: katalog.stand
  });

  // ── (b) Kreditvotum: deterministischer Kern, Regulatorik eingebettet ────
  const votum = baueKreditvotum(fullErgaenzt, regulatorik, { heute: stichtag, bearbeiter });

  // ── (c) Bilanzabgleich der Banken des Falls ─────────────────────────────
  const bilanzKontext = await ladeBilanzKontext(banken ?? [], orgId);
  const bilanzabgleich = bewerteBankBilanzen(banken ?? [], {
    ...bilanzKontext,
    heute: stichtag
  });

  const z = regulatorik.zusammenfassung;
  const regulatorikKurz = {
    ampel: z.ampel,
    erfuellt: z.erfuellt,
    verletzt: z.verletzt,
    manuell: z.manuell,
    nichtAnwendbar: z.nichtAnwendbar,
    katalogStand: regulatorik.katalogStand,
    erstelltAm: regulatorik.erstelltAm,
    blocker: regulatorik.befunde
      .filter((b) => b.status === 'verletzt' && b.schwere === 'blocker')
      .map((b) => ({ regelId: b.regelId, titel: b.titel, begruendung: b.begruendung })),
    befunde: regulatorik.befunde
  };

  const votumKurz = {
    ampel: votum.gesamteinschaetzung.ampel,
    punkte: votum.gesamteinschaetzung.punkte,
    empfehlung: votum.gesamteinschaetzung.empfehlung,
    risikenHoch: votum.risiken.filter((r) => r.schwere === 'hoch').length,
    kennzahlen: votum.kennzahlen,
    staerken: votum.staerken,
    risiken: votum.risiken,
    auflagenVorschlaege: votum.auflagenVorschlaege,
    erstelltAm: votum.erstelltAm
  };

  return { regulatorik, votum, bilanzabgleich, regulatorikKurz, votumKurz, fullErgaenzt };
}

/**
 * Pflichtsenke der Lern-Konvention (src/server/bibiWissen.js): jede gewonnene
 * Erkenntnis wandert in die Wissensdatenbank. Gespeichert werden
 *   • K.O.-Kriterien einer Bank für diesen Falltyp   → typ 'produktregel'
 *   • Regulatorik-Blocker des Falls                  → typ 'erkenntnis'
 *   • rote Bilanz-/Finanzstärke-Ampeln einer Bank    → typ 'erkenntnis'
 *
 * Fehler beim Lernen dürfen den Report NIE blockieren (Muster wie
 * api/ai/beziehung-vorschlag.js) — sie werden geloggt und verworfen.
 *
 * @returns {Promise<{gespeichert:number, unveraendert:number, fehler:number}>}
 */
export async function lerneErkenntnisse({
  caseDoc,
  orgId,
  regulatorik,
  bilanzabgleich,
  banken,
  autor
}) {
  const zaehler = { gespeichert: 0, unveraendert: 0, fehler: 0 };
  const referenz = `wissensabgleich:${String(caseDoc?._id ?? '')}`;
  const falltyp = [caseDoc?.modul ?? 'baufi', caseDoc?.zweck ?? ''].filter(Boolean).join(' / ');
  const stand = new Date().toISOString().slice(0, 10);

  const eintraege = [];

  // 1. K.O.-Kriterien je Bank (aus der Bank-Machbarkeits-Engine).
  for (const bank of banken ?? []) {
    for (const ko of bank.koKriterien ?? []) {
      eintraege.push({
        typ: 'produktregel',
        titel: `K.O.-Kriterium »${ko.kriterium}« — ${bank.bankName ?? bank.bankId}`,
        anbieter: String(bank.bankName ?? ''),
        bankId: bank.bankId ? String(bank.bankId) : undefined,
        daten: {
          kriterium: ko.kriterium,
          schwere: ko.schwere,
          falltyp,
          begruendung: ko.begruendung,
          belege: ko.belege ?? []
        },
        tags: ['bankregel', 'ko', 'wissensabgleich'],
        quelle: { art: 'analyse', referenz },
        stand,
        erstelltVon: autor
      });
    }
  }

  // 2. Regulatorik-Blocker des Falls.
  for (const befund of regulatorik?.befunde ?? []) {
    if (befund.status !== 'verletzt' || befund.schwere !== 'blocker') continue;
    eintraege.push({
      typ: 'erkenntnis',
      titel: `Regulatorik-Blocker: ${befund.titel}`,
      daten: {
        regelId: befund.regelId,
        rechtsgrundlage: befund.rechtsgrundlage,
        falltyp,
        begruendung: befund.begruendung,
        belege: befund.belege ?? [],
        hinweisFuerBank: befund.hinweisFuerBank
      },
      tags: ['regulatorik', 'blocker', 'wissensabgleich'],
      quelle: { art: 'analyse', referenz },
      stand,
      erstelltVon: autor
    });
  }

  // 3. Rote Bilanz-/Finanzstärke-Ampeln (nur rot — gelb/na wäre nur Rauschen).
  for (const zeile of bilanzabgleich?.banken ?? []) {
    if (zeile.ampel !== 'rot') continue;
    eintraege.push({
      typ: 'erkenntnis',
      titel: `Finanzstärke rot: ${zeile.bankName}`,
      anbieter: String(zeile.bankName ?? ''),
      bankId: zeile.bankId ? String(zeile.bankId) : undefined,
      daten: {
        quelleDerAmpel: zeile.quelle,
        jahr: zeile.jahr,
        kennzahlen: zeile.kennzahlen,
        teilAmpeln: zeile.teilAmpeln?.filter((t) => t.ampel === 'rot') ?? [],
        hinweise: zeile.hinweise
      },
      tags: ['bilanz', 'finanzstaerke', 'wissensabgleich'],
      quelle: { art: 'analyse', referenz },
      stand,
      erstelltVon: autor
    });
  }

  for (const eintrag of eintraege.slice(0, LERN_DECKEL)) {
    try {
      const erg = await wissenSpeichern({
        ...eintrag,
        ...(orgId ? { organizationId: String(orgId) } : {})
      });
      if (erg.status === 'unveraendert') zaehler.unveraendert += 1;
      else zaehler.gespeichert += 1;
    } catch (fehler) {
      zaehler.fehler += 1;
      console.error('[pruefungen/lerneErkenntnisse]', fehler?.message || fehler);
    }
  }

  return { ...zaehler, angeboten: eintraege.length, deckel: LERN_DECKEL };
}
