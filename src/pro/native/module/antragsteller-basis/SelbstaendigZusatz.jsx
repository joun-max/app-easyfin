// ─────────────────────────────────────────────────────────────────────────────
// Zusatzbausteine des Selbstständigen-Blocks der Antragstellerspalte.
//
// Aufrufer: src/pro/nativ/module/antragsteller-basis/AntragstellerSpalte.jsx
// (Block „Selbstständige Tätigkeit", nur bei Beschäftigungsart
//  SELBSTSTAENDIGER / FREIBERUFLER). Bewusst als eigene Datei, damit die
// Antragstellerspalte — an der parallel gearbeitet wird — nur um Importe und
// zwei Einhängepunkte wächst.
//
// Enthält zwei Bausteine:
//
//  1) <BeteiligungsBlock> — Auftrag Martin (verbatim): „hier muss geprüft werden
//     zu wie viel % ein Selbständiger GEsellschafter an der GmbH beteiligt ist,
//     ggf. ergeht das auch schon aus dem Register hervor. Beteiligungsstruktur
//     muss dargestellt werden, mit empfehlung für die Finanzierung unter
//     prüfung."  Die Empfehlung selbst steht im Prüfungen-Tab
//     (module/pruefungen/beteiligung/BeteiligungsPruefung.jsx) — hier wird
//     ERFASST, dort BEWERTET. Beide lesen dieselben Pfade.
//
//  2) <NettoJahrFeld> — Auftrag Martin (verbatim): „nettoeinkommen bei
//     selbständigen muss hier p.A. Nettoeinkommen lauten nicht monatl."
//     ⚠ Es wird KEIN neues Feld angelegt: financialData.monthlyIncome trägt bei
//     Selbstständigen bereits einen JAHRESWERT, atNettoMonat() teilt ihn durch 12
//     (haushaltsModell.js Z. 189–193). Ein zweites Feld oder eine Ableitung in
//     den EP2-Pfad würde die Division verdoppeln. Begründung im Kopf von
//     module/pruefungen/beteiligung/beteiligungRegeln.js.
//
// Datenpfade (Pro-Zusatz):
//   proAnalyse.antragsteller.at<n>.selbstaendig.beteiligungen[]
//   proAnalyse.antragsteller.at<n>.selbstaendig.beteiligungAtProzent
//   proAnalyse.antragsteller.at<n>.selbstaendig.geschaeftsfuehrer
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  Grid,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import {
  NETTO_VERDACHT_HINWEIS,
  monatAusJahr,
  monatswertVerdacht,
  quoteAtVorschlag,
  quotenBilanz,
  stufeFuerQuote,
  zuZahl
} from '../pruefungen/beteiligung/beteiligungRegeln';
import { NETTO_JAHRES_TITEL, nettoJahresHinweis } from '../haushalte-beteiligte/texte';

const BLAU = '#0177b3';
const DUNKEL = '#016192';

const STUFEN_CHIP = {
  beherrschend: { text: '≥ 50 % · beherrschend', bg: 'var(--ef-ton-rot)', col: 'var(--ef-ton-text-rot)' },
  mitbestimmend: { text: '25–< 50 % · bankabhängig', bg: '#fffbeb', col: 'var(--ef-ton-text-gelb)' },
  gering: { text: '< 25 % · wie Angestellter', bg: '#f0fdf4', col: 'var(--ef-ton-text-gruen)' },
  unbekannt: { text: 'Quote offen', bg: '#f3f4f6', col: '#6b7280' }
};

const euro = (v) => Number(v || 0).toLocaleString('de-DE', { maximumFractionDigits: 0 });

/**
 * Zelle mit Entwurfszustand: committet erst beim Verlassen des Felds, damit
 * nicht jeder Tastendruck das komplette Beteiligungs-Array neu schreibt
 * (gleiche Mechanik wie FeldKatalog/EinzelFeld).
 */
function ZellenFeld({ wert, onCommit, ...rest }) {
  const [entwurf, setEntwurf] = React.useState(wert ?? '');
  React.useEffect(() => {
    setEntwurf(wert ?? '');
  }, [wert]);

  return (
    <TextField
      size="small"
      fullWidth
      value={entwurf}
      onChange={(e) => setEntwurf(e.target.value)}
      onBlur={() => {
        if (String(entwurf ?? '') !== String(wert ?? '')) onCommit(entwurf);
      }}
      {...rest}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Beteiligungsstruktur
   ═══════════════════════════════════════════════════════════════════════════ */

export function BeteiligungsBlock({ proPfad, daten, aendere, vorname, nachname }) {
  const pfadListe = `${proPfad}.selbstaendig.beteiligungen`;
  const pfadQuote = `${proPfad}.selbstaendig.beteiligungAtProzent`;
  const pfadGf = `${proPfad}.selbstaendig.geschaeftsfuehrer`;

  const roh = liesPfad(daten, pfadListe);
  const liste = Array.isArray(roh) ? roh : [];
  const quoteAt = liesPfad(daten, pfadQuote);
  const gf = liesPfad(daten, pfadGf);

  const bilanz = quotenBilanz(liste);
  const vorschlag = quoteAtVorschlag(liste, { vorname, nachname });
  const stufe = STUFEN_CHIP[stufeFuerQuote(quoteAt)];

  const schreibe = (neu) => aendere(pfadListe, neu);
  const zeileAendern = (index, feld, wertNeu) =>
    schreibe(liste.map((z, i) => (i === index ? { ...z, [feld]: wertNeu } : z)));

  const hinzufuegen = () =>
    schreibe([
      ...liste,
      { id: `bet-${Date.now()}`, name: '', quoteProzent: null, rolle: '', quelle: 'manuell' }
    ]);

  const entfernen = (index) => schreibe(liste.filter((_z, i) => i !== index));

  // Vorschlag ist nur dann anbietbar, wenn er eine Quote trägt und vom
  // erfassten Wert abweicht — sonst wäre der Knopf ein Blindklick.
  const vorschlagAnbieten =
    !vorschlag.mehrdeutig &&
    vorschlag.quoteProzent !== null &&
    zuZahl(quoteAt) !== vorschlag.quoteProzent;

  return (
    <Box
      mt={1}
      px={1.5}
      py={1.5}
      border={1}
      borderColor="#bfdbfe"
      sx={{ background: 'var(--ef-ton-blau)', borderRadius: '6px' }}>
      <Stack direction="row" alignItems="center" gap={1} mb={1} flexWrap="wrap">
        <Typography fontSize={12.5} fontWeight={700} color={DUNKEL}>
          👥 Beteiligungsstruktur der Gesellschaft
        </Typography>
        <Tooltip
          arrow
          title={
            'Die Beteiligungsquote entscheidet, ob die Bank den Antragsteller wie einen ' +
            'Selbstständigen oder wie einen Angestellten behandelt. Bewertung und ' +
            'Unterlagenliste stehen im Reiter „Prüfungen" unter „Beteiligungsstruktur & ' +
            'Finanzierungsempfehlung".'
          }>
          <Box component="span" display="inline-flex" color="text.secondary">
            <Icon icon="tabler:info-circle" width={14} />
          </Box>
        </Tooltip>
        <Box flex={1} />
        <Button
          size="small"
          sx={{ textTransform: 'none' }}
          startIcon={<Icon icon="tabler:plus" width={15} />}
          onClick={hinzufuegen}>
          Gesellschafter hinzufügen
        </Button>
      </Stack>

      {liste.length === 0 ? (
        <Typography fontSize={14} color="text.secondary" mb={1}>
          Noch keine Gesellschafter erfasst — „Register abgleichen&ldquo; übernimmt die
          Gesellschafterliste automatisch, soweit das Handelsregister sie führt (GmbH/UG).
        </Typography>
      ) : (
        <Box mb={1}>
          {/* Kopfzeile der Tabelle */}
          <Grid container spacing={1} px={0.5} pb={0.5}>
            <Grid item xs={12} sm={5}>
              <Typography fontSize={12.5} fontWeight={700} color="text.secondary">
                GESELLSCHAFTER
              </Typography>
            </Grid>
            <Grid item xs={5} sm={2}>
              <Typography fontSize={12.5} fontWeight={700} color="text.secondary">
                QUOTE %
              </Typography>
            </Grid>
            <Grid item xs={7} sm={3}>
              <Typography fontSize={12.5} fontWeight={700} color="text.secondary">
                ROLLE
              </Typography>
            </Grid>
            <Grid item xs={12} sm={2}>
              <Typography fontSize={12.5} fontWeight={700} color="text.secondary">
                QUELLE
              </Typography>
            </Grid>
          </Grid>

          {liste.map((z, i) => {
            const q = zuZahl(z?.quoteProzent);
            const breite = q === null ? 0 : Math.max(0, Math.min(100, q));
            const istRegister = z?.quelle === 'register';

            return (
              <Box
                key={z?.id ?? i}
                px={0.5}
                py={0.75}
                mb={0.5}
                sx={{
                  background: 'var(--ef-karte)',
                  border: '1px solid var(--ef-rahmen)',
                  borderRadius: '5px',
                  // Balken der Beteiligungsstruktur als Hintergrund der Zeile:
                  // eine Zeile = ein Anteil, ohne zusätzliches Diagramm.
                  backgroundImage: `linear-gradient(to right, rgba(1,119,179,.10) ${breite}%, transparent ${breite}%)`
                }}>
                <Grid container spacing={1} alignItems="center">
                  <Grid item xs={12} sm={5}>
                    <ZellenFeld
                      placeholder="Name"
                      wert={z?.name ?? ''}
                      onCommit={(v) => zeileAendern(i, 'name', v)}
                    />
                  </Grid>
                  <Grid item xs={5} sm={2}>
                    <ZellenFeld
                      type="number"
                      placeholder="%"
                      inputProps={{ step: '0.001', min: 0, max: 100 }}
                      wert={q ?? ''}
                      onCommit={(v) => zeileAendern(i, 'quoteProzent', v === '' ? null : Number(v))}
                    />
                  </Grid>
                  <Grid item xs={7} sm={3}>
                    <ZellenFeld
                      placeholder="Rolle"
                      wert={z?.rolle ?? ''}
                      onCommit={(v) => zeileAendern(i, 'rolle', v)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <Stack direction="row" alignItems="center" gap={0.5}>
                      <Chip
                        size="small"
                        label={istRegister ? 'Register' : 'manuell'}
                        sx={{
                          fontSize: 12,
                          height: 20,
                          fontWeight: 700,
                          bgcolor: istRegister ? '#e0f2fe' : '#f3f4f6',
                          color: istRegister ? DUNKEL : '#6b7280'
                        }}
                      />
                      {z?.nominalEuro ? (
                        <Tooltip title={`Nominalbetrag / Haftsumme ${euro(z.nominalEuro)} €`} arrow>
                          <Box component="span" display="inline-flex" color="text.secondary">
                            <Icon icon="tabler:coin-euro" width={14} />
                          </Box>
                        </Tooltip>
                      ) : null}
                      <IconButton
                        size="small"
                        sx={{ ml: 'auto' }}
                        onClick={() => {
                          if (window.confirm('Gesellschafter wirklich entfernen?')) entfernen(i);
                        }}>
                        <Icon icon="tabler:trash" width={14} />
                      </IconButton>
                    </Stack>
                  </Grid>
                </Grid>
              </Box>
            );
          })}

          {bilanz.hinweis ? (
            <Typography fontSize={13.5} color="var(--ef-ton-text-gelb)" mt={0.5}>
              ⚠ {bilanz.hinweis}
            </Typography>
          ) : (
            <Typography fontSize={13.5} color="var(--ef-ton-text-gruen)" mt={0.5}>
              ✓ Quoten summieren auf {bilanz.summe.toFixed(2).replace('.', ',')} %
            </Typography>
          )}
        </Box>
      )}

      {/* Hervorgehobenes Feld: Quote DES Antragstellers */}
      <Box
        mt={1}
        px={1.5}
        py={1.25}
        sx={{ background: 'var(--ef-karte)', border: `2px solid ${BLAU}`, borderRadius: '6px' }}>
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} sm={5}>
            <TextField
              size="small"
              fullWidth
              type="number"
              label="Beteiligungsquote AT"
              inputProps={{ step: '0.001', min: 0, max: 100 }}
              InputProps={{ endAdornment: <Typography fontSize={13.5}>%</Typography> }}
              value={quoteAt ?? ''}
              onChange={(e) =>
                aendere(pfadQuote, e.target.value === '' ? undefined : Number(e.target.value))
              }
            />
          </Grid>
          <Grid item xs={12} sm={7}>
            <Stack gap={0.5}>
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                <Chip
                  size="small"
                  label={stufe.text}
                  sx={{ fontSize: 12, fontWeight: 700, bgcolor: stufe.bg, color: stufe.col }}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={gf === true}
                      onChange={(e) => aendere(pfadGf, e.target.checked)}
                    />
                  }
                  label={<Typography fontSize={13.5}>Geschäftsführer-Stellung</Typography>}
                />
              </Stack>
              {vorschlagAnbieten ? (
                <Button
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: 'none', alignSelf: 'flex-start' }}
                  startIcon={<Icon icon="tabler:wand" width={15} />}
                  onClick={() => aendere(pfadQuote, vorschlag.quoteProzent)}>
                  {String(vorschlag.quoteProzent).replace('.', ',')} % aus „{vorschlag.name}
                  &ldquo; übernehmen
                </Button>
              ) : null}
              {vorschlag.mehrdeutig ? (
                <Typography fontSize={13.5} color="var(--ef-ton-text-gelb)">
                  ⚠ {vorschlag.kandidaten} Gesellschafter passen auf den Namen des Antragstellers —
                  Quote bitte manuell zuordnen.
                </Typography>
              ) : null}
            </Stack>
          </Grid>
        </Grid>
        <Typography fontSize={13.5} color="text.secondary" mt={0.75}>
          Bewertung, Ampel und Unterlagenliste: Reiter „Prüfungen&ldquo; → „👥 Beteiligungsstruktur
          &amp; Finanzierungsempfehlung&ldquo;.
        </Typography>
      </Box>
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Nettoeinkommen p. a.
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Nettoeinkommen des Selbstständigen. Schreibt auf den BESTEHENDEN EP2-Pfad
 * `financialData.monthlyIncome`, der bei dieser Beschäftigungsart per Konvention
 * den Jahreswert trägt — deshalb nur die Beschriftung „p. a." und die abgeleitete
 * Monatszeile, keine zweite Datenhaltung.
 *
 * BEWUSST OHNE UMRECHNUNGSKNOPF: der Plausibilitätshinweis meldet nur, dass ein
 * Wert für ein Jahresnetto ungewöhnlich niedrig ist (Altdatenfall aus der Zeit,
 * als das Feld „Monatl. Nettoeinkommen" hieß). Korrigieren muss der Vermittler
 * selbst — ein Ein-Klick-„× 12" würde bei einem korrekt erfassten, nur kleinen
 * Jahresnetto einen Faktor-12-Fehler in die Haushaltsrechnung schreiben.
 */
export function NettoJahrFeld({ pfadNetto, daten, aendere }) {
  const wert = liesPfad(daten, pfadNetto);
  const [entwurf, setEntwurf] = React.useState(wert ?? '');
  React.useEffect(() => {
    setEntwurf(wert ?? '');
  }, [wert]);

  const monat = monatAusJahr(wert);
  const verdacht = monatswertVerdacht(wert);

  return (
    <Box>
      <TextField
        size="small"
        fullWidth
        type="number"
        label="Nettoeinkommen p. a."
        helperText={NETTO_JAHRES_TITEL}
        FormHelperTextProps={{ sx: { fontSize: 13.5, ml: 0 } }}
        InputProps={{ endAdornment: <Typography fontSize={13.5}>€</Typography> }}
        value={entwurf}
        onChange={(e) => setEntwurf(e.target.value)}
        onBlur={() => {
          if (String(entwurf ?? '') !== String(wert ?? '')) {
            aendere(pfadNetto, entwurf === '' ? undefined : Number(entwurf));
          }
        }}
      />
      {monat !== null ? (
        <Typography fontSize={13.5} color={DUNKEL} fontWeight={600} mt={0.5}>
          → {nettoJahresHinweis(Math.round(monat).toLocaleString('de-DE'))}
        </Typography>
      ) : null}
      {verdacht.verdacht ? (
        <Alert severity="warning" sx={{ mt: 0.75, fontSize: 13.5, py: 0.25 }}>
          {NETTO_VERDACHT_HINWEIS} Wäre der Betrag ein Monatswert, entspräche das{' '}
          {euro(verdacht.alsJahr)} € p. a.
        </Alert>
      ) : null}
    </Box>
  );
}
