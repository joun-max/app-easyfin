// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum-Engine V2 — 1:1-Port von
// easyhypo-cowork/lib/votum/votumEngine.ts (913 Z.).
//
// Reine, I/O-freie Funktion `baueKreditvotum(full, regulatorik, opts)` auf Basis
// des Voll-Aggregats eines Vorgangs. Das RegulatorikErgebnis kommt von außen
// (./regulatorik.js) und wird 1:1 ins Votum eingebettet — das Votum ist der
// KONSUMENT der Regulatorik, nicht umgekehrt.
//
// Determinismus: keine LLM-Calls, keine I/O, `heute` injizierbar (Tests).
// Die KI-Route /api/pro/kreditvotum.js bleibt unangetastet: sie ist die
// ERKLÄRENDE Schicht, diese Engine der reproduzierbare Kern (Punkte + Ampel).
//
// ⚑ jur. Freigabe offen — `empfehlung`, `staerken`, `risiken` und
//   `auflagenVorschlaege` sind kundennahe Texte und wörtlich aus dem Original
//   übernommen.
//
// ── Punktesystem gesamteinschaetzung.punkte (0–100, Basis 50) ─────────────
//  1) Beleihungsauslauf (MW bevorzugt, sonst KP):
//       ≤ 60 % +15 | ≤ 80 % +8 | ≤ 90 % +2 | ≤ 100 % −6 | > 100 % −15 | unbekannt 0
//  2) DSTI: ≤ 30 % +10 | ≤ 40 % +5 | ≤ 50 % −6 | > 50 % −15 | unbekannt 0
//  3) Haushaltsüberschuss mtl.: ≥ 500 € +10 | ≥ 0 € +4 | < 0 € −20 | unbekannt 0
//  4) EK-Quote: ≥ 20 % +8 | ≥ 10 % +4 | sonst 0
//  5) Beschäftigungsstabilität (bester Wert im Haushalt):
//       Beamter auf Lebenszeit ODER unbefristet ≥ 5 Jahre +10 | unbefristet +5
//       | Rentner +2 | sonst 0
//     Malus je Antragsteller (nur der jeweils schwerste):
//       befristet −6 | Selbstständigkeit < 3 Jahre −6 | Probezeit −5 | Elternzeit −4
//  6) Liquiditätspuffer (Bankguthaben ≥ 6 Monatsraten Kapitaldienst
//     UND ≥ 10.000 €): +5
//  7) PEP-Bezug im Haushalt: −3
//  8) Regulatorik-Ampel: gruen +5 | gelb −10 | rot −25
//  Ergebnis wird auf [0, 100] geklemmt und gerundet.
//
// ── Ampel-Regel (Vorgabe) ─────────────────────────────────────────────────
//  rot  : regulatorik.ampel === 'rot' ODER haushaltsUeberschussMtl < 0
//  gelb : mind. ein Risiko der Schwere 'hoch' ODER regulatorik.ampel === 'gelb'
//  gruen: sonst
// ─────────────────────────────────────────────────────────────────────────────

/** Beschäftigungsgruppen (Reihenfolge = Auswertungsreihenfolge). */
export const BESCHAEFTIGUNGS_GRUPPEN = [
  'angestellt',
  'selbststaendig',
  'beamter',
  'rentner',
  'sonstig'
];

/** Risiko-Schweren. */
export const RISIKO_SCHWEREN = ['gering', 'mittel', 'hoch'];

/** Votum-Ampeln. */
export const VOTUM_AMPELN = ['gruen', 'gelb', 'rot'];

// ── Defensive Zahl-/Datums-Hilfen ────────────────────────────────────────────

/** Tolerantes Zahlen-Parsing ('1.234,56' | 1234.56); undefined statt NaN. */
function zahl(v) {
  if (v === null || v === undefined || v === '' || typeof v === 'boolean') return undefined;
  const n =
    typeof v === 'string'
      ? Number(
          v
            .replace(/[\s€]/g, '')
            .replace(/\.(?=\d{3}\b)/g, '')
            .replace(',', '.')
        )
      : Number(v);

  return Number.isFinite(n) ? n : undefined;
}

/** Zahl mit Fallback 0 (Summenbildung). */
function z0(v) {
  return zahl(v) ?? 0;
}

function rund(n, stellen = 2) {
  const f = 10 ** stellen;

  return Math.round(n * f) / f;
}

function istBelegt(v) {
  return v !== undefined && v !== null && String(v).trim() !== '';
}

/** 'ja'/'true'/'1'/'on'/true → true (Checkbox-/Radio-Persistenz tolerant). */
function istJa(v) {
  if (v === true) return true;
  const s = String(v ?? '')
    .trim()
    .toLowerCase();

  return s === 'ja' || s === 'true' || s === '1' || s === 'on';
}

function parseDatum(iso) {
  if (!istBelegt(iso)) return null;
  const d = new Date(String(iso));

  return Number.isNaN(d.getTime()) ? null : d;
}

/** Volle Jahre zwischen `von` und `bis` (Alter, Betriebszugehörigkeit). */
function jahreZwischen(von, bis) {
  let j = bis.getFullYear() - von.getFullYear();
  const vorGeburtstag =
    bis.getMonth() < von.getMonth() ||
    (bis.getMonth() === von.getMonth() && bis.getDate() < von.getDate());
  if (vorGeburtstag) j -= 1;

  return j;
}

/**
 * Summe über ein workflowState-Array (Mixed!): erstes belegtes Summenfeld
 * je Eintrag gewinnt; Feldnamen zur Laufzeit tolerant, Fallback 0.
 */
function summeTolerant(arr, felder) {
  if (!Array.isArray(arr)) return 0;
  let s = 0;
  for (const item of arr) {
    if (item === null || typeof item !== 'object') continue;
    for (const f of felder) {
      const n = zahl(item[f]);
      if (n !== undefined) {
        s += n;
        break;
      }
    }
  }

  return rund(s);
}

const fmtEur = (n) =>
  new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(Math.round(n));

// ── Antragsteller-Ableitungen ────────────────────────────────────────────────

/** Beschäftigungsgruppe aus beschaeftigungsart + beamtenstatus. */
function beschaeftigungsGruppe(a) {
  const beamtenstatus = a.beamtenstatus;
  const art = String(a.beschaeftigungsart ?? '').toLowerCase();
  if (beamtenstatus?.aktiv === true || art.includes('beamt')) return 'beamter';
  if (art.includes('selbst') || art.includes('freiberuf')) return 'selbststaendig';
  if (art.includes('rentner') || art.includes('pension')) return 'rentner';
  if (art.includes('angestellt') || art.includes('arbeiter')) return 'angestellt';

  return 'sonstig';
}

function baueAntragstellerProfil(a, nebenbesch, heute) {
  const art = a.art === 'firma' ? 'firma' : 'person';
  const name =
    art === 'firma'
      ? String(a.firma ?? '').trim() || `${a.vorname ?? ''} ${a.nachname ?? ''}`.trim()
      : `${a.vorname ?? ''} ${a.nachname ?? ''}`.trim();

  const geburt = parseDatum(a.geburtsdatum);
  const alter = geburt ? Math.max(0, jahreZwischen(geburt, heute)) : undefined;

  const gruppe = beschaeftigungsGruppe(a);
  const beamtenstatus = a.beamtenstatus;
  const beamterLebenszeit =
    beamtenstatus?.aktiv === true && beamtenstatus?.verhaeltnis === 'lebenszeit';

  const probezeitEnde = parseDatum(a.probezeitEndeIso);
  const probezeitLaeuft =
    istJa(a.probezeit) || (probezeitEnde !== null && probezeitEnde.getTime() > heute.getTime());
  const befristet = a.beschaeftigungsStatus === 'befristet';

  const elternzeitEnde = parseDatum(a.elternzeitEndeIso);
  const elternzeitAktiv =
    String(a.beschaeftigungsart ?? '')
      .toLowerCase()
      .includes('elternzeit') ||
    (elternzeitEnde !== null && elternzeitEnde.getTime() > heute.getTime());

  const agSeit = parseDatum(a.arbeitgeberSeit);
  const beschaeftigtJahre = agSeit ? Math.max(0, jahreZwischen(agSeit, heute)) : undefined;
  const selbstSeit = parseDatum(a.selbststaendigSeit);
  const selbststaendigJahre = selbstSeit
    ? Math.max(0, jahreZwischen(selbstSeit, heute))
    : undefined;

  // Aufenthaltstitel: Befristungsdatum belegt → befristet; Titel ohne Datum → unbefristet.
  const aufenthaltstitelBefristet = istBelegt(a.aufenthaltstitelBefristetBis)
    ? true
    : istBelegt(a.aufenthaltstitel)
      ? String(a.aufenthaltstitel).toLowerCase().includes('befristet')
      : undefined;

  // Selbständige/Freiberufler erfassen nettoeinkommen als JAHRESWERT → ÷ 12.
  // Bewusst der Roh-art-Check (nicht `gruppe`), da beamtenstatus.aktiv die
  // Gruppe überschreiben kann, die Jahresbasis aber allein an der
  // beschaeftigungsart hängt.
  const artLc = String(a.beschaeftigungsart ?? '').toLowerCase();
  const nettoJahresbasis = artLc.includes('selbst') || artLc.includes('freiberuf');
  const nettoRoh = zahl(a.nettoeinkommen);
  const nettoMtl =
    nettoRoh !== undefined
      ? nettoJahresbasis
        ? rund(nettoRoh / 12)
        : nettoRoh
      : zahl(a.nettoeinkommenAvg);
  const rentenTeile = [zahl(a.gesetzlicheRente), zahl(a.privateRente), zahl(a.sonstigeRente)];
  const rentenMtl = rentenTeile.some((r) => r !== undefined)
    ? rund(rentenTeile.reduce((s, r) => s + (r ?? 0), 0))
    : undefined;

  // Nebenbeschäftigungen dieses AT: monatliche Beträge tolerant aus details (Mixed).
  const eigene = nebenbesch.filter(
    (nb) =>
      String(nb.antragstellerId ?? '') === String(a._id ?? '__') ||
      (nb.atIndex !== undefined && Number(nb.atIndex) === Number(a.position))
  );
  const sonstigesRoh = eigene.reduce((s, nb) => {
    const det = nb.details ?? {};
    for (const f of ['einkommenMtl', 'nettoMtl', 'betragMtl', 'monatlich', 'einnahmenMtl']) {
      const n = zahl(det[f]);
      if (n !== undefined) return s + n;
    }

    return s;
  }, 0);
  const sonstigesMtl = sonstigesRoh > 0 ? rund(sonstigesRoh) : undefined;

  const pep = istBelegt(a.pep) ? String(a.pep) : undefined;

  return {
    roh: a,
    elternzeitAktiv,
    selbststaendigJahre,
    beschaeftigtJahre,
    beamterLebenszeit,
    pepBezug: pep !== undefined && pep !== 'keinBezug',
    profil: {
      position: Number(a.position ?? 1),
      art,
      name: name || `Antragsteller ${a.position ?? '?'}`,
      alter,
      familienstand: istBelegt(a.familienstand) ? String(a.familienstand) : undefined,
      guetertrennung: istBelegt(a.guetertrennung) ? String(a.guetertrennung) : undefined,
      pep,
      staatsangehoerigkeit: istBelegt(a.staatsangehoerigkeit)
        ? String(a.staatsangehoerigkeit)
        : undefined,
      aufenthaltstitelBefristet,
      beschaeftigung: {
        gruppe,
        art: istBelegt(a.beschaeftigungsart) ? String(a.beschaeftigungsart) : undefined,
        status: istBelegt(a.beschaeftigungsStatus) ? String(a.beschaeftigungsStatus) : undefined,
        arbeitgeberSeit: istBelegt(a.arbeitgeberSeit) ? String(a.arbeitgeberSeit) : undefined,
        probezeitLaeuft: probezeitLaeuft || undefined,
        befristet: befristet || undefined
      },
      einkommen: { nettoMtl, rentenMtl, sonstigesMtl },
      beziehungFirma: istBelegt(a.beziehungGeschaeftstaetigkeit)
        ? String(a.beziehungGeschaeftstaetigkeit)
        : undefined
    }
  };
}

// ── Objekt-Ableitung ─────────────────────────────────────────────────────────

function baueObjektProfil(im, darlehen) {
  const eigene = darlehen.filter((d) => String(d.immobilieId ?? '') === String(im._id ?? '__'));
  const restschuld = eigene.reduce(
    (s, d) => s + (zahl(d.restschuldAktuell) ?? zahl(d.restschuldAbloese) ?? 0),
    0
  );
  const adresse = [
    [im.strasse, im.hausnr].filter(istBelegt).join(' '),
    [im.plz, im.ort].filter(istBelegt).join(' ')
  ]
    .filter((t) => t.trim() !== '')
    .join(', ');

  return {
    label: String(im.label ?? '') || String(im.objektart ?? 'Objekt'),
    typ: istBelegt(im.typ) ? String(im.typ) : undefined,
    objektart: istBelegt(im.objektart) ? String(im.objektart) : undefined,
    nutzung: istBelegt(im.nutzung) ? String(im.nutzung) : undefined,
    adresse: adresse || undefined,
    kaufpreis: zahl(im.kaufpreis),
    marktwert: zahl(im.marktwert),
    flaeche: zahl(im.flaeche),
    baujahr: zahl(im.baujahr),
    mieteinnahmenMtl: zahl(im.mieteinnahmen),
    restschuldBestand: im.typ === 'bestand' && restschuld > 0 ? rund(restschuld) : undefined
  };
}

// ── Hauptfunktion ────────────────────────────────────────────────────────────

/**
 * Deterministisches Kreditvotum V2.
 *
 * @param {object} full Voll-Aggregat des Vorgangs
 * @param {object} regulatorik Ergebnis von pruefeRegulatorik() (./regulatorik.js)
 * @param {{heute?:Date, bearbeiter?:string}} [opts]
 * @returns {object} KreditvotumV2
 */
export function baueKreditvotum(full, regulatorik, opts) {
  const heute = opts?.heute ?? new Date();
  const c = full ?? {};
  const reg = regulatorik ?? { befunde: [], zusammenfassung: {} };

  const antragstellerRoh = c.antragsteller ?? [];
  const nebenbesch = c.nebenbeschaeftigungen ?? [];
  const immobilien = c.immobilien ?? [];
  const darlehen = c.darlehen ?? [];
  const verbindlichkeitenRoh = c.verbindlichkeiten ?? [];
  const fahrzeuge = c.fahrzeuge ?? [];
  const bausparvertraege = c.bausparvertraege ?? [];
  const workflowState = c.workflowState ?? {};

  const ats = antragstellerRoh.map((a) => baueAntragstellerProfil(a, nebenbesch, heute));
  const personen = ats.filter((x) => x.profil.art === 'person');

  // ── Objekte: Wunschobjekt zuerst, Rest = weitereObjekte
  const objektRoh = immobilien.find((i) => i.typ === 'wunsch') ?? immobilien[0];
  const objekt = objektRoh ? baueObjektProfil(objektRoh, darlehen) : undefined;
  const weitereObjekte = immobilien
    .filter((i) => i !== objektRoh)
    .map((i) => baueObjektProfil(i, darlehen));

  // ── Finanzierung: neue Darlehen ─────────────────────────────────────────
  const wunschIds = new Set(
    immobilien.filter((i) => i.typ === 'wunsch').map((i) => String(i._id ?? ''))
  );
  const bestandIds = new Set(
    immobilien.filter((i) => i.typ === 'bestand').map((i) => String(i._id ?? ''))
  );

  let neueDarlehen = darlehen
    .filter((d) => wunschIds.has(String(d.immobilieId ?? '')))
    .map((d) => ({
      geber: istBelegt(d.geber) ? String(d.geber) : undefined,
      betrag: zahl(d.darlehensbetrag) ?? zahl(d.grundschuld) ?? 0,
      sollzins: zahl(d.sollzins),
      rate: zahl(d.rate),
      zinsbindungJahre: zahl(d.zinsbindungJahre),
      laufzeitJahre: zahl(d.laufzeitJahre)
    }))
    .filter((d) => d.betrag > 0);

  // EasyKredit-Modul: Wunschbetrag aus kreditDaten (Mixed).
  if (neueDarlehen.length === 0 && c.modul === 'kredit') {
    const kd = c.kreditDaten ?? {};
    for (const key of [
      'finanzierungsbedarf',
      'wunschbetrag',
      'kreditbetrag',
      'betrag',
      'darlehensbetrag'
    ]) {
      const n = zahl(kd[key]);
      if (n !== undefined && n > 0) {
        neueDarlehen = [
          {
            betrag: n,
            rate: zahl(kd.rate) ?? zahl(kd.rateMtl),
            laufzeitJahre: zahl(kd.laufzeitJahre)
          }
        ];
        break;
      }
    }
  }

  // Anschluss/Umschuldung ohne Wunschobjekt: Ablösevolumen der Bestandsdarlehen
  // = neue Darlehenssumme (Annahme, dokumentiert).
  let bestandAlsNeuGenutzt = false;
  if (
    neueDarlehen.length === 0 &&
    (String(c.zweck) === 'Anschlussfinanzierung' || String(c.zweck) === 'Umschuldung')
  ) {
    neueDarlehen = darlehen
      .filter((d) => bestandIds.size === 0 || bestandIds.has(String(d.immobilieId ?? '')))
      .map((d) => ({
        geber: istBelegt(d.geber) ? String(d.geber) : undefined,
        betrag: zahl(d.restschuldAbloese) ?? zahl(d.restschuldAktuell) ?? 0,
        sollzins: zahl(d.sollzins),
        rate: zahl(d.rate),
        zinsbindungJahre: zahl(d.zinsbindungJahre),
        laufzeitJahre: zahl(d.laufzeitJahre)
      }))
      .filter((d) => d.betrag > 0);
    bestandAlsNeuGenutzt = neueDarlehen.length > 0;
  }

  const summeNeu = rund(neueDarlehen.reduce((s, d) => s + d.betrag, 0));

  // Kaufnebenkosten in € aus Case.kaufnebenkosten-Prozentsätzen (nur wenn belegt).
  const nk = c.kaufnebenkosten;
  const kaufpreis = objekt?.kaufpreis;
  const kaufnebenkosten =
    nk && kaufpreis !== undefined && kaufpreis > 0
      ? rund(
          (kaufpreis *
            (z0(nk.grunderwerbsteuerProzent) + z0(nk.notarProzent) + z0(nk.maklerProzent))) /
            100
        )
      : undefined;

  // EK-Einsatz = Gesamtkosten − neue Darlehen (nur bei bekanntem Kaufpreis).
  const gesamtkosten =
    kaufpreis !== undefined && kaufpreis > 0 ? kaufpreis + (kaufnebenkosten ?? 0) : undefined;
  const eigenkapitalEinsatz =
    gesamtkosten !== undefined && summeNeu > 0
      ? rund(Math.max(0, gesamtkosten - summeNeu))
      : undefined;

  // ── Verbindlichkeiten ───────────────────────────────────────────────────
  const verbRestschuld = (v) => zahl(v.restschuld) ?? zahl(v.betrag) ?? 0;
  const verbindlichkeiten = {
    anzahl: verbindlichkeitenRoh.length,
    summeRestschuld: rund(verbindlichkeitenRoh.reduce((s, v) => s + verbRestschuld(v), 0)),
    summeRatenMtl: rund(verbindlichkeitenRoh.reduce((s, v) => s + z0(v.rate), 0)),
    davonAbzuloesen: rund(
      verbindlichkeitenRoh
        .filter((v) => v.vollstaendigAbloesen === true)
        .reduce((s, v) => s + verbRestschuld(v), 0)
    )
  };
  const verbleibendeVerbRaten = rund(
    verbindlichkeitenRoh
      .filter((v) => v.vollstaendigAbloesen !== true)
      .reduce((s, v) => s + z0(v.rate), 0)
  );

  // ── Vermögen (workflowState-Arrays Mixed → tolerant) ────────────────────
  const vermoegen = {
    bankguthaben: rund(z0(c.bankguthaben)),
    bausparSumme: rund(
      bausparvertraege.reduce((s, b) => s + (zahl(b.sparguthaben) ?? zahl(b.betrag) ?? 0), 0)
    ),
    lvRueckkaufSumme: summeTolerant(workflowState.lvVertraege, [
      'rkw',
      'rueckkaufswert',
      'wert',
      'betrag',
      'summe'
    ]),
    depotSumme: summeTolerant(workflowState.depotVermoegen, [
      'marktwert',
      'wert',
      'betrag',
      'summe'
    ]),
    sachwertSumme: summeTolerant(workflowState.sachwertVermoegen, [
      'marktwert',
      'wert',
      'betrag',
      'summe'
    ]),
    fahrzeugSumme: rund(fahrzeuge.filter((f) => f?.alsVermoegen !== false).reduce((s, f) => s + z0(f.marktwert), 0)) /* Fahrzeuge mit alsVermoegen:false (Betriebsvermögen einer Firma, Wert steckt in der Beteiligung) zählen nicht (Martin 01.10.2026) */
  };

  // ── Kennzahlen ──────────────────────────────────────────────────────────
  // BA-Formel bewusst lokal dupliziert (Entkopplung von der Regel-Prüfung):
  //   BA = Σ neue Darlehen / Kaufpreis (KP) bzw. Marktwert (MW) × 100.
  const marktwert = objekt?.marktwert;
  const beleihungsauslaufKP =
    summeNeu > 0 && kaufpreis !== undefined && kaufpreis > 0
      ? rund((summeNeu / kaufpreis) * 100, 1)
      : undefined;
  const beleihungsauslaufMW =
    summeNeu > 0 && marktwert !== undefined && marktwert > 0
      ? rund((summeNeu / marktwert) * 100, 1)
      : undefined;
  const baRelevant = beleihungsauslaufMW ?? beleihungsauslaufKP;

  const ekQuote =
    eigenkapitalEinsatz !== undefined &&
    kaufnebenkosten !== undefined &&
    gesamtkosten !== undefined &&
    gesamtkosten > 0
      ? rund((eigenkapitalEinsatz / gesamtkosten) * 100, 1)
      : undefined;

  // Kapitaldienst: Raten neue Darlehen + laufende Bestandsdarlehen (sofern nicht
  // bereits als "neu" gezählt) + verbleibende Verbindlichkeits-Raten.
  const ratenNeu = rund(neueDarlehen.reduce((s, d) => s + (d.rate ?? 0), 0));
  const ratenBestand = bestandAlsNeuGenutzt
    ? 0
    : rund(
        darlehen
          .filter((d) => bestandIds.has(String(d.immobilieId ?? '')))
          .reduce((s, d) => s + z0(d.rate), 0)
      );
  const kapitaldienstRoh = rund(ratenNeu + ratenBestand + verbleibendeVerbRaten);

  const nettoSumme = rund(personen.reduce((s, x) => s + (x.profil.einkommen.nettoMtl ?? 0), 0));
  const rentenSumme = rund(personen.reduce((s, x) => s + (x.profil.einkommen.rentenMtl ?? 0), 0));
  const sonstigesSumme = rund(
    personen.reduce((s, x) => s + (x.profil.einkommen.sonstigesMtl ?? 0), 0)
  );
  const mietSumme = rund(
    immobilien.filter((i) => i.typ === 'bestand').reduce((s, i) => s + z0(i.mieteinnahmen), 0)
  );
  const einnahmenMtl = nettoSumme + rentenSumme + sonstigesSumme + mietSumme;
  const lebenshaltung = zahl(c.lebenshaltungskostenMtl) ?? 0;

  const kapitaldienstMtl = kapitaldienstRoh > 0 ? kapitaldienstRoh : undefined;
  const haushaltsUeberschussMtl =
    einnahmenMtl > 0 || kapitaldienstRoh > 0
      ? rund(einnahmenMtl - kapitaldienstRoh - lebenshaltung)
      : undefined;

  // DSTI laut Vorgabe: Kapitaldienst / (Σ Nettoeinkommen + Renten).
  const dsti =
    kapitaldienstRoh > 0 && nettoSumme + rentenSumme > 0
      ? rund((kapitaldienstRoh / (nettoSumme + rentenSumme)) * 100, 1)
      : undefined;

  // Jahre bis Renteneintritt (Annahme: Regelaltersgrenze 67; Rentner = 0).
  const renteWerte = personen
    .map((x) =>
      x.profil.beschaeftigung.gruppe === 'rentner'
        ? 0
        : x.profil.alter !== undefined
          ? Math.max(0, 67 - x.profil.alter)
          : undefined
    )
    .filter((v) => v !== undefined);
  const jahreBisRenteMin = renteWerte.length > 0 ? Math.min(...renteWerte) : undefined;

  const kennzahlen = {
    beleihungsauslaufKP,
    beleihungsauslaufMW,
    ekQuote,
    haushaltsUeberschussMtl,
    dsti,
    kapitaldienstMtl,
    jahreBisRenteMin
  };

  // ── Stärken (regelbasiert, deterministische Reihenfolge) ────────────────
  const staerken = [];
  for (const x of personen) {
    const b = x.profil.beschaeftigung;
    if (x.beamterLebenszeit) {
      staerken.push(
        `${x.profil.name}: Beamter/Beamtin auf Lebenszeit — höchste Einkommenssicherheit.`
      );
    } else if (b.status === 'unbefristet' && (x.beschaeftigtJahre ?? 0) >= 5) {
      staerken.push(
        `${x.profil.name}: unbefristet beschäftigt mit ${x.beschaeftigtJahre} Jahren Betriebszugehörigkeit.`
      );
    }
    if (b.gruppe === 'selbststaendig' && (x.selbststaendigJahre ?? 0) >= 5) {
      staerken.push(
        `${x.profil.name}: etablierte Selbstständigkeit seit ${x.selbststaendigJahre} Jahren.`
      );
    }
  }
  const bank = vermoegen.bankguthaben ?? 0;
  const liquiditaetsPuffer = kapitaldienstRoh > 0 && bank >= 6 * kapitaldienstRoh && bank >= 10000;
  if (liquiditaetsPuffer) {
    staerken.push(
      `Hoher Liquiditätspuffer: ${fmtEur(bank)} € Bankguthaben decken mehr als 6 Monatsraten Kapitaldienst.`
    );
  }
  if (ekQuote !== undefined && ekQuote >= 20) {
    staerken.push(`Solide Eigenkapitalquote von ${ekQuote} % der Gesamtkosten.`);
  }
  if (baRelevant !== undefined && baRelevant <= 60) {
    staerken.push(`Niedriger Beleihungsauslauf von ${baRelevant} % — hoher Sicherheitenpuffer.`);
  }
  if (haushaltsUeberschussMtl !== undefined && haushaltsUeberschussMtl >= 500) {
    staerken.push(`Deutlicher Haushaltsüberschuss von ${fmtEur(haushaltsUeberschussMtl)} €/Monat.`);
  }
  if (mietSumme > 0) {
    staerken.push(
      `Zusätzliche Mieteinnahmen von ${fmtEur(mietSumme)} €/Monat aus Bestandsobjekten.`
    );
  }
  const zusatzVermoegen =
    (vermoegen.bausparSumme ?? 0) +
    (vermoegen.lvRueckkaufSumme ?? 0) +
    (vermoegen.depotSumme ?? 0) +
    (vermoegen.sachwertSumme ?? 0);
  if (zusatzVermoegen >= 50000) {
    staerken.push(
      `Nennenswertes Zusatzvermögen (Bauspar/LV/Depot/Sachwerte) von ${fmtEur(zusatzVermoegen)} €.`
    );
  }

  // ── Risiken (regelbasiert; hoch → mittel → gering sortiert) ─────────────
  const risiken = [];
  if (haushaltsUeberschussMtl !== undefined && haushaltsUeberschussMtl < 0) {
    risiken.push({
      text: `Negativer Haushaltsüberschuss von ${fmtEur(haushaltsUeberschussMtl)} €/Monat — Kapitaldienst nicht gedeckt.`,
      schwere: 'hoch'
    });
  }
  if (baRelevant !== undefined && baRelevant > 100) {
    risiken.push({
      text: `Beleihungsauslauf ${baRelevant} % — Darlehen übersteigt den Objektwert (110 %-Finanzierung).`,
      schwere: 'hoch'
    });
  } else if (baRelevant !== undefined && baRelevant > 90) {
    risiken.push({
      text: `Hoher Beleihungsauslauf von ${baRelevant} % (> 90 %).`,
      schwere: 'hoch'
    });
  } else if (baRelevant !== undefined && baRelevant > 80) {
    risiken.push({
      text: `Erhöhter Beleihungsauslauf von ${baRelevant} % (> 80 %).`,
      schwere: 'mittel'
    });
  }
  if (dsti !== undefined && dsti > 50) {
    risiken.push({ text: `Sehr hohe Schuldendienstquote (DSTI) von ${dsti} %.`, schwere: 'hoch' });
  } else if (dsti !== undefined && dsti > 40) {
    risiken.push({ text: `Erhöhte Schuldendienstquote (DSTI) von ${dsti} %.`, schwere: 'mittel' });
  }
  for (const x of personen) {
    const b = x.profil.beschaeftigung;
    if (b.befristet) {
      risiken.push({ text: `${x.profil.name}: befristetes Arbeitsverhältnis.`, schwere: 'mittel' });
    }
    if (b.probezeitLaeuft) {
      risiken.push({ text: `${x.profil.name}: Probezeit läuft noch.`, schwere: 'mittel' });
    }
    if (x.elternzeitAktiv) {
      risiken.push({
        text: `${x.profil.name}: Elternzeit aktiv — reduziertes Haushaltseinkommen.`,
        schwere: 'mittel'
      });
    }
    if (
      b.gruppe === 'selbststaendig' &&
      x.selbststaendigJahre !== undefined &&
      x.selbststaendigJahre < 3
    ) {
      risiken.push({
        text: `${x.profil.name}: Selbstständigkeit erst seit ${x.selbststaendigJahre} Jahr(en) (< 3 Jahre).`,
        schwere: 'mittel'
      });
    }
    if (x.pepBezug) {
      risiken.push({
        text: `${x.profil.name}: PEP-Bezug (${x.profil.pep}) — verstärkte GwG-Sorgfaltspflichten.`,
        schwere: 'mittel'
      });
    }
    if (x.profil.aufenthaltstitelBefristet === true) {
      risiken.push({ text: `${x.profil.name}: befristeter Aufenthaltstitel.`, schwere: 'mittel' });
    }
  }
  const maxZinsbindung = neueDarlehen.reduce(
    (m, d) => Math.max(m, d.zinsbindungJahre ?? d.laufzeitJahre ?? 0),
    0
  );
  if (
    jahreBisRenteMin !== undefined &&
    maxZinsbindung > 0 &&
    jahreBisRenteMin < maxZinsbindung &&
    personen.some((x) => x.profil.beschaeftigung.gruppe !== 'rentner')
  ) {
    risiken.push({
      text: `Renteneintritt in ${jahreBisRenteMin} Jahr(en) fällt in die Zinsbindung (${maxZinsbindung} J.) — Kapitaldienst im Ruhestand nachweisen.`,
      schwere: 'mittel'
    });
  }
  if (nettoSumme + rentenSumme === 0 && personen.length > 0) {
    risiken.push({ text: 'Kein laufendes Einkommen (Netto/Rente) erfasst.', schwere: 'mittel' });
  }
  if (
    verbleibendeVerbRaten > 0 &&
    nettoSumme + rentenSumme > 0 &&
    verbleibendeVerbRaten > 0.15 * (nettoSumme + rentenSumme)
  ) {
    risiken.push({
      text: `Bestehende Konsum-Raten von ${fmtEur(verbleibendeVerbRaten)} €/Monat belasten die Haushaltsrechnung spürbar.`,
      schwere: 'gering'
    });
  }
  const schwereRang = { hoch: 0, mittel: 1, gering: 2 };
  risiken.sort((a, b) => schwereRang[a.schwere] - schwereRang[b.schwere]);

  // ── Auflagen-Vorschläge ─────────────────────────────────────────────────
  const auflagen = [];
  if (verbindlichkeiten.davonAbzuloesen > 0) {
    auflagen.push(
      `Ablösung der markierten Verbindlichkeiten (${fmtEur(verbindlichkeiten.davonAbzuloesen)} €) als Auszahlungsvoraussetzung.`
    );
  }
  if (eigenkapitalEinsatz !== undefined && eigenkapitalEinsatz > 0) {
    auflagen.push(
      `Eigenkapitalnachweis über ${fmtEur(eigenkapitalEinsatz)} € inkl. Mittelherkunft (GwG) vorlegen.`
    );
  }
  if (personen.some((x) => x.pepBezug)) {
    auflagen.push('PEP-Status: verstärkte Sorgfaltspflichten nach GwG dokumentieren.');
  }
  if (personen.some((x) => x.profil.beschaeftigung.befristet)) {
    auflagen.push('Nachweis über Entfristung bzw. Verlängerung des befristeten Arbeitsvertrags.');
  }
  if (personen.some((x) => x.profil.beschaeftigung.probezeitLaeuft)) {
    auflagen.push('Arbeitgeberbestätigung über das Bestehen der Probezeit nachreichen.');
  }
  if (personen.some((x) => x.elternzeitAktiv)) {
    auflagen.push('Arbeitgeberbestätigung über den Wiedereinstieg nach der Elternzeit beibringen.');
  }
  if (personen.some((x) => istJa(x.profil.guetertrennung))) {
    auflagen.push('Ehevertrag/Nachweis der Gütertrennung zur Kreditakte nehmen.');
  }
  if (personen.some((x) => x.profil.aufenthaltstitelBefristet === true)) {
    auflagen.push('Kopie des Aufenthaltstitels; Verlängerung rechtzeitig vor Ablauf nachweisen.');
  }
  if (baRelevant !== undefined && baRelevant > 90) {
    auflagen.push(
      'Zusätzliche Sicherheiten oder höheren Eigenkapitaleinsatz prüfen (Beleihungsauslauf > 90 %).'
    );
  }
  // Anwendung der Regulatorik auf den Fall: jeder verletzte/manuelle Befund
  // liefert seinen Bank-Hinweis als Auflage.
  for (const befund of reg.befunde ?? []) {
    if (befund.status === 'verletzt' || befund.status === 'manuell') {
      if (befund.hinweisFuerBank) auflagen.push(befund.hinweisFuerBank);
      else if (befund.status === 'manuell') auflagen.push(`Manuelle Prüfung: ${befund.titel}.`);
    }
  }

  // ── Punkte (System s. Kopf-Kommentar) ───────────────────────────────────
  let punkte = 50;
  if (baRelevant !== undefined) {
    if (baRelevant <= 60) punkte += 15;
    else if (baRelevant <= 80) punkte += 8;
    else if (baRelevant <= 90) punkte += 2;
    else if (baRelevant <= 100) punkte -= 6;
    else punkte -= 15;
  }
  if (dsti !== undefined) {
    if (dsti <= 30) punkte += 10;
    else if (dsti <= 40) punkte += 5;
    else if (dsti <= 50) punkte -= 6;
    else punkte -= 15;
  }
  if (haushaltsUeberschussMtl !== undefined) {
    if (haushaltsUeberschussMtl >= 500) punkte += 10;
    else if (haushaltsUeberschussMtl >= 0) punkte += 4;
    else punkte -= 20;
  }
  if (ekQuote !== undefined) {
    if (ekQuote >= 20) punkte += 8;
    else if (ekQuote >= 10) punkte += 4;
  }
  let bestBonus = 0;
  for (const x of personen) {
    const b = x.profil.beschaeftigung;
    if (x.beamterLebenszeit || (b.status === 'unbefristet' && (x.beschaeftigtJahre ?? 0) >= 5)) {
      bestBonus = Math.max(bestBonus, 10);
    } else if (b.status === 'unbefristet') bestBonus = Math.max(bestBonus, 5);
    else if (b.gruppe === 'rentner') bestBonus = Math.max(bestBonus, 2);
  }
  punkte += bestBonus;
  for (const x of personen) {
    const b = x.profil.beschaeftigung;
    if (b.befristet) punkte -= 6;
    else if (
      b.gruppe === 'selbststaendig' &&
      x.selbststaendigJahre !== undefined &&
      x.selbststaendigJahre < 3
    ) {
      punkte -= 6;
    } else if (b.probezeitLaeuft) punkte -= 5;
    else if (x.elternzeitAktiv) punkte -= 4;
  }
  if (liquiditaetsPuffer) punkte += 5;
  if (personen.some((x) => x.pepBezug)) punkte -= 3;
  if (reg.zusammenfassung?.ampel === 'gruen') punkte += 5;
  else if (reg.zusammenfassung?.ampel === 'gelb') punkte -= 10;
  else if (reg.zusammenfassung?.ampel === 'rot') punkte -= 25;
  punkte = Math.round(Math.min(100, Math.max(0, punkte)));

  // ── Ampel (Vorgabe, s. Kopf-Kommentar) ──────────────────────────────────
  const regAmpel = reg.zusammenfassung?.ampel;
  const ampel =
    regAmpel === 'rot' || (haushaltsUeberschussMtl !== undefined && haushaltsUeberschussMtl < 0)
      ? 'rot'
      : risiken.some((r) => r.schwere === 'hoch') || regAmpel === 'gelb'
        ? 'gelb'
        : 'gruen';

  // ── Empfehlung: 2–4 deterministische Sätze aus Bausteinen ───────────────
  const s1 =
    ampel === 'gruen'
      ? `Das Vorhaben stellt sich insgesamt tragfähig dar (${punkte}/100 Punkte).`
      : ampel === 'gelb'
        ? `Das Vorhaben ist grundsätzlich darstellbar, weist aber prüfungsrelevante Punkte auf (${punkte}/100 Punkte).`
        : `Das Vorhaben ist in der vorliegenden Form nicht zusagefähig (${punkte}/100 Punkte).`;
  const saetze = [s1];
  if (risiken.length > 0) saetze.push(`Wesentliches Risiko: ${risiken[0].text}`);
  if (staerken.length > 0) saetze.push(`Dem steht gegenüber: ${staerken[0]}`);
  if (saetze.length < 4) {
    if (ampel === 'rot') {
      saetze.push(
        'Vor einer Einreichung sind die genannten Punkte zu beheben und das Votum neu zu erstellen.'
      );
    } else if (auflagen.length > 0) {
      saetze.push(`Eine Zusage sollte an ${auflagen.length} Auflage(n) geknüpft werden.`);
    } else if (saetze.length < 2) {
      saetze.push('Es liegen keine votumsrelevanten Risiken oder Auflagen vor.');
    }
  }

  const produkt =
    c.modul === 'kredit'
      ? 'Ratenkredit'
      : c.modul === 'biz'
        ? 'Gewerbliche Finanzierung'
        : 'Baufinanzierung';

  return {
    version: 2,
    erstelltAm: heute.toISOString(),
    caseId: String(c._id ?? ''),
    kopf: {
      fallName: istBelegt(c.name) ? String(c.name) : undefined,
      modul: istBelegt(c.modul) ? String(c.modul) : undefined,
      zweck: istBelegt(c.zweck) ? String(c.zweck) : undefined,
      produkt,
      bearbeiter: opts?.bearbeiter ?? (istBelegt(c.bearbeiter) ? String(c.bearbeiter) : undefined)
    },
    antragsteller: ats.map((x) => x.profil),
    objekt,
    weitereObjekte,
    finanzierung: { neueDarlehen, summeNeu, eigenkapitalEinsatz, kaufnebenkosten },
    kennzahlen,
    vermoegen,
    verbindlichkeiten,
    staerken,
    risiken,
    auflagenVorschlaege: auflagen,
    regulatorik: reg,
    gesamteinschaetzung: { ampel, punkte, empfehlung: saetze.slice(0, 4).join(' ') }
  };
}
