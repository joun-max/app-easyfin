// ─────────────────────────────────────────────────────────────────────────────
// Bankkatalog → Fallfragen des Bibi-Fallchats (REIN, alias-frei).
//
// Martin 01.10.2026 (Screenshot LBS NordWest): „bibi soll im fall natürlich
// fragen anhand des lbs katalogs zur LBS an uns stellen, vielleicht zum schluss
// abschließend fragen die er noch lernen will". Bisher stellte der Bankcheck
// vorn WISSENSFRAGEN (Annahmepraxis der Bank, z. B. Regionalprinzip) — der
// Vermittler las das als Frage zum Fall. Jetzt:
//
//   1. FALLFRAGEN (art 'fall') aus dem Kriterienkatalog der Bank (EP2-
//      Finanzierungskriterien, Annahmeprofil): Wo die Bank „nicht machbar",
//      „vorbehaltlich" oder eine fallrelevante Information meldet, fragt Bibi,
//      ob DIESER Fall betroffen ist („Bezieht ein Antragsteller Krankengeld?").
//      Antwort Ja/Nein → Befund (Ausschluss / Vorbehalt / Info) mit Banktext.
//   2. Was die Akte schon beantwortet, fragt Bibi nicht: „nein" fällt weg,
//      „ja" wird sofort zum BEFUND (ohne Frage).
//   3. LERNFRAGEN zum Schluss (art 'wissen', wie S7): Kriterien, zu denen die
//      Bank KEINE Angabe hat, obwohl der Fall laut Akte betroffen ist — Bibi
//      fragt den Vermittler nach der Annahmepraxis und merkt sie sich.
//
// Katalog-Eintrag (GET /api/antragsturbo/strategie-bankmatch → bankKatalog):
//   { kriterium, status: MACHBAR|NICHT_MACHBAR|VORBEHALTLICH|INFORMATION|'', text, stand, quelle }
// Das Vokabular sind die 69 EP2-Kriterien (docs/wissen/strategie-bank-vokabular.json).
// ─────────────────────────────────────────────────────────────────────────────
import { istGefuellt, liesPfad } from '../../feldWerkzeuge.js';
import { katalogMuster } from './frageRegeln.js';

export { katalogMuster };

/** Auswahl einer Fallfrage — „trifft zu" heißt immer: der Fall ist betroffen. */
export const FALL_OPTIONEN = Object.freeze([
  Object.freeze({ wert: 'JA', label: 'Ja, trifft zu' }),
  Object.freeze({ wert: 'NEIN', label: 'Nein' })
]);

const STATUS_TEXT = {
  MACHBAR: 'machbar',
  NICHT_MACHBAR: 'nicht machbar',
  VORBEHALTLICH: 'nur unter Vorbehalt',
  INFORMATION: 'Hinweis der Bank'
};

/** Ist das eine Fallfrage aus dem Bankkatalog? */
export function istKatalogFrage(frage) {
  return frage?.art === 'fall';
}

// ── Fakten aus der Akte (nur lesen, nie raten) ──────────────────────────────

const ARBEITNEHMER = [
  'ANGESTELLTER',
  'ARBEITER',
  'BEAMTER',
  'OEFFENTLICHER_DIENST',
  'SOLDAT',
  'MINIJOB',
  'MIDIJOB',
  'AUSZUBILDENDER',
  'ELTERNZEIT'
];
const SELBSTSTAENDIG = ['SELBSTSTAENDIGER', 'FREIBERUFLER'];
const GESELLSCHAFTER_RECHTSFORMEN = ['gmbh', 'ug', 'gmbhco', 'ag', 'kg'];
const FAMILIENVERKAUF_GRUENDE = [
  'FAMILIENVERKAUF',
  'EHEGATTEN',
  'SCHEIDUNG',
  'ERBAUSEINANDERSETZUNG',
  'VORWEGGENOMMENE_ERBFOLGE',
  'GESCHWISTER'
];
const HAUSTYPEN = [
  'EINFAMILIENHAUS',
  'EIGENTUMSWOHNUNG',
  'REIHENHAUS',
  'DOPPELHAUSHAELFTE',
  'ZWEIFAMILIENHAUS',
  'MEHRFAMILIENHAUS'
];
/** PLZ-Bereiche mit (ehemaligem) Bergbau: Ruhr, Rheinisches Revier, Ibbenbüren, Saar. */
const BERGBAU_PLZ = ['41', '44', '45', '46', '47', '49', '50', '52', '58', '59', '66'];

const gross = (v) => String(v ?? '').toUpperCase();
const istWahr = (v) => v === true || String(v).toLowerCase() === 'true';
const istFalsch = (v) => v === false || String(v).toLowerCase() === 'false';

function haushaltsIndizes(daten) {
  const h = daten?.households;
  if (Array.isArray(h)) return h.map((_, i) => i);
  if (h && typeof h === 'object') {
    return Object.keys(h)
      .filter((k) => /^\d+$/.test(k))
      .map(Number);
  }

  return [0];
}

/** Vorhandene Antragsteller: { basis, slot (1|2), hh } — AT1 immer, AT2 nur wenn erfasst. */
function antragsteller(daten) {
  const raus = [];
  for (const hh of haushaltsIndizes(daten)) {
    for (const [feld, slot] of [
      ['firstApplicant', 1],
      ['secondApplicant', 2]
    ]) {
      const basis = `households.${hh}.applicants.${feld}`;
      if ((hh === 0 && slot === 1) || istGefuellt(liesPfad(daten, `${basis}.personData`))) {
        raus.push({ basis, slot, hh });
      }
    }
  }

  return raus;
}

function alterJahre(dob) {
  const d = new Date(String(dob ?? ''));
  if (Number.isNaN(d.getTime())) return null;
  const heute = new Date();
  let a = heute.getFullYear() - d.getFullYear();
  const m = heute.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && heute.getDate() < d.getDate())) a -= 1;

  return a > 0 && a < 130 ? a : null;
}

/** Alle Fakten, die die Katalogfragen brauchen — einmal je Aufruf gelesen. */
export function aktenFakten(daten) {
  const at = antragsteller(daten).map(({ basis, slot, hh }) => {
    const p = (rest) => liesPfad(daten, `${basis}.${rest}`);
    const proBasis =
      hh === 0
        ? `proAnalyse.antragsteller.at${slot}`
        : `proAnalyse.antragsteller.hh${hh}.at${slot}`;

    return {
      slot,
      typ: gross(p('financialData.occupation.@type')),
      beruf: String(p('financialData.occupation.profession') ?? ''),
      alter: alterJahre(p('personData.dob')),
      befristet: (() => {
        const status = gross(p('financialData.occupation.employmentStatus'));
        const limited = p('financialData.occupation.employmentType.limited');
        if (status === 'BEFRISTET' || istWahr(limited)) return true;
        if (status === 'UNBEFRISTET' || istFalsch(limited)) return false;

        return null;
      })(),
      arbeitgeberInland: (() => {
        const v = p('financialData.occupation.employmentType.employer.inGermany');
        if (istWahr(v)) return true;
        if (istFalsch(v)) return false;

        return null;
      })(),
      familienstand: gross(p('personData.maritalStatus.@type')),
      staatsangehoerigkeit: String(p('personData.nationality') ?? '').trim(),
      rechtsform: String(
        liesPfad(daten, `${proBasis}.selbstaendig.rechtsform`) ?? ''
      ).toLowerCase(),
      schufa: String(
        liesPfad(daten, `proAnalyse.pruefungen.schufa.at${slot}.eintraege`) ?? ''
      ).toLowerCase()
    };
  });

  const ek = liesPfad(daten, 'proAnalyse.einkommen') ?? {};
  const sozial = Array.isArray(ek?.sozialleistungen) ? ek.sozialleistungen : null;
  const neben = Array.isArray(ek?.nebenbeschaeftigungen) ? ek.nebenbeschaeftigungen : [];
  const bestand = liesPfad(
    daten,
    'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'
  );
  const bestandVermietet = (Array.isArray(bestand) ? bestand : []).some((b) =>
    ['VERMIETET', 'TEILVERMIETET'].includes(
      gross(liesPfad(b, 'immobilie.typ.building.use.reside.typeOfUse.@type'))
    )
  );
  const nutzung = gross(
    liesPfad(daten, 'financeObject.immobilie.typ.building.use.reside.typeOfUse.@type')
  );
  const kredite = liesPfad(daten, 'financeObject.loanListCapture.loanList');

  return {
    at,
    sozial,
    sozialTypen: new Set((sozial ?? []).map((s) => String(s?.typ ?? ''))),
    elterngeldListe: Array.isArray(ek?.elterngeld) && ek.elterngeld.length > 0,
    ferienvermietung: neben.some((n) => n?.typ === 'miete_neben' && n?.mietart === 'ferien'),
    mieteNeben: neben.some((n) => n?.typ === 'miete_neben'),
    nutzung,
    objektVermietet: ['VERMIETET', 'TEILVERMIETET'].includes(nutzung),
    bestandVermietet,
    objekttyp: gross(liesPfad(daten, 'financeObject.immobilie.typ.@type')),
    fertighaus: liesPfad(daten, 'financeObject.immobilie.typ.prefabHouse'),
    bauweise: gross(liesPfad(daten, 'financeObject.immobilie.typ.building.constructionMethod')),
    baujahr:
      Number(liesPfad(daten, 'financeObject.immobilie.typ.building.constructionYear')) || null,
    gewerbeEinheiten: liesPfad(daten, 'financeObject.immobilie.typ.noOfCommUnitsInProperty'),
    plz: String(liesPfad(daten, 'financeObject.immobilie.address.plz') ?? '').trim(),
    zweck: gross(liesPfad(daten, 'financeRequirement.finPurpose.@type')),
    kaufpreis:
      Number(liesPfad(daten, 'financeRequirement.finPurpose.purchasePrice')) ||
      Number(liesPfad(daten, 'financeObject.immobilie.marketValue')) ||
      null,
    altdarlehen: Array.isArray(kredite) && kredite.length > 0,
    gewerkevergabe: gross(liesPfad(daten, 'proAnalyse.zusatzangaben.ibsh.gewerkevergabe')),
    kaufpreisGrund: gross(liesPfad(daten, 'proAnalyse.finanzbedarf.kaufpreisAbweichung.grund')),
    grestGrund: gross(liesPfad(daten, 'proAnalyse.finanzbedarf.grestBefreiung.grund'))
  };
}

/** Sozialleistung erfasst? ja / nein (Liste gepflegt, Typ fehlt) / '' (nicht gepflegt). */
function sozialleistung(f, typ) {
  if (f.sozialTypen.has(typ)) return 'ja';

  return f.sozial ? 'nein' : '';
}

const allTypisiert = (f) => f.at.length > 0 && f.at.every((a) => a.typ);
const arbeitnehmer = (f) => f.at.filter((a) => ARBEITNEHMER.includes(a.typ));
const vermietung = (f) => f.objektVermietet || f.bestandVermietet || f.mieteNeben;

// ── Der Katalog: EP2-Kriterium → Fallfrage ──────────────────────────────────
// ausAkte(f): 'ja' = Fall betroffen, 'nein' = nicht betroffen, '' = Akte weiß es nicht.
// beiInformation: auch bei Status INFORMATION fragen (der Banktext ist fallrelevant).
// Kriterien ohne Fallbezug (Prozesse, Tilgung, Kundenschutz …) stehen hier nicht.

export const KATALOG_FRAGEN = Object.freeze([
  // Antragsteller
  {
    kriterium: 'Krankengeld',
    frage:
      'Bezieht ein Antragsteller derzeit Krankengeld bzw. fließt Krankengeld ins angesetzte Einkommen ein?',
    ausAkte: (f) => sozialleistung(f, 'krankengeld')
  },
  {
    kriterium: 'Ansatz Pflegegeld',
    frage: 'Soll Pflegegeld als Einkommen angesetzt werden?',
    ausAkte: (f) => sozialleistung(f, 'pflegegeld')
  },
  {
    kriterium: 'Kurzarbeitergeld',
    frage: 'Bezieht ein Antragsteller aktuell Kurzarbeitergeld?',
    ausAkte: (f) => sozialleistung(f, 'kurzarbeitergeld')
  },
  {
    kriterium: 'Elternzeit/Elterngeld',
    frage: 'Ist ein Antragsteller in Elternzeit bzw. bezieht Elterngeld (oder ist das absehbar)?',
    ausAkte: (f) =>
      f.at.some((a) => a.typ === 'ELTERNZEIT') ||
      f.sozialTypen.has('elterngeld') ||
      f.elterngeldListe
        ? 'ja'
        : ''
  },
  {
    kriterium: 'Ansatz Überstunden/Schichtzulagen',
    frage: 'Sind Überstunden, Schicht- oder Nachtzuschläge im angesetzten Einkommen enthalten?',
    ausAkte: (f) => (allTypisiert(f) && !arbeitnehmer(f).length ? 'nein' : '')
  },
  {
    kriterium: 'Auszubildende',
    frage: 'Ist ein Antragsteller noch in der Ausbildung (Azubi)?',
    ausAkte: (f) => {
      if (
        f.at.some(
          (a) => a.typ === 'AUSZUBILDENDER' || /azubi|auszubild|in ausbildung/i.test(a.beruf)
        )
      )
        return 'ja';
      if (!allTypisiert(f)) return '';
      // Klassik speichert Azubis als ANGESTELLTER — nur bei jungen Arbeitnehmern offen.
      const jung = f.at.some(
        (a) => ['ANGESTELLTER', 'ARBEITER'].includes(a.typ) && (a.alter === null || a.alter <= 25)
      );

      return jung ? '' : 'nein';
    }
  },
  {
    kriterium: 'Zeitsoldaten',
    frage: 'Ist der Soldat Zeitsoldat (SaZ) — endet die Dienstzeit während der Finanzierung?',
    ausAkte: (f) => (f.at.some((a) => a.typ === 'SOLDAT') ? '' : 'nein')
  },
  {
    kriterium: 'Befristung Beschäftigungsverhältnis',
    frage: 'Ist ein Arbeitsverhältnis befristet?',
    ausAkte: (f) => {
      const an = arbeitnehmer(f);
      if (an.some((a) => a.befristet === true)) return 'ja';
      if (allTypisiert(f) && !an.length) return 'nein';
      if (an.length && an.every((a) => a.befristet === false)) return 'nein';

      return '';
    }
  },
  {
    kriterium: 'Schufaeintrag',
    frage: 'Gibt es negative Schufa-Einträge (offen oder erledigt) bei einem Antragsteller?',
    ausAkte: (f) => {
      const werte = f.at.map((a) => a.schufa).filter(Boolean);
      if (werte.some((w) => ['offen', 'harte'].includes(w))) return 'ja';
      if (werte.length === f.at.length && werte.every((w) => w === 'keine')) return 'nein';

      return '';
    }
  },
  {
    kriterium: 'Mieteinnahmen aus Ferienobjekten',
    frage: 'Fließen Mieteinnahmen aus Ferienvermietung in die Haushaltsrechnung ein?',
    ausAkte: (f) => (f.ferienvermietung ? 'ja' : vermietung(f) ? '' : 'nein')
  },
  {
    kriterium: 'Mieteinnahmen aus Mietpool',
    frage: 'Laufen angesetzte Mieteinnahmen über einen Mietpool?',
    ausAkte: (f) => (vermietung(f) ? '' : 'nein')
  },
  {
    kriterium: 'Mieteinnahmen',
    frage: 'Werden Mieteinnahmen in der Haushaltsrechnung angesetzt?',
    ausAkte: (f) => (vermietung(f) ? 'ja' : 'nein')
  },
  {
    kriterium: 'Grenzgänger',
    frage: 'Arbeitet ein Antragsteller im Ausland (Grenzgänger)?',
    ausAkte: (f) => {
      const an = arbeitnehmer(f);
      if (an.some((a) => a.arbeitgeberInland === false)) return 'ja';
      if (allTypisiert(f) && !an.length) return 'nein';

      return an.length && an.every((a) => a.arbeitgeberInland === true) ? 'nein' : '';
    }
  },
  {
    kriterium: 'Sitz des Arbeitgebers',
    frage: 'Hat ein Arbeitgeber seinen Sitz im Ausland?',
    ausAkte: (f) => {
      const an = arbeitnehmer(f);
      if (an.some((a) => a.arbeitgeberInland === false)) return 'ja';

      return an.length && an.every((a) => a.arbeitgeberInland === true) ? 'nein' : '';
    }
  },
  {
    kriterium: 'Einkommen in Fremdwährung',
    frage: 'Wird ein Einkommen in Fremdwährung bezogen (z. B. CHF)?',
    ausAkte: (f) => {
      const an = arbeitnehmer(f);

      return an.length && an.every((a) => a.arbeitgeberInland === true) ? 'nein' : '';
    }
  },
  {
    kriterium: 'Wohnsitz',
    frage: 'Hat ein Antragsteller seinen Wohnsitz im Ausland?',
    ausAkte: () => ''
  },
  {
    kriterium: 'Geschäftsführende Gesellschafter',
    frage: 'Ist ein Antragsteller geschäftsführender Gesellschafter seiner Firma?',
    ausAkte: (f) => {
      const selbst = f.at.filter((a) => SELBSTSTAENDIG.includes(a.typ));
      if (selbst.some((a) => GESELLSCHAFTER_RECHTSFORMEN.includes(a.rechtsform))) return 'ja';
      if (allTypisiert(f) && !selbst.length) return 'nein';

      return selbst.length && selbst.every((a) => a.rechtsform) ? 'nein' : '';
    }
  },
  {
    kriterium: 'Privatiers',
    frage: 'Lebt ein Antragsteller überwiegend von Vermögenserträgen (Privatier)?',
    ausAkte: (f) =>
      f.at.some((a) => /privatier/i.test(a.beruf)) ? 'ja' : allTypisiert(f) ? 'nein' : ''
  },
  {
    kriterium: 'GbR/eGbR als Darlehensnehmer',
    frage: 'Soll eine GbR/eGbR Darlehensnehmerin werden?',
    ausAkte: () => ''
  },
  {
    kriterium: 'Sprache',
    frage: 'Braucht ein Antragsteller für den deutschen Darlehensvertrag einen Dolmetscher?',
    beiInformation: true,
    // Leere Staatsangehörigkeit fragt der Bankcheck ohnehin als Pflichtfeld ab.
    ausAkte: (f) =>
      f.at.every(
        (a) =>
          !a.staatsangehoerigkeit ||
          /^(de|at|ch|li|deu|deutsch|österreich|oesterreich|schweiz)/i.test(a.staatsangehoerigkeit)
      )
        ? 'nein'
        : ''
  },
  {
    kriterium: 'Mitverpflichtung Ehepartner',
    frage: 'Ist ein Antragsteller verheiratet, ohne dass der Ehepartner Mitantragsteller ist?',
    beiInformation: true,
    ausAkte: (f) => {
      if (f.at.length !== 1) return 'nein';
      const fs = f.at[0].familienstand;
      if (/VERHEIRATET|LEBENSPARTNER/.test(fs)) return 'ja';

      return fs ? 'nein' : '';
    }
  },
  {
    kriterium: 'Rentenbetrachtung',
    frage: 'Läuft die Finanzierung bis in die Rentenphase eines Antragstellers?',
    beiInformation: true,
    ausAkte: (f) => {
      if (f.at.some((a) => a.typ === 'RENTNER' || (a.alter !== null && a.alter >= 50))) return 'ja';

      return f.at.every((a) => a.alter !== null) ? 'nein' : '';
    }
  },
  // Immobilie
  {
    kriterium: 'Bauweise',
    frage: 'Ist das Objekt ein Fertighaus oder in Sonderbauweise (z. B. Holz, Fachwerk) errichtet?',
    beiInformation: true,
    ausAkte: (f) => {
      if (f.objekttyp === 'BAUGRUNDSTUECK') return 'nein';
      if (istWahr(f.fertighaus) || (f.bauweise && f.bauweise !== 'MASSIV')) return 'ja';

      return istFalsch(f.fertighaus) || f.bauweise === 'MASSIV' ? 'nein' : '';
    }
  },
  {
    kriterium: 'Ferienobjekt',
    frage: 'Ist das Objekt eine Ferienimmobilie bzw. wird es als Ferienwohnung genutzt?',
    ausAkte: (f) => (f.objekttyp === 'BAUGRUNDSTUECK' ? 'nein' : '')
  },
  {
    kriterium: 'Gewerbeobjekt',
    frage: 'Hat das Objekt Gewerbeeinheiten oder ist es ein Gewerbeobjekt?',
    ausAkte: (f) => {
      const n = Number(f.gewerbeEinheiten);
      if (istGefuellt(f.gewerbeEinheiten) && Number.isFinite(n)) return n > 0 ? 'ja' : 'nein';
      // Gewerbeanteile gibt es praktisch nur in Zwei-/Mehrfamilienhäusern.
      const ohneGewerbe = [
        'EINFAMILIENHAUS',
        'REIHENHAUS',
        'DOPPELHAUSHAELFTE',
        'EIGENTUMSWOHNUNG',
        'BAUGRUNDSTUECK'
      ];

      return ohneGewerbe.includes(f.objekttyp) ? 'nein' : '';
    }
  },
  {
    kriterium: 'Lage im Gewerbegebiet',
    frage: 'Liegt das Objekt in einem Gewerbegebiet?',
    ausAkte: () => ''
  },
  {
    kriterium: 'Lage im Mischgebiet',
    frage: 'Liegt das Objekt in einem Mischgebiet?',
    ausAkte: () => ''
  },
  {
    kriterium: 'Einzellage außerhalb des Ortes',
    frage: 'Liegt das Objekt in Einzellage außerhalb des Ortes (Außenbereich)?',
    ausAkte: () => ''
  },
  {
    kriterium: 'Liebhaber-/Luxusobjekt',
    frage: 'Ist das Objekt ein Liebhaber- oder Luxusobjekt (schwer vergleichbar am Markt)?',
    ausAkte: (f) => (f.kaufpreis && f.kaufpreis < 1500000 ? 'nein' : '')
  },
  {
    kriterium: 'Mobilheim/Tinyhaus',
    frage: 'Ist das Objekt ein Mobilheim oder Tiny House?',
    ausAkte: (f) =>
      HAUSTYPEN.includes(f.objekttyp) || f.objekttyp === 'BAUGRUNDSTUECK' ? 'nein' : ''
  },
  {
    kriterium: 'Objekt aus Zwangsversteigerung',
    frage: 'Wird das Objekt aus einer Zwangsversteigerung erworben?',
    ausAkte: (f) => {
      if (f.kaufpreisGrund === 'ZWANGSVERSTEIGERUNG') return 'ja';

      return f.zweck && f.zweck !== 'KAUF' ? 'nein' : '';
    }
  },
  {
    kriterium: 'Pflegeimmobilie/betreutes Wohnen',
    frage: 'Ist das Objekt eine Pflegeimmobilie bzw. Wohnung im betreuten Wohnen?',
    // Pflegeappartements sind Wohnungen zur Vermietung — Häuser und Eigennutzung scheiden aus.
    ausAkte: (f) =>
      f.nutzung === 'EIGENGENUTZT' || (f.objekttyp && f.objekttyp !== 'EIGENTUMSWOHNUNG')
        ? 'nein'
        : ''
  },
  {
    kriterium: 'Resthof',
    frage: 'Ist das Objekt ein Resthof (ehemalige Landwirtschaft)?',
    ausAkte: (f) =>
      [
        'EIGENTUMSWOHNUNG',
        'REIHENHAUS',
        'DOPPELHAUSHAELFTE',
        'MEHRFAMILIENHAUS',
        'BAUGRUNDSTUECK'
      ].includes(f.objekttyp)
        ? 'nein'
        : ''
  },
  {
    kriterium: 'Immobilie im Ausland',
    frage: 'Liegt das Objekt im Ausland?',
    ausAkte: (f) => (/^\d{5}$/.test(f.plz) ? 'nein' : '')
  },
  {
    kriterium: 'Grundstück',
    frage: 'Wird ein unbebautes Grundstück finanziert?',
    ausAkte: (f) => (f.objekttyp === 'BAUGRUNDSTUECK' ? 'ja' : f.objekttyp ? 'nein' : '')
  },
  {
    kriterium: 'Bergschadensverzicht',
    frage: 'Ist im Grundbuch ein Bergschadensverzicht eingetragen?',
    ausAkte: (f) => {
      if (!/^\d{5}$/.test(f.plz)) return '';

      return BERGBAU_PLZ.includes(f.plz.slice(0, 2)) ? '' : 'nein';
    }
  },
  // Vorhaben
  {
    kriterium: 'Umschuldung vor Ablauf der Zinsbindung',
    frage:
      'Soll ein bestehendes Darlehen vor Ablauf seiner Zinsbindung abgelöst werden (mit Vorfälligkeitsentschädigung)?',
    ausAkte: (f) =>
      f.zweck === 'ANSCHLUSSFINANZIERUNG' || f.altdarlehen ? '' : f.zweck ? 'nein' : ''
  },
  {
    kriterium: 'Einzelgewerkvergabe bei Bauvorhaben',
    frage: 'Werden die Gewerke beim Bau einzeln vergeben (Architekt statt Generalunternehmer)?',
    ausAkte: (f) => {
      if (f.zweck !== 'NEUBAU') return f.zweck ? 'nein' : '';
      if (f.gewerkevergabe === 'ARCHITEKT') return 'ja';

      return f.gewerkevergabe === 'BAUFIRMA' ? 'nein' : '';
    }
  },
  {
    kriterium: 'Nachrangdarlehen akzeptiert',
    frage:
      'Steht ein Darlehen eines anderen Gläubigers im Rang vor/neben der Bank oder kommt ein Nachrangdarlehen dazu?',
    ausAkte: () => ''
  },
  {
    kriterium: 'Kernsanierung',
    frage: 'Ist eine Kernsanierung geplant?',
    ausAkte: (f) =>
      [
        'NEUBAU',
        'KAUF_NEUBAU_VOM_BAUTRAEGER',
        'ANSCHLUSSFINANZIERUNG',
        'KAPITALBESCHAFFUNG'
      ].includes(f.zweck)
        ? 'nein'
        : ''
  },
  {
    kriterium: 'Familienverkauf',
    frage: 'Wird innerhalb der Familie gekauft (Familienverkauf)?',
    ausAkte: (f) => {
      if (
        FAMILIENVERKAUF_GRUENDE.includes(f.grestGrund) ||
        FAMILIENVERKAUF_GRUENDE.includes(f.kaufpreisGrund)
      )
        return 'ja';

      return f.zweck && f.zweck !== 'KAUF' ? 'nein' : '';
    }
  },
  // Prozesse — nur, was am Vorhaben hängt
  {
    kriterium: 'MaBV-Bürgschaft',
    frage: 'Wird vom Bauträger gekauft (Zahlung nach MaBV, ggf. mit Bürgschaft)?',
    ausAkte: (f) => (f.zweck === 'KAUF_NEUBAU_VOM_BAUTRAEGER' ? 'ja' : f.zweck ? 'nein' : '')
  }
]);

const BEKANNT = ['MACHBAR', 'NICHT_MACHBAR', 'VORBEHALTLICH', 'INFORMATION'];

/** Katalogliste → Map kriterium → Eintrag (nur bekannte Status gelten als Aussage). */
function katalogMap(bankKatalog) {
  const m = new Map();
  for (const e of Array.isArray(bankKatalog) ? bankKatalog : []) {
    const k = String(e?.kriterium ?? '').trim();
    if (!k) continue;
    const status = gross(e?.status);
    m.set(k, {
      kriterium: k,
      status: BEKANNT.includes(status) ? status : '',
      text: String(e?.text ?? '').trim(),
      stand: String(e?.stand ?? '').slice(0, 10),
      quelle: String(e?.quelle ?? '')
    });
  }

  return m;
}

function datumDe(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));

  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
}

/** „LBS NordWest-Katalog (Stand 12.08.2026): nicht machbar — Wird … nicht unterstützt." */
export function katalogGrund(bank, eintrag) {
  const stand = datumDe(eintrag?.stand);
  const text = String(eintrag?.text ?? '').trim();

  return `${bank || 'Bank'}-Katalog${stand ? ` (Stand ${stand})` : ''}: ${STATUS_TEXT[eintrag?.status] ?? 'keine Angabe'}${text ? ` — ${text}` : ''}`;
}

/** Schwere eines Befunds aus dem Bankstatus. */
function schwereVon(status) {
  if (status === 'NICHT_MACHBAR') return 'ausschluss';
  if (status === 'VORBEHALTLICH') return 'vorbehalt';

  return 'info';
}

/**
 * Katalog × Akte → Fallfragen, Befunde aus der Akte, Lernfragen.
 *
 * @param {object} daten applicantData
 * @param {{kriterium:string,status?:string,text?:string,stand?:string}[]} bankKatalog
 * @param {string} bankName
 * @returns {{
 *   fragen: object[],    // art 'fall' — Akte weiß es nicht, Bank hat eine relevante Aussage
 *   befunde: object[],   // Akte sagt „betroffen" → ohne Frage festgestellt
 *   lernfragen: {kriterium:string, frage:string, strategien:string[]}[] // Fall betroffen, Bank ohne Angabe
 * }}
 */
export function katalogAuswertung(daten, bankKatalog, bankName) {
  const bank = String(bankName ?? '').trim();
  const katalog = katalogMap(bankKatalog);
  const raus = { fragen: [], befunde: [], lernfragen: [] };
  if (!katalog.size) return raus;
  const f = aktenFakten(daten ?? {});

  for (const def of KATALOG_FRAGEN) {
    const eintrag = katalog.get(def.kriterium) ?? {
      kriterium: def.kriterium,
      status: '',
      text: ''
    };
    const akte = def.ausAkte(f);
    if (akte === 'nein') continue;
    const { status } = eintrag;

    if (!status) {
      // Bank ohne Angabe, Fall laut Akte betroffen → zum Schluss lernen.
      if (akte === 'ja') {
        raus.lernfragen.push({
          kriterium: def.kriterium,
          frage: `Im Katalog von ${bank || 'der Bank'} steht zu „${def.kriterium}" nichts — dieser Fall ist laut Akte betroffen. Wie handhabt ${bank || 'die Bank'} das?`,
          strategien: []
        });
      }
      continue;
    }
    if (status === 'MACHBAR') continue;
    const relevant = status !== 'INFORMATION' || def.beiInformation || akte === 'ja';
    if (!relevant) continue;

    if (akte === 'ja') {
      raus.befunde.push({
        kriterium: def.kriterium,
        status,
        text: eintrag.text,
        stand: eintrag.stand,
        schwere: schwereVon(status),
        quelle: 'akte'
      });
      continue;
    }
    raus.fragen.push({
      art: 'fall',
      kriterium: def.kriterium,
      label: def.kriterium,
      typ: 'janein',
      optionen: FALL_OPTIONEN.map((o) => ({ ...o })),
      bereich: 'Bankkatalog',
      frage: def.frage,
      bankStatus: status,
      bankText: eintrag.text,
      stand: eintrag.stand,
      grund: katalogGrund(bank, eintrag),
      bank
    });
  }

  // Ausschlussrelevantes zuerst: nicht machbar → vorbehaltlich → Information.
  const rang = { NICHT_MACHBAR: 0, VORBEHALTLICH: 1, INFORMATION: 2 };
  raus.fragen.sort((a, b) => rang[a.bankStatus] - rang[b.bankStatus]);

  return raus;
}

/** Antwort auf eine Fallfrage deterministisch erkennen: 'JA' | 'NEIN' | ''. */
export function fallAntwortAusText(text) {
  const t = String(text ?? '')
    .toLowerCase()
    .replace(/[.!„“"]+/g, '')
    .trim();
  if (!t) return '';
  if (/^(ja|j|jo|jep|yes|trifft zu|stimmt|korrekt|richtig|genau)\b/.test(t)) return 'JA';
  if (/^(nein|n|no|nö|nee|trifft nicht zu|stimmt nicht|keine?|nicht)\b/.test(t)) return 'NEIN';

  return '';
}

/**
 * Befund zu einer beantworteten Fallfrage. NEIN → kein Befund (null).
 * @returns {{kriterium,status,text,stand,schwere,quelle:'antwort',notiz}|null}
 */
export function fallBefund(frage, antwort, notiz = '') {
  if (antwort !== 'JA' || !istKatalogFrage(frage)) return null;

  return {
    kriterium: frage.kriterium,
    status: frage.bankStatus,
    text: String(frage.bankText ?? ''),
    stand: String(frage.stand ?? ''),
    schwere: schwereVon(frage.bankStatus),
    quelle: 'antwort',
    notiz: String(notiz ?? '')
      .trim()
      .slice(0, 400)
  };
}

const SYMBOL = { ausschluss: '⚠', vorbehalt: '△', info: 'ℹ' };

/** Eine Zeile je Befund — für Chat und Abschluss. */
export function befundZeile(bank, b) {
  const text = String(b?.text ?? '').trim();
  const kopf = `${SYMBOL[b?.schwere] ?? 'ℹ'} ${b?.kriterium}`;
  if (b?.schwere === 'ausschluss') {
    return `${kopf}: bei ${bank || 'der Bank'} nicht machbar${text ? ` (${text})` : ''}.`;
  }
  if (b?.schwere === 'vorbehalt') return `${kopf}: nur unter Vorbehalt${text ? ` — ${text}` : ''}.`;

  return `${kopf}: ${text || 'Hinweis der Bank beachten'}.`;
}

/** Bibis Antwort nach einer beantworteten Fallfrage. */
export function fallAntwortText(bank, frage, antwort, notiz = '') {
  if (antwort === 'NEIN')
    return `✓ ${frage?.label}: trifft nicht zu — passt zu ${bank || 'der Bank'}.`;
  const b = fallBefund(frage, antwort, notiz);
  const folge =
    b?.schwere === 'ausschluss'
      ? ` Damit passt ${bank || 'die Bank'} für diesen Fall voraussichtlich nicht — bitte Alternative prüfen.`
      : b?.schwere === 'vorbehalt'
        ? ' Ich vermerke das als Auflage für die Einreichung.'
        : '';

  return `${befundZeile(bank, b)}${folge}`;
}

/** Zusammenfassung der Befunde für den Abschluss (leer, wenn keine). */
export function befundZusammenfassung(bank, befunde) {
  const liste = Array.isArray(befunde) ? befunde : [];
  if (!liste.length) return '';
  const zaehle = (s) => liste.filter((b) => b.schwere === s).length;
  const teile = [];
  if (zaehle('ausschluss')) {
    teile.push(
      `${zaehle('ausschluss')} ${zaehle('ausschluss') === 1 ? 'Ausschlussgrund' : 'Ausschlussgründe'}`
    );
  }
  if (zaehle('vorbehalt'))
    teile.push(`${zaehle('vorbehalt')} Vorbehalt${zaehle('vorbehalt') === 1 ? '' : 'e'}`);
  if (zaehle('info')) teile.push(`${zaehle('info')} Hinweis${zaehle('info') === 1 ? '' : 'e'}`);
  const rang = { ausschluss: 0, vorbehalt: 1, info: 2 };

  return `Katalogabgleich ${bank}: ${teile.join(', ')}\n${[...liste]
    .sort((a, b) => rang[a.schwere] - rang[b.schwere])
    .map((b) => befundZeile(bank, b))
    .join('\n')}`;
}
