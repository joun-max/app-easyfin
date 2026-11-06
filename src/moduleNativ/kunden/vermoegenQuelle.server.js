/**
 * ── Vermögensübersicht des Kunden aus dem besten EasyBaufi-Fall ──────────────
 *
 * Martins Auftrag 21.08.2026: die Vermögensbilanz des Antragstellers soll in
 * der KUNDENÜBERSICHT stehen („direkt nach der Übersicht oder sogar noch in
 * der Übersicht, sodass man sie dort einblenden oder ausblenden kann").
 *
 * QUELLENREGEL (Martins Wortlaut auf die Rückfrage, welcher Fall gilt):
 * „immer die aktuellste mit den vollständigsten Objekten" — ein Kunde hat
 * viele Fälle (Mirani: 34), die Bilanz hängt aber am Antragsteller EINES Falls.
 * Umgesetzt als Rangfolge: erst die Güte der erfassten Objekte und Positionen,
 * bei Gleichstand das jüngere Datum. Ein frisch angelegter, noch leerer Fall
 * verdrängt damit NIE eine gepflegte Akte.
 *
 * Reine Logik (Assertions über den aliasLoader). Die Formeln kommen
 * unverändert aus der Pro-Rechenschicht — hier wird NICHT nachgerechnet, nur
 * die Datenstruktur zusammengesetzt, die computeHaushaltBilanz erwartet. Die
 * Listen sind Pro + Klassik über leseBilanzDaten().vereint — dieselben Listen,
 * mit denen die Pro-Bilanz (berechneBilanzVoll) rechnet.
 */
import { computeHaushaltBilanz } from '../../pro/nativ/proAnalyseRechnen.js';
import {
  finanzierungsobjektAktivwert,
  leseBilanzDaten
} from '../../pro/nativ/module/bilanz-vollausbau/bilanzDatenquelle.js';

/** Punktzugriff ohne Fremdabhängigkeit (Muster feldWerkzeuge.liesPfad). */
export function liesPfad(objekt, pfad) {
  return String(pfad ?? '')
    .split('.')
    .reduce((o, teil) => (o == null ? undefined : o[teil]), objekt);
}

function zahl(w) {
  const n = Number(w);

  return Number.isFinite(n) ? n : 0;
}

/**
 * Datenstruktur für computeHaushaltBilanz.
 *
 * Bis 30.09.2026 las die Kurzbilanz NUR proAnalyse.* — Klassik-Erfassungen
 * (Bankguthaben, Darlehen der Bestandsobjekte, Ratenkredite) fehlten, Reinver-
 * mögen und Schuldendienst wichen von der Pro-Bilanz ab (Fall 102398: 15
 * Klassik-Darlehen, 1,79 Mio. € Passiva zu wenig). Jetzt Pro + Klassik über
 * leseBilanzDaten().vereint, dedupliziert wie in berechneBilanzVoll; die
 * Feldnamen (saldo/stand/rkw/marktwert/restschuldAktuell/restschuld/rate)
 * passen 1:1 zu computeHaushaltBilanz. Fahrzeuge und Beteiligungen führt auch
 * die Pro-Bilanz nur unter proAnalyse.
 */
export function bilanzDatenAusFall(fall) {
  const P = 'proAnalyse';
  const { vereint, immobilien } = leseBilanzDaten(fall ?? {});

  return {
    bankKonten: vereint.bankKonten,
    bausparVertraege: vereint.bausparVertraege,
    lvVertraege: vereint.lvVertraege,
    depotVermoegen: vereint.depotVermoegen,
    sachwertVermoegen: vereint.sachwertVermoegen,
    fahrzeuge: liesPfad(fall, `${P}.fahrzeuge`) ?? [],
    beteiligungen: liesPfad(fall, `${P}.beteiligungen`) ?? [],
    immobilien,
    immoDarlehen: vereint.immoDarlehen,
    // Gegenwert der FO-Darlehen (Anschlussfinanzierung): computeHaushaltBilanz
    // liest d.finanzierungsobjektWert — ohne ihn stünde das FO-Darlehen in den
    // Passiva, das Objekt aber nicht in den Aktiva (Review 30.09.2026).
    finanzierungsobjektWert: finanzierungsobjektAktivwert(fall, vereint.immoDarlehen),
    verbindlichkeiten: vereint.verbindlichkeiten,
    at1Netto: zahl(
      liesPfad(fall, 'households.0.applicants.firstApplicant.financialData.monthlyIncome')
    ),
    at2Netto: zahl(
      liesPfad(fall, 'households.0.applicants.secondApplicant.financialData.monthlyIncome')
    )
  };
}

/**
 * Güte eines Falls als Vermögensquelle.
 *
 * `objekte` zählt NUR Bestandsimmobilien, die tatsächlich etwas aussagen
 * (Adresse ODER Marktwert) — ein leerer Platzhalter darf keinen Fall gewinnen
 * lassen. `positionen` zählt die übrigen Vermögens- und Schuldenlisten.
 * Der Gesamtwert gewichtet Objekte doppelt: Martins Regel nennt ausdrücklich
 * die „vollständigsten Objekte", nicht die vollständigsten Konten.
 */
export function fallGuete(fall) {
  const d = bilanzDatenAusFall(fall);
  const objekte = (d.immobilien ?? []).filter((i) => {
    const adresse = [i?.str, i?.ort].filter(Boolean).length > 0;

    return adresse || zahl(i?.marktwert) > 0;
  }).length;

  const positionen =
    (d.bankKonten?.length ?? 0) +
    (d.bausparVertraege?.length ?? 0) +
    (d.lvVertraege?.length ?? 0) +
    (d.depotVermoegen?.length ?? 0) +
    (d.sachwertVermoegen?.length ?? 0) +
    (d.fahrzeuge?.length ?? 0) +
    (d.beteiligungen?.length ?? 0) +
    (d.immoDarlehen?.length ?? 0) +
    (d.verbindlichkeiten?.length ?? 0);

  const einkommen = d.at1Netto > 0 || d.at2Netto > 0 ? 1 : 0;

  return { objekte, positionen, einkommen, punkte: objekte * 2 + positionen + einkommen };
}

/**
 * Besten Fall wählen: mehr Substanz schlägt jüngeres Datum, bei Gleichstand
 * gewinnt der jüngere Stand. Fälle ganz ohne Substanz (0 Punkte) kommen NIE
 * zurück — lieber keine Bilanz als eine aus Nullen.
 *
 * @param {Array<{fall:object, meta:{fallId?:string, caseId?:string, stand?:string}}>} kandidaten
 */
export function besterFall(kandidaten) {
  const bewertet = (kandidaten ?? [])
    .filter((k) => k && k.fall)
    .map((k) => ({ ...k, guete: fallGuete(k.fall) }))
    .filter((k) => k.guete.punkte > 0);

  if (!bewertet.length) return null;

  bewertet.sort(
    (a, b) =>
      b.guete.punkte - a.guete.punkte ||
      String(b.meta?.stand ?? '').localeCompare(String(a.meta?.stand ?? ''))
  );

  return { ...bewertet[0], geprueft: (kandidaten ?? []).length, brauchbar: bewertet.length };
}

/**
 * Fertige Antwortform: Bilanz + Herkunft + die Objektliste, damit die Karte
 * zeigen kann, WORAUF die Zahlen beruhen.
 */
export function vermoegensSicht(kandidaten) {
  const gewinner = besterFall(kandidaten);
  if (!gewinner) {
    return { bilanz: null, quelle: null, objekte: [], geprueft: (kandidaten ?? []).length };
  }

  const d = bilanzDatenAusFall(gewinner.fall);

  return {
    /**
     * Die VOLLE Fallakte des Gewinners — die Kundenakte rendert damit die
     * echte Pro-Bilanz (BilanzVollausbau), nicht eine Nachbau-Ansicht
     * (Martin 21.08.2026: „die vollständige schöne vermögensansicht von pro").
     * Nur lesend: die Kundenakte reicht kein `aendere` durch.
     */
    fall: gewinner.fall,
    at2Vorhanden: Boolean(
      liesPfad(gewinner.fall, 'households.0.applicants.secondApplicant.personData')
    ),
    bilanz: computeHaushaltBilanz(d),
    quelle: {
      caseId: String(gewinner.meta?.caseId ?? ''),
      fallId: String(gewinner.meta?.fallId ?? ''),
      stand: String(gewinner.meta?.stand ?? ''),
      guete: gewinner.guete
    },
    objekte: (d.immobilien ?? []).map((i, index) => ({
      bezeichnung: [i?.str, i?.nr, i?.ort].filter(Boolean).join(' ') || `Immobilie ${index + 1}`,
      typ: i?.typ ?? '',
      marktwert: zahl(i?.marktwert),
      mieteinnahmen: zahl(i?.mieteinnahmen)
    })),
    geprueft: gewinner.geprueft,
    brauchbar: gewinner.brauchbar
  };
}
