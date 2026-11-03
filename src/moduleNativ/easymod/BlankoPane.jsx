// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Reiter „Blankodarlehen" (Verfügbarkeit & Einreichungsweg).
//
// Nativer Nachbau von paintBlankoCards()/blankoVergleichHtml()/
// loadBlankoBibiWissen() aus easyhypo/public/easymod.html (Z. 1095–1255).
// KEINE Konditionsrechnung — die Karte beantwortet nur, ob und wie ein Anbieter
// eingereicht werden kann.
//
// Der gewählte Einreichungsweg ist reiner UI-Zustand: er wird NICHT gespeichert
// und an keinen Fall gebunden (wie im Original; die Design-Doku schlägt ein Feld
// Case.blankoEinreichung vor, das es nicht gibt — siehe offene Punkte).
//
// Der Bibi-Wissensblock ist additiv: Fehler oder leeres Ergebnis lassen ihn
// einfach verschwinden, die Karte bleibt heil.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import { FARBEN, TEXTE, WEG_VERGLEICH } from './konstanten';
import { initialen } from './formatierung';
import { ladeBlankoWissen, logoQuelle } from './datenquelle';

/** Statuschip (Original: blankoStatusChip). */
function StatusChip({ status }) {
  if (status === 'aktiv') {
    return (
      <Chip size="small" label="aktiv" sx={{ height: 22, bgcolor: 'var(--ef-ton-gruen)', color: '#1b5e20' }} />
    );
  }
  if (status === 'eingeschraenkt') {
    return (
      <Chip
        size="small"
        label="eingeschränkt"
        sx={{ height: 22, bgcolor: 'var(--ef-ton-orange)', color: '#e65100' }}
      />
    );
  }

  return <Chip size="small" label="inaktiv" sx={{ height: 22 }} />;
}

/** Logo mit Initialen-Rückfall (kein geratenes Logo). */
function AnbieterLogo({ produkt }) {
  const [fehlt, setzeFehlt] = React.useState(false);
  const quelle = logoQuelle(produkt);
  const kuerzel = String(produkt.anbieter || '?')
    .slice(0, 2)
    .toUpperCase();

  if (!quelle || fehlt) {
    return (
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 1,
          display: 'grid',
          placeItems: 'center',
          background: FARBEN.flaeche,
          border: `1px solid ${FARBEN.rahmen}`,
          fontSize: '.8rem',
          fontWeight: 700,
          color: FARBEN.gedaempft,
          flexShrink: 0
        }}>
        {kuerzel || initialen(produkt.anbieter)}
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={quelle}
      alt={produkt.anbieter}
      loading="lazy"
      onError={() => setzeFehlt(true)}
      sx={{
        width: 40,
        height: 40,
        objectFit: 'contain',
        borderRadius: 1,
        background: 'var(--ef-karte)',
        border: '1px solid var(--ef-rahmen)',
        flexShrink: 0
      }}
    />
  );
}

/** Vergleichstabelle der Einreichungswege (Original: blankoVergleichHtml). */
function WegVergleich({ gewaehlt, hvMoeglich, pfMoeglich, lbs }) {
  const gewaehltSx = { background: 'var(--ef-ton-blau)', fontWeight: 600 };
  const jaNein = (moeglich) => (
    <Box component="span" sx={{ color: moeglich ? '#2e7d32' : '#c62828', fontWeight: 600 }}>
      {moeglich ? '✓ möglich' : '✗ nicht möglich'}
    </Box>
  );

  return (
    <Box sx={{ border: `1px solid ${FARBEN.rahmen}`, borderRadius: 1, overflow: 'hidden' }}>
      <Box
        sx={{
          px: 1.5,
          py: 1,
          background: FARBEN.flaeche,
          borderBottom: `1px solid ${FARBEN.rahmen}`
        }}>
        <Typography sx={{ fontSize: '.76rem', fontWeight: 700, color: '#616161' }}>
          Einreichungswege im Vergleich
        </Typography>
      </Box>
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 420 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontSize: '.72rem', fontWeight: 700, py: 0.75 }}>Merkmal</TableCell>
              <TableCell
                sx={{
                  fontSize: '.72rem',
                  fontWeight: 700,
                  py: 0.75,
                  ...(gewaehlt === 'handelsvertreter' ? gewaehltSx : {})
                }}>
                Handelsvertreter (EasyFin)
                {gewaehlt === 'handelsvertreter' && (
                  <Chip
                    size="small"
                    label="gewählt"
                    sx={{
                      ml: 0.75,
                      height: 18,
                      fontSize: '.62rem',
                      bgcolor: FARBEN.combo,
                      color: '#fff'
                    }}
                  />
                )}
              </TableCell>
              <TableCell
                sx={{
                  fontSize: '.72rem',
                  fontWeight: 700,
                  py: 0.75,
                  ...(gewaehlt === 'plattform' ? gewaehltSx : {})
                }}>
                Plattform (Europace)
                {gewaehlt === 'plattform' && (
                  <Chip
                    size="small"
                    label="gewählt"
                    sx={{
                      ml: 0.75,
                      height: 18,
                      fontSize: '.62rem',
                      bgcolor: FARBEN.combo,
                      color: '#fff'
                    }}
                  />
                )}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {WEG_VERGLEICH.map((z) => (
              <TableRow key={z.merkmal}>
                <TableCell sx={{ fontSize: '.74rem', color: '#616161', py: 0.6 }}>
                  {z.merkmal}
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: '.74rem',
                    py: 0.6,
                    ...(gewaehlt === 'handelsvertreter' ? gewaehltSx : {})
                  }}>
                  {z.verfuegbarkeit ? jaNein(hvMoeglich) : lbs && z.hvLbs != null ? z.hvLbs : z.hv}
                </TableCell>
                <TableCell
                  sx={{
                    fontSize: '.74rem',
                    py: 0.6,
                    ...(gewaehlt === 'plattform' ? gewaehltSx : {})
                  }}>
                  {z.verfuegbarkeit ? jaNein(pfMoeglich) : lbs && z.pfLbs != null ? z.pfLbs : z.pf}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}

/** Eine Anbieterkarte. */
function BlankoKarte({ produkt, gewaehlt, onWeg, onAnfrage }) {
  // Wunschname des Biber-Assistenten — nur der Titel des Wissensblocks wechselt.
  const { name: biberName } = useBiberName();
  const lbs = produkt.auszahlung === 'nur_plattform_mit_rechnung';
  const hvMoeglich = !lbs && (produkt.einreichungswege || []).includes('handelsvertreter');
  const pfMoeglich = (produkt.einreichungswege || []).includes('plattform');
  const [wissen, setzeWissen] = React.useState([]);

  React.useEffect(() => {
    let aktiv = true;
    ladeBlankoWissen(produkt.anbieter).then((liste) => {
      if (aktiv) setzeWissen(liste.slice(0, 6));
    });

    return () => {
      aktiv = false;
    };
  }, [produkt.anbieter]);

  return (
    <Paper variant="outlined" sx={{ mb: 1.5, overflow: 'hidden' }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={1.5}
        flexWrap="wrap"
        sx={{ p: '12px 16px', borderBottom: `1px solid ${FARBEN.rahmen}` }}>
        <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
          <AnbieterLogo produkt={produkt} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: '.95rem', fontWeight: 700, color: FARBEN.text }}>
              {produkt.anbieter}
            </Typography>
            <Typography sx={{ fontSize: '.78rem', color: 'var(--ef-text-leise)' }}>
              {produkt.produktname || 'Blankodarlehen'}
              {produkt.quelle ? ` · Quelle: ${produkt.quelle}` : ''}
            </Typography>
          </Box>
        </Stack>
        <StatusChip status={produkt.status} />
      </Stack>

      <Box
        sx={{
          p: '14px 16px',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2
        }}>
        <Box>
          <Stack direction="row" gap={0.75} flexWrap="wrap" sx={{ mb: 0.5 }}>
            {hvMoeglich && (
              <Chip
                size="small"
                label="Handelsvertreter direkt"
                sx={{ height: 22, bgcolor: 'var(--ef-ton-blau)', color: FARBEN.comboDunkel }}
              />
            )}
            {pfMoeglich && <Chip size="small" label="Plattform" sx={{ height: 22 }} />}
          </Stack>

          {lbs && (
            <Alert severity="error" sx={{ my: 1.25, fontSize: '.78rem' }}>
              <strong>{TEXTE.blankoLbsWarnTitel}</strong> — {TEXTE.blankoLbsWarnText}
            </Alert>
          )}

          <Stack direction="row" gap={1} flexWrap="wrap" sx={{ my: 1.25 }}>
            <Button
              size="small"
              variant={gewaehlt === 'handelsvertreter' ? 'contained' : 'outlined'}
              disabled={!hvMoeglich}
              onClick={() => onWeg(produkt.anbieter, 'handelsvertreter')}
              sx={
                gewaehlt === 'handelsvertreter'
                  ? { bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }
                  : undefined
              }>
              Handelsvertreter (EasyFin)
            </Button>
            <Button
              size="small"
              variant={gewaehlt === 'plattform' ? 'contained' : 'outlined'}
              disabled={!pfMoeglich}
              onClick={() => onWeg(produkt.anbieter, 'plattform')}
              sx={
                gewaehlt === 'plattform'
                  ? { bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }
                  : undefined
              }>
              Plattform (Europace)
            </Button>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap" sx={{ pt: 1.25 }}>
            <Button
              size="small"
              variant="outlined"
              disabled={lbs}
              onClick={() => onAnfrage(produkt, 'handelsvertreter')}>
              Über Handelsvertreter anfragen
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => onAnfrage(produkt, 'plattform')}
              sx={{ bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }}>
              Via Plattform einreichen
            </Button>
          </Stack>

          <Typography
            sx={{
              mt: 1.25,
              pt: 1.25,
              borderTop: `1px dashed ${FARBEN.rahmen}`,
              fontSize: '.78rem',
              color: '#616161',
              lineHeight: 1.5
            }}>
            {produkt.hinweisText || ''}
          </Typography>

          {wissen.length > 0 && (
            <Box
              sx={{
                mt: 1,
                fontSize: '.74rem',
                color: FARBEN.comboDunkel,
                background: 'var(--ef-ton-blau)',
                border: '1px solid #bbdefb',
                borderRadius: 1,
                p: '8px 10px'
              }}>
              <Typography sx={{ fontSize: '.74rem', fontWeight: 700, mb: 0.5 }}>
                {TEXTE.blankoWissenTitel(biberName)}
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2, lineHeight: 1.45 }}>
                {wissen.map((h, i) => (
                  <li key={`${h}-${i}`}>{h}</li>
                ))}
              </Box>
            </Box>
          )}
        </Box>

        <WegVergleich
          gewaehlt={gewaehlt}
          hvMoeglich={hvMoeglich}
          pfMoeglich={pfMoeglich}
          lbs={lbs}
        />
      </Box>
    </Paper>
  );
}

export default function BlankoPane({ produkte, wegWahl, onWeg, onAnfrage }) {
  const liste = produkte || [];

  return (
    <Box>
      <Paper variant="outlined" sx={{ mb: 2, overflow: 'hidden' }}>
        <Box
          sx={{
            px: 2,
            py: 1.5,
            background: `linear-gradient(90deg, ${FARBEN.combo}, ${FARBEN.comboDunkel})`,
            color: '#fff'
          }}>
          <Typography sx={{ fontSize: '.95rem', fontWeight: 700 }}>{TEXTE.blankoTitel}</Typography>
          <Typography sx={{ fontSize: '.76rem', opacity: 0.9 }}>
            {`${TEXTE.blankoSub} · ${liste.length} Anbieter`}
          </Typography>
        </Box>
        <Box sx={{ p: 2 }}>
          <Alert severity="info" sx={{ fontSize: '.8rem' }}>
            {TEXTE.blankoInfo}
          </Alert>
        </Box>
      </Paper>

      {!liste.length ? (
        <Alert severity="info">{TEXTE.blankoLeer}</Alert>
      ) : (
        liste.map((p) => {
          const lbs = p.auszahlung === 'nur_plattform_mit_rechnung';
          const hvMoeglich = !lbs && (p.einreichungswege || []).includes('handelsvertreter');
          // LBS ist auf 'plattform' festgelegt (Original erzwingt das).
          const gewaehlt = lbs
            ? 'plattform'
            : wegWahl[p.anbieter] || (hvMoeglich ? 'handelsvertreter' : 'plattform');

          return (
            <BlankoKarte
              key={p.anbieter}
              produkt={p}
              gewaehlt={gewaehlt}
              onWeg={onWeg}
              onAnfrage={onAnfrage}
            />
          );
        })
      )}
    </Box>
  );
}
