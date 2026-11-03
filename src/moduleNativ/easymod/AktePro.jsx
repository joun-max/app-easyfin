// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — PRO-Ansicht der Vorgangsakte.
//
// Gegenstück zur Klassik-Ansicht, Vorbild ist ProAkteNativ in EasyBaufi: alle
// Abschnitte untereinander auf EINER Seite statt hinter Reitern, links die
// Bereichsnavigation, rechts das klebende Seitenpanel. Wer die Akte einmal
// durchgehen will (Bankgespräch, Vollständigkeitsprüfung), scrollt hier durch;
// wer gezielt einen Block bearbeitet, bleibt in Klassik.
//
// GLEICHE DATENBASIS, GLEICHE SPEICHERPIPELINE wie Klassik — identischer
// Vorgang, kein Import, kein Sync. Beide Ansichten rendern denselben
// Feldkatalog (./akteFelder), deshalb können sie nicht auseinanderdriften.
//
// Was Pro zusätzlich zeigt: die Übersichtskarte oben (Bedarf, Haushalt,
// gemerkte Angebote, offene Pflichtangaben) — in Klassik verteilt sich das auf
// Seitenpanel und Angebotsreiter.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { schreibePfad } from '@/pro/nativ/feldWerkzeuge';

import KinderListe from './KinderListe';
import { AbschnittsListe, KlappAbschnitt } from './AkteBausteine';
import { FARBEN } from './konstanten';
import { formatMoney } from './formatierung';
import {
  ABSCHNITTE_HAUSHALT,
  ABSCHNITTE_OBJEKT,
  ABSCHNITTE_VORHABEN,
  abschnitteAntragsteller,
  at1RegelHinweis,
  bedarfDerAkte,
  haushaltsRechnungAkte,
  offeneAktenfelder,
  tauscheAntragsteller,
  vollstaendigkeitAkte
} from './akteFelder';

/** Die Bereiche der Pro-Ansicht — Reihenfolge = Erfassungsreihenfolge. */
const BEREICHE = [
  { id: 'at', label: 'Antragsteller', icon: 'tabler:users' },
  { id: 'kinder', label: 'Kinder', icon: 'tabler:baby-carriage' },
  { id: 'haushalt', label: 'Haushalt & Vermögen', icon: 'tabler:wallet' },
  { id: 'objekt', label: 'Objekt', icon: 'tabler:home' },
  { id: 'vorhaben', label: 'Vorhaben', icon: 'tabler:tools' },
  { id: 'notizen', label: 'Notizen', icon: 'tabler:notes' }
];

/**
 * @param {object}   p
 * @param {object}   p.daten     Akte (Case.workflowState.easymod)
 * @param {Function} p.onAendern (naechsteAkte) => void
 * @param {object[]} p.treffer   gerechnete Angebote (nur zur Anzeige)
 * @param {Function} [p.onZuAngeboten] springt in Klassik → Reiter Angebote
 */
export default function AktePro({ daten, onAendern, treffer, onZuAngeboten }) {
  const [bereich, setzeBereich] = React.useState('at');

  const aenderePfad = React.useCallback(
    (pfad, wert) => onAendern(schreibePfad(daten ?? {}, pfad, wert)),
    [daten, onAendern]
  );

  const zweiterAn = Boolean(daten?.zweiterAntragsteller);
  const at1Hinweis = React.useMemo(() => at1RegelHinweis(daten), [daten]);
  const grad = React.useMemo(() => vollstaendigkeitAkte(daten), [daten]);
  const offen = React.useMemo(() => offeneAktenfelder(daten), [daten]);
  const rechnung = React.useMemo(() => haushaltsRechnungAkte(daten), [daten]);
  const bedarf = React.useMemo(() => bedarfDerAkte(daten), [daten]);
  const gemerkt = Array.isArray(daten?.gemerkteAngebote) ? daten.gemerkteAngebote : [];

  const abschnitteAT = React.useMemo(
    () => [...abschnitteAntragsteller(1), ...(zweiterAn ? abschnitteAntragsteller(2) : [])],
    [zweiterAn]
  );

  const [kinderOffen, setzeKinderOffen] = React.useState(true);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: '190px minmax(0,1fr)',
          lg: '190px minmax(0,1fr) 300px'
        },
        gap: 2.5
      }}
    >
      {/* ── Bereichsnavigation ─────────────────────────────────────────────── */}
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <Box sx={{ position: 'sticky', top: 70 }}>
          <Stack gap={0.25}>
            {BEREICHE.map((b) => (
              <Stack
                key={b.id}
                direction="row"
                alignItems="center"
                gap={1}
                onClick={() => setzeBereich(b.id)}
                sx={{
                  px: 1.25,
                  py: 1,
                  borderRadius: 0.5,
                  cursor: 'pointer',
                  userSelect: 'none',
                  fontSize: 14,
                  fontWeight: bereich === b.id ? 700 : 500,
                  color: bereich === b.id ? '#fff' : FARBEN.text,
                  backgroundColor: bereich === b.id ? FARBEN.primaer : 'transparent',
                  '&:hover': {
                    backgroundColor: bereich === b.id ? FARBEN.primaer : 'var(--ef-flaeche)'
                  }
                }}
              >
                <Icon icon={b.icon} width={17} />
                <Box component="span">{b.label}</Box>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Box>

      {/* ── Inhalt ─────────────────────────────────────────────────────────── */}
      <Box sx={{ minWidth: 0 }}>
        {/* Übersichtskarte — was die Akte gerade sagt, ohne Scrollen. */}
        <Paper variant="outlined" sx={{ p: 1.75, mb: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={{ xs: 1.5, sm: 4 }} flexWrap="wrap">
            {[
              ['Darlehensbedarf', formatMoney(bedarf.bedarf), true],
              ['Frei verfügbar mtl.', formatMoney(rechnung.frei), rechnung.frei >= 0],
              ['Angebote gerechnet', String((treffer ?? []).length), true],
              ['Gemerkt', String(gemerkt.length), true]
            ].map(([k, v, gut]) => (
              <Box key={k} sx={{ minWidth: 130 }}>
                <Typography fontSize={12} fontWeight={800} color={FARBEN.gedaempft}>
                  {String(k).toUpperCase()}
                </Typography>
                <Typography
                  fontSize={17}
                  fontWeight={700}
                  color={gut ? FARBEN.primaer : '#c62828'}
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {v}
                </Typography>
              </Box>
            ))}
            <Box flex={1} />
            {onZuAngeboten ? (
              <Button
                size="small"
                variant="contained"
                onClick={onZuAngeboten}
                startIcon={<Icon icon="tabler:calculator" width={16} />}
                sx={{ textTransform: 'none', alignSelf: 'center', whiteSpace: 'nowrap' }}
              >
                Zur Angebotsrechnung
              </Button>
            ) : null}
          </Stack>
        </Paper>

        {bereich === 'at' ? (
          <Box>
            {at1Hinweis ? (
              <Alert
                severity="warning"
                sx={{ mb: 2, fontSize: '.8rem' }}
                action={
                  <Button
                    size="small"
                    onClick={() => onAendern(tauscheAntragsteller(daten))}
                    sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
                  >
                    Tauschen
                  </Button>
                }
              >
                {at1Hinweis}
              </Alert>
            ) : null}
            <Stack direction="row" justifyContent="flex-end" mb={1.5}>
              <Button
                size="small"
                variant={zweiterAn ? 'outlined' : 'contained'}
                startIcon={
                  <Icon icon={zweiterAn ? 'tabler:user-minus' : 'tabler:user-plus'} width={15} />
                }
                onClick={() => onAendern({ ...daten, zweiterAntragsteller: !zweiterAn })}
                sx={{ textTransform: 'none', fontSize: 13.5 }}
              >
                {zweiterAn ? 'Zweiten Antragsteller entfernen' : 'Zweiten Antragsteller erfassen'}
              </Button>
            </Stack>
            <AbschnittsListe
              abschnitte={abschnitteAT}
              daten={daten}
              onAendern={aenderePfad}
              standardOffen={5}
            />
          </Box>
        ) : null}

        {bereich === 'kinder' ? (
          <KlappAbschnitt
            icon="tabler:baby-carriage"
            titel="Kinder"
            chip={String(Array.isArray(daten?.kinder) ? daten.kinder.length : 0)}
            offen={kinderOffen}
            onToggle={() => setzeKinderOffen((o) => !o)}
          >
            <KinderListe
              kinder={daten?.kinder}
              onAendern={(liste) => onAendern({ ...daten, kinder: liste })}
            />
          </KlappAbschnitt>
        ) : null}

        {bereich === 'haushalt' ? (
          <AbschnittsListe
            abschnitte={ABSCHNITTE_HAUSHALT}
            daten={daten}
            onAendern={aenderePfad}
            standardOffen={6}
          />
        ) : null}

        {bereich === 'objekt' ? (
          <AbschnittsListe
            abschnitte={ABSCHNITTE_OBJEKT}
            daten={daten}
            onAendern={aenderePfad}
            standardOffen={1}
          />
        ) : null}

        {bereich === 'vorhaben' ? (
          <AbschnittsListe
            abschnitte={ABSCHNITTE_VORHABEN}
            daten={daten}
            onAendern={aenderePfad}
            standardOffen={1}
          />
        ) : null}

        {bereich === 'notizen' ? (
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography fontSize={14} fontWeight={700} mb={1.25}>
              Notizen zum Vorgang
            </Typography>
            <TextField
              fullWidth
              multiline
              minRows={8}
              size="small"
              placeholder="Gesprächsnotizen, Absprachen mit dem Institut, offene Punkte…"
              value={daten?.notizen ?? ''}
              onChange={(e) => onAendern({ ...daten, notizen: e.target.value })}
            />
            <Typography fontSize={12.5} color={FARBEN.gedaempft} mt={1} lineHeight={1.5}>
              Interne Notiz — sie wandert nicht in Kundenunterlagen und nicht in die Anfrage an das
              Institut.
            </Typography>
          </Paper>
        ) : null}
      </Box>

      {/* ── Seitenpanel ────────────────────────────────────────────────────── */}
      <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
        <Box sx={{ position: 'sticky', top: 70 }}>
          <Paper variant="outlined" sx={{ p: 1.75, mb: 1.5 }}>
            <Typography fontSize={14} fontWeight={700} mb={0.75}>
              Vollständigkeit
            </Typography>
            <LinearProgress
              variant="determinate"
              value={grad}
              sx={{ height: 8, borderRadius: 4, mb: 0.75 }}
            />
            <Typography fontSize={13.5} color={FARBEN.gedaempft}>
              {`${grad} % der Pflichtangaben erfasst`}
            </Typography>
            {offen.length > 0 ? (
              <Typography fontSize={12.5} color="#e65100" mt={0.75} lineHeight={1.45}>
                {`Offen: ${offen.join(', ')}`}
              </Typography>
            ) : null}
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.75 }}>
            <Typography fontSize={14} fontWeight={700} mb={1}>
              Haushalt
            </Typography>
            <Stack gap={0.5}>
              {[
                ['Antragsteller 1', formatMoney(rechnung.at1)],
                ...(zweiterAn ? [['Antragsteller 2', formatMoney(rechnung.at2)]] : []),
                ['Einnahmen gesamt', formatMoney(rechnung.einnahmen)],
                ['Ausgaben gesamt', formatMoney(rechnung.ausgaben)]
              ].map(([k, v]) => (
                <Stack key={k} direction="row" justifyContent="space-between" gap={1}>
                  <Typography fontSize={14} color={FARBEN.gedaempft}>
                    {k}
                  </Typography>
                  <Typography fontSize={14} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {v}
                  </Typography>
                </Stack>
              ))}
              <Stack
                direction="row"
                justifyContent="space-between"
                gap={1}
                sx={{ borderTop: `1px solid ${FARBEN.rahmen}`, mt: 0.5, pt: 0.5 }}
              >
                <Typography fontSize={14} fontWeight={700}>
                  Frei verfügbar
                </Typography>
                <Typography
                  fontSize={14}
                  fontWeight={700}
                  color={rechnung.frei < 0 ? '#c62828' : FARBEN.primaer}
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatMoney(rechnung.frei)}
                </Typography>
              </Stack>
            </Stack>
            <Typography fontSize={12.5} color={FARBEN.gedaempft} mt={1.25} lineHeight={1.45}>
              Beratungsgröße ohne Haushaltspauschale — ersetzt keine Kapitaldienstprüfung.
            </Typography>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
