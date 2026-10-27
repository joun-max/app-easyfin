// ─────────────────────────────────────────────────────────────────────────────
// „🏢 Firmenbeteiligungen" — Nativ-Port von openBeteiligungModal / nbCalc /
// saveBeteiligung / removeBeteiligung / renderBeteiligungen / syncFromEasyBIZ
// (easybaufi-workflow.html Z. 9841–9990).
//
// Gegenüber der generischen Erfassung in VermoegensBilanz.jsx (PositionsListe +
// BETEILIGUNG_FELDER) ergänzt dieser Block:
//   • ABGELEITETEN Anteilswert  = Gesamtwert × Anteil / 100 (nbCalc)
//     — im Original ist das eine Rechnung, kein Tippfeld. Ein Tippfehler
//       wanderte sonst ungeprüft in die Aktiva (computeHaushaltBilanz summiert
//       genau `anteilswert`).
//   • Bewertungsmethode, Stand (ts) und Quelle (EasyBIZ / Manuell)
//   • Rechtsform/Methode als Auswahllisten statt Freitext
//   • Übernahme aus der EasyBIZ-Firmenwertermittlung (window._beteiligungAsset,
//     Senderseite: src/moduleNativ/easybiz/Firmenwert.jsx Z. 123)
//   • Markierung „als Vermögen ansetzen"
//
// Bilanz-Kopplung: `anteilswert` ist der Wert, den die Bilanz summiert. Ist
// „als Vermögen ansetzen" abgewählt, steht dort 0; der ermittelte Wert bleibt
// in `anteilswertVoll` sichtbar erhalten. So bleibt die bestehende
// Rechenschicht (proAnalyseRechnen.js) unverändert gültig.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Badge, Karte, TEAL_D, fmt, monoSx, useHinweis } from './bausteine';
import { RECHTSFORM_OPTS } from './beteiligtenModell';
import { P_ANALYSE } from './haushaltsModell';
import { liesPfad } from '../../feldWerkzeuge';
import { BETEILIGUNG_VERMOEGEN_HINWEIS, EASYBIZ_KEIN_WERT, EASYBIZ_PFAD_HINWEIS } from './texte';

export const PFAD_BETEILIGUNGEN = `${P_ANALYSE}.beteiligungen`;

/** Bewertungsmethoden wörtlich aus openBeteiligungModal (Original Z. 9884). */
export const METHODE_OPTS = [
  'EBITDA-Multiplikator',
  'Ertragswert',
  'Substanzwert',
  'DCF',
  'Marktwert / Einigung'
];

const heuteDe = () => new Date().toLocaleDateString('de-DE');

/** nbCalc (Original Z. 9912): anteilswert = gesamtwert × anteil / 100. */
export function anteilswertAus(gesamtwert, anteil) {
  return (Number(gesamtwert) || 0) * ((Number(anteil) || 0) / 100);
}

/** Bilanzwirksamen und ermittelten Wert konsistent halten. */
function mitWerten(eintrag) {
  const voll = anteilswertAus(eintrag.gesamtwert, eintrag.anteil);
  const alsVermoegen = eintrag.alsVermoegen === undefined ? true : !!eintrag.alsVermoegen;

  return { ...eintrag, alsVermoegen, anteilswertVoll: voll, anteilswert: alsVermoegen ? voll : 0 };
}

export default function FirmenBeteiligungen({ daten, aendere, melde: meldeExtern }) {
  const { melde: meldeIntern, leiste } = useHinweis();
  const melde = meldeExtern ?? meldeIntern;
  const roh = liesPfad(daten, PFAD_BETEILIGUNGEN);
  const liste = Array.isArray(roh) ? roh : [];

  const schreibe = (neu) => aendere(PFAD_BETEILIGUNGEN, neu);

  const setze = (index, key, wert) =>
    schreibe(liste.map((e, i) => (i === index ? mitWerten({ ...e, [key]: wert }) : e)));

  const anlegen = () =>
    schreibe([
      ...liste,
      mitWerten({
        id: `pos-${Date.now()}`,
        firma: '',
        rechtsform: 'GmbH',
        hrNr: '',
        methode: 'EBITDA-Multiplikator',
        gesamtwert: '',
        anteil: '',
        alsVermoegen: true,
        ts: heuteDe(),
        quelle: 'Manuell'
      })
    ]);

  const loeschen = (index) => {
    if (!window.confirm('Firmenbeteiligung wirklich löschen?')) return;
    schreibe(liste.filter((_e, i) => i !== index));
  };

  /** syncFromEasyBIZ (Original Z. 9841) — OHNE Demo-Fallback. */
  const ausEasyBiz = () => {
    const daten2 = typeof window !== 'undefined' ? window._beteiligungAsset : null;
    if (!daten2 || !Number(daten2.gesamtwert)) {
      melde(EASYBIZ_KEIN_WERT, 'warn');

      return;
    }
    const idx = liste.findIndex(
      (b) => String(b?.firma ?? '').trim() === String(daten2.firma ?? '').trim()
    );
    if (idx >= 0) {
      const alt = liste[idx];
      const anteil =
        alt.anteil !== '' && alt.anteil != null
          ? alt.anteil
          : Number(daten2.gesamtwert)
            ? (Number(daten2.anteilswert) / Number(daten2.gesamtwert)) * 100
            : '';
      schreibe(
        liste.map((e, i) =>
          i === idx
            ? mitWerten({
                ...e,
                gesamtwert: Number(daten2.gesamtwert) || 0,
                anteil,
                methode: daten2.methode || e.methode,
                ts: daten2.ts || heuteDe(),
                quelle: 'EasyBIZ'
              })
            : e
        )
      );
    } else {
      const anteil = Number(daten2.gesamtwert)
        ? (Number(daten2.anteilswert) / Number(daten2.gesamtwert)) * 100
        : '';
      schreibe([
        ...liste,
        mitWerten({
          id: `pos-${Date.now()}`,
          firma: daten2.firma || '',
          rechtsform: 'GmbH',
          hrNr: '',
          gesamtwert: Number(daten2.gesamtwert) || 0,
          anteil,
          methode: daten2.methode || '',
          ts: daten2.ts || heuteDe(),
          alsVermoegen: true,
          quelle: 'EasyBIZ'
        })
      ]);
    }
    melde('✓ Firmenbeteiligungen synchronisiert', 'ok');
  };

  const summe = liste.reduce((s, b) => s + (Number(b?.anteilswert) || 0), 0);
  const klein = { size: 'small', fullWidth: true };

  return (
    <Box>
      {meldeExtern ? null : leiste}
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
        <Typography fontSize={14} fontWeight={700}>
          🏢 Firmenbeteiligungen ({liste.length})
        </Typography>
        <Button
          size="small"
          sx={{ ml: 'auto', textTransform: 'none' }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={anlegen}
        >
          Hinzufügen
        </Button>
        <Button
          size="small"
          variant="outlined"
          sx={{ textTransform: 'none' }}
          startIcon={<Icon icon="tabler:external-link" />}
          onClick={ausEasyBiz}
        >
          EasyBIZ ↗
        </Button>
      </Stack>

      {liste.length === 0 ? (
        <Typography fontSize={14} color="var(--ef-text-sehr-leise)" mb={1}>
          Noch keine Beteiligung erfasst. {EASYBIZ_PFAD_HINWEIS}
        </Typography>
      ) : null}

      {liste.map((bRoh, i) => {
        const b = mitWerten(bRoh);

        return (
          <Karte key={b.id ?? i} sx={{ mb: 1.5 }}>
            <Stack direction="row" alignItems="center" gap={1} mb={1} flexWrap="wrap">
              <Typography variant="caption" fontWeight={600} color="text.secondary">
                Beteiligung {i + 1}
              </Typography>
              {b.quelle ? (
                <Badge
                  text={b.quelle}
                  bg={b.quelle === 'EasyBIZ' ? '#ede9fe' : '#F3F4F6'}
                  farbe={b.quelle === 'EasyBIZ' ? 'var(--ef-ton-text-lila)' : '#4B5563'}
                />
              ) : null}
              {b.ts ? (
                <Typography fontSize={12} color="var(--ef-text-sehr-leise)">
                  Stand {b.ts}
                </Typography>
              ) : null}
              <Tooltip title="Beteiligung löschen">
                <IconButton size="small" sx={{ ml: 'auto' }} onClick={() => loeschen(i)}>
                  <Icon icon="tabler:trash" width={16} />
                </IconButton>
              </Tooltip>
            </Stack>

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  label="Firma"
                  value={b.firma ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'firma', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  select
                  label="Rechtsform"
                  value={b.rechtsform ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'rechtsform', e.target.value)}
                >
                  {RECHTSFORM_OPTS.map((o) => (
                    <MenuItem key={o} value={o}>
                      {o}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  label="HR-Nummer"
                  value={b.hrNr ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'hrNr', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  select
                  label="Bewertungsmethode"
                  value={b.methode ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'methode', e.target.value)}
                >
                  {METHODE_OPTS.map((o) => (
                    <MenuItem key={o} value={o}>
                      {o}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Unternehmenswert (Gesamt)"
                  type="number"
                  value={b.gesamtwert ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'gesamtwert', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Eigener Anteil (%)"
                  type="number"
                  value={b.anteil ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'anteil', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box
                  p="10px 14px"
                  borderRadius="7px"
                  sx={{ background: '#0177b3', color: 'var(--ef-karte)' }}
                >
                  <Typography
                    fontSize={12}

                    letterSpacing=".06em"
                    sx={{ opacity: 0.65 }}
                  >
                    Wert des eigenen Anteils
                  </Typography>
                  <Typography fontSize={20} fontWeight={800} sx={monoSx}>
                    {fmt(b.anteilswertVoll)} €
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            <FormControlLabel
              sx={{ mt: 0.5 }}
              control={
                <Checkbox
                  size="small"
                  checked={!!b.alsVermoegen}
                  onChange={(e) => setze(i, 'alsVermoegen', e.target.checked)}
                />
              }
              label={<Typography fontSize={12.5}>Als Vermögen in die Bilanz ansetzen</Typography>}
            />
          </Karte>
        );
      })}

      <Stack direction="row" justifyContent="space-between" mt={1}>
        <Typography fontSize={13.5} color="text.secondary">
          {BETEILIGUNG_VERMOEGEN_HINWEIS}
        </Typography>
        <Typography fontSize={14} fontWeight={800} color={TEAL_D} sx={monoSx}>
          {fmt(summe)} €
        </Typography>
      </Stack>
    </Box>
  );
}
