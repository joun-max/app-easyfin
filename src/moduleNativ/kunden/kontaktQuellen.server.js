/**
 * ── Kommunikationsdaten aus den Fallwelten einsammeln ────────────────────────
 *
 * Martins Auftrag 21.08.2026: „bitte die Kommunikationsdaten mit easybaufi
 * fällen easykreditfällen allen Easymodulen matchen und im kunden anzeigen"
 * — und auf Rückfrage: die Treffer sollen in den Kundenstamm ÜBERNOMMEN werden.
 *
 * Reine Logik, absichtlich ohne `@/`-Aliase und ohne DB-Zugriff: `scripts/
 * *Assertions.mjs` lädt die Datei mit nacktem `node` (gleiche Bauform wie
 * kundenObjekte.server.js und vertragAusgabenMapping.js).
 *
 * FELDWAHRHEIT (an den Masken belegt, nicht geraten):
 * EasyBaufi UND EasyKredit führen die Kontaktdaten am Antragsteller unter
 * `contactInfo`, als Geschwister von `personData` —
 *   · contactInfo.email                              (selten: eMail)
 *   · contactInfo.telephone.{phonePrefix, phoneNumber}
 *   · contactInfo.mobile.phoneNumber / mobilePhone
 *   · contactInfo.businessPhone
 * Antragsteller-Pfad: households[].applicants.{firstApplicant,secondApplicant}
 * (dieselbe Struktur, die fallAntragsteller() in kundenObjekte.server.js liest).
 *
 * GRUNDSATZ: nichts raten. Ein Wert ohne erkennbaren Kanal wird verworfen,
 * eine Rufnummer ohne Ziffern ebenso. Die Herkunft (Modul, Vorgang,
 * Antragsteller) läuft bis in die Oberfläche mit — der Vermittler soll sehen,
 * WOHER eine Nummer stammt, bevor er sie in den Stamm übernimmt.
 */

/** Kanäle des Kundenstamms, die wir befüllen (Typen der contacts-API). */
export const KANAELE = ['EMAIL', 'TELEPHONE', 'MOBILE'];

/**
 * Vergleichsform einer E-Mail: Kleinschreibung, Rand getrimmt. Bewusst OHNE
 * Gmail-Punktregeln — zwei Schreibweisen derselben Adresse als zwei Treffer zu
 * zeigen ist harmloser, als zwei verschiedene Adressen zusammenzuwerfen.
 */
function mailForm(wert) {
  const w = String(wert ?? '')
    .trim()
    .toLowerCase();

  // Ein @ mit etwas davor und einem Punkt danach — mehr prüfen wir nicht.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w) ? w : '';
}

/**
 * Vergleichsform einer Rufnummer: nur Ziffern, deutsche Auslandsschreibweise
 * auf die nationale Form gebracht (+49/0049 → 0). Trenner, Klammern und
 * Leerzeichen fallen weg, damit „0 61 06 / 12 34" und „+49 6106 1234"
 * denselben Schlüssel ergeben.
 */
function telForm(wert) {
  let z = String(wert ?? '').replace(/[^\d+]/g, '');
  if (!z) return '';
  if (z.startsWith('+49')) z = `0${z.slice(3)}`;
  else if (z.startsWith('0049')) z = `0${z.slice(4)}`;
  else if (z.startsWith('+')) z = z.slice(1);
  z = z.replace(/\D/g, '');

  // Kürzer als eine Ortsvorwahl plus Anschluss — dann ist es keine Rufnummer.
  return z.length >= 6 ? z : '';
}

/**
 * Deutsche Mobilfunk-Vorwahlen: 015x, 016x, 017x (nach der Normalisierung auf
 * die 0-Form). Reicht für die Kanalzuordnung — internationale Nummern bleiben
 * beim Kanal ihres Feldes.
 */
function istMobilnummer(normalisiert) {
  return /^01[567]/.test(String(normalisiert ?? ''));
}

/**
 * Kanal einer Rufnummer aus der Nummer SELBST, wenn sie eindeutig ist.
 *
 * Martins Befund 21.08.2026 („keine doppelten Nummern und mailadressen wenn sie
 * einmal importiert"): dieselbe 0176er-Nummer stand im Fall sowohl im
 * telephone- als auch im mobile-Feld und wanderte deshalb ZWEIMAL in den Stamm
 * — einmal als Telefon, einmal als Mobil. Eine 0176 ist aber immer mobil,
 * egal in welchem Feld sie steht.
 */
export function kanalNachNummer(kanal, wert) {
  const k = String(kanal ?? '').toUpperCase();
  if (k !== 'TELEPHONE' && k !== 'MOBILE') return k;

  return istMobilnummer(telForm(wert)) ? 'MOBILE' : k;
}

/**
 * Kanalfreier Nummernschlüssel — für den Abgleich mit dem Kundenstamm.
 * Eine Nummer, die dort schon als Telefon steht, darf nicht als Mobil erneut
 * angeboten werden (und umgekehrt).
 */
export function wertSchluessel(kanal, wert) {
  const k = String(kanal ?? '').toUpperCase();
  if (k === 'EMAIL') {
    const m = mailForm(wert);

    return m ? `EMAIL|${m}` : '';
  }
  if (k === 'TELEPHONE' || k === 'MOBILE') {
    const t = telForm(wert);

    return t ? `TEL|${t}` : '';
  }

  return '';
}

/**
 * Vergleichsschlüssel eines Kontakts INNERHALB der Funde. Der Kanal wird zuvor
 * aus der Nummer korrigiert (kanalNachNummer), damit dieselbe Nummer nicht in
 * zwei Kanälen auftaucht.
 */
export function kontaktSchluessel(kanal, wert) {
  const k = String(kanal ?? '').toUpperCase();
  if (k === 'EMAIL') {
    const m = mailForm(wert);

    return m ? `EMAIL|${m}` : '';
  }
  if (k === 'TELEPHONE' || k === 'MOBILE') {
    const t = telForm(wert);

    return t ? `${k}|${t}` : '';
  }

  return '';
}

/** Ist der Wert für seinen Kanal überhaupt brauchbar? */
export function kontaktGueltig(kanal, wert) {
  return Boolean(kontaktSchluessel(kanal, wert));
}

function text(w) {
  return String(w ?? '').trim();
}

/** Anzeigename eines Antragstellers (leer, wenn nichts erfasst ist). */
function atName(at) {
  const pd = at?.personData ?? at?.personalData ?? {};
  const p = pd.person ?? pd;

  return [text(p.firstName), text(p.lastName)].filter(Boolean).join(' ');
}

/**
 * Kontakte EINES Antragstellers aus seinem contactInfo-Block.
 * Die Vorwahl wird der Festnetznummer vorangestellt, wenn die Nummer sie nicht
 * schon enthält — sonst entstünde aus „06106" + „061061234" eine Dublette.
 */
function kontakteAusContactInfo(ci = {}) {
  const raus = [];
  const mail = text(ci.email) || text(ci.eMail);
  if (mail) raus.push({ kanal: 'EMAIL', wert: mail });

  const vorwahl = text(ci?.telephone?.phonePrefix);
  const fest = text(ci?.telephone?.phoneNumber);
  if (fest) {
    const zusammen = vorwahl && !fest.startsWith(vorwahl) ? `${vorwahl} ${fest}` : fest;
    raus.push({ kanal: 'TELEPHONE', wert: zusammen });
  }

  const dienst = text(ci.businessPhone);
  if (dienst) raus.push({ kanal: 'TELEPHONE', wert: dienst });

  const mobil = text(ci?.mobile?.phoneNumber) || text(ci.mobilePhone) || text(ci.mobile);
  if (mobil) raus.push({ kanal: 'MOBILE', wert: mobil });

  // Kanal aus der Nummer korrigieren, BEVOR dedupliziert wird — sonst wird
  // dieselbe 0176 zweimal übernommen (Martins Befund 21.08.2026).
  return raus
    .map((k) => ({ ...k, kanal: kanalNachNummer(k.kanal, k.wert) }))
    .filter((k) => kontaktGueltig(k.kanal, k.wert));
}

/**
 * Alle Kontakte EINES Falls, je Antragsteller mit Herkunft.
 *
 * @param {object} fall  Vollakte (applicantData-Struktur)
 * @param {{modul?:string, caseId?:string, fallId?:string, stand?:string}} meta
 * @returns {Array<{kanal:string, wert:string, herkunft:object}>}
 */
export function kontakteAusFall(fall, meta = {}) {
  const raus = [];
  const haushalte = Array.isArray(fall?.households) ? fall.households : [];
  const modul =
    text(meta.modul) ||
    (String(fall?.['@type'] ?? 'REAL_ESTATE').toUpperCase() === 'PERSONAL'
      ? 'EasyKredit'
      : 'EasyBaufi');

  haushalte.forEach((h, hIndex) => {
    ['firstApplicant', 'secondApplicant'].forEach((slot, sIndex) => {
      const at = h?.applicants?.[slot];
      if (!at || typeof at !== 'object') return;
      const herkunft = {
        modul,
        caseId: text(meta.caseId),
        fallId: text(meta.fallId),
        stand: text(meta.stand),
        antragsteller: atName(at) || `AT${hIndex * 2 + sIndex + 1}`,
        slot
      };
      for (const k of kontakteAusContactInfo(at.contactInfo)) {
        raus.push({ ...k, herkunft });
      }
    });
  });

  return raus;
}

/**
 * Gleiche Werte über alle Fälle zusammenfassen: EIN Eintrag je Kanal+Nummer,
 * darunter die Liste aller Fundstellen. Die Schreibweise des ERSTEN Fundes
 * gewinnt als Anzeige- und Übernahmewert (die Fälle kommen jung-zuerst herein,
 * damit die aktuellste Schreibweise vorne steht).
 */
export function kontakteBuendeln(eintraege) {
  const nach = new Map();

  for (const e of eintraege ?? []) {
    const key = kontaktSchluessel(e?.kanal, e?.wert);
    if (!key) continue;
    if (!nach.has(key)) {
      nach.set(key, {
        key,
        kanal: String(e.kanal).toUpperCase(),
        wert: text(e.wert),
        fundorte: []
      });
    }
    nach.get(key).fundorte.push(e.herkunft ?? {});
  }

  // Häufigster Fund zuerst, danach stabil nach Kanal — die Nummer, die in
  // vielen Vorgängen steht, ist die wahrscheinlichste Hauptnummer.
  return [...nach.values()].sort(
    (a, b) => b.fundorte.length - a.fundorte.length || a.kanal.localeCompare(b.kanal)
  );
}

/**
 * Gebündelte Funde gegen den Kundenstamm halten.
 *
 * `bestand` sind die contacts der Kunden-API ({'@type', value} — die Feldnamen
 * variieren zwischen den Endpunkten, deshalb werden mehrere Kandidaten
 * gelesen). Ergebnis trennt sauber in „steht schon im Stamm" und „neu" —
 * NUR Letztere darf die Oberfläche zur Übernahme anbieten.
 */
export function gegenBestand(gebuendelt, bestand) {
  // KANALFREI vergleichen (wertSchluessel): steht eine Nummer im Stamm schon
  // als Telefon, darf sie nicht als Mobil noch einmal angeboten werden —
  // sonst entstehen genau die Dubletten, die Martin am 21.08.2026 gemeldet hat.
  const bekanntKeys = new Set();
  for (const c of bestand ?? []) {
    const kanal = String(c?.['@type'] ?? c?.type ?? '').toUpperCase();
    const wert = c?.value ?? c?.wert ?? c?.contact ?? '';
    const key = wertSchluessel(kanal, wert);
    if (key) bekanntKeys.add(key);
  }

  const neu = [];
  const bekannt = [];
  // Auch innerhalb der Funde kanalfrei sperren: dieselbe Nummer wird nur EINMAL
  // zur Übernahme angeboten, selbst wenn zwei Kanäle sie tragen.
  const gesehen = new Set();
  for (const g of gebuendelt ?? []) {
    const wk = wertSchluessel(g.kanal, g.wert);
    if (bekanntKeys.has(wk) || gesehen.has(wk)) {
      bekannt.push({ ...g, imStamm: true });
      continue;
    }
    gesehen.add(wk);
    neu.push({ ...g, imStamm: false });
  }

  return { neu, bekannt };
}

/** Nutzlast für POST /customers/:id/contact/add. */
export function uebernahmeNutzlast(kontakt) {
  const kanal = String(kontakt?.kanal ?? '').toUpperCase();
  if (!KANAELE.includes(kanal) || !kontaktGueltig(kanal, kontakt?.wert)) return null;

  return { '@type': kanal, value: text(kontakt.wert) };
}
