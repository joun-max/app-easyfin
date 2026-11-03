// ─────────────────────────────────────────────────────────────────────────────
// „Weitere Kontaktmöglichkeit" — Portalauswahl, Profilsuche und Kontaktliste.
// Original: easybaufi-workflow.html Z. 3358–3367 (UI) und 10338–10426 (Logik).
// Datenhaltung wie im Original: EIN String „Art: Wert · Art: Wert" — hier unter
// proAnalyse.antragsteller.at<n>.kontaktWeitere (rückwärtskompatibel parsebar).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  IconButton,
  Link,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import {
  atMoreContactAdd,
  atMoreContactP,
  KONTAKT_ARTEN,
  smEntfernen,
  smHinzufuegen,
  smLinkFuer,
  smParse,
  smSuchUrl
} from './kontaktPortale';

export default function KontaktWeitere({ proPfad, daten, aendere, personName }) {
  const [art, setArt] = React.useState(KONTAKT_ARTEN[0]);
  const [wert, setWert] = React.useState('');
  const [hinweis, setHinweis] = React.useState('');

  const pfad = `${proPfad}.moreContacts`;
  const roh = liesPfad(daten, pfad) ?? '';
  const eintraege = roh;
  console.log('roh', roh);
  const suchen = () => {
    const url = smSuchUrl(art, wert, personName);
    if (!url) {
      setHinweis('Bitte Handle/Link eingeben oder erst den Namen des Antragstellers erfassen');

      return;
    }
    setHinweis('');
    window.open(url, '_blank', 'noopener');
  };

  const hinzufuegen = () => {
    if (!String(wert).trim()) {
      setHinweis('Bitte erst Link, Handle oder Nummer eingeben');

      return;
    }
    setHinweis('');
    aendere(pfad, atMoreContactAdd(roh, art, wert));
    setWert('');
  };

  return (
    <Box mb={3}>
      <Typography fontWeight={600} fontSize={14} mb={1.5}>
        Weitere Kontaktmöglichkeit
      </Typography>
      <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
        <TextField
          select
          size="small"
          label="Art"
          value={art}
          onChange={(e) => setArt(e.target.value)}
          sx={{ minWidth: 170 }}>
          {KONTAKT_ARTEN.map((a) => (
            <MenuItem key={a} value={a}>
              {a}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          sx={{ flex: 1, minWidth: 200 }}
          placeholder="Profil-Link, @Handle oder Nummer"
          value={wert}
          onChange={(e) => setWert(e.target.value)}
        />
        <Tooltip title="Profil im Portal suchen (öffnet Suche mit Name/Handle)">
          <span>
            <Button
              size="small"
              variant="outlined"
              sx={{ textTransform: 'none' }}
              startIcon={<Icon icon="tabler:search" />}
              onClick={suchen}>
              Suchen
            </Button>
          </span>
        </Tooltip>
        <Button
          size="small"
          variant="contained"
          sx={{ textTransform: 'none', background: '#0177b3' }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={hinzufuegen}>
          Hinzufügen
        </Button>
      </Stack>
      {hinweis ? (
        <Typography fontSize={12.5} color="warning.main" mt={0.75}>
          {hinweis}
        </Typography>
      ) : null}

      {eintraege.length ? (
        <Stack gap={0.5} mt={1}>
          {eintraege.map((e, i) => {
             const art = e['@type'];
             const wert = e.value;
            const url = smLinkFuer(e.art, e.wert);

            return (
              <Stack
                key={`${e.art}-${e.wert}-${i}`}
                direction="row"
                alignItems="center"
                gap={1}
                px={1.25}
                py={0.5}
                border={1}
                borderColor="divider"
                borderRadius={1}
                sx={{ background: 'var(--ef-flaeche)', fontSize: 13.5 }}>
                <Box component="span" fontWeight={700} color="text.secondary" minWidth={96}>
                  {art}
                </Box>
                {url ? (
                  <Link
                    href={url}
                    target="_blank"
                    rel="noopener"
                    sx={{ wordBreak: 'break-all', color: '#0177b3' }}>
                    {wert}
                  </Link>
                ) : (
                  <Box component="span">{wert}</Box>
                )}
                <Box flex={1} />
                <Tooltip title="Eintrag entfernen">
                  <IconButton size="small" onClick={() => aendere(pfad, atMoreContactP(roh, i))}>
                    <Icon icon="tabler:x" width={14} />
                  </IconButton>
                </Tooltip>
              </Stack>
            );
          })}
        </Stack>
      ) : null}
    </Box>
  );
}
