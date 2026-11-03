// ─────────────────────────────────────────────────────────────────────────────
// Biber-Namensschema — reines Regelwerk OHNE React, OHNE mongoose, OHNE Netz.
//
// Martins Auftrag (wörtlich): „wenn sich ein vermittler das erste mal einbloggt
// in easyfin, so muss er entscheiden koennen wie der Biber heissen soll: bibi,
// baba, bubu, bibu.. alle kombinationen sind moeglich aller vokale."
//
// Schema: 'b' + Vokal1 + 'b' + Vokal2 mit den Vokalen a, e, i, o, u
// → genau 25 gültige Namen (bibi, baba, bubu, bibu, bebo, …).
// Anzeige immer kapitalisiert (Bibi, Baba, Bubu, …). Nichts anderes ist gültig.
//
// WICHTIG: Der Wunschname ändert AUSSCHLIESSLICH Anzeige-Texte für den
// Vermittler. Code-Bezeichner (bibi*), Routen (/api/bibi/*), Collections,
// Env-Namen, Log-/Servertexte und ALLE kundengerichteten Texte bleiben
// unverändert — der Spitzname ist ein Vermittler-internes Feature.
//
// Diese Datei wird von der API-Route (/api/bibi/name), dem DB-Modell
// (BiberEinstellung), dem Hook (useBiberName) und dem Dialog
// (BiberNameDialog) geteilt — und von scripts/biberNameAssertions.mjs ohne
// Live-DB getestet. Deshalb: keine Seiteneffekte, nur pure Funktionen.
// ─────────────────────────────────────────────────────────────────────────────

/** Die fünf erlaubten Vokale — einzige Quelle für Schema, API und UI. */
export const VOKALE = ['a', 'e', 'i', 'o', 'u'];

/** Voreinstellung, solange ein Vermittler nicht entschieden hat: i/i → Bibi. */
export const VOKAL_STANDARD_1 = 'i';
export const VOKAL_STANDARD_2 = 'i';

/** true, wenn der Wert exakt einer der fünf Kleinbuchstaben-Vokale ist. */
export function istVokal(wert) {
  return typeof wert === 'string' && VOKALE.includes(wert);
}

/**
 * Kleingeschriebene Namensform 'b<v1>b<v2>' (z. B. 'bubu').
 * Ungültige Vokale fallen bewusst auf den Standard zurück — die Anzeige darf
 * nie an einem kaputten Datensatz scheitern (Ablehnung passiert beim SPEICHERN
 * über pruefeVokalWahl, nicht beim Anzeigen).
 */
export function baueBiberName(vokal1 = VOKAL_STANDARD_1, vokal2 = VOKAL_STANDARD_2) {
  const v1 = istVokal(vokal1) ? vokal1 : VOKAL_STANDARD_1;
  const v2 = istVokal(vokal2) ? vokal2 : VOKAL_STANDARD_2;

  return `b${v1}b${v2}`;
}

/** Anzeigeform mit großem Anfangsbuchstaben (z. B. 'Bubu'). */
export function anzeigeName(vokal1, vokal2) {
  const klein = baueBiberName(vokal1, vokal2);

  return klein.charAt(0).toUpperCase() + klein.slice(1);
}

/**
 * Alle 25 gültigen Namen in fester Reihenfolge (Vokal1 außen, Vokal2 innen).
 *
 * @returns {{ vokal1: string, vokal2: string, nameKlein: string, anzeige: string }[]}
 */
export function alleBiberNamen() {
  const namen = [];
  for (const v1 of VOKALE) {
    for (const v2 of VOKALE) {
      namen.push({
        vokal1: v1,
        vokal2: v2,
        nameKlein: baueBiberName(v1, v2),
        anzeige: anzeigeName(v1, v2)
      });
    }
  }

  return namen;
}

/**
 * true nur für die 25 Namen des Schemas — Groß-/Kleinschreibung egal
 * ('bibi' und 'Bibi' sind derselbe Name).
 */
export function istGueltigerBiberName(name) {
  const n = String(name ?? '')
    .trim()
    .toLowerCase();

  return n.length === 4 && n[0] === 'b' && n[2] === 'b' && istVokal(n[1]) && istVokal(n[3]);
}

/**
 * Eingabeprüfung des Speicher-Endpunkts (POST /api/bibi/name) — hier und NUR
 * hier wird abgelehnt. Normalisiert Großbuchstaben ('U' → 'u') und Leerraum.
 *
 * @param {{ vokal1?: unknown, vokal2?: unknown }} eingabe Request-Body
 * @returns {{ ok: true, vokal1: string, vokal2: string } | { ok: false, fehler: string }}
 */
export function pruefeVokalWahl(eingabe) {
  const roh1 = typeof eingabe?.vokal1 === 'string' ? eingabe.vokal1.trim().toLowerCase() : '';
  const roh2 = typeof eingabe?.vokal2 === 'string' ? eingabe.vokal2.trim().toLowerCase() : '';

  if (!istVokal(roh1) || !istVokal(roh2)) {
    return {
      ok: false,
      fehler: `vokal1 und vokal2 müssen jeweils einer der Vokale ${VOKALE.join(', ')} sein`
    };
  }

  return { ok: true, vokal1: roh1, vokal2: roh2 };
}
