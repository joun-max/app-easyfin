// ─────────────────────────────────────────────────────────────────────────────
// Versicherungsbeiträge → Ausgabenzeilen der Sparkassen-Selbstauskunft.
//
// AUFTRAG (Martin, 28.08.2026, wörtlich): „Versicherungsbeiträge sind nicht
// importiert, obwohl sie in blaudirekt alle erfasst sind. diese müssen
// syncronisiert werden in den fall dann hier eingepflegt werden."
//
// ── WO DIE LÜCKE WIRKLICH WAR ───────────────────────────────────────────────
// Der Bestand kommt längst in den Fall: der Dialog „Aus Verträgen übernehmen"
// (bilanz-vollausbau/VertraegeUebernahmeDialog.jsx) holt die AMEISE-Policen
// über KundeBruecke → `vertrags` und schreibt sie nach
// `proAnalyse.ausgaben.sonstigeVersicherungen`; die Zahlweise rechnet dabei
// vertragMeta.monatsbeitrag() auf den Monat um. NICHT übernommen hat das die
// SELBSTAUSKUNFT: sie las von den Ausgaben nur Lebenshaltung, Miete, Unterhalt
// und die Kreditraten. Kranken-, Sach-, Haftpflicht-, Unfall-, Rechtsschutz-
// und Kfz-Beiträge fielen deshalb aus dem Vordruck, obwohl der Vordruck für
// genau sie sieben eigene Zeilen hat.
//
// Dieses Modul schließt allein diese Lücke: es bildet die BESTEHENDEN
// Bilanzgrößen auf die Vordruckzeilen ab. Es gibt keine zweite Erfassung und
// keinen zweiten Importweg — die Bilanz bleibt die einzige Wahrheit.
//
// ── DOPPELZÄHLUNG ───────────────────────────────────────────────────────────
// Die Aufteilung stammt unverändert aus vertragAusgabenMapping.js: dort ist
// festgelegt, dass Leben & Vorsorge über `lvVertraege`, die Krankenvoll-
// versicherung über `pkvBeitrag`, Energie über `energieVertraege` und jede
// Finanzierung über die Darlehensraten zählt. Wer hier eine Zeile ergänzt, muss
// dort nachsehen — sonst steht derselbe Beitrag zweimal im Vordruck.
//
// Reine Datenschicht, JSX-frei: läuft auch in API-Routen und Assertions.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Zeilen der Ausgabenseite, die der Vordruck für Versicherungen kennt.
 * Die Werte sind die PMSDATA-Feldpräfixe (AUSGABEN_<…>1/2/3).
 */
export const ZEILEN = {
  PKV: 'AUSGABEN_PKV',
  BU: 'AUSGABEN_BUVERSICHERUNG',
  RIESTER: 'AUSGABEN_RIESTER',
  LV: 'AUSGABEN_LV',
  VERSICHERUNGEN: 'AUSGABEN_VERSICHERUNGEN',
  KFZ: 'AUSGABEN_KFZ'
};

/**
 * Die sieben Sparten der „Anderen Versicherungsausgaben"
 * (felderBilanzVoll.VERSICHERUNG_AUSGABE_FELDER) → Vordruckzeile.
 * Alles außer Kfz fällt in die Sammelzeile „Versicherungen", die der Vordruck
 * mit den Ankreuzarten Leben / Sach / Kranken (private) näher bezeichnet.
 */
const ZEILE_JE_AUSGABESPARTE = {
  haftpflicht: ZEILEN.VERSICHERUNGEN,
  hausrat: ZEILEN.VERSICHERUNGEN,
  wohngebaeude: ZEILEN.VERSICHERUNGEN,
  rechtsschutz: ZEILEN.VERSICHERUNGEN,
  unfall: ZEILEN.VERSICHERUNGEN,
  sonstig: ZEILEN.VERSICHERUNGEN,
  kfz: ZEILEN.KFZ
};

/**
 * Ankreuzart der Sammelzeile je Ausgabensparte.
 * `sonstig` sammelt laut vertragAusgabenMapping unter anderem Krankenzusatz,
 * bKV und Praxistagegeld — deshalb „Kranken (private)". Unfall und die
 * Sachsparten sind „Sach"; „Leben" kommt in dieser Zeile nicht vor, weil
 * Leben & Vorsorge über die eigene LV-Zeile läuft.
 */
const ART_JE_AUSGABESPARTE = {
  haftpflicht: 'SACH',
  hausrat: 'SACH',
  wohngebaeude: 'SACH',
  rechtsschutz: 'SACH',
  unfall: 'SACH',
  sonstig: 'KRANKEN'
};

/**
 * Produktarten der Lebens-/Rentenversicherungen (felderAnalyse.LV_FELDER.art)
 * mit EIGENER Vordruckzeile. Alles Übrige (klv, flv, prv, ruerup, bav, risiko)
 * fällt in die Zeile „Lebens-/Rentenversicherung".
 */
const LV_ZEILE_JE_ART = {
  riester: ZEILEN.RIESTER,
  bu: ZEILEN.BU
};

const zahl = (v) => {
  const n = Number(v);

  return Number.isFinite(n) ? n : 0;
};

const txt = (v) => String(v ?? '').trim();

/**
 * Spalte des Vordrucks: 1 = Antragsteller, 2 = Mitantragsteller,
 * 3 = Gemeinschaft. Quelle ist das Katalogfeld `inhaber` (at1/at2/beide), das
 * an den LV-Verträgen steht. Die „Anderen Versicherungsausgaben" führen kein
 * solches Feld — sie landen deshalb in der Gemeinschaftsspalte, statt einem der
 * beiden Antragsteller eine Zuordnung zu unterstellen, die nicht erfasst wurde.
 */
export function spalteFuer(position, at2Vorhanden) {
  const inhaber = txt(position?.inhaber).toLowerCase();
  if (inhaber === 'at1') return 1;
  if (inhaber === 'at2') return at2Vorhanden ? 2 : 1;

  return 3;
}

/** Vordruckzeile einer „Anderen Versicherungsausgabe" (null = keine). */
export const zeileFuerAusgabe = (position) => ZEILE_JE_AUSGABESPARTE[txt(position?.sparte)] ?? null;

/** Vordruckzeile eines LV-/RV-Vertrags. */
export const zeileFuerLv = (vertrag) => LV_ZEILE_JE_ART[txt(vertrag?.art)] ?? ZEILEN.LV;

/**
 * Ausgabenfelder und Sichtbarkeitskennzeichen der Versicherungszeilen.
 *
 * @param {object} quellen  { sonstigeVersicherungen, pkvBeitrag, lvVertraege }
 * @param {boolean} at2Vorhanden
 * @returns {{werte: object, kennzeichen: object, summeMonat: number, anzahl: number}}
 */
export function versicherungsAusgaben(quellen, at2Vorhanden = false) {
  const eimer = {};
  const arten = new Set();
  let summeMonat = 0;
  let anzahl = 0;

  const nimm = (zeile, spalte, betrag) => {
    if (!zeile || !(betrag > 0)) return false;
    eimer[`${zeile}${spalte}`] = (eimer[`${zeile}${spalte}`] ?? 0) + betrag;
    summeMonat += betrag;
    anzahl += 1;

    return true;
  };

  // ── Private Krankenvollversicherung ───────────────────────────────────────
  // Ein einzelner Haushaltsbetrag (Pro-Eingabe bzw. Klassik-Erfassung) ohne
  // Personenzuordnung → Gemeinschaftsspalte.
  nimm(ZEILEN.PKV, 3, zahl(quellen?.pkvBeitrag));

  // ── Andere Versicherungsausgaben (aus dem Vertragsbestand übernommen) ─────
  for (const p of Array.isArray(quellen?.sonstigeVersicherungen)
    ? quellen.sonstigeVersicherungen
    : []) {
    const zeile = zeileFuerAusgabe(p);
    if (!nimm(zeile, spalteFuer(p, at2Vorhanden), zahl(p?.betrag))) continue;
    if (zeile === ZEILEN.VERSICHERUNGEN) {
      const art = ART_JE_AUSGABESPARTE[txt(p.sparte)];
      if (art) arten.add(art);
    }
  }

  // ── Lebens-/Rentenversicherungen (Riester und BU mit eigener Zeile) ───────
  for (const lv of Array.isArray(quellen?.lvVertraege) ? quellen.lvVertraege : []) {
    nimm(zeileFuerLv(lv), spalteFuer(lv, at2Vorhanden), zahl(lv?.beitrag) || zahl(lv?.rate));
  }

  const werte = {};
  for (const [feld, betrag] of Object.entries(eimer)) {
    werte[feld] = Math.round(betrag * 100) / 100;
  }

  const sammelzeile = Object.keys(eimer).some((f) => f.startsWith(ZEILEN.VERSICHERUNGEN));

  return {
    werte,
    kennzeichen: {
      // „Leben" bleibt 0: Leben & Vorsorge steht in der eigenen LV-Zeile.
      KRAUSGABEN_VERSICHERUNGEN_LEBEN: '0',
      KRAUSGABEN_VERSICHERUNGEN_SACH: sammelzeile && arten.has('SACH') ? '1' : '0',
      KRAUSGABEN_VERSICHERUNGEN_KRANKEN: sammelzeile && arten.has('KRANKEN') ? '1' : '0'
    },
    summeMonat: Math.round(summeMonat * 100) / 100,
    anzahl
  };
}
