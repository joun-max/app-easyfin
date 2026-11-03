/**
 * ── Bestandsdarlehen → Verträge des Kunden ───────────────────────────────────
 *
 * Martins Auftrag 21.08.2026: „die Darlehensverträge müssen ebenfalls in die
 * Vertragsübersicht des Kunden einzeln aufgenommen werden automatisiert"
 *
 * Quelle sind die Darlehen der Objekt-Zentrale (KundenObjekt.darlehen — seit
 * 21.08. aus Klassik- UND Pro-Erfassung vereint). Ziel ist ein Vertrag der
 * Sparte `baufinanzierung` je Darlehen, mit den Feldern der Detailmaske.
 *
 * DREI SCHUTZREGELN, weil hier in Live-Kundendaten geschrieben wird:
 *  1. **Nie überschreiben.** Bestehende Verträge werden nicht angefasst — der
 *     Lauf legt ausschließlich NEUE an. Was der Vermittler von Hand korrigiert
 *     hat, bleibt.
 *  2. **Dublettenschlüssel.** Ein Darlehen gilt als bekannt, wenn ein Vertrag
 *     mit derselben Darlehensnummer existiert; ohne Nummer entscheidet
 *     Gesellschaft + Objekt + Darlehensbetrag. Lieber einmal zu wenig anlegen
 *     als eine Dublette.
 *  3. **Nichts ohne Substanz.** Ein Darlehen ohne Gläubiger UND ohne Betrag
 *     wird übersprungen — daraus entstünde ein leerer Vertrag.
 *
 * Reine Logik, alias-frei (Assertions laufen mit nacktem `node`).
 */

/** Sparte, unter der Bestandsdarlehen geführt werden. */
export const ZIEL_SPARTE = 'baufinanzierung';

function text(w) {
  return String(w ?? '').trim();
}

function zahl(w) {
  const n = Number(w);

  return Number.isFinite(n) ? n : 0;
}

/** Vergleichsform einer Darlehensnummer (Trenner und Leerzeichen egal). */
export function nummerForm(roh) {
  return text(roh)
    .toLowerCase()
    .replace(/[\s./-]/g, '');
}

/**
 * Dublettenschlüssel eines Darlehens bzw. eines bestehenden Vertrags.
 * Zwei Formen, absichtlich getrennt: die Nummer ist eindeutig, das Tripel aus
 * Gesellschaft, Objekt und Betrag ist nur ein Notbehelf.
 */
export function darlehenSchluessel({ kontonummer, geber, objekt, betrag } = {}) {
  const nr = nummerForm(kontonummer);
  if (nr) return `nr:${nr}`;
  const g = text(geber).toLowerCase();
  const o = text(objekt).toLowerCase();
  const b = Math.round(zahl(betrag));
  if (!g && !b) return '';

  return `merkmale:${g}|${o}|${b}`;
}

/** Schlüssel aller bereits vorhandenen Finanzierungsverträge des Kunden. */
export function bestehendeSchluessel(vertraege) {
  const raus = new Set();
  for (const v of vertraege ?? []) {
    const d = v?.details ?? {};
    const k = darlehenSchluessel({
      kontonummer: d.darlehensnummer,
      geber: d.glaeubiger || v?.gesellschaft,
      objekt: d.objektbezug || v?.objekt,
      betrag: d.darlehensbetrag
    });
    if (k) raus.add(k);
  }

  return raus;
}

/**
 * Ein Darlehen der Objekt-Zentrale in die Vertrags-Nutzlast übersetzen.
 *
 * @param {object} darlehen  Eintrag aus KundenObjekt.darlehen
 * @param {object} objekt    das Kundenobjekt (für Anschrift und Plakette)
 * @returns {object|null}    null, wenn ohne Substanz
 */
export function darlehenAlsVertrag(darlehen, objekt) {
  const geber = text(darlehen?.geber);
  const betrag = zahl(darlehen?.darlehensbetrag);
  const restschuld = zahl(darlehen?.restschuld);
  if (!geber && !betrag && !restschuld) return null;

  const a = objekt?.anschrift ?? {};
  const objektbezug =
    [
      [text(a.strasse), text(a.hausnr)].filter(Boolean).join(' '),
      [text(a.plz), text(a.ort)].filter(Boolean).join(' ')
    ]
      .filter(Boolean)
      .join(', ') || text(objekt?.plakette);

  return {
    vertragstyp: 'fremd',
    sparte: ZIEL_SPARTE,
    gesellschaft: geber,
    nummer: text(darlehen?.kontonummer),
    // Beitrag der Vertragsübersicht = die monatliche Rate.
    beitrag: zahl(darlehen?.rateMonat) || null,
    zahlweise: 'monatlich',
    objekt: objektbezug,
    details: {
      darlehensnummer: text(darlehen?.kontonummer),
      glaeubiger: geber,
      objektbezug,
      darlehensbetrag: betrag || null,
      restschuldAktuell: restschuld || null,
      monatlicheRate: zahl(darlehen?.rateMonat) || null,
      sollzins: zahl(darlehen?.sollzins) || null,
      zinsbindungEnde: text(darlehen?.zinsbindungBis),
      grundschuldbetragDarlehen: zahl(darlehen?.grundschuld) || null,
      grundschuldart: grundschuldartText(darlehen?.sicherungsart),
      // Herkunft mitschreiben: der Vermittler soll sehen, dass der Vertrag aus
      // der Objekt-Zentrale stammt und nicht von Hand erfasst wurde.
      herkunft: 'objekt-zentrale',
      herkunftPlakette: text(objekt?.plakette)
    }
  };
}

/** BUCH_GRUNDSCHULD/BRIEF_GRUNDSCHULD → Maskenwert der Vertragserfassung. */
function grundschuldartText(roh) {
  const t = text(roh).toLowerCase();
  if (t.includes('brief')) return 'Briefgrundschuld';
  if (t.includes('buch')) return 'Buchgrundschuld';

  return '';
}

/**
 * Lauf über alle Objekte: welche Darlehen fehlen als Vertrag?
 *
 * @param {Array} objekte     Kundenobjekte mit `darlehen`
 * @param {Array} vertraege   bestehende Verträge des Kunden
 * @returns {{anzulegen:Array, bekannt:number, ohneSubstanz:number}}
 */
export function fehlendeDarlehensvertraege(objekte, vertraege) {
  const bekanntKeys = bestehendeSchluessel(vertraege);
  const anzulegen = [];
  let bekannt = 0;
  let ohneSubstanz = 0;
  // Auch innerhalb des Laufs sperren: dasselbe Darlehen kann an zwei Objekten
  // hängen (Gesamtgrundschuld) und darf trotzdem nur EINMAL entstehen.
  const gesehen = new Set();

  for (const o of objekte ?? []) {
    for (const d of o?.darlehen ?? []) {
      const nutzlast = darlehenAlsVertrag(d, o);
      if (!nutzlast) {
        ohneSubstanz += 1;
        continue;
      }
      const k = darlehenSchluessel({
        kontonummer: d?.kontonummer,
        geber: d?.geber,
        objekt: nutzlast.objekt,
        betrag: d?.darlehensbetrag
      });
      if (!k) {
        ohneSubstanz += 1;
        continue;
      }
      if (bekanntKeys.has(k) || gesehen.has(k)) {
        bekannt += 1;
        continue;
      }
      gesehen.add(k);
      anzulegen.push({ schluessel: k, plakette: text(o?.plakette), nutzlast });
    }
  }

  return { anzulegen, bekannt, ohneSubstanz };
}
