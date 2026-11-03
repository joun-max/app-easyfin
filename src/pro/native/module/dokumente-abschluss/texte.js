// ─────────────────────────────────────────────────────────────────────────────
// Zentrale Text-Konstanten des Pro-Bereichs „Dokumente & Abschluss".
//
// ⚠ RECHTSNAHE / KUNDENGERICHTETE TEXTE — JURISTISCHE FREIGABE OFFEN.
// Alle Formulierungen sind wörtlich aus easybaufi-workflow.html übernommen
// (Fundstellen je Konstante annotiert). Sie stehen bewusst NUR hier, damit die
// Freigabe an einer Stelle nachgezogen werden kann und kein Modul eigene
// Varianten erfindet.
// ─────────────────────────────────────────────────────────────────────────────

/** Wahrheitserklärung am Ende der Selbstauskunft (Original 11901). */
export const SELBSTAUSKUNFT_ERKLAERUNG =
  'Die vorstehenden Angaben wurden nach bestem Wissen und Gewissen gemacht und sind ' +
  'vollständig und wahrheitsgemäß. Änderungen der wirtschaftlichen Verhältnisse werden ' +
  'unverzüglich mitgeteilt. Die Bank ist berechtigt, die Angaben zu überprüfen ' +
  // \u00A0 = geschütztes Leerzeichen (im Original als &nbsp; gesetzt). Bewusst
  // als Escape geschrieben statt als unsichtbares Zeichen im Quelltext: es
  // verhindert den Zeilenumbruch zwischen "u." und "a." bzw. "§" und "34i".
  '(u.\u00A0a. SCHUFA, Arbeitgeber, Handelsregister).';

/** § 34i-GewO-Fußzeile der Selbstauskunft (Original 11907). */
export const SELBSTAUSKUNFT_FOOTER = (heute) =>
  `Erstellt mit EasyFin · Kredithaus24 — Vermittler nach §\u00A034i GewO. ` +
  `Dieses Dokument gibt den Erfassungsstand zum ${heute} wieder.`;

/** Erläuterung zu den Zusatzmodul-Analysen der Vollversion (Original 11852). */
export const SELBSTAUSKUNFT_ANALYSE_HINWEIS =
  'Grundschuldzins-Kapitalisierung nach bankabhängigen Bibi-Richtwerten ' +
  '(§ 10 Abs. 1 Nr. 4 ZVG), Vollstreckungs-Deckungsanalyse je Grundschuld ' +
  '(Pauschalansätze: Erlös ~85 % Marktwert, Verfahrenskosten ~5 %), ' +
  'Einkommens-Normalisierung Selbständiger (Jahresnetto ÷ 12), bankanrechenbare ' +
  'Nebeneinkünfte. Richtwerte — die finanzierende Bank prüft im Einzelfall.';

/**
 * Freigabevorbehalt der vollständigen Selbstauskunft (Martin 01.10.2026:
 * „Freigabevorbehalt-Hinweis für juristische Texte"). Steht sichtbar im
 * Dokument, bis die juristische Freigabe der Texte dieses Moduls vorliegt.
 */
export const SELBSTAUSKUNFT_FREIGABE_HINWEIS =
  'Freigabevorbehalt: Erklärung, Hinweise und Fußzeile dieses Dokuments sind Entwurfstexte ' +
  'und stehen unter dem Vorbehalt der juristischen Freigabe. Rechenwerte und Analysen sind ' +
  'Vermittler-Hilfsmittel; maßgeblich ist die Prüfung der finanzierenden Bank.';

/** Kachel-Texte der Druckvarianten-Auswahl (Original 11680–11689). */
export const SELBSTAUSKUNFT_VARIANTEN = [
  {
    modus: 'kompakt',
    icon: '📊',
    titel: 'Finanzübersicht (konsolidiert)',
    text:
      'Kompakte Bankvorlage: Haushalts-Kennzahlen, Einkommens-Zusammensetzung, ' +
      'Vermögens- und Verbindlichkeits-Summen — 1–2 Seiten.'
  },
  {
    modus: 'voll',
    icon: '📚',
    titel: 'Vollständige Selbstauskunft (alle Angaben der Pro-Akte)',
    text:
      'Alle Informationen und Darstellungen der Pro-Akte: Antragsteller, Haushalt, Kinder, ' +
      'Sozialleistungen, Einkommens-Kalkulatoren, Einnahmen/Ausgaben, komplette ' +
      'Vermögensaufstellung, Objekte mit Darlehen/Grundschulden/Sicherheiten, Energie/Solar, ' +
      'Lebensphasen — inkl. Grafiken (Bilanz, Beteiligungen, Rangfolge, Lebensphasen).'
  }
];

/** Absender-Signatur des Einreichungsschreibens (Original 25930). */
export const EINREICHUNG_ABSENDER = 'Kredithaus24 — Baufi-Service GmbH';

/** Fester Schlussabsatz des Einreichungsschreibens (Original 25927). */
export const EINREICHUNG_SCHLUSS =
  'Die vollständigen Antragsunterlagen entnehmen Sie bitte der Anlage bzw. dem Vorgang. ' +
  'Für Rückfragen stehen wir jederzeit gern zur Verfügung.';

/** Auswahlliste des Signatur-Modals (Original 22001–22004). */
export const SIGNATUR_DOKUMENTE = [
  'Selbstauskunft',
  'Maklervollmacht / Vermittlervollmacht',
  'SCHUFA-Einwilligung',
  'Datenschutz- & Widerrufsbelehrung'
];

/** Kanal-Erläuterungen im Signatur-Modal (Original 22038 / 22044). */
export const SIGNATUR_TEXT_EMAIL =
  'Der Antragsteller erhält eine E-Mail mit einem persönlichen Link zur ' +
  'Unterschriftslösung und zeichnet direkt auf dem Smartphone an den markierten ' +
  'Unterschriftsfeldern gegen. Kostenlos.';

export const SIGNATUR_TEXT_SMS =
  'Der Antragsteller erhält per SMS einen persönlichen Link zur Unterschriftslösung ' +
  'und zeichnet direkt auf dem Smartphone an den markierten Unterschriftsfeldern gegen. ' +
  'Versand über einen SMS-Gateway (z.B. seven.io / Twilio). Hinweis: SMS sind ' +
  'kostenpflichtig (~8 ct/SMS).';

/** Die vier Ergebniszustände der Versand-Statusbox (Original 22101–22117). */
export const SIGNATUR_HINWEIS = {
  smsEcht: '✅ SMS real über seven.io versendet.',
  smsVorschau:
    '🛈 Vorschau-Modus: SEVENIO_API_KEY nicht gesetzt — es wurde noch keine echte SMS ' +
    'versendet. Bitte Link manuell senden oder Key hinterlegen.',
  smsFehler: (msg) => `⚠ Automatischer Versand nicht möglich (${msg}) — bitte Link manuell senden.`,
  serverWeg: '⚠ Server nicht erreichbar — bitte Link manuell senden.',
  mailEcht: '✅ E-Mail mit Signatur-Link versendet.',
  mailVorschau:
    '🛈 Vorschau-Modus: E-Mail-Versand ist noch nicht angebunden — bitte Link manuell senden.'
};

/** Erfolgsbox-Fließtext (Original 22128). */
export const SIGNATUR_ERFOLG_ERLAEUTERUNG =
  'Der Kunde öffnet den Link auf dem Smartphone und zeichnet an den markierten ' +
  'Unterschriftsfeldern gegen. Der Status wird hier automatisch aktualisiert, sobald ' +
  'signiert wurde.';

/** Hinweisblock des Unterlagen-Reiters im Angebotsdetail (Original 8491–8497). */
export const UNTERLAGEN_HINWEIS_TITEL = 'Unterlagenanforderungen dieses Finanzierungsvorschlags';
export const UNTERLAGEN_HINWEIS_TEXT = (bank) =>
  `Um die Unterlagenanforderungen für ${bank} einzusehen und zu verwalten, wechsle in die ` +
  'Unterlagenakte. Wir öffnen dafür EasyDocs (Dokumentenmanagement).';
export const UNTERLAGEN_EP2_ZUORDNUNG =
  'Hinweis: In Europace2 ist dies die „Unterlagenakte des Vorschlags". In der Suite ist ' +
  'EasyDocs das zentrale DMS (Route /easydocs) — der Vorschlagskontext wird mitübergeben.';

/**
 * Notar-Voranfrage. Juristisch heikel: Der Rahmen („kein Entwurfsauftrag",
 * Aufwandsentschädigung statt GNotKG-Gebühr) ist tragend — Wortlaut 1:1 aus
 * dem Original (24052–24096). NICHT umformulieren ohne juristische Freigabe.
 */
export const NOTAR_ANFRAGE_TEXT = ({
  gbOrt,
  gbBlatt,
  mandant,
  vermittler
}) => `Sehr geehrte Damen und Herren,

wir sind eine unabhängige Baufinanzierungsberatung (Kredithaus24 / EasyBaufi) und begleiten unsere Mandanten beim Immobilienerwerb.

Wir wenden uns an Sie mit einer unverbindlichen Voranfrage zu einem konkreten Kaufvorhaben.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WICHTIGER HINWEIS — KEIN ENTWURFSAUFTRAG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Diese Anfrage stellt ausdrücklich KEINEN Auftrag zur Erstellung eines
Kaufvertragsentwurfs dar. Es wird kein notarieller Entwurf von Ihnen
angefordert. Es handelt sich lediglich um die Bitte, einen von uns
bereits erstellten Muster-Entwurf auf seine grundsätzliche
Beurkundungsfähigkeit zu prüfen. Eine gebührenpflichtige Tätigkeit
im Sinne des GNotKG (§§ 96 ff.) wird hiermit nicht ausgelöst.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Objektdaten:
– Grundbuch: ${gbOrt || '[Ort]'}${gbBlatt ? ' · Blatt ' + gbBlatt : ''}
– Mandant: ${mandant || 'Vorgang'}

Wir übersenden Ihnen als Anlage einen Muster-Kaufvertragsentwurf, den wir als Arbeitsvorlage vorbereitet haben. Wir bitten Sie ausschließlich um folgende Einschätzungen:

1. Ist dieser Muster-Entwurf für das vorliegende Objekt grundsätzlich beurkundungsfähig, oder bestehen aus Ihrer Sicht wesentliche Anpassungsbedarfe?
2. Wären Sie für die spätere Beurkundung dieses Kaufvertrags verfügbar?
3. Welches Honorar würden Sie im Falle einer Beauftragung für die finale Entwurfsanpassung und Beurkundung berechnen (§§ 17 ff. GNotKG)?
4. Wann wäre frühestmöglich ein Beurkundungstermin möglich?

Für Ihre Rückmeldung zu Punkt 1 — also die reine Prüfung der Beurkundungsfähigkeit unseres Muster-Entwurfs — bieten wir Ihrer Kanzlei eine freiwillige Aufwandsentschädigung von 49,00 € netto an. Diese Zahlung erfolgt unabhängig davon, ob es in der Folge zu einer Beauftragung oder Beurkundung kommt, und stellt keine Gebühr im Sinne des GNotKG dar.

Ein formeller Entwurfsauftrag sowie die damit verbundene Kostenpflicht entstehen erst durch eine ausdrückliche schriftliche Beauftragung beider Parteien zu einem späteren Zeitpunkt.

Wir freuen uns auf Ihre Rückmeldung und stehen für Rückfragen gerne zur Verfügung.

Mit freundlichen Grüßen

${vermittler?.name || '[Vermittler-Name]'}
${vermittler?.firma || '[Kanzlei / Firma]'}
${vermittler?.telefon || '[Telefon]'}
${vermittler?.email || '[E-Mail]'}

---
Hinweis: Diese Voranfrage wurde durch EasyBaufi (Kredithaus24) vorbereitet.
Sie begründet keinerlei Vergütungsansprüche gegenüber dem anfragenden Unternehmen,
es sei denn, die Aufwandsentschädigung von 49,00 € netto wurde schriftlich bestätigt.`;

/** Betreff für den mailto-Sprung (Original 24113). */
export const NOTAR_BETREFF = (objekt) =>
  `Voranfrage (kein Entwurfsauftrag) — Prüfung Muster-Kaufvertrag: ${objekt}`;

/** Erklärung der Rating-/Vergütungslogik im Notar-Tab (Original 23887–23889). */
export const NOTAR_BEWERTUNGSLOGIK =
  'Notare erhalten intern Punkte für Reaktionszeit, Preis und Kooperationsbereitschaft. ' +
  'Je kooperativer und günstiger, desto besser das Rating — und desto häufiger werden sie ' +
  'empfohlen. Als Dankeschön für die schnelle Angebotsprüfung bieten wir eine ' +
  'Pauschalvergütung von 49 € für die Prüfung des Muster-Entwurfs (kein Entwurfsauftrag, ' +
  'keine GNotKG-Gebühr).';

/** Kundenerklärung bei erkannter weiter SZE (Original 21300–21302). */
export const SZE_WEIT_ERKLAERUNG = [
  '📌 Selbst wenn das Immobiliendarlehen vollständig getilgt ist, bleibt die Grundschuld ' +
    'als Sicherheit für die Bank bestehen – solange noch andere Verbindlichkeiten ' +
    '(Girokonto, Kreditkarte, weitere Kredite) vorhanden sind.',
  '📌 Die Bank kann bei Zahlungsschwierigkeiten die gesamte Grundschuld vollstrecken, ' +
    'auch wenn nur eine kleine andere Forderung offen ist.',
  '→ Empfehlung: Einschränkung der SZE auf das konkrete Darlehen mit der Bank verhandeln ' +
    '(§ 1191 BGB).'
];

/** KI-Analysen sind Hilfsmittel, keine Rechtsberatung. */
export const KI_ANALYSE_DISCLAIMER =
  'Automatische Dokumentenanalyse als Vermittler-Hilfsmittel — keine Rechtsberatung. ' +
  'Für die rechtliche Beurteilung im Einzelfall ist Notar/Anwalt einzuschalten.';
