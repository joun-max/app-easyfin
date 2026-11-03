// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Unternehmen — BEZIEHUNGEN als ein Netz (Redesign 03.08.2026):
// zentraler Firmenknoten, Gesellschafter strahlen von oben ein, Beteiligungen
// nach unten, Management links — ein Blick statt drei Tabellen.
// Reines SVG (statisches Radial-Layout), keine Graph-Library.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Typography } from '@mui/material';

const FARBE = {
  firma: '#0f2f4b',
  gesellschafter: '#0177b3',
  beteiligung: '#0e9f6e',
  management: '#7c5bd0',
  kante: '#c7d2e0',
  text: '#0f172a',
  textLeise: '#64748b'
};

function kuerze(text, max) {
  const t = String(text || '');

  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

/** Knoten-Kärtchen mit Punkt-Legende-Farbe. */
function Knoten({ x, y, breite, hoehe, farbe, titel, untertitel, prozent }) {
  return (
    <g>
      <rect
        x={x - breite / 2}
        y={y - hoehe / 2}
        width={breite}
        height={hoehe}
        rx="10"
        fill="#fff"
        stroke={farbe}
        strokeWidth="1.6"
      />
      <circle cx={x - breite / 2 + 13} cy={y} r="4" fill={farbe} />
      <text x={x - breite / 2 + 24} y={y - 2} fontSize="11" fontWeight="700" fill={FARBE.text}>
        {kuerze(titel, 20)}
      </text>
      <text x={x - breite / 2 + 24} y={y + 11} fontSize="9.5" fill={FARBE.textLeise}>
        {kuerze(untertitel, 26)}
      </text>
      {prozent != null ? (
        <>
          <rect
            x={x + breite / 2 - 46}
            y={y - hoehe / 2 - 9}
            width="44"
            height="18"
            rx="9"
            fill={farbe}
          />
          <text
            x={x + breite / 2 - 24}
            y={y - hoehe / 2 + 4}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#fff"
          >
            {prozent}
          </text>
        </>
      ) : null}
    </g>
  );
}

/**
 * @param {{firmaName:string, gesellschafter:Array, beteiligungen:Array, management:Array}} props
 */
export default function BeziehungsNetz({
  firmaName,
  gesellschafter = [],
  beteiligungen = [],
  management = []
}) {
  const oben = gesellschafter.slice(0, 6);
  const unten = beteiligungen.slice(0, 6);
  const links = management.slice(0, 5);

  if (!oben.length && !unten.length && !links.length) {
    return (
      <Typography sx={{ fontSize: 14, color: FARBE.textLeise, fontStyle: 'italic' }}>
        Noch keine Beziehungen erfasst — Gesellschafterlisten und Beteiligungen kommen mit der
        Dokumenten-Extraktion (Phase 2), Management mit dem Registerabruf.
      </Typography>
    );
  }

  const B = 900;
  const KB = 180; // Knotenbreite
  const KH = 40;
  const zentrumX = links.length ? B / 2 + 60 : B / 2;
  const zentrumY = 170;
  const H = unten.length ? 340 : 240;

  const spreiz = (n, mitte, abstand) =>
    Array.from({ length: n }, (_, i) => mitte + (i - (n - 1) / 2) * abstand);

  const obenXs = spreiz(oben.length, zentrumX, Math.min(200, (B - 160) / Math.max(oben.length, 1)));
  const untenXs = spreiz(
    unten.length,
    zentrumX,
    Math.min(200, (B - 160) / Math.max(unten.length, 1))
  );
  const linksYs = spreiz(links.length, zentrumY, 52);

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <svg width={B} height={H} viewBox={`0 0 ${B} ${H}`} role="img" aria-label="Beziehungsnetz">
        {/* Kanten Gesellschafter → Firma */}
        {oben.map((g, i) => (
          <path
            key={`kg-${i}`}
            d={`M ${obenXs[i]} ${58} C ${obenXs[i]} ${105}, ${zentrumX} ${zentrumY - 70}, ${zentrumX} ${zentrumY - 26}`}
            fill="none"
            stroke={FARBE.kante}
            strokeWidth="1.5"
          />
        ))}
        {/* Kanten Firma → Beteiligungen */}
        {unten.map((b, i) => (
          <path
            key={`kb-${i}`}
            d={`M ${zentrumX} ${zentrumY + 26} C ${zentrumX} ${zentrumY + 70}, ${untenXs[i]} ${H - 100}, ${untenXs[i]} ${H - 62}`}
            fill="none"
            stroke={FARBE.kante}
            strokeWidth="1.5"
          />
        ))}
        {/* Kanten Management → Firma (gestrichelt: Organ, kein Eigentum) */}
        {links.map((m, i) => (
          <path
            key={`km-${i}`}
            d={`M ${150} ${linksYs[i]} C ${230} ${linksYs[i]}, ${zentrumX - 170} ${zentrumY}, ${zentrumX - KB / 2 - 4} ${zentrumY}`}
            fill="none"
            stroke={FARBE.kante}
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />
        ))}

        {/* Gesellschafter (oben) */}
        {oben.map((g, i) => (
          <Knoten
            key={`g-${g.name}`}
            x={obenXs[i]}
            y={38}
            breite={KB}
            hoehe={KH}
            farbe={FARBE.gesellschafter}
            titel={g.name}
            untertitel={
              g.art === 'firma'
                ? `Gesellschaft${g.ort ? ` · ${g.ort}` : ''}`
                : `Person${g.ort ? ` · ${g.ort}` : ''}`
            }
            prozent={Number.isFinite(g.prozentAnteil) ? `${g.prozentAnteil.toFixed(1)} %` : '? %'}
          />
        ))}

        {/* Management (links) */}
        {links.map((m, i) => (
          <Knoten
            key={`m-${m.name}`}
            x={90}
            y={linksYs[i]}
            breite={160}
            hoehe={KH}
            farbe={FARBE.management}
            titel={m.name}
            untertitel={m.rolle || 'Organ'}
          />
        ))}

        {/* Zentraler Firmenknoten */}
        <g>
          <rect
            x={zentrumX - KB / 2}
            y={zentrumY - 26}
            width={KB}
            height="52"
            rx="12"
            fill={FARBE.firma}
          />
          <text
            x={zentrumX}
            y={zentrumY - 2}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="#fff"
          >
            {kuerze(firmaName, 22)}
          </text>
          <text x={zentrumX} y={zentrumY + 14} textAnchor="middle" fontSize="9.5" fill="#9fb6c9">
            Unternehmen
          </text>
        </g>

        {/* Beteiligungen (unten) */}
        {unten.map((b, i) => (
          <Knoten
            key={`b-${b.name}`}
            x={untenXs[i]}
            y={H - 42}
            breite={KB}
            hoehe={KH}
            farbe={FARBE.beteiligung}
            titel={b.name}
            untertitel="Beteiligung"
            prozent={Number.isFinite(b.prozentAnteil) ? `${b.prozentAnteil.toFixed(1)} %` : '? %'}
          />
        ))}
      </svg>

      {/* Legende */}
      <Box sx={{ display: 'flex', gap: 2.5, mt: 0.5, flexWrap: 'wrap' }}>
        {[
          ['Gesellschafter', FARBE.gesellschafter],
          ['Management (Organ)', FARBE.management],
          ['Beteiligungen', FARBE.beteiligung]
        ].map(([label, farbe]) => (
          <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 9, height: 9, borderRadius: '50%', background: farbe }} />
            <Typography sx={{ fontSize: 12.5, color: FARBE.textLeise }}>{label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
