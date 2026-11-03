// ─────────────────────────────────────────────────────────────────────────────
// EinkommenBereich — EIN Einhängepunkt für den gesamten Pro-Paritätsbereich
// „Einkommen & Kalkulatoren". Bündelt:
//   · Nettoeinkommen-Kalkulator je AT (Widget + 4-Tab-Dialog)
//   · Kindergeld / Familienzuschlag
//   · Elterngeld (bankAnerkannt-Gate)
//   · Nebenbeschäftigungen mit Banken-Anrechnungsmatrix
//   · Situation nach Renteneintritt + Lebensphasen-Ampel
//   · Lebensphasenplanung nach BHW (Stützstellen, Prüflogik je Bank, Gutachten)
//   · Einnahmen des Haushalts (Summe + Lebenshaltungskosten)
// Erwartet {daten, aendere} wie die übrigen Nativ-Module.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import { liesPfad } from '../../feldWerkzeuge';
import NettoKalkulatorWidget from './NettoKalkulatorWidget';
import NebenbeschaeftigungenBlock from './NebenbeschaeftigungenBlock';
import RenteneintrittBlock from './RenteneintrittBlock';
import LebensphasenPlanung from '../lebensphasen/LebensphasenPlanung';
import { sammleHaushaltsEinkommen } from './haushaltsEinkommen';
import { ekAtSchluessel } from './einkommenRechnen';
import { slotBasis } from '../antragsteller-basis/atSlots';

const AT1_BASIS = 'households.0.applicants.firstApplicant';
const AT2_BASIS = 'households.0.applicants.secondApplicant';

function Kopf({ icon, text }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={2}
      borderRadius={0.5}
      color="#fff"
      p={2}
      mt={3}
      mb={2}
      sx={{ backgroundColor: '#0177b3' }}>
      <Icon icon={icon} width={20} />
      <Typography color="inherit" fontWeight={600} fontSize={15}>
        {text}
      </Typography>
    </Stack>
  );
}

export default function EinkommenBereich({
  daten,
  aendere,
  schuldendienst,
  restschuld,
  tilgungssatz,
  rateMtl,
  zinsbindungJahre,
  // Zusatzhaushalte (Martin 11.08.): dieselbe Einkommenslogik je Haushalt.
  // 0 = Altverhalten (Haushalt 1) — Pfade und Anzeige exakt wie bisher.
  haushaltIndex = 0,
  // Antrags-Id — für Akte-Matching/EasyDocs-Ablage im Netto-Kalkulator.
  fallId
}) {
  const hh = Number(haushaltIndex) || 0;
  const basis1 = hh === 0 ? AT1_BASIS : slotBasis(1, hh);
  const basis2 = hh === 0 ? AT2_BASIS : slotBasis(2, hh);
  const schluessel1 = ekAtSchluessel(1, hh, daten);
  const schluessel2 = ekAtSchluessel(2, hh, daten);
  const at2Vorhanden = !!liesPfad(daten, `${basis2}.personData`);

  // Kontext für die Doppelerfassungs-Warnung bei „Vermietung als Neben-Einkünfte"
  const bestand =
    liesPfad(
      daten,
      'households.0.financialSituation.existingImmobilienCapture.existingImmobilien'
    ) ?? [];
  const objektZusatz = liesPfad(daten, 'proAnalyse.objektZusatz');
  const bestandMitMiete = (Array.isArray(bestand) ? bestand : []).filter((e, i) => {
    const im = e?.immobilie ?? e ?? {};
    const z = (Array.isArray(objektZusatz) ? objektZusatz[i] : objektZusatz?.[i]) ?? {};
    return (Number(z?.mieteinnahmen ?? im?.rentalIncome) || 0) > 0;
  }).length;

  const e = sammleHaushaltsEinkommen(daten);

  return (
    <Box>
      <Kopf icon="tabler:calculator" text="Einkommen — Kalkulatoren, Nebeneinkünfte" />

      <Grid container spacing={4}>
        <Grid item xs={12} md={at2Vorhanden ? 6 : 12}>
          <Typography fontWeight={700} fontSize={15} mb={1.5}>
            Antragsteller 1
          </Typography>
          <ErrorBoundary>
            <NettoKalkulatorWidget
              atSchluessel={schluessel1}
              atBasis={basis1}
              nummer={1}
              daten={daten}
              aendere={aendere}
              fallId={fallId}
            />
          </ErrorBoundary>
        </Grid>
        {at2Vorhanden && (
          <Grid item xs={12} md={6}>
            <Typography fontWeight={700} fontSize={15} mb={1.5}>
              Antragsteller 2
            </Typography>
            <ErrorBoundary>
              <NettoKalkulatorWidget
                atSchluessel={schluessel2}
                atBasis={basis2}
                nummer={2}
                daten={daten}
                aendere={aendere}
                fallId={fallId}
              />
            </ErrorBoundary>
          </Grid>
        )}
      </Grid>

      {/* Kindergeld + Elterngeld wohnen seit 03.08. DIREKT beim Kinder-Block
          in ProAkteNativ (Martin: „diese beiden informationsmodule kind
          gehören direkt zusammen, bitte nicht auseinanderziehen"). */}
      {/* Nebenbeschäftigungen sind FALLWEIT geführt (ein Topf, Einträge mit
          at-Kennung) — im Zusatzhaushalt nicht doppelt anbieten. */}
      {hh === 0 && (
        <>
          {/* Kein Divider mehr zwischen den Karten (EasyFin-Design 30.09.2026):
              jede Sektion ist eine AbschnittKarte mit Schatten und Abstand. */}
          <ErrorBoundary>
            <NebenbeschaeftigungenBlock
              daten={daten}
              aendere={aendere}
              at2Vorhanden={at2Vorhanden}
              bestandMitMiete={bestandMitMiete}
            />
          </ErrorBoundary>
        </>
      )}

      <ErrorBoundary>
        <RenteneintrittBlock
          daten={daten}
          aendere={aendere}
          at2Vorhanden={at2Vorhanden}
          nettoeinkommen={e.gesamtEinkommen - e.mieteinnahmen}
          mieteinnahmen={e.mieteinnahmen}
          belastung={schuldendienst}
          restschuld={restschuld}
          tilgungssatz={tilgungssatz}
          rateMtl={rateMtl}
          zinsbindungJahre={zinsbindungJahre}
          at1Schluessel={schluessel1}
          at2Schluessel={schluessel2}
          at1Basis={basis1}
          at2Basis={basis2}
          ampel={hh === 0}
        />
      </ErrorBoundary>

      {/* Lebensphasenplanung nach BHW — ereignisgetriebene Haushaltsrechnung je
          Stützstelle, Prüfparameter je Bank, Gutachten-Entwurf. Steht direkt
          hinter dem Renteneintritt, weil sie dessen Stützstelle fortschreibt.
          Liest die Akte selbst (lebensphasen/lebensphasenQuelle.js) und braucht
          daher keine Kennzahlen-Props. */}
      {/* Lebensphasen + Einkommensübersicht sind FALL-Ebene (konsolidieren
          über alle Haushalte) — nur einmal, bei Haushalt 1. */}
      {hh === 0 && (
        <>
          <ErrorBoundary>
            {/* <LebensphasenPlanung daten={daten} aendere={aendere} fallId={fallId} /> */}
          </ErrorBoundary>

          {/* Der Block „Einnahmen des Haushalts" (EinkommenUebersicht mit
              Summe, Lebenshaltungskosten-Feld und Überschuss) ist ENTFERNT
              (Martin 19.08.2026: „einnahmen weglassen, weil wir haben es in
              der Vermögensbilanz, ist sonst doppelt und verwirrt nur,
              lebenshaltungskosten findet man in den zusatzangaben") — die
              Einnahmen stehen in der Einnahmen-Spalte der Vermögensbilanz,
              die Lebenshaltungskosten kommen aus den Zusatzangaben
              (households.0.additionInfo.costOfLivingMonthly, seit dem
              Mapping-Fix 18.08. auch Rechenquelle der Pauschale). */}
        </>
      )}
    </Box>
  );
}
