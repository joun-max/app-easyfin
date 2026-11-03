// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „ereignisse" — Änderungsprotokoll der Anbieter-Kartei.
//
// NEUBAU 18.08.2026 (Martin: „dann neubau"). Das alte bibi-modul.html hatte
// einen Reiter „Ereignisse", dessen Protokoll ausschließlich im localStorage des
// jeweiligen Browsers lag — im Mehrplatzbetrieb wertlos und beim Umzug in die
// Suite ersatzlos verloren. Es ist jetzt serverseitig (BibiEreignis) und
// beantwortet die Frage, für die es gedacht war: wer hat wann an einem Anbieter
// was geändert, und was stand vorher da.
//
// Darstellung wie im Original: chronologisch, nach Tagen gruppiert, mit Filter
// über Art und Volltext. Feldänderungen zeigen vorher → nachher; ohne den alten
// Wert wäre der Eintrag nur die halbe Auskunft.
//
// ⚑ NUR LESEND. Einträge entstehen als Nebenwirkung der Schreibrouten.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { ereignisseLaden } from './datenquelle';

const MARKE = '#0177b3';
const RAHMEN = '#e1e5ea';
const LEISE = '#5a6a7a';

/** Symbol und Farbe je Ereignisart (Reihenfolge = Filterleiste). */
const ARTEN = [
  { key: '', label: 'Alle', icon: 'tabler:list' },
  { key: 'anbieter', label: 'Anbieter', icon: 'tabler:building-bank' },
  { key: 'profil', label: 'Profil', icon: 'tabler:id-badge' },
  { key: 'kontakt', label: 'Kontakte', icon: 'tabler:user' },
  { key: 'produkt', label: 'Produkte', icon: 'tabler:package' },
  { key: 'notiz', label: 'Notizen', icon: 'tabler:note' },
  { key: 'dokument', label: 'Dokumente', icon: 'tabler:file-text' },
  { key: 'mail', label: 'Anschreiben', icon: 'tabler:mail' }
];

/** Farbe je Aktion — angelegt grün, gelöscht rot, geändert neutral. */
const AKTION_FARBE = {
  angelegt: { text: '#0f7a3d', flaeche: '#e8f6ee' },
  geändert: { text: MARKE, flaeche: '#eaf4fb' },
  gelöscht: { text: '#a33', flaeche: '#fdf0f0' },
  angeschrieben: { text: '#7c3aed', flaeche: '#f3edfd' }
};

const ART_SYMBOL = Object.fromEntries(ARTEN.filter((a) => a.key).map((a) => [a.key, a.icon]));

function tagesTitel(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'ohne Datum';
  const heute = new Date();
  const gestern = new Date(heute.getTime() - 86400000);
  const gleich = (a, b) => a.toDateString() === b.toDateString();
  if (gleich(d, heute)) return 'Heute';
  if (gleich(d, gestern)) return 'Gestern';

  return d.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long' });
}

function uhrzeit(iso) {
  const d = new Date(iso);

  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

function Zeile({ e }) {
  const farbe = AKTION_FARBE[e.aktion] || AKTION_FARBE['geändert'];

  return (
    <Stack direction="row" spacing={1.2} sx={{ py: 1, borderBottom: `1px solid ${RAHMEN}` }}>
      <Typography sx={{ fontSize: 12, color: '#8494a2', width: 42, flexShrink: 0, pt: 0.2 }}>
        {uhrzeit(e.createdAt)}
      </Typography>
      <Icon
        icon={ART_SYMBOL[e.typ] || 'tabler:point'}
        width={15}
        color={farbe.text}
        style={{ marginTop: 2, flexShrink: 0 }}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={0.7} alignItems="center" flexWrap="wrap" useFlexGap>
          <Chip
            size="small"
            label={e.aktion}
            sx={{ height: 24, fontSize: 12, background: farbe.flaeche, color: farbe.text }}
          />
          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
            {e.entitaetName || e.entitaet || '—'}
          </Typography>
          {e.entitaet ? (
            <Typography sx={{ fontSize: 12, color: '#8494a2' }}>{e.entitaet}</Typography>
          ) : null}
        </Stack>

        {e.feld ? (
          <Stack
            direction="row"
            spacing={0.6}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            mt={0.4}
          >
            <Typography sx={{ fontSize: 12.5, color: LEISE }}>{e.feld}:</Typography>
            <Typography
              sx={{
                fontSize: 12.5,
                color: '#8494a2',
                textDecoration: 'line-through',
                maxWidth: 260,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {e.vorher || '(leer)'}
            </Typography>
            <Icon icon="tabler:arrow-right" width={12} color="#b6c2cc" />
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 600,
                color: '#16202a',
                maxWidth: 260,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {e.nachher || '(leer)'}
            </Typography>
          </Stack>
        ) : e.detail ? (
          <Typography sx={{ fontSize: 12.5, color: LEISE, mt: 0.3 }}>{e.detail}</Typography>
        ) : null}

        <Typography sx={{ fontSize: 12, color: '#a3b0bb', mt: 0.3 }}>
          {e.benutzer || 'unbekannt'}
          {e.quelle ? ` · ${e.quelle}` : ''}
        </Typography>
      </Box>
    </Stack>
  );
}

export default function EreignisBereich() {
  const [suche, setSuche] = React.useState('');
  const [suchbegriff, setSuchbegriff] = React.useState('');
  const [art, setArt] = React.useState('');
  const [daten, setDaten] = React.useState({ data: [], statistik: {} });
  const [laedt, setLaedt] = React.useState(true);
  const [fehler, setFehler] = React.useState('');

  React.useEffect(() => {
    const t = setTimeout(() => setSuchbegriff(suche.trim()), 350);

    return () => clearTimeout(t);
  }, [suche]);

  React.useEffect(() => {
    let abgebrochen = false;
    setLaedt(true);
    setFehler('');
    ereignisseLaden({ typ: art, text: suchbegriff, limit: 300 })
      .then((d) => !abgebrochen && setDaten(d))
      .catch((f) => !abgebrochen && setFehler(f.message))
      .finally(() => !abgebrochen && setLaedt(false));

    return () => {
      abgebrochen = true;
    };
  }, [art, suchbegriff]);

  // Nach Tagen gruppieren — die Liste ist chronologisch, die Route sortiert
  // bereits absteigend.
  const gruppen = React.useMemo(() => {
    const map = new Map();
    for (const e of daten.data || []) {
      const titel = tagesTitel(e.createdAt);
      if (!map.has(titel)) map.set(titel, []);
      map.get(titel).push(e);
    }

    return [...map.entries()];
  }, [daten]);

  const gesamt = Object.values(daten.statistik || {}).reduce((s, n) => s + (Number(n) || 0), 0);

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} mb={1.2} flexWrap="wrap" useFlexGap>
        <Icon icon="tabler:clock-hour-4" width={17} color={MARKE} />
        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Ereignisse</Typography>
        {gesamt ? (
          <Chip
            size="small"
            label={`${gesamt.toLocaleString('de-DE')} protokolliert`}
            sx={{ height: 24, fontSize: 12, background: MARKE, color: '#fff' }}
          />
        ) : null}
        <Typography sx={{ fontSize: 12.5, color: LEISE }}>
          Wer hat wann was an der Kartei geändert — mit altem und neuem Wert.
        </Typography>
      </Stack>

      <Stack spacing={1} mb={1.2}>
        <TextField
          size="small"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="Anbieter, Feld, Bearbeiter …"
          sx={{ maxWidth: 420 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon icon="tabler:search" width={14} />
              </InputAdornment>
            )
          }}
        />
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {ARTEN.map((a) => (
            <Chip
              key={a.key || 'alle'}
              size="small"
              icon={<Icon icon={a.icon} width={12} />}
              label={
                a.key && daten.statistik?.[a.key]
                  ? `${a.label} (${daten.statistik[a.key]})`
                  : a.label
              }
              onClick={() => setArt(a.key)}
              sx={{
                height: 22,
                fontSize: 12.5,
                cursor: 'pointer',
                background: art === a.key ? MARKE : '#f2f5f7',
                color: art === a.key ? '#fff' : LEISE,
                '& .iconify': { color: art === a.key ? '#fff' : LEISE },
                '&:hover': { background: art === a.key ? MARKE : '#e6ebef' }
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

      <Box
        sx={{
          border: `1px solid ${RAHMEN}`,
          borderRadius: 1.5,
          background: '#fff',
          maxHeight: 620,
          overflowY: 'auto'
        }}
      >
        {laedt ? (
          <Stack alignItems="center" py={4}>
            <CircularProgress size={20} />
          </Stack>
        ) : null}

        {!laedt && !gruppen.length ? (
          <Box sx={{ p: 2.5 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600, mb: 0.4 }}>
              Noch nichts protokolliert.
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: LEISE, lineHeight: 1.6 }}>
              Das Protokoll füllt sich ab jetzt: jede Änderung an einem Anbieter, Kontakt, Produkt
              oder einer Notiz wird beim Speichern festgehalten. Rückwirkend lässt es sich nicht
              erzeugen — die alten Änderungen lagen nur im Browser des jeweiligen Rechners.
            </Typography>
          </Box>
        ) : null}

        {gruppen.map(([titel, eintraege]) => (
          <Box key={titel}>
            <Box
              sx={{
                px: 1.4,
                py: 0.7,
                background: '#f6f8fa',
                borderBottom: `1px solid ${RAHMEN}`,
                position: 'sticky',
                top: 0,
                zIndex: 1
              }}
            >
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: LEISE }}>
                {titel} · {eintraege.length}
              </Typography>
            </Box>
            <Box sx={{ px: 1.4 }}>
              {eintraege.map((e) => (
                <Zeile key={e.id || e._id} e={e} />
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
