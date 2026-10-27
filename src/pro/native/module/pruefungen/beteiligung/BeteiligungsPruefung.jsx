// ─────────────────────────────────────────────────────────────────────────────
// Akkordeon „👥 Beteiligungsstruktur & Finanzierungsempfehlung" im Prüfungen-Tab.
//
// Auftrag Martin (verbatim): „hier muss geprüft werden zu wie viel % ein
// Selbständiger GEsellschafter an der GmbH beteiligt ist, ggf. ergeht das auch
// schon aus dem Register hervor. Beteiligungsstruktur muss dargestellt werden,
// mit empfehlung für die Finanzierung unter prüfung."
//
// Aufrufer: src/pro/nativ/module/pruefungen/PruefungenTab.jsx
//
// Arbeitsteilung: ERFASST wird im Selbstständigen-Block der Antragstellerspalte
// (module/antragsteller-basis/SelbstaendigZusatz.jsx → BeteiligungsBlock),
// BEWERTET wird hier. Beide lesen dieselben Pfade:
//   proAnalyse.antragsteller.at<n>.selbstaendig.beteiligungen[]
//   proAnalyse.antragsteller.at<n>.selbstaendig.beteiligungAtProzent
//   proAnalyse.antragsteller.at<n>.selbstaendig.geschaeftsfuehrer
// Die Regeln selbst stehen in ./beteiligungRegeln.js (rein, getestet über
// npm run test:beteiligung).
//
// NICHT zu verwechseln mit module/haushalte-beteiligte/FirmenBeteiligungen.jsx:
// dort wird der WERT einer Beteiligung für die Vermögensbilanz ermittelt
// (Gesamtwert × Anteil), hier die BONITÄTSWIRKUNG der Quote.
//
// Alle angezeigten Texte kommen aus beteiligungRegeln.js — jur. Freigabe offen.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../../feldWerkzeuge';
import { FARBEN } from '../rechtstexte';
import {
  ALLE_SLOTS,
  atAnzeigeName,
  atNachname,
  atVorname,
  proBasis
} from '../../antragsteller-basis/atSlots';
import {
  BETEILIGUNG_STUFEN,
  STUFEN_REIHENFOLGE,
  beteiligungsEmpfehlung,
  nameTrifft,
  quotenBilanz,
  zuZahl
} from './beteiligungRegeln';

/** Fachliche Ampel → Hexwerte des Prüfungen-Bereichs. */
const AMPEL_FARBEN = {
  rot: { bg: FARBEN.rotBg, brd: FARBEN.rotBrd, col: FARBEN.rot, icon: 'tabler:alert-triangle' },
  gelb: { bg: FARBEN.gelbBg, brd: FARBEN.gelbBrd, col: FARBEN.gelb, icon: 'tabler:alert-circle' },
  gruen: { bg: FARBEN.gruenBg, brd: FARBEN.gruenBrd, col: FARBEN.gruenD, icon: 'tabler:check' },
  grau: { bg: FARBEN.g50, brd: FARBEN.border, col: FARBEN.g500, icon: 'tabler:help-circle' }
};

const prozent = (v) =>
  v === null || v === undefined ? '—' : `${Number(v).toFixed(2).replace('.', ',')} %`;

/** Balkenzeile eines Gesellschafters. */
function StrukturZeile({ eintrag, istAt }) {
  const q = zuZahl(eintrag?.quoteProzent);
  const breite = q === null ? 0 : Math.max(0, Math.min(100, q));

  return (
    <Box mb={0.5}>
      <Stack direction="row" alignItems="center" gap={1} mb={0.25}>
        <Typography
          fontSize={12.5}
          fontWeight={istAt ? 800 : 600}
          color={istAt ? FARBEN.blauD : 'text.primary'}
        >
          {eintrag?.name || '(ohne Namen)'}
        </Typography>
        {istAt ? (
          <Chip
            size="small"
            label="Antragsteller"
            sx={{
              height: 17,
              fontSize: 12,
              fontWeight: 700,
              bgcolor: 'var(--ef-ton-blau)',
              color: FARBEN.blauD
            }}
          />
        ) : null}
        {eintrag?.rolle ? (
          <Typography fontSize={12} color={FARBEN.g500}>
            {eintrag.rolle}
          </Typography>
        ) : null}
        <Box flex={1} />
        <Typography fontSize={12.5} fontWeight={700} color={q === null ? FARBEN.g400 : FARBEN.g700}>
          {prozent(q)}
        </Typography>
      </Stack>
      <Box height={7} borderRadius="4px" bgcolor={FARBEN.g100} overflow="hidden">
        <Box
          height="100%"
          width={`${breite}%`}
          bgcolor={istAt ? FARBEN.blau : 'rgba(1,119,179,.35)'}
          sx={{ transition: 'width .2s' }}
        />
      </Box>
    </Box>
  );
}

/** Karte eines Antragstellers mit Beteiligung. */
function AtKarte({ daten, slot }) {
  const proPfad = proBasis(slot);
  const s = liesPfad(daten, `${proPfad}.selbstaendig`) ?? {};
  const liste = Array.isArray(s.beteiligungen) ? s.beteiligungen : [];
  const quoteAt = s.beteiligungAtProzent;

  const bewertung = beteiligungsEmpfehlung({
    quoteProzent: quoteAt,
    geschaeftsfuehrer: s.geschaeftsfuehrer,
    rechtsform: s.rechtsform
  });
  const bilanz = quotenBilanz(liste);
  const ampel = AMPEL_FARBEN[bewertung.ampel] ?? AMPEL_FARBEN.grau;
  const name = atAnzeigeName(daten, slot);
  const quoteZahl = zuZahl(quoteAt);

  // Welche Zeile ist der Antragsteller? Über den NAMEN, nicht über die Quote:
  // bei gleichen Anteilen (z. B. drei Gesellschafter mit je 33,33 %) hätte ein
  // Wertvergleich die falsche Person als Antragsteller markiert.
  const person = {
    vorname: atVorname(daten, slot),
    nachname: atNachname(daten, slot)
  };
  const istAtZeile = (eintrag) => nameTrifft(eintrag?.name, person).trifft;

  return (
    <Box mb={2} border={`1px solid ${FARBEN.border}`} borderRadius={1} bgcolor="var(--ef-karte)" p={1.75}>
      <Stack direction="row" alignItems="center" gap={1} mb={1.25} flexWrap="wrap">
        <Typography fontSize={14} fontWeight={800}>
          AT{slot} · {name}
        </Typography>
        {s.firma ? (
          <Typography fontSize={12.5} color={FARBEN.g600}>
            {s.firma}
            {s.hrNummer ? ` · ${s.hrNummer}` : ''}
          </Typography>
        ) : null}
        <Box flex={1} />
        <Chip
          size="small"
          icon={<Icon icon={ampel.icon} width={14} />}
          label={`${prozent(quoteZahl)} · ${bewertung.kurz}`}
          sx={{
            fontSize: 12.5,
            fontWeight: 700,
            bgcolor: ampel.bg,
            color: ampel.col,
            border: `1px solid ${ampel.brd}`,
            '& .MuiChip-icon': { color: ampel.col }
          }}
        />
      </Stack>

      <Grid container spacing={2}>
        {/* Struktur */}
        <Grid item xs={12} md={6}>
          <Typography fontSize={12} fontWeight={700} color={FARBEN.g500} mb={0.75}>
            BETEILIGUNGSSTRUKTUR
          </Typography>
          {liste.length ? (
            <>
              {liste.map((e, i) => (
                <StrukturZeile key={e?.id ?? i} eintrag={e} istAt={istAtZeile(e)} />
              ))}
              <Typography
                fontSize={12}
                color={bilanz.hinweis ? FARBEN.gelb : FARBEN.gruenD}
                mt={0.5}
              >
                {bilanz.hinweis || `✓ Summe ${prozent(bilanz.summe)}`}
              </Typography>
            </>
          ) : (
            <Typography fontSize={12.5} color={FARBEN.g500}>
              Keine Gesellschafterliste erfasst — im Reiter „Antragsteller&ldquo; über „Register
              abgleichen&ldquo; übernehmen oder manuell eintragen.
            </Typography>
          )}
        </Grid>

        {/* Einordnung + Empfehlung */}
        <Grid item xs={12} md={6}>
          <Typography fontSize={12} fontWeight={700} color={FARBEN.g500} mb={0.75}>
            EINORDNUNG &amp; EMPFEHLUNG
          </Typography>
          <Box
            p={1.25}
            mb={1}
            borderRadius="5px"
            bgcolor={ampel.bg}
            border={`1px solid ${ampel.brd}`}
          >
            <Typography fontSize={13.5} fontWeight={800} color={ampel.col} mb={0.5}>
              {bewertung.label}
            </Typography>
            <Typography fontSize={12.5} color={FARBEN.g700}>
              {bewertung.einordnung}
            </Typography>
          </Box>
          <Typography fontSize={12.5} color={FARBEN.g700} mb={0.75}>
            <strong>Empfehlung:</strong> {bewertung.empfehlung}
          </Typography>
          {bewertung.hinweise.map((h, i) => (
            <Typography key={i} fontSize={12.5} color={FARBEN.gelb} mb={0.4}>
              • {h}
            </Typography>
          ))}
        </Grid>

        {/* Unterlagen */}
        <Grid item xs={12}>
          <Typography fontSize={12} fontWeight={700} color={FARBEN.g500} mb={0.5}>
            BENÖTIGTE UNTERLAGEN ({bewertung.unterlagen.length})
          </Typography>
          <Grid container spacing={0.5}>
            {bewertung.unterlagen.map((u) => (
              <Grid item xs={12} sm={6} key={u}>
                <Stack direction="row" alignItems="flex-start" gap={0.75}>
                  <Box component="span" display="inline-flex" color={FARBEN.g400} mt="2px">
                    <Icon icon="tabler:file-text" width={13} />
                  </Box>
                  <Typography fontSize={12.5} color={FARBEN.g700}>
                    {u}
                  </Typography>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}

export default function BeteiligungsPruefung({ daten }) {
  // Relevant ist jeder Antragsteller, für den überhaupt eine Beteiligung
  // erfasst oder eine Quote gesetzt ist — unabhängig davon, welche AT-Slots
  // gerade sichtbar sind.
  const slots = ALLE_SLOTS.filter((slot) => {
    const s = liesPfad(daten, `${proBasis(slot)}.selbstaendig`) ?? {};
    const liste = Array.isArray(s.beteiligungen) ? s.beteiligungen : [];

    return (
      liste.length > 0 ||
      zuZahl(s.beteiligungAtProzent) !== null ||
      s.geschaeftsfuehrer === true ||
      !!s.hrNummer
    );
  });

  return (
    <Box>
      {/* Legende der Stufen — macht die Grenzwerte sichtbar, ohne sie zu
          verstecken. */}
      <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1.5}>
        {STUFEN_REIHENFOLGE.map((k) => {
          const st = BETEILIGUNG_STUFEN[k];
          const f = AMPEL_FARBEN[st.ampel] ?? AMPEL_FARBEN.grau;

          return (
            <Chip
              key={k}
              size="small"
              label={st.kurz}
              sx={{
                fontSize: 12,
                fontWeight: 700,
                bgcolor: f.bg,
                color: f.col,
                border: `1px solid ${f.brd}`
              }}
            />
          );
        })}
      </Stack>

      {slots.length === 0 ? (
        <Typography fontSize={13.5} color="text.secondary">
          Noch keine Beteiligung erfasst. Im Reiter „Antragsteller&ldquo; beim Selbstständigen-Block
          „Register abgleichen&ldquo; ausführen — die Gesellschafterliste wird übernommen, soweit
          das Handelsregister sie führt (GmbH/UG). Bei Personengesellschaften und AG weist das
          Register keine Quote aus; sie ist dann aus dem Gesellschaftsvertrag zu erfassen.
        </Typography>
      ) : (
        slots.map((slot) => <AtKarte key={slot} daten={daten} slot={slot} />)
      )}

      <Typography fontSize={12} color={FARBEN.g500} mt={0.5}>
        Arbeitshilfe für den Vermittler auf Basis der erfassten Angaben — keine Rechtsberatung und
        keine Kreditentscheidung. Die Annahmerichtlinie des Zielhauses geht vor. Juristische
        Freigabe der Texte steht aus.
      </Typography>
    </Box>
  );
}
