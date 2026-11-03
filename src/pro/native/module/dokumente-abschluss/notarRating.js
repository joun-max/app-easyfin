// ─────────────────────────────────────────────────────────────────────────────
// Notar-Rating — Nativ-Port von notarRatingUpdate / notarRatingScore /
// renderNotarSterne (easybaufi-workflow.html 23759–23786).
//
// Formeln EXAKT wie im Original:
//   rzScore = max(1, 5 − Reaktionszeit[h] / 24)   (5 Sterne unter 24 h)
//   score   = (rzScore + preis + kooperation) / 3, fehlende Dimension = 3
//   Rundung auf eine Nachkommastelle.
//
// Unterschied zum Original: Dort lag notarRatings rein im Speicher (Reload =
// weg), womit die beworbene Empfehlungslogik wirkungslos war. Nativ wird das
// Rating über /api/pro/dokumente-abschluss/notar-rating persistiert.
// ─────────────────────────────────────────────────────────────────────────────

export const LEER_RATING = () => ({
  reaktionsZeit: [],
  preis: [],
  kooperation: [],
  angefragt: null
});

export function notarRatingUpdate(ratings, notarId, feld, wert) {
  const kopie = { ...(ratings ?? {}) };
  const eintrag = { ...(kopie[notarId] ?? LEER_RATING()) };
  eintrag[feld] = [...(eintrag[feld] ?? []), wert];
  kopie[notarId] = eintrag;
  return kopie;
}

const mittel = (arr) =>
  Array.isArray(arr) && arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

export function notarRatingScore(ratings, notarId) {
  const r = ratings?.[notarId];
  if (!r) return null;
  const rz = mittel(r.reaktionsZeit); // Stunden — niedriger ist besser
  const pr = mittel(r.preis); // Sterne 1–5
  const ko = mittel(r.kooperation); // Sterne 1–5
  if (rz === null && pr === null && ko === null) return null;
  const rzScore = rz ? Math.max(1, 5 - rz / 24) : 3;
  const score = ((rzScore || 3) + (pr || 3) + (ko || 3)) / 3;
  return Math.round(score * 10) / 10;
}

/** Sternedarstellung ★ / ½ / ☆ — Rückgabe als String (Original 23779). */
export function notarSterne(score) {
  if (score === null || score === undefined) return null;
  const voll = Math.floor(score);
  const halb = score - voll >= 0.5;
  let s = '';
  for (let i = 0; i < 5; i++) s += i < voll ? '★' : i === voll && halb ? '½' : '☆';
  return s;
}
