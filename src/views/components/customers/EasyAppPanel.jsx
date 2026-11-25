import { Icon } from '@iconify/react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import {
  fallBezeichnung,
  kontoStatus,
  rolleText,
  selbstauskunftStatus,
  versandChip,
  versandProblem,
  vorbelegungAusKontakten,
  zeit
} from '@/moduleNativ/app/kundenAppHelfer';
import {
  codeErneuern,
  einladen,
  kontenLaden,
  nachrichtSenden,
  nachrichtenLaden,
  selbstauskuenfteLaden,
  selbstauskunftUebernommen
} from '@/moduleNativ/app/kundenAppQuelle';
import { antwortZeilen } from '@/moduleNativ/app/selbstauskunftLabels';
import { CustomerGetContacts, loanApplications } from '@/services/api/private/Customer';

/**
 * ── EasyApp-Panel der Kundenakte (Vorserie, 06.09.2026) ──────────────────────
 *
 * Berater-Seite der Endkunden-App: Karte unter den Kundennotizen (über
 * CustomerLayout auf jeder Unterseite der Akte). Zeigt die App-Konten des
 * Kunden, lädt ein, schickt neue Codes, bietet den Chat und die eingereichte
 * Selbstauskunft — alles über /api/app/berater/** (moduleNativ/app/
 * kundenAppQuelle.js). Server-API: docs/APP-API.md, Abschnitt „Berater".
 *
 * Bauform 1:1 wie KundenNotizen.jsx: Auf-/Zuklappen mit localStorage-Merker
 * (nur das Flag, nie Kundendaten), Fehler mit Servertext sichtbar, feste
 * deutsche Texte (kein Translations — Vorserie).
 *
 * Fallauswahl im Einladungsdialog: Liste aus GET /customers/:id/loan-applications
 * (loanApplications() aus services/api/private/Customer.js). Die Liste trägt
 * keine Objektadresse — die Bezeichnung ist deshalb Fall-Nr. · Zweck · Art ·
 * Datum (kundenAppHelfer.fallBezeichnung); ist die Liste leer oder der Abruf
 * scheitert, bleibt ein freies Feld „Fall-Id".
 */

const SPEICHER = 'ef-easyapp-offen';

const KNOPF = { borderRadius: '4px', textTransform: 'none', fontSize: 12 };
const FELD = { sx: { borderRadius: '4px', fontSize: 13 } };

function KleinerChip({ label, farbe, hintergrund, icon }) {
  return (
    <Chip
      size="small"
      label={label}
      icon={icon ? <Icon icon={icon} width={12} /> : undefined}
      sx={{
        height: 20,
        borderRadius: '4px',
        fontSize: 11,
        color: farbe,
        bgcolor: hintergrund,
        '& .MuiChip-icon': { color: farbe, ml: '6px' }
      }}
    />
  );
}

function VersandChips({ versand, mailStatus, smsStatus }) {
  const mail = versandChip('mail', versand?.mail?.status ?? mailStatus);
  const sms = versandChip('sms', versand?.sms?.status ?? smsStatus);
  if (!mail && !sms) return null;

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {mail && <KleinerChip {...mail} icon="tabler:mail" />}
      {sms && <KleinerChip {...sms} icon="tabler:device-mobile-message" />}
    </Stack>
  );
}

/* ── Einladungsdialog ──────────────────────────────────────────────────────── */

function EinladenDialog({ kundeId, offen, onClose, onErfolg }) {
  const kunde = useSelector((state) => state.customer?.customer);
  const [werte, setWerte] = useState({
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    loanApplicationId: ''
  });
  const [faelle, setFaelle] = useState([]);
  const [faelleLaden, setFaelleLaden] = useState(false);
  const [faelleFehler, setFaelleFehler] = useState('');
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState('');
  const [ergebnis, setErgebnis] = useState(null);

  // Vorbelegung: Name aus dem Redux-Profil der Akte (CustomerMenu legt es
  // dort ab), E-Mail/Telefon aus der Kontaktliste — der Overview-Endpunkt
  // liefert keine contacts (Befund overview/index.jsx, 17.08.2026).
  useEffect(() => {
    if (!offen || !kundeId) return undefined;
    let aktiv = true;
    setErgebnis(null);
    setFehler('');
    const passt = kunde && (kunde._id === kundeId || kunde.id === kundeId);
    const stamm = passt ? (kunde.data ?? kunde) : null;
    setWerte((v) => ({
      ...v,
      vorname: stamm?.firstName ?? '',
      nachname: stamm?.lastName ?? ''
    }));
    CustomerGetContacts(kundeId)
      .then((r) => {
        if (!aktiv) return;
        const vor = vorbelegungAusKontakten(r?.success ? r?.data?.contacts : []);
        setWerte((v) => ({
          ...v,
          email: v.email || vor.email,
          telefon: v.telefon || vor.telefon
        }));
      })
      .catch(() => {
        /* Vorbelegung ist Komfort — ohne sie bleibt das Feld leer. */
      });

    setFaelleLaden(true);
    setFaelleFehler('');
    loanApplications(kundeId)
      .then((res) => {
        if (!aktiv) return;
        const roh = Array.isArray(res?.data?.applications) ? res.data.applications : null;
        if (!roh) {
          setFaelle([]);
          setFaelleFehler('Fallliste nicht verfügbar — bitte Fall-Id von Hand eintragen.');

          return;
        }
        const liste = roh.map(fallBezeichnung).filter((f) => f.id);
        setFaelle(liste);
        if (liste.length === 1) setWerte((v) => ({ ...v, loanApplicationId: liste[0].id }));
      })
      .catch(() => {
        if (aktiv) setFaelleFehler('Fallliste nicht verfügbar — bitte Fall-Id von Hand eintragen.');
      })
      .finally(() => {
        if (aktiv) setFaelleLaden(false);
      });

    return () => {
      aktiv = false;
    };
    // `kunde` bewusst nicht als Abhängigkeit: die Vorbelegung soll nur beim
    // Öffnen laufen, nicht bei jedem Store-Update Eingaben überschreiben.
  }, [offen, kundeId]);

  const setze = (feld) => (e) => setWerte((v) => ({ ...v, [feld]: e.target.value }));

  const gueltig =
    werte.vorname.trim() && werte.nachname.trim() && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(werte.email);

  async function absenden() {
    if (!gueltig || sendet) return;
    setSendet(true);
    setFehler('');
    try {
      const d = await einladen({
        externeKundeId: kundeId,
        loanApplicationId: werte.loanApplicationId.trim(),
        email: werte.email.trim(),
        telefon: werte.telefon.trim(),
        vorname: werte.vorname.trim(),
        nachname: werte.nachname.trim()
      });
      setErgebnis(d);
      onErfolg?.();
    } catch (e) {
      setFehler(e?.message ?? 'Einladung konnte nicht gesendet werden');
    } finally {
      setSendet(false);
    }
  }

  function schliessen() {
    setErgebnis(null);
    setFehler('');
    onClose();
  }

  return (
    <Dialog open={offen} onClose={schliessen} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontSize: 15, fontWeight: 600 }}>In die EasyApp einladen</DialogTitle>
      <DialogContent>
        {ergebnis ? (
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity={versandProblem(ergebnis.versand) ? 'warning' : 'success'}>
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                Einladung für {ergebnis.konto?.email} angelegt.
              </Typography>
              <Typography sx={{ fontSize: 12 }}>
                Code gültig bis {zeit(ergebnis.konto?.einladungLaeuftAb) || '—'}.
              </Typography>
            </Alert>
            <VersandChips versand={ergebnis.versand} />
            {versandProblem(ergebnis.versand) && (
              <Typography sx={{ fontSize: 12, color: 'warning.main' }}>
                Mindestens ein Kanal hat nicht zugestellt. Prüfen Sie E-Mail-/SMS-Konfiguration bzw.
                die Mobilnummer und senden Sie den Code ggf. erneut.
              </Typography>
            )}
          </Stack>
        ) : (
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField
                size="small"
                label="Vorname"
                value={werte.vorname}
                onChange={setze('vorname')}
                InputProps={FELD}
                fullWidth
              />
              <TextField
                size="small"
                label="Nachname"
                value={werte.nachname}
                onChange={setze('nachname')}
                InputProps={FELD}
                fullWidth
              />
            </Stack>
            <TextField
              size="small"
              label="E-Mail"
              type="email"
              value={werte.email}
              onChange={setze('email')}
              InputProps={FELD}
              helperText="Login-Kennung des Kunden in der App"
            />
            <TextField
              size="small"
              label="Mobilnummer (für SMS-Code)"
              value={werte.telefon}
              onChange={setze('telefon')}
              InputProps={FELD}
            />
            {faelle.length > 0 ? (
              <TextField
                select
                size="small"
                label="Fall"
                value={werte.loanApplicationId}
                onChange={setze('loanApplicationId')}
                InputProps={FELD}
                helperText="Der Kunde sieht in der App diesen Fall zuerst."
              >
                <MenuItem value="" sx={{ fontSize: 13 }}>
                  <em>Ohne Fall</em>
                </MenuItem>
                {faelle.map((f) => (
                  <MenuItem key={f.id} value={f.id} sx={{ fontSize: 13 }}>
                    {f.label}
                  </MenuItem>
                ))}
              </TextField>
            ) : (
              <TextField
                size="small"
                label="Fall-Id (optional)"
                value={werte.loanApplicationId}
                onChange={setze('loanApplicationId')}
                InputProps={FELD}
                helperText={
                  faelleLaden
                    ? 'Fälle werden geladen…'
                    : faelleFehler ||
                      'Kein Fall in der Akte gefunden. Die Id steht in der Adresszeile der Fallansicht (/easybaufi/<Id>).'
                }
              />
            )}
            {fehler && <Alert severity="error">{fehler}</Alert>}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {ergebnis ? (
          <Button size="small" variant="contained" onClick={schliessen} sx={KNOPF}>
            Schließen
          </Button>
        ) : (
          <>
            <Button size="small" onClick={schliessen} sx={KNOPF}>
              Abbrechen
            </Button>
            <Button
              size="small"
              variant="contained"
              disabled={!gueltig || sendet}
              onClick={absenden}
              startIcon={<Icon icon="tabler:send" width={14} />}
              sx={KNOPF}
            >
              {sendet ? 'Sendet…' : 'Einladung senden'}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

/* ── Chat ──────────────────────────────────────────────────────────────────── */

function ChatBereich({ konto }) {
  const [nachrichten, setNachrichten] = useState([]);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [text, setText] = useState('');
  const [sendet, setSendet] = useState(false);
  const ende = useRef(null);

  const neuLaden = useCallback(async () => {
    setFehler('');
    try {
      const d = await nachrichtenLaden(konto.id);
      setNachrichten(d?.nachrichten ?? []);
    } catch (e) {
      setFehler(e?.message ?? 'Nachrichten konnten nicht geladen werden');
    } finally {
      setLaden(false);
    }
  }, [konto.id]);

  useEffect(() => {
    setLaden(true);
    neuLaden();
  }, [neuLaden]);

  useEffect(() => {
    ende.current?.scrollIntoView?.({ block: 'nearest' });
  }, [nachrichten.length]);

  async function senden() {
    const inhalt = text.trim();
    if (!inhalt || sendet) return;
    setSendet(true);
    setFehler('');
    try {
      await nachrichtSenden(konto.id, inhalt, konto.faelle?.[0] ?? '');
      setText('');
      await neuLaden();
    } catch (e) {
      setFehler(e?.message ?? 'Nachricht konnte nicht gesendet werden');
    } finally {
      setSendet(false);
    }
  }

  return (
    <Box sx={{ mt: 2, borderTop: '1px solid', borderColor: 'divider', pt: 2 }}>
      <Box
        sx={{
          maxHeight: 280,
          overflowY: 'auto',
          px: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1
        }}
      >
        {laden ? (
          <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>Lädt…</Typography>
        ) : nachrichten.length === 0 ? (
          <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>
            Noch keine Nachrichten.
          </Typography>
        ) : (
          nachrichten.map((n) => {
            const eigene = n.von === 'berater';

            return (
              <Box
                key={n.id}
                sx={{
                  alignSelf: eigene ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  px: 2,
                  py: 1,
                  borderRadius: '8px',
                  bgcolor: eigene ? 'primary.main' : 'action.hover',
                  color: eigene ? 'primary.contrastText' : 'text.primary'
                }}
              >
                <Typography sx={{ fontSize: 13, whiteSpace: 'pre-wrap' }}>{n.text}</Typography>
                <Typography sx={{ fontSize: 10, opacity: 0.75, mt: 0.5 }}>
                  {eigene ? n.autorName || 'Sie' : `${konto.vorname} ${konto.nachname}`.trim()} ·{' '}
                  {zeit(n.zeitpunkt)}
                </Typography>
              </Box>
            );
          })
        )}
        <div ref={ende} />
      </Box>
      {fehler && (
        <Typography sx={{ mt: 1, fontSize: 12, color: 'error.main' }}>{fehler}</Typography>
      )}
      <Stack direction="row" spacing={1} sx={{ mt: 2 }} alignItems="flex-end">
        <TextField
          multiline
          maxRows={4}
          size="small"
          fullWidth
          placeholder="Nachricht an den Kunden…"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 2000))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) senden();
          }}
          InputProps={FELD}
        />
        <Button
          size="small"
          variant="contained"
          disabled={!text.trim() || sendet}
          onClick={senden}
          sx={{ ...KNOPF, whiteSpace: 'nowrap' }}
        >
          {sendet ? 'Sendet…' : 'Senden'}
        </Button>
      </Stack>
      <Typography sx={{ mt: 1, fontSize: 11, color: 'text.disabled' }}>
        Der Kunde wird per Push in der App benachrichtigt. Strg+Enter sendet.
      </Typography>
    </Box>
  );
}

/* ── Selbstauskunft ────────────────────────────────────────────────────────── */

function SelbstauskunftBereich({ konto, onGeaendert }) {
  const [liste, setListe] = useState([]);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [arbeitet, setArbeitet] = useState('');

  useEffect(() => {
    let aktiv = true;
    setLaden(true);
    setFehler('');
    selbstauskuenfteLaden(konto.id)
      .then((d) => {
        if (aktiv) setListe(d?.selbstauskuenfte ?? []);
      })
      .catch((e) => {
        if (aktiv) setFehler(e?.message ?? 'Selbstauskunft konnte nicht geladen werden');
      })
      .finally(() => {
        if (aktiv) setLaden(false);
      });

    return () => {
      aktiv = false;
    };
  }, [konto.id]);

  async function markieren(sa, uebernommen) {
    setArbeitet(sa.loanApplicationId);
    setFehler('');
    try {
      const d = await selbstauskunftUebernommen(konto.id, sa.loanApplicationId, uebernommen);
      setListe(d?.selbstauskuenfte ?? []);
      onGeaendert?.();
    } catch (e) {
      setFehler(e?.message ?? 'Markierung konnte nicht gespeichert werden');
    } finally {
      setArbeitet('');
    }
  }

  return (
    <Box sx={{ mt: 2, borderTop: '1px solid', borderColor: 'divider', pt: 2 }}>
      {fehler && (
        <Typography sx={{ mb: 1, fontSize: 12, color: 'error.main' }}>{fehler}</Typography>
      )}
      {laden ? (
        <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>Lädt…</Typography>
      ) : liste.length === 0 ? (
        <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>
          Der Kunde hat die Selbstauskunft in der App noch nicht begonnen.
        </Typography>
      ) : (
        liste.map((sa) => {
          const zeilen = antwortZeilen(sa.antworten);
          let letzterAbschnitt = '';

          return (
            <Box key={sa.loanApplicationId || 'ohne-fall'} sx={{ mb: 3 }}>
              <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap" useFlexGap>
                <Typography sx={{ fontSize: 12, fontWeight: 600, flex: 1 }}>
                  Fall {sa.loanApplicationId || '—'}
                </Typography>
                <KleinerChip
                  label={selbstauskunftStatus(sa)}
                  farbe={
                    sa.uebernommenAm ? '#1b7f4b' : sa.status === 'gesendet' ? '#8a5a00' : '#555'
                  }
                  hintergrund={
                    sa.uebernommenAm
                      ? 'rgba(27,127,75,.10)'
                      : sa.status === 'gesendet'
                        ? 'rgba(138,90,0,.10)'
                        : 'rgba(0,0,0,.06)'
                  }
                />
                <Button
                  size="small"
                  variant="outlined"
                  disabled={arbeitet === sa.loanApplicationId || sa.status !== 'gesendet'}
                  onClick={() => markieren(sa, !sa.uebernommenAm)}
                  sx={KNOPF}
                >
                  {sa.uebernommenAm ? 'Markierung aufheben' : 'Als übernommen markieren'}
                </Button>
              </Stack>
              {sa.status !== 'gesendet' && (
                <Typography sx={{ mt: 1, fontSize: 11, color: 'text.disabled' }}>
                  Entwurf — der Kunde hat noch nicht eingereicht; Stand {zeit(sa.aktualisiertAm)}.
                </Typography>
              )}
              <Table size="small" sx={{ mt: 1 }}>
                <TableBody>
                  {zeilen.map((z) => {
                    const neuerAbschnitt = z.abschnitt !== letzterAbschnitt;
                    letzterAbschnitt = z.abschnitt;

                    return (
                      <React.Fragment key={z.id}>
                        {neuerAbschnitt && (
                          <TableRow>
                            <TableCell
                              colSpan={2}
                              sx={{
                                fontSize: 11,
                                fontWeight: 600,
                                color: 'text.disabled',
                                textTransform: 'uppercase',
                                letterSpacing: '.04em',
                                borderBottom: 'none',
                                pt: 1.5,
                                pb: 0.5,
                                px: 0
                              }}
                            >
                              {z.abschnitt}
                            </TableCell>
                          </TableRow>
                        )}
                        <TableRow>
                          <TableCell
                            sx={{ fontSize: 12, color: 'text.secondary', px: 0, py: 0.75 }}
                          >
                            {z.frage}
                          </TableCell>
                          <TableCell
                            sx={{
                              fontSize: 12,
                              fontWeight: 600,
                              px: 0,
                              py: 0.75,
                              textAlign: 'right'
                            }}
                          >
                            {z.antwort}
                          </TableCell>
                        </TableRow>
                      </React.Fragment>
                    );
                  })}
                  {zeilen.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={2} sx={{ fontSize: 12, color: 'text.disabled', px: 0 }}>
                        Noch keine Antworten.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          );
        })
      )}
    </Box>
  );
}

/* ── Konto-Karte ───────────────────────────────────────────────────────────── */

function KontoKarte({ konto, onAktualisiert }) {
  const [bereich, setBereich] = useState('');
  const [arbeitet, setArbeitet] = useState(false);
  const [hinweis, setHinweis] = useState(null);
  const status = kontoStatus(konto);
  const name = `${konto.vorname ?? ''} ${konto.nachname ?? ''}`.trim() || konto.email;

  async function neuerCode() {
    if (arbeitet) return;
    setArbeitet(true);
    setHinweis(null);
    try {
      const d = await codeErneuern(konto.id);
      setHinweis({
        art: versandProblem(d?.versand) ? 'warning' : 'success',
        text: 'Neuer Code gesendet.',
        versand: d?.versand
      });
      onAktualisiert?.();
    } catch (e) {
      setHinweis({ art: 'error', text: e?.message ?? 'Code konnte nicht gesendet werden' });
    } finally {
      setArbeitet(false);
    }
  }

  const umschalten = (b) => {
    setBereich((v) => (v === b ? '' : b));
    if (b === 'chat' && bereich !== 'chat' && konto.ungelesen > 0) {
      // Die GET-Route markiert Kunden-Nachrichten als gelesen — Zähler nachziehen.
      setTimeout(() => onAktualisiert?.(), 800);
    }
  };

  return (
    <Box sx={{ py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{name}</Typography>
            <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
              {rolleText(konto.rolle)}
            </Typography>
            {konto.ungelesen > 0 && (
              <KleinerChip
                label={`${konto.ungelesen} ungelesen`}
                farbe="#fff"
                hintergrund="#b3261e"
                icon="tabler:message"
              />
            )}
          </Stack>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', wordBreak: 'break-all' }}>
            {konto.email}
            {konto.telefon ? ` · ${konto.telefon}` : ''}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
            <KleinerChip {...status} />
            <VersandChips mailStatus={konto.mailStatus} smsStatus={konto.smsStatus} />
            {konto.selbstauskunft && (
              <KleinerChip
                label={`Selbstauskunft: ${selbstauskunftStatus(konto.selbstauskunft)}`}
                farbe={konto.selbstauskunft.uebernommenAm ? '#1b7f4b' : '#8a5a00'}
                hintergrund={
                  konto.selbstauskunft.uebernommenAm ? 'rgba(27,127,75,.10)' : 'rgba(138,90,0,.10)'
                }
                icon="tabler:clipboard-text"
              />
            )}
          </Stack>
          {konto.faelle?.length > 0 && (
            <Typography sx={{ mt: 1, fontSize: 11, color: 'text.disabled' }}>
              Fall: {konto.faelle.join(', ')}
            </Typography>
          )}
        </Box>
      </Stack>

      {hinweis && (
        <Alert
          severity={hinweis.art}
          onClose={() => setHinweis(null)}
          sx={{ mt: 1.5, py: 0, fontSize: 12 }}
        >
          {hinweis.text}
          {hinweis.versand && (
            <Box sx={{ mt: 0.5 }}>
              <VersandChips versand={hinweis.versand} />
            </Box>
          )}
        </Alert>
      )}

      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
        {konto.status !== 'aktiv' && (
          <Button
            size="small"
            variant="outlined"
            disabled={arbeitet}
            onClick={neuerCode}
            startIcon={<Icon icon="tabler:refresh" width={13} />}
            sx={KNOPF}
          >
            {arbeitet ? 'Sendet…' : 'Neuen Code senden'}
          </Button>
        )}
        <Button
          size="small"
          variant={bereich === 'chat' ? 'contained' : 'outlined'}
          onClick={() => umschalten('chat')}
          startIcon={<Icon icon="tabler:message-2" width={13} />}
          sx={KNOPF}
        >
          {bereich === 'chat' ? 'Chat schließen' : 'Chat öffnen'}
        </Button>
        <Button
          size="small"
          variant={bereich === 'sa' ? 'contained' : 'outlined'}
          onClick={() => umschalten('sa')}
          startIcon={<Icon icon="tabler:clipboard-text" width={13} />}
          sx={KNOPF}
        >
          {bereich === 'sa' ? 'Selbstauskunft schließen' : 'Selbstauskunft ansehen'}
        </Button>
      </Stack>

      {bereich === 'chat' && <ChatBereich konto={konto} />}
      {bereich === 'sa' && <SelbstauskunftBereich konto={konto} onGeaendert={onAktualisiert} />}
    </Box>
  );
}

/* ── Panel ─────────────────────────────────────────────────────────────────── */

export default function EasyAppPanel({ kundeId }) {
  const [konten, setKonten] = useState([]);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [offen, setOffen] = useState(true);
  const [dialog, setDialog] = useState(false);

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

  const neuLaden = useCallback(async () => {
    if (!kundeId) return;
    setFehler('');
    try {
      const d = await kontenLaden(kundeId);
      setKonten(d?.konten ?? []);
    } catch (e) {
      setFehler(e?.message ?? 'App-Konten konnten nicht geladen werden');
    } finally {
      setLaden(false);
    }
  }, [kundeId]);

  useEffect(() => {
    // Beim ersten Rendern der Akte ist router.query.id noch leer — dann nicht
    // in einen Dauer-Ladezustand laufen (Muster KundenNotizen).
    if (!kundeId) {
      setLaden(false);

      return;
    }
    setLaden(true);
    neuLaden();
  }, [kundeId, neuLaden]);

  const ungelesen = useMemo(() => konten.reduce((s, k) => s + (k.ungelesen ?? 0), 0), [konten]);

  return (
    <Card
      sx={{
        mt: 4,
        p: 3,
        borderRadius: '6px',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none'
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        <Icon icon="tabler:device-mobile" width={18} />
        <Typography sx={{ fontWeight: 600, fontSize: 14, flex: 1 }}>EasyApp</Typography>
        {ungelesen > 0 && (
          <Tooltip title="Ungelesene Nachrichten aus der App">
            <Chip
              size="small"
              label={ungelesen}
              icon={<Icon icon="tabler:message" width={13} />}
              sx={{
                height: 20,
                borderRadius: '4px',
                fontSize: 11,
                color: '#fff',
                bgcolor: '#b3261e',
                '& .MuiChip-icon': { color: '#fff' }
              }}
            />
          </Tooltip>
        )}
        {konten.length > 0 && (
          <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>{konten.length}</Typography>
        )}
        <IconButton size="small" onClick={umschalten} aria-label="EasyApp ein-/ausklappen">
          <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />
        </IconButton>
      </Stack>

      <Collapse in={offen}>
        <Box sx={{ mt: 2 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="tabler:user-plus" width={14} />}
            onClick={() => setDialog(true)}
            disabled={!kundeId}
            sx={KNOPF}
          >
            In die App einladen
          </Button>

          {fehler && (
            <Typography sx={{ mt: 2, fontSize: 12, color: 'error.main' }}>{fehler}</Typography>
          )}

          {laden ? (
            <Typography sx={{ mt: 2, fontSize: 12, color: 'text.disabled' }}>Lädt…</Typography>
          ) : konten.length === 0 ? (
            <Typography sx={{ mt: 2, fontSize: 12, color: 'text.disabled' }}>
              Noch kein App-Konto – laden Sie den Kunden ein.
            </Typography>
          ) : (
            <Stack sx={{ mt: 2 }}>
              {konten.map((k) => (
                <KontoKarte key={k.id} konto={k} onAktualisiert={neuLaden} />
              ))}
            </Stack>
          )}
        </Box>
      </Collapse>

      <EinladenDialog
        kundeId={kundeId}
        offen={dialog}
        onClose={() => setDialog(false)}
        onErfolg={neuLaden}
      />
    </Card>
  );
}
