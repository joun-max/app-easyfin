// ─────────────────────────────────────────────────────────────────────────────
// Zusatzangaben · eine aufklappbare Bankzeile
//
// Port der Original-Mechanik bankZusatzGruppe() (easybaufi-workflow.html
// Z. 2708–2716): Logoleiste + Titel links, „+" zum Aufklappen rechts. Hier auf
// MUI-Accordion, wie PruefungenTab.jsx es für die Prüfungs-Akkordeons tut.
//
// Unterschiede zum Original — bewusst:
//   · Die Logos kommen aus der Europace-Plakette bzw. /api/bibi/banken/logo
//     (bankLogos.js), nicht aus der hartkodierten _BANKS-Kachelliste.
//   · Jede Zeile zeigt ihren Füllstand (x/y) — im Original musste man jede
//     Gruppe aufklappen, um zu sehen, ob etwas drinsteht.
//   · Jedes Feld trägt einen HERKUNFTS-CHIP: aus welcher Quelle (Original-
//     Gruppe, Klassisch-Formular, Bibi) es stammt und ob es additiv ist. Das
//     ist die Antwort auf den Attrappen-Befund: man sieht dem Feld an, ob
//     dahinter ein echter EP2-Pfad steht.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Chip,
  Grid,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import FeldKatalog from '../../FeldKatalog';
import { liesPfad } from '../../feldWerkzeuge';
import { logoFehler, logoUrl } from './bankLogos';

const PRIMAER = '#0177b3';

function BankLogo({ bank }) {
  const { url, quelle } = logoUrl(bank);
  // Anzeige-Name des Bibi-Moduls (Wunschname des Vermittlers) — Route
  // /api/bibi/banken/logo und quelle-Werte bleiben unverändert.
  const { name: biberName } = useBiberName();

  return (
    <Tooltip
      title={`${bank.name}${bank.plakette ? ` · Plakette ${bank.plakette}` : ''} · Logoquelle: ${
        quelle === 'europace' ? 'europace2.de' : `${biberName}-Bankenkatalog`
      }`}>
      <Box
        component="img"
        src={
          'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgNDggNDgiPgoJPHBhdGggZD0iTTAgMGg0OHY0OEgweiIgZmlsbD0ibm9uZSIgLz4KCTxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik01LjUgMzcuMzgyaDM3VjQyLjVoLTM3em0zNy0yMi44MTdMMjQgNS41TDUuNSAxNC41NjV2NC42ODNoMzd6bS0zNyAwaDExLjY1NW0xMy42OSAwSDQyLjUiIC8+Cgk8Y2lyY2xlIGN4PSIyNCIgY3k9IjEyLjYxNSIgcj0iMi42OTYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIC8+Cgk8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJNMTguMTYyIDE5LjI0OHYxOC4xMzRNMTMuOTUgMTkuMjQ4djE4LjEzNE05LjczOSAxOS4yNDh2MTguMTM0bTIwLjA5OSAwVjE5LjI0OG00LjIxMiAxOC4xMzRWMTkuMjQ4bTQuMjExIDE4LjEzNFYxOS4yNDgiIC8+Cjwvc3ZnPgo='
        } // url
        alt={bank.name}
        onError={logoFehler(bank.name)}
        sx={{
          width: 26,
          height: 26,
          borderRadius: 0.75,
          objectFit: 'contain',
          background: 'var(--ef-karte)',
          border: '1px solid var(--ef-rahmen)',
          p: '2px'
        }}
      />
    </Tooltip>
  );
}

/** Chip mit der Herkunft eines Feldes (Fundstelle + additiv-Kennzeichnung). */
function HerkunftsChip({ feld }) {
  const additiv = feld.additiv === true;
  const text = feld.herkunft || 'Herkunft nicht dokumentiert';
  const kurz = additiv ? 'additiv · kein EP2-Pfad' : text.split(' · ')[0];

  return (
    <Tooltip title={`${text}${additiv ? ' — Ablage unter proAnalyse.zusatzangaben' : ''}`}>
      <Chip
        size="small"
        variant="outlined"
        label={kurz}
        sx={{
          mt: 0.5,
          height: 18,
          fontSize: 12,
          color: additiv ? 'var(--ef-ton-text-gelb)' : '#4b5563',
          borderColor: additiv ? '#fde68a' : '#e5e7eb',
          bgcolor: additiv ? '#fffbeb' : 'transparent',
          '& .MuiChip-label': { px: 0.75 }
        }}
      />
    </Tooltip>
  );
}

/**
 * Ein Feld = FeldKatalog mit genau einem Feld plus Herkunfts-Chip darunter.
 * FeldKatalog bleibt damit die einzige Stelle, die Eingaben rendert und
 * committet (Blur-Commit → Autosave der Fallseite).
 */
function FeldMitHerkunft({ feld, daten, onAenderung }) {
  return (
    <Grid item {...(feld.spalten ?? { xs: 12, sm: 6, md: 4 })}>
      <Box sx={{ '& > .MuiBox-root': { mb: 0 } }}>
        <FeldKatalog
          felder={[{ ...feld, spalten: { xs: 12 } }]}
          daten={daten}
          onAenderung={onAenderung}
          spalten={{ xs: 12 }}
        />
      </Box>
      <Stack direction="row" alignItems="center" gap={0.5} flexWrap="wrap">
        <HerkunftsChip feld={feld} />
        {feld.hinweis ? (
          <Tooltip title={feld.hinweis}>
            <Box component="span" sx={{ display: 'inline-flex', mt: 0.5, color: 'var(--ef-text-sehr-leise)' }}>
              <Icon icon="tabler:info-circle" width={14} />
            </Box>
          </Tooltip>
        ) : null}
      </Stack>
    </Grid>
  );
}

/** Felder nach optionaler Untergruppe (feld.gruppe) bündeln — Reihenfolge bleibt. */
function nachUntergruppe(felder) {
  const ordnung = [];
  const buendel = new Map();
  felder.forEach((feld) => {
    const name = feld.gruppe ?? '';
    if (!buendel.has(name)) {
      buendel.set(name, []);
      ordnung.push(name);
    }
    buendel.get(name).push(feld);
  });

  return ordnung.map((name) => ({ name, felder: buendel.get(name) }));
}

export default function BankZeile({
  gruppe,
  felder,
  haushaltFelder,
  anzeigen,
  stand,
  daten,
  onAenderung,
  haushaltTitel
}) {
  const offen = gruppe.status === 'offen';
  const banken = gruppe.banken ?? [];
  const { name: biberName } = useBiberName();

  return (
    <Accordion
      disableGutters
      sx={{
        mb: 1,
        border: '1px solid var(--ef-rahmen)',
        borderRadius: 1,
        '&:before': { display: 'none' }
      }}>
      <AccordionSummary expandIcon={<Icon icon="tabler:plus" width={16} />}>
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" width="100%">
          <Stack direction="row" alignItems="center" gap={0.5}>
            {banken.map((bank) => (
              <BankLogo key={`${gruppe.id}-${bank.name}`} bank={bank} />
            ))}
            {gruppe.weitereBanken ? (
              <Chip
                size="small"
                label={gruppe.weitereBanken}
                sx={{ height: 24, fontSize: 12, bgcolor: 'var(--ef-ton-blau)' }}
              />
            ) : null}
          </Stack>
          <Typography fontSize={13.5} fontWeight={700} sx={{ ml: 0.5 }}>
            {gruppe.titel}
          </Typography>
          {gruppe.quelle === 'bibi' ? (
            <Chip
              size="small"
              label={`aus ${biberName}`}
              sx={{ height: 24, fontSize: 12, bgcolor: 'var(--ef-ton-blau)', color: '#7C3AED' }}
            />
          ) : null}
          <Box ml="auto" pr={1}>
            {offen ? (
              <Chip
                size="small"
                label="offen — Felder unbekannt"
                sx={{ height: 24, fontSize: 12, bgcolor: 'var(--ef-ton-gelb)', color: 'var(--ef-ton-text-gelb)' }}
              />
            ) : (
              <Chip
                size="small"
                variant="outlined"
                label={`${stand.gefuellt}/${stand.gesamt}`}
                sx={{
                  height: 20,
                  fontSize: 12,
                  color: stand.gefuellt > 0 ? PRIMAER : '#9ca3af',
                  borderColor: stand.gefuellt > 0 ? PRIMAER : '#e5e7eb'
                }}
              />
            )}
          </Box>
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        {gruppe.hinweis ? (
          <Alert severity={offen ? 'warning' : 'info'} sx={{ mb: 2, fontSize: 14 }}>
            {gruppe.hinweis}
          </Alert>
        ) : null}

        {gruppe.herkunft ? (
          <Typography fontSize={12.5} color="text.secondary" mb={2}>
            Quelle: {gruppe.herkunft}
            {gruppe.ep2Typ ? ` · EP2-Typ ${gruppe.ep2Typ}` : ''}
            {gruppe.providerTyp ? ` · EP2-Typ ${gruppe.providerTyp}` : ''}
          </Typography>
        ) : null}

        {anzeigen?.length ? (
          <Grid container spacing={2} mb={2}>
            {anzeigen.map((a) => (
              <Grid item xs={12} sm={6} md={4} key={a.pfad}>
                <Typography fontSize={12.5} color="text.secondary">
                  {a.label}
                </Typography>
                <Typography fontSize={13.5} fontWeight={600}>
                  {String(liesPfad(daten, a.pfad) ?? '—')}
                </Typography>
                {a.hinweis ? (
                  <Typography fontSize={12.5} color="text.secondary">
                    {a.hinweis}
                  </Typography>
                ) : null}
              </Grid>
            ))}
          </Grid>
        ) : null}

        {nachUntergruppe(felder ?? []).map((block) => (
          <Box key={block.name || 'standard'} mb={2}>
            {block.name ? (
              <Typography fontWeight={600} fontSize={14} mb={1}>
                {block.name}
              </Typography>
            ) : null}
            <Grid container spacing={2}>
              {block.felder.map((feld) => (
                <FeldMitHerkunft
                  key={feld.pfad}
                  feld={feld}
                  daten={daten}
                  onAenderung={onAenderung}
                />
              ))}
            </Grid>
          </Box>
        ))}

        {haushaltFelder?.length ? (
          <Box mt={1}>
            <Typography fontWeight={600} fontSize={14} mb={1}>
              {haushaltTitel ?? 'Haushalt'}
            </Typography>
            <Grid container spacing={2}>
              {haushaltFelder.map((feld) => (
                <FeldMitHerkunft
                  key={feld.pfad}
                  feld={feld}
                  daten={daten}
                  onAenderung={onAenderung}
                />
              ))}
            </Grid>
          </Box>
        ) : null}

        {!offen && !(felder ?? []).length && !(haushaltFelder ?? []).length ? (
          <Typography fontSize={14} color="text.secondary">
            Für diese Bankgruppe sind keine Felder hinterlegt.
          </Typography>
        ) : null}
      </AccordionDetails>
    </Accordion>
  );
}
