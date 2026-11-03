// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „feed" — Wächter-Zentrale (Kopf des Feeds).
//
// WARUM DIESE KOMPONENTE ENTSTEHT
// Die drei Bibi-Läufe hatten bisher zwei halbe Oberflächen und eine Lücke:
//   · Opportunities  Switch im Fuß von views/pages/dashboard/partner/KachelBrett.jsx
//   · Objektwert     Switch in views/pages/dashboard/partner/ObjektWertLauf.jsx
//   · Konditionen    KEINE Oberfläche — istKonditionslaufAktiv/setzeKonditionslauf/
//                    konditionsParameter/fuehreKonditionslaufAus wurden von KEINER
//                    Komponente importiert (Repo-Grep). Der einzige Lauf mit echten
//                    Europace-Ermittlungen und die Quelle aller 'kondition'-Einträge
//                    war also nur durch Setzen von localStorage von Hand
//                    einschaltbar; Zinsbindungen/PLZ/Betrag ebenso.
// Diese Zentrale schließt die Lücke und zeigt alle drei an EINER Stelle.
//
// ── KEINE NEUEN LAUF-SEMANTIKEN ──────────────────────────────────────────────
// Es werden ausschließlich die vorhandenen Exporte aus
// src/services/bibiKonditionsWaechter.js benutzt (diese Datei bleibt unverändert).
// Insbesondere:
//   · fuehreWertlaufAus() wird NIE mit schreiben:true gerufen — der Wertlauf ist
//     hier reine Vorschau. Die Übernahme in Marktwertfelder bleibt der manuelle
//     Klick in der Dashboard-Karte (Martins Datenstamm-Direktive: „ich möchte
//     nicht, dass das aktuelle update direkt unseren aktuellen datenstamm
//     zerstört.").
//   · Der Konditionslauf legt bei Europace ECHTE Ermittlungen an. Deshalb steht
//     das als Warnung am Schalter, und „Jetzt ausführen" verlangt eine Bestätigung.
//
// ⚑ BETRIEBLICHE GRENZE, unverändert: Schalter und Zeitstempel liegen im
//   localStorage — also pro Browser/Gerät, nicht am Konto. Es gibt keinen Cron;
//   ein Lauf passiert nur, wenn an dem Tag jemand die Suite in DIESEM Browser
//   öffnet (Auslöser: dashboard/MaklerDashboard.jsx). Das steht auch im UI, damit
//   niemand „Bibi hat immer alles im Blick" für gesichert hält.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import {
  STANDARD_PARAMETER,
  fuehreKonditionslaufAus,
  fuehreOpportunitylaufAus,
  fuehreWertlaufAus,
  istKonditionslaufAktiv,
  istOpportunitylaufAktiv,
  istWertlaufAktiv,
  konditionsParameter,
  konditionslaufZuletzt,
  opportunitylaufZuletzt,
  setzeKonditionsParameter,
  setzeKonditionslauf,
  setzeOpportunitylauf,
  setzeWertlauf,
  wertlaufZuletzt
} from '@/services/bibiKonditionsWaechter';

const MARKE = '#0177b3';
const MARKE_DUNKEL = '#016192';
const RAHMEN = '#e1e5ea';
const LEISE = '#5a6a7a';

/** Beschreibung der drei Läufe — Reihenfolge fachlich (Konditionen zuerst). */
const LAEUFE = [
  {
    key: 'konditionen',
    titel: 'Konditionen',
    takt: 'täglich',
    icon: 'tabler:percentage',
    beschreibung:
      'Holt tagesaktuelle Marktkonditionen (BHW · Wüstenrot · SIGNAL IDUNA · Alte Leipziger) und schreibt sie als Wissenstyp „kondition" mit.',
    warnung: 'Legt bei Europace ECHTE Ermittlungen an.'
  },
  {
    key: 'opportunities',
    titel: 'Bestands-Chancen',
    takt: 'täglich',
    icon: 'tabler:trending-up',
    beschreibung:
      'Rechnet den Bestand gegen die Marktkonditionen durch und legt einen Snapshot ab. Nur lesend.',
    warnung: ''
  },
  {
    key: 'wertlauf',
    titel: 'Objektwerte',
    takt: 'monatlich',
    icon: 'tabler:home-search',
    beschreibung:
      'Konsolidiert die erfassten Objektwerte je Kunde über alle Fälle. IMMER nur Vorschau — die Übernahme in Marktwertfelder bleibt ein manueller Klick im Dashboard.',
    warnung: ''
  }
];

/** Ein Rahmen je Lauf. */
function LaufKarte({ lauf, aktiv, zuletzt, laeuft, meldung, onSchalter, onJetzt, kinder }) {
  return (
    <Box
      sx={{
        border: `0.5px solid ${RAHMEN}`,
        borderRadius: 1.5,
        p: 1.75,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        minWidth: 0
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <Icon icon={lauf.icon} width={18} color={MARKE} />
        <Typography sx={{ fontSize: 13.5, fontWeight: 700, flex: 1, minWidth: 0 }}>
          {lauf.titel}
        </Typography>
        <Chip label={lauf.takt} size="small" sx={{ height: 24, fontSize: 12 }} />
        <Switch
          size="small"
          checked={aktiv}
          onChange={(e) => onSchalter(e.target.checked)}
          inputProps={{ 'aria-label': `${lauf.titel} ${lauf.takt} ausführen` }}
        />
      </Stack>

      <Typography sx={{ fontSize: 12.5, color: LEISE, lineHeight: 1.5 }}>
        {lauf.beschreibung}
      </Typography>

      {lauf.warnung ? (
        <Typography sx={{ fontSize: 12.5, color: 'var(--ef-ton-text-gelb)', fontWeight: 600 }}>
          {lauf.warnung}
        </Typography>
      ) : null}

      {kinder}

      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 'auto', pt: 0.5 }}>
        <Typography sx={{ fontSize: 12.5, color: LEISE, flex: 1, minWidth: 0 }}>
          {zuletzt ? `Letzter Lauf: ${zuletzt}` : 'Noch nie in diesem Browser gelaufen'}
        </Typography>
        <Button
          size="small"
          variant="outlined"
          disabled={laeuft}
          onClick={onJetzt}
          startIcon={
            laeuft ? <CircularProgress size={12} /> : <Icon icon="tabler:player-play" width={14} />
          }
          sx={{ textTransform: 'none', fontSize: 12.5, color: MARKE, borderColor: MARKE }}
        >
          {laeuft ? 'läuft …' : 'Jetzt ausführen'}
        </Button>
      </Stack>

      {meldung ? (
        <Typography
          sx={{
            fontSize: 12.5,
            color: meldung.startsWith('Fehler') ? '#dc2626' : '#16a34a',
            lineHeight: 1.45
          }}
        >
          {meldung}
        </Typography>
      ) : null}
    </Box>
  );
}

export default function WaechterZentrale({ onFertig }) {
  // Wunschname des Vermittlers (Standard 'Bibi') für den Erklärtext.
  const { name: biberName } = useBiberName();

  // localStorage darf erst nach dem Mount gelesen werden (SSR-Hydration).
  const [geladen, setGeladen] = React.useState(false);
  const [aktiv, setAktiv] = React.useState({
    konditionen: false,
    opportunities: false,
    wertlauf: false
  });
  const [stempel, setStempel] = React.useState({
    konditionen: '',
    opportunities: '',
    wertlauf: ''
  });
  const [parameter, setParameter] = React.useState(STANDARD_PARAMETER);
  const [laeuft, setLaeuft] = React.useState('');
  const [meldung, setMeldung] = React.useState({});

  const standLesen = React.useCallback(() => {
    setAktiv({
      konditionen: istKonditionslaufAktiv(),
      opportunities: istOpportunitylaufAktiv(),
      wertlauf: istWertlaufAktiv()
    });
    setStempel({
      konditionen: konditionslaufZuletzt() || '',
      opportunities: opportunitylaufZuletzt() || '',
      wertlauf: wertlaufZuletzt() || ''
    });
    setParameter(konditionsParameter());
    setGeladen(true);
  }, []);

  React.useEffect(() => {
    standLesen();
  }, [standLesen]);

  function schalten(key, an) {
    if (key === 'konditionen') setzeKonditionslauf(an);
    if (key === 'opportunities') setzeOpportunitylauf(an);
    if (key === 'wertlauf') setzeWertlauf(an);
    setAktiv((a) => ({ ...a, [key]: an }));
  }

  function parameterSetzen(feld, wert) {
    const neu = { ...parameter, [feld]: wert };
    setParameter(neu);
    setzeKonditionsParameter(neu);
  }

  async function jetzt(key) {
    if (key === 'konditionen') {
      // Echte Europace-Ermittlungen — deshalb nachfragen.
      const ok = window.confirm(
        'Der Konditionslauf legt bei Europace echte Ermittlungen an. Jetzt ausführen?'
      );
      if (!ok) return;
    }

    setLaeuft(key);
    setMeldung((m) => ({ ...m, [key]: '' }));
    try {
      let text = '';
      if (key === 'konditionen') {
        const e = await fuehreKonditionslaufAus({ quelle: 'manuell' });
        text = `${Number(e?.trefferGesamt ?? 0)} Angebot(e) geholt`;
      } else if (key === 'opportunities') {
        const e = await fuehreOpportunitylaufAus({ quelle: 'manuell' });
        text =
          `${Number(e?.kennzahlen?.anzahl ?? 0)} Chance(n) im Bestand` +
          (Number(e?.neu ?? 0) ? ` · ${e.neu} neu` : '');
      } else {
        // schreiben bleibt AUS — reine Vorschau (siehe Kopfkommentar).
        const e = await fuehreWertlaufAus({ quelle: 'manuell' });
        text =
          `${Number(e?.kennzahlen?.objekteGesamt ?? 0)} Objekt(e) geprüft · ` +
          `${Number(e?.kennzahlen?.zieleGesamt ?? 0)} Feld(er) zur Übernahme vorgemerkt (Vorschau, nichts geschrieben)`;
      }
      setMeldung((m) => ({ ...m, [key]: text }));
      standLesen();
      if (typeof onFertig === 'function') onFertig();
    } catch (fehler) {
      setMeldung((m) => ({ ...m, [key]: `Fehler: ${fehler?.message || fehler}` }));
    } finally {
      setLaeuft('');
    }
  }

  return (
    <Box
      sx={{
        border: `0.5px solid ${RAHMEN}`,
        borderRadius: 1.5,
        p: 2,
        mb: 2,
        background: 'var(--ef-ton-blau)'
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
        <Icon icon="tabler:radar" width={19} color={MARKE_DUNKEL} />
        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Wächter-Zentrale</Typography>
      </Stack>

      <Typography sx={{ fontSize: 12.5, color: LEISE, mb: 1.75, lineHeight: 1.55 }}>
        {`Alle drei ${biberName}-Läufe an einer Stelle. Schalter und Zeitstempel liegen im Browser ` +
          '(localStorage) — also pro Gerät, nicht am Konto. Es gibt keinen Server-Zeitplan: ein ' +
          'automatischer Lauf passiert nur, wenn an dem Tag jemand die Suite in diesem Browser öffnet.'}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 1.5
        }}
      >
        {LAEUFE.map((lauf) => (
          <LaufKarte
            key={lauf.key}
            lauf={lauf}
            aktiv={geladen ? aktiv[lauf.key] : false}
            zuletzt={stempel[lauf.key]}
            laeuft={laeuft === lauf.key}
            meldung={meldung[lauf.key]}
            onSchalter={(an) => schalten(lauf.key, an)}
            onJetzt={() => jetzt(lauf.key)}
            kinder={
              lauf.key === 'konditionen' ? (
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                  <TextField
                    size="small"
                    label="Zinsbindungen"
                    value={(parameter.zinsbindungen ?? []).join(', ')}
                    onChange={(e) =>
                      parameterSetzen(
                        'zinsbindungen',
                        e.target.value
                          .split(',')
                          .map((t) => Number(t.trim()))
                          .filter((n) => Number.isFinite(n) && n > 0)
                      )
                    }
                    sx={{ width: 130, '& .MuiInputBase-input': { fontSize: 13.5 } }}
                  />
                  <TextField
                    size="small"
                    label="PLZ"
                    value={(parameter.plzListe ?? []).join(', ')}
                    onChange={(e) =>
                      parameterSetzen(
                        'plzListe',
                        e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter((p) => /^\d{5}$/.test(p))
                      )
                    }
                    sx={{ width: 110, '& .MuiInputBase-input': { fontSize: 13.5 } }}
                  />
                  <TextField
                    size="small"
                    label="Betrag (€)"
                    value={parameter.betrag ?? ''}
                    onChange={(e) =>
                      parameterSetzen('betrag', Number(e.target.value.replace(/[^\d]/g, '')) || 0)
                    }
                    sx={{ width: 110, '& .MuiInputBase-input': { fontSize: 13.5 } }}
                  />
                </Stack>
              ) : null
            }
          />
        ))}
      </Box>
    </Box>
  );
}
