// ─────────────────────────────────────────────────────────────────────────────
// Bibi — Zugriffs-/Auswahllogik auf das Darlehensgeber-Verzeichnis.
// Reine Lesehelfer über DARLEHENSGEBER_KONTAKTE (Daten unverändert aus easyhypo).
// Spiegelt die Fallunterscheidungen aus ddaBankChange()/sendeDarlehensAnfrage()
// des easybaufi-workflow.html — ohne DOM, damit die UI nur noch rendert.
// ─────────────────────────────────────────────────────────────────────────────
import { DARLEHENSGEBER_KONTAKTE } from './darlehensgeberKontakte';

/** Alle Darlehensgeber (Reihenfolge = EP2-Auszug, alphabetisch). */
export function alleDarlehensgeber() {
  return DARLEHENSGEBER_KONTAKTE;
}

/**
 * Namensliste für Auswahlfelder.
 * @returns {{wert: string, label: string, nichtUnterstuetzt: boolean}[]}
 */
export function darlehensgeberOptionen() {
  return DARLEHENSGEBER_KONTAKTE.map((b) => ({
    wert: b.bank,
    label: b.bank,
    nichtUnterstuetzt: Boolean(b.nichtUnterstuetzt)
  }));
}

/**
 * Darlehensgeber per Name (exakt, sonst case-insensitiver Teilstring).
 * @param {string} name
 * @returns {object|null}
 */
export function darlehensgeberFinden(name) {
  const n = String(name || '').trim();
  if (!n) return null;
  const exakt = DARLEHENSGEBER_KONTAKTE.find((b) => b.bank === n);
  if (exakt) return exakt;
  const klein = n.toLowerCase();

  return (
    DARLEHENSGEBER_KONTAKTE.find(
      (b) => b.bank.toLowerCase() === klein || b.bank.toLowerCase().includes(klein)
    ) || null
  );
}

/**
 * Kürzel-Synonyme: der EP2-Auszug führt die Institute abgekürzt („KSK Tübingen",
 * „VRB Mitte", „Voba Viersen"), Berater tippen aber „Sparkasse"/„Volksbank".
 * Ohne diese Erweiterung fände eine Suche nach „sparkasse" nur 21 statt ~190
 * Institute. Ergänzung des Ports (im Original gab es keine Suche).
 */
const SUCH_SYNONYME = [
  ['sparkasse', ['spk', 'ksk', 'ssk', 'sparkasse', 'kreissparkasse', 'stadtsparkasse']],
  ['volksbank', ['voba', 'vb ', 'vrb', 'vr-bank', 'vr bank', 'volksbank']],
  ['raiffeisen', ['rb ', 'raiffeisen', 'vrb', 'voba']],
  ['vereinigte volksbank', ['vvb', 'vereinigte volksbank']]
];

/**
 * Freitextsuche über die Banknamen (kürzel-tolerant, siehe SUCH_SYNONYME).
 * @param {string} q
 * @returns {object[]}
 */
export function darlehensgeberSuche(q) {
  const s = String(q || '')
    .toLowerCase()
    .trim();
  if (!s) return DARLEHENSGEBER_KONTAKTE;

  const treffer = new Set([s]);
  for (const [begriff, kuerzel] of SUCH_SYNONYME) {
    if (begriff.includes(s) || s.includes(begriff)) kuerzel.forEach((k) => treffer.add(k));
    else if (kuerzel.some((k) => k.trim() === s)) treffer.add(begriff);
  }

  return DARLEHENSGEBER_KONTAKTE.filter((b) => {
    const name = b.bank.toLowerCase();

    return [...treffer].some((t) => name.includes(t));
  });
}

/**
 * Kontakte eines Darlehensgebers; ohne Einträge ohne E-Mail, wenn `nurMitMail`.
 * (Im EP2-Auszug stehen einige Zeilen mit leerem email-Feld — Adresse steckt
 * dort im Namen; die dürfen NICHT als Empfänger genutzt werden.)
 * @param {string} name
 * @param {{nurMitMail?: boolean}} [opt]
 * @returns {{name: string, email: string}[]}
 */
export function kontakteFuer(name, { nurMitMail = false } = {}) {
  const b = darlehensgeberFinden(name);
  const liste = b?.kontakte || [];

  return nurMitMail ? liste.filter((k) => k.email) : liste;
}

/**
 * Wie ist die Anfrage bei diesem Darlehensgeber zu stellen?
 *  'nicht-unterstuetzt' — EP2 kennt ihn nicht, manuell erfragen
 *  'direktabruf'        — Schnittstellen-Abruf statt Mail an Sachbearbeiter (z. B. ING)
 *  'mail'               — E-Mail an den Kreditsachbearbeiter (Regelfall)
 * @param {string} name
 * @returns {'nicht-unterstuetzt'|'direktabruf'|'mail'}
 */
export function anfrageModus(name) {
  const b = darlehensgeberFinden(name);
  if (b?.nichtUnterstuetzt) return 'nicht-unterstuetzt';
  if (b?.direktAbruf) return 'direktabruf';

  return 'mail';
}

/**
 * Zusatzfelder eines Darlehensgebers (z. B. DSL Filial-/Kundennummer).
 * @param {string} name
 * @returns {string[]}
 */
export function extraFelderFuer(name) {
  return darlehensgeberFinden(name)?.extraFelder || [];
}

/** Kennzahlen des Verzeichnisses (für den Kopf des Tabs). */
export function verzeichnisKennzahlen() {
  const banken = DARLEHENSGEBER_KONTAKTE.length;
  const kontakte = DARLEHENSGEBER_KONTAKTE.reduce((s, b) => s + (b.kontakte?.length || 0), 0);
  const ohneUnterstuetzung = DARLEHENSGEBER_KONTAKTE.filter((b) => b.nichtUnterstuetzt).length;

  return { banken, kontakte, ohneUnterstuetzung };
}
