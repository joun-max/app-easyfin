// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum — DATENAGGREGAT + PRE-CHECK (reines JS).
//
// Port von sammleVorgangsDaten() (L15399–15507) und der Prüflogik aus
// genKreditvotum() (L15510–15795).
//
// WICHTIG — Abweichung zum Original (bewusst):
//   Das Original enthält hartkodierte Demo-Fallbacks (Kaufpreis 465.000,
//   Darlehen 595.000, Baujahr 1952, Bankguthaben 140.000, Rentendaten
//   2065/2057). Diese werden NICHT übernommen: fehlende Angaben bleiben leer
//   und erscheinen als Lücke — geraten wird nichts.
//
// Formeln 1:1:
//   gesamtkosten        = Kaufpreis + Modernisierung + Renovierung
//   ekQuote             = Eigenkapital / gesamtkosten · 100
//   beleihungsauslauf   = Darlehen / Kaufpreis · 100
//   beleihungsauslaufBW = Darlehen / Beleihungswert · 100
//   Jahre bis Rente     = (Rentendatum − heute) / 31.536.000.000
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { computeHaushaltBilanz, vereinigeBestandsObjekte } from '../../proAnalyseRechnen';
import { bewerteSchufaGesamt, HARTE_EINTRAEGE } from './schufaRegeln';

export const AT1_BASIS = 'households.0.applicants.firstApplicant';
export const AT2_BASIS = 'households.0.applicants.secondApplicant';
export const P = 'proAnalyse';
/** Ablageort aller Pro-Zusatzdaten dieses Bereichs. */
export const PR = 'proAnalyse.pruefungen';

/** Millisekunden eines Jahres — Divisor der Lebensphasen-Rechnung im Original. */
export const MS_PRO_JAHR = 31536000000;

const zahl = (v) => Number(v) || 0;

/**
 * Kondensiertes Vorgangsaggregat für Pre-Check und Votum.
 * @param {object} daten applicantData (EP2-Struktur inkl. proAnalyse)
 */
export function sammleVorgangsDaten(daten) {
  const at2Vorhanden = !!liesPfad(daten, `${AT2_BASIS}.personData`);

  const at1 = antragsteller(daten, AT1_BASIS);
  const at2 = at2Vorhanden ? antragsteller(daten, AT2_BASIS) : { vorhanden: false };

  // ── Objekt & Vorhaben ────────────────────────────────────────────────────
  const kaufpreis =
    zahl(liesPfad(daten, 'financeRequirement.finPurpose.purchasePrice')) ||
    zahl(liesPfad(daten, 'financeObject.immobilie.purchasePrice'));
  const modernisierung =
    zahl(liesPfad(daten, `${PR}.objekt.modernisierung`)) ||
    zahl(liesPfad(daten, 'financeRequirement.finPurpose.modernisationCosts'));
  const renovierung = zahl(liesPfad(daten, `${PR}.objekt.renovierung`));
  const beleihungswert = zahl(liesPfad(daten, `${PR}.objekt.beleihungswert`));
  const wohnflaeche =
    zahl(liesPfad(daten, 'financeObject.immobilie.typ.building.livingSpace')) ||
    zahl(liesPfad(daten, `${PR}.objekt.wohnflaeche`));

  const darlehensbetrag = zahl(liesPfad(daten, 'financeRequirement.loanAmount'));
  const eigenkapital = zahl(liesPfad(daten, 'financeRequirement.ownFunds'));
  const rate = zahl(liesPfad(daten, `${PR}.finanzierung.rate`));

  const gesamtkosten = kaufpreis + modernisierung + renovierung;
  const ekQuote = gesamtkosten > 0 ? Math.round((eigenkapital / gesamtkosten) * 1000) / 10 : 0;
  const beleihungsauslauf =
    kaufpreis > 0 ? Math.round((darlehensbetrag / kaufpreis) * 1000) / 10 : 0;
  const beleihungsauslaufBW =
    beleihungswert > 0 ? Math.round((darlehensbetrag / beleihungswert) * 1000) / 10 : 0;

  // ── Vermögen / Bilanz ────────────────────────────────────────────────────
  const bankKonten = liesPfad(daten, `${P}.bankKonten`) ?? [];
  const bausparVertraege = liesPfad(daten, `${P}.bausparVertraege`) ?? [];
  const lvVertraege = liesPfad(daten, `${P}.lvVertraege`) ?? [];
  const verbindlichkeiten = liesPfad(daten, `${P}.verbindlichkeiten`) ?? [];
  const immoDarlehen = liesPfad(daten, `${P}.immoDarlehen`) ?? [];

  const bilanz = computeHaushaltBilanz({
    bankKonten,
    bausparVertraege,
    lvVertraege,
    depotVermoegen: liesPfad(daten, `${P}.depotVermoegen`) ?? [],
    sachwertVermoegen: liesPfad(daten, `${P}.sachwertVermoegen`) ?? [],
    fahrzeuge: liesPfad(daten, `${P}.fahrzeuge`) ?? [],
    beteiligungen: liesPfad(daten, `${P}.beteiligungen`) ?? [],
    immobilien: vereinigeBestandsObjekte(
      liesPfad(
        daten,
        'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'
      ),
      liesPfad(daten, `${P}.objektZusatz`)
    ),
    immoDarlehen,
    verbindlichkeiten,
    at1Netto: at1.netto,
    at2Netto: at2.netto ?? 0
  });

  const bankgesamt = bilanz.aktiva.bank;
  const bsvGesamt = bilanz.aktiva.bauspar;
  // Zuteilungsreife wird nur gezählt, wenn sie ausdrücklich erfasst ist —
  // im Original war das ein eigenes Kennzeichen. Nicht raten.
  const bsvZuteilbar = bausparVertraege.filter((b) => b?.zuteilungsreif === 'ja').length;
  const lvGesamt = bilanz.aktiva.lv;
  // Als Tilgungsersatz kommen kapitalbildende Verträge mit Ablaufleistung in
  // Betracht (klv/flv/prv) — abgeleitet, nicht erfasst.
  const lvTilgersatz = lvVertraege.filter(
    (l) => ['klv', 'flv', 'prv'].includes(l?.art) && zahl(l?.ablauf) > 0
  ).length;
  const verbRS = bilanz.passiva.verbind;
  const verbRaten = verbindlichkeiten.reduce((s, v) => s + zahl(v?.rate), 0);

  // ── SCHUFA ───────────────────────────────────────────────────────────────
  const s1 = liesPfad(daten, `${PR}.schufa.at1`) ?? {};
  const s2 = liesPfad(daten, `${PR}.schufa.at2`) ?? {};
  const gesamt = bewerteSchufaGesamt(s1, s2);
  const schufa = {
    at1Score: parseInt(s1.score, 10) || 0,
    at1Eintr: s1.eintraege || '–',
    at1Ausfall: s1.ausfall ?? null,
    at2Score: parseInt(s2.score, 10) || 0,
    at2Eintr: s2.eintraege || '–',
    minScore: gesamt?.minScore ?? 0,
    harteNeg: HARTE_EINTRAEGE.includes(s1.eintraege) || HARTE_EINTRAEGE.includes(s2.eintraege)
  };

  // ── Lebensphase ──────────────────────────────────────────────────────────
  const kinder = liesPfad(daten, 'households.0.childCapture.children') ?? [];
  const kinderUnterhalt = kinder.filter(
    (k) => alterAus(k?.dob) !== null && alterAus(k?.dob) < 18
  ).length;
  const renteAT1Datum = liesPfad(daten, `${PR}.lebensphase.at1RenteDatum`) ?? '';
  const renteAT1Betrag = liesPfad(daten, `${PR}.lebensphase.at1RenteBetrag`) ?? null;
  const lebensphase = {
    renteAT1Datum,
    renteAT1InJahren: jahreBis(renteAT1Datum),
    renteAT1Betrag: renteAT1Betrag === null || renteAT1Betrag === '' ? '–' : zahl(renteAT1Betrag),
    renteAT2Datum: liesPfad(daten, `${PR}.lebensphase.at2RenteDatum`) ?? '',
    kinderUnterhalt,
    kinderGesamt: kinder.length
  };

  return {
    at1,
    at2,
    kinder: kinder.length,
    objekt: {
      kaufpreis,
      beleihungswert,
      beleihungsauslauf,
      beleihungsauslaufBW,
      baujahr: liesPfad(daten, 'financeObject.immobilie.typ.building.constructionYear') ?? '',
      wohnflaeche,
      objektart: liesPfad(daten, 'financeObject.immobilie.typ.@type') ?? '',
      ort: liesPfad(daten, 'financeObject.immobilie.address.ort') ?? '',
      plz: liesPfad(daten, 'financeObject.immobilie.address.plz') ?? '',
      nutzung: liesPfad(daten, `${PR}.objekt.nutzung`) ?? '',
      energieausweis: liesPfad(daten, `${PR}.objekt.energieausweis`) || 'nicht erfasst',
      modernisierung,
      renovierung
    },
    finanz: {
      zweck: liesPfad(daten, 'financeRequirement.finPurpose.@type') ?? '',
      darlehensbetrag,
      eigenkapital,
      gesamtkosten,
      ekQuote,
      rate
    },
    bilanz,
    bankgesamt,
    bsvGesamt,
    bsvZuteilbar,
    lvGesamt,
    lvTilgersatz,
    verbRS,
    verbRaten,
    schufa,
    lebensphase,
    lizenz34: liesPfad(daten, `${PR}.lizenz34.ergebnis`) ?? null
  };
}

function antragsteller(daten, basis) {
  const netto = zahl(liesPfad(daten, `${basis}.financialData.monthlyIncome`));

  return {
    vorhanden: true,
    vorname: liesPfad(daten, `${basis}.personData.person.firstName`) ?? '',
    nachname: liesPfad(daten, `${basis}.personData.person.lastName`) ?? '',
    geburtsdatum: liesPfad(daten, `${basis}.personData.dob`) ?? '',
    beschaeft: liesPfad(daten, `${basis}.financialData.occupation.@type`) ?? '',
    beruf: liesPfad(daten, `${basis}.financialData.occupation.employmentType.jobTitle`) ?? '',
    netto,
    staatsang: liesPfad(daten, `${basis}.personData.nationality`) ?? '',
    // Klassik erfasst PEP unter additionalInfo (Mapping-Audit 18.08.2026).
    pep:
      liesPfad(daten, `${basis}.additionalInfo.pep`) ??
      liesPfad(daten, `${basis}.personData.pep`) ??
      '',
    probezeit: !!liesPfad(
      daten,
      `${basis}.financialData.occupation.employmentType.probationaryPeriod`
    ),
    befristet: !!liesPfad(daten, `${basis}.financialData.occupation.employmentType.limited`),
    selbstSeit:
      liesPfad(daten, `${PR}.selbststaendig.${basis === AT1_BASIS ? 'at1' : 'at2'}Seit`) ?? '',
    guetertrennung: liesPfad(daten, `${basis}.personData.maritalPropertyRegime`) ?? ''
  };
}

function alterAus(dob) {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;

  return Math.floor((Date.now() - d.getTime()) / MS_PRO_JAHR);
}

function jahreBis(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;

  return Math.round((d.getTime() - Date.now()) / MS_PRO_JAHR);
}

// ── Selbstständigkeitsdauer-Warnung (checkSelbstSeit) ───────────────────────
/** Monatslänge des Originals: 30,44 Tage. */
export const MS_PRO_MONAT = 30.44 * 24 * 3600 * 1000;

export function checkSelbstSeit(datum) {
  if (!datum) return null;
  const d = new Date(datum);
  if (Number.isNaN(d.getTime())) return null;

  const monate = Math.floor((Date.now() - d.getTime()) / MS_PRO_MONAT);
  if (monate < 24) {
    return {
      kritisch: true,
      monate,
      badge: `${monate} Monate`,
      text: 'Erschwerter Kreditzugang: Banken verlangen mindestens 2 vollständige Jahressteuerbescheide.'
    };
  }

  return {
    kritisch: false,
    monate,
    badge: `${(monate / 12).toFixed(1)} Jahre`,
    text: 'Selbstständigkeitsdauer ausreichend für die meisten Bankpartner.'
  };
}

// ── Pre-Check: 6 Kategorien / 23 Einzelchecks ───────────────────────────────
const eur = (n) => Number(n || 0).toLocaleString('de-DE');

/**
 * Erzeugt die Prüfliste des Votum-Pre-Checks.
 * Schwellen 1:1 aus genKreditvotum (EK-Quote ≥ 20 %, Beleihungsauslauf > 80 %
 * Warnung / > 100 % rot, fehlender Beleihungswert = Warnung, fehlende
 * gesetzliche Rente = kritisch bei langen Laufzeiten).
 */
export function votumChecks(d) {
  return [
    {
      kat: '👥 Antragsteller',
      id: 'antragsteller',
      felder: [
        {
          label: 'AT1 Beschäftigung',
          ok: !!d.at1.beschaeft && d.at1.beschaeft !== '–',
          val: d.at1.beschaeft || '⚠ fehlt'
        },
        {
          label: 'AT1 Nettoeinkommen',
          ok: d.at1.netto > 0,
          val: d.at1.netto > 0 ? `${eur(d.at1.netto)} €/Monat` : '⚠ fehlt'
        },
        {
          label: 'AT2 Nettoeinkommen',
          ok: (d.at2?.netto ?? 0) > 0,
          val: d.at2?.netto > 0 ? `${eur(d.at2.netto)} €/Monat` : 'nicht erfasst',
          warn: !(d.at2?.netto > 0)
        },
        { label: 'Staatsangehörigkeit', ok: !!d.at1.staatsang, val: d.at1.staatsang || '–' }
      ]
    },
    {
      kat: '🏠 Objekt & Beleihung',
      id: 'objektbeleihung',
      felder: [
        {
          label: 'Kaufpreis Objekt',
          ok: d.objekt.kaufpreis > 0,
          val: d.objekt.kaufpreis > 0 ? `${eur(d.objekt.kaufpreis)} €` : '⚠ fehlt'
        },
        {
          label: 'Beleihungswert (BelWertV)',
          ok: d.objekt.beleihungswert > 0,
          val:
            d.objekt.beleihungswert > 0
              ? `${eur(d.objekt.beleihungswert)} €`
              : '⚠ nicht ermittelt — Bank setzt eigenen Wert an!',
          warn: !d.objekt.beleihungswert
        },
        {
          label: 'Beleihungsauslauf (KP)',
          ok: d.objekt.beleihungsauslauf > 0 && d.objekt.beleihungsauslauf <= 100,
          val: `${d.objekt.beleihungsauslauf} %`,
          warn: d.objekt.beleihungsauslauf > 80 && d.objekt.beleihungsauslauf <= 100
        },
        {
          label: 'Beleihungsauslauf (BW)',
          ok: d.objekt.beleihungsauslaufBW > 0,
          val:
            d.objekt.beleihungsauslaufBW > 0
              ? `${d.objekt.beleihungsauslaufBW} %`
              : '–, erst nach BW-Ermittlung',
          warn: d.objekt.beleihungsauslaufBW > 80
        },
        {
          label: 'Baujahr / Energieausweis',
          ok: !!d.objekt.baujahr,
          val: `Baujahr ${d.objekt.baujahr || '–'}, EA: ${d.objekt.energieausweis}`
        },
        {
          label: 'Modernisierungskosten',
          ok: true,
          val: d.objekt.modernisierung > 0 ? `${eur(d.objekt.modernisierung)} €` : 'keine',
          warn: false
        }
      ]
    },
    {
      kat: '💰 Finanzierung & EK',
      id: 'finanzierungek',
      felder: [
        {
          label: 'Darlehensbetrag',
          ok: d.finanz.darlehensbetrag > 0,
          val: d.finanz.darlehensbetrag > 0 ? `${eur(d.finanz.darlehensbetrag)} €` : '⚠ fehlt'
        },
        {
          label: 'Eigenkapital (EK)',
          ok: d.finanz.eigenkapital > 0,
          val:
            d.finanz.eigenkapital > 0
              ? `${eur(d.finanz.eigenkapital)} € (EK-Quote: ${d.finanz.ekQuote} %)`
              : '⚠ fehlt'
        },
        {
          label: 'EK-Quote ≥ 20%',
          ok: d.finanz.ekQuote >= 20,
          val: `${d.finanz.ekQuote} %`,
          warn: d.finanz.ekQuote > 0 && d.finanz.ekQuote < 20
        },
        {
          label: 'Monatliche Rate',
          ok: d.finanz.rate > 0,
          val: d.finanz.rate > 0 ? `${eur(d.finanz.rate)} €/Monat` : 'nicht berechnet',
          warn: !d.finanz.rate
        }
      ]
    },
    {
      kat: '🏦 Vermögen & Sicherheiten',
      id: 'vermoegensicherheiten',
      felder: [
        { label: 'Bankguthaben', ok: d.bankgesamt > 0, val: `${eur(d.bankgesamt)} €` },
        {
          label: 'Bausparverträge',
          ok: true,
          val:
            d.bsvGesamt > 0 ? `${eur(d.bsvGesamt)} € (${d.bsvZuteilbar} zuteilungsreif)` : 'keine',
          warn: false
        },
        {
          label: 'LV / Tilgungsers.',
          ok: true,
          val:
            d.lvGesamt > 0
              ? `${eur(d.lvGesamt)} € RKW (${d.lvTilgersatz} Tilgungsersatz)`
              : 'keine',
          warn: false
        },
        {
          label: 'Verbindlichkeiten',
          ok: true,
          val: d.verbRS > 0 ? `RS ${eur(d.verbRS)} €, Rate ${eur(d.verbRaten)} €/Monat` : 'keine',
          warn: d.verbRaten > 0
        }
      ]
    },
    {
      kat: '📊 Bonität (SCHUFA)',
      id: 'bonitaetschufa',
      felder: [
        {
          label: 'SCHUFA AT1',
          ok: d.schufa.at1Score > 0,
          val:
            d.schufa.at1Score > 0
              ? `${d.schufa.at1Score} Pkt. (${d.schufa.at1Eintr})`
              : '⚠ nicht abgefragt',
          warn: !d.schufa.at1Score
        },
        {
          label: 'SCHUFA AT2',
          ok: true,
          val: d.schufa.at2Score > 0 ? `${d.schufa.at2Score} Pkt.` : 'nicht abgefragt',
          warn: !d.schufa.at2Score
        },
        {
          label: 'Negativmerkmale',
          ok: !d.schufa.harteNeg,
          val: d.schufa.harteNeg ? '⚠ HARTE NEGATIVMERKMALE!' : 'Keine harten Negativmerkmale',
          warn: d.schufa.harteNeg
        }
      ]
    },
    {
      kat: '📅 Lebensphasenplanung',
      id: 'lebensphasenplanung',
      felder: [
        {
          label: 'Renteneintritt AT1',
          ok: !!d.lebensphase.renteAT1Datum,
          val: d.lebensphase.renteAT1Datum
            ? `${d.lebensphase.renteAT1Datum} (in ~${d.lebensphase.renteAT1InJahren} Jahren)`
            : '⚠ nicht erfasst',
          warn: !d.lebensphase.renteAT1Datum
        },
        {
          label: 'Gesetzl. Rente AT1',
          ok: d.lebensphase.renteAT1Betrag !== '–',
          val:
            d.lebensphase.renteAT1Betrag !== '–'
              ? `${eur(d.lebensphase.renteAT1Betrag)} €/Monat`
              : '⚠ nicht erfasst — kritisch bei langen Laufzeiten!',
          warn: d.lebensphase.renteAT1Betrag === '–'
        },
        {
          label: 'Kinder < 18 (Unterhalt)',
          ok: true,
          val:
            d.lebensphase.kinderUnterhalt > 0
              ? `${d.lebensphase.kinderUnterhalt} minderjährige Kinder`
              : 'keine',
          warn: d.lebensphase.kinderUnterhalt > 0
        }
      ]
    }
  ];
}

/** Ampelbalken des Pre-Checks (≥80 % grün, ≥60 % gelb, sonst rot). */
export function votumVollstaendigkeit(checks) {
  const alle = checks.flatMap((c) => c.felder);
  const okCount = alle.filter((f) => f.ok).length;
  const warnCount = alle.filter((f) => f.warn).length;
  const pct = alle.length ? Math.round((okCount / alle.length) * 100) : 0;

  return {
    okCount,
    warnCount,
    gesamt: alle.length,
    pct,
    farbe: pct >= 80 ? '#16a34a' : pct >= 60 ? '#ea580c' : '#dc2626',
    text:
      pct >= 80
        ? '✅ Sehr gute Datenbasis — Votum wird präzise und belastbar.'
        : pct >= 60
          ? '⚠ Ausreichende Datenbasis — fehlende Felder werden als Risiko eingestuft.'
          : '🔴 Wichtige Daten fehlen — Votum wird Lücken enthalten.'
  };
}

/** Automatische Risikohinweise (Schwellen 1:1 aus dem Original). */
export function votumRisikohinweise(d) {
  const h = [];
  if (d.schufa.harteNeg) {
    h.push({
      schwere: 'hoch',
      text: 'Harte SCHUFA-Negativmerkmale vorhanden — Kreditvergabe stark gefährdet!'
    });
  }
  if (d.objekt.beleihungsauslauf > 100) {
    h.push({
      schwere: 'hoch',
      text: 'Beleihungsauslauf >100% — Blankoanteil! Bank verlangt Zusatzsicherheiten.'
    });
  }
  if (d.objekt.beleihungsauslauf > 80 && d.objekt.beleihungsauslauf <= 100) {
    h.push({
      schwere: 'mittel',
      text: 'Beleihungsauslauf >80% — Risikozuschlag auf Zins. Eigenkapitalerhöhung empfehlen.'
    });
  }
  if (!d.objekt.beleihungswert) {
    h.push({
      schwere: 'mittel',
      text: 'Beleihungswert (BelWertV) fehlt — Beleihungsauslauf auf Beleihungswert nicht beurteilbar.'
    });
  }
  if (
    d.lebensphase.renteAT1InJahren !== null &&
    d.lebensphase.renteAT1InJahren < 20 &&
    d.finanz.ekQuote < 50
  ) {
    h.push({
      schwere: 'mittel',
      text: 'Renteneintritt in weniger als 20 Jahren — Tilgungsplan bis Renteneintritt prüfen!'
    });
  }
  if (d.finanz.ekQuote < 20 && d.finanz.ekQuote > 0) {
    h.push({
      schwere: 'mittel',
      text: 'EK-Quote unter 20% — erhöhte Zinskosten und Ablehnungsrisiko.'
    });
  }

  return h;
}

/**
 * Kennzahlenblock des Votums (_renderKreditvotumV2): Beleihungsauslauf KP/MW,
 * EK-Quote, Haushaltsüberschuss, Kapitaldienst, DSTI-Schuldendienstquote.
 */
export function votumKennzahlen(d) {
  const kapitaldienst = Math.round(d.bilanz.schuldendienst + (d.finanz.rate || 0));
  const einnahmen = Math.round(d.bilanz.einnahmen);
  const dsti = einnahmen > 0 ? Math.round((kapitaldienst / einnahmen) * 1000) / 10 : 0;

  return [
    {
      label: 'Beleihungsauslauf (KP)',
      wert: d.objekt.beleihungsauslauf ? `${d.objekt.beleihungsauslauf} %` : '–'
    },
    {
      label: 'Beleihungsauslauf (MW)',
      wert: d.objekt.beleihungsauslaufBW ? `${d.objekt.beleihungsauslaufBW} %` : '–'
    },
    { label: 'Eigenkapitalquote', wert: d.finanz.ekQuote ? `${d.finanz.ekQuote} %` : '–' },
    { label: 'Haushaltsüberschuss mtl.', wert: `${eur(Math.round(d.bilanz.ueberschuss))} €` },
    { label: 'Kapitaldienst mtl.', wert: `${eur(kapitaldienst)} €` },
    { label: 'DSTI (Schuldendienstquote)', wert: dsti ? `${dsti} %` : '–' }
  ];
}

/** Badges der Antragstellerzeilen (PEP / befristet / Probezeit / Gütertrennung). */
export function votumAtBadges(at) {
  const b = [];
  if (at?.pep === true || at?.pep === 'ja' || at?.pep === 'JA') b.push('PEP');
  if (at?.befristet) b.push('befristet');
  if (at?.probezeit) b.push('Probezeit');
  if (
    String(at?.guetertrennung ?? '')
      .toUpperCase()
      .includes('GUETERTRENNUNG')
  ) {
    b.push('Gütertrennung');
  }

  return b;
}
