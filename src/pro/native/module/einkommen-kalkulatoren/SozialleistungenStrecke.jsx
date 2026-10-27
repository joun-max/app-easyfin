// ─────────────────────────────────────────────────────────────────────────────
// SozialleistungenStrecke — geführter Prüfprozess (Martin 30.09.2026: „bei den
// sozialleistungen auch ein geführter Prozess wie im onboarding sodass der
// vermittler schritt für schritt gefragt wird und zum richtigen ergebnis
// kommt").
//
// BAUFORM = Onboarding-Strecke der Suite (src/views/pages/partnerOnboarding/
// index.jsx): MUI-Stepper im StepperWrapper, Schritt-Avatare mit tabler-Icon,
// Chevron als Verbinder, aktiver Schritt gefüllt in Primärblau, erreichte
// Schritte anklickbar (directJump nur bis zum weitesten erreichten Schritt).
// Der Step-Stil ist 1:1 von dort übernommen (dort nicht exportiert).
//
// Logik vollständig in sozialleistungenGefuehrt.js (rein, per Assertions
// geprüft) — diese Datei zeigt nur an und schreibt über `setzeStand`.
// Wortlaut unter juristischem Freigabevorbehalt.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  FormControlLabel,
  InputAdornment,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  styled
} from '@mui/material';
import MuiStep from '@mui/material/Step';
import { Icon } from '@iconify/react';
import CustomAvatar from '@/views/components/Avatar';
import StepperCustomDot from '@/views/components/StepperCustomDot';
import StepperWrapper from '@/views/components/StepperWrapper';
import { hexToRGBA } from '@/utils/hepler';
import { feldStil } from '../../feldWerkzeuge';
import { FARBE } from '../bilanz-vollausbau/bilanzKonstanten';
import { SL_ECKWERTE_STAND } from './sozialleistungenKatalog';
import {
  SL_SCHRITTE,
  slAkteZeilen,
  slAntwortSetzen,
  slErgebnisGruppen,
  slErgebnisZaehlung,
  slFragenFuerSchritt,
  slOffeneFragen,
  slSchrittWechseln,
  slZuruecksetzen
} from './sozialleistungenGefuehrt';

const LETZTER = SL_SCHRITTE.length - 1;
const jetztIso = () => new Date().toISOString();
const datumDe = (iso) => {
  const d = iso ? new Date(iso) : null;

  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('de-DE') : '';
};

/** Farbe je Ergebnisgruppe — Linien/Schrift, keine Warnflächen. */
const GRUPPEN_FARBE = {
  empfohlen: FARBE.primaer,
  pruefen: FARBE.orange,
  unwahrscheinlich: FARBE.grau,
  erfasst: FARBE.gruen
};

// Step-Stil der Onboarding-Strecke (partnerOnboarding/index.jsx), dort lokal
// definiert — hier unverändert übernommen, Abstände für die Akten-Breite enger.
const Schritt = styled(MuiStep)(({ theme }) => ({
  paddingLeft: theme.spacing(1.5),
  paddingRight: theme.spacing(1.5),
  '&:first-of-type': { paddingLeft: 0 },
  '&:last-of-type': { paddingRight: 0 },
  '& .MuiStepLabel-iconContainer': { display: 'none' },
  '& .step-label': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center !important',
    justifyContent: 'center'
  },
  '& .step-subtitle': { color: `${theme.palette.text.disabled} !important` },
  '& + svg': { color: theme.palette.text.disabled, flexShrink: 0 },
  '&.Mui-completed .step-title': { color: theme.palette.text.disabled },
  '&.Mui-completed + svg': { color: theme.palette.primary.main }
}));

/* ── Bausteine ─────────────────────────────────────────────────────────── */

function SchrittLeiste({ aktiv, erreicht, onSprung }) {
  return (
    <StepperWrapper>
      <Stepper
        activeStep={aktiv}
        connector={<Icon icon="tabler:chevron-right" width={20} />}
        sx={{
          py: 1,
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          rowGap: 2,
          alignItems: 'flex-start'
        }}
      >
        {SL_SCHRITTE.map((s, index) => {
          const RenderAvatar = aktiv >= index ? CustomAvatar : Avatar;
          const erreichbar = index <= erreicht;

          return (
            <Schritt
              key={s.id}
              completed={index < erreicht && index !== aktiv}
              onClick={() => erreichbar && onSprung(index)}
            >
              <StepLabel StepIconComponent={StepperCustomDot}>
                <Box
                  className="step-label"
                  sx={{ cursor: erreichbar ? 'pointer' : 'default' }}
                  role="button"
                  aria-label={`Schritt ${index + 1}: ${s.titel}`}
                  aria-current={index === aktiv ? 'step' : undefined}
                >
                  <RenderAvatar
                    variant="rounded"
                    {...(aktiv >= index && { color: 'success', skin: 'light' })}
                    {...(aktiv === index && { skin: 'filled' })}
                    {...(erreicht >= index && { color: 'primary' })}
                    sx={{
                      width: 40,
                      height: 40,
                      ...(aktiv === index && {
                        boxShadow: (theme) => theme.shadows[5],
                        backgroundColor: (theme) =>
                          `${hexToRGBA(theme.palette.primary.main, 1)} !important`,
                        color: '#fff'
                      }),
                      ...(erreicht >= index &&
                        aktiv !== index && {
                          backgroundColor: (theme) => hexToRGBA(theme.palette.success.main, 0.71),
                          color: '#fff'
                        }),
                      marginRight: '0 !important'
                    }}
                  >
                    <Icon icon={s.icon} width={20} />
                  </RenderAvatar>
                  <Typography
                    className="step-title"
                    mt={1}
                    textAlign="center"
                    fontSize={15}
                    fontWeight={aktiv === index ? 700 : 500}
                  >
                    {s.titel}
                  </Typography>
                  <Typography className="step-subtitle" textAlign="center" fontSize={14}>
                    {s.untertitel}
                  </Typography>
                </Box>
              </StepLabel>
            </Schritt>
          );
        })}
      </Stepper>
    </StepperWrapper>
  );
}

/** „Aus der Akte" — vorhandene Daten nur anzeigen und bestätigen lassen. */
function AkteKasten({ zeilen }) {
  if (!zeilen.length) return null;

  return (
    <Paper variant="outlined" sx={{ p: '14px 18px', mb: 2.5, borderColor: 'var(--ef-rahmen)' }}>
      <Stack direction="row" alignItems="center" gap={1} mb={1}>
        <Icon icon="tabler:folder-open" width={20} color={FARBE.primaer} />
        <Typography fontSize={15} fontWeight={700} color={FARBE.primaerDunkel}>
          Aus der Akte — bitte prüfen und bestätigen
        </Typography>
      </Stack>
      {zeilen.map((z) => (
        <Stack
          key={z.label}
          direction="row"
          justifyContent="space-between"
          gap={2}
          py="6px"
          borderBottom="1px solid var(--ef-rahmen)"
          sx={{ '&:last-of-type': { borderBottom: 'none' } }}
        >
          <Typography fontSize={14} color="text.secondary">
            {z.label}
          </Typography>
          <Typography fontSize={14} fontWeight={600} textAlign="right">
            {z.wert}
          </Typography>
        </Stack>
      ))}
      <Typography fontSize={14} color="text.secondary" mt={1}>
        Stimmt etwas nicht, bitte in der Akte korrigieren — der Check liest die Werte von dort.
      </Typography>
    </Paper>
  );
}

function FrageFeld({ frage, wert, quelle, onAntwort }) {
  const vorbelegt = quelle === 'akte';

  return (
    <Box mb={2.5}>
      <Stack direction="row" alignItems="flex-start" gap={1} flexWrap="wrap">
        <Typography fontSize={15} fontWeight={600} flex={1} minWidth={240}>
          {frage.text}
        </Typography>
        {vorbelegt ? (
          <Chip
            size="small"
            variant="outlined"
            icon={<Icon icon="tabler:folder" width={16} />}
            label="aus der Akte vorbelegt"
            sx={{ fontSize: 14, height: 28, color: FARBE.primaerDunkel, borderColor: FARBE.primaer }}
          />
        ) : null}
      </Stack>
      {frage.hilfe ? (
        <Typography fontSize={14} color="text.secondary" mt={0.25}>
          {frage.hilfe}
        </Typography>
      ) : null}

      {frage.typ === 'betrag' ? (
        <TextField
          size="small"
          type="number"
          value={wert ?? ''}
          onChange={(e) => onAntwort(frage.id, e.target.value)}
          InputProps={{ endAdornment: <InputAdornment position="end">€ / Monat</InputAdornment> }}
          inputProps={{ min: 0, 'aria-label': frage.text }}
          sx={{ mt: 1, width: 240, ...feldStil(false) }}
        />
      ) : (
        <RadioGroup
          row
          value={wert ?? ''}
          onChange={(e) => onAntwort(frage.id, e.target.value)}
          aria-label={frage.text}
          sx={{ mt: 0.5 }}
        >
          {frage.optionen.map((o) => (
            <FormControlLabel
              key={o.wert}
              value={o.wert}
              control={<Radio size="small" />}
              label={<Typography fontSize={15}>{o.label}</Typography>}
              sx={{ mr: 3 }}
            />
          ))}
        </RadioGroup>
      )}
    </Box>
  );
}

function ErgebnisZeile({ zeile, farbe, onErfassen }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: '12px 16px',
        mb: 1,
        borderColor: 'var(--ef-rahmen)',
        borderLeft: `4px solid ${farbe}`
      }}
    >
      <Stack direction="row" alignItems="flex-start" gap={2} flexWrap="wrap">
        <Box flex={1} minWidth={260}>
          <Typography fontSize={15} fontWeight={700}>
            {zeile.name}
          </Typography>
          <Typography fontSize={14} color="text.secondary">
            {zeile.recht} · {zeile.traeger}
          </Typography>
          <Typography fontSize={14} mt={0.5}>
            {zeile.grund}
          </Typography>
        </Box>
        {zeile.status === 'erfasst' ? (
          <Stack direction="row" alignItems="center" gap={0.5} color={FARBE.gruen}>
            <Icon icon="tabler:check" width={18} />
            <Typography fontSize={14} fontWeight={600} color="inherit">
              erfasst
            </Typography>
          </Stack>
        ) : (
          <Button
            size="small"
            variant="outlined"
            onClick={() => onErfassen(zeile.typ)}
            startIcon={<Icon icon="tabler:plus" width={16} />}
            sx={{ textTransform: 'none', fontSize: 14, flex: 'none' }}
          >
            erfassen
          </Button>
        )}
      </Stack>
    </Paper>
  );
}

function Ergebnis({ ergebnis, onErfassen }) {
  return (
    <Box>
      {slErgebnisGruppen(ergebnis).map((g) =>
        g.zeilen.length ? (
          <Box key={g.status} mb={2.5}>
            <Stack direction="row" alignItems="center" gap={1} mb={0.25}>
              <Icon icon={g.icon} width={20} color={GRUPPEN_FARBE[g.status]} />
              <Typography fontSize={16} fontWeight={700} color={GRUPPEN_FARBE[g.status]}>
                {g.titel} ({g.zeilen.length})
              </Typography>
            </Stack>
            <Typography fontSize={14} color="text.secondary" mb={1}>
              {g.unterzeile}
            </Typography>
            {g.zeilen.map((z) => (
              <ErgebnisZeile
                key={z.typ}
                zeile={z}
                farbe={GRUPPEN_FARBE[g.status]}
                onErfassen={onErfassen}
              />
            ))}
          </Box>
        ) : null
      )}
      <Typography fontSize={14} color="text.secondary">
        {`Regelbasiert aus den Falldaten · amtliche Eckwerte Stand ${SL_ECKWERTE_STAND} (Rechtsquelle je Leistung). `}
        Eine Echtzeit-Abfrage bei Ämtern existiert nicht als offene Schnittstelle — Bescheide
        liefert der Kunde über den Portal-Upload, die KI-Auslese übernimmt die Werte.
      </Typography>
    </Box>
  );
}

/* ── Hauptkomponente ───────────────────────────────────────────────────── */

/**
 * @param {{
 *   akte: object,                 // Akte-Fakten (SozialleistungenBlock)
 *   stand: object,                // slStand(...) — gespeicherter Prozess
 *   antworten: {werte, quellen},  // slAntworten(akte, stand.antworten)
 *   ergebnis: Array,              // sozialleistungsGefuehrterCheck(...)
 *   setzeStand: (neu) => void,    // schreibt proAnalyse.sozialleistungenCheck
 *   onErfassen: (typ) => void     // bestehender Erfassungsweg (Zeile anlegen)
 * }} props
 */
export default function SozialleistungenStrecke({
  akte,
  stand,
  antworten,
  ergebnis,
  setzeStand,
  onErfassen
}) {
  const aktiv = stand.schritt;
  const schritt = SL_SCHRITTE[aktiv];
  const { werte, quellen } = antworten;

  const fragen = slFragenFuerSchritt(schritt.id, akte, werte);
  const offen = slOffeneFragen(schritt.id, akte, werte);
  const zeilen = slAkteZeilen(schritt.id, akte);
  const zaehlung = slErgebnisZaehlung(ergebnis);

  const antworte = (id, wert) => setzeStand(slAntwortSetzen(stand, id, wert, jetztIso()));
  const springe = (index) => setzeStand(slSchrittWechseln(stand, index, {}, jetztIso()));
  const weiter = () =>
    setzeStand(slSchrittWechseln(stand, aktiv + 1, { bestaetigen: true }, jetztIso()));
  const zurueck = () => setzeStand(slSchrittWechseln(stand, aktiv - 1, {}, jetztIso()));
  const neuBeginnen = () => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        'Geführten Check neu beginnen? Die Antworten werden zurückgesetzt, erfasste Leistungen bleiben erhalten.'
      )
    ) {
      return;
    }
    setzeStand(slZuruecksetzen(jetztIso()));
  };

  return (
    <Box>
      {/* Kurzstand: laufend aus Akte + bisherigen Antworten */}
      <Typography fontSize={14} color="text.secondary" mb={1.5}>
        <Box component="span" fontWeight={700} color="var(--ef-tinte)">
          Aktueller Stand:
        </Box>{' '}
        {zaehlung.empfohlen} in Frage kommend · {zaehlung.pruefen} zu prüfen ·{' '}
        {zaehlung.unwahrscheinlich} nicht einschlägig · {zaehlung.erfasst} bereits erfasst
        {stand.aktualisiertAm ? ` · zuletzt bearbeitet am ${datumDe(stand.aktualisiertAm)}` : ''}
      </Typography>

      <SchrittLeiste aktiv={aktiv} erreicht={stand.erreichterSchritt} onSprung={springe} />

      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, mt: 1.5, borderColor: 'var(--ef-rahmen)' }}>
        <Typography fontSize={17} fontWeight={700} color={FARBE.primaerDunkel}>
          {`Schritt ${aktiv + 1} von ${SL_SCHRITTE.length} · ${schritt.titel}`}
        </Typography>
        <Typography fontSize={14} color="text.secondary" mt={0.5} mb={2.5}>
          {schritt.einleitung}
        </Typography>

        {aktiv === LETZTER ? (
          <Ergebnis ergebnis={ergebnis} onErfassen={onErfassen} />
        ) : (
          <>
            <AkteKasten zeilen={zeilen} />
            {fragen.map((f) => (
              <FrageFeld
                key={f.id}
                frage={f}
                wert={werte[f.id]}
                quelle={quellen[f.id]}
                onAntwort={antworte}
              />
            ))}
            {fragen.length === 0 ? (
              <Typography fontSize={14} color="text.secondary" mb={2}>
                In diesem Schritt sind keine weiteren Fragen offen — Angaben aus der Akte mit
                „Weiter" bestätigen.
              </Typography>
            ) : null}
            {offen.length > 0 ? (
              <Stack direction="row" alignItems="center" gap={1} mb={1}>
                <Icon icon="tabler:info-circle" width={18} color={FARBE.primaer} />
                <Typography fontSize={14} color="text.secondary">
                  {`${offen.length} ${offen.length === 1 ? 'Frage' : 'Fragen'} unbeantwortet — betroffene Leistungen bleiben im Ergebnis „zu prüfen".`}
                </Typography>
              </Stack>
            ) : null}
          </>
        )}

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          gap={1}
          mt={2.5}
          flexWrap="wrap"
        >
          <Button
            variant="outlined"
            disabled={aktiv === 0}
            onClick={zurueck}
            startIcon={<Icon icon="tabler:arrow-left" width={18} />}
            sx={{ textTransform: 'none', fontSize: 15 }}
          >
            Zurück
          </Button>
          {aktiv === LETZTER ? (
            <Button
              variant="text"
              onClick={neuBeginnen}
              startIcon={<Icon icon="tabler:refresh" width={18} />}
              sx={{ textTransform: 'none', fontSize: 15 }}
            >
              Check neu beginnen
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={weiter}
              endIcon={<Icon icon="tabler:arrow-right" width={18} />}
              sx={{ textTransform: 'none', fontSize: 15 }}
            >
              {aktiv === LETZTER - 1 ? 'Zum Ergebnis' : 'Weiter'}
            </Button>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}
