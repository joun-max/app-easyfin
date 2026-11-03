// ─────────────────────────────────────────────────────────────────────────────
// „Öffnen"-Knopf für Bestandsdokumente (blau direkt / AMEISE).
//
// Ersetzt den früheren `<a href="/api/vertraege/dokumente/<id>/datei">`: eine
// reine Browser-Navigation trägt keinen Authorization-Header, und der
// Cookie-Rückfall der Route scheitert auf der Vorserie (401 „Sitzung ungültig
// oder abgelaufen") — siehe bestandsdokumentOeffnen() in datenquelle.js.
//
// Der Tab wird SYNCHRON im Klick geöffnet und erst danach befüllt; ein
// window.open() nach dem await gilt dem Browser als nicht nutzerinitiiert und
// wird als Popup blockiert.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

import { bestandsdokumentOeffnen } from './datenquelle';

/** Gemeinsamer Klick-Weg: Tab synchron öffnen, dann mit Bearer befüllen. */
function useOeffnen(dokumentId) {
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');

  const klick = async () => {
    setFehler('');
    setLaeuft(true);
    // Vor dem await öffnen, sonst greift der Popup-Blocker.
    const tab = typeof window !== 'undefined' ? window.open('', '_blank') : null;
    try {
      await bestandsdokumentOeffnen(dokumentId, tab);
    } catch (e) {
      setFehler(e?.message || 'Dokument konnte nicht geöffnet werden');
    } finally {
      setLaeuft(false);
    }
  };

  return { laeuft, fehler, klick };
}

/**
 * Dateiname als klickbarer Text (Vertragsansicht) — gleiche Optik wie der
 * frühere `<a>`, aber mit dem Bearer-Weg.
 */
export function DokumentOeffnenLink({ dokumentId, name, farbe = 'inherit' }) {
  const { laeuft, fehler, klick } = useOeffnen(dokumentId);

  const inhalt = (
    <Box
      component="button"
      type="button"
      onClick={klick}
      disabled={laeuft}
      sx={{
        flex: 1,
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        textAlign: 'left',
        textDecoration: 'none',
        color: fehler ? 'error.main' : 'inherit',
        background: 'none',
        border: 0,
        p: 0,
        font: 'inherit',
        cursor: laeuft ? 'default' : 'pointer',
        '&:hover': { textDecoration: laeuft ? 'none' : 'underline' }
      }}
    >
      <Typography as="span" variant="body2" color={fehler ? 'error' : farbe}>
        {name}
      </Typography>
    </Box>
  );

  return fehler ? (
    <Tooltip title={fehler} arrow>
      {inhalt}
    </Tooltip>
  ) : (
    inhalt
  );
}

/**
 * @param {{dokumentId: string, size?: string, variant?: string,
 *   mitIcon?: boolean, kinder?: React.ReactNode}} p
 */
export default function DokumentOeffnenButton({
  dokumentId,
  size = 'small',
  variant = 'outlined',
  mitIcon = false,
  kinder = 'Öffnen'
}) {
  const { laeuft, fehler, klick } = useOeffnen(dokumentId);

  const knopf = (
    <Button
      size={size}
      variant={variant}
      color={fehler ? 'error' : 'primary'}
      disabled={laeuft}
      onClick={klick}
      startIcon={
        mitIcon ? <Icon icon={laeuft ? 'mdi:loading' : 'mdi:download'} width={16} /> : null
      }
    >
      {laeuft ? 'Lädt …' : fehler ? 'Fehler' : kinder}
    </Button>
  );

  return fehler ? (
    <Tooltip title={fehler} arrow>
      <span>{knopf}</span>
    </Tooltip>
  ) : (
    knopf
  );
}
