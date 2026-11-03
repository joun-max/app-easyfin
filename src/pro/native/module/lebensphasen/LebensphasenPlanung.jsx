// ─────────────────────────────────────────────────────────────────────────────
// LebensphasenPlanung — ein-/ausklappbares Modul im Pro-Bereich „Einkommen“.
//
// Martins Auftrag (verbatim): „die Lebensphasenplanung so detailliert wie bei
// der BHW machen, ggf. etwas umfangreicher, allerdings prüfen die Banken die
// Lebensphasen unterschiedlich. ein und ausklappbar das modul und wieder nach
// bankauswahl per dropdownmenü die bank auswählbar …, das dann wieder als
// Sachverständigen gutachten erzeugbar.“
//
// AUFBAU
//   1. Kopfzeile mit Ampel-Zusammenfassung (immer sichtbar, klappt auf/zu)
//   2. Prüflogik-Dropdown je Bank + „Logik pflegen …“
//   3. Erfassung: Beantragungszeitpunkt, Kfz, Versicherungsraten
//   4. Geplantes Darlehen (Neugeschäft) — manuell, weil ein automatisch
//      geratenes Neudarlehen die ganze Rechnung verfälschen würde
//   5. Manuelle Ereignisse (Elternzeit, Teilzeit, Gehaltssprung, Sondertilgung,
//      sonstige Position)
//   6. Phasentabelle; jede Zeile klappt die KOMPLETTE Haushaltsrechnung auf
//      (Position | Vertriebseingabe | angerechneter Wert | Restschuld)
//   7. Annahmen-Block (Offenlegung, welcher Wert von der Bank und welcher aus
//      der Standard-Näherung kommt)
//   8. Gutachten-ENTWURF als Text mit Kopier-Button
//
// KEIN PDF — BEWUSST: eine PDF-Ausgabe sähe wie ein Sachverständigengutachten im
// Rechtssinne aus (RDG-Risiko). Identische Entscheidung wie beim Rentencheck.
// Der Pflicht-Disclaimer steht im Kopf UND im Fuß des Textes.
//
// Rechnen: lebensphasenRechnen.js · Daten: lebensphasenQuelle.js ·
// Bankparameter: lebensphasenDienst.js. Diese Datei enthält KEINE Feldpfade und
// KEINE Rechenregel.
//
// EasyFin-Design (Martin 30.09.2026, „kein claude design"): AbschnittKarte mit
// blauem Kopf statt Karte mit farbigem Linksrand, Ampel als Icon + Text statt
// Pill-Chip, Kennzahlen ohne Versalien, Tabellen 14 px, Gutachten-Entwurf als
// ruhige Textfläche statt dunklem Terminal-Block.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Collapse,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { pdfOeffnen } from '../../pdfAbruf';

import AbschnittKarte, { AmpelStatus, EF_BLAU, ampelTon } from '../../AbschnittKarte';

import {
  ANSCHLUSS_RATEN_LABEL,
  HORIZONT_LABEL,
  LP_FELD_LABEL,
  lebensphasenLogikKurztext
} from '@/moduleNativ/antragsturbo/lebensphasenLogik';

import { InfoTip } from '../../InfoTip';
import LebensphasenLogikDialog from './LebensphasenLogikDialog';
import { lebensphasenLogikenLaden } from './lebensphasenDienst';
import { baueLebensphasenFall, gewaehlteLebensphasenLogik, LP_PFAD } from './lebensphasenQuelle';
import { lebensphasenLogikenVerwerfen } from './useLebensphasenRegel';
import {
  berechneLebensphasen,
  baueGutachtenText,
  deTag,
  euroLp,
  KDQ_BASIS_KURZ,
  KDQ_BASIS_TEXT,
  LEBENSPHASEN_DISCLAIMER,
  MANUELLE_EREIGNIS_LABEL,
  MANUELLE_EREIGNIS_TYPEN,
  prozentLp
} from './lebensphasenRechnen';

const BLAU = EF_BLAU;

/** Ampelfarbe des Rechenkerns → gedämpfter Textton (dezent statt grell). */
const tonFarbe = (farbe) => (farbe ? ampelTon(farbe).farbe : undefined);

/** Eine Kennzahl (normale Schreibung, keine Versalien-Minilabels). */
function Kennzahl({ label, wert, farbe, info }) {
  return (
    <Box>
      <Typography fontSize={14} color="var(--ef-text-leise)">
        {label}
        {info ? <InfoTip text={info} /> : null}
      </Typography>
      <Typography fontSize={15} fontWeight={700} color={tonFarbe(farbe) ?? 'var(--ef-tinte)'}>
        {wert}
      </Typography>
    </Box>
  );
}

/** Zwischenüberschrift im Kartenkörper (15 px fett). */
function Abschnitt({ children, mb = 1.5 }) {
  return (
    <Typography fontWeight={700} fontSize={15} color="var(--ef-tinte)" mb={mb}>
      {children}
    </Typography>
  );
}

/** Zahlenfeld mit Leaf-Write auf die Akte. */
function Betragsfeld({ label, pfad, wert, aendere, hinweis, typ = 'number', breite = 3 }) {
  return (
    <Grid item xs={12} sm={6} md={breite}>
      <TextField
        size="small"
        fullWidth
        type={typ}
        label={label}
        value={wert ?? ''}
        onChange={(e) => aendere(pfad, e.target.value === '' ? undefined : e.target.value)}
        helperText={hinweis}
        InputLabelProps={typ === 'date' ? { shrink: true } : undefined}
      />
    </Grid>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Detail-Haushaltsrechnung einer Phase
   ═══════════════════════════════════════════════════════════════════════════ */

function Rechenspalte({ titel, zeilen, mitRestschuld, summeLabel, summe }) {
  return (
    <Box>
      <Typography fontSize={15} fontWeight={700} mb={0.75}>
        {titel}
      </Typography>
      <Table
        size="small"
        sx={{
          '& td, & th': { fontSize: 14, py: 0.75 },
          '& .MuiTableCell-alignRight': { whiteSpace: 'nowrap' }
        }}>
        <TableHead>
          <TableRow sx={{ '& th': { fontWeight: 700, color: 'var(--ef-text-leise)' } }}>
            <TableCell>Position</TableCell>
            <TableCell align="right">Vertriebseingabe</TableCell>
            <TableCell align="right">angerechneter Wert</TableCell>
            {mitRestschuld && <TableCell align="right">Restschuld</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {zeilen.map((z, i) => (
            <TableRow key={`${z.label}-${i}`}>
              <TableCell>
                {z.label}
                {z.hinweis && (
                  <Typography component="span" fontSize={14} color="var(--ef-text-leise)" ml={0.75}>
                    ({z.hinweis})
                  </Typography>
                )}
              </TableCell>
              <TableCell align="right">{euroLp(z.eingabe)}</TableCell>
              <TableCell
                align="right"
                sx={{
                  fontWeight: Math.abs(z.angerechnet - z.eingabe) > 0.005 ? 700 : 400,
                  color: Math.abs(z.angerechnet - z.eingabe) > 0.005 ? BLAU : 'inherit'
                }}>
                {euroLp(z.angerechnet)}
              </TableCell>
              {mitRestschuld && (
                <TableCell align="right">
                  {z.restschuld === undefined ? '' : euroLp(z.restschuld)}
                </TableCell>
              )}
            </TableRow>
          ))}
          <TableRow
            sx={{ '& td': { fontWeight: 700, borderTop: '1px solid var(--ef-rahmen-stark)' } }}>
            <TableCell>{summeLabel}</TableCell>
            <TableCell />
            <TableCell align="right">{euroLp(summe)}</TableCell>
            {mitRestschuld && <TableCell />}
          </TableRow>
        </TableBody>
      </Table>
    </Box>
  );
}

function PhasenDetail({ phase }) {
  return (
    <Box p={2} bgcolor="var(--ef-karte)" border="1px solid var(--ef-rahmen)" borderRadius="6px">
      <Typography fontSize={15} fontWeight={700} mb={1.5}>
        {deTag(phase.tag)} — {phase.ereignis}
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Rechenspalte
            titel="Einkommen"
            zeilen={phase.einkommen}
            summeLabel="Summe Einkommen"
            summe={phase.summeEinkommen}
          />
          {!!phase.kaltmieten?.length && (
            <Box mt={1.5}>
              <Typography fontSize={14} fontWeight={700} color="var(--ef-text-leise)" mb={0.5}>
                Herleitung der Kaltmieten
              </Typography>
              <Table size="small" sx={{ '& td, & th': { fontSize: 14, py: 0.5 } }}>
                <TableBody>
                  {phase.kaltmieten.map((k) => (
                    <TableRow key={k.id}>
                      <TableCell>Kaltmiete {k.label}</TableCell>
                      <TableCell align="right">{euroLp(k.eingabe)}</TableCell>
                      <TableCell align="right">{euroLp(k.angerechnet)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </Grid>
        <Grid item xs={12} md={6}>
          <Rechenspalte
            titel="Ausgaben"
            zeilen={phase.ausgaben}
            mitRestschuld
            summeLabel="Summe Ausgaben"
            summe={phase.summeAusgaben}
          />
        </Grid>
      </Grid>

      <Divider sx={{ my: 1.5 }} />
      <Stack direction="row" flexWrap="wrap" gap={3}>
        <Kennzahl label="Existenzminimum" wert={euroLp(phase.existenzminimum)} />
        <Kennzahl
          label="Es verbleiben"
          wert={euroLp(phase.esVerbleiben)}
          farbe={phase.ampel?.farbe}
        />
        <Kennzahl label="Kapitaldienst" wert={euroLp(phase.kapitaldienst)} />
        <Kennzahl
          label="Kapitaldienstquote"
          wert={prozentLp(phase.kapitaldienstquote)}
          info={`${KDQ_BASIS_TEXT} Nenner dieser Phase: ${euroLp(phase.kdqNenner)}.`}
        />
        <Kennzahl label="Restschuld gesamt" wert={euroLp(phase.restschuldGesamt)} />
      </Stack>
      <Typography fontSize={14} color="var(--ef-text-leise)" mt={1.25}>
        Existenzminimum: {phase.existenzminimumHerleitung}. Es verbleiben = Summe Einkommen − Summe
        Ausgaben − Existenzminimum. Zwischen zwei Stützstellen gilt der Zustand unverändert.
      </Typography>
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Hauptmodul
   ═══════════════════════════════════════════════════════════════════════════ */

export default function LebensphasenPlanung({ daten, aendere, fallId = '' }) {
  const [offen, setOffen] = useState(false);
  const [logiken, setLogiken] = useState([]);
  const [ladefehler, setLadefehler] = useState('');
  const [dialogOffen, setDialogOffen] = useState(false);
  const [detailTag, setDetailTag] = useState('');
  const [gutachtenOffen, setGutachtenOffen] = useState(false);
  const [kopiert, setKopiert] = useState(false);

  const gewaehlteRegelId = String((daten?.proAnalyse?.lebensphasen?.bankRegelId ?? '') || '');

  const logikenLaden = useCallback(() => {
    lebensphasenLogikenLaden()
      .then((liste) => {
        setLogiken(liste);
        setLadefehler('');
      })
      .catch((f) =>
        setLadefehler(
          `Gepflegte Prüflogiken nicht ladbar (${f.message}) — gerechnet wird mit der Standard-Näherung.`
        )
      );
  }, []);

  // Erst laden, wenn das Modul aufgeklappt ist: geschlossen kostet es nichts.
  useEffect(() => {
    if (offen) logikenLaden();
  }, [offen, logikenLaden]);

  // EINE Auswahlregel mit Einkommensbereich und Selbstauskunft.
  const gewaehlt = useMemo(() => gewaehlteLebensphasenLogik(daten, logiken), [daten, logiken]);

  const { fall, ergebnis } = useMemo(() => {
    const f = baueLebensphasenFall(daten, {
      bankLogikName: gewaehlt?.bankName ?? '',
      bankLogikStand: gewaehlt?.stand ?? ''
    });
    const e = berechneLebensphasen(f, gewaehlt?.wert ?? null);

    return {
      fall: f,
      // Die Datenlücken der Quelle gehören in dieselbe Liste offener Punkte.
      ergebnis: { ...e, warnungen: [...(f.luecken ?? []), ...(e.warnungen ?? [])] }
    };
  }, [daten, gewaehlt]);

  const gutachten = useMemo(
    () =>
      baueGutachtenText(ergebnis, {
        fallId: daten?.applicationNumber ?? daten?._id ?? '',
        objekt: fall.objekte?.[0]?.label ?? ''
      }),
    [ergebnis, daten, fall]
  );

  const lp = daten?.proAnalyse?.lebensphasen ?? {};
  const ereignisse = Array.isArray(lp.ereignisse) ? lp.ereignisse : [];
  const geplante = Array.isArray(lp.geplanteDarlehen) ? lp.geplanteDarlehen : [];
  const ampel = ergebnis.gesamtAmpel ?? { stufe: 'leer', farbe: '#6b7280', label: '–' };
  const engstePhase = useMemo(
    () =>
      (ergebnis.phasen ?? []).reduce(
        (min, p) => (min === null || p.esVerbleiben < min.esVerbleiben ? p : min),
        null
      ),
    [ergebnis]
  );

  /* ── Listen-Schreibhilfen (Leaf-Writes auf die Akte) ───────────────────── */
  const setzeEreignis = (i, teil) =>
    aendere(
      LP_PFAD.ereignisse,
      ereignisse.map((e, idx) => (idx === i ? { ...e, ...teil } : e))
    );
  const setzeDarlehen = (i, teil) =>
    aendere(
      LP_PFAD.geplanteDarlehen,
      geplante.map((d, idx) => (idx === i ? { ...d, ...teil } : d))
    );

  const [pdfLaedt, setPdfLaedt] = useState(false);
  const [pdfStatus, setPdfStatus] = useState(null);
  const gutachtenPdf = async () => {
    setPdfLaedt(true);
    setPdfStatus(null);
    try {
      const fallNr = String(daten?.applicationNumber ?? daten?.caseId ?? '');
      const erg = await pdfOeffnen('/api/pro/gutachten-pdf', {
        titel: 'Lebensphasenplanung',
        untertitel: fall.objekte?.[0]?.label
          ? `Objekt ${fall.objekte[0].label}`
          : 'Tragfähigkeit über die Lebensphasen',
        text: gutachten,
        meta: [
          fallNr ? `Vorgang ${fallNr}` : '',
          `Erstellt ${new Date().toLocaleDateString('de-DE')}`
        ].filter(Boolean),
        fallnummer: fallNr,
        hinweis: LEBENSPHASEN_DISCLAIMER,
        // Fall-Id der Pro-Akte → automatische Ablage in EasyDocs (gutachtenPdf.js).
        caseId: fallId || ''
      });
      setPdfStatus({
        text:
          erg.unterschrift === 'fehlt'
            ? 'PDF erzeugt — ohne Unterschrift (im Vermittlerprofil hinterlegen).'
            : 'PDF erzeugt.'
      });
    } catch (e) {
      setPdfStatus({ fehler: true, text: e?.message || 'PDF konnte nicht erstellt werden.' });
    } finally {
      setPdfLaedt(false);
    }
  };

  const kopieren = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(gutachten).then(
      () => {
        setKopiert(true);
        setTimeout(() => setKopiert(false), 2500);
      },
      () => setKopiert(false)
    );
  };

  return (
    <Box>
      {/* ── 1. Kopfzeile mit Ampel-Zusammenfassung (klassischer EasyFin-Kopf) ── */}
      <AbschnittKarte
        icon="tabler:timeline-event"
        titel="Lebensphasenplanung — Kapitaldienstfähigkeit über die Laufzeit"
        untertitel={
          ergebnis.phasen.length
            ? `${ergebnis.phasen.length} Phasen · ${
                gewaehlt ? `Prüflogik ${gewaehlt.bankName}` : 'Standard-Näherung'
              }${engstePhase ? ` · engste Phase ${deTag(engstePhase.tag)}: ${euroLp(engstePhase.esVerbleiben)}` : ''}`
            : 'Noch keine Phasen berechenbar — Darlehen und Rentenbeginn erfassen.'
        }
        status={<AmpelStatus farbe={ampel.farbe} label={ampel.label} weiss />}
        offen={offen}
        onToggle={(v) => setOffen(v)}
        unmountOnExit
        mb={0}>
        <Box>
          <Box>
            {/* ── 2. Prüflogik der Bank ─────────────────────────────────── */}
            <Grid container spacing={2} alignItems="flex-start">
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  size="small"
                  fullWidth
                  label="Prüflogik (Bank)"
                  value={gewaehlteRegelId}
                  onChange={(e) => aendere(LP_PFAD.bankRegelId, e.target.value || undefined)}
                  helperText={
                    gewaehlt
                      ? `Stand ${gewaehlt.stand || '–'}${gewaehlt.global ? ' · firmenweit' : ''} · ${
                          lebensphasenLogikKurztext(gewaehlt.wert) || 'ohne Abweichung'
                        }`
                      : 'Standard-Näherung: 80 % Mietanrechnung, 9,0 % Anschluss-Stresszins, 580 €/290 € Kfz, 1.500 € + 150 € je Kind'
                  }>
                  <MenuItem value="">Standard-Näherung (keine Bankvorgabe)</MenuItem>
                  {logiken.map((l) => (
                    <MenuItem key={l.regelId} value={l.regelId}>
                      {l.bankName || l.bankId}
                      {l.global ? ' (firmenweit)' : ''}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Icon icon="tabler:settings" />}
                    sx={{ textTransform: 'none', fontSize: 14 }}
                    onClick={() => setDialogOffen(true)}>
                    Logik pflegen …
                  </Button>
                  <Button
                    size="small"
                    startIcon={<Icon icon="tabler:refresh" />}
                    sx={{ textTransform: 'none', fontSize: 14 }}
                    onClick={logikenLaden}>
                    Liste neu laden
                  </Button>
                </Stack>
                {ladefehler && (
                  <Alert severity="warning" sx={{ mt: 1, fontSize: 14 }}>
                    {ladefehler}
                  </Alert>
                )}
              </Grid>
            </Grid>

            {/* ── 3. Erfassung Rahmendaten ──────────────────────────────── */}
            <Divider sx={{ my: 2.5 }} />
            <Abschnitt>Rahmendaten der Betrachtung</Abschnitt>
            <Grid container spacing={2}>
              <Betragsfeld
                label="Beantragungszeitpunkt"
                typ="date"
                pfad={LP_PFAD.beantragung}
                wert={String(lp.beantragung ?? '').slice(0, 10)}
                aendere={aendere}
                hinweis="Erste Stützstelle ist der Tag davor"
              />
              <Betragsfeld
                label="Anzahl Fahrzeuge"
                pfad={LP_PFAD.kfzAnzahl}
                wert={lp.kfzAnzahl}
                aendere={aendere}
                hinweis={`leer = ${fall.fahrzeugAnzahl} aus der Vermögensbilanz`}
              />
              <Betragsfeld
                label="Kfz-Kosten / Monat (Vertriebseingabe)"
                pfad={LP_PFAD.kfzKosten}
                wert={lp.kfzKosten}
                aendere={aendere}
                hinweis="wird auf die Mindestpauschale hochgesetzt"
              />
              <Betragsfeld
                label="Versicherungsrate Haushalt / Monat"
                pfad={LP_PFAD.versicherungHaushalt}
                wert={lp.versicherungHaushalt}
                aendere={aendere}
                hinweis="ohne Objektbezug"
              />
              <Betragsfeld
                label="Versicherungsrate Finanzierungsobjekt"
                pfad={LP_PFAD.versicherungFinanzierung}
                wert={lp.versicherungFinanzierung}
                aendere={aendere}
                hinweis="nimmt am Objektnetting teil"
              />
              <Betragsfeld
                label="Versicherungsrate Bestandsobjekte"
                pfad={LP_PFAD.versicherungBestand}
                wert={lp.versicherungBestand}
                aendere={aendere}
                hinweis="Summe des Bestandsportfolios"
              />
            </Grid>

            {/* ── 4. Geplantes Darlehen ─────────────────────────────────── */}
            <Divider sx={{ my: 2 }} />
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
              <Abschnitt mb={0}>Geplantes Darlehen (Neugeschäft)</Abschnitt>
              <Button
                size="small"
                startIcon={<Icon icon="tabler:plus" />}
                sx={{ textTransform: 'none', fontSize: 14 }}
                onClick={() =>
                  aendere(LP_PFAD.geplanteDarlehen, [
                    ...geplante,
                    {
                      id: `g${Date.now()}`,
                      label: '',
                      nominal: '',
                      sollzins: '',
                      tilgungProzent: ''
                    }
                  ])
                }>
                Darlehen
              </Button>
            </Stack>
            {!geplante.length && (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Kein Neugeschäft erfasst — die Phasen zeigen nur die Bestandsbelastung. Bewusst
                MANUELL: ein automatisch geratenes Neudarlehen würde jede Phase verfälschen.
              </Typography>
            )}
            {geplante.map((d, i) => (
              <Paper
                key={d.id ?? i}
                variant="outlined"
                sx={{ p: 1.5, mb: 1, borderColor: 'var(--ef-rahmen)' }}>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      size="small"
                      fullWidth
                      label="Bezeichnung / Darlehensgeber"
                      value={d.label ?? ''}
                      onChange={(e) => setzeDarlehen(i, { label: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="number"
                      label="Nominal (€)"
                      value={d.nominal ?? ''}
                      onChange={(e) => setzeDarlehen(i, { nominal: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="number"
                      label="Sollzins %"
                      value={d.sollzins ?? ''}
                      onChange={(e) => setzeDarlehen(i, { sollzins: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="number"
                      label="Tilgung %"
                      value={d.tilgungProzent ?? ''}
                      onChange={(e) => setzeDarlehen(i, { tilgungProzent: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="date"
                      label="Auszahlung"
                      InputLabelProps={{ shrink: true }}
                      value={String(d.beginn ?? '').slice(0, 10)}
                      onChange={(e) => setzeDarlehen(i, { beginn: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="date"
                      label="Tilgungsbeginn"
                      InputLabelProps={{ shrink: true }}
                      value={String(d.tilgungsbeginn ?? '').slice(0, 10)}
                      onChange={(e) => setzeDarlehen(i, { tilgungsbeginn: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="date"
                      label="Zinsbindungsende"
                      InputLabelProps={{ shrink: true }}
                      value={String(d.zinsbindungEnde ?? '').slice(0, 10)}
                      onChange={(e) => setzeDarlehen(i, { zinsbindungEnde: e.target.value })}
                      helperText="steuert den Anschluss-Stresstest"
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="date"
                      label="Laufzeitende"
                      InputLabelProps={{ shrink: true }}
                      value={String(d.laufzeitEnde ?? '').slice(0, 10)}
                      onChange={(e) => setzeDarlehen(i, { laufzeitEnde: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} md="auto">
                    <Button
                      size="small"
                      color="error"
                      startIcon={<Icon icon="tabler:trash" />}
                      sx={{ textTransform: 'none', fontSize: 14 }}
                      onClick={() =>
                        aendere(
                          LP_PFAD.geplanteDarlehen,
                          geplante.filter((_x, idx) => idx !== i)
                        )
                      }>
                      Entfernen
                    </Button>
                  </Grid>
                </Grid>
              </Paper>
            ))}

            {/* ── 5. Manuelle Ereignisse ────────────────────────────────── */}
            <Divider sx={{ my: 2 }} />
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
              <Abschnitt mb={0}>Zusätzliche Ereignisse</Abschnitt>
              <Button
                size="small"
                startIcon={<Icon icon="tabler:plus" />}
                sx={{ textTransform: 'none', fontSize: 14 }}
                onClick={() =>
                  aendere(LP_PFAD.ereignisse, [
                    ...ereignisse,
                    { id: `e${Date.now()}`, typ: 'teilzeit', person: 'at1', von: '', notiz: '' }
                  ])
                }>
                Ereignis
              </Button>
            </Stack>
            {!ereignisse.length && (
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Renteneintritt, Kindergeld-Ende und der Auszug der Kinder sind bereits automatische
                Stützstellen. Hier kommen Elternzeit, Teilzeit, Gehaltssprünge, Sondertilgungen und
                sonstige Positionen hinzu.
              </Typography>
            )}
            {ereignisse.map((e, i) => (
              <Paper
                key={e.id ?? i}
                variant="outlined"
                sx={{ p: 1.5, mb: 1, borderColor: 'var(--ef-rahmen)' }}>
                <Grid container spacing={1.5} alignItems="flex-start">
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      select
                      size="small"
                      fullWidth
                      label="Art"
                      value={e.typ ?? 'teilzeit'}
                      onChange={(ev) => setzeEreignis(i, { typ: ev.target.value })}>
                      {MANUELLE_EREIGNIS_TYPEN.map((t) => (
                        <MenuItem key={t} value={t}>
                          {MANUELLE_EREIGNIS_LABEL[t]}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      select
                      size="small"
                      fullWidth
                      label="Betrifft"
                      value={e.person ?? 'at1'}
                      onChange={(ev) => setzeEreignis(i, { person: ev.target.value })}>
                      {fall.personen.map((p) => (
                        <MenuItem key={p.schluessel} value={p.schluessel}>
                          {p.name}
                        </MenuItem>
                      ))}
                      <MenuItem value="haushalt">Haushalt</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="date"
                      label="ab / am"
                      InputLabelProps={{ shrink: true }}
                      value={String(e.von ?? '').slice(0, 10)}
                      onChange={(ev) => setzeEreignis(i, { von: ev.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="date"
                      label="bis (optional)"
                      InputLabelProps={{ shrink: true }}
                      value={String(e.bis ?? '').slice(0, 10)}
                      onChange={(ev) => setzeEreignis(i, { bis: ev.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="number"
                      label="Faktor %"
                      value={e.faktorProzent ?? ''}
                      onChange={(ev) => setzeEreignis(i, { faktorProzent: ev.target.value })}
                      helperText="z. B. 65"
                    />
                  </Grid>
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      size="small"
                      fullWidth
                      type="number"
                      label="Betrag €"
                      value={e.betrag ?? ''}
                      onChange={(ev) => setzeEreignis(i, { betrag: ev.target.value })}
                      helperText="+ Einnahme / − Ausgabe"
                    />
                  </Grid>
                  <Grid item xs={12} sm={9} md={9}>
                    <TextField
                      size="small"
                      fullWidth
                      label="Notiz (erscheint im Ereignis-Label)"
                      value={e.notiz ?? ''}
                      onChange={(ev) => setzeEreignis(i, { notiz: ev.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3} md={3}>
                    <Button
                      size="small"
                      color="error"
                      startIcon={<Icon icon="tabler:trash" />}
                      sx={{ textTransform: 'none', fontSize: 14 }}
                      onClick={() =>
                        aendere(
                          LP_PFAD.ereignisse,
                          ereignisse.filter((_x, idx) => idx !== i)
                        )
                      }>
                      Entfernen
                    </Button>
                  </Grid>
                </Grid>
              </Paper>
            ))}

            {/* ── 6. Phasentabelle ──────────────────────────────────────── */}
            <Divider sx={{ my: 2 }} />
            <Abschnitt>Phasen ({ergebnis.phasen.length})</Abschnitt>
            {!ergebnis.phasen.length ? (
              <Alert severity="info" sx={{ fontSize: 14 }}>
                Keine Phasen berechenbar. Es fehlen die Ereignisse: Darlehen mit Zinsbindungsende,
                Rentenbeginn oder Kinder mit Geburtsdatum.
              </Alert>
            ) : (
              <Table
                size="small"
                sx={{
                  '& td, & th': { fontSize: 14 },
                  '& .MuiTableCell-alignRight': { whiteSpace: 'nowrap' }
                }}>
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 700, color: 'var(--ef-text-leise)' } }}>
                    <TableCell width={34} />
                    <TableCell>Datum</TableCell>
                    <TableCell>Ereignis</TableCell>
                    <TableCell align="right">Einkommen</TableCell>
                    <TableCell align="right">Ausgaben</TableCell>
                    <TableCell align="right">Existenzmin.</TableCell>
                    <TableCell align="right">Es verbleiben</TableCell>
                    <TableCell align="right">Δ Vorphase</TableCell>
                    <TableCell align="right">
                      <Tooltip title={KDQ_BASIS_KURZ}>
                        <span>KDQ</span>
                      </Tooltip>
                    </TableCell>
                    <TableCell align="right">Restschuld</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ergebnis.phasen.map((p) => (
                    <React.Fragment key={p.tag}>
                      <TableRow
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => setDetailTag((alt) => (alt === p.tag ? '' : p.tag))}>
                        <TableCell>
                          <Icon
                            icon={detailTag === p.tag ? 'tabler:chevron-up' : 'tabler:chevron-down'}
                            width={15}
                          />
                        </TableCell>
                        <TableCell>{p.datumDe}</TableCell>
                        <TableCell sx={{ maxWidth: 320 }}>
                          <Tooltip title={p.ereignis}>
                            <span>{p.ereignis}</span>
                          </Tooltip>
                        </TableCell>
                        <TableCell align="right">{euroLp(p.summeEinkommen)}</TableCell>
                        <TableCell align="right">{euroLp(p.summeAusgaben)}</TableCell>
                        <TableCell align="right">{euroLp(p.existenzminimum)}</TableCell>
                        <TableCell
                          align="right"
                          sx={{ fontWeight: 700, color: tonFarbe(p.ampel?.farbe) }}>
                          {euroLp(p.esVerbleiben)}
                        </TableCell>
                        <TableCell align="right">
                          {p.deltaZurVorphase === null
                            ? '–'
                            : `${p.deltaZurVorphase >= 0 ? '+' : '−'}${euroLp(Math.abs(p.deltaZurVorphase))}`}
                        </TableCell>
                        <TableCell align="right">{prozentLp(p.kapitaldienstquote)}</TableCell>
                        <TableCell align="right">{euroLp(p.restschuldGesamt)}</TableCell>
                      </TableRow>
                      {detailTag === p.tag && (
                        <TableRow>
                          <TableCell colSpan={10} sx={{ p: 1.5, bgcolor: 'var(--ef-flaeche)' }}>
                            <PhasenDetail phase={p} />
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            )}

            {/* ── 7. Annahmen ───────────────────────────────────────────── */}
            <Divider sx={{ my: 2 }} />
            <Abschnitt>Annahmen und Rechenregeln</Abschnitt>
            <Grid container spacing={1}>
              {Object.entries(ergebnis.annahmen.parameter ?? {}).map(([feld, wert]) => (
                <Grid item xs={12} sm={6} md={4} key={feld}>
                  <Stack direction="row" alignItems="flex-start" gap={0.75}>
                    {/* Herkunft als dezentes Icon statt farbiger Pille:
                        Bank = Primärblau (Bankvorgabe), Standard = grau. */}
                    <Tooltip
                      title={ergebnis.annahmen.herkunft?.[feld] === 'bank' ? 'Bank' : 'Standard'}>
                      <Box component="span" display="inline-flex" mt="2px" flexShrink={0}>
                        <Icon
                          icon={
                            ergebnis.annahmen.herkunft?.[feld] === 'bank'
                              ? 'tabler:building-bank'
                              : 'tabler:math-function'
                          }
                          width={18}
                          color={ergebnis.annahmen.herkunft?.[feld] === 'bank' ? BLAU : '#6b7280'}
                        />
                      </Box>
                    </Tooltip>
                    <Typography fontSize={14}>
                      {LP_FELD_LABEL[feld] ?? feld}:{' '}
                      <strong>
                        {feld === 'anschlussRatenRegel'
                          ? (ANSCHLUSS_RATEN_LABEL[wert] ?? wert)
                          : feld === 'horizont'
                            ? (HORIZONT_LABEL[wert] ?? wert)
                            : String(wert).replace('.', ',')}
                      </strong>
                    </Typography>
                  </Stack>
                </Grid>
              ))}
            </Grid>
            {!!ergebnis.annahmen.unterlagen?.length && (
              <Box mt={1.5}>
                <Typography fontSize={14} fontWeight={700} mb={0.5}>
                  Von der Bank verlangte Unterlagen
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {ergebnis.annahmen.unterlagen.map((u, i) => (
                    <Typography component="li" key={`${u.label}-${i}`} fontSize={14}>
                      {`${u.label} (${u.anforderung})`}
                    </Typography>
                  ))}
                </Box>
              </Box>
            )}
            {!!ergebnis.annahmen.freitext && (
              <Alert severity="info" sx={{ mt: 1.5, fontSize: 14 }}>
                Hinweis der Bank: {ergebnis.annahmen.freitext}
              </Alert>
            )}
            {!!ergebnis.annahmen.quellen?.length && (
              <Typography fontSize={14} color="var(--ef-text-leise)" mt={1.5}>
                Datenherkunft: {ergebnis.annahmen.quellen.join(' · ')}
              </Typography>
            )}

            {/* ── Offene Punkte ─────────────────────────────────────────── */}
            {!!ergebnis.warnungen.length && (
              <Alert severity="warning" sx={{ mt: 2, fontSize: 14 }}>
                <Typography fontSize={14} fontWeight={700} mb={0.5}>
                  Offene Punkte und Datenlücken ({ergebnis.warnungen.length})
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {ergebnis.warnungen.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </Box>
              </Alert>
            )}

            {/* ── 8. Gutachten-Entwurf ──────────────────────────────────── */}
            <Divider sx={{ my: 2 }} />
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
              <Button
                size="small"
                variant="outlined"
                startIcon={<Icon icon={gutachtenOffen ? 'tabler:eye-off' : 'tabler:file-text'} />}
                sx={{ textTransform: 'none', fontSize: 14 }}
                onClick={() => setGutachtenOffen((v) => !v)}>
                {gutachtenOffen ? 'Gutachten-Entwurf ausblenden' : 'Gutachten-Entwurf erzeugen'}
              </Button>
              {gutachtenOffen && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<Icon icon={kopiert ? 'tabler:check' : 'tabler:copy'} />}
                  sx={{ textTransform: 'none', fontSize: 14 }}
                  onClick={kopieren}>
                  {kopiert ? 'Kopiert' : 'Text kopieren'}
                </Button>
              )}
              {/* PDF im EasyFin-Stil (Martin 01.10.2026): Kopf-/Fußband, Firmenlogo,
                  Unterschrift des Vermittlers aus dem Profil — /api/pro/gutachten-pdf.
                  Die frühere Regel „bewusst kein PDF" ist damit aufgehoben; der
                  Entwurfscharakter steht als Pflicht-Hinweis im Dokument. */}
              <Button
                size="small"
                variant="outlined"
                startIcon={<Icon icon="tabler:file-type-pdf" />}
                sx={{ textTransform: 'none', fontSize: 14 }}
                disabled={pdfLaedt}
                onClick={gutachtenPdf}>
                {pdfLaedt ? 'PDF …' : 'Als PDF (mit Unterschrift)'}
              </Button>
              <Typography
                fontSize={14}
                color={pdfStatus?.fehler ? 'var(--ef-ton-text-rot)' : 'var(--ef-text-leise)'}>
                {pdfStatus?.text ??
                  'PDF mit Kopf-/Fußband, Firmenlogo und Unterschrift aus dem Vermittlerprofil — als Entwurf gekennzeichnet.'}
              </Typography>
            </Stack>
            <Collapse in={gutachtenOffen} unmountOnExit>
              <Box
                component="pre"
                sx={{
                  mt: 1.5,
                  p: 2,
                  bgcolor: 'var(--ef-flaeche)',
                  color: 'var(--ef-tinte)',
                  border: '1px solid var(--ef-rahmen)',
                  borderRadius: '6px',
                  fontSize: 14,
                  lineHeight: 1.6,
                  maxHeight: 460,
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit'
                }}>
                {gutachten}
              </Box>
            </Collapse>
          </Box>
        </Box>
      </AbschnittKarte>

      <LebensphasenLogikDialog
        offen={dialogOffen}
        onSchliessen={() => setDialogOffen(false)}
        logiken={logiken}
        onGespeichert={(regel) => {
          // Geteilten Cache (Einkommensbereich) verwerfen, damit die geänderte
          // Regel auch dort sofort gilt.
          lebensphasenLogikenVerwerfen();
          logikenLaden();
          if (regel?.regelId) aendere(LP_PFAD.bankRegelId, String(regel.regelId));
        }}
      />
    </Box>
  );
}
