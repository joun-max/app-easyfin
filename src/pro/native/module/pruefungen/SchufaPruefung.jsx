// ─────────────────────────────────────────────────────────────────────────────
// SCHUFA-Bonitätsprüfung AT1 / AT2 — Nativ-UI.
//
// Port von runSchufaEasyBaufi / renderSchufaScore / renderSchufaGesamt /
// updateSchufaButtonsAvailability / openSchufaZugangModal / schufaZugangSetzen /
// schufaServiceLinkSenden sowie des Erfassungsmarkups
// (easybaufi-workflow.html L3881–3985, L16920–17150).
//
// ⚠ Es gibt KEINE technische SCHUFA-Schnittstelle. Der Abfrage-Button setzt im
// Original simulierte Werte; hier ist er ausdrücklich als „Demo-Werte
// einsetzen" beschriftet und schreibt einen Demo-Marker mit ins Ergebnis.
// Verbindlich ist die manuelle Nacherfassung nach Auskunft der Hausverwaltung.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import {
  DISCLAIMER_SCHUFA_DEMO,
  FARBEN,
  SCHUFA_EINWILLIGUNG_AT2_LABEL,
  SCHUFA_EINWILLIGUNG_AT2_ZUSATZ,
  SCHUFA_EINWILLIGUNG_LABEL,
  SCHUFA_EINWILLIGUNG_TIPP,
  SCHUFA_EINWILLIGUNG_ZUSATZ
} from './rechtstexte';
import {
  EINTRAEGE_OPTIONEN,
  SCHUFA_EINMALPREIS,
  bewerteSchufaGesamt,
  bewerteSchufaScore,
  schufaButtonFreigabe
} from './schufaRegeln';
import { anmietTexte, getProvider, leererAnmietStatus } from './anmietungKartei';
import { VERSAND_AKTIV } from './AnmietungsKartei';

const SCHUFA_BASIS = 'proAnalyse.pruefungen.schufa';
const ANMIET_BASIS = 'proAnalyse.pruefungen.anmietung';

/** Demo-Werte des Originals (Score 959/941, Ausfall 0,64 % / 1,2 %). */
const DEMO = {
  1: { score: 959, ausfall: '0.64', eintraege: 'keine' },
  2: { score: 941, ausfall: '1.2', eintraege: 'keine' }
};

function ScoreBlock({ b }) {
  if (!b) return null;

  return (
    <Box bgcolor={b.bg} border={`1px solid ${b.brd}`} borderRadius="7px" p="10px 13px" mt={1}>
      <Stack direction="row" alignItems="center" gap={1.25} mb={1}>
        <Box flex={1}>
          <Stack direction="row" alignItems="baseline" gap={0.75}>
            <Typography fontSize={22} fontWeight={900} color={b.col} fontFamily="inherit">
              {b.score}
            </Typography>
            <Typography fontSize={14} fontWeight={700} color={b.col}>
              {b.kat}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={b.bar}
            sx={{
              height: 6,
              borderRadius: 3,
              mt: 0.5,
              bgcolor: FARBEN.g200,
              '& .MuiLinearProgress-bar': { bgcolor: b.col }
            }}
          />
        </Box>
        {b.ausfall !== null && (
          <Box textAlign="right">
            <Typography fontSize={12} color={FARBEN.g500}>
              Ausfallw.
            </Typography>
            <Typography fontSize={14} fontWeight={700} color={b.col}>
              {b.ausfall} %
            </Typography>
          </Box>
        )}
      </Stack>
      <Stack direction="row" gap={0.75} flexWrap="wrap" alignItems="center">
        {b.eintragChip && (
          <Chip
            size="small"
            label={b.eintragChip.text}
            sx={{
              fontSize: 12.5,
              height: 20,
              bgcolor: b.eintragChip.bg,
              color: b.eintragChip.col,
              fontWeight: 700
            }}
          />
        )}
        {b.harteEintr && (
          <Typography fontSize={12.5} color={FARBEN.rot} fontWeight={600}>
            → Kreditvergabe stark gefährdet!
          </Typography>
        )}
      </Stack>
    </Box>
  );
}

export default function SchufaPruefung({ daten, aendere, at2Vorhanden = false, kunde = {} }) {
  const [zugangFuer, setZugangFuer] = useState(null);
  const [meldung, setMeldung] = useState(null);

  const feld = (at, k) => liesPfad(daten, `${SCHUFA_BASIS}.at${at}.${k}`) ?? '';
  const setz = (at, k, v) => aendere(`${SCHUFA_BASIS}.at${at}.${k}`, v === '' ? undefined : v);
  const anmiet = (at) => liesPfad(daten, `${ANMIET_BASIS}.at${at}`) ?? leererAnmietStatus();

  const werte = (at) => ({
    score: feld(at, 'score'),
    ausfall: feld(at, 'ausfall'),
    eintraege: feld(at, 'eintraege')
  });

  const gesamt = bewerteSchufaGesamt(werte(1), at2Vorhanden ? werte(2) : {});

  const abfragen = (at) => {
    const s = anmiet(at);
    const prov = getProvider(s.providerId);
    const gate = schufaButtonFreigabe(s, prov?.name);

    if (!gate.bestaetigt) {
      setMeldung({
        art: 'warning',
        text: prov
          ? `⚠ AT${at} muss erst über die Anmietungskartei (${prov.name}) der SCHUFA-Abfrage zustimmen`
          : '⚠ Erst eine angeschlossene Hausverwaltung freischalten lassen und auswählen — dann ist die SCHUFA-Anfrage möglich'
      });

      return;
    }
    if (!gate.zugang) {
      setZugangFuer(at);

      return;
    }
    if (!feld(at, 'einwilligung')) {
      setMeldung({ art: 'warning', text: `Bitte zuerst Einwilligung AT${at} bestätigen` });

      return;
    }

    const d = DEMO[at];
    setz(at, 'score', d.score);
    setz(at, 'ausfall', d.ausfall);
    setz(at, 'eintraege', d.eintraege);
    setz(at, 'datum', new Date().toISOString().slice(0, 10));
    setz(at, 'quelle', 'demo');
    setMeldung({
      art: 'info',
      text: `Demo-Werte für AT${at} eingesetzt (Score ${d.score}) — ${DISCLAIMER_SCHUFA_DEMO}`
    });
  };

  const zugangSetzen = (at, art, beleg) => {
    aendere(`${ANMIET_BASIS}.at${at}.schufaZugang`, art);
    if (beleg) aendere(`${ANMIET_BASIS}.at${at}.schufaZugangBeleg`, beleg);
    setZugangFuer(null);
    setMeldung({ art: 'success', text: `SCHUFA-Zugang für AT${at} freigeschaltet (${art}).` });
  };

  const serviceLinkSenden = async (at) => {
    if (!kunde.mobil && !kunde.email) {
      setMeldung({ art: 'warning', text: 'Weder Mobilnummer noch E-Mail des Kunden erfasst.' });

      return;
    }
    if (!VERSAND_AKTIV) {
      setMeldung({
        art: 'warning',
        text: 'Versand-Gate ist aus (NEXT_PUBLIC_PRUEFUNGEN_VERSAND) — es wurde nichts versendet.'
      });

      return;
    }
    try {
      const r = await fetch('/api/pro/pruefungen/service-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobil: kunde.mobil,
          email: kunde.email,
          name: kunde.name,
          antragsteller: at
        })
      });
      const d = await r.json().catch(() => null);
      setMeldung({
        art: d?.sms || d?.mail ? 'success' : 'warning',
        text: `SMS ${d?.sms ? '✓' : d?.smsGrund || '✗'} · Mail ${d?.mail ? '✓' : d?.mailGrund || '✗'}`
      });
    } catch {
      setMeldung({ art: 'error', text: 'Kauflink konnte nicht gesendet werden.' });
    }
  };

  // Bewusst eine Funktion, KEINE verschachtelte Komponente: eine im Render
  // neu definierte Komponente würde bei jedem Tastendruck neu gemountet und
  // den Fokus aus den Eingabefeldern werfen.
  const karte = (at) => {
    const s = anmiet(at);
    const prov = getProvider(s.providerId);
    const gate = schufaButtonFreigabe(s, prov?.name);
    const b = bewerteSchufaScore(werte(at));

    return (
      <Box
        bgcolor="var(--ef-karte)"
        border={`1.5px solid ${at === 1 ? '#bfdbfe' : FARBEN.border}`}
        borderRadius="8px"
        p="13px 15px"
        height="100%"
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.25}>
          <Box>
            <Stack direction="row" alignItems="center" gap={0.75}>
              <Typography fontSize={14} fontWeight={700}>
                🔎 Antragsteller {at} (AT{at})
              </Typography>
              {feld(at, 'score') ? (
                <Chip
                  size="small"
                  label="✓ Abgefragt"
                  sx={{
                    fontSize: 12,
                    height: 20,
                    bgcolor: 'var(--ef-ton-gruen)',
                    color: FARBEN.gruenD
                  }}
                />
              ) : null}
              {at === 2 && (
                <Chip size="small" label="Optional" sx={{ fontSize: 12, height: 24 }} />
              )}
            </Stack>
            <Typography fontSize={12.5} color={FARBEN.g500} mt={0.25}>
              {at === 1
                ? 'Kompaktauskunft · Kreditanfrage Immobilie'
                : 'Nur wenn AT2 am Kredit beteiligt'}
            </Typography>
          </Box>
          <Tooltip title={gate.titel} arrow>
            <span>
              <Button
                size="small"
                variant="contained"
                onClick={() => abfragen(at)}
                sx={{ textTransform: 'none', opacity: gate.opacity, whiteSpace: 'nowrap' }}
              >
                SCHUFA abfragen
              </Button>
            </span>
          </Tooltip>
        </Stack>

        <Tooltip title={at === 1 ? SCHUFA_EINWILLIGUNG_TIPP : ''} arrow>
          <Box
            p="8px 10px"
            bgcolor={at === 1 ? '#eff6ff' : FARBEN.g50}
            border={`1px solid ${at === 1 ? '#bfdbfe' : FARBEN.border}`}
            borderRadius="6px"
            mb={1}
          >
            <FormControlLabel
              sx={{ alignItems: 'flex-start', m: 0 }}
              control={
                <Checkbox
                  size="small"
                  checked={!!feld(at, 'einwilligung')}
                  onChange={(e) => setz(at, 'einwilligung', e.target.checked)}
                />
              }
              label={
                <Box>
                  <Typography fontSize={13.5} color={FARBEN.g700}>
                    {at === 1 ? SCHUFA_EINWILLIGUNG_LABEL : SCHUFA_EINWILLIGUNG_AT2_LABEL}
                  </Typography>
                  <Typography fontSize={12.5} color={FARBEN.g400}>
                    {at === 1 ? SCHUFA_EINWILLIGUNG_ZUSATZ : SCHUFA_EINWILLIGUNG_AT2_ZUSATZ}
                  </Typography>
                </Box>
              }
            />
          </Box>
        </Tooltip>

        <Box mt={1} pt={1} borderTop={`1px solid ${FARBEN.border}`}>
          <Typography
            fontSize={12.5}
            fontWeight={700}
            color={FARBEN.g500}

            letterSpacing=".04em"
            mb={1}
          >
            Ergebnis manuell hinterlegen
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={12} sm={6}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="SCHUFA-Score (1–999)"
                placeholder="z.B. 960"
                inputProps={{ min: 1, max: 999 }}
                value={feld(at, 'score')}
                onChange={(e) => setz(at, 'score', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="Ausfallwahrscheinlichkeit (%)"
                placeholder="z.B. 0.64"
                inputProps={{ step: 0.01 }}
                value={feld(at, 'ausfall')}
                onChange={(e) => setz(at, 'ausfall', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                size="small"
                fullWidth
                label="Einträge / Negativmerkmale"
                value={feld(at, 'eintraege')}
                onChange={(e) => setz(at, 'eintraege', e.target.value)}
              >
                <MenuItem value="">
                  <em>– wählen –</em>
                </MenuItem>
                {EINTRAEGE_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                size="small"
                fullWidth
                type="date"
                label="Abfragedatum"
                InputLabelProps={{ shrink: true }}
                value={String(feld(at, 'datum') ?? '').slice(0, 10)}
                onChange={(e) => setz(at, 'datum', e.target.value)}
              />
            </Grid>
          </Grid>
          <ScoreBlock b={b} />
          {feld(at, 'quelle') === 'demo' && (
            <Typography fontSize={12} color={FARBEN.rot} mt={0.75}>
              {DISCLAIMER_SCHUFA_DEMO}
            </Typography>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Box>
      {meldung && (
        <Alert severity={meldung.art} sx={{ mb: 2, fontSize: 13.5 }} onClose={() => setMeldung(null)}>
          {meldung.text}
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} md={at2Vorhanden ? 6 : 12}>
          {karte(1)}
        </Grid>
        {at2Vorhanden && (
          <Grid item xs={12} md={6}>
            {karte(2)}
          </Grid>
        )}
      </Grid>

      {gesamt && (
        <Box
          mt={2}
          p="12px 16px"
          bgcolor="var(--ef-karte)"
          border={`1.5px solid ${FARBEN.border}`}
          borderRadius="8px"
        >
          <Typography
            fontSize={12.5}
            fontWeight={700}
            color={FARBEN.g500}

            letterSpacing=".04em"
            mb={1}
          >
            Gesamtbewertung Haushalt
          </Typography>
          <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap">
            <Box>
              <Typography fontSize={12} color={FARBEN.g500}>
                Maßgeblicher Score (Min.)
              </Typography>
              <Typography fontSize={20} fontWeight={800} color={gesamt.col} fontFamily="inherit">
                {gesamt.minScore}
              </Typography>
            </Box>
            {gesamt.at2Score > 0 && (
              <Box>
                <Typography fontSize={12} color={FARBEN.g500}>
                  AT1 / AT2
                </Typography>
                <Typography fontSize={15} fontWeight={700} color={FARBEN.g700}>
                  {gesamt.at1Score} / {gesamt.at2Score}
                </Typography>
              </Box>
            )}
            <Box>
              <Typography fontSize={12} color={FARBEN.g500}>
                Bewertung
              </Typography>
              <Typography fontSize={14} fontWeight={700} color={gesamt.col}>
                {gesamt.kat}
              </Typography>
            </Box>
            {gesamt.harteNeg && (
              <Box
                flex={1}
                p="7px 12px"
                bgcolor={FARBEN.rotBg}
                border="1px solid #fca5a5"
                borderRadius="5px"
              >
                <Typography fontSize={14} color={FARBEN.rot} fontWeight={700}>
                  ⚠ Negativeinträge vorhanden – Kredit gefährdet!
                </Typography>
              </Box>
            )}
          </Stack>
        </Box>
      )}

      {/* Kosten-Gate-Dialog */}
      <Dialog
        open={zugangFuer !== null}
        onClose={() => setZugangFuer(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>
          SCHUFA-Zugang freischalten (AT{zugangFuer})
        </DialogTitle>
        <DialogContent>
          <Typography fontSize={14} color={FARBEN.g700} mb={2}>
            Die Bonitätsabfrage über die Anmietungskartei ist kostenpflichtig. Es gibt drei Wege:
          </Typography>
          <Stack gap={1.5}>
            <Box border={`1px solid ${FARBEN.border}`} borderRadius="7px" p={1.5}>
              <Typography fontSize={14} fontWeight={700} mb={0.5}>
                1. EasyService-Paket „Basis" des Kunden
              </Typography>
              <Typography fontSize={12.5} color={FARBEN.g600} mb={1}>
                Der Kunde hat bereits die Servicepauschale — der Vermittler bestätigt das manuell.
              </Typography>
              <Button
                size="small"
                variant="contained"
                sx={{ textTransform: 'none' }}
                onClick={() => zugangSetzen(zugangFuer, 'basis')}
              >
                Basis-Paket bestätigen
              </Button>
            </Box>

            <Box border={`1px solid ${FARBEN.border}`} borderRadius="7px" p={1.5}>
              <Typography fontSize={14} fontWeight={700} mb={0.5}>
                2. Einmalzahlung {SCHUFA_EINMALPREIS.toFixed(2).replace('.', ',')} €
              </Typography>
              <Alert severity="warning" sx={{ fontSize: 12.5, mb: 1 }}>
                PayPal-Anbindung ist in der Suite noch nicht gebaut (kein /api/zahlung/paypal/*).
                Zahlung außerhalb abwickeln und hier als Beleg erfassen.
              </Alert>
              <Button
                size="small"
                variant="outlined"
                sx={{ textTransform: 'none' }}
                onClick={() => zugangSetzen(zugangFuer, 'bezahlt', 'manuell erfasst')}
              >
                Zahlung manuell als erfolgt erfassen
              </Button>
            </Box>

            <Box border={`1px solid ${FARBEN.border}`} borderRadius="7px" p={1.5}>
              <Typography fontSize={14} fontWeight={700} mb={0.5}>
                3. EasyService-Kauflink an den Kunden senden
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Icon icon="tabler:send" />}
                sx={{ textTransform: 'none' }}
                onClick={() => serviceLinkSenden(zugangFuer)}
              >
                Kauflink per Mail &amp; SMS senden
              </Button>
              {!VERSAND_AKTIV && (
                <Typography fontSize={12} color={FARBEN.gelb} mt={0.75}>
                  Versand-Gate aus — es geht derzeit nichts raus.
                </Typography>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button sx={{ textTransform: 'none' }} onClick={() => setZugangFuer(null)}>
            Schließen
          </Button>
        </DialogActions>
      </Dialog>

      <Typography fontSize={12} color="text.secondary" mt={2} display="block">
        Hausverwaltung: {anmietTexte(anmiet(1).providerId).providerName} · {DISCLAIMER_SCHUFA_DEMO}
      </Typography>
    </Box>
  );
}
