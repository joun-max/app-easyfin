// ─────────────────────────────────────────────────────────────────────────────
// NettoKalkulatorDialog — Nativ-Port von openNettoKalkulator(atId).
// 5 Tabs: Lohnabrechnungen/Besoldungsnachweis · PSD2-Kontoabgleich ·
// Meldemerkmale/Besoldungsprüfung · Ergebnis & Übernahme · Gutachten.
// Bei Beschäftigungsart „Beamter/Soldat" schaltet der Dialog in den
// Besoldungsmodus (anderer Titel, Kopfton Bernstein, Checkliste, Prüfmethodik).
// State liegt unter applicantData.proAnalyse.einkommen.<at>.kalk
//   = { sheets, psd2, psd2Eingaben, meldeEingaben, meldeCheck, result }.
//
// EasyFin-Design (Martin 01.10.2026, „Rechner-Design an das EasyFin-Design
// anpassen"): Kopf in Primärblau ohne Verlauf, Tabler-Icons statt Emojis,
// Standardschrift 14 px, keine Versal-Minilabels, keine Pill-Chips, Flächen
// var(--ef-flaeche)/var(--ef-karte), Rahmen var(--ef-rahmen), Radius 6 px.
// Datenpfade, setzeKalk, Rechenkern und Übernahme-Logik unverändert.
//
// EasyDocs (Martin 01.10.2026): Leiste „Aus der EasyDocs-Akte" über der
// Dropzone — Dokumente aus der Akte laufen durch DENSELBEN Analyseweg
// (dateienVerarbeiten → /lohnzettel). Dropzone-Uploads landen parallel in der
// Akte (inAkteAblegen, Preset Gehaltsabrechnung) — Fehler nur als Hinweis.
// Gutachten: Server-PDF mit Briefbogen (/api/pro/gutachten/netto) + Ablage in
// EasyDocs; schlägt die Route fehl, Rückfall auf jsPDF (ohne Briefbogen).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  LinearProgress,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { EF_BLAU, HinweisBox, UnterTitel } from '../../AbschnittKarte';
import { liesPfad } from '../../feldWerkzeuge';
import AkteDokumente, { inAkteAblegen } from '../../druck/AkteDokumente';
import { ablageMeldung, gutachtenPdfLaden } from '../../druck/gutachtenPdf';
import {
  KINDERFREIBETRAG_STUFEN,
  MELDE_TEXT_OK,
  MELDE_TEXT_WARN,
  PSD2_ABWEICHUNG_SCHWELLE,
  PSD2_TEXT_OK,
  PSD2_TEXT_WARN,
  VAR_LABELS,
  VAR_TYPEN,
  ekPfadAt,
  euroDe,
  istBeamtenKindergeld,
  nkBerechnen,
  nkMeldeCheck,
  nkZulagenTabelle,
  psd2Abgleich
} from './einkommenRechnen';
import {
  BESOLDUNG_CHECKLISTE,
  BESOLDUNG_EINLEITUNG,
  BESOLDUNG_PRUEFMETHODIK,
  BESOLDUNG_TITEL,
  BESOLDUNG_UPLOAD_LABEL,
  LOHN_UPLOAD_LABEL,
  NK_KI_HINWEIS,
  NK_MAX_DATEIEN,
  NK_METHODIK_HINWEIS
} from './beschaeftigungWissen';

// Bernstein-Ton für die Beamten-Variante (Besoldung) — nur der Kopf und das
// Hinweis-Icon tragen den Ton, der Rest bleibt im EasyFin-Standard.
const BERNSTEIN = '#b45309';

const STEUERKLASSEN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const OK_GRUEN = '#15803d';
const WARN_AMBER = '#b45309';
const FEHLER_ROT = '#b91c1c';

/** Preset-Fächer der Akte, die zum Rechner passen (Spec gutachten-briefbogen-easydocs). */
const PRESETS_LOHN = ['Gehaltsabrechnung', 'Lohnsteuerbescheinigung'];
const PRESETS_BESOLDUNG = ['Gehaltsabrechnung'];
const ABLAGE_PRESET = 'Gehaltsabrechnung';

/** at1/at2 → EasyDocs-Antragsteller; Zusatzhaushalte (hh1.at1 …) bleiben ohne Zuordnung. */
function akteApplicant(atSchluessel) {
  if (atSchluessel === 'at1') return 'firstApplicant';
  if (atSchluessel === 'at2') return 'secondApplicant';

  return '';
}

function Kachel({ label, wert, farbe, hinweis }) {
  return (
    <Box
      flex={1}
      minWidth={220}
      px={2}
      py={1.5}
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '6px',
        backgroundColor: 'var(--ef-flaeche)'
      }}>
      <Typography fontSize={14} color="var(--ef-text-leise)">
        {label}
      </Typography>
      <Typography
        fontSize={20}
        fontWeight={700}
        color={farbe ?? 'var(--ef-tinte)'}
        lineHeight={1.3}>
        {wert}
      </Typography>
      {hinweis ? (
        <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.25}>
          {hinweis}
        </Typography>
      ) : null}
    </Box>
  );
}

/** Ja/Nein-Zeichen als dezentes Tabler-Icon (ersetzt ✅/⛔). */
function OkIcon({ ok }) {
  return (
    <Icon
      icon={ok ? 'tabler:circle-check' : 'tabler:circle-x'}
      width={18}
      color={ok ? OK_GRUEN : FEHLER_ROT}
      style={{ flexShrink: 0 }}
    />
  );
}

export default function NettoKalkulatorDialog({
  offen,
  onSchliessen,
  atSchluessel,
  name,
  beschaeftEnum,
  steuerIdMandant,
  daten,
  aendere,
  onUebernahme,
  // Antrags-Id der Suite — Akte-Matching und EasyDocs-Ablage; ohne fallId
  // bleibt die Akte-Leiste aus und Uploads werden nicht abgelegt.
  fallId
}) {
  const [tab, setTab] = useState('lohn');
  const [laden, setLaden] = useState(null); // {aktuell, gesamt, dateiname}
  const [fehler, setFehler] = useState(null);
  const [akteHinweis, setAkteHinweis] = useState(null);
  const [pdfLaeuft, setPdfLaeuft] = useState(false);
  const [pdfFehler, setPdfFehler] = useState(null);
  const [pdfHinweis, setPdfHinweis] = useState(null);
  const dateiRef = useRef(null);

  const kalkPfad = ekPfadAt(atSchluessel, 'kalk');
  const kalk = liesPfad(daten, kalkPfad) ?? {};
  const sheets = Array.isArray(kalk.sheets) ? kalk.sheets : [];

  const isBeamter = istBeamtenKindergeld(beschaeftEnum);
  const kopfFarbe = isBeamter ? BERNSTEIN : 'primary.main';
  const kopfIcon = isBeamter ? 'tabler:certificate' : 'tabler:calculator';
  const titel = isBeamter ? `Besoldungsanalyse · ${name}` : `Nettoeinkommen-Kalkulator · ${name}`;
  const unterzeile = isBeamter
    ? 'Besoldungsnachweis · Ernennungsurkunde · Prüfhilfe'
    : 'Lohnabrechnungen · PSD2-Abgleich · Meldemerkmale · Nachhaltigkeit';
  const applicant = akteApplicant(atSchluessel);
  const presetIds = isBeamter ? PRESETS_BESOLDUNG : PRESETS_LOHN;
  // Fall-Nr. der Suite (applicationNumber) — nur wenn die Falldaten sie tragen,
  // sonst leer (nichts raten).
  const fallNummer = String(daten?.applicationNumber ?? '');

  const ergebnis = useMemo(() => nkBerechnen(sheets), [sheets]);
  const zulagen = useMemo(() => nkZulagenTabelle(sheets), [sheets]);
  // Arbeitgeber aus den ausgelesenen Nachweisen (keine Eingabe, kein Raten).
  const arbeitgeber = useMemo(
    () => [...new Set(sheets.map((s) => s?.arbeitgeber).filter(Boolean))].join(' / '),
    [sheets]
  );

  /**
   * Gutachtliche Stellungnahme als PDF: Server-Route mit Briefbogen (Logo,
   * Absender, Biber-Vignette) + automatische Ablage in EasyDocs. `name` kommt
   * als voller Name herein — am letzten Leerzeichen getrennt (Doppelvornamen
   * bleiben beim Vornamen). Fällt die Route aus (Netz/401), bleibt der alte
   * jsPDF-Weg ohne Briefbogen als Rückfall — mit Hinweis.
   */
  const gutachtenErzeugen = async () => {
    setPdfLaeuft(true);
    setPdfFehler(null);
    setPdfHinweis(null);
    const teile = String(name ?? '')
      .trim()
      .split(/\s+/);
    const nachname = teile.length > 1 ? teile.pop() : '';
    const person = { vorname: teile.join(' '), nachname };
    // `ergebnis` (nkBerechnen über die geladenen Nachweise) — NICHT kalk.result:
    // das ist der zuletzt GESPEICHERTE Stand und kann von dem abweichen, was
    // der Reiter gerade anzeigt.
    try {
      const erg = await gutachtenPdfLaden(
        '/api/pro/gutachten/netto',
        {
          caseId: fallId ?? '',
          atSchluessel,
          person,
          beschaeftigung: beschaeftEnum ?? '',
          arbeitgeber,
          ergebnis,
          zulagen,
          fallNummer
        },
        'Einkommensgutachten.pdf'
      );
      const meldung = ablageMeldung(erg);
      if (erg?.easyDocs?.abgelegt) toast.success(meldung);
      else toast.warn(meldung);
    } catch (e) {
      try {
        const { einkommenGutachtenPdf } = await import('./einkommenGutachtenPdf');
        await einkommenGutachtenPdf({
          person,
          beschaeftigung: beschaeftEnum ?? '',
          ergebnis,
          zulagen
        });
        setPdfHinweis(
          `Briefbogen-PDF nicht verfügbar (${e?.message || 'Server nicht erreichbar'}) — ` +
            'Gutachten ohne Briefbogen erzeugt, keine Ablage in EasyDocs.'
        );
      } catch (e2) {
        setPdfFehler(e2?.message || 'Das Gutachten konnte nicht erzeugt werden.');
      }
    } finally {
      setPdfLaeuft(false);
    }
  };

  const setzeKalk = (teil) => aendere(kalkPfad, { ...kalk, ...teil });

  // ── Upload + KI-Analyse ───────────────────────────────────────────────────
  const dateiLesen = (file) =>
    new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1]);
      r.onerror = () => rej(new Error('Datei nicht lesbar'));
      r.readAsDataURL(file);
    });

  const medienTyp = (mediaType) =>
    mediaType === 'application/pdf'
      ? 'application/pdf'
      : String(mediaType ?? '').startsWith('image/')
        ? mediaType
        : 'application/pdf';

  /**
   * EIN Analyseweg für Dropzone UND Akte: Liste {name, mediaType, base64} →
   * POST /lohnzettel je Datei → Nachweise an `sheets` anhängen.
   * `inAkte`: Dropzone-Uploads parallel in die EasyDocs-Akte legen (nie
   * blockierend; ohne fallId übersprungen).
   */
  const dateienVerarbeiten = async (dateien, { inAkte = false } = {}) => {
    const liste = (Array.isArray(dateien) ? dateien : []).slice(0, NK_MAX_DATEIEN);
    if (!liste.length) return;
    setFehler(null);
    setAkteHinweis(null);
    const ablagen = [];
    const neue = [];
    for (let i = 0; i < liste.length; i += 1) {
      const datei = liste[i];
      const dateiname = datei?.name || `Datei ${i + 1}`;
      const mediaType = medienTyp(datei?.mediaType);
      setLaden({ aktuell: i + 1, gesamt: liste.length, dateiname });
      if (inAkte && fallId) {
        ablagen.push(
          inAkteAblegen({
            fallId,
            presetId: ABLAGE_PRESET,
            applicant,
            name: dateiname,
            mediaType,
            base64: datei?.base64
          }).catch((e) => ({ ok: false, grund: e?.message || 'Ablage fehlgeschlagen' }))
        );
      }
      try {
        const antwort = await fetch('/api/pro/einkommen-kalkulatoren/lohnzettel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dateiname,
            mediaType,
            base64: datei?.base64,
            modus: isBeamter ? 'besoldung' : 'lohn'
          })
        });
        const json = await antwort.json().catch(() => null);
        if (!antwort.ok || !json?.nachweis) {
          setFehler(json?.error || `Analyse fehlgeschlagen (HTTP ${antwort.status})`);
          continue;
        }
        if (json.nachweis.fehler) {
          setFehler(`${dateiname}: kein Gehalts-/Besoldungsnachweis erkannt.`);
          continue;
        }
        neue.push({ ...json.nachweis, _dateiname: dateiname });
      } catch (e) {
        setFehler(e?.message || 'Analyse fehlgeschlagen');
      }
    }
    setLaden(null);
    if (neue.length) setzeKalk({ sheets: [...sheets, ...neue] });
    if (ablagen.length) {
      const erg = await Promise.all(ablagen);
      const fehlgeschlagen = erg.filter((r) => !r?.ok);
      const abgelegt = erg.length - fehlgeschlagen.length;
      setAkteHinweis(
        fehlgeschlagen.length
          ? `${abgelegt} von ${erg.length} Datei(en) in der Akte abgelegt — ${fehlgeschlagen[0]?.grund || 'Ablage fehlgeschlagen'}.`
          : `${abgelegt} Datei(en) in der EasyDocs-Akte abgelegt (${ABLAGE_PRESET}).`
      );
    }
  };

  /** Dropzone/Dateiwahl: Files nur einlesen, dann den gemeinsamen Weg nehmen. */
  const dateienEinlesen = async (fileList) => {
    const files = Array.from(fileList || []).slice(0, NK_MAX_DATEIEN);
    if (!files.length) return;
    const dateien = [];
    for (const file of files) {
      try {
        dateien.push({ name: file.name, mediaType: file.type, base64: await dateiLesen(file) });
      } catch (e) {
        setFehler(`${file.name}: ${e?.message || 'Datei nicht lesbar'}`);
      }
    }
    await dateienVerarbeiten(dateien, { inAkte: true });
  };

  const sheetLoeschen = (index) => setzeKalk({ sheets: sheets.filter((_s, i) => i !== index) });

  // ── PSD2-Abgleich (gegen ERFASSTE Kontoeingänge) ──────────────────────────
  const psd2Eingaben = kalk.psd2Eingaben ?? {};
  const psd2 = useMemo(
    () => psd2Abgleich(sheets, psd2Eingaben.kontoeingaenge),
    [sheets, psd2Eingaben.kontoeingaenge]
  );
  const psd2Speichern = () => setzeKalk({ psd2 });

  // ── Meldemerkmale ─────────────────────────────────────────────────────────
  const meldeEingaben = kalk.meldeEingaben ?? {
    steuerklasse: 'I',
    kirchensteuer: 'nein',
    steuerId: steuerIdMandant ?? ''
  };
  const melde = useMemo(() => nkMeldeCheck(sheets, meldeEingaben), [sheets, meldeEingaben]);
  const meldeSpeichern = () => setzeKalk({ meldeCheck: melde });

  const uebernehmen = (modus) => {
    if (!ergebnis) return;
    onUebernahme?.(modus, ergebnis);
    setzeKalk({ result: ergebnis, psd2, meldeCheck: melde });
  };

  const tabSx = { textTransform: 'none', fontSize: 14, minHeight: 44, px: 2 };
  const tabIcon = (icon) => <Icon icon={icon} width={18} />;
  const knopfSx = { textTransform: 'none', fontSize: 14 };

  return (
    <Dialog
      open={!!offen}
      onClose={onSchliessen}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: '6px', backgroundColor: 'var(--ef-karte)' } }}>
      <DialogTitle sx={{ backgroundColor: kopfFarbe, color: '#fff', px: 2.5, py: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Icon icon={kopfIcon} width={20} style={{ flexShrink: 0 }} />
          <Box flex={1} minWidth={0}>
            <Typography color="inherit" fontSize={15} fontWeight={600} lineHeight={1.4}>
              {titel}
            </Typography>
            <Typography color="inherit" fontSize={14} lineHeight={1.4} sx={{ opacity: 0.9 }}>
              {unterzeile}
            </Typography>
          </Box>
          <IconButton
            size="small"
            sx={{ color: '#fff' }}
            onClick={onSchliessen}
            aria-label="Schließen">
            <Icon icon="tabler:x" width={18} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Tabs
        value={tab}
        onChange={(_e, v) => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          borderBottom: '1px solid var(--ef-rahmen)',
          minHeight: 44,
          '& .MuiTab-iconWrapper': { mr: 0.75 }
        }}>
        <Tab
          value="lohn"
          icon={tabIcon('tabler:file-text')}
          iconPosition="start"
          label={isBeamter ? 'Besoldungsnachweis' : 'Lohnabrechnungen'}
          sx={tabSx}
        />
        <Tab
          value="psd2"
          icon={tabIcon('tabler:building-bank')}
          iconPosition="start"
          label="PSD2-Kontoabgleich"
          sx={tabSx}
        />
        <Tab
          value="melde"
          icon={tabIcon('tabler:shield-check')}
          iconPosition="start"
          label={isBeamter ? 'Besoldungsprüfung' : 'Meldemerkmale'}
          sx={tabSx}
        />
        <Tab
          value="result"
          icon={tabIcon('tabler:checklist')}
          iconPosition="start"
          label="Ergebnis & Übernahme"
          sx={tabSx}
        />
        {/* Eigener Reiter für die Gutachtenerstellung — Martin 06.08.2026:
            „den Reiter für das Nettoeinkommensgutachten erstellung hinzufügen" */}
        <Tab
          value="gutachten"
          icon={tabIcon('tabler:file-certificate')}
          iconPosition="start"
          label="Gutachten"
          sx={tabSx}
        />
      </Tabs>

      <DialogContent sx={{ p: 2.5 }}>
        {/* ══ TAB 1: NACHWEISE ══ */}
        {tab === 'lohn' && (
          <Box>
            {isBeamter && (
              <HinweisBox ton="warnung" icon="tabler:certificate" mb={2}>
                <Typography fontSize={14} fontWeight={600} color="inherit" mb={0.5}>
                  {BESOLDUNG_TITEL}
                </Typography>
                <Typography fontSize={14} color="inherit" mb={1.5}>
                  {BESOLDUNG_EINLEITUNG}
                </Typography>
                <Typography fontSize={14} fontWeight={600} color="inherit" mb={0.5}>
                  Erforderliche Unterlagen (Prüfcheckliste)
                </Typography>
                <Grid container spacing={0.5} mb={1.5}>
                  {BESOLDUNG_CHECKLISTE.map((c) => (
                    <Grid item xs={12} sm={6} key={c.text}>
                      <Stack direction="row" alignItems="center" gap={0.75}>
                        <Icon
                          icon={c.pflicht ? 'tabler:circle-check' : 'tabler:circle'}
                          width={16}
                          color={c.pflicht ? OK_GRUEN : 'var(--ef-text-leise)'}
                          style={{ flexShrink: 0 }}
                        />
                        <Typography fontSize={14} color="inherit">
                          {c.text}
                        </Typography>
                      </Stack>
                    </Grid>
                  ))}
                </Grid>
                <Typography fontSize={14} fontWeight={600} color="inherit" mb={0.5}>
                  Empfohlene Prüfmethodik für Banken
                </Typography>
                <Box component="ol" sx={{ m: 0, pl: 2.5 }}>
                  {BESOLDUNG_PRUEFMETHODIK.map((p) => (
                    <Typography component="li" key={p} fontSize={14} lineHeight={1.7}>
                      {p}
                    </Typography>
                  ))}
                </Box>
              </HinweisBox>
            )}

            <Typography fontSize={14} color="var(--ef-tinte)" mb={1.5}>
              {isBeamter ? BESOLDUNG_UPLOAD_LABEL : LOHN_UPLOAD_LABEL}
            </Typography>

            {/* Nachweise, die schon in der EasyDocs-Akte liegen — „Übernehmen"
                schickt sie durch denselben Analyseweg wie die Dropzone. */}
            <AkteDokumente
              fallId={fallId}
              presetIds={presetIds}
              applicant={applicant}
              busy={!!laden}
              onDateien={(dateien) => dateienVerarbeiten(dateien)}
            />

            <Box
              px={3}
              py={2.5}
              textAlign="center"
              sx={{
                border: '1.5px dashed var(--ef-rahmen)',
                borderRadius: '6px',
                backgroundColor: 'var(--ef-flaeche)',
                cursor: 'pointer',
                '&:hover': { borderColor: EF_BLAU }
              }}
              onClick={() => dateiRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                dateienEinlesen(e.dataTransfer?.files);
              }}>
              <Icon icon="tabler:cloud-upload" width={28} color={EF_BLAU} />
              <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)">
                Nachweise hier ablegen oder klicken
              </Typography>
              <Typography fontSize={14} color="var(--ef-text-leise)">
                PDF oder Bild · max. {NK_MAX_DATEIEN} Dateien
                {fallId ? ' · landen zugleich in der EasyDocs-Akte' : ''}
              </Typography>
              <input
                ref={dateiRef}
                type="file"
                accept="application/pdf,image/*"
                multiple
                hidden
                onChange={(e) => {
                  dateienEinlesen(e.target.files);
                  e.target.value = '';
                }}
              />
            </Box>

            {laden && (
              <Box mt={1.5}>
                <Typography fontSize={14} color="var(--ef-tinte)" mb={0.5}>
                  {laden.aktuell} / {laden.gesamt} — analysiere: {laden.dateiname} …
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={Math.round((laden.aktuell / laden.gesamt) * 100)}
                />
              </Box>
            )}
            {fehler && (
              <HinweisBox ton="fehler" mt={1.5} mb={0}>
                {fehler}
              </HinweisBox>
            )}
            {akteHinweis && (
              <Typography fontSize={14} color="var(--ef-text-leise)" mt={1}>
                {akteHinweis}
              </Typography>
            )}

            <Typography fontSize={14} color="var(--ef-text-leise)" mt={1.5}>
              {NK_KI_HINWEIS}
            </Typography>

            <UnterTitel icon="tabler:list-check" mt={2.5}>
              Analysierte Nachweise
            </UnterTitel>

            {/* Nachweisliste (nkRenderSheets) */}
            {sheets.length === 0 ? (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Noch keine Nachweise analysiert.
              </Typography>
            ) : (
              sheets.map((s, i) => {
                const variable = (s?.bestandteile || []).filter((b) => VAR_TYPEN.includes(b?.typ));
                const varSumme = variable.reduce((a, b) => a + (Number(b?.netto) || 0), 0);
                return (
                  <Box
                    key={`${s?.monat}-${i}`}
                    px={2}
                    py={1.25}
                    mb={1}
                    sx={{
                      border: '1px solid var(--ef-rahmen)',
                      borderRadius: '6px',
                      backgroundColor: 'var(--ef-karte)'
                    }}>
                    <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
                      <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)">
                        {s?.monat || '—'}
                      </Typography>
                      <Typography fontSize={14} color="var(--ef-text-leise)">
                        {[
                          s?._dateiname,
                          s?.steuerklasse ? `StKl ${s.steuerklasse}` : '',
                          s?.kirchensteuer ? 'KiSt: ja' : 'KiSt: nein'
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </Typography>
                      <IconButton
                        size="small"
                        sx={{ ml: 'auto' }}
                        onClick={() => sheetLoeschen(i)}
                        aria-label="Nachweis entfernen">
                        <Icon icon="tabler:x" width={15} />
                      </IconButton>
                    </Stack>
                    <Stack direction="row" gap={2.5} flexWrap="wrap" mt={0.5}>
                      <Typography fontSize={14} color="var(--ef-tinte)">
                        Grundgehalt netto: <b>{euroDe(s?.grundgehaltNetto)}</b>
                      </Typography>
                      <Typography fontSize={14} color="var(--ef-tinte)">
                        Gesamt netto: <b>{euroDe(s?.gesamtNetto)}</b>
                      </Typography>
                      {varSumme > 0 && (
                        <Typography fontSize={14} fontWeight={600} color={WARN_AMBER}>
                          Variable Anteile: {euroDe(varSumme)}
                        </Typography>
                      )}
                    </Stack>
                    {variable.length > 0 && (
                      <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.5}>
                        {variable
                          .map(
                            (b) =>
                              `${VAR_LABELS[b?.typ] || b?.bezeichnung || b?.typ}: ${euroDe(b?.netto)}`
                          )
                          .join(' · ')}
                      </Typography>
                    )}
                  </Box>
                );
              })
            )}
          </Box>
        )}

        {/* ══ TAB 2: PSD2 ══ */}
        {tab === 'psd2' && (
          <Box>
            <Grid container spacing={2} mb={2}>
              <Grid item xs={12} sm={7}>
                <TextField
                  size="small"
                  fullWidth
                  label="IBAN des Gehaltskontos"
                  value={psd2Eingaben.iban ?? ''}
                  onChange={(e) =>
                    setzeKalk({ psd2Eingaben: { ...psd2Eingaben, iban: e.target.value } })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField
                  select
                  size="small"
                  fullWidth
                  label="Analysezeitraum"
                  value={psd2Eingaben.zeitraum ?? '24'}
                  onChange={(e) =>
                    setzeKalk({ psd2Eingaben: { ...psd2Eingaben, zeitraum: e.target.value } })
                  }>
                  <MenuItem value="12">12 Monate</MenuItem>
                  <MenuItem value="24">24 Monate</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            <HinweisBox ton="info" mb={2}>
              Der automatische Kontoabruf über easyKonto/XS2A ist in der Suite noch nicht
              freigeschaltet (PSD2-Einwilligung je Antragsteller + jur. Freigabe offen). Bis dahin
              werden die Kontoeingänge je Monat manuell erfasst — es wird ausschließlich gegen
              erfasste Werte geprüft, nie gegen Schätzungen.
            </HinweisBox>

            {sheets.length === 0 ? (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Keine Nachweise zum Abgleich vorhanden.
              </Typography>
            ) : (
              <>
                {psd2.matches.map((m) => (
                  <Stack
                    key={m.monat}
                    direction="row"
                    alignItems="center"
                    gap={1.5}
                    py={0.75}
                    flexWrap="wrap"
                    sx={{ borderBottom: '1px solid var(--ef-rahmen)' }}>
                    <Typography
                      fontSize={14}
                      fontWeight={600}
                      minWidth={72}
                      color="var(--ef-tinte)">
                      {m.monat}
                    </Typography>
                    <Typography fontSize={14} color="var(--ef-text-leise)" minWidth={170}>
                      Lohnzettel: <b>{euroDe(m.lohnzettelNetto)}</b>
                    </Typography>
                    <TextField
                      size="small"
                      type="number"
                      label="Kontoeingang"
                      sx={{ width: 160 }}
                      value={psd2Eingaben.kontoeingaenge?.[m.monat] ?? ''}
                      onChange={(e) =>
                        setzeKalk({
                          psd2Eingaben: {
                            ...psd2Eingaben,
                            kontoeingaenge: {
                              ...(psd2Eingaben.kontoeingaenge ?? {}),
                              [m.monat]: e.target.value
                            }
                          }
                        })
                      }
                    />
                    <Typography
                      fontSize={14}
                      fontWeight={600}
                      color={
                        m.abweichung === null
                          ? 'var(--ef-text-leise)'
                          : Math.abs(m.abweichung) > PSD2_ABWEICHUNG_SCHWELLE
                            ? WARN_AMBER
                            : OK_GRUEN
                      }>
                      {m.abweichung === null
                        ? 'offen'
                        : `${m.abweichung > 0 ? '+' : ''}${m.abweichung} €`}
                    </Typography>
                  </Stack>
                ))}
                <Stack direction="row" alignItems="center" gap={1.5} mt={2} flexWrap="wrap">
                  <Typography fontSize={14} color="var(--ef-text-leise)">
                    {psd2.geprueft} geprüft · {psd2.offen} offen
                  </Typography>
                  <Stack direction="row" alignItems="center" gap={0.75}>
                    {psd2.geprueft > 0 ? <OkIcon ok={!psd2.hatAbweichung} /> : null}
                    <Typography
                      fontSize={14}
                      fontWeight={600}
                      color={
                        psd2.geprueft === 0
                          ? 'var(--ef-text-leise)'
                          : psd2.hatAbweichung
                            ? WARN_AMBER
                            : OK_GRUEN
                      }>
                      {psd2.geprueft === 0
                        ? 'Noch keine Kontoeingänge erfasst.'
                        : psd2.hatAbweichung
                          ? PSD2_TEXT_WARN
                          : PSD2_TEXT_OK}
                    </Typography>
                  </Stack>
                  <Button
                    size="small"
                    variant="outlined"
                    sx={{ ml: 'auto', ...knopfSx }}
                    startIcon={<Icon icon="tabler:device-floppy" width={16} />}
                    onClick={psd2Speichern}>
                    Abgleich am Fall speichern
                  </Button>
                </Stack>
              </>
            )}
          </Box>
        )}

        {/* ══ TAB 3: MELDEMERKMALE ══ */}
        {tab === 'melde' && (
          <Box>
            <Grid container spacing={2} mb={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  select
                  size="small"
                  fullWidth
                  label="Steuerklasse (Mandantenangabe)"
                  value={meldeEingaben.steuerklasse ?? 'I'}
                  onChange={(e) =>
                    setzeKalk({ meldeEingaben: { ...meldeEingaben, steuerklasse: e.target.value } })
                  }>
                  {STEUERKLASSEN.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)" mb={0.25}>
                  Kirchensteuerpflichtig
                </Typography>
                <RadioGroup
                  row
                  value={meldeEingaben.kirchensteuer ?? 'nein'}
                  onChange={(e) =>
                    setzeKalk({
                      meldeEingaben: { ...meldeEingaben, kirchensteuer: e.target.value }
                    })
                  }>
                  <FormControlLabel
                    value="ja"
                    control={<Radio size="small" />}
                    label={<Typography fontSize={14}>Ja</Typography>}
                  />
                  <FormControlLabel
                    value="nein"
                    control={<Radio size="small" />}
                    label={<Typography fontSize={14}>Nein</Typography>}
                  />
                </RadioGroup>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  size="small"
                  fullWidth
                  label="Steuer-ID (IdNr.)"
                  value={meldeEingaben.steuerId ?? ''}
                  onChange={(e) =>
                    setzeKalk({ meldeEingaben: { ...meldeEingaben, steuerId: e.target.value } })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  select
                  size="small"
                  fullWidth
                  label="Kinderfreibetragsanteil"
                  value={meldeEingaben.kinderfreibetrag ?? 0}
                  onChange={(e) =>
                    setzeKalk({
                      meldeEingaben: { ...meldeEingaben, kinderfreibetrag: Number(e.target.value) }
                    })
                  }>
                  {KINDERFREIBETRAG_STUFEN.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s.toLocaleString('de-DE', { minimumFractionDigits: 1 })}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>

            {sheets.length === 0 ? (
              <HinweisBox ton="warnung" mb={0}>
                Erst {isBeamter ? 'Besoldungsnachweise' : 'Lohnabrechnungen'} hochladen — die
                Prüfung vergleicht die Mandantenangaben mit den ausgelesenen Nachweisen.
              </HinweisBox>
            ) : (
              <>
                {melde.checks.map((c) => (
                  <Stack
                    key={c.label}
                    direction="row"
                    alignItems="center"
                    gap={1.5}
                    py={0.85}
                    flexWrap="wrap"
                    sx={{ borderBottom: '1px solid var(--ef-rahmen)' }}>
                    <Typography
                      fontSize={14}
                      fontWeight={600}
                      minWidth={150}
                      color="var(--ef-tinte)">
                      {c.label}
                    </Typography>
                    <Typography fontSize={14} color="var(--ef-text-leise)" flex={1} minWidth={140}>
                      Lohnzettel: <b>{c.lohnzettel}</b>
                    </Typography>
                    <Typography fontSize={14} color="var(--ef-text-leise)" flex={1} minWidth={140}>
                      Mandant: <b>{String(c.mandant)}</b>
                    </Typography>
                    <OkIcon ok={!!c.ok} />
                  </Stack>
                ))}
                <Stack direction="row" alignItems="center" gap={1.5} mt={2} flexWrap="wrap">
                  <OkIcon ok={!!melde.allOk} />
                  <Typography
                    fontSize={14}
                    fontWeight={600}
                    color={melde.allOk ? OK_GRUEN : FEHLER_ROT}>
                    {melde.allOk ? MELDE_TEXT_OK : MELDE_TEXT_WARN}
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    sx={{ ml: 'auto', ...knopfSx }}
                    startIcon={<Icon icon="tabler:device-floppy" width={16} />}
                    onClick={meldeSpeichern}>
                    Prüfung am Fall speichern
                  </Button>
                </Stack>
              </>
            )}
          </Box>
        )}

        {/* ══ TAB 4: ERGEBNIS & ÜBERNAHME ══ */}
        {tab === 'result' && (
          <Box>
            {!ergebnis ? (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Noch kein Ergebnis — bitte zuerst Nachweise hochladen und analysieren lassen.
              </Typography>
            ) : (
              <>
                <Stack direction="row" gap={1.5} flexWrap="wrap" mb={2}>
                  <Kachel
                    label="Mindest-Netto (laut AV)"
                    wert={`${ergebnis.minNetto.toLocaleString('de-DE')} € / Monat`}
                    hinweis="Konservativ: niedrigstes Grundgehalt-Netto aller Monate"
                  />
                  <Kachel
                    label="Realist. Ø-Netto (inkl. Zulagen)"
                    wert={`${ergebnis.avgNetto.toLocaleString('de-DE')} € / Monat`}
                    farbe={EF_BLAU}
                    hinweis={
                      ergebnis.nachhaltig
                        ? `Variable Anteile nachhaltig (${ergebnis.miteVar}/${ergebnis.monate} Monate) · Ø ${ergebnis.avgVar.toLocaleString('de-DE')} € / Monat eingerechnet`
                        : 'Variable Anteile nicht nachhaltig nachgewiesen (<75 % der Monate) · nicht eingerechnet'
                    }
                  />
                </Stack>

                {/* Die Gutachtenerstellung lebt im eigenen Reiter „Gutachten"
                    (Martin 06.08.2026) — hier nur der Absprung. */}
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setTab('gutachten')}
                  startIcon={<Icon icon="tabler:file-certificate" width={16} />}
                  sx={{ ...knopfSx, mb: 2 }}>
                  Zum Nettoeinkommensgutachten
                </Button>

                <UnterTitel icon="tabler:chart-bar">Variable Zulagen</UnterTitel>
                {zulagen.length === 0 ? (
                  <Typography fontSize={14} color="var(--ef-text-leise)" mb={2}>
                    Keine variablen Zulagen gefunden — Grundgehalt ist das Gesamteinkommen.
                  </Typography>
                ) : (
                  <Box mb={2}>
                    {zulagen.map((z) => (
                      <Stack
                        key={z.typ}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        py={0.75}
                        gap={1}
                        flexWrap="wrap"
                        sx={{ borderBottom: '1px solid var(--ef-rahmen)' }}>
                        <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)">
                          {z.label}
                        </Typography>
                        <Typography fontSize={14} color="var(--ef-tinte)">
                          Ø {z.durchschnitt.toLocaleString('de-DE')} € · {z.vorhanden}/{z.monate}{' '}
                          Monate
                        </Typography>
                        <Stack direction="row" alignItems="center" gap={0.75}>
                          <OkIcon ok={!!z.nachhaltig} />
                          <Typography
                            fontSize={14}
                            fontWeight={600}
                            color={z.nachhaltig ? OK_GRUEN : FEHLER_ROT}>
                            {z.nachhaltig ? 'Nachhaltig' : 'Nicht nachhaltig'}
                          </Typography>
                        </Stack>
                      </Stack>
                    ))}
                  </Box>
                )}

                {kalk.psd2 && (
                  <HinweisBox ton={kalk.psd2.hatAbweichung ? 'warnung' : 'ok'} mb={1}>
                    {kalk.psd2.hatAbweichung ? PSD2_TEXT_WARN : PSD2_TEXT_OK}
                  </HinweisBox>
                )}
                {kalk.meldeCheck && (
                  <HinweisBox ton={kalk.meldeCheck.allOk ? 'ok' : 'fehler'} mb={2}>
                    {kalk.meldeCheck.allOk ? MELDE_TEXT_OK : MELDE_TEXT_WARN}
                  </HinweisBox>
                )}

                <UnterTitel icon="tabler:arrow-right-circle" mt={2.5}>
                  Übernahme in den Vorgang
                </UnterTitel>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  <Button
                    variant="contained"
                    size="small"
                    sx={knopfSx}
                    startIcon={<Icon icon="tabler:check" width={16} />}
                    onClick={() => uebernehmen('min')}>
                    Mindest-Netto übernehmen
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={knopfSx}
                    startIcon={<Icon icon="tabler:check" width={16} />}
                    onClick={() => uebernehmen('avg')}>
                    Ø-Netto übernehmen
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={knopfSx}
                    startIcon={<Icon icon="tabler:checks" width={16} />}
                    onClick={() => uebernehmen('beide')}>
                    Beide Werte (Hauptfeld = Mindest-Netto)
                  </Button>
                </Stack>
                <Typography fontSize={14} color="var(--ef-text-leise)" mt={1.5}>
                  {NK_METHODIK_HINWEIS}
                </Typography>
              </>
            )}
          </Box>
        )}

        {/* ══ TAB 5: NETTOEINKOMMENSGUTACHTEN ══
            Martin 06.08.2026: „den Reiter für das Nettoeinkommensgutachten
            erstellung hinzufügen". Vorschau der Eckdaten + PDF-Erzeugung
            (Server-Briefbogen + EasyDocs-Ablage, Rückfall jsPDF). */}
        {tab === 'gutachten' && (
          <Box>
            {!ergebnis ? (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Noch kein Ergebnis — bitte zuerst Nachweise hochladen und analysieren lassen. Das
                Gutachten baut auf den ausgewerteten Monaten auf.
              </Typography>
            ) : (
              <>
                <Typography fontSize={14} color="var(--ef-tinte)" mb={2}>
                  Gutachtliche Stellungnahme zum nachhaltigen Nettoeinkommen — für die
                  Bankeinreichung. Inhalt: Datenbasis ({ergebnis.monate} Monat
                  {ergebnis.monate === 1 ? '' : 'e'}), Mindest-Netto, realistisches Ø-Netto,
                  Nachhaltigkeitsbewertung der variablen Zulagen
                  {kalk.psd2 ? ', PSD2-Kontoabgleich' : ''}
                  {kalk.meldeCheck ? ', Meldemerkmale-Prüfung' : ''}.
                </Typography>

                <Stack direction="row" gap={1.5} flexWrap="wrap" mb={2}>
                  <Kachel
                    label="Mindest-Netto (laut AV)"
                    wert={`${ergebnis.minNetto.toLocaleString('de-DE')} € / Monat`}
                    hinweis="Konservativ: niedrigstes Grundgehalt-Netto aller Monate"
                  />
                  <Kachel
                    label="Realist. Ø-Netto (inkl. Zulagen)"
                    wert={`${ergebnis.avgNetto.toLocaleString('de-DE')} € / Monat`}
                    farbe={EF_BLAU}
                    hinweis={
                      ergebnis.nachhaltig
                        ? `Variable Anteile nachhaltig (${ergebnis.miteVar}/${ergebnis.monate} Monate)`
                        : 'Variable Anteile nicht nachhaltig — nicht eingerechnet'
                    }
                  />
                </Stack>

                <HinweisBox ton="info" icon="tabler:folder-open" mb={2}>
                  Das PDF wird mit dem Briefbogen des Vermittlers (Logo, Absender) erstellt und
                  automatisch in der EasyDocs-Akte abgelegt (Fach „Selbstauskunft“ des
                  Antragstellers). Der Download kommt immer — scheitert die Ablage, erscheint ein
                  Hinweis.
                  {!fallId ? ' Ohne Fall-Zuordnung ist keine Ablage in der Akte möglich.' : ''}
                </HinweisBox>

                <Button
                  variant="contained"
                  size="small"
                  disabled={pdfLaeuft}
                  onClick={gutachtenErzeugen}
                  startIcon={
                    pdfLaeuft ? (
                      <CircularProgress size={14} sx={{ color: '#fff' }} />
                    ) : (
                      <Icon icon="tabler:file-certificate" width={16} />
                    )
                  }
                  sx={{ ...knopfSx, mb: 1.5 }}>
                  {pdfLaeuft
                    ? 'Gutachten wird erstellt …'
                    : 'Gutachten als PDF erstellen (Briefbogen, Ablage in EasyDocs)'}
                </Button>
                {pdfHinweis && (
                  <HinweisBox ton="warnung" mb={1.5}>
                    {pdfHinweis}
                  </HinweisBox>
                )}
                {pdfFehler && (
                  <HinweisBox ton="fehler" mb={1.5}>
                    {pdfFehler}
                  </HinweisBox>
                )}

                <Typography fontSize={14} color="var(--ef-text-leise)">
                  Beratungshilfe, keine Rechtsauskunft — Wortlaut unter juristischem
                  Freigabevorbehalt. Werte vor Weitergabe stichprobenartig gegen die
                  Originalnachweise prüfen.
                </Typography>
              </>
            )}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
