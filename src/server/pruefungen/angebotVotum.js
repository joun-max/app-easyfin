// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum V3 — ANGEBOTSBEZUG + ZUSAMMENFÜHRUNG (reine Logik, kein I/O).
//
// Auftrag Martin 01.10.2026: „das Kreditvotum muss natürlich immer auswählbar
// für jedes individuelle Angebot sein. somit angepasst auf die jeweiligen
// Annahmebedingungen der Bank und der EP2 Informationen sowie die gesamten
// Fallinformationen" — und „im Kreditvotumfeld muss nach dem jeweiligen
// Vorschlag gefragt werden, für den das Kreditvotum erzeugt werden soll".
//
// Drei Aufgaben:
//   1. Angebote der Pro-Akte (Europace-Ergebnisliste, Merkliste) in EINE
//      Auswahlform bringen (angeboteZurAuswahl) und ein Angebot kompakt und
//      ohne Logos/Links fürs Votum ablegen (angebotKompakt).
//   2. Das gewählte Angebot als „neues Darlehen" am Finanzierungsobjekt in das
//      Aggregat legen (darlehenAusAngebot) — Regulatorik-Regel 1/2 und die
//      Votum-Engine lesen die Neuaufnahme genau dort.
//   3. Alle Prüfergebnisse zu EINEM Votum verdichten (fuegeVotumZusammen).
//
// ── Ampel (deterministisch; die KI erklärt nur, sie überstimmt nicht) ──────
//  ROT  : Votum-Kern rot (Regulatorik rot ODER Haushaltsüberschuss < 0)
//         | Bank-K.O. (Bibi-Annahmeregel verletzt)
//         | Europace meldet NICHT_MACHBAR
//         | Arena-Richtlinie der Schwere ko (Kapitaldienst, Haushalt, BLA)
//         | harte SCHUFA-Negativmerkmale
//  GELB : Votum-Kern gelb | Bank-Machbarkeit gelb | MACHBAR_UNTER_VORBEHALT
//         | Richtlinie muss | Bankaussage NICHT_MACHBAR zu einem Fallsignal
//         | Datenbasis (Antragsreife) unter 60 % | Bibi-Grundcheck offen
//         | Rentencheck/Grundbuch rot
//  GRUEN: sonst
// ── Punkte (0–100) ──────────────────────────────────────────────────────────
//  Basis = Punkte des Votum-Kerns (kreditvotum.js, Regulatorik eingebettet).
//  Bank-K.O. −25 · Richtlinie ko −15 (max −30) · muss −8 (max −16) · soll −3
//  (max −9) · EP2 NICHT_MACHBAR −15 · VORBEHALT −5 · SCHUFA hart −20 ·
//  Bankaussage NICHT_MACHBAR je −10 (max −20) · Grundbuch-Blockierer −5.
//  Liegt ein Bank-Annahmescoring mit Regeln vor, fließt es zu 30 % ein:
//  punkte = 0,7 × Zwischenstand + 0,3 × machbarkeitScore. Klemme [0, 100].
// ─────────────────────────────────────────────────────────────────────────────

const AMPEL_RANG = { GRUEN: 0, GELB: 1, ROT: 2 };

function num(v) {
  if (v === null || v === undefined || v === '' || typeof v === 'boolean') return undefined;
  const n = Number(v);

  return Number.isFinite(n) ? n : undefined;
}

function text(v) {
  const t = String(v ?? '').trim();

  return t || undefined;
}

const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);

const fmtEur = (n) =>
  new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(Math.round(n ?? 0));

const fmtProzent = (n) =>
  new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(n ?? 0);

// ── 1. Angebote ─────────────────────────────────────────────────────────────

/** Produktanbieter einer EP2-Ergebniszeile (Lesereihenfolge wie angebotsAnforderungen.js). */
export function anbieterAusAngebot(a) {
  const darlehen = liste(a?.darlehen)[0];
  const bauspar = liste(a?.bausparAngebote)[0];

  return (
    text(darlehen?.produktAnbieter?.name) ??
    text(a?.produktAnbieter?.name) ??
    text(bauspar?.bausparkasse?.name) ??
    text(a?.darlehensgeber?.name) ??
    text(a?.anbieter) ??
    text(a?.bank) ??
    text(a?.bankName) ??
    ''
  );
}

/**
 * Gemerkte Angebote kommen als `{ gemerktesAngebot: {…} }`, frische Ermittlungen
 * als `{ ergebnisliste: [...] }` oder bereits flach (AngebotslisteProPanel).
 * Alle drei Formen auf flache EP2-Ergebniszeilen bringen.
 */
export function flacheAngebote(roh) {
  const raus = [];
  for (const eintrag of liste(roh)) {
    if (Array.isArray(eintrag?.ergebnisliste)) {
      eintrag.ergebnisliste.forEach((satz, i) => {
        const kern = satz?.gemerktesAngebot ?? satz?.angebot ?? satz;
        raus.push({
          ...kern,
          gemerkt: Boolean(satz?.gemerktesAngebot),
          pool: eintrag.pool,
          ergebnislisteId: eintrag.ergebnislisteId,
          offerNumber: i
        });
      });
      continue;
    }
    const kern = eintrag?.gemerktesAngebot ?? eintrag?.angebot ?? null;
    if (kern && typeof kern === 'object') {
      raus.push({ ...kern, gemerkt: true, pool: eintrag.pool, offerNumber: eintrag.offerNumber });
      continue;
    }
    raus.push(eintrag);
  }

  return raus.filter((a) => a && typeof a === 'object');
}

/** Kleinste Zinsbindung der Bausteine (wie die Spalte „Zinsbindung" der Angebotstabelle). */
function zinsbindungJahre(a) {
  const jahre = liste(a?.darlehen)
    .map((d) => num(d?.zinsBindung?.jahre))
    .filter((x) => x !== undefined);

  return jahre.length ? Math.min(...jahre) : num(a?.zinsBindung?.jahre);
}

function beleihungsauslauf(a) {
  return num(a?.beleihung?.[0]?.auslauf) ?? num(a?.beleihungsAuslauf);
}

/** Europace-Machbarkeit normalisiert: MACHBAR | MACHBAR_UNTER_VORBEHALT | NICHT_MACHBAR | ''. */
export function machbarkeitAusAngebot(a) {
  const m = a?.machbarkeit;
  const s = String(
    typeof m === 'string' ? m : (m?.machbarkeitsstatus ?? m?.status ?? '')
  ).toUpperCase();
  if (s.includes('NICHT')) return 'NICHT_MACHBAR';
  if (s.includes('VORBEHALT')) return 'MACHBAR_UNTER_VORBEHALT';
  if (s.includes('MACHBAR')) return 'MACHBAR';

  return '';
}

/**
 * Stabiler Schlüssel eines Angebots — Anbieter, Summe, Zins, Zinsbindung und
 * die Kennung bzw. Listenposition. Zwei Ermittlungen mit identischen
 * Konditionen gelten als dasselbe Angebot (so merkt der Vermittler sie auch).
 */
export function angebotSchluessel(a) {
  if (!a || typeof a !== 'object') return '';
  const teile = [
    anbieterAusAngebot(a).toLowerCase(),
    num(a.darlehensSumme) ?? '',
    num(a.sollZins) ?? '',
    zinsbindungJahre(a) ?? '',
    text(a.kennung) ?? text(a.zeilenKey) ?? ''
  ];

  return teile
    .join('|')
    .replace(/[^a-z0-9äöüß|.,-]+/gi, '-')
    .slice(0, 160);
}

/** Anzeigetext fürs Auswahlfeld: „Sparkasse Siegen · 320.000 € · 3,45 % · 15 J.". */
export function angebotLabel(a) {
  const teile = [anbieterAusAngebot(a) || 'Anbieter unbekannt'];
  const summe = num(a?.darlehensSumme);
  if (summe !== undefined) teile.push(`${fmtEur(summe)} €`);
  const zins = num(a?.sollZins);
  if (zins !== undefined) teile.push(`${fmtProzent(zins)} %`);
  const zb = zinsbindungJahre(a);
  if (zb !== undefined) teile.push(`${zb} J.`);

  return teile.join(' · ');
}

/**
 * Auswahlliste fürs Votum-Feld: Merkliste zuerst, danach die übrige
 * Ergebnisliste; Dubletten über den Schlüssel entfernt.
 *
 * @param {Array} ep2Angebote      Ergebnisliste/Merkliste der Pro-Akte
 * @param {Array} [gemerkte]       Merkliste (savedOffers), falls getrennt
 * @returns {Array<{schluessel:string,label:string,anbieter:string,gemerkt:boolean,
 *   machbarkeit:string,darlehensSumme?:number,roh:object}>}
 */
export function angeboteZurAuswahl(ep2Angebote, gemerkte = []) {
  const gesehen = new Set();
  const raus = [];
  const nimm = (a, gemerkt) => {
    const schluessel = angebotSchluessel(a);
    if (!schluessel || gesehen.has(schluessel)) return;
    gesehen.add(schluessel);
    raus.push({
      schluessel,
      label: angebotLabel(a),
      anbieter: anbieterAusAngebot(a),
      gemerkt: gemerkt || a.gemerkt === true,
      machbarkeit: machbarkeitAusAngebot(a),
      darlehensSumme: num(a.darlehensSumme),
      roh: a
    });
  };
  flacheAngebote(gemerkte).forEach((a) => nimm(a, true));
  flacheAngebote(ep2Angebote).forEach((a) => nimm(a, false));

  return raus;
}

/**
 * Kompaktes Angebot fürs Votum und für die KI — ohne Logos, Links, Ids der
 * Plattform. Alles, was Bankbewertung und Erklärung brauchen.
 */
export function angebotKompakt(a) {
  if (!a || typeof a !== 'object') return undefined;
  const bausteine = liste(a.darlehen).map((d) => ({
    typ: text(d.typ),
    anbieter: text(d.produktAnbieter?.name),
    betrag: num(d.darlehensBetrag),
    rateMonat: num(d.rateMonatlich),
    sollZinsProzent: num(d.sollZins),
    effektivZinsProzent: num(d.effektivZins),
    zinsbindungJahre: num(d.zinsBindung?.jahre),
    restschuldNachZinsbindung: num(d.zinsBindung?.restschuldNachZinsBindungsEnde),
    tilgungProzent: num(d.tilgung?.anfaenglicheTilgung),
    tilgungsart: text(d.tilgung?.tilgungsart),
    sondertilgungProzent: num(d.tilgung?.sonderTilgungJaehrlich),
    laufzeitMonate: num(d.gesamtlaufzeitInMonaten),
    bereitstellungsfreiMonate: num(d.bereitstellung?.bereitstellungsZinsfreieZeitInMonaten)
  }));
  const bauspar = liste(a.bausparAngebote).map((b) => ({
    bausparkasse: text(b.bausparkasse?.name),
    tarif: text(b.tarif),
    bausparSumme: num(b.bausparSumme),
    sparBeitragMonat: num(b.sparBeitragMonatlich),
    zuteilung: text(b.zuteilungsDatum)
  }));
  const restschuld = bausteine.reduce((s, b) => s + (b.restschuldNachZinsbindung ?? 0), 0);
  const kompakt = {
    schluessel: angebotSchluessel(a),
    label: angebotLabel(a),
    kennung: text(a.kennung),
    anbieter: anbieterAusAngebot(a),
    anbieterId: text(liste(a.darlehen)[0]?.produktAnbieter?.produktAnbieterId),
    gemerkt: a.gemerkt === true,
    quelle: text(a.quelle) ?? 'ep2',
    darlehensSumme: num(a.darlehensSumme),
    rateMonat: num(a.rateMonatlich),
    sollZinsProzent: num(a.sollZins),
    effektivZinsProzent: num(a.effektivZins),
    zinsbindungJahre: zinsbindungJahre(a),
    tilgungProzent: bausteine.map((b) => b.tilgungProzent).find((x) => x !== undefined),
    restschuldNachZinsbindung: restschuld > 0 ? Math.round(restschuld) : undefined,
    beleihungsauslaufProzent: beleihungsauslauf(a),
    beleihungsSumme: num(a.beleihung?.[0]?.summe),
    machbarkeit: machbarkeitAusAngebot(a),
    vollstaendigkeit: text(a.vollstaendigkeitsStatus),
    annahmeFrist: text(a.annahmeFrist),
    bausteine,
    bauspar: bauspar.length ? bauspar : undefined,
    produktFeatures: liste(a.produktFeatures)
      .map((f) => text(typeof f === 'string' ? f : f?.produktFeature))
      .filter(Boolean)
      .slice(0, 8)
  };
  for (const k of Object.keys(kompakt)) if (kompakt[k] === undefined) delete kompakt[k];

  return kompakt;
}

/**
 * Das Angebot als Neuaufnahme-Darlehen am Finanzierungsobjekt — je Baustein ein
 * Darlehen (Feldnamen wie plattformFall.darlehenAus, art 'neu').
 *
 * @param {object} kompakt       angebotKompakt(a)
 * @param {string} immobilieId   Id des Wunschobjekts ('finanzierungsobjekt')
 */
export function darlehenAusAngebot(kompakt, immobilieId = 'finanzierungsobjekt') {
  if (!kompakt) return [];
  const bausteine = kompakt.bausteine?.length
    ? kompakt.bausteine
    : [
        {
          betrag: kompakt.darlehensSumme,
          rateMonat: kompakt.rateMonat,
          sollZinsProzent: kompakt.sollZinsProzent,
          zinsbindungJahre: kompakt.zinsbindungJahre,
          laufzeitMonate: undefined
        }
      ];
  // Rate je Baustein; fehlt sie, die Gesamtrate anteilig nach Betrag verteilen.
  const summe = bausteine.reduce((s, b) => s + (b.betrag ?? 0), 0);

  return bausteine
    .filter((b) => (b.betrag ?? 0) > 0)
    .map((b, i) => ({
      _id: `angebot-${i}`,
      immobilieId,
      art: 'neu',
      geber: b.anbieter ?? kompakt.anbieter,
      darlehensbetrag: b.betrag,
      rate:
        b.rateMonat ??
        (kompakt.rateMonat !== undefined && summe > 0
          ? Math.round(((kompakt.rateMonat * b.betrag) / summe) * 100) / 100
          : undefined),
      sollzins: b.sollZinsProzent ?? kompakt.sollZinsProzent,
      zinsbindungJahre: b.zinsbindungJahre ?? kompakt.zinsbindungJahre,
      laufzeitJahre: b.laufzeitMonate ? Math.round(b.laufzeitMonate / 12) : undefined,
      tilgungProzent: b.tilgungProzent
    }));
}

// ── 3. Zusammenführung ──────────────────────────────────────────────────────

const AMPEL_KERN = { gruen: 'GRUEN', gelb: 'GELB', rot: 'ROT' };

function hoechste(a, b) {
  return AMPEL_RANG[b] > AMPEL_RANG[a] ? b : a;
}

function klemme(n) {
  return Math.round(Math.min(100, Math.max(0, n)));
}

/** Zeilen dedupliziert (Text normalisiert), Reihenfolge erhalten. */
function einmalig(zeilen, schluessel = (z) => z) {
  const gesehen = new Set();
  const raus = [];
  for (const z of zeilen) {
    const k = String(schluessel(z) ?? '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    if (!k || gesehen.has(k)) continue;
    gesehen.add(k);
    raus.push(z);
  }

  return raus;
}

/**
 * Bankaussagen (S7-Annahmeprofil), die ein Fallsignal berühren und NICHT_MACHBAR
 * bzw. VORBEHALTLICH sagen. `bankWissen` ist bankWissenFuerDossier(): dort sind
 * INFORMATION-Kriterien bereits auf die Fallsignale gefiltert, Status-Aussagen
 * immer enthalten — relevant sind die, deren Kriterium die Signale treffen.
 */
export function bankWissenTreffer(bankWissen, relevanteKriterien = new Set()) {
  const kriterien = liste(bankWissen?.kriterien);
  const relevant = (k) => relevanteKriterien.has(k.kriterium);

  return {
    nichtMachbar: kriterien.filter((k) => k.status === 'NICHT_MACHBAR' && relevant(k)),
    vorbehaltlich: kriterien.filter((k) => k.status === 'VORBEHALTLICH' && relevant(k)),
    machbar: kriterien.filter((k) => k.status === 'MACHBAR' && relevant(k))
  };
}

/**
 * Alle Teilergebnisse zu EINEM Votum verdichten.
 *
 * @param {object} p
 * @param {object} [p.angebot]        angebotKompakt(a) — fehlt bei bankneutralem Votum
 * @param {object} [p.bank]           { bankId, bankName, kategorie, profilTyp, profilTitel, besonderheiten }
 * @param {object} p.kern             baueKreditvotum() (kreditvotum.js)
 * @param {object} [p.regulatorik]    pruefeRegulatorik()
 * @param {object} [p.richtlinien]    pruefeRichtlinien() { befunde, rechnung }
 * @param {object} [p.machbarkeit]    pruefeBankMachbarkeit()
 * @param {object} [p.bankWissen]     bankWissenFuerDossier()
 * @param {Set}    [p.relevanteKriterien] relevanteInformationsKriterien(signale)
 * @param {object} [p.bankBilanz]     Zeile aus bewerteBankBilanzen().banken
 * @param {object} [p.reife]          antragsreife()
 * @param {object} [p.kennzahlen]     berechneKennzahlen() (mit Angebotswerten)
 * @param {object} [p.pruefungen]     pruefungenAusProAkte()
 * @param {object} [p.fallchat]       { grundAbgeschlossen, bankAbgeschlossen, bankName }
 * @param {object} [p.arena]          { laufId, bankvotum, am, bankName } | null
 * @param {Array}  [p.anmerkungen]    [{label, text}] Berater-Anmerkungen
 * @param {Date}   [p.heute]
 * @param {string} [p.fallId]
 */
export function fuegeVotumZusammen({
  angebot,
  bank,
  kern,
  regulatorik,
  richtlinien,
  machbarkeit,
  bankWissen,
  relevanteKriterien = new Set(),
  bankBilanz,
  reife,
  kennzahlen = {},
  pruefungen = {},
  fallchat,
  arena,
  ep2,
  anmerkungen = [],
  heute = new Date(),
  fallId = ''
}) {
  const k = kern ?? { gesamteinschaetzung: {}, kennzahlen: {}, staerken: [], risiken: [], auflagenVorschlaege: [] };
  let ampel = AMPEL_KERN[k.gesamteinschaetzung?.ampel] ?? 'GELB';
  let punkte = num(k.gesamteinschaetzung?.punkte) ?? 50;

  const staerken = [...liste(k.staerken)];
  const risiken = [...liste(k.risiken)];
  const auflagen = [...liste(k.auflagenVorschlaege)];
  const fehlendeAngaben = [];
  const gruende = []; // nachvollziehbare Ampelgründe

  // ── Europace-Machbarkeit des Angebots ─────────────────────────────────────
  const ep2Status = angebot?.machbarkeit ?? '';
  if (ep2Status === 'NICHT_MACHBAR') {
    ampel = 'ROT';
    punkte -= 15;
    risiken.push({ text: `Europace meldet das Angebot von ${angebot.anbieter} als NICHT MACHBAR.`, schwere: 'hoch' });
    gruende.push('EP2: nicht machbar');
  } else if (ep2Status === 'MACHBAR_UNTER_VORBEHALT') {
    ampel = hoechste(ampel, 'GELB');
    punkte -= 5;
    risiken.push({ text: `Europace meldet das Angebot nur unter Vorbehalt als machbar.`, schwere: 'mittel' });
    gruende.push('EP2: machbar unter Vorbehalt');
  } else if (ep2Status === 'MACHBAR') {
    staerken.push(`Europace meldet das Angebot von ${angebot.anbieter} als machbar.`);
  }
  if (angebot?.vollstaendigkeit && /NICHT/i.test(angebot.vollstaendigkeit)) {
    fehlendeAngaben.push('Europace: Vorgang nicht vollständig — fehlende Angaben in der Ermittlung nachtragen.');
  }

  // ── Bank-Annahmescoring (Bibi-Regeln) ─────────────────────────────────────
  if (machbarkeit) {
    const ko = liste(machbarkeit.koKriterien);
    if (machbarkeit.koGesperrt || ko.length) {
      ampel = 'ROT';
      punkte -= 25;
      for (const x of ko) {
        risiken.push({ text: `${bank?.bankName ?? 'Bank'}: K.O.-Kriterium »${x.kriterium}« verletzt.`, schwere: 'hoch' });
      }
      gruende.push('Bank-K.O.');
    } else if (machbarkeit.ampel === 'gelb') {
      ampel = hoechste(ampel, 'GELB');
      gruende.push('Bank-Annahmescoring gelb');
    } else if (machbarkeit.ampel === 'gruen' && (machbarkeit.regelAnzahl ?? 0) > 0) {
      staerken.push(
        `${bank?.bankName ?? 'Bank'}: alle ${machbarkeit.regelAnzahl} geprüften Annahmekriterien erfüllt (Score ${machbarkeit.machbarkeitScore}).`
      );
    }
    for (const t of liste(machbarkeit.trefferliste)) {
      if (t.status === 'verletzt' && t.schwere !== 'ko') {
        risiken.push({
          text: `${bank?.bankName ?? 'Bank'}: Annahmekriterium »${t.kriterium}« nicht erfüllt (${String(t.schwere).toUpperCase()}).`,
          schwere: t.schwere === 'muss' ? 'mittel' : 'gering'
        });
      }
    }
    for (const f of liste(machbarkeit.fehlendeDatenpunkte).slice(0, 8)) {
      fehlendeAngaben.push(f.label ?? `${f.kriterium}: ${f.feldPfad}`);
    }
  }

  // ── Bankaussagen (EP2-Finanzierungskriterien, S7) ─────────────────────────
  const treffer = bankWissenTreffer(bankWissen, relevanteKriterien);
  if (treffer.nichtMachbar.length) {
    ampel = hoechste(ampel, 'GELB');
    punkte -= Math.min(20, 10 * treffer.nichtMachbar.length);
    for (const t of treffer.nichtMachbar) {
      risiken.push({
        text: `${bank?.bankName ?? 'Bank'} sagt »${t.kriterium}«: nicht machbar${t.stand ? ` (Stand ${t.stand})` : ''}.`,
        schwere: 'hoch'
      });
    }
    gruende.push('Bankaussage nicht machbar');
  }
  for (const t of treffer.vorbehaltlich) {
    risiken.push({
      text: `${bank?.bankName ?? 'Bank'} sagt »${t.kriterium}«: vorbehaltlich — ${t.text ?? 'Bedingungen beachten'}.`,
      schwere: 'mittel'
    });
  }
  for (const t of treffer.machbar.slice(0, 3)) {
    staerken.push(`${bank?.bankName ?? 'Bank'} sagt »${t.kriterium}«: machbar.`);
  }

  // ── Arena-Richtlinien (Stresszins, Haushalt, EK, Beschäftigung, Objekt) ──
  const befunde = liste(richtlinien?.befunde);
  const koBefunde = befunde.filter((b) => b.schwere === 'ko');
  const mussBefunde = befunde.filter((b) => b.schwere === 'muss');
  const sollBefunde = befunde.filter((b) => b.schwere === 'soll');
  if (koBefunde.length) {
    ampel = 'ROT';
    punkte -= Math.min(30, 15 * koBefunde.length);
    gruende.push('Richtlinie K.O.');
  }
  if (mussBefunde.length) {
    ampel = hoechste(ampel, 'GELB');
    punkte -= Math.min(16, 8 * mussBefunde.length);
    gruende.push('Richtlinie muss');
  }
  if (sollBefunde.length) punkte -= Math.min(9, 3 * sollBefunde.length);
  for (const b of koBefunde) risiken.push({ text: `${b.titel}: ${b.detail}`, schwere: 'hoch' });
  for (const b of mussBefunde) {
    risiken.push({ text: `${b.titel}: ${b.detail}`, schwere: 'mittel' });
    auflagen.push(`${b.titel} — ${b.detail}`);
  }
  for (const b of sollBefunde) risiken.push({ text: `${b.titel}: ${b.detail}`, schwere: 'gering' });

  // ── Pro-Prüfungen ────────────────────────────────────────────────────────
  if (pruefungen.schufa?.harteNegativmerkmale) {
    ampel = 'ROT';
    punkte -= 20;
    risiken.push({ text: 'Harte SCHUFA-Negativmerkmale erfasst — Kreditvergabe stark gefährdet.', schwere: 'hoch' });
    gruende.push('SCHUFA hart');
  } else if (pruefungen.schufa?.minScore !== undefined && pruefungen.schufa.minScore < 90) {
    risiken.push({ text: `Niedriger SCHUFA-Score (${pruefungen.schufa.minScore}) — Bonität bankseitig kritisch.`, schwere: 'mittel' });
    ampel = hoechste(ampel, 'GELB');
  } else if (pruefungen.schufa?.minScore !== undefined && pruefungen.schufa.minScore >= 97) {
    staerken.push(`SCHUFA-Score ${pruefungen.schufa.minScore} — sehr gute Bonität.`);
  }
  if (!pruefungen.schufa) fehlendeAngaben.push('SCHUFA-Bonitätsprüfung noch nicht erfasst.');

  for (const at of ['at1', 'at2']) {
    const rc = pruefungen.rentencheck?.[at];
    if (rc?.ampel === 'rot') {
      ampel = hoechste(ampel, 'GELB');
      risiken.push({ text: `Rentencheck ${at.toUpperCase()}: kritische Befunde (${rc.kritisch}) — Rentenlücke/Kontenklärung offen.`, schwere: 'mittel' });
    }
  }
  if (pruefungen.grundbuch?.blockierer?.length) {
    ampel = hoechste(ampel, 'GELB');
    punkte -= 5;
    risiken.push({
      text: `Grundbuch Abt. II: blockierende Rechte (${pruefungen.grundbuch.blockierer.join(', ')}) — vor Auszahlung zu erledigen.`,
      schwere: 'mittel'
    });
    auflagen.push('Löschung/Rangrücktritt der blockierenden Rechte in Abt. II vor Auszahlung nachweisen.');
  }
  if (pruefungen.guetertrennung?.erstelltAm) {
    staerken.push(`Gütertrennungs-Beratung dokumentiert (${pruefungen.guetertrennung.tendenz || 'Ergebnis festgehalten'}).`);
  }
  if (pruefungen.foerderung?.anzahl) {
    staerken.push(
      `${pruefungen.foerderung.anzahl} Förderprogramm(e) geprüft — Fördervolumen ${fmtEur(pruefungen.foerderung.gesamtFoerderung)} €.`
    );
  }
  if (pruefungen.lizenz34?.ampel === 'rot') {
    risiken.push({ text: `Erlaubnis-Check (§ 34): ${pruefungen.lizenz34.lizenz || pruefungen.lizenz34.statusCode} — Vermittlungsbefugnis prüfen.`, schwere: 'mittel' });
  }

  // ── Datenbasis / Antragsreife / Bibi-Fallchat ────────────────────────────
  const reifeScore = num(reife?.score);
  for (const f of liste(reife?.fehlend)) fehlendeAngaben.push(String(f?.label ?? f));
  for (const d of liste(reife?.dokumenteFehlen)) {
    fehlendeAngaben.push(`Dokument fehlt: ${String(d?.label ?? d?.name ?? d)}`);
  }
  if (reifeScore !== undefined && reifeScore < 60) {
    ampel = hoechste(ampel, 'GELB');
    gruende.push(`Datenbasis ${reifeScore} %`);
  }
  if (fallchat && fallchat.grundAbgeschlossen === false) {
    ampel = hoechste(ampel, 'GELB');
    fehlendeAngaben.push('Bibi-Grundcheck (bankneutrale Pflichtangaben) noch nicht abgeschlossen.');
    gruende.push('Grundcheck offen');
  }
  if (fallchat && bank?.bankName && fallchat.bankAbgeschlossen === false) {
    fehlendeAngaben.push(`Bibi-Bankcheck für ${bank.bankName} (Sonderangaben der Bank) noch nicht abgeschlossen.`);
  }

  // ── Bank-Bilanz / Finanzstärke ───────────────────────────────────────────
  if (bankBilanz?.ampel === 'rot') {
    risiken.push({ text: `Finanzstärke der Bank rot (${bankBilanz.quelle ?? 'Bilanzabgleich'}${bankBilanz.jahr ? `, ${bankBilanz.jahr}` : ''}).`, schwere: 'gering' });
  }

  // ── Arena ────────────────────────────────────────────────────────────────
  if (arena?.bankvotum) {
    const v = String(arena.bankvotum).toLowerCase();
    if (v.includes('ablehn') || v === 'nein') {
      ampel = hoechste(ampel, 'GELB');
      risiken.push({ text: `Antragsarena (${arena.bankName || 'generisch'}): Bankvotum „${arena.bankvotum}".`, schwere: 'mittel' });
    } else if (v.includes('zusage') || v === 'ja' || v.includes('befuerwort')) {
      staerken.push(`Antragsarena (${arena.bankName || 'generisch'}): Bankvotum „${arena.bankvotum}".`);
    }
  }

  // ── Europace-Meldungen + Bank-Haushaltsrechnung des Angebots (01.10.2026) ─
  // Martin: „in dem kreditvotum müssen vorallem immer die berechnungen und die
  // Meldungen eingegangen werden". Quelle: server/ep2/angebote.js.
  const ep2g = ep2?.gruppen;
  if (ep2g) {
    for (const m of liste(ep2g.nichtMachbar)) {
      ampel = 'ROT';
      risiken.push({ text: `Europace (${m.bereichLabel || 'Bank'}): ${m.text}`, schwere: 'hoch' });
    }
    if (liste(ep2g.nichtMachbar).length) {
      punkte -= Math.min(30, 10 * ep2g.nichtMachbar.length);
      gruende.push('EP2-Meldung: nicht machbar');
    }
    for (const m of liste(ep2g.vorbehalt)) {
      risiken.push({ text: `Europace-Vorbehalt (${m.bereichLabel || 'Bank'}): ${m.text}`, schwere: 'mittel' });
      auflagen.push(`Vorbehalt der Bank klären: ${m.text}`);
    }
    if (liste(ep2g.vorbehalt).length) {
      ampel = hoechste(ampel, 'GELB');
      punkte -= Math.min(12, 4 * ep2g.vorbehalt.length);
      gruende.push('EP2-Meldung: Vorbehalt');
    }
    for (const m of liste(ep2g.hinweise).slice(0, 6)) {
      risiken.push({ text: `Europace-Hinweis (${m.bereichLabel || 'Bank'}): ${m.text}`, schwere: 'gering' });
    }
  }
  const ep2h = ep2?.berechnungen?.haushaltsrechnung;
  if (ep2h && ep2h.ueberschuss !== undefined) {
    if (ep2h.ueberschuss < 0) {
      ampel = 'ROT';
      punkte -= 20;
      risiken.push({
        text: `Bank-Haushaltsrechnung (Europace) mit Fehlbetrag von ${fmtEur(Math.abs(ep2h.ueberschussMonat ?? ep2h.ueberschuss))} €/Monat.`,
        schwere: 'hoch'
      });
      gruende.push('EP2-Haushaltsrechnung negativ');
    } else if (ep2h.summeEinnahmen > 0 && ep2h.ueberschuss / ep2h.summeEinnahmen < 0.1) {
      ampel = hoechste(ampel, 'GELB');
      risiken.push({
        text: `Bank-Haushaltsrechnung (Europace) nur knapp positiv: ${fmtEur(ep2h.ueberschussMonat ?? ep2h.ueberschuss)} €/Monat Überschuss.`,
        schwere: 'mittel'
      });
    } else {
      staerken.push(`Bank-Haushaltsrechnung (Europace) mit ${fmtEur(ep2h.ueberschussMonat ?? ep2h.ueberschuss)} €/Monat Überschuss.`);
    }
  }
  // EasyFin-Annahmewahrscheinlichkeit fließt zu 20 % in die Punkte ein.
  if (typeof ep2?.annahme?.prozent === 'number') {
    punkte = 0.8 * punkte + 0.2 * ep2.annahme.prozent;
  }

  // ── Bank-Annahmescoring fließt zu 30 % ein ──────────────────────────────
  if (machbarkeit && (machbarkeit.regelAnzahl ?? 0) > 0 && num(machbarkeit.machbarkeitScore) !== undefined) {
    punkte = 0.7 * punkte + 0.3 * machbarkeit.machbarkeitScore;
  }
  punkte = klemme(punkte);

  // ── Sortierung + Dubletten ──────────────────────────────────────────────
  const rang = { hoch: 0, mittel: 1, gering: 2 };
  const risikenSort = einmalig(risiken, (r) => r.text).sort(
    (a, b) => (rang[a.schwere] ?? 3) - (rang[b.schwere] ?? 3)
  );
  const staerkenSort = einmalig(staerken);
  const auflagenSort = einmalig(auflagen);
  const fehlendSort = einmalig(fehlendeAngaben);

  // ── Deterministische Zusammenfassung (Rückfall, wenn keine KI) ──────────
  const kopf = angebot
    ? `Votum für das Angebot ${angebot.label}${bank?.profilTitel ? ` (${bank.profilTitel})` : ''}.`
    : 'Bankneutrales Votum ohne konkretes Angebot.';
  const s1 =
    ampel === 'GRUEN'
      ? `Das Vorhaben stellt sich für dieses Angebot tragfähig dar (${punkte}/100 Punkte).`
      : ampel === 'GELB'
        ? `Das Vorhaben ist grundsätzlich darstellbar, weist aber prüfungsrelevante Punkte auf (${punkte}/100 Punkte${gruende.length ? `; ${gruende.join(', ')}` : ''}).`
        : `Das Vorhaben ist in der vorliegenden Form bei dieser Bank nicht zusagefähig (${punkte}/100 Punkte; ${gruende.join(', ')}).`;
  const saetze = [kopf, s1];
  if (risikenSort.length) saetze.push(`Wesentliches Risiko: ${risikenSort[0].text}`);
  if (staerkenSort.length) saetze.push(`Dem steht gegenüber: ${staerkenSort[0]}`);
  if (auflagenSort.length && ampel !== 'ROT') saetze.push(`Eine Zusage sollte an ${auflagenSort.length} Auflage(n) geknüpft werden.`);

  const z = regulatorik?.zusammenfassung ?? {};
  const kz = { ...(k.kennzahlen ?? {}) };
  if (angebot?.beleihungsauslaufProzent !== undefined) kz.beleihungsauslaufAngebot = angebot.beleihungsauslaufProzent;
  if (richtlinien?.rechnung?.kapitaldienstquoteProzent !== undefined) {
    kz.kapitaldienstquoteStress = richtlinien.rechnung.kapitaldienstquoteProzent;
  }
  if (richtlinien?.rechnung?.ueberschussMonat !== undefined) kz.ueberschussNachStress = richtlinien.rechnung.ueberschussMonat;
  if (kennzahlen.darlehensbedarf !== undefined) kz.darlehensbedarf = kennzahlen.darlehensbedarf;
  if (ep2h?.ueberschussMonat !== undefined) kz.ep2UeberschussMonat = ep2h.ueberschussMonat;
  if (ep2?.berechnungen?.beleihung?.machbarkeitsauslaufProzent !== undefined) {
    kz.ep2MachbarkeitsauslaufProzent = ep2.berechnungen.beleihung.machbarkeitsauslaufProzent;
  }
  if (typeof ep2?.annahme?.prozent === 'number') kz.annahmewahrscheinlichkeitProzent = ep2.annahme.prozent;
  if (kennzahlen.eigenkapitalQuoteProzent !== undefined && kz.ekQuote === undefined) kz.ekQuote = kennzahlen.eigenkapitalQuoteProzent;

  return {
    version: 3,
    erstelltAm: heute.toISOString(),
    fallId: String(fallId ?? ''),
    angebot: angebot ?? null,
    bank: bank ?? null,
    ampel,
    score: punkte,
    gruende,
    zusammenfassung: saetze.join(' '),
    staerken: staerkenSort,
    risiken: risikenSort,
    schwaechen: risikenSort.map((r) => r.text),
    auflagen: auflagenSort,
    fehlendeAngaben: fehlendSort,
    kennzahlen: kz,
    kern: {
      ampel: k.gesamteinschaetzung?.ampel,
      punkte: k.gesamteinschaetzung?.punkte,
      empfehlung: k.gesamteinschaetzung?.empfehlung
    },
    regulatorik: regulatorik
      ? {
          katalogstand: regulatorik.katalogStand,
          ampel: z.ampel,
          zaehler: {
            erfuellt: z.erfuellt ?? 0,
            verletzt: z.verletzt ?? 0,
            manuell: z.manuell ?? 0,
            nicht_anwendbar: z.nichtAnwendbar ?? 0
          },
          befunde: liste(regulatorik.befunde)
            .filter((b) => b.status !== 'nicht_anwendbar')
            .map((b) => ({
              regelId: b.regelId,
              titel: b.titel,
              status: b.status,
              schwere: b.schwere,
              rechtsgrundlage: b.rechtsgrundlage,
              begruendung: b.begruendung,
              hinweisBank: b.hinweisFuerBank
            }))
        }
      : null,
    richtlinien: richtlinien
      ? {
          befunde: befunde.map((b) => ({ code: b.code, schwere: b.schwere, titel: b.titel, detail: b.detail, wert: b.wert, schwelle: b.schwelle })),
          rechnung: richtlinien.rechnung ?? {}
        }
      : null,
    bankMachbarkeit: machbarkeit
      ? {
          score: machbarkeit.machbarkeitScore,
          ampel: machbarkeit.ampel,
          koGesperrt: machbarkeit.koGesperrt === true,
          koKriterien: liste(machbarkeit.koKriterien).map((x) => x.kriterium),
          verletzt: liste(machbarkeit.trefferliste)
            .filter((t) => t.status === 'verletzt')
            .map((t) => `${t.kriterium} (${t.schwere})`),
          erfuellt: liste(machbarkeit.trefferliste).filter((t) => t.status === 'erfuellt').length,
          regelAnzahl: machbarkeit.regelAnzahl ?? 0,
          abdeckungProzent: machbarkeit.abdeckung?.prozent,
          fehlendeDatenpunkte: liste(machbarkeit.fehlendeDatenpunkte).map((f) => f.label ?? f.feldPfad)
        }
      : null,
    bankWissen: bankWissen?.kriterien?.length
      ? {
          stand: bankWissen.stand,
          anzahl: bankWissen.kriterien.length,
          treffer: {
            nichtMachbar: treffer.nichtMachbar.map((t) => t.kriterium),
            vorbehaltlich: treffer.vorbehaltlich.map((t) => t.kriterium),
            machbar: treffer.machbar.map((t) => t.kriterium)
          },
          kriterien: bankWissen.kriterien.slice(0, 40)
        }
      : null,
    bankBilanz: bankBilanz
      ? { ampel: bankBilanz.ampel, jahr: bankBilanz.jahr, quelle: bankBilanz.quelle, hinweise: liste(bankBilanz.hinweise).slice(0, 3) }
      : null,
    pruefungen,
    datenbasis: {
      antragsreifeProzent: reifeScore,
      schwelleErreicht: reife?.schwelleErreicht === true,
      fehlendeFelder: liste(reife?.fehlend).map((f) => String(f?.label ?? f)),
      fehlendeDokumente: liste(reife?.dokumenteFehlen).map((d) => String(d?.label ?? d?.name ?? d)),
      fallchat: fallchat ?? null
    },
    arena: arena ?? null,
    ep2: ep2
      ? {
          meldungen: ep2.gruppen ?? null,
          haushaltsrechnung: ep2h ?? null,
          beleihung: ep2.berechnungen?.beleihung ?? null,
          kondition: ep2.berechnungen?.kondition ?? null,
          annahme: ep2.annahme ?? null,
          hinweis: ep2.fehler || ''
        }
      : null,
    beraterAnmerkungen: liste(anmerkungen).map((a) => ({ label: String(a?.label ?? ''), text: String(a?.text ?? '') })),
    ki: { status: 'ohne', modell: null }
  };
}
