// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Oberflächen-Bausteine der Vorgangsakte.
//
// Die Formsprache ist die der Nativ-Module: aufklappbare Abschnitte mit
// Chevron LINKS (Bauform aus ProAkteNativ), Füllstand-Chip rechts, Felder über
// FeldKatalog (src/pro/nativ/FeldKatalog) mit InfoTip am Label.
//
// EIN ZUSATZ gegenüber FeldKatalog: `typ: 'mehrfach'` (Maßnahmenarten). Der
// generische Renderer kennt nur Einzelwerte; eine Mehrfachauswahl als Select
// zu verbiegen hätte die Bedienung verschlechtert. `FelderBlock` fischt diese
// Felder deshalb heraus, rendert sie als Kästchengruppe und gibt den Rest
// unverändert an FeldKatalog weiter — der bleibt damit für alle Module gleich.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import FeldKatalog from '@/pro/nativ/FeldKatalog';
import { InfoTip } from '@/pro/nativ/InfoTip';
import { liesPfad } from '@/pro/nativ/feldWerkzeuge';

import { FARBEN } from './konstanten';
import { abschnittsFuellstand } from './akteFelder';

/** Aufklappbarer Abschnitt — Bauform wie in ProAkteNativ (Chevron links). */
export function KlappAbschnitt({ icon, titel, chip, offen, onToggle, children }) {
  return (
    <Box mb={1.75}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.25}
        borderRadius={0.5}
        color="#fff"
        p={1.25}
        onClick={onToggle}
        sx={{ backgroundColor: FARBEN.primaer, cursor: 'pointer', userSelect: 'none' }}
      >
        <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />
        <Icon icon={icon} width={18} />
        <Typography color="inherit" fontWeight={600} fontSize={13.5} flex={1}>
          {titel}
        </Typography>
        {chip ? (
          <Chip
            size="small"
            label={chip}
            sx={{ height: 24, fontSize: 12, bgcolor: 'rgba(255,255,255,.22)', color: '#fff' }}
          />
        ) : null}
      </Stack>
      <Collapse in={offen} unmountOnExit>
        <Paper variant="outlined" sx={{ p: 2, borderTop: 'none', borderRadius: '0 0 4px 4px' }}>
          {children}
        </Paper>
      </Collapse>
    </Box>
  );
}

/** Mehrfachauswahl als Kästchengruppe (Maßnahmenarten). */
function MehrfachFeld({ feld, wert, onAendern }) {
  const gewaehlt = Array.isArray(wert) ? wert : [];
  const umschalten = (w) =>
    onAendern(feld.pfad, gewaehlt.includes(w) ? gewaehlt.filter((x) => x !== w) : [...gewaehlt, w]);

  return (
    <Box mb={2}>
      <Typography fontSize={14} fontWeight={600} mb={0.75}>
        {feld.label}
        {feld.tipp ? <InfoTip text={feld.tipp} /> : null}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
          columnGap: 1
        }}
      >
        {(feld.optionen ?? []).map((o) => (
          <FormControlLabel
            key={String(o.wert)}
            control={
              <Checkbox
                size="small"
                checked={gewaehlt.includes(o.wert)}
                onChange={() => umschalten(o.wert)}
              />
            }
            label={<Typography fontSize={14}>{o.label}</Typography>}
            sx={{ mr: 0, ml: 0 }}
          />
        ))}
      </Box>
    </Box>
  );
}

/**
 * Feldliste rendern. Mehrfachfelder oben, danach der FeldKatalog-Block —
 * die Maßnahmenarten steuern die Tarifauswahl und gehören deshalb vor die
 * Beträge, die sich daraus ergeben.
 */
export function FelderBlock({ felder, daten, onAendern }) {
  const mehrfach = felder.filter((f) => f.typ === 'mehrfach');
  const rest = felder.filter((f) => f.typ !== 'mehrfach');

  return (
    <>
      {mehrfach.map((f) => (
        <MehrfachFeld key={f.pfad} feld={f} wert={liesPfad(daten, f.pfad)} onAendern={onAendern} />
      ))}
      {rest.length ? (
        <FeldKatalog felder={rest} daten={daten ?? {}} onAenderung={onAendern} />
      ) : null}
    </>
  );
}

/**
 * Mehrere Abschnitte als Klappliste. `offeneIds` steuert, welche beim ersten
 * Aufschlagen offen stehen (die Maske ist lang, die Beratung arbeitet sie von
 * oben nach unten ab).
 */
export function AbschnittsListe({ abschnitte, daten, onAendern, standardOffen = 1 }) {
  const [klapp, setzeKlapp] = React.useState(() =>
    Object.fromEntries(abschnitte.map((a, i) => [a.id, i < standardOffen]))
  );

  // Wechselt der Abschnittssatz (z. B. AT2 dazugeschaltet), bekommen neue
  // Abschnitte einen Eintrag — ohne diesen Abgleich blieben sie stumm zu.
  React.useEffect(() => {
    setzeKlapp((k) => {
      const fehlend = abschnitte.filter((a) => !(a.id in k));
      if (!fehlend.length) return k;

      return { ...k, ...Object.fromEntries(fehlend.map((a) => [a.id, false])) };
    });
  }, [abschnitte]);

  return (
    <>
      {abschnitte.map((a) => (
        <KlappAbschnitt
          key={a.id}
          icon={a.icon}
          titel={a.titel}
          chip={abschnittsFuellstand(a, daten).text}
          offen={Boolean(klapp[a.id])}
          onToggle={() => setzeKlapp((k) => ({ ...k, [a.id]: !k[a.id] }))}
        >
          <FelderBlock felder={a.felder} daten={daten} onAendern={onAendern} />
        </KlappAbschnitt>
      ))}
    </>
  );
}

/** Beschriftete Wertzeile für Kennzahlen-Panels. */
export function KennZeile({ label, wert, abzug, stark, warnung }) {
  const negativ = warnung ?? Number(wert) < 0;

  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={1}>
      <Typography
        fontSize={14}
        color={stark ? FARBEN.text : FARBEN.gedaempft}
        fontWeight={stark ? 700 : 400}
      >
        {label}
      </Typography>
      <Typography
        fontSize={stark ? 15 : 13}
        fontWeight={stark ? 700 : 500}
        color={stark ? (negativ ? '#c62828' : FARBEN.primaer) : FARBEN.text}
        sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        {abzug ? `− ${wert}` : wert}
      </Typography>
    </Stack>
  );
}
