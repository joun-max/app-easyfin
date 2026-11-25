// ─────────────────────────────────────────────────────────────────────────────
// Profilbild aktuell halten (Stufe 3) — REINE REGELN, kein Netz, keine DB.
//
// Auftrag Martin 21.08.2026: „stufe 3 noch bauen" (aus dem Konzept:
// „Auto-Bild-Refresh"). Ändert ein Kunde sein Profilbild auf der Plattform,
// soll die Akte nachziehen, ohne dass jemand daran denken muss.
//
// Das Heikle daran ist nicht die Technik, sondern WANN etwas überschrieben
// werden darf. Deshalb liegen die Regeln hier als eigene, prüfbare Datei:
//
//   1. ABWÄHLBAR            je Kunde ein Schalter (`bildAbgleich`), der von
//      Haus aus AN ist (Martin 21.08.2026); `false` schaltet ihn dauerhaft ab.
//      Die Bremse liegt danach in den Regeln 2–5, nicht im Schalter.
//   2. HAND SCHLÄGT MASCHINE Ein hochgeladenes Bild wird NIE automatisch
//      ersetzt; wer selbst ein Foto einstellt, meint genau dieses.
//   3. NUR DIESELBE QUELLE  Nachgesehen wird ausschliesslich bei dem Profil,
//      aus dem das Bild einmal bewusst übernommen wurde. Der Abgleich sucht
//      sich keine neue Quelle aus.
//   4. NUR BEI ÄNDERUNG     Verglichen wird die Prüfsumme des QUELLBILDS;
//      gleiches Bild = kein Schreibvorgang, kein neues Datum.
//   5. MIT ABSTAND          Frühestens nach `ABGLEICH_TAGE` erneut, damit ein
//      Stapellauf nicht dieselben Akten immer wieder anfasst.
// ─────────────────────────────────────────────────────────────────────────────

/** Mindestabstand zwischen zwei Abgleichen desselben Kunden. */
export const ABGLEICH_TAGE = 30;
/** Obergrenze je Stapellauf — bewusst klein, jeder Kunde kostet einen Abruf. */
export const STAPEL_MAX = 25;

/** Quellen, aus denen erneut gelesen werden darf (= Plattform-Profile). */
const NACHLESBAR = new Set([
  'linkedin',
  'xing',
  'instagram',
  'facebook',
  'tiktok',
  'youtube',
  'x',
  'twitter',
  'snapchat',
  'gravatar',
  'ki-biberstyle'
]);

/**
 * Darf der Abgleich das aktuelle Bild dieses Kunden überhaupt anfassen?
 *
 * @param {object} kunde user_profile-Satz (Ausschnitt)
 * @returns {{darf: boolean, grund: string}}
 */
export function darfAbgleichen(kunde) {
  // Martin 21.08.2026: „der bild automatisch aktuell halten button soll immer
  // automatisch angewählt sein, nur wenn der vermittler ihn abwählt dann nicht"
  // → AN, solange niemand ausdrücklich `false` gesetzt hat. Ein fehlendes Feld
  // (Altbestand) gilt damit als eingeschaltet.
  if (kunde?.bildAbgleich === false) return { darf: false, grund: 'vom Vermittler abgewählt' };
  const quelle = String(kunde?.profilePictureQuelle ?? '').trim();
  if (!quelle) return { darf: false, grund: 'kein übernommenes Bild' };
  if (quelle === 'upload') return { darf: false, grund: 'eigenes Bild hochgeladen' };
  if (!NACHLESBAR.has(quelle)) return { darf: false, grund: `Quelle „${quelle}" nicht nachlesbar` };
  if (!String(kunde?.profilePictureQuellUrl ?? '').trim() && quelle !== 'gravatar') {
    return { darf: false, grund: 'Quell-Adresse unbekannt (Altbestand)' };
  }

  return { darf: true, grund: '' };
}

/** Tage zwischen zwei Zeitpunkten; null, wenn `iso` unbrauchbar ist. */
export function tageSeit(iso, jetzt) {
  const d = new Date(String(iso ?? ''));
  if (Number.isNaN(d.getTime())) return null;
  const bezug = jetzt instanceof Date ? jetzt : new Date(jetzt);
  if (Number.isNaN(bezug.getTime())) return null;

  return Math.floor((bezug.getTime() - d.getTime()) / 86_400_000);
}

/**
 * Ist ein erneuter Abgleich fällig? Noch nie geprüft = ja.
 *
 * @param {object} kunde
 * @param {Date|string} jetzt
 * @param {number} [abstandTage]
 */
export function istFaellig(kunde, jetzt, abstandTage = ABGLEICH_TAGE) {
  if (!darfAbgleichen(kunde).darf) return false;
  const tage = tageSeit(kunde?.profilePictureGeprueftAm, jetzt);

  return tage === null ? true : tage >= abstandTage;
}

/**
 * Welches Profil liefert das neue Bild? Gravatar hängt an der E-Mail, alle
 * anderen an der gespeicherten Profil-Adresse.
 *
 * @returns {{art: 'gravatar'} | {art: 'url', url: string} | null}
 */
export function abgleichQuelle(kunde) {
  if (!darfAbgleichen(kunde).darf) return null;
  const quelle = String(kunde.profilePictureQuelle ?? '').trim();
  if (quelle === 'gravatar') return { art: 'gravatar' };
  const url = String(kunde.profilePictureQuellUrl ?? '').trim();

  return url ? { art: 'url', url } : null;
}

/**
 * Ergebnis eines Abrufs bewerten: schreiben oder nur Prüfdatum setzen?
 *
 * @param {object} kunde
 * @param {string} neuerHash Prüfsumme des frisch geholten QUELLBILDS
 * @returns {{aktion: 'unveraendert'|'aktualisieren', stilisieren: boolean}}
 */
export function abgleichErgebnis(kunde, neuerHash) {
  const alt = String(kunde?.profilePictureHash ?? '').trim();
  const neu = String(neuerHash ?? '').trim();
  if (neu && alt && neu === alt) return { aktion: 'unveraendert', stilisieren: false };

  return {
    aktion: 'aktualisieren',
    // Wer sich einmal für das Portrait im Marken-Look entschieden hat, soll es
    // behalten — sonst stünde nach dem Abgleich plötzlich das rohe Foto in der
    // Akte.
    stilisieren: String(kunde?.profilePictureQuelle ?? '') === 'ki-biberstyle'
  };
}
