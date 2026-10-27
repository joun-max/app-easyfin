// ─────────────────────────────────────────────────────────────────────────────
// Beteiligungsstruktur & Finanzierungsempfehlung — REINE LOGIK (kein React,
// kein Netz, keine Datenbank). Getestet über scripts/beteiligungAssertions.mjs.
//
// Auftrag Martin (verbatim):
//   „hier muss geprüft werden zu wie viel % ein Selbständiger GEsellschafter an
//    der GmbH beteiligt ist, ggf. ergeht das auch schon aus dem Register hervor.
//    Beteiligungsstruktur muss dargestellt werden, mit empfehlung für die
//    Finanzierung unter prüfung."
//   „selbständig seit ist die Gründung der Gesellschaft dann, kann aber manuell
//    geändert werden wenn es bereits vorher eine tätigkeit gab"
//   „nettoeinkommen bei selbständigen muss hier p.A. Nettoeinkommen lauten
//    nicht monatl."
//
// Verbraucher:
//   • src/pro/nativ/module/antragsteller-basis/AntragstellerSpalte.jsx
//     (Selbstständigen-Block: Registerübernahme, Beteiligungstabelle,
//      Quote AT, Netto p. a.)
//   • src/pro/nativ/module/pruefungen/beteiligung/BeteiligungsPruefung.jsx
//     (Akkordeon im Prüfungen-Tab: Struktur + Ampel + Empfehlung)
//
// Datenpfade (Pro-Zusatz, außerhalb der EP2-Nutzlast):
//   proAnalyse.antragsteller.at<n>.selbstaendig.beteiligungen[]        {name, quoteProzent, quelle}
//   proAnalyse.antragsteller.at<n>.selbstaendig.beteiligungAtProzent   Quote des Antragstellers
//   proAnalyse.antragsteller.at<n>.selbstaendig.geschaeftsfuehrer      Organstellung (bool)
//   proAnalyse.antragsteller.at<n>.selbstaendig.seit                   Beginn der Tätigkeit
//
// ⚖ ALLE Empfehlungs- und Unterlagentexte sind rechtsnah und gehen an Kunden
//   bzw. Banken. Sie stehen NUR HIER, damit die Freigabe an einer Stelle
//   nachgezogen werden kann.
//   // jur. Freigabe offen
// ─────────────────────────────────────────────────────────────────────────────

/* ═══════════════════════════════════════════════════════════════════════════
   1) Stufenlogik der klassischen Baufi-GGF-Regel
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Beherrschender Gesellschafter-Geschäftsführer. Die Grenze ist EINSCHLIESSLICH
 * 50 %: bei genau der Hälfte der Anteile kann kein Beschluss gegen den
 * Gesellschafter gefasst werden, die Banken behandeln ihn deshalb wie einen
 * Selbstständigen.
 */
export const SCHWELLE_BEHERRSCHEND = 50;

/**
 * Ab 25 % (einschließlich) besteht die Sperrminorität; zugleich ist ab
 * ÜBER 25 % der wirtschaftlich Berechtigte nach § 3 GwG zu identifizieren
 * (KYC). Beide Werte liegen dicht beieinander, sind aber NICHT identisch —
 * siehe Hinweis in `beteiligungsEmpfehlung()`.
 */
export const SCHWELLE_MITBESTIMMEND = 25;

/** Schwelle des wirtschaftlich Berechtigten nach § 3 Abs. 2 GwG (> 25 %). */
export const SCHWELLE_GWG = 25;

/** Ampelfarben als fachliche Werte — die Hexwerte liegen in der UI (FARBEN). */
export const AMPEL = { rot: 'rot', gelb: 'gelb', gruen: 'gruen', grau: 'grau' };

/**
 * Die vier Stufen. `unterlagen` ist die Liste, die der Vermittler beim
 * Antragsteller anfordern muss — bewusst je Stufe vollständig ausformuliert und
 * nicht aus Bausteinen zusammengesetzt, damit die juristische Freigabe genau
 * den Text prüft, der später angezeigt wird.
 * // jur. Freigabe offen
 */
export const BETEILIGUNG_STUFEN = {
  beherrschend: {
    schluessel: 'beherrschend',
    label: 'Beherrschender Gesellschafter-Geschäftsführer',
    kurz: '≥ 50 % — wie Selbstständiger',
    ampel: AMPEL.rot,
    einordnung:
      'Die Bank behandelt den Antragsteller wie einen Selbstständigen. Ein reiner ' +
      'Gehaltsnachweis aus dem Geschäftsführer-Gehalt wird NICHT als Einkommensnachweis ' +
      'akzeptiert, weil der Gesellschafter die Höhe seines eigenen Gehalts bestimmen kann.',
    empfehlung:
      'Vollständige Selbstständigen-Unterlagen einreichen (2–3 Jahre) und den Antrag von ' +
      'Anfang an bei Häusern platzieren, die GGF-Fälle annehmen. Die Einkommensermittlung ' +
      'erfolgt über den Durchschnitt der letzten zwei bis drei Jahre, nicht über das ' +
      'laufende Gehalt.',
    unterlagen: [
      'Jahresabschlüsse / Bilanzen der Gesellschaft der letzten 2–3 Jahre (mit Anhang)',
      'Aktuelle BWA und Summen- und Saldenliste (nicht älter als 3 Monate)',
      'Einnahmen-Überschuss-Rechnung, falls keine Bilanzierungspflicht besteht',
      'Einkommensteuerbescheide der letzten 2–3 Jahre',
      'Einkommensteuererklärungen der letzten 2–3 Jahre',
      'Aktueller Handelsregisterauszug und Gesellschafterliste',
      'Gesellschaftsvertrag / Satzung in der aktuellen Fassung',
      'Geschäftsführer-Anstellungsvertrag (für die Gehaltshöhe, nicht als Einkommensnachweis)'
    ]
  },
  mitbestimmend: {
    schluessel: 'mitbestimmend',
    label: 'Gesellschafter mit Sperrminorität',
    kurz: '25 % bis < 50 % — bankabhängig',
    ampel: AMPEL.gelb,
    einordnung:
      'Bankabhängige Einordnung: ein Teil der Häuser rechnet das Geschäftsführer-Gehalt wie ' +
      'ein Angestelltengehalt, ein anderer Teil verlangt zusätzlich die Selbstständigen-' +
      'Unterlagen. Vor der Einreichung ist die Annahmerichtlinie des Zielhauses zu prüfen.',
    empfehlung:
      'Beide Nachweisstränge vorbereiten — Gehaltsnachweise UND Jahresabschlüsse. Damit ist ' +
      'der Vorgang bei jedem Zielhaus einreichungsfähig und es entsteht keine Nachforderung ' +
      'im laufenden Verfahren.',
    unterlagen: [
      'Geschäftsführer-Anstellungsvertrag',
      'Lohn-/Gehaltsabrechnungen der letzten 3 Monate',
      'Einkommensteuerbescheide der letzten 2 Jahre',
      'Jahresabschlüsse der Gesellschaft der letzten 2 Jahre',
      'Aktuelle BWA (nicht älter als 3 Monate)',
      'Aktueller Handelsregisterauszug und Gesellschafterliste'
    ]
  },
  gering: {
    schluessel: 'gering',
    label: 'Gesellschafter ohne maßgeblichen Einfluss',
    kurz: '< 25 % — in der Regel wie Angestellter',
    ampel: AMPEL.gruen,
    einordnung:
      'In der Regel Behandlung wie ein Angestellter: das Geschäftsführer-Gehalt gilt als ' +
      'Arbeitnehmereinkommen, weil der Antragsteller die Gesellschaft nicht beherrscht.',
    empfehlung:
      'Angestellten-Strecke fahren. Selbstständigen-Unterlagen sind im Regelfall nicht ' +
      'erforderlich; die Beteiligung ist dennoch offenzulegen, weil sie Haftung und ' +
      'wirtschaftliche Verflechtung betrifft.',
    unterlagen: [
      'Geschäftsführer- bzw. Arbeitsvertrag',
      'Lohn-/Gehaltsabrechnungen der letzten 3 Monate',
      'Einkommensteuerbescheid des letzten Jahres',
      'Nachweis der Beteiligungsquote (Gesellschafterliste oder Handelsregisterauszug)'
    ]
  },
  unbekannt: {
    schluessel: 'unbekannt',
    label: 'Beteiligungsquote nicht erfasst',
    kurz: 'Quote offen — nicht bewertbar',
    ampel: AMPEL.grau,
    einordnung:
      'Ohne Beteiligungsquote lässt sich nicht entscheiden, ob die Bank den Antragsteller ' +
      'als Selbstständigen oder als Angestellten behandelt. Die Einordnung ist offen.',
    empfehlung:
      'Quote klären, bevor der Vorgang eingereicht wird: Handelsregister abgleichen und ' +
      'ergänzend die aktuelle Gesellschafterliste beim Antragsteller anfordern. Bei ' +
      'Personengesellschaften (OHG/KG) und bei AG/SE liefert das Register keine Quote — ' +
      'dort ist der Gesellschafts- bzw. Konsortialvertrag die Quelle.',
    unterlagen: [
      'Aktuelle Gesellschafterliste (§ 40 GmbHG)',
      'Aktueller Handelsregisterauszug',
      'Gesellschaftsvertrag / Satzung'
    ]
  }
};

/** Reihenfolge für die Legende in der Oberfläche (hoch → niedrig). */
export const STUFEN_REIHENFOLGE = ['beherrschend', 'mitbestimmend', 'gering', 'unbekannt'];

/**
 * Zahl aus beliebiger Eingabe. Komma als Dezimaltrenner wird akzeptiert, weil
 * die Quote in der Oberfläche von Hand eingetippt wird.
 *
 * @returns {number|null} null, wenn kein verwertbarer Zahlwert vorliegt.
 */
export function zuZahl(wert) {
  if (wert === null || wert === undefined || wert === '') return null;
  const zahl = typeof wert === 'number' ? wert : Number(String(wert).trim().replace(',', '.'));

  return Number.isFinite(zahl) ? zahl : null;
}

/**
 * Quote → Stufenschlüssel. Randwerte sind tragend:
 *   50   → beherrschend      (einschließlich)
 *   25   → mitbestimmend     (einschließlich)
 *   0    → unbekannt         (0 % ist keine Beteiligung, also keine Aussage)
 *   null → unbekannt
 * Werte über 100 oder unter 0 sind Erfassungsfehler und gelten als unbekannt.
 */
export function stufeFuerQuote(quoteRoh) {
  const q = zuZahl(quoteRoh);
  if (q === null || q <= 0 || q > 100) return 'unbekannt';
  if (q >= SCHWELLE_BEHERRSCHEND) return 'beherrschend';
  if (q >= SCHWELLE_MITBESTIMMEND) return 'mitbestimmend';

  return 'gering';
}

/**
 * Vollständige Einordnung eines Antragstellers.
 *
 * @param {{ quoteProzent?: number|string, geschaeftsfuehrer?: boolean,
 *           rechtsform?: string }} eingabe
 * @returns {{ stufe: string, label: string, kurz: string, ampel: string,
 *             quoteProzent: number|null, einordnung: string, empfehlung: string,
 *             unterlagen: string[], hinweise: string[] }}
 */
export function beteiligungsEmpfehlung(eingabe = {}) {
  const quoteProzent = zuZahl(eingabe.quoteProzent);
  const schluessel = stufeFuerQuote(quoteProzent);
  const stufe = BETEILIGUNG_STUFEN[schluessel];
  const hinweise = [];

  if (quoteProzent !== null && (quoteProzent < 0 || quoteProzent > 100)) {
    hinweise.push(
      `⚠ Erfasste Quote ${quoteProzent} % liegt außerhalb von 0–100 % — bitte korrigieren.`
    );
  }

  if (quoteProzent !== null && quoteProzent > SCHWELLE_GWG) {
    hinweise.push(
      'Wirtschaftlich Berechtigter nach § 3 Abs. 2 GwG (Anteil über 25 %) — Identifizierung ' +
        'und Transparenzregister-Abgleich sind Pflicht (KYC).'
    );
  }

  // Organstellung ohne Anteile ist der klassische Fremdgeschäftsführer: der
  // wird wie ein Angestellter behandelt, die Organstellung allein macht ihn
  // nicht zum Selbstständigen (vgl. ALTVARIANTE_RECHTSFIGUREN in rechtstexte.js).
  if (eingabe.geschaeftsfuehrer && schluessel === 'unbekannt') {
    hinweise.push(
      'Geschäftsführer ohne erfasste Beteiligung: als Fremdgeschäftsführer (0 %) gilt die ' +
        'Angestellten-Strecke. Bitte ausdrücklich bestätigen, dass keine Anteile gehalten ' +
        'werden — sonst Quote nachtragen.'
    );
  }

  if (eingabe.geschaeftsfuehrer === false && schluessel === 'beherrschend') {
    hinweise.push(
      'Mehrheitsgesellschafter ohne Organstellung: es gibt kein Geschäftsführer-Gehalt, das ' +
        'Einkommen ergibt sich aus Gewinnausschüttungen — Ausschüttungshistorie der letzten ' +
        '2–3 Jahre zusätzlich anfordern.'
    );
  }

  const rechtsform = String(eingabe.rechtsform ?? '');
  if (RECHTSFORMEN_OHNE_REGISTERQUOTE.includes(rechtsform)) {
    hinweise.push(
      'Bei dieser Rechtsform weist das Handelsregister keine Beteiligungsquote aus — die ' +
        'Quote ist aus dem Gesellschaftsvertrag zu übernehmen und hier manuell zu erfassen.'
    );
  }

  return {
    stufe: schluessel,
    label: stufe.label,
    kurz: stufe.kurz,
    ampel: stufe.ampel,
    quoteProzent,
    einordnung: stufe.einordnung,
    empfehlung: stufe.empfehlung,
    unterlagen: [...stufe.unterlagen],
    hinweise
  };
}

/**
 * Rechtsformen (Werte aus firmaDaten.RECHTSFORM_OPTIONEN), für die
 * openregister.de nachweislich KEINE `percentage_share` liefert:
 *   • OHG/KG → /owners liefert general_partner/limited_partner mit
 *     percentage_share = null (live geprüft 29.07.2026)
 *   • AG      → /owners antwortet 404, Aktionäre stehen nicht im Handelsregister
 */
export const RECHTSFORMEN_OHNE_REGISTERQUOTE = ['kg', 'gmbhco', 'ag', 'gbr'];

/* ═══════════════════════════════════════════════════════════════════════════
   2) Namensabgleich Register ↔ Antragsteller
   ═══════════════════════════════════════════════════════════════════════════ */

/** Akademische Titel und Namenszusätze, die keinen Namensbestandteil bilden. */
const NAMENS_FUELLWOERTER = ['dr', 'prof', 'dipl', 'ing', 'med', 'jur', 'rer', 'nat', 'mba', 'h c'];

/**
 * Vergleichsform eines Personennamens: klein, Umlaute aufgelöst, Titel und
 * Satzzeichen entfernt. Bewusst dieselbe Umlautbehandlung wie
 * views/pages/customers/rechtsformMapping.normRechtsform().
 */
export function nameNormalisieren(roh) {
  return String(roh ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[.,()/\-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Namensteile ohne Titel — Reihenfolge bleibt erhalten. */
export function nameTeile(roh) {
  return nameNormalisieren(roh)
    .split(' ')
    .filter((t) => t && !NAMENS_FUELLWOERTER.includes(t));
}

/**
 * Toleranter Namensabgleich: der Nachname MUSS vorkommen (sonst ist es eine
 * andere Person), der Vorname erhöht nur die Trennschärfe. So trifft
 * „Christopher Kulpinski" auch bei erfasstem „Chris Kulpinski" nicht — bewusst:
 * geraten wird nicht, die Quote ist immer manuell übersteuerbar.
 *
 * @returns {{ trifft: boolean, guete: 'voll'|'nachname'|'kein' }}
 */
export function nameTrifft(registerName, { vorname, nachname } = {}) {
  const teile = nameTeile(registerName);
  const nach = nameNormalisieren(nachname);
  const vor = nameNormalisieren(vorname);

  if (!teile.length || !nach) return { trifft: false, guete: 'kein' };
  // Mehrteilige Nachnamen („von der Leyen") als Folge prüfen.
  const nachTeile = nach.split(' ').filter(Boolean);
  const hatNachname = nachTeile.every((t) => teile.includes(t));
  if (!hatNachname) return { trifft: false, guete: 'kein' };

  const vorTeile = vor.split(' ').filter(Boolean);
  const hatVorname = vorTeile.length > 0 && vorTeile.every((t) => teile.includes(t));

  return { trifft: true, guete: hatVorname ? 'voll' : 'nachname' };
}

/**
 * Vorschlag für die Beteiligungsquote des Antragstellers aus der
 * Gesellschafterliste. Mehrere Treffer mit gleicher Güte ⇒ KEIN Vorschlag,
 * sondern `mehrdeutig` — der Vermittler entscheidet.
 *
 * @param {Array<{name:string, quoteProzent:number|null}>} beteiligungen
 * @param {{ vorname?: string, nachname?: string }} person
 * @returns {{ quoteProzent: number|null, name: string, guete: string,
 *             mehrdeutig: boolean, kandidaten: number }}
 */
export function quoteAtVorschlag(beteiligungen, person = {}) {
  const liste = Array.isArray(beteiligungen) ? beteiligungen : [];
  const leer = { quoteProzent: null, name: '', guete: 'kein', mehrdeutig: false, kandidaten: 0 };
  if (!liste.length) return leer;

  const treffer = liste
    .map((b) => ({ b, m: nameTrifft(b?.name, person) }))
    .filter((x) => x.m.trifft);
  if (!treffer.length) return leer;

  // Volltreffer (Vor- UND Nachname) verdrängen reine Nachnamentreffer.
  const voll = treffer.filter((x) => x.m.guete === 'voll');
  const menge = voll.length ? voll : treffer;

  if (menge.length > 1) {
    return {
      quoteProzent: null,
      name: '',
      guete: menge[0].m.guete,
      mehrdeutig: true,
      kandidaten: menge.length
    };
  }

  return {
    quoteProzent: zuZahl(menge[0].b?.quoteProzent),
    name: String(menge[0].b?.name ?? ''),
    guete: menge[0].m.guete,
    mehrdeutig: false,
    kandidaten: 1
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   3) Registerübernahme
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * „Selbstständig seit" aus dem Gründungsdatum vorbelegen.
 *
 * REGEL (Martin, verbatim): „selbständig seit ist die Gründung der Gesellschaft
 * dann, kann aber manuell geändert werden wenn es bereits vorher eine tätigkeit
 * gab." Daraus folgt zwingend: ein bereits erfasster Wert wird NIE
 * überschrieben — eine frühere Tätigkeit schlägt die Gründung.
 *
 * @param {string} vorhanden bereits erfasster Wert
 * @param {string} gruendung `incorporated_at` aus dem Register
 * @returns {{ setzen: boolean, wert: string|null, grund: string }}
 */
export function seitVorbelegen(vorhanden, gruendung) {
  const alt = String(vorhanden ?? '').trim();
  const neu = String(gruendung ?? '')
    .trim()
    .slice(0, 10);
  const istDatum = /^\d{4}-\d{2}-\d{2}$/.test(neu);

  if (alt) return { setzen: false, wert: alt, grund: 'bestand' };
  if (!istDatum) return { setzen: false, wert: null, grund: 'kein-gruendungsdatum' };

  return { setzen: true, wert: neu, grund: 'gruendung' };
}

/** Hinweis unter dem Feld, sobald der Wert aus dem Register stammt. */
export const SEIT_VORBELEGT_HINWEIS =
  'vorbelegt aus Handelsregister (Gründung) — bei früherer Tätigkeit anpassen';

/**
 * Normalisierte Registerbeteiligungen (Antwort der Route, Feld `beteiligungen`)
 * → Feldstruktur der Akte. `quelle: 'register'` unterscheidet sie von manuell
 * erfassten Zeilen und steuert den Chip in der Oberfläche.
 */
export function registerZuFeldBeteiligungen(liste) {
  return (Array.isArray(liste) ? liste : [])
    .filter((b) => b && (b.name || b.quoteProzent != null))
    .map((b, i) => ({
      id: `bet-reg-${i}`,
      name: String(b.name ?? '').trim(),
      quoteProzent: zuZahl(b.quoteProzent),
      rolle: String(b.rolleLabel ?? b.rolle ?? '').trim(),
      art: b.art === 'juristisch' ? 'juristisch' : 'natuerlich',
      quelle: 'register'
    }));
}

/**
 * Summe der erfassten Quoten. Für die Plausibilitätsanzeige — es wird NICHTS
 * hochgerechnet: fehlt eine Quote, bleibt sie fehlend.
 *
 * @returns {{ summe: number, mitQuote: number, ohneQuote: number,
 *             vollstaendig: boolean, hinweis: string }}
 */
export function quotenBilanz(beteiligungen) {
  const liste = Array.isArray(beteiligungen) ? beteiligungen : [];
  let summe = 0;
  let mitQuote = 0;
  let ohneQuote = 0;

  liste.forEach((b) => {
    const q = zuZahl(b?.quoteProzent);
    if (q === null) ohneQuote += 1;
    else {
      summe += q;
      mitQuote += 1;
    }
  });

  // 0,5 Punkte Toleranz: Registerquoten sind gerundet (33,336 + 33,332 + 33,332).
  const vollstaendig = mitQuote > 0 && ohneQuote === 0 && Math.abs(summe - 100) <= 0.5;
  let hinweis = '';
  if (!liste.length) hinweis = 'Noch keine Gesellschafter erfasst.';
  else if (ohneQuote > 0) {
    hinweis = `${ohneQuote} von ${liste.length} Gesellschaftern ohne Quote — Struktur unvollständig.`;
  } else if (!vollstaendig) {
    hinweis = `Summe der Quoten ${summe.toFixed(2).replace('.', ',')} % statt 100 % — bitte prüfen.`;
  }

  return { summe, mitQuote, ohneQuote, vollstaendig, hinweis };
}

/* ═══════════════════════════════════════════════════════════════════════════
   4) Nettoeinkommen p. a. bei Selbstständigen
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * ⚠ BESTANDSKONVENTION, NICHT ÄNDERN — hier hängt die Haushaltsrechnung dran.
 *
 * `financialData.monthlyIncome` trägt bei den Beschäftigungsarten
 * SELBSTSTAENDIGER und FREIBERUFLER bereits einen JAHRESWERT. Die einzige
 * Umrechnung steckt in atNettoMonat()
 * (src/pro/nativ/module/haushalte-beteiligte/haushaltsModell.js, Z. 189–193):
 *
 *     return atNettoIstJahreswert(daten, basis) ? v / 12 : v;
 *
 * Die Erkennung ist deterministisch über die Beschäftigungsart (NETTO_JAHRESBASIS)
 * und RÄT NICHT anhand der Wertgröße. Deshalb gilt:
 *   • Es darf KEIN zweites Feld und keine Ableitung Jahr→Monat in den EP2-Pfad
 *     geschrieben werden. Ein dort abgelegtes Zwölftel würde von atNettoMonat()
 *     ERNEUT geteilt → Faktor-144-Fehler im Cashflow.
 *   • Martins Beanstandung „muss p.A. Nettoeinkommen lauten nicht monatl."
 *     betrifft damit ausschließlich das LABEL: die Datenhaltung ist bereits p. a.
 * Die Texte NETTO_JAHRES_TITEL / nettoJahresHinweis in
 * module/haushalte-beteiligte/texte.js sagen dasselbe und werden von der
 * Antragstellerspalte mitbenutzt, damit beide Ansichten konsistent bleiben.
 *
 * KEINE EIGENE ARTENLISTE: `nettoIstJahreswert` wird aus
 * module/einkommen-kalkulatoren/einkommenRechnen.js DURCHGEREICHT. Dort liegt
 * die kanonische Fassung — sie normalisiert über BESCHAEFT_SCHLUESSEL sowohl den
 * EP2-Wert ('SELBSTSTAENDIGER') als auch den Pro-Schlüssel ('selbststaendig').
 * Eine zweite Liste hier hätte auseinanderlaufen können, und jede Abweichung
 * wäre genau ein Faktor 12 im Cashflow. einkommenRechnen.js ist importfrei,
 * die Assertions laden diese Datei deshalb weiterhin direkt als ESM — dafür
 * MUSS die Endung `.js` am Pfad stehen (blankes Node ESM löst nicht auf, der
 * Bundler kann beides).
 */
export {
  NETTO_JAHRESBASIS,
  nettoIstJahreswert
} from '../../einkommen-kalkulatoren/einkommenRechnen.js';

/**
 * Monatswert, wie ihn die Haushaltsrechnung ansetzt. Rein abgeleitet — der Wert
 * wird NICHT gespeichert.
 *
 * @returns {number|null}
 */
export function monatAusJahr(jahr) {
  const j = zuZahl(jahr);
  if (j === null || j <= 0) return null;

  return j / 12;
}

/**
 * Untergrenze, ab der ein Jahresnetto plausibel ist.
 *
 * ANNAHME (dokumentiert, keine Rechtsvorgabe): unter 12.000 € Jahresnetto —
 * also unter 1.000 €/Monat — ist bei einem Selbstständigen, der eine
 * Baufinanzierung beantragt, sehr wahrscheinlich versehentlich ein MONATSWERT
 * eingetragen worden. Das ist der Altdatenfall, der entstehen konnte, solange
 * das Feld „Monatl. Nettoeinkommen" hieß.
 */
export const NETTO_JAHR_MIN_PLAUSIBEL = 12000;

/**
 * Verdacht, dass im Jahresfeld ein Monatswert steht.
 *
 * @returns {{ verdacht: boolean, wert: number|null, alsJahr: number|null }}
 *   `alsJahr` ist der Korrekturvorschlag (× 12) für den Übernahmeknopf.
 */
export function monatswertVerdacht(wert) {
  const v = zuZahl(wert);
  if (v === null || v <= 0 || v >= NETTO_JAHR_MIN_PLAUSIBEL) {
    return { verdacht: false, wert: v, alsJahr: null };
  }

  return { verdacht: true, wert: v, alsJahr: v * 12 };
}

/** Hinweistext zum Verdachtsfall. // jur. Freigabe offen (Kundentext) */
export const NETTO_VERDACHT_HINWEIS =
  'Bitte prüfen: der Wert wirkt niedrig für ein Jahresnetto. Wurde hier versehentlich ein ' +
  'Monatswert erfasst? Das Feld führt bei Selbstständigen den Jahreswert; die ' +
  'Haushaltsrechnung teilt ihn selbst durch 12.';
