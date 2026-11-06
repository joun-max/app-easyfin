// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — EP2-Vorgangsdaten in die Formen bringen, die die vorhandenen
// Ableitungen erwarten.
//
// Zwei Zielformen:
//   1. `vorgangFuerBedarf()` → das easyhypo-Case-Aggregat, das
//      baueBedarfKontext()/ermittleDokumentBedarf()
//      (src/moduleNativ/antragsturbo/dokumentBedarf.js) lesen.
//   2. `interviewStandAusFall()` → der Interview-Stand, den generateChecklist()
//      (./interviewRegeln.js) auswertet. Damit liefert ein importierter Fall
//      auch ohne Interview schon eine sinnvolle Grundliste.
//
// GRUNDREGEL: Es wird NICHTS geraten. Was im Fall nicht steht, bleibt null —
// die Regeln feuern dann schlicht nicht. Ein erfundener Wert würde eine
// Unterlage anfordern, für die es keinen Beleg im Vorgang gibt.
//
// Feldpfade sind die des EP2-Bodys, wie er in der Suite gespeichert wird
// (Beleg: src/server/konditionen/musterfall.js — vollständiger PATCH-Body für
// /loan-applications/:id/save; Enums: src/utils/LoanAppEnums.js).
// ─────────────────────────────────────────────────────────────────────────────

/** EP2 FinancePurposeEnum → Interview-Vorgangstyp. */
const ZWECK_ZU_TYP = {
  KAUF: 'kauf',
  NEUBAU: 'neubau',
  KAUF_NEUBAU_VOM_BAUTRAEGER: 'neubau',
  MODERNISIERUNG_UMBAU_ANBAU: 'modernisierung',
  ANSCHLUSSFINANZIERUNG: 'anschluss',
  KAPITALBESCHAFFUNG: 'kapital'
};

/** Vorgangstyp → Klartext für den easyhypo-`zweck` (dort per Regex geprüft). */
const TYP_ZU_ZWECKTEXT = {
  kauf: 'Kauf',
  neubau: 'Neubau',
  modernisierung: 'Modernisierung',
  anschluss: 'Anschlussfinanzierung',
  forward: 'Anschlussfinanzierung (Forward)',
  kapital: 'Kapitalbeschaffung'
};

/** EP2 ImmobilientypEnum → Interview-Immobilientyp. */
const OBJEKTART_ZU_TYP = {
  EINFAMILIENHAUS: 'efh',
  DOPPELHAUSHAELFTE: 'dhh',
  REIHENHAUS: 'rh',
  EIGENTUMSWOHNUNG: 'etw',
  ZWEIFAMILIENHAUS: 'mfh',
  MEHRFAMILIENHAUS: 'mfh',
  BAUGRUNDSTUECK: 'grundstueck'
};

/** EP2 Nutzungsart → Interview-Nutzung. */
const NUTZUNG_ZU_TYP = {
  EIGENGENUTZT: 'eigen',
  VERMIETET: 'miete',
  TEILVERMIETET: 'gemischt'
};

/** EP2 OccupationEnum → Interview-Beschäftigung. */
const OCCUPATION_ZU_BESCHAEFTIGUNG = {
  ANGESTELLTER: 'angestellt',
  ARBEITER: 'angestellt',
  BEAMTER: 'beamter',
  FREIBERUFLER: 'freiberufler',
  SELBSTSTAENDIGER: 'gewerbe',
  RENTNER: 'sonstiges',
  HAUSHALTENDE_PERSON: 'hausfrau'
  // ARBEITSLOSER bewusst NICHT gemappt: das Interview kennt keine passende
  // Kategorie, und 'sonstiges' würde fälschlich Renten-Unterlagen anfordern.
};

/** Interview-Beschäftigung → easyhypo `beschaeftigungsart` (Regex-basiert). */
const BESCHAEFTIGUNG_ZU_ART = {
  angestellt: 'Angestellter',
  beamter: 'Beamter',
  freiberufler: 'Freiberufler',
  gewerbe: 'Selbstständig',
  gmbh: 'Selbstständig (GmbH-Gesellschafter)',
  elternzeit: 'Angestellter in Elternzeit',
  hausfrau: 'Hausfrau/Hausmann',
  sonstiges: 'Rentner'
};

/** EU/EWR + Schweiz — Grundlage der Aufenthaltstitel-Regel. */
const EU_EWR_CH = [
  'AT',
  'BE',
  'BG',
  'CH',
  'CY',
  'CZ',
  'DE',
  'DK',
  'EE',
  'ES',
  'FI',
  'FR',
  'GR',
  'HR',
  'HU',
  'IE',
  'IS',
  'IT',
  'LI',
  'LT',
  'LU',
  'LV',
  'MT',
  'NL',
  'NO',
  'PL',
  'PT',
  'RO',
  'SE',
  'SI',
  'SK'
];

/** Alle Antragsteller aller Haushalte in Reihenfolge (AT1 zuerst). */
export function antragstellerListe(application) {
  const haushalte = Array.isArray(application?.households) ? application.households : [];

  return haushalte.flatMap((h) =>
    ['firstApplicant', 'secondApplicant']
      .map((slot) => h?.applicants?.[slot])
      .filter((a) => a && typeof a === 'object')
  );
}

/** Das zu finanzierende Objekt aus dem EP2-Body. */
export function finanzierungsObjekt(application) {
  return application?.financeObject?.immobilie ?? null;
}

/** Staatsangehörigkeit → 'de' | 'eu' | 'drittstaat' | null (unbekannt). */
export function staatsangehoerigkeitTyp(nationality) {
  const code = String(nationality ?? '')
    .trim()
    .toUpperCase();
  if (!code) return null;
  if (code === 'DE') return 'de';
  if (EU_EWR_CH.includes(code)) return 'eu';

  return 'drittstaat';
}

/**
 * Interview-Stand aus dem EP2-Vorgang ableiten (nur belegte Felder).
 *
 * @param {object} application applicantData aus GET /loan-applications/:id/show
 * @returns {object} Stand in der Form von leererInterviewStand()
 */
export function interviewStandAusFall(application) {
  const zweckRoh = String(application?.financeRequirement?.finPurpose?.['@type'] ?? '');
  const typ = ZWECK_ZU_TYP[zweckRoh] ?? null;
  const bauart = zweckRoh === 'KAUF_NEUBAU_VOM_BAUTRAEGER' ? 'traeger' : null;

  const ats = antragstellerListe(application);
  const objekt = finanzierungsObjekt(application);
  const objektart = String(objekt?.typ?.['@type'] ?? '');
  // ACHTUNG: das Enum kennt VORHANDENES_ERBBAURECHT *und* KEIN_ERBBAURECHT —
  // eine includes('ERBBAURECHT')-Prüfung würde die Verneinung als Erbbaurecht
  // lesen und einen Erbbaurechtsvertrag anfordern, den es nicht gibt.
  const erbbau =
    String(objekt?.leaseholdCapture?.['@type'] ?? '') === 'VORHANDENES_ERBBAURECHT'
      ? 'erbbau'
      : null;
  const nutzung = NUTZUNG_ZU_TYP[String(objekt?.typ?.building?.typeOfUse?.['@type'] ?? '')] ?? null;

  const bestehendeImmobilien = (
    Array.isArray(application?.households) ? application.households : []
  ).some(
    (h) =>
      String(h?.financialSituation?.existingImmobilienCapture?.['@type'] ?? '') ===
        'VORHANDENE_BESTEHENDE_IMMOBILIEN' || h?.expRealEstateFin === true
  );

  const antragsteller = (ats.length ? ats : [null]).map((a, i) => ({
    name: `Antragsteller ${i + 1}`,
    beschaeftigung:
      OCCUPATION_ZU_BESCHAEFTIGUNG[String(a?.financialData?.occupation?.['@type'] ?? '')] ?? null,
    selbststaendigSeit: null,
    staatsangehoerigkeit: staatsangehoerigkeitTyp(a?.personData?.nationality)
  }));

  return {
    vorgang: {
      typ,
      atAnzahl: Math.max(1, Math.min(2, antragsteller.length)),
      beziehung: null,
      bauart: typ === 'neubau' ? bauart : null
    },
    antragsteller,
    immobilie: {
      // Erbbaurecht schlägt die Objektart, wie im Interview (eigene Option).
      typ: erbbau ?? OBJEKTART_ZU_TYP[objektart] ?? null,
      nutzung,
      mietvertrag: null,
      erstbezug: null,
      kaufpreisKonstellation: 'normal'
    },
    finanzierung: {
      kfw: 'nein',
      bauspar: false,
      abloesung: typ === 'anschluss' || typ === 'kapital',
      eigenkapital: []
    },
    sonder: {
      ehevertrag: false,
      scheidung: false,
      unterhalt: false,
      erbschaft: false,
      schenkung: false,
      pflegschaft: false,
      insolvenz: false,
      grundbuchLasten: false,
      bestehendeImmobilien
    }
  };
}

/**
 * EP2-Vorgang in das easyhypo-Case-Aggregat übersetzen, das
 * ermittleDokumentBedarf() erwartet ({ zweck, immobilien[], antragsteller[] }).
 *
 * Ein zusätzlicher `interview`-Stand (falls vorhanden) hat Vorrang: er ist die
 * ausdrückliche Aussage des Beraters, die EP2-Ableitung nur der Rückfall.
 */
export function vorgangFuerBedarf(application, interviewStand) {
  const ausFall = interviewStandAusFall(application);
  const stand = interviewStand ?? ausFall;

  const typ = stand?.vorgang?.typ ?? ausFall.vorgang.typ;
  const objekt = finanzierungsObjekt(application);
  const immoTyp = stand?.immobilie?.typ ?? ausFall.immobilie.typ;
  const nutzung = stand?.immobilie?.nutzung ?? ausFall.immobilie.nutzung;

  const objektart =
    immoTyp === 'etw'
      ? 'Eigentumswohnung'
      : String(objekt?.typ?.['@type'] ?? '')
          .toLowerCase()
          .replace(/_/g, ' ') || '';

  const antragsteller = (
    Array.isArray(stand?.antragsteller) && stand.antragsteller.length
      ? stand.antragsteller
      : ausFall.antragsteller
  ).map((a) => ({
    beschaeftigungsart: BESCHAEFTIGUNG_ZU_ART[a?.beschaeftigung] ?? ''
  }));

  return {
    zweck: TYP_ZU_ZWECKTEXT[typ] ?? '',
    immobilien: [
      {
        typ: 'wunsch',
        objektart,
        nutzung: nutzung === 'miete' ? 'vermietet' : nutzung === 'gemischt' ? 'beides' : 'selbst'
      }
    ],
    antragsteller
  };
}

/** Kurzbeschreibung des Vorgangs für Wissenseinträge und Hinweise. */
export function vorgangEtikett(application) {
  const zweck = String(application?.financeRequirement?.finPurpose?.['@type'] ?? '').replace(
    /_/g,
    ' '
  );
  const art = String(finanzierungsObjekt(application)?.typ?.['@type'] ?? '').replace(/_/g, ' ');

  return [zweck, art].filter(Boolean).join(' · ');
}
