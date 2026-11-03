// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „gewerbe" — Datenzugriff und Anschreiben-Entwurf.
//
// Eine Route, nur GET: /api/bibi/gewerbe. Der Anschreiben-Entwurf entsteht
// hier im Browser und wird NICHT verschickt — er landet in der Zwischenablage
// und geht von Hand über das eigene Postfach raus (§ 7 UWG; im Original
// ausdrücklich „KEIN automatischer Massenversand").
// ─────────────────────────────────────────────────────────────────────────────

/** Bearer-Token des eingeloggten Suite-Nutzers (Muster: feed/datenquelle.js). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

/**
 * Gewerbefinanzierer laden.
 *
 * @param {{sparte?: string, text?: string, nurMitKontakt?: boolean}} [p]
 * @returns {Promise<{data: object[], anzahl: number, gesamt: number,
 *                    sparten: object, inKartei: number}>}
 */
export async function gewerbeLaden({ sparte, text, nurMitKontakt } = {}) {
  const token = suiteToken();
  const frage = new URLSearchParams();
  if (sparte) frage.set('sparte', sparte);
  if (text) frage.set('text', text);
  if (nurMitKontakt) frage.set('nurMitKontakt', '1');

  const antwort = await fetch(`/api/bibi/gewerbe?${frage.toString()}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  const roh = await antwort.text();
  let daten = {};
  try {
    daten = roh ? JSON.parse(roh) : {};
  } catch {
    daten = {};
  }
  if (!antwort.ok) {
    throw new Error(daten.error || `Gewerbefinanzierer nicht geladen (${antwort.status}).`);
  }

  return daten;
}

/** Sparten in Klartext für den Anschreibentext. */
const SPARTE_TEXT = {
  leasing: 'Leasing',
  factoring: 'Factoring',
  gewerbekredit: 'Businesskredit',
  plattform: 'Plattform-Finanzierung',
  mezzanine: 'Mezzanine-Kapital',
  'sale-lease-back': 'Sale-and-lease-back',
  einkaufsfinanzierung: 'Einkaufsfinanzierung'
};

/**
 * Entwurf für die Anbindungsanfrage an ein Haus.
 *
 * Bewusst ein ENTWURF und kein Versand: der Text geht in die Zwischenablage und
 * wird von Hand geprüft, ergänzt und abgeschickt. Er fragt nach dem, was für
 * eine Zusammenarbeit tatsächlich geklärt sein muss — Kooperationsweg,
 * Provisionsmodell, technische Anbindung — und nennt KEINE Konditionen, weil
 * die aus der Vereinbarung des Hauses stammen, nicht aus einem Katalog.
 *
 * @param {object} anbieter Katalogeintrag
 * @returns {string} Entwurfstext
 */
export function anschreibenEntwurf(anbieter = {}) {
  const sparten = (anbieter.typen || []).map((t) => SPARTE_TEXT[t] || t);
  const spartenText =
    sparten.length > 1
      ? `${sparten.slice(0, -1).join(', ')} und ${sparten[sparten.length - 1]}`
      : sparten[0] || 'gewerbliche Finanzierung';

  return [
    `Betreff: Kooperationsanfrage Vermittlung ${spartenText}`,
    '',
    'Sehr geehrte Damen und Herren,',
    '',
    `wir sind ein Finanzierungsvermittler mit Schwerpunkt Baufinanzierung und gewerbliche Finanzierung und möchten unseren Kunden ${spartenText} anbieten. Ihr Haus ist uns ${
      anbieter.verband ? `über ${anbieter.verband} ` : ''
    }als Anbieter in diesem Bereich bekannt.`,
    '',
    'Wir würden gern klären, ob und wie eine Zusammenarbeit möglich ist:',
    '',
    '1. Welchen Weg der Zusammenarbeit bieten Sie an (Kooperations-/Tippgebervertrag, Handelsvertretung nach § 84 HGB oder Anbindung über eine Plattform)?',
    '2. Wie ist das Vergütungsmodell ausgestaltet, und welche Voraussetzungen müssen wir dafür erfüllen?',
    '3. Gibt es ein Vermittlerportal oder eine technische Anbindung (API, SSO), über die wir Anfragen einreichen und den Status verfolgen können?',
    '4. Welche Unterlagen benötigen Sie von uns für die Aufnahme als Vertriebspartner?',
    '',
    'Über eine kurze Rückmeldung und einen Ansprechpartner für die Partnerbetreuung würden wir uns freuen.',
    '',
    'Mit freundlichen Grüßen',
    '',
    '[Name] · Kredithaus24',
    '',
    '— — —',
    `Empfänger laut Katalog: ${anbieter.vertriebEmail || anbieter.vertriebKontaktUrl || 'kein Vertriebskontakt hinterlegt'}`,
    anbieter.unsicher
      ? 'Hinweis: Die Kontaktangaben dieses Hauses sind nicht abschließend belegt — vor dem Versand prüfen.'
      : '',
    'Vor dem Versand prüfen und persönlich anpassen. Kein Massenversand.'
  ]
    .filter((z) => z !== '')
    .join('\n')
    .replace(/\n— — —\n/, '\n\n— — —\n');
}
