// ─────────────────────────────────────────────────────────────────────────────
// Soll-Katalog der erweiterten Finanzierungskriterien — Port von
// easyhypo/lib/bibiKriterien.ts (Quelle: Europace-Übersicht).
//
// typ: 'Information' (deskriptiv) | 'Machbarkeit' (ja/nein/Bedingungen).
// Der Katalog ist die Soll-Seite der Kriterien-Matrix (./kriterienMatrix.js):
// jedes Kriterium ohne hinterlegte BankRegel zählt konservativ als ungeprüft.
// ─────────────────────────────────────────────────────────────────────────────

export const BIBI_KRITERIEN_KATALOG = [
  // Antragsteller
  { bereich: 'Antragsteller', name: 'Anforderungen Kapitalanleger', typ: 'Information' },
  {
    bereich: 'Antragsteller',
    name: 'Ansatz Einnahmen aus freiberuflicher Tätigkeit',
    typ: 'Information'
  },
  {
    bereich: 'Antragsteller',
    name: 'Ansatz Einnahmen aus selbständiger Tätigkeit',
    typ: 'Information'
  },
  { bereich: 'Antragsteller', name: 'Ansatz Pflegegeld', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Ansatz sonstige Einkünfte', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Ansatz Überstunden/Schichtzulagen', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Auszubildende', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Befristung Beschäftigungsverhältnis', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Darlehensnehmer muss Eigentümer werden', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Eigentümer muss Darlehensnehmer werden', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Einkommen in Fremdwährung', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Elternzeit/Elterngeld', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'GbR/eGbR als Darlehensnehmer', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Geschäftsführende Gesellschafter', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Grenzgänger', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Krankengeld', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Kunde wohnt mietfrei', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Kurzarbeitergeld', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Mieteinnahmen', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Mieteinnahmen aus Ferienobjekten', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Mieteinnahmen aus Mietpool', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Mitverpflichtung Ehepartner', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Privatiers', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Rentenbetrachtung', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Schufaeintrag', typ: 'Machbarkeit' },
  { bereich: 'Antragsteller', name: 'Sitz des Arbeitgebers', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Sprache', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Verschuldungsgrad', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Wohnsitz', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Zeitsoldaten', typ: 'Machbarkeit' },
  // Immobilie
  { bereich: 'Immobilie', name: 'Baujahr', typ: 'Information' },
  { bereich: 'Immobilie', name: 'Bauweise', typ: 'Information' },
  { bereich: 'Immobilie', name: 'Bergschadensverzicht', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Einzellage außerhalb des Ortes', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Ferienobjekt', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Gewerbeobjekt', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Grundstück', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Immobilie im Ausland', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Lage im Gewerbegebiet', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Lage im Mischgebiet', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Liebhaber-/Luxusobjekt', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'maximale Anzahl Einheiten Eigentumswohnung', typ: 'Information' },
  { bereich: 'Immobilie', name: 'maximale Anzahl Einheiten Mehrfamilienhaus', typ: 'Information' },
  { bereich: 'Immobilie', name: 'Mobilheim/Tinyhaus', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Objekt aus Zwangsversteigerung', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Objektbewertung und Wertgutachten', typ: 'Information' },
  { bereich: 'Immobilie', name: 'Pfandtausch möglich', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Pflegeimmobilie/betreutes Wohnen', typ: 'Machbarkeit' },
  { bereich: 'Immobilie', name: 'Resthof', typ: 'Machbarkeit' },
  // Prozesse
  { bereich: 'Prozesse', name: 'Blankoauszahlung', typ: 'Information' },
  { bereich: 'Prozesse', name: 'Erstellung und Versand Darlehensvertrag', typ: 'Information' },
  { bereich: 'Prozesse', name: 'KfW-Kreditinstitutsnummer', typ: 'Information' },
  { bereich: 'Prozesse', name: 'Kundenschutz', typ: 'Information' },
  { bereich: 'Prozesse', name: 'Legitimation', typ: 'Information' },
  { bereich: 'Prozesse', name: 'MaBV-Bürgschaft', typ: 'Information' },
  { bereich: 'Prozesse', name: 'Prozess Auszahlung', typ: 'Information' },
  { bereich: 'Prozesse', name: 'Prozess Auszahlung bei Bauvorhaben', typ: 'Information' },
  { bereich: 'Prozesse', name: 'Unterschriftsmöglichkeiten', typ: 'Information' },
  { bereich: 'Prozesse', name: 'Verzicht Forderungsverkauf', typ: 'Information' },
  // Vorhaben
  { bereich: 'Vorhaben', name: 'Einzelgewerkvergabe bei Bauvorhaben', typ: 'Machbarkeit' },
  { bereich: 'Vorhaben', name: 'Familienverkauf', typ: 'Information' },
  { bereich: 'Vorhaben', name: 'Fremdwährungsdarlehen', typ: 'Machbarkeit' },
  { bereich: 'Vorhaben', name: 'Kernsanierung', typ: 'Machbarkeit' },
  { bereich: 'Vorhaben', name: 'Nachrangdarlehen akzeptiert', typ: 'Machbarkeit' },
  { bereich: 'Vorhaben', name: 'Prolongation', typ: 'Information' },
  { bereich: 'Vorhaben', name: 'Regionale Förderdarlehen', typ: 'Information' },
  { bereich: 'Vorhaben', name: 'Tilgungsaussetzung', typ: 'Information' },
  { bereich: 'Vorhaben', name: 'Tilgungsbeginn', typ: 'Information' },
  { bereich: 'Vorhaben', name: 'Umschuldung vor Ablauf der Zinsbindung', typ: 'Machbarkeit' }
];

export default BIBI_KRITERIEN_KATALOG;
