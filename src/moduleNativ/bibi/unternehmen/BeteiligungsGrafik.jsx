// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Unternehmen — Gesellschafter-Grafiken nach openregister-Vorbild:
// „Einfach" = Donut + Tabelle, „Graph" = Knoten-Baum (Firma oben, Inhaber
// darunter, Kanten mit Anteil). Reines SVG/MUI — bewusst KEINE neue
// Dependency (React Flow o. Ä.), der Bestand ist überschaubar.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Paper, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';

const FARBEN = ['#0177b3', '#5b8def', '#7c5bef', '#16a34a', '#ca8a04', '#dc2626', '#0e9f9f'];

/** Donut: ein Segment je Gesellschafter (SVG, stroke-dasharray-Technik). */
function Donut({ anteile }) {
  const r = 70;
  const umfang = 2 * Math.PI * r;
  const bekannt = anteile.filter((a) => Number.isFinite(a.prozent));
  const summe = bekannt.reduce((s, a) => s + a.prozent, 0);
  let offset = 0;

  if (!bekannt.length) {
    return (
      <Typography sx={{ fontSize: 13.5, color: 'text.secondary', textAlign: 'center', py: 3 }}>
        Keine Quoten im Register erfasst — Anteile unbekannt.
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 1.5 }}>
      <svg width="190" height="190" viewBox="0 0 190 190" role="img" aria-label="Anteilsverteilung">
        <g transform="rotate(-90 95 95)">
          {bekannt.map((a, i) => {
            const laenge = (a.prozent / Math.max(summe, 100)) * umfang;
            const el = (
              <circle
                key={a.name}
                cx="95"
                cy="95"
                r={r}
                fill="none"
                stroke={FARBEN[i % FARBEN.length]}
                strokeWidth="26"
                strokeDasharray={`${laenge} ${umfang - laenge}`}
                strokeDashoffset={-offset}
              />
            );
            offset += laenge;

            return el;
          })}
        </g>
        <text x="95" y="90" textAnchor="middle" fontSize="15" fontWeight="700" fill="#334155">
          {bekannt.length}
        </text>
        <text x="95" y="108" textAnchor="middle" fontSize="10" fill="#64748b">
          {bekannt.length === 1 ? 'Gesellschafter' : 'Gesellschafter'}
        </text>
      </svg>
    </Box>
  );
}

/** Knoten-Baum: Firma oben mittig, Inhaber in einer Reihe darunter. */
function Graph({ firmaName, anteile }) {
  const breite = Math.max(560, anteile.length * 180);
  const knotenB = 160;
  const firmaX = breite / 2 - knotenB / 2;

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <svg
        width={breite}
        height="240"
        viewBox={`0 0 ${breite} 240`}
        role="img"
        aria-label="Gesellschafterstruktur"
      >
        {/* Kanten */}
        {anteile.map((a, i) => {
          const x = 20 + i * ((breite - 40 - knotenB) / Math.max(anteile.length - 1, 1) || 0);
          const xMitte = anteile.length === 1 ? firmaX + knotenB / 2 : x + knotenB / 2;

          return (
            <g key={`k-${a.name}`}>
              <path
                d={`M ${firmaX + knotenB / 2} 62 C ${firmaX + knotenB / 2} 110, ${xMitte} 110, ${xMitte} 158`}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <rect x={xMitte - 26} y={98} width="52" height="18" rx="9" fill="#eef4fb" />
              <text
                x={xMitte}
                y={111}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#0177b3"
              >
                {Number.isFinite(a.prozent) ? `${a.prozent.toFixed(1)} %` : '? %'}
              </text>
            </g>
          );
        })}

        {/* Firmen-Knoten */}
        <g>
          <rect x={firmaX} y={18} width={knotenB} height="44" rx="8" fill="#0177b3" />
          <text
            x={firmaX + knotenB / 2}
            y={44}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#fff"
          >
            {firmaName.length > 24 ? `${firmaName.slice(0, 23)}…` : firmaName}
          </text>
        </g>

        {/* Inhaber-Knoten */}
        {anteile.map((a, i) => {
          const x =
            anteile.length === 1
              ? firmaX
              : 20 + i * ((breite - 40 - knotenB) / Math.max(anteile.length - 1, 1));

          return (
            <g key={`n-${a.name}`}>
              <rect
                x={x}
                y={158}
                width={knotenB}
                height="52"
                rx="8"
                fill="#fff"
                stroke="#e2e8f0"
                strokeWidth="1.5"
              />
              <text x={x + 10} y={180} fontSize="11" fontWeight="700" fill="#334155">
                {a.name.length > 22 ? `${a.name.slice(0, 21)}…` : a.name}
              </text>
              <text x={x + 10} y={197} fontSize="10" fill="#64748b">
                {a.art === 'firma' ? '🏢 Gesellschaft' : '👤 Person'}
                {a.ort ? ` · ${a.ort}` : ''}
              </text>
            </g>
          );
        })}
      </svg>
    </Box>
  );
}

export default function BeteiligungsGrafik({ firmaName, gesellschafter }) {
  const [ansicht, setAnsicht] = useState('einfach');
  const anteile = (gesellschafter || []).map((g) => ({
    name: g.name,
    art: g.art,
    ort: g.ort,
    prozent: Number.isFinite(g.prozentAnteil) ? g.prozentAnteil : NaN
  }));

  if (!anteile.length) return null;

  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderColor: '#e2e6ec' }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={ansicht}
          onChange={(_e, v) => v && setAnsicht(v)}
          sx={{
            '& .MuiToggleButton-root': { textTransform: 'none', px: 1.5, py: 0.25, fontSize: 13.5 }
          }}
        >
          <ToggleButton value="einfach">Einfach</ToggleButton>
          <ToggleButton value="graph">Graph</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      {ansicht === 'einfach' ? (
        <Donut anteile={anteile} />
      ) : (
        <Graph firmaName={firmaName} anteile={anteile} />
      )}
    </Paper>
  );
}
