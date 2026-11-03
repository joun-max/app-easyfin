// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „Kriterien-Anfrage" — Banken um ihre Kriterienkataloge bitten.
//
// Halbautomatisch (Martin 01.10.2026): Bibi erzeugt Erstanfragen und Nachfass-
// Mails, der Vermittler gibt sie in der Freigabeliste frei (einzeln oder alle),
// Versand über sein eigenes Postfach. Antworten erkennt der Abgleich (Knopf
// oder EasyConnect-Takt); dann endet das Nachfassen, Anhänge landen als
// Dokument „Kriterien" an der Bank.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { Kachel } from '../banken/bausteine';
import { FARBEN } from '../banken/konstanten';
import { KRITERIENANFRAGE_HINWEIS } from '../banken/texte';
import {
  abbrechen,
  abgleichen,
  alsBeantwortet,
  anfragenLaden,
  entwuerfeAnlegen,
  entwurfAendern,
  freigeben,
  kandidatenLaden
} from './datenquelle';
import { STATUS_LABEL, STUFE_LABEL } from './logik';

const KLEIN = { size: 'small', fullWidth: true, InputProps: { sx: { fontSize: '.8rem' } } };
const datum = (d) => (d ? new Date(d).toLocaleDateString('de-DE') : '—');

const ANSICHTEN = [
  { key: 'freigabe', label: 'Freigabe', status: ['freigabe', 'fehler', 'sendet'] },
  { key: 'wartet', label: 'Wartet auf Antwort', status: ['wartet'] },
  { key: 'beantwortet', label: 'Beantwortet', status: ['beantwortet'] },
  { key: 'ende', label: 'Keine Antwort / beendet', status: ['eskaliert', 'abgebrochen'] }
];

/* ── Bankauswahl ──────────────────────────────────────────────────────────── */

function BankauswahlDialog({ offen, onSchliessen, onAngelegt }) {
  const [daten, setDaten] = React.useState(null);
  const [fehler, setFehler] = React.useState('');
  const [suche, setSuche] = React.useState('');
  const [kategorie, setKategorie] = React.useState('');
  const [nurNeue, setNurNeue] = React.useState(true);
  const [auswahl, setAuswahl] = React.useState(() => new Set());
  const [laeuft, setLaeuft] = React.useState(false);

  React.useEffect(() => {
    if (!offen) return;
    setDaten(null);
    setAuswahl(new Set());
    setFehler('');
    kandidatenLaden()
      .then(setDaten)
      .catch((e) => setFehler(e.message));
  }, [offen]);

  const kandidaten = daten?.kandidaten || [];
  const kategorien = [...new Set(kandidaten.map((k) => k.kategorie).filter(Boolean))].sort();
  const sichtbar = kandidaten.filter((k) => {
    if (nurNeue && k.anfrage && ['freigabe', 'sendet', 'wartet', 'fehler', 'beantwortet'].includes(k.anfrage.status)) return false;
    if (kategorie && k.kategorie !== kategorie) return false;
    const q = suche.trim().toLowerCase();

    return !q || k.bankName.toLowerCase().includes(q) || k.empfaenger.email.includes(q);
  });

  const umschalten = (id) =>
    setAuswahl((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);

      return n;
    });

  const anlegen = async () => {
    setLaeuft(true);
    setFehler('');
    try {
      const r = await entwuerfeAnlegen([...auswahl].map((bankId) => ({ bankId })));
      onAngelegt(r);
    } catch (e) {
      setFehler(e.message);
    } finally {
      setLaeuft(false);
    }
  };

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontSize: '.95rem', fontWeight: 700 }}>Banken für die Kriterien-Anfrage auswählen</DialogTitle>
      <DialogContent dividers>
        {fehler ? <Alert severity="error" sx={{ mb: 1.5 }}>{fehler}</Alert> : null}
        {!daten ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={22} />
          </Box>
        ) : (
          <>
            <Typography sx={{ fontSize: '.74rem', color: FARBEN.textLeise, mb: 1.5 }}>
              {kandidaten.length} Banken mit bekannter Adresse (EP2-Darlehensgeber-Verzeichnis + eigene
              Kontakte). Je Bank geht EINE Mail an das beste Postfach — bevorzugt ein als
              „Kreditentscheider" markierter Kontakt, sonst das Vermittler-/Kreditbetriebs-Postfach.
              {daten.ohneZuordnung ? ` ${daten.ohneZuordnung} Verzeichnis-Banken ließen sich keiner Bibi-Bank eindeutig zuordnen.` : ''}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} mb={1}>
              <TextField placeholder="Bank oder Adresse suchen …" value={suche} onChange={(e) => setSuche(e.target.value)} {...KLEIN} />
              <TextField select label="Kategorie" value={kategorie} onChange={(e) => setKategorie(e.target.value)} {...KLEIN} sx={{ minWidth: 200 }}>
                <MenuItem value="">Alle</MenuItem>
                {kategorien.map((k) => (
                  <MenuItem key={k} value={k}>{k}</MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1} mb={1}>
              <Checkbox size="small" checked={nurNeue} onChange={(e) => setNurNeue(e.target.checked)} />
              <Typography sx={{ fontSize: '.76rem' }}>nur Banken ohne laufende/beantwortete Anfrage</Typography>
              <Box sx={{ flex: 1 }} />
              <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setAuswahl(new Set(sichtbar.map((k) => k.bankId)))}>
                Alle {sichtbar.length} sichtbaren wählen
              </Button>
              <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setAuswahl(new Set())}>
                Keine
              </Button>
            </Stack>
            <Box sx={{ maxHeight: 420, overflowY: 'auto', border: `0.5px solid ${FARBEN.rahmen}`, borderRadius: 1 }}>
              {sichtbar.map((k) => (
                <Stack
                  key={k.bankId}
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ px: 1, py: 0.25, borderBottom: `0.5px solid ${FARBEN.rahmen}`, cursor: 'pointer' }}
                  onClick={() => umschalten(k.bankId)}
                >
                  <Checkbox size="small" checked={auswahl.has(k.bankId)} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: '.78rem', fontWeight: 500 }} noWrap>
                      {k.bankName}
                    </Typography>
                    <Typography sx={{ fontSize: '.68rem', color: FARBEN.textLeise }} noWrap>
                      {k.empfaenger.email} · {k.empfaenger.name || k.empfaenger.funktion}
                      {k.kategorie ? ` · ${k.kategorie}` : ''}
                    </Typography>
                  </Box>
                  {k.empfaenger.quelle === 'kreditentscheider' ? (
                    <Chip size="small" label="Kreditentscheider" color="warning" sx={{ height: 18, fontSize: '.62rem' }} />
                  ) : null}
                  {k.anfrage ? (
                    <Chip size="small" label={STATUS_LABEL[k.anfrage.status]} sx={{ height: 18, fontSize: '.62rem' }} />
                  ) : null}
                </Stack>
              ))}
              {!sichtbar.length ? (
                <Typography sx={{ fontSize: '.76rem', color: FARBEN.textLeise, p: 2 }}>Keine Bank in dieser Auswahl.</Typography>
              ) : null}
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button sx={{ textTransform: 'none' }} onClick={onSchliessen}>Abbrechen</Button>
        <Button
          variant="contained"
          disabled={!auswahl.size || laeuft}
          startIcon={laeuft ? <CircularProgress size={14} /> : null}
          sx={{ textTransform: 'none', bgcolor: FARBEN.primaer }}
          onClick={anlegen}
        >
          {auswahl.size} Entwürfe in die Freigabeliste
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ── Zeile der Freigabeliste ──────────────────────────────────────────────── */

function FreigabeZeile({ a, gewaehlt, onWaehlen, onGeaendert }) {
  const [offen, setOffen] = React.useState(false);
  const [entwurf, setEntwurf] = React.useState(a.entwurf);
  const [email, setEmail] = React.useState(a.empfaenger.email);
  const [fehler, setFehler] = React.useState('');
  const geaendert =
    entwurf.betreff !== a.entwurf.betreff || entwurf.text !== a.entwurf.text || email !== a.empfaenger.email;

  React.useEffect(() => {
    setEntwurf(a.entwurf);
    setEmail(a.empfaenger.email);
  }, [a]);

  const speichern = async () => {
    setFehler('');
    try {
      const { anfrage } = await entwurfAendern(a.id, {
        betreff: entwurf.betreff,
        text: entwurf.text,
        ...(email !== a.empfaenger.email ? { empfaengerEmail: email, empfaengerName: '' } : {})
      });
      onGeaendert(anfrage);
    } catch (e) {
      setFehler(e.message);
    }
  };

  return (
    <Paper variant="outlined" sx={{ borderColor: FARBEN.rahmen }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 1, py: 0.5 }}>
        <Checkbox size="small" checked={gewaehlt} disabled={a.status === 'sendet'} onChange={() => onWaehlen(a.id)} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography sx={{ fontSize: '.8rem', fontWeight: 600 }} noWrap>{a.bankName}</Typography>
            <Chip size="small" label={a.stufeLabel} color={a.stufe ? 'warning' : 'default'} sx={{ height: 18, fontSize: '.62rem' }} />
            {a.status === 'fehler' ? <Chip size="small" color="error" label="Fehler" sx={{ height: 18, fontSize: '.62rem' }} /> : null}
          </Stack>
          <Typography sx={{ fontSize: '.7rem', color: FARBEN.textLeise }} noWrap>
            an {a.empfaenger.email} · {a.entwurf.betreff}
          </Typography>
          {a.fehler ? <Typography sx={{ fontSize: '.7rem', color: 'error.main' }}>{a.fehler}</Typography> : null}
        </Box>
        <IconButton size="small" onClick={() => setOffen((o) => !o)} title="Mail ansehen / bearbeiten">
          <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:pencil'} width={16} />
        </IconButton>
      </Stack>
      <Collapse in={offen} unmountOnExit>
        <Stack spacing={1} sx={{ px: 2, pb: 2 }}>
          <TextField label="Empfänger" value={email} onChange={(e) => setEmail(e.target.value)} {...KLEIN} />
          <TextField label="Betreff" value={entwurf.betreff} onChange={(e) => setEntwurf((v) => ({ ...v, betreff: e.target.value }))} {...KLEIN} />
          <TextField label="Text" value={entwurf.text} onChange={(e) => setEntwurf((v) => ({ ...v, text: e.target.value }))} multiline minRows={8} {...KLEIN} />
          <Typography sx={{ fontSize: '.68rem', color: FARBEN.textSehrLeise }}>
            Deine E-Mail-Signatur wird beim Versand automatisch angehängt.
          </Typography>
          {fehler ? <Alert severity="error">{fehler}</Alert> : null}
          <Box>
            <Button size="small" variant="outlined" disabled={!geaendert} sx={{ textTransform: 'none' }} onClick={speichern}>
              Änderung speichern
            </Button>
          </Box>
        </Stack>
      </Collapse>
    </Paper>
  );
}

/* ── Bereich ──────────────────────────────────────────────────────────────── */

export default function KriterienAnfrageBereich() {
  const [daten, setDaten] = React.useState(null);
  const [fehler, setFehler] = React.useState('');
  const [meldung, setMeldung] = React.useState('');
  const [ansicht, setAnsicht] = React.useState('freigabe');
  const [auswahl, setAuswahl] = React.useState(() => new Set());
  const [dialog, setDialog] = React.useState(false);
  const [laeuft, setLaeuft] = React.useState('');

  const laden = React.useCallback(
    () =>
      anfragenLaden()
        .then((d) => {
          setDaten(d);
          setFehler('');
        })
        .catch((e) => setFehler(e.message)),
    []
  );

  React.useEffect(() => {
    laden();
  }, [laden]);

  const anfragen = daten?.anfragen || [];
  const zaehle = (key) => anfragen.filter((a) => ANSICHTEN.find((x) => x.key === key).status.includes(a.status)).length;
  const liste = anfragen.filter((a) => ANSICHTEN.find((x) => x.key === ansicht).status.includes(a.status));
  const freigabeIds = anfragen.filter((a) => ['freigabe', 'fehler'].includes(a.status)).map((a) => a.id);

  const umschalten = (id) =>
    setAuswahl((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);

      return n;
    });

  /** Versand in Runden (Server deckelt je Aufruf). */
  const senden = async () => {
    const ids = [...auswahl].filter((id) => freigabeIds.includes(id));
    if (!ids.length) return;
    if (!window.confirm(`${ids.length} Mail(s) jetzt über dein Postfach versenden?`)) return;
    setLaeuft('senden');
    setMeldung('');
    let rest = ids;
    let gesendet = 0;
    const fehlerListe = [];
    try {
      while (rest.length) {
        // eslint-disable-next-line no-await-in-loop
        const r = await freigeben(rest);
        gesendet += r.gesendet.length;
        fehlerListe.push(...r.fehler);
        const erledigt = new Set([...r.gesendet, ...r.fehler].map((x) => x.id));
        const neu = rest.filter((id) => !erledigt.has(id));
        if (neu.length === rest.length) break;
        rest = neu;
        setMeldung(`${gesendet} von ${ids.length} versendet …`);
      }
      setMeldung(
        `${gesendet} Mail(s) versendet.${fehlerListe.length ? ` ${fehlerListe.length} fehlgeschlagen: ${fehlerListe.map((f) => `${f.bankName} (${f.fehler})`).join('; ')}` : ''}`
      );
      setAuswahl(new Set());
    } catch (e) {
      setFehler(e.message);
    } finally {
      setLaeuft('');
      laden();
    }
  };

  const jetztAbgleichen = async () => {
    setLaeuft('abgleich');
    setMeldung('');
    try {
      const r = await abgleichen();
      setMeldung(
        `Abgleich: ${r.geprueft} geprüft · ${r.beantwortet.length} Antwort(en) · ${r.nachfassEntwuerfe.length} Nachfass-Entwürfe · ${r.eskaliert.length} ohne Antwort (To-do)${r.fehler.length ? ` · Hinweis: ${r.fehler.join('; ')}` : ''}`
      );
    } catch (e) {
      setFehler(e.message);
    } finally {
      setLaeuft('');
      laden();
    }
  };

  const beenden = async (ids) => {
    if (!window.confirm(`${ids.length} Anfrage(n) beenden? Es wird nicht mehr nachgefasst.`)) return;
    await abbrechen(ids).catch((e) => setFehler(e.message));
    setAuswahl(new Set());
    laden();
  };

  if (!daten && !fehler) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 1, md: 2 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }} mb={1.5}>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: '1rem', fontWeight: 600 }}>Kriterien-Anfrage an Banken</Typography>
          <Typography sx={{ fontSize: '.74rem', color: FARBEN.textLeise }}>
            Erstanfrage → nach {daten?.nachfassTage ?? 7} Tagen ohne Antwort Nachfassen (bis zu {daten?.maxNachfass ?? 2}×) → danach To-do für dich.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          disabled={!!laeuft}
          startIcon={laeuft === 'abgleich' ? <CircularProgress size={14} /> : <Icon icon="tabler:mail-search" width={16} />}
          sx={{ textTransform: 'none' }}
          onClick={jetztAbgleichen}
        >
          Postfach jetzt abgleichen
        </Button>
        <Button
          variant="contained"
          startIcon={<Icon icon="tabler:building-bank" width={16} />}
          sx={{ textTransform: 'none', bgcolor: FARBEN.primaer }}
          onClick={() => setDialog(true)}
        >
          Banken auswählen
        </Button>
      </Stack>

      <Alert severity="info" sx={{ fontSize: '.74rem', mb: 1.5 }}>{KRITERIENANFRAGE_HINWEIS}</Alert>
      {daten && !daten.postfach ? (
        <Alert severity="warning" sx={{ fontSize: '.76rem', mb: 1.5 }}>
          Kein EasyConnect-Postfach verbunden — Entwürfe kannst du anlegen, versenden erst nach Einrichtung (EasyConnect → Postfach).
        </Alert>
      ) : daten?.postfach ? (
        <Typography sx={{ fontSize: '.72rem', color: FARBEN.textLeise, mb: 1.5 }}>
          Versand über: {daten.postfach.email}
        </Typography>
      ) : null}
      {fehler ? <Alert severity="error" onClose={() => setFehler('')} sx={{ mb: 1.5 }}>{fehler}</Alert> : null}
      {meldung ? <Alert severity="success" onClose={() => setMeldung('')} sx={{ mb: 1.5, fontSize: '.76rem' }}>{meldung}</Alert> : null}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1, mb: 1.5 }}>
        {ANSICHTEN.map((x) => (
          <Kachel key={x.key} label={x.label} wert={zaehle(x.key)} />
        ))}
      </Box>

      <Tabs
        value={ansicht}
        onChange={(_e, v) => {
          setAnsicht(v);
          setAuswahl(new Set());
        }}
        variant="scrollable"
        sx={{ minHeight: 34, mb: 1, '& .MuiTab-root': { minHeight: 34, textTransform: 'none', fontSize: '.76rem' } }}
      >
        {ANSICHTEN.map((x) => (
          <Tab key={x.key} value={x.key} label={`${x.label} (${zaehle(x.key)})`} />
        ))}
      </Tabs>

      {ansicht === 'freigabe' && liste.length ? (
        <Stack direction="row" spacing={1} mb={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setAuswahl(new Set(freigabeIds))}>
            Alle {freigabeIds.length} wählen
          </Button>
          <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setAuswahl(new Set())}>Keine</Button>
          <Box sx={{ flex: 1 }} />
          <Button
            size="small"
            color="inherit"
            disabled={!auswahl.size || !!laeuft}
            sx={{ textTransform: 'none' }}
            onClick={() => beenden([...auswahl])}
          >
            Verwerfen
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={!auswahl.size || !!laeuft || !daten?.postfach}
            startIcon={laeuft === 'senden' ? <CircularProgress size={14} /> : <Icon icon="tabler:send" width={15} />}
            sx={{ textTransform: 'none', bgcolor: FARBEN.primaer }}
            onClick={senden}
          >
            {auswahl.size} freigeben & senden
          </Button>
        </Stack>
      ) : null}

      <Stack spacing={0.75}>
        {!liste.length ? (
          <Typography sx={{ fontSize: '.78rem', color: FARBEN.textLeise, py: 3, textAlign: 'center' }}>
            {ansicht === 'freigabe' ? 'Keine Mail wartet auf Freigabe. Über „Banken auswählen" neue Anfragen anlegen.' : 'Keine Einträge.'}
          </Typography>
        ) : null}
        {ansicht === 'freigabe'
          ? liste.map((a) => (
              <FreigabeZeile
                key={a.id}
                a={a}
                gewaehlt={auswahl.has(a.id)}
                onWaehlen={umschalten}
                onGeaendert={(neu) => setDaten((d) => ({ ...d, anfragen: d.anfragen.map((x) => (x.id === neu.id ? neu : x)) }))}
              />
            ))
          : liste.map((a) => (
              <Paper key={a.id} variant="outlined" sx={{ p: 1.25, borderColor: FARBEN.rahmen }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography sx={{ fontSize: '.8rem', fontWeight: 600 }} noWrap>{a.bankName}</Typography>
                      <Chip size="small" label={STATUS_LABEL[a.status]} sx={{ height: 18, fontSize: '.62rem' }} />
                      <Chip size="small" label={STUFE_LABEL[a.stufe] || a.stufeLabel} sx={{ height: 18, fontSize: '.62rem' }} />
                    </Stack>
                    <Typography sx={{ fontSize: '.7rem', color: FARBEN.textLeise }}>
                      an {a.empfaenger.email} · erste Mail {datum(a.ersterVersandAm)} · letzte {datum(a.letzterVersandAm)}
                      {a.status === 'wartet' ? ` · nächster Schritt ab ${datum(a.naechsterSchrittAm)}` : ''}
                    </Typography>
                    {a.antwort ? (
                      <Typography sx={{ fontSize: '.72rem', mt: 0.5 }}>
                        {a.antwort.erkannt === 'manuell' ? 'Von Hand als beantwortet markiert' : `Antwort von ${a.antwort.von} am ${datum(a.antwort.datum)}: „${a.antwort.betreff}"`}
                        {a.antwort.snippet ? ` — ${a.antwort.snippet}` : ''}
                        {a.antwort.dokumentIds?.length ? ` · ${a.antwort.dokumentIds.length} Anhang/Anhänge als Dokument „Kriterien" an der Bank abgelegt` : a.antwort.anhaenge?.length ? ` · Anhänge: ${a.antwort.anhaenge.join(', ')}` : ''}
                      </Typography>
                    ) : null}
                  </Box>
                  {a.status === 'wartet' ? (
                    <Stack direction="row" spacing={0.5}>
                      <Button
                        size="small"
                        sx={{ textTransform: 'none' }}
                        onClick={() => {
                          const notiz = window.prompt('Wie kam die Antwort? (z. B. „telefonisch, Katalog per Portal")', '');
                          if (notiz === null) return;
                          alsBeantwortet(a.id, notiz).then(laden).catch((e) => setFehler(e.message));
                        }}
                      >
                        Beantwortet
                      </Button>
                      <Button size="small" color="inherit" sx={{ textTransform: 'none' }} onClick={() => beenden([a.id])}>
                        Beenden
                      </Button>
                    </Stack>
                  ) : null}
                </Stack>
              </Paper>
            ))}
      </Stack>

      <BankauswahlDialog
        offen={dialog}
        onSchliessen={() => setDialog(false)}
        onAngelegt={(r) => {
          setDialog(false);
          setAnsicht('freigabe');
          setMeldung(
            `${r.angelegt.length} Entwürfe angelegt.${r.uebersprungen.length ? ` ${r.uebersprungen.length} übersprungen (${[...new Set(r.uebersprungen.map((u) => u.grund))].join(', ')}).` : ''}`
          );
          laden();
        }}
      />
    </Box>
  );
}
