// ─────────────────────────────────────────────────────────────────────────────
// Dokument-Bedarfsmatrix — Port von easyhypo/lib/antrag/dokumentBedarf.ts.
//
// Reine Funktion OHNE I/O: leitet zweck-/objekt-/beschäftigungsabhängig ab,
// WELCHE Unterlagen dieser Vorgang braucht, WER sie liefert (Beteiligten-Rolle)
// und ob Bibi sie automatisch als Entwurf erstellen kann.
//
// Ein Soll-Dokument gilt als vorhanden, wenn ein KundeDocument per exaktem
// Schlüssel (dokumentSoll/generatorKey) oder per Regex auf name/kategorie/
// dokumentTyp matcht — Bibi-ENTWÜRFE zählen erst nach menschlicher Freigabe
// (freigabe.status 'freigegeben'), damit kein ungeprüfter Entwurf das
// Antragsreife-/Bank-Gate passiert (Compliance).
//
// Die BWA/EÜR-Pflicht für Selbständige bleibt zusätzlich in antragsreife.js
// (dort Gate-relevant), hier erscheint sie mit Rollen-/Generator-Kontext.
//
// ⚑ AUSNAHME `entwurfZaehltAlsNachweis: false` (siehe eigenkapitalnachweis):
// Manche Zeilen verlangen einen DRITTNACHWEIS (Kontoauszug, Depotauszug). Eine
// selbst erzeugte Bibi-Aufstellung schreibt selbst „ersetzt keinen Banknachweis"
// — sie darf die Zeile deshalb auch nach Freigabe nicht grün machen, sonst würde
// das Antragsreife-Gate mit einer Eigenerklärung passiert.
// ─────────────────────────────────────────────────────────────────────────────
// Dateiendung ausgeschrieben: dieses Modul wird auch direkt von Node geladen
// (scripts/dokgenAssertions.mjs, ESM ohne Bundler-Auflösung).
import { beschaffungsWeg } from './beschaffungsWege.js';
import { zaehltAlsNachweis } from './entwurfStatus.js';

function istSelbststaendig(art) {
  const a = (art ?? '').toLowerCase();

  return a.includes('selbst') || a.includes('freiberuf');
}

/** SSoT-Katalog der Soll-Dokumente (inkrementell erweiterbar). */
export const DOKUMENT_SOLL = [
  {
    key: 'baubeschreibung',
    label: 'Baubeschreibung',
    pflicht: true,
    standardRolle: 'architekt',
    bibiGenerierbar: true,
    generatorKey: 'baubeschreibung',
    gegenzeichnungRolle: 'architekt',
    match: /baubeschreibung/i,
    ausloeser: (c) => c.neubau
  },
  {
    key: 'baukostenaufstellung',
    label: 'Baukostenaufstellung',
    pflicht: true,
    standardRolle: 'architekt',
    bibiGenerierbar: true,
    generatorKey: 'baukostenaufstellung',
    gegenzeichnungRolle: 'architekt',
    match: /baukosten|kostenaufstellung|kostenvoranschlag/i,
    ausloeser: (c) => c.neubau || c.modernisierung
  },
  {
    key: 'wohnflaechenberechnung',
    label: 'Wohnflächenberechnung (WoFlV/DIN 277)',
    pflicht: true,
    standardRolle: 'architekt',
    bibiGenerierbar: true,
    generatorKey: 'wohnflaechenberechnung',
    gegenzeichnungRolle: 'architekt',
    match: /wohnfl[äa]chenberechnung|wohnfl[äa]chen|flaechenberechnung/i,
    ausloeser: (c) => c.neubau || c.kauf
  },
  {
    key: 'baugenehmigung',
    label: 'Baugenehmigung',
    pflicht: false,
    standardRolle: 'architekt',
    bibiGenerierbar: false,
    match: /baugenehmigung/i,
    ausloeser: (c) => c.neubau
  },
  {
    key: 'grundriss',
    label: 'Grundrisse',
    pflicht: true,
    standardRolle: 'verkaeufer',
    bibiGenerierbar: false,
    match: /grundriss/i,
    ausloeser: (c) => c.kauf || c.neubau
  },
  // ── Objektansicht ohne Vor-Ort-Termin (MARTIN 30.08.): Video- und
  // 3D-Besichtigung sind EIGENE Unterlagen, nicht Teil der Grundrisse. Beide
  // sind bewusst `pflicht: false` — sie ersetzen keine Besichtigung und dürfen
  // das Antragsreife-Gate nicht verschärfen, beschleunigen aber die
  // Objektbeurteilung der Bank (und die Gutachterbeauftragung).
  {
    key: 'videobesichtigung',
    label: 'Videobesichtigung / Objektvideo',
    pflicht: false,
    standardRolle: 'makler',
    bibiGenerierbar: false,
    match: /videobesichtigung|objektvideo|besichtigungsvideo|hausvideo/i,
    ausloeser: (c) => c.kauf
  },
  {
    key: 'rundgang3d',
    label: '3D-Onlinebesichtigung / 360°-Rundgang',
    pflicht: false,
    standardRolle: 'makler',
    bibiGenerierbar: false,
    match: /360|3d[\s-]*rundgang|onlinebesichtigung|virtuelle[rn]?\s*(besichtigung|rundgang)/i,
    ausloeser: (c) => c.kauf
  },
  {
    key: 'kaufvertrag_entwurf',
    label: 'Kaufvertragsentwurf',
    pflicht: false,
    standardRolle: 'notar',
    bibiGenerierbar: false,
    match: /kaufvertrag/i,
    ausloeser: (c) => c.kauf
  },
  {
    key: 'expose',
    label: 'Exposé',
    pflicht: false,
    standardRolle: 'makler',
    bibiGenerierbar: false,
    match: /expos[ée]/i,
    ausloeser: (c) => c.kauf
  },
  {
    key: 'grundbuchauszug',
    label: 'Grundbuchauszug',
    pflicht: true,
    standardRolle: 'verkaeufer',
    bibiGenerierbar: false,
    match: /grundbuch/i,
    ausloeser: (c) => c.kauf || c.anschluss || c.modernisierung
  },
  {
    key: 'teilungserklaerung',
    label: 'Teilungserklärung (ETW)',
    pflicht: true,
    standardRolle: 'hausverwaltung',
    bibiGenerierbar: false,
    match: /teilungserkl/i,
    ausloeser: (c) => c.etw && (c.kauf || c.anschluss)
  },
  {
    key: 'energieausweis',
    label: 'Energieausweis',
    pflicht: false,
    standardRolle: 'verkaeufer',
    bibiGenerierbar: false,
    match: /energieausweis/i,
    ausloeser: (c) => c.kauf
  },
  // Energiesparplan direkt unter dem Energieausweis (Martin 06.09.2026): von
  // uns erstellbar — Modernisierungsempfehlungen nach § 85 GEG mit Kosten,
  // Einsparung, Amortisation und BEG-Förderung aus dem Energieausweis-Modul.
  // Ohne Energieausweis-Vorgang liefert der Entwurf Rückfragen statt Zahlen.
  {
    key: 'energiesparplan',
    label: 'Energiesparplan (Modernisierungsempfehlungen, BEG-Förderung)',
    pflicht: false,
    standardRolle: 'kunde',
    bibiGenerierbar: true,
    generatorKey: 'energiesparplan',
    match: /energiesparplan|sanierungsfahrplan|isfp|modernisierungsempfehlung/i,
    ausloeser: (c) => (c.kauf && !c.grundstueck) || c.modernisierung
  },
  {
    key: 'mieteinnahmenaufstellung',
    label: 'Mieteinnahmen-Aufstellung',
    pflicht: true,
    standardRolle: 'kunde',
    bibiGenerierbar: true,
    generatorKey: 'mieteinnahmenaufstellung',
    match: /mieteinnahmen|mietaufstellung/i,
    ausloeser: (c) => c.vermietet
  },
  {
    key: 'mietvertraege',
    label: 'Mietverträge',
    pflicht: false,
    standardRolle: 'kunde',
    bibiGenerierbar: false,
    match: /mietvertr/i,
    ausloeser: (c) => c.vermietet
  },
  {
    key: 'eigenkapitalnachweis',
    label: 'Eigenkapitalnachweis / Vermögensaufstellung',
    pflicht: true,
    standardRolle: 'kunde',
    bibiGenerierbar: true,
    generatorKey: 'eigenkapitalaufstellung',
    // Bibi darf die Aufstellung erzeugen, sie ersetzt aber KEINEN Banknachweis:
    // grün wird die Zeile nur durch einen echten Konto-/Depotauszug.
    entwurfZaehltAlsNachweis: false,
    match: /eigenkapital|verm[öo]gensaufstellung|kontoauszug|depotauszug/i,
    ausloeser: () => true
  },
  {
    key: 'gehaltsabrechnung',
    label: 'Gehaltsabrechnungen (letzte 3 Monate)',
    pflicht: true,
    standardRolle: 'kunde',
    bibiGenerierbar: false,
    match: /gehaltsabrechnung|lohnabrechnung|verdienstabrechnung|entgeltabrechnung/i,
    ausloeser: (c) => c.angestellt
  },
  {
    key: 'bwa_euer',
    label: 'BWA/EÜR bzw. Jahresabschluss (selbständig)',
    pflicht: true,
    standardRolle: 'steuerberater',
    bibiGenerierbar: false,
    match:
      /bwa|betriebswirtschaftliche\s*auswertung|e[üu]r|einnahmen[\s-]*[üu]berschuss|jahresabschluss|bilanz|steuerbescheid/i,
    ausloeser: (c) => c.selbststaendig
  },
  // ── Gewerbliche Einzelnachweise (Katalog „Business" in src/data/catalog.js) ──
  //
  // MARTINS AUFTRAG (wörtlich): „ergänze in easydocs den
  // dokumentenforderungskatalog von easyhypo docs für die Gewerblichen Kunden.
  // Sodass in der nachbeantragungslogik beim Steuerberater und Kunden die
  // fehlenden Firmendokumente beantragt werden können."
  //
  // `bwa_euer` oben ist ein SAMMEL-Eintrag („BWA/EÜR bzw. Jahresabschluss") — er
  // lässt sich nicht einzeln beim Steuerberater nachfordern. Die folgenden Zeilen
  // sind deshalb je Unterlage anforderbar (DokumentPanel übernimmt
  // `standardRolle` als Vorbelegung, /api/antragsturbo/dokument-anforderungen
  // legt den Token-Link je `dokumentSoll`-Key an).
  //
  // ⚑ REIHENFOLGE UNKRITISCH: ermittleDokumentBedarf() ist KEIN First-Match — es
  // filtert DOKUMENT_SOLL über `ausloeser` und prüft dann JEDE Zeile einzeln
  // gegen alle Dokumente. Ein Jahresabschluss macht deshalb sowohl den
  // Sammel-Eintrag als auch `jahresabschluss_aktuell` grün; die Reihenfolge
  // bestimmt nur die Anzeigereihenfolge im Panel.
  {
    key: 'susa',
    label: 'Summen- und Saldenliste (SuSa)',
    pflicht: false,
    standardRolle: 'steuerberater',
    bibiGenerierbar: false,
    match: /summen[\s-]*und[\s-]*saldenliste|susa/i,
    ausloeser: (c) => c.selbststaendig
  },
  {
    key: 'jahresabschluss_aktuell',
    label: 'Jahresabschluss (aktuell bzw. vorläufig)',
    pflicht: true,
    standardRolle: 'steuerberater',
    bibiGenerierbar: false,
    // `bilanz(?!analyse)` schließt Bibis „Bilanzanalyse" aus — die ist eine
    // Auswertung von uns, kein Nachweis des Steuerberaters.
    match: /jahresabschluss|bilanz(?!analyse)/i,
    ausloeser: (c) => c.selbststaendig
  },
  {
    // Businessplan von uns erstellbar (Martin 06.09.2026): Gerüst deterministisch
    // aus Akte + Handelsregister-Snapshot; offene Punkte werden als Rückfragen
    // an den Kunden (Chat/EasyConnect) ausgewiesen, nie erfunden.
    key: 'businessplan',
    label: 'Business Plan',
    pflicht: false,
    standardRolle: 'kunde',
    bibiGenerierbar: true,
    generatorKey: 'businessplan',
    match: /business\s*plan|businessplan/i,
    ausloeser: (c) => c.selbststaendig
  },
  {
    key: 'liquiditaetsplanung',
    label: 'Liquiditätsplanung',
    pflicht: false,
    standardRolle: 'steuerberater',
    bibiGenerierbar: false,
    match: /liquidit/i,
    ausloeser: (c) => c.selbststaendig
  },
  {
    // Handelsregisterauszug von uns abrufbar (Martin 06.09.2026): der bestätigte
    // OpenRegister-Detailsatz der Firma (case.firmaRegister, Firmen-Check) wird
    // als Registerauszug-Entwurf aufbereitet; fehlt er, fragt der Entwurf nach
    // der Firmenzuordnung statt zu raten.
    key: 'hr_auszug',
    label: 'Handelsregisterauszug',
    pflicht: false,
    standardRolle: 'kunde',
    bibiGenerierbar: true,
    generatorKey: 'handelsregisterauszug',
    match: /handelsregister/i,
    ausloeser: (c) => c.selbststaendig
  },
  {
    key: 'gesellschaftsvertrag',
    label: 'Gesellschaftsvertrag',
    pflicht: false,
    standardRolle: 'kunde',
    bibiGenerierbar: false,
    match: /gesellschaftsvertrag|gesellschafterliste/i,
    ausloeser: (c) => c.selbststaendig
  },
  {
    key: 'modernisierungsbeschreibung',
    label: 'Modernisierungsbeschreibung',
    pflicht: true,
    standardRolle: 'kunde',
    bibiGenerierbar: true,
    generatorKey: 'baubeschreibung',
    match: /modernisierungsbeschreibung|sanierungsbeschreibung/i,
    ausloeser: (c) => c.modernisierung
  }
];

/** Bedarfs-Kontext aus dem Vorgang ableiten (Heuristiken wie strategien.js). */
export function baueBedarfKontext(full) {
  const zweck = String(full?.zweck ?? '');
  const immobilien = full?.immobilien ?? [];
  const objekt = immobilien.find((im) => im.typ === 'wunsch') ?? immobilien[0];
  const antragsteller = full?.antragsteller ?? [];
  const objektart = String(objekt?.objektart ?? '').toLowerCase();

  return {
    zweck,
    objekt,
    vermietet: objekt?.nutzung === 'vermietet' || objekt?.nutzung === 'beides',
    etw: /eigentumswohnung|etw|wohnung/.test(objektart),
    neubau: /neubau|bau(en)?\b/i.test(zweck),
    kauf: /kauf/i.test(zweck),
    modernisierung: /modernisier/i.test(zweck),
    anschluss: /anschluss|umschuldung|prolongation/i.test(zweck),
    selbststaendig: antragsteller.some((a) => istSelbststaendig(a.beschaeftigungsart)),
    angestellt: antragsteller.some((a) => {
      const g = (a.beschaeftigungsart ?? '').toLowerCase();

      return (
        g !== '' &&
        !istSelbststaendig(a.beschaeftigungsart) &&
        !/rentner|pension|arbeitslos|hausfrau|hausmann/.test(g)
      );
    })
  };
}

/**
 * Ermittelt den Dokument-Bedarf des Vorgangs inkl. Vorhandenheits-Abgleich.
 * Bibi-Entwürfe zählen nur freigegeben als vorhanden.
 */
export function ermittleDokumentBedarf(full, dokumente, kontext = {}) {
  const ctx = baueBedarfKontext(full);
  const doks = dokumente ?? [];
  const matchText = (d) => `${d?.name ?? ''} ${d?.kategorie ?? ''} ${d?.dokumentTyp ?? ''}`;
  const zaehltAlsVorhanden = (d, def) => {
    if (d?.entwurf !== true) return true;
    if (def.entwurfZaehltAlsNachweis === false) return false;

    return zaehltAlsNachweis(d?.freigabe?.status);
  };
  // Exakter Schlüssel-Match VOR Namens-Regex: Anforderungs-Uploads tragen
  // dokumentSoll = Bedarfs-Key, Bibi-Entwürfe zusätzlich generatorKey.
  //
  // Der generatorKey-Zweig greift nur, wenn KEIN dokumentSoll gesetzt ist
  // (Altbestand): 'baubeschreibung' und 'modernisierungsbeschreibung' teilen
  // denselben Generator — ohne diese Bedingung erschien ein Entwurf in beiden
  // Zeilen und hätte beide grün gemacht.
  const passtZuDef = (d, def) =>
    d?.dokumentSoll === def.key ||
    (!d?.dokumentSoll && !!def.generatorKey && d?.generatorKey === def.generatorKey) ||
    def.match.test(matchText(d));

  return DOKUMENT_SOLL.filter((def) => def.ausloeser(ctx)).map((def) => {
    const treffer = doks.filter((d) => passtZuDef(d, def));

    return {
      key: def.key,
      label: def.label,
      pflicht: def.pflicht,
      standardRolle: def.standardRolle,
      bibiGenerierbar: def.bibiGenerierbar,
      generatorKey: def.generatorKey,
      gegenzeichnungRolle: def.gegenzeichnungRolle,
      entwurfZaehltAlsNachweis: def.entwurfZaehltAlsNachweis !== false,
      // Modulweg (Notarbestellung, EasyImmo, …) — reine NAVIGATION, siehe
      // beschaffungsWege.js. Er macht die Zeile nie selbst grün.
      beschaffungsWeg: beschaffungsWeg(def.key, kontext),
      vorhanden: treffer.some((d) => zaehltAlsVorhanden(d, def)),
      entwurfVorhanden: treffer.some(
        (d) => d?.entwurf === true && !zaehltAlsNachweis(d?.freigabe?.status)
      )
    };
  });
}

/** Bedarfs-Definition per Key (für die Anforderungs-Anlage). */
export function bedarfDefinition(key) {
  return DOKUMENT_SOLL.find((d) => d.key === key) ?? null;
}
