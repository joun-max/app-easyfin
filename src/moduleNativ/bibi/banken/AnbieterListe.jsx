// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — linke Spalte der Kartei (282 px, Original-Maß).
//
// Nativer Nachbau der linken Spalte aus ProduktanbieterTab() (bibi-modul.html
// Z. 6105–6290). Die Filterlogik ist 1:1 übernommen und TRAGEND:
//
//   gefiltert = banken.filter(b =>
//     (!suche || b.name.toLowerCase().includes(suche.toLowerCase())) &&
//     (gruppe === 'alle' || superGroup(b.kategorie) === gruppe))
//
// Gesucht wird AUSSCHLIESSLICH im Namen — nicht in Kategorie, Notizen, Domain
// oder Kontakten. Keine Sortierung, keine Umlautnormalisierung, kein Trimmen:
// die Reihenfolge ist die Speicherreihenfolge der Datenbank.
//
// Die Chip-Zähler beziehen sich BEWUSST auf den Gesamtbestand, nicht auf die
// laufende Suche — ein Chip kann „127" zeigen, während die Liste leer ist.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { FARBEN, PROVIDER_GROUPS } from './konstanten';
import { TEXTE } from './texte';
import { logoUrl } from './datenquelle';

/** Ein Gruppen-Chip mit Live-Zähler. */
function GruppenChip({ gruppe, aktiv, anzahl, onWaehlen }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={() => onWaehlen(gruppe.key)}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        px: 1,
        py: 0.4,
        borderRadius: 999,
        cursor: 'pointer',
        fontSize: '.66rem',
        fontWeight: 500,
        fontFamily: 'inherit',
        border: `0.5px solid ${aktiv ? FARBEN.primaer : FARBEN.rahmen}`,
        bgcolor: aktiv ? FARBEN.primaer : 'var(--ef-karte)',
        color: aktiv ? '#fff' : FARBEN.textLeise
      }}
    >
      {gruppe.label}
      <Box
        component="span"
        sx={{
          fontSize: '.6rem',
          px: 0.5,
          borderRadius: 999,
          bgcolor: aktiv ? 'rgba(255,255,255,0.25)' : FARBEN.flaeche,
          color: aktiv ? '#fff' : FARBEN.textSehrLeise
        }}
      >
        {anzahl}
      </Box>
    </Box>
  );
}

export default function AnbieterListe({
  banken,
  auswahlId,
  onWaehlen,
  onAnlegen,
  onBausparTarifpflege
}) {
  const [suche, setSuche] = React.useState('');
  const [gruppe, setGruppe] = React.useState('alle');

  // Zähler über den GESAMTBESTAND (Original: groupCounts, Z. 6054).
  const zaehler = React.useMemo(() => {
    const c = { alle: banken.length };
    banken.forEach((b) => {
      c[b.gruppe] = (c[b.gruppe] || 0) + 1;
    });

    return c;
  }, [banken]);

  const gefiltert = banken.filter(
    (b) =>
      (!suche || b.name.toLowerCase().includes(suche.toLowerCase())) &&
      (gruppe === 'alle' || b.gruppe === gruppe)
  );

  return (
    <Box
      sx={{
        width: { xs: '100%', md: 282 },
        flexShrink: 0,
        bgcolor: 'var(--ef-karte)',
        borderRight: { md: `0.5px solid ${FARBEN.rahmen}` },
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0
      }}
    >
      <Box sx={{ px: 1.75, pt: 1.5, pb: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography sx={{ fontSize: '.78rem', fontWeight: 600 }}>Anbieter</Typography>
          <Box
            component="span"
            sx={{
              fontSize: '.66rem',
              color: FARBEN.textSehrLeise,
              bgcolor: FARBEN.flaeche,
              px: 0.9,
              borderRadius: 999
            }}
          >
            {gefiltert.length}
          </Box>
        </Stack>

        <TextField
          size="small"
          fullWidth
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder={TEXTE.suchePlatzhalter}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon icon="tabler:search" width={14} />
              </InputAdornment>
            )
          }}
        />

        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap mt={1}>
          {PROVIDER_GROUPS.map((g) => (
            <GruppenChip
              key={g.key}
              gruppe={g}
              aktiv={gruppe === g.key}
              anzahl={zaehler[g.key] || 0}
              onWaehlen={setGruppe}
            />
          ))}
        </Stack>
      </Box>

      {gruppe === 'bausparkassen' && onBausparTarifpflege ? (
        <Box sx={{ px: 1.75, pb: 1.25 }}>
          <Button
            fullWidth
            variant="contained"
            size="small"
            title="Bauspar-Tarife pflegen (EasyMod-Tarifpflege)"
            sx={{
              textTransform: 'none',
              bgcolor: FARBEN.primaer,
              '&:hover': { bgcolor: FARBEN.primaerDunkel }
            }}
            onClick={onBausparTarifpflege}
          >
            {TEXTE.bausparTarifpflege}
          </Button>
        </Box>
      ) : null}

      <Box sx={{ px: 1.75, pb: 1.25 }}>
        <Button
          fullWidth
          size="small"
          startIcon={<Icon icon="tabler:plus" width={15} />}
          sx={{ textTransform: 'none', color: FARBEN.primaer }}
          onClick={onAnlegen}
        >
          {TEXTE.anbieterHinzufuegen}
        </Button>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflowY: 'auto', px: 0.75, py: 1, maxHeight: { md: '70vh' } }}>
        {gefiltert.length === 0 ? (
          <Typography
            sx={{
              textAlign: 'center',
              py: 4,
              px: 1.75,
              color: FARBEN.textSehrLeise,
              fontSize: '.73rem'
            }}
          >
            {TEXTE.listeLeer}
          </Typography>
        ) : (
          gefiltert.map((b) => (
            <Box
              key={b.id}
              onClick={() => onWaehlen(b.id)}
              sx={{
                display: 'grid',
                gridTemplateColumns: '30px 1fr',
                gap: 1.15,
                alignItems: 'center',
                px: 1,
                py: 0.75,
                borderRadius: 1,
                cursor: 'pointer',
                bgcolor: auswahlId === b.id ? '#e7f3fa' : 'transparent',
                '&:hover': { bgcolor: auswahlId === b.id ? '#e7f3fa' : FARBEN.flaeche }
              }}
            >
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: 1,
                  bgcolor: b.farbe,
                  overflow: 'hidden',
                  flexShrink: 0
                }}
              >
                <Box
                  component="img"
                  src={b.logoUrl || logoUrl({ bankId: b.id })}
                  alt=""
                  loading="lazy"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    borderRadius: 'inherit',
                    bgcolor: 'var(--ef-karte)',
                    display: 'block'
                  }}
                />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: '.75rem',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {b.name}
                </Typography>
                <Typography sx={{ fontSize: '.63rem', color: FARBEN.textSehrLeise }}>
                  {b.kategorie} · {b.anzahlProdukte} Prod.
                </Typography>
              </Box>
            </Box>
          ))
        )}
      </Box>
    </Box>
  );
}
