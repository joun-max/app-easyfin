// ─────────────────────────────────────────────────────────────────────────────
// EP2-Sprung — reine Logik ohne React (Tests: scripts/ep2SprungAssertions.mjs).
//
// Ein Fall kann in mehrere Europace-Accounts (Plaketten) exportiert sein; jeder
// Export ist ein „Pool" der Plattform (GET /loan-applications/:id/export-import/pools):
//   { _id, caseId: <EP2-Vorgangsnummer>,
//     intigrationId: { _id, settings: { label, partnerId } } }   (populate, Backend getPools)
//
// Hier entstehen daraus die Menüzeilen und die beiden Europace-URLs:
//   · direkter Vorgangslink  /vorgang/oeffne/<nr>   (gilt für den Account, in dem der
//     Browser gerade angemeldet ist — derselbe Link wie in der Export-Übersicht)
//   · Silent-Sign-In         /authorize/silent-sign-in?subject=<Partner-ID>&otp=<…>
//     &redirect_uri=/vorgang/oeffne/<nr>   (meldet im Account der Plakette an und
//     springt direkt in den Vorgang — Muster easyhypo lib/ep2/client.ts#silentSignInUrl)
// ─────────────────────────────────────────────────────────────────────────────
export const EP2_WEB_BASIS = 'https://www.europace2.de';

const text = (v, n = 120) =>
  String(v ?? '')
    .trim()
    .slice(0, n);

/** Direkter Link auf den Vorgang — leer ohne Vorgangsnummer. */
export function ep2VorgangUrl(vorgangsnummer) {
  const nr = text(vorgangsnummer, 40);

  return nr ? `${EP2_WEB_BASIS}/vorgang/oeffne/${encodeURIComponent(nr)}` : '';
}

/**
 * Silent-Sign-In in den Account der Plakette, danach direkt in den Vorgang.
 * Ohne Partner-ID oder OTP gibt es keine Anmelde-URL (dann greift der direkte Link).
 */
export function ep2SilentSignInUrl({ partnerId, otp, vorgangsnummer } = {}) {
  const subject = text(partnerId, 40);
  const einmal = text(otp, 400);
  if (!subject || !einmal) return '';
  let url =
    `${EP2_WEB_BASIS}/authorize/silent-sign-in` +
    `?subject=${encodeURIComponent(subject)}&otp=${encodeURIComponent(einmal)}`;
  const nr = text(vorgangsnummer, 40);
  if (nr) url += `&redirect_uri=${encodeURIComponent(`/vorgang/oeffne/${nr}`)}`;

  return url;
}

/**
 * Antwort von silent-login + Plakette → Anmelde-URL fürs Browserprofil.
 * Leer, wenn kein Einmalpasswort kam oder die Plakette keine Partner-ID hat —
 * dann bleibt nur der direkte Vorgangslink ohne Anmeldung.
 */
export function anmeldeUrlAus(antwort, { partnerId, vorgangsnummer } = {}) {
  const otp = otpAusAntwort(antwort);
  if (!otp) return '';

  return ep2SilentSignInUrl({ partnerId, otp, vorgangsnummer });
}

/**
 * Pools der Plattform → Menüzeilen. Ohne Vorgangsnummer gibt es nichts zu öffnen
 * (Zeile entfällt); gleiche Integration + gleiche Nummer erscheint nur einmal.
 * `intigrationId` kann populated (Objekt) oder roh (String) ankommen.
 */
export function poolZeilen(pools) {
  const liste = Array.isArray(pools) ? pools : [];
  const zeilen = [];
  const gesehen = new Set();
  for (const p of liste) {
    const vorgangsnummer = text(p?.caseId, 40);
    if (!vorgangsnummer) continue;
    const roh = p?.intigrationId;
    const integration = roh && typeof roh === 'object' ? roh : null;
    const integrationId = text(integration ? integration._id : roh, 64);
    const schluessel = `${integrationId}|${vorgangsnummer}`;
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    zeilen.push({
      poolId: text(p?._id, 64) || schluessel,
      vorgangsnummer,
      integrationId,
      partnerId: text(integration?.settings?.partnerId, 40),
      label: text(integration?.settings?.label, 80) || 'Europace-Account'
    });
  }

  return zeilen;
}

/**
 * Antwort von POST /integrations/:id/europace/silent-login → Einmalpasswort.
 * Das Backend nennt das Feld „opt" (Tippfehler seit jeher); „otp" wird mitgelesen.
 */
export function otpAusAntwort(antwort) {
  if (!antwort?.success) return '';

  return text(antwort?.data?.opt ?? antwort?.data?.otp, 400);
}

/**
 * Pools-Antwort der Plattform einordnen: „keine Exporte" ist kein Fehler.
 * ExportImportPools() liefert bei HTTP-Fehlern die axios-Response (status, data).
 */
export function poolsAusAntwort(antwort) {
  if (antwort?.success) return { zeilen: poolZeilen(antwort?.data?.pools), fehler: '' };
  const meldung = text(antwort?.data?.message ?? antwort?.message, 200);
  const status = Number(antwort?.status ?? antwort?.data?.status ?? 0);
  if (status === 404 || /no pools|not found|keine (exporte|pools)/i.test(meldung)) {
    return { zeilen: [], fehler: '' };
  }

  return { zeilen: [], fehler: 'Europace-Exporte konnten nicht geladen werden.' };
}
