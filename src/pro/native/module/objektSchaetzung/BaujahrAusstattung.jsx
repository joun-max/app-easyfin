// ─────────────────────────────────────────────────────────────────────────────
// Baujahr & Ausstattung in der Bestandsobjekt-Karte der Pro-Akte.
//
// Martin 30.09.2026 (freigegeben): Baujahr-Feld bleibt, wie es ist; ist der
// Wert geschätzt, steht daneben ein gelber Chip („geschätzt · 1965 ±10").
// Unter dem Feld „Baujahr schätzen" → Fenster „ermittelt anhand von: …" mit
// den Stufen (Ergebnis, Quelle, „übernehmen"). Dasselbe für die Ausstattung
// als „Ausstattung ableiten". Ein später erfasster Beleg überschreibt die
// Schätzung, der Chip verschwindet.
//
// Rechnung: objektSchaetzung.js (rein, getestet). Diese Komponente schreibt
// nur: Klassik-Wert über `aendereImmobilie`, Schätzungs-Datensatz und
// Stufen-Eingaben über `aenderePro` in proAnalyse.objektZusatz.<index>.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import {
  AFA_OPTIONEN,
  AUSSTATTUNG_OPTIONEN,
  KFW_OPTIONEN,
  ausstattungChip,
  ausstattungStatus,
  ausstattungStufen,
  ausstattungVorschlag,
  baujahrChip,
  baujahrStatus,
  baujahrStufen,
  baujahrVorschlag,
  hatGebaeude,
  schaetzungDatensatz,
  schaetzungUebernehmbar,
  stufeAlsVorschlag
} from './objektSchaetzung';

const CHIP_GELB = {
  bgcolor: 'var(--ef-ton-gelb)',
  color: 'var(--ef-ton-text-gelb)',
  border: '1px solid #fde68a',
  fontWeight: 600,
  height: 22
};

const spanneText = (s) => (s.von === s.bis ? String(s.von) : `${s.von}–${s.bis}`);

// Eingabe, die erst beim Verlassen schreibt (wie InlineFeld der Karte).
function SpeicherFeld({ wert, aufSpeichern, ...rest }) {
  const [entwurf, setEntwurf] = useState(wert ?? '');
  const [fokus, setFokus] = useState(false);
  useEffect(() => {
    if (!fokus) setEntwurf(wert ?? '');
  }, [wert, fokus]);

  return (
    <TextField
      size="small"
      fullWidth
      value={entwurf}
      onFocus={() => setFokus(true)}
      onChange={(e) => setEntwurf(e.target.value)}
      onBlur={() => {
        setFokus(false);
        const neu = typeof entwurf === 'string' ? entwurf.trim() : entwurf;
        if (String(neu ?? '') !== String(wert ?? '')) aufSpeichern(neu);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && typeof e.target?.blur === 'function') e.target.blur();
      }}
      InputLabelProps={{ shrink: true }}
      {...rest}
    />
  );
}

function StufenTabelle({ stufen, darstellung, onUebernehmen, gesperrt = false }) {
  return (
    <Stack gap={1}>
      {stufen.map((s) => (
        <Stack
          key={s.schluessel}
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ sm: 'center' }}
          gap={1}
          sx={{
            p: 1.25,
            borderRadius: 1,
            border: '1px solid var(--ef-rand, #e5e7eb)',
            opacity: s.verfuegbar ? 1 : 0.6
          }}
        >
          <Box flex={1} minWidth={0}>
            <Typography fontSize={14} fontWeight={600}>
              {s.label}
            </Typography>
            <Typography fontSize={13.5} color="text.secondary">
              {s.verfuegbar ? s.quelle : s.hinweis}
            </Typography>
          </Box>
          <Typography fontSize={14} fontWeight={700} sx={{ minWidth: 90 }}>
            {s.verfuegbar ? darstellung(s) : '—'}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            disabled={gesperrt || !s.verfuegbar || s.schluessel === 'beleg'}
            onClick={() => onUebernehmen(s)}
            sx={{ textTransform: 'none' }}
          >
            übernehmen
          </Button>
        </Stack>
      ))}
    </Stack>
  );
}

export default function BaujahrAusstattung({ item, index, zusatz, aendereImmobilie, aenderePro }) {
  const [baujahrOffen, setBaujahrOffen] = useState(false);
  const [ausstattungOffen, setAusstattungOffen] = useState(false);
  const z = zusatz ?? {};
  const b = item?.immobilie?.typ?.building ?? {};
  const zPfad = (feld) => `proAnalyse.objektZusatz.${index}.${feld}`;

  const bjStufen = useMemo(() => baujahrStufen(item, z), [item, z]);
  const bjVorschlag = useMemo(() => baujahrVorschlag(bjStufen), [bjStufen]);
  const auStufen = useMemo(() => ausstattungStufen(item, z), [item, z]);
  const auVorschlag = useMemo(() => ausstattungVorschlag(auStufen), [auStufen]);

  if (!hatGebaeude(item)) {
    return (
      <Grid item xs={12}>
        <Typography fontSize={13.5} color="text.secondary">
          Baujahr und Ausstattung entfallen — Objektart ohne Gebäude.
        </Typography>
      </Grid>
    );
  }

  const bjStatus = baujahrStatus(item, z);
  const auStatus = ausstattungStatus(item, z);
  // Ein Beleg wird nie durch eine Schätzung ersetzt — auch nicht über das
  // „übernehmen" einer einzelnen Stufe (vorher nur für den Gesamtvorschlag
  // gesperrt). Zum Schätzen erst das Feld leeren.
  const bjFrei = schaetzungUebernehmbar(bjStatus);
  const auFrei = schaetzungUebernehmbar(auStatus);

  // Ein von Hand erfasster Wert ist ein Beleg: Schätzung verwerfen (null
  // löscht serverseitig, pro6-Merge), der Chip verschwindet.
  const setzeBaujahrBeleg = (roh) => {
    const n = Number(String(roh).replace(/\D/g, ''));
    aendereImmobilie('immobilie.typ.building.constructionYear', roh === '' || !n ? null : n);
    aenderePro(zPfad('baujahrSchaetzung'), null);
  };
  const setzeAusstattungBeleg = (wert) => {
    aendereImmobilie('immobilie.typ.building.furnishing', wert || null);
    aenderePro(zPfad('ausstattungSchaetzung'), null);
  };

  const uebernimmBaujahr = (vorschlag) => {
    if (!vorschlag || !bjFrei) return;
    aendereImmobilie('immobilie.typ.building.constructionYear', vorschlag.wert);
    aenderePro(zPfad('baujahrSchaetzung'), schaetzungDatensatz(vorschlag));
    setBaujahrOffen(false);
  };
  const uebernimmAusstattung = (vorschlag) => {
    if (!vorschlag?.wert || !auFrei) return;
    aendereImmobilie('immobilie.typ.building.furnishing', vorschlag.wert);
    aenderePro(zPfad('ausstattungSchaetzung'), schaetzungDatensatz(vorschlag));
    setAusstattungOffen(false);
  };

  const feldRot = (status) =>
    status === 'fehlt'
      ? { '& .MuiOutlinedInput-root': { backgroundColor: 'var(--ef-ton-rot)' } }
      : undefined;

  return (
    <>
      <Grid item xs={12} sm={6} md={3}>
        <Typography as="label" variant="label1" mb={1} display="block">
          Baujahr
        </Typography>
        <Stack direction="row" alignItems="center" gap={1}>
          <SpeicherFeld
            wert={b.constructionYear ?? ''}
            aufSpeichern={setzeBaujahrBeleg}
            inputProps={{ inputMode: 'numeric', style: { fontSize: '13px' } }}
            sx={{ maxWidth: 110, ...feldRot(bjStatus) }}
          />
          {bjStatus === 'geschaetzt' && (
            <Tooltip title={z.baujahrSchaetzung?.quelle || ''}>
              <Chip size="small" label={baujahrChip(z.baujahrSchaetzung)} sx={CHIP_GELB} />
            </Tooltip>
          )}
        </Stack>
        <Button
          size="small"
          variant="text"
          onClick={() => setBaujahrOffen(true)}
          sx={{ textTransform: 'none', px: 0, mt: 0.5 }}
        >
          <Icon icon="tabler:calendar-search" width={16} style={{ marginRight: 4 }} />
          Baujahr schätzen
        </Button>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Typography as="label" variant="label1" mb={1} display="block">
          Ausstattung
        </Typography>
        <Stack direction="row" alignItems="center" gap={1}>
          <TextField
            select
            size="small"
            value={b.furnishing ?? ''}
            onChange={(e) => setzeAusstattungBeleg(e.target.value)}
            SelectProps={{ sx: { fontSize: '13px' } }}
            sx={{ minWidth: 150, ...feldRot(auStatus) }}
          >
            <MenuItem value="">
              <em>—</em>
            </MenuItem>
            {AUSSTATTUNG_OPTIONEN.map((o) => (
              <MenuItem key={o.wert} value={o.wert}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          {auStatus === 'geschaetzt' && (
            <Tooltip title={z.ausstattungSchaetzung?.quelle || ''}>
              <Chip size="small" label={ausstattungChip(z.ausstattungSchaetzung)} sx={CHIP_GELB} />
            </Tooltip>
          )}
        </Stack>
        <Button
          size="small"
          variant="text"
          onClick={() => setAusstattungOffen(true)}
          sx={{ textTransform: 'none', px: 0, mt: 0.5 }}
        >
          <Icon icon="tabler:wand" width={16} style={{ marginRight: 4 }} />
          Ausstattung ableiten
        </Button>
      </Grid>

      {/* ── Baujahr schätzen ─────────────────────────────────────────────── */}
      <Dialog open={baujahrOffen} onClose={() => setBaujahrOffen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Baujahr schätzen — ermittelt anhand von:</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                size="small"
                label="AfA-Satz (Anlage V)"
                value={z.afaSatz ?? ''}
                onChange={(e) => aenderePro(zPfad('afaSatz'), e.target.value || null)}
                InputLabelProps={{ shrink: true }}
              >
                <MenuItem value="">
                  <em>nicht bekannt</em>
                </MenuItem>
                {AFA_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                select
                fullWidth
                size="small"
                label="KfW-Programm"
                value={z.kfwProgramm ?? ''}
                onChange={(e) => aenderePro(zPfad('kfwProgramm'), e.target.value || null)}
                InputLabelProps={{ shrink: true }}
              >
                <MenuItem value="">
                  <em>keins</em>
                </MenuItem>
                {KFW_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3}>
              <SpeicherFeld
                label="KfW-Jahr"
                wert={z.kfwJahr ?? ''}
                aufSpeichern={(w) => aenderePro(zPfad('kfwJahr'), w || null)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <SpeicherFeld
                label="Erstbezug im Jahr"
                wert={z.erstbezugJahr ?? ''}
                aufSpeichern={(w) => aenderePro(zPfad('erstbezugJahr'), w || null)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <SpeicherFeld
                label="Baujahr lt. Marktdaten"
                wert={z.marktdatenBaujahr ?? ''}
                aufSpeichern={(w) => aenderePro(zPfad('marktdatenBaujahr'), w || null)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <SpeicherFeld
                label="Quelle Marktdaten"
                placeholder="z. B. Europace ValuePaper 30.09.2026"
                wert={z.marktdatenQuelle ?? ''}
                aufSpeichern={(w) => aenderePro(zPfad('marktdatenQuelle'), w || null)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <SpeicherFeld
                label="Vermittler: Baujahr"
                wert={z.vermittlerBaujahr ?? ''}
                aufSpeichern={(w) => aenderePro(zPfad('vermittlerBaujahr'), w || null)}
              />
            </Grid>
            <Grid item xs={6} sm={2}>
              <SpeicherFeld
                label="± Jahre"
                wert={z.vermittlerToleranz ?? ''}
                placeholder="5"
                aufSpeichern={(w) => aenderePro(zPfad('vermittlerToleranz'), w || null)}
              />
            </Grid>
            <Grid item xs={12} sm={7}>
              <SpeicherFeld
                label="Begründung (Pflicht)"
                placeholder="z. B. Bauweise lt. Foto 60er-Jahre"
                wert={z.vermittlerBegruendung ?? ''}
                aufSpeichern={(w) => aenderePro(zPfad('vermittlerBegruendung'), w || null)}
              />
            </Grid>
          </Grid>

          {!bjFrei ? (
            <Typography fontSize={14} mb={1.5}>
              Ein belegtes Baujahr ist erfasst — eine Schätzung kann es nicht überschreiben. Zum
              Übernehmen einer Schätzung erst das Baujahr-Feld leeren.
            </Typography>
          ) : null}
          <StufenTabelle
            stufen={bjStufen}
            darstellung={spanneText}
            gesperrt={!bjFrei}
            onUebernehmen={(s) => uebernimmBaujahr(stufeAlsVorschlag(s))}
          />
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between', px: 3 }}>
          <Typography fontSize={14}>
            {bjVorschlag ? (
              <>
                Vorschlag: <b>{bjVorschlag.wert}</b> ({spanneText(bjVorschlag)}) —{' '}
                {bjVorschlag.quelle}
              </>
            ) : (
              'Noch keine Angabe — mindestens eine Stufe ausfüllen.'
            )}
          </Typography>
          <Stack direction="row" gap={1}>
            <Button onClick={() => setBaujahrOffen(false)}>Schließen</Button>
            <Button
              variant="contained"
              disabled={!bjFrei || !bjVorschlag || bjVorschlag.methode === 'beleg'}
              onClick={() => uebernimmBaujahr(bjVorschlag)}
            >
              Vorschlag übernehmen
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      {/* ── Ausstattung ableiten ─────────────────────────────────────────── */}
      <Dialog
        open={ausstattungOffen}
        onClose={() => setAusstattungOffen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Ausstattung ableiten — ermittelt anhand von:</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={12} sm={4}>
              <SpeicherFeld
                label="Vergleichsmiete €/m² (örtlich)"
                wert={z.vergleichsmieteQm ?? ''}
                aufSpeichern={(w) =>
                  aenderePro(
                    zPfad('vergleichsmieteQm'),
                    w === '' ? null : Number(String(w).replace(',', '.')) || null
                  )
                }
              />
            </Grid>
          </Grid>
          {!auFrei ? (
            <Typography fontSize={14} mb={1.5}>
              Eine belegte Ausstattung ist erfasst — eine Ableitung kann sie nicht überschreiben.
              Zum Übernehmen erst die Auswahl leeren.
            </Typography>
          ) : null}
          <StufenTabelle
            stufen={auStufen}
            gesperrt={!auFrei}
            darstellung={(s) =>
              AUSSTATTUNG_OPTIONEN.find((o) => o.wert === s.wert)?.label ?? s.wert
            }
            onUebernehmen={(s) =>
              uebernimmAusstattung({ wert: s.wert, methode: s.schluessel, quelle: s.quelle })
            }
          />
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between', px: 3 }}>
          <Typography fontSize={14}>
            {auVorschlag ? (
              <>
                Vorschlag:{' '}
                <b>{AUSSTATTUNG_OPTIONEN.find((o) => o.wert === auVorschlag.wert)?.label}</b> —{' '}
                {auVorschlag.quelle}
              </>
            ) : null}
          </Typography>
          <Stack direction="row" gap={1}>
            <Button onClick={() => setAusstattungOffen(false)}>Schließen</Button>
            <Button
              variant="contained"
              disabled={!auFrei || !auVorschlag || auVorschlag.methode === 'beleg'}
              onClick={() => uebernimmAusstattung(auVorschlag)}
            >
              Vorschlag übernehmen
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  );
}
