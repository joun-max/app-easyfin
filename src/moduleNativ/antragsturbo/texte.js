// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — zentrale Texte, Farben und Status-Metadaten.
//
// Rechtsnahe bzw. compliance-tragende Texte stehen AUSSCHLIESSLICH hier und
// sind WÖRTLICH aus der Originalseite (easyhypo-cowork/pages/antragsbeschleuniger.jsx)
// übernommen. Sie dürfen im Nachbau nicht umformuliert werden — insbesondere
// WARNBANNER (TEST_MODUS-Gate-Kommunikation) und die Compliance-Fußnoten.
//
// ⚑ Juristische Freigabe der Kundentexte steht aus.
// ─────────────────────────────────────────────────────────────────────────────

export const MODUL_TITEL = 'Antragsarena';
export const MODUL_UNTERTITEL =
  'Antragsarena · EP2-Einzelanfragen je Bank · Arena-Check vor der Einreichung';

/** Suite-Primärfarben (Bauvorgabe). */
export const FARBE = {
  primaer: '#0177b3',
  dunkel: '#016192'
};

/** Graustufen/Akzente wie im Original-Theme (components/theme.js → C). */
export const C = {
  white: 'var(--ef-karte)',
  g50: 'var(--ef-flaeche)',
  g100: 'var(--ef-flaeche-stark)',
  g200: 'var(--ef-rahmen)',
  g300: 'var(--ef-rahmen-stark)',
  g500: 'var(--ef-text-sehr-leise)',
  g600: 'var(--ef-text-leise)',
  g700: 'var(--ef-tinte)',
  g900: 'var(--ef-tinte)',
  border: 'var(--ef-rahmen)'
};

/**
 * WÖRTLICH aus dem Original — TEST_MODUS-Gate-Kommunikation.
 * Darf NICHT verändert werden (Sicherheitsregel des Nachbaus).
 */
export const WARNBANNER =
  'EP2-Vorgänge werden ausschließlich im TEST_MODUS angelegt (nach Pflicht-Freigabe). ' +
  'Scharfes Absenden an Banken (ECHT_GESCHÄFT) bleibt gesperrt/manuell.';

/** Fußnoten/Hinweise — wörtlich aus dem Original. */
export const HINWEIS = {
  reifeSchwelle:
    'Schwelle: 100 % Pflichtfelder belegt + Kern-Dokumente (bei Selbständigen BWA/EÜR).',
  reifeErreicht: 'Antragsreif — Varianten können geplant werden.',
  reifeOffen: 'Noch nicht antragsreif.',
  keineRegeln:
    'Noch keine Annahme-Regeln im BankRegel-Katalog gepflegt — die Bank-Machbarkeit läuft mit hoher ' +
    'Ungeprüft-Quote. Regeln unter Bibi → Bankregeln pflegen (regelKlasse „annahme").',
  wissenLeer: 'Noch kein Abgleich berechnet — „Neu prüfen" startet den 4-Quellen-Report.',
  zeitplanLeer: 'Zeitschätzung erscheint nach dem ersten Wissensabgleich.',
  zeitplanFuss: (prozent) =>
    `Heuristische Schätzung (${prozent}% der Schritte automatisiert, ∥ = läuft parallel) — Steuerungsgröße, keine Zusage.`,
  ableitungFuss:
    'Übernahme nur nach menschlicher Prüfung. Renten-Werte sind Schätzungen (Renteninformation/Rentenbescheid geht ' +
    'immer vor); Bank-Formeln stammen aus der Wissensdatenbank (BankRegel »Rentenbetrachtung«) und sind je Bank ' +
    'individuell einstellbar.',
  rentenFormelFuss:
    'Nur belegtes Bank-Wissen pflegen (Quelle: Bibi-Wissensdatenbank/Bankaussage). Die Formel verändert nie den ' +
    'EP2-Datensatz — sie liefert den bankspezifischen Renten-Vorschlagswert für die jeweilige Bankanfrage.',
  /**
   * Fallback-Tooltip, wenn der Server `generatorenVerfuegbar: false` meldet.
   * Seit dem Bau des Generators in der Suite (29.07.2026) ist das kein
   * Normalzustand mehr, sondern ein Konfigurationsproblem der Umgebung.
   */
  generatorGesperrt:
    'Der Bibi-Dokumentgenerator ist in dieser Umgebung nicht verfügbar (Server meldet ihn als nicht ' +
    'bereit) — bitte an die Administration wenden.',
  /** Nur Selbsterklärungen/Aufstellungen sind erzeugbar (Katalog dokumentBedarf.js). */
  nurAnfordern:
    'Fremdnachweis — wird bei einem Beteiligten angefordert und nicht von Bibi erstellt.',
  /**
   * Tooltip des Modulwegs, wenn das Zielmodul in dieser Auslieferung nicht
   * erreichbar ist (beschaffungsWege.js, `status: 'geplant'`). Bewusst sichtbar
   * und gesperrt statt versteckt — sonst sieht der Berater nicht, dass es den
   * Weg gibt, und fordert weiter von Hand an.
   */
  wegGeplant: (label) =>
    `${label} ist in dieser Auslieferung noch nicht erreichbar — die Unterlage bis dahin über „Anfordern…" beschaffen.`,
  /** Fußzeile: erklärt den dritten Weg neben Bibi-Entwurf und Anforderung. */
  modulWegFuss:
    'Modulwege (Notar, EasyImmo, Vermögensübersicht) führen in das Modul, das die Unterlage erzeugt oder ' +
    'bestellt — sie erstellen hier nichts und haken nichts ab. Die Unterlage zählt erst, wenn sie in der Akte liegt.',
  /** Erscheint, wenn die S3-Envs fehlen: der Entwurf lebt dann nur in der Datenbank. */
  ablageOhneS3:
    'Dateispeicher (S3) ist in dieser Umgebung nicht konfiguriert — der Entwurf liegt vollständig in ' +
    'der Datenbank und ist ansehbar, aber es existiert keine Datei im Dokumentenarchiv.',
  /** KI-Schalter im Entwurfs-Dialog (nur Baubeschreibung). */
  kiProsa:
    'Optional: Bibi formuliert die Gewerke-Abschnitte als Fließtext. Zahlen, Maße und Materialien ' +
    'kommen immer aus der Akte — fehlt eine Angabe, erscheint sie als Rückfrage, nie als Vermutung.',
  kiNichtKonfiguriert:
    'KI-Textbaustein derzeit nicht verfügbar (ANTHROPIC_API_KEY fehlt in dieser Umgebung) — der ' +
    'Entwurf entsteht rein rechnerisch mit neutralem Vorlagentext.',
  entwurfBearbeiten:
    'Entwurf vor der Freigabe prüfen und bei Bedarf anpassen. Der ENTWURF-Vermerk wird serverseitig ' +
    'erzwungen und bleibt bis zur Freigabe im Dokument.',
  entwurfDruck:
    'PDF entsteht über den Druckdialog des Browsers (kein Server-PDF) — Ansicht öffnet das Dokument ' +
    'in einem eigenen Tab.',
  dokumentFuss:
    'Bibi-Entwürfe zählen erst nach Freigabe (ggf. Gegenzeichnung, z. B. Architekt) als Nachweis. Versand von ' +
    'Anforderungen/Erinnerungen erfolgt nur per Klick über das eigene EasyConnect-Postfach.',
  strategienLeer:
    'Für diesen Fall aktuell keine zusätzlichen Optimierungs-Strategien erkannt (Signale: Bestandsimmobilie, ' +
    'Beleihungsauslauf, Vermietung, Förderfähigkeit).',
  katalogKopf:
    'Kompletter Optimierungsideen-Katalog (fallunabhängig). Grün markiert = matcht den gewählten Fall; grau = ' +
    'Auslöse-Bedingungen aktuell nicht erfüllt. Auslöser stehen in den Details jeder Karte.',
  strategieMatchFuss:
    'Heuristisches Matching über den Strategie-Katalog (bankKandidatenTyp) — vor Nutzung prüfen; Details im Panel ' +
    '„Optimierungs-Strategien".',
  variantenLeer: 'Noch keine Varianten — über „Varianten planen (Dry-run)" erzeugen.',
  diffLeer: 'Keine bankspezifischen Anpassungen — es gilt der unveränderte EP2-Basis-Body.',
  flagsNichtPersistiert:
    'Hinweis: Prüf-Flags (nicht-faktentreue Regeln) werden nur direkt nach einem Dry-run-Lauf angezeigt — sie sind ' +
    'nicht persistiert.',
  planGesperrt: 'Erst bei erreichter Antragsreife möglich (Server-Gate).',
  // ── Varianten-Vorgänge (Martin 30.08.2026) ────────────────────────────────
  vorgangAnlegenTitel:
    'Legt für diese Bankvariante einen EIGENEN EasyBaufi-Pro-Vorgang an (Kopie des Vorgangs samt Antragsteller, ' +
    'Immobilien, Darlehen und Kindern). Er erscheint NUR hier in der Antragsarena — das EasyBaufi-Hauptmodul listet ' +
    'ihn nicht.',
  workflowOeffnenTitel:
    'Öffnet die Automatisierungsvorschau dieses Bankangebots: welche Felder die Automatik für diese Bank anpasst ' +
    '(alt → neu mit Regel und Begründung), was als Prüf-Flag liegen bleibt und was der Bank noch fehlt.',
  vorgaengeAnlegenSammel:
    'Legt für alle ausgewählten Varianten je einen eigenen Pro-Vorgang an. Bereits angelegte werden übersprungen.',
  // ── Strategie-Dialog je Karte (Martin 30.08.2026) ─────────────────────────
  dialogPlatzhalter:
    'Was wissen Sie über diesen Fall, das hier fehlt? Kundenwunsch, Gespräch mit der Bank, Besonderheit am ' +
    'Objekt, Einkommenslage … Bibi vertieft die Idee damit oder leitet eine neue daraus ab.',
  dialogTitel:
    'Ihr Fallwissen zu dieser Strategie. Der Text wird am Vorgang gespeichert und geht als Zusatzinformation an ' +
    'Bibi — zusammen mit den Fall-Signalen und den gepflegten Annahmebedingungen.',
  dialogVertiefenTitel:
    'Bibi vertieft GENAU DIESE Strategie mit Ihrem Hinweis: konkrete Umsetzung, Bank-Kandidaten, Risiken und ' +
    'Prüfpunkte. Belegpflicht und Faktentreue gelten wie bei der KI-Auslese.',
  dialogAbleitenTitel:
    'Bibi leitet aus dieser Strategie UND Ihrem Hinweis eine NEUE Kombinationsidee ab — als eigener Vorschlag ' +
    'mit Auslösern, Feldwirkung und Prüfpunkten. Nie auto-anlagefähig.',
  dialogFuss:
    'Bibi-Antworten sind Entwürfe für den Berater: fachlich prüfen, Kundentexte brauchen die juristische ' +
    'Freigabe. Ihr Hinweis bleibt am Vorgang gespeichert und ist für das Team sichtbar.',
  freigabeSprungTitel:
    'Öffnet Bibi zur Klärung dieser Strategie (Prüfpunkte, Bankprofile, Annahmebedingungen). Über „Zurück zum ' +
    'Antragsarena" kommen Sie an genau diese Stelle zurück.',
  kiAusleseTitel:
    'Lässt das gewählte Modell (über den OpenRouter-Zugang der Organisation) die gepflegten Annahmebedingungen aller ' +
    'Bankprofile gegen die Signale dieses Falls lesen und daraus zusätzliche Optimierungsstrategien vorschlagen. ' +
    'Vorschläge ohne Beleg in den Annahmebedingungen und nicht-faktentreue Vorschläge werden verworfen; ' +
    'KI-Vorschläge sind NIE auto-anlagefähig.',
  kiModellTitel:
    'Modell für die KI-Auslese. „Mehrfach-Lauf" fragt alle Modelle und führt die Vorschläge zusammen — ' +
    'verschiedene KIs finden verschiedene Varianten; wie viele Modelle einen Vorschlag teilen, steht als Konsens dabei.',
  vorgaengeLeer:
    'Noch keine Varianten-Vorgänge. Varianten auswählen und „Pro-Vorgänge anlegen" klicken — je Bank entsteht ein ' +
    'eigener Vorgang, der ausschließlich hier sichtbar ist.',
  anlegenTitel:
    'Legt freigegebene Varianten als EP2-Vorgänge an — nur TEST_MODUS, in 10er-Batches. Scharfes Absenden an Banken ' +
    'bleibt manuell/gegated.',
  assistentTitel:
    'Öffnet den Vorgang mit dem Vollständigkeits-Assistenten: offene Felder werden markiert und Feld für Feld ' +
    'angesprungen (lokal + Europace + Bibi), bis das EP2-Vollständigkeitssymbol grün wird.',
  uebergabeTitel: 'Kurz-Übergabetext (EP2) + Kreditvotum-Erklärversion in die Akte',
  keinVorgang: 'Bitte zuerst einen Vorgang wählen.',
  // ── Zuletzt bearbeitete Vorgänge (Martin 30.08.2026) ──────────────────────
  listeTitel: 'Zuletzt bearbeitete Vorgänge',
  listeFuss: 'neueste Änderung zuerst — Klick wählt den Vorgang',
  listeSuchTitel: 'Suchtreffer',
  listeSuchFuss: 'gefiltert nach Nummer, Name und Adresse — Klick wählt den Vorgang',
  listeLeer: 'Noch keine Vorgänge in diesem Mandanten — Fall zuerst im EasyBaufi-Modul anlegen.',
  listeSuchLeer: 'Kein Vorgang passt zu dieser Suche — andere Nummer, anderer Name oder Adresse?',
  listeZeitTitel:
    'Letzte Änderung am Vorgangsdokument selbst. Arbeit an Antragsteller-, Dokument- oder ' +
    'Antragsarena-Daten hebt diesen Zeitstempel NICHT, ein EP2-Export oder EasyImmo-Workflow-Lauf dagegen schon.',
  listeWechseln: 'Zuletzt bearbeitete Vorgänge einblenden und direkt wechseln.',
  // ── Strategie-Katalog (Martin 30.08.2026) ─────────────────────────────────
  katalogKnopf:
    'Alle Optimierungsstrategien durchsehen — fallunabhängig, nach Kategorie gruppiert.',
  katalogLeer: 'Kein Treffer — Suche oder Kategoriefilter zurücksetzen.',
  katalogGiltWenn:
    'Auslöse-Bedingungen der Strategie, UND-verknüpft. Sie werden gegen die Signale des Vorgangs geprüft ' +
    '(Zweck, Beleihungsauslauf, Bestandsimmobilie, Vermietung, Förderfähigkeit …).',
  katalogFreigabe:
    'Auto-Anlage = faktentreu UND ausdrücklich dafür freigegeben. Alles andere braucht die menschliche ' +
    'Freigabe; „Nur mit Bank-Freigabe" zusätzlich die dokumentierte, fallbezogene Rücksprache mit der Bank.',
  ereignisAngewandt:
    'Hält fest, dass diese Strategie für DIESEN Fall genutzt wird. Pro Fall matchen 8 bis 25 Strategien — erst ' +
    'dieser Klick trennt „wurde angezeigt" von „wurde genutzt". Grundlage jeder späteren Auswertung.',
  ereignisAbgelehnt:
    'Vermerkt die Strategie als für diesen Fall unpassend. Der Grund ist das wertvollste Lernsignal: er sagt, ' +
    'warum ein rechnerischer Treffer fachlich keiner war.',
  ereignisGrundFrage: 'Warum passt diese Strategie hier nicht? (optional, hilft der Auswertung)',
  pflegeAnpassungHinweis:
    'Angepasst wird nur, was du hier änderst — alles andere bleibt der geprüfte Basiskatalog und wandert bei ' +
    'künftigen Katalogpflegen automatisch mit. Rücknahme jederzeit über „Anpassung verwerfen".',
  pflegeGatesGesperrt:
    'Faktentreue, Auto-Anlage und Bank-Freigabe sind bei einer Anpassung NICHT änderbar — sie gelten immer so, ' +
    'wie sie im geprüften Basiskatalog stehen. Sonst wäre dieser Dialog ein bequemer Weg, ein Compliance-Gate ' +
    'zu umgehen.',
  pflegeBedingungFuss:
    'Signale kommen aus der Liste, nicht aus Freitext: ein von Hand getipptes Signal würde nie auslösen, weil ' +
    'die Engine unbekannte Signale defensiv auf „nicht erfüllt" prüft. „ODER" bildest du über den Operator ' +
    '„ist eines von" ab.',
  pflegeKeinRecht:
    'Nur mit Compliance-Recht änderbar. Strategien fließen in Antragsempfehlungen — dieselbe Schwelle wie bei ' +
    'den Bank-Rentenformeln.',
  pflegeAbschaltenFrage:
    'Diese Strategie firmenweit abschalten? Sie verschwindet dann aus allen Fällen aller Partner. Warum?',
  katalogFilterAuto: 'Nur Strategien zeigen, die ohne Einzelfreigabe angelegt werden dürfen.',
  katalogFilterMatch: 'Nur Strategien zeigen, deren Auslöser auf den gewählten Vorgang passen.',
  katalogOhneFall:
    'Fallunabhängige Ansicht: es wird nicht geprüft, welche Strategie auf einen konkreten Vorgang passt, und ' +
    'das Bibi-Hinweisfeld unter den Strategien ist gesperrt. Über den Katalog-Knopf in einem geöffneten ' +
    'Vorgang kommen beide dazu.',
  // ── Strategie × Bankwissen (S7, Martin 25.09.2026) ────────────────────────
  /**
   * Tooltips der Strategie-Chips in der Variantenzeile — je `matchGrund` aus
   * strategieBankMatch.js#strategienFuerBank. name/kategorie/alle sind die
   * bisherigen Heuristik-Texte (unverändert übernommen).
   */
  matchGrundTitel: {
    wissen:
      'Passt laut Bankwissen: jede Pflicht-Voraussetzung der Strategie ist durch eine Aussage dieser Bank ' +
      'belegt (Europace-Finanzierungskriterien, Annahmeregeln, Qualitypool). Die Belege stehen darunter.',
    'wissen-offen':
      'Offen: zu mindestens einer Pflicht-Voraussetzung hat diese Bank keine Aussage hinterlegt. Bank fragen ' +
      'und die Antwort unten festhalten — die Strategie wird dann neu bewertet.',
    ausgeschlossen:
      'Ausgeschlossen: die Bank verneint eine Pflicht-Voraussetzung dieser Strategie. Kriterium und ' +
      'Bankaussage stehen dabei.',
    name: 'Bank ist im Strategie-Katalog namentlich genannt',
    kategorie: 'Bank-Kategorie passt zum Strategie-Katalog',
    alle: 'Marktweite Strategie'
  },
  bankwissenGruppe: {
    passend: 'Passt laut Bankwissen',
    offen: 'Offen — Bank fragen',
    ausgeschlossen: 'Ausgeschlossen',
    heuristik: 'Ohne Bank-Voraussetzungen — Katalog-Heuristik'
  },
  bankwissenLaedt: 'Bankwissen wird geladen … bis dahin die Katalog-Heuristik.',
  bankwissenFehler: (grund) =>
    `Bankwissen nicht ladbar (${grund}) — angezeigt wird die Katalog-Heuristik.`,
  bankwissenKeinProfil:
    'Zu dieser Bank ist noch kein Bankwissen hinterlegt (keine Europace-Kriterien, Annahmeregeln oder ' +
    'Qualitypool-Werte) — angezeigt wird die Katalog-Heuristik.',
  bankwissenProfilStand: (ep2, regeln, qp) =>
    `Bankwissen: ${ep2} Europace-Kriterien · ${regeln} Annahmeregeln · ${qp} Qualitypool-Werte`,
  bankwissenLeer:
    'Für diese Bank passt keine Strategie dieses Falls — weder laut Bankwissen noch laut Katalog-Heuristik.',
  bankwissenFuss:
    'Bewertung aus dem hinterlegten Bankwissen — jede Aussage mit Kriterium, Status und Stand. „Offen" heißt: ' +
    'die Bank hat dazu nichts hinterlegt, nicht „passt". Vor Nutzung prüfen; Details im Panel ' +
    '„Optimierungs-Strategien".',
  bankFragenTitel: (bankName) => `Offene Fragen an ${bankName || 'die Bank'}`,
  bankFrageBetrifft: (namen) => `betrifft: ${namen}`,
  bankAntwortPlatzhalter: 'Kurz festhalten, was die Bank gesagt hat (wer, wann, Einschränkung) …',
  bankAntwortTitel:
    'Hält die Aussage der Bank zu diesem Kriterium am Bankwissen fest (mit Ihrem Namen und Datum) und ' +
    'bewertet die Strategien dieser Bank neu. Nur tatsächlich erfragte Aussagen eintragen.',
  bankAntwortGespeichert: 'Bankaussage gespeichert — Bewertung neu berechnet.',
  ausgeschlossenAuf: (n) => `${n} ausgeschlossene Strategie(n) zeigen ▼`,
  ausgeschlossenZu: 'Ausgeschlossene Strategien ausblenden ▲',
  belegKeineAussage: 'keine Aussage der Bank',
  bankDialogOeffnen: (bankName) => `💬 mit ${bankName || 'dieser Bank'} vertiefen`,
  bankDialogSchliessen: 'Dialog schließen',
  /** Zeile unter dem Kartentitel (StrategiePanel, Prop `bankBewertungen`). */
  bankwissenKarteTitel:
    'Bewertung dieser Strategie je Fallbank aus dem hinterlegten Bankwissen: passt = alle ' +
    'Pflicht-Voraussetzungen belegt · offen = Bank hat keine Aussage · ausgeschlossen = Bank verneint eine.',
  bankwissenKarte: {
    titel: 'Bankwissen:',
    passen: (n) => (n === 1 ? 'passt' : 'passen'),
    offen: 'offen',
    ausgeschlossen: 'ausgeschlossen'
  },
  /** Hinweis über dem Eingabefeld des Strategie-Dialogs. */
  dialogBelegbasis: (bankName) =>
    bankName ? `Belegbasis: Bankwissen von ${bankName}` : 'Belegbasis: Bankwissen der Fallbanken',
  dialogBelegbasisTitel:
    'Bibi argumentiert nur mit hinterlegten Bankaussagen zu den Kriterien dieser Strategie (Europace-' +
    'Finanzierungskriterien, Annahmeregeln, Qualitypool) — nicht mit Regeln fremder Banken.',
  dialogBasisDetail: (liste) => `Belege aus dem Bankwissen: ${liste}`
};

/** Serverseitige Fehlermeldungen (deutsch, einheitlich). */
export const FEHLER = {
  // Seit 03.09.2026 deckt der Wächter beide Wege ab (Bearer ODER sessionId-Cookie);
  // der Text nennt deshalb die fehlende SITZUNG, nicht den fehlenden Header.
  keineSitzung: 'Nicht angemeldet — keine gültige Suite-Sitzung',
  sitzung: 'Sitzung ungültig oder abgelaufen',
  keinKonto: 'Zu dieser E-Mail gibt es kein easyhypo-Konto mit Mandantenzuordnung.',
  keinVorgang: 'Vorgang nicht gefunden',
  ungueltigeId: 'Ungültige Vorgangs-ID',
  ungueltigeDokumentId: 'Ungültige Dokument-ID',
  keinDokument: 'Dokument nicht gefunden',
  keinDokumentInhalt: 'Zu diesem Entwurf ist kein Dokumentinhalt hinterlegt — bitte neu erzeugen.',
  nurEntwuerfe: 'Nur Bibi-Entwürfe durchlaufen diesen Schritt.',
  entwurfGesperrt:
    'Der Entwurf ist abgeschlossen (freigegeben oder abgelehnt) und kann nicht mehr geändert werden — ' +
    'für Änderungen einen neuen Entwurf erzeugen.',
  keineS3Ablage: 'Für dieses Dokument existiert keine Datei im Dateispeicher (S3).',
  nurS3Ablage:
    'Dieser Entwurf stammt aus einem älteren Lauf und liegt nur im Dateispeicher — Ansicht über den ' +
    'Download-Link.',
  /** Fremdnachweise dürfen NIE generiert werden (Compliance, dokumentBedarf.js). */
  nichtGenerierbar: (label) =>
    `„${label}" ist ein Fremdnachweis und wird nicht von Bibi erstellt — bitte bei einem Beteiligten anfordern.`,
  intern: 'Interner Serverfehler',
  nurPost: 'Nur POST',
  nurGet: 'Nur GET',
  reifeNichtErreicht:
    'Antragsreife nicht erreicht — Varianten-Planung erst bei 100 % Pflichtfeldern und vorhandenen Kern-Dokumenten.',
  keinMandant: 'Vorgang ohne Mandanten-Zuordnung — Varianten können nicht gespeichert werden.',
  keineBanken:
    'Keine Banken ermittelbar — weder EP2-Angebote mit auflösbaren Anbietern noch aktive Bibi-Banken vorhanden. ' +
    'Bitte zuerst Banken in Bibi anlegen oder EP2-Angebote ermitteln.',
  blockiertHinweis:
    'Rote/K.O.-Varianten wurden nicht freigegeben. Übersteuerung nur mit trotzRotFreigeben:true + begruendung.',
  /** EP2-Schreibpfad ist im Suite-Nachbau bewusst NICHT verdrahtet (s. anlegen.js). */
  ep2NichtVerdrahtet:
    'EP2-Anlage ist in der Suite noch nicht verdrahtet: der Europace-Client (Token/Plakette) liegt weiterhin in ' +
    'easyhypo. Die Freigabe ist gespeichert — die Anlage im TEST_MODUS bitte vorerst in easyhypo auslösen. ' +
    'Scharfes Absenden an Banken (ECHT_GESCHÄFT) bleibt in jedem Fall gesperrt/manuell.',
  ocrNichtVerdrahtet:
    'Die OCR-Analyse (EasyDocs) läuft weiterhin in easyhypo — im Suite-Nachbau ist sie noch nicht verdrahtet. ' +
    'Bitte das Dokument dort analysieren; die Feld-Ableitung übernimmt das Ergebnis anschließend automatisch.'
  /*
   * ENTFALLEN 29.07.2026: `generatorNichtVerdrahtet`. Der Bibi-Dokumentgenerator
   * läuft jetzt NATIV in der Suite (bibiGenerator.js + wohnflaeche.js,
   * Schreibpfad in /api/antragsturbo/dokumente). Der alte Hinweistext hätte das
   * UI in die andere Richtung falsch informiert.
   */
};

/** Status-Badges: geplant grau, freigegeben grün (PO-Vorgabe). */
export const STATUS_META = {
  geplant: ['Geplant', C.g700, C.g200],
  freigegeben: ['Freigegeben', '#fff', '#2E7D32'],
  vorgang_erstellt: ['Vorgang erstellt', '#fff', '#1976D2'],
  uebermittelt: ['Übermittelt', '#fff', '#1976D2'],
  rueckmeldung: ['Rückmeldung', '#0D47A1', '#E3F2FD'],
  zusage: ['Zusage', '#fff', '#2E7D32'],
  absage: ['Absage', '#fff', '#C62828'],
  fehler: ['Fehler', '#C62828', '#FFEBEE'],
  verworfen: ['Verworfen', C.g500, C.g100]
};

/** Ampel-Badge-Metadaten (gruen|gelb|rot). */
export const AMPEL_META = {
  gruen: ['GRÜN', '#1B5E20', '#E8F5E9'],
  gelb: ['GELB', '#6D4C00', '#FFF8E1'],
  rot: ['ROT', '#B71C1C', '#FFEBEE']
};

/**
 * Strategie × Bankwissen (S7): Chip-Farben je `matchGrund` → [Text, Fläche, Rahmen].
 * wissen = grün (belegt), wissen-offen = gelb (Bank fragen), ausgeschlossen = grau;
 * name/kategorie/alle = die bisherigen Lilatöne der Katalog-Heuristik.
 */
export const MATCH_GRUND_META = {
  wissen: ['#1B5E20', 'var(--ef-ton-gruen)', '#A5D6A7'],
  'wissen-offen': ['#6D4C00', 'var(--ef-ton-gelb)', '#FFE082'],
  ausgeschlossen: [C.g600, C.g100, C.g300],
  name: ['#fff', '#4527A0', '#4527A0'],
  kategorie: ['#fff', '#7B1FA2', '#7B1FA2'],
  alle: ['#fff', '#9575CD', '#9575CD']
};

/** EP2-Status einer Bankaussage in Klartext (strategieBankMatch.js#EP2_STATUS). */
export const BANK_STATUS_LABEL = {
  MACHBAR: 'machbar',
  NICHT_MACHBAR: 'nicht machbar',
  VORBEHALTLICH: 'vorbehaltlich',
  INFORMATION: 'Information'
};

/** Antwortknöpfe „Bank fragen" → [Status, Beschriftung, Text, Fläche, Rahmen]. */
export const BANK_ANTWORT_KNOEPFE = [
  ['MACHBAR', 'MACHBAR', '#1B5E20', 'var(--ef-ton-gruen)', '#A5D6A7'],
  ['VORBEHALTLICH', 'VORBEHALTLICH', '#6D4C00', 'var(--ef-ton-gelb)', '#FFE082'],
  ['NICHT_MACHBAR', 'NICHT MACHBAR', '#B71C1C', '#FFEBEE', '#FFCDD2']
];

/** Lane-Farben des Turbo-Zeitplans. */
export const LANE_FARBE = {
  bibi: '#7B1FA2',
  vermittler: '#1976D2',
  kunde: '#E65100',
  beteiligte: '#B71C1C',
  bank: '#455A64'
};

export const ABLEIT_QUELLE_META = {
  dokument: ['OCR-Dokument', '#0D47A1', '#E3F2FD'],
  berechnung: ['Berechnung', '#4A148C', '#F3E5F5']
};

export const RENTEN_FORMEL_LABELS = {
  entgeltpunkte: 'DRV-Näherung (Entgeltpunkte)',
  prozentVomBrutto: '% vom Bruttoeinkommen',
  prozentVomNetto: '% vom Nettoeinkommen',
  nurNachweis: 'Nur Nachweis (keine Formel)'
};

export const BETEILIGTEN_ROLLEN = [
  'kunde',
  'architekt',
  'verkaeufer',
  'makler',
  'steuerberater',
  'notar',
  'bautraeger',
  'hausverwaltung',
  'sonstige'
];

// ─────────────────────────────────────────────────────────────────────────────
// Auslöse-Bedingungen in Klartext (Martin 30.08.2026: „was soll eq bedeuten?").
// Die Karten zeigten die Rohform `zweck eq Kapitalbeschaffung` — Operator und
// camelCase-Signalname sind Code, keine Beratersprache.
// ─────────────────────────────────────────────────────────────────────────────

/** Klartext-Namen der Fall-Signale aus strategien.js#berechneSignale. */
export const SIGNAL_LABEL = {
  angestelltInProbezeitOderBefristet: 'Anstellung in Probezeit oder befristet',
  beleihungsauslaufBand: 'Beleihungsauslauf-Band',
  eigenkapitalKnapp: 'Eigenkapital knapp',
  energetischerSanierungsbedarf: 'Energetischer Sanierungsbedarf',
  foerderfaehigFamilieKinder: 'Förderfähige Familie mit Kindern',
  geringerGewerbeanteil: 'Geringer Gewerbeanteil',
  hatBausparvertrag: 'Bausparvertrag vorhanden',
  hatBestandsimmobilie: 'Bestandsimmobilie vorhanden',
  hatDepotVermoegen: 'Depotvermögen vorhanden',
  hatLastenfreienBestand: 'Lastenfreie Bestandsimmobilie vorhanden',
  hatLvOderRvVertrag: 'Lebens-/Rentenversicherung vorhanden',
  hatMieteinnahmen: 'Mieteinnahmen vorhanden',
  kapitalanlage: 'Kapitalanlage',
  kaufpreisVorhanden: 'Kaufpreis erfasst',
  keineGrunderwerbsteuer: 'Keine Grunderwerbsteuer',
  maklerVorhanden: 'Immobilienmakler im Vorgang erfasst',
  mietkaufVorhanden: 'Mietkauf vorhanden',
  objektartGruppe: 'Objektart',
  selbststaendig: 'Selbständigkeit',
  verkaeuferBank: 'Verkaufende Bank',
  verkaeuferBankQuelle: 'Quelle der Bankverkauf-Erkennung',
  verkaeuferIstBank: 'Verkäufer des Objekts ist eine Bank',
  wertansatzUeberKaufpreis: 'Wertansatz über Kaufpreis',
  zweck: 'Finanzierungszweck'
};

/** camelCase → lesbarer Satzanfang, falls ein Signal (noch) kein Label hat. */
export function signalLabel(signal) {
  const key = String(signal ?? '').trim();
  if (!key) return '';
  if (SIGNAL_LABEL[key]) return SIGNAL_LABEL[key];
  const worte = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();

  return worte.charAt(0).toUpperCase() + worte.slice(1);
}

/**
 * EINE Auslöse-Bedingung als Satz.
 *   { signal:'zweck', op:'eq', wert:'Kapitalbeschaffung' }
 *     → „Finanzierungszweck ist Kapitalbeschaffung"
 *   { signal:'hatLastenfreienBestand', op:'true' }
 *     → „Lastenfreie Bestandsimmobilie vorhanden: ja"
 */
export function bedingungKlartext(b) {
  const label = signalLabel(b?.signal);
  const op = String(b?.op ?? '').trim();
  const wert = String(b?.wert ?? '').trim();
  if (op === 'true') return `${label}: ja`;
  if (op === 'false') return `${label}: nein`;
  if (op === 'in') {
    const werte = wert
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean);

    return `${label} ist ${werte.length > 1 ? 'eines von: ' : ''}${werte.join(', ')}`;
  }
  if (op === 'eq') return `${label} ist ${wert}`;
  // Unbekannter Operator: Rohform behalten, statt etwas Falsches zu behaupten.
  return [label, op, wert].filter(Boolean).join(' ');
}

/** Alle Bedingungen einer Strategie als Satz („… UND …"). */
export function ausloeserKlartext(bedingungen) {
  return (Array.isArray(bedingungen) ? bedingungen : [])
    .map((b) => bedingungKlartext(b))
    .filter(Boolean)
    .join(' UND ');
}
