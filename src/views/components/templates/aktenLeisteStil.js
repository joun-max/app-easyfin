// ─────────────────────────────────────────────────────────────────────────────
// Einheitliche Knopfform der Aktenleiste (Fallseite, rechts oben).
//
// Martin 01.10.2026: „diese ansicht einheitlicher designen" — EP2-Menü,
// EasyDocs, Antragsarena, Angebote und der Umschalter Klassisch/Pro tragen
// dieselbe Höhe (34 px), Schrift (14 px) und Farbe (EasyFin-Primärblau
// #0177b3, FARBE.primaer). Eine Stelle, damit die Knöpfe nicht wieder
// auseinanderlaufen.
// ─────────────────────────────────────────────────────────────────────────────
import { FARBE } from '@/pro/native/module/bilanz-vollausbau/bilanzKonstanten';

export const AKTEN_KNOPF_HOEHE = 34;

/** sx für MUI-Button variant="outlined" in der Aktenleiste. */
export const aktenKnopfSx = {
  height: AKTEN_KNOPF_HOEHE,
  px: 1.5,
  fontSize: 14,
  fontWeight: 600,
  lineHeight: 1,
  textTransform: 'none',
  whiteSpace: 'nowrap',
  color: FARBE.primaer,
  borderColor: FARBE.primaer,
  '& .MuiButton-startIcon': { mr: 0.75 },
  '& .MuiButton-endIcon': { ml: 0.5 },
  '&:hover': { borderColor: FARBE.primaerDunkel, bgcolor: 'var(--ef-ton-blau, #eff6ff)' }
};

/** sx für die ToggleButtons Klassisch/Pro (gleiche Höhe/Schrift). */
export const aktenToggleSx = {
  height: AKTEN_KNOPF_HOEHE,
  px: 2,
  fontSize: 14,
  fontWeight: 600,
  lineHeight: 1,
  textTransform: 'none',
  color: FARBE.primaer,
  borderColor: FARBE.primaer,
  '&.Mui-selected, &.Mui-selected:hover': { color: '#fff', bgcolor: FARBE.primaer },
  '&:hover': { bgcolor: 'var(--ef-ton-blau, #eff6ff)' }
};
