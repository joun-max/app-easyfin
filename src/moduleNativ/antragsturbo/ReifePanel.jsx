// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Panel „Antragsreife" + Panel „Status-Matrix".
// ─────────────────────────────────────────────────────────────────────────────
import Box from '@mui/material/Box';

import { Panel, ScoreRing } from './Bausteine';
import { C, HINWEIS, STATUS_META } from './texte';

/** Eine Fehl-Zeile (Bereichs-Chip + „○ Label"). */
function FehlZeile({ eintrag, warn }) {
  return (
    <Box
      sx={{
        fontSize: 13.5,
        color: warn ? '#6D4C00' : C.g700,
        display: 'flex',
        gap: 0.75,
        alignItems: 'baseline'
      }}
    >
      <Box
        component="span"
        sx={{
          fontSize: 12,
          fontWeight: 800,
          color: warn ? '#6D4C00' : C.g600,
          background: warn ? '#FFF8E1' : C.g100,
          padding: '1px 7px',
          borderRadius: '99px',
          flexShrink: 0
        }}
      >
        {eintrag.bereich}
      </Box>
      <Box component="span">{`○ ${eintrag.label}`}</Box>
    </Box>
  );
}

/** Antragsreife: Score-Ring + Statuszeile + Fehl-Listen. */
export function ReifePanel({ reife }) {
  const hatFehler = (reife?.fehlend?.length ?? 0) > 0 || (reife?.dokumenteFehlen?.length ?? 0) > 0;

  return (
    <Panel titel="Antragsreife (EP2-Pflichtfelder + Kern-Dokumente)">
      {!reife ? (
        <Box sx={{ fontSize: 14, color: C.g500 }}>Antragsreife konnte nicht geladen werden.</Box>
      ) : (
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <ScoreRing score={reife.score} />
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Box
              sx={{
                fontSize: 13.5,
                fontWeight: 800,
                color: reife.schwelleErreicht ? '#2E7D32' : C.g900
              }}
            >
              {reife.schwelleErreicht ? HINWEIS.reifeErreicht : HINWEIS.reifeOffen}
            </Box>
            <Box sx={{ fontSize: 12.5, color: C.g500, margin: '2px 0 8px' }}>
              {HINWEIS.reifeSchwelle}
            </Box>
            {hatFehler ? (
              <Box
                sx={{
                  maxHeight: 180,
                  overflow: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5
                }}
              >
                {(reife.fehlend ?? []).map((f) => (
                  <FehlZeile key={f.feld} eintrag={f} />
                ))}
                {(reife.dokumenteFehlen ?? []).map((f) => (
                  <FehlZeile key={f.feld} eintrag={f} warn />
                ))}
              </Box>
            ) : null}
          </Box>
        </Box>
      )}
    </Panel>
  );
}

/** Status-Matrix: Kachelgrid über ALLE 9 Stati (0-Werte gedimmt). */
export function StatusMatrix({ matrix }) {
  return (
    <Panel titel={`Status-Matrix · ${matrix?.gesamt ?? 0} Variante(n)`}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
          gap: 1
        }}
      >
        {Object.entries(STATUS_META).map(([k, [label, color, bg]]) => {
          const n = matrix?.zaehler?.[k] ?? 0;

          return (
            <Box
              key={k}
              sx={{
                border: `1px solid ${C.g200}`,
                borderRadius: '8px',
                padding: '8px 10px',
                opacity: n ? 1 : 0.55
              }}
            >
              <Box sx={{ fontSize: 20, fontWeight: 800, color: C.g900 }}>{n}</Box>
              <Box
                component="span"
                sx={{
                  fontSize: 12,
                  fontWeight: 800,
                  color,
                  background: bg,
                  padding: '1px 8px',
                  borderRadius: '99px'
                }}
              >
                {label}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Panel>
  );
}
