// ─────────────────────────────────────────────────────────────────────────────
// „Gesamtbetrachtung der Haushalte" — MEHRHAUSHALTSFÄHIG.
// Nativ-Port von renderGesamtTab (easybaufi-workflow.html Z. 2569) inkl.
// getHaushalteBilanzData/computeHaushaltBilanz und firmaBeteiligteSummaryCard
// (Z. 2542).
//
// Unterschied zur bestehenden VermoegensBilanz.jsx: dort wird GENAU EIN
// Haushalt gerechnet und als Karte gezeigt. Hier werden alle Haushalte
// (households[]) konsolidiert — Aktiva-/Passiva-Schlüssel additiv, KPI-Zeile
// über die Summe, je Haushalt eine Karte mit Badge „nur Einkommen erfasst".
//
// Schwellwerte/Farben wörtlich wie im Original: EK-Quote ≥ 20 % teal, sonst
// amber; Reinvermögen ≥ 0 teal, sonst orange.
//
// Prop `kompakt`: rendert nur den mehrhaushaltsfähigen Teil (Haushaltskarten +
// Beteiligten-Karte). Damit kann der Block ÜBER der bestehenden
// VermoegensBilanz sitzen, ohne KPI-Zeile und Aktiva/Passiva zu doppeln.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { AMBER, Badge, Karte, ORANGE, TEAL_D, fmt, monoSx } from './bausteine';
import { haushaltsBilanzen } from './haushaltsModell';
import { beteiligtenRegister, firmaAngaben } from './beteiligtenModell';
import { BETEILIGTE_SUMMARY_FUSS, NUR_EINKOMMEN_BADGE } from './texte';

// Reihenfolge wörtlich aus renderGesamtTab (aktivaDefs/passivaDefs).
const AKTIVA_DEFS = [
  ['🏠 Immobilien (Bestand)', 'immoBestand'],
  // Zählt nur bei erfassten FO-Bestandsdarlehen (bestandsDaten/
  // finanzierungsobjektAktivwert) — sonst steht hier 0.
  ['🏡 Finanzierungsobjekt (Eigenbestand)', 'finanzierungsobjekt'],
  ['🏦 Bank- & Sparguthaben', 'bank'],
  ['🏠 Bausparguthaben', 'bauspar'],
  ['📜 Lebensversicherungen', 'lv'],
  ['📈 Wertpapiere / Depot', 'depot'],
  ['🪙 Sachwerte', 'sachwerte'],
  ['🤝 Beteiligungen', 'beteilig'],
  ['🚗 Fahrzeuge', 'fahrzeugW']
];
const PASSIVA_DEFS = [
  ['🏛 Immobiliendarlehen', 'immoDarl'],
  ['💳 Verbraucher-/Ratenkredite', 'verbind']
];

function Kpi({ label, wert, unter, farbe }) {
  return (
    <Karte sx={{ flex: 1, minWidth: 155 }}>
      <Typography
        fontSize={12}
        fontWeight={700}

        letterSpacing=".05em"
        color="text.secondary"
      >
        {label}
      </Typography>
      <Typography fontSize={22} fontWeight={800} mt="5px" color={farbe} sx={monoSx}>
        {wert}
      </Typography>
      {unter ? (
        <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" mt="2px">
          {unter}
        </Typography>
      ) : null}
    </Karte>
  );
}

function Zeile({ label, wert }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      py="7px"
      borderBottom={1}
      borderColor="#F3F4F6"
    >
      <Typography fontSize={14} color="text.secondary">
        {label}
      </Typography>
      <Typography
        fontSize={14}
        fontWeight={600}
        color={wert > 0 ? 'text.primary' : '#9CA3AF'}
        sx={monoSx}
      >
        {fmt(wert)} €
      </Typography>
    </Stack>
  );
}

/** firmaBeteiligteSummaryCard (Original Z. 2542) — read-only, ändert keine KPI. */
function BeteiligtenKarten({ daten }) {
  const register = beteiligtenRegister(daten).filter((e) => (e?.personen ?? []).length);
  if (!register.length) return null;

  return (
    <>
      {register.map((eintrag) => {
        const firma = firmaAngaben(daten, eintrag.spalte)?.firma || 'Antragsteller-Firma';
        const liste = [...eintrag.personen]
          .sort((a, b) => (Number(b.anteil) || 0) - (Number(a.anteil) || 0))
          .slice(0, 4);

        return (
          <Karte key={eintrag.spalte} sx={{ mt: '14px' }}>
            <Typography
              fontSize={13.5}
              fontWeight={800}

              letterSpacing=".05em"
              color="#0177b3"
              mb={1}
            >
              👥 Beteiligte hinter {firma} — AT-Ränge nach Beteiligungsanteil
            </Typography>
            {liste.map((b, i) => (
              <Stack
                key={`${eintrag.spalte}-${i}`}
                direction="row"
                flexWrap="wrap"
                gap="12px"
                alignItems="baseline"
                py="7px"
                borderBottom={1}
                borderColor="#F3F4F6"
                fontSize={14}
              >
                <Typography fontSize={14} fontWeight={800} color="#0177b3" minWidth={38}>
                  AT{i + 1}
                </Typography>
                <Typography fontSize={14} fontWeight={700} minWidth={160}>
                  {`${b.vorname || ''} ${b.nachname || ''}`.trim() || '–'}
                </Typography>
                <Typography fontSize={14} color="text.secondary" minWidth={170}>
                  {b.rolle || '–'}
                </Typography>
                <Typography fontSize={14} fontWeight={700} sx={monoSx}>
                  {b.anteil !== '' && b.anteil != null ? Number(b.anteil) : '–'} %
                </Typography>
                {b.wb ? <Badge text="GwG >25 %" bg="#ede9fe" farbe="var(--ef-ton-text-lila)" /> : null}
                {b.buergschaft ? <Badge text="Bürgschaft" bg="var(--ef-ton-gelb)" farbe="var(--ef-ton-text-gelb)" /> : null}
                {b.netto ? (
                  <Typography fontSize={14} color="var(--ef-text-sehr-leise)">
                    Netto {fmt(b.netto)} €/M
                  </Typography>
                ) : null}
                {b.vermoegen ? (
                  <Typography fontSize={14} color="var(--ef-text-sehr-leise)">
                    Vermögen {fmt(b.vermoegen)} €
                  </Typography>
                ) : null}
              </Stack>
            ))}
            <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" mt="6px">
              {BETEILIGTE_SUMMARY_FUSS}
            </Typography>
          </Karte>
        );
      })}
    </>
  );
}

export default function GesamtHaushalte({ daten, kompakt }) {
  const { hh, T } = haushaltsBilanzen(daten);

  const haushaltsKarten = (
    <>
      <Typography
        fontSize={13.5}
        fontWeight={800}

        letterSpacing=".05em"
        color="text.secondary"
        mb={1}
      >
        Aufschlüsselung je Haushalt
      </Typography>
      <Stack gap={1}>
        {hh.map((h) => (
          <Box
            key={`hh-${h.index}`}
            bgcolor="var(--ef-karte)"
            border={1}
            borderColor="divider"
            borderRadius="9px"
            p="12px 14px"
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="baseline"
              gap={1}
              flexWrap="wrap"
              mb="6px"
            >
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                <Typography fontSize={14} fontWeight={700}>
                  Haushalt {h.index}
                  <Typography component="span" fontWeight={400} color="text.secondary">
                    {' '}
                    · {h.name || '–'}
                  </Typography>
                </Typography>
                {h.nurEinkommen ? (
                  <Badge text={NUR_EINKOMMEN_BADGE} bg="var(--ef-ton-gelb)" farbe="var(--ef-ton-text-gelb)" />
                ) : null}
              </Stack>
              <Typography
                fontSize={14}
                fontWeight={800}
                color={h.b.reinvermoegen >= 0 ? TEAL_D : ORANGE}
                sx={monoSx}
              >
                {fmt(h.b.reinvermoegen)} €
              </Typography>
            </Stack>
            <Stack direction="row" flexWrap="wrap" gap={2} fontSize={12.5}>
              <Typography fontSize={12.5} color="text.secondary">
                Aktiva <strong>{fmt(h.b.aktivaTotal)} €</strong>
              </Typography>
              <Typography fontSize={12.5} color="text.secondary">
                Passiva <strong>{fmt(h.b.passivaTotal)} €</strong>
              </Typography>
              <Typography fontSize={12.5} color="text.secondary">
                Cashflow <strong>{fmt(h.b.ueberschuss)} €/M</strong>
              </Typography>
            </Stack>
          </Box>
        ))}
      </Stack>
      <BeteiligtenKarten daten={daten} />
    </>
  );

  if (kompakt)
    return (
      <Box maxWidth={1100} mx="auto">
        {haushaltsKarten}
      </Box>
    );

  return (
    <Box maxWidth={1100} mx="auto">
      <Typography fontSize={18} fontWeight={800} color="var(--ef-tinte)">
        Gesamtbetrachtung der Haushalte
      </Typography>
      <Typography fontSize={14} color="text.secondary" mt="2px" mb={2}>
        Konsolidierte Vermögensaufstellung über {hh.length} Haushalt{hh.length !== 1 ? 'e' : ''} ·
        Aktiva, Passiva und Reinvermögen
      </Typography>

      <Stack direction="row" flexWrap="wrap" gap="12px" mb="18px">
        <Kpi
          label="Reinvermögen"
          wert={`${fmt(T.reinvermoegen)} €`}
          unter="Aktiva − Passiva"
          farbe={T.reinvermoegen >= 0 ? TEAL_D : ORANGE}
        />
        <Kpi label="Vermögen (Aktiva)" wert={`${fmt(T.aktivaTotal)} €`} />
        <Kpi label="Verbindlichkeiten (Passiva)" wert={`${fmt(T.passivaTotal)} €`} />
        <Kpi
          label="Eigenkapitalquote"
          wert={`${T.ekQuote.toFixed(0)} %`}
          unter="schuldenfreier Anteil"
          farbe={T.ekQuote >= 20 ? TEAL_D : AMBER}
        />
      </Stack>

      <Grid container spacing={2} mb="18px">
        <Grid item xs={12} md={6}>
          <Karte sx={{ height: '100%' }}>
            <Typography
              fontSize={13.5}
              fontWeight={800}

              letterSpacing=".05em"
              color={TEAL_D}
              mb={1}
            >
              Aktiva (Vermögen)
            </Typography>
            {AKTIVA_DEFS.map(([label, k]) => (
              <Zeile key={k} label={label} wert={T.aktiva[k] || 0} />
            ))}
            <Stack direction="row" justifyContent="space-between" pt="9px">
              <Typography fontSize={14} fontWeight={800}>
                Summe Aktiva
              </Typography>
              <Typography fontSize={14} fontWeight={800} sx={monoSx}>
                {fmt(T.aktivaTotal)} €
              </Typography>
            </Stack>
          </Karte>
        </Grid>
        <Grid item xs={12} md={6}>
          <Karte sx={{ height: '100%' }}>
            <Typography
              fontSize={13.5}
              fontWeight={800}

              letterSpacing=".05em"
              color={AMBER}
              mb={1}
            >
              Passiva (Verbindlichkeiten)
            </Typography>
            {PASSIVA_DEFS.map(([label, k]) => (
              <Zeile key={k} label={label} wert={T.passiva[k] || 0} />
            ))}
            <Stack direction="row" justifyContent="space-between" pt="9px">
              <Typography fontSize={14} fontWeight={800}>
                Summe Passiva
              </Typography>
              <Typography fontSize={14} fontWeight={800} sx={monoSx}>
                {fmt(T.passivaTotal)} €
              </Typography>
            </Stack>
          </Karte>
        </Grid>
      </Grid>

      <Karte sx={{ mb: '18px' }}>
        <Typography
          fontSize={13.5}
          fontWeight={800}

          letterSpacing=".05em"
          color="text.secondary"
          mb="10px"
        >
          Cashflow (monatlich)
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap="26px">
          {[
            ['Einnahmen (Netto + Mieten)', T.einnahmen, null],
            ['davon Mieteinnahmen', T.mietSum, null],
            ['Schuldendienst', T.schuldendienst, null],
            ['Überschuss (vor Lebenshaltung)', T.ueberschuss, T.ueberschuss >= 0 ? TEAL_D : ORANGE]
          ].map(([label, wert, farbe]) => (
            <Box key={label}>
              <Typography fontSize={12.5} color="text.secondary">
                {label}
              </Typography>
              <Typography fontWeight={700} color={farbe ?? 'text.primary'} sx={monoSx}>
                {fmt(wert)} €
              </Typography>
            </Box>
          ))}
        </Stack>
      </Karte>

      {haushaltsKarten}
    </Box>
  );
}
