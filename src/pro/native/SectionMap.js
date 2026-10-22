// ─────────────────────────────────────────────────────────────────────────────
// AbschnittKarte — Abschnitt im klassischen EasyFin-Design für die Bereiche
// „Einkommen — Kalkulatoren, Nebeneinkünfte" und „Kinder & Familienleistungen"
// der Pro-Akte.
//
// Martin 30.09.2026: „dieses ist auch noch nicht das design von easyfin nativ,
// bitte anpassen, kein claude design" + „das auch im easyfin design".
//
// Bauform 1:1 wie der Erfassung-Baustein der Vermögensbilanz
// (bilanz-vollausbau/BilanzBausteine.jsx, Commit ca92c7e7) bzw. KlappAbschnitt:
// Primärblau #0177b3, weiße Schrift 15 px, Pfeil LINKS (dreht beim Öffnen),
// 20er-Tabler-Icon, Karte mit Schatten. KEINE Verläufe, KEINE Versalien-
// Minilabels, keine Emojis, keine Pill-Chips, kein farbiger Linksrand.
//
// Zusätzlich hier: HinweisBox (ruhige Hinweiszeile, Ton nur über das Icon),
// AmpelStatus (Ampel als dezentes Icon + Text statt grellem Punkt/Chip) und
// UnterTitel (Zwischenüberschrift 15 px fett innerhalb einer Karte).
// Reine Darstellung — keine Datenpfade, keine Rechenlogik.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Collapse, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { InfoTip } from './InfoTip';

export const EF_BLAU = '#0177b3';

/**
 * InfoTip für den blauen Kartenkopf: dasselbe ⓘ wie überall, nur weiß (das
 * blaue Standard-Icon wäre auf Primärblau unsichtbar). InfoTip selbst bleibt
 * unverändert — die Farbe wird über den Container überschrieben.
 */
export function KopfInfoTip({ text }) {
  if (!text) return null;

  return (
    <Box
      component="span"
      onClick={(e) => e.stopPropagation()}
      sx={{ '& .MuiBox-root': { color: '#fff' }, '& svg': { width: 16, height: 16 } }}>
      <InfoTip text={text} />
    </Box>
  );
}

/**
 * Aufklappbare Karte mit blauem Kopf.
 *
 * Gesteuert (`offen` + `onToggle`) oder ungesteuert (`standardOffen`).
 * `untertitel` und `status` stehen im Kopf und bleiben auch zugeklappt
 * sichtbar (z. B. Ampel-Zusammenfassung der Lebensphasenplanung).
 */
export default function AbschnittKarte({
  icon,
  titel,
  untertitel,
  status,
  offen,
  onToggle,
  standardOffen = true,
  unmountOnExit = false,
  id,
  mb = 2,
  children
}) {
  const gesteuert = typeof offen === 'boolean';
  const [eigenOffen, setEigenOffen] = useState(standardOffen);
  const istOffen = gesteuert ? offen : eigenOffen;
  const umschalten = () => (gesteuert ? onToggle?.(!offen) : setEigenOffen((v) => !v));

  return (
    <Box
      id={id}
      mb={mb}
      sx={{
        borderRadius: '6px',
        overflow: 'hidden',
        backgroundColor: 'var(--ef-karte)',
        boxShadow: '0 2px 6px rgba(47, 43, 61, 0.10)'
      }}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        px={2.5}
        py={1.5}
        role="button"
        tabIndex={0}
        aria-expanded={istOffen}
        onClick={umschalten}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            umschalten();
          }
        }}
        sx={{
          backgroundColor: 'primary.main',
          color: '#fff',
          cursor: 'pointer',
          userSelect: 'none'
        }}>
        <Icon
          icon="tabler:chevron-right"
          width={18}
          style={{
            flexShrink: 0,
            transition: 'transform .15s',
            transform: istOffen ? 'rotate(90deg)' : 'none'
          }}
        />
        {icon ? <Icon icon={icon} width={20} style={{ flexShrink: 0 }} /> : null}
        <Box flex={1} minWidth={0}>
          <Typography color="inherit" fontSize={15} fontWeight={600} lineHeight={1.4}>
            {titel}
          </Typography>
          {untertitel ? (
            <Typography color="inherit" fontSize={14} lineHeight={1.4} sx={{ opacity: 0.9 }}>
              {untertitel}
            </Typography>
          ) : null}
        </Box>
        {status ? (
          <Box display="flex" alignItems="center" gap={0.75} flexShrink={0}>
            {status}
          </Box>
        ) : null}
      </Stack>
      <Collapse in={istOffen} unmountOnExit={unmountOnExit}>
        <Box p={2.5}>{children}</Box>
      </Collapse>
    </Box>
  );
}

/** Zwischenüberschrift innerhalb einer Karte (15 px fett, optional mit Icon). */
export function UnterTitel({ icon, children, rechts, mb = 1.5, mt = 0 }) {
  return (
    <Stack direction="row" alignItems="center" gap={1} mb={mb} mt={mt} flexWrap="wrap">
      {icon ? <Icon icon={icon} width={20} color={EF_BLAU} style={{ flexShrink: 0 }} /> : null}
      <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)">
        {children}
      </Typography>
      {rechts ? (
        <Box ml="auto" display="flex" alignItems="center" gap={1} flexWrap="wrap">
          {rechts}
        </Box>
      ) : null}
    </Stack>
  );
}

const TOENE = {
  info: { icon: 'tabler:info-circle', farbe: EF_BLAU },
  warnung: { icon: 'tabler:alert-triangle', farbe: '#b45309' },
  ok: { icon: 'tabler:circle-check', farbe: '#15803d' },
  fehler: { icon: 'tabler:circle-x', farbe: '#b91c1c' }
};

/**
 * Ruhige Hinweiszeile: neutraler Rahmen, der Ton steckt nur im Icon.
 * Ersetzt die farbigen Pastellboxen (lila/grün/orange/blau).
 */
export function HinweisBox({ ton = 'info', icon, children, mt = 0, mb = 1.5, sx }) {
  const t = TOENE[ton] ?? TOENE.info;

  return (
    <Stack
      direction="row"
      alignItems="flex-start"
      gap={1.25}
      mt={mt}
      mb={mb}
      px={2}
      py={1.25}
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '6px',
        backgroundColor: 'var(--ef-flaeche)',
        ...sx
      }}>
      <Icon
        icon={icon ?? t.icon}
        width={20}
        color={t.farbe}
        style={{ flexShrink: 0, marginTop: 1 }}
      />
      <Box flex={1} minWidth={0} fontSize={14} lineHeight={1.55} color="var(--ef-tinte)">
        {children}
      </Box>
    </Stack>
  );
}

/** Ampelfarbe der Rechenkerne (#16a34a / #f59e0b / #dc2626) → ruhiger Ton + Icon. */
export function ampelTon(farbe) {
  const f = String(farbe ?? '').toLowerCase();
  if (f === '#16a34a') return { icon: 'tabler:circle-check', farbe: '#15803d' };
  if (f === '#f59e0b') return { icon: 'tabler:alert-triangle', farbe: '#b45309' };
  if (f === '#dc2626') return { icon: 'tabler:circle-x', farbe: '#b91c1c' };

  return { icon: 'tabler:help-circle', farbe: '#6b7280' };
}

/**
 * Ampelstatus als dezentes Icon + Text. `weiss` für den blauen Kartenkopf
 * (dort trägt nur das Icon die Form, die Schrift bleibt weiß).
 */
export function AmpelStatus({ farbe, label, weiss = false, fontSize = 14 }) {
  const t = ampelTon(farbe);

  return (
    <Stack direction="row" alignItems="center" gap={0.75} component="span">
      <Icon icon={t.icon} width={18} color={weiss ? '#fff' : t.farbe} style={{ flexShrink: 0 }} />
      <Typography
        component="span"
        fontSize={fontSize}
        fontWeight={600}
        color={weiss ? 'inherit' : t.farbe}>
        {label}
      </Typography>
    </Stack>
  );
}
