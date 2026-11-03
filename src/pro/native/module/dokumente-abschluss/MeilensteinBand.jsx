// ─────────────────────────────────────────────────────────────────────────────
// FORTSCHRITTSBAND „Phasen" — die feine Prozesssicht in der Pro-Akte.
//
// Zeigt die 172 Meilensteine aus src/utils/meilensteinKatalog.js als Segmente
// je Stage-Gruppe (LEAD … VERLOREN, Reihenfolge und Farben aus stageKatalog.js,
// nur gelesen). Jede Gruppe ist aufklappbar; darin steht je Meilenstein
// Status, Beleg und ein Häkchen für die manuelle Setzung.
//
// ══ SCHREIBWEG (bewusst NUR dieser) ══════════════════════════════════════════
// Jede Setzung läuft über `aendere('proAnalyse.meilensteine.<key>', wert)` —
// EIN Feld je Meilenstein. Damit greift die bestehende Autosave-Pipeline der
// Fallseite (formDirty → Speichern → PATCH /loan-applications/:id/save), es
// entsteht kein zweiter Schreibpfad und kein bestehender Eintrag wird ersetzt.
//
// ══ MANUELL SCHLÄGT AUTOMATIK ════════════════════════════════════════════════
// Ein manuell gesetzter Meilenstein trägt quelle:'manuell' und wird von der
// Erkennung nie überschrieben (Regel in src/server/meilensteine/erkenne.js).
// Das Häkchen ist deshalb immer stärker als jeder KI-Vorschlag.
//
// ══ KI PRÜFEN ════════════════════════════════════════════════════════════════
// „KI prüfen" ruft POST /api/pro/meilensteine im TROCKENLAUF (Default) und
// zeigt die Vorschau. Erst „Übernehmen" schreibt: die Route wird mit
// uebernehmen:true erneut gerufen (Bibi-Wissenssenke) und die gelieferten
// Feldpfade werden hier über `aendere()` gesetzt. Vorschläge mit niedriger
// Konfidenz erscheinen getrennt und werden NICHT automatisch gesetzt.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import {
  MEILENSTEIN_BASIS_PFAD,
  meilensteinQuote,
  meilensteineJeGruppe,
  naechsteMeilensteine
} from '@/utils/meilensteinKatalog';

const GRUPPEN = meilensteineJeGruppe();

const ABSCHNITT_LABEL = {
  notar: 'Notar & Abwicklung',
  auszahlung: 'Auszahlung'
};

const ART_LABEL = {
  feld: 'aus Falldaten',
  dokument: 'aus Dokumenten',
  ereignis: 'aus Ereignissen',
  ki: 'per Bibi-KI',
  manuell: 'Häkchen'
};

const ART_ICON = {
  feld: 'tabler:database',
  dokument: 'tabler:file-check',
  ereignis: 'tabler:activity',
  ki: 'tabler:sparkles',
  manuell: 'tabler:hand-click'
};

/** Bearer des eingeloggten Suite-Nutzers (Muster: antragsturbo/datenquelle.js). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

async function meilensteineRufen(koerper) {
  const token = suiteToken();
  const antwort = await fetch('/api/pro/meilensteine', {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(koerper)
  });
  const daten = await antwort.json().catch(() => ({}));
  if (!antwort.ok) throw new Error(daten?.error || `HTTP ${antwort.status}`);

  return daten;
}

function Balken({ erreicht, gesamt, farbe }) {
  const prozent = gesamt ? Math.round((erreicht / gesamt) * 100) : 0;

  return (
    <Box>
      <LinearProgress
        variant="determinate"
        value={prozent}
        sx={{
          height: 6,
          borderRadius: 3,
          backgroundColor: `${farbe}22`,
          '& .MuiLinearProgress-bar': { backgroundColor: farbe }
        }}
      />
    </Box>
  );
}

export default function MeilensteinBand({ daten, aendere, fallId }) {
  const [offeneGruppe, setOffeneGruppe] = useState('');
  const [laden, setLaden] = useState(false);
  const [vorschau, setVorschau] = useState(null);
  const [meldung, setMeldung] = useState(null);

  const stand = liesPfad(daten, MEILENSTEIN_BASIS_PFAD) ?? {};
  const quote = useMemo(() => meilensteinQuote(stand), [stand]);
  const naechste = useMemo(() => naechsteMeilensteine(stand, { anzahl: 3 }), [stand]);

  /** Manuelles Setzen/Zurücknehmen — feldweise, additiv. */
  const umschalten = (key, an) => {
    aendere(`${MEILENSTEIN_BASIS_PFAD}.${key}`, {
      status: an ? 'erreicht' : 'offen',
      am: new Date().toISOString(),
      beleg: an ? 'Manuell bestätigt' : 'Manuell zurückgenommen',
      quelle: 'manuell'
    });
  };

  const kiPruefen = async () => {
    if (!fallId) {
      setMeldung({ art: 'warning', text: 'Ohne Fall-ID ist keine Prüfung möglich.' });

      return;
    }
    setLaden(true);
    setMeldung(null);
    try {
      const ergebnis = await meilensteineRufen({ fallId, ki: true, trocken: true });
      setVorschau(ergebnis);
      if (!ergebnis.aenderungen.length && !ergebnis.vorschlaege.length) {
        setMeldung({ art: 'info', text: 'Keine neuen Meilensteine erkennbar.' });
      }
    } catch (fehler) {
      setMeldung({ art: 'error', text: fehler?.message || 'Prüfung fehlgeschlagen' });
    } finally {
      setLaden(false);
    }
  };

  const uebernehmen = async () => {
    setLaden(true);
    try {
      const ergebnis = await meilensteineRufen({ fallId, ki: true, uebernehmen: true });
      ergebnis.aenderungen.forEach((a) => aendere(a.pfad, a.wert));
      setVorschau(null);
      setMeldung({
        art: 'success',
        text: `${ergebnis.aenderungen.length} Meilenstein(e) übernommen — Speichern läuft über die Akte.`
      });
    } catch (fehler) {
      setMeldung({ art: 'error', text: fehler?.message || 'Übernahme fehlgeschlagen' });
    } finally {
      setLaden(false);
    }
  };

  return (
    <Box
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '10px',
        padding: '14px 16px',
        background: 'var(--ef-karte)'
      }}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
        <Icon icon="tabler:route" width={18} color="#0177b3" />
        <Typography fontSize={14.5} fontWeight={800} color="var(--ef-tinte)">
          Phasen — Meilensteine
        </Typography>
        <Chip
          size="small"
          label={`${quote.erreicht}/${quote.gesamt}`}
          sx={{ background: '#0177b31a', color: '#016192', fontWeight: 700, height: 20 }}
        />
        {quote.stoerfaelle.length > 0 && (
          <Chip
            size="small"
            label={`${quote.stoerfaelle.length} Störfall/Störfälle`}
            sx={{ background: '#C0392B1a', color: '#C0392B', fontWeight: 700, height: 20 }}
          />
        )}
        <Box ml="auto">
          <Button
            size="small"
            variant="outlined"
            disabled={laden}
            onClick={kiPruefen}
            startIcon={
              laden ? <CircularProgress size={14} /> : <Icon icon="tabler:sparkles" width={16} />
            }
            sx={{ textTransform: 'none' }}>
            KI prüfen
          </Button>
        </Box>
      </Stack>

      <Typography fontSize={13.5} color="text.secondary" mb={1.5}>
        Feine Sicht auf {quote.gesamt} Prozessschritte (ohne Störfälle). Die groben acht Stages
        bleiben unberührt — hier wird nur additiv unter <code>proAnalyse.meilensteine</code>{' '}
        festgehalten.
      </Typography>

      {meldung && (
        <Alert severity={meldung.art} sx={{ mb: 1.5 }} onClose={() => setMeldung(null)}>
          {meldung.text}
        </Alert>
      )}

      {/* ── Segmentband ──────────────────────────────────────────────────────── */}
      <Stack direction="row" gap={1} flexWrap="wrap" mb={1.5}>
        {GRUPPEN.map((g) => {
          const q = quote.jeGruppe[g.id] ?? { erreicht: 0, gesamt: g.meilensteine.length };
          const aktiv = offeneGruppe === g.id;

          return (
            <Box
              key={g.id}
              onClick={() => setOffeneGruppe(aktiv ? '' : g.id)}
              sx={{
                cursor: 'pointer',
                flex: '1 1 130px',
                minWidth: 130,
                border: `1px solid ${aktiv ? g.farbe : '#E5E7EB'}`,
                borderRadius: '8px',
                padding: '8px 10px',
                background: aktiv ? `${g.farbe}0f` : '#fff'
              }}>
              <Stack direction="row" alignItems="center" gap={0.75} mb={0.5}>
                {g.icon && <Icon icon={g.icon} width={14} color={g.farbe} />}
                <Typography fontSize={13.5} fontWeight={700} color={g.farbe} noWrap>
                  {g.label}
                </Typography>
                <Typography fontSize={12.5} color="text.secondary" ml="auto">
                  {q.erreicht}/{q.gesamt}
                </Typography>
              </Stack>
              <Balken erreicht={q.erreicht} gesamt={q.gesamt} farbe={g.farbe} />
            </Box>
          );
        })}
      </Stack>

      {/* ── Nächste Schritte ─────────────────────────────────────────────────── */}
      {naechste.length > 0 && (
        <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1}>
          <Typography fontSize={13.5} fontWeight={700} color="text.secondary">
            Als Nächstes:
          </Typography>
          {naechste.map((m) => (
            <Chip
              key={m.key}
              size="small"
              label={m.label}
              icon={<Icon icon={ART_ICON[m.erkennung.art]} width={13} />}
              sx={{ height: 22, fontSize: '0.72rem' }}
            />
          ))}
        </Stack>
      )}

      {/* ── Einzelliste der aufgeklappten Gruppe ─────────────────────────────── */}
      {GRUPPEN.map((g) => (
        <Collapse key={g.id} in={offeneGruppe === g.id} unmountOnExit>
          <Box sx={{ borderTop: '1px solid #F3F4F6', pt: 1, mt: 1 }}>
            {g.abschnitte.map((abschnitt) => (
              <Box key={abschnitt.id || 'basis'} mb={1}>
                {abschnitt.id && (
                  <Typography fontSize={12.5} fontWeight={800} color={g.farbe} mb={0.5}>
                    {ABSCHNITT_LABEL[abschnitt.id] ?? abschnitt.id}
                  </Typography>
                )}
                {abschnitt.meilensteine.map((m) => {
                  const eintrag = stand[m.key];
                  const erreicht = eintrag?.status === 'erreicht';

                  return (
                    <Stack
                      key={m.key}
                      direction="row"
                      alignItems="flex-start"
                      gap={0.5}
                      sx={{
                        py: 0.25,
                        borderBottom: '1px dashed #F3F4F6',
                        opacity: erreicht ? 1 : 0.85
                      }}>
                      <Tooltip
                        arrow
                        title={
                          eintrag?.quelle === 'manuell'
                            ? 'Manuell gesetzt — die Automatik überschreibt das nicht'
                            : 'Manuell bestätigen'
                        }>
                        <Checkbox
                          size="small"
                          checked={erreicht}
                          onChange={(e) => umschalten(m.key, e.target.checked)}
                          sx={{ p: 0.5 }}
                        />
                      </Tooltip>
                      <Box flexGrow={1} minWidth={0}>
                        <Stack direction="row" alignItems="center" gap={0.5} flexWrap="wrap">
                          <Typography
                            fontSize={14}
                            fontWeight={erreicht ? 700 : 500}
                            color={erreicht ? '#111827' : 'text.secondary'}>
                            {m.label}
                          </Typography>
                          {m.martin && (
                            <Tooltip title="Von Martin wörtlich benannt" arrow>
                              <Box component="span" sx={{ color: '#B26A00', fontSize: 12.5 }}>
                                ★
                              </Box>
                            </Tooltip>
                          )}
                          {m.stoerfall && (
                            <Chip
                              size="small"
                              label="Störfall"
                              sx={{
                                height: 16,
                                fontSize: '0.62rem',
                                background: '#C0392B1a',
                                color: '#C0392B'
                              }}
                            />
                          )}
                          <Tooltip title={m.quelle} arrow>
                            <Chip
                              size="small"
                              label={ART_LABEL[m.erkennung.art]}
                              sx={{ height: 16, fontSize: '0.62rem' }}
                            />
                          </Tooltip>
                          {eintrag?.quelle && (
                            <Typography fontSize={12} color="text.secondary">
                              ({eintrag.quelle})
                            </Typography>
                          )}
                        </Stack>
                        {erreicht && eintrag?.beleg && (
                          <Typography fontSize={12.5} color="text.secondary">
                            {eintrag.beleg}
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                  );
                })}
              </Box>
            ))}
          </Box>
        </Collapse>
      ))}

      {/* ── Vorschau-Dialog (Trockenlauf) ────────────────────────────────────── */}
      <Dialog open={Boolean(vorschau)} onClose={() => setVorschau(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontSize: 16, fontWeight: 800 }}>
          Erkennung — Vorschau (nichts gespeichert)
        </DialogTitle>
        <DialogContent dividers>
          {vorschau && (
            <>
              <Typography fontSize={14} mb={1}>
                Quellen: {vorschau.quelleVerfuegbar.dokumente ?? 0} Dokumente,{' '}
                {vorschau.quelleVerfuegbar.anforderungen ?? 0} Anforderungen,{' '}
                {vorschau.quelleVerfuegbar.easyhypoFall ? 'EP2-Fall verknüpft' : 'kein EP2-Fall'}.
                {vorschau.ki.gelaufen ? ' KI-Schicht gelaufen.' : ' KI-Schicht nicht gelaufen.'}
              </Typography>

              <Typography fontSize={14} fontWeight={800} mb={0.5}>
                Wird gesetzt ({vorschau.aenderungen.length})
              </Typography>
              {vorschau.aenderungen.length === 0 && (
                <Typography fontSize={13.5} color="text.secondary" mb={1}>
                  Keine neuen Treffer.
                </Typography>
              )}
              {vorschau.aenderungen.map((a) => (
                <Box key={a.key} mb={0.75}>
                  <Typography fontSize={14} fontWeight={700}>
                    {a.label}{' '}
                    <Typography component="span" fontSize={12.5} color="text.secondary">
                      ({a.wert.quelle})
                    </Typography>
                  </Typography>
                  <Typography fontSize={12.5} color="text.secondary">
                    {a.wert.beleg}
                  </Typography>
                </Box>
              ))}

              {vorschau.vorschlaege.length > 0 && (
                <>
                  <Typography fontSize={14} fontWeight={800} mt={1.5} mb={0.5}>
                    Nur Vorschlag — Konfidenz zu niedrig ({vorschau.vorschlaege.length})
                  </Typography>
                  {vorschau.vorschlaege.map((v) => (
                    <Typography key={v.key} fontSize={12.5} color="text.secondary">
                      {v.label} — {v.beleg} ({v.konfidenz})
                    </Typography>
                  ))}
                </>
              )}

              {vorschau.geschuetzt.length > 0 && (
                <>
                  <Typography fontSize={14} fontWeight={800} mt={1.5} mb={0.5}>
                    Geschützt, bleibt unverändert ({vorschau.geschuetzt.length})
                  </Typography>
                  {vorschau.geschuetzt.map((g) => (
                    <Typography key={g.key} fontSize={12.5} color="text.secondary">
                      {g.key} — {g.grund}
                    </Typography>
                  ))}
                </>
              )}

              {vorschau.hinweise.length > 0 && (
                <Alert severity="info" sx={{ mt: 1.5 }}>
                  {vorschau.hinweise.join(' · ')}
                </Alert>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVorschau(null)} sx={{ textTransform: 'none' }}>
            Abbrechen
          </Button>
          <Button
            variant="contained"
            disabled={laden || !vorschau?.aenderungen?.length}
            onClick={uebernehmen}
            sx={{ textTransform: 'none' }}>
            Übernehmen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
