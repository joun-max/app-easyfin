// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — zentrale Textkonstanten.
//
// ⚠ JURISTISCHE FREIGABE OFFEN.
// Alle rechtsnahen bzw. an Partner gerichteten Formulierungen stehen hier
// wörtlich und an EINER Stelle — nicht verstreut im JSX. So kann die Freigabe
// gegen eine einzige Datei laufen und Änderungen wirken überall zugleich.
//
// Quelle: easyhypo/public/bibi-modul.html (Kartei-Texte) sowie
// easyhypo/pages/api/bibi/kriterien-anfrage.ts (Mail-Entwurf).
// Wortlaut unverändert übernommen — bitte NICHT ohne Freigabe umformulieren.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Pflicht-Caveat unter jeder Finanzstärke-Auswertung. Grenzt die Karte
 * gegenüber Anlage- und Bonitätsberatung im aufsichtsrechtlichen Sinn ab.
 */
export const CAVEAT_TEXT =
  'Abschlüsse/Berichte sind rückwärtsgerichtet (oft 6–18 Monate alt) und aggregiert; sie zeigen die strukturelle Kapazität/Stabilität, nicht die aktuelle Einzelfall-Politik. Bei Wesentlichkeit mit dem Partner verifizieren. Keine Anlage- oder Bonitätsberatung im aufsichtsrechtlichen Sinn.';

/** Abgrenzung Auszahlungsmodalität ↔ Provisionsstruktur (Reiter „Vertrieb & Anbindung"). */
export const HINWEIS_AUSZAHLUNG_VORSPANN = 'Hinweis: Hier wird nur die ';
export const HINWEIS_AUSZAHLUNG_MITTE = ' erfasst. Die vollständige ';
export const HINWEIS_AUSZAHLUNG_SCHLUSS = ' gehört in EasyBill.';

/** Badge auf der Provisionskarte der Übersicht. */
export const BADGE_EASYBILL = 'Struktur in EasyBill';

/** Reiter „Konditionen (EP2)". */
export const ZINSRASTER_TITEL = '📈 Konditionen (EP2) — gemessene Zinsraster';
export const ZINSRASTER_ERKLAERUNG =
  'Aus dem EP2-Pricing-Sweep abgeleitet (BibiKondition → Raster je Produkt): Sollzins über Beleihungsauslauf, dazu Zinsbindungs-/Volumen-Margen, sofern gemessen. Beobachtungsdaten — kein Angebot.';
export const ZINSRASTER_LEER =
  'Für diesen Anbieter liegen noch keine EP2-Raster vor. Sie entstehen aus dem Pricing-Sweep (scripts/ep2-pricing: Sweep → Seed → Derive).';

/** Reiter „Kriterien (QP)". */
export const QP_TITEL = '📋 Kriterien (Qualitypool)';
export const QP_LEER =
  'Für diesen Anbieter liegen noch keine QP-Kriterien vor. Sie entstehen aus dem MYQ-Extraktionslauf (scripts/qp-kriterien: Extraktor → Seed).';

/** Reiter „Reverse Engineering". */
export const REVERSE_TITEL = '🔍 Reverse Engineering — Kriterien aus Fällen lernen';
/**
 * Erklärzeile über der Hinweis-Erfassung. Funktion statt Konstante, weil der
 * Biber seit dem Namens-Feature so heißt, wie der Vermittler ihn getauft hat
 * (useBiberName). Wortlaut sonst unverändert — juristische Freigabe offen.
 *
 * @param {string} [name] Wunschname; ohne Angabe der Standard 'Bibi'.
 */
export const reverseErklaerung = (name = 'Bibi') =>
  `Europace bewertet je Fall 52 Parameter, zeigt aber nur Verletzungen. Hinweisblöcke aus EP2/Prohyp hier einfügen — ${name} lernt daraus die Annahmebereiche dieses Anbieters.`;
export const REVERSE_PLATZHALTER =
  'z. B.\n5 von 10 eingereichten Finanzierungen wie diese wurden beim Produktanbieter angenommen.\n• Das Baujahr des Objektes liegt außerhalb des empfohlenen Bereiches.\n• Der Beleihungsauslauf der Immobilie liegt außerhalb des üblichen Bereiches.';
export const REVERSE_ANFRAGE_TITEL = 'Kriterien-Abfrage per Mail (Entwurf — Versand nur manuell)';

/**
 * Mail-Entwurf „offene Kriterien" — an den Produktanbieter gerichtet.
 * Wortlaut 1:1 aus easyhypo/pages/api/bibi/kriterien-anfrage.ts.
 *
 * ⚠ Wird NUR als ENTWURF erzeugt (Zwischenablage / mailto). Kein automatischer
 * Versand, kein SMTP — der Nutzer verschickt selbst. Signatur und Absender sind
 * Teil des freigabepflichtigen Textes.
 */
export const ANFRAGE_MAX_KRITERIEN = 15;

export function anfrageBetreff(bankName) {
  return `Rückfrage Finanzierungskriterien – ${bankName}`;
}

/**
 * @param {string[]} offeneKriterien  Zeilen der Form „  • <Name> (<Bereich>)"
 */
export function anfrageInhalt(kriterienZeilen) {
  return `Sehr geehrte Damen und Herren,

für die Zusammenarbeit in der Baufinanzierungsvermittlung pflegen wir die Annahme- und Finanzierungskriterien unserer Produktpartner in unserer internen Wissensdatenbank. Zu folgenden Punkten liegen uns für Ihr Haus noch keine verlässlichen Angaben vor:

${kriterienZeilen}

Wir würden uns freuen, wenn Sie uns hierzu Ihre aktuellen Regelungen (gern als Kriterienkatalog/Herauslagekriterien-Dokument) zukommen lassen.

Mit freundlichen Grüßen
Martin Petter
Kredithaus24 / EasyFin`;
}

/** Begleithinweis der Entwurfsantwort (Original, wörtlich). */
export const ANFRAGE_HINWEIS = 'ENTWURF — Versand erfolgt manuell nach Freigabe';

/* ── Kriterien-Anfrage mit Nachfassen (Bereich „Kriterien-Anfrage", 01.10.2026) ──
 *
 * ⚠ JURISTISCHE FREIGABE OFFEN — die Nachfass-Texte sind NEU (nicht aus
 * easyhypo). Versand nur halbautomatisch: jede Mail liegt in der Freigabeliste
 * und geht erst nach Klick des Vermittlers raus.
 *
 * Die Erstanfrage nutzt den Wortlaut von anfrageInhalt() oben unverändert —
 * nur die feste Signatur „Martin Petter / Kredithaus24" wird beim Versand durch
 * den Gruß des Absenders ersetzt: Die Mail geht über das Postfach des
 * jeweiligen Nutzers (mandantenfähig), dessen Signatur sendeMail() anhängt.
 */

/** Erstanfrage für den Versand: Wortlaut wie anfrageInhalt(), Gruß des Absenders. */
export function anfrageVersandInhalt(kriterienZeilen, gruss) {
  return anfrageInhalt(kriterienZeilen).replace(
    /Mit freundlichen Grüßen\nMartin Petter\nKredithaus24 \/ EasyFin$/,
    gruss
  );
}

/**
 * Nachfass-Mail. Stufe 1 = freundliche Erinnerung, Stufe 2 = letzte Erinnerung
 * mit ausdrücklichem „wir melden uns dann nicht erneut" (Abmeldeweg).
 *
 * @param {number} stufe        1 | 2
 * @param {string} gruss        Grußzeile(n) des Absenders
 * @param {string} original     Text der Erstanfrage (wird zitiert)
 * @param {string} datumErst    Versanddatum der Erstanfrage (TT.MM.JJJJ)
 */
export function nachfassInhalt(stufe, gruss, original, datumErst) {
  const kern =
    stufe >= 2
      ? `wir kommen ein letztes Mal auf unsere Anfrage vom ${datumErst} zurück (unten angefügt). Gibt Ihr Haus Kriterienkataloge grundsätzlich nicht an Vermittler heraus, genügt uns eine kurze Rückmeldung oder der Hinweis, an wen wir uns stattdessen wenden dürfen — wir melden uns dann zu diesem Thema nicht erneut.`
      : `am ${datumErst} hatten wir Sie um Ihre aktuellen Annahme- und Finanzierungskriterien gebeten (unsere Nachricht unten). Da uns bisher keine Rückmeldung vorliegt, erlauben wir uns eine kurze Erinnerung. Uns genügt der vorhandene Kriterienkatalog bzw. das Dokument mit Ihren Herauslagekriterien — gern auch der Hinweis, an wen wir uns stattdessen wenden dürfen.`;

  return `Sehr geehrte Damen und Herren,

${kern}

${gruss}

----- Ursprüngliche Nachricht vom ${datumErst} -----
${original}`;
}

/** Hinweiszeile im Bereich (über der Freigabeliste). */
export const KRITERIENANFRAGE_HINWEIS =
  'Halbautomatisch: Bibi erstellt Erstanfragen und Nachfass-Mails selbst, versendet aber erst nach deiner Freigabe — über dein eigenes EasyConnect-Postfach. Antworten erkennt Bibi im Postfach; dann endet das Nachfassen. Texte: juristische Freigabe offen.';

/** Leerzustände und Hinweise der Kartei (wörtlich aus dem Original). */
export const TEXTE = {
  listeLeer: 'Keine Anbieter in dieser Auswahl',
  keinAnbieterGewaehlt: 'Wähle einen Anbieter aus',
  keinBestand: 'Bitte zuerst einen Anbieter hinzufügen',
  suchePlatzhalter: 'Suchen…',
  anbieterHinzufuegen: 'Produktanbieter hinzufügen',
  bausparTarifpflege: '🏗️ Bauspar-Tarifpflege öffnen',
  infoLeer: 'Keine Angaben hinterlegt — über „Bearbeiten" ergänzen.',
  keineAngaben: 'Keine Angaben',
  notizenLeer: 'Noch keine Notizen',
  kontakteLeer: 'Noch keine Kontakte erfasst',
  dokumenteLeer: 'Noch keine Dokumente',
  produkteLeer: 'Keine Produkte',
  nichtSynchronisiert: 'Anbieter noch nicht synchronisiert.',
  laedt: 'Lädt …',
  notizenKarte: '📝 Vermittler-Notizen & Erfahrungen',
  badgeEasybill: BADGE_EASYBILL,
  auszahlungDarlehen: '💸 Auszahlungsmodalität (Darlehen)',
  auszahlungProvision: '💼 Provisions-Auszahlung',
  dokumenteKopf: 'Dokumente · Konditionsblätter, Schulungen, Vereinbarungen',
  finanzTitel: '📊 Finanzstärke — Jahresabschluss-Analyse',
  finanzLeer:
    'Noch keine Jahresabschlüsse hinterlegt. Lade eine Bilanz hoch — die Kennzahlen werden automatisch analysiert.',
  pipelineLeer:
    'Noch keine Partner in der Pipeline — setze im Block H einen Beziehungsstatus, dann erscheinen sie hier.',
  hinweisBausparkassen:
    'Hinweis: Bausparkassen sind Kreditinstitute → Finanzstärke wird wie bei Banken bewertet (Reiter „Finanzstärke").',
  hinweisEnergie:
    'Hinweis: Strom-/Gasanbieter werden über easyPower angebunden. Anschreiben-Entwurf & Tarifpflege siehe Reiter „Vertrieb & Anbindung".',
  hinweisGewerbe:
    'Hinweis: Anbindung, Status und Anschreiben werden im Reiter „Gewerbe" gepflegt; der Versand über das eigene Postfach läuft auf ',
  hinweisFuchskredit:
    'Beispiel R+V: Gewerbekundenprodukt, das eine Kreditlinie bis ~1,5 Mio. € bereitstellen kann (Anbindungsweg & exakte Konditionen verifizieren).',
  produkteImReiter: 'Produkte im Reiter „Produkte" pflegen.'
};

/** Fallback-Text im Typ-Profil, wenn die Kategorie keinen Block kennt. */
export function typProfilFallback(kategorie) {
  return `Für Partner-Typ „${kategorie || '—'}" sind keine typ-spezifischen Felder definiert. Bitte zunächst über „Bearbeiten" eine passende Kategorie (Bank / Versicherung / Bausparkasse / KVG) zuweisen.`;
}
