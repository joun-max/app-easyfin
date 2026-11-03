// ─────────────────────────────────────────────────────────────────────────────
// Detailkredit- & Sicherheitenansicht EINES Bestandsobjekts — READ-ONLY-SICHT
// für die Objektbestandsübersicht der Kundenakte.
//
// Auftrag Martin 30.08.2026: „in der Objektbestandsübersicht bitte die
// Detailkreditansicht / Sicherheitenansicht darstellen" — bisher stand dort nur
// eine Textzeile („Bestellte Sicherheiten · Grundschulden gesamt …"), während
// die Fallakte je Objekt die volle Analyse zeigt (Auslauf, freier
// Beleihungsraum, Live-Restschuld, § 489, Abt. II, Wohneinheiten).
//
// KEINE ZWEITE RECHENLOGIK, KEIN DATENUMZUG: Dieses Modul stellt exakt dieselben
// Bausteine zusammen wie ObjektSicherheitenAbschnitt.jsx in der Pro-Akte —
//   · leseBilanzDaten()            proAnalyse.immoDarlehen / .grundschulden
//   · vereinigeBestandsObjekte()   EP2-Bestand + proAnalyse.objektZusatz
//   · klassikObjektDarlehen()      Erfassungszeilen loanListCapture.loanList
//   · klassikObjektGrundschulden() Grundschuld aus `mortgage` je Klassik-Zeile
//   · darlehenLive()               Live-Kennzahlen (Rechenkern darlehenLiveKern)
//   · objektAuslauf/freieGrundschuld/freieGrundschuldDetail/gsKapitalisiert
// — und liefert das Ergebnis als reines JSON. Geschrieben wird NICHTS; Quelle
// bleibt die Fallakte (Bearbeiten weiterhin nur dort).
//
// KLASSIK-MERGE (Herkunft: DarlehenAnalyseKlassik.jsx Z. 136–213): eine
// Klassik-Erfassungszeile rechnet in der Fallakte aus EP2-Vertragsfeldern
// (führend) + den +EB-Ergänzungen ihres Pro-Spiegels (`klassikRef`
// = `<immoId>:<loanIndex>`) + EasyDocs-Werten (`pro.docs.<feld>`, füllen nur
// LEERE Felder). Damit die Kundenakte dieselben Zahlen zeigt wie die
// Erfassungszeile, wird derselbe Merge hier nachgezogen — Prioritätskette
// unverändert: erfasste Zeile > docs > Pro-Ergänzung.
// ─────────────────────────────────────────────────────────────────────────────
import { darlehenLive } from '@/pro/nativ/darlehenLiveKern';
import { istGefuellt, liesPfad } from '@/pro/nativ/feldWerkzeuge';
import {
  abt2Blockierer,
  abt2Gesamtampel,
  abt2Typ
} from '@/pro/nativ/module/bilanz-vollausbau/abt2Katalog';
import { leseBilanzDaten } from '@/pro/nativ/module/bilanz-vollausbau/bilanzDatenquelle';
import { freieGrundschuldDetail } from '@/pro/nativ/module/bilanz-vollausbau/bilanzRechnenVoll';
import { klassikGrundschuldenOhneProGegenstueck } from '@/pro/nativ/module/bilanz-vollausbau/grundschuldZuordnung';
import {
  gleichePosition,
  klassikObjektDarlehen,
  klassikObjektGrundschulden,
  klassikObjektKern
} from '@/pro/nativ/module/bilanz-vollausbau/klassikMatching';
import {
  darlehenDesObjekts,
  grundschuldenDesObjekts,
  objektDarlehenSummen
} from '@/pro/nativ/module/bilanz-vollausbau/objektSicherheiten';
import {
  freieGrundschuld,
  gsKapitalisiert,
  objektAuslauf,
  vereinigeBestandsObjekte
} from '@/pro/nativ/proAnalyseRechnen';

/** Pfad der Bestandsimmobilien in der Vollakte (wie in der Pro-Akte). */
export const EP2_BESTAND =
  'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';

const zahl = (w) => (Number.isFinite(Number(w)) ? Number(w) : 0);
const liste = (w) => (Array.isArray(w) ? w : []);

/** Objektindex aus der immoRef der Kundenakte ('bestand.3' → 3). */
export function objektIndexAus(immoRef) {
  const treffer = /^bestand\.(\d+)$/.exec(String(immoRef ?? '').trim());

  return treffer ? Number(treffer[1]) : null;
}

/**
 * EP2-Spiegel einer Klassik-Darlehenszeile — Feldnamen 1:1 aus
 * DarlehenAnalyseKlassik.jsx (ep2Spiegel), damit beide Ansichten dieselben
 * Vertragswerte in den Rechenkern geben.
 */
export function ep2SpiegelVon(loan) {
  return {
    geber: loan?.lender?.name ?? (typeof loan?.lender === 'string' ? loan.lender : '') ?? '',
    darlehensbetrag: Number(loan?.loanAmount) || undefined,
    rate: Number(loan?.monthlyRate) || undefined,
    sollzins: Number(loan?.targetInterest) || undefined,
    bindEnd: loan?.interestRateFixedUntil || undefined,
    laufzeitende: loan?.endOfTerm || undefined,
    restschuldAktuell: istGefuellt(loan?.residualDebt?.current)
      ? Number(loan.residualDebt.current)
      : undefined,
    restschuldManuell: istGefuellt(loan?.residualDebt?.current),
    restschuldAbloese: istGefuellt(loan?.residualDebt?.forTheReplacementDate)
      ? Number(loan.residualDebt.forTheReplacementDate)
      : undefined,
    iban: loan?.loanAccountNumber || undefined,
    grundschuld: Number(loan?.mortgage) || undefined,
    grundschuldart: loan?.primaryDebtType === 'BRIEF_GRUNDSCHULD' ? 'brief' : 'buch'
  };
}

/** Jahre zwischen zwei ISO-Daten (jahreZwischen aus DarlehenEditor.jsx). */
function jahreZwischen(startISO, endISO) {
  if (!startISO || !endISO) return 0;
  const a = new Date(startISO);
  const b = new Date(endISO);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;

  return Math.round(
    ((b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth())) / 12
  );
}

/**
 * Rechen-Merge einer Klassik-Zeile mit ihrem Pro-Spiegel — identisch zu
 * DarlehenAnalyseKlassik.jsx (dLive): EP2-Vertragsfelder führend, EasyDocs
 * füllt nur leere Felder, Zinsbindung/Laufzeit in Jahren aus Beginn + Ende.
 */
export function klassikRechenSatz(loan, pro = {}) {
  const spiegel = ep2SpiegelVon(loan);
  const angereichert = Object.fromEntries(
    Object.entries(spiegel).map(([feld, wert]) => [
      feld,
      istGefuellt(wert) ? wert : (pro?.docs?.[feld] ?? wert)
    ])
  );
  const bindStart = pro?.bindStart;
  const zbJahre =
    bindStart && angereichert.bindEnd
      ? jahreZwischen(bindStart, angereichert.bindEnd)
      : pro?.zinsbindungJahre;
  const lzJahre =
    bindStart && angereichert.laufzeitende
      ? jahreZwischen(bindStart, angereichert.laufzeitende)
      : pro?.laufzeitJahre;

  return {
    ...pro,
    ...angereichert,
    zinsbindungJahre: zbJahre || pro?.zinsbindungJahre || 10,
    laufzeitJahre: lzJahre || pro?.laufzeitJahre || 30
  };
}

/** Anzeigezeile eines Darlehens: Stammfelder + alle Live-Kennzahlen. */
function darlehenZeile(d, { herkunft, nr, klassikRef }) {
  const live = darlehenLive(d);

  return {
    nr,
    herkunft, // 'klassik' (Erfassungszeile) | 'pro' (Analyse-Erfassung)
    klassikRef: klassikRef ?? null,
    art: String(d?.art ?? '').trim(),
    geber: String(d?.geber ?? d?.glaeubiger ?? '').trim(),
    kontonummer: String(d?.iban ?? d?.kontonummer ?? '').trim(),
    darlehensbetrag: zahl(d?.darlehensbetrag) || null,
    sollzins: zahl(d?.sollzins) || null,
    grundschuld: zahl(d?.grundschuld) || null,
    grundschuldart: String(d?.grundschuldart ?? '').trim(),
    erwerbsjahr: d?.erwerbsjahr ?? null,
    // Live-Kennzahlen (Rechenkern darlehenLiveKern — identisch zur Fallakte)
    live: {
      ok: live.ok,
      rate: live.rate,
      rateBerechnet: live.rateBerechnet,
      bindStart: live.bindStart,
      bindStartWeg: live.bindStartWeg,
      bindStartErfasst: Boolean(d?.bindStart),
      monateBindung: live.monateBindung,
      monateBisBindungsende: Math.max(0, live.monateBindung - live.mPast),
      monateLaufzeit: live.monateLaufzeit,
      monateLaufzeitLive: live.monateLaufzeitLive,
      mPast: live.mPast,
      rsAktuell: live.rsAktuell,
      rsTheoretisch: live.rsTheoretisch,
      restschuldDiff: live.restschuldDiff,
      restschuldQuelle: live.quelle,
      restschuldAbloese: live.restschuldAbloese,
      restschuldAbloeseQuelle: live.restschuldAbloeseQuelle,
      monateAbloese: live.monateAbloese,
      restschuldBindungsende: live.restschuldBindungsende,
      tilgungssatzStart: live.tilgungssatzStart,
      tilgungssatzAktuell: live.tilgungssatzAktuell,
      par489Moeglich: live.par489Moeglich,
      gesamtzins: live.gesamtzins,
      referenzzins: live.referenzzins,
      referenzzinsQuelle: live.referenzzinsQuelle,
      marge: live.marge,
      zinsdiffBindung: live.zinsdiffBindung,
      zinsdiffFuture: live.zinsdiffFuture,
      zinsbindungBis: live.zinsbindungBis,
      laufzeitende: live.laufzeitende,
      laufzeitendeLive: live.laufzeitendeLive
    }
  };
}

/** Grundschuldzeile inkl. Kapitalisierung (§ 10 ZVG, Bibi-Wissensbasis). */
function grundschuldZeile(g, herkunft) {
  const kap = gsKapitalisiert(g);

  return {
    herkunft,
    typ: String(g?.typ ?? '').trim(),
    glaeubiger: String(g?.glaeubigerName ?? '').trim(),
    betrag: zahl(g?.betrag) || null,
    zins: zahl(g?.zins) || null,
    zinsAngenommen: g?.zinsAngenommen === true,
    rang: g?.rang ?? null,
    szTyp: String(g?.szTyp ?? '').trim(),
    szVorhanden: g?.szVorhanden === true,
    par800: g?.par800 === true,
    amtsgericht: String(g?.amtsgericht ?? '').trim(),
    blatt: String(g?.blatt ?? '').trim(),
    nr: String(g?.nr ?? '').trim(),
    kapitalisiert: kap.kapBetrag,
    kapJahre: kap.jahre,
    kapNebenleistungPct: kap.nebenleistungPct
  };
}

/**
 * Vollständige Sicherheitensicht eines Bestandsobjekts.
 *
 * @param {object} fall         Vollakte (GET /loan-applications/:id/show)
 * @param {number} objektIndex  Index in existingImmobilien (= objektZusatz-Index)
 * @returns {object|null}       null, wenn es das Objekt in diesem Fall nicht gibt
 */
export function objektSicherheiten(fall, objektIndex) {
  const i = Number(objektIndex);
  if (!fall || !Number.isInteger(i) || i < 0) return null;

  const roh = leseBilanzDaten(fall);
  const objekte = vereinigeBestandsObjekte(
    liesPfad(fall, EP2_BESTAND),
    liesPfad(fall, 'proAnalyse.objektZusatz')
  );
  const im = objekte[i];
  if (!im) return null;

  // ── Darlehen: Pro-Erfassung + Klassik-Erfassungszeilen (dedupliziert) ──────
  const proSicht = darlehenDesObjekts(roh.immoDarlehen, im.id);
  const kDarlehen = klassikObjektDarlehen(fall, i, im.id);
  const kDarlehenNeu = kDarlehen.filter(
    (k) => !proSicht.some((p) => gleichePosition(p.eintrag, k))
  );

  // Anzeigeliste: jede Klassik-Zeile EINMAL — mit ihrem Pro-Spiegel gerechnet
  // (klassikRef), damit +EB-Felder wie Zinsbindungsbeginn und Refi-Zins
  // mitzählen. Pro-eigene Positionen (ohne klassikRef) kommen danach.
  const loans = liste(liesPfad(fall, `${EP2_BESTAND}.${i}.loanListCapture.loanList`));
  const proListe = liste(roh.immoDarlehen);
  const zeilen = [];
  loans.forEach((loan, index) => {
    const klassikRef = `${im.id}:${index}`;
    const pro = proListe.find((e) => e?.klassikRef === klassikRef) ?? {};
    const satz = klassikRechenSatz(loan, pro);
    // Leere Erfassungsrümpfe überspringen (Filterregel klassikObjektDarlehen).
    const leer =
      !zahl(satz.darlehensbetrag) &&
      !zahl(satz.restschuldAktuell) &&
      !satz.bindEnd &&
      !satz.laufzeitende;
    if (leer) return;
    zeilen.push(darlehenZeile(satz, { herkunft: 'klassik', nr: zeilen.length + 1, klassikRef }));
  });
  proSicht
    .filter((z) => !z.eintrag?.klassikRef)
    .forEach(({ eintrag }) => {
      zeilen.push(darlehenZeile(eintrag, { herkunft: 'pro', nr: zeilen.length + 1 }));
    });

  // ── Grundschulden: Pro-Erfassung + aus Klassik-Zeilen abgeleitete ─────────
  const gsSicht = grundschuldenDesObjekts(roh.grundschulden, im.id);
  const kGs = klassikObjektGrundschulden(kDarlehen);
  const kGsNeu = klassikGrundschuldenOhneProGegenstueck(
    kGs,
    gsSicht.map((p) => p.eintrag),
    roh.darlehenGrundschuld
  );

  const darlehenAlle = [...proListe, ...kDarlehenNeu];
  const grundschuldenAlle = [...liste(roh.grundschulden), ...kGsNeu];

  // ── Kennzahlen (identische Formeln wie die Fallakte) ──────────────────────
  const aus = objektAuslauf(im, grundschuldenAlle);
  const frei = freieGrundschuld(im, darlehenAlle, grundschuldenAlle);
  const summen = objektDarlehenSummen([...proSicht.map((e) => e.eintrag), ...kDarlehenNeu]);
  const freiDetail = freieGrundschuldDetail(
    [...gsSicht.map((e) => e.eintrag), ...kGsNeu],
    [im],
    darlehenAlle
  );

  // ── Grundbuch, Abt. II, Wohneinheiten (proAnalyse.objektZusatz[i]) ────────
  const zusatz = liesPfad(fall, `proAnalyse.objektZusatz.${i}`) ?? {};
  const abt2 = zusatz.abt2 ?? {};
  const rechte = liste(abt2.rechte);
  const einheiten = liste(zusatz.einheiten);
  const mietAbtretungen = liste(liesPfad(fall, 'proAnalyse.mietAbtretungen'));
  const kern = klassikObjektKern(fall, i);

  return {
    objekt: {
      id: im.id,
      adresse: [im.str, im.nr].filter(Boolean).join(' '),
      ort: [im.plz, im.ort].filter(Boolean).join(' '),
      marktwert: im.marktwert || null,
      marktwertHerkunft: im.marktwertHerkunft,
      mieteinnahmen: im.mieteinnahmen || null,
      wohnflaeche: kern?.wohnflaeche || null,
      nutzung: kern?.nutzung || ''
    },
    kopf: {
      anzahlDarlehen: zeilen.length,
      anzahlKlassik: zeilen.filter((z) => z.herkunft === 'klassik').length,
      restschuld: summen.restschuld,
      rate: summen.rate,
      unvollstaendig: summen.unvollstaendig,
      auslaufNominal: aus.auslaufNom,
      auslaufKapitalisiert: aus.auslaufKap,
      grundschuldNominal: aus.nominal,
      grundschuldKapitalisiert: aus.kap,
      freierBeleihungsraum: frei
    },
    darlehen: zeilen,
    grundschulden: [
      ...gsSicht.map((e) => grundschuldZeile(e.eintrag, 'pro')),
      ...kGsNeu.map((g) => grundschuldZeile(g, 'klassik'))
    ],
    beleihungsraum: freiDetail.detail[0] ?? null,
    abt2: {
      rechte: rechte.map((r) => {
        const typ = abt2Typ(r?.typ);

        return {
          typ: String(r?.typ ?? '').trim(),
          name: typ?.name ?? '',
          gruppe: typ?.gruppe ?? '',
          legal: typ?.legal ?? '',
          ampel: typ?.ampel ?? '',
          kategorie: typ?.bankPruefung?.kategorie ?? '',
          lfdNr: String(r?.lfdNr ?? '').trim(),
          datum: String(r?.datum ?? '').trim(),
          inhaber: String(r?.inhaber ?? '').trim(),
          status: String(r?.status ?? '').trim(),
          loeschungsbereitschaft: String(r?.loeschungsbereitschaft ?? '').trim(),
          notiz: String(r?.notiz ?? '').trim()
        };
      }),
      blockierer: abt2Blockierer(rechte).length,
      keineRechte: abt2.keineRechte === true,
      kommentar: String(abt2.kommentar ?? '').trim(),
      ampel: abt2Gesamtampel(rechte)
    },
    einheiten: einheiten.map((e, idx) => {
      const nr = String(e?.einheitNr ?? idx + 1);
      const abtretungen = mietAbtretungen.filter(
        (m) => String(m?.einheitNr ?? '') === nr && String(m?.immoId ?? '') === String(im.id)
      );

      return {
        nr,
        lage: String(e?.lage ?? '').trim(),
        wohnflaeche: zahl(e?.wohnflaeche) || null,
        sollMieteMonat: zahl(e?.sollMieteMonat) || null,
        mieterName: String(e?.mieterName ?? '').trim(),
        leerstand: e?.leerstand === true,
        // Mietabtretung(en) dieser Einheit — proAnalyse.mietAbtretungen
        abtretung: abtretungen.length
          ? {
              anzahl: abtretungen.length,
              glaeubiger: String(abtretungen[0]?.glaeubigerName ?? '').trim(),
              typ: String(abtretungen[0]?.typ ?? '').trim(),
              monatsbetrag: zahl(abtretungen[0]?.monatsbetrag) || null,
              angezeigtAm: String(abtretungen[0]?.angezeigtAm ?? '').trim()
            }
          : null
      };
    }),
    mietAbtretungenGesamt: mietAbtretungen.filter((m) => String(m?.immoId ?? '') === String(im.id))
      .length,
    grundbuch: {
      ort: String(zusatz.gbOrt ?? '').trim(),
      blatt: String(zusatz.gbBlatt ?? '').trim(),
      amtsgericht: String(zusatz.gbAmtsgericht ?? '').trim(),
      keinGrundbuch: zusatz.keinGrundbuch === true,
      flurstuecke: liste(zusatz.flurstuecke).length
    }
  };
}
