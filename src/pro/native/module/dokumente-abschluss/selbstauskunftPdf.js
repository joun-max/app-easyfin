// ─────────────────────────────────────────────────────────────────────────────
// Selbstauskunft-/Finanzübersicht-PDF (Pro, Abschluss-Reiter).
//
// Zwei Modi:
//   'kompakt' → Finanzübersicht (konsolidiert): Haushaltskopf + Finanzübersicht
//               + Einkommen + Vermögen + Verbindlichkeiten — 1–2 Seiten.
//   'voll'    → seit 01.10.2026 die EINE vollständige Selbstauskunft
//               (selbstauskunftVoll.js) — dieselbe Erzeugung wie alle
//               Klassik-Einstiege (Martin: „alle informationen und darstellungen
//               aus der Selbstauskunft pro in dem PDF … das muss für alle
//               Klassik selbstauskunftsdrücke erfolgen"). Die frühere eigene
//               Vollversion dieser Datei ist entfallen — keine zweite Variante.
//
// Druckweg: HTML in ein im Klick-Kontext geöffnetes window.open, Fallback
// unsichtbares iframe mit print().
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { vereinigeBestandsObjekte } from '../../proAnalyseRechnen';
import {
  SELBSTAUSKUNFT_ERKLAERUNG,
  SELBSTAUSKUNFT_FOOTER
} from './texte';
import { vereinigteImmoDarlehen } from '../bilanz-vollausbau/bilanzDatenquelle';
import { druckeSelbstauskunftVoll, baueSelbstauskunftVollHtml } from './selbstauskunftVoll';
import {
  atName,
  einkommensZusammensetzung,
  hatAt,
  haushalteBilanzDaten
} from './selbstauskunftDaten';

const P = 'proAnalyse';

const fmt = (v) => (Number(v) || 0).toLocaleString('de-DE') + ' €';

export function escapeHtml(v) {
  return String(v === null || v === undefined || v === '' ? '–' : v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}
const eh = escapeHtml;

const CSS = `
@page { size: A4; margin: 16mm 15mm; }
* { box-sizing: border-box; }
body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #222; font-size: 10pt; line-height: 1.45; }
.head { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #0177b3; padding-bottom:3mm; margin-bottom:4mm; }
.head .titel { font-size:15pt; font-weight:800; color:#0177b3; }
.head .sub { font-size:9pt; color:#666; margin-top:1mm; }
.head .meta { font-size:9pt; color:#444; text-align:right; }
h2 { font-size:11.5pt; color:#0F4F5A; border-bottom:1px solid #0177b3; padding-bottom:1.5mm; margin:6mm 0 3mm; page-break-after:avoid; }
h3 { font-size:9.5pt; color:#555; margin:0 0 2mm; text-transform:uppercase; letter-spacing:.03em; }
.hh { page-break-inside:avoid; }
.cols { display:flex; gap:6mm; }
.col { flex:1; min-width:0; }
.col.muted .leer { color:#aaa; font-style:italic; font-size:9pt; }
table.t { width:100%; border-collapse:collapse; font-size:9pt; }
table.t td { padding:1.1mm 0; border-bottom:1px solid #eee; vertical-align:top; }
table.t td.l { color:#888; width:42%; }
table.t.wide td, table.t.wide th { border:1px solid #e2e2e2; padding:1.6mm 2.5mm; }
table.t.wide th { background:#f5f5f5; text-align:left; font-size:8.5pt; text-transform:uppercase; color:#666; }
table.t.wide tr.sum td { font-weight:800; background:#f0fdfa; }
.badge { font-size:7.5pt; background:#fef3c7; color:#92400e; padding:0 1.5mm; border-radius:2mm; }
.erklaerung { margin-top:6mm; font-size:8.5pt; color:#555; line-height:1.6; background:#f8fafc; border-left:3px solid #0177b3; padding:2.5mm 3mm; }
.sig { display:flex; gap:10mm; margin-top:12mm; page-break-inside:avoid; }
.sig .box { flex:1; }
.sig .line { border-top:1px solid #333; margin-top:14mm; padding-top:1.5mm; font-size:8.5pt; color:#666; }
.footer { margin-top:10mm; padding-top:3mm; border-top:1px solid #ccc; font-size:8pt; color:#888; }
.no-print { margin:0 0 5mm; }
@media print { .no-print { display:none !important; } }
`;

/**
 * Baut das komplette HTML-Dokument.
 * @param {object} daten applicantData
 * @param {'kompakt'|'voll'} modus
 * @param {{caseId?:string, ep2Nr?:string}} kontext
 */
export function baueSelbstauskunftHtml(daten, modus, kontext = {}) {
  if (modus !== 'kompakt') {
    return baueSelbstauskunftVollHtml(daten, {
      fallNummer: kontext.fallNummer || kontext.caseId,
      caseId: kontext.caseId,
      ep2Nr: kontext.ep2Nr,
      kundenNummer: kontext.kundenNummer,
      zusatzGruppen: kontext.zusatzGruppen,
      zusatzAufloesen: kontext.zusatzAufloesen,
      lebensphasenRegel: kontext.lebensphasenRegel
    });
  }
  const m = 'kompakt';
  const heute = new Date().toLocaleDateString('de-DE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const caseId = kontext.caseId || '–';
  const ep2Nr = kontext.ep2Nr || '–';
  const arr = (k) => liesPfad(daten, `${P}.${k}`) ?? [];

  const hhDaten = haushalteBilanzDaten(daten);
  const at1Basis = hhDaten[0]?.at1 ?? 'households.0.applicants.firstApplicant';
  const at2Basis = hhDaten[0]?.at2 ?? 'households.0.applicants.secondApplicant';
  const erstName = atName(daten, at1Basis) || '–';
  const zweitName = hatAt(daten, at2Basis) ? atName(daten, at2Basis) : '';

  // ── Finanzübersicht je Haushalt + Gesamt ──────────────────────────────────
  const T = hhDaten.reduce(
    (acc, h) => ({
      a: acc.a + h.bilanz.aktivaTotal,
      p: acc.p + h.bilanz.passivaTotal,
      ein: acc.ein + h.bilanz.einnahmen,
      sd: acc.sd + h.bilanz.schuldendienst
    }),
    { a: 0, p: 0, ein: 0, sd: 0 }
  );
  const finanzHtml = `<div class="hh"><h2>Finanzübersicht (konsolidiert)</h2>
    <table class="t wide"><tr><th>Haushalt</th><th>Aktiva</th><th>Passiva</th><th>Reinvermögen</th><th>Einnahmen/M</th><th>Überschuss</th></tr>
    ${hhDaten
      .map(
        (h) =>
          `<tr><td>Haushalt ${h.nr} · ${eh(h.name)}${
            h.nurEinkommen ? ' <span class="badge">nur Einkommen</span>' : ''
          }</td><td>${fmt(h.bilanz.aktivaTotal)}</td><td>${fmt(h.bilanz.passivaTotal)}</td><td>${fmt(
            h.bilanz.reinvermoegen
          )}</td><td>${fmt(h.bilanz.einnahmen)}</td><td>${fmt(h.bilanz.ueberschuss)}/M</td></tr>`
      )
      .join('')}
    <tr class="sum"><td>Gesamt</td><td>${fmt(T.a)}</td><td>${fmt(T.p)}</td><td>${fmt(
      T.a - T.p
    )}</td><td>${fmt(T.ein)}</td><td>${fmt(T.ein - T.sd)}/M</td></tr>
    </table></div>`;

  // ── Einkommens-Zusammensetzung ────────────────────────────────────────────
  const ek = einkommensZusammensetzung(daten);
  const einkommenHtml = ek.zeilen.length
    ? `<div class="hh"><h2>Einkommens-Zusammensetzung (monatlich)</h2><table class="t wide"><tr><th>Quelle</th><th>Betrag / Monat</th></tr>${ek.zeilen
        .map((z) => `<tr><td>${eh(z[0])}</td><td>${fmt(Math.round(z[1]))}</td></tr>`)
        .join(
          ''
        )}<tr class="sum"><td>Summe</td><td>${fmt(Math.round(ek.summe))}</td></tr></table></div>`
    : '';

  // ── Vermögen / Verbindlichkeiten konsolidiert ─────────────────────────────
  const immobilien = vereinigeBestandsObjekte(
    liesPfad(daten, 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'),
    liesPfad(daten, `${P}.objektZusatz`)
  );
  const sumBy = (a, k) => a.reduce((s, x) => s + (Number(x?.[k]) || 0), 0);
  const vk = [
    ['Immobilien (Bestand)', sumBy(immobilien, 'marktwert')],
    ['Bank- & Sparguthaben', sumBy(arr('bankKonten'), 'saldo')],
    ['Bausparguthaben', sumBy(arr('bausparVertraege'), 'stand')],
    ['Lebensversicherungen (Rückkaufswert)', sumBy(arr('lvVertraege'), 'rkw')],
    ['Depot / Wertpapiere', sumBy(arr('depotVermoegen'), 'marktwert')],
    ['Sachwerte', sumBy(arr('sachwertVermoegen'), 'marktwert')],
    ['Fahrzeuge', sumBy(arr('fahrzeuge').filter((f) => f?.alsVermoegen !== false), 'marktwert')], /* Fahrzeuge mit alsVermoegen:false (Betriebsvermögen einer Firma, Wert steckt in der Beteiligung) zählen nicht (Martin 01.10.2026) */
    ['Beteiligungen', sumBy(arr('beteiligungen'), 'anteilswert')]
  ].filter((z) => z[1] > 0);
  const vermoegenKonsHtml = vk.length
    ? `<div class="hh"><h2>Vermögensübersicht (konsolidiert)</h2><table class="t wide"><tr><th>Kategorie</th><th>Wert</th></tr>${vk
        .map((z) => `<tr><td>${eh(z[0])}</td><td>${fmt(z[1])}</td></tr>`)
        .join('')}<tr class="sum"><td>Summe Aktiva</td><td>${fmt(
        vk.reduce((s, z) => s + z[1], 0)
      )}</td></tr></table></div>`
    : '';

  // ALLE Immobiliendarlehen (Pro + Klassik) — bis 30.09.2026 las der Druck
  // nur proAnalyse.immoDarlehen; Klassik-Darlehen fehlten in den
  // Verbindlichkeiten (Fall 102398: 15 Darlehen, 1,79 Mio. €).
  const darl = vereinigteImmoDarlehen(daten, immobilien).liste;
  const verb = arr('verbindlichkeiten');
  const immoDarlRest = sumBy(darl, 'restschuldAktuell');
  const immoDarlRate = sumBy(darl, 'rate');
  const verbRest = sumBy(verb, 'restschuld');
  const verbRate = sumBy(verb, 'rate');
  const pkz = [
    ['Immobiliendarlehen', immoDarlRest, immoDarlRate],
    ['Konsum-/Ratenkredite u. a.', verbRest, verbRate]
  ].filter((z) => z[1] > 0 || z[2] > 0);
  const verbKonsHtml = pkz.length
    ? `<div class="hh"><h2>Verbindlichkeiten (konsolidiert)</h2><table class="t wide"><tr><th>Kategorie</th><th>Restschuld</th><th>Rate / Monat</th></tr>${pkz
        .map(
          (z) =>
            `<tr><td>${eh(z[0])}</td><td>${fmt(z[1])}</td><td>${fmt(Math.round(z[2]))}</td></tr>`
        )
        .join('')}<tr class="sum"><td>Summe</td><td>${fmt(immoDarlRest + verbRest)}</td><td>${fmt(
        Math.round(immoDarlRate + verbRate)
      )}</td></tr></table></div>`
    : '';

  const kompaktKopfHtml = `<div class="hh"><h2>Haushalt</h2><table class="t"><tr><td class="l">Antragsteller</td><td>${eh(
    [erstName, zweitName].filter(Boolean).join(' und ')
  )}</td></tr></table></div>`;

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${
    m === 'kompakt' ? 'Finanzübersicht' : 'Selbstauskunft'
  } ${eh(caseId)}</title><style>${CSS}</style></head><body>
  <div class="no-print" style="text-align:right">
    <button onclick="window.print()" style="padding:8px 18px;background:#0177b3;color:#fff;border:none;border-radius:6px;font-size:13px;font-weight:700;cursor:pointer">📄 Als PDF speichern / drucken</button>
  </div>
  <div class="head">
    <div><div class="titel">${
      m === 'kompakt'
        ? 'Finanzübersicht (konsolidiert)'
        : 'Selbstauskunft zur Immobilienfinanzierung — Vollversion'
    }</div><div class="sub">${
      m === 'kompakt'
        ? 'Konsolidierte Finanzdaten des Haushalts für die Bank'
        : 'Erfasste Angaben mit maximaler Datentiefe inkl. Zusatzmodul-Analysen'
    }</div></div>
    <div class="meta">${eh(heute)}<br>Vorgang: <strong>${eh(caseId)}</strong><br>EP2: <strong>${eh(
      ep2Nr
    )}</strong></div>
  </div>
  ${kompaktKopfHtml}
  ${finanzHtml}
  ${einkommenHtml}
  ${vermoegenKonsHtml}
  ${verbKonsHtml}
  <div class="erklaerung"><strong>Erklärung:</strong> ${eh(SELBSTAUSKUNFT_ERKLAERUNG)}</div>
  <div class="sig">
    <div class="box"><div class="line">Ort, Datum</div></div>
    <div class="box"><div class="line">Unterschrift ${eh(erstName)}</div></div>
    ${zweitName ? `<div class="box"><div class="line">Unterschrift ${eh(zweitName)}</div></div>` : ''}
  </div>
  <div class="footer">${eh(SELBSTAUSKUNFT_FOOTER(heute))}</div>
  </body></html>`;
}

/**
 * Öffnet das Druckfenster. WICHTIG: direkt aus dem Klick-Handler aufrufen —
 * sonst ist die User-Geste verbraucht und der Popup-Blocker greift.
 * @returns {{ok:boolean, fallback?:boolean}}
 */
export function generiereSelbstauskunftPDF(daten, modus, kontext = {}) {
  if (modus !== 'kompakt') {
    // Vollständige Selbstauskunft: EINE Erzeugung für alle Einstiege.
    druckeSelbstauskunftVoll({
      daten,
      fenster: kontext.fenster ?? null,
      kontext: {
        fallNummer: kontext.fallNummer || kontext.caseId,
        caseId: kontext.caseId,
        ep2Nr: kontext.ep2Nr,
        kundenNummer: kontext.kundenNummer,
        zusatzGruppen: kontext.zusatzGruppen,
        zusatzAufloesen: kontext.zusatzAufloesen
      }
    });
    return { ok: true };
  }
  const doc = baueSelbstauskunftHtml(daten, modus, kontext);
  const w = window.open('', '_blank', 'width=900,height=1100');

  if (!w) {
    // Popup blockiert → unsichtbares iframe mit direktem Druckdialog.
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(f);
    f.contentDocument.open();
    f.contentDocument.write(doc);
    f.contentDocument.close();
    setTimeout(() => {
      try {
        f.contentWindow.focus();
        f.contentWindow.print();
      } catch {
        /* Druck nicht möglich — Nutzer muss Popups erlauben */
      }
      setTimeout(() => f.remove(), 60000);
    }, 350);
    return { ok: true, fallback: true };
  }

  try {
    w.document.open();
  } catch {
    /* frisches Fenster ist bereits offen */
  }
  w.document.write(doc);
  w.document.close();
  setTimeout(() => {
    try {
      w.focus();
    } catch {
      /* Fokus optional */
    }
  }, 200);
  return { ok: true };
}
