// ─────────────────────────────────────────────────────────────────────────────
// Firmen-Vermögensbilanz je Beteiligung (REIN, ohne React/Netz).
//
// Martin 01.10.2026: Jede Firma im Block „Firmenbeteiligungen" der Pro-Akte
// bekommt eine aufklappbare Vermögensbilanz, aus der sich der Firmenwert
// sichtbar ableitet. Grundlage ist der SERVERSEITIG gespeicherte Stand
// workflowState.easybiz.firmenwertStand (src/server/easybiz/firmenwertStand.js)
// — hier wird nichts neu bewertet, nur die Herleitung in Zeilen zerlegt.
//
// Inhalt:
//   • findeEasybizVorgang   Beteiligung ↔ EasyBiz-Vorgang über HR-Nummer/Name
//   • herleitungAusStand    Herleitungszeilen (NAV/Substanzwert/andere Methode)
//   • uebernahmeWerte       Werte für „Wert übernehmen" (nur auf Klick)
//   • abweichungAkteStand   Abweichung Akte ↔ EasyBiz-Stand
//   • fahrzeugeDerFirma     Betriebsfahrzeuge (alsVermoegen:false) je Firma
//
// Relative Importe MIT Endung, damit die Assertions ohne Bundler laufen.
// ─────────────────────────────────────────────────────────────────────────────
import { hrSchluessel } from '../../../../server/easybiz/firmenwertStand.js';
import { namensSchluessel } from '../../../../moduleNativ/easybiz/fynbizImport.js';
import { parseDeZahl } from '../../../../utils/zahlFormat.js';

/** Toleranz für „Akte und EasyBiz stimmen überein" (Rundung auf Cent/Euro). */
export const ABWEICHUNG_TOLERANZ = 0.5;

/** Klartext der Look-through-Gründe aus firmenwertStand.tochterBeitraege. */
export const GRUND_TEXT = {
  zyklus: 'Beteiligungskreis — zählt mit 0, sonst doppelt',
  tiefe: 'Holdingkette zu tief — abgeschnitten',
  ohne_anteil: 'ohne Anteil — kein Beitrag',
  ohne_firmenwert: 'noch kein Firmenwert ermittelt — Beitrag 0'
};

const text = (w) => String(w ?? '').trim();
const istZahl = (w) => w !== null && w !== undefined && w !== '' && Number.isFinite(Number(w));
const betrag = (w) => (istZahl(w) ? Number(w) : 0);

/** Anteil in Prozent aus dem Textfeld der Beteiligung („50", „50,5", „50 %"). */
export function anteilProzent(roh) {
  const n = parseDeZahl(roh);

  return n === '' ? null : n;
}

// ── Verknüpfung Beteiligung ↔ EasyBiz-Vorgang ──────────────────────────────

/** Stabiler Schlüssel einer Position (Id, sonst Index — Altbestand ohne Id). */
export function positionsSchluessel(position, index) {
  return text(position?.id) || `idx-${index}`;
}

/**
 * Index der Position, in die eine (asynchron gefundene) Verknüpfung geschrieben
 * werden darf — im AKTUELLEN Array, damit ein zwischenzeitliches Löschen oder
 * Umsortieren nicht die falsche Zeile trifft. -1 = nicht schreiben: Position
 * weg, Firma geändert oder easybizFallId inzwischen gesetzt (nie überschreiben).
 */
export function zielIndexFuerVerknuepfung(liste, schluessel, firma) {
  const arr = Array.isArray(liste) ? liste : [];
  const index = arr.findIndex((b, i) => positionsSchluessel(b, i) === schluessel);
  if (index < 0) return -1;
  const b = arr[index];
  if (text(b?.firma) !== text(firma) || text(b?.easybizFallId)) return -1;

  return index;
}

/** Muss die Position noch verknüpft werden? (Firma da, easybizFallId leer) */
export function verknuepfungNoetig(position) {
  return Boolean(text(position?.firma)) && !text(position?.easybizFallId);
}

/**
 * Suchbegriff für GET /api/easybiz/daten/cases?q= (Teiltreffer, Groß/klein egal
 * — regexAus). Die Route sucht nur in Vorgangsname/-nummer/Adresse/Bearbeiter,
 * deshalb das längste Namenswort OHNE Rechtsform: „FS Vermögensverwaltung
 * GmbH" → „Vermögensverwaltung". Gematcht wird danach lokal (HR/Name).
 */
export function suchbegriffFuerFirma(firma) {
  const woerter = text(firma)
    .split(/[\s,&/()]+/)
    .map((w) => w.replace(/[.]+$/, ''))
    .filter((w) => w.length >= 3 && namensSchluessel(w));
  if (!woerter.length) return text(firma);

  return woerter.reduce((a, b) => (b.length > a.length ? b : a));
}

/**
 * EasyBiz-Vorgang (Zeile aus GET cases bzw. GET cases/<id>) → Vergleichskandidat.
 * Namen: Vorgangsname, Registername, Name im gespeicherten Stand.
 */
export function kandidatAusVorgang(vorgang) {
  const stand = vorgang?.workflowState?.easybiz?.firmenwertStand ?? vorgang?.bizDaten?.firmenwertStand;
  const namen = [vorgang?.firmaRegister?.name, stand?.name, vorgang?.name].map(text).filter(Boolean);

  return {
    caseId: text(vorgang?._id ?? vorgang?.caseId),
    name: namen[0] ?? '',
    namen,
    hrNr: text(vorgang?.firmaRegister?.hrNummer),
    vorgangsnummer: text(vorgang?.vorgangsnummer),
    stand: stand ?? null
  };
}

/**
 * Beteiligung einem EasyBiz-Vorgang zuordnen.
 *   1. HR-Nummer (hrSchluessel) — stärkster Schlüssel
 *   2. sonst normalisierter Firmenname (namensSchluessel); ein Kandidat mit
 *      ANDERER HR-Nummer scheidet dabei aus
 * Mehrere verschiedene Vorgänge → 'mehrdeutig' (nichts setzen).
 *
 * @returns {{ status: 'eindeutig'|'mehrdeutig'|'keiner'|'ohneSchluessel',
 *             caseId: string|null, ueber: 'hr'|'name'|null, treffer: object[] }}
 */
export function findeEasybizVorgang(position, kandidaten) {
  const hr = hrSchluessel(position?.hrNr);
  const nm = namensSchluessel(position?.firma);
  if (!hr && !nm) return { status: 'ohneSchluessel', caseId: null, ueber: null, treffer: [] };
  const liste = (Array.isArray(kandidaten) ? kandidaten : []).filter((k) => text(k?.caseId));
  const eindeutigNachId = (treffer) => [...new Map(treffer.map((k) => [k.caseId, k])).values()];
  const ergebnis = (treffer, ueber) => {
    const einzeln = eindeutigNachId(treffer);
    if (einzeln.length === 1) {
      return { status: 'eindeutig', caseId: einzeln[0].caseId, ueber, treffer: einzeln };
    }

    return { status: 'mehrdeutig', caseId: null, ueber, treffer: einzeln };
  };

  if (hr) {
    const perHr = liste.filter((k) => hrSchluessel(k.hrNr) === hr);
    if (perHr.length) return ergebnis(perHr, 'hr');
  }
  if (nm) {
    const perName = liste.filter(
      (k) =>
        (k.namen ?? [k.name]).some((n) => namensSchluessel(n) === nm) &&
        // Widersprechende HR-Nummern schließen den Namenstreffer aus.
        !(hr && hrSchluessel(k.hrNr) && hrSchluessel(k.hrNr) !== hr)
    );
    if (perName.length) return ergebnis(perName, 'name');
  }

  return { status: 'keiner', caseId: null, ueber: null, treffer: [] };
}

// ── Herleitung aus dem Firmenwert-Stand ────────────────────────────────────

/** Firmenwert einer Tochter aus Beitrag und Quote (Beitrag = Wert × Quote). */
function tochterFirmenwert(t) {
  const anteil = betrag(t?.anteil);
  if (!t?.gezaehlt || anteil <= 0) return null;

  return (betrag(t.wert) * 100) / anteil;
}

/**
 * Herleitungszeilen des Firmenwerts.
 *
 * art 'nav'       Substanzwert mit Look-through:
 *                 Bilanzsumme Aktiva − Beteiligungsbuchwert + Σ Töchter
 *                 = wirksame Aktiva − Verbindlichkeiten = Firmen-Gesamtwert
 * art 'substanz'  Substanzwert ohne Look-through: Aktiva − Passiva
 * art 'methode'   andere Methode: eine Zeile Methode + Wert
 * art 'ohne'      kein Stand bzw. kein Firmenwert (Pflichtangabe fehlt)
 *
 * Zeile: { key, label, betrag, zeichen: ''|'+'|'−'|'=', typ, grau?, grund?,
 *          caseId?, anteil?, firmenwert? } — typ 'posten'|'tochter'|'zwischen'|
 *          'ergebnis'|'nachrichtlich'.
 *
 * Die Bilanzsumme Aktiva steht nicht im Stand; sie folgt eindeutig aus
 * aktivaEff = aktiva − buchwert + Σ Beiträge (firmenwertStand.js Z. 299).
 * Die Gesellschafterforderung ist laut Stand BEREITS aus den Aktiva
 * herausgerechnet — sie erscheint nachrichtlich, ohne zweiten Abzug.
 * `stimmig` prüft: max(0, wirksame Aktiva − Verbindlichkeiten) = gesamt.
 */
export function herleitungAusStand(stand) {
  const leer = { art: 'ohne', zeilen: [], gesamt: null, stimmig: true, methode: null };
  if (!stand || typeof stand !== 'object') return leer;
  const gesamt = istZahl(stand.gesamt) ? Number(stand.gesamt) : null;
  const methode = text(stand.methode) || null;
  if (gesamt === null) return { ...leer, methode };

  const nav = methode === 'NAV';
  const substanz = nav || Number(stand.methodeIdx) === 2;
  if (!substanz) {
    return {
      art: 'methode',
      methode,
      gesamt,
      stimmig: true,
      zeilen: [
        {
          key: 'methode',
          label: `Firmenwert nach ${methode ?? 'Bewertung'}`,
          betrag: gesamt,
          zeichen: '=',
          typ: 'ergebnis'
        }
      ]
    };
  }

  const aktivaEff = betrag(stand.aktivaEff);
  const passiva = betrag(stand.passiva);
  const zeilen = [];

  if (nav) {
    const toechter = Array.isArray(stand.lookThrough) ? stand.lookThrough : [];
    const buchwert = betrag(stand.beteiligungsBuchwert);
    const summeBeitraege = toechter.reduce((s, t) => s + (t?.gezaehlt ? betrag(t.wert) : 0), 0);
    const bilanzAktiva = aktivaEff + buchwert - summeBeitraege;
    zeilen.push({ key: 'aktiva', label: 'Bilanzsumme Aktiva', betrag: bilanzAktiva, zeichen: '', typ: 'posten' });
    zeilen.push({
      key: 'buchwert',
      label: 'Beteiligungsbuchwert (ersetzt durch Look-through)',
      betrag: buchwert,
      zeichen: '−',
      typ: 'posten'
    });
    toechter.forEach((t, i) => {
      const anteil = betrag(t?.anteil);
      zeilen.push({
        key: `tochter-${t?.caseId || t?.externeKundeId || i}`,
        label: text(t?.name) || 'Tochter',
        betrag: t?.gezaehlt ? betrag(t.wert) : 0,
        zeichen: '+',
        typ: 'tochter',
        grau: !t?.gezaehlt,
        grund: t?.gezaehlt ? null : (GRUND_TEXT[t?.grund] ?? (text(t?.grund) || 'nicht gezählt')),
        caseId: text(t?.caseId) || null,
        anteil,
        firmenwert: tochterFirmenwert(t)
      });
    });
    zeilen.push({ key: 'aktivaEff', label: 'Wirksame Aktiva', betrag: aktivaEff, zeichen: '=', typ: 'zwischen' });
  } else {
    zeilen.push({ key: 'aktiva', label: 'Bilanzsumme Aktiva', betrag: aktivaEff, zeichen: '', typ: 'posten' });
  }

  zeilen.push({ key: 'passiva', label: 'Verbindlichkeiten', betrag: passiva, zeichen: '−', typ: 'posten' });
  const forderung = stand.gesellschafterForderungAbgezogen;
  if (istZahl(forderung) && Number(forderung) > 0) {
    zeilen.push({
      key: 'forderung',
      label: 'Gesellschafterforderung — bereits aus den Aktiva herausgerechnet',
      betrag: Number(forderung),
      zeichen: '',
      typ: 'nachrichtlich',
      grau: true
    });
  }
  const roh = aktivaEff - passiva;
  zeilen.push({ key: 'gesamt', label: 'Firmen-Gesamtwert', betrag: gesamt, zeichen: '=', typ: 'ergebnis' });

  return {
    art: nav ? 'nav' : 'substanz',
    methode: nav ? 'NAV (Substanzwert mit Look-through)' : 'Substanzwert',
    gesamt,
    zeilen,
    negativBegrenzt: roh < 0,
    stimmig: Math.abs(Math.max(0, roh) - gesamt) < 0.01
  };
}

/** Hinweise des Stands nach Gewicht: vorläufig/warnung zuerst, info danach. */
export function standHinweise(stand) {
  const alle = Array.isArray(stand?.hinweise) ? stand.hinweise : [];
  const rang = { vorlaeufig: 0, warnung: 1, info: 2 };

  return [...alle]
    .filter((h) => text(h?.text))
    .sort((a, b) => (rang[a?.stufe] ?? 3) - (rang[b?.stufe] ?? 3));
}

// ── Übernahme und Abweichung ───────────────────────────────────────────────

/**
 * Werte für „Wert übernehmen": gesamtwert = stand.gesamt; anteilswert =
 * gesamt × anteil / 100, wenn ein Anteil erfasst ist. Bei einer mittelbar
 * gehaltenen Firma (gehaltenUeber) bleibt der Anteilswert unberührt — ihr Wert
 * steckt schon in der Mutter (felderAnalyse.beteiligungFelder, Tipp).
 * null = nichts zu übernehmen.
 */
export function uebernahmeWerte(position, stand) {
  if (!stand || !istZahl(stand.gesamt)) return null;
  const gesamt = Number(stand.gesamt);
  const werte = { gesamtwert: gesamt };
  const anteil = anteilProzent(position?.anteil);
  if (anteil !== null && !text(position?.gehaltenUeber)) {
    werte.anteilswert = (gesamt * anteil) / 100;
  }

  return werte;
}

/**
 * Abweichung Akte ↔ EasyBiz-Stand je Feld der Übernahme.
 * → { abweichend, felder: [{ feld, akte, easybiz, differenz, abweichend }] }
 */
export function abweichungAkteStand(position, stand) {
  const werte = uebernahmeWerte(position, stand);
  if (!werte) return { abweichend: false, felder: [] };
  const felder = Object.entries(werte).map(([feld, easybiz]) => {
    const roh = position?.[feld];
    const akte = istZahl(roh) ? Number(roh) : null;
    const differenz = akte === null ? null : akte - easybiz;

    return {
      feld,
      akte,
      easybiz,
      differenz,
      abweichend: akte === null ? easybiz !== 0 : Math.abs(differenz) >= ABWEICHUNG_TOLERANZ
    };
  });

  return { abweichend: felder.some((f) => f.abweichend), felder };
}

// ── Betriebsvermögen: Fahrzeuge je Firma ───────────────────────────────────

/** Auswahl „gehört zu Firma" im Fahrzeugblock: alle Beteiligungen mit Id + Firma. */
export function firmenOptionen(beteiligungen) {
  return (Array.isArray(beteiligungen) ? beteiligungen : [])
    .filter((b) => text(b?.id) && text(b?.firma))
    .map((b) => ({ wert: String(b.id), label: text(b.firma) }));
}

/**
 * Fahrzeuge, die Betriebsvermögen dieser Beteiligung sind (alsVermoegen:false
 * UND gehoertZuFirma = Positions-Id). Nachrichtlich — ihr Wert steckt bereits
 * im Substanzwert der Firma; die Personenbilanz rechnet sie ohnehin nicht.
 */
export function fahrzeugeDerFirma(fahrzeuge, positionId) {
  const id = text(positionId);
  if (!id) return { liste: [], summe: 0 };
  const liste = (Array.isArray(fahrzeuge) ? fahrzeuge : [])
    .filter((f) => f?.alsVermoegen === false && text(f?.gehoertZuFirma) === id)
    .map((f, i) => ({
      id: text(f?.id) || `fz-${i}`,
      bezeichnung:
        [f?.marke, f?.modell].map(text).filter(Boolean).join(' ') || text(f?.kennzeichen) || 'Fahrzeug',
      kennzeichen: text(f?.kennzeichen),
      marktwert: betrag(f?.marktwert)
    }));

  return { liste, summe: liste.reduce((s, f) => s + f.marktwert, 0) };
}
