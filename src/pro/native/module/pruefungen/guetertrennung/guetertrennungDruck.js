// ─────────────────────────────────────────────────────────────────────────────
// Gütertrennung — Druckansichten (Ergebnis-PDF + Notar-Voranfrage)
//
// Port von gtExportPdf() und gtPrintNotar() aus dem easyhypo-Original
// (easybaufi-workflow.html Z. 27060–27687). Struktur, Überschriften, Abschnitte
// und Fußtexte sind wörtlich übernommen; das Fenster-Handling folgt dem
// Suite-Muster aus src/services/selbstauskunftKlassik.js (im Klick-Kontext
// geöffnetes window.open, Popup-Blocker-Fallback über unsichtbares iframe).
//
// ⚖ ALLE rechtsnahen Texte kommen aus guetertrennungTexte.js — jur. Freigabe
// offen; die Ausgaben sind bis dahin Entwürfe.
//
// KEINE Anbindung an den (parallel entstehenden) Dokumentgenerator: das Modul
// erzeugt sein Druck-HTML selbst. Späterer Anschluss an /api/easydocs/** bzw.
// die Unterlagen-Checkliste ist möglich, hier aber bewusst nicht verdrahtet.
// ─────────────────────────────────────────────────────────────────────────────
import { GT_KB, GT_WUNSCH_LABEL } from './guetertrennungTexte';
import { eur, eur0, kostenSchaetzung } from './guetertrennungRechnen';

/** HTML-Escape (Port von gtH). */
export function h(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const ul = (arr) => `<ul>${arr.map((x) => `<li>${h(x)}</li>`).join('')}</ul>`;
const sec = (titel, inner) => `<h2>${h(titel)}</h2>${inner}`;

/**
 * Ergebnis-PDF (gtExportPdf): Beteiligte, Kostenschätzung, Baufi-Wirkungen,
 * Steuer-Kernpunkte, Notar-Checkliste, optional das Anschreiben, beide
 * Disclaimer.
 */
export function ergebnisHtml({
  paar,
  wunsch,
  tendenz,
  vermoegen = {},
  anschreiben = '',
  heute = ''
}) {
  const { v1, s1, v2, s2 } = vermoegen;
  const k = kostenSchaetzung(v1, s1, v2, s2);
  const wunschLabel = GT_WUNSCH_LABEL[wunsch] ?? GT_WUNSCH_LABEL.guetertrennung;

  const baufiListe = ul(GT_KB.baufi.map((x) => `${x.th}: ${x.w}`));
  const steuerListe = GT_KB.steuer?.kern ? ul(GT_KB.steuer.kern) : '';
  const checkliste = ul(GT_KB.checkliste);

  const inhalt =
    '<h1>⚖ Gütertrennung — Beratungs- &amp; Vorbereitungsergebnis</h1>' +
    `<div class="meta">Erstellt am ${h(heute)} · EasyBaufi · Informations- und Vorbereitungshilfe — keine Rechts- oder Steuerberatung</div>` +
    sec(
      'Beteiligte & gewünschte Regelung',
      `<p><b>Partner:</b> ${h(paar || '—')}<br><b>Gewünschte Regelung:</b> ${h(wunschLabel)}<br><b>Eignungs-Check (Tendenz):</b> ${h(tendenz || 'Nicht ausgefüllt')}</p>`
    ) +
    sec(
      'Kostenschätzung (GNotKG)',
      `<p><b>Geschäftswert (§ 100 GNotKG):</b> ${eur0(k.geschaeftswert)}<br>` +
        `<b>2,0-Gebühr (KV 21100), netto:</b> ${eur(k.gebuehr20)}<br>` +
        `<b>inkl. Auslagen &amp; 19 % USt (ca.):</b> ${eur(k.brutto)}</p>` +
        '<p class="small">Unverbindlicher Schätzwert; maßgeblich ist der Kostenvoranschlag des Notars.</p>'
    ) +
    sec('Auswirkungen auf die Baufinanzierung', baufiListe) +
    sec('Steuer & Veranlagung — Kernpunkte', steuerListe) +
    sec('Vorbereitungs-Checkliste für den Notartermin', checkliste) +
    (anschreiben ? sec('Notar-Voranfrage (Entwurf)', `<pre>${h(anschreiben)}</pre>`) : '') +
    `<div class="dis"><b>Rechtlicher Hinweis:</b> ${h(GT_KB.disclaimer)}</div>` +
    (GT_KB.steuer
      ? `<div class="dis"><b>Steuerlicher Hinweis:</b> ${h(GT_KB.steuer.disclaimer)}</div>`
      : '');

  return (
    '<html><head><meta charset="utf-8"><title>Gütertrennung — Ergebnis</title><style>' +
    'body{font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#1F2937;line-height:1.55;padding:32px;max-width:820px;margin:0 auto}' +
    'h1{font-size:18px;color:#5B21B6;margin:0 0 4px}h2{font-size:13px;color:#5B21B6;margin:20px 0 6px;border-bottom:1px solid #ddd;padding-bottom:3px}' +
    '.meta{font-size:10.5px;color:#666;margin-bottom:8px}ul{padding-left:18px;margin:4px 0}li{margin-bottom:3px}' +
    'pre{white-space:pre-wrap;font-family:inherit;border:1px solid #ddd;border-radius:6px;padding:10px;background:#fafafa}' +
    '.small{font-size:10.5px;color:#666}.dis{font-size:10px;color:#555;margin-top:14px;border-top:1px solid #ddd;padding-top:6px}' +
    '@media print{body{padding:0}}' +
    `</style></head><body>${inhalt}</body></html>`
  );
}

/** Notar-Voranfrage + Checkliste (gtPrintNotar). */
export function notarAnfrageHtml({ anschreiben = '' } = {}) {
  const chk = GT_KB.checkliste.map((c) => `<li>${h(c)}</li>`).join('');
  return (
    '<html><head><meta charset="utf-8"><title>Notar-Voranfrage Gütertrennung</title>' +
    '<style>body{font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#1F2937;padding:30px;line-height:1.55}' +
    'h1{font-size:16px}h2{font-size:13px;margin-top:22px}' +
    'pre{white-space:pre-wrap;font-family:inherit;border:1px solid #ddd;border-radius:6px;padding:12px;background:#fafafa}' +
    'ul{padding-left:18px}.dis{font-size:10px;color:#666;margin-top:24px;border-top:1px solid #ddd;padding-top:8px}' +
    '</style></head><body>' +
    '<h1>⚖ Notar-Voranfrage — Güterrechtliche Regelung</h1>' +
    `<h2>Anschreiben</h2><pre>${h(anschreiben)}</pre>` +
    `<h2>Vorbereitungs-Checkliste für den Notartermin</h2><ul>${chk}</ul>` +
    `<div class="dis">${h(GT_KB.disclaimer)}</div>` +
    '</body></html>'
  );
}

/**
 * Schreibt fertiges HTML in ein Druckfenster.
 *
 * WICHTIG: `fenster` MUSS vom Aufrufer direkt im Klick-Handler per
 * window.open('', '_blank', …) geöffnet und durchgereicht werden — sonst ist die
 * User-Geste verbraucht und der Popup-Blocker greift. Fällt das Fenster weg,
 * druckt ein unsichtbares iframe.
 *
 * @returns {{ok:boolean, fallback?:boolean}}
 */
export function drucke(dokument, fenster) {
  const w =
    fenster ??
    (typeof window !== 'undefined' ? window.open('', '_blank', 'width=900,height=1200') : null);

  if (!w) {
    if (typeof document === 'undefined') return { ok: false };
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(f);
    f.contentDocument.open();
    f.contentDocument.write(dokument);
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
    /* frisch geöffnetes Fenster ist bereits beschreibbar */
  }
  w.document.write(dokument);
  w.document.close();
  setTimeout(() => {
    try {
      w.focus();
      w.print();
    } catch {
      /* Druckdialog blockiert — Fenster bleibt lesbar stehen */
    }
  }, 400);
  return { ok: true };
}
