// ─────────────────────────────────────────────────────────────────────────────
// SeitenKarte + InfoZeile — Bausteine der rechten Spalte in der Fallakte
// (Klassik, EasyKredit, Partner-Antrag). Martin 01.10.2026: „die seitenansicht
// designtechnisch an easyfin anpassen". Vorher: knallblaue Akkordeon-Köpfe
// (#1a83cb) und jede Zeile als eigene Schatten-Karte mit „Label : Wert".
// Jetzt im Stil des Pro-SeitenPanels: weiße Karte, feiner Rahmen, Kopf mit
// Icon + Titel, Inhalt als ruhige Label/Wert-Liste mit Trennlinien.
// Reine Darstellung — Verhalten (auf-/zuklappen) wie das alte Akkordeon.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, ButtonBase, Collapse, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

export function SeitenKarte({
  titel,
  icon,
  rechts,
  aufklappbar = false,
  offen = true,
  onToggle,
  children,
  mb = 2,
  inhaltPadding = 2
}) {
  const kopfInhalt = (
    <Stack
      direction="row"
      alignItems="center"
      gap={1}
      sx={{
        width: '100%',
        minWidth: 0,
        borderBottom: '1px solid #E6F3FA',
        padding: '0.3125rem 0.5rem'
      }}>
      {icon && (
        <Box
          sx={{
            width: 26,
            height: 26,
            flexShrink: 0,
            borderRadius: '6px',
            display: 'grid',
            placeItems: 'center',
            bgcolor: '#E6F3FA',
            color: 'primary.main'
          }}>
          <Icon icon={icon} width={16} />
        </Box>
      )}
      <Typography fontSize={13} fontWeight={700} noWrap sx={{ flex: 1 }}>
        {titel}
      </Typography>
      {rechts}
      {aufklappbar && (
        <Box
          component={Icon}
          icon="tabler:chevron-down"
          width={18}
          sx={{
            flexShrink: 0,
            transition: 'transform .2s ease',
            transform: offen ? 'rotate(180deg)' : 'none'
          }}
        />
      )}
    </Stack>
  );

  return (
    <Box mb={mb} bgcolor="#fff" border="1px solid #E2E6EC" borderRadius="8px" overflow="hidden">
      {aufklappbar ? (
        <ButtonBase
          onClick={onToggle}
          aria-expanded={offen}
          sx={{
            width: '100%',
            px: 2,
            py: 1.25,
            textAlign: 'left',
            justifyContent: 'flex-start',
            '&:hover': { bgcolor: 'var(--ef-flaeche)' },
            '&.Mui-focusVisible': { bgcolor: 'var(--ef-flaeche-stark)' }
          }}>
          {kopfInhalt}
        </ButtonBase>
      ) : (
        <Box px={2} py={1.25}>
          {kopfInhalt}
        </Box>
      )}
      {aufklappbar ? (
        <Collapse in={offen} unmountOnExit={false}>
          <Box borderTop="1px solid var(--ef-rahmen)" p={inhaltPadding}>
            {children}
          </Box>
        </Collapse>
      ) : (
        <Box borderTop="1px solid var(--ef-rahmen)" p={inhaltPadding}>
          {children}
        </Box>
      )}
    </Box>
  );
}

/** Eine Label/Wert-Zeile; `aktion` rechts (z. B. Bearbeiten-Knopf). */
export function InfoZeile({ label, children, aktion, letzte = false }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1.5}
      sx={{
        px: 2,
        py: 1,
        minHeight: 44,
        borderBottom: letzte ? 'none' : '1px solid var(--ef-rahmen)'
      }}>
      <Typography
        fontSize={12}
        fontWeight={600}
        color="var(--ef-text-leise)"
        noWrap
        sx={{ width: 104, flexShrink: 0 }}
        title={typeof label === 'string' ? label : undefined}>
        {label}
      </Typography>
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          fontSize: 13,
          color: 'var(--ef-tinte)',
          '& p': { m: 0, lineHeight: 1.4 }
        }}>
        {children}
      </Box>
      {aktion && <Box sx={{ flexShrink: 0 }}>{aktion}</Box>}
    </Stack>
  );
}

/** Kleiner Icon-Knopf für Zeilenaktionen (Bearbeiten, Kopieren). */
export function ZeilenKnopf({ icon, onClick, titel }) {
  return (
    <ButtonBase
      onClick={onClick}
      title={titel}
      aria-label={titel}
      sx={{
        width: 28,
        height: 28,
        borderRadius: '6px',
        color: 'var(--ef-text-leise)',
        '&:hover': { bgcolor: 'var(--ef-flaeche-stark)', color: 'primary.main' }
      }}>
      <Icon icon={icon} width={15} />
    </ButtonBase>
  );
}

/** Platzhalter „+ Hinzufügen" für leere Rollen. */
export function HinzufuegenLink({ onClick, children }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        gap: 0.5,
        px: 1,
        py: 0.25,
        ml: -1,
        borderRadius: '6px',
        fontSize: 12.5,
        fontWeight: 600,
        color: 'primary.main',
        '&:hover': { bgcolor: 'var(--ef-ton-blau)' }
      }}>
      <Icon icon="tabler:plus" width={14} />
      {children}
    </ButtonBase>
  );
}
