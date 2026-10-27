// ─────────────────────────────────────────────────────────────────────────────
// Haushalte & Beteiligte — ZENTRALE Text-Konstanten.
//
// Alle rechtsnahen Hinweise, Kunden-/Banktexte und Warnmeldungen stehen
// AUSSCHLIESSLICH hier und sind WÖRTLICH aus easybaufi-workflow.html
// übernommen. Nicht umformulieren: die juristische Freigabe steht aus,
// eine spätere Freigabe soll genau an dieser einen Stelle greifen.
// ─────────────────────────────────────────────────────────────────────────────

/** Standardhinweis unter dem Select „Beziehung zur Firma" (Original Z. 11334). */
export const BEZIEHUNG_STD_HINT =
  'Stellung der unten erfassten Person zur Firma — wird aus dem Firmen-Check abgeleitet, manuell änderbar.';

export const BEZIEHUNG_MANUELL_HINT = '✎ manuell gesetzt';

/** Ableitungs-Hinweis aus dem Firmen-Check (Original: abgeleitet()). */
export const beziehungAbgeleitetHint = (rolle) =>
  `↪ aus Firmen-Check abgeleitet${rolle ? ` (${rolle})` : ''} · überschreibbar`;

export const beziehungRolleUnklar = (rolle) =>
  `Rolle „${rolle || '–'}" nicht eindeutig zuordenbar — bitte Beziehung manuell wählen.`;

export const beziehungMehrdeutig = (nachname) =>
  `⚠ Mehrere Vertreter mit Namen „${nachname}" — bitte Beziehung manuell bestätigen.`;

export const beziehungKeinTreffer = (nachname) =>
  `⚠ Kein Vertretungsberechtigter „${nachname}" im Handelsregister — bitte Beziehung manuell wählen.`;

export const BEZIEHUNG_MEHRERE_VERTRETER =
  'Mehrere Vertretungsberechtigte — bitte Person erfassen, die Beziehung wird dann abgeleitet (oder manuell wählen).';

/** Handelsregister-Suche. */
export const HR_KEIN_TREFFER = (name) => `Kein Handelsregister-Treffer für „${name}".`;
export const HR_NICHT_ERREICHBAR = 'openregister.de nicht erreichbar.';
export const HR_NAME_FEHLT = 'Bitte zuerst Firmenname eingeben';
export const HR_BESTAETIGEN = (anzahl) =>
  `Bitte die zutreffende Firma bestätigen (${anzahl} Treffer):`;

/** EP2-Haushaltsregel — erscheint an jeder Stelle, an der Slots vergeben werden. */
export const EP2_HAUSHALTSREGEL = 'EP2-Regel: genau 2 Antragsteller bilden einen Haushalt';

export const HAUSHALT_WAHL_AT1_TITEL = 'Lebt mit AT1 in einem Haushalt';
export const HAUSHALT_WAHL_AT1_TEXT = 'Gemeinsame Haushaltsführung → wird AT2 im Haushalt von AT1';
export const HAUSHALT_WAHL_EIGEN_TITEL = 'Eigener Haushalt';
export const HAUSHALT_WAHL_EIGEN_TEXT =
  'Getrennte Lebenshaltung → wird AT3/AT4 mit separatem Haushalt';

export const HAUSHALT_VOLL_WARNUNG =
  'Haushalt 1 ist voll (EP2: genau 2 Antragsteller je Haushalt) — Beteiligte/r wird als eigener Haushalt geführt';
export const KEIN_AT_PLATZ =
  'Kein freier Antragsteller-Platz — bitte unter „Weitere Antragsteller-Haushalte" erfassen (AT3/AT4 belegt)';
export const HAUPTPERSON_HINWEIS =
  'Beteiligte/r 1 ist die Hauptperson (AT1) — die Daten laufen direkt in die Antragsteller-Felder dieser Spalte';
export const NAME_FEHLT = 'Bitte zuerst Vor-/Nachname des Beteiligten erfassen';
export const AT_ENTFERNT_HINWEIS =
  'Antragsteller wurde entfernt — Selbstauskunft bitte neu erweitern';
export const beteiligterEntferntHinweis = (n) =>
  `Hinweis: Antragsteller AT${n} bleibt bestehen — bei Bedarf über ✕ in der AT-Spalte entfernen`;

export const EP2_HAUSHALT1_VOLL =
  'EP2: Haushalt 1 fasst genau 2 Antragsteller — weitere Beteiligte laufen als eigener Haushalt';
export const OHNE_HAUSHALTSANGABE =
  'Haushaltsführung nicht angegeben → als eigener Haushalt übernommen (EP2-Regel; in der Beteiligten-Karte änderbar)';
export const ohnePlatzWarnung = (namen) =>
  `Kein AT-Platz für: ${namen} — AT2 ist der gemeinsamen Haushaltsführung mit AT1 vorbehalten; bitte unter „Weitere Antragsteller-Haushalte" erfassen`;
export const ZU_VIELE_BETEILIGTE =
  'Mehr als 4 Beteiligte — nur die 4 größten Anteile werden als AT geführt';
export const anteileUeber100 = (summe) => `Achtung: Anteile summieren sich auf ${summe} % (>100 %)`;
export const KEINE_BETEILIGTEN = 'Keine Beteiligten erfasst';

/** Erläuterung unter dem Beteiligten-Block (UI-Block Z. 3335–3344). */
export const BETEILIGTE_ERLAEUTERUNG =
  'Beteiligte werden nach Beteiligungsanteil sortiert als Antragsteller AT1–AT4 übernommen. ' +
  'EP2-Haushaltsregel: genau 2 Antragsteller bilden einen Haushalt — AT2 ist der gemeinsamen ' +
  'Haushaltsführung mit AT1 vorbehalten, alle übrigen laufen als AT3/AT4 mit je eigenem Haushalt.';

/** Gesamtbetrachtung: Fußnote der Beteiligten-Karte (Original Z. 2556). */
export const BETEILIGTE_SUMMARY_FUSS =
  'Sortierung: größter Anteil = AT1. Über „Als Antragsteller übernehmen" im Antragsteller-Reiter ' +
  'laufen die Beteiligten als vollwertige Antragsteller; ihre Einkommen fließen in den ' +
  'konsolidierten Cashflow ein.';

export const NUR_EINKOMMEN_BADGE = 'nur Einkommen erfasst';

/** Einkommen: Selbständigen-Netto als Jahreswert. */
export const NETTO_JAHRES_TITEL =
  'Jahres-Netto (Selbständige/Freiberufler) — fließt mit ÷ 12 in die Haushaltsrechnung ein';
export const NETTO_MONATS_TITEL = 'Monats-Netto';
export const NETTO_JAHRES_LEER =
  'Bitte Jahres-Netto eingeben (Selbständige) — Umrechnung auf Monat erfolgt automatisch.';
export const nettoJahresHinweis = (monat) =>
  `Jahres-Netto erkannt → in der Haushaltsrechnung: ${monat} €/Monat`;

/** Minijob-/Midijob-Plausibilisierung (Grenzen 2025). */
export const minijobUeber = (netto, grenze) =>
  `⚠ Eingetragen: ${netto} € – übersteigt Minijob-Grenze (${grenze} €). Bitte Midijob wählen!`;
export const midijobUeber = (netto, grenze) =>
  `⚠ Eingetragen: ${netto} € – übersteigt Midijob-Grenze (${grenze} €). Bitte Angestellt wählen!`;
export const midijobUnter = (netto, grenze) =>
  `⚠ Eingetragen: ${netto} € – liegt im Minijob-Bereich (≤${grenze} €). Bitte Minijob wählen!`;

export const KG_ARBEITSLOS_HINWEIS =
  'Kindergeld wird direkt an den Kindergeldberechtigten ausgezahlt – unabhängig von der Beschäftigung.';
export const KG_BEAMTER_HINWEIS = 'Auszahlung über Dienstherrn in Bezügen';
export const KG_LABEL_BEAMTER = 'Familienzuschlag (§ 40 BBesG)';
export const KG_LABEL_STANDARD = 'Kindergeld (§ 66 EStG)';
export const KG_AB3_HINWEIS = 'Erhöhter Anteil ab 3. Kind';

/** EasyBIZ-Übergabe der Firmenwertermittlung. */
export const EASYBIZ_KEIN_WERT =
  'Keine Daten aus EasyBIZ – bitte dort zuerst berechnen und übertragen';
export const EASYBIZ_PFAD_HINWEIS = 'EasyBIZ → Firmenwertermittlung → Nach EasyBaufi übertragen';
export const BETEILIGUNG_VERMOEGEN_HINWEIS =
  'Nur als Vermögen markierte Anteile fließen in die Bilanz (Aktiva „Firmenbeteiligungen") ein.';

/** Selbstauskunft-Druck (Bankdokument) — jur. Freigabe offen. */
export const SA_KEIN_ZWEITER_AT = '– kein zweiter Antragsteller –';
export const SA_DISCLAIMER =
  'Diese Selbstauskunft wurde aus den im Vermittlersystem erfassten Angaben erzeugt. ' +
  'Die Richtigkeit und Vollständigkeit der Angaben bestätigen die Antragsteller mit ihrer ' +
  'Unterschrift. Es handelt sich nicht um eine Bonitätsauskunft im Sinne einer Bankprüfung.';

/** Datenschutz-/Herkunftsvermerk am Handelsregister-Snapshot. */
export const HR_QUELLENVERMERK =
  'Quelle: openregister.de (Handelsregisterdaten) · Stand der Abfrage siehe Zeitstempel.';
