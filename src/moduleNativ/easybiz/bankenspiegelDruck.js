// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Bankenspiegel als Druckansicht (neues Fenster, A4 quer).
//
// Portiert aus printBankenspiegel() im HTML-Embed. Statt die live gerenderte
// Tabelle aus dem DOM zu lesen, wird hier direkt auf dem Zeilenmodell gearbeitet
// — Inhalt, Spaltenfolge, Kopf-/Fußtexte und Unterschriftszeilen sind
// unverändert (Bestätigungstext ist rechtsnah → jur. Freigabe offen).
// ─────────────────────────────────────────────────────────────────────────────
import {
  BS_DRUCK_BESTAETIGUNG,
  BS_GRUPPEN,
  BS_NZ_JE_KREDITART,
  BS_UNTERSCHRIFT_LINKS,
  BS_UNTERSCHRIFT_RECHTS
} from './konstanten';
import { bankenspiegelSumme, datumDe, summeDe } from './rechnen';

/**
 * Marker, an dessen Stelle der (fett gesetzte) Firmenname in den
 * Bestätigungstext eingesetzt wird — so bleibt der Satz eine einzige Konstante
 * und wird nicht im Druckbaustein neu zusammengesetzt.
 */
const FIRMA_PLATZHALTER = '@@FIRMA@@';

const KOPF = [
  'Kreditart',
  'Kreditgeber',
  'Ursprungsbetrag (€)',
  'Restbetrag (€)',
  'Laufzeit',
  'Zinssatz (%)',
  'Auszahlung',
  'Zinsbindung',
  'Tilgung',
  'Intervall',
  'Rate (€)',
  'Auslauf <12M',
  'Sicherheiten',
  'Verwendungszweck'
];

function esc(v) {
  return String(v ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[c]
  );
}

/** Zellwert wie in der Druckansicht: n.z. · ✓ · Wert · Gedankenstrich. */
function zelle(zeile, spalte) {
  const nz = BS_NZ_JE_KREDITART[zeile.kreditart] ?? [];
  if (nz.includes(spalte)) return 'n.z.';
  if (spalte === 'auslauf12') return zeile.auslauf12 ? '&check;' : '&ndash;';
  if (spalte === 'laufzeit' && zeile.laufzeitUnbefristet) return 'unbefristet';
  if (spalte === 'zinsbindung' && zeile.zinsbindungVariabel) return 'variabel';
  const wert = zeile[spalte];

  return wert === undefined || wert === null || wert === '' ? '&ndash;' : esc(wert);
}

const SPALTEN = [
  'kreditart',
  'kreditgeber',
  'ursprung',
  'rest',
  'laufzeit',
  'zinssatz',
  'auszahlung',
  'zinsbindung',
  'tilgungsmodalitaet',
  'tilgungsintervall',
  'rate',
  'auslauf12',
  'sicherheiten',
  'verwendungszweck'
];

/**
 * Baut das komplette Druck-HTML.
 * @param {string} kundenname Firmen-/Fallname in Kopf, Fußnote und Titel
 * @param {Array} zeilen      Bankenspiegel-Zeilen (mit Feld `gruppe`)
 */
export function bankenspiegelHtml(kundenname, zeilen) {
  const datum = datumDe();
  const name = esc(kundenname || 'Kunde');

  let rowsHTML = '';
  for (const gruppe of BS_GRUPPEN) {
    const eigene = (zeilen ?? []).filter((z) => z.gruppe === gruppe.id);
    rowsHTML += `<tr style="background:#eef3f8"><td colspan="${SPALTEN.length}" style="padding:6px 8px;font-weight:700;font-size:10px;color:#374151;text-transform:uppercase;letter-spacing:.06em;border-bottom:1px solid #dde3ed">${esc(gruppe.label)}</td></tr>`;
    for (const z of eigene) {
      rowsHTML += `<tr>${SPALTEN.map(
        (s) =>
          `<td style="padding:5px 7px;border-bottom:1px solid #f3f4f6;font-size:10.5px;color:#374151;white-space:nowrap">${zelle(z, s)}</td>`
      ).join('')}</tr>`;
    }
  }

  const summe = bankenspiegelSumme(zeilen);
  const summeZellen = [
    'Σ Summe',
    '',
    summeDe(summe.ursprung),
    summeDe(summe.rest),
    '',
    '',
    '',
    '',
    '',
    '',
    summeDe(summe.rate),
    '',
    '',
    ''
  ]
    .map(
      (v, i) =>
        `<td style="padding:6px 7px;font-size:10.5px;font-weight:${i < 2 || String(v).includes(',') ? '700' : '400'};color:#111827;border-top:2px solid #0177b3;background:#eef7fb">${esc(v)}</td>`
    )
    .join('');

  return `<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8">
<title>Bankenspiegel – ${name}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Segoe UI,Arial,sans-serif;font-size:12px;color:#111827;background:#fff;padding:28px 32px}
@page{size:A4 landscape;margin:12mm 10mm}
@media print{.no-print{display:none!important}body{padding:0}}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px;padding-bottom:12px;border-bottom:2px solid #0177b3}
.logo{font-size:22px;font-weight:800;color:#0177b3;letter-spacing:-.5px}
table{width:100%;border-collapse:collapse}
th{background:#016192;color:#fff;padding:7px;text-align:left;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;white-space:nowrap}
.footer-note{margin-top:14px;padding:10px 14px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:4px;font-size:10px;color:#6b7280;line-height:1.6}
.footer-note strong{color:#111827}
.sig{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:24px}
.sig-line{border-top:1px solid #d1d5db;padding-top:6px;font-size:10px;color:#9ca3af}
.btn{margin-bottom:16px;padding:9px 22px;background:#0177b3;color:#fff;border:none;border-radius:4px;font-size:13px;font-weight:700;cursor:pointer}
</style></head><body>
<button class="btn no-print" onclick="window.print()">🖨 Als PDF speichern / Drucken</button>
<div class="hdr">
<div><div class="logo">Easy<em style="font-style:normal;color:#016192">Fin</em></div>
<div style="font-size:10px;color:#6b7280;margin-top:2px">Kredithaus24 · EasyFin Platform</div></div>
<div style="text-align:right;font-size:11px;color:#6b7280">
<strong style="display:block;font-size:14px;font-weight:700;color:#111827;margin-bottom:2px">BANKENSPIEGEL</strong>
${name}<br>Stand: ${datum}</div></div>
<div style="font-size:13px;font-weight:700;color:#016192;margin-bottom:3px">Bankenspiegel – ${name}</div>
<div style="font-size:10.5px;color:#6b7280;margin-bottom:14px">Alle Finanzierungen und Kreditgeber · Erstellt am ${datum} · n.z. = nicht zutreffend</div>
<table><thead><tr>${KOPF.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>${rowsHTML}</tbody>
<tfoot><tr>${summeZellen}</tr></tfoot>
</table>
<div class="footer-note">${esc(BS_DRUCK_BESTAETIGUNG(FIRMA_PLATZHALTER)).replace(FIRMA_PLATZHALTER, `<strong>${name}</strong>`)}</div>
<div class="sig">
<div><div class="sig-line">${esc(BS_UNTERSCHRIFT_LINKS)}</div></div>
<div><div class="sig-line">${esc(BS_UNTERSCHRIFT_RECHTS)}</div></div>
</div></body></html>`;
}

/** Öffnet die Druckansicht in einem neuen Fenster. */
export function bankenspiegelDrucken(kundenname, zeilen) {
  if (typeof window === 'undefined') return false;
  const w = window.open('', '_blank', 'width=1200,height=800');
  if (!w) return false;
  w.document.write(bankenspiegelHtml(kundenname, zeilen));
  w.document.close();
  w.focus();

  return true;
}
