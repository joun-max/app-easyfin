// ─────────────────────────────────────────────────────────────────────────────
// BiberNameDialog — „Wie soll dein Biber heißen?"
//
// Zwei Betriebsarten:
//   • Erst-Login (ohne `offen`-Prop, gemountet in src/layouts/UserLayout.js):
//     öffnet sich GENAU dann von selbst, wenn die Einstellung geladen ist und
//     entschieden=false. Schließen ohne Wahl = aktuelle Vorauswahl (Bibi)
//     übernehmen und entschieden=true speichern — kein Dauer-Nag.
//   • „Name ändern" (gesteuert über `offen` + `onZu`, Stift im Bibi-Modul-
//     Kopf): Schließen ohne Speichern = Abbruch, nichts wird geschrieben.
//
// Auswahl: 5×5-Raster aller 25 gültigen Namen (b+Vokal+b+Vokal) als klickbare
// Chips, dazu eine große Live-Vorschau mit Sprechblase („Ich bin Bubu!").
//
// Icons: BiberIcon mit dem Übergangs-Motiv '✨'. ⚑ Stand 30.07.2026 ist das
// Mapping zwar da, die Datei public/biber-icons/funkeln.png aber NOCH NICHT
// erzeugt (36 von 63 Slugs vorhanden, Rest hinter dem Gemini-Spend-Cap) —
// BiberIcon fällt deshalb aktuell auf das bunte Emoji zurück. Ein echtes
// Biber-Motiv gibt es im Set ebenfalls nicht (🦫 ohne Mapping). Beides löst
// derselbe Nachlauf: `node scripts/biberIconsGen.mjs --alle` (siehe
// docs/BIBER-ICONS.md), danach hier auf das Bibermotiv umstellen.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import BiberIcon from '@/pro/nativ/BiberIcon';

import { alleBiberNamen, anzeigeName } from '@/utils/biberName';

import useBiberName from './useBiberName';

/** Hausfarben der Suite (identisch zu Modul.jsx · FARBE). */
const FARBE = {
  primaer: '#0177b3',
  dunkel: '#016192',
  rahmen: '#e1e5ea',
  textLeise: '#5a6a7a'
};

/** Die 25 Namen einmal je Modul-Laden aufbauen — sie ändern sich nie. */
const NAMEN = alleBiberNamen();

export default function BiberNameDialog({ offen, onZu }) {
  const gesteuert = offen !== undefined;
  const { vokal1, vokal2, entschieden, geladen, speichern } = useBiberName();

  const [wahl, setWahl] = React.useState({ v1: vokal1, v2: vokal2 });
  const [speichert, setSpeichert] = React.useState(false);
  const [fehler, setFehler] = React.useState('');

  // Erst-Login-Modus: nach dem Schließen in dieser Sitzung nie wieder öffnen.
  const [erledigt, setErledigt] = React.useState(false);

  const istOffen = gesteuert ? Boolean(offen) : geladen && !entschieden && !erledigt;

  // Beim Öffnen den gespeicherten Stand als Vorauswahl übernehmen.
  React.useEffect(() => {
    if (istOffen) {
      setWahl({ v1: vokal1, v2: vokal2 });
      setFehler('');
    }
  }, [istOffen, vokal1, vokal2]);

  const vorschau = anzeigeName(wahl.v1, wahl.v2);

  const wirklichSpeichern = async () => {
    setSpeichert(true);
    setFehler('');
    try {
      await speichern(wahl.v1, wahl.v2);
      if (gesteuert) onZu?.();
      else setErledigt(true);
    } catch {
      setFehler('Speichern hat nicht geklappt — bitte gleich noch einmal versuchen.');
    } finally {
      setSpeichert(false);
    }
  };

  /** X, Escape oder Klick daneben. */
  const schliessen = () => {
    if (gesteuert) {
      onZu?.();

      return;
    }

    // Erst-Login: Schließen ohne Wahl = Vorauswahl (Bibi) übernehmen und
    // entschieden=true — der Dialog kommt nie ungefragt wieder. Der Schreib-
    // vorgang läuft im Hintergrund; schlägt er fehl, bleibt der Default
    // stehen und der nächste Seitenlauf fragt noch einmal.
    setErledigt(true);
    speichern(wahl.v1, wahl.v2).catch(() => {});
  };

  return (
    <Dialog open={istOffen} onClose={schliessen} maxWidth="sm" fullWidth>
      {/* ── Kopf im Suite-Blau ─────────────────────────────────────────────── */}
      <Box
        sx={{
          background: FARBE.primaer,
          color: '#fff',
          px: 3,
          py: 2.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        }}
      >
        <BiberIcon zeichen="✨" groesse={26} style={{ filter: 'brightness(0) invert(1)' }} />
        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 700, flex: 1 }}>
          Wie soll dein Biber heißen?
        </Typography>
        <IconButton size="small" onClick={schliessen} sx={{ color: '#fff' }} aria-label="Schließen">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </Box>

      <DialogContent sx={{ pt: 3 }}>
        <Typography sx={{ fontSize: 13.5, color: FARBE.textLeise, mb: 2 }}>
          Dein Biber begleitet dich durch die ganze Suite — und den Namen bestimmst du: b + Vokal +
          b + Vokal, alle Kombinationen sind möglich. Such dir deinen Favoriten aus!
        </Typography>

        {/* ── Live-Vorschau mit Sprechblase ──────────────────────────────────── */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, mb: 2.5 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              bgcolor: 'var(--ef-ton-blau)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <BiberIcon zeichen="✨" groesse={34} />
          </Box>
          <Box
            sx={{
              position: 'relative',
              border: `1.5px solid ${FARBE.primaer}`,
              borderRadius: 2.5,
              px: 2.5,
              py: 1.5,
              '&::before': {
                content: '""',
                position: 'absolute',
                left: -8,
                top: 24,
                width: 14,
                height: 14,
                bgcolor: 'background.paper',
                borderLeft: `1.5px solid ${FARBE.primaer}`,
                borderBottom: `1.5px solid ${FARBE.primaer}`,
                transform: 'rotate(45deg)'
              }
            }}
          >
            <Typography sx={{ fontSize: 19, fontWeight: 700, color: FARBE.primaer }}>
              „Ich bin {vorschau}!“
            </Typography>
          </Box>
        </Box>

        {/* ── 5×5-Raster aller 25 Namen ──────────────────────────────────────── */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 0.75,
            mb: fehler ? 1.5 : 2.5
          }}
        >
          {NAMEN.map((n) => {
            const aktiv = n.vokal1 === wahl.v1 && n.vokal2 === wahl.v2;

            return (
              <Chip
                key={n.nameKlein}
                label={n.anzeige}
                clickable
                onClick={() => setWahl({ v1: n.vokal1, v2: n.vokal2 })}
                sx={{
                  fontSize: 14,
                  fontWeight: aktiv ? 700 : 500,
                  bgcolor: aktiv ? FARBE.primaer : 'transparent',
                  color: aktiv ? '#fff' : 'text.primary',
                  border: `1px solid ${aktiv ? FARBE.primaer : FARBE.rahmen}`,
                  '&:hover': {
                    bgcolor: aktiv ? FARBE.dunkel : '#eaf4fa'
                  }
                }}
              />
            );
          })}
        </Box>

        {fehler ? (
          <Typography sx={{ fontSize: 14, color: 'error.main', mb: 1.5 }}>{fehler}</Typography>
        ) : null}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pb: 1 }}>
          <Button
            variant="contained"
            disableElevation
            disabled={speichert}
            onClick={wirklichSpeichern}
            startIcon={<Icon icon="tabler:check" width={16} />}
            sx={{
              bgcolor: FARBE.primaer,
              textTransform: 'none',
              '&:hover': { bgcolor: FARBE.dunkel }
            }}
          >
            {speichert ? 'Speichert …' : `${vorschau} soll es sein!`}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
