import { Icon } from '@iconify/react';
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';

import Translations from '@/layouts/components/Translations';
import {
  NOTIZ_MAX_ZEICHEN,
  NOTIZ_TYPEN,
  NOTIZ_TYP_STANDARD,
  initialen,
  notizTyp,
  sortiere,
  verdichte,
  zeitpunkt
} from '@/moduleNativ/kunden/notizen';
import { notizAnlegen, notizLoeschen, notizenLaden } from '@/moduleNativ/kunden/notizenQuelle';

/**
 * ── Notizfeld der Kundenakte (Martin 30.08.2026) ─────────────────────────────
 *
 * Platzierung: linke Spalte, direkt unter dem Kundenmenü — genau der Platz, den
 * Martin markiert hat („hier ist noch platz für ein Kommentarfeld /
 * Notizfeld"). Über CustomerLayout eingebunden, steht die Karte damit auf JEDER
 * Unterseite der Akte (Übersicht, Kontaktdaten, Verträge, …) — eine Warnung am
 * Kunden soll man nicht nur in der Übersicht sehen.
 *
 * Zusammengeführt aus den beiden Vorbildern des Auftrags:
 *   • EasyBaufi/easyhypo (pages/kunden/[id].jsx): Verlauf mit Zeitstempel,
 *     Knopf „+ Notiz hinzufügen", Leertext „Für diesen Kunden wurden noch keine
 *     Notizen erstellt." — die zugehörigen Übersetzungen (CUSTOMERS.OVERVIEW.
 *     NOTES / ADD_NOTE / NO_NOTES) lagen bisher ungenutzt in den Sprachdateien.
 *   • AMEISE: Typ-Auswahl „Sonstiges | Info | Warnung", Autor am Eintrag,
 *     Löschkreuz rechts.
 *
 * Die AMEISE-Notizen selbst lassen sich NICHT einlesen (kein Endpunkt, Feld
 * fehlt in der Antwort — Befund im Kopf von moduleNativ/kunden/notizen.js);
 * deshalb steht am Fuß der Sprung in die AMEISE-Kundenansicht, sobald der Kunde
 * dort verknüpft ist.
 */

const SPEICHER = 'ef-kundennotizen-offen';

export default function KundenNotizen({ kundeId }) {
  const [notizen, setNotizen] = useState([]);
  const [ameiseLink, setAmeiseLink] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [offen, setOffen] = useState(true);
  const [formular, setFormular] = useState(false);
  const [typ, setTyp] = useState(NOTIZ_TYP_STANDARD);
  const [text, setText] = useState('');
  const [speichert, setSpeichert] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SPEICHER) === '0') setOffen(false);
    } catch {
      /* localStorage kann gesperrt sein — dann bleibt die Karte offen */
    }
  }, []);

  const umschalten = useCallback(() => {
    setOffen((vorher) => {
      const neu = !vorher;
      try {
        window.localStorage.setItem(SPEICHER, neu ? '1' : '0');
      } catch {
        /* egal */
      }

      return neu;
    });
  }, []);

  useEffect(() => {
    let aktiv = true;
    // Beim ersten Rendern der Akte ist router.query.id noch leer — dann NICHT
    // in einen Dauer-Ladezustand laufen, sondern erst laden, wenn die Id da ist.
    if (!kundeId) {
      setLaden(false);

      return undefined;
    }
    setLaden(true);
    setFehler('');
    notizenLaden(kundeId)
      .then((d) => {
        if (!aktiv) return;
        setNotizen(sortiere(d?.notizen ?? []));
        setAmeiseLink(d?.ameiseLink ?? null);
      })
      .catch((e) => {
        if (aktiv) setFehler(e?.message ?? 'Notizen konnten nicht geladen werden');
      })
      .finally(() => {
        if (aktiv) setLaden(false);
      });

    return () => {
      aktiv = false;
    };
  }, [kundeId]);

  async function speichern() {
    const inhalt = text.trim();
    if (!inhalt || speichert) return;
    setSpeichert(true);
    setFehler('');
    try {
      const d = await notizAnlegen(kundeId, { typ, text: inhalt });
      setNotizen((vorher) => sortiere([d.notiz, ...vorher]));
      setText('');
      setTyp(NOTIZ_TYP_STANDARD);
      setFormular(false);
    } catch (e) {
      setFehler(e?.message ?? 'Notiz konnte nicht gespeichert werden');
    } finally {
      setSpeichert(false);
    }
  }

  async function loeschen(id) {
    // Bewusst mit Rückfrage: in der AMEISE löscht das rote Kreuz sofort — hier
    // hängt an der Notiz die Beratungsspur.
    if (!window.confirm('Notiz wirklich löschen?')) return;
    try {
      await notizLoeschen(id);
      setNotizen((vorher) => vorher.filter((n) => n.id !== id));
    } catch (e) {
      setFehler(e?.message ?? 'Notiz konnte nicht gelöscht werden');
    }
  }

  const zahlen = verdichte(notizen);

  return (
    <Card
      sx={{
        mt: 4,
        p: 3,
        borderRadius: '6px',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none'
      }}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Icon icon="tabler:notes" width={18} />
        <Typography sx={{ fontWeight: 600, fontSize: 14, flex: 1 }}>
          <Translations text="CUSTOMERS.OVERVIEW.NOTES" />
        </Typography>
        {zahlen.warnungen > 0 && (
          <Chip
            size="small"
            label={zahlen.warnungen}
            icon={<Icon icon="tabler:alert-triangle" width={13} />}
            sx={{
              height: 20,
              borderRadius: '4px',
              fontSize: 11,
              color: notizTyp('warnung').farbe,
              bgcolor: notizTyp('warnung').hintergrund
            }}
          />
        )}
        {zahlen.gesamt > 0 && (
          <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>{zahlen.gesamt}</Typography>
        )}
        <IconButton size="small" onClick={umschalten} aria-label="Notizen ein-/ausklappen">
          <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />
        </IconButton>
      </Stack>

      <Collapse in={offen}>
        <Box sx={{ mt: 2 }}>
          {!formular && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon icon="tabler:plus" width={14} />}
              onClick={() => setFormular(true)}
              sx={{ borderRadius: '4px', textTransform: 'none', fontSize: 12 }}>
              <Translations text="CUSTOMERS.OVERVIEW.ADD_NOTE" />
            </Button>
          )}

          <Collapse in={formular}>
            <Stack spacing={2} sx={{ mb: 2 }}>
              <TextField
                select
                size="small"
                label="Typ"
                value={typ}
                onChange={(e) => setTyp(e.target.value)}
                InputProps={{ sx: { borderRadius: '4px', fontSize: 13 } }}>
                {NOTIZ_TYPEN.map((t) => (
                  <MenuItem key={t.key} value={t.key} sx={{ fontSize: 13 }}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Icon icon={t.icon} width={14} color={t.farbe} />
                      <span>{t.label}</span>
                    </Stack>
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                multiline
                minRows={3}
                size="small"
                label="Notiz"
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, NOTIZ_MAX_ZEICHEN))}
                placeholder="Gesprächsnotiz, Absprache, offener Punkt…"
                InputProps={{ sx: { borderRadius: '4px', fontSize: 13 } }}
              />
              <Stack direction="row" spacing={2}>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!text.trim() || speichert}
                  onClick={speichern}
                  sx={{ borderRadius: '4px', textTransform: 'none', fontSize: 12 }}>
                  {speichert ? 'Speichert…' : 'Speichern'}
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    setFormular(false);
                    setText('');
                  }}
                  sx={{ borderRadius: '4px', textTransform: 'none', fontSize: 12 }}>
                  Abbrechen
                </Button>
              </Stack>
            </Stack>
          </Collapse>

          {fehler && (
            <Typography sx={{ mt: 2, fontSize: 12, color: 'error.main' }}>{fehler}</Typography>
          )}

          {laden ? (
            <Typography sx={{ mt: 2, fontSize: 12, color: 'text.disabled' }}>Lädt…</Typography>
          ) : notizen.length === 0 ? (
            <Typography sx={{ mt: 2, fontSize: 12, color: 'text.disabled' }}>
              <Translations text="CUSTOMERS.OVERVIEW.NO_NOTES" />
            </Typography>
          ) : (
            <Stack sx={{ mt: 2 }}>
              {notizen.map((n, i) => {
                const t = notizTyp(n.typ);

                return (
                  <Stack
                    key={n.id}
                    direction="row"
                    spacing={2}
                    sx={{
                      py: 2,
                      borderTop: i ? '1px solid' : 'none',
                      borderColor: 'divider',
                      alignItems: 'flex-start'
                    }}>
                    <Tooltip title={n.autorName || n.autorEmail || ''}>
                      <Avatar
                        variant="rounded"
                        sx={{
                          width: 26,
                          height: 26,
                          borderRadius: '4px',
                          fontSize: 11,
                          bgcolor: t.hintergrund,
                          color: t.farbe
                        }}>
                        {initialen(n.autorName) || <Icon icon={t.icon} width={14} />}
                      </Avatar>
                    </Tooltip>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                        <Chip
                          size="small"
                          label={t.label}
                          sx={{
                            height: 18,
                            borderRadius: '4px',
                            fontSize: 10,
                            color: t.farbe,
                            bgcolor: t.hintergrund
                          }}
                        />
                        <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
                          {zeitpunkt(n.erstelltAm)}
                        </Typography>
                      </Stack>
                      <Typography
                        sx={{ fontSize: 13, color: 'text.secondary', whiteSpace: 'pre-wrap' }}>
                        {n.text}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => loeschen(n.id)}
                      aria-label="Notiz löschen">
                      <Icon icon="tabler:x" width={14} />
                    </IconButton>
                  </Stack>
                );
              })}
            </Stack>
          )}

          {ameiseLink && (
            <Tooltip title="Die AMEISE gibt ihre Kundennotizen nicht über die Schnittstelle heraus — dort nachsehen.">
              <Button
                size="small"
                href={ameiseLink}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<Icon icon="tabler:external-link" width={13} />}
                sx={{ mt: 2, borderRadius: '4px', textTransform: 'none', fontSize: 11 }}>
                Notizen in der AMEISE
              </Button>
            </Tooltip>
          )}
        </Box>
      </Collapse>
    </Card>
  );
}
