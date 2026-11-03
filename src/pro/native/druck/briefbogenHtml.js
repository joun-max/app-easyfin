// ─────────────────────────────────────────────────────────────────────────────
// Briefbogen „dezent" für HTML-Druckdokumente (window.open + „Als PDF
// speichern") — dasselbe Design wie der pdf-lib-Briefbogen in
// server/pdf/einfachesPdf.js: Logo links, Absender daneben, Biber-Vignette
// rechts oben, Verlaufslinie; unten Biber-Vignette links, Fußtext, Seitenzahl.
//
// WIEDERHOLUNG JE SEITE — das bewährte Tabellenmuster: eine umschließende
// Tabelle, deren <thead>/<tfoot> Chromium auf JEDER Druckseite wiederholt.
// Kopf und Fuß sind dort nur Platzhalter in der richtigen Höhe; gezeichnet
// werden sie von `position: fixed`-Elementen, die (innerhalb der Seitenfläche,
// ohne negative Versätze) auf jeder Seite erscheinen. Negative Versätze in die
// @page-Ränder hinein druckt Chromium NICHT zuverlässig (Abnahme 01.10.2026:
// Kopf landete am Seitenfuß) — deshalb seitliche Ränder über body-Padding und
// @page nur mit kleinem Rand oben/unten. Die Seitenzahl kommt aus
// @bottom-right (Chromium ≥ 131); ältere Browser drucken ohne Zählung.
//
// Reine Strings — läuft in Node (Assertions, Muster). Bilder werden absolut
// über `basis` (window.location.origin) adressiert, weil ein per
// document.write gefülltes Fenster keine Basis-URL hat.
// ─────────────────────────────────────────────────────────────────────────────

export const BRIEFBOGEN_BILDER = {
  kopf: '/images/pdf/briefbogen-kopf-biber.jpg',
  fuss: '/images/pdf/briefbogen-fuss-biber.jpg'
};

/** Maße in mm — Kopfzone 30 mm, Fußzone 16 mm (wie RAND im pdf-lib-Briefbogen). */
export const BRIEFBOGEN_MASSE = {
  kopfHoehe: 30,
  fussHoehe: 20, // Martin 01.10.2026: „im fooder ist bibi etwas zu klein"
  randLinks: 14,
  randRechts: 14,
  randOben: 4,
  randUnten: 9
};

/**
 * Website kurz für den Briefkopf: ohne Schema und Schrägstrich am Ende
 * („https://www.kredithaus24.com/" → „www.kredithaus24.com"); '' ohne Wert.
 */
export function webAdresseKurz(website) {
  return String(website ?? '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
}

/**
 * Telefonnummer für den Briefkopf (reine Funktion, auch vom Server genutzt).
 * Martin 01.10.2026: im Profil steht z. B. „17660900327" — gedruckt wird
 * „0176 60900327".
 *
 *   · Ziffern bereinigen; „0049…" gilt als „+49…"
 *   · „+49…"           → „+49 176 60900327" bzw. „+49 6433 12345"
 *   · ohne 0 und ohne + → führende 0 ergänzen („17660900327" → „0176 60900327")
 *   · deutsche Gruppierung: Mobil 015/016/017 → 4-stellige Vorwahl, sonst
 *     5-stellig (einfache Heuristik, kein Vorwahlverzeichnis)
 *   · bereits gegliederte Eingaben („069 123456", „06106/000000") behalten
 *     ihre Gliederung (nur Trennzeichen vereinheitlicht) — nichts raten
 *   · zu kurz oder unklar → Eingabe unverändert
 */
export function telefonFormat(roh) {
  const text = String(roh ?? '').trim();
  if (!text) return '';

  const gruppen = text
    .replace(/^\+?\s*49\s*\(0\)\s*/, '+49 ')
    .split(/[\s/-]+/)
    .filter(Boolean);
  const nurZiffern = (s) => s.replace(/\D/g, '');
  const digits = nurZiffern(text);
  if (digits.length < 5) return text;

  // Vom Nutzer gegliedert (z. B. „06106 000000", „069 123456"): Gliederung
  // übernehmen, nur die führende 0 bzw. das „+" normalisieren.
  if (gruppen.length >= 2 && gruppen.every((g) => /^\+?\d+$/.test(g))) {
    const [erste, ...rest] = gruppen;
    let vorwahl = erste === '49' ? '+49' : erste;
    if (!vorwahl.startsWith('+') && !vorwahl.startsWith('0')) vorwahl = `0${vorwahl}`;
    if (/^\+?0049/.test(vorwahl) || /^00/.test(vorwahl))
      vorwahl = `+${vorwahl.replace(/^\+?00/, '')}`;

    return [vorwahl, ...rest].join(' ');
  }

  let ziffern = text.replace(/[^\d+]/g, '');
  if (ziffern.startsWith('00')) ziffern = `+${ziffern.slice(2)}`;
  const international = ziffern.startsWith('+');
  ziffern = ziffern.replace(/\+/g, '');
  if (!/^\d+$/.test(ziffern)) return text;

  if (international) {
    if (ziffern.startsWith('49')) {
      const national = ziffern.slice(2).replace(/^0/, '');
      const vl = /^1[5-7]/.test(national) ? 3 : 4;
      if (national.length <= vl) return `+49 ${national}`;

      return `+49 ${national.slice(0, vl)} ${national.slice(vl)}`;
    }

    // Anderes Land: Ländervorwahl abtrennen, Rest unverändert.
    return `+${ziffern.slice(0, 2)} ${ziffern.slice(2)}`;
  }

  const national = ziffern.startsWith('0') ? ziffern : `0${ziffern}`;
  const vl = /^01[5-7]/.test(national) ? 4 : 5;
  if (national.length <= vl) return national;

  return `${national.slice(0, vl)} ${national.slice(vl)}`;
}

/**
 * Kontaktzeile des Briefkopfs: E-Mail · Tel. · Web · Reg.-Nr. — gemeinsam für
 * HTML-Druck und pdf-lib (einfachesPdf.js importiert sie), damit beide
 * Ausgabewege dieselbe Zeile zeigen. Die Website kommt aus dem Partnerprofil
 * (absender.website, Martin 01.10.2026); das Telefon wird über telefonFormat
 * gegliedert.
 */
export function kontaktZeile(a = {}) {
  const web = webAdresseKurz(a?.website);
  const tel = telefonFormat(a?.telefon);

  return [
    a?.email,
    tel ? `Tel. ${tel}` : '',
    web || '',
    a?.registernummer ? `Reg.-Nr. ${a.registernummer}` : ''
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * Die drei Absenderzeilen des Briefkopfs (HTML und pdf-lib identisch):
 *   1. Name (fett)   2. Straße Nr · PLZ Ort   3. E-Mail · Tel. · Web · Reg.-Nr.
 * Leere Zeilen entfallen. Der Firmenname steht im Logo (bzw. als Wortmarke)
 * und wird daneben nicht wiederholt (Martin 01.10.2026).
 */
export function absenderZeilen(a = {}) {
  return [
    { text: String(a?.name ?? '').trim(), fett: true },
    { text: [a?.strasse, a?.plzOrt].filter(Boolean).join(' · '), fett: false },
    { text: kontaktZeile(a), fett: false }
  ].filter((z) => z.text);
}

const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

/**
 * CSS des Briefbogens (ohne Dokument-Stile).
 * @param {{ seitenzahl?: boolean }} [p]
 */
export function briefbogenCss({ seitenzahl = true } = {}) {
  const m = BRIEFBOGEN_MASSE;

  return `
@page { size: A4; margin: ${m.randOben}mm 0 ${m.randUnten}mm 0;
  ${seitenzahl ? `@bottom-right { content: "Seite " counter(page) " von " counter(pages); font-family: Roboto, Arial, sans-serif; font-size: 8pt; color: #64748b; margin-right: ${m.randRechts}mm; margin-bottom: 2.5mm; vertical-align: top; }` : ''}
}
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
table.bb-seite { width: 100%; border-collapse: collapse; }
table.bb-seite > thead { display: table-header-group; }
table.bb-seite > tfoot { display: table-footer-group; }
table.bb-seite > thead > tr > td, table.bb-seite > tfoot > tr > td, table.bb-seite > tbody > tr > td { padding: 0; border: 0; vertical-align: top; }
table.bb-seite > tbody > tr > td { padding: 0 ${m.randRechts}mm 0 ${m.randLinks}mm; }
.bb-kopf-platz { height: ${m.kopfHoehe + 2}mm; }
.bb-fuss-platz { height: ${m.fussHoehe - 2}mm; }
.bb-kopf, .bb-fuss { position: fixed; left: 0; right: 0; font-family: Roboto, 'Helvetica Neue', Arial, sans-serif; overflow: hidden; }
.bb-kopf { top: 0; height: ${m.kopfHoehe}mm; }
.bb-fuss { bottom: 0; height: ${m.fussHoehe - 4}mm; }
.bb-kopf .bb-vignette { position: absolute; right: 0; top: 0; height: ${m.kopfHoehe - 3}mm; width: auto; }
.bb-kopf .bb-linie { position: absolute; left: 0; right: 0; bottom: 0; height: 0.8mm; background: linear-gradient(90deg, #0a6ebd, #4fa3e0); }
/* Drei Zonen im festen Raster (Martin 01.10.2026: „irgendwie unorganisiert der header"):
   Logo-Box 42 × 14 mm links (Bild darin links/mittig), Absender daneben als drei
   Zeilen mit derselben Oberkante, vertikal mittig zur Box; Vignette rechts. */
.bb-kopf .bb-absender { position: absolute; left: ${m.randLinks}mm; top: 6mm; height: 14mm; display: flex; align-items: stretch; gap: 5mm; }
.bb-kopf .bb-marke { flex: none; width: 42mm; height: 14mm; display: flex; align-items: center; justify-content: flex-start; overflow: hidden; }
.bb-kopf .bb-logo { max-height: 14mm; max-width: 42mm; width: auto; height: auto; display: block; }
.bb-kopf .bb-wortmarke { font-size: 13pt; font-weight: 800; color: #0177b3; line-height: 1.1; white-space: nowrap; }
.bb-kopf .bb-zeilen { display: flex; flex-direction: column; justify-content: center; max-width: 128mm; font-size: 7.6pt; color: #64748b; line-height: 1.4; }
.bb-kopf .bb-zeilen > div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bb-kopf .bb-zeilen .bb-name { font-size: 8.6pt; font-weight: 700; color: #0F4F5A; }
.bb-fuss .bb-vignette { position: absolute; left: 0; bottom: 0; height: ${m.fussHoehe - 4}mm; width: auto; }
.bb-fuss .bb-linie { position: absolute; left: ${m.randLinks}mm; right: ${m.randRechts}mm; top: 0.5mm; height: 0.25mm; background: #d8e6ee; }
.bb-fuss .bb-text { position: absolute; left: 44mm; right: ${m.randRechts + 2}mm; top: 3mm; font-size: 7.2pt; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* Bildschirm (Vorschau-Fenster): A4-Blatt auf grauem Grund, Kopf oben, Fuß unten am Blatt,
   Werkzeugleiste fest oben. Der Druck nutzt die fixed-Variante oben und ist davon unberührt. */
@media screen {
  html { background: #e9edf2; }
  body { margin: 0; padding: 0 0 32px; background: #e9edf2; }
  .bb-leiste { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px max(16px, calc((100% - 210mm) / 2)); background: #fff; border-bottom: 1px solid #d8e1e8; box-shadow: 0 1px 4px rgba(16, 24, 40, .06); font-family: Roboto, Arial, sans-serif; }
  .bb-leiste-titel { font-size: 14px; font-weight: 600; color: #1A2430; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bb-blatt { display: flex; flex-direction: column; width: 210mm; max-width: calc(100% - 32px); min-height: 297mm; margin: 24px auto 0; background: #fff; box-shadow: 0 2px 14px rgba(16, 24, 40, .14); border-radius: 2px; overflow-x: auto; }
  .bb-kopf, .bb-fuss { position: relative; left: auto; right: auto; top: auto; bottom: auto; flex: none; }
  .bb-kopf { order: 1; height: ${m.kopfHoehe}mm; }
  table.bb-seite { order: 2; flex: 1 0 auto; table-layout: fixed; }
  /* Inhalt nie breiter als das Blatt — nur am Bildschirm; im Druck würde das die Spaltenbreiten der Tabellen verändern. */
  table.bb-seite > tbody > tr > td { overflow-wrap: anywhere; padding-top: 2mm; }
  table.bb-seite svg { max-width: 100%; height: auto; }
  .bb-fuss { order: 3; height: ${m.fussHoehe}mm; margin-top: 8mm; }
  .bb-kopf-platz, .bb-fuss-platz { height: 0; }
}
/* Handy: Logo und Absender untereinander, kein Biber im Kopf, schmale Ränder. */
@media screen and (max-width: 760px) {
  .bb-blatt { max-width: 100%; margin-top: 0; box-shadow: none; }
  .bb-kopf { height: auto !important; min-height: 0; padding: 14px 16px 0; overflow: visible; }
  .bb-kopf .bb-linie { position: static; margin: 14px -16px 0; }
  .bb-kopf .bb-vignette { display: none; }
  .bb-kopf .bb-absender { position: static; height: auto; flex-direction: column; align-items: flex-start; gap: 8px; max-width: 100%; }
  .bb-kopf .bb-marke { width: auto; height: auto; }
  .bb-kopf .bb-logo { max-height: 11mm; }
  .bb-kopf .bb-zeilen { max-width: 100%; white-space: normal; }
  .bb-kopf .bb-zeilen div { white-space: normal; overflow-wrap: anywhere; }
  table.bb-seite > tbody > tr > td { padding: 2mm 16px 0; }
}
@media print { .bb-leiste { display: none !important; } }
`;
}

/**
 * Kopfzone (auf jeder Druckseite).
 * @param {{ absender?:object, logoDataUrl?:string, basis?:string }} p
 */
export function briefbogenKopf({ absender = {}, logoDataUrl = '', basis = '' } = {}) {
  const a = absender ?? {};
  // Firmenname steht im Logo (Martin 01.10.2026: „daneben nicht nochmal
  // kredithaus24 schreiben") — daneben Name, Anschrift und Kontakt aus dem
  // Vermittlerprofil als drei Zeilen (absenderZeilen, identisch in pdf-lib).
  const marke = logoDataUrl
    ? `<img class="bb-logo" src="${esc(logoDataUrl)}" alt="${esc(a.firma || 'Logo')}">`
    : a.firma
      ? `<div class="bb-wortmarke">${esc(a.firma)}</div>`
      : '';
  const zeilen = absenderZeilen(a)
    .map((z) => `<div${z.fett ? ' class="bb-name"' : ''}>${esc(z.text)}</div>`)
    .join('');

  return `<div class="bb-kopf">
  <img class="bb-vignette" src="${esc(basis)}${BRIEFBOGEN_BILDER.kopf}" alt="">
  <div class="bb-absender"><div class="bb-marke">${marke}</div><div class="bb-zeilen">${zeilen}</div></div>
  <div class="bb-linie"></div>
</div>`;
}

/**
 * Fußzone (auf jeder Druckseite).
 * @param {{ text?:string, basis?:string }} p
 */
export function briefbogenFuss({ text = '', basis = '' } = {}) {
  return `<div class="bb-fuss">
  <img class="bb-vignette" src="${esc(basis)}${BRIEFBOGEN_BILDER.fuss}" alt="">
  <div class="bb-linie"></div>
  <div class="bb-text">${esc(text)}</div>
</div>`;
}

/**
 * Seitenrahmen: Tabelle mit Kopf-/Fußplatzhalter (thead/tfoot wiederholen
 * sich je Druckseite) um den Inhalt. Kopf und Fuß selbst stehen davor
 * (position: fixed).
 * @param {{ kopf:string, fuss:string, inhalt:string }} p
 */
export function briefbogenSeite({ kopf, fuss, inhalt }) {
  return `<div class="bb-blatt">${kopf}
${fuss}
<table class="bb-seite"><thead><tr><td><div class="bb-kopf-platz"></div></td></tr></thead>
<tfoot><tr><td><div class="bb-fuss-platz"></div></td></tr></tfoot>
<tbody><tr><td>
${inhalt}
</td></tr></tbody></table></div>`;
}
