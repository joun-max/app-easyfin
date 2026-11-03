// ─────────────────────────────────────────────────────────────────────────────
// Beteiligungsgrafik als SVG-Text (REIN) — EINE Zeichnung für die Pro-Akte
// (BeteiligungsGrafik.jsx) und den Druck der vollständigen Selbstauskunft
// (selbstauskunftPdf.js). Eingabe: Ergebnis von beteiligungsStruktur().
//
// Farben bewusst als feste Werte (kein CSS-Token): Der Druck läuft ohne die
// App-Stylesheets.
// ─────────────────────────────────────────────────────────────────────────────

const B = 236; // Knotenbreite
const H = 104; // Knotenhöhe
const ABSTAND_X = 28;
const ABSTAND_Y = 64;
const RAND = 16;

const FARBE = {
  haushalt: { rand: '#0f4c81', fuell: '#e8f1fa', text: '#0f4c81' },
  ok: { rand: '#1d7a46', fuell: '#eefaf2', text: '#14532d' },
  anteilOffen: { rand: '#b45309', fuell: '#fff7e6', text: '#7c2d12' },
  ohneWert: { rand: '#b91c1c', fuell: '#fdecec', text: '#7f1d1d' }
};

const esc = (t) =>
  String(t ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const kurz = (t, max) => {
  const s = String(t ?? '');

  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
};

export const euro = (n) => {
  if (n === null || n === undefined || !Number.isFinite(Number(n))) return '—';
  const v = Number(n);
  if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(2).replace('.', ',')} Mio. €`;
  if (Math.abs(v) >= 1e3) return `${Math.round(v / 1e3).toLocaleString('de-DE')} T€`;

  return `${Math.round(v).toLocaleString('de-DE')} €`;
};

const prozent = (d) =>
  d === null || d === undefined
    ? 'offen'
    : `${(d * 100).toFixed((d * 100) % 1 ? 1 : 0).replace('.', ',')} %`;

/** Zeilen im Knoten — je nach Status. */
function knotenZeilen(k) {
  if (k.typ === 'haushalt') return [k.untertitel];
  const zeilen = [kurz(k.untertitel, 34)];
  if (k.mittelbar) {
    zeilen.push(`Wert ${euro(k.gesamtwert)} · in ${kurz(k.enthaltenIn, 16)} enthalten`);
  } else if (k.status === 'ohneWert') {
    zeilen.push('Firmenwert 0 € (überschuldet / ohne Wert)');
  } else if (k.status === 'anteilOffen') {
    zeilen.push(`Wert ${euro(k.gesamtwert)} · Anteil nicht belegt`);
  } else {
    zeilen.push(`Wert ${euro(k.gesamtwert)} · Anteil ${euro(k.wertDurchgerechnet)}`);
  }
  const unten = [];
  unten.push(`durchgerechnet ${prozent(k.durchgerechnet)}`);
  if (k.buergschaft) unten.push(`Bürgschaft ${euro(k.buergschaft.summe)}`);
  zeilen.push(unten.join(' · '));
  if (k.mitgesellschafter) zeilen.push(`Mitges.: ${kurz(k.mitgesellschafter, 30)}`);

  return zeilen;
}

/**
 * @param {ReturnType<import('./beteiligungsStruktur').beteiligungsStruktur>} s
 * @param {{maxBreite?: number}} [opts]
 * @returns {{svg: string, breite: number, hoehe: number}}
 */
export function beteiligungsGrafikSvg(s, opts = {}) {
  const breite = RAND * 2 + s.spalten * B + (s.spalten - 1) * ABSTAND_X;
  const hoehe = RAND * 2 + s.ebenen * H + (s.ebenen - 1) * ABSTAND_Y + 18;
  const pos = new Map();
  for (const k of s.knoten) {
    pos.set(k.id, {
      x: RAND + k.spalte * (B + ABSTAND_X),
      y: RAND + k.ebene * (H + ABSTAND_Y)
    });
  }

  const teile = [];
  // Kanten: rechtwinklig von unten Mitte (Halter) zu oben Mitte (Firma).
  for (const e of s.kanten) {
    const a = pos.get(e.von);
    const z = pos.get(e.nach);
    if (!a || !z) continue;
    const x1 = a.x + B / 2;
    const y1 = a.y + H;
    const x2 = z.x + B / 2;
    const y2 = z.y;
    const ym = y1 + ABSTAND_Y / 2;
    const strich = e.offen ? ' stroke-dasharray="5 4"' : '';
    const farbe = e.offen ? '#b45309' : '#475569';
    teile.push(
      `<path d="M${x1},${y1} V${ym} H${x2} V${y2}" fill="none" stroke="${farbe}" stroke-width="1.6"${strich}/>`
    );
    const lx = x2 + 6;
    const ly = y2 - 10;
    teile.push(
      `<rect x="${lx - 3}" y="${ly - 12}" width="${e.label.length * 6.6 + 8}" height="16" rx="3" fill="#ffffff" stroke="${farbe}" stroke-width="0.8"/>`,
      `<text x="${lx + 1}" y="${ly}" font-size="11" font-weight="700" fill="${farbe}">${esc(e.label)}</text>`
    );
  }
  // Knoten
  for (const k of s.knoten) {
    const p = pos.get(k.id);
    const f = FARBE[k.status] ?? FARBE.ok;
    const strich = k.mittelbar ? ' stroke-dasharray="6 3"' : '';
    teile.push(
      `<g><title>${esc(k.titel)}</title>`,
      `<rect x="${p.x}" y="${p.y}" width="${B}" height="${H}" rx="8" fill="${f.fuell}" stroke="${f.rand}" stroke-width="1.6"${strich}/>`,
      `<text x="${p.x + 10}" y="${p.y + 20}" font-size="13" font-weight="700" fill="${f.text}">${esc(kurz(k.titel, 30))}</text>`
    );
    knotenZeilen(k).forEach((z, i) => {
      teile.push(
        `<text x="${p.x + 10}" y="${p.y + 40 + i * 16}" font-size="11" fill="#334155">${esc(z)}</text>`
      );
    });
    teile.push('</g>');
  }
  // Legende
  const ly = hoehe - 8;
  teile.push(
    `<text x="${RAND}" y="${ly}" font-size="10" fill="#64748b">Linie gestrichelt = Anteil nicht belegt · Rahmen gestrichelt = mittelbar gehalten (Wert in der Mutter enthalten) · rot = ohne Wert · Prozent an der Linie = Anteil des Halters</text>`
  );

  const maxBreite = opts.maxBreite
    ? ` style="max-width:${opts.maxBreite}px;width:100%;height:auto"`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}" font-family="Inter, Arial, sans-serif"${maxBreite}>${teile.join('')}</svg>`;

  return { svg, breite, hoehe };
}
