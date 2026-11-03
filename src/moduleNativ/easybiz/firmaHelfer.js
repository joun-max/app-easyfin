// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Hilfsfunktionen rund um den Handelsregister-Snapshot.
//
// Portiert aus dem Skriptblock „EasyBiz · Handelsregister-Anbindung" in
// easyhypo-cowork/public/easybiz-modul.html (anschriftOf, statusOf,
// vertreterHtml, registerPrintText, downloadBlob, safeFile).
// ─────────────────────────────────────────────────────────────────────────────
import { zeitpunktDe } from './rechnen';

/** Sitz und vollständige Anschrift aus dem Snapshot. */
export function anschrift(d) {
  const sitz = d?.plzOrt && d.plzOrt !== '—' ? d.plzOrt : d?.sitz || '';

  return { sitz, voll: [d?.strasse, sitz].filter((x) => x && x !== '—').join(', ') };
}

/** Registerstatus als Text + Ampel-Flag. */
export function registerStatus(d) {
  const aktiv = d?.aktiv !== false;
  const txt =
    { active: 'aktiv', inactive: 'gelöscht/inaktiv', liquidation: 'in Liquidation' }[d?.status] ||
    (aktiv ? 'aktiv' : 'inaktiv');

  return { aktiv, txt };
}

/** Vertretungsberechtigte als Zeilenliste („Name (Rolle)"). */
export function vertreterZeilen(d) {
  return (d?.vertreter ?? []).map((v) => v.name + (v.rolle ? ` (${v.rolle})` : ''));
}

/** Gründungsdatum auf YYYY-MM-DD gekürzt (Original: slice(0,10)). */
export function gruendungKurz(d) {
  return d?.gruendung ? String(d.gruendung).slice(0, 10) : '';
}

/** Dateiname-taugliche Kurzform (Original: safeFile). */
export function dateiName(s) {
  return String(s || 'firma').replace(/[^a-zA-Z0-9_-]+/g, '_');
}

/** Druckansicht des Registerauszugs als Klartext — Aufbau 1:1 aus dem Original. */
export function registerDruckText(d) {
  const a = anschrift(d);
  const st = registerStatus(d);
  const L = [];
  L.push('HANDELSREGISTER-AUSZUG (Quelle: openregister.de)');
  L.push('==================================================');
  L.push(`Firma:                  ${d?.name || '–'}`);
  L.push(`Rechtsform:             ${d?.rechtsform || '–'}`);
  L.push(`Status:                 ${st.txt}`);
  L.push(`Handelsregister-Nummer: ${d?.hrNummer || '–'}`);
  L.push(`Registergericht:        ${d?.registerGericht || '–'}`);
  L.push(`Anschrift / Sitz:       ${a.voll || a.sitz || '–'}`);
  L.push(`Stammkapital:           ${d?.kapital || '–'}`);
  L.push(`Gegründet:              ${gruendungKurz(d) || '–'}`);
  L.push('Unternehmensgegenstand:');
  L.push(`  ${d?.gegenstand || '–'}`);
  L.push('Vertretungsberechtigte:');
  const vert = vertreterZeilen(d);
  if (vert.length) vert.forEach((v) => L.push(`  - ${v}`));
  else L.push('  –');
  L.push('');
  L.push(`OpenRegister-ID:        ${d?.companyId || '–'}`);
  L.push(`Abgefragt am:           ${d?.abgefragtAm ? zeitpunktDe(d.abgefragtAm) : '–'}`);

  return L.join('\n');
}

/** Datei im Browser herunterladen (Original: downloadBlob). */
export function dateiLaden(name, inhalt, mime) {
  if (typeof window === 'undefined') return false;
  try {
    const blob = new Blob([inhalt], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 120);

    return true;
  } catch {
    return false;
  }
}

/** Anzeigename des Vorgangs: abgefragte Firma vor Case-Name. */
export function fallName(vorgang, firmaRegister) {
  return firmaRegister?.name || vorgang?.name || 'Neuer Geschäftskunde';
}
