// ─────────────────────────────────────────────────────────────────────────────
// Zentraler Wissensabgleich — Port von easyhypo/lib/antrag/wissensabgleich.ts.
//
// Reine Orchestrierungs-Funktion OHNE I/O: komponiert die Wissensquellen zu
// EINEM konsolidierten Report je Vorgang.
//
//   1. Antragsreife      antragsreife(full, dokumente)      ./antragsreife.js
//   2. Regulatorik       (optional, injiziert — s. u.)
//   3. Kreditvotum       (optional, injiziert — s. u.)
//   4. Bank-Machbarkeit  pruefeBankMachbarkeit(...) je Bank ./bankMachbarkeit.js
//      (+ Strategien     ermittleStrategien(full)           ./strategien.js)
//
// ⚑ ABWEICHUNG ZUM ORIGINAL (bewusst, dokumentiert):
// Die Regulatorik-Engine (lib/regulierung/regelPruefung.ts, 915 Z.) und die
// Kreditvotum-Engine (lib/votum/votumEngine.ts, 913 Z.) sind im Suite-Nachbau
// NICHT mitportiert. Sie werden als optionaler Kontext (ctx.regulatorik /
// ctx.votum) hereingereicht; fehlen sie, meldet der Report sie ehrlich als
// „nicht verfügbar" (verfuegbar: false) — und die Gesamtampel wird dann NIE
// grün, sondern höchstens gelb. Kein Scheingrün durch fehlende Prüfquellen.
// ─────────────────────────────────────────────────────────────────────────────
import { antragsreife } from './antragsreife';
import { pruefeBankMachbarkeit, ABDECKUNG_GRUEN_SCHWELLE } from './bankMachbarkeit';
import { ermittleStrategien } from './strategien';

const AMPEL_RANG = { gruen: 0, gelb: 1, rot: 2 };

function schlechteste(...ampeln) {
  let s = 'gruen';
  for (const a of ampeln) {
    if (a && AMPEL_RANG[a] > AMPEL_RANG[s]) s = a;
  }

  return s;
}

/**
 * Baut den konsolidierten Wissensabgleich-Report eines Vorgangs.
 * Rein, deterministisch (bei fixem ctx.heute), ohne DB/Fetch.
 *
 * @param {object} full vollständiger Vorgang
 * @param {{dokumente?:Array, banken?:Array, heute?:Date, regulatorik?:object, votum?:object}} ctx
 */
export function baueWissensabgleich(full, ctx) {
  const heute = ctx?.heute ?? new Date();
  const stand = heute.toISOString();
  const dokumente = ctx?.dokumente ?? [];

  // ── Quelle 1 (+ Strategien) ──────────────────────────────────────────
  const reife = antragsreife(full, dokumente);
  const strategien = ermittleStrategien(full);

  // ── Quellen 2/3: nur, wenn injiziert (s. Kopf-Kommentar) ─────────────
  const regVerfuegbar = !!ctx?.regulatorik;
  const votumVerfuegbar = !!ctx?.votum;
  const regAmpel = regVerfuegbar ? ctx.regulatorik.ampel : undefined;
  const votumAmpel = votumVerfuegbar ? ctx.votum.ampel : undefined;

  // ── Quelle 4: Bank-Machbarkeit je Bank ───────────────────────────────
  const banken = (ctx?.banken ?? []).map((b) =>
    pruefeBankMachbarkeit(b.body, b.regeln, {
      bankId: b.bankId,
      bankName: b.bankName,
      regulatorikAmpel: regAmpel,
      votumAmpel,
      now: heute
    })
  );

  // offeneDatenpunkte: über alle Banken dedupliziert (feldPfad), Bank-Bezug gesammelt.
  const punktProPfad = new Map();
  for (const bank of banken) {
    for (const p of bank.fehlendeDatenpunkte) {
      const vorhanden = punktProPfad.get(p.feldPfad);
      const bankName = bank.bankName ?? bank.bankId;
      if (vorhanden) {
        if (!vorhanden.banken.includes(bankName)) vorhanden.banken.push(bankName);
      } else {
        punktProPfad.set(p.feldPfad, {
          feldPfad: p.feldPfad,
          kriterium: p.kriterium,
          label: p.label,
          banken: [bankName]
        });
      }
    }
  }
  const offeneDatenpunkte = [...punktProPfad.values()].sort(
    (a, b) => b.banken.length - a.banken.length || a.feldPfad.localeCompare(b.feldPfad, 'de')
  );

  const abdeckungDurchschnitt =
    banken.length === 0
      ? 0
      : Math.round(banken.reduce((s, b) => s + b.abdeckung.prozent, 0) / banken.length);

  const zaehler = {
    banken: banken.length,
    gruen: banken.filter((b) => b.ampel === 'gruen').length,
    gelb: banken.filter((b) => b.ampel === 'gelb').length,
    rot: banken.filter((b) => b.ampel === 'rot').length,
    koGesperrt: banken.filter((b) => b.koGesperrt).length,
    regelnGesamt: banken.reduce((s, b) => s + b.regelAnzahl, 0)
  };

  // ── Gesamtampel ──────────────────────────────────────────────────────
  // rot:  Regulatorik/Votum rot ODER alle regel-geprüften Banken KO-gesperrt.
  // gelb: Reife-Schwelle nicht erreicht, gelbe Quelle, dünne Abdeckung — oder
  //       (Nachbau-Zusatz) eine der Prüfquellen ist gar nicht verfügbar.
  const bankenMitRegeln = banken.filter((b) => b.regelAnzahl > 0);
  const alleKo = bankenMitRegeln.length > 0 && bankenMitRegeln.every((b) => b.koGesperrt);
  let gesamtAmpel = schlechteste(regAmpel, votumAmpel);
  if (alleKo) gesamtAmpel = 'rot';
  if (gesamtAmpel === 'gruen') {
    const abdeckungDuenn = banken.length > 0 && abdeckungDurchschnitt < ABDECKUNG_GRUEN_SCHWELLE;
    const quellenFehlen = !regVerfuegbar || !votumVerfuegbar;
    if (!reife.schwelleErreicht || abdeckungDuenn || zaehler.koGesperrt > 0 || quellenFehlen) {
      gesamtAmpel = 'gelb';
    }
  }

  // Quellen-Stand: max. stand über alle Bank-Regeln (Staleness-Erkennung).
  let bankRegelMaxStand = '';
  for (const b of ctx?.banken ?? []) {
    for (const r of b.regeln ?? []) {
      const s = String(r.stand ?? '');
      if (s > bankRegelMaxStand) bankRegelMaxStand = s;
    }
  }

  return {
    stand,
    gesamtAmpel,
    reife,
    regulatorik: regVerfuegbar
      ? { verfuegbar: true, ...ctx.regulatorik }
      : {
          verfuegbar: false,
          ampel: undefined,
          erfuellt: 0,
          verletzt: 0,
          manuell: 0,
          katalogStand: '',
          hinweis:
            'Regulatorik-Prüfung läuft weiterhin in easyhypo — im Suite-Nachbau noch nicht verdrahtet.'
        },
    votum: votumVerfuegbar
      ? { verfuegbar: true, ...ctx.votum }
      : {
          verfuegbar: false,
          ampel: undefined,
          punkte: undefined,
          risikenHoch: 0,
          hinweis:
            'Kreditvotum-Engine läuft weiterhin in easyhypo — im Suite-Nachbau noch nicht verdrahtet.'
        },
    strategien: { gesamt: strategien.zaehler.gesamt, autoAnlage: strategien.zaehler.autoAnlage },
    banken,
    offeneDatenpunkte,
    abdeckungDurchschnitt,
    reifeScore: reife.score,
    schwelleErreicht: reife.schwelleErreicht,
    zaehler,
    quellenStand: {
      katalogStand: regVerfuegbar ? (ctx.regulatorik.katalogStand ?? '') : '',
      bankRegelMaxStand
    }
  };
}
