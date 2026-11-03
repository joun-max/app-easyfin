// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Reiter „Selbstauskunft".
//
// Auftrag Martin 06.08.2026: „in easymod fehlt noch die selbstauskunft wie in
// easybaufi pro, bitte sie hier neben blankodarlehen".
//
// Formsprache 1:1 aus den Pro-Nativ-Modulen — und zwar mit denselben
// Bausteinen, nicht mit Nachbauten:
//   · FeldKatalog (src/pro/nativ/FeldKatalog) rendert die Feldliste,
//   · InfoTip hängt über `feld.tipp` automatisch am Label,
//   · schreibePfad/liesPfad (src/pro/nativ/feldWerkzeuge) schreiben verschachtelt,
//   · aufklappbare Abschnitte mit Chevron LINKS wie in ProAkteNativ.
//
// Der Feldkatalog und die Haushaltsrechnung stehen in ./selbstauskunft — dort
// auch die Begründung, warum EasyMod eine eigene Maske hat statt
// AntragstellerBasis wiederzuverwenden.
//
// Die Haushaltsrechnung wird gegen die RATEN DER GEFUNDENEN ANGEBOTE gehalten:
// erst damit beantwortet die Selbstauskunft die Frage, die in der Beratung
// wirklich gestellt wird — trägt der Kunde das, was das Kundenwidget anzeigt.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import FeldKatalog from '@/pro/nativ/FeldKatalog';
import { schreibePfad } from '@/pro/nativ/feldWerkzeuge';

import { FARBEN } from './konstanten';
import { formatMoney } from './formatierung';
import {
  ABSCHNITTE,
  haushaltsRechnung,
  offenePflichtfelder,
  rateGedeckt,
  vollstaendigkeit
} from './selbstauskunft';

/** Aufklappbarer Abschnitt — Bauform wie in ProAkteNativ (Chevron links). */
function KlappAbschnitt({ icon, titel, offen, onToggle, children }) {
  return (
    <Box mb={2}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        borderRadius={0.5}
        color="#fff"
        p={1.5}
        onClick={onToggle}
        sx={{ backgroundColor: FARBEN.primaer, cursor: 'pointer', userSelect: 'none' }}
      >
        <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={18} />
        <Icon icon={icon} width={20} />
        <Typography color="inherit" fontWeight={600} fontSize={14} flex={1}>
          {titel}
        </Typography>
      </Stack>
      <Collapse in={offen}>
        <Paper variant="outlined" sx={{ p: 2, borderTop: 'none', borderRadius: '0 0 4px 4px' }}>
          {children}
        </Paper>
      </Collapse>
    </Box>
  );
}

/** Eine Zeile der Haushaltsrechnung. */
function RechnungsZeile({ label, wert, abzug, stark }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={1}>
      <Typography
        fontSize={14}
        color={stark ? FARBEN.text : '#616161'}
        fontWeight={stark ? 700 : 400}
      >
        {label}
      </Typography>
      <Typography
        fontSize={stark ? 15 : 13}
        fontWeight={stark ? 700 : 500}
        color={stark ? (wert < 0 ? '#c62828' : FARBEN.primaer) : FARBEN.text}
        sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        {abzug ? `− ${formatMoney(Math.abs(wert))}` : formatMoney(wert)}
      </Typography>
    </Stack>
  );
}

/**
 * @param {object} p
 * @param {object}   p.daten      Selbstauskunft (verschachtelt, siehe ./selbstauskunft)
 * @param {Function} p.onAendern  (neueDaten) => void
 * @param {object[]} [p.angebote] gerechnete Angebote aus dem Kundenwidget
 */
export default function SelbstauskunftPane({ daten, onAendern, angebote = [] }) {
  const [klapp, setzeKlapp] = React.useState(() =>
    // Person und Anschrift offen, der Rest zugeklappt — die Maske ist lang,
    // und die Beratung arbeitet sie von oben nach unten ab.
    Object.fromEntries(ABSCHNITTE.map((a, i) => [a.id, i < 2]))
  );
  const umschalten = (id) => setzeKlapp((k) => ({ ...k, [id]: !k[id] }));

  // FeldKatalog meldet (pfad, wert); schreibePfad legt die Zwischenebenen an.
  const aendere = React.useCallback(
    (pfad, wert) => onAendern(schreibePfad(daten ?? {}, pfad, wert)),
    [daten, onAendern]
  );

  const rechnung = React.useMemo(() => haushaltsRechnung(daten), [daten]);
  const grad = React.useMemo(() => vollstaendigkeit(daten), [daten]);
  const offen = React.useMemo(() => offenePflichtfelder(daten), [daten]);

  // Günstigste Rate der gefundenen Angebote — daran misst sich der Überschuss.
  const guenstigsteRate = React.useMemo(() => {
    const raten = (angebote || []).map((a) => Number(a.monthlyPayment)).filter((r) => r > 0);

    return raten.length ? Math.min(...raten) : 0;
  }, [angebote]);
  const deckung = React.useMemo(
    () => rateGedeckt(daten, guenstigsteRate),
    [daten, guenstigsteRate]
  );

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' }, gap: 2 }}>
      {/* ── LINKS: Maske ───────────────────────────────────────────────── */}
      <Box sx={{ minWidth: 0 }}>
        {ABSCHNITTE.map((abschnitt) => (
          <KlappAbschnitt
            key={abschnitt.id}
            icon={abschnitt.icon}
            titel={abschnitt.titel}
            offen={Boolean(klapp[abschnitt.id])}
            onToggle={() => umschalten(abschnitt.id)}
          >
            <FeldKatalog felder={abschnitt.felder} daten={daten ?? {}} onAenderung={aendere} />
          </KlappAbschnitt>
        ))}
      </Box>

      {/* ── RECHTS: Auswertung ─────────────────────────────────────────── */}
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
          {offen.length > 0 && (
            <Typography fontSize={12.5} color="#e65100" mt={0.75} lineHeight={1.45}>
              {`Offen: ${offen.join(', ')}`}
            </Typography>
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: 1.75, mb: 1.5 }}>
          <Typography fontSize={14} fontWeight={700} mb={1}>
            Haushaltsrechnung
          </Typography>
          <RechnungsZeile label="Einnahmen mtl." wert={rechnung.einnahmen} />
          <RechnungsZeile label="Ausgaben mtl." wert={rechnung.ausgaben} abzug />
          <Box sx={{ borderTop: `1px solid ${FARBEN.rahmen}`, mt: 0.75, pt: 0.75 }}>
            <RechnungsZeile label="Frei verfügbar" wert={rechnung.frei} stark />
          </Box>
          <Typography fontSize={12.5} color={FARBEN.gedaempft} mt={1} lineHeight={1.45}>
            Beratungsgröße ohne Haushaltspauschale — die setzt jedes Institut selbst an. Ersetzt
            keine Kapitaldienstprüfung.
          </Typography>
        </Paper>

        {deckung ? (
          <Alert severity={deckung.traegt ? 'success' : 'warning'} sx={{ fontSize: '.8rem' }}>
            {deckung.traegt
              ? `Der Überschuss trägt die günstigste Rate (${formatMoney(
                  guenstigsteRate
                )}); es bleiben ${formatMoney(deckung.rest)} monatlich.`
              : `Der Überschuss trägt die günstigste Rate (${formatMoney(
                  guenstigsteRate
                )}) rechnerisch nicht — es fehlen ${formatMoney(Math.abs(deckung.rest))} monatlich.`}
          </Alert>
        ) : (
          <Alert severity="info" sx={{ fontSize: '.8rem' }}>
            Sobald im Kundenwidget Angebote gefunden sind, wird der Überschuss hier gegen die
            günstigste Rate gehalten.
          </Alert>
        )}

        <Alert severity="info" sx={{ mt: 1.5, fontSize: '.78rem' }}>
          Die Selbstauskunft gilt für die laufende Beratung und wird nicht gespeichert — EasyMod
          arbeitet ohne Fallbezug.
        </Alert>
      </Box>
    </Box>
  );
}
