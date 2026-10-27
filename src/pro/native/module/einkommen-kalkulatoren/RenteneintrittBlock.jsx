// ─────────────────────────────────────────────────────────────────────────────
// RenteneintrittBlock — Nativ-Port des Blocks „Situation nach Renteneintritt"
// (atColHtml Z. 3491–3496) inkl. automatischer Ableitung des Rentenbeginns
// aus dem Geburtsdatum (regelaltersgrenzeMonate / renteBeginnAbleiten,
// §§ 35, 235 SGB VI) und der Belastungsquoten-Ampel der Lebensphasen-
// kalkulation (grün < 35 % · gelb 35–45 % · rot > 45 %).
// Manuelle Änderungen werden über das Flag `rentenbeginnManuell` gemerkt und
// NICHT überschrieben (Original: dataset.autoRente).
// Daten: applicantData.proAnalyse.einkommen.<at>.rente
// EasyFin-Design (Martin 30.09.2026, „kein claude design"): AbschnittKarte mit
// blauem Kopf; „Tragfähigkeit über die Lebensphasen" als MUI-Tabelle (14 px),
// Ampel als dezentes Icon + Text statt Punkt und grünem Pill-Chip. Rechnung
// (lebensphasen/quotenAmpel/renteWertung) unverändert.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo } from 'react';
import {
  Box,
  Button,
  Grid,
  IconButton,
  InputAdornment,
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
import AbschnittKarte, { AmpelStatus, EF_BLAU } from '../../AbschnittKarte';
import { feldStil, liesPfad } from '../../feldWerkzeuge';
import { RENTENCHECK_ANKER } from '../pruefungen/rentencheck';
import {
  EP2_RENTE_FELDER,
  ekPfadAt,
  renteVereint,
  euroDe,
  lebensphasen,
  quotenAmpel,
  renteBeginnAbleiten,
  renteWertung
} from './einkommenRechnen';
import { anschlussAusLebensphasen, anschlussLabel } from '../lebensphasen/lebensphasenQuelle';
import useLebensphasenRegel from '../lebensphasen/useLebensphasenRegel';
import { ANSCHLUSS_ERKLAERUNG } from '../lebensphasen/lebensphasenRechnen';

function RenteFelderAt({ atSchluessel, atBasis, titel, daten, aendere }) {
  const rentePfad = ekPfadAt(atSchluessel, 'rente');
  // EP2-first: Werte aus der Klassik-Erfassung (situationAfterRetirement)
  // haben Vorrang, proAnalyse-Altbestand bleibt Lesefallback.
  const rente = renteVereint(daten, atSchluessel, atBasis);
  const geburtsdatum = liesPfad(daten, `${atBasis}.personData.dob`);
  const abgeleitet = renteBeginnAbleiten(geburtsdatum);

  // Schreiben auf die EP2-Pfade (EIN Datenbestand mit Klassik); nur das
  // Automatik-Flag `manuell` bleibt im Pro-Zweig.
  const EP2_BASIS = `${atBasis}.financialData.occupation.situationAfterRetirement`;
  const setze = (teil) =>
    Object.entries(teil).forEach(([key, wert]) => {
      if (EP2_RENTE_FELDER[key]) aendere(`${EP2_BASIS}.${EP2_RENTE_FELDER[key]}`, wert);
      else aendere(`${rentePfad}.${key}`, wert);
    });

  // Automatik: nur setzen, wenn leer oder zuvor automatisch gesetzt.
  const beginn = rente.beginn ?? (rente.manuell ? '' : abgeleitet);

  const feld = (label, key) => (
    <Grid item xs={12} sm={6} md={3}>
      <TextField
        size="small"
        fullWidth
        type="number"
        label={label}
        value={rente[key] ?? ''}
        onChange={(e) =>
          setze({ [key]: e.target.value === '' ? undefined : Number(e.target.value) })
        }
        InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
        sx={feldStil(false)}
      />
    </Grid>
  );

  return (
    <Box mb={2.5}>
      <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)" mb={1.5}>
        {titel}
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Rentenbeginn"
            InputLabelProps={{ shrink: true }}
            value={String(beginn ?? '').slice(0, 10)}
            onChange={(e) => setze({ beginn: e.target.value, manuell: true })}
            // Grau, solange der Wert AUS DEM GEBURTSDATUM abgeleitet ist —
            // sobald du ihn selbst setzt, wird er weiß und damit als Eingabe
            // erkennbar (Konvention Martin 11.08.). Editierbar bleibt er immer.
            sx={feldStil(!rente.manuell)}
            helperText={
              rente.manuell
                ? 'manuell gesetzt'
                : abgeleitet
                  ? 'automatisch aus Geburtsdatum (§§ 35, 235 SGB VI)'
                  : 'Geburtsdatum fehlt'
            }
          />
        </Grid>
        {feld('Gesetzliche Rente (mtl.)', 'gesetzlich')}
        {feld('Private Rente (mtl.)', 'privat')}
        {feld('Sonstiges Einkommen (mtl.)', 'sonstiges')}
      </Grid>
      {rente.manuell && abgeleitet && (
        <Button
          size="small"
          sx={{ textTransform: 'none', mt: 0.5, fontSize: 14 }}
          startIcon={<Icon icon="tabler:refresh" />}
          onClick={() => setze({ beginn: abgeleitet, manuell: false })}>
          Auf abgeleiteten Rentenbeginn zurücksetzen ({abgeleitet})
        </Button>
      )}
    </Box>
  );
}

export default function RenteneintrittBlock({
  daten,
  aendere,
  at2Vorhanden,
  nettoeinkommen,
  mieteinnahmen,
  belastung,
  restschuld,
  tilgungssatz,
  rateMtl,
  zinsbindungJahre,
  // Zusatzhaushalte (Martin 11.08.: „die Vollständige logik … 1zu1 nach unten
  // hin erweitern"): dieselbe Komponente je Haushalt — Schlüssel/Basen kommen
  // vom Aufrufer; die fallweite Tragfähigkeits-Ampel bleibt Haushalt 1.
  at1Schluessel = 'at1',
  at2Schluessel = 'at2',
  at1Basis = 'households.0.applicants.firstApplicant',
  at2Basis = 'households.0.applicants.secondApplicant',
  ampel = true
}) {
  const lp = lebensphasen({
    restschuld,
    tilgungssatz,
    rateMtl,
    belastungAktuell: belastung,
    nettoeinkommen,
    mieteinnahmen,
    zinsbindungJahre
  });
  // Anschluss aus der Lebensphasenplanung (Martin 01.10.2026): der Bereich
  // übergibt keine Restschuld — lebensphasen() lieferte deshalb immer 0 €.
  // Haushalt 1 nimmt Rate, Nenner und Quote der ersten Phase „Ende
  // Zinsbindung" (vereinte Darlehen); Zusatzhaushalte rechnen wie bisher.
  // Bankregel (Martin 01.10.2026): die in der Lebensphasenplanung gewählte
  // Prüflogik gilt auch hier — Standard nur als Rückfall.
  const ausLebensphasen = at1Basis === 'households.0.applicants.firstApplicant';
  const { regel } = useLebensphasenRegel(daten);
  const anschluss = useMemo(
    () => (ausLebensphasen ? anschlussAusLebensphasen(daten, regel) : null),
    [daten, ausLebensphasen, regel]
  );
  const anschlussZeile = anschluss
    ? {
        label: `${anschlussLabel(anschluss)}${
          anschluss.vorhanden ? ` — Lebensphase ab ${anschluss.datumDe}` : ' — kein Zinsbindungsende erfasst'
        }${anschluss.regelNichtGeladen ? ' (gewählte Prüflogik nicht ladbar)' : ''}`,
        wert: anschluss.vorhanden ? euroDe(anschluss.rate) : '–',
        quote: anschluss.vorhanden ? anschluss.quote : null
      }
    : {
        label: `Anschluss (Stresszins ${String(lp.stressZins).replace('.', ',')} %)`,
        wert: euroDe(lp.rateAnschluss),
        quote:
          lp.summeEinkommen > 0
            ? Math.round((lp.rateAnschluss / lp.summeEinkommen) * 1000) / 10
            : 0
      };

  const zeilen = [
    { label: 'Heute', wert: euroDe(lp.belastungAktuell), quote: lp.quoteAktuell },
    anschlussZeile,
    {
      label: 'Renteneintritt — ggü. ~55 % Rentenniveau',
      wert: euroDe(lp.rentenNetto),
      quote: lp.quoteRente
    },
    { label: 'Einkommensschock (−20 %)', wert: euroDe(lp.schockNetto), quote: lp.quoteSchock }
  ];

  // Absprung in den Prüfungen-Reiter, Akkordeon „Rentencheck" — Muster
  // springeZuGuetertrennung() (AntragstellerSpalte.jsx): Hash setzen, Tab
  // klicken, hashchange nachziehen (PruefungenTab wertet das Fragment aus).
  const springeZuRentencheck = () => {
    if (typeof window === 'undefined') return;
    window.location.hash = RENTENCHECK_ANKER;
    const tab = Array.from(document.querySelectorAll('[role="tab"]')).find((t) =>
      (t.textContent || '').includes('Prüfungen')
    );
    if (tab) tab.click();
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };

  return (
    <AbschnittKarte icon="tabler:calendar-time" titel="Situation nach Renteneintritt">
      <Stack direction="row" alignItems="center" gap={1.5} mb={2} flexWrap="wrap">
        <Box flex={1} />
        <Button
          variant="outlined"
          startIcon={<Icon icon="tabler:report-search" width={18} />}
          onClick={springeZuRentencheck}
          sx={{ textTransform: 'none', fontSize: 14 }}>
          Rentencheck (Kontenklärung & Bescheidprüfung)
        </Button>
      </Stack>

      <RenteFelderAt
        atSchluessel={at1Schluessel}
        atBasis={at1Basis}
        titel="Antragsteller 1"
        daten={daten}
        aendere={aendere}
      />
      {at2Vorhanden && (
        <RenteFelderAt
          atSchluessel={at2Schluessel}
          atBasis={at2Basis}
          titel="Antragsteller 2"
          daten={daten}
          aendere={aendere}
        />
      )}

      {/* Lebensphasen / Belastungsquoten-Ampel — fallweit, nur Haushalt 1. */}
      {ampel && (
        <Box borderTop="1px solid var(--ef-rahmen)" pt={2.5} mt={0.5}>
          <Stack direction="row" alignItems="center" gap={0.5} mb={1}>
            <Icon icon="tabler:chart-line" width={20} color={EF_BLAU} />
            <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)" ml={0.5}>
              Tragfähigkeit über die Lebensphasen
            </Typography>
            <Tooltip
              arrow
              title={
                <Box sx={{ fontSize: 13.5, lineHeight: 1.6, maxWidth: 340 }}>
                  <b>So wird gerechnet:</b> Je Lebensphase wird die Kreditbelastung dem verfügbaren
                  Haushaltseinkommen gegenübergestellt (Belastungsquote).
                  <br />• <b>Heute:</b> aktuelle Rate ./. heutiges Haushaltsnetto.
                  <br />• <b>Anschluss:</b> {ANSCHLUSS_ERKLAERUNG}
                  <br />• <b>Renteneintritt:</b> Einkommen abgesenkt auf ~55&nbsp;% Rentenniveau
                  (Näherung, individuelle Renteninfo geht vor).
                  <br />• <b>Einkommensschock (−20&nbsp;%):</b> dieselbe Rechnung mit 20&nbsp;%
                  geringerem Einkommen (Elternzeit, Jobwechsel, Ausfall).
                  <br />
                  <b>Ampel:</b> grün &lt;&nbsp;35&nbsp;% · gelb 35–45&nbsp;% · rot
                  &gt;&nbsp;45&nbsp;% Belastungsquote. Interne Vertriebs-Näherung — maßgeblich ist
                  die Haushaltsrechnung der Bank.
                </Box>
              }>
              <IconButton size="small" aria-label="Erklärung der Tragfähigkeitsberechnung">
                <Icon icon="tabler:info-circle" width={18} color={EF_BLAU} />
              </IconButton>
            </Tooltip>
          </Stack>
          {lp.summeEinkommen <= 0 ? (
            <Typography fontSize={14} color="var(--ef-text-leise)">
              Noch keine Haushaltseinnahmen erfasst — die Quoten werden erst mit echten Werten
              berechnet (keine Demo-Annahmen).
            </Typography>
          ) : (
            <>
              <Table
                size="small"
                sx={{
                  '& td, & th': { fontSize: 14, py: 1 },
                  '& th': { fontWeight: 700, color: 'var(--ef-text-leise)' }
                }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Lebensphase</TableCell>
                    <TableCell align="right">Betrag</TableCell>
                    <TableCell align="right">Quote</TableCell>
                    <TableCell>Bewertung</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {zeilen.map((z) => {
                    const ohneQuote = z.quote === null || z.quote === undefined;
                    const a = ohneQuote ? null : quotenAmpel(z.quote);
                    return (
                      <TableRow key={z.label}>
                        <TableCell>{z.label}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {z.wert}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {ohneQuote ? '–' : `${String(z.quote).replace('.', ',')} %`}
                        </TableCell>
                        <TableCell>
                          {a ? <AmpelStatus farbe={a.farbe} label={a.label} /> : '–'}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <Stack direction="row" alignItems="center" gap={1} mt={1.5}>
                <AmpelStatus
                  farbe={quotenAmpel(lp.quoteRente).farbe}
                  label={renteWertung(lp.quoteRente)}
                />
              </Stack>
            </>
          )}
        </Box>
      )}
    </AbschnittKarte>
  );
}
