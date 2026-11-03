// ─────────────────────────────────────────────────────────────────────────────
// Rechenschicht der Pro-Analysen (Nativ-Port aus easybaufi-workflow.html):
// Vermögensbilanz, Immobilienkreditanalyse, SZE-/Vollstreckungs-Bewertung.
// Alle Formeln, Pauschalen und Schwellwerte sind 1:1 aus dem Original
// übernommen (computeHaushaltBilanz, calcPMT/calcRS, calcGeringstesGebot
// mit 5 % Verfahrenskosten / 1 % öffentliche Lasten / 85 % Erlösansatz,
// Deckungsgrad-Kaskade 80/30, BIBI_GS_KAPITALISIERUNG). Reine Funktionen,
// kein State — Datenquelle ist applicantData.proAnalyse.
// ─────────────────────────────────────────────────────────────────────────────

export const sum = (arr, key) =>
  Array.isArray(arr) ? arr.reduce((s, x) => s + (Number(x?.[key]) || 0), 0) : 0;

/** Fahrzeuge mit `alsVermoegen: false` (Betriebsvermögen einer Firma) zählen nicht — wie bilanzRechnenVoll. */
export const fahrzeugeAlsVermoegen = (arr) =>
  Array.isArray(arr) ? arr.filter((f) => f?.alsVermoegen !== false) : [];

export const euro = (n) => Math.round(Number(n) || 0).toLocaleString('de-DE') + ' €';
export const euro2 = (n) =>
  (Number(n) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
  ' €';

/**
 * Stornierte Positionen aus einer Aktiva-Liste nehmen (Feld-Diff 17.08.2026).
 *
 * Der Vertragsstatus kam mit den Grunddaten aus der Vertragsansicht dazu
 * (felderAnalyse.GRUNDDATEN_FELDER). Vorher summierte die Bilanz z. B. `rkw`
 * ungefiltert — ein gekündigter Vertrag zählte als Vermögen.
 *
 * BEWUSST NUR 'storniert': ein LEERES Statusfeld zählt weiterhin mit. Alle
 * bestehenden, von Hand erfassten Positionen haben kein Statusfeld; würde
 * „leer" als „nicht aktiv" gelesen, fielen sie still aus der Bilanz — genau
 * der stille Datenverlust, den Martins Direktive vom 29.07.2026 verbietet.
 * 'ruhend'/'beitragsfrei' bleiben ebenfalls drin: der Vertrag ist beitragsfrei
 * gestellt, der angesparte Wert steht dem Kunden aber weiterhin zu.
 */
export const ohneStorno = (liste) =>
  (Array.isArray(liste) ? liste : []).filter((p) => String(p?.status ?? '').trim() !== 'storniert');

// ── Vermögensbilanz (computeHaushaltBilanz, Original Z. 2518–2538) ──────────
export function computeHaushaltBilanz(d) {
  const aktiva = {
    immoBestand: sum(
      (d.immobilien || []).filter((i) => i?.typ === 'bestand'),
      'marktwert'
    ),
    // Marktwert des Finanzierungsobjekts, sofern der Zulieferer ihn ansetzt
    // (bestandsDaten: nur bei erfassten FO-Bestandsdarlehen — sonst 0). Ohne
    // das Feld rechnen Altaufrufer unverändert. Gegenstück: d.immoDarlehen
    // enthält seit 06.08.2026 auch die FO-Darlehen (Passiva-Seite).
    finanzierungsobjekt: Number(d.finanzierungsobjektWert) || 0,
    bank: sum(ohneStorno(d.bankKonten), 'saldo'),
    bauspar: sum(ohneStorno(d.bausparVertraege), 'stand'),
    lv: sum(ohneStorno(d.lvVertraege), 'rkw'),
    depot: sum(ohneStorno(d.depotVermoegen), 'marktwert'),
    sachwerte: sum(d.sachwertVermoegen, 'marktwert'),
    fahrzeugW: sum(fahrzeugeAlsVermoegen(d.fahrzeuge), 'marktwert'),
    beteilig: sum(ohneStorno(d.beteiligungen), 'anteilswert')
  };
  const aktivaTotal = Object.values(aktiva).reduce((s, v) => s + v, 0);
  const passiva = {
    immoDarl: sum(d.immoDarlehen, 'restschuldAktuell'),
    verbind: sum(d.verbindlichkeiten, 'restschuld')
  };
  const passivaTotal = passiva.immoDarl + passiva.verbind;
  const reinvermoegen = aktivaTotal - passivaTotal;
  const mietSum = sum(d.immobilien, 'mieteinnahmen');
  const schuldendienst = sum(d.immoDarlehen, 'rate') + sum(d.verbindlichkeiten, 'rate');
  const einnahmen = (Number(d.at1Netto) || 0) + (Number(d.at2Netto) || 0) + mietSum;
  return {
    aktiva,
    aktivaTotal,
    passiva,
    passivaTotal,
    reinvermoegen,
    ekQuote: aktivaTotal > 0 ? ((aktivaTotal - passivaTotal) / aktivaTotal) * 100 : 0,
    mietSum,
    schuldendienst,
    einnahmen,
    ueberschuss: einnahmen - schuldendienst
  };
}

// ── Darlehensmathematik (calcPMT/calcRS, Original-Kreditanalyse) ────────────
export const calcPMT = (D, i, n) =>
  i === 0 || n === 0 ? (n ? D / n : 0) : (D * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1);

export const calcRS = (D, rYear, R, m) => {
  const i = rYear / 12;
  if (i === 0) return Math.max(0, D - R * m);
  return Math.max(0, D * Math.pow(1 + i, m) - (R * (Math.pow(1 + i, m) - 1)) / i);
};

export function monthsBetween(startISO, endISO) {
  if (!startISO || !endISO) return 0;
  const s = new Date(startISO);
  const e = new Date(endISO);
  let m = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  if (e.getDate() < s.getDate()) m -= 1;
  return Math.max(0, m);
}

export function addMonths(iso, monate) {
  if (!iso) return '';
  const d = new Date(iso);
  d.setMonth(d.getMonth() + monate);
  return d.toISOString().slice(0, 10);
}

export const heuteIso = () => new Date().toISOString().slice(0, 10);

/**
 * Effektive Monatsrate eines Darlehens — Kaskade:
 * erfasste Rate > Rate aus Betrag × (Sollzins + Start-Tilgung) > Annuität
 * über die Laufzeit (calcPMT). Bei Bestandsdarlehen fehlt die Rate häufig,
 * der Start-Tilgungssatz steht aber im Vertrag — die klassische
 * Baufi-Formel D × (Zins + Tilgung) / 12 ist dann genauer als die
 * Volltilger-Annuität über eine (oft nur defaultete) Laufzeit.
 */
export function effektiveRate(d) {
  const erfasst = Number(d?.rate) || 0;
  if (erfasst > 0) return erfasst;
  const D = Number(d?.darlehensbetrag) || 0;
  const rYear = (Number(d?.sollzins) || 0) / 100;
  const t0 = Number(d?.tilgungSatzStart) || 0;
  if (D > 0 && t0 > 0) return Math.round(((D * (rYear + t0 / 100)) / 12) * 100) / 100;
  const nMonate = Math.round((Number(d?.laufzeitJahre) || 0) * 12);
  if (D > 0 && rYear > 0 && nMonate > 0)
    return Math.round(calcPMT(D, rYear / 12, nMonate) * 100) / 100;
  return 0;
}

/**
 * Wie viele Monate braucht ein Annuitätenverlauf von Restschuld rsVon bis
 * rsBis (Umkehrung von calcRS)? rYear als Dezimalzins p.a. (0.02 = 2 %),
 * R = Monatsrate. null, wenn nicht lösbar (keine Rate, kein Fortschritt,
 * oder die Rate deckt den Zins nicht — dann tilgt der Verlauf nie).
 */
export function monateZwischenRestschulden(rsVon, rsBis, rYear, R) {
  const von = Number(rsVon) || 0;
  const bis = Math.max(0, Number(rsBis) || 0);
  const rate = Number(R) || 0;
  if (rate <= 0 || von <= 0 || bis >= von) return null;
  const i = (Number(rYear) || 0) / 12;
  if (i === 0) return Math.round((von - bis) / rate);
  const grenze = rate / i; // Barwert-Grenze: ab dieser Restschuld frisst der Zins die Rate
  if (von >= grenze) return null;
  const n = Math.log((grenze - bis) / (grenze - von)) / Math.log(1 + i);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

/**
 * Zinsbindungsbeginn eines (Bestands-)Darlehens herleiten, wenn er nicht
 * erfasst ist (Martin 26.08.2026: „versuche den zinsbindungsbeginn zu
 * berechnen bei den bestandsdarlehen"). Prioritätskette nach Datenqualität:
 *  1  erfasst      — bindStart liegt vor (Vermittler/EasyDocs), gilt immer.
 *  2  restschuld   — Rückrechnung aus dem Tilgungsverlauf: so viele Monate
 *                    liegen zwischen Ursprungsbetrag und der erfassten bzw.
 *                    importierten aktuellen Restschuld (echte Kontostände).
 *  3  bindEnde     — „Zinsbindung bis" minus Bindungsdauer in Jahren
 *                    (die Dauer ist bei Bestandsdarlehen oft nur der
 *                    10-Jahres-Default — deshalb nachrangig).
 *  4  erwerbsjahr  — 01.01. des Erwerbsjahrs (grobe Schätzung).
 * Rückgabe { datum: ISO|'' , weg }.
 */
export function leiteBindStart(d) {
  if (d?.bindStart) return { datum: d.bindStart, weg: 'erfasst' };

  const D = Number(d?.darlehensbetrag) || 0;
  const rYear = (Number(d?.sollzins) || 0) / 100;
  const R = effektiveRate(d);
  const rsRoh = [d?.restschuldAktuell, d?.restschuldImportiert].find(
    (w) => w !== undefined && w !== null && w !== '' && Number.isFinite(Number(w))
  );
  const rsErfasst = rsRoh === undefined ? null : Number(rsRoh);

  if (rsErfasst != null && rsErfasst > 0 && D > 0) {
    const n = monateZwischenRestschulden(D, rsErfasst, rYear, R);
    if (n != null && n >= 1 && n <= 720) {
      return { datum: addMonths(heuteIso(), -n), weg: 'restschuld', monate: n };
    }
  }

  const bJahre = Number(d?.zinsbindungJahre) || 0;
  if (d?.bindEnd && bJahre > 0) {
    return { datum: addMonths(d.bindEnd, -Math.round(bJahre * 12)), weg: 'bindEnde' };
  }

  const jahr = Math.round(Number(d?.startYear) || 0);
  if (jahr >= 1950 && jahr <= new Date().getFullYear()) {
    return { datum: `${jahr}-01-01`, weg: 'erwerbsjahr' };
  }
  return { datum: '', weg: 'leer' };
}

// Kennzahlen eines Darlehens; Rückgabe {ok:false} wenn Basisdaten fehlen
// (Original: stiller return — hier expliziter Zustand).
export function analysiereDarlehen(d) {
  const D = Number(d?.darlehensbetrag) || 0;
  const rYear = (Number(d?.sollzins) || 0) / 100;
  const nMonate = Math.round((Number(d?.laufzeitJahre) || 0) * 12);
  const bMonate = Math.round((Number(d?.zinsbindungJahre) || 0) * 12);
  if (D <= 0 || rYear <= 0 || nMonate <= 0) return { ok: false };

  const i = rYear / 12;
  const rateBerechnet = Math.round(calcPMT(D, i, nMonate) * 100) / 100;
  const R = effektiveRate(d) || rateBerechnet;
  const heute = heuteIso();
  // Fehlt der Zinsbindungsbeginn, wird er hergeleitet (leiteBindStart) —
  // damit rechnen m_past, Restschuld heute und alle Folgewerte immer live.
  const bs = leiteBindStart(d);
  const monatePast = bs.datum ? monthsBetween(bs.datum, heute) : 0;
  const rsTheoretisch = Math.round(calcRS(D, rYear, R, monatePast) * 100) / 100;
  const manuell =
    d?.restschuldAktuell !== undefined &&
    d?.restschuldAktuell !== null &&
    d?.restschuldAktuell !== '';
  const rsAktuell = manuell ? Number(d.restschuldAktuell) || 0 : rsTheoretisch;
  return {
    ok: true,
    rateBerechnet,
    rate: R,
    bindStart: bs.datum,
    bindStartWeg: bs.weg,
    monatePast,
    rsTheoretisch,
    rsAktuell,
    quelle: manuell ? 'manuell' : 'berechnet',
    restschuldDiff: Math.round((rsAktuell - rsTheoretisch) * 100) / 100,
    // Start-Tilgung: Tilgungsanteil der Rate im Monat 1 auf den Ursprungsbetrag.
    tilgungssatzStart: Math.round(((R - i * D) / D) * 12 * 100 * 1000) / 1000,
    // Aktueller Tilgungssatz: Tilgungsanteil der Rate auf die AKTUELLE
    // Restschuld (Definition des takt-Tooltips) — steigt bei Annuitäten-
    // darlehen über die Laufzeit. null, wenn vollständig getilgt.
    tilgungssatzAktuell:
      rsAktuell > 0 ? Math.round(((R - i * rsAktuell) / rsAktuell) * 12 * 100 * 1000) / 1000 : null,
    // Erfasstes Datum führt (Vorrangregel wie darlehenLive) — sonst
    // (auch hergeleiteter) Beginn + Dauer.
    zinsbindungBis: d?.bindEnd || (bs.datum ? addMonths(bs.datum, bMonate) : ''),
    laufzeitende: d?.laufzeitende || (bs.datum ? addMonths(bs.datum, nMonate) : ''),
    gesamtzins: Math.round((R * nMonate - D) * 100) / 100
  };
}

// Restschuld-Abgleich-Ampel (|diff|<1 grün · <1000 orange · sonst rot)
export function restschuldAmpel(diff) {
  const a = Math.abs(diff);
  if (a < 1) return { farbe: 'var(--ef-ton-text-gruen)', text: 'stimmt mit Berechnung überein' };
  const richtung =
    diff < 0
      ? 'niedriger als berechnet — evtl. Sondertilgungen'
      : 'höher als berechnet — evtl. Ratenpause/Stundung';
  return { farbe: a < 1000 ? '#EA580C' : '#DC2626', text: richtung };
}

// ── Amortisationsplan mit Zinsdifferenz (buildSchedule, Original Z. 8985–9012)
// Je Monat: Zinsanteil auf die Restschuld des Vormonats, Tilgung = Rate − Zins,
// dazu derselbe Zinsanteil zum Referenzzins und die (kumulierte) Differenz.
// Additiv zum bestehenden Rechenkern — analysiereDarlehen/calcRS bleiben
// unverändert und liefern weiterhin alle Kennzahlen der Karte.
//
// Abweichung zum Original (bewusst): das Original rechnet den Plan IMMER mit
// der theoretischen Annuität calcPMT(). Hier darf eine erfasste Rate vorgegeben
// werden, damit Plan und angezeigte Restschuld auf derselben Rate stehen.
export function baueTilgungsplan(D, rYear, rRefYear, nMonate, rateVorgabe) {
  const i = (Number(rYear) || 0) / 12;
  const iRef = (Number(rRefYear) || 0) / 12;
  const betrag = Number(D) || 0;
  const monate = Math.max(0, Math.round(Number(nMonate) || 0));
  const R = Number(rateVorgabe) > 0 ? Number(rateVorgabe) : calcPMT(betrag, i, monate);

  const zeilen = [];
  let vorher = betrag;
  let kumuliert = 0;
  if (betrag <= 0 || monate <= 0 || !(R > 0)) return { zeilen, rate: R || 0 };

  for (let m = 1; m <= monate; m += 1) {
    const zins = vorher * i;
    const tilgung = Math.max(R - zins, 0);
    const restschuld = Math.max(vorher - tilgung, 0);
    const zinsRef = vorher * iRef;
    const diff = zins - zinsRef;
    kumuliert += diff;
    zeilen.push({ m, rate: R, zins, tilgung, restschuld, zinsRef, diff, kumDiff: kumuliert });
    vorher = restschuld;
    // Rate deckt den Zins nicht → keine Tilgung, Plan liefe endlos.
    if (tilgung <= 0) break;
    if (restschuld <= 0.01) break;
  }

  return { zeilen, rate: R };
}

/** Kumulierte Zinsdifferenz bis Monat m (sumDiffUntil, Original Z. 9007–9012). */
export function summeDiffBis(zeilen, m) {
  if (!Array.isArray(zeilen) || m <= 0) return 0;
  const idx = Math.min(m, zeilen.length) - 1;

  return zeilen[idx] ? zeilen[idx].kumDiff : 0;
}

/**
 * Jahresverdichtung des Plans für die Übersichtstabelle: je Kalenderjahr der
 * Laufzeit Summe Rate/Zins/Tilgung und die Restschuld am Jahresende.
 * Rein darstellend — die Monatszeilen bleiben die Rechengrundlage.
 */
export function verdichteJahre(zeilen) {
  const jahre = [];
  (Array.isArray(zeilen) ? zeilen : []).forEach((z) => {
    const jahr = Math.ceil(z.m / 12);
    let eintrag = jahre[jahr - 1];
    if (!eintrag) {
      eintrag = { jahr, vonMonat: z.m, bisMonat: z.m, rate: 0, zins: 0, tilgung: 0, restschuld: 0 };
      jahre[jahr - 1] = eintrag;
    }
    eintrag.bisMonat = z.m;
    eintrag.rate += z.rate;
    eintrag.zins += z.zins;
    eintrag.tilgung += z.tilgung;
    eintrag.restschuld = z.restschuld;
    eintrag.kumDiff = z.kumDiff;
  });

  return jahre.filter(Boolean);
}

// ── Freie Grundschuld & Objekt-Auslauf (konservative Konventionen) ──────────
// Beleihungswert pauschal 80 % Marktwert; Restschuld-Fallback 50 % der GS-Summe.
//
// ANGEGLICHEN AN DIE BILANZ (Martin 11.08.2026, „gleich mitziehen"): Vorher
// rechnete diese Formel den zweifach kapitalisierten Grundschuldzins (Default
// 18 %) in den freien Raum hinein. Dieselbe Größe stand dadurch im selben
// Antragsteller-Reiter zweimal verschieden da — Chip und Analysetabelle gegen
// die Vermögensbilanz, bei 1.521 Objekten abweichend. Der dingliche Zins
// erweitert den Sicherungsrahmen der BESTEHENDEN Grundschuld zugunsten des
// bestehenden Gläubigers; freier Beleihungsraum ist er nicht.
//
// BELEGREGEL (dieselbe wie in bilanzRechnenVoll.freieGrundschuldDetail):
// ohne erfassten Darlehensstand, ohne ausdrückliche Lastenfrei-Erklärung und
// ohne eingetragene Grundschuld gibt es KEINE Zahl — ein leerer Formularrumpf
// (`restschuldAktuell: null`) ist kein Nachweis der Lastenfreiheit.
export function freieGrundschuld(immo, darlehenAlle, gsAlle) {
  const marktwert = Number(immo?.marktwert) || 0;
  const beleihungswert = marktwert * 0.8;
  const eigene = (darlehenAlle || []).filter((d) => String(d?.immoId) === String(immo?.id));
  // Inhaltsprüfung wie in bilanzRechnenVoll: `betragAus(null)` liefert 0, ein
  // Typtest würde den leeren Formularrumpf als „Restschuld 0 erfasst" durchgehen
  // lassen. Erfasst ist ein Darlehen erst mit inhaltlich gefülltem Feld.
  const erfasst = eigene.filter(
    (d) =>
      (Number(d?.restschuldAktuell) || 0) > 0 ||
      (Number(d?.darlehensbetrag) || 0) > 0 ||
      (Number(d?.rate) || 0) > 0 ||
      String(d?.art ?? '').trim() !== '' ||
      String(d?.geber ?? '').trim() !== ''
  );
  const gs = (gsAlle || []).filter((g) => String(g?.immoId) === String(immo?.id));
  const belegt =
    erfasst.length > 0 || immo?.lastenfrei === true || immo?.keineLasten === true || gs.length > 0;
  if (!belegt) return 0;

  let restschuld = sum(erfasst, 'restschuldAktuell');
  if (restschuld === 0 && gs.length) restschuld = sum(gs, 'betrag') * 0.5;

  return Math.max(0, beleihungswert - restschuld);
}

export function objektAuslauf(immo, gsAlle) {
  const mw = Number(immo?.marktwert) || 0;
  const gs = (gsAlle || []).filter((g) => String(g?.immoId) === String(immo?.id));
  const nominal = sum(gs, 'betrag');
  const kap = gs.reduce((s, g) => s + gsKapitalisiert(g).kapBetrag, 0);
  if (mw <= 0)
    return { nominal, kap, auslaufNom: null, auslaufKap: null, farbe: '#6B7280', bg: '#F3F4F6' };
  const auslaufNom = Math.round((nominal / mw) * 100);
  const auslaufKap = Math.round((kap / mw) * 100);
  const [farbe, bg] =
    auslaufKap <= 80
      ? ['var(--ef-ton-text-gruen)', 'var(--ef-ton-gruen)']
      : auslaufKap <= 110
        ? ['var(--ef-ton-text-gelb)', 'var(--ef-ton-gelb)']
        : ['var(--ef-ton-text-rot)', 'var(--ef-ton-rot)'];
  return { nominal, kap, auslaufNom, auslaufKap, farbe, bg };
}

// ── Bibi-Wissensbasis: Kapitalisierung des dinglichen Zinses (§ 10 ZVG) ─────
export const BIBI_GS_KAPITALISIERUNG = {
  default: { jahre: 3, nebenleistungPct: 5 },
  banken: [
    { match: /sparkasse/i, jahre: 3, nebenleistungPct: 5 },
    { match: /volksbank|raiffeisen|vr[- ]bank|bbbank|sparda/i, jahre: 3, nebenleistungPct: 5 },
    { match: /kfw/i, jahre: 2, nebenleistungPct: 0 },
    { match: /allianz|versicherung|\bleben\b/i, jahre: 3, nebenleistungPct: 10 },
    { match: /hypothekenbank|dz hyp|m(ü|ue)nchener hyp/i, jahre: 3, nebenleistungPct: 5 },
    { match: /\bing\b|dkb|comdirect|consorsbank|santander/i, jahre: 2, nebenleistungPct: 5 },
    { match: /apotheker|(ä|ae)rztebank/i, jahre: 3, nebenleistungPct: 5 },
    {
      match: /w(ü|ue)stenrot|bausparkasse|\blbs\b|bhw|schw(ä|ae)bisch hall/i,
      jahre: 2,
      nebenleistungPct: 5
    }
  ]
};

export function gsKapitalisiert(gs) {
  const name = gs?.glaeubigerName || '';
  const regel =
    BIBI_GS_KAPITALISIERUNG.banken.find((b) => b.match.test(name)) ??
    BIBI_GS_KAPITALISIERUNG.default;
  const betrag = parseFloat(gs?.betrag) || 0;
  const zins = parseFloat(gs?.zins) || 0;
  return {
    jahre: regel.jahre,
    nebenleistungPct: regel.nebenleistungPct,
    zinsAnteil: Math.round(betrag * (zins / 100) * regel.jahre),
    nlAnteil: Math.round(betrag * (regel.nebenleistungPct / 100)),
    kapBetrag: Math.round(betrag * (1 + (zins / 100) * regel.jahre + regel.nebenleistungPct / 100))
  };
}

// ── Vollstreckungs-Bewertung (Pauschalen 5 % / 1 % / 85 %) ──────────────────
export const eigenerRang = (gs) => parseInt(gs?.rang) || 99;

export const getVorrangigeGS = (alle, immoId, rang) =>
  (alle || []).filter((g) => String(g?.immoId) === String(immoId) && eigenerRang(g) < rang);

export function calcGeringstesGebot(gs, alle, marktwert) {
  const mw = Number(marktwert) || 0;
  const verfahren = Math.round(mw * 0.05);
  const oeffLasten = Math.round(mw * 0.01);
  const vorrangige = getVorrangigeGS(alle, gs?.immoId, eigenerRang(gs));
  const vorrangSumme = sum(vorrangige, 'betrag');
  return {
    verfahren,
    oeffLasten,
    vorrangSumme,
    vorrangigeListe: vorrangige,
    geringstesGebot: verfahren + oeffLasten + vorrangSumme
  };
}

export function bewertetVollstreckung(gs, alle, marktwert) {
  const calc = calcGeringstesGebot(gs, alle, marktwert);
  const realistischerErloes = Math.round((Number(marktwert) || 0) * 0.85);
  const erloesNachVorrang = Math.max(0, realistischerErloes - calc.geringstesGebot);
  const eigenerBetrag = Number(gs?.betrag) || 0;
  const deckungsGrad =
    eigenerBetrag > 0 ? Math.min(100, Math.round((erloesNachVorrang / eigenerBetrag) * 100)) : 0;
  // Kaskade zwingend in dieser Reihenfolge; fehlendes § 800 ZPO überschreibt alles.
  let kategorie;
  if (!gs?.par800) kategorie = 'klage_noetig';
  else if (deckungsGrad >= 80) kategorie = 'eigenstaendig';
  else if (deckungsGrad >= 30) kategorie = 'hoffentlich';
  else kategorie = 'entwertet';
  return {
    calc,
    realistischerErloes,
    erloesNachVorrang,
    deckungsGrad,
    hatPar800: !!gs?.par800,
    kategorie
  };
}

export const KATEGORIE_INFO = {
  eigenstaendig: {
    label: 'Eigenständig sinnvoll',
    bg: '#f0fdf4',
    border: '#86efac',
    text: 'var(--ef-ton-text-gruen)'
  },
  hoffentlich: {
    label: 'Riskant',
    bg: 'var(--ef-ton-gelb)',
    border: '#fde68a',
    text: 'var(--ef-ton-text-gelb)'
  },
  entwertet: {
    label: 'Entwertet',
    bg: 'var(--ef-ton-rot)',
    border: '#fca5a5',
    text: 'var(--ef-ton-text-rot)'
  },
  klage_noetig: {
    label: 'Klage nötig (§ 800 ZPO fehlt)',
    bg: 'var(--ef-ton-rot)',
    border: '#fca5a5',
    text: 'var(--ef-ton-text-rot)'
  }
};

// Konflikt-Detektor K3–K5 (K1/K2 = Mietabtretungs-Modul, folgt später).
export function ermittleKonflikte(gs) {
  const k = [];
  if (gs?.szTyp === 'weit')
    k.push({
      typ: 'weite_sze',
      severity: 'info',
      titel: 'Weite Sicherungszweckerklärung',
      text: 'Die Grundschuld sichert alle gegenwärtigen und künftigen Forderungen der Bank — nicht nur das konkrete Darlehen.',
      norm: 'BGH-Rspr. zur SZE'
    });
  if (!gs?.par800)
    k.push({
      typ: 'kein_par800',
      severity: 'warning',
      titel: 'Keine Vollstreckungsunterwerfung',
      text: 'Ohne § 800 ZPO-Klausel muss der Gläubiger erst einen Titel erklagen — Verzögerung 12–36 Monate.',
      norm: '§ 800 ZPO'
    });
  if (
    gs?.typ === 'brief' &&
    String(gs?.briefVerbleib || '')
      .toLowerCase()
      .includes('unbekannt')
  )
    k.push({
      typ: 'brief_unbekannt',
      severity: 'critical',
      titel: 'Briefverbleib unbekannt',
      text: 'Ohne den Grundschuldbrief ist weder Abtretung noch Vollstreckung möglich — Aufgebotsverfahren nötig.',
      norm: '§§ 1162, 1170 BGB'
    });
  return k;
}

export const SEVERITY_INFO = {
  critical: {
    icon: '⛔',
    bg: 'var(--ef-ton-rot)',
    border: '#fca5a5',
    text: 'var(--ef-ton-text-rot)'
  },
  warning: {
    icon: '⚠',
    bg: 'var(--ef-ton-gelb)',
    border: '#fde68a',
    text: 'var(--ef-ton-text-gelb)'
  },
  info: { icon: 'ℹ', bg: '#eff6ff', border: '#bfdbfe', text: 'var(--ef-ton-text-blau)' }
};

export const RANG_INFO = {
  1: { farbe: 'var(--ef-ton-text-gruen)', bg: 'var(--ef-ton-gruen)', label: '1. Rang ✓' },
  2: { farbe: '#0177b3', bg: '#dbeafe', label: '2. Rang' },
  3: { farbe: '#D97706', bg: 'var(--ef-ton-gelb)', label: '3. Rang' },
  4: { farbe: '#EA580C', bg: '#fff7ed', label: '4. Rang ⚠' },
  '5+': { farbe: '#DC2626', bg: 'var(--ef-ton-rot)', label: '≥5. Rang ⚠' },
  vorbehalt: { farbe: '#7C3AED', bg: '#ede9fe', label: 'Rangvorbehalt' },
  ruecktritt: { farbe: '#DC2626', bg: 'var(--ef-ton-rot)', label: 'Rangrücktritt ⚠' }
};
export const rangInfo = (rang) =>
  RANG_INFO[rang] ?? { farbe: '#6B7280', bg: '#F3F4F6', label: '– kein Rang –' };

// ── Einheitliche Analyse-Objekte ────────────────────────────────────────────
// Adressen kommen AUSSCHLIESSLICH aus der EP2-Bestandsliste des Falls
// (Pflege im Antragsteller-Block „Bestandsimmobilien") — KEINE Doppelerfassung.
// Analyse-Zusatzwerte (Marktwert/Mieteinnahmen) liegen index-parallel in
// proAnalyse.objektZusatz und übersteuern ggf. vorhandene EP2-Werte.
export function vereinigeBestandsObjekte(ep2Liste, zusatz) {
  return (Array.isArray(ep2Liste) ? ep2Liste : []).map((e, i) => {
    const im = e?.immobilie ?? e ?? {};
    const z = (Array.isArray(zusatz) ? zusatz[i] : zusatz?.[i]) ?? {};
    // ── Marktwert/Miete der Klassik-Erfassung ────────────────────────────────
    // BELEGTER PFAD: `marketValue` liegt am EINTRAG, nicht in `.immobilie`
    // (views/components/forms/PropertyForm.jsx Z. 326 name="marketValue",
    // PropertyBolck.jsx Z. 541 aendereImmobilie(..., 'marketValue', ...),
    // services/selbstauskunftKlassik.js Z. 760 eur(o?.marketValue),
    // server/wertlauf/objektWertLauf.js Z. 302/327). Vorher wurde nur
    // `im.marketValue` gelesen — sobald `.immobilie` existiert (Regelfall, weil
    // dort die Adresse steht), war der erfasste Marktwert damit unsichtbar und
    // die Objektkarte meldete „Marktwert fehlt" (Fall 100511).
    // Die Miete steht in der Nutzungserfassung
    // (immobilie.typ.building.use.reside.typeOfUse.rentalIncomeNetColdMonthly,
    // Nutzung.jsx Z. 229 / selbstauskunftKlassik.js Z. 763).
    const reside = im?.typ?.building?.use?.reside;
    const klassikMarktwert = Number(e?.marketValue ?? im?.marketValue) || 0;
    const klassikMiete =
      Number(reside?.typeOfUse?.rentalIncomeNetColdMonthly ?? im?.rentalIncome) || 0;
    const marktwert = Number(z?.marktwert) || klassikMarktwert;
    const mieteinnahmen = Number(z?.mieteinnahmen) || klassikMiete;

    return {
      id: `ep2-${i}`,
      typ: 'bestand',
      str: im?.address?.street ?? '',
      nr: im?.address?.houseNo ?? '',
      plz: im?.address?.plz ?? '',
      ort: im?.address?.ort ?? '',
      marktwert,
      mieteinnahmen,
      // Herkunft je Wert — die Objektkarte zeigt damit „aus Bestandserfassung"
      // bzw. „in der Analyse übersteuert" an, ohne zu raten.
      marktwertKlassik: klassikMarktwert,
      marktwertHerkunft: Number(z?.marktwert) ? 'pro' : klassikMarktwert ? 'klassik' : null,
      mieteinnahmenKlassik: klassikMiete,
      mieteinnahmenHerkunft: Number(z?.mieteinnahmen) ? 'pro' : klassikMiete ? 'klassik' : null
    };
  });
}

// Pflicht-Disclaimer (wörtlich aus dem Original; jur. Freigabe der Texte offen).
export const VOLLSTRECKUNG_DISCLAIMER =
  'Hinweis: Die folgende Analyse ist ein Vermittler-Hilfsmittel auf Basis der erfassten Daten. ' +
  'Die Berechnung des geringsten Gebots verwendet Pauschalansätze (Verfahrenskosten ~5%, öffentliche Lasten ~1%, ' +
  'Versteigerungserlös ~85% Marktwert). Für die rechtliche Beurteilung im Einzelfall ist Notar/Anwalt einzuschalten.';
