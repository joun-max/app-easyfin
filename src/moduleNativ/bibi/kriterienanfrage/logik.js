// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Kriterien-Anfrage — reine Logik (ohne DB, ohne React).
//
// Martin 01.10.2026: „Mailingfunktion, die alle Banken und Kreditentscheider
// anschreibt und um die Kriterienkataloge bittet im automatisierten Vorgang,
// auch nachfasst, wenn nichts kommt." Entscheidung (Rückfrage 01.10.2026):
// HALBAUTOMATISCH — Bibi erzeugt Erstanfrage und Nachfass-Mails selbst, jede
// Mail liegt aber in einer Freigabeliste und geht erst nach einem Klick raus
// (§ 7 UWG / juristische Freigabe der Texte offen, siehe banken/texte.js).
//
// Ablauf einer Anfrage (Status):
//   freigabe     Mail (Stufe 0 = Erstanfrage, 1/2 = Nachfassen) wartet auf Klick
//   wartet       versendet, Bibi wartet auf Antwort
//   beantwortet  Antwort im Postfach erkannt → Nachfassen endet
//   eskaliert    nach der letzten Nachfass-Stufe keine Antwort → To-do
//   abgebrochen  vom Nutzer beendet
//   fehler       Versand gescheitert (erneut freigeben möglich)
//
// Takt: NACHFASS_TAGE nach dem letzten Versand ohne Antwort entsteht die
// nächste Nachfass-Mail (wieder in der Freigabeliste); nach MAX_NACHFASS
// Nachfass-Mails und weiteren NACHFASS_TAGEN wird eskaliert.
// ─────────────────────────────────────────────────────────────────────────────

export const NACHFASS_TAGE = 7;
export const MAX_NACHFASS = 2;
const TAG_MS = 86_400_000;

export const STATUS = {
  FREIGABE: 'freigabe',
  SENDET: 'sendet',
  WARTET: 'wartet',
  BEANTWORTET: 'beantwortet',
  ESKALIERT: 'eskaliert',
  ABGEBROCHEN: 'abgebrochen',
  FEHLER: 'fehler'
};

/** Status, in denen eine Anfrage noch „läuft" (keine zweite je Bank anlegen). */
export const OFFENE_STATUS = [STATUS.FREIGABE, STATUS.SENDET, STATUS.WARTET, STATUS.FEHLER];

export const STATUS_LABEL = {
  freigabe: 'Wartet auf Freigabe',
  sendet: 'Wird gesendet',
  wartet: 'Wartet auf Antwort',
  beantwortet: 'Beantwortet',
  eskaliert: 'Keine Antwort',
  abgebrochen: 'Abgebrochen',
  fehler: 'Versand fehlgeschlagen'
};

export const STUFE_LABEL = ['Erstanfrage', '1. Nachfassen', '2. Nachfassen'];

/** Freemail-Domains — dort sagt die gleiche Domain nichts über die Bank. */
const FREEMAIL = new Set([
  'gmail.com',
  'googlemail.com',
  'gmx.de',
  'gmx.net',
  'web.de',
  't-online.de',
  'outlook.com',
  'outlook.de',
  'hotmail.com',
  'hotmail.de',
  'live.de',
  'yahoo.de',
  'yahoo.com',
  'icloud.com',
  'aol.com',
  'freenet.de',
  'posteo.de',
  'mail.de'
]);

export function normEmail(email) {
  return String(email ?? '')
    .trim()
    .toLowerCase();
}

export function istEmail(email) {
  return /^[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}$/i.test(String(email ?? '').trim());
}

export function domainVon(email) {
  const e = normEmail(email);
  const at = e.lastIndexOf('@');

  return at > 0 ? e.slice(at + 1) : '';
}

/**
 * Wertigkeit eines Funktionspostfachs als Empfänger einer Kriterien-Anfrage.
 * 0 = persönliche Adresse (vorname.nachname@…) ohne Funktionsbezug.
 */
export function funktionsWert({ name = '', email = '' } = {}) {
  const lokal = normEmail(email).split('@')[0] || '';
  const text = `${name} ${lokal}`.toLowerCase();
  if (/vermittler|partner|makler/.test(text)) return 4;
  if (/kreditentscheid|marktfolge|kreditrisiko|risikomanagement|underwriting/.test(text)) return 4;
  if (/kreditbe|kreditsach|kreditservice|baufi|immobilienfinanz|finanzierung|plattform/.test(text))
    return 3;
  if (/fiku|kredit|darlehen/.test(text)) return 2;
  if (/voranfrage|info|kontakt|service/.test(text)) return 1;

  return 0;
}

/**
 * EIN Empfänger je Bank. Rangfolge:
 *   1. eigener Bibi-Kontakt mit Häkchen „Kreditentscheider" (mit E-Mail)
 *   2. eigener Bibi-Hauptkontakt (mit E-Mail)
 *   3. bestes Funktionspostfach aus dem EP2-Darlehensgeber-Verzeichnis
 *   4. erster eigener Bibi-Kontakt mit E-Mail
 *   5. Zentral-E-Mail aus dem Partnerprofil
 *   6. erste persönliche Adresse aus dem Verzeichnis
 *
 * Bewusst nur eine Adresse: Das Verzeichnis listet je Bank bis zu ~20
 * Sachbearbeiter — alle anzuschreiben wäre Spam an die Bank.
 *
 * @returns {{name:string,email:string,funktion:string,quelle:string}|null}
 */
export function empfaengerWaehlen({ bibiKontakte = [], verzeichnis = [], emailZentral = '' } = {}) {
  const eigene = bibiKontakte.filter((k) => istEmail(k?.email));
  const ausEigenem = (k, quelle) => ({
    name: String(k.name ?? '').trim(),
    email: normEmail(k.email),
    funktion: String(k.funktion ?? '').trim(),
    quelle
  });

  const entscheider = eigene.find((k) => k.kreditentscheider);
  if (entscheider) return ausEigenem(entscheider, 'kreditentscheider');
  const haupt = eigene.find((k) => k.hauptkontakt);
  if (haupt) return ausEigenem(haupt, 'hauptkontakt');

  const verz = verzeichnis
    .filter((k) => istEmail(k?.email))
    .map((k, i) => ({ k, i, wert: funktionsWert(k) }));
  const funktion = verz.filter((x) => x.wert > 0).sort((a, b) => b.wert - a.wert || a.i - b.i)[0];
  if (funktion) {
    return {
      name: String(funktion.k.name ?? '').trim(),
      email: normEmail(funktion.k.email),
      funktion: 'Funktionspostfach (EP2-Verzeichnis)',
      quelle: 'verzeichnis'
    };
  }

  if (eigene[0]) return ausEigenem(eigene[0], 'kontakt');
  if (istEmail(emailZentral)) {
    return { name: '', email: normEmail(emailZentral), funktion: 'Zentrale', quelle: 'zentrale' };
  }
  if (verz[0]) {
    return {
      name: String(verz[0].k.name ?? '').trim(),
      email: normEmail(verz[0].k.email),
      funktion: 'Kreditbetrieb (EP2-Verzeichnis)',
      quelle: 'verzeichnis'
    };
  }

  return null;
}

/** Zeilen „  • <Name> (<Bereich>)" für den Mailtext (Format aus reverse.js). */
export function kriterienZeilen(kriterien = []) {
  return kriterien.map((k) => `  • ${k.name} (${k.bereich})`).join('\n');
}

/**
 * Was ist bei einer laufenden Anfrage als Nächstes fällig?
 *
 * @returns {'nachfassen'|'eskalieren'|null}
 */
export function naechsterSchritt(anfrage, jetzt = new Date()) {
  if (anfrage?.status !== STATUS.WARTET) return null;
  const letzter = anfrage.letzterVersandAm ? new Date(anfrage.letzterVersandAm).getTime() : 0;
  if (!letzter) return null;
  if (jetzt.getTime() - letzter < NACHFASS_TAGE * TAG_MS) return null;

  return Number(anfrage.stufe ?? 0) < MAX_NACHFASS ? 'nachfassen' : 'eskalieren';
}

/** Datum, ab dem der nächste Schritt fällig wird (Anzeige), sonst null. */
export function faelligAb(anfrage) {
  if (anfrage?.status !== STATUS.WARTET || !anfrage.letzterVersandAm) return null;

  return new Date(new Date(anfrage.letzterVersandAm).getTime() + NACHFASS_TAGE * TAG_MS);
}

/** Betreff passt zu einer Kriterien-Anfrage (für den Domain-Abgleich). */
const BETREFF_BEZUG = /kriteri|richtlinie|annahme|herauslage|kreditpolitik/i;

/**
 * Antwort auf eine Anfrage unter den eingegangenen Mails finden.
 *
 * Treffer, wenn die Mail NACH dem Erstversand kam und
 *   • per In-Reply-To/References auf eine unserer Mails antwortet, ODER
 *   • vom angeschriebenen Empfänger selbst kommt, ODER
 *   • von derselben Bank-Domain kommt UND der Betreff zum Thema passt
 *     (sonst zählte jede Fall-Korrespondenz mit der Bank als Antwort).
 *
 * @param {object} anfrage  BibiKriterienAnfrage (lean)
 * @param {Array<{messageId?:string,inReplyTo?:string,references?:string[]|string,
 *   von?:{adresse?:string},datum?:Date|string,betreff?:string}>} mails  eingehend
 * @returns {object|null}  frühester Treffer
 */
export function antwortFinden(anfrage, mails = []) {
  const ab = anfrage?.ersterVersandAm ? new Date(anfrage.ersterVersandAm).getTime() : 0;
  if (!ab) return null;
  const ids = new Set((anfrage.mails ?? []).map((m) => String(m.messageId ?? '')).filter(Boolean));
  const empf = normEmail(anfrage.empfaenger?.email);
  const bankDomain = domainVon(empf);
  const domainZaehlt = bankDomain && !FREEMAIL.has(bankDomain);

  const treffer = mails
    .filter((m) => {
      const zeit = m?.datum ? new Date(m.datum).getTime() : 0;
      if (!zeit || zeit < ab) return false;
      const refs = Array.isArray(m.references)
        ? m.references
        : String(m.references ?? '')
            .split(/\s+/)
            .filter(Boolean);
      if (ids.has(String(m.inReplyTo ?? '')) || refs.some((r) => ids.has(r))) return true;
      const von = normEmail(m?.von?.adresse);
      if (von && von === empf) return true;

      return Boolean(
        domainZaehlt && domainVon(von) === bankDomain && BETREFF_BEZUG.test(m.betreff ?? '')
      );
    })
    .sort((a, b) => new Date(a.datum).getTime() - new Date(b.datum).getTime());

  return treffer[0] ?? null;
}

/** Betreff mit Antwortpräfix — für Nachfass-Mails im selben Thread. */
export function nachfassBetreff(betreffErst, stufe) {
  const basis = String(betreffErst ?? '').replace(/^(erinnerung|letzte erinnerung):\s*/i, '');

  return stufe >= MAX_NACHFASS ? `Letzte Erinnerung: ${basis}` : `Erinnerung: ${basis}`;
}

export default {
  NACHFASS_TAGE,
  MAX_NACHFASS,
  STATUS,
  empfaengerWaehlen,
  naechsterSchritt,
  antwortFinden
};
