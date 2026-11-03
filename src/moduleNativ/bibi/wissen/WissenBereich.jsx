// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „wissen" — die Wissensdatenbank als eigener Reiter.
//
// WARUM DIESER BEREICH (Martin 18.08.2026: „in bibi fehlen noch einige module
// die in easyhypo enthalten waren"): Das alte bibi-modul.html führte „Wissen"
// als ersten Reiter. Beim Umbau auf das native Modul kam der Bestand mit — die
// Collection `bibiwikieintrags` trägt 4.560 Einträge (2.468 Vertriebsinfos,
// 735 Herauslagekriterien, 691 Prozesse, 589 Fachwissen) —, aber KEINE
// Oberfläche zeigte sie: `wikiLaden()` in lib/datenquelle.js hatte keinen
// einzigen Aufrufer. Lesbar war das Wissen nur noch indirekt über den
// Avatar-Kontext und die Reverse-Analysen.
//
// Aufbau: Filterleiste (Volltext · Kategorie · Typ) → Trefferliste links →
// Detail rechts. Der Inhalt ist Markdown aus Mail-/Dokumentenauslese und läuft
// deshalb durch MiniMarkdown (kein dangerouslySetInnerHTML).
//
// ⚑ NUR LESEND. Wissen entsteht in den Lernstrecken und geht dort immer durch
//   wissenSpeichern() — nur so bleiben Versionierung (`ersetztEintragId`) und
//   Idempotenz (`inhaltHash`) erhalten. Ein Schreibfeld hier würde daran
//   vorbeilaufen.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import MiniMarkdown from '../analysen/MiniMarkdown';

import { wissenStatistik, wissenSuchen } from './datenquelle';

const MARKE = '#0177b3';
const RAHMEN = '#e1e5ea';
const LEISE = '#5a6a7a';

/** Kategorien wie im Schema (BIBI_WIKI_KATEGORIEN) — Reihenfolge nach Bestand. */
const KATEGORIEN = [
  'Vertriebsinfo',
  'Herauslagekriterien',
  'Prozesse',
  'Fachwissen',
  'Annahmerichtlinien',
  'Konditionen'
];

/** Typen der neuen Lernstrecken (Feld `typ`) — leer = alle. */
const TYPEN = [
  { wert: '', label: 'Alle Typen' },
  { wert: 'firma', label: 'Firma' },
  { wert: 'kriterium', label: 'Kriterium' },
  { wert: 'formular', label: 'Formular' },
  { wert: 'dokument', label: 'Dokument' },
  { wert: 'kontakt', label: 'Kontakt' },
  { wert: 'erkenntnis', label: 'Erkenntnis' },
  { wert: 'produktregel', label: 'Produktregel' },
  { wert: 'kondition', label: 'Kondition' }
];

const QUELLE_SYMBOL = {
  dokument: 'tabler:file-text',
  mail: 'tabler:mail',
  manuell: 'tabler:pencil'
};

/** Datum aus createdAt/stand kurz und ohne Uhrzeit. */
function datum(eintrag) {
  const roh = eintrag?.stand || eintrag?.createdAt;
  if (!roh) return '';
  const d = new Date(roh);
  if (Number.isNaN(d.getTime())) return String(roh).slice(0, 10);

  return d.toLocaleDateString('de-DE');
}

/** Erste Zeilen des Inhalts als Vorschau — Markdown-Zeichen entfernt. */
function vorschau(text) {
  return String(text || '')
    .replace(/[#*|>_`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
}

function Trefferzeile({ eintrag, aktiv, onWaehlen }) {
  return (
    <Box
      onClick={() => onWaehlen(eintrag)}
      sx={{
        p: 1.2,
        cursor: 'pointer',
        borderBottom: `1px solid ${RAHMEN}`,
        background: aktiv ? '#eaf4fb' : 'transparent',
        borderLeft: `3px solid ${aktiv ? MARKE : 'transparent'}`,
        '&:hover': { background: aktiv ? '#eaf4fb' : '#f6f8fa' }
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.7} mb={0.3}>
        <Icon icon={QUELLE_SYMBOL[eintrag.quelle] || 'tabler:bulb'} width={13} color={LEISE} />
        <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3, flex: 1 }}>
          {eintrag.titel}
        </Typography>
      </Stack>
      <Typography sx={{ fontSize: 12.5, color: LEISE, lineHeight: 1.4 }}>
        {vorschau(eintrag.inhalt)}
      </Typography>
      <Stack direction="row" spacing={0.5} mt={0.6} flexWrap="wrap" useFlexGap>
        <Chip
          size="small"
          label={eintrag.kategorie || 'Fachwissen'}
          sx={{ height: 24, fontSize: 12, background: '#eaf4fb', color: MARKE }}
        />
        {eintrag.anbieter ? (
          <Chip
            size="small"
            label={eintrag.anbieter}
            sx={{ height: 24, fontSize: 12, background: '#f2f5f7', color: LEISE }}
          />
        ) : null}
        {datum(eintrag) ? (
          <Typography sx={{ fontSize: 12, color: '#8494a2', alignSelf: 'center' }}>
            {datum(eintrag)}
          </Typography>
        ) : null}
      </Stack>
    </Box>
  );
}

export default function WissenBereich() {
  const [suche, setSuche] = React.useState('');
  const [kategorie, setKategorie] = React.useState('');
  const [typ, setTyp] = React.useState('');
  const [treffer, setTreffer] = React.useState([]);
  const [statistik, setStatistik] = React.useState(null);
  const [laedt, setLaedt] = React.useState(true);
  const [fehler, setFehler] = React.useState('');
  const [gewaehlt, setGewaehlt] = React.useState(null);

  // Tippen soll nicht jede Taste zur Route schicken.
  const [suchbegriff, setSuchbegriff] = React.useState('');
  React.useEffect(() => {
    const t = setTimeout(() => setSuchbegriff(suche.trim()), 350);

    return () => clearTimeout(t);
  }, [suche]);

  React.useEffect(() => {
    let abgebrochen = false;
    setLaedt(true);
    setFehler('');
    wissenSuchen({ text: suchbegriff, kategorie, typ, limit: 200 })
      .then((d) => {
        if (abgebrochen) return;
        const liste = Array.isArray(d.data) ? d.data : [];
        setTreffer(liste);
        setGewaehlt((vorher) => {
          if (vorher && liste.some((e) => e._id === vorher._id)) return vorher;

          return liste[0] || null;
        });
      })
      .catch((f) => !abgebrochen && setFehler(f.message))
      .finally(() => !abgebrochen && setLaedt(false));

    return () => {
      abgebrochen = true;
    };
  }, [suchbegriff, kategorie, typ]);

  React.useEffect(() => {
    wissenStatistik()
      .then(setStatistik)
      .catch(() => setStatistik(null));
  }, []);

  const gesamt = statistik
    ? Object.values(statistik).reduce((s, n) => s + (Number(n) || 0), 0)
    : null;

  return (
    <Box>
      {/* Kopf */}
      <Stack direction="row" alignItems="center" spacing={1} mb={1.2} flexWrap="wrap" useFlexGap>
        <Icon icon="tabler:book" width={17} color={MARKE} />
        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Wissensdatenbank</Typography>
        {gesamt ? (
          <Chip
            size="small"
            label={`${gesamt.toLocaleString('de-DE')} Einträge`}
            sx={{ height: 24, fontSize: 12, background: MARKE, color: '#fff' }}
          />
        ) : null}
        <Typography sx={{ fontSize: 12.5, color: LEISE }}>
          Alles, was Bibi aus Dokumenten, Mails und Läufen gelernt hat — nur lesend.
        </Typography>
      </Stack>

      {/* Filter */}
      <Stack spacing={1} mb={1.2}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <TextField
            size="small"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            placeholder="Volltext in Titel, Inhalt, Anbieter und Schlagwörtern …"
            sx={{ flex: 1, minWidth: 240 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon icon="tabler:search" width={14} />
                </InputAdornment>
              )
            }}
          />
          <TextField
            size="small"
            select
            value={typ}
            onChange={(e) => setTyp(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            {TYPEN.map((t) => (
              <MenuItem key={t.wert || 'alle'} value={t.wert} sx={{ fontSize: 14 }}>
                {t.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {[
            { wert: '', label: 'Alle Kategorien' },
            ...KATEGORIEN.map((k) => ({ wert: k, label: k }))
          ].map((k) => (
            <Chip
              key={k.wert || 'alle'}
              size="small"
              label={k.label}
              onClick={() => setKategorie(k.wert)}
              sx={{
                height: 22,
                fontSize: 12.5,
                cursor: 'pointer',
                background: kategorie === k.wert ? MARKE : '#f2f5f7',
                color: kategorie === k.wert ? '#fff' : LEISE,
                '&:hover': { background: kategorie === k.wert ? MARKE : '#e6ebef' }
              }}
            />
          ))}
        </Stack>
      </Stack>

      {fehler ? (
        <Box sx={{ p: 1.2, border: '1px solid #f3c6c6', background: '#fdf3f3', borderRadius: 1 }}>
          <Typography sx={{ fontSize: 13.5, color: '#a33' }}>{fehler}</Typography>
        </Box>
      ) : null}

      {/* Liste + Detail */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2} alignItems="stretch">
        <Box
          sx={{
            width: { xs: '100%', md: 360 },
            flexShrink: 0,
            border: `1px solid ${RAHMEN}`,
            borderRadius: 1.5,
            overflow: 'hidden',
            maxHeight: 620,
            overflowY: 'auto',
            background: '#fff'
          }}
        >
          <Box
            sx={{ px: 1.2, py: 0.8, background: '#f6f8fa', borderBottom: `1px solid ${RAHMEN}` }}
          >
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: LEISE }}>
              {laedt ? 'lädt …' : `${treffer.length} Treffer`}
              {!laedt && treffer.length === 200 ? ' (Anzeige begrenzt — Suche verfeinern)' : ''}
            </Typography>
          </Box>
          {laedt ? (
            <Stack alignItems="center" py={4}>
              <CircularProgress size={20} />
            </Stack>
          ) : null}
          {!laedt && !treffer.length ? (
            <Typography sx={{ p: 2, fontSize: 13.5, color: LEISE }}>
              Kein Eintrag zu diesem Filter.
            </Typography>
          ) : null}
          {treffer.map((e) => (
            <Trefferzeile
              key={e._id}
              eintrag={e}
              aktiv={gewaehlt?._id === e._id}
              onWaehlen={setGewaehlt}
            />
          ))}
        </Box>

        <Box
          sx={{
            flex: 1,
            border: `1px solid ${RAHMEN}`,
            borderRadius: 1.5,
            p: 1.6,
            background: '#fff',
            maxHeight: 620,
            overflowY: 'auto'
          }}
        >
          {gewaehlt ? (
            <>
              <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 0.6 }}>
                {gewaehlt.titel}
              </Typography>
              <Stack direction="row" spacing={0.5} mb={1.2} flexWrap="wrap" useFlexGap>
                <Chip
                  size="small"
                  label={gewaehlt.kategorie || 'Fachwissen'}
                  sx={{ height: 24, fontSize: 12, background: '#eaf4fb', color: MARKE }}
                />
                {gewaehlt.typ ? (
                  <Chip
                    size="small"
                    label={gewaehlt.typ}
                    sx={{ height: 24, fontSize: 12, background: '#f2f5f7', color: LEISE }}
                  />
                ) : null}
                {gewaehlt.anbieter ? (
                  <Chip
                    size="small"
                    label={gewaehlt.anbieter}
                    sx={{ height: 24, fontSize: 12, background: '#f2f5f7', color: LEISE }}
                  />
                ) : null}
                {(gewaehlt.tags || []).slice(0, 6).map((t) => (
                  <Chip
                    key={t}
                    size="small"
                    label={t}
                    sx={{ height: 24, fontSize: 12, background: '#f6f8fa', color: '#8494a2' }}
                  />
                ))}
              </Stack>
              <Typography sx={{ fontSize: 12, color: '#8494a2', mb: 1.2 }}>
                Quelle: {gewaehlt.quelle || 'manuell'}
                {gewaehlt.quelleDetail?.referenz ? ` · ${gewaehlt.quelleDetail.referenz}` : ''}
                {datum(gewaehlt) ? ` · Stand ${datum(gewaehlt)}` : ''}
                {gewaehlt.erstelltVon ? ` · ${gewaehlt.erstelltVon}` : ''}
                {gewaehlt.ersetztEintragId ? ' · ersetzt einen früheren Stand' : ''}
              </Typography>
              <MiniMarkdown text={gewaehlt.inhalt || ''} />
            </>
          ) : (
            <Typography sx={{ fontSize: 13.5, color: LEISE }}>Links einen Eintrag wählen.</Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );
}
