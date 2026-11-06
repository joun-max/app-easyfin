// ─────────────────────────────────────────────────────────────────────────────
// Wohnflächen-Rechenkern — Port von easyhypo-cowork/lib/dokumente/wohnflaeche.ts.
//
// DETERMINISTISCH, reine Funktion OHNE I/O und OHNE KI: Die rechtlich sensible
// Flächen-Anrechnung wird ausschließlich hier gerechnet — Bibi/Claude formuliert
// später nur Prosa um die Zahlen herum (bibiGenerator.js), nie die Zahlen selbst
// (Compliance-Kern des Generators).
//
// Normen:
//  - WoFlV (Wohnflächenverordnung, §§ 2–4): Anrechnung nach lichter Höhe —
//      ≥ 2 m → Faktor 1,0 · 1 m bis < 2 m → 0,5 · < 1 m → 0,0;
//    Balkone/Loggien/Terrassen i. d. R. 0,25 (max 0,5 bei hochwertiger
//    Ausführung — hier konservativ 0,25); unbeheizte Wintergärten/
//    Schwimmbäder 0,5; Zubehörräume (Keller, Waschküche, Abstellraum
//    außerhalb der Wohnung, Garage) zählen NICHT zur Wohnfläche (§ 2 Abs. 3).
//  - DIN 277: Grundflächen werden VOLL erfasst (keine Schrägen-Abschläge);
//    Ausweis getrennt nach Wohnfläche(nnutzung) und Nutzfläche — Balkone/
//    Terrassen und Keller erscheinen als eigene Positionen mit Faktor 1,0
//    in der Nutzfläche.
//
// Der Entwurf ist zur GEGENZEICHNUNG (z. B. Architekt) bestimmt — die
// Raumaufmaße stammen aus Nutzereingaben/Plänen, nicht aus einer Vermessung.
// ─────────────────────────────────────────────────────────────────────────────

/** @typedef {'woflv'|'din277'} WohnflaechenNorm */

export const RAUM_TYPEN = [
  'wohnraum', // volle Anrechnung (lichte Höhe ≥ 2 m)
  'schraege_1_bis_2m', // Dachschräge, lichte Höhe 1 m bis < 2 m
  'schraege_unter_1m', // lichte Höhe < 1 m
  'balkon_terrasse', // Balkon, Loggia, Dachterrasse
  'wintergarten_unbeheizt',
  'zubehoerraum' // Keller, Abstellraum außerh. Wohnung, Garage …
];

/** WoFlV-Anrechnungsfaktoren je Raumtyp (konservative Auslegung, s. Kopf). */
export const WOFLV_FAKTOREN = {
  wohnraum: 1.0,
  schraege_1_bis_2m: 0.5,
  schraege_unter_1m: 0.0,
  balkon_terrasse: 0.25,
  wintergarten_unbeheizt: 0.5,
  zubehoerraum: 0.0
};

const rund2 = (n) => Math.round(n * 100) / 100;

/** Grundfläche eines Raums: `flaeche` gewinnt, sonst laenge × breite. */
function rohflaeche(r) {
  if (typeof r.flaeche === 'number' && Number.isFinite(r.flaeche) && r.flaeche > 0) {
    return r.flaeche;
  }
  if (
    typeof r.laenge === 'number' &&
    Number.isFinite(r.laenge) &&
    r.laenge > 0 &&
    typeof r.breite === 'number' &&
    Number.isFinite(r.breite) &&
    r.breite > 0
  ) {
    return r.laenge * r.breite;
  }

  return undefined;
}

/**
 * Berechnet die Wohnfläche deterministisch nach WoFlV oder DIN 277.
 *
 * @param {Array<{name:string, typ:string, flaeche?:number, laenge?:number, breite?:number}>} raeume
 * @param {WohnflaechenNorm} norm
 * @returns {{norm:WohnflaechenNorm, positionen:object[], summeWohnflaeche:number,
 *            summeNutzflaeche:number, summeNichtAngerechnet:number,
 *            unvollstaendig:string[], hinweise:string[]}}
 */
export function berechneWohnflaeche(raeume, norm) {
  const positionen = [];
  const unvollstaendig = [];

  for (const raum of raeume ?? []) {
    const name = String(raum?.name ?? '').trim() || 'Raum';
    const roh = rohflaeche(raum ?? {});
    if (roh === undefined) {
      unvollstaendig.push(`${name}: Fläche bzw. Länge × Breite fehlt`);
      continue;
    }
    const typ = RAUM_TYPEN.includes(raum?.typ) ? raum.typ : 'wohnraum';

    if (norm === 'woflv') {
      const faktor = WOFLV_FAKTOREN[typ];
      positionen.push({
        name,
        typ,
        rohflaeche: rund2(roh),
        faktor,
        anrechenbar: rund2(roh * faktor),
        kategorie: faktor > 0 ? 'wohnflaeche' : 'nicht_angerechnet'
      });
    } else {
      // DIN 277: volle Grundfläche; Balkon/Keller etc. → Nutzfläche.
      const nutz =
        typ === 'balkon_terrasse' || typ === 'zubehoerraum' || typ === 'wintergarten_unbeheizt';
      positionen.push({
        name,
        typ,
        rohflaeche: rund2(roh),
        faktor: 1.0,
        anrechenbar: rund2(roh),
        kategorie: nutz ? 'nutzflaeche' : 'wohnflaeche'
      });
    }
  }

  const summe = (kat) =>
    rund2(positionen.filter((p) => p.kategorie === kat).reduce((s, p) => s + p.anrechenbar, 0));
  const summeNichtAngerechnet = rund2(
    positionen
      .filter((p) => p.kategorie === 'nicht_angerechnet')
      .reduce((s, p) => s + p.rohflaeche, 0)
  );

  const hinweise = [
    norm === 'woflv'
      ? 'Berechnung nach Wohnflächenverordnung (WoFlV, §§ 2–4): Anrechnung 1,0 (lichte Höhe ≥ 2 m), 0,5 (1 m bis < 2 m), 0,0 (< 1 m); Balkone/Terrassen 0,25; unbeheizte Wintergärten 0,5; Zubehörräume nicht angerechnet.'
      : 'Berechnung nach DIN 277: Grundflächen voll erfasst, getrennt nach Wohn- und Nutzfläche (keine Schrägen-Abschläge).',
    'Raumaufmaße laut Eingabe/Planunterlagen — keine örtliche Vermessung. Fachliche Prüfung/Gegenzeichnung (z. B. Architekt) erforderlich.'
  ];

  return {
    norm,
    positionen,
    summeWohnflaeche: summe('wohnflaeche'),
    summeNutzflaeche: summe('nutzflaeche'),
    summeNichtAngerechnet,
    unvollstaendig,
    hinweise
  };
}
