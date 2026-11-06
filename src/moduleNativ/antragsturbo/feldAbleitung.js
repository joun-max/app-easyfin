// ─────────────────────────────────────────────────────────────────────────────
// Feld-Ableitung / Dokumenten-Recheck — Port von
// easyhypo/lib/antrag/feldAbleitung.ts.
//
// Reine Funktionen OHNE I/O: prüft VOR der Kunden-Nachforderung, ob offene
// Datenfelder aus bereits vorhandenen Quellen gedeckt werden können —
//
//   1. RECHNUNG deterministisch herleitbare Felder:
//               - Renteneintritt aus Geburtsdatum (Regelaltersgrenze §§ 35, 235 SGB VI)
//               - erwartete gesetzliche Rente (DRV-Entgeltpunkte-Näherung) —
//                 IMMER als Schätzung markiert, nie auto-übernehmbar.
//   2. BANK     bankspezifische Rentenformeln aus dem BankRegel-Katalog
//               (kriterium 'Rentenbetrachtung', regelKlasse 'annahme').
//   3. RECHECK  hochgeladene, aber noch NICHT analysierte Dokumente.
//
// ⚑ ABWEICHUNG ZUM ORIGINAL (bewusst, dokumentiert): Der OCR-Zweig des
// Originals (buildDokVorschlaege aus lib/easydocs/vorschlaege.ts +
// DOKUMENT_TYPEN) ist im Suite-Nachbau NICHT mitportiert — die EasyDocs-
// Erkennung läuft weiterhin in easyhypo. Bereits dort analysierte Dokumente
// erscheinen hier deshalb (noch) nicht als OCR-Ableitung; die Recheck-Liste
// zeigt sie unverändert an. Zähler `dokument` bleibt entsprechend 0.
//
// Compliance: die Engine SCHLÄGT NUR VOR. Übernahme in den Vorgang geschieht
// ausschließlich nach menschlicher Bestätigung; Renten-SCHÄTZUNGEN sind nie
// vorausgewählt (uebernehmbar = false, Annahmen ausgewiesen).
// ─────────────────────────────────────────────────────────────────────────────

// ── Renten-Modell-Annahmen (dokumentierte Heuristik, Stand 01.07.2025) ──
// KEINE Zusage: Näherung für Priorisierung/Vorbefüllung; die echte
// Renteninformation (DRV) bzw. der Rentenbescheid geht IMMER vor.
export const RENTEN_ANNAHMEN = {
  /** Aktueller Rentenwert (bundeseinheitlich) seit 01.07.2025, €/Entgeltpunkt/Monat. */
  rentenwertEur: 40.79,
  /** Vorläufiges Durchschnittsentgelt 2025 (SGB VI Anlage 1), €/Jahr. */
  durchschnittsentgeltEur: 50493,
  /** Beitragsbemessungsgrenze allg. Rentenversicherung 2025, €/Jahr. */
  bbgJahrEur: 96600,
  /** Modell-Annahme: durchgängige Beitragszeit ab diesem Alter. */
  erwerbseintrittAlter: 25,
  stand: '2025-07-01'
};

export const RENTEN_FORMEL_TYPEN = [
  'entgeltpunkte',
  'prozentVomBrutto',
  'prozentVomNetto',
  'nurNachweis'
];

/** Toleranter Parser für BankRegel.wert (Objekt oder JSON-String). */
export function parseRentenFormel(wert) {
  let v = wert;
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v);
    } catch {
      return null;
    }
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const typ = String(v.typ ?? '');
  if (typ === 'nurNachweis') return { typ: 'nurNachweis' };
  if (typ === 'entgeltpunkte') {
    const rw = Number(v.rentenwert);
    const de = Number(v.durchschnittsentgelt);

    return {
      typ: 'entgeltpunkte',
      ...(Number.isFinite(rw) && rw > 0 ? { rentenwert: rw } : {}),
      ...(Number.isFinite(de) && de > 0 ? { durchschnittsentgelt: de } : {})
    };
  }
  if (typ === 'prozentVomBrutto' || typ === 'prozentVomNetto') {
    const p = Number(v.prozent);
    if (!Number.isFinite(p) || p <= 0 || p > 100) return null;

    return { typ, prozent: p };
  }

  return null;
}

/** Regelaltersgrenze je Geburtsjahrgang (§§ 35, 235 SGB VI). */
export function regelaltersgrenze(geburtsjahr) {
  let monateGesamt;
  if (geburtsjahr <= 1946) monateGesamt = 65 * 12;
  else if (geburtsjahr <= 1958) monateGesamt = 65 * 12 + (geburtsjahr - 1946);
  else if (geburtsjahr <= 1963) monateGesamt = 66 * 12 + (geburtsjahr - 1958) * 2;
  else monateGesamt = 67 * 12;

  return { jahre: Math.floor(monateGesamt / 12), monate: monateGesamt % 12 };
}

const ISO_DATUM_RX = /^(\d{4})-(\d{2})-(\d{2})/;

function parseIsoDatum(s) {
  const m = ISO_DATUM_RX.exec(String(s ?? '').trim());
  if (!m) return null;
  const jahr = Number(m[1]);
  const monat = Number(m[2]);
  const tag = Number(m[3]);
  if (jahr < 1900 || jahr > 2100 || monat < 1 || monat > 12 || tag < 1 || tag > 31) return null;

  return { jahr, monat, tag };
}

/**
 * Voraussichtlicher Renteneintritt (Regelaltersrente): Monatserster nach dem
 * Monat, in dem die Regelaltersgrenze erreicht wird (§ 99 SGB VI, vereinfachte
 * Näherung). Rückgabe ISO 'YYYY-MM-01' + lesbare Grenze, oder null.
 */
export function berechneRenteneintritt(geburtsdatum) {
  const geb = parseIsoDatum(geburtsdatum);
  if (!geb) return null;
  const grenze = regelaltersgrenze(geb.jahr);
  const gesamtMonate = geb.monat - 1 + grenze.monate + 1; // +1 = Folgemonat
  const jahr = geb.jahr + grenze.jahre + Math.floor(gesamtMonate / 12);
  const monat = (gesamtMonate % 12) + 1;
  const grenzeText =
    grenze.monate > 0 ? `${grenze.jahre} Jahre + ${grenze.monate} Monate` : `${grenze.jahre} Jahre`;

  return { datum: `${jahr}-${String(monat).padStart(2, '0')}-01`, grenzeText };
}

const rund2 = (n) => Math.round(n * 100) / 100;

/**
 * DRV-Entgeltpunkte-Näherung: EP/Jahr = min(Jahresbrutto, BBG) / Durchschnitts-
 * entgelt; Rente = EP/Jahr × Beitragsjahre × Rentenwert.
 * null, wenn Brutto oder Geburtsdatum fehlen.
 */
export function schaetzeGesetzlicheRente(at, ueberschreibungen) {
  const brutto = Number(at?.bruttoeinkommen);
  const geb = parseIsoDatum(at?.geburtsdatum);
  if (!Number.isFinite(brutto) || brutto <= 0 || !geb) return null;
  const rentenwert = ueberschreibungen?.rentenwert ?? RENTEN_ANNAHMEN.rentenwertEur;
  const durchschnitt =
    ueberschreibungen?.durchschnittsentgelt ?? RENTEN_ANNAHMEN.durchschnittsentgeltEur;
  const jahresbrutto = Math.min(brutto * 12, RENTEN_ANNAHMEN.bbgJahrEur);
  const epJahr = jahresbrutto / durchschnitt;
  const grenze = regelaltersgrenze(geb.jahr);
  const beitragsjahre = Math.max(
    0,
    grenze.jahre + grenze.monate / 12 - RENTEN_ANNAHMEN.erwerbseintrittAlter
  );
  const wert = rund2(epJahr * beitragsjahre * rentenwert);

  return {
    wert,
    formelText: `≈ ${epJahr.toFixed(2)} EP/Jahr × ${beitragsjahre.toFixed(1)} Beitragsjahre × ${rentenwert.toLocaleString('de-DE')} € Rentenwert`,
    annahmen: [
      `Durchgängige Beiträge ab Alter ${RENTEN_ANNAHMEN.erwerbseintrittAlter} auf heutigem Bruttoniveau`,
      `Rentenwert ${RENTEN_ANNAHMEN.rentenwertEur.toLocaleString('de-DE')} € · Durchschnittsentgelt ${RENTEN_ANNAHMEN.durchschnittsentgeltEur.toLocaleString('de-DE')} € (Stand ${RENTEN_ANNAHMEN.stand})`,
      'Bruttorente vor Steuern/KV-Beiträgen — Näherung, die Renteninformation (DRV) geht immer vor'
    ]
  };
}

/** Wertet EINE Bank-Rentenformel für einen Antragsteller aus. */
export function berechneRenteMitFormel(at, formel) {
  switch (formel?.typ) {
    case 'entgeltpunkte': {
      const s = schaetzeGesetzlicheRente(at, formel);

      return s ? { wert: s.wert, formelText: s.formelText } : null;
    }
    case 'prozentVomBrutto': {
      const brutto = Number(at?.bruttoeinkommen);
      if (!Number.isFinite(brutto) || brutto <= 0) return null;

      return {
        wert: rund2((brutto * formel.prozent) / 100),
        formelText: `${formel.prozent.toLocaleString('de-DE')} % vom Bruttoeinkommen (${brutto.toLocaleString('de-DE')} €)`
      };
    }
    case 'prozentVomNetto': {
      const netto = Number(at?.nettoeinkommen);
      if (!Number.isFinite(netto) || netto <= 0) return null;

      return {
        wert: rund2((netto * formel.prozent) / 100),
        formelText: `${formel.prozent.toLocaleString('de-DE')} % vom Nettoeinkommen (${netto.toLocaleString('de-DE')} €)`
      };
    }
    case 'nurNachweis':
      return {
        formelText:
          'Bank setzt keine Formel an — nur Renteninformation/Rentenbescheid wird akzeptiert'
      };
    default:
      return null;
  }
}

// ── Ableitungs-Engine ────────────────────────────────────────────────

const ANALYSE_MIME_RX = /^(application\/pdf|image\/(png|jpeg|webp|gif))$/;

const istBelegt = (v) =>
  !(v === undefined || v === null || v === '' || (typeof v === 'number' && v === 0));

/**
 * DRV-Entgeltpunkte-Näherung nur für GRV-pflichtversicherte Beschäftigte
 * sinnvoll: Beamte sind versicherungsfrei (§ 5 SGB VI, Pension statt Rente),
 * Selbständige/Freiberufler meist nicht pflichtversichert, Rentner beziehen bereits.
 */
export function grvNaeherungMoeglich(beschaeftigungsart) {
  const a = (beschaeftigungsart ?? '').toLowerCase();
  if (!a) return false;

  return !/beamt|selbst|freiberuf|rentner|pension|arbeitslos|hausfrau|hausmann/.test(a);
}

/**
 * Leitet offene Felder aus vorhandenen Quellen ab. Rein, deterministisch.
 *
 * @param {object} full vollständiger Vorgang
 * @param {{dokumente?:Array, bankFormeln?:Array, offeneFelder?:Array}} ctx
 */
export function leiteFelderAb(full, ctx) {
  const dokumente = ctx?.dokumente ?? [];
  const offeneFelder = ctx?.offeneFelder ?? [];
  const proFeld = new Map();

  const ats = full?.antragsteller ?? [];

  // Quellen-Vorrang: Dokument schlägt Berechnung. Nur innerhalb derselben
  // Quelle entscheidet die Konfidenz.
  const QUELLEN_RANG = { dokument: 2, berechnung: 1 };
  const merke = (a) => {
    const vorhanden = proFeld.get(a.feld);
    if (!vorhanden) {
      proFeld.set(a.feld, a);

      return;
    }
    const rangNeu = QUELLEN_RANG[a.quelle];
    const rangAlt = QUELLEN_RANG[vorhanden.quelle];
    if (rangNeu > rangAlt || (rangNeu === rangAlt && a.konfidenz > vorhanden.konfidenz)) {
      proFeld.set(a.feld, a);
    }
  };

  // ── Berechnung: Renteneintritt + erwartete Rente je Antragsteller ─────
  // Wie antragsreife: nur die ersten beiden Antragsteller sind pflichtrelevant.
  ats.slice(0, 2).forEach((at, i) => {
    const pfad = `antragsteller[${i}]`;
    const atLabel = `AT${i + 1}`;
    const docId = String(at._id ?? '');
    if (!docId) return;

    if (!istBelegt(at.rentenBeginn)) {
      const eintritt = berechneRenteneintritt(at.geburtsdatum);
      if (eintritt) {
        merke({
          feld: `${pfad}.rentenBeginn`,
          label: `${atLabel}: Renteneintritt (voraussichtlich)`,
          bereich: 'Antragsteller',
          quelle: 'berechnung',
          wert: eintritt.datum,
          konfidenz: 0.95,
          herkunft: 'Berechnung',
          formelText: `Regelaltersgrenze §§ 35, 235 SGB VI: Jahrgang ${parseIsoDatum(at.geburtsdatum)?.jahr} → ${eintritt.grenzeText}`,
          annahmen: ['Regelaltersrente ohne vorgezogenen/aufgeschobenen Rentenbeginn'],
          uebernehmbar: true,
          zielCollection: 'antragsteller',
          zielDocId: docId,
          zielFeld: 'rentenBeginn'
        });
      }
    }

    if (!istBelegt(at.gesetzlicheRente)) {
      // GRV-Gate: für Beamte/Selbständige/Rentner ist eine aus dem Brutto
      // hochgerechnete gesetzliche Rente fachlich falsch.
      const grvOk = grvNaeherungMoeglich(String(at.beschaeftigungsart ?? ''));
      const standard = grvOk ? schaetzeGesetzlicheRente(at) : null;
      const bankSpezifisch = (ctx?.bankFormeln ?? [])
        .map((bf) => {
          const e = berechneRenteMitFormel(at, bf.formel);

          return e
            ? {
                bankId: bf.bankId,
                bankName: bf.bankName,
                wert: e.wert,
                formelText: e.formelText,
                regelId: bf.regelId,
                stand: bf.stand
              }
            : null;
        })
        .filter((x) => x !== null);
      if (standard || bankSpezifisch.length > 0) {
        merke({
          feld: `${pfad}.gesetzlicheRente`,
          label: `${atLabel}: Erwartete gesetzliche Rente (Schätzung)`,
          bereich: 'Antragsteller',
          quelle: 'berechnung',
          wert: standard?.wert,
          einheit: '€/Monat',
          konfidenz: 0.5, // Schätzung — Bestätigung/Nachweis zwingend
          herkunft: 'Berechnung',
          formelText: standard?.formelText,
          annahmen:
            standard?.annahmen ??
            (grvOk
              ? ['Keine DRV-Näherung möglich (Bruttoeinkommen oder Geburtsdatum fehlt)']
              : [
                  `DRV-Näherung nicht anwendbar (Beschäftigungsart „${String(at.beschaeftigungsart ?? '—')}" ist GRV-frei bzw. nicht pflichtversichert) — Anspruch nur per Renteninformation/Nachweis erfassen`
                ]),
          bankSpezifisch: bankSpezifisch.length ? bankSpezifisch : undefined,
          uebernehmbar: false,
          zielCollection: 'antragsteller',
          zielDocId: docId,
          zielFeld: 'gesetzlicheRente'
        });
      }
    }
  });

  const ableitungen = [...proFeld.values()].sort((a, b) => a.feld.localeCompare(b.feld, 'de'));

  // ── Recheck: nicht analysierte Dokumente ─────────────────────────────
  // Ohne portierten OCR-Typkatalog bleibt potenzielleFelder leer — die UI
  // zeigt dann „Typ/Felder erst nach Analyse bekannt" (Original-Text).
  const rechecks = dokumente
    .filter(
      (d) =>
        !d.entwurf &&
        Boolean(d.s3Key) &&
        ANALYSE_MIME_RX.test(String(d.mimeType ?? '')) &&
        d.analyseStatus !== 'fertig' &&
        d.analyseStatus !== 'laeuft'
    )
    .map((d) => ({
      docId: String(d._id ?? ''),
      name: d.name || 'Dokument',
      analyseStatus: String(d.analyseStatus ?? ''),
      potenzielleFelder: []
    }));

  const abgedeckteFeldPfade = offeneFelder
    .filter((f) => ableitungen.some((a) => a.feld === f.feld))
    .map((f) => f.feld);

  return {
    ableitungen,
    rechecks,
    abgedeckteFeldPfade,
    zaehler: {
      dokument: ableitungen.filter((a) => a.quelle === 'dokument').length,
      berechnung: ableitungen.filter((a) => a.quelle === 'berechnung').length,
      recheckDokumente: rechecks.length,
      abgedeckt: abgedeckteFeldPfade.length
    }
  };
}

/**
 * Wie viele bankspezifische offene Datenpunkte (Wissensabgleich) deckt die
 * Ableitung? V1-Heuristik: renten-bezogene Punkte gelten als gedeckt, wenn
 * Renteneintritt oder erwartete Rente MIT WERT ableitbar ist. Eine reine
 * 'nurNachweis'-Zeile zählt NICHT — sie bedeutet das Gegenteil von ableitbar.
 */
export function zaehleAbgedeckteBankPunkte(offeneDatenpunkte, ergebnis) {
  const hatRentenAbleitung = ergebnis.ableitungen.some(
    (a) =>
      (a.zielFeld === 'rentenBeginn' && a.wert !== undefined) ||
      (a.zielFeld === 'gesetzlicheRente' &&
        (a.wert !== undefined || (a.bankSpezifisch ?? []).some((b) => b.wert !== undefined)))
  );
  if (!hatRentenAbleitung) return 0;

  return (offeneDatenpunkte ?? []).filter((p) =>
    /rente/i.test(`${p.feldPfad ?? ''} ${p.kriterium ?? ''} ${p.label ?? ''}`)
  ).length;
}

/** Whitelist der Zielfelder, die POST /feld-ableitung schreiben darf. */
export const ERLAUBTE_FELDER = {
  antragsteller: new Set(['rentenBeginn', 'gesetzlicheRente']),
  immobilien: new Set([]),
  darlehen: new Set([])
};
