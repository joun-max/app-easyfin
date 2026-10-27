// ─────────────────────────────────────────────────────────────────────────────
// Einkommensgutachten · PDF-AUSGABE im EasyBaufi-Look
//
// Martin 06.08.2026: „grafisch bitte ebenfalls an easybaufi anpassen".
// Übernommen sind die Gestaltungsmerkmale der Pro-Oberfläche:
//   · dunkelblaues Kopfband (#1e3a5f) mit Akzentlinie in Biber-Blau (#0177b3)
//   · Kennzahlen als Kacheln, wie im Ergebnis-Reiter des Kalkulators
//   · Abschnittsüberschriften in Akzentfarbe, Fließtext in Anthrazit
//   · Fußzeile mit Rechtshinweis und Seitenzählung auf jeder Seite
//
// Der fachliche Inhalt kommt vollständig aus einkommenGutachten.js — hier wird
// NICHT gerechnet und NICHT formuliert, nur gezeichnet. Deshalb braucht diese
// Datei keine eigenen Assertions; die Textlogik ist über
// npm run test:einkommengutachten abgedeckt.
//
// jsPDF wird dynamisch geladen: der Kalkulator soll nicht bei jedem Aufruf
// ~350 kB Bundle mitziehen, nur weil der Knopf vorhanden ist.
// ─────────────────────────────────────────────────────────────────────────────
import { einkommenGutachten } from './einkommenGutachten';

/** Farben der Pro-Oberfläche. */
const FARBE = {
  dunkel: [30, 58, 95], // #1e3a5f — Kopfband
  akzent: [1, 119, 179], // #0177b3 — Biber-Blau, Linien und Überschriften
  teal: [15, 118, 110], // #0f766e — zweite Kennzahl
  text: [33, 37, 41],
  grau: [110, 120, 132],
  flaeche: [244, 248, 252]
};

const SEITE = { breite: 210, hoehe: 297, rand: 18 };

/** Dateiname ohne Sonderzeichen — Windows mag keine Umlaute in Downloads. */
export function dateiname(person = {}, fallNummer = '') {
  const name = `${person?.vorname ?? ''}_${person?.nachname ?? ''}`
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9_-]/g, '');
  const teile = ['Einkommensgutachten', fallNummer || null, name || null].filter(Boolean);

  return `${teile.join('_')}.pdf`;
}

/**
 * Erzeugt das PDF und öffnet den Download.
 * `daten` ist dieselbe Eingabe wie für einkommenGutachten().
 * Gibt das Gutachtenobjekt zurück, damit der Aufrufer es anzeigen kann.
 */
export async function einkommenGutachtenPdf(daten = {}) {
  const gutachten = einkommenGutachten(daten);
  const { default: JsPDF } = await import('jspdf');
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });

  let y = 0;

  /* ── Kopfband ──────────────────────────────────────────────────────────── */
  doc.setFillColor(...FARBE.dunkel);
  doc.rect(0, 0, SEITE.breite, 32, 'F');
  doc.setFillColor(...FARBE.akzent);
  doc.rect(0, 32, SEITE.breite, 1.6, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(gutachten.titel, SEITE.rand, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 214, 230);
  doc.text('EasyBaufi · Nettoeinkommen-Kalkulator', SEITE.rand, 22.5);

  y = 44;

  /* ── Kennzahlen als Kacheln ────────────────────────────────────────────── */
  const k = gutachten.kennzahlen ?? {};
  const kacheln = [
    { label: 'Anrechenbar', wert: k.anrechenbar, farbe: FARBE.dunkel },
    { label: 'Mindest-Netto', wert: k.minNetto, farbe: FARBE.akzent },
    { label: 'Ø inkl. Zulagen', wert: k.avgNetto, farbe: FARBE.teal }
  ];
  const breite = (SEITE.breite - 2 * SEITE.rand - 2 * 4) / 3;

  kacheln.forEach((kachel, i) => {
    const x = SEITE.rand + i * (breite + 4);
    doc.setFillColor(...FARBE.flaeche);
    doc.roundedRect(x, y, breite, 20, 1.5, 1.5, 'F');
    doc.setFillColor(...kachel.farbe);
    doc.rect(x, y, 1.6, 20, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...FARBE.grau);
    doc.text(kachel.label.toUpperCase(), x + 5, y + 7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...kachel.farbe);
    doc.text(`${Number(kachel.wert || 0).toLocaleString('de-DE')} EUR`, x + 5, y + 15);
  });

  y += 30;

  /* ── Abschnitte ────────────────────────────────────────────────────────── */
  const textBreite = SEITE.breite - 2 * SEITE.rand;

  const seitenumbruchPruefen = (hoehe) => {
    if (y + hoehe < SEITE.hoehe - 26) return;
    doc.addPage();
    y = SEITE.rand + 4;
  };

  for (const abschnitt of gutachten.abschnitte ?? []) {
    seitenumbruchPruefen(16);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...FARBE.akzent);
    doc.text(abschnitt.titel, SEITE.rand, y);
    y += 1.5;
    doc.setDrawColor(...FARBE.akzent);
    doc.setLineWidth(0.3);
    doc.line(SEITE.rand, y, SEITE.rand + textBreite, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...FARBE.text);

    for (const zeile of abschnitt.zeilen ?? []) {
      const umbrochen = doc.splitTextToSize(String(zeile), textBreite - 4);
      seitenumbruchPruefen(umbrochen.length * 4.6 + 2);
      doc.text(umbrochen, SEITE.rand + 2, y);
      y += umbrochen.length * 4.6 + 1.6;
    }
    y += 4;
  }

  /* ── Fußzeile auf jeder Seite ──────────────────────────────────────────── */
  const seiten = doc.getNumberOfPages();
  for (let s = 1; s <= seiten; s += 1) {
    doc.setPage(s);
    doc.setDrawColor(...FARBE.flaeche);
    doc.setLineWidth(0.5);
    doc.line(SEITE.rand, SEITE.hoehe - 20, SEITE.breite - SEITE.rand, SEITE.hoehe - 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...FARBE.grau);
    const hinweis = doc.splitTextToSize(gutachten.hinweis ?? '', textBreite - 20);
    doc.text(hinweis, SEITE.rand, SEITE.hoehe - 15);
    doc.text(`${s} / ${seiten}`, SEITE.breite - SEITE.rand, SEITE.hoehe - 15, { align: 'right' });
  }

  doc.save(dateiname(daten.person, daten.fallNummer));

  return gutachten;
}
