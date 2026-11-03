// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Angebotskarten der Trefferliste (Kundenwidget).
//
// Nativer Nachbau von renderComboCard/renderBausparCard/renderDirectCard und der
// vier Tilgungsplan-Tabellen aus easyhypo/public/easymod.html (Z. 1839–2065).
// Reihenfolge, Beschriftungen und Zahlenformate sind unverändert übernommen —
// die Karten landen 1:1 in Kundenunterlagen.
//
// Reine Darstellung: alle Werte kommen fertig gerechnet aus ./rechenkern.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { FARBEN, TEXTE } from './konstanten';
import {
  formatInt,
  formatMoney,
  formatPercent,
  labelPartnerregel,
  labelZweck,
  textMassnahmenliste,
  truthy
} from './formatierung';
import { formatDurationYearsMonths, formatMonth } from './rechenkern';

/* ── Kleinteile ───────────────────────────────────────────────────────────── */

/** Kachel im 8er-Raster (Original: mini()). */
function Kachel({ titel, wert }) {
  return (
    <Box sx={{ border: `1px solid ${FARBEN.rahmen}`, borderRadius: 1, p: '8px 10px' }}>
      <Typography sx={{ fontSize: '.68rem', color: FARBEN.gedaempft, mb: '2px' }}>
        {titel}
      </Typography>
      <Typography sx={{ fontSize: '.86rem', fontWeight: 600, color: FARBEN.text }}>
        {wert}
      </Typography>
    </Box>
  );
}

/** Zeile der Detailliste (Original: si()). */
function Zeile({ label, wert }) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 2,
        py: '5px',
        borderBottom: `1px dashed ${FARBEN.rahmen}`,
        fontSize: '.8rem',
        '&:last-of-type': { borderBottom: 0 }
      }}
    >
      <Box component="span" sx={{ color: '#616161' }}>
        {label}
      </Box>
      <Box component="span" sx={{ fontWeight: 600, color: FARBEN.text, textAlign: 'right' }}>
        {wert}
      </Box>
    </Box>
  );
}

/** Phasenbox (Original: .phase-box). */
function PhasenBox({ label, rate, detail, akzent }) {
  return (
    <Box
      sx={{
        border: `1px solid ${FARBEN.rahmen}`,
        borderLeft: `3px solid ${akzent}`,
        borderRadius: 1,
        p: '10px 12px',
        background: FARBEN.flaeche
      }}
    >
      <Typography sx={{ fontSize: '.7rem', color: FARBEN.gedaempft, mb: '3px' }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: akzent }}>{rate}</Typography>
      <Typography sx={{ fontSize: '.72rem', color: '#616161', mt: '2px' }}>{detail}</Typography>
    </Box>
  );
}

/** Hinweisbox (Original: .notice info). */
function Hinweis({ children, ton = 'info' }) {
  const farben = {
    info: { rand: '#bbdefb', flaeche: '#e3f2fd', text: '#0d47a1' },
    gruen: { rand: '#c8e6c9', flaeche: '#e8f5e9', text: '#1b5e20' }
  }[ton];

  return (
    <Box
      sx={{
        mt: 1.25,
        border: `1px solid ${farben.rand}`,
        background: farben.flaeche,
        color: farben.text,
        borderRadius: 1,
        p: '9px 12px',
        fontSize: '.78rem',
        lineHeight: 1.5
      }}
    >
      {children}
    </Box>
  );
}

/* ── Plantabellen ─────────────────────────────────────────────────────────── */

const KOPF_SX = { fontSize: '.72rem', fontWeight: 700, color: '#616161', py: 0.75 };
const ZELLE_SX = { fontSize: '.75rem', py: 0.6, whiteSpace: 'nowrap' };

function Plantabelle({ spalten, zeilen }) {
  if (!zeilen || !zeilen.length) {
    return (
      <Typography sx={{ p: 1.25, color: FARBEN.gedaempft, fontSize: '.8rem' }}>
        Keine Daten
      </Typography>
    );
  }

  return (
    <Box sx={{ overflowX: 'auto', border: `1px solid ${FARBEN.rahmen}`, borderRadius: 1 }}>
      <Table size="small" sx={{ minWidth: 480 }}>
        <TableHead>
          <TableRow sx={{ background: FARBEN.flaeche }}>
            {spalten.map((s) => (
              <TableCell key={s.titel} sx={KOPF_SX} align={s.rechts ? 'right' : 'left'}>
                {s.titel}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {zeilen.map((r, i) => (
            <TableRow key={`${r.label}-${i}`}>
              {spalten.map((s) => (
                <TableCell key={s.titel} sx={ZELLE_SX} align={s.rechts ? 'right' : 'left'}>
                  {s.wert(r)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}

/** Sofortkredit (Original: renderDirectTable). */
const SPALTEN_DIREKT = [
  { titel: 'Monat/Jahr', wert: (r) => r.label },
  { titel: 'Rate', rechts: true, wert: (r) => formatMoney(r.payment) },
  { titel: 'Tilgung', rechts: true, wert: (r) => formatMoney(r.principal) },
  { titel: 'Zinsen', rechts: true, wert: (r) => formatMoney(-r.interest) },
  { titel: 'Saldo', rechts: true, wert: (r) => formatMoney(-r.balance) }
];

/** Aufklapper mit Titel (Original: <details><summary>). */
function Aufklapper({ titel, children }) {
  return (
    <Accordion
      disableGutters
      elevation={0}
      sx={{
        mt: 1.25,
        border: `1px solid ${FARBEN.rahmen}`,
        borderRadius: 1,
        '&:before': { display: 'none' }
      }}
    >
      <AccordionSummary
        expandIcon={<Icon icon="mdi:chevron-down" />}
        sx={{ minHeight: 40, '& .MuiAccordionSummary-content': { my: 0.75 } }}
      >
        <Typography sx={{ fontSize: '.8rem', fontWeight: 600, color: FARBEN.primaer }}>
          {titel}
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>{children}</AccordionDetails>
    </Accordion>
  );
}

/* ── Kartenrahmen ─────────────────────────────────────────────────────────── */

function Kartenkopf({ angebot, artChip, artFarbe, kennzahlLabel, kennzahlWert, onPraesentieren }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'flex-start' }}
      gap={1.5}
      sx={{ p: '14px 16px', borderBottom: `1px solid ${FARBEN.rahmen}` }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 700, color: FARBEN.text }}>
          {angebot.provider}
        </Typography>
        <Typography sx={{ fontSize: '.8rem', color: 'var(--ef-text-leise)' }}>
          {angebot.product}
          {angebot.tariffCode ? ` · ${angebot.tariffCode}` : ''}
        </Typography>
        <Stack direction="row" gap={0.625} flexWrap="wrap" sx={{ mt: 0.625 }}>
          <Chip
            size="small"
            label={artChip}
            sx={{ bgcolor: artFarbe, color: 'var(--ef-karte)', height: 20, fontSize: '.68rem' }}
          />
          <Chip
            size="small"
            label={labelZweck(angebot.purpose)}
            sx={{ height: 20, fontSize: '.68rem' }}
          />
          {truthy(angebot.demo) && (
            <Chip
              size="small"
              label="Demo"
              sx={{ height: 20, fontSize: '.68rem', bgcolor: 'var(--ef-ton-gelb)', color: '#e65100' }}
            />
          )}
          {/* VL und Wohnungsbauprämie waren Bausparmerkmale und sind mit dem
              Zuschnitt entfallen. Für ein Modernisierungsdarlehen zählt, ob
              sich der Tarif mit KfW-/BAFA-Förderung kombinieren lässt. */}
          {truthy(angebot.kfwCombinable) && (
            <Chip
              size="small"
              label="KfW/BAFA kombinierbar"
              sx={{ height: 20, fontSize: '.68rem', bgcolor: 'var(--ef-ton-gruen)', color: '#1b5e20' }}
            />
          )}
          {truthy(angebot.proofRequired) && (
            <Chip
              size="small"
              label="Verwendungsnachweis"
              sx={{ height: 20, fontSize: '.68rem', bgcolor: 'var(--ef-ton-orange)', color: '#e65100' }}
            />
          )}
        </Stack>
      </Box>
      <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, flexShrink: 0 }}>
        <Typography sx={{ fontSize: '.7rem', color: FARBEN.gedaempft, mb: '2px' }}>
          {kennzahlLabel}
        </Typography>
        <Typography sx={{ fontSize: '1.4rem', fontWeight: 700, color: artFarbe }}>
          {kennzahlWert}
        </Typography>
        <Button
          size="small"
          variant="contained"
          startIcon={<Icon icon="mdi:presentation" />}
          onClick={() => onPraesentieren?.(angebot)}
          sx={{ mt: 0.75, bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }}
        >
          Präsentieren
        </Button>
      </Box>
    </Stack>
  );
}

const RASTER_8 = {
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
  gap: 1,
  mt: 1.5
};
const RASTER_2 = { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25 };

/* ── Sofortkredit / Blankodarlehen ────────────────────────────────────────── */

function DirektKarte({ angebot, onPraesentieren }) {
  const unterlagen = String(angebot.documentChecklist || '')
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <>
      <Kartenkopf
        angebot={angebot}
        artChip="Sofortkredit / Blanko"
        artFarbe={FARBEN.direct}
        kennzahlLabel="Effektivzins"
        kennzahlWert={formatPercent(angebot.blankoEffectiveRate)}
        onPraesentieren={onPraesentieren}
      />
      <Box sx={{ p: '14px 16px' }}>
        <Box sx={RASTER_2}>
          <PhasenBox
            label="Monatliche Rate"
            rate={`${formatMoney(angebot.monthlyPayment)} / Monat`}
            detail={`Sollzins ${formatPercent(angebot.blankoNominalRate)} · Effektiv ${formatPercent(
              angebot.blankoEffectiveRate
            )} · ${formatDurationYearsMonths(angebot.termMonths)}`}
            akzent={FARBEN.direct}
          />
          <PhasenBox
            label="Was Sie insgesamt zahlen"
            rate={formatMoney(angebot.summeRaten)}
            detail={`Davon ${formatMoney(angebot.tilgungGesamt)} Tilgung · ${formatMoney(
              angebot.zinsGesamt
            )} Zinsen${
              angebot.gebuehrenGesamt > 0
                ? ` · ${formatMoney(angebot.gebuehrenGesamt)} Gebühren`
                : ''
            }`}
            akzent={FARBEN.comboDunkel}
          />
        </Box>

        <Box sx={RASTER_8}>
          <Kachel titel="Auszahlung" wert={formatMoney(angebot.auszahlung)} />
          <Kachel titel="Zinsaufwand gesamt" wert={formatMoney(angebot.zinsGesamt)} />
          <Kachel titel="Gebühren gesamt" wert={formatMoney(angebot.gebuehrenGesamt)} />
          <Kachel titel="Gesamtkosten" wert={formatMoney(angebot.totalCost)} />
          <Kachel
            titel="Restschuld nach halber Laufzeit"
            wert={formatMoney(angebot.restschuldHalbzeit)}
          />
          <Kachel titel="Tilgungsende" wert={formatMonth(angebot.endDate)} />
          <Kachel titel="Zinsen je 1.000 € Kredit" wert={formatMoney(angebot.zinsProTausend)} />
          <Kachel titel="Zinsanteil an den Raten" wert={formatPercent(angebot.zinsAnteilProzent)} />
        </Box>

        {angebot.gesparteSicherungskosten > 0 && (
          <Hinweis ton="gruen">
            <Typography sx={{ fontSize: '.7rem', fontWeight: 700, mb: '2px' }}>
              {TEXTE.blankoVorteilLabel}
            </Typography>
            <Typography sx={{ fontSize: '.9rem', fontWeight: 700, mb: '4px' }}>
              {`${formatMoney(angebot.gesparteSicherungskosten)} Sicherungskosten entfallen`}
            </Typography>
            <Typography sx={{ fontSize: '.76rem', lineHeight: 1.5 }}>
              {TEXTE.blankoVorteilText}
            </Typography>
          </Hinweis>
        )}

        <Box sx={{ mt: 1.25 }}>
          <Zeile label="Kreditbetrag" wert={formatMoney(angebot.amount)} />
          <Zeile label="Laufzeit" wert={`${formatInt(angebot.termMonths)} Monate`} />
          <Zeile label="Summe aller Raten" wert={formatMoney(angebot.summeRaten)} />
          <Zeile
            label="Aufschlag Effektiv- über Sollzins"
            wert={formatPercent(angebot.effektivAufschlag)}
          />
          <Zeile label="Auszahlungsquote" wert={formatPercent(angebot.payoutPercent ?? 100)} />
          <Zeile label="Provision" wert={formatPercent(angebot.blankoProvisionPercent || 0)} />
          <Zeile label="Einmalige Gebühr" wert={formatMoney(angebot.blankoProcessingFee || 0)} />
          <Zeile label="Monatliche Gebühr" wert={formatMoney(angebot.blankoMonthlyFee || 0)} />
          <Zeile label="Auszahlung in Tagen" wert={String(angebot.disbursementDays || 0)} />
          <Zeile label="Blanko möglich bis" wert={formatMoney(angebot.maxBlankoAmount || 0)} />
          <Zeile
            label="Sondertilgung"
            wert={
              angebot.blankoSpecialRepayment ||
              (angebot.specialRepaymentPercent > 0
                ? `${formatPercent(angebot.specialRepaymentPercent)} p. a.`
                : 'nach Vereinbarung')
            }
          />
          <Zeile
            label="Laufzeitrahmen"
            wert={`${formatInt(angebot.minDirectTerm || 0)}–${formatInt(
              angebot.maxDirectTerm || 0
            )} Monate`}
          />
          {angebot.ratePauseMonths > 0 && (
            <Zeile label="Ratenpause" wert={`${formatInt(angebot.ratePauseMonths)} Monate`} />
          )}
          {angebot.rateChangeOption ? (
            <Zeile label="Ratenwechsel" wert={angebot.rateChangeOption} />
          ) : null}
          <Zeile
            label="Finanzierbare Maßnahmen"
            wert={textMassnahmenliste(angebot.allowedMeasures)}
          />
          <Zeile
            label="Eigenleistung anrechenbar"
            wert={
              angebot.eigenleistungMaxProzent > 0
                ? `bis ${formatPercent(angebot.eigenleistungMaxProzent)} der Kosten`
                : 'ohne Begrenzung'
            }
          />
          <Zeile
            label="Verwendungsnachweis"
            wert={
              truthy(angebot.proofRequired)
                ? angebot.proofDeadlineMonths > 0
                  ? `erforderlich, binnen ${formatInt(angebot.proofDeadlineMonths)} Monaten`
                  : 'erforderlich'
                : 'nicht erforderlich'
            }
          />
          <Zeile
            label="KfW-/BAFA-Förderung kombinierbar"
            wert={truthy(angebot.kfwCombinable) ? 'ja' : 'nein'}
          />
          <Zeile label="Partner" wert={labelPartnerregel(angebot.partnerRule)} />
        </Box>

        {angebot.subsidyInfo ? (
          <Hinweis>
            <strong>Förderung:</strong> {angebot.subsidyInfo}
          </Hinweis>
        ) : null}
        {angebot.notes ? <Hinweis>{angebot.notes}</Hinweis> : null}

        <Aufklapper titel="Tilgungsplan anzeigen">
          <Plantabelle spalten={SPALTEN_DIREKT} zeilen={angebot.directSchedule} />
        </Aufklapper>

        {unterlagen.length > 0 && (
          <Aufklapper titel="Benötigte Unterlagen">
            <Stack direction="row" gap={0.75} flexWrap="wrap">
              {unterlagen.map((u, i) => (
                <Chip key={`${u}-${i}`} size="small" label={u} sx={{ fontSize: '.72rem' }} />
              ))}
            </Stack>
          </Aufklapper>
        )}
      </Box>
    </>
  );
}

/* ── Weiche ───────────────────────────────────────────────────────────────── */

/**
 * Eine Angebotskarte. `angebot` ist das Ergebnis von computeOffer() aus
 * ./rechenkern (inklusive aller Tarifelder über den Spread).
 */
export default function AngebotsKarte({ angebot, onPraesentieren }) {
  // Seit dem Zuschnitt auf das Modernisierungsdarlehen (Martin 06.08.2026) gibt
  // es nur noch eine Kartenform; die Weiche auf ComboKarte/BausparKarte ist mit
  // den Produkten entfallen.
  return (
    <Paper
      variant="outlined"
      sx={{ mb: 1.5, borderTop: `3px solid ${FARBEN.direct}`, overflow: 'hidden' }}
    >
      <DirektKarte angebot={angebot} onPraesentieren={onPraesentieren} />
    </Paper>
  );
}
