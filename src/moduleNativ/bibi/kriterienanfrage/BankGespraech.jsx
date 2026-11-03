// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Anbieter-Kartei — Untertab „Gespräch" (Termin beim Kreditentscheider).
//
// Chat-Ansicht: Bibi stellt die offenen Fragen zu DIESER Bank nacheinander
// (wichtigste zuerst), der Vermittler tippt die Antwort des Kreditentscheiders
// und ordnet sie per Knopf ein. Jede Antwort ist sofort Bankwissen (siehe
// gespraech.server.js). Fortsetzen jederzeit möglich, Abschluss legt das
// Protokoll als Notiz an der Bank ab.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import { FARBEN } from '../banken/konstanten';
import {
  antwortSenden,
  frageUeberspringen,
  frageWiederOeffnen,
  gespraechAbschliessen,
  gespraechStarten,
  gespraecheLaden,
  notizSenden
} from './datenquelle';
import { EINORDNUNGEN, fortschritt, naechsteFrage } from './gespraechLogik';

const EINORDNUNG = Object.fromEntries(EINORDNUNGEN.map((e) => [e.wert, e]));
const KLEIN = { size: 'small', fullWidth: true, InputProps: { sx: { fontSize: '.8rem' } } };

function Blase({ von, children, unter }) {
  const bibi = von === 'bibi';

  return (
    <Stack direction="row" justifyContent={bibi ? 'flex-start' : 'flex-end'}>
      <Box sx={{ maxWidth: '82%' }}>
        <Paper
          elevation={0}
          sx={{
            px: 1.5,
            py: 1,
            borderRadius: 2,
            borderTopLeftRadius: bibi ? 4 : 16,
            borderTopRightRadius: bibi ? 16 : 4,
            bgcolor: bibi ? 'var(--ef-karte)' : 'var(--ef-ton-blau)',
            border: `0.5px solid ${FARBEN.rahmen}`,
            fontSize: '.8rem',
            whiteSpace: 'pre-wrap'
          }}
        >
          {children}
        </Paper>
        {unter ? (
          <Typography sx={{ fontSize: '.66rem', color: FARBEN.textSehrLeise, mt: 0.25, px: 0.5 }}>
            {unter}
          </Typography>
        ) : null}
      </Box>
    </Stack>
  );
}

function StartKarte({ bank, kontakte, frueher, onStarten, laeuft }) {
  const [name, setName] = React.useState('');
  const [funktion, setFunktion] = React.useState('Kreditentscheider');

  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderColor: FARBEN.rahmen }}>
      <Typography sx={{ fontSize: '.95rem', fontWeight: 600, mb: 0.5 }}>
        Gespräch mit dem Kreditentscheider — {bank.name}
      </Typography>
      <Typography sx={{ fontSize: '.78rem', color: FARBEN.textLeise, mb: 2 }}>
        Bibi stellt dir die offenen Fragen zu dieser Bank nacheinander — die wichtigsten zuerst
        (Strategie-Wissensfragen, dann offene EP2-Kriterien). Du tippst die Antwort ein und ordnest
        sie ein; sie gilt sofort als Bankwissen im Strategie-Bankmatch.
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mb={2}>
        <Autocomplete
          freeSolo
          options={kontakte}
          getOptionLabel={(o) => (typeof o === 'string' ? o : o.name)}
          inputValue={name}
          onInputChange={(_e, v) => setName(v)}
          onChange={(_e, v) => {
            if (v && typeof v === 'object' && v.funktion) setFunktion(v.funktion);
          }}
          sx={{ flex: 1 }}
          renderInput={(p) => <TextField {...p} label="Gesprächspartner (optional)" size="small" />}
        />
        <TextField
          label="Funktion"
          value={funktion}
          onChange={(e) => setFunktion(e.target.value)}
          {...KLEIN}
          sx={{ flex: 1 }}
        />
      </Stack>
      <Button
        variant="contained"
        disabled={laeuft}
        startIcon={laeuft ? <CircularProgress size={14} /> : <Icon icon="tabler:messages" width={16} />}
        sx={{ textTransform: 'none', bgcolor: FARBEN.primaer }}
        onClick={() => onStarten({ name, funktion })}
      >
        Gespräch starten
      </Button>
      {frueher.length ? (
        <Box mt={2.5}>
          <Typography sx={{ fontSize: '.74rem', fontWeight: 600, mb: 0.5 }}>Frühere Gespräche</Typography>
          {frueher.map((f) => (
            <Typography key={f.id} sx={{ fontSize: '.74rem', color: FARBEN.textLeise }}>
              {new Date(f.abgeschlossenAm).toLocaleDateString('de-DE')} ·{' '}
              {[f.partner?.name, f.partner?.funktion].filter(Boolean).join(', ') || 'ohne Namen'} ·{' '}
              {f.beantwortet} Antworten (Protokoll im Reiter „Notizen")
            </Typography>
          ))}
        </Box>
      ) : null}
    </Paper>
  );
}

export default function BankGespraech({ bank, onAbgeschlossen }) {
  const { name: biberName } = useBiberName();
  const [daten, setDaten] = React.useState(null);
  const [fehler, setFehler] = React.useState('');
  const [laeuft, setLaeuft] = React.useState(false);
  const [antwort, setAntwort] = React.useState('');
  const [notiz, setNotiz] = React.useState('');
  const [gewaehlt, setGewaehlt] = React.useState('');
  const endeRef = React.useRef(null);

  const laden = React.useCallback(() => {
    setFehler('');
    gespraecheLaden(bank.id)
      .then(setDaten)
      .catch((e) => setFehler(e.message));
  }, [bank.id]);

  React.useEffect(() => {
    setDaten(null);
    setGewaehlt('');
    laden();
  }, [laden]);

  const g = daten?.laufend || null;
  const fragen = g?.fragen || [];
  const aktuell =
    fragen.find((f) => f.key === gewaehlt && f.status === 'offen') || naechsteFrage(fragen);
  const stand = fortschritt(fragen);

  React.useEffect(() => {
    endeRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [g?.fragen?.length, stand.beantwortet, g?.notizen?.length]);

  const ausfuehren = async (fn) => {
    setLaeuft(true);
    setFehler('');
    try {
      const r = await fn();
      if (r?.gespraech) setDaten((d) => ({ ...(d || {}), laufend: r.gespraech }));

      return r;
    } catch (e) {
      setFehler(e.message);

      return null;
    } finally {
      setLaeuft(false);
    }
  };

  if (!daten) {
    return fehler ? (
      <Alert severity="error">{fehler}</Alert>
    ) : (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={22} />
      </Box>
    );
  }

  if (!g) {
    return (
      <>
        {fehler ? <Alert severity="error" sx={{ mb: 1.5 }}>{fehler}</Alert> : null}
        <StartKarte
          bank={bank}
          kontakte={daten.kontakte || []}
          frueher={daten.frueher || []}
          laeuft={laeuft}
          onStarten={(partner) => ausfuehren(() => gespraechStarten(bank.id, partner))}
        />
      </>
    );
  }

  // Verlauf: beantwortete Fragen und Notizen chronologisch.
  const verlauf = [
    ...fragen
      .filter((f) => f.status === 'beantwortet')
      .map((f) => ({ art: 'frage', zeit: new Date(f.beantwortetAm).getTime(), f })),
    ...(g.notizen || []).map((n, i) => ({ art: 'notiz', zeit: new Date(n.am).getTime(), n, i }))
  ].sort((a, b) => a.zeit - b.zeit);

  const senden = (einordnung) =>
    ausfuehren(() => antwortSenden(g.id, aktuell.key, antwort, einordnung)).then((r) => {
      if (r) {
        setAntwort('');
        setGewaehlt('');
      }
    });

  return (
    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', lg: 'row' } }}>
      {/* ── Chat ─────────────────────────────────────────────────────────── */}
      <Paper variant="outlined" sx={{ flex: 1, minWidth: 0, borderColor: FARBEN.rahmen }}>
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ px: 2, py: 1.25, borderBottom: `0.5px solid ${FARBEN.rahmen}` }}
        >
          <Icon icon="tabler:messages" width={18} color={FARBEN.primaer} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: '.85rem', fontWeight: 600 }}>
              Gespräch {g.partner?.name ? `mit ${g.partner.name}` : ''}{' '}
              {g.partner?.funktion ? `(${g.partner.funktion})` : ''}
            </Typography>
            <Typography sx={{ fontSize: '.7rem', color: FARBEN.textLeise }}>
              {stand.beantwortet} beantwortet · {stand.uebersprungen} übersprungen · {stand.offen} offen
            </Typography>
          </Box>
          <Button
            size="small"
            variant="outlined"
            disabled={laeuft}
            sx={{ textTransform: 'none' }}
            onClick={() => {
              if (!window.confirm('Gespräch abschließen? Das Protokoll wird als Notiz an der Bank abgelegt.')) return;
              ausfuehren(() => gespraechAbschliessen(g.id)).then((r) => {
                if (r) {
                  laden();
                  onAbgeschlossen?.();
                }
              });
            }}
          >
            Abschließen
          </Button>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={stand.gesamt ? ((stand.beantwortet + stand.uebersprungen) / stand.gesamt) * 100 : 100}
          sx={{ height: 3 }}
        />

        <Stack spacing={1.25} sx={{ p: 2, maxHeight: 520, overflowY: 'auto' }}>
          <Blase von="bibi">
            {`Hallo! Ich habe ${stand.gesamt} offene Fragen zu ${g.bankName} vorbereitet — die wichtigsten zuerst. Tipp die Antwort deines Gegenübers ein und ordne sie ein; überspringen geht jederzeit.`}
          </Blase>
          {verlauf.map((v) =>
            v.art === 'frage' ? (
              <React.Fragment key={v.f.key}>
                <Blase von="bibi">{v.f.frage}</Blase>
                <Blase
                  von="nutzer"
                  unter={`${EINORDNUNG[v.f.einordnung]?.label || v.f.einordnung} · gespeichert als ${
                    v.f.beobachtungId ? 'Bankaussage' : 'Wiki-Eintrag'
                  } (${v.f.kriterium})`}
                >
                  {v.f.antwort}
                </Blase>
              </React.Fragment>
            ) : (
              <Blase key={`n${v.i}`} von="nutzer" unter="Notiz">
                {v.n.text}
              </Blase>
            )
          )}
          {aktuell ? (
            <Blase von="bibi" unter={aktuell.grund}>
              <Typography component="span" sx={{ fontSize: '.66rem', color: FARBEN.textLeise, display: 'block', mb: 0.5 }}>
                {aktuell.kriterium}
                {aktuell.bereich ? ` · ${aktuell.bereich}` : ''}
              </Typography>
              {aktuell.frage}
            </Blase>
          ) : (
            <Blase von="bibi">
              {`Alle Fragen sind durch. Übersprungene kannst du rechts wieder aufnehmen — oder das Gespräch abschließen. ${biberName} legt dann das Protokoll an der Bank ab.`}
            </Blase>
          )}
          <Box ref={endeRef} />
        </Stack>

        {fehler ? <Alert severity="error" sx={{ mx: 2, mb: 1 }}>{fehler}</Alert> : null}

        {aktuell ? (
          <Box sx={{ px: 2, pb: 2 }}>
            <TextField
              placeholder="Antwort des Kreditentscheiders …"
              value={antwort}
              onChange={(e) => setAntwort(e.target.value)}
              multiline
              minRows={2}
              {...KLEIN}
            />
            <Stack direction="row" spacing={0.75} mt={1} flexWrap="wrap" useFlexGap>
              {EINORDNUNGEN.map((e) => (
                <Button
                  key={e.wert}
                  size="small"
                  variant="contained"
                  color={e.farbe}
                  disabled={laeuft || !antwort.trim()}
                  sx={{ textTransform: 'none', boxShadow: 'none' }}
                  onClick={() => senden(e.wert)}
                >
                  {e.label}
                </Button>
              ))}
              <Box sx={{ flex: 1 }} />
              <Button
                size="small"
                disabled={laeuft}
                sx={{ textTransform: 'none' }}
                onClick={() =>
                  ausfuehren(() => frageUeberspringen(g.id, aktuell.key)).then(() => {
                    setAntwort('');
                    setGewaehlt('');
                  })
                }
              >
                Überspringen
              </Button>
            </Stack>
          </Box>
        ) : null}

        <Stack direction="row" spacing={1} sx={{ px: 2, pb: 2 }}>
          <TextField
            placeholder="Freie Notiz (z. B. neue Ansprechpartnerin, Sonderaktion) …"
            value={notiz}
            onChange={(e) => setNotiz(e.target.value)}
            {...KLEIN}
          />
          <Button
            size="small"
            variant="outlined"
            disabled={laeuft || !notiz.trim()}
            sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
            onClick={() => ausfuehren(() => notizSenden(g.id, notiz)).then((r) => r && setNotiz(''))}
          >
            Notiz
          </Button>
        </Stack>
      </Paper>

      {/* ── Fragenliste ──────────────────────────────────────────────────── */}
      <Paper
        variant="outlined"
        sx={{ width: { xs: '100%', lg: 320 }, flexShrink: 0, borderColor: FARBEN.rahmen, maxHeight: 700, overflowY: 'auto' }}
      >
        <Typography sx={{ fontSize: '.78rem', fontWeight: 600, px: 1.5, py: 1, borderBottom: `0.5px solid ${FARBEN.rahmen}` }}>
          Fragenliste ({stand.gesamt})
        </Typography>
        {fragen.map((f) => {
          const istAktuell = aktuell?.key === f.key;

          return (
            <Box
              key={f.key}
              onClick={() => {
                if (f.status === 'offen') setGewaehlt(f.key);
                if (f.status === 'uebersprungen') {
                  ausfuehren(() => frageWiederOeffnen(g.id, f.key)).then(() => setGewaehlt(f.key));
                }
              }}
              sx={{
                px: 1.5,
                py: 0.75,
                cursor: f.status === 'beantwortet' ? 'default' : 'pointer',
                bgcolor: istAktuell ? 'var(--ef-ton-blau)' : 'transparent',
                borderBottom: `0.5px solid ${FARBEN.rahmen}`,
                opacity: f.status === 'beantwortet' ? 0.65 : 1
              }}
            >
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Icon
                  icon={
                    f.status === 'beantwortet'
                      ? 'tabler:circle-check'
                      : f.status === 'uebersprungen'
                        ? 'tabler:player-skip-forward'
                        : 'tabler:circle'
                  }
                  width={14}
                />
                <Typography sx={{ fontSize: '.72rem', flex: 1, minWidth: 0 }} noWrap title={f.frage}>
                  {f.kriterium}
                </Typography>
                {f.einordnung ? (
                  <Chip size="small" label={EINORDNUNG[f.einordnung]?.label} color={EINORDNUNG[f.einordnung]?.farbe} sx={{ height: 18, fontSize: '.62rem' }} />
                ) : f.art === 'wissensfrage' ? (
                  <Chip size="small" label="Strategie" sx={{ height: 18, fontSize: '.62rem' }} />
                ) : null}
              </Stack>
            </Box>
          );
        })}
      </Paper>
    </Box>
  );
}
