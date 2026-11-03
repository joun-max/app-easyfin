// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Konstanten, Labels und Geometrie.
//
// Port von easyhypo (pages/bibi-avatar.jsx + components/BibiAvatar.jsx +
// pages/api/bibi-avatar/*). Alle sichtbaren Texte stehen WÖRTLICH wie im
// Original hier zentral — nichts wird in den Komponenten neu formuliert.
//
// Abweichungen zum Original (bewusst, Bauvorgabe der Suite):
//   • Farbpalette: das Original war Petrol/Bernstein (#0b3b38 … #f0a020). Die
//     Suite-Bauregel schreibt #0177b3 / #016192 vor — Layout, Radien, Größen und
//     Anordnung bleiben identisch, nur die Farbwerte sind ersetzt.
//   • Kein localStorage: die Kalibrierung des Originals lag unter dem Schlüssel
//     'bibiAvatarCal' im Browser. Suite-Bauregel verbietet localStorage-Bestände
//     → die Kalibrierung lebt nur in der React-Sitzung (offener Punkt: DB-Ablage
//     je Nutzer, falls die Feinjustage dauerhaft überleben soll).
//   • Wunschname: das Original sagte überall „Bibi". Seit dem Namens-Feature
//     heißt der Biber, wie der Vermittler ihn getauft hat — die betroffenen
//     Texte sind deshalb Funktionen (baueStatusTexte/baueLabels) statt
//     Konstanten. Namensfreie Beschriftungen bleiben in LABELS_STATISCH.
// ─────────────────────────────────────────────────────────────────────────────
import { anzeigeName, VOKAL_STANDARD_1, VOKAL_STANDARD_2 } from '@/utils/biberName';

/* ── Farben (Suite-Palette) ─────────────────────────────────────────────────*/

export const FARBEN = {
  primaer: '#0177b3',
  primaerDunkel: '#016192',
  buehneVerlauf: 'linear-gradient(160deg, #016192 0%, #0177b3 60%, #015c8a 100%)',
  text: '#f4f7f6',
  textLeise: 'rgba(244,247,246,.72)',
  flaeche: 'rgba(255,255,255,.04)',
  flaecheDunkel: 'rgba(0,0,0,.22)',
  blaseBibi: 'rgba(255,255,255,.10)',
  hoert: '#d43f3f',
  fehler: '#ffb4a8',
  rand: 'rgba(255,255,255,.25)'
};

/* ── Maskottchen-Bild ───────────────────────────────────────────────────────*/

/**
 * Quelle des Avatars. MUSS vom eigenen Origin kommen — sonst verweigert der
 * Canvas getImageData (Taint) und das Freistellen scheitert.
 *
 * ⚑ Das PNG (1145 × 1216) ist die Grundlage ALLER Kalibrier-Defaults unten.
 *   Das in der Suite vorhandene biber-maskottchen.webp hat eine andere
 *   Auflösung und passt NICHT — nicht ersetzen.
 */
export const MASKOTTCHEN_SRC = '/biber-maskottchen.png';

/** Maße des Quellbilds — nur zur Dokumentation der Pixelwerte unten. */
export const QUELLBILD = { breite: 1145, hoehe: 1216 };

/* ── Wunschname des Vermittlers ─────────────────────────────────────────────*/

/**
 * Rückfallname, falls eine Beschriftung ohne Namen gebaut wird (Serverrender vor
 * der ersten Antwort von useBiberName, Tests). Bewusst aus dem Namens-Kern
 * abgeleitet statt hart geschrieben — ändert sich der Standard dort, zieht er
 * hier mit.
 */
export const NAME_STANDARD = anzeigeName(VOKAL_STANDARD_1, VOKAL_STANDARD_2);

/* ── Zustandsautomat ────────────────────────────────────────────────────────*/

/**
 * Statuszeile der Bühne. Funktion statt Konstante, seit der Biber einen frei
 * wählbaren Namen trägt (useBiberName, Standard 'Bibi') — der Wortlaut bleibt
 * sonst wörtlich wie im Original.
 *
 * status ∈ bereit | hoert | denkt | spricht
 *
 * @param {string} [name] Wunschname; ohne Angabe NAME_STANDARD.
 */
export function baueStatusTexte(name = NAME_STANDARD) {
  return {
    bereit: `${name} hört zu`,
    hoert: 'Ich höre …',
    denkt: `${name} überlegt …`,
    spricht: `${name} spricht`
  };
}

/* ── Labels (wörtlich aus dem Original) ─────────────────────────────────────*/

/**
 * Beschriftungen OHNE Namensbezug — bleiben Konstanten. Wer nur diese braucht
 * (KalibrierPanel), importiert sie direkt und muss keinen Namen durchreichen.
 */
export const LABELS_STATISCH = {
  kalibrierenAn: 'Kalibrieren',
  kalibrierenAus: 'Kalibrierung aus',
  kalibrierUeberschrift: 'Kalibrierung',
  kalibrierZuruecksetzen: 'Zurücksetzen',

  mikroTitelAktiv: 'Sprechen',
  mikroTitelOhne: 'Spracheingabe braucht Chrome oder Edge',
  mikroBereit: '🎤',
  mikroHoert: '■',

  eingabePlatzhalter: '… oder hier tippen',
  senden: 'Fragen',

  stimmeAn: 'Stimme an',
  stimmeAus: 'Stimme aus'
};

/**
 * Alle Beschriftungen des Bereichs mit eingesetztem Wunschnamen. Enthält die
 * statischen mit, damit eine Komponente genau EIN Objekt braucht.
 *
 * @param {string} [name] Wunschname; ohne Angabe NAME_STANDARD.
 */
export function baueLabels(name = NAME_STANDARD) {
  return {
    ...LABELS_STATISCH,

    seitenTitel: `${name} — sprechender Avatar`,
    tab: `${name} fragen`,

    /** Leerzustand: Variante MIT Sprachausgabe (Original) … */
    leerMitStimme: `Frag ${name} etwas — per Mikrofon oder Tastatur. Er antwortet mit deiner Stimme.`,
    /** … und OHNE (Standard in der Suite, siehe STIMME_STANDARD_AN). */
    leerOhneStimme: `Frag ${name} etwas — per Mikrofon oder Tastatur.`
  };
}

/** Reglerbeschriftungen in bindender Reihenfolge. */
export const KALIBRIER_LABELS = [
  'Kopf X',
  'Kopf Y',
  'Kopf Breite',
  'Kopf Höhe',
  'Kieferkante',
  'Kieferbreite',
  'Auge L X',
  'Auge L Y',
  'Auge R X',
  'Auge R Y'
];

/* ── Fehlertexte ────────────────────────────────────────────────────────────*/

export const FEHLER = {
  bildAufbereitung: 'Bild konnte nicht aufbereitet werden.',
  bildFehlt: `Bild ${MASKOTTCHEN_SRC} nicht gefunden.`,
  keineAntwort: 'Keine Antwort erhalten',
  keineStimme: 'Sprachausgabe nicht verfügbar',
  allgemein: 'Es ist etwas schiefgelaufen',
  /** @param {string} code */
  mikrofon: (code) => `Mikrofon: ${code}`,
  nichtAngemeldet: 'Nicht angemeldet — bitte in der Suite einloggen.'
};

/* ── Rechtsnaher Pflichthinweis (jur. Freigabe OFFEN) ───────────────────────*/

/**
 * ⚑ Rechtsnaher, an den Vermittler gerichteter Text — wörtlich als Konstante,
 *   NICHT in der Oberfläche umformulieren. Juristische Freigabe steht aus.
 *   Muster: PFLICHT_HINWEIS in src/pages/api/pro/kreditvotum.js.
 */
export const PFLICHT_HINWEIS =
  'Automatisch erzeugte Auskunft auf Basis des hinterlegten Bibi-Wissens — ' +
  'Arbeitshilfe für den Vermittler, keine Rechts- oder Anlageberatung und keine ' +
  'verbindliche Bankauskunft.';

/** Antwort bei Sicherheits-Ablehnung des Modells (wird als Bibi-Antwort gezeigt). */
export const ABLEHNUNG_TEXT = 'Dazu sage ich lieber nichts. Frag mich etwas anderes.';

/* ── Sprachausgabe ──────────────────────────────────────────────────────────*/

/**
 * Sprachausgabe ist standardmäßig AUS.
 *
 * Grund: /api/bibi/speak vertont mit einer geklonten Stimme (ELEVENLABS_VOICE_ID).
 * In einer mandantenfähigen Suite bekäme jeder Partner diese eine Stimme zu
 * hören — das ist eine bewusste Freigabeentscheidung, kein Standard.
 */
export const STIMME_STANDARD_AN = false;

/* ── Mundformen (Kieferstellung in Quellbild-Pixeln) ────────────────────────*/

/**
 * open = Kiefer nach unten (gibt Zähne/Maulinneres frei), sx = seitliche
 * Stauchung für gerundete bzw. breite Laute. Werte 1:1 aus dem Original.
 */
export const MOUTH = {
  X: { open: -14, sx: 1.0 }, // Pause
  M: { open: -16, sx: 1.0 }, // m, b, p
  C: { open: 3, sx: 1.0 }, // Konsonanten
  E: { open: 6, sx: 1.05 }, // e, i
  A: { open: 22, sx: 1.0 }, // a
  O: { open: 13, sx: 0.92 }, // o, u
  F: { open: -7, sx: 1.02 } // f, v, w
};

/* ── Kalibrierung ───────────────────────────────────────────────────────────*/

/** Startwerte in Pixeln des Quellbilds (1145 × 1216). */
export const DEFAULT_CAL = {
  head: { cx: 590, cy: 255, rx: 228, ry: 195 },
  jawY: 335,
  mundBreite: 150, // halbe Breite der Kieferebene
  eyes: [
    { x: 508, y: 216, rx: 30, ry: 30 },
    { x: 668, y: 219, rx: 30, ry: 30 }
  ]
};

/** Reglergrenzen [min, max] in derselben Reihenfolge wie KALIBRIER_LABELS. */
export const KALIBRIER_GRENZEN = [
  [300, 900], // Kopf X
  [80, 500], // Kopf Y
  [120, 340], // Kopf Breite
  [100, 320], // Kopf Höhe
  [200, 460], // Kieferkante
  [80, 240], // Kieferbreite
  [380, 700], // Auge L X
  [120, 380], // Auge L Y
  [450, 800], // Auge R X
  [120, 380] // Auge R Y
];

/* ── Grenzen des Gesprächs (Spiegel der Serverwerte) ────────────────────────*/

/** Nur zur Anzeige/Vorprüfung — verbindlich beschneidet die Route. */
export const MAX_HISTORY = 24;
export const MAX_ZEICHEN_PRO_BEITRAG = 4000;
