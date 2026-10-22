// ─────────────────────────────────────────────────────────────────────────────
// Staatsangehörigkeit → Aufenthaltsprüfung einer Antragstellerspalte.
// Portiert aus easybaufi-workflow.html:
//   checkStaatsangehoerig() Z. 10031–10043 · checkArbeitserlaub() Z. 10045–10052
//   Aufenthaltstitel-Select Z. 3102–3160 · atUpdateTitelHinweis() Z. 10055–10117
//   arbeitBefristetToggle() Z. 23107–23111 · openAufenthaltsCheck() Z. 10120–10196
//   analysiereDokumentTyp() Z. 10222–10267 · renderDokErgebnis() Z. 10269–10287
//
// Sichtbarkeiten sind deklarativ aus den Daten abgeleitet (Ersatz für
// initATForm()) — nach einem Tab-Wechsel stimmt die Ansicht ohne Timer.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  ListSubheader,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import LandSelect from './LandSelect';
import { istDeutschland, istEuLand } from './laender';
import {
  ablaufHinweis,
  AMPEL_FARBEN,
  ARBEITSERLAUBNIS_ENTBEHRLICH,
  AUFENTHALTSTITEL_GRUPPEN,
  AUFENTHALTSTITEL_KURZ,
  CHECKLISTE,
  CHECKLISTE_FALLBACK,
  DMS_HINWEIS,
  monateBis,
  TITEL_INFO,
  titelLabel
} from './aufenthaltDaten';
import { liesPfad } from '../../feldWerkzeuge';
import { dokumentPruefen } from './dienste';

const BLAU = '#0177b3';

const KONFIDENZ_FARBEN = {
  hoch: { bg: '#dcfce7', text: 'var(--ef-ton-text-gruen)' },
  mittel: { bg: 'var(--ef-ton-gelb)', text: 'var(--ef-ton-text-gelb)' },
  niedrig: { bg: 'var(--ef-ton-rot)', text: 'var(--ef-ton-text-rot)' }
};

// ── Ampel-Hinweisbox unter dem Titel-Select ────────────────────────────────
function TitelHinweis({ titel, gueltigBis }) {
  const info = TITEL_INFO[titel];
  if (!info) return null;
  const farben = AMPEL_FARBEN[info.ampel];
  const ablauf = ablaufHinweis(titel, gueltigBis);

  return (
    <Box
      mt={0.75}
      display="flex"
      alignItems="flex-start"
      gap={0.9}
      px={1.25}
      py={0.9}
      sx={{
        background: farben.bg,
        border: `1px solid ${farben.border}`,
        borderRadius: '5px',
        fontSize: 12.5,
        color: farben.text,
        lineHeight: 1.6
      }}
    >
      <Box
        component="span"
        sx={{
          display: 'inline-block',
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: farben.dot,
          mt: '4px',
          flexShrink: 0
        }}
      />
      <Box component="span">
        {info.text}
        {ablauf ? (
          <Box
            component="span"
            sx={{ color: ablauf.farbe, fontWeight: ablauf.fett ? 700 : 400 }}
          >{` · ${ablauf.text}`}</Box>
        ) : null}
      </Box>
    </Box>
  );
}

// ── KI-Ergebnis der Dokumentenprüfung (renderDokErgebnis) ──────────────────
function DokErgebnis({ ergebnis, dateiname }) {
  if (!ergebnis) return null;
  const passt = ergebnis.passtZuErwartet !== false;
  const konf = KONFIDENZ_FARBEN[ergebnis.konfidenz] ?? KONFIDENZ_FARBEN.mittel;
  const zeile = (label, wert) =>
    wert ? (
      <Stack
        key={label}
        direction="row"
        justifyContent="space-between"
        gap={1.25}
        py={0.5}
        borderBottom="1px solid rgba(0,0,0,.06)"
        fontSize={13.5}
      >
        <Box component="span" color="text.secondary">
          {label}
        </Box>
        <Box component="span" fontWeight={600} textAlign="right">
          {String(wert)}
        </Box>
      </Stack>
    ) : null;

  return (
    <Box
      border={1}
      borderColor={passt ? '#86efac' : '#fca5a5'}
      sx={{ background: passt ? '#f0fdf4' : '#fef2f2', borderRadius: '7px' }}
      px={1.75}
      py={1.5}
    >
      <Stack direction="row" alignItems="center" gap={1} mb={1}>
        <Typography fontSize={16}>{passt ? '✅' : '⚠️'}</Typography>
        <Typography fontSize={14} fontWeight={800} flex={1}>
          {ergebnis.dokumenttyp || 'Unbekanntes Dokument'}
        </Typography>
        <Chip
          size="small"
          label={`Konfidenz: ${ergebnis.konfidenz || 'mittel'}`}
          sx={{ background: konf.bg, color: konf.text, fontWeight: 700, fontSize: 12 }}
        />
      </Stack>
      {zeile('Datei', dateiname)}
      {zeile('Ausstellende Behörde', ergebnis.ausstellerBehoerde)}
      {zeile('Name', ergebnis.name)}
      {zeile('Gültig bis', ergebnis.gueltigBis || 'unbefristet')}
      {zeile('Passt zum gewählten Titel', passt ? 'Ja' : 'Nein — bitte prüfen')}
      {ergebnis.hinweis ? (
        <Typography mt={1} fontSize={12.5} color="text.secondary" lineHeight={1.5}>
          {ergebnis.hinweis}
        </Typography>
      ) : null}
    </Box>
  );
}

// ── Modal „Aufenthaltsstatus prüfen" ───────────────────────────────────────
function AufenthaltsCheckDialog({
  offen,
  onSchliessen,
  slot,
  titel,
  gueltigBis,
  daten,
  aendere,
  proPfad,
  atLabel
}) {
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [ergebnis, setErgebnis] = React.useState(null);
  const [dateiname, setDateiname] = React.useState('');
  const dateiRef = React.useRef(null);

  const punkte = CHECKLISTE[titel] ?? CHECKLISTE_FALLBACK;
  const monate = monateBis(gueltigBis);
  const hakenBasis = `${proPfad}.aufenthalt.checkliste`;

  const dateiGewaehlt = async (e) => {
    const datei = e.target.files?.[0];
    if (!datei) return;
    setDateiname(datei.name);
    setErgebnis(null);
    setFehler('');
    setLaeuft(true);
    try {
      const base64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result).split(',')[1]);
        r.onerror = () => rej(new Error('lesen'));
        r.readAsDataURL(datei);
      });
      const mediaType =
        datei.type === 'application/pdf'
          ? 'application/pdf'
          : datei.type?.startsWith('image/')
            ? datei.type
            : 'application/pdf';
      // Bewusst KEINE Demo-Erkennung: ein „passt"-Vermerk ohne echte Analyse
      // wäre ein wertloser und gefährlicher Prüfvermerk.
      const json = await dokumentPruefen({
        base64,
        mediaType,
        dateiname: datei.name,
        erwarteterTitel: titel
      });
      setErgebnis(json?.ergebnis ?? null);
      aendere(`${proPfad}.aufenthalt.dokPruefung`, {
        ...(json?.ergebnis ?? {}),
        datei: datei.name,
        geprueftAm: new Date().toISOString()
      });
    } catch (f) {
      setFehler(
        f?.status === 503
          ? 'ANTHROPIC_API_KEY ist auf dem Server nicht gesetzt. Das Dokument wurde NICHT geprüft; bitte manuell kontrollieren.'
          : `${f?.message || 'Server/KI nicht erreichbar'} — das Dokument wurde NICHT geprüft; bitte manuell kontrollieren.`
      );
    } finally {
      setLaeuft(false);
      if (dateiRef.current) dateiRef.current.value = '';
    }
  };

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ background: BLAU, color: 'var(--ef-karte)', py: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Icon icon="tabler:file-search" width={22} />
          <Box>
            <Typography color="inherit" fontSize={15} fontWeight={800}>
              Aufenthaltsstatus prüfen · {atLabel ?? `AT${slot}`}
            </Typography>
            <Typography color="inherit" fontSize={12.5} sx={{ opacity: 0.75 }}>
              Dokumenten-Checkliste für Broker
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 2.5 }}>
        {!titel ? (
          <Typography color="text.secondary" textAlign="center" py={2}>
            Bitte zuerst einen Aufenthaltstitel wählen.
          </Typography>
        ) : (
          <>
            <Typography fontSize={14} fontWeight={700} mb={1.5}>
              Titel: {titelLabel(titel)}
            </Typography>
            {gueltigBis && monate != null ? (
              <Box
                mb={1.25}
                px={1.4}
                py={0.9}
                border={1}
                borderColor="divider"
                sx={{ background: 'var(--ef-ton-blau)', borderRadius: '5px', fontSize: 13.5 }}
              >
                Ablaufdatum: <strong>{gueltigBis}</strong> —{' '}
                <Box
                  component="span"
                  sx={{
                    color: monate < 0 ? 'var(--ef-ton-text-rot)' : monate <= 6 ? 'var(--ef-ton-text-gelb)' : 'var(--ef-ton-text-gruen)',
                    fontWeight: monate <= 6 ? 700 : 400
                  }}
                >
                  {monate < 0
                    ? '⛔ ABGELAUFEN'
                    : monate <= 6
                      ? `⚠ ${monate} Monate verbleibend`
                      : `✓ ${monate} Monate gültig`}
                </Box>
              </Box>
            ) : null}

            <Box
              mb={1.75}
              px={1.75}
              py={1.75}
              sx={{ border: '1.5px dashed #93c5fd', borderRadius: '8px', background: 'var(--ef-ton-blau)' }}
            >
              <Typography
                fontSize={12.5}
                fontWeight={700}
                color="var(--ef-ton-text-blau)"

                letterSpacing=".04em"
              >
                Dokument hochladen — KI erkennt den Typ
              </Typography>
              <Typography
                fontSize={12.5}
                color="text.secondary"
                lineHeight={1.5}
                mt={0.5}
                mb={1.25}
              >
                Foto, Scan oder PDF des Aufenthaltsdokuments hochladen. Die KI erkennt automatisch,
                um welches Dokument es sich handelt, liest Behörde &amp; Gültigkeit aus und prüft,
                ob es zum gewählten Titel passt.
              </Typography>
              <input
                ref={dateiRef}
                type="file"
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
                onChange={dateiGewaehlt}
              />
              <Button
                variant="contained"
                size="small"
                sx={{ textTransform: 'none', background: BLAU }}
                startIcon={<Icon icon="tabler:upload" />}
                disabled={laeuft}
                onClick={() => dateiRef.current?.click()}
              >
                Dokument auswählen
              </Button>
              {laeuft ? (
                <Stack direction="row" alignItems="center" gap={1} mt={1.25}>
                  <CircularProgress size={14} />
                  <Typography fontSize={13.5} color={BLAU}>
                    „{dateiname}" wird analysiert …
                  </Typography>
                </Stack>
              ) : null}
              {fehler ? (
                <Alert severity="error" sx={{ mt: 1.25, fontSize: 13.5 }}>
                  <strong>⚠ KI-Prüfung nicht möglich.</strong> {fehler}
                </Alert>
              ) : null}
              <Box mt={1.25}>
                <DokErgebnis ergebnis={ergebnis} dateiname={dateiname} />
              </Box>
            </Box>

            <Typography
              fontSize={12.5}
              fontWeight={700}
              color="text.secondary"

              letterSpacing=".05em"
              mb={1}
            >
              Checkliste:
            </Typography>
            <Stack gap={0.75}>
              {punkte.map((punkt, i) => (
                <FormControlLabel
                  key={punkt}
                  sx={{
                    m: 0,
                    px: 1.4,
                    py: 0.5,
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: '5px',
                    background: 'var(--ef-flaeche)',
                    alignItems: 'flex-start'
                  }}
                  control={
                    <Checkbox
                      size="small"
                      checked={!!liesPfad(daten, `${hakenBasis}.${i}`)}
                      onChange={(e) => aendere(`${hakenBasis}.${i}`, e.target.checked)}
                    />
                  }
                  label={<Typography fontSize={14}>{punkt}</Typography>}
                />
              ))}
            </Stack>
            <Alert severity="info" sx={{ mt: 1.75, fontSize: 12.5 }}>
              {DMS_HINWEIS}
            </Alert>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button
          variant="contained"
          sx={{ background: BLAU, textTransform: 'none' }}
          onClick={onSchliessen}
        >
          Schließen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * @param {object}   props
 * @param {number}   props.slot        1–4
 * @param {string}   props.basis       EP2-Basispfad der Spalte
 * @param {string}   props.proPfad     proAnalyse-Basispfad der Spalte
 * @param {boolean}  props.voll        volle Titelliste (AT1/AT3/AT4) vs. EP2-Kurzform (AT2)
 * @param {object}   props.daten       applicantData
 * @param {Function} props.aendere     (pfad, wert) => void
 * @param {string}   [props.atLabel]   Anzeigename der Spalte im Prüf-Dialog
 *   (Zusatzhaushalte: „Antragsteller 1 · Haushalt 2"); Default „AT<slot>".
 */
export default function AufenthaltBlock({ slot, basis, proPfad, voll, daten, aendere, atLabel }) {
  const [checkOffen, setCheckOffen] = React.useState(false);

  const nationalitaet = liesPfad(daten, `${basis}.personData.nationality`) ?? '';
  const titel = liesPfad(daten, `${proPfad}.aufenthalt.titel`) ?? '';
  const gueltigBis = String(liesPfad(daten, `${proPfad}.aufenthalt.gueltigBis`) ?? '').slice(0, 10);
  const inDeutschSeit = String(
    liesPfad(daten, `${proPfad}.aufenthalt.inDeutschlandSeit`) ?? ''
  ).slice(0, 10);
  const arbeitserlaubnis = liesPfad(daten, `${proPfad}.aufenthalt.arbeitserlaubnis`) ?? 'vorhanden';
  const arbeitBefristet = String(
    liesPfad(daten, `${proPfad}.aufenthalt.arbeitBefristetBis`) ?? ''
  ).slice(0, 10);

  // checkStaatsangehoerig(): Block nur bei Nicht-Deutschen.
  const zeigeAufenthalt = !!nationalitaet && !istDeutschland(nationalitaet);
  // checkArbeitserlaub(): Zeile entfällt bei entbehrlichen Titeln; zusätzlich
  // blendet die EU-Freizügigkeit sie im Original komplett aus.
  const zeigeArbeitserlaubnis =
    !ARBEITSERLAUBNIS_ENTBEHRLICH.includes(titel) && !istEuLand(nationalitaet);

  const landGeaendert = (code) => {
    aendere(`${basis}.personData.nationality`, code);
    // EU-Freizügigkeit wird wie im Original automatisch vorbelegt.
    if (code && istEuLand(code) && !istDeutschland(code)) {
      aendere(`${proPfad}.aufenthalt.titel`, 'eu-freizuegig');
    }
  };

  return (
    <Box mb={3}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <LandSelect wert={nationalitaet} onChange={landGeaendert} />
        </Grid>
        {zeigeAufenthalt ? (
          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              fullWidth
              type="date"
              label="In Deutschland seit"
              InputLabelProps={{ shrink: true }}
              value={inDeutschSeit}
              onChange={(e) =>
                aendere(`${proPfad}.aufenthalt.inDeutschlandSeit`, e.target.value || undefined)
              }
            />
          </Grid>
        ) : null}
      </Grid>

      {zeigeAufenthalt ? (
        <Box
          mt={2}
          px={1.75}
          py={1.75}
          border={1}
          borderColor="#bfdbfe"
          sx={{ background: 'var(--ef-ton-blau)', borderRadius: '6px' }}
        >
          <Stack direction="row" alignItems="center" gap={0.75} mb={1.25}>
            <Typography fontSize={12.5} fontWeight={700} color={BLAU}>
              Aufenthaltstitel / Status
            </Typography>
            <Tooltip
              title="Das Aufenthaltsrecht in Deutschland wird durch verschiedene Dokumente nachgewiesen. Für die Kreditvergabe ist entscheidend: Dauer/Befristung des Aufenthaltstitels und ob eine Arbeitserlaubnis besteht. Niederlassungserlaubnis = unbefristet = sehr gut. Befristete Aufenthaltserlaubnis = Kreditlaufzeit darf Ablaufdatum oft nicht überschreiten."
              arrow
            >
              <Box component="span" display="inline-flex" color="text.secondary">
                <Icon icon="tabler:info-circle" width={15} />
              </Box>
            </Tooltip>
          </Stack>

          <Grid container spacing={2} alignItems="flex-end">
            <Grid item xs={12} md={voll ? 6 : 12}>
              <TextField
                select
                size="small"
                fullWidth
                label="Aufenthaltstitel"
                value={titel}
                onChange={(e) =>
                  aendere(`${proPfad}.aufenthalt.titel`, e.target.value || undefined)
                }
              >
                <MenuItem value="">
                  <em>– wählen –</em>
                </MenuItem>
                {voll
                  ? AUFENTHALTSTITEL_GRUPPEN.flatMap((g) => [
                      <ListSubheader key={`kopf-${g.label}`}>{g.label}</ListSubheader>,
                      ...g.eintraege.map((o) => (
                        <MenuItem key={o.wert} value={o.wert}>
                          {o.label}
                        </MenuItem>
                      ))
                    ])
                  : AUFENTHALTSTITEL_KURZ.map((o) => (
                      <MenuItem key={o.wert} value={o.wert}>
                        {o.label}
                      </MenuItem>
                    ))}
              </TextField>
            </Grid>
            {voll ? (
              <>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    size="small"
                    fullWidth
                    type="date"
                    label="Gültig bis"
                    InputLabelProps={{ shrink: true }}
                    value={gueltigBis}
                    onChange={(e) =>
                      aendere(`${proPfad}.aufenthalt.gueltigBis`, e.target.value || undefined)
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="small"
                    sx={{ background: BLAU, textTransform: 'none', height: 40 }}
                    startIcon={<Icon icon="tabler:file-search" />}
                    onClick={() => setCheckOffen(true)}
                  >
                    Dokument prüfen
                  </Button>
                </Grid>
              </>
            ) : null}
          </Grid>

          {voll ? <TitelHinweis titel={titel} gueltigBis={gueltigBis} /> : null}

          {voll && zeigeArbeitserlaubnis ? (
            // Sauberes Raster statt wrappendem Stack (Martins Feedback
            // „befristet bis verrutscht"): Radio links, Datumsfeld bündig rechts.
            <Grid container spacing={2} alignItems="flex-start" mt={0.25}>
              <Grid item xs={12} sm={6}>
                <Stack direction="row" alignItems="center" gap={1.5} sx={{ minHeight: 40 }}>
                  <Typography fontSize={13.5} color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                    Arbeitserlaubnis
                  </Typography>
                  <RadioGroup
                    row
                    value={arbeitserlaubnis}
                    onChange={(e) =>
                      aendere(`${proPfad}.aufenthalt.arbeitserlaubnis`, e.target.value)
                    }
                  >
                    <FormControlLabel
                      value="keine"
                      control={<Radio size="small" />}
                      label="keine"
                    />
                    <FormControlLabel
                      value="vorhanden"
                      control={<Radio size="small" />}
                      label="vorhanden"
                    />
                  </RadioGroup>
                </Stack>
              </Grid>
              {/* arbeitBefristetToggle(): Datumsfeld nur bei „vorhanden" */}
              {arbeitserlaubnis === 'vorhanden' ? (
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    fullWidth
                    type="date"
                    label="befristet bis"
                    helperText="Leer lassen, wenn unbefristet"
                    InputLabelProps={{ shrink: true }}
                    value={arbeitBefristet}
                    onChange={(e) =>
                      aendere(
                        `${proPfad}.aufenthalt.arbeitBefristetBis`,
                        e.target.value || undefined
                      )
                    }
                  />
                </Grid>
              ) : null}
            </Grid>
          ) : null}
        </Box>
      ) : null}

      <AufenthaltsCheckDialog
        offen={checkOffen}
        onSchliessen={() => setCheckOffen(false)}
        slot={slot}
        titel={titel}
        gueltigBis={gueltigBis}
        daten={daten}
        aendere={aendere}
        proPfad={proPfad}
        atLabel={atLabel}
      />
    </Box>
  );
}
