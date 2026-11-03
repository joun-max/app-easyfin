// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „Anbindungen" — Anschreiben-Entwürfe und Kataloge.
//
// PORT aus easyhypo (25.08.2026): Versicherer-Text aus `lib/direktanbindung.ts`
// (anfrageEntwurf), Energie-Text aus `public/bibi-modul.html`
// (enAnschreibenBody, Z. 5616–5648). Beides sind ENTWÜRFE — kein Versand, kein
// SMTP: der Text geht in die Zwischenablage und von Hand über das eigene
// Postfach raus.
//
// ⚑ Juristische Freigabe der Anschreibentexte steht aus (B2B-Geschäfts-
//   anbahnung, § 7 UWG) — Vermerk aus dem Original unverändert übernommen.
//   Kein automatischer Massenversand.
// ─────────────────────────────────────────────────────────────────────────────

/** BiPRO-/Datenaustausch-Optionen — identisch zum easyhypo-Original. */
export const SCHNITTSTELLEN_OPTIONEN = [
  'BiPRO 410 (TAA)',
  'BiPRO 430 (Dokumente)',
  'BiPRO 440 (Deeplink/SSO)',
  'GDV-Bestandsdaten',
  'REST-API'
];

/** Kurzerklärung je Schnittstelle (aus dem InfoDot der easyhypo-Seite). */
export const SCHNITTSTELLEN_ERKLAERUNG = {
  'BiPRO 410 (TAA)': 'Tarifierung, Angebot, Antrag — Norm für den Abschlussprozess',
  'BiPRO 430 (Dokumente)': 'Elektronische Übermittlung von Dokumenten und Vorgängen',
  'BiPRO 440 (Deeplink/SSO)':
    'Absprung aus der eigenen Plattform direkt in den Vorgang beim Versicherer',
  'GDV-Bestandsdaten': 'Bestandsdatenlieferung im GDV-Format',
  'REST-API': 'Individuelle Partner-/REST-Schnittstelle des Hauses'
};

export const STATUS_REIHENFOLGE = [
  'offen',
  'entwurf',
  'angefragt',
  'in_pruefung',
  'zugesagt',
  'aktiv',
  'abgelehnt'
];

export const STATUS_LABEL = {
  offen: 'Offen',
  entwurf: 'Entwurf',
  angefragt: 'Angefragt',
  in_pruefung: 'In Prüfung',
  zugesagt: 'Zugesagt',
  aktiv: 'Aktiv',
  abgelehnt: 'Abgelehnt'
};

export const ANBINDUNGSART_LABEL = {
  keine: 'Keine',
  blaudirekt: 'blau direkt (Pool)',
  direkt: 'Direkt',
  beides: 'Pool + Direkt'
};

/** Absender-Vorbelegung — wie im Original, Registernummer bewusst Platzhalter. */
export const ABSENDER_DEFAULT = {
  firma: 'Kredithaus24 (Einzelunternehmen Martin Petter)',
  inhaber: 'Martin Petter',
  strasse: '',
  plzOrt: '63110 Rodgau',
  email: 'martin.petter@kredithaus24.com',
  telefon: '',
  ihkRegisterNr: '[IHK-Registernummer § 34d GewO eintragen]'
};

/** Standardisierter Anfrage-Entwurf VERSICHERER (Betreff + Text). */
export function anfrageEntwurf(gesellschaft, absender = ABSENDER_DEFAULT) {
  const a = { ...ABSENDER_DEFAULT, ...absender };
  const betreff = `Anfrage Direktvermittleranlage / Maklerportal-Zugang und Schnittstellenanbindung — ${a.firma}`;
  const text = `Sehr geehrte Damen und Herren,

wir sind als unabhängiger Versicherungsmakler mit Erlaubnis nach § 34d Abs. 1 GewO tätig
(Vermittlerregister: ${a.ihkRegisterNr}) und möchten mit der ${gesellschaft}
eine Direktanbindung einrichten. Bislang vermitteln wir u. a. über den Maklerpool
blau direkt; für die Direktbetreuung unserer Kunden bitten wir um:

1. Direktvermittleranlage / Courtagezusage
   - Anlage einer eigenen Vermittlernummer für unser Haus
   - Zusendung Ihrer Courtagevereinbarung

2. Maklerportal-Zugang mit EasyLogin-Option
   - Zugang zu Ihrem Maklerportal für die Vertrags- und Bestandsauskunft
   - sofern verfügbar: Single-Sign-on/Deeplink-Verfahren (z. B. BiPRO 440),
     damit unsere Berater aus unserer Plattform (EasyLogin) direkt und ohne
     erneute Anmeldung in Ihre Vorgänge springen können

3. Schnittstellenanbindung für den Datenaustausch
   - GDV-Bestandsdatenlieferung zu unserem Bestand
   - BiPRO-Services, insbesondere 410 (Tarifierung/Angebot/Antrag),
     430 (elektronische Dokumentübermittlung) und 440 (Deeplink)
   - alternativ Ihre REST-/Partner-API, sofern vorhanden

Unsere Unterlagen (Erlaubnis nach § 34d GewO, Registerauszug, Vermögensschaden-
haftpflicht-Bestätigung, Gewerbeanmeldung) senden wir Ihnen auf Wunsch umgehend zu.

Bitte teilen Sie uns mit, welche Unterlagen Sie für die Anlage benötigen und an
wen wir uns für die technische Anbindung wenden können.

Mit freundlichen Grüßen

${a.inhaber}
${a.firma}
${a.strasse ? a.strasse + '\n' : ''}${a.plzOrt}
${a.email}${a.telefon ? '\nTel. ' + a.telefon : ''}`;

  return { betreff, text };
}

/**
 * Anfrage-Entwurf STROM/GAS (Betreff + Text) — Vertriebsanbindung easyPower.
 * Aus dem easyhypo-Original; die Partnerportal-Zeile nennt keine URL mehr,
 * das Selbstpflege-Portal ist noch nicht portiert.
 */
export function energieEntwurf(anbieterName, absender = ABSENDER_DEFAULT) {
  const a = { ...ABSENDER_DEFAULT, ...absender };
  const anbieter = (anbieterName && anbieterName.trim()) || 'Ihr Unternehmen';
  const betreff = 'Vertriebsanbindung easyPower / Kredithaus24 — Tarif- & Konditionsanfrage';
  const text = [
    'Sehr geehrte Damen und Herren,',
    '',
    'wir bauen mit easyPower — dem Energievergleich der Kredithaus24-Plattform — einen',
    `Vertriebskanal für Strom- und Gastarife auf und würden ${anbieter} gern als`,
    'Partner anbinden.',
    '',
    'Dafür bitten wir Sie um:',
    '',
    '1. Übersendung und laufende Pflege Ihrer Strom-/Gastarife. Zur Selbstpflege',
    '   stellen wir Ihnen gern unser Partnerportal bereit.',
    '2. Ihre Provisionsoptionen bzw. Ihr Provisionsmodell (Abschluss- und/oder',
    '   Bestandsprovision), soweit verfügbar.',
    '3. — falls verfügbar — eine SSO-Lösung für Vermittler sowie eine',
    '   Schnittstellenbeschreibung/APIs zur automatischen Antrags- bzw.',
    '   Vertragsübermittlung.',
    '',
    'Bitte nennen Sie uns außerdem einen Ansprechpartner für die Vertriebsanbindung.',
    'Über eine kurze Rückmeldung freuen wir uns sehr.',
    '',
    'Mit freundlichen Grüßen',
    '',
    a.inhaber,
    a.firma,
    a.email
  ].join('\n');

  return { betreff, text };
}

/** Entwurf je Art — eine Aufrufstelle für die Oberfläche. */
export function entwurfFuer(art, gesellschaft, absender) {
  return art === 'energie'
    ? energieEntwurf(gesellschaft, absender)
    : anfrageEntwurf(gesellschaft, absender);
}
