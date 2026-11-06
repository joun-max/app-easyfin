// ─────────────────────────────────────────────────────────────────────────────
// EasyKredit (flacher Bag `kreditDaten`) → Antragsteller-/Kinder-/Finanzform,
// die ep2Mapping.js erwartet.
//
// Auftrag (verbatim): „bitte das matching mit EP 2 nun vervollständigen … aber
// das matching muss perfekt sein".
//
// ── WARUM ES DIESE DATEI BRAUCHT ────────────────────────────────────────────
// mapCaseToKundenangaben() liest `full.antragsteller`, `full.kinder` und
// `full.darlehen` — eigene Collections des Baufi-Vorgangs. EasyKredit hält
// Person, Kinder und Finanzen dagegen FLACH in `case.kreditDaten` (Präfix ''
// für AT1, 'as2_' für AT2; Belege: moduleNativ/easykredit/PersonBlock.jsx und
// FinanzielleSituation.jsx). datenzugriff.server.js sagt es im Kopf ausdrücklich:
// „antragsteller: [] (leer, solange EasyKredit die Personendaten flach in
// kreditDaten hält)".
// Folge vor diesem Modul: ein Vorgang mit modul:'kredit' erzeugte bei EP2 einen
// Haushalt OHNE Kunden, OHNE Kinder und OHNE Betrag. Diese Datei schließt die
// Lücke, ohne das Datenmodell von EasyKredit anzufassen.
//
// ── EINHEITEN (die Stelle für den Faktor-12-Fehler) ─────────────────────────
// EasyKredit erfasst je nach Beschäftigungsart in UNTERSCHIEDLICHER
// Periodizität — sichtbar an den Platzhaltern in PersonBlock.jsx:
//   Angestellte/Arbeiter/Beamte  `einkommenNetto`     „monatlich €"
//   Selbstständige/Freiberufler  `einkommenNettoJahr` „jährlich €"
//   Rentner                      `renteNetto`         „monatlich €"
// Antragsteller.nettoeinkommen ist ein MONATSwert (Number). Der Jahreswert wird
// deshalb durch 12 geteilt — ungeprüft übernommen wäre er das Zwölffache.
//
// ── WAS BEWUSST NICHT INS PERSONEN-NETTO WANDERT ────────────────────────────
// `einnahmen[]` (Nebentätigkeit, Zusatzrente, Unterhalt, Sonstiges) liegt in
// EasyKredit am HAUSHALT, nicht an einer Person. Es in ein Personen-Netto zu
// addieren, wäre bei zwei Antragstellern eine Doppelzählung. Diese Posten gehen
// getrennt als Haushaltsangaben mit.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Deutscher Betrags-String ('1.234,56', '2.500 €') → Number.
 * Gleiche Semantik wie moduleNativ/easykredit/rechnen.js num(), aber mit
 * `undefined` statt 0 für Leerwerte: 0 und „nicht erfasst" sind bei EP2 zwei
 * verschiedene Aussagen.
 */
export function zahlAusDe(wert) {
  if (wert === null || wert === undefined || wert === '') return undefined;
  if (typeof wert === 'number') return Number.isFinite(wert) ? wert : undefined;
  const n = parseFloat(
    String(wert)
      .replace(/\./g, '')
      .replace(',', '.')
      .replace(/[^\d.-]/g, '')
  );

  return Number.isFinite(n) ? n : undefined;
}

/**
 * Monatliches Nettoeinkommen EINER Person aus dem Bag.
 * Reihenfolge = Beschäftigungslogik von PersonBlock.jsx (BESCH_GRP).
 *
 * @returns {number|undefined} EUR/Monat
 */
export function monatsNetto(kd = {}, praefix = '') {
  const f = (name) => kd[`${praefix}${name}`];

  const monatlich = zahlAusDe(f('einkommenNetto'));
  if (monatlich !== undefined) return monatlich;

  // „Ø - Nettoeinkommen" der Selbstständigen ist ein JAHRESwert.
  const jaehrlich = zahlAusDe(f('einkommenNettoJahr'));
  if (jaehrlich !== undefined) return Math.round((jaehrlich / 12) * 100) / 100;

  const rente = zahlAusDe(f('renteNetto'));
  if (rente !== undefined) return rente;

  return undefined;
}

/** Ist unter diesem Präfix überhaupt eine Person erfasst? */
export function personVorhanden(kd = {}, praefix = '') {
  return Boolean(kd[`${praefix}vorname`] || kd[`${praefix}nachname`]);
}

/**
 * Eine Person aus dem Bag → Antragsteller-Form (Feldnamen aus
 * server/modelle/Antragsteller.js).
 */
export function antragstellerAus(kd = {}, praefix = '') {
  const f = (name) => {
    const v = kd[`${praefix}${name}`];

    return typeof v === 'string' ? v.trim() : v;
  };

  return {
    kundeId: praefix ? undefined : kd.kundeId || undefined,
    anrede: f('anrede') || undefined,
    vorname: f('vorname') || undefined,
    nachname: f('nachname') || undefined,
    geburtsname: f('geburtsname') || undefined,
    geburtsdatum: f('geburtsdatum') || undefined,
    geburtsort: f('geburtsort') || undefined,
    familienstand: f('familienstand') || undefined,
    staatsangehoerigkeit: f('staatsangehoerigkeit') || undefined,
    steuerId: f('steuerId') || undefined,

    // Wohnsituation
    strasse: f('strasse') || undefined,
    // EasyKredit heißt 'hausnummer', das Antragsteller-Modell 'hausnr'.
    hausnr: f('hausnummer') || undefined,
    plz: f('plz') || undefined,
    ort: f('ort') || undefined,
    wohnhaftSeit: f('wohnhaftSeit') || undefined,
    wohnart: f('wohnart') || undefined,

    // Beschäftigung
    beschaeftigungsart: f('beschaeftigung') || undefined,
    beruf: f('berufsbezeichnung') || undefined,
    arbeitgeberName: f('arbeitgeber') || undefined,
    arbeitgeberSeit: f('beschaeftigtSeit') || undefined,
    selbststaendigSeit: f('selbststaendigSeit') || undefined,
    firma: f('firmenbezeichnung') || undefined,
    branche: f('branche') || undefined,
    befristung: f('beschaeftigungsstatus') || undefined,
    probezeit: f('probezeit') || undefined,
    nettoeinkommen: monatsNetto(kd, praefix),

    // Kontakt
    email: f('email') || undefined,
    telefon: f('telefonPrivat') || f('telefonGeschaeftlich') || undefined
  };
}

/**
 * Alle Antragsteller eines EasyKredit-Vorgangs.
 *
 * AT1-REGEL (Hausregel, gilt in allen Baufi-Modulen): Antragsteller 1 ist der
 * mit dem HÖHEREN Nettoeinkommen. EasyKredit erfasst nach Reihenfolge, nicht
 * nach Einkommen — hier wird deshalb einmal umsortiert, bevor der Vorgang nach
 * EP2 geht. Ohne beidseitige Einkommensangabe bleibt die Erfassungsreihenfolge
 * (stabil, kein Raten).
 */
export function antragstellerAusKreditDaten(kd = {}) {
  const liste = [];
  if (personVorhanden(kd, '')) liste.push(antragstellerAus(kd, ''));
  if (kd.hasAntragsteller2 && personVorhanden(kd, 'as2_')) {
    const at2 = antragstellerAus(kd, 'as2_');
    // HAUSHALTSREGEL: genau zwei Antragsteller = EIN Haushalt. Das Formular
    // bietet AT2 eigene Adressfelder an, in der Praxis bleiben sie beim
    // gemeinsamen Haushalt leer. Dann erbt AT2 die Anschrift von AT1 — sonst
    // ginge der Vorgang ohne Adresse für AT2 nach EP2. Eine ABWEICHENDE
    // Erfassung bleibt unangetastet.
    if (!at2.strasse && !at2.plz && !at2.ort) {
      at2.strasse = liste[0]?.strasse;
      at2.hausnr = liste[0]?.hausnr;
      at2.plz = liste[0]?.plz;
      at2.ort = liste[0]?.ort;
      at2.wohnhaftSeit = at2.wohnhaftSeit ?? liste[0]?.wohnhaftSeit;
    }
    liste.push(at2);
  }
  if (liste.length < 2) return liste;

  const [a, b] = liste;
  const ea = a.nettoeinkommen;
  const eb = b.nettoeinkommen;
  if (ea !== undefined && eb !== undefined && eb > ea) return [b, a];

  return liste;
}

/**
 * Kinder aus dem Bag (FinanzielleSituation.jsx: name/kindergeld/unterhalt).
 *
 * ACHTUNG, bekannte Lücke: EasyKredit erfasst KEIN Geburtsdatum des Kindes.
 * ep2Mapping liest `k.geburtsdatum` — das bleibt hier zwangsläufig leer, weil es
 * im Formular kein Feld dafür gibt. Erfunden wird nichts; das Feld nachzurüsten
 * ist eine eigene Entscheidung.
 */
export function kinderAusKreditDaten(kd = {}) {
  return (Array.isArray(kd.kinder) ? kd.kinder : []).filter(Boolean).map((k) => ({
    name: k.name || undefined,
    geburtsdatum: k.geburtsdatum || undefined,
    // Der Bag führt 'ja'/'nein' als Text (JA_NEIN), EP2 einen Wahrheitswert.
    kindergeld: k.kindergeld === 'ja' ? true : k.kindergeld === 'nein' ? false : undefined,
    unterhaltseinnahmen: k.unterhalt === 'ja' ? true : k.unterhalt === 'nein' ? false : undefined
  }));
}

/**
 * Bestehende Verbindlichkeiten → Form von bestehendeDarlehen() in ep2Mapping.js
 * ({ geber, restschuldAktuell, restschuldAbloese, rate, sollzins, bindEnd }).
 *
 * `umschulden` entscheidet über die Ablösung: nur abzulösende Posten tragen
 * `restschuldAbloese` — genau die Trennung, die auch die Summenleiste im
 * Finanzbedarf rechnet (rechnen.js abzuloesenderBetrag).
 */
export function verbindlichkeitenAusKreditDaten(kd = {}) {
  return (Array.isArray(kd.verbindlichkeiten) ? kd.verbindlichkeiten : [])
    .filter(Boolean)
    .map((v) => {
      const restschuld = zahlAusDe(v.restschuld ?? v.beanspruchterBetrag);

      return {
        typ: v.typ || undefined,
        geber: v.glaeubiger || undefined,
        rate: zahlAusDe(v.rate),
        restschuldAktuell: restschuld,
        restschuldAbloese: v.umschulden ? restschuld : undefined,
        sollzins: zahlAusDe(v.zinssatz),
        schlussrate: zahlAusDe(v.schlussrate),
        bindEnd: v.datumLetzteRate || undefined,
        abloesen: Boolean(v.umschulden)
      };
    });
}

/**
 * Summe der monatlichen Haushaltseinnahmen aus `einnahmen[]` (personenunabhängig,
 * deshalb NICHT im Personen-Netto).
 */
export function haushaltsEinnahmenMtl(kd = {}) {
  const summe = (Array.isArray(kd.einnahmen) ? kd.einnahmen : [])
    .map((e) => zahlAusDe(e?.betrag) ?? 0)
    .reduce((s, n) => s + n, 0);

  return summe > 0 ? summe : undefined;
}

/** Monatliche Ausgaben je Kategorie (AUSG_TYPES) + Summe. */
export function haushaltsAusgabenMtl(kd = {}) {
  const nach = {};
  let summe = 0;
  for (const a of Array.isArray(kd.ausgaben) ? kd.ausgaben : []) {
    const betrag = zahlAusDe(a?.betrag);
    if (betrag === undefined || !a?.typ) continue;
    nach[a.typ] = (nach[a.typ] ?? 0) + betrag;
    summe += betrag;
  }

  return summe > 0 ? { ...nach, summe } : undefined;
}

/**
 * Immobilien des Haushalts → Vermögensform.
 *
 * Bei einem Ratenkredit sind sie VERMÖGEN, nie das Finanzierungsobjekt — der
 * Kredit finanziert keine Immobilie. Die Nutzungsart wird auf die
 * Kleinschreibung gebracht, die immobilieZuFinanzierungsobjekt() erwartet
 * ('vermietet'/'beides'); EasyKredit schreibt sie groß (NUTZUNG in
 * konstanten.js).
 */
export function immobilienAusKreditDaten(kd = {}) {
  return (Array.isArray(kd.immobilien) ? kd.immobilien : []).filter(Boolean).map((im) => ({
    objektart: im.immobilienart || undefined,
    bezeichnung: im.bezeichnung || undefined,
    marktwert: zahlAusDe(im.wert),
    flaeche: zahlAusDe(im.wohnflaeche),
    nebenkostenMtl: zahlAusDe(im.nebenkosten),
    nutzung: String(im.nutzung ?? '').toLowerCase() || undefined,
    darlehen: (Array.isArray(im.darlehen) ? im.darlehen : []).filter(Boolean).map((d) => ({
      rate: zahlAusDe(d.rate),
      restschuldAktuell: zahlAusDe(d.restschuld),
      bindEnd: d.zinsbindungBis || undefined
    }))
  }));
}

/**
 * Finanzierungswunsch des Vorgangs.
 *
 * `kreditsumme` ist der Kreditbetrag im Formular (FinanzBedarf.jsx Z. 106).
 * Genau dieser Name fehlte in ep2Mapping.kreditZahl() — deshalb kam bei EP2 nie
 * ein Darlehensbetrag an.
 *
 * Vorgabe 'Rate' statt 'Laufzeit': dann steht die Wunschrate in `rateWunsch` und
 * `laufzeitMonate` ist leer (das Formular blendet je nach Vorgabe um).
 */
export function finanzierungswunschAusKreditDaten(kd = {}) {
  const abzuloesen = verbindlichkeitenAusKreditDaten(kd)
    .map((v) => (v.abloesen ? (v.restschuldAbloese ?? 0) : 0))
    .reduce((s, n) => s + n, 0);
  const sonstiger = zahlAusDe(kd.sonstBedarf);
  const gesamt = abzuloesen + (sonstiger ?? 0);

  return {
    kreditbetrag: zahlAusDe(kd.kreditsumme),
    laufzeitMonate: zahlAusDe(kd.laufzeitMonate),
    rateWunsch: zahlAusDe(kd.rateWunsch),
    vorgabe: kd.vorgabe || undefined,
    abzuloesenderBetrag: abzuloesen > 0 ? abzuloesen : undefined,
    sonstigerBedarf: sonstiger,
    // Was der Kunde insgesamt braucht — Grundlage der Summenleiste im Formular.
    gesamtbedarf: gesamt > 0 ? gesamt : undefined
  };
}

/**
 * Ein EasyKredit-Vorgang in der Form, die mapCaseToKundenangaben() erwartet.
 * Nur für `modul === 'kredit'` gedacht; Baufi-Vorgänge bleiben unberührt.
 * Bereits vorhandene Collections gewinnen — dieses Modul füllt nur Lücken.
 */
export function kreditVorgangAnreichern(full) {
  const kd = full?.kreditDaten ?? {};

  return {
    ...full,
    antragsteller: full?.antragsteller?.length
      ? full.antragsteller
      : antragstellerAusKreditDaten(kd),
    kinder: full?.kinder?.length ? full.kinder : kinderAusKreditDaten(kd),
    darlehen: full?.darlehen?.length ? full.darlehen : verbindlichkeitenAusKreditDaten(kd),
    immobilienKredit: immobilienAusKreditDaten(kd),
    haushaltEinnahmenMtl: haushaltsEinnahmenMtl(kd),
    haushaltAusgabenMtl: haushaltsAusgabenMtl(kd),
    finanzierungswunsch: finanzierungswunschAusKreditDaten(kd)
  };
}
