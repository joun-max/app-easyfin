// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Zentrale Konstanten, Schwellwerte und rechtsnahe Texte.
// Alle Werte 1:1 aus easybaufi-workflow.html übernommen (Zeilenangaben in den
// Kommentaren). Rechts-/Kundentexte stehen bewusst ALS KONSTANTEN hier —
// juristische Freigabe steht noch aus (siehe FREIGABE_OFFEN).
// ─────────────────────────────────────────────────────────────────────────────

export const FREIGABE_OFFEN =
  'Rechts- und Kundentexte dieses Moduls sind fachlich abgeleitet, aber noch NICHT ' +
  'juristisch freigegeben.';

// ── Minijob / Midijob 2025 (Original Z. 10646–10647) ────────────────────────
export const MINIJOB_GRENZE = 556; // € seit Jan 2025 (Mindestlohn 12,82/h × 10h × 4,33 Wo)
export const MIDIJOB_MAX = 2000; // € Übergangsbereich bis 2.000 €

// ── Netto-Basis: Selbständige/Freiberufler erfassen JAHRES-Netto (Z. 2659) ──
export const NETTO_JAHRESBASIS = ['freiberufler', 'selbststaendig'];

// ── Kindergeld / Familienzuschlag (Z. 11948–11960) ──────────────────────────
// EINE Quelle für alle Ansichten (Martins Auftrag 30.07.: Bilanz, KindergeldBlock
// und Haushalts-Einkommensübersicht müssen dieselbe Summe zeigen). Die amtlichen
// Werte liegen in einkommen-kalkulatoren/einkommenRechnen.js — dort wurde am
// 29.07.2026 auf 259 € (§ 66 EStG, ab 01.01.2026) nachgezogen. Hier NUR
// re-exportiert, kein zweiter Zahlenstand.
export { KG_BEAMTER, KG_STANDARD } from '../income-calculators/ChildRegistration';
export const KG_BEAMTEN_ARTEN = ['beamter', 'soldat'];
export const KG_ARBEITSLOS_HINWEIS =
  'Kindergeld wird direkt an den Kindergeldberechtigten ausgezahlt – unabhängig von der Beschäftigung.';
export const KG_LABEL_STANDARD = 'Kindergeld (§ 66 EStG)';
export const KG_LABEL_BEAMTER = 'Familienzuschlag (§ 40 BBesG)';
export const KG_HINWEIS_BEAMTER = 'Auszahlung über Dienstherrn in Bezügen';

// ── Lebenshaltungskosten-Pauschale, EP2-Methode (Z. 10961–10985) ────────────
export const LHK = {
  basis: 800, // € Grundpauschale; 0 € bei neuem/leerem Fall
  at2: 400, // € Zuschlag für AT2 mit Erwerbseinkommen
  jeKind: 200, // € je Kind
  jeFahrzeug: 300, // € je Fahrzeug
  maxFahrzeuge: 3, // Deckel: höchstens 3 Fahrzeuge werden angesetzt
  ohneEinkommenAT2: ['hausfrau', 'arbeitslos', 'rentner']
};
export const LHK_METHODE_TEXT =
  'Vorschlagswert nach EP2-Methode: 800 € Basis + 400 € für einen zweiten Antragsteller mit ' +
  'Erwerbseinkommen + 200 € je Kind + 300 € je Fahrzeug (höchstens drei). Ein eingegebener ' +
  'Wert hat immer Vorrang vor der Pauschale.';

// ── Beschäftigungsarten-Labels (Z. 10635–10642) ─────────────────────────────
export const BESCHAEFT_LABELS = {
  angestellt: 'Angestellt',
  arbeiter: 'Arbeiter/in',
  freiberufler: 'Freiberufler/in',
  selbststaendig: 'Selbstständig',
  beamter: 'Beamter/in',
  soldat: 'Soldat/in',
  oeffentlich: 'Öffentl. Dienst',
  rentner: 'Rentner/in',
  hausfrau: 'Hausfrau/Hausmann',
  minijob: 'Minijob (≤556 €)',
  midijob: 'Midijob (Übergangsbereich)',
  elternzeit: 'In Elternzeit',
  arbeitslos: 'Arbeitslos'
};

// ── Freier Beleihungsraum: Methodentext für den info-tip (Z. 10863) ─────────
// Geändert 11.08.2026 (Auftrag Martin, „Beides: Anzeige + Formel"): Der Zusatz
// „+ 2× kapitalisierter Grundschuldzins" ist aus der Formel RAUS. Der dingliche
// Zins erweitert den Sicherungsrahmen der bestehenden Grundschuld zugunsten des
// BESTEHENDEN Gläubigers und ist kein freier Beleihungsraum für einen neuen.
// Er wird in der Detailkachel weiterhin ausgewiesen — nur getrennt.
export const FREIE_GS_METHODE =
  'Freier, noch nicht valutierter Beleihungsraum auf den Bestandsimmobilien — als zusätzliche ' +
  'Sicherheit für neue Darlehen nutzbar. Pro Immobilie: Beleihungswert (= Marktwert × 80 %) ' +
  'minus Summe der aktuellen Restschulden. Negative Werte werden auf 0 gesetzt; die Summe über ' +
  'alle Bestandsimmobilien ergibt den gesamten freien Beleihungsraum. Lastenfreie Objekte zählen ' +
  'mit ihrem vollen Beleihungswert. Der kapitalisierte Grundschuldzins bleibt außen vor: er ' +
  'erweitert den Sicherungsrahmen der BESTEHENDEN Grundschuld zugunsten des bestehenden ' +
  'Gläubigers und wird deshalb getrennt ausgewiesen. Der Betrag ist Finanzierungskapazität und ' +
  'kein Vermögen — er zählt nicht in Summe Aktiva und nicht ins Eigenkapital.';
export const FREIE_GS_TITEL = '🏛 Freier Beleihungsraum je Objekt (konservativ · 80 % BW − RS)';

// ── Rang-Erklärtexte (updateRangStyle, Z. 20897–20905) ──────────────────────
export const RANG_ERKLAERUNG = {
  1: {
    bg: '#f0fdf4',
    border: '#86efac',
    color: 'var(--ef-ton-text-gruen)',
    text: '✓ Erstrangig – höchste Sicherheit für den Gläubiger. Bei Zwangsversteigerung als erster bedient.'
  },
  2: {
    bg: '#eff6ff',
    border: '#93c5fd',
    color: 'var(--ef-ton-text-blau)',
    text: '2. Rang – wird nach dem Erstgläubiger bedient. Typisch für KfW-Darlehen. Risiko steigt wenn Erstrangbetrag groß.'
  },
  3: {
    bg: 'var(--ef-ton-gelb)',
    border: '#fde68a',
    color: '#92400E',
    text: '3. Rang – nachrangig. Nur aus dem Übererlös nach Erst- und Zweitrang. Erhöhtes Ausfallrisiko.'
  },
  4: {
    bg: '#fff7ed',
    border: '#fdba74',
    color: 'var(--ef-ton-text-orange)',
    text: '⚠ 4. Rang – stark nachrangig. Sicherheit eingeschränkt. Klärung der vorrangigen Belastungen erforderlich.'
  },
  '5+': {
    bg: '#fef2f2',
    border: '#fca5a5',
    color: '#DC2626',
    text: '⚠ 5. Rang oder höher – kritisch nachrangig. Vollständige Analyse der Vorgängereintragungen notwendig!'
  },
  vorbehalt: {
    bg: '#f5f3ff',
    border: '#c4b5fd',
    color: '#7C3AED',
    text: 'Rangvorbehalt (§ 881 BGB): Der Eigentümer behält sich vor, eine noch einzutragende Grundschuld bevorzugt zu behandeln. Banken achten darauf!'
  },
  ruecktritt: {
    bg: '#fef2f2',
    border: '#fca5a5',
    color: '#DC2626',
    text: '⚠ Rangrücktritt: Der Gläubiger erklärt sich bereit, hinter andere Gläubiger zurückzutreten. Deutliche Verschlechterung der Sicherheitenposition!'
  }
};
export const rangErklaerung = (rang) => RANG_ERKLAERUNG[rang] ?? null;

// ── SZE eng/weit: Farbfeedback + Warnblock (updateSZEStyle, Z. 20921–20930) ─
export const SZE_STIL = {
  eng: {
    bg: '#f0fdf4',
    border: '#22c55e',
    text: 'var(--ef-ton-text-gruen)',
    label: 'Enge Zweckerklärung'
  },
  weit: {
    bg: '#fff7ed',
    border: '#EA580C',
    text: 'var(--ef-ton-text-orange)',
    label: 'Weite Zweckerklärung'
  }
};
export const SZE_WEIT_WARNUNG =
  'Weite Zweckerklärung: Die Grundschuld sichert alle gegenwärtigen und künftigen Forderungen ' +
  'aus der Geschäftsverbindung — nicht nur das konkrete Darlehen. Bei Verkauf oder Umschuldung ' +
  'muss die Bank ALLE offenen Forderungen freigeben oder eine konkrete Pfandfreigabeerklärung ' +
  'ausstellen.';

// ── Vollstreckungs-Einschätzungstexte (bewertetVollstreckung, Z. 20101–20117)
// Wörtlich aus dem Original; {p} wird durch den Deckungsgrad ersetzt.
export const EINSCHAETZUNG_TEXTE = {
  klage_noetig:
    'Ohne § 800 ZPO muss erst geklagt werden (Titel via Urteil). Dauer typisch 1–3 Jahre, ' +
    'zusätzliche Kosten. Praktische Hürde — viele Privatgläubiger ziehen das nicht durch.',
  eigenstaendig:
    'Eigenständige Vollstreckung wirtschaftlich sinnvoll: Forderung wäre zu ~{p} % gedeckt. ' +
    'Entscheidung liegt beim Gläubiger.',
  hoffentlich:
    'Eigenständige Vollstreckung riskant: nur ~{p} % Deckung erwartbar. Gläubiger wird oft ' +
    'warten, bis vorrangiger Gläubiger versteigert (dann wird er aus dem Erlös mitbedient).',
  entwertet:
    'Eigenständige Vollstreckung wirtschaftlich kaum sinnvoll: nur ~{p} % Deckung. Gläubiger ' +
    'ist faktisch entwertet — Verhandlung mit Eigentümer/vorrangigen Gläubigern wahrscheinlicher ' +
    'als Versteigerung.'
};
export const einschaetzungText = (kategorie, deckungsGrad) =>
  (EINSCHAETZUNG_TEXTE[kategorie] ?? '').replace('{p}', String(deckungsGrad));

// Kategorie-Labels des Vollstreckungs-Profils (Z. 20530–20534)
export const PROFIL_KATEGORIE = {
  eigenstaendig: {
    bg: '#f0fdf4',
    border: '#86efac',
    text: 'var(--ef-ton-text-gruen)',
    label: 'Eigenständige Vollstreckung sinnvoll'
  },
  hoffentlich: {
    bg: '#fffbeb',
    border: '#fde68a',
    text: 'var(--ef-ton-text-gelb)',
    label: 'Eigenständige Vollstreckung riskant'
  },
  entwertet: {
    bg: '#fef2f2',
    border: '#fca5a5',
    text: 'var(--ef-ton-text-rot)',
    label: 'Faktisch entwertet — Versteigerung unwirtschaftlich'
  },
  klage_noetig: {
    bg: '#fef2f2',
    border: '#fca5a5',
    text: 'var(--ef-ton-text-rot)',
    label: 'Klage erforderlich (kein § 800 ZPO)'
  }
};

// ── Bibi-Wissen: Heilung je Verfahrensstufe (BIBI_ZV_WISSEN, Z. 20256–20270)
// Gespiegelt in lib/bibi/vollstreckungHeilung.ts — beide Stellen synchron halten.
export const BIBI_ZV_HEILUNG = {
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

// ── Bibi-Wissen: Begriffs-Erklärungen (openZvErklaerung, Z. 20272–20287) ────
// Absatzweise als Text (kein dangerouslySetInnerHTML) — Struktur wie Original.
// ── Bibi-Wissen: Wirkung der Rangstelle auf die Erlösverteilung ─────────────
// Martin 06.08.2026: „bitte führe hier auch aus in der Vollstreckungs analyse
// was es bedeutet für die verteilung von Unterschiedlichen Rängen im Grundbuch.
// was es für auswirkungen hat"
//
// ⚑ Rechtsnahe Texte: ENTWURF, juristische Freigabe steht aus.
export const BIBI_RANG_WIRKUNG = {
  titel: 'Was die Rangstelle für die Verteilung bedeutet',
  absaetze: [
    'Der Rang entscheidet über die Reihenfolge der Befriedigung aus dem Versteigerungserlös — nicht über die Höhe der Forderung. Innerhalb der Abteilung III gilt die Reihenfolge der Eintragung, sofern kein Rangvermerk etwas anderes bestimmt.',
    'Rechte, die dem betreibenden Gläubiger VORGEHEN, werden nicht aus dem Erlös getilgt: sie bleiben nach dem geringsten Gebot am Objekt bestehen (§ 44 ZVG) und gehen auf den Ersteher über. Deshalb steigt das Mindestgebot mit jedem vorrangigen Recht — und der Kreis möglicher Bieter wird kleiner.',
    'Rechte im NACHRANG des betreibenden Gläubigers erlöschen mit dem Zuschlag. Sie werden nur aus dem verbleibenden Übererlös bedient. Reicht der Erlös nicht, gehen sie leer aus; die Forderung besteht dann unbesichert gegen den Schuldner weiter (persönliche Haftung, Titel, ggf. Vollstreckung in sonstiges Vermögen).',
    'Wirtschaftlich werthaltig ist ein Nachrang nur, soweit der erwartete Erlös die vorrangigen Rechte übersteigt. Als Faustgröße dient der Versteigerungserlös (hier: 85 % des Marktwerts) abzüglich Verfahrenskosten, öffentlicher Lasten und aller vorrangigen Beträge — was übrig bleibt, ist die Deckung des jeweiligen Rangs.',
    'Achtung bei Gesamtgrundschulden: Sie lasten auf JEDEM belasteten Objekt in voller Höhe. Der Gläubiger kann sich aussuchen, aus welchem Objekt er vorgeht; für die Rangbetrachtung eines einzelnen Objekts zählt trotzdem der volle Betrag.',
    'Der Rang lässt sich nur mit Zustimmung des betroffenen Gläubigers ändern (Rangrücktritt/Rangtausch) und wird erst mit der Eintragung im Grundbuch wirksam. Eine Löschungsbewilligung allein ändert den Rang der übrigen Rechte nicht automatisch — nachrückende Rechte rücken erst mit der Löschung auf.'
  ]
};

// ── Bibi-Wissen: WAS genau zurückgeführt werden muss ────────────────────────
// Martin 06.08.2026: „was mit wenn wieder gezahlt wird exakt gemeint ist,
// ausstehende Raten oder komplettes darlehen muss zurückgeführt werden? wie
// reagiert die bank, bleibt die Kündigung des Kredites aufrechterhalten?"
//
// Je Stufe drei Angaben:
//   zahlung    — Rückstand ODER Gesamtforderung (der entscheidende Unterschied)
//   kuendigung — was mit einer bereits ausgesprochenen Kündigung passiert
//   anspruch   — Rechtsanspruch des Kunden oder Ermessen der Bank
//
// ⚑ Rechtsnahe Kundentexte: ENTWURF, juristische Freigabe steht aus.
export const BIBI_ZV_RUECKFUEHRUNG = {
  verzug: {
    zahlung: 'Nur der RÜCKSTAND: die offenen Raten samt Verzugszinsen und Mahnkosten.',
    kuendigung: 'Es ist noch keine Kündigung ausgesprochen — es gibt nichts zurückzunehmen.',
    anspruch:
      'Mit Ausgleich des Rückstands endet der Verzug (§ 286 BGB); der Vertrag läuft unverändert weiter.'
  },
  darlehenskuendigung: {
    zahlung:
      'Binnen zwei Wochen nach Zugang der Kündigung: nur der RÜCKSTAND. Danach ist die GESAMTE Restschuld fällig — eine Rückkehr in den alten Vertrag setzt deren Ausgleich oder eine Einigung mit der Bank voraus.',
    kuendigung:
      'Fristgerechte Zahlung: die Kündigung wird unwirksam, der Vertrag läuft weiter. Nach Fristablauf BLEIBT die Kündigung wirksam — die Bank kann sie zurücknehmen („Wiederinvollzugsetzung"), muss es aber nicht.',
    anspruch:
      'Innerhalb der Frist Rechtsanspruch (§ 498 Abs. 2 BGB), danach Verhandlungssache: üblich gegen Ausgleich aller Rückstände + Mahn-/Rechtskosten, solange noch kein Titel läuft.'
  },
  grundschuldkuendigung: {
    zahlung:
      'Maßgeblich ist das gesicherte Darlehen: wird es wieder bedient bzw. der Rückstand ausgeglichen, entfällt der Anlass für die Verwertung.',
    kuendigung:
      'Die Grundschuldkündigung wird im Rahmen der Sicherungsabrede zurückgenommen. Eine bereits wirksame DARLEHENSkündigung bleibt davon unberührt — beide sind rechtlich getrennt.',
    anspruch: 'Kein automatischer Anspruch; folgt der Einigung über das Darlehen.'
  },
  titel: {
    zahlung:
      'Zur Abwendung der Vollstreckung genügt regelmäßig der Ausgleich des Rückstands samt Kosten; für die Herausgabe des Titels ist die gesamte titulierte Forderung zu erfüllen.',
    kuendigung:
      'Die Kündigung bleibt bestehen. Der Titel wird nicht zurückgegeben, sondern ruht — bei erneutem Ausfall kann sofort vollstreckt werden.',
    anspruch: 'Ermessen der Bank (Stillhaltevereinbarung/Ratenplan).'
  },
  klage: {
    zahlung:
      'Um das Verfahren zu beenden: die eingeklagte Forderung in der geltend gemachten Höhe (in der Regel die gesamte fällig gestellte Restschuld) zuzüglich Gerichts- und Anwaltskosten.',
    kuendigung:
      'Die Kündigung bleibt wirksam; die Klage folgt ihr. Eine Rücknahme ist nur einvernehmlich möglich.',
    anspruch:
      'Ermessen der Bank. Bei Zahlung erklären beide Seiten den Rechtsstreit meist für erledigt; die Kosten trägt in der Regel der Schuldner.'
  },
  zvantrag: {
    zahlung:
      'Für eine einstweilige Einstellung genügt meist ein tragfähiger Ratenplan bzw. der Ausgleich des Rückstands; für die Aufhebung des Verfahrens die gesamte Forderung samt Verfahrenskosten.',
    kuendigung:
      'Die Kündigung bleibt bestehen. Eingestellt wird das Verfahren, nicht der Vertrag — die Bank kann es fortsetzen.',
    anspruch:
      'Einstellung auf Schuldnerantrag möglich (§ 30a ZVG, max. 6 Monate) oder mit Bewilligung der Bank (§ 75 ZVG).'
  },
  zwangsverwaltung: {
    zahlung: 'Ausgleich der Rückstände einschließlich der Kosten des Verwalters.',
    kuendigung:
      'Die Kündigung bleibt bestehen; aufgehoben wird nur die Verwaltung — der Eigentümer erhält die Mieten zurück.',
    anspruch: 'Aufhebung nach Ausgleich (§ 161 Abs. 4 ZVG).'
  },
  verkehrswert: {
    zahlung:
      'Einstellung: Ratenplan bzw. Rückstand nach Vereinbarung. Endgültige Aufhebung: Ablösung der GESAMTEN Forderung samt bisher entstandener Verfahrenskosten.',
    kuendigung: 'Die Kündigung bleibt bestehen.',
    anspruch:
      'Ermessen der Bank. Ein freihändiger Verkauf mit Zustimmung der Bank bringt meist einen höheren Erlös als die Versteigerung.'
  },
  termin: {
    zahlung:
      'Jetzt nur noch die GESAMTE Forderung samt Zinsen und Verfahrenskosten („Ablösung") — Teilzahlungen stoppen den Termin nicht mehr.',
    kuendigung: 'Die Kündigung bleibt bestehen; der Vertrag lebt nicht wieder auf.',
    anspruch: 'Bis zur Zuschlagserteilung möglich — danach nicht mehr.'
  },
  zuschlag: {
    zahlung:
      'Eine Rückführung ändert am Eigentumsübergang nichts mehr. Offen bleibt nur, was der Erlös nicht deckt.',
    kuendigung:
      'Die Kündigung ist erledigt; der Restbetrag besteht als unbesicherte Forderung weiter.',
    anspruch: 'Kein Rückabwicklungsanspruch (§ 90 ZVG).'
  }
};

export const BIBI_ZV_ERKLAERUNG = {
  grundschuldkuendigung: {
    titel: 'Was ist die Kündigung der Grundschuld?',
    absaetze: [
      'Kurz: Damit die Bank aus der Grundschuld die Zwangsversteigerung betreiben darf, muss die Grundschuld fällig sein. Fällig wird sie erst 6 Monate nach einer gesonderten Kündigung (§ 1193 BGB) — deshalb kündigt die Bank die Grundschuld als eigenen Akt, zusätzlich zum Darlehen.',
      'Grundschuld ≠ Darlehen. Eine Grundschuld ist ein abstraktes Grundpfandrecht — anders als die frühere Hypothek nicht fest an eine bestimmte Forderung gekoppelt. Sie sichert das Darlehen über einen separaten Vertrag, die Sicherungsabrede (Zweckerklärung). Rechtlich sind das zwei getrennte Dinge:'
    ],
    punkte: [
      'Kündigung des Darlehens (§ 498 BGB) → stellt die Rückzahlungsforderung fällig (Geld).',
      'Kündigung der Grundschuld (§ 1193 BGB) → macht das Sicherungsrecht verwertbar (Zugriff auf die Immobilie).'
    ],
    nachtrag: [
      'Beide laufen parallel, sind aber rechtlich unabhängig. Erst wenn beide greifen — fällige Forderung + fällige, verwertbare Grundschuld — kann die Bank die Zwangsversteigerung einleiten.',
      'Die 6-Monats-Frist schützt den Schuldner. Sie wurde 2008 mit dem Risikobegrenzungsgesetz eingeführt und kann nicht verkürzt werden. In diesem halben Jahr kann die Verwertung durch Zahlung oder Einigung noch abgewendet werden.'
    ],
    bankpraxis:
      'Bankpraxis: Institute kündigen die Grundschuld oft vorsorglich zeitgleich mit dem Darlehen — um die 6-Monats-Frist nicht zu verlieren, selbst wenn sie noch auf eine einvernehmliche Lösung hoffen. Die Kündigung ist also nicht zwingend das Ende: Wird wieder gezahlt, wird sie im Rahmen der Sicherungsabrede zurückgenommen, und die Grundschuld bleibt unverändert als Sicherheit bestehen.',
    // Anzeige-Text mit dem Biber-Wunschnamen des Vermittlers (Standard 'Bibi')
    // — Funktion statt String, damit VollstreckungsAnalyse den Namen einsetzt.
    fussnote: (biberName = 'Bibi') =>
      `Vereinfachte Darstellung banküblicher Praxis (${biberName}-Wissensbasis) — keine Rechtsberatung im Einzelfall.`
  }
};

// ── Zeitstrahl-Legende (Z. 20337–20338) ─────────────────────────────────────
export const ZEITSTRAHL_TITEL = '⏱ Verlauf bei anhaltender Nichtzahlung';
// Anzeige-Text mit dem Biber-Wunschnamen des Vermittlers (Standard 'Bibi').
export const ZEITSTRAHL_LEGENDE = (biberName = 'Bibi') =>
  `grün = was passiert, wenn wieder gezahlt wird (bankübliche Praxis · ${biberName})`;

// ── SZE-KI-Analyse: Konfidenz-Skala (szeRenderResult, Z. 21230–21321) ───────
export const SZE_KONFIDENZ = { hoch: 90, mittel: 60, niedrig: 30 };
export const SZE_BANNER = {
  eng: {
    bg: '#f0fdf4',
    border: '#86efac',
    text: 'var(--ef-ton-text-gruen)',
    label: 'ENGE SICHERUNGSZWECKERKLÄRUNG'
  },
  weit: {
    bg: '#fff7ed',
    border: '#fdba74',
    text: 'var(--ef-ton-text-orange)',
    label: 'WEITE SICHERUNGSZWECKERKLÄRUNG'
  },
  unklar: { bg: '#F3F4F6', border: '#D1D5DB', text: '#374151', label: 'NICHT EINDEUTIG' }
};
export const SZE_UPLOAD_MIME = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
export const SZE_UPLOAD_MAX_MB = 4; // Lambda-/Payload-Grenze der Suite
export const SZE_KI_DISCLAIMER =
  'Automatische Dokumentenauswertung als Vermittler-Hilfsmittel — keine Rechtsberatung. ' +
  'Die Einordnung eng/weit ist vor Verwendung gegen das Originaldokument zu prüfen.';

// ── Auto-Match-Heuristik: Punktwerte (autoMatchVorschlaege, Z. 19906–19950) ─
export const MATCH_PUNKTE = {
  gleicheImmobilie: 40, // Pflichtkriterium
  identischerGlaeubiger: 40,
  aehnlicherGlaeubiger: 25,
  betragPasst: 20, // Verhältnis 0,95–1,15
  betragPlausibel: 10, // Verhältnis 0,85–1,30
  betragZuKlein: -10, // Verhältnis < 0,85
  schwelle: 50 // ab hier wird ein Vorschlag ausgegeben
};

// ── Grundschuld-Modal: Defaults (saveGrundschuld, Z. 20932–20981) ───────────
export const GS_DEFAULT_ZINS = 18; // % formeller Grundschuldzins
export const GS_NEU_DARLEHEN_DEFAULT = { zinsbindungJahre: 10, laufzeitJahre: 30, tilgung: 2.0 };

// ── Kopfzeilen-Geometrie ────────────────────────────────────────
// Knopf und Wert-Plakette in der Kopfzeile der Gesamtbetrachtung sollen als ein
// Satz gelesen werden: gleiche Höhe, gleicher kleiner Radius (EasyFin ist
// kantig — keine 20-px-Pillen), gleiche Schriftgröße.
export const ZEILEN_HOEHE = { height: 32, borderRadius: '4px' };

export const ZEILEN_KNOPF = {
  ...ZEILEN_HOEHE,
  textTransform: 'none',
  px: 1.5,
  fontSize: 14,
  fontWeight: 600
};

// ── Farben der Suite ────────────────────────────────────────────────────────
export const FARBE = {
  primaer: '#0177b3',
  primaerDunkel: '#016192',
  gruen: '#15803d',
  gruenHell: '#22c55e',
  rot: 'var(--ef-ton-text-rot)',
  rotHell: '#ef4444',
  blau: '#1d6fbf',
  blauHell: '#38bdf8',
  orange: '#EA580C',
  amber: 'var(--ef-ton-text-gelb)',
  grau: '#6B7280'
};
