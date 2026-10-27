// ─────────────────────────────────────────────────────────────────────────────
// Pro-Paritätsbereich „Prüfungen" — ZENTRALE RECHTSNAHE TEXTE
//
// ⚖ ACHTUNG: Alle Texte in dieser Datei sind rechtsnah bzw. gehen an Kunden
// oder Banken. Sie sind wörtlich aus der Spezifikation
// (easybaufi-workflow.html) übernommen und stehen NUR HIER, damit die
// juristische Freigabe an einer einzigen Stelle nachgezogen werden kann.
// JURISTISCHE FREIGABE OFFEN — bis dahin sind Ausgaben als Entwurf zu
// behandeln (siehe DISCLAIMER_*).
//
// Keine Textänderung ohne Rücksprache: die Formulierungen zitieren
// §13/§14 BGB, §491 Abs. 3 BGB, §§ 491–512 BGB, §34i/§34k/§34c GewO,
// §34 BDSG sowie die BGH-Rechtsprechung zur Sittenwidrigkeit der
// Ehegatten-Mithaftung.
// ─────────────────────────────────────────────────────────────────────────────

/** Farbwerte des Originals (CSS-Variablen → feste Hexwerte für MUI/React). */
export const FARBEN = {
  gruenD: 'var(--ef-ton-text-gruen)',
  gruenBg: 'var(--ef-ton-gruen)',
  gruenBrd: '#86efac',
  rot: 'var(--ef-ton-text-rot)',
  rotBg: 'var(--ef-ton-rot)',
  rotBrd: '#fca5a5',
  gelb: 'var(--ef-ton-text-gelb)',
  gelbBg: 'var(--ef-ton-gelb)',
  gelbBrd: '#fde68a',
  lila: '#7C3AED',
  lilaBg: 'var(--ef-ton-lila)',
  lilaBrd: 'rgba(124,58,237,.4)',
  tealD: '#0e7490',
  tealL: 'var(--ef-ton-teal)',
  tealBrd: 'rgba(14,116,144,.35)',
  orange: '#ea580c',
  g50: 'var(--ef-flaeche)',
  g100: 'var(--ef-flaeche-stark)',
  g200: 'var(--ef-rahmen)',
  g400: 'var(--ef-text-sehr-leise)',
  g500: '#6b7280',
  g600: '#4b5563',
  g700: '#374151',
  border: '#e5e7eb',
  // Hausfarben EasyFin/Kredithaus24
  blau: '#0177b3',
  blauD: '#016192'
};

// ── §34-Hinweiskatalog: Eigenschaft des Antragstellers ──────────────────────
// Fundstelle Original: L16158–16169. Texte wörtlich.
export const AT_34_HINWEISE = {
  verbraucher: {
    bg: FARBEN.gruenBg,
    brd: FARBEN.gruenBrd,
    col: FARBEN.gruenD,
    text: '✓ Verbraucher §13 BGB — kein gewerblicher Zweck. §34i grundsätzlich möglich wenn Immobiliarbezug + Besicherung vorliegen.'
  },
  unternehmer: {
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot,
    text: '✗ Handelt als Unternehmer §14 BGB — kein Immobiliar-VDK möglich. §34c GewO erforderlich.'
  },
  gesellschafter_passiv: {
    bg: FARBEN.gruenBg,
    brd: FARBEN.gruenBrd,
    col: FARBEN.gruenD,
    text: '✓ Passive Beteiligung ohne Unternehmensbezug beim Darlehen → Verbrauchereigenschaft bleibt erhalten. §34i grundsätzlich möglich.'
  },
  gesellschafter_aktiv: {
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot,
    text: '✗ GGF / beherrschender Gesellschafter + Darlehen mit Unternehmensbezug → Unternehmer §14 BGB → §34c.'
  },
  selbst_privat: {
    bg: FARBEN.gelbBg,
    brd: FARBEN.gelbBrd,
    col: FARBEN.gelb,
    text: '⚠ Selbstständig, aber Darlehen rein privat (kein Geschäftsbezug) → Verbraucher §13 BGB. §34i möglich bei Wohnimmobilie.'
  },
  selbst_geschaeft: {
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot,
    text: '✗ Selbstständig + Darlehen betrifft Geschäftsbetrieb → Unternehmer §14 BGB → §34c GewO.'
  },
  jurperson: {
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot,
    text: '✗ Juristische Person (GmbH/AG/UG) = niemals Verbraucher → §34c GewO. §34i nicht möglich.'
  },
  ehepartner_hinweis: {
    bg: FARBEN.gelbBg,
    brd: FARBEN.gelbBrd,
    col: FARBEN.gelb,
    text: '⚠ Ehepartner haftet mit ohne eigenen wirtschaftlichen Vorteil → oft Verbraucher, aber Einzelfallprüfung! Vorsicht: Sittenwidrigkeit prüfen wenn Einkommensverhältnis extrem.'
  },
  kein_at2: {
    bg: FARBEN.g50,
    brd: FARBEN.border,
    col: FARBEN.g400,
    text: 'Kein AT2 — nur AT1 als Darlehensnehmer.'
  }
};

// ── §34-Hinweiskatalog: Mittelverwendung ────────────────────────────────────
// Fundstelle Original: L16171–16179. Texte wörtlich.
export const ZWECK_34_HINWEISE = {
  eigenheim: {
    bg: FARBEN.gruenBg,
    brd: FARBEN.gruenBrd,
    col: FARBEN.gruenD,
    text: '✓ Eigenheim-Erwerb/-Kauf/-Bau: §491 Abs.3 Nr.1 BGB erfüllt. Bei Besicherung durch Wohnimmobilie → §34i.'
  },
  vermietung: {
    bg: FARBEN.gruenBg,
    brd: FARBEN.gruenBrd,
    col: FARBEN.gruenD,
    text: '✓ Vermietung/Kapitalanlage mit Grundschuld: §491 Abs.3 Nr.1 BGB erfüllt. Bei Verbraucher als DN und Wohnimmobilien-Besicherung → §34i möglich.'
  },
  modernisierung_blank: {
    bg: FARBEN.lilaBg,
    brd: FARBEN.lilaBrd,
    col: FARBEN.lila,
    text: '🔵 Unbesichertes Modernisierungsdarlehen: §491 Abs.3 Nr.2 fehlt (keine dingliche Sicherheit) → kein §34i. Ab 20.11.2026: §34k GewO. Bis dahin: §34c.'
  },
  ratenkredit: {
    bg: FARBEN.lilaBg,
    brd: FARBEN.lilaBrd,
    col: FARBEN.lila,
    text: '🔵 Ratenkredit / freie Verwendung: kein Immobiliarbezug → kein §34i. Ab 20.11.2026: §34k GewO. Bis dahin: §34c.'
  },
  gewerbe: {
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot,
    text: '✗ Gewerblicher Zweck: Unternehmer §14 BGB → §34c GewO. §34i und §34k nicht anwendbar.'
  },
  anteile: {
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot,
    text: '✗ Anteilskauf/Gesellschafterdarlehen: gewerblicher Kontext → §34c GewO.'
  },
  umschuldung: {
    bg: FARBEN.gelbBg,
    brd: FARBEN.gelbBrd,
    col: FARBEN.gelb,
    text: '⚠ Umschuldung: §34i möglich wenn ursprüngliches Darlehen für Immobilienerwerb (§491 Abs.3 gilt analog). Prüfen ob Urkredit Wohnzweck hatte!'
  }
};

/** Erklärungsbox oberhalb des Lizenz-Checks (wörtlich, Marke parametrisiert). */
export const LIZENZ_ERKLAERUNG = (mandant = 'Kredithaus24') =>
  `Die Frage ist: Welche Vermittler-Erlaubnis du als ${mandant}-Vermittler für diesen konkreten Vorgang benötigst. ` +
  'Das hängt davon ab, ob alle Darlehensnehmer Verbraucher im Sinne von §13 BGB sind (→ §34i) ' +
  'oder ob mindestens einer unternehmerisch handelt (→ §34c). §34k (ab 11/2026) gilt für ' +
  'allgemeine Verbraucherkredite ohne Immobiliarbezug.';

export const LIZENZ_KACHELN = [
  {
    paragraf: '§34i',
    text: 'Wohnbaufinanzierung — Verbraucher + Grundschuld + Wohnimmobilie',
    bg: FARBEN.gruenBg,
    brd: FARBEN.gruenBrd,
    col: FARBEN.gruenD
  },
  {
    paragraf: '§34k',
    text: 'Allgemein-Verbraucherkredit — Ratenkredit, unbesichert (ab 20.11.2026)',
    bg: FARBEN.lilaBg,
    brd: FARBEN.lilaBrd,
    col: FARBEN.lila
  },
  {
    paragraf: '§34c',
    text: 'Gewerblich / B2B — GmbH, Unternehmer, Geschäftszweck',
    bg: FARBEN.rotBg,
    brd: FARBEN.rotBrd,
    col: FARBEN.rot
  }
];

/** §491 Abs. 3 BGB — die drei kumulativen Voraussetzungen (Schritt 3). */
export const PARAGRAF_491_ZEILEN = [
  {
    schluessel: 'gde',
    label:
      'Nr. 1 — Darlehen dient dem Erwerb oder der Erhaltung von Eigentum an Grundstück / Gebäude?',
    tipp: '§491 Abs.3 Nr.1 BGB. Gilt auch für Umschuldungen wenn das ursprüngliche Darlehen für Immobilienerwerb war. Bloße Bauträger-Finanzierung ohne eigenen Eigentumsübergang: prüfen!'
  },
  {
    schluessel: 'besi',
    label: 'Nr. 2 — Darlehen ist durch eine Immobilie dinglich besichert (Grundschuld / Hypothek)?',
    tipp: '§491 Abs.3 Nr.2 BGB. Blank-Darlehen (ohne Grundpfandrecht) = kein §34i! Auch bei Wohnimmobilien als Sicherheit.'
  },
  {
    schluessel: 'wohn',
    label: 'Nr. 3 — Überwiegt beim Sicherungsobjekt die Wohnnutzung (> 50%)?',
    tipp: '§491 Abs.3 Nr.3 BGB analog. Reine Gewerbeimmobilien als Sicherheit → kein §34i. Gemischt: wenn Wohnanteil > 50% gilt §34i.'
  }
];

/** Sondertatbestände Schritt 2b. */
export const EXISTENZGRUENDUNG_TIPP =
  '§§ 491–512 BGB: Bei Existenzgründungen bis 75.000 € Nettodarlehensbetrag gelten ' +
  'verbraucherschutzähnliche Vorschriften — auch wenn der Darlehensnehmer als Unternehmer ' +
  'auftritt. In der Praxis wichtige Sonderregel.';

export const EHEPARTNER_TIPP =
  'BGH-Rechtsprechung: Ein Ehepartner, der mitunterschreibt aber keinen eigenen ' +
  'wirtschaftlichen Vorteil aus dem Darlehen zieht, kann sittenwidrig haften. In solchen ' +
  'Fällen sollte er als Sicherungsgeber statt Mitdarlehensnehmer eingebunden werden.';

/** Rechtsfiguren aus der abgelösten Alt-Variante liz34Calc (nur als Hinweise). */
export const ALTVARIANTE_RECHTSFIGUREN = [
  'GbR-Grenzfall: Bei einer Gesellschaft bürgerlichen Rechts ist im Einzelfall zu prüfen, ' +
    'ob die Gesellschafter als Verbraucher handeln (reine Vermögensverwaltung) oder ' +
    'unternehmerisch — die Rechtsform allein entscheidet nicht.',
  'Gesellschafter ohne Anteile am darlehensnehmenden Unternehmen (Rolle „Geschäftsführer ' +
    'ohne Beteiligung"): der Unternehmensbezug des Darlehens ist gesondert zu belegen, ' +
    'die Organstellung allein macht nicht zum Unternehmer §14 BGB.'
];

// ── SCHUFA / Anmietungskartei — Kundentexte ─────────────────────────────────
export const SCHUFA_EINWILLIGUNG_TIPP =
  'Der Antragsteller muss ausdrücklich der Bonitätsprüfung zustimmen bevor eine Anfrage ' +
  'gestellt wird. §34 BDSG. Kreditanfragen (nicht Konditionsanfragen) werden im Score ' +
  'gespeichert.';

export const SCHUFA_EINWILLIGUNG_LABEL = 'Einwilligung zur SCHUFA-Anfrage erteilt';
export const SCHUFA_EINWILLIGUNG_ZUSATZ = '→ Unterschriebene DSGVO-Erklärung muss vorliegen';
export const SCHUFA_EINWILLIGUNG_AT2_LABEL = 'Einwilligung AT2 erteilt';
export const SCHUFA_EINWILLIGUNG_AT2_ZUSATZ = '→ Nur wenn AT2 als Mitantragsteller aufgeführt wird';

/** Consent-Text der Anmietungskartei (Platzhalter {HV} = Name der Hausverwaltung). */
export const ANMIET_CONSENT_VORLAGE =
  'Ich interessiere mich an der Anmietung von Wohnimmobilien über die {HV} und stimme der ' +
  'Bonitätsprüfung (SCHUFA) zu.';

/** Einladungsmail an eine noch nicht angebundene Hausverwaltung (wörtlich). */
export function hvEinladungMailtext({ name, kontakt, basisUrl } = {}) {
  const hvName = String(name ?? '').trim() || '[Name der Hausverwaltung]';
  const ansprech = String(kontakt ?? '').trim();
  const anrede = ansprech ? `Hallo ${ansprech}` : 'Sehr geehrte Damen und Herren';
  const url = `${basisUrl || 'https://app.easyfin.io'}/einladung/{TOKEN}`;

  return `${anrede},

wir möchten Sie zu EasyFin einladen — der Plattform für Baufinanzierung, Immobilien und Hausverwaltung.

Ihr Zugang umfasst eine vollwertige Hausverwaltungssoftware (Objekt- und Mieterverwaltung, Anmietungskartei, SCHUFA-Anbindung für Mietzwecke) — kostenfrei für angeschlossene Partner. Sobald Sie ${
    hvName !== '[Name der Hausverwaltung]' ? 'die ' + hvName : 'Ihre Hausverwaltung'
  } registriert haben, erscheinen Sie in unserem Partner-Netzwerk und können gemeinsam mit Vermittlern Mietinteressenten prüfen.

Jetzt einrichten: ${url}

Mit freundlichen Grüßen
Ihr EasyFin-Team`;
}

// ── Pflicht-Disclaimer ──────────────────────────────────────────────────────
export const DISCLAIMER_LIZENZ =
  'Automatisiert erstellte Einordnung auf Basis der erfassten Angaben — ' +
  'Arbeitshilfe für den Vermittler, keine Rechtsberatung. Die gewerberechtliche ' +
  'Erlaubnispflicht ist im Zweifel mit der zuständigen IHK bzw. rechtlich zu klären. ' +
  'Juristische Freigabe der Texte steht aus.';

export const DISCLAIMER_VOTUM =
  'Kein Sachverständigengutachten im Rechtssinne. Automatisch erstellte ' +
  'Ersteinschätzung auf Basis der erfassten Falldaten — Entscheidungsunterstützung ' +
  'für den Vermittler, kein Bankvotum und keine Kreditentscheidung.';

export const DISCLAIMER_SCHUFA_DEMO =
  'DEMO-WERTE: Es besteht derzeit KEINE technische SCHUFA-Schnittstelle. Die Abfrage ' +
  'erzeugt Beispielwerte zur Ablaufprüfung. Verbindliche Auskünfte ausschließlich über ' +
  'die angeschlossene Hausverwaltung — Ergebnis anschließend manuell hinterlegen.';

export const DISCLAIMER_BAUKOSTEN =
  'Richtwerte auf Basis regionaler Baukostenindizes (Statistisches Bundesamt, ' +
  'Stand 2024/2025) — unverbindliche Plausibilitätsrechnung, kein Kostenvoranschlag ' +
  'und keine Bausummengarantie.';
