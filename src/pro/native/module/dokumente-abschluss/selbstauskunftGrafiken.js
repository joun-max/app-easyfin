// ─────────────────────────────────────────────────────────────────────────────
// Grafiken der vollständigen Selbstauskunft — reine SVG-Strings.
//
// WARUM SVG-STRINGS: Die Selbstauskunft entsteht als Druck-HTML (window.open +
// Druckdialog „Als PDF speichern"). Inline-SVG druckt der Browser vektorscharf,
// braucht kein Canvas, keine Bildkonvertierung und keine neue Abhängigkeit —
// und läuft unverändert in Node (Assertions, Muster-Erzeugung). Dieselbe
// Bauform wie die bereits vorhandene Beteiligungsgrafik
// (beteiligungen/beteiligungsGrafikSvg.js).
//
// Es wird hier NICHTS gerechnet: jede Funktion bekommt fertige Werte aus der
// Rechenschicht (berechneBilanzVoll, berechneLebensphasen, objektAuslauf,
// gsKapitalisiert) und zeichnet sie nur.
//
// Farben: EasyFin-Primärblau #0177b3 als Einzelserie; Rangfolgen als EINE
// Farbreihe hell→dunkel (ordinal, nicht kategorial) mit Direktbeschriftung;
// Status (positiv/negativ) immer mit Text, nie nur über Farbe.
// ─────────────────────────────────────────────────────────────────────────────

const BLAU = '#0177b3';
const BLAU_DUNKEL = '#014f78';
const GRAU = '#64748b';
const RASTER = '#e2e8f0';
const TINTE = '#1f2933';
const GRUEN = '#15803d';
const ROT = '#b91c1c';
const BERNSTEIN = '#b45309';

/** Rangfolge: eine Blau-Reihe, 1. Rang am dunkelsten. */
export const RANG_FARBEN = ['#014a70', '#0177b3', '#4ba3d1', '#9ccbe6'];
export const rangFarbe = (rang) => {
  const r = parseInt(rang, 10);

  return Number.isFinite(r) && r >= 1 ? RANG_FARBEN[Math.min(r, RANG_FARBEN.length) - 1] : '#64748b'; // ohne Rang: neutrales Grau, weiße Beschriftung lesbar
};

const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

const euro = (n) => `${Math.round(Number(n) || 0).toLocaleString('de-DE')} €`;
const euroKurz = (n) => {
  const v = Number(n) || 0;
  const a = Math.abs(v);
  if (a >= 1e6) return `${(v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 2 })} Mio. €`;
  if (a >= 1e4) return `${Math.round(v / 1e3).toLocaleString('de-DE')} T€`;

  return euro(v);
};

const svgKopf = (breite, hoehe, titel) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}" role="img" aria-label="${esc(
    titel
  )}" font-family="Roboto, 'Helvetica Neue', Arial, sans-serif"><title>${esc(titel)}</title>`;

/**
 * Quotenbalken (EK-Quote, Sparquote) — Balken 0–100 %, Wert direkt beschriftet.
 * @param {{label:string, quote:number|null, positiv:boolean}} p
 */
export function quotenBalkenSvg({ label, quote, positiv }) {
  const B = 320;
  const H = 34;
  const breite = quote == null ? 0 : Math.max(0, Math.min(100, Math.round(quote)));
  const farbe = positiv ? BLAU : ROT;
  const text = quote == null ? '–' : `${Math.round(quote).toLocaleString('de-DE')} %`;

  return `${svgKopf(B, H, `${label} ${text}`)}
<text x="0" y="11" font-size="11" fill="${GRAU}">${esc(label)}</text>
<text x="${B}" y="11" font-size="11" font-weight="700" fill="${TINTE}" text-anchor="end">${esc(text)}</text>
<rect x="0" y="18" width="${B}" height="10" rx="4" fill="${RASTER}"/>
${breite > 0 ? `<rect x="0" y="18" width="${(B * breite) / 100}" height="10" rx="4" fill="${farbe}"/>` : ''}
</svg>`;
}

/**
 * Vermögensbilanz als zwei gestapelte Balken: Aktiva (Positionen) gegen
 * Passiva + Eigenkapital. Werte aus berechneBilanzVoll — unverändert.
 * @param {Array<{label:string, wert:number}>} aktiva
 * @param {Array<{label:string, wert:number}>} passiva
 * @param {number} ek  Eigenkapital (ekValue)
 */
export function bilanzBalkenSvg(aktiva, passiva, ek) {
  const B = 680;
  const ZEILE = 30;
  const LINKS = 104;
  const nutz = B - LINKS - 6;
  const akt = (aktiva ?? []).filter((z) => (Number(z.wert) || 0) > 0);
  const pas = (passiva ?? []).filter((z) => (Number(z.wert) || 0) > 0);
  const summeA = akt.reduce((s, z) => s + z.wert, 0);
  const summeP = pas.reduce((s, z) => s + z.wert, 0);
  const ekPos = Math.max(0, Number(ek) || 0);
  const max = Math.max(summeA, summeP + ekPos, 1);
  const skala = (v) => (nutz * v) / max;
  const farbenA = ['#014a70', '#0177b3', '#4ba3d1', '#9ccbe6', '#2f8fc4', '#7bb9dd', '#025a88', '#bfdcee', '#5aa9d6'];
  const farbenP = ['#b45309', '#d97706', '#f59e0b'];

  const segmente = (liste, y, farben) => {
    let x = LINKS;
    return liste
      .map((z, i) => {
        const w = Math.max(0, skala(z.wert) - 2);
        const s = `<rect x="${x}" y="${y}" width="${w}" height="${ZEILE - 8}" rx="3" fill="${farben[i % farben.length]}"><title>${esc(
          z.label
        )}: ${esc(euro(z.wert))}</title></rect>`;
        x += skala(z.wert);
        return s;
      })
      .join('');
  };
  const ekX = LINKS + skala(summeP);
  const ekSeg =
    ekPos > 0
      ? `<rect x="${ekX}" y="${ZEILE + 6}" width="${Math.max(0, skala(ekPos) - 2)}" height="${ZEILE - 8}" rx="3" fill="${GRUEN}" fill-opacity=".85"><title>Eigenkapital: ${esc(
          euro(ekPos)
        )}</title></rect>`
      : '';

  // Legende: Position · Betrag, zweispaltig unter den Balken.
  const legende = [
    ...akt.map((z, i) => ({ farbe: farbenA[i % farbenA.length], text: `${z.label} ${euroKurz(z.wert)}` })),
    ...pas.map((z, i) => ({ farbe: farbenP[i % farbenP.length], text: `${z.label} ${euroKurz(z.wert)}` })),
    ...(ekPos > 0 ? [{ farbe: GRUEN, text: `Eigenkapital ${euroKurz(ekPos)}` }] : [])
  ];
  const spalten = 2;
  const legZeilen = Math.ceil(legende.length / spalten);
  const H = ZEILE * 2 + 18 + legZeilen * 16 + 6;
  const legSvg = legende
    .map((l, i) => {
      const x = LINKS + (i % spalten) * (nutz / spalten);
      const y = ZEILE * 2 + 22 + Math.floor(i / spalten) * 16;
      return `<rect x="${x}" y="${y - 9}" width="10" height="10" rx="2" fill="${l.farbe}"/><text x="${x + 15}" y="${y}" font-size="10.5" fill="${TINTE}">${esc(
        l.text
      )}</text>`;
    })
    .join('');

  return `${svgKopf(B, H, 'Vermögensbilanz: Aktiva gegen Passiva und Eigenkapital')}
<text x="0" y="12" font-size="11.5" font-weight="700" fill="${TINTE}">Aktiva</text><text x="0" y="25" font-size="10" fill="${GRAU}">${esc(euroKurz(summeA))}</text>
${segmente(akt, 4, farbenA)}
<text x="0" y="${ZEILE + 14}" font-size="11.5" font-weight="700" fill="${TINTE}">Passiva + EK</text><text x="0" y="${ZEILE + 27}" font-size="10" fill="${GRAU}">${esc(euroKurz(summeP + ekPos))}</text>
${segmente(pas, ZEILE + 6, farbenP)}${ekSeg}
${legSvg}
</svg>`;
}

/**
 * Rangfolge der Grundschulden EINES Objekts gegen den Marktwert:
 * gestapelter Balken nominal (je Rang ein Segment, Rangbeschriftung im
 * Segment), darunter die kapitalisierte Belastung; senkrechte Marken bei
 * 80 % und 100 % des Marktwerts.
 * @param {{marktwert:number, grundschulden:Array, kapitalisiert:(g)=>number}} p
 */
export function rangfolgeSvg({ marktwert, grundschulden, kapitalisiert }) {
  const B = 680;
  const LINKS = 92;
  const nutz = B - LINKS - 12;
  const gs = [...(grundschulden ?? [])].sort(
    (a, b) => (parseInt(a?.rang, 10) || 99) - (parseInt(b?.rang, 10) || 99)
  );
  const mw = Number(marktwert) || 0;
  const nominal = gs.reduce((s, g) => s + (Number(g?.betrag) || 0), 0);
  const kap = gs.reduce((s, g) => s + (Number(kapitalisiert(g)) || 0), 0);
  const max = Math.max(mw, nominal, kap, 1);
  const skala = (v) => (nutz * v) / max;

  const stapel = (y, wertVon) => {
    let x = LINKS;
    return gs
      .map((g) => {
        const v = Number(wertVon(g)) || 0;
        const w = Math.max(0, skala(v) - 2);
        const rang = parseInt(g?.rang, 10);
        const beschriftung = w > 34 ? `<text x="${x + 4}" y="${y + 13}" font-size="10" fill="#fff">${
          Number.isFinite(rang) ? `${rang}. R.` : 'o. R.'
        }</text>` : '';
        const s = `<rect x="${x}" y="${y}" width="${w}" height="18" rx="3" fill="${rangFarbe(g?.rang)}"><title>${esc(
          g?.glaeubigerName || 'Gläubiger offen'
        )} · ${esc(euro(v))}</title></rect>${beschriftung}`;
        x += skala(v);
        return s;
      })
      .join('');
  };
  const marke = (anteil, text) => {
    if (!(mw > 0)) return '';
    const x = LINKS + skala(mw * anteil);
    return `<line x1="${x}" y1="2" x2="${x}" y2="64" stroke="${anteil === 1 ? TINTE : BERNSTEIN}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${x}" y="${anteil === 1 ? 88 : 76}" font-size="9.5" fill="${GRAU}" text-anchor="${x > B - 70 ? 'end' : 'middle'}">${esc(
      text
    )}</text>`;
  };

  return `${svgKopf(B, 94, 'Rangfolge der Grundschulden gegen den Marktwert')}
<text x="0" y="16" font-size="11" fill="${TINTE}">Marktwert</text>
<rect x="${LINKS}" y="4" width="${Math.max(0, skala(mw))}" height="18" rx="3" fill="#e2e8f0"/>
<text x="${LINKS + 6}" y="17" font-size="10" fill="${TINTE}">${esc(mw > 0 ? euroKurz(mw) : 'ohne Marktwert')}</text>
<text x="0" y="40" font-size="11" fill="${TINTE}">nominal</text>
${stapel(27, (g) => g?.betrag)}
<text x="0" y="62" font-size="11" fill="${TINTE}">kapitalisiert</text>
${stapel(48, (g) => kapitalisiert(g))}
${marke(0.8, '80 %')}${marke(1, '100 % Marktwert')}
</svg>`;
}

/**
 * Lebensphasen-Verlauf: verbleibender Überschuss je Stützstelle (Säulen,
 * negativ rot) mit Nulllinie und Mindestüberschuss-Linie.
 * @param {Array} phasen  berechneLebensphasen(...).phasen
 * @param {number} mindest  annahmen.parameter.mindestUeberschuss
 */
export function lebensphasenSvg(phasen, mindest) {
  const liste = Array.isArray(phasen) ? phasen : [];
  const B = 680;
  const H = 220;
  const LINKS = 62;
  const UNTEN = 52;
  const OBEN = 14;
  if (!liste.length) {
    return `${svgKopf(B, 40, 'Lebensphasen-Verlauf')}<text x="0" y="24" font-size="12" fill="${GRAU}">Keine Phasen berechenbar.</text></svg>`;
  }
  const werte = liste.map((p) => Number(p?.esVerbleiben) || 0);
  const m = Number(mindest) || 0;
  const maxV = Math.max(...werte, m, 0);
  const minV = Math.min(...werte, 0);
  const spanne = maxV - minV || 1;
  const hoeheNutz = H - OBEN - UNTEN;
  const y = (v) => OBEN + ((maxV - v) / spanne) * hoeheNutz;
  const schritt = (B - LINKS - 10) / liste.length;
  const saeule = Math.max(6, Math.min(36, schritt - 6));

  const saeulen = liste
    .map((p, i) => {
      const v = werte[i];
      const x = LINKS + i * schritt + (schritt - saeule) / 2;
      const y0 = y(0);
      const y1 = y(v);
      const farbe = v < 0 ? ROT : v < m ? BERNSTEIN : BLAU;
      const top = Math.min(y0, y1);
      const h = Math.max(1, Math.abs(y1 - y0));
      const label = `<text x="${x + saeule / 2}" y="${H - UNTEN + 14}" font-size="9" fill="${GRAU}" text-anchor="middle">${esc(
        String(p?.datumDe ?? '').slice(3)
      )}</text>`;
      const wert =
        i === 0 || i === liste.length - 1 || v === Math.min(...werte)
          ? `<text x="${x + saeule / 2}" y="${v < 0 ? y1 + 11 : y1 - 3}" font-size="9" fill="${TINTE}" text-anchor="middle">${esc(
              euroKurz(v)
            )}</text>`
          : '';
      return `<rect x="${x}" y="${top}" width="${saeule}" height="${h}" rx="3" fill="${farbe}"><title>${esc(
        p?.datumDe
      )} · ${esc(p?.ereignis)} · ${esc(euro(v))}</title></rect>${label}${wert}`;
    })
    .join('');

  const achse = [maxV, (maxV + minV) / 2, minV]
    .map(
      (v) =>
        `<line x1="${LINKS}" y1="${y(v)}" x2="${B - 4}" y2="${y(v)}" stroke="${RASTER}" stroke-width="1"/><text x="${LINKS - 6}" y="${
          y(v) + 3
        }" font-size="9.5" fill="${GRAU}" text-anchor="end">${esc(euroKurz(v))}</text>`
    )
    .join('');
  const null0 = `<line x1="${LINKS}" y1="${y(0)}" x2="${B - 4}" y2="${y(0)}" stroke="${TINTE}" stroke-width="1"/>`;
  const mindestLinie =
    m > 0
      ? `<line x1="${LINKS}" y1="${y(m)}" x2="${B - 4}" y2="${y(m)}" stroke="${BERNSTEIN}" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${B - 6}" y="${
          y(m) - 4
        }" font-size="9.5" fill="${BERNSTEIN}" text-anchor="end">Mindestüberschuss ${esc(euro(m))}</text>`
      : '';
  const legende = `<rect x="${LINKS}" y="${H - 18}" width="10" height="10" rx="2" fill="${BLAU}"/><text x="${LINKS + 14}" y="${H - 9}" font-size="10" fill="${TINTE}">Überschuss</text>
<rect x="${LINKS + 100}" y="${H - 18}" width="10" height="10" rx="2" fill="${BERNSTEIN}"/><text x="${LINKS + 114}" y="${H - 9}" font-size="10" fill="${TINTE}">unter Mindestüberschuss</text>
<rect x="${LINKS + 270}" y="${H - 18}" width="10" height="10" rx="2" fill="${ROT}"/><text x="${LINKS + 284}" y="${H - 9}" font-size="10" fill="${TINTE}">Unterdeckung</text>`;

  return `${svgKopf(B, H, 'Lebensphasen-Verlauf: verbleibender Überschuss je Phase')}
${achse}${null0}${mindestLinie}${saeulen}${legende}
</svg>`;
}

export { BLAU, BLAU_DUNKEL, GRUEN, ROT };
