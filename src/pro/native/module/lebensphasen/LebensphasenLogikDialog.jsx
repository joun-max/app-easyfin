// ─────────────────────────────────────────────────────────────────────────────
// LebensphasenLogikDialog — Pflege der bankspezifischen Prüfparameter der
// Lebensphasenplanung (BankRegel »Lebensphasenplanung«, regelKlasse 'annahme').
//
// Aufrufer: LebensphasenPlanung.jsx („Logik pflegen…“).
// Vorbild:  einkommen-kalkulatoren/BankLogikDialog.jsx (Bank wählen → Parameter
//           → Unterlagen → speichern).
//
// FACT-FORCING: der Dialog liefert KEINE Bankdaten mit. Leere Felder bleiben
// leer und fallen auf die offen ausgewiesene Standard-Näherung des Rechenkerns
// zurück (LP_STANDARD). Was für eine Bank gilt, trägt ausschließlich der
// Pflegende ein — „allerdings prüfen die Banken die Lebensphasen unterschiedlich“
// (Martin) ist hier die ganze Fachlogik.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';

import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import {
  ANSCHLUSS_RATEN_LABEL,
  ANSCHLUSS_RATEN_REGELN,
  HORIZONTE,
  HORIZONT_LABEL,
  LP_FELD_LABEL,
  LP_GRENZEN,
  LP_UNTERLAGE_ANFORDERUNGEN,
  LP_ZAHLFELDER
} from '@/moduleNativ/antragsturbo/lebensphasenLogik';

import { lebensphasenBankenSuchen, lebensphasenLogikSpeichern } from './lebensphasenDienst';

const BLAU = '#0177b3';

const LEER = Object.fromEntries(LP_ZAHLFELDER.map((f) => [f, '']));

/** Gespeicherte Logik → Formularfelder (Zahlen als Text, damit „leer“ leer bleibt). */
const ausLogik = (wert) => {
  const aus = { ...LEER };
  LP_ZAHLFELDER.forEach((f) => {
    if (wert?.[f] !== undefined && wert?.[f] !== null) aus[f] = String(wert[f]);
  });

  return aus;
};

/** Formularfelder → BankRegel.wert. NUR ausgefüllte Felder wandern mit. */
function zuWert(felder, anschluss, horizont, unterlagen, freitext) {
  const wert = {};
  LP_ZAHLFELDER.forEach((f) => {
    const roh = String(felder[f] ?? '').trim();
    if (roh === '') return;
    const n = Number(roh.replace(',', '.'));
    if (Number.isFinite(n)) wert[f] = n;
  });
  if (anschluss) wert.anschlussRatenRegel = anschluss;
  if (horizont) wert.horizont = horizont;
  const u = unterlagen
    .map((x) => ({
      label: String(x.label ?? '').trim(),
      anforderung: x.anforderung || 'zwingend',
      ...(String(x.hinweis ?? '').trim() ? { hinweis: String(x.hinweis).trim() } : {})
    }))
    .filter((x) => x.label);
  if (u.length) wert.unterlagen = u;
  const ft = String(freitext ?? '').trim();
  if (ft) wert.freitext = ft;

  return wert;
}

export default function LebensphasenLogikDialog({ offen, onSchliessen, logiken, onGespeichert }) {
  const [suche, setSuche] = useState('');
  const [treffer, setTreffer] = useState([]);
  const [suchtGerade, setSuchtGerade] = useState(false);
  const [bank, setBank] = useState(null);
  const [felder, setFelder] = useState(LEER);
  const [anschluss, setAnschluss] = useState('');
  const [horizont, setHorizont] = useState('');
  const [unterlagen, setUnterlagen] = useState([]);
  const [freitext, setFreitext] = useState('');
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState('');
  const [meldung, setMeldung] = useState('');

  const bestehend = bank?.id
    ? (logiken ?? []).find((l) => String(l.bankId) === String(bank.id))
    : null;

  // Tipp-Suche gegen /api/bibi/banken (Debounce — die Kartei führt >1.100 Anbieter).
  useEffect(() => {
    if (!offen) return undefined;
    const q = suche.trim();
    if (q.length < 2) {
      setTreffer([]);

      return undefined;
    }
    let abgebrochen = false;
    setSuchtGerade(true);
    const timer = setTimeout(() => {
      lebensphasenBankenSuchen(q)
        .then((liste) => {
          if (!abgebrochen) setTreffer(liste);
        })
        .catch((f) => {
          if (!abgebrochen) setFehler(`Bankliste nicht ladbar: ${f.message}`);
        })
        .finally(() => {
          if (!abgebrochen) setSuchtGerade(false);
        });
    }, 300);

    return () => {
      abgebrochen = true;
      clearTimeout(timer);
    };
  }, [suche, offen]);

  const bankWaehlen = (neu) => {
    setBank(neu);
    setMeldung('');
    setFehler('');
    const vorhanden = neu?.id
      ? (logiken ?? []).find((l) => String(l.bankId) === String(neu.id))
      : null;
    setFelder(ausLogik(vorhanden?.wert));
    setAnschluss(vorhanden?.wert?.anschlussRatenRegel ?? '');
    setHorizont(vorhanden?.wert?.horizont ?? '');
    setUnterlagen((vorhanden?.wert?.unterlagen ?? []).map((u) => ({ ...u })));
    setFreitext(vorhanden?.wert?.freitext ?? '');
  };

  const setFeld = (feld, wert) => setFelder((alt) => ({ ...alt, [feld]: wert }));
  const setUnterlage = (i, feld, wert) =>
    setUnterlagen((alt) => alt.map((u, idx) => (idx === i ? { ...u, [feld]: wert } : u)));

  const speichern = async () => {
    setBusy(true);
    setFehler('');
    setMeldung('');
    try {
      const wert = zuWert(felder, anschluss, horizont, unterlagen, freitext);
      const { regel, hinweise } = await lebensphasenLogikSpeichern({
        bankId: bank.id,
        // Globale Regeln pflegt die Compliance-Verwaltung — hier entsteht dann
        // eine eigene Mandanten-Regel daneben.
        regelId: bestehend?.global ? undefined : bestehend?.regelId,
        wert
      });
      setMeldung(
        `Prüflogik für ${regel?.bankName || bank.name} gespeichert (Stand ${regel?.stand ?? ''}).` +
          (hinweise?.length ? ` ${hinweise.join(' ')}` : '')
      );
      if (typeof onGespeichert === 'function') onGespeichert(regel);
    } catch (f) {
      setFehler(f.felder?.length ? f.felder.join(' ') : f.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          background: '#0177b3',
          color: '#fff',
          fontSize: 15,
          fontWeight: 700,
          py: 1.5
        }}
      >
        Prüflogik einer Bank für die Lebensphasen pflegen
        <Typography fontSize={13.5} color="rgba(255,255,255,.85)">
          Wird als Bankregel „Lebensphasenplanung“ gespeichert und zusätzlich in der
          Bibi-Wissensdatenbank hinterlegt. Leere Felder bleiben bei der Standard-Näherung.
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5, bgcolor: 'var(--ef-ton-blau)' }}>
        <Autocomplete
          size="small"
          options={treffer}
          value={bank}
          inputValue={suche}
          loading={suchtGerade}
          filterOptions={(x) => x}
          getOptionLabel={(o) => (typeof o === 'string' ? o : (o?.name ?? ''))}
          isOptionEqualToValue={(o, v) => String(o?.id) === String(v?.id)}
          onChange={(_ev, neu) => bankWaehlen(neu)}
          onInputChange={(_ev, neu, grund) => {
            if (grund !== 'reset') setSuche(neu);
          }}
          noOptionsText={
            suche.trim().length < 2 ? 'Mindestens 2 Zeichen eingeben' : 'Keine Bank gefunden'
          }
          renderInput={(params) => (
            <TextField {...params} label="Bank (Bibi-Kartei)" placeholder="Name eingeben …" />
          )}
        />

        {bestehend && (
          <Alert severity="info" sx={{ mt: 1.5, fontSize: 14 }}>
            Für diese Bank ist bereits eine Prüflogik gepflegt (Stand {bestehend.stand || '–'}
            {bestehend.autor ? `, ${bestehend.autor}` : ''}
            {bestehend.global ? ', firmenweit' : ''}). Die Felder sind damit vorbelegt.
            {bestehend.global &&
              ' Firmenweite Regeln bleiben unangetastet — gespeichert wird eine eigene Regel.'}
          </Alert>
        )}

        <Divider sx={{ my: 2 }} />
        <Typography fontWeight={700} fontSize={14} mb={1}>
          Rechenparameter
        </Typography>
        <Grid container spacing={2}>
          {LP_ZAHLFELDER.map((feld) => {
            const [min, max] = LP_GRENZEN[feld];

            return (
              <Grid item xs={12} sm={6} md={4} key={feld}>
                <TextField
                  size="small"
                  fullWidth
                  type="number"
                  label={LP_FELD_LABEL[feld]}
                  value={felder[feld]}
                  onChange={(e) => setFeld(feld, e.target.value)}
                  helperText={`${min}–${max} · leer = Standard-Näherung`}
                />
              </Grid>
            );
          })}
          <Grid item xs={12} md={8}>
            <TextField
              select
              size="small"
              fullWidth
              label={LP_FELD_LABEL.anschlussRatenRegel}
              value={anschluss}
              onChange={(e) => setAnschluss(e.target.value)}
              helperText="Wie die Rate ab dem Zinsbindungsende angesetzt wird"
            >
              <MenuItem value="">Standard-Näherung (BHW-Verfahren)</MenuItem>
              {ANSCHLUSS_RATEN_REGELN.map((r) => (
                <MenuItem key={r} value={r}>
                  {ANSCHLUSS_RATEN_LABEL[r]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              size="small"
              fullWidth
              label={LP_FELD_LABEL.horizont}
              value={horizont}
              onChange={(e) => setHorizont(e.target.value)}
            >
              <MenuItem value="">Standard-Näherung</MenuItem>
              {HORIZONTE.map((h) => (
                <MenuItem key={h} value={h}>
                  {HORIZONT_LABEL[h]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography fontWeight={700} fontSize={14}>
            Unterlagen, die die Bank für die Lebensphasenbetrachtung sehen will
          </Typography>
          <Button
            size="small"
            startIcon={<Icon icon="tabler:plus" />}
            sx={{ textTransform: 'none' }}
            onClick={() =>
              setUnterlagen((alt) => [...alt, { label: '', anforderung: 'zwingend', hinweis: '' }])
            }
          >
            Unterlage
          </Button>
        </Stack>
        {!unterlagen.length && (
          <Typography fontSize={14} color="text.secondary" mb={1}>
            Keine Unterlage erfasst — z. B. Renteninformation der DRV, Mietverträge, Nachweis der
            Kfz-Kosten.
          </Typography>
        )}
        {unterlagen.map((u, i) => (
          <Grid container spacing={1} alignItems="center" key={`u-${i}`} sx={{ mb: 0.75 }}>
            <Grid item xs={12} sm={5}>
              <TextField
                size="small"
                fullWidth
                label="Bezeichnung"
                value={u.label ?? ''}
                onChange={(e) => setUnterlage(i, 'label', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                select
                size="small"
                fullWidth
                label="Anforderung"
                value={u.anforderung ?? 'zwingend'}
                onChange={(e) => setUnterlage(i, 'anforderung', e.target.value)}
              >
                {LP_UNTERLAGE_ANFORDERUNGEN.map((a) => (
                  <MenuItem key={a} value={a}>
                    {a}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={5} sm={3}>
              <TextField
                size="small"
                fullWidth
                label="Hinweis"
                value={u.hinweis ?? ''}
                onChange={(e) => setUnterlage(i, 'hinweis', e.target.value)}
              />
            </Grid>
            <Grid item xs={1}>
              <IconButton
                size="small"
                onClick={() => setUnterlagen((alt) => alt.filter((_x, idx) => idx !== i))}
              >
                <Icon icon="tabler:trash" width={16} />
              </IconButton>
            </Grid>
          </Grid>
        ))}

        <Divider sx={{ my: 2 }} />
        <TextField
          size="small"
          fullWidth
          multiline
          minRows={2}
          label="Hinweis der Bank (Freitext)"
          value={freitext}
          onChange={(e) => setFreitext(e.target.value)}
          helperText="Erscheint im Annahmen-Block und im Gutachten-Entwurf."
        />

        {fehler && (
          <Alert severity="error" sx={{ mt: 2, fontSize: 14 }}>
            {fehler}
          </Alert>
        )}
        {meldung && (
          <Alert severity="success" sx={{ mt: 2, fontSize: 14 }}>
            {meldung}
          </Alert>
        )}
        <Box height={4} />
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onSchliessen} sx={{ textTransform: 'none' }}>
          Schließen
        </Button>
        <Button
          variant="contained"
          disabled={!bank?.id || busy}
          onClick={speichern}
          sx={{ textTransform: 'none', bgcolor: BLAU }}
        >
          {busy ? 'Speichert …' : 'Prüflogik speichern'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
