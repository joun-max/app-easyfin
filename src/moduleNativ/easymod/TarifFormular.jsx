// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Tarifformular der Tarifpflege.
//
// Nativer Nachbau des Formulars aus easyhypo/public/easymod.html. Die Feldliste
// steht in ./formularFelder (eine Quelle statt Markup + fillForm +
// collectTariffFromForm), die Typkonventionen kommen aus ./formatierung.
//
// UMBAU 06.08.2026 (Martin): „das Easymod bitte in die Form von Easybaufi pro
// umbauen". Übernommen ist damit die Formsprache der Pro-Nativ-Module
// (src/pro/nativ/module/*):
//   · aufklappbare Abschnitte mit Chevron LINKS, Icon und farbigem Band —
//     Bauform aus KlappAbschnitt (src/pro/nativ/ProAkteNativ.jsx Z. 98),
//   · InfoTip (src/pro/nativ/InfoTip.jsx) als ⓘ am Feldlabel statt Fließtext
//     unter dem Feld,
//   · Chip-Kopfzeilen, die den Füllstand eines Abschnitts zeigen.
//
// WEGGEFALLEN mit dem Zuschnitt auf das Modernisierungsdarlehen:
//   · die Produktartkarten (es gibt nur noch 'direct'),
//   · die produktabhängige Sichtbarkeit (④a/④b/④c Bauspar),
//   · Eigentumsumschreibung und das Ankreuzraster der Eigentumsverhältnisse —
//     ein Blankodarlehen ohne Grundschuld prüft kein Grundbuch.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import FormControlLabel from '@mui/material/FormControlLabel';
import ListSubheader from '@mui/material/ListSubheader';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { InfoTip } from '@/pro/nativ/InfoTip';

import {
  ANBIETER_GRUPPEN,
  FARBEN,
  JA_NEIN_OPTIONEN,
  NUTZUNG_OPTIONEN,
  PARTNERREGEL_OPTIONEN,
  ZWECK_OPTIONEN_PFLEGE
} from './konstanten';
import {
  BLOCK_BETRAEGE,
  BLOCK_ERWEITERT,
  BLOCK_KONDITIONEN,
  BLOCK_MASSNAHMEN
} from './formularFelder';
import { MASSNAHMEN_ARTEN } from './modernisierung';
import { parseNumeric } from './formatierung';

/** Erklärtext der Partnerregel — als Konstante, weil er Anführungszeichen führt. */
const TIPP_PARTNERREGEL =
  'Die Stufe „Erforderlich, wenn Partner Eigentümer“ wirkt seit dem Wegfall des ' +
  'Eigentumsrasters wie „Optional“ — ohne Grundschuld wird kein Eigentum geprüft.';

/**
 * Aufklappbarer Abschnitt in der Pro-Formsprache.
 *
 * Chevron LINKS wie in der Klassik-Ansicht (Martins Vorgabe 03.08. an den
 * Pro-Modulen: „den einklapppfeil bitte immer links an alle module").
 * Collapse OHNE unmountOnExit — Formularzustände der Felder bleiben erhalten.
 */
function KlappAbschnitt({ icon, titel, chip, offen, onToggle, children }) {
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
        {chip ? (
          <Chip
            size="small"
            label={chip}
            sx={{ height: 24, fontSize: 12, bgcolor: 'rgba(255,255,255,.22)', color: 'var(--ef-karte)' }}
          />
        ) : null}
      </Stack>
      <Collapse in={offen}>
        <Paper variant="outlined" sx={{ p: 2, borderTop: 'none', borderRadius: '0 0 4px 4px' }}>
          {children}
        </Paper>
      </Collapse>
    </Box>
  );
}

/**
 * Ein Feld aus der Feldtabelle.
 *
 * `def.hinweis` wandert in den InfoTip am Label (Pro-Formsprache) statt in den
 * helperText — das hält die Zeilenhöhen im Raster gleich.
 */
function Feld({ def, wert, onAendern }) {
  const beschriftung = def.hinweis ? (
    <Box component="span">
      {def.label}
      <InfoTip text={def.hinweis} />
    </Box>
  ) : (
    def.label
  );

  const gemeinsam = {
    fullWidth: true,
    size: 'small',
    label: beschriftung,
    placeholder: def.platzhalter
  };

  if (def.typ === 'zahl') {
    return (
      <TextField
        {...gemeinsam}
        type="number"
        value={wert ?? 0}
        onChange={(e) => onAendern(def.id, parseNumeric(e.target.value))}
        inputProps={{ min: def.min ?? 0, max: def.max, step: def.schritt ?? 1 }}
      />
    );
  }
  if (def.typ === 'mehrzeilig') {
    return (
      <TextField
        {...gemeinsam}
        multiline
        minRows={2}
        value={wert ?? ''}
        onChange={(e) => onAendern(def.id, e.target.value)}
      />
    );
  }
  if (def.typ === 'janein') {
    return (
      <TextField
        {...gemeinsam}
        select
        value={wert === 'true' ? 'true' : 'false'}
        onChange={(e) => onAendern(def.id, e.target.value)}
      >
        {JA_NEIN_OPTIONEN.map((o) => (
          <MenuItem key={o.value} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>
    );
  }
  if (def.typ === 'mehrfach') {
    // Derzeit gibt es genau eine Mehrfachauswahl (Maßnahmenarten); die Quelle
    // steht als `optionenAus` am Feld, damit weitere ohne Umbau folgen können.
    const optionen = def.optionenAus === 'massnahmen' ? MASSNAHMEN_ARTEN : [];
    const gewaehlt = Array.isArray(wert) ? wert : [];
    const schalte = (value) =>
      onAendern(
        def.id,
        gewaehlt.includes(value) ? gewaehlt.filter((v) => v !== value) : [...gewaehlt, value]
      );

    return (
      <Box>
        <Typography fontSize={13.5} fontWeight={600} mb={0.5}>
          {def.label}
          {def.hinweis ? <InfoTip text={def.hinweis} /> : null}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 0.25
          }}
        >
          {optionen.map((o) => (
            <FormControlLabel
              key={o.value}
              control={
                <Checkbox
                  size="small"
                  checked={gewaehlt.includes(o.value)}
                  onChange={() => schalte(o.value)}
                />
              }
              label={
                <Stack direction="row" alignItems="center" gap={0.5}>
                  <Typography fontSize={14}>{o.label}</Typography>
                  {/* Förderfähigkeit ist ein Beratungshinweis, keine Zusage. */}
                  {o.foerderbar ? (
                    <Chip
                      size="small"
                      label="förderfähig"
                      sx={{ height: 24, fontSize: 12, bgcolor: 'var(--ef-ton-gruen)', color: '#1b5e20' }}
                    />
                  ) : null}
                </Stack>
              }
            />
          ))}
        </Box>
      </Box>
    );
  }

  return (
    <TextField
      {...gemeinsam}
      value={wert ?? ''}
      onChange={(e) => onAendern(def.id, e.target.value)}
    />
  );
}

/** Ein Block der Feldtabelle als Raster. */
function Block({ block, tarif, onAendern }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: `repeat(${block.spalten}, 1fr)`
        },
        gap: 1.5
      }}
    >
      {block.felder.map((def) => (
        <Box key={def.id} sx={def.breit ? { gridColumn: { sm: '1 / -1' } } : undefined}>
          <Feld def={def} wert={tarif[def.id]} onAendern={onAendern} />
        </Box>
      ))}
    </Box>
  );
}

export default function TarifFormular({ tarif, bearbeitet, onAendern, onSpeichern, onAbbrechen }) {
  // Default: alles offen außer den erweiterten Merkmalen — wie in den
  // Pro-Modulen, wo die Hauptabschnitte aufgeklappt starten.
  const [klapp, setzeKlapp] = React.useState({
    anbieter: true,
    betraege: true,
    massnahmen: true,
    konditionen: true,
    antrag: true,
    erweitert: false
  });
  const umschalten = (schluessel) => setzeKlapp((k) => ({ ...k, [schluessel]: !k[schluessel] }));

  const setze = (id, wert) => onAendern({ ...tarif, [id]: wert });

  const anzahlMassnahmen = Array.isArray(tarif.allowedMeasures) ? tarif.allowedMeasures.length : 0;
  const hatZins = Number(tarif.blankoNominalRate) > 0;

  return (
    <Box component="form" onSubmit={(e) => e.preventDefault()}>
      <KlappAbschnitt
        icon="tabler:building-bank"
        titel="① Anbieter & Produkt"
        chip={tarif.provider || 'ohne Anbieter'}
        offen={klapp.anbieter}
        onToggle={() => umschalten('anbieter')}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 1.5,
            mb: 1.5
          }}
        >
          <TextField
            select
            fullWidth
            required
            size="small"
            label={
              <Box component="span">
                Anbieter
                <InfoTip text="13 Bausparkassen in Deutschland. Ein Anbieter kann beliebig oft angelegt werden." />
              </Box>
            }
            value={tarif.provider || ''}
            onChange={(e) => setze('provider', e.target.value)}
          >
            <MenuItem value="">— Bausparkasse wählen —</MenuItem>
            {ANBIETER_GRUPPEN.flatMap((g) => [
              <ListSubheader key={g.label}>{g.label}</ListSubheader>,
              ...g.eintraege.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))
            ])}
          </TextField>
          <TextField
            fullWidth
            required
            size="small"
            label="Produktname"
            placeholder="z. B. Modernisierungsdarlehen"
            value={tarif.product || ''}
            onChange={(e) => setze('product', e.target.value)}
          />
          <TextField
            fullWidth
            size="small"
            label="Tarifcode"
            placeholder="z. B. MOD 24"
            value={tarif.tariffCode || ''}
            onChange={(e) => setze('tariffCode', e.target.value)}
          />
        </Box>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' },
            gap: 1.5
          }}
        >
          <TextField
            select
            fullWidth
            size="small"
            label="Verwendungszweck"
            value={tarif.purpose || 'modernisierung'}
            onChange={(e) => setze('purpose', e.target.value)}
          >
            {ZWECK_OPTIONEN_PFLEGE.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            size="small"
            label="Region"
            placeholder="z. B. bundesweit"
            value={tarif.region || ''}
            onChange={(e) => setze('region', e.target.value)}
          />
          <TextField
            fullWidth
            size="small"
            label="Badge / Hinweis"
            placeholder="z. B. Ohne Grundschuld"
            value={tarif.badge || ''}
            onChange={(e) => setze('badge', e.target.value)}
          />
          <TextField
            select
            fullWidth
            size="small"
            label={
              <Box component="span">
                Demo-Datensatz
                <InfoTip text="Demo-Tarife werden in der Beratung gekennzeichnet und sind kein verbindliches Angebot." />
              </Box>
            }
            value={tarif.demo === 'true' ? 'true' : 'false'}
            onChange={(e) => setze('demo', e.target.value)}
          >
            <MenuItem value="false">Nein (echter Tarif)</MenuItem>
            <MenuItem value="true">Ja (Demo / Beispiel)</MenuItem>
          </TextField>
        </Box>
        <TextField
          fullWidth
          multiline
          minRows={2}
          size="small"
          label="Kurznotiz für Kundenkarte"
          placeholder="Kurzer Hinweistext der bei der Angebotsanzeige erscheint"
          value={tarif.notes || ''}
          onChange={(e) => setze('notes', e.target.value)}
          sx={{ mt: 1.5 }}
        />
      </KlappAbschnitt>

      <KlappAbschnitt
        icon="tabler:cash"
        titel={BLOCK_BETRAEGE.titel}
        offen={klapp.betraege}
        onToggle={() => umschalten('betraege')}
      >
        <Block block={BLOCK_BETRAEGE} tarif={tarif} onAendern={setze} />
      </KlappAbschnitt>

      <KlappAbschnitt
        icon="tabler:tools"
        titel={BLOCK_MASSNAHMEN.titel}
        chip={anzahlMassnahmen ? `${anzahlMassnahmen} Arten` : 'alle Arten'}
        offen={klapp.massnahmen}
        onToggle={() => umschalten('massnahmen')}
      >
        <Block block={BLOCK_MASSNAHMEN} tarif={tarif} onAendern={setze} />
      </KlappAbschnitt>

      <KlappAbschnitt
        icon="tabler:percentage"
        titel={BLOCK_KONDITIONEN.titel}
        chip={hatZins ? `${String(tarif.blankoNominalRate).replace('.', ',')} % soll` : 'ohne Zins'}
        offen={klapp.konditionen}
        onToggle={() => umschalten('konditionen')}
      >
        {!hatZins && (
          // Ohne Sollzins erscheint der Tarif nirgends: weder in der
          // Trefferliste noch als Angebotszeile in der Pro-Akte
          // (siehe tarifIstRechenbar in ./blankoAngebote).
          <Alert severity="warning" sx={{ mb: 1.5, fontSize: '.8rem' }}>
            Ohne gepflegten Sollzins wird dieser Tarif in der Beratung und in der Pro-Angebotsliste
            nicht angezeigt.
          </Alert>
        )}
        <Block block={BLOCK_KONDITIONEN} tarif={tarif} onAendern={setze} />
      </KlappAbschnitt>

      <KlappAbschnitt
        icon="tabler:users"
        titel="⑤ Antragsdaten"
        offen={klapp.antrag}
        onToggle={() => umschalten('antrag')}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
            gap: 1.5
          }}
        >
          <TextField
            select
            fullWidth
            size="small"
            label={
              <Box component="span">
                Objektnutzung
                <InfoTip text="Für die KfW-/BAFA-Förderfähigkeit ist häufig Selbstnutzung Voraussetzung — geprüft wird das im Förderprogramm, nicht hier." />
              </Box>
            }
            value={tarif.occupancyRequirement || 'egal'}
            onChange={(e) => setze('occupancyRequirement', e.target.value)}
          >
            {NUTZUNG_OPTIONEN.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label={
              <Box component="span">
                Partner-Mitverpflichtung
                <InfoTip text={TIPP_PARTNERREGEL} />
              </Box>
            }
            value={tarif.partnerRule || 'optional'}
            onChange={(e) => setze('partnerRule', e.target.value)}
          >
            {PARTNERREGEL_OPTIONEN.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </KlappAbschnitt>

      <KlappAbschnitt
        icon="tabler:adjustments"
        titel={BLOCK_ERWEITERT.titel}
        offen={klapp.erweitert}
        onToggle={() => umschalten('erweitert')}
      >
        <Block block={BLOCK_ERWEITERT} tarif={tarif} onAendern={setze} />
      </KlappAbschnitt>

      {!tarif.provider || !tarif.product ? (
        <Alert severity="info" sx={{ mb: 1.5, fontSize: '.8rem' }}>
          Anbieter und Produktname sind Pflichtangaben.
        </Alert>
      ) : null}

      <Stack
        direction="row"
        justifyContent="flex-end"
        gap={1}
        sx={{
          position: 'sticky',
          bottom: 0,
          background: 'var(--ef-karte)',
          borderTop: `2px solid ${FARBEN.rahmen}`,
          py: 1.75
        }}
      >
        <Button onClick={onAbbrechen}>Abbrechen</Button>
        <Button
          variant="contained"
          startIcon={<Icon icon="mdi:content-save" />}
          disabled={!tarif.provider || !tarif.product}
          onClick={onSpeichern}
          sx={{ bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }}
        >
          {bearbeitet ? 'Tarif speichern' : 'Tarif anlegen'}
        </Button>
      </Stack>
    </Box>
  );
}
