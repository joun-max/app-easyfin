// ─────────────────────────────────────────────────────────────────────────────
// Unterschriftsfelder der Online-Selbstauskunft (rein, läuft in Node und im
// Browser). Die Signaturseite (public/signatur.html) legt Felder in Prozent
// der Seite ab (xPct/yPct/wPct/hPct, Ursprung oben links) und zeichnet die
// Unterschrift beim Abschluss in genau diese Box.
//
// Position: die Unterschriftszeile der Selbstauskunft ist der Block
// `.unterschriften` — Linie, darunter das Label „Unterschrift <Name>". Der
// Server sucht diese Labels im gerenderten PDF (pdfTextFelder.server.js) und
// legt die Box 18 mm hoch DIREKT ÜBER die Linie. Findet er nichts, gilt der
// Rückfall: letzte Seite, Felder unten (Martin 01.10.2026).
// ─────────────────────────────────────────────────────────────────────────────

/** A4 in mm. */
export const A4_MM = { breite: 210, hoehe: 297 };

/** Feldmaße in mm: Höhe über der Linie, Breite (passt in 2- und 3-spaltige Zeilen). */
export const FELD_MM = { hoehe: 18, breite: 52, linieAbstand: 1.2 };

/** Rückfall-Lage (letzte Seite, unten): Ort/Datum | AT1 | AT2 wie im Druck. */
export const RUECKFALL_MM = { oben: 236, spalten: [14, 77, 140] };

const r4 = (n) => Math.round(n * 10000) / 10000;

/** Label-Text des Unterschriftsfelds, wie er in selbstauskunftVoll.js gedruckt wird. */
export function unterschriftLabel(name) {
  return `Unterschrift ${String(name ?? '').trim()}`.trim();
}

/**
 * Felder aus gefundenen Label-Positionen (PDF-Koordinaten, Ursprung unten
 * links, Punkt) bzw. Rückfall.
 *
 * @param {object} p
 * @param {number} p.pageCount
 * @param {string} p.at1   Name Antragsteller 1
 * @param {string} [p.at2] Name Antragsteller 2 ('' = nur ein Feld)
 * @param {Array<{page:number, text:string, x:number, y:number, hoehe:number, seiteBreite:number, seiteHoehe:number}>} [p.positionen]
 * @returns {{ felder: Array<{key,page,xPct,yPct,wPct,hPct,label,signerIndex}>, quelle: 'pdf'|'rueckfall' }}
 */
export function unterschriftsFelder({ pageCount = 1, at1 = '', at2 = '', positionen = [] } = {}) {
  const seiten = Math.max(1, Number(pageCount) || 1);
  const namen = [
    { key: 's1', name: at1, signerIndex: 0, label: 'Unterschrift Antragsteller 1' },
    ...(String(at2 ?? '').trim()
      ? [{ key: 's2', name: at2, signerIndex: 1, label: 'Unterschrift Antragsteller 2' }]
      : [])
  ];

  const treffer = namen.map((n) => {
    const label = unterschriftLabel(n.name);
    const pos = (Array.isArray(positionen) ? positionen : []).find(
      (p) => String(p?.text ?? '').trim() === label && Number(p?.seiteBreite) > 0
    );

    return { n, pos };
  });

  if (treffer.length && treffer.every((t) => t.pos)) {
    const mmZuPt = 72 / 25.4;
    const felder = treffer.map(({ n, pos }) => {
      const pw = pos.seiteBreite;
      const ph = pos.seiteHoehe;
      const linieY = pos.y + (Number(pos.hoehe) || 7.4) + FELD_MM.linieAbstand * mmZuPt;
      const h = FELD_MM.hoehe * mmZuPt;
      const w = Math.min(FELD_MM.breite * mmZuPt, pw - pos.x);
      const obenPt = Math.min(ph, linieY + h); // Oberkante der Box (von unten gemessen)

      return {
        key: n.key,
        page: Math.min(seiten, Math.max(1, Number(pos.page) || seiten)),
        xPct: r4(pos.x / pw),
        yPct: r4((ph - obenPt) / ph),
        wPct: r4(w / pw),
        hPct: r4(h / ph),
        label: n.label,
        signerIndex: n.signerIndex
      };
    });

    return { felder, quelle: 'pdf' };
  }

  const felder = namen.map((n, i) => ({
    key: n.key,
    page: seiten,
    xPct: r4(RUECKFALL_MM.spalten[i + 1] / A4_MM.breite),
    yPct: r4(RUECKFALL_MM.oben / A4_MM.hoehe),
    wPct: r4(FELD_MM.breite / A4_MM.breite),
    hPct: r4(FELD_MM.hoehe / A4_MM.hoehe),
    label: n.label,
    signerIndex: n.signerIndex
  }));

  return { felder, quelle: 'rueckfall' };
}

/** Pfad der Kundenseite (public/signatur.html liest ?t=). */
export const SIGNATUR_SEITE = '/signatur.html';

/** Tokenisierter Kundenlink. */
export function signaturLink(basisUrl, token) {
  const basis = String(basisUrl ?? '').replace(/\/+$/, '');

  return `${basis}${SIGNATUR_SEITE}?t=${encodeURIComponent(String(token ?? ''))}`;
}
