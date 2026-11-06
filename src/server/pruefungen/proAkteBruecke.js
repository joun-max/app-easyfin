// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum — PRO-AKTE-BRÜCKE (reine Logik, kein I/O).
//
// Warum diese Datei existiert (Befund 01.10.2026): Das Plattform-Aggregat
// (server/plattformFall.js → fallAusPlattformDoc) übersetzt nur den EP2-Teil
// des Falls (Antragsteller, Objekte, Klassik-Darlehen, Kinder). Alles, was die
// Pro-Akte seit August zusätzlich erfasst, liegt in `data.proAnalyse.*` und kam
// bei Regulatorik und Votum-Engine NIE an: Verbindlichkeiten, Bauspar/LV/Depot/
// Sachwerte, Kfz, Immobiliendarlehen, Lebenshaltung, Nebenbeschäftigungen —
// und die Prüfungen (SCHUFA, § 34, Rentencheck, Gütertrennung, Förderung,
// Grundbuch Abt. 2, Annahmescoring). Folge: Haushaltsrechnung zu positiv,
// Regel 1/2 der Regulatorik ohne Verbindlichkeitsraten, Votum ohne Bonität.
//
// Zwei reine Funktionen:
//   ergaenzeAusProAkte(full, data)  → Aggregat + Pro-Listen in den Feldnamen,
//                                     die regulatorik.js / kreditvotum.js lesen
//   pruefungenAusProAkte(proAnalyse) → kompakter Prüfungsstand fürs Votum
//
// Feldnamen der Pro-Listen sind die der Bilanzrechnung (proAnalyseRechnen.js
// computeHaushaltBilanz): bankKonten.saldo, bausparVertraege.stand,
// lvVertraege.rkw, depot/sachwert/fahrzeuge.marktwert, verbindlichkeiten
// {restschuld, rate}, immoDarlehen {restschuldAktuell, rate}.
// Nichts wird überschrieben, was das Plattform-Aggregat schon belegt hat.
// ─────────────────────────────────────────────────────────────────────────────
import {
  abt2Blockierer,
  abt2Gesamtampel
} from '@/pro/nativ/module/bilanz-vollausbau/abt2Katalog';
import { HARTE_EINTRAEGE } from '@/pro/nativ/module/pruefungen/schufaRegeln';

/** Tolerantes Zahlen-Parsing ('1.234,56' | 1234.56); undefined statt NaN. */
export function zahl(v) {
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

const liste = (v) => (Array.isArray(v) ? v.filter((e) => e && typeof e === 'object') : []);

const istJa = (v) => v === true || /^(ja|true|1|on)$/i.test(String(v ?? '').trim());

/** Stornierte Positionen zählen nicht (Regel wie proAnalyseRechnen.ohneStorno). */
const aktiv = (l) => liste(l).filter((p) => String(p?.status ?? '').trim() !== 'storniert');

const summe = (l, feld) => aktiv(l).reduce((s, p) => s + (zahl(p?.[feld]) ?? 0), 0);

/**
 * Kaufnebenkosten des EP2-Bodys (financeRequirement.finPurpose.incidentalCosts:
 * realEstateTransferTax / notaryFee / brokerageFee, je {unit:'EURO'|'PERCENT',
 * worth}) als Prozentsätze des Kaufpreises — die Form, die kennzahlen.js und
 * die Votum-Engine unter `full.kaufnebenkosten` erwarten.
 */
export function kaufnebenkostenAusBody(data) {
  const zweck = data?.financeRequirement?.finPurpose ?? {};
  const kaufpreis = zahl(zweck.purchasePrice ?? zweck.constructionCosts);
  const nk = zweck.incidentalCosts ?? {};
  const prozent = (eintrag) => {
    const wert = zahl(eintrag?.worth ?? eintrag?.value ?? eintrag);
    if (wert === undefined) return undefined;
    const einheit = String(eintrag?.unit ?? 'PERCENT').toUpperCase();
    if (einheit === 'EURO') {
      return kaufpreis && kaufpreis > 0 ? Math.round((wert / kaufpreis) * 10000) / 100 : undefined;
    }

    return wert;
  };
  const grunderwerbsteuerProzent = prozent(nk.realEstateTransferTax);
  const notarProzent = prozent(nk.notaryFee);
  const maklerProzent = prozent(nk.brokerageFee ?? nk.brokerFee);
  if ([grunderwerbsteuerProzent, notarProzent, maklerProzent].every((p) => p === undefined)) {
    return undefined;
  }

  return {
    grunderwerbsteuerProzent: grunderwerbsteuerProzent ?? 0,
    notarProzent: notarProzent ?? 0,
    maklerProzent: maklerProzent ?? 0
  };
}

/**
 * Aggregat um die Pro-Akte ergänzen.
 *
 * @param {object} full  Aggregat aus ladeCaseVoll() (plattformFall.js)
 * @param {object} data  Plattform-`data` (EP2-Kundenangaben-Body inkl. proAnalyse)
 * @returns {object} neues Aggregat (Eingabe bleibt unverändert)
 */
export function ergaenzeAusProAkte(full, data) {
  const pa = data?.proAnalyse ?? {};
  const basis = full ?? {};

  // ── Verbindlichkeiten (Regulatorik Regel 1/2, Votum-Kapitaldienst) ───────
  const verbindlichkeiten = liste(basis.verbindlichkeiten).length
    ? basis.verbindlichkeiten
    : aktiv(pa.verbindlichkeiten).map((v, i) => ({
        _id: String(v.id ?? `verb-${i}`),
        art: String(v.art ?? v.typ ?? ''),
        glaeubiger: String(v.glaeubiger ?? v.institut ?? v.bank ?? ''),
        restschuld: zahl(v.restschuld) ?? zahl(v.betrag),
        rate: zahl(v.rate),
        vollstaendigAbloesen: istJa(v.abloesen ?? v.vollstaendigAbloesen ?? v.abloesung) || undefined
      }));

  // ── Bestandsdarlehen aus der Pro-Akte, wenn der EP2-Body keine liefert ─────
  const darlehen = liste(basis.darlehen).length
    ? basis.darlehen
    : liste(pa.immoDarlehen).map((d, i) => ({
        _id: String(d.id ?? `darl-${i}`),
        immobilieId: String(d.immoId ?? d.immobilieId ?? ''),
        art: 'bestand',
        geber: String(d.glaeubiger ?? d.bank ?? d.geber ?? ''),
        darlehensbetrag: zahl(d.darlehensbetrag) ?? zahl(d.betrag),
        restschuldAktuell: zahl(d.restschuldAktuell) ?? zahl(d.restschuld),
        rate: zahl(d.rate),
        sollzins: zahl(d.sollzins) ?? zahl(d.zins),
        zinsbindungJahre: zahl(d.zinsbindungJahre),
        laufzeitJahre: zahl(d.laufzeitJahre),
        bindEnd: d.bindEnd ?? d.zinsbindungEnde
      }));

  // ── Vermögen ─────────────────────────────────────────────────────────────
  const bausparvertraege = liste(basis.bausparvertraege).length
    ? basis.bausparvertraege
    : aktiv(pa.bausparVertraege).map((b, i) => ({
        _id: String(b.id ?? `bsv-${i}`),
        bausparkasse: String(b.bausparkasse ?? b.kasse ?? ''),
        sparguthaben: zahl(b.stand) ?? zahl(b.guthaben),
        bausparsumme: zahl(b.bausparsumme) ?? zahl(b.summe),
        zuteilungsreif: istJa(b.zuteilungsreif) ? 'ja' : undefined
      }));
  const fahrzeuge = liste(basis.fahrzeuge).length
    ? basis.fahrzeuge
    : liste(pa.fahrzeuge).map((f, i) => ({
        _id: String(f.id ?? `kfz-${i}`),
        marktwert: zahl(f.marktwert) ?? zahl(f.wert),
        // „Als Vermögen ansetzen" (Kfz-Modul, Martin 01.10.2026): Betriebs-
        // vermögen einer Firma steckt in der Beteiligung — kreditvotum.js
        // lässt alsVermoegen:false aus der Fahrzeugsumme heraus.
        ...(f.alsVermoegen === false ? { alsVermoegen: false } : {})
      }));
  const nebenbeschaeftigungen = liste(basis.nebenbeschaeftigungen).length
    ? basis.nebenbeschaeftigungen
    : aktiv(pa.nebenbeschaeftigungen).map((n, i) => ({
        _id: String(n.id ?? `nb-${i}`),
        atIndex: zahl(n.at ?? n.atIndex ?? n.antragsteller) ?? 1,
        details: {
          einkommenMtl:
            zahl(n.nettoMtl) ?? zahl(n.betragMtl) ?? zahl(n.einkommenMtl) ?? zahl(n.betrag)
        }
      }));

  const workflowState = {
    ...(basis.workflowState ?? {}),
    lvVertraege: liste(basis.workflowState?.lvVertraege).length
      ? basis.workflowState.lvVertraege
      : aktiv(pa.lvVertraege).map((l) => ({ rkw: zahl(l.rkw) ?? 0, art: l.art, ablauf: l.ablauf })),
    depotVermoegen: liste(basis.workflowState?.depotVermoegen).length
      ? basis.workflowState.depotVermoegen
      : aktiv(pa.depotVermoegen).map((d) => ({ marktwert: zahl(d.marktwert) ?? zahl(d.wert) ?? 0 })),
    sachwertVermoegen: liste(basis.workflowState?.sachwertVermoegen).length
      ? basis.workflowState.sachwertVermoegen
      : liste(pa.sachwertVermoegen).map((s) => ({ marktwert: zahl(s.marktwert) ?? zahl(s.wert) ?? 0 }))
  };

  // Bankguthaben: Plattform-Summe (EP2 assets) hat Vorrang; die Pro-Konten
  // zählen nur, wenn der EP2-Body nichts liefert (sonst Dublette).
  const bankguthabenPlattform = zahl(basis.bankguthaben) ?? 0;
  const bankguthabenPro = summe(pa.bankKonten, 'saldo');
  const bankguthaben = bankguthabenPlattform > 0 ? bankguthabenPlattform : bankguthabenPro;

  // Lebenshaltung: Pro-Eingabe (Zahl) — die einzige Quelle; die Arena-
  // Richtlinien rechnen daneben mit Bankpauschalen.
  const lhk = zahl(pa.lebenshaltung);

  const kaufnebenkosten = basis.kaufnebenkosten ?? kaufnebenkostenAusBody(data);

  return {
    ...basis,
    verbindlichkeiten,
    darlehen,
    bausparvertraege,
    fahrzeuge,
    nebenbeschaeftigungen,
    workflowState,
    bankguthaben,
    ...(lhk !== undefined && lhk > 0 ? { lebenshaltungskostenMtl: lhk } : {}),
    ...(kaufnebenkosten ? { kaufnebenkosten } : {}),
    proAkteBruecke: {
      verbindlichkeitenAusPro: !liste(basis.verbindlichkeiten).length && verbindlichkeiten.length > 0,
      darlehenAusPro: !liste(basis.darlehen).length && darlehen.length > 0,
      bankguthabenQuelle: bankguthabenPlattform > 0 ? 'ep2' : bankguthabenPro > 0 ? 'pro' : 'keine',
      lebenshaltungErfasst: lhk !== undefined && lhk > 0
    }
  };
}

// ── Prüfungsstand der Pro-Akte ──────────────────────────────────────────────

function schufaAt(s) {
  if (!s || typeof s !== 'object') return undefined;
  const score = zahl(s.score);
  const eintraege = String(s.eintraege ?? '').trim();
  if (score === undefined && !eintraege) return undefined;

  return {
    score,
    eintraege: eintraege || undefined,
    ausfall: zahl(s.ausfall),
    hart: HARTE_EINTRAEGE.includes(eintraege)
  };
}

function rentencheckAt(r) {
  if (!r || typeof r !== 'object' || !r.am) return undefined;

  return {
    am: String(r.am),
    ampel: r.ampel ?? null,
    befunde: liste(r.befunde).length,
    kritisch: liste(r.befunde).filter((b) => b?.schwere === 'kritisch').length
  };
}

function grundbuchAus(zusatz) {
  const abt2 = zusatz?.abt2;
  if (!abt2 || typeof abt2 !== 'object') return undefined;
  const rechte = liste(abt2.rechte);
  if (!rechte.length && !abt2.keineRechte) return undefined;

  return {
    keineRechte: abt2.keineRechte === true,
    rechte: rechte.length,
    ampel: abt2Gesamtampel(rechte),
    blockierer: abt2Blockierer(rechte).map((r) => String(r?.bezeichnung ?? r?.typ ?? 'Recht'))
  };
}

/**
 * Prüfungsstand aus `proAnalyse` — nur belegte Prüfungen erscheinen.
 *
 * @param {object} pa  data.proAnalyse
 * @returns {object} { schufa?, lizenz34?, rentencheck?, guetertrennung?, foerderung?,
 *   grundbuch?, lebensphasen?, angebotsScoring? }
 */
export function pruefungenAusProAkte(pa) {
  const p = pa ?? {};
  const pr = p.pruefungen ?? {};
  const raus = {};

  const s1 = schufaAt(pr.schufa?.at1);
  const s2 = schufaAt(pr.schufa?.at2);
  if (s1 || s2) {
    const scores = [s1?.score, s2?.score].filter((x) => x !== undefined);
    raus.schufa = {
      at1: s1,
      at2: s2,
      minScore: scores.length ? Math.min(...scores) : undefined,
      harteNegativmerkmale: Boolean(s1?.hart || s2?.hart)
    };
  }

  const l34 = pr.lizenz34?.ergebnis;
  if (l34?.statusCode || l34?.lizenz) {
    raus.lizenz34 = {
      statusCode: String(l34.statusCode ?? ''),
      lizenz: String(l34.lizenz ?? ''),
      ampel: String(l34.lclass ?? l34.ampel ?? ''),
      erstelltAm: l34.erstelltAm
    };
  }

  const rc1 = rentencheckAt(pr.rentencheck?.at1);
  const rc2 = rentencheckAt(pr.rentencheck?.at2);
  if (rc1 || rc2) raus.rentencheck = { at1: rc1, at2: rc2 };

  const gt = p.guetertrennung?.ergebnis;
  if (gt?.erstelltAm) {
    raus.guetertrennung = { tendenz: String(gt.tendenz ?? ''), erstelltAm: String(gt.erstelltAm) };
  }

  const fp = p.foerderpruefung;
  if (fp && (zahl(fp.anzahl) ?? 0) > 0) {
    raus.foerderung = {
      anzahl: zahl(fp.anzahl),
      gesamtFoerderung: zahl(fp.gesamtFoerderung),
      rateFoerderung: zahl(fp.rateFoerderung),
      programme: liste(fp.programme).map((x) => String(x?.name ?? x?.titel ?? '')).filter(Boolean)
    };
  }

  const gbFo = grundbuchAus(p.finanzierungsobjektZusatz);
  const gbBestand = liste(p.objektZusatz).map(grundbuchAus).filter(Boolean);
  if (gbFo || gbBestand.length) {
    raus.grundbuch = {
      finanzierungsobjekt: gbFo,
      bestand: gbBestand,
      blockierer: [...(gbFo?.blockierer ?? []), ...gbBestand.flatMap((g) => g.blockierer)]
    };
  }

  const ereignisse = liste(p.lebensphasen?.ereignisse);
  if (ereignisse.length) raus.lebensphasen = { ereignisse: ereignisse.length };

  const sc = p.angebotsScoring;
  if (sc && liste(sc.banken).length) {
    raus.angebotsScoring = {
      stand: sc.stand,
      banken: liste(sc.banken).map((b) => ({
        bankName: String(b.bankName ?? ''),
        ampel: b.ampel,
        machbarkeitScore: zahl(b.machbarkeitScore)
      }))
    };
  }

  return raus;
}
