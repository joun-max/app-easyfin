// ─────────────────────────────────────────────────────────────────────────────
// „Welches Dokument ist das?" — Auswahl für unsicher erkannte Eingangskorb-
// Dokumente.
//
// MARTINS AUFTRAG (24.08.2026, verbatim): „bei dokumenten bei denen du dir
// nicht sicher bist, mache drei vorschläge sodass der broker auswählen kann
// welches es ist, oder der broker die richtige kategorie selbst aussuchen kann".
//
// Bisher blieb ein unsicher erkanntes Dokument einfach im Eingangskorb liegen —
// mit einem Toast, der nach zehn Sekunden weg war. Jetzt führt derselbe Lauf zu
// einer Entscheidungsliste: je Dokument die drei plausibelsten Katalogzeilen der
// Analyse MIT Begründung, plus die freie Katalogsuche für alles andere.
//
// GRUNDSATZ: Hier wird NICHTS automatisch abgelegt. Die Vorschläge sind
// Kandidaten, keine Zuordnung — erst der Klick des Beraters entscheidet. Genau
// deshalb steht an jedem Vorschlag, WORAN die Einordnung hängt: ohne Begründung
// wäre die Auswahl bloßes Raten mit zusätzlichem Klick.
//
// VORSCHAU LINKS (Martin, 30.08.2026, verbatim): „in der Zurdnungsvorschau,
// muss das dokument links geöffnet als vorschau erscheinen, sodass der Broker
// es lesen kann und dann rechts zuordnen kann". Ohne Blick ins Dokument war
// die Auswahl nur nach Dateiname und KI-Begründung möglich. Links steht das
// jeweils AKTIVE Dokument (Klick auf eine Karte rechts wechselt es); die URL
// ist die signierte Media-URL aus dem Eingangskorb-Lauf.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { categories } from '@/data/catalog';

/** Katalog flach — dieselbe Quelle wie die Route, damit nichts auseinanderläuft. */
function katalogFlach() {
  const liste = [];
  (Array.isArray(categories) ? categories : []).forEach((sektion) => {
    (sektion?.presets ?? []).forEach((p) => {
      if (!p?.id || !p?.name) return;
      liste.push({
        presetId: String(p.id),
        katalogName: String(p.name),
        katalogTyp: String(sektion.type)
      });
    });
  });

  return liste;
}

/** Dateivorschau: PDF im eingebetteten Viewer, Bilder direkt, sonst Hinweis. */
function DokumentVorschau({ dok }) {
  const url = String(dok?.url ?? '');
  const istPdf = /\.pdf($|[?#])/i.test(url) || /\.pdf$/i.test(String(dok?.name ?? ''));

  if (!url) {
    return (
      <Stack alignItems="center" justifyContent="center" height="100%" gap={1} p={3}>
        <Icon icon="tabler:file-off" width={28} color="#94a3b8" />
        <Typography fontSize={12.5} color="text.secondary" textAlign="center">
          Für dieses Dokument liegt keine Vorschau-URL vor — bitte nach Dateiname und Begründung
          entscheiden oder das Dokument im Eingangskorb öffnen.
        </Typography>
      </Stack>
    );
  }

  if (istPdf) {
    return (
      <Box
        component="iframe"
        title={dok?.name || 'Dokumentvorschau'}
        src={url}
        sx={{ width: '100%', height: '100%', border: 0, display: 'block' }}
      />
    );
  }

  return (
    <Box sx={{ width: '100%', height: '100%', overflow: 'auto', bgcolor: '#f1f5f9' }}>
      <Box
        component="img"
        alt={dok?.name || 'Dokumentvorschau'}
        src={url}
        sx={{ width: '100%', height: 'auto', display: 'block' }}
      />
    </Box>
  );
}

/**
 * @param {object} props
 * @param {Array} props.offene   [{ dokId, name, dokumentTyp, grund, url, vorschlaege[] }]
 * @param {Function} props.onUebernehmen  (dokId, auswahl) => Promise|void
 * @param {Function} props.onSchliessen
 */
export default function ZuordnungVorschlagDialog({
  offene = [],
  onUebernehmen,
  onSchliessen,
  /**
   * Kontext des Falls (Konzept-Punkt 4, bestätigt 24.08.2026): Bei mehreren
   * Antragstellern bzw. Objekten reicht die Kategorie allein nicht —
   * zielFuerErgebnis() liefe auf „Zielsektion nicht eindeutig". Deshalb
   * fragt der Dialog die Zusatzwahl gleich mit ab.
   */
  antragsteller = [],
  objekte = []
}) {
  const katalog = useMemo(katalogFlach, []);
  // Getroffene Wahl je Dokument — erst „Übernehmen" schreibt sie fort.
  const [wahl, setWahl] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  // Links steht immer EIN Dokument — bei mehreren wechselt der Klick auf die
  // Karte. Start: das erste offene Dokument.
  const [aktivId, setAktivId] = useState(offene[0]?.dokId ?? '');
  const aktivesDok = offene.find((d) => d.dokId === aktivId) ?? offene[0];

  /** Braucht die gewählte Kategorie noch eine Zusatzangabe? */
  const brauchtAt = (w) => w?.katalogTyp === 'antragsteller' && antragsteller.length > 1;
  const brauchtObjekt = (w) => w?.katalogTyp === 'immobile' && objekte.length > 1;
  /** Vollständig = Kategorie gewählt UND nötige Zusatzwahlen getroffen. */
  const istVollstaendig = (w) =>
    Boolean(w) && (!brauchtAt(w) || w.applicant) && (!brauchtObjekt(w) || w.objekt);

  const gewaehlteZahl = Object.values(wahl).filter(istVollstaendig).length;

  const uebernehmen = async () => {
    setLaeuft(true);
    try {
      for (const dok of offene) {
        const gewaehlt = wahl[dok.dokId];
        if (!istVollstaendig(gewaehlt)) continue;
        // eslint-disable-next-line no-await-in-loop
        await onUebernehmen?.(dok, gewaehlt);
      }
      onSchliessen?.();
    } finally {
      setLaeuft(false);
    }
  };

  if (!offene.length) return null;

  return (
    <Dialog open onClose={laeuft ? undefined : onSchliessen} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography component="div" fontSize={16} fontWeight={700}>
          Welches Dokument ist das?
        </Typography>
        <Typography component="div" fontSize={12.5} color="text.secondary">
          {offene.length} Dokument(e) konnte die Erkennung nicht sicher zuordnen. Wähle einen
          Vorschlag oder such die passende Kategorie selbst — zugeordnet wird erst auf deinen Klick.
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2} mt={1} alignItems="stretch">
          {/* Vorschau links — das aktive Dokument, lesbar neben der Entscheidung. */}
          <Box
            sx={{
              flex: '1 1 55%',
              minWidth: 0,
              position: { md: 'sticky' },
              top: 0,
              alignSelf: { md: 'flex-start' },
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              overflow: 'hidden',
              height: { xs: 340, md: '68vh' },
              display: 'flex',
              flexDirection: 'column',
              bgcolor: '#fff'
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              gap={0.75}
              sx={{ px: 1.25, py: 0.75, borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}
            >
              <Icon icon="tabler:eye" width={14} />
              <Typography fontSize={12} fontWeight={700} noWrap title={aktivesDok?.name}>
                {aktivesDok?.name}
              </Typography>
            </Stack>
            <Box sx={{ flex: 1, minHeight: 0 }}>
              <DokumentVorschau dok={aktivesDok} />
            </Box>
          </Box>

          {/* Entscheidungen rechts. */}
          <Stack gap={2.5} sx={{ flex: '1 1 45%', minWidth: { md: 380 } }}>
            {offene.map((dok) => (
              <Box
                key={dok.dokId}
                onClickCapture={() => setAktivId(dok.dokId)}
                sx={{
                  border: `1px solid ${
                    offene.length > 1 && dok.dokId === aktivesDok?.dokId ? '#0177b3' : '#e2e8f0'
                  }`,
                  borderRadius: '6px',
                  p: 1.75
                }}
              >
                <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
                  <Icon icon="tabler:file-text" width={16} />
                  <Typography fontSize={13} fontWeight={700}>
                    {dok.name}
                  </Typography>
                  {dok.dokumentTyp && (
                    <Chip
                      size="small"
                      label={`erkannt: ${dok.dokumentTyp}`}
                      sx={{ fontSize: 11, height: 20 }}
                    />
                  )}
                </Stack>

                <Stack gap={0.75} mt={1.25}>
                  {dok.vorschlaege?.map((v) => {
                    const aktiv = wahl[dok.dokId]?.presetId === v.presetId;

                    return (
                      <Box
                        key={v.presetId}
                        onClick={() => setWahl((a) => ({ ...a, [dok.dokId]: v }))}
                        sx={{
                          cursor: 'pointer',
                          border: `1px solid ${aktiv ? '#0177b3' : '#e2e8f0'}`,
                          background: aktiv ? 'var(--ef-ton-blau)' : 'transparent',
                          borderRadius: '5px',
                          px: 1.25,
                          py: 0.9
                        }}
                      >
                        <Stack direction="row" alignItems="center" gap={1}>
                          <Icon
                            icon={aktiv ? 'tabler:circle-check-filled' : 'tabler:circle'}
                            width={15}
                            color={aktiv ? '#0177b3' : '#94a3b8'}
                          />
                          <Typography fontSize={12.5} fontWeight={600}>
                            {v.katalogName}
                          </Typography>
                          <Typography fontSize={11} color="text.secondary">
                            {v.katalogTyp}
                          </Typography>
                        </Stack>
                        {v.begruendung && (
                          <Typography fontSize={11.5} color="text.secondary" ml={3}>
                            {v.begruendung}
                          </Typography>
                        )}
                      </Box>
                    );
                  })}
                </Stack>

                <Divider sx={{ my: 1.25 }}>
                  <Typography fontSize={11} color="text.secondary">
                    oder Kategorie selbst wählen
                  </Typography>
                </Divider>

                <Autocomplete
                  size="small"
                  options={katalog}
                  groupBy={(o) => o.katalogTyp}
                  getOptionLabel={(o) => o.katalogName ?? ''}
                  isOptionEqualToValue={(a, b) => a.presetId === b.presetId}
                  value={katalog.find((k) => k.presetId === wahl[dok.dokId]?.presetId) ?? null}
                  onChange={(e, wert) => setWahl((a) => ({ ...a, [dok.dokId]: wert || undefined }))}
                  renderInput={(p) => (
                    <TextField {...p} placeholder="Katalog durchsuchen …" size="small" />
                  )}
                />

                {/* Zusatzwahl, sobald die Kategorie sie erfordert — sonst liefe
                  die Ablage auf „Zielsektion nicht eindeutig" (Konzept-Punkt 4). */}
                {brauchtAt(wahl[dok.dokId]) && (
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Antragsteller"
                    value={wahl[dok.dokId]?.applicant ?? ''}
                    onChange={(e) =>
                      setWahl((a) => ({
                        ...a,
                        [dok.dokId]: { ...a[dok.dokId], applicant: e.target.value }
                      }))
                    }
                    sx={{ mt: 1.25 }}
                  >
                    {antragsteller.map((at) => (
                      <MenuItem key={at.applicant} value={at.applicant}>
                        {at.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
                {brauchtObjekt(wahl[dok.dokId]) && (
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Bestandsobjekt"
                    value={wahl[dok.dokId]?.objekt ?? ''}
                    onChange={(e) =>
                      setWahl((a) => ({
                        ...a,
                        [dok.dokId]: { ...a[dok.dokId], objekt: e.target.value }
                      }))
                    }
                    sx={{ mt: 1.25 }}
                  >
                    {objekte.map((o) => (
                      <MenuItem key={o} value={o}>
                        {o}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Box>
            ))}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Typography fontSize={12} color="text.secondary" mr="auto">
          {gewaehlteZahl} von {offene.length} entschieden
        </Typography>
        <Button onClick={onSchliessen} disabled={laeuft} sx={{ textTransform: 'none' }}>
          Später
        </Button>
        <Button
          variant="contained"
          onClick={uebernehmen}
          disabled={laeuft || !gewaehlteZahl}
          sx={{ textTransform: 'none', bgcolor: '#0177b3' }}
        >
          {gewaehlteZahl > 1 ? `${gewaehlteZahl} zuordnen` : 'Zuordnen'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
