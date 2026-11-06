// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — kleine, wiederverwendete Bausteine der Oberfläche.
// Optik 1:1 nach easyhypo-cowork/pages/antragsbeschleuniger.jsx, umgesetzt mit
// MUI-Box/Typography statt roher <div>-Styles.
// ─────────────────────────────────────────────────────────────────────────────
import Box from '@mui/material/Box';

import { AMPEL_META, C, STATUS_META } from './texte';

/** Wert für die Diff-Anzeige lesbar machen. */
export const fmtWert = (v) =>
  v === undefined || v === null || v === ''
    ? '—'
    : typeof v === 'object'
      ? JSON.stringify(v)
      : String(v);

/** Minuten → lesbare Dauer („45 min", „2,5 h", „2 Tage"). */
export function fmtDauer(min) {
  if (!Number.isFinite(min)) return '–';
  if (min < 60) return `${Math.round(min)} min`;
  if (min < 60 * 24) return `${(min / 60).toLocaleString('de-DE', { maximumFractionDigits: 1 })} h`;

  return `${(min / 60 / 24).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Tage`;
}

/** Vorgangs-Label: Antragsteller-Namen mit „ & " verbunden, sonst Fallname. */
export const caseLabel = (c) =>
  (c?.antragsteller ?? [])
    .map((a) => a.name)
    .filter(Boolean)
    .join(' & ') ||
  c?.name ||
  '—';

/** Weiße Panel-Karte mit Überschrift im Original-Stil. */
export function Panel({ titel, kopfRechts, children, sx }) {
  return (
    <Box
      sx={{
        background: C.white,
        border: `1px solid ${C.border}`,
        borderRadius: '10px',
        padding: '14px 16px',
        ...sx
      }}>
      {titel ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            mb: 1.25,
            flexWrap: 'wrap'
          }}>
          <Box
            component="h2"
            // Überschrift wie in EasyBaufi (Theme h6: Roboto, 1.125rem, fett) —
            // Martin 14.09.2026: gleiche Schrift, keine Versalien mehr.
            sx={{
              fontFamily: 'inherit',
              fontSize: '1.125rem',
              fontWeight: 700,
              color: C.g900,
              lineHeight: 1.3,
              m: 0
            }}>
            {titel}
          </Box>
          {kopfRechts}
        </Box>
      ) : null}
      {children}
    </Box>
  );
}

/** Status-Badge einer Variante (geplant/freigegeben/…). */
export function StatusBadge({ status }) {
  const [label, color, bg] = STATUS_META[status] || [status, C.g600, C.g100];

  return (
    <Box
      component="span"
      sx={{
        fontSize: 12,
        fontWeight: 800,
        color,
        background: bg,
        padding: '2px 9px',
        borderRadius: '99px',
        whiteSpace: 'nowrap'
      }}>
      {label}
    </Box>
  );
}

/** Ampel-Badge (gruen|gelb|rot); ohne bekannte Ampel ein neutraler Strich. */
export function AmpelBadge({ ampel, klein }) {
  const meta = AMPEL_META[ampel];
  if (!meta) {
    return (
      <Box component="span" sx={{ fontSize: klein ? 9 : 10, color: C.g500 }}>
        –
      </Box>
    );
  }

  return (
    <Box
      component="span"
      sx={{
        fontSize: klein ? 9 : 10.5,
        fontWeight: 800,
        color: meta[1],
        background: meta[2],
        padding: klein ? '0px 6px' : '2px 10px',
        borderRadius: '99px'
      }}>
      {meta[0]}
    </Box>
  );
}

/** Score-Ring (72×72) — Farbe: ≥100 grün, ≥70 blau, sonst rot. */
export function ScoreRing({ score }) {
  const wert = Number.isFinite(score) ? score : 0;
  const farbe = wert >= 100 ? '#2E7D32' : wert >= 70 ? '#1976D2' : '#C62828';
  const umfang = 2 * Math.PI * 30;

  return (
    <Box sx={{ position: 'relative', width: 72, height: 72, flexShrink: 0 }}>
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r="30" fill="none" stroke={C.g200} strokeWidth="8" />
        <circle
          cx="36"
          cy="36"
          r="30"
          fill="none"
          stroke={farbe}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(Math.max(0, Math.min(100, wert)) / 100) * umfang} ${umfang}`}
          transform="rotate(-90 36 36)"
        />
      </svg>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 15,
          fontWeight: 800,
          color: farbe
        }}>
        {`${wert}%`}
      </Box>
    </Box>
  );
}

/** Kompakter Aktions-Knopf im Original-Stil (farbig, ohne MUI-Theme-Override). */
export function Knopf({ farbe, disabled, onClick, title, klein, children }) {
  return (
    <Box
      component="button"
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      sx={{
        padding: klein ? '4px 12px' : '8px 16px',
        border: 'none',
        borderRadius: klein ? '7px' : '8px',
        background: farbe,
        color: '#fff',
        fontWeight: klein ? 700 : 800,
        fontSize: klein ? 11.5 : 12.5,
        fontFamily: 'inherit',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        flexShrink: 0
      }}>
      {children}
    </Box>
  );
}

/** Unauffälliger Sekundär-Knopf (weiß mit Rahmen). */
export function FlachKnopf({ disabled, onClick, title, children, sx }) {
  return (
    <Box
      component="button"
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      sx={{
        padding: '4px 12px',
        border: `1px solid ${C.g300}`,
        borderRadius: '7px',
        background: C.white,
        fontSize: 12.5,
        fontWeight: 700,
        color: C.g700,
        fontFamily: 'inherit',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        ...sx
      }}>
      {children}
    </Box>
  );
}

/** Einfaches Eingabefeld im Original-Stil. */
export const eingabeStil = {
  height: 34,
  padding: '0 10px',
  border: `1px solid ${C.g300}`,
  borderRadius: '7px',
  fontSize: 14,
  fontFamily: 'inherit',
  outline: 'none',
  background: C.white,
  color: C.g700
};
