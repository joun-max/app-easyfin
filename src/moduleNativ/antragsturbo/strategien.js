// ─────────────────────────────────────────────────────────────────────────────
// Multi-Strategie-Engine — Port von easyhypo/lib/antrag/strategien.ts.
//
// Reine Funktion OHNE I/O: berechnet aus einem Vorgang ein festes Set von
// „Fall-Signalen" und prüft damit den faktentreuen Strategie-Regelkatalog
// (./strategieRegeln.json, 1:1 aus easyhypo übernommen).
//
// COMPLIANCE: Regeln sind entweder faktentreu (keine Falschangabe) ODER explizit
// mit `nurMitBankfreigabe` markiert: Feld-Abweichungen wie das EP2-PLZ-Routing
// sind AUSSCHLIESSLICH nach dokumentierter, fallbezogener Rücksprache-Freigabe
// der Bank zulässig und NIE auto-anlagefähig. Die Engine SCHLÄGT nur VOR und
// erzeugt KEINE EP2-Writes. `autoAnlageEffektiv` ist bewusst konservativ.
//
// Die Signale sind HEURISTISCH; der Vermittler prüft jede Strategie vor Nutzung.
// ─────────────────────────────────────────────────────────────────────────────
import strategieRegelnData from './strategieRegeln.json';

const REGELN = strategieRegelnData?.regeln ?? [];

/**
 * Stand/Quelle/Version des Katalogs.
 *
 * `katalogVersion` (Martin 30.08.2026) ist der Anker für spätere Auswertungen:
 * jedes Strategie-Ereignis speichert sie mit. Wird eine id umbenannt oder
 * `anwendbarWenn` geändert, zeigen sonst alte Messreihen auf eine Regel, die es
 * so nicht mehr gibt — und niemand merkt es. Die Version MUSS deshalb bei jeder
 * inhaltlichen Katalogänderung hochgezählt werden (Schema `JJJJ-MM-TT.n`).
 */
export const STRATEGIE_KATALOG_META = {
  katalogVersion: strategieRegelnData?.katalogVersion ?? '',
  stand: strategieRegelnData?.stand ?? '',
  quelle: strategieRegelnData?.quelle ?? ''
};

function num(v) {
  const n = typeof v === 'string' ? Number(v.replace(/[.\s€]/g, '').replace(',', '.')) : Number(v);

  return Number.isFinite(n) ? n : 0;
}

function arr(v) {
  return Array.isArray(v) ? v : [];
}

/** Beschäftigungs-Gruppe (analog antragsreife.js / ep2Mapping.js). */
function istSelbststaendig(art) {
  const a = (art ?? '').toLowerCase();

  return a.includes('selbst') || a.includes('freiberuf');
}

function objektartGruppe(objektart) {
  const o = (objektart ?? '').toLowerCase();
  if (/eigentumswohnung|etw|wohnung/.test(o)) return 'ETW';
  if (/mehrfamilien|mfh|mehrfamilienhaus/.test(o)) return 'MFH';
  if (/zweifamilien|zfh|doppelhaus/.test(o)) return 'ZFH';
  if (/einfamilien|efh|reihenhaus|haus/.test(o)) return 'EFH';

  return 'Sonstig';
}

/**
 * Leitet die Fall-Signale heuristisch aus dem Vorgang ab. Fehlende Daten führen
 * zu konservativen Defaults (z. B. beleihungsauslaufBand 'unbekannt').
 */
export function berechneSignale(full) {
  const antragsteller = full?.antragsteller ?? [];
  const immobilien = full?.immobilien ?? [];
  const darlehen = full?.darlehen ?? [];
  const wunsch = immobilien.find((im) => im.typ === 'wunsch') ?? immobilien[0];
  const bestand = immobilien.filter((im) => im.typ === 'bestand');
  const ws = full?.workflowState ?? {};

  // Eigenkapital grob: Bankguthaben + Konten + Bausparguthaben + Depot.
  const bankguthaben = num(full?.bankguthaben);
  const kontenGuthaben = arr(full?.konten).reduce((s, k) => s + num(k?.guthaben), 0);
  const bausparGuthaben = arr(full?.bausparvertraege).reduce((s, b) => s + num(b?.sparguthaben), 0);
  const depot = arr(ws.depotVermoegen).reduce((s, d) => s + num(d?.wert ?? d?.marktwert), 0);
  const eigenkapital = bankguthaben + kontenGuthaben + bausparGuthaben + depot;

  // Beleihungsauslauf grob: (Kaufpreis + ~10 % Nebenkosten − Eigenkapital) / Objektwert.
  const kaufpreis = num(wunsch?.kaufpreis) || num(wunsch?.marktwert);
  const objektwert = num(wunsch?.marktwert) || num(wunsch?.kaufpreis);
  let band = 'unbekannt';
  if (objektwert > 0 && kaufpreis > 0) {
    const bedarf = Math.max(0, kaufpreis * 1.1 - eigenkapital);
    const bla = (bedarf / objektwert) * 100;
    band =
      bla < 60
        ? 'unter60'
        : bla < 80
          ? '60-80'
          : bla < 90
            ? '80-90'
            : bla <= 100
              ? '90-100'
              : 'ueber100';
  }

  const nutzungVermietet = (im) => im?.nutzung === 'vermietet' || im?.nutzung === 'beides';
  const effizienz = String((wunsch?.energieausweis ?? {}).effizienzklasse ?? '').toUpperCase();

  // ── Kaufpreis-Besonderheiten (Feldanpassungen im Finanzbedarf) ────────────
  // Dieselben drei Prüfpunkte, die die Pro-Akte im Kosten-Block als Schalter
  // anbietet (Familienverkauf · Kaufpreis nach Wertansatz · Mietkauf):
  //   src/views/components/forms/applicantStep3/kaufpreisBesonderheit.js
  //   src/views/components/forms/applicantStep3/mietkauf.js
  // Die Signale sind heuristisch — sie melden den VERDACHT, die Strategie
  // sagt, welche Felder dann wie zu setzen sind. Erfasst der Berater die
  // Besonderheit bereits in der Akte (proAnalyse.finanzbedarf.*), gilt sie
  // als gesetzt und sticht die Heuristik.
  const finanzbedarf = full?.proAnalyse?.finanzbedarf ?? ws?.proAnalyse?.finanzbedarf ?? {};
  const kaufpreisRoh = num(wunsch?.kaufpreis);
  const marktwertRoh = num(wunsch?.marktwert);
  // Stille Reserve: Wertansatz (Gutachten/easyValue/Bankwert) liegt über dem
  // protokollierten Kaufpreis. 2 % Schwelle filtert Rundungsrauschen weg.
  const wertansatzUeberKaufpreis =
    kaufpreisRoh > 0 && marktwertRoh > 0 && marktwertRoh > kaufpreisRoh * 1.02;
  const wertDifferenz = wertansatzUeberKaufpreis ? marktwertRoh - kaufpreisRoh : 0;
  const grestProzent = num(full?.kaufnebenkosten?.grunderwerbsteuerProzent);
  const istKauf = /kauf/i.test(String(full?.zweck ?? ''));
  const verwendungText = `${wunsch?.verwendung ?? ''} ${wunsch?.bemerkung ?? ''} ${full?.name ?? ''}`;

  // ── Objektherkunft: Verkäufer ist eine Bank (Martin 02.09.2026) ───────────
  // Verkauft ein Kreditinstitut das Objekt selbst (Bankbestand, Verwertung,
  // Immobilientochter), soll die Finanzierung bevorzugt bei DIESER Bank als
  // Direktgeschäft über den Immobilienmakler laufen; die Plattform ist die
  // Alternative — mit dem Hinweis, dass das eigene Haus verkauft. Quellen in
  // Reihenfolge: Akte (proAnalyse.finanzbedarf.verkaeuferBank) sticht das
  // Beteiligten-Adressbuch (Rolle verkaeufer, Name/Firma), das den Freitext.
  const verkaeuferBank = verkaeuferBankErkennen(full, finanzbedarf, verwendungText);
  const beteiligte = arr(full?.beteiligte);

  return {
    zweck: String(full?.zweck ?? ''),
    hatBestandsimmobilie: bestand.length > 0,
    hatLastenfreienBestand: bestand.some(
      (im) => !darlehen.some((d) => String(d.immobilieId) === String(im._id))
    ),
    hatMieteinnahmen: immobilien.some((im) => num(im.mieteinnahmen) > 0 || nutzungVermietet(im)),
    selbststaendig: antragsteller.some((a) => istSelbststaendig(a.beschaeftigungsart)),
    angestelltInProbezeitOderBefristet: antragsteller.some(
      (a) => !!a.probezeit || /befrist/i.test(String(a.beschaeftigungsStatus ?? ''))
    ),
    beleihungsauslaufBand: band,
    kaufpreisVorhanden: kaufpreis > 0,
    objektartGruppe: objektartGruppe(wunsch?.objektart),
    geringerGewerbeanteil: wunsch?.gewerbeflaeche === true,
    hatDepotVermoegen: arr(ws.depotVermoegen).length > 0,
    hatLvOderRvVertrag: arr(ws.lvVertraege).length > 0,
    hatBausparvertrag: arr(full?.bausparvertraege).length > 0,
    eigenkapitalKnapp: band === '90-100' || band === 'ueber100',
    energetischerSanierungsbedarf:
      /^[FGH]/.test(effizienz) || /modernisier/i.test(String(full?.zweck ?? '')),
    foerderfaehigFamilieKinder: arr(full?.kinder).length > 0,
    kapitalanlage:
      nutzungVermietet(wunsch) ||
      String(wunsch?.verwendung ?? '')
        .toLowerCase()
        .includes('anlage'),

    // ── Kaufpreis-Besonderheiten ──────────────────────────────────────────
    /** Wertansatz liegt über dem protokollierten Kaufpreis (stille Reserve). */
    wertansatzUeberKaufpreis,
    /** Differenz Wertansatz − Kaufpreis in EUR (0, wenn keine besteht). */
    wertansatzDifferenzEuro: wertDifferenz,
    /** Kaufpreis nach Wertansatz bereits in der Akte festgehalten? */
    kaufpreisNachWertansatzErfasst: num(finanzbedarf?.kaufpreisAbweichung?.differenz) > 0,
    /** Kauf ohne Grunderwerbsteuer — typischer Familienverkaufs-Verdacht. */
    keineGrunderwerbsteuer: istKauf && kaufpreisRoh > 0 && grestProzent <= 0,
    /** Befreiung bereits erfasst (VOLL/TEIL) — Automatismus ist gelaufen. */
    grestBefreiungErfasst: ['VOLL', 'TEIL'].includes(
      String(finanzbedarf?.grestBefreiung?.befreiung ?? '')
    ),
    /** Mietkauf im Vorgang vermerkt oder im Freitext erkennbar. */
    mietkaufVorhanden:
      Boolean(finanzbedarf?.mietkauf?.kategorie) ||
      /mietkauf|mietkaufvertrag/i.test(verwendungText),

    // ── Objektherkunft ────────────────────────────────────────────────────
    /** Verkäufer des Objekts ist ein Kreditinstitut (Bankverkauf). */
    verkaeuferIstBank: verkaeuferBank.istBank,
    /** Name der verkaufenden Bank ('' wenn unbekannt) — die bevorzugte Angebotsbank. */
    verkaeuferBank: verkaeuferBank.name,
    /** Woran die Erkennung hängt: 'akte' | 'beteiligte' | 'freitext' | ''. */
    verkaeuferBankQuelle: verkaeuferBank.quelle,
    /** Immobilienmakler im Case-Adressbuch erfasst (Träger des Direktgeschäfts). */
    maklerVorhanden: beteiligte.some((b) => String(b?.rolle ?? '') === 'makler')
  };
}

/**
 * Kreditinstitut am Namen erkennen — Bank, Sparkasse, Volks-/Raiffeisenbank,
 * Bausparkasse, Landesbank, Hypothekenbank, Kreditinstitut, sowie die üblichen
 * Immobilientöchter („… Immobilien GmbH" einer Sparkasse/Volksbank).
 * Bewusst großzügig: das Signal meldet einen VERDACHT, die Strategie sagt, was
 * zu prüfen ist. Ein Privatverkäufer namens „Bankert" fällt durch die
 * Wortgrenzen NICHT hinein.
 */
export const BANK_NAMEN_MUSTER =
  /(\bbank\b|\bsparkasse\b|\bvolksbank\b|\braiffeisenbank\b|\bvr[- ]bank\b|\bbausparkasse\b|\blandesbank\b|\bhypothekenbank\b|\bkreditinstitut\b|\bsparda\b|\bpsd\b|\bkreissparkasse\b|\bstadtsparkasse\b|\bgenossenschaftsbank\b|\bimmobilien(gesellschaft|center|service)? (der|einer) (sparkasse|volksbank|bank)\b)/i;

/** „Verkäufer ist die Bank" im Freitext (Bemerkung, Verwendung, Vorgangsname). */
const BANKVERKAUF_FREITEXT_MUSTER =
  /(bankverkauf|bankimmobilie|aus (dem )?bankbestand|verk(ä|ae)ufer(in)?\s*(ist|=|:)\s*(die\s+)?(bank|sparkasse|volksbank|raiffeisenbank)|(bank|sparkasse|volksbank)\s+verkauft|verwertung(sobjekt)? (der|durch die) (bank|sparkasse)|eigenes haus verkauft)/i;

/**
 * Erkennung „Verkäufer ist eine Bank" — reine Funktion.
 *
 * @returns {{ istBank: boolean, name: string, quelle: 'akte'|'beteiligte'|'freitext'|'' }}
 */
export function verkaeuferBankErkennen(full, finanzbedarf = {}, freitext = '') {
  // 1. Akte: der Berater hat es ausdrücklich erfasst (sticht alles).
  const akte = finanzbedarf?.verkaeuferBank ?? {};
  if (akte?.istBank === true) {
    return { istBank: true, name: String(akte?.name ?? '').trim(), quelle: 'akte' };
  }
  if (akte?.istBank === false) return { istBank: false, name: '', quelle: 'akte' };

  // 2. Beteiligten-Adressbuch: Rolle Verkäufer mit Bank-Namen.
  for (const b of arr(full?.beteiligte)) {
    if (String(b?.rolle ?? '') !== 'verkaeufer') continue;
    const firma = String(b?.firma ?? '').trim();
    const name = String(b?.name ?? '').trim();
    if (BANK_NAMEN_MUSTER.test(`${firma} ${name}`)) {
      return { istBank: true, name: firma || name, quelle: 'beteiligte' };
    }
  }

  // 3. Freitext-Verdacht.
  if (BANKVERKAUF_FREITEXT_MUSTER.test(String(freitext ?? ''))) {
    return { istBank: true, name: '', quelle: 'freitext' };
  }

  return { istBank: false, name: '', quelle: '' };
}

function pruefeBedingung(sig, b) {
  const v = sig[b.signal];
  if (v === undefined) return false; // unbekanntes Signal → defensiv nicht erfüllt
  switch (b.op) {
    case 'true':
      return v === true;
    case 'false':
      return v === false;
    case 'eq':
      return String(v) === String(b.wert ?? '');
    case 'ne':
      return String(v) !== String(b.wert ?? '');
    case 'in':
      return String(b.wert ?? '')
        .split(',')
        .map((s) => s.trim())
        .includes(String(v));
    case 'gt':
      return num(v) > num(b.wert);
    case 'lt':
      return num(v) < num(b.wert);
    default:
      return false;
  }
}

/**
 * Compliance-Gate (Doppel-Sicherung): faktentreue Regeln immer zulässig;
 * nicht-faktentreue nur, wenn explizit als Bank-Freigabe-Regel markiert.
 * Regeln ohne Bedingungen gelten als nicht einreichbar (kein „gilt für alle").
 */
function istEinreichbareRegel(regel) {
  const zulaessig = regel.faktentreu === true || regel.nurMitBankfreigabe === true;

  return zulaessig && Array.isArray(regel.anwendbarWenn) && regel.anwendbarWenn.length > 0;
}

/** Ermittelt alle anwendbaren Strategie-Vorschläge für einen Fall. */
export function ermittleStrategien(full, regeln = REGELN) {
  const signale = berechneSignale(full);
  const vorschlaege = [];

  for (const regel of regeln) {
    if (!istEinreichbareRegel(regel)) continue;
    const bedingungen = regel.anwendbarWenn;
    const erfuellt = bedingungen.every((b) => pruefeBedingung(signale, b));
    if (!erfuellt) continue;
    vorschlaege.push({
      ...regel,
      ausgeloestDurch: bedingungen,
      autoAnlageEffektiv: regel.autoAnlageGeeignet === true && regel.faktentreu === true
    });
  }

  // Sortierung: Auto-Anlage-fähige zuerst, dann nach Confidence, dann Name.
  const confRang = { hoch: 0, mittel: 1, niedrig: 2 };
  vorschlaege.sort((a, b) => {
    if (a.autoAnlageEffektiv !== b.autoAnlageEffektiv) return a.autoAnlageEffektiv ? -1 : 1;
    const c = (confRang[a.confidence] ?? 3) - (confRang[b.confidence] ?? 3);
    if (c !== 0) return c;

    return a.name.localeCompare(b.name, 'de');
  });

  return {
    signale,
    vorschlaege,
    zaehler: {
      gesamt: vorschlaege.length,
      autoAnlage: vorschlaege.filter((v) => v.autoAnlageEffektiv).length,
      freigabe: vorschlaege.filter((v) => !v.autoAnlageEffektiv).length,
      katalogGesamt: regeln.filter(istEinreichbareRegel).length
    }
  };
}

/**
 * Kompletter Optimierungsideen-Katalog zum Durchlesen (Musterfall-Ansicht):
 * ALLE einreichbaren Regeln, je mit `matcht`-Flag. Sortierung: Kategorie, Name.
 */
export function strategieKatalog(signale, regeln = REGELN) {
  const eintraege = regeln.filter(istEinreichbareRegel).map((regel) => ({
    ...regel,
    matcht: regel.anwendbarWenn.every((b) => pruefeBedingung(signale, b)),
    autoAnlageEffektiv: regel.autoAnlageGeeignet === true && regel.faktentreu === true
  }));
  eintraege.sort(
    (a, b) => a.kategorie.localeCompare(b.kategorie, 'de') || a.name.localeCompare(b.name, 'de')
  );

  return eintraege;
}
