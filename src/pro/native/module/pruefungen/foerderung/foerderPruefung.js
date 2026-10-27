// ─────────────────────────────────────────────────────────────────────────────
// EasyWohnbauförderung — RECHENKERN (reines JS, keine React-Abhängigkeit).
//
// Port der Prüflogik aus C:/dev/easyhypo-cowork/public/easywohnbaufoerderung.html
// (Zeilen 224–360). Die Formeln sind 1:1 übernommen; die Programmdaten liegen
// maschinell extrahiert in foerderprogramme.json.
//
// FACHLICHE KERNREGELN (bewusst hier gebündelt, damit sie prüfbar bleiben):
//   1. Einkommensanrechnung — drei Verfahren je Programm:
//        brutto_jahr        → Jahresbrutto unverändert            (14 Programme)
//        brutto_minus_wk    → Brutto − 1.230 € Arbeitnehmerpausch. (nur BW)
//        anrechenbar_nrw    → wk = max(Brutto·2 %; 1.230);
//                             base = Brutto − wk;
//                             base − base·36 % − 4.000            (beide NRW)
//   2. Einkommensgrenze = eg2 + Kinder·eg_kind + (Ungeborenes ? eg_ung : 0)
//                             + (Schwerbehinderung ? eg_beh : 0)
//      eg2 ist die Grenze des 2-Personen-Haushalts. Ein Feld für weitere
//      erwachsene Haushaltsmitglieder gibt es NICHT (Schwäche des Originals,
//      hier bewusst nicht erfunden).
//   3. Ungeborenes zählt NUR ab dem 6. Schwangerschaftsmonat.
//   4. Belegenheitsprinzip: ein Programm passt nur, wenn sein Bundesland exakt
//      dem Objekt-Bundesland entspricht. Keine Kombination zweier Bundesländer.
//   5. Erst-/Zweiterwerb: bei Zweiterwerb fallen beide NRW-Programme aus
//      (erlaubt_zweit=false, max_zweit=0); Bayern steigt von 30 % auf 40 %.
//
// ⚠ ABWEICHUNG DES ORIGINALS, BEWUSST ÜBERNOMMEN: In der Gesamtprüfungsliste
// (bedingungen()) sind die Wohnflächengrenzen hart mit 130 m² (ETW) bzw.
// 150 m² (sonst) verdrahtet — unabhängig vom Programm. Die programmgenaue
// Prüfung passiert ausschließlich in pruefeProgramm(). Wer das ändert, ändert
// das Verhalten gegenüber der Vorlage.
// ─────────────────────────────────────────────────────────────────────────────
import katalog from './foerderprogramme.json';

export const PROGRAMME = katalog.programme;
export const BUNDESLAENDER = katalog.bundeslaender;
export const REGIONEN = katalog.regionen;
export const PLZ_BUNDESLAND = katalog.plzBundesland;
export const GRUNDERWERBSTEUER = katalog.grunderwerbsteuerProzent;
export const ZWISCHENFINANZIERUNG = katalog.zwischenfinanzierung;
export const FOERDERBANKEN = katalog.foerderbanken;

/** Arbeitnehmer-Pauschbetrag, Abzugsposten bei ek_typ 'brutto_minus_wk'. */
export const WERBUNGSKOSTEN_PAUSCHALE = 1230;
/** NRW: pauschaler Abzug vom bereinigten Brutto. */
export const NRW_PAUSCHALABZUG = 0.36;
/** NRW: Freibetrag nach dem Pauschalabzug. */
export const NRW_FREIBETRAG = 4000;
/** Ab diesem Schwangerschaftsmonat zählt das Ungeborene als Haushaltsmitglied. */
export const UNGEBORENES_AB_MONAT = 6;
/** Notar & Grundbuch, Erfahrungswert des Originals. */
export const NOTAR_QUOTE = 0.015;
/** Geschätzte Kosten einer Zwischenfinanzierung, Erfahrungswert des Originals. */
export const ZF_QUOTE = 0.01;
/** Vergleichszeitraum der Zinsersparnis in Jahren. */
export const ERSPARNIS_JAHRE = 25;

export const zahl = (v) => {
  const n = parseFloat(v);

  return Number.isFinite(n) ? n : 0;
};

/** Anrechenbares Einkommen nach dem Verfahren des jeweiligen Programms. */
export function anrechenbaresEinkommen(bruttoJahr, ekTyp) {
  const b = zahl(bruttoJahr);
  if (ekTyp === 'brutto_jahr') return b;
  if (ekTyp === 'brutto_minus_wk') return Math.max(0, b - WERBUNGSKOSTEN_PAUSCHALE);
  if (ekTyp === 'anrechenbar_nrw') {
    const wk = Math.max(b * 0.02, WERBUNGSKOSTEN_PAUSCHALE);
    const basis = b - wk;

    return Math.max(0, basis - basis * NRW_PAUSCHALABZUG - NRW_FREIBETRAG);
  }

  return b;
}

/** Einkommensgrenze des Haushalts für ein Programm. */
export function einkommensgrenze(programm, kinder, ungeborenesZaehlt, schwerbehindert) {
  return (
    programm.eg2 +
    (parseInt(kinder, 10) || 0) * programm.eg_kind +
    (ungeborenesZaehlt ? programm.eg_ung : 0) +
    (schwerbehindert ? programm.eg_beh : 0)
  );
}

/** Höchstbetrag des Förderdarlehens je nach Erwerbart. */
export function maxDarlehen(programm, istErsterwerb) {
  return istErsterwerb ? programm.max_erst : programm.max_zweit;
}

/** Bundesland aus der zweistelligen Leitregion der PLZ. */
export function plzZuBundesland(plz) {
  const p = String(plz ?? '');

  return p.length < 2 ? null : (PLZ_BUNDESLAND[p.substring(0, 2)] ?? null);
}

/** Zählt das Ungeborene? Nur ab dem 6. Schwangerschaftsmonat. */
export function ungeborenesZaehlt(ungeboren, monat) {
  return !!ungeboren && (parseInt(monat, 10) || 0) >= UNGEBORENES_AB_MONAT;
}

/** Zwischenfinanzierungslage des Bundeslands (Fallback: default-Eintrag). */
export function zfLage(bundesland) {
  return ZWISCHENFINANZIERUNG[bundesland] || ZWISCHENFINANZIERUNG.default;
}

/** Landesförderbank des Bundeslands, sonst null. */
export function foerderbank(bundesland) {
  return FOERDERBANKEN[bundesland] ?? null;
}

/**
 * Alle abgeleiteten Werte einer Eingabe an einer Stelle.
 * @param {object} e Eingabemaske (siehe LEERE_EINGABE)
 */
export function ableitungen(e) {
  const bundesland = e.bundesland || '';
  const istETW = e.objektart === 'Eigentumswohnung';
  const istErsterwerb = e.erwerb !== 'zweit';

  const bruttoJahr = zahl(e.bruttoJahr);
  const kaufpreis = zahl(e.kaufpreis);
  const eigenkapital = zahl(e.eigenkapital);
  const wohnflaeche = zahl(e.wohnflaeche);
  const hauptDarlehen = zahl(e.darlehensbetrag);
  const zinsHaupt = zahl(e.zinssatz);
  const tilgungHaupt = zahl(e.tilgungHaupt) || 2.0;

  const rateHaupt =
    zinsHaupt > 0 ? (hauptDarlehen * (zinsHaupt / 100 + tilgungHaupt / 100)) / 12 : 0;
  const nettoMonat = zahl(e.as1Netto) + zahl(e.as2Netto);
  const ekQuote = kaufpreis > 0 ? (eigenkapital / kaufpreis) * 100 : 0;
  // Bayern und Baden-Württemberg verlangen mehr Eigenkapital als der Rest.
  const ekMinProzent = bundesland === 'Bayern' || bundesland === 'Baden-Württemberg' ? 15 : 10;
  const gesSatz = GRUNDERWERBSTEUER[bundesland] || 5.0;

  const zaehltUngeborenes = ungeborenesZaehlt(e.ungeboren, e.schwangerschaftsmonat);
  const zf = zfLage(bundesland);

  return {
    bundesland,
    istETW,
    istErsterwerb,
    bruttoJahr,
    kaufpreis,
    eigenkapital,
    wohnflaeche,
    hauptDarlehen,
    zinsHaupt,
    tilgungHaupt,
    rateHaupt,
    nettoMonat,
    ekQuote,
    ekMinProzent,
    gesSatz,
    zaehltUngeborenes,
    zf,
    bank: foerderbank(bundesland)
  };
}

/**
 * Einzelprüfung eines Programms.
 * null bedeutet durchgängig „noch keine Aussage möglich" (Angabe fehlt) —
 * das ist NICHT dasselbe wie „nicht erfüllt" und wird im UI ausgeblendet.
 */
export function pruefeProgramm(programm, e) {
  const a = ableitungen(e);
  const anrechenbar = anrechenbaresEinkommen(a.bruttoJahr, programm.ek_typ);
  const grenze = einkommensgrenze(programm, e.kinder, a.zaehltUngeborenes, e.schwerbehindert);

  return {
    anrechenbar,
    grenze,
    ekOk: a.bruttoJahr > 0 ? anrechenbar <= grenze : null,
    wflOk:
      a.wohnflaeche > 0
        ? a.istETW
          ? a.wohnflaeche <= programm.wfl_etw
          : a.wohnflaeche <= programm.wfl_efh
        : null,
    blOk: a.bundesland ? programm.bl === a.bundesland : null,
    erwerbOk: a.istErsterwerb ? true : programm.erlaubt_zweit,
    maxBetrag: maxDarlehen(programm, a.istErsterwerb),
    foerdersatz: a.istErsterwerb ? programm.erst_pct : programm.zweit_pct
  };
}

/**
 * Gesamtprüfung („Bedingungsmaske") — Ampelliste.
 * Status: 'ok' | 'warn' | 'info' | 'fail'. allesOk = kein einziges 'fail'.
 */
export function bedingungen(e, gewaehlteIds = []) {
  const a = ableitungen(e);
  const k = kosten(e, gewaehlteIds);
  const eur = (n) => Math.round(n).toLocaleString('de-DE');

  const liste = [
    {
      l: 'Eigennutzung',
      s: `Nutzungsart: ${e.nutzungsart}`,
      st: e.nutzungsart === 'Eigennutzung' ? 'ok' : 'fail'
    },
    {
      l: `Erwerbart: ${a.istErsterwerb ? 'Ersterwerb' : 'Zweiterwerb'}`,
      s: a.istErsterwerb ? 'Alle Programme verfügbar' : 'NRW-Programme ausgeschlossen',
      st: a.istErsterwerb ? 'ok' : 'warn'
    },
    {
      l: 'Erstförderung',
      s: 'Keine frühere Sozialförderung',
      // vorhandeneObjekte hat im Original kein Eingabefeld und steht immer auf '0'.
      st: e.erstfoerderung && String(e.vorhandeneObjekte ?? '0') === '0' ? 'ok' : 'fail'
    },
    ...(a.bundesland
      ? [
          {
            l: `BL: ${a.bundesland}`,
            s: 'Belegenheitsprinzip — Förderung gilt nur für Objektstandort-BL',
            st: 'info'
          }
        ]
      : []),
    {
      l: 'Bonität',
      s: `SCHUFA: ${e.bonitaet}`,
      st: ['gut', 'sehr gut'].includes(e.bonitaet)
        ? 'ok'
        : e.bonitaet === 'ausreichend'
          ? 'warn'
          : 'fail'
    },
    ...(a.wohnflaeche > 0
      ? [
          {
            l: `Wohnfläche ${a.wohnflaeche} m² (max ${a.istETW ? 130 : 150} m²)`,
            s: a.istETW ? 'ETW' : 'EFH',
            st: a.wohnflaeche <= (a.istETW ? 130 : 150) ? 'ok' : 'fail'
          }
        ]
      : []),
    {
      l: `Tilgung Hauptdarlehen: ${a.tilgungHaupt.toFixed(1)} %`,
      s: 'Mind. 1 %, empfohlen ≥ 2 %',
      st: a.tilgungHaupt >= 2 ? 'ok' : a.tilgungHaupt >= 1 ? 'warn' : 'fail'
    },
    ...(a.kaufpreis > 0 && a.eigenkapital > 0
      ? [
          {
            l: `EK-Quote: ${a.ekQuote.toFixed(1)} % (mind. ${a.ekMinProzent} %)`,
            s: `${a.eigenkapital.toLocaleString('de-DE')} €`,
            st: a.ekQuote >= a.ekMinProzent ? 'ok' : 'fail'
          }
        ]
      : []),
    ...(a.nettoMonat > 0
      ? [
          {
            l: `Belastungsquote: ${k.belastungsquote.toFixed(1)} %`,
            s: `${eur(k.rateGesamt)} €/Mo von ${a.nettoMonat.toLocaleString('de-DE')} € Netto`,
            st: k.belastungsquote <= 35 ? 'ok' : k.belastungsquote <= 40 ? 'warn' : 'fail'
          }
        ]
      : []),
    {
      l: 'Zwischenfinanzierung',
      s: a.bundesland ? (a.zf.braucht ? '⚠️ Erforderlich' : 'Keine ZF nötig') : 'Bundesland wählen',
      st: a.bundesland ? (a.zf.braucht ? 'warn' : 'ok') : 'info'
    },
    {
      l: 'Belegenheitsprinzip',
      s: 'Förderung gilt NUR für Objekt-Bundesland — kein Interbundesland',
      st: 'info'
    },
    ...(a.zaehltUngeborenes
      ? [
          {
            l: `✓ Ungeborenes (Monat ${e.schwangerschaftsmonat}) angerechnet`,
            s: 'Erhöht Einkommensgrenze',
            st: 'ok'
          }
        ]
      : [])
  ];

  return {
    liste,
    allesOk: liste.filter((c) => c.st === 'fail').length === 0,
    gruen: liste.filter((c) => c.st === 'ok').length,
    ausschluss: liste.filter((c) => c.st === 'fail').length
  };
}

/** Ausgewählte Programme in Katalogreihenfolge. */
export function gewaehlteProgramme(ids = []) {
  return PROGRAMME.filter((p) => ids.includes(p.id));
}

/**
 * Angebotsrechnung: Fördervolumen, Raten, Ersparnis, Nebenkosten.
 * Formeln 1:1 aus dem Original (Zeilen 320–330).
 */
export function kosten(e, gewaehlteIds = []) {
  const a = ableitungen(e);
  const progs = gewaehlteProgramme(gewaehlteIds);

  const gesamtFoerderung = progs.reduce((s, p) => s + maxDarlehen(p, a.istErsterwerb), 0);
  const durchschnittsZins = progs.length ? progs.reduce((s, p) => s + p.zins, 0) / progs.length : 0;
  const rateFoerderung = progs.reduce(
    (s, p) => s + (maxDarlehen(p, a.istErsterwerb) * (p.zins / 100 + p.tilg / 100)) / 12,
    0
  );
  const rateGesamt = a.rateHaupt + rateFoerderung;
  const belastungsquote = a.nettoMonat > 0 ? (rateGesamt / a.nettoMonat) * 100 : 0;
  const ersparnis =
    gesamtFoerderung > 0 && a.zinsHaupt > 0
      ? gesamtFoerderung * (a.zinsHaupt / 100 - durchschnittsZins / 100) * ERSPARNIS_JAHRE
      : 0;
  const gebuehren = progs.reduce((s, p) => s + (maxDarlehen(p, a.istErsterwerb) * p.geb) / 100, 0);

  const notar = a.kaufpreis * NOTAR_QUOTE;
  const grunderwerbsteuer = (a.kaufpreis * a.gesSatz) / 100;
  const makler = (a.kaufpreis * zahl(e.maklerprovision)) / 100;
  const zfKosten = a.zf.braucht ? a.kaufpreis * ZF_QUOTE : 0;
  const gesamtinvestition = a.kaufpreis + notar + grunderwerbsteuer + makler + gebuehren + zfKosten;

  return {
    anzahl: progs.length,
    gesamtFoerderung,
    durchschnittsZins,
    rateFoerderung,
    rateHaupt: a.rateHaupt,
    rateGesamt,
    belastungsquote,
    ersparnis,
    gebuehren,
    notar,
    grunderwerbsteuer,
    gesSatz: a.gesSatz,
    makler,
    zfKosten,
    nebenkosten: notar + grunderwerbsteuer + makler,
    gesamtinvestition
  };
}

/** Startzustand der Eingabemaske (alles leer — es wird nichts geraten). */
export const LEERE_EINGABE = {
  darlehensbetrag: '',
  kaufpreis: '',
  eigenkapital: '',
  plz: '',
  bundesland: '',
  objektart: 'Eigentumswohnung',
  nutzungsart: 'Eigennutzung',
  erwerb: 'erst',
  as1Name: '',
  as1Geb: '',
  as1Netto: '',
  as2Name: '',
  as2Geb: '',
  as2Netto: '',
  kinder: '0',
  zinssatz: '',
  laufzeit: '',
  tilgungHaupt: '2.0',
  bruttoJahr: '',
  wohnflaeche: '',
  ungeboren: false,
  schwangerschaftsmonat: '7',
  schwerbehindert: false,
  erstfoerderung: true,
  vorhandeneObjekte: '0',
  bonitaet: 'gut',
  maklerprovision: '0'
};

/** Pflicht-Unterlagen der Antragstrecke — dynamisch nach Fallkonstellation. */
export function unterlagenListe(e) {
  const a = ableitungen(e);

  return [
    'Einkommensnachweise (letzte 3 Monate)',
    'Kontoauszüge alle Konten (3 Mon.) — EK-Nachweis',
    'Kostenpflichtige SCHUFA-Auskunft (Art. 15 DSGVO reicht NICHT)',
    'Kaufvertragsentwurf / Reservierungsbestätigung',
    'Grundbuchauszug (max. 3 Monate)',
    'Personalausweis beider Antragsteller',
    a.istErsterwerb
      ? 'Negativerklärung Ersterwerberstatus'
      : 'Kaufvertrag Vorimmobilie (Zweiterwerb-Nachweis)',
    a.zaehltUngeborenes ? 'Mutterpass (ab 6. Monat Pflicht)' : null,
    a.zf.braucht ? 'Nachweis Zwischenfinanzierung / Notaranderkonto-Vereinbarung' : null
  ].filter(Boolean);
}
