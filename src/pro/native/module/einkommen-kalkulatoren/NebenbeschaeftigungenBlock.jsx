// ─────────────────────────────────────────────────────────────────────────────
// NebenbeschaeftigungenBlock — Nativ-Port von
//   openNebenbeschaeftigungTypChooser / openNebenbeschaeftigungModal /
//   saveNebenbeschaeftigung / renderNebenbeschaeftigungen.
// Zweistufige Erfassung: Kachelauswahl der 11 Original-Typen je AT → schemagesteuertes
// Modal. Pflichtfelder blockieren (rot); schema.validate()-Warnungen werden
// gelb angezeigt und erst der ZWEITE Klick auf Speichern schreibt weg.
// Dashboard stellt Brutto ↔ bankanrechenbar gegenüber (Beratungsargument).
// Daten: applicantData.proAnalyse.einkommen.nebenbeschaeftigungen[]
// EasyFin-Design (Martin 30.09.2026, „kein claude design"): AbschnittKarte mit
// blauem Kopf, Kennzahlen als ruhige Kacheln (kein Verlauf, keine Versalien),
// Anrechnungsfaktor als Icon + Text statt farbiger Pille. Logik unverändert.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import BiberIcon from '../../BiberIcon';
import AbschnittKarte, { HinweisBox, UnterTitel } from '../../AbschnittKarte';
import SchemaFormular from './SchemaFormular';
import {
  NEBENBESCH_PFAD,
  istNebenbeschKurzerfassung,
  kanonischSchreiben,
  nebenbeschaeftigungenListe
} from './einkommenListen';
import {
  NEBENBESCH_TYPEN,
  NEBENBESCH_TYP_LISTE,
  getEffectiveNbSchema,
  pruefeNebenbesch
} from './nebenbeschTypen';
import { euroDe, getNebenbeschAnrechenbar, getNebenbeschMonatsbetrag } from './einkommenRechnen';
import AlertDialog from '@/views/components/AlertDialog';

// Kanonischer Pfad (= proAnalyse.einkommen.nebenbeschaeftigungen); Lesen inkl. Altpfad
// proAnalyse.nebenbeschaeftigungen, Schreiben mit Migration-on-write —
// einkommenListen.js (Martin 01.10.2026).
const PFAD = NEBENBESCH_PFAD;

export default function NebenbeschaeftigungenBlock({
  daten,
  aendere,
  at2Vorhanden,
  bestandMitMiete
}) {
  const liste = useMemo(() => {
    return nebenbeschaeftigungenListe(daten);
  }, [daten]);
  const schreibe = kanonischSchreiben(daten, aendere, 'nebenbeschaeftigungen');

  const [chooserFuer, setChooserFuer] = useState(null); // 'at1' | 'at2'
  const [entwurf, setEntwurf] = useState(null); // {id?, at, typ, werte}
  const [bestaetigt, setBestaetigt] = useState(false);
  const [fehlend, setFehlend] = useState([]);
const [deleteAlert, setDeleteAlert] = useState(false);
 const [toRemove, setToRemove] = useState(null);
  const kontext = { bestandMitMiete };

   const openDeleteAlert = (id) => {
     setToRemove(id);
     setDeleteAlert(true);
   };
   const closeDeleteAlert = (contact) => {
     setToRemove(null);
     setDeleteAlert(false);
   };

  const oeffneNeu = (at, typ) => {
    const schema = getEffectiveNbSchema(typ);
    const start = {};
    (schema?.fields ?? []).forEach((f) => {
      if (f.default !== undefined) start[f.new_key] = f.default;
    });
    setChooserFuer(null);
    setFehlend([]);
    setBestaetigt(false);
    setEntwurf({ at,  typ, werte: start });
  };

  const oeffneBearbeiten = (n) => {
    
    setFehlend([]);
    setBestaetigt(false);
    setEntwurf({ id: n.id, at: n.at, "typ": n.jobType, werte: { ...n } });
  };

  const pruefung = entwurf
    ? pruefeNebenbesch(entwurf.typ, entwurf.werte, kontext)
    : { fehlend: [], warnungen: [] };

  const speichern = () => {
    if (!entwurf) return;
    if (pruefung.fehlend.length) {
      setFehlend(pruefung.fehlend);
      return;
    }
    // Zweistufige Warnungs-Bestätigung wie im Original (dataset.acknowledged).
    if (pruefung.warnungen.length && !bestaetigt) {
      setBestaetigt(true);
      return;
    }
    const eintrag = {
      ...entwurf.werte,
      id: entwurf.id ?? `nb-${Date.now()}`,
      at: entwurf.at,
      'jobType': entwurf.typ
    };
    schreibe(
      PFAD,
      entwurf.id ? liste.map((n) => (n.id === entwurf.id ? eintrag : n)) : [...liste, eintrag]
    );
    setEntwurf(null);
    setBestaetigt(false);
  };

  const loeschen = () => {
    if (!toRemove) return;
    schreibe(
      PFAD,
      liste.filter((n) => n.id !== toRemove)
    );
    closeDeleteAlert();
  };

  const bruttoSumme = liste.reduce((s, n) => s + getNebenbeschMonatsbetrag(n), 0);
  const anrechenbarSumme = liste.reduce((s, n) => s + getNebenbeschAnrechenbar(n).betrag, 0);
  const anteilProz = bruttoSumme > 0 ? Math.round((anrechenbarSumme / bruttoSumme) * 100) : 0;
  // Kurzerfassungen (Vermögensbilanz/Altdaten) tragen keinen Bankeingangs-
  // Nachweis — sie zählen hier nicht als „ohne Nachweis".
  const ohneNachweis = liste.filter(
    (n) => !istNebenbeschKurzerfassung(n) && n.bankeingangNachweisbar !== 'ja'
  ).length;

  const schema = entwurf ? getEffectiveNbSchema(entwurf.typ) : null;

  // Anrechnungsfaktor → ruhiger Status (Icon + Text statt farbiger Pille).
  const faktorTon = (f) =>
    f >= 0.8
      ? { icon: 'tabler:circle-check', farbe: '#15803d' }
      : f > 0
        ? { icon: 'tabler:alert-triangle', farbe: '#b45309' }
        : { icon: 'tabler:circle-x', farbe: '#b91c1c' };

  return (
    <AbschnittKarte icon="tabler:briefcase" titel={`Nebenbeschäftigungen (${liste.length})`}>
      <Stack direction="row" alignItems="center" gap={1} mb={2} flexWrap="wrap">
        <Box flex={1} />
        <Button
          variant="outlined"
          sx={{ textTransform: 'none', fontSize: 14 }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={() => setChooserFuer('at1')}>
          AT1: Nebenbeschäftigung
        </Button>
        {at2Vorhanden && (
          <Button
            variant="outlined"
            sx={{ textTransform: 'none', fontSize: 14 }}
            startIcon={<Icon icon="tabler:plus" />}
            onClick={() => setChooserFuer('at2')}>
            AT2: Nebenbeschäftigung
          </Button>
        )}
      </Stack>

      {/* Kennzahlen — ruhige Kacheln statt Verlauf mit Versalien-Minilabels */}
      {liste.length > 0 && (
        <Box mb={2}>
          <UnterTitel icon="tabler:chart-bar">Nebenbeschäftigungen — Banken-Anrechnung</UnterTitel>
          <Grid container spacing={1.5}>
            {[
              { label: 'Anzahl', wert: String(liste.length) },
              { label: '∑ Brutto / Monat', wert: euroDe(bruttoSumme) },
              {
                label: '∑ Anrechenbar',
                wert: `${euroDe(anrechenbarSumme)} (${anteilProz} %)`
              },
              {
                label: 'ohne Bankeingangsnachweis',
                wert: String(ohneNachweis),
                warn: ohneNachweis > 0
              }
            ].map((k) => (
              <Grid item xs={6} md={3} key={k.label}>
                <Box
                  border="1px solid var(--ef-rahmen)"
                  borderRadius="6px"
                  bgcolor="var(--ef-flaeche)"
                  px={1.75}
                  py={1.25}
                  height="100%">
                  <Typography fontSize={14} color="var(--ef-text-leise)">
                    {k.label}
                  </Typography>
                  <Stack direction="row" alignItems="center" gap={0.75}>
                    {k.warn ? (
                      <Icon icon="tabler:alert-triangle" width={18} color="#b45309" />
                    ) : null}
                    <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)">
                      {k.wert}
                    </Typography>
                  </Stack>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {liste.length === 0 ? (
        <Typography fontSize={14} color="var(--ef-text-leise)">
          Noch keine Nebenbeschäftigungen erfasst.
        </Typography>
      ) : (
        liste.map((n) => {
          const s = NEBENBESCH_TYPEN[n.jobType ?? n.typ];
          const a = getNebenbeschAnrechenbar(n);
          const ton = faktorTon(a.faktor);
          return (
            <Stack
              key={n.id}
              direction="row"
              alignItems="center"
              gap={1.5}
              border="1px solid var(--ef-rahmen)"
              borderRadius="6px"
              bgcolor="var(--ef-karte)"
              px={2}
              py={1.25}
              mb={1}
              flexWrap="wrap">
              <Typography fontSize={14} fontWeight={700} color="primary.main" minWidth={34}>
                {String(n.at ?? 'at1').toUpperCase()}
              </Typography>
              <BiberIcon zeichen={s?.icon} groesse={20} />
              <Typography fontSize={14} fontWeight={600} minWidth={180} color="var(--ef-tinte)">
                {s?.label ??
                  (istNebenbeschKurzerfassung(n)
                    ? `${n.bezeichnung || 'Nebentätigkeit'} (Kurzerfassung)`
                    : n.jobType)}
              </Typography>
              <Typography fontSize={14} color="var(--ef-text-leise)">
                {euroDe(a.brutto)} →{' '}
                <Box component="b" color="var(--ef-tinte)">
                  {euroDe(a.betrag)}
                </Box>
              </Typography>
              <Stack direction="row" alignItems="center" gap={0.5}>
                <Icon icon={ton.icon} width={18} color={ton.farbe} />
                <Typography fontSize={14} fontWeight={600} color={ton.farbe}>
                  {`${Math.round(a.faktor * 100)} %`}
                </Typography>
              </Stack>
              <Typography fontSize={14} color="var(--ef-text-leise)" flex={1} minWidth={180}>
                {a.hinweis}
              </Typography>
              {/* Kurzerfassung hat kein Katalog-Schema → Bearbeitung in der
                  Vermögensbilanz (dieselben Einträge, kanonischer Pfad). */}
              {s ? (
                <IconButton
                  size="small"
                  onClick={() => oeffneBearbeiten(n)}
                  aria-label="Bearbeiten">
                  <Icon icon="tabler:pencil" width={18} />
                </IconButton>
              ) : (
                <Typography fontSize={13} color="var(--ef-text-leise)">
                  Bearbeitung in der Vermögensbilanz
                </Typography>
              )}
              <IconButton size="small" onClick={() => openDeleteAlert(n.id)} aria-label="Entfernen">
                <Icon icon="tabler:trash" width={18} />
              </IconButton>
            </Stack>
          );
        })
      )}
      <AlertDialog
        save={loeschen}
        open={deleteAlert}
        close={closeDeleteAlert}
        title="Sind Sie sicher, dass Sie löschen wollen?"
        content="Einmal gelöscht, können Sie dies nicht mehr rückgängig machen. Möchten Sie fortfahren?"
      />
      {/* Schritt 1: Typ-Kachelauswahl */}
      <Dialog open={!!chooserFuer} onClose={() => setChooserFuer(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>
          Art der Nebenbeschäftigung — {String(chooserFuer ?? '').toUpperCase()}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={1.5}>
            {NEBENBESCH_TYP_LISTE.map((t) => (
              <Grid item xs={12} sm={6} md={4} key={t.wert}>
                <Box
                  border="1px solid var(--ef-rahmen)"
                  borderRadius="6px"
                  p={1.75}
                  height="100%"
                  sx={{
                    cursor: 'pointer',
                    // Martins Vorgabe: „nicht bunt, nur das klassische Blau" —
                    // die Typfarben der Registry bleiben Datenbestand (1:1-Port).
                    // EasyFin-Design 30.09.: kein farbiger Linksrand mehr, das
                    // Primärblau erscheint als Rahmen beim Überfahren.
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'var(--ef-flaeche)' }
                  }}
                  onClick={() => oeffneNeu(chooserFuer, t.wert)}>
                  <BiberIcon zeichen={t.icon} groesse={24} />
                  <Typography fontSize={15} fontWeight={700} mt={0.5}>
                    {t.label}
                  </Typography>
                  <Typography fontSize={14} color="var(--ef-text-leise)">
                    {t.norm}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button sx={{ textTransform: 'none' }} onClick={() => setChooserFuer(null)}>
            Abbrechen
          </Button>
        </DialogActions>
      </Dialog>

      {/* Schritt 2: schemagesteuertes Erfassungs-Modal */}
      <Dialog open={!!entwurf} onClose={() => setEntwurf(null)} maxWidth="md" fullWidth>
        {entwurf && schema && (
          <>
            <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>
              <BiberIcon zeichen={schema.icon} groesse={18} style={{ marginRight: 6 }} />
              {schema.label}
              <Typography fontSize={14} color="var(--ef-text-leise)">
                {schema.norm} · {String(entwurf.at).toUpperCase()}
              </Typography>
            </DialogTitle>
            <DialogContent dividers>
              <SchemaFormular
                felder={schema.fields}
                werte={entwurf.werte}
                fehlend={fehlend}
                onAendern={(w) => {
                  setEntwurf({ ...entwurf, werte: w });
                  setBestaetigt(false);
                }}
              />
              <HinweisBox ton="info" icon="tabler:building-bank" mt={2} mb={0}>
                <Typography fontSize={15} fontWeight={700} mb={0.5} color="var(--ef-tinte)">
                  Bonitätsbewertung durch Banken
                </Typography>
                <Typography fontSize={14} color="inherit" lineHeight={1.6}>
                  {schema.bonitaet}
                </Typography>
              </HinweisBox>
              {fehlend.length > 0 && (
                <HinweisBox ton="fehler" mt={1.5} mb={0}>
                  Bitte alle Pflichtfelder ausfüllen.
                </HinweisBox>
              )}
              {pruefung.warnungen.length > 0 && (
                <HinweisBox ton="warnung" mt={1.5} mb={0}>
                  {pruefung.warnungen.map((w) => (
                    <Typography key={w} fontSize={14} color="inherit">
                      {w}
                    </Typography>
                  ))}
                  {bestaetigt && (
                    <Typography fontSize={14} fontWeight={700} color="inherit" mt={0.75}>
                      Zum Übernehmen trotz Hinweis erneut auf „Speichern" klicken.
                    </Typography>
                  )}
                </HinweisBox>
              )}
            </DialogContent>
            <DialogActions>
              <Button sx={{ textTransform: 'none' }} onClick={() => setEntwurf(null)}>
                Abbrechen
              </Button>
              <Button variant="contained" sx={{ textTransform: 'none' }} onClick={speichern}>
                Speichern
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </AbschnittKarte>
  );
}
