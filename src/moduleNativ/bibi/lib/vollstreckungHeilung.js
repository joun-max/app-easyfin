// Portiert aus easyhypo: lib/bibi/vollstreckungHeilung.ts (Texte WÖRTLICH übernommen).
// ─── BIBI-WISSEN: Zwangsvollstreckungs-Verlauf — Heilung/Wiederaufnahme & Begriffe ───
// Bankübliche Praxis, wie mit einer Wiederaufnahme der Zahlung je Verfahrensstufe
// umgegangen wird, plus Detail-Erklärungen einzelner Begriffe.
//
// Gespiegelt in easyhypo (lib/bibi/vollstreckungHeilung.ts + public/easybaufi-workflow.html,
// BIBI_ZV_WISSEN) — alle Stellen synchron halten. Bank-/regional-spezifische
// Erkenntnisse aus Vorgängen (z. B. aus Bibi-Mail-Ingest oder Sanierungsverhandlungen)
// hier ergänzen.
//
// Hinweis: vereinfachte Darstellung banküblicher Praxis — keine Rechtsberatung.
// ⚑ Kundengerichtete/rechtsnahe Texte: unverändert aus dem Original übernommen,
//   juristische Freigabe steht aus — NICHT neu formulieren.

/**
 * Schlüssel je Verfahrensstufe des ZV-Zeitstrahls (im Original der Union-Typ ZvStufe).
 * @type {string[]}
 */
export const ZV_STUFEN = [
  'verzug',
  'darlehenskuendigung',
  'grundschuldkuendigung',
  'titel',
  'klage',
  'aufgebot',
  'zvantrag',
  'zwangsverwaltung',
  'verkehrswert',
  'termin',
  'zuschlag'
];

/** Was bei Wiederaufnahme der Zahlung auf dieser Stufe passiert (Heilung/Rückabwicklung) */
export const ZV_HEILUNG = {
  verzug:
    'Vollständige Nachzahlung der offenen Raten heilt sofort — der Vertrag läuft unverändert weiter. Banken sind hier am kooperativsten (Stundung, Ratenplan, Tilgungsaussetzung gängig); ein SCHUFA-Mahnmerkmal kann bleiben, wird aber als erledigt geführt.',
  darlehenskuendigung:
    'Zahlt der Verbraucher binnen 2 Wochen nach der Kündigung die Rückstände, wird die Kündigung kraft Gesetz unwirksam (§ 498 Abs. 2 BGB). Danach nur noch per „Wiederinvollzugsetzung": die Bank nimmt die Kündigung gegen Ausgleich aller Rückstände + Mahn-/Rechtskosten zurück — praxisüblich, solange noch kein Titel läuft.',
  grundschuldkuendigung:
    'Wird das gesicherte Darlehen wieder bedient, entfällt der Sicherungszweck — die Bank nimmt die Grundschuldkündigung im Rahmen der Sicherungsabrede zurück. Die Grundschuld bleibt als Sicherheit bestehen, es entstehen keine bleibenden Nachteile.',
  titel:
    'Ein bereits erwirkter Titel (§ 800 ZPO) bleibt bestehen, wird aber nicht genutzt, solange gezahlt wird. Die Bank hält ihn als Druckmittel in der Hinterhand; bei erneutem Ausfall kann sie ohne neuen Titel sofort vollstrecken.',
  klage:
    'Wird während des Klageverfahrens gezahlt, erklären beide Seiten den Rechtsstreit meist für erledigt. Die bis dahin entstandenen Gerichts- und Anwaltskosten trägt in der Regel der Schuldner.',
  aufgebot:
    'Ein laufendes Aufgebotsverfahren wird für erledigt erklärt, sobald der Brief wieder auftaucht oder die Forderung ausgeglichen ist; die Verfahrenskosten bleiben beim Schuldner.',
  zvantrag:
    'Auf Schuldnerantrag kann das Verfahren einstweilen eingestellt werden (§ 30a ZVG, max. 6 Monate), wenn eine Lösung absehbar ist — oder mit Bewilligung der Bank (§ 75 ZVG) gegen Ratenplan/Ausgleich. Der ZV-Vermerk wird nach Aufhebung gelöscht. Banken bewilligen dies häufig, um die teure Versteigerung zu vermeiden.',
  zwangsverwaltung:
    'Bei Ausgleich der Rückstände wird die Zwangsverwaltung aufgehoben (§ 161 Abs. 4 ZVG); der Eigentümer erhält die Mietverwaltung zurück.',
  verkehrswert:
    'Auch nach Verkehrswert-Festsetzung ist eine Einstellung/Aufhebung noch möglich (Ratenplan mit der Bank oder Ablösung der Gesamtforderung). Ein freihändiger Verkauf mit Zustimmung der Bank bringt meist einen höheren Erlös als die Versteigerung.',
  termin:
    'Bis zur Zuschlagserteilung im Termin kann die Versteigerung durch Zahlung der gesamten Forderung + Verfahrenskosten („Ablösung") noch abgewendet werden — der letzte Ausstieg.',
  zuschlag:
    'Ab Zuschlagserteilung ist der Eigentumsübergang endgültig (§ 90 ZVG) und nicht mehr durch Zahlung umkehrbar. Ein über den Erlös hinaus offener Restbetrag bleibt als unbesicherte Forderung bestehen.'
};

/**
 * @typedef {Object} ZvErklaerung
 * @property {string} titel
 * @property {string} html HTML-Fließtext für das Erklär-Popup
 */

/** Detail-Erklärungen einzelner Begriffe (Popup „Was bedeutet das?") */
export const ZV_ERKLAERUNG = {
  grundschuldkuendigung: {
    titel: 'Was ist die Kündigung der Grundschuld?',
    html: `
      <p><b>Kurz:</b> Damit die Bank aus der Grundschuld die Zwangsversteigerung betreiben darf, muss die Grundschuld fällig sein. Fällig wird sie erst 6 Monate nach einer gesonderten Kündigung (§ 1193 BGB) — deshalb kündigt die Bank die Grundschuld als eigenen Akt, zusätzlich zum Darlehen.</p>
      <p><b>Grundschuld ≠ Darlehen.</b> Eine Grundschuld ist ein abstraktes Grundpfandrecht — nicht fest an eine bestimmte Forderung gekoppelt. Sie sichert das Darlehen über einen separaten Vertrag, die Sicherungsabrede. Kündigung des Darlehens (§ 498 BGB) stellt die Rückzahlungsforderung fällig; Kündigung der Grundschuld (§ 1193 BGB) macht das Sicherungsrecht verwertbar. Beide laufen parallel, sind aber rechtlich unabhängig.</p>
      <p>Die 6-Monats-Frist (2008, Risikobegrenzungsgesetz) kann nicht verkürzt werden und schützt den Schuldner: in diesem halben Jahr kann die Verwertung durch Zahlung oder Einigung noch abgewendet werden.</p>
      <p><b>Bankpraxis:</b> Institute kündigen die Grundschuld oft vorsorglich zeitgleich mit dem Darlehen, um die Frist nicht zu verlieren — auch wenn sie noch auf eine Einigung hoffen. Wird wieder gezahlt, wird die Kündigung im Rahmen der Sicherungsabrede zurückgenommen; die Grundschuld bleibt unverändert als Sicherheit bestehen.</p>`
  }
};

/**
 * Heilungstext zu einer Stufe (Leerstring bei unbekannter Stufe).
 * Neu ergänzter Zugriffshelfer — im Original wurde direkt auf ZV_HEILUNG zugegriffen.
 * @param {string} stufe
 * @returns {string}
 */
export function zvHeilungFuer(stufe) {
  return ZV_HEILUNG[stufe] || '';
}

/**
 * Detail-Erklärung zu einer Stufe (null, wenn keine hinterlegt ist).
 * @param {string} stufe
 * @returns {{titel: string, html: string}|null}
 */
export function zvErklaerungFuer(stufe) {
  return ZV_ERKLAERUNG[stufe] || null;
}
