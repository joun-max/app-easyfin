// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Block „Darlehensbelastungsquote" unter dem Reinvermögen
// (Martin 01.10.2026). Zwei Spalten mit vollem Berechnungsweg: OHNE neues
// Angebot (heute) und MIT neuem Angebot (nach der Finanzierung). Rechnung:
// darlehensbelastung.js — hier nur Darstellung.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { InfoTip } from './BilanzBausteine';
import { FARBE } from './bilanzKonstanten';
import { euroF } from './bilanzRechnenVoll';

const INFO =
  'Darlehensbelastungsquote = Summe aller monatlichen Darlehensraten des Haushalts ' +
  '(Immobiliendarlehen, Verbraucherkredite, Solar-Kredite) ÷ Einnahmen mtl. — derselbe ' +
  'Nenner wie die KPI-Kachel „Einkommen mtl." und die DSTI des Kreditvotums. „Ohne neues ' +
  'Angebot" ist der heutige Stand (zur Ablösung markierte Verbindlichkeiten laufen noch); ' +
  '„Mit neuem Angebot" rechnet die Rate des gemerkten EP2-Angebots (sonst des geplanten ' +
  'Darlehens aus der Lebensphasenplanung) hinzu und lässt die abgelösten Raten weg. Ampel wie ' +
  'die Tragfähigkeit: unter 35 % tragfähig, bis 45 % angespannt, darüber kritisch.';

const prozent = (q) =>
  q == null
    ? '–'
    : `${q.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;

const MONO = { fontFamily: 'inherit', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' };

function Zeile({ zeichen, label, wert, fett = false, farbe, leise = false }) {
  return (
    <Stack direction="row" alignItems="baseline" gap={1} py="3px">
      <Typography
        fontSize={13.5}
        fontWeight={700}
        color="var(--ef-text-sehr-leise)"
        sx={{ width: 14, flexShrink: 0, textAlign: 'center' }}>
        {zeichen}
      </Typography>
      <Typography
        fontSize={13.5}
        fontWeight={fett ? 700 : 400}
        color={leise ? 'var(--ef-text-sehr-leise)' : 'var(--ef-text-leise)'}
        sx={{ flex: 1, minWidth: 0 }}>
        {label}
      </Typography>
      <Typography
        fontSize={13.5}
        fontWeight={fett ? 800 : 600}
        color={farbe ?? (leise ? 'var(--ef-text-sehr-leise)' : 'var(--ef-text)')}
        sx={MONO}>
        {wert}
      </Typography>
    </Stack>
  );
}

function Spalte({ titel, untertitel, variante, nenner, leer }) {
  return (
    <Box>
      <Typography fontSize={13.5} fontWeight={800} color="var(--ef-text-leise)">
        {titel}
      </Typography>
      <Typography fontSize={12} color="var(--ef-text-sehr-leise)" mb={0.75}>
        {untertitel}
      </Typography>

      {variante ? (
        <>
          {variante.posten.map((p, i) => (
            <Zeile
              key={p.key}
              zeichen={i === 0 ? '' : '+'}
              label={p.label}
              wert={p.entfaellt ? `− ${euroF(p.entfaellt)}` : euroF(p.betrag)}
              leise={!!p.entfaellt}
              farbe={p.neu ? FARBE.primaer : undefined}
            />
          ))}
          <Box borderTop="1px solid var(--ef-rand, #e5e7eb)" mt="4px" pt="4px">
            <Zeile
              zeichen="="
              label="Darlehensraten gesamt / Monat"
              wert={euroF(variante.summe)}
              fett
            />
            <Zeile zeichen="÷" label="Einnahmen mtl." wert={nenner > 0 ? euroF(nenner) : '–'} />
          </Box>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={1}
            mt="6px"
            p="8px 10px"
            borderRadius="5px"
            bgcolor="var(--ef-flaeche-stark, #f3f4f6)">
            <Typography fontSize={13.5} fontWeight={800} color="var(--ef-text-leise)">
              Darlehensbelastungsquote
            </Typography>
            <Stack direction="row" alignItems="center" gap={1}>
              <Chip
                size="small"
                label={variante.ampel.label}
                sx={{
                  height: 20,
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#fff',
                  bgcolor: variante.ampel.farbe
                }}
              />
              <Typography
                fontSize={18}
                fontWeight={800}
                letterSpacing="-.01em"
                color={variante.quote == null ? 'var(--ef-text-sehr-leise)' : variante.ampel.farbe}
                sx={MONO}>
                {prozent(variante.quote)}
              </Typography>
            </Stack>
          </Stack>
        </>
      ) : (
        <Typography fontSize={13.5} color="var(--ef-text-sehr-leise)" fontStyle="italic" mt={1}>
          {leer}
        </Typography>
      )}
    </Box>
  );
}

export default function DarlehensbelastungBlock({ ergebnis }) {
  if (!ergebnis) return null;
  const { ohne, mit, nenner, neuesAngebot, deltaQuote, hinweise } = ergebnis;
  const angebotDetail = neuesAngebot
    ? [
        neuesAngebot.darlehensSumme > 0 ? `Darlehen ${euroF(neuesAngebot.darlehensSumme)}` : '',
        neuesAngebot.sollZins
          ? `Sollzins ${neuesAngebot.sollZins.toLocaleString('de-DE', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })} %`
          : '',
        `Rate ${euroF(neuesAngebot.rate)} / Monat`
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <Box
      mt="12px"
      p="12px 14px"
      borderRadius="5px"
      bgcolor="var(--ef-flaeche)"
      border="1px solid var(--ef-rand, #e5e7eb)">
      <Stack direction="row" alignItems="baseline" justifyContent="space-between" gap={1.25}>
        <Box>
          <Typography fontSize={13.5} fontWeight={700} color="var(--ef-text-leise)">
            Darlehensbelastungsquote
            <InfoTip text={INFO} />
          </Typography>
          <Typography fontSize={12} color="var(--ef-text-sehr-leise)" mt="1px">
            Alle Darlehensraten ÷ Einnahmen mtl. — Berechnungsweg ohne und mit neuem Angebot
          </Typography>
        </Box>
        {deltaQuote != null ? (
          <Typography fontSize={12.5} fontWeight={700} color="var(--ef-text-leise)" sx={MONO}>
            {deltaQuote >= 0 ? '+' : '−'}
            {Math.abs(deltaQuote).toLocaleString('de-DE', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1
            })}{' '}
            Prozentpunkte
          </Typography>
        ) : null}
      </Stack>

      <Box
        display="grid"
        gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
        gap={{ xs: 2, md: 3 }}
        mt={1.5}>
        <Spalte
          titel="Ohne neues Angebot"
          untertitel="Heutiger Stand — bestehende Darlehen, zur Ablösung markierte laufen noch"
          variante={ohne}
          nenner={nenner}
        />
        <Spalte
          titel="Mit neuem Angebot"
          untertitel={
            neuesAngebot
              ? `${neuesAngebot.label} — ${angebotDetail}`
              : 'Nach der Finanzierung — Rate des neuen Angebots zusätzlich, abgelöste Raten entfallen'
          }
          variante={mit}
          nenner={nenner}
          leer={
            'Kein gemerktes EP2-Angebot und kein geplantes Darlehen erfasst. Angebot im ' +
            'Angebote-Abschnitt merken oder in der Lebensphasenplanung ein „Geplantes Darlehen ' +
            '(Neugeschäft)" anlegen — dann rechnet diese Spalte.'
          }
        />
      </Box>

      {hinweise?.length ? (
        <Box mt={1.25}>
          {hinweise.map((h) => (
            <Typography key={h} fontSize={12} color="var(--ef-text-sehr-leise)" mt="2px">
              ⓘ {h}
            </Typography>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}
