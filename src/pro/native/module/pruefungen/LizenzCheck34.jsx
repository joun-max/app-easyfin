// ─────────────────────────────────────────────────────────────────────────────
// §34i / §34k / §34c Lizenz-Check — Nativ-UI (Schritt 1 / 2 / 2b / 3).
//
// Port des Akkordeon-Markups aus easybaufi-workflow.html (L3585–3758) plus
// Ergebnisbanner, Self-Audit-Block und Bank-Textbaustein (L16346–16517).
// Persistenz: applicantData.proAnalyse.pruefungen.lizenz34.* über
// aendere(pfad, wert) → Autosave-Pipeline der Fallseite.
//
// ⚖ Alle Rechtstexte stammen aus rechtstexte.js (jur. Freigabe offen).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import {
  DISCLAIMER_LIZENZ,
  EHEPARTNER_TIPP,
  EXISTENZGRUENDUNG_TIPP,
  FARBEN,
  LIZENZ_ERKLAERUNG,
  LIZENZ_KACHELN,
  PARAGRAF_491_ZEILEN
} from './rechtstexte';
import {
  AT1_EIGENSCHAFT_OPTIONEN,
  AT2_EIGENSCHAFT_OPTIONEN,
  EHEVORTEIL_OPTIONEN,
  EXISTENZGRUENDUNG_OPTIONEN,
  JA_NEIN_UNKLAR,
  LIZENZ_STILE,
  ZWECK_OPTIONEN,
  liz34AllCalc,
  liz34Label,
  liz34LabelZweck,
  liz34Sichtbarkeit
} from './lizenz34Regeln';

const BASIS = 'proAnalyse.pruefungen.lizenz34';

const BUNDESLAENDER = [
  'Baden-Württemberg',
  'Bayern',
  'Berlin',
  'Brandenburg',
  'Bremen',
  'Hamburg',
  'Hessen',
  'Mecklenburg-Vorpommern',
  'Niedersachsen',
  'Nordrhein-Westfalen',
  'Rheinland-Pfalz',
  'Saarland',
  'Sachsen',
  'Sachsen-Anhalt',
  'Schleswig-Holstein',
  'Thüringen'
];

function Info({ tipp }) {
  return (
    <Tooltip title={tipp} arrow placement="top">
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 14,
          height: 14,
          ml: 0.5,
          borderRadius: '50%',
          bgcolor: FARBEN.g200,
          color: FARBEN.g600,
          fontSize: 12,
          fontWeight: 700,
          cursor: 'help'
        }}>
        i
      </Box>
    </Tooltip>
  );
}

function HinweisBox({ hinweis }) {
  if (!hinweis) return null;

  return (
    <Box
      p="8px 11px"
      borderRadius="6px"
      fontSize={13.5}
      lineHeight={1.65}
      bgcolor={hinweis.bg}
      border={`1px solid ${hinweis.brd}`}
      color={hinweis.col}>
      {hinweis.text}
    </Box>
  );
}

function Karte({ children, ...rest }) {
  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={`1px solid ${FARBEN.border}`}
      borderRadius="7px"
      p="11px 13px"
      mb={1.5}
      {...rest}>
      {children}
    </Box>
  );
}

function SchrittTitel({ children, tipp }) {
  return (
    <Typography fontSize={12.5} fontWeight={700} color={FARBEN.lila} letterSpacing=".04em" mb={1}>
      {children}
      {tipp ? <Info tipp={tipp} /> : null}
    </Typography>
  );
}

export default function LizenzCheck34({ daten, aendere, mandant = 'Kredithaus24', fallId = '' }) {
  const w = (feld) => liesPfad(daten, `${BASIS}.${feld}`) ?? '';
  const [pdfLaeuft, setPdfLaeuft] = useState(false);
  const [pdfMeldung, setPdfMeldung] = useState('');

  // Martin 01.10.2026: „hier muss eine PDF datei rauskommen … automatisch in
  // easydocs ablegen" — Server setzt das gespeicherte Ergebnis im Briefbogen
  // (Logo, Biber) und legt es in der Akte ab (api/pro/gutachten/erlaubnis).
  const pdfErzeugen = async (erg) => {
    setPdfLaeuft(true);
    setPdfMeldung('');
    try {
      const { gutachtenPdfLaden, ablageMeldung } = await import('../../druck/gutachtenPdf');
      const r = await gutachtenPdfLaden(
        '/api/pro/gutachten/erlaubnis',
        {
          caseId: fallId,
          fallNummer: String(daten?.applicationNumber ?? ''),
          ergebnis: erg,
          eingabe: {
            at1: liz34Label(w('at1Eig')),
            at2: liz34Label(w('at2Eig') || 'kein_at2'),
            zweck: liz34LabelZweck(w('zweck'))
          }
        },
        'Erlaubnis-Einschaetzung.pdf'
      );
      setPdfMeldung(ablageMeldung(r));
      aendere(`${BASIS}.ergebnis`, { ...erg, pdfAm: new Date().toISOString() });
    } catch (e) {
      setPdfMeldung(`PDF nicht erstellt: ${e?.message || e}`);
    } finally {
      setPdfLaeuft(false);
    }
  };
  const setz = (feld, wert) => aendere(`${BASIS}.${feld}`, wert === '' ? undefined : wert);

  const at1Eig = w('at1Eig');
  const at2Eig = w('at2Eig') || 'kein_at2';
  const zweck = w('zweck');

  const sicht = useMemo(
    () => liz34Sichtbarkeit({ at1Eig, at2Eig, zweck }),
    [at1Eig, at2Eig, zweck]
  );

  const ergebnis = liesPfad(daten, `${BASIS}.ergebnis`) ?? null;

  // ── Registerabfrage (KI + Websuche) ──────────────────────────────────────
  const [regLaeuft, setRegLaeuft] = useState(false);
  const [regFehler, setRegFehler] = useState(null);
  const register = liesPfad(daten, `${BASIS}.register`) ?? null;
  const regName = w('registerName');
  const regLand = w('registerLand');

  const berechnen = () => {
    const res = liz34AllCalc({
      at1Eig,
      at2Eig,
      zweck,
      gde: w('gde'),
      besi: w('besi'),
      wohn: w('wohn'),
      exgr: w('exgr'),
      exgrBetrag: w('exgrBetrag'),
      eheVorteil: w('eheVorteil'),
      absender: mandant
    });
    aendere(`${BASIS}.ergebnis`, { ...res, erstelltAm: new Date().toISOString() });
  };

  const registerPruefen = async () => {
    setRegLaeuft(true);
    setRegFehler(null);
    try {
      const antwort = await fetch('/api/pro/pruefungen/register34', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: regName, bundesland: regLand })
      });
      const d = await antwort.json().catch(() => null);
      if (!antwort.ok || !d?.ergebnis) {
        throw new Error(d?.error || `Registerabfrage fehlgeschlagen (HTTP ${antwort.status})`);
      }
      aendere(`${BASIS}.register`, { ...d.ergebnis, geprueftAm: new Date().toISOString() });
    } catch (e) {
      setRegFehler(e?.message || 'Registerabfrage nicht möglich.');
    } finally {
      setRegLaeuft(false);
    }
  };

  const stil = ergebnis ? (LIZENZ_STILE[ergebnis.lclass] ?? LIZENZ_STILE.gelb) : null;

  return (
    <Box>
      {/* Erklärungsbox */}
      <Box
        sx={{ background: '#ffffff' }}
        border={`1.5px solid ${FARBEN.lilaBrd}`}
        borderRadius="8px"
        p="11px 15px"
        mb={2}>
        <Typography fontSize={14} fontWeight={700} color={FARBEN.lila} mb={0.75}>
          Was wird hier geprüft?
        </Typography>
        <Typography fontSize={13.5} color={FARBEN.g700} lineHeight={1.7}>
          {LIZENZ_ERKLAERUNG(mandant)}
        </Typography>
        <Stack direction="row" gap={0.75} mt={1.25} flexWrap="wrap">
          {LIZENZ_KACHELN.map((k) => (
            <Box
              key={k.paragraf}
              p="6px 11px"
              bgcolor={k.bg}
              border={`1px solid ${k.brd}`}
              borderRadius="5px"
              fontSize={12.5}>
              <Box component="strong" color={k.col}>
                {k.paragraf}
              </Box>{' '}
              <Box component="span" color={FARBEN.g600}>
                {k.text}
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* SCHRITT 1 */}
      <Box
        bgcolor="var(--ef-karte)"
        border={`1.5px solid rgba(124,58,237,.3)`}
        borderRadius="8px"
        p="13px 15px"
        mb={1.5}>
        <SchrittTitel tipp="Beides entscheidend: Wer schließt den Darlehensvertrag ab UND in welcher Eigenschaft? Eine GmbH-Geschäftsführerin die privat kauft kann trotzdem Verbraucherin sein — entscheidend ist ob das Darlehen in Zusammenhang mit unternehmerischer Tätigkeit steht.">
          Schritt 1 — Wer sind die Darlehensnehmer und wie handeln sie?
        </SchrittTitel>

        <Box
          bgcolor={FARBEN.g50}
          border={`1px solid ${FARBEN.border}`}
          borderRadius="7px"
          p="11px 13px"
          mb={1}>
          <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g700} mb={1}>
            Antragsteller 1 (AT1)
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={12} md={6}>
              <TextField
                select
                size="small"
                fullWidth
                label="Wie handelt AT1 beim Darlehensabschluss?"
                value={at1Eig}
                onChange={(e) => setz('at1Eig', e.target.value)}>
                <MenuItem value="">
                  <em>– wählen –</em>
                </MenuItem>
                {AT1_EIGENSCHAFT_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <HinweisBox hinweis={sicht.hinweisAt1} />
            </Grid>
          </Grid>
        </Box>

        <Box
          bgcolor={FARBEN.g50}
          border={`1px solid ${FARBEN.border}`}
          borderRadius="7px"
          p="11px 13px"
          mb={1}>
          <Typography fontSize={13.5} fontWeight={700} color={FARBEN.g700} mb={1}>
            Antragsteller 2 (AT2) — falls Mitdarlehensnehmer
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={12} md={6}>
              <TextField
                select
                size="small"
                fullWidth
                label="Wie handelt AT2 beim Darlehensabschluss?"
                value={at2Eig}
                onChange={(e) => setz('at2Eig', e.target.value)}>
                {AT2_EIGENSCHAFT_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <HinweisBox hinweis={sicht.hinweisAt2} />
            </Grid>
          </Grid>
        </Box>

        {sicht.statusZeile && (
          <Box
            p="9px 13px"
            borderRadius="6px"
            bgcolor={sicht.statusZeile.bg}
            border={`1.5px solid ${sicht.statusZeile.brd}`}
            color={sicht.statusZeile.col}
            fontSize={14}
            fontWeight={700}>
            {sicht.statusZeile.text}
          </Box>
        )}
      </Box>

      {/* SCHRITT 2 */}
      <Karte>
        <SchrittTitel tipp="Entscheidend für §34i: Der Darlehenszweck muss Erwerb oder Erhaltung von Eigentum an Grundstück oder Gebäude sein (§491 Abs.3 Nr.1 BGB). Nur wenn Verbrauchereigenschaft + richtiger Zweck + dingliche Besicherung zusammenkommen, ist §34i die richtige Erlaubnis.">
          Schritt 2 — Wofür wird das Darlehen verwendet?
        </SchrittTitel>
        <Grid container spacing={1.25}>
          <Grid item xs={12} md={6}>
            <TextField
              select
              size="small"
              fullWidth
              label="Mittelverwendung"
              value={zweck}
              onChange={(e) => setz('zweck', e.target.value)}>
              <MenuItem value="">
                <em>– wählen –</em>
              </MenuItem>
              {ZWECK_OPTIONEN.map((o) => (
                <MenuItem key={o.wert} value={o.wert}>
                  {o.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <HinweisBox hinweis={sicht.hinweisZweck} />
          </Grid>
        </Grid>
      </Karte>

      {/* SCHRITT 2b — bedingt sichtbar */}
      {sicht.zeigeZusatzBlock && (
        <Karte>
          <SchrittTitel tipp="Diese Angaben werden nur bei bestimmten Konstellationen abgefragt: Existenzgründung mit Darlehen ≤ 75.000 € unterliegt verbraucherschutzähnlichen Regeln (§§ 491–512 BGB). Ehepartner-Mitdarlehensnehmer ohne wirtschaftlichen Vorteil sind BGH-relevant (Sittenwidrigkeit).">
            Schritt 2b — Zusatzangaben für korrekte Einordnung
          </SchrittTitel>

          {sicht.zeigeExistenzgruendung && (
            <Box
              bgcolor={FARBEN.g50}
              border={`1px solid ${FARBEN.border}`}
              borderRadius="6px"
              p="10px 12px"
              mb={1.25}>
              <Typography fontSize={12.5} fontWeight={700} color={FARBEN.g700} mb={0.75}>
                🚀 Existenzgründungs-Sondertatbestand
                <Info tipp={EXISTENZGRUENDUNG_TIPP} />
              </Typography>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={6}>
                  <Typography fontSize={12.5} color={FARBEN.g500} mb={0.5}>
                    Liegt eine Existenzgründung vor?
                  </Typography>
                  <RadioGroup row value={w('exgr')} onChange={(e) => setz('exgr', e.target.value)}>
                    {EXISTENZGRUENDUNG_OPTIONEN.map((o) => (
                      <FormControlLabel
                        key={o.wert}
                        value={o.wert}
                        control={<Radio size="small" />}
                        label={<Typography fontSize={13.5}>{o.label}</Typography>}
                      />
                    ))}
                  </RadioGroup>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    fullWidth
                    type="number"
                    label="Nettodarlehensbetrag (€)"
                    placeholder="z.B. 50000"
                    value={w('exgrBetrag')}
                    onChange={(e) => setz('exgrBetrag', e.target.value)}
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {sicht.zeigeEhepartner && (
            <Box
              bgcolor={FARBEN.g50}
              border={`1px solid ${FARBEN.border}`}
              borderRadius="6px"
              p="10px 12px">
              <Typography fontSize={12.5} fontWeight={700} color={FARBEN.g700} mb={0.75}>
                💍 Ehepartner-Mitdarlehensnehmer — wirtschaftlicher Vorteil
                <Info tipp={EHEPARTNER_TIPP} />
              </Typography>
              <Typography fontSize={12.5} color={FARBEN.g500} mb={0.5}>
                Hat der Ehepartner einen eigenen wirtschaftlichen Vorteil aus dem Darlehen?
              </Typography>
              <RadioGroup
                row
                value={w('eheVorteil')}
                onChange={(e) => setz('eheVorteil', e.target.value)}>
                {EHEVORTEIL_OPTIONEN.map((o) => (
                  <FormControlLabel
                    key={o.wert}
                    value={o.wert}
                    control={<Radio size="small" />}
                    label={<Typography fontSize={13.5}>{o.label}</Typography>}
                  />
                ))}
              </RadioGroup>
            </Box>
          )}
        </Karte>
      )}

      {/* SCHRITT 3 — §491 Abs. 3 BGB */}
      {sicht.zeigeImmoCheck && (
        <Karte>
          <SchrittTitel tipp="§491 Abs.3 BGB nennt 3 kumulativ erforderliche Voraussetzungen für Immobiliar-Verbraucherdarlehen: (1) Erwerb/Erhaltung Eigentum Grundstück/Gebäude, (2) dingliche Besicherung durch Immobilie, (3) Wohnnutzung überwiegt bei der Sicherheit. Alle drei müssen erfüllt sein.">
            Schritt 3 — §491 Abs. 3 BGB Pflichtvoraussetzungen prüfen
          </SchrittTitel>
          <Stack gap={1.25}>
            {PARAGRAF_491_ZEILEN.map((z) => (
              <Stack
                key={z.schluessel}
                direction={{ xs: 'column', md: 'row' }}
                alignItems={{ md: 'center' }}
                gap={1.5}
                p="9px 11px"
                bgcolor={FARBEN.g50}
                borderRadius="5px">
                <Typography fontSize={13.5} fontWeight={600} color={FARBEN.g700} flex={1}>
                  {z.label}
                  <Info tipp={z.tipp} />
                </Typography>
                <RadioGroup
                  row
                  value={w(z.schluessel)}
                  onChange={(e) => setz(z.schluessel, e.target.value)}>
                  {JA_NEIN_UNKLAR.map((o) => (
                    <FormControlLabel
                      key={o.wert}
                      value={o.wert}
                      control={<Radio size="small" />}
                      label={<Typography fontSize={14}>{o.label}</Typography>}
                    />
                  ))}
                </RadioGroup>
              </Stack>
            ))}
          </Stack>
        </Karte>
      )}

      {/* ERGEBNIS-BUTTON */}
      <Button
        fullWidth
        variant="contained"
        onClick={berechnen}
        startIcon={<Icon icon="tabler:clock-check" />}
        sx={{
          textTransform: 'none',
          fontWeight: 700,
          mb: 1.5,
          background: '#0177b3'
        }}>
        Einschätzung erstellen — §34i / §34k oder §34c?
      </Button>

      {/* ERGEBNIS */}
      {ergebnis && stil && (
        <Box borderRadius="8px" overflow="hidden" border={`2px solid ${stil.brd}`} mb={2}>
          <Stack
            direction="row"
            alignItems="center"
            gap={1.5}
            p="13px 18px"
            color="#fff"
            sx={{ background: stil.gbg }}>
            <Typography fontSize={26}>{stil.icon}</Typography>
            <Box flex={1}>
              <Typography
                fontSize={12}
                fontWeight={700}
                sx={{ opacity: 0.65 }}
                letterSpacing=".07em">
                Benötigte Vermittler-Erlaubnis
              </Typography>
              <Typography fontSize={17} fontWeight={900} color="inherit">
                {ergebnis.lizenz}
              </Typography>
            </Box>
            <Box
              p="4px 14px"
              borderRadius="20px"
              fontSize={13.5}
              fontWeight={700}
              sx={{ background: 'rgba(255,255,255,.2)' }}>
              {stil.lbl}
            </Box>
          </Stack>

          <Box bgcolor="var(--ef-karte)" p="13px 18px">
            <Typography
              fontSize={13.5}
              fontWeight={700}
              color={FARBEN.g500}
              letterSpacing=".05em"
              mb={0.5}>
              Begründung
            </Typography>
            <Typography fontSize={14} color={FARBEN.g700} lineHeight={1.7}>
              {ergebnis.grund}
            </Typography>

            {ergebnis.fehlend?.length > 0 && (
              <Box
                mt={1}
                p="8px 12px"
                bgcolor="var(--ef-ton-orange)"
                border={`1px solid ${FARBEN.gelbBrd}`}
                borderRadius="5px">
                <Typography fontSize={12.5} fontWeight={700} color={FARBEN.orange} mb={0.5}>
                  Fehlende Angaben
                </Typography>
                {ergebnis.fehlend.map((f) => (
                  <Typography key={f} fontSize={13.5} color={FARBEN.gelb}>
                    • {f}
                  </Typography>
                ))}
              </Box>
            )}

            {ergebnis.hinweise?.length > 0 && (
              <Box
                mt={1.25}
                p="10px 13px"
                bgcolor={FARBEN.gelbBg}
                border={`1px solid ${FARBEN.gelbBrd}`}
                borderRadius="6px">
                <Typography
                  fontSize={12.5}
                  fontWeight={700}
                  color={FARBEN.gelb}
                  letterSpacing=".05em"
                  mb={0.75}>
                  Hinweise / Sondertatbestände
                </Typography>
                {ergebnis.hinweise.map((h, i) => (
                  <Typography
                    key={i}
                    fontSize={13.5}
                    color="var(--ef-ton-text-gelb)"
                    lineHeight={1.6}
                    mb={0.5}>
                    → {h}
                  </Typography>
                ))}
              </Box>
            )}

            {ergebnis.inkonsistenzen?.length > 0 && (
              <Box
                mt={1.25}
                p="10px 13px"
                bgcolor="var(--ef-ton-rot)"
                border="1.5px solid #fca5a5"
                borderRadius="6px">
                <Typography
                  fontSize={12.5}
                  fontWeight={700}
                  color={FARBEN.rot}
                  letterSpacing=".05em"
                  mb={0.75}>
                  ⚠ Self-Audit — Mögliche Inkonsistenzen in der Erfassung
                  <Info tipp="Diese Hinweise zeigen Konstellationen, in denen die Eingaben sich widersprechen oder in denen eine Bank-Rückfrage zu erwarten ist. Bitte Eingaben prüfen oder im Textbaustein dokumentieren." />
                </Typography>
                {ergebnis.inkonsistenzen.map((i, idx) => (
                  <Typography
                    key={idx}
                    fontSize={13.5}
                    color="var(--ef-ton-text-rot)"
                    lineHeight={1.6}
                    mb={0.5}>
                    → {i}
                  </Typography>
                ))}
              </Box>
            )}

            <Box
              mt={1.5}
              p="11px 14px"
              bgcolor={FARBEN.g50}
              border={`1px solid ${FARBEN.border}`}
              borderRadius="6px">
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                <Typography
                  fontSize={12.5}
                  fontWeight={700}
                  color={FARBEN.g500}
                  letterSpacing=".05em">
                  📋 Strukturierter Bank-Textbaustein
                </Typography>
                <Stack direction="row" gap={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={pdfLaeuft}
                    startIcon={<Icon icon="tabler:file-type-pdf" width={16} />}
                    sx={{ textTransform: 'none', fontSize: 12.5 }}
                    onClick={() => pdfErzeugen(ergebnis)}>
                    {pdfLaeuft ? 'PDF wird erstellt …' : 'Als PDF (Briefbogen, Ablage in EasyDocs)'}
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    sx={{ textTransform: 'none', bgcolor: FARBEN.lila, fontSize: 12.5 }}
                    onClick={() => navigator.clipboard?.writeText(ergebnis.textbaustein)}>
                    Kopieren
                  </Button>
                </Stack>
              </Stack>
              {pdfMeldung ? (
                <Typography fontSize={12.5} color={FARBEN.g500} mb={1}>
                  {pdfMeldung}
                </Typography>
              ) : null}
              <Box
                component="pre"
                m={0}
                fontSize={12.5}
                color={FARBEN.g700}
                lineHeight={1.65}
                sx={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                {ergebnis.textbaustein}
              </Box>
            </Box>

            <Typography fontSize={12} color="text.secondary" display="block" mt={1.5}>
              {DISCLAIMER_LIZENZ}
            </Typography>
          </Box>
        </Box>
      )}

      {/* Registerabfrage Vermittlerregister */}
      <Karte>
        <SchrittTitel tipp="Prüft über eine Websuche im Vermittlerregister (vermittlerregister.info), ob für den genannten Vermittler bzw. die Firma eine §34i- oder §34c-Erlaubnis eingetragen ist. Ergebnis ist ein Rechercheergebnis, keine amtliche Auskunft.">
          Registerabfrage — Vermittlerregister §34i / §34c
        </SchrittTitel>
        <Grid container spacing={1.25} alignItems="center">
          <Grid item xs={12} sm={5}>
            <TextField
              size="small"
              fullWidth
              label="Vermittler- / Firmenname"
              value={regName}
              onChange={(e) => setz('registerName', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select
              size="small"
              fullWidth
              label="Bundesland"
              value={regLand}
              onChange={(e) => setz('registerLand', e.target.value)}>
              <MenuItem value="">
                <em>– wählen –</em>
              </MenuItem>
              {BUNDESLAENDER.map((b) => (
                <MenuItem key={b} value={b}>
                  {b}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Button
              fullWidth
              variant="outlined"
              disabled={regLaeuft || !regName}
              onClick={registerPruefen}
              startIcon={regLaeuft ? <CircularProgress size={14} /> : <Icon icon="tabler:search" />}
              sx={{ textTransform: 'none' }}>
              Register prüfen
            </Button>
          </Grid>
        </Grid>

        {regFehler && (
          <Typography fontSize={12.5} color={FARBEN.rot} mt={1}>
            {regFehler}
          </Typography>
        )}

        {register && (
          <Box
            mt={1.5}
            p="10px 13px"
            borderRadius="6px"
            bgcolor={register.gefunden ? FARBEN.gruenBg : FARBEN.gelbBg}
            border={`1px solid ${register.gefunden ? FARBEN.gruenBrd : FARBEN.gelbBrd}`}>
            <Stack direction="row" gap={0.75} flexWrap="wrap" mb={0.75}>
              <Chip
                size="small"
                label={register.hat34i ? '§34i eingetragen' : '§34i nicht belegt'}
                sx={{
                  fontSize: 12,
                  height: 20,
                  bgcolor: register.hat34i ? '#dcfce7' : FARBEN.g100
                }}
              />
              <Chip
                size="small"
                label={register.hat34c ? '§34c eingetragen' : '§34c nicht belegt'}
                sx={{
                  fontSize: 12,
                  height: 20,
                  bgcolor: register.hat34c ? '#dcfce7' : FARBEN.g100
                }}
              />
              {register.erlaubnisNr && (
                <Chip
                  size="small"
                  label={`Nr. ${register.erlaubnisNr}`}
                  sx={{ fontSize: 12, height: 24 }}
                />
              )}
              {register.ihk && (
                <Chip size="small" label={register.ihk} sx={{ fontSize: 12, height: 24 }} />
              )}
            </Stack>
            <Typography fontSize={13.5} color={FARBEN.g700} lineHeight={1.6}>
              {register.hinweis}
            </Typography>
            {register.quelle && (
              <Typography
                component="a"
                href={register.quelle}
                target="_blank"
                rel="noreferrer"
                fontSize={12.5}
                color={FARBEN.blau}
                display="block"
                mt={0.5}>
                Quelle öffnen
              </Typography>
            )}
          </Box>
        )}
      </Karte>
    </Box>
  );
}
