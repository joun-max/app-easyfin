// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — KLASSIK-Ansicht der Vorgangsakte.
//
// Auftrag Martin 25.08.2026:
//   „beratung und Blankodarlehen in die klassik ansicht überführen"
//   „quasi die klassikselbstauskunft der easybaufi übernehmen, aber die
//    angebotsrechnung ist das Kundenwidget"
//
// Bauform = EasyBaufi-Klassik (src/pages/easybaufi/[id]/index.jsx): eine
// Reiterleiste über der Erfassung, rechts ein klebendes Seitenpanel mit der
// Vollständigkeit. Die Reiter sind aufs Modernisierungsgeschäft geschnitten:
//
//   Antragsteller  — AT1/AT2, Kinder, Haushalt, Vermögen, Verbindlichkeiten,
//                    Bankverbindung  (= die Klassik-Selbstauskunft)
//   Immobilie      — Objektdaten des zu modernisierenden Objekts
//   Vorhaben       — Maßnahmen, Eigenleistung, Förderung, Nachweis
//   Angebote       — DAS KUNDENWIDGET (siehe ./AkteAngebote)
//   Blankodarlehen — Verfügbarkeit & Einreichungsweg (./BlankoPane)
//
// Die letzten beiden Reiter sind die aus dem Modulkopf hierher überführte
// Beratung. Auf Modulebene stehen sie nur noch als fallose Schnellberatung
// (Deep-Links ?mode=widget|blanko) — gearbeitet wird am Vorgang.
//
// Alle Felder kommen aus ./akteFelder; geschrieben wird über schreibePfad auf
// die Akte, gespeichert wird entprellt in VorgangDetail.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { schreibePfad } from '@/pro/nativ/feldWerkzeuge';

import AkteAngebote from './AkteAngebote';
import BlankoPane from './BlankoPane';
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
  einkommenAntragsteller,
  haushaltsRechnungAkte,
  offeneAktenfelder,
  tauscheAntragsteller,
  vollstaendigkeitAkte
} from './akteFelder';

const REITER = [
  { key: 'antragsteller', label: 'Antragsteller', icon: 'carbon:user' },
  { key: 'immobilie', label: 'Immobilie', icon: 'carbon:home' },
  { key: 'vorhaben', label: 'Vorhaben', icon: 'mdi:home-clock-outline' },
  { key: 'angebote', label: 'Angebote', icon: 'tabler:calculator' },
  { key: 'blanko', label: 'Blankodarlehen', icon: 'tabler:building-bank' }
];

/** Seitenpanel rechts — Vollständigkeit + Haushalt, wie die Klassik-Kachel. */
function SeitenPanel({ daten }) {
  const grad = React.useMemo(() => vollstaendigkeitAkte(daten), [daten]);
  const offen = React.useMemo(() => offeneAktenfelder(daten), [daten]);
  const rechnung = React.useMemo(() => haushaltsRechnungAkte(daten), [daten]);
  const bedarf = React.useMemo(() => bedarfDerAkte(daten), [daten]);

  return (
    <Box sx={{ position: { lg: 'sticky' }, top: { lg: 70 }, minWidth: 0 }}>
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

      <Paper variant="outlined" sx={{ p: 1.75, mb: 1.5 }}>
        <Typography fontSize={14} fontWeight={700} mb={1}>
          Auf einen Blick
        </Typography>
        <Stack gap={0.5}>
          {[
            ['Darlehensbedarf', formatMoney(bedarf.bedarf)],
            ['Einnahmen mtl.', formatMoney(rechnung.einnahmen)],
            ['Ausgaben mtl.', formatMoney(rechnung.ausgaben)],
            ['Frei verfügbar', formatMoney(rechnung.frei)]
          ].map(([k, v], i) => (
            <Stack key={k} direction="row" justifyContent="space-between" gap={1}>
              <Typography fontSize={14} color={FARBEN.gedaempft}>
                {k}
              </Typography>
              <Typography
                fontSize={14}
                fontWeight={i === 0 || i === 3 ? 700 : 500}
                color={i === 3 && rechnung.frei < 0 ? '#c62828' : FARBEN.text}
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {v}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Paper>
    </Box>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.daten     Akte (Case.workflowState.easymod)
 * @param {Function} p.onAendern (naechsteAkte) => void
 * @param {object[]} p.tarife
 * @param {object[]} p.treffer   gerechnete Angebote
 * @param {object[]} p.blankoProdukte
 */
export default function AkteKlassik({
  daten,
  onAendern,
  tarife,
  treffer,
  onPraesentieren,
  blankoProdukte,
  wegWahl,
  onWeg,
  onAnfrage
}) {
  const [reiter, setzeReiter] = React.useState('antragsteller');

  // FeldKatalog meldet (pfad, wert); schreibePfad legt Zwischenebenen an.
  const aenderePfad = React.useCallback(
    (pfad, wert) => onAendern(schreibePfad(daten ?? {}, pfad, wert)),
    [daten, onAendern]
  );

  const zweiterAn = Boolean(daten?.zweiterAntragsteller);
  const at1Hinweis = React.useMemo(() => at1RegelHinweis(daten), [daten]);

  const abschnitteAT = React.useMemo(
    () => [...abschnitteAntragsteller(1), ...(zweiterAn ? abschnitteAntragsteller(2) : [])],
    [zweiterAn]
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(0,1fr) 300px' },
        gap: 2.5
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Tabs
          value={reiter}
          onChange={(_e, v) => setzeReiter(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: `1px solid ${FARBEN.rahmen}`, mb: 2, minHeight: 42 }}
        >
          {REITER.map((r) => (
            <Tab
              key={r.key}
              value={r.key}
              label={r.label}
              icon={<Icon icon={r.icon} width={16} />}
              iconPosition="start"
              sx={{ textTransform: 'none', fontSize: 14, fontWeight: 600, minHeight: 42 }}
            />
          ))}
        </Tabs>

        {/* ── Antragsteller = die Klassik-Selbstauskunft ──────────────────── */}
        {reiter === 'antragsteller' ? (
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

            <Stack direction="row" alignItems="center" gap={1.5} mb={2} flexWrap="wrap">
              <Typography fontSize={14} color={FARBEN.gedaempft}>
                {`Antragsteller 1: ${formatMoney(einkommenAntragsteller(daten?.antragsteller?.at1))} mtl.`}
                {zweiterAn
                  ? ` · Antragsteller 2: ${formatMoney(einkommenAntragsteller(daten?.antragsteller?.at2))} mtl.`
                  : ''}
              </Typography>
              <Box flex={1} />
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
              standardOffen={2}
            />

            <KlappAbschnittKinder daten={daten} onAendern={onAendern} />

            <AbschnittsListe
              abschnitte={ABSCHNITTE_HAUSHALT}
              daten={daten}
              onAendern={aenderePfad}
              standardOffen={0}
            />
          </Box>
        ) : null}

        {/* ── Immobilie ──────────────────────────────────────────────────── */}
        {reiter === 'immobilie' ? (
          <Box>
            <Alert severity="info" sx={{ mb: 2, fontSize: '.8rem' }}>
              Ein Modernisierungsdarlehen ist blanko — Beleihungsauslauf, Grundschuld, Notar und
              Wertermittlung entfallen. Die Objektdaten dienen der Beratung und der Förderprüfung.
            </Alert>
            <AbschnittsListe
              abschnitte={ABSCHNITTE_OBJEKT}
              daten={daten}
              onAendern={aenderePfad}
              standardOffen={1}
            />
          </Box>
        ) : null}

        {/* ── Vorhaben ───────────────────────────────────────────────────── */}
        {reiter === 'vorhaben' ? (
          <Box>
            <AbschnittsListe
              abschnitte={ABSCHNITTE_VORHABEN}
              daten={daten}
              onAendern={aenderePfad}
              standardOffen={1}
            />
            <Paper variant="outlined" sx={{ p: 1.75 }}>
              <Typography fontSize={14} fontWeight={700} mb={1}>
                Darlehensbedarf
              </Typography>
              <BedarfsHerleitung daten={daten} />
              <Typography fontSize={12.5} color={FARBEN.gedaempft} mt={1.25} lineHeight={1.5}>
                Der Bedarf ist abgeleitet und kein Eingabefeld — er geht so in die Angebotsrechnung
                und in die Kundenpräsentation.
              </Typography>
            </Paper>
          </Box>
        ) : null}

        {/* ── Angebote = Kundenwidget ────────────────────────────────────── */}
        {reiter === 'angebote' ? (
          <AkteAngebote
            daten={daten}
            onAendern={onAendern}
            tarife={tarife}
            treffer={treffer}
            onPraesentieren={onPraesentieren}
          />
        ) : null}

        {/* ── Blankodarlehen ─────────────────────────────────────────────── */}
        {reiter === 'blanko' ? (
          <BlankoPane
            produkte={blankoProdukte}
            wegWahl={wegWahl}
            onWeg={onWeg}
            onAnfrage={onAnfrage}
          />
        ) : null}
      </Box>

      {/* Seitenpanel nur ab lg, wie in der Klassik-Akte. */}
      <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
        <SeitenPanel daten={daten} />
      </Box>
    </Box>
  );
}

/** Kinder als eigener Klappabschnitt (eigene Liste statt Feldkatalog). */
function KlappAbschnittKinder({ daten, onAendern }) {
  const [offen, setzeOffen] = React.useState(false);
  const anzahl = Array.isArray(daten?.kinder) ? daten.kinder.length : 0;

  return (
    <KlappAbschnitt
      icon="tabler:baby-carriage"
      titel="Kinder"
      chip={anzahl ? `${anzahl}` : '0'}
      offen={offen}
      onToggle={() => setzeOffen((o) => !o)}
    >
      <KinderListe
        kinder={daten?.kinder}
        onAendern={(liste) => onAendern({ ...daten, kinder: liste })}
      />
    </KlappAbschnitt>
  );
}

/** Herleitung Maßnahmenkosten → Bedarf (dieselbe Rechnung wie im Widget). */
function BedarfsHerleitung({ daten }) {
  const b = bedarfDerAkte(daten);
  const zeilen = [
    ['Maßnahmenkosten', b.kosten, false],
    ['Eigenleistung (anrechenbar)', b.eigenleistungAnrechenbar, true],
    ['Förderzuschuss', b.zuschuss, true]
  ];

  return (
    <Box>
      {zeilen.map(([label, wert, abzug]) => (
        <Stack key={label} direction="row" justifyContent="space-between" gap={1}>
          <Typography fontSize={14} color={FARBEN.gedaempft}>
            {label}
          </Typography>
          <Typography fontSize={14} sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {abzug ? `− ${formatMoney(wert)}` : formatMoney(wert)}
          </Typography>
        </Stack>
      ))}
      {b.eigenleistungGekuerzt > 0 ? (
        <Typography fontSize={12.5} color="#e65100" mt={0.5} lineHeight={1.45}>
          {`${formatMoney(b.eigenleistungGekuerzt)} der erklärten Eigenleistung sind tariflich nicht anrechenbar.`}
        </Typography>
      ) : null}
      <Stack
        direction="row"
        justifyContent="space-between"
        gap={1}
        sx={{ borderTop: `1px solid ${FARBEN.rahmen}`, mt: 0.75, pt: 0.75 }}
      >
        <Typography fontSize={14} fontWeight={700}>
          Darlehensbedarf
        </Typography>
        <Typography
          fontSize={15}
          fontWeight={700}
          color={FARBEN.primaer}
          sx={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {formatMoney(b.bedarf)}
        </Typography>
      </Stack>
    </Box>
  );
}
