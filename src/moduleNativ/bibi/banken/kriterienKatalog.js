// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — Soll-Katalog der erweiterten Finanzierungskriterien.
//
// 1:1-Port von easyhypo/lib/bibiKriterien.ts (Quelle: Europace-Übersicht,
// bereitgestellt 12.06.2026). Grundlage des Reiters „Reverse Engineering":
// Beobachtungen aus Fällen + Lückenanalyse je Produktanbieter.
//
// typ: 'Information' (deskriptiv) | 'Machbarkeit' (ja/nein/Bedingungen)
// bereich: 'Antragsteller' | 'Immobilie' | 'Prozesse' | 'Vorhaben'
//
// Diese Datei wird SERVERSEITIG (API-Route) und im Browser (Bereichsfilter)
// genutzt — deshalb keine React-Abhängigkeit.
// ─────────────────────────────────────────────────────────────────────────────

/** Anzeigereihenfolge der Bereiche im Kriterien-Katalog. */
export const KRITERIEN_BEREICHE = ['Antragsteller', 'Immobilie', 'Prozesse', 'Vorhaben'];

export const BIBI_KRITERIEN_KATALOG = [
  // Antragsteller
  { bereich: 'Antragsteller', name: 'Anforderungen Kapitalanleger', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Ansatz Einnahmen aus freiberuflicher Tätigkeit', typ: 'Information' },
  { bereich: 'Antragsteller', name: 'Ansatz Einnahmen aus selbständiger Tätigkeit', typ: 'Information' },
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
