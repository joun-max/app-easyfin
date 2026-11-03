// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · KI-Kacheln — Regelprüfung und Auswertung.
//
// REINE FUNKTIONEN, KEIN I/O.
//
// Eine KI-Kachel ist eine DEKLARATIVE Regel, kein Code:
//
//   {
//     key: 'ki-vermietet-hohe-rendite',
//     titel: 'Kapitalanleger mit Spielraum',
//     unterschrift: 'Vermietet, niedriger Auslauf — Zweitobjekt ansprechen',
//     bedingungen: [
//       { feld: 'immo.anzahlVermietet', operator: '>=', wert: 1 },
//       { feld: 'kennzahl.beleihungsauslauf', operator: '<', wert: 60 }
//     ],
//     ertrag: { basis: 'kennzahl.freierSpielraumBis80', faktor: 0.01, deckel: 25000 }
//   }
//
// ⚑ ALLE BEDINGUNGEN MÜSSEN GREIFEN (UND-Verknüpfung). Bewusst kein ODER: eine
//   Kachel soll eine Geschäftsoption beschreiben, nicht mehrere. Für ein ODER
//   schlägt die KI zwei Kacheln vor — das ist auch für den Berater lesbarer.
//
// ⚑ FEHLENDE WERTE ERFÜLLEN NIE EINE BEDINGUNG. Ist die Kennzahl null (nicht
//   gepflegt), gilt die Bedingung als NICHT erfüllt — auch bei `!=` und `<`.
//   Sonst würde jede Regel „Sollzins < 2 %" auf dem gesamten ungepflegten
//   Altbestand feuern und eine Kachel mit 800 erfundenen Treffern erzeugen.
//
// ⚑ GRENZEN GEGEN AUSREISSER. Die Ertragsformel ist ein Faktor auf eine
//   Kennzahl, gedeckelt. Faktor und Deckel sind hart begrenzt (siehe
//   GRENZEN) — eine KI-Regel kann damit keine Fantasiesumme in den
//   Ertragskopf des Dashboards schreiben.
// ─────────────────────────────────────────────────────────────────────────────
import { feldDefinition, kennzahlenAusFall } from './kiKachelFelder.js';

/** Operatoren je Feldart. Was hier nicht steht, gibt es nicht. */
export const OPERATOREN = {
  zahl: ['>', '>=', '<', '<=', '==', '!=', 'zwischen'],
  text: ['==', '!=', 'enthaelt', 'nichtLeer'],
  wahrheit: ['istWahr', 'istFalsch']
};

/**
 * Harte Grenzen für alles, was aus einer KI-Antwort in die Anzeige gelangt.
 * Sie sind der Grund, warum ein unsinniger Vorschlag höchstens nutzlos, aber
 * nie schädlich ist.
 */
export const GRENZEN = {
  bedingungenMin: 1,
  bedingungenMax: 4,
  titelMax: 48,
  unterschriftMax: 90,
  begruendungMax: 400,
  faktorMax: 0.05, // 5 % der Bezugsgröße — mehr ist keine Vermittlerprovision
  pauschaleMax: 5000, // EUR je Treffer
  deckelMax: 50000 // EUR je Treffer
};

/** Kennzeichen, das JEDE KI-Kachel trägt (Martins Auflage: Hinweis auf AI). */
export const KI_HINWEIS = 'Diese Geschäftsoption wurde automatisch per KI erkannt.';

/** Präfix aller KI-Schlüssel — hält sie sichtbar vom festen Katalog getrennt. */
export const KI_PRAEFIX = 'ki-';

/** Zahl aus beliebigem Wert; null statt NaN. */
function zahl(wert) {
  if (wert === null || wert === undefined || wert === '') return null;
  const n = Number(wert);

  return Number.isFinite(n) ? n : null;
}

/**
 * Schlüssel aus einem Titel bilden: kleingeschrieben, nur a–z/0–9/Bindestrich,
 * immer mit KI_PRAEFIX. Umlaute werden umgeschrieben statt entfernt, sonst
 * würde aus „Vermögen" der Schlüssel `ki-vermgen`.
 */
export function kiSchluessel(titel) {
  const rein = String(titel ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  return `${KI_PRAEFIX}${rein || 'kachel'}`;
}

/** Ist das ein KI-Kachelschlüssel? */
export function istKiSchluessel(key) {
  return String(key ?? '').startsWith(KI_PRAEFIX);
}

/**
 * Eine einzelne Bedingung gegen die Kennzahlen eines Vorgangs prüfen.
 *
 * @param {{feld:string, operator:string, wert:*, bis:*}} bedingung
 * @param {Record<string, *>} kennzahlen
 * @returns {boolean}
 */
export function bedingungTrifft(bedingung, kennzahlen) {
  const def = feldDefinition(bedingung?.feld);
  if (!def) return false;

  const ist = kennzahlen?.[def.feld];
  const op = String(bedingung?.operator ?? '');
  if (!(OPERATOREN[def.art] ?? []).includes(op)) return false;

  if (def.art === 'wahrheit') {
    if (typeof ist !== 'boolean') return false;

    return op === 'istWahr' ? ist === true : ist === false;
  }

  if (def.art === 'text') {
    // Ein leeres Feld ist „nicht gepflegt" — es erfüllt auch kein `!=`.
    const s = String(ist ?? '').toLowerCase();
    if (!s) return false;
    const soll = String(bedingung?.wert ?? '').toLowerCase();
    if (op === 'nichtLeer') return true;
    if (!soll) return false;
    if (op === '==') return s === soll;
    if (op === '!=') return s !== soll;

    return s.includes(soll);
  }

  // Zahl — fehlende Werte erfüllen NIE (siehe Kopfkommentar).
  const wert = zahl(ist);
  if (wert === null) return false;
  const soll = zahl(bedingung?.wert);
  if (soll === null) return false;

  if (op === '>') return wert > soll;
  if (op === '>=') return wert >= soll;
  if (op === '<') return wert < soll;
  if (op === '<=') return wert <= soll;
  if (op === '==') return wert === soll;
  if (op === '!=') return wert !== soll;

  // 'zwischen' — beide Grenzen einschließlich; ohne obere Grenze kein Treffer.
  const bis = zahl(bedingung?.bis);

  return bis === null ? false : wert >= soll && wert <= bis;
}

/** Trifft die ganze Regel auf diesen Vorgang zu? (UND über alle Bedingungen) */
export function regelTrifft(regel, kennzahlen) {
  const liste = Array.isArray(regel?.bedingungen) ? regel.bedingungen : [];
  if (!liste.length) return false;

  return liste.every((b) => bedingungTrifft(b, kennzahlen));
}

/**
 * Ertrag eines Treffers nach der Formel der Regel.
 *
 * Ohne brauchbare Bezugsgröße bleibt es bei der Pauschale; ohne beides ist der
 * Ertrag 0 — GERECHNET, nicht offen: die Formel existiert ja, sie ergibt für
 * diesen Fall nur nichts.
 */
export function ertragFuerTreffer(regel, kennzahlen) {
  const formel = regel?.ertrag ?? {};
  const pauschale = Math.max(0, Math.min(GRENZEN.pauschaleMax, zahl(formel.pauschale) ?? 0));
  const faktor = Math.max(0, Math.min(GRENZEN.faktorMax, zahl(formel.faktor) ?? 0));
  const deckel = Math.max(0, Math.min(GRENZEN.deckelMax, zahl(formel.deckel) ?? GRENZEN.deckelMax));

  const basisWert = formel.basis ? zahl(kennzahlen?.[String(formel.basis)]) : null;
  // Negative Bezugsgrößen (z. B. ein überschrittener Beleihungsauslauf) ergeben
  // keinen negativen Ertrag — sie ergeben keinen.
  const ausBasis = basisWert !== null && basisWert > 0 ? basisWert * faktor : 0;

  return Math.round(Math.max(0, Math.min(deckel, ausBasis + pauschale)));
}

/**
 * Eine KI-Regel über den Bestand auswerten.
 *
 * @param {object} regel
 * @param {Array<object>} faelle Voll-Aggregate
 * @param {Date} [jetzt]
 * @returns {{anzahl:number, ertrag:number, treffer:Array<object>}}
 */
export function werteRegelAus(regel, faelle, jetzt = new Date()) {
  const treffer = [];
  let ertrag = 0;

  for (const fall of Array.isArray(faelle) ? faelle : []) {
    let kennzahlen;
    try {
      kennzahlen = kennzahlenAusFall(fall, jetzt);
    } catch {
      // Ein kaputter Einzelfall darf eine Kachel nicht leeren.
      continue;
    }
    if (!regelTrifft(regel, kennzahlen)) continue;

    const einzel = ertragFuerTreffer(regel, kennzahlen);
    ertrag += einzel;
    treffer.push({
      caseId: String(fall?._id ?? ''),
      vorgangsnummer: String(fall?.vorgangsnummer ?? ''),
      kunde: kundenName(fall),
      ertrag: einzel
    });
  }

  return {
    anzahl: treffer.length,
    ertrag,
    // Absteigend nach Ertrag: die Kachel zeigt die drei stärksten Beispiele.
    treffer: treffer.sort((a, b) => b.ertrag - a.ertrag)
  };
}

/** Anzeigename eines Vorgangs (Nachnamen der Antragsteller, sonst Fallname). */
function kundenName(fall) {
  const ast = Array.isArray(fall?.antragsteller) ? fall.antragsteller : [];
  const namen = ast.map((a) => String(a?.nachname ?? '').trim()).filter(Boolean);

  return namen.length ? namen.join(' & ') : String(fall?.name ?? '');
}

/**
 * Einen KI-Vorschlag prüfen und in die gespeicherte Form bringen.
 *
 * Gibt IMMER eine Begründung zurück, wenn abgelehnt wird — die Läufe werden
 * protokolliert, und „Vorschlag verworfen" ohne Grund wäre nicht nachvollziehbar.
 *
 * @param {object} roh Vorschlag aus der KI-Antwort
 * @param {{vorhandeneKeys?:Array<string>}} [opt]
 * @returns {{ok:true, regel:object} | {ok:false, grund:string}}
 */
export function pruefeVorschlag(roh, opt = {}) {
  const titel = String(roh?.titel ?? '').trim();
  if (!titel) return { ok: false, grund: 'Kein Titel' };
  if (titel.length > GRENZEN.titelMax) {
    return { ok: false, grund: `Titel länger als ${GRENZEN.titelMax} Zeichen` };
  }

  const bedingungenRoh = Array.isArray(roh?.bedingungen) ? roh.bedingungen : [];
  if (bedingungenRoh.length < GRENZEN.bedingungenMin) {
    return { ok: false, grund: 'Keine Bedingung angegeben' };
  }
  if (bedingungenRoh.length > GRENZEN.bedingungenMax) {
    return { ok: false, grund: `Mehr als ${GRENZEN.bedingungenMax} Bedingungen` };
  }

  const bedingungen = [];
  for (const b of bedingungenRoh) {
    const def = feldDefinition(b?.feld);
    if (!def) return { ok: false, grund: `Unbekanntes Feld: ${String(b?.feld ?? '—')}` };
    const op = String(b?.operator ?? '');
    if (!(OPERATOREN[def.art] ?? []).includes(op)) {
      return { ok: false, grund: `Operator „${op}" ist für ${def.feld} nicht erlaubt` };
    }
    if (def.art === 'zahl' && zahl(b?.wert) === null) {
      return { ok: false, grund: `Vergleichswert für ${def.feld} ist keine Zahl` };
    }
    if (op === 'zwischen' && zahl(b?.bis) === null) {
      return { ok: false, grund: `„zwischen" ohne obere Grenze bei ${def.feld}` };
    }

    bedingungen.push({
      feld: def.feld,
      operator: op,
      // Wahrheits-Operatoren tragen keinen Vergleichswert.
      ...(def.art === 'wahrheit' || op === 'nichtLeer'
        ? {}
        : { wert: def.art === 'zahl' ? zahl(b.wert) : String(b.wert ?? '') }),
      ...(op === 'zwischen' ? { bis: zahl(b.bis) } : {})
    });
  }

  // Ertragsformel — Bezugsgröße muss im Lexikon stehen, sonst nur Pauschale.
  //
  // Im ersten Echtlauf (17.08.2026) beschrieb das Modell einen reinen
  // Pauschalertrag mit `basis: "pauschale"` statt mit leerem Feld — fachlich
  // richtig gemeint, formal daneben, und ein sonst guter Vorschlag flog raus.
  // Solche Platzhalter werden deshalb als „keine Bezugsgröße" gelesen statt als
  // Fehler. Ein erfundener FELDNAME bleibt ein Fehler: sonst rutschte eine
  // Regel durch, die auf Daten rechnet, die es nicht gibt.
  const PAUSCHAL_WOERTER = ['pauschal', 'pauschale', 'keine', 'none', '-'];
  const basisRoh = String(roh?.ertrag?.basis ?? '').trim();
  const basisIstPauschal = PAUSCHAL_WOERTER.includes(basisRoh.toLowerCase());
  const basis = !basisIstPauschal && basisRoh && feldDefinition(basisRoh) ? basisRoh : '';
  if (basisRoh && !basisIstPauschal && !basis) {
    return { ok: false, grund: `Unbekannte Ertrags-Bezugsgröße: ${basisRoh}` };
  }
  const faktor = Math.max(0, Math.min(GRENZEN.faktorMax, zahl(roh?.ertrag?.faktor) ?? 0));
  const pauschale = Math.max(0, Math.min(GRENZEN.pauschaleMax, zahl(roh?.ertrag?.pauschale) ?? 0));
  if (!basis && !pauschale) {
    return { ok: false, grund: 'Ertragsformel ohne Bezugsgröße und ohne Pauschale' };
  }

  const key = kiSchluessel(titel);
  if ((opt.vorhandeneKeys ?? []).includes(key)) {
    return { ok: false, grund: 'Kachel mit diesem Schlüssel existiert bereits' };
  }

  return {
    ok: true,
    regel: {
      key,
      titel,
      unterschrift: String(roh?.unterschrift ?? '')
        .trim()
        .slice(0, GRENZEN.unterschriftMax),
      begruendung: String(roh?.begruendung ?? '')
        .trim()
        .slice(0, GRENZEN.begruendungMax),
      zeichen: String(roh?.zeichen ?? '✨').slice(0, 4),
      bedingungen,
      ertrag: {
        basis,
        faktor,
        pauschale,
        deckel: Math.max(
          0,
          Math.min(GRENZEN.deckelMax, zahl(roh?.ertrag?.deckel) ?? GRENZEN.deckelMax)
        )
      }
    }
  };
}

/**
 * Zwei Regeln als fachlich gleich erkennen — gegen Vorschläge, die dieselbe
 * Chance unter neuem Namen liefern.
 *
 * Verglichen wird die MENGE der Bedingungen (Feld + Operator), nicht deren
 * Reihenfolge und nicht die Vergleichswerte: „Auslauf < 60" und „Auslauf < 62"
 * sind für einen Berater dieselbe Kachel.
 */
export function gleicheRegel(a, b) {
  const schluessel = (r) =>
    (Array.isArray(r?.bedingungen) ? r.bedingungen : [])
      .map((x) => `${x?.feld}|${x?.operator}`)
      .sort()
      .join(';');

  const sa = schluessel(a);

  return Boolean(sa) && sa === schluessel(b);
}
