// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Exposé-PDF (jsPDF, A4 hoch, Maßeinheit mm).
// 1:1 portiert aus easyimmo-v2.html (Zeile 1330–1416). jsPDF wird dynamisch
// geladen, damit es nicht im Haupt-Bundle der Suite landet.
//
// Der Rechtshinweis am Ende steht WÖRTLICH in konstanten.js (TEXTE.pdfRechtshinweis)
// — juristische Freigabe offen.
// ─────────────────────────────────────────────────────────────────────────────
import { TEXTE } from './konstanten';
import { fE, fP, kiBildUrl, kp, preisProM2 } from './rechnen';

export async function exposePdfErstellen(o) {
  if (!o) return;
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF('p', 'mm', 'a4');

  const M = 18;
  const CW = 210 - 2 * M;
  let y = 0;

  const ensure = (h) => {
    if (y + h > 275) {
      pdf.addPage();
      y = 20;
    }
  };
  const secHead = (t) => {
    ensure(16);
    pdf.setTextColor('#114a7d');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(t, M, y);
    y += 2.5;
    pdf.setDrawColor(227, 233, 239);
    pdf.line(M, y, 210 - M, y);
    y += 6.5;
  };

  // ── Kopfband ──
  pdf.setFillColor(23, 99, 166);
  pdf.rect(0, 0, 210, 26, 'F');
  pdf.setTextColor('#ffffff');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.text('EasyImmo', M, 12);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Exposé · EasyFin Suite', M, 18);

  const k = kp(o);
  pdf.setFontSize(15);
  pdf.setFont('helvetica', 'bold');
  pdf.text(fE(k), 210 - M, 13, { align: 'right' });
  if (o._mw) {
    pdf.setFontSize(8.5);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Marktwert ' + fE(o._mw), 210 - M, 19, { align: 'right' });
  }
  y = 38;

  // ── Titel + Adresse ──
  const title =
    o.objekttitel ||
    (o.typ || o.objektart || 'Objekt') + (o.anzZi ? ', ' + o.anzZi + ' Zimmer' : '');
  pdf.setTextColor('#1a2430');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(17);
  const tl = pdf.splitTextToSize(title, CW);
  pdf.text(tl, M, y);
  y += 7.5 * tl.length;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.setTextColor('#5b6b7c');
  pdf.text(
    (
      `${o.str || ''} ${o.hausnr || ''}`.trim() +
      ', ' +
      `${o.plz || ''} ${o.stt || ''}`.trim()
    ).replace(/^,\s*|,\s*$/g, ''),
    M,
    y
  );
  y += 10;

  // ── Objektbild (hochgeladen oder KI-Entwurf) — Fallback: Platzhalter ──
  let bildOk = false;
  try {
    const burl = o.bildUrl || kiBildUrl(o);
    const bl = await (await fetch(burl)).blob();
    const du = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsDataURL(bl);
    });
    pdf.addImage(du, du.slice(5, 15).includes('png') ? 'PNG' : 'JPEG', M, y, CW, 52);
    if (!o.bildUrl) {
      pdf.setFontSize(6.5);
      pdf.setTextColor('#ffffff');
      pdf.text('KI-Visualisierung', 210 - M - 2, y + 50, { align: 'right' });
    }
    bildOk = true;
  } catch (e) {
    bildOk = false;
  }
  if (!bildOk) {
    pdf.setFillColor(220, 232, 243);
    pdf.roundedRect(M, y, CW, 52, 3, 3, 'F');
    pdf.setTextColor('#7d99b3');
    pdf.setFontSize(10);
    pdf.text('Objektfoto', 105, y + 27, { align: 'center' });
  }
  y += 61;

  // ── Eckdaten (zweispaltig, 18 Zeilen) ──
  secHead('Eckdaten');
  const ppm = preisProM2(o);
  const rows = [
    ['Objektart', [o.objektart, o.typ].filter(Boolean).join(' · ') || '—'],
    ['Vermarktungsart', o.vermarktungsart || '—'],
    ['Kaufpreis', fE(k)],
    ['Preis / m²', ppm ? fE(ppm) : '—'],
    ['Wohnfläche', o.fl ? 'ca. ' + (o.flExakt || o.fl) + ' m²' : '—'],
    ['Hausgeld', o.hg ? fE(o.hg) + ' / Mon.' : 'k.A.'],
    ['Zimmer', String(o.anzZi || '—')],
    ['Schlaf / Bad', (o.anzSchlaf || 'k.A.') + ' / ' + (o.anzBad || 'k.A.')],
    ['Etage', o.etage || '—'],
    ['Baujahr', (o.bjCa ? 'ca. ' : '') + (o.bj || 'unbekannt')],
    ['Letzte Modernisierung', o.modernisierung || '—'],
    ['Zustand', o.zustand || '—'],
    ['Bauart', o.bauart || '—'],
    ['Geschosse', o.geschosse || '—'],
    ['Fußbodenbelag', o.bodenbelag || '—'],
    ['Heizung', o.heizung || '—'],
    ['Derzeitige Nutzung', o.nutzungAktuell || (o.vermietet ? 'vermietet' : '—')],
    ['Objektnummer', o.immoNr || '—']
  ];
  pdf.setFontSize(9.5);
  rows.forEach((r, i) => {
    const col = i % 2;
    const x = M + col * (CW / 2 + 5);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor('#5b6b7c');
    pdf.text(r[0], x, y);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor('#1a2430');
    pdf.text(String(r[1]), x + CW / 2 - 9, y, { align: 'right' });
    if (col === 1) y += 7;
  });
  if (rows.length % 2) y += 7;
  y += 4;

  // ── Provision ──
  secHead('Provision');
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9.5);
  pdf.setTextColor('#1a2430');
  pdf.text(
    'Provision Käufer: ' +
      (o.aussenProv ? fP(o.aussenProv) + (o.mwstProv ? ' inkl. ges. MwSt.' : '') : '—'),
    M,
    y
  );
  y += 6;
  if (o.mlsDesc) {
    const t = pdf.splitTextToSize(o.mlsDesc, CW);
    ensure(t.length * 4.6);
    pdf.setTextColor('#5b6b7c');
    pdf.text(t, M, y);
    y += t.length * 4.6 + 3;
  }

  // ── Energieausweis (nur wenn vorhanden) ──
  if (o.eaTyp || o.eaKlasse) {
    secHead('Energieausweis');
    const erows = [
      ['Energieausweistyp', o.eaTyp || '—'],
      ['Hauptenergieträger', o.energietraeger || '—'],
      ['Gebäudeart', o.eaGebaeudeart || '—'],
      ['Endenergieverbrauch', o.eaWert ? o.eaWert + ' kWh/(m²a)' : '—'],
      ['Energieeffizienzklasse', o.eaKlasse || '—'],
      ['Gültig bis', o.eaGueltig || '—']
    ];
    pdf.setFontSize(9.5);
    erows.forEach((r, i) => {
      const col = i % 2;
      const x = M + col * (CW / 2 + 5);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor('#5b6b7c');
      pdf.text(r[0], x, y);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor('#1a2430');
      pdf.text(String(r[1]), x + CW / 2 - 9, y, { align: 'right' });
      if (col === 1) y += 7;
    });
    if (erows.length % 2) y += 7;
    y += 4;
  }

  // ── Freitexte ──
  [
    ['Objektbeschreibung', o.desc],
    ['Lage', o.textLage],
    ['Ausstattung', o.textAusst],
    ['Sonstiges', o.textSonst]
  ].forEach(([h, t]) => {
    if (!t) return;
    secHead(h);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor('#1a2430');
    pdf.splitTextToSize(t, CW).forEach((l) => {
      ensure(5);
      pdf.text(l, M, y);
      y += 4.6;
    });
    y += 4;
  });

  // ── Rechtshinweis (wörtlich) ──
  ensure(16);
  pdf.setFontSize(7.5);
  pdf.setTextColor('#8595a5');
  pdf.text(pdf.splitTextToSize(TEXTE.pdfRechtshinweis, CW), M, y);

  // ── Fußzeile auf allen Seiten ──
  const n = pdf.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor('#8595a5');
    pdf.text(
      (`EasyImmo · Objekt ${o.immoNr || ''}` + (o.betreuer ? ' · ' + o.betreuer : '')).trim(),
      M,
      290
    );
    pdf.text(`Seite ${i}/${n}`, 210 - M, 290, { align: 'right' });
  }

  pdf.save('Expose_' + String(o.immoNr || 'Objekt').replace(/[^\w-]/g, '_') + '.pdf');
}

export default exposePdfErstellen;
