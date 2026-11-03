// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — die vier Listen-Reiter eines Anbieters.
//
// Nativer Nachbau von BankProducts() (Z. 6653), BankContacts() (Z. 6805),
// BankDocs() (Z. 7087) und BankNotes() (Z. 7193) samt der zugehörigen Modale
// AddContactModal / AddNoteModal / ProductModal.
//
// Unterschiede zum Original — bewusst:
//   • Gespeichert wird in der Datenbank (./datenquelle), nicht im localStorage.
//   • Löschen hängt an der Suite-Rolle (OWNER/ADMIN). Das Original prüfte
//     role === 'superadmin' aus einer localStorage-Adminliste, deren „Login"
//     nur die E-Mail abglich — ohne Passwort. Das wird NICHT nachgebaut.
//   • Der Dokumenten-Upload des Originals legte die Datei als dataUrl im
//     Browser ab (Quelle 'upload'). Nativ wird nur gelesen; der S3-Upload ist
//     ein offener Punkt (OFFEN-3 in der Bereichsübergabe).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { Leerzustand, Pille, ReiterKopf } from './bausteine';
import { FARBEN, PRODUCT_TYPES } from './konstanten';
import { TEXTE } from './texte';

const KLEIN = { size: 'small', fullWidth: true };

/* ── Produkte ─────────────────────────────────────────────────────────────── */

export function BankProdukte({ bank, produkte, darfLoeschen, onAnlegen, onLoeschen }) {
  if (produkte.length === 0) {
    return (
      <Leerzustand
        symbol="📦"
        titel={TEXTE.produkteLeer}
        text={`Lege das erste Produkt für ${bank.name} an`}
      >
        <Button
          variant="contained"
          size="small"
          startIcon={<Icon icon="tabler:plus" width={15} />}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={onAnlegen}
        >
          Produkt anlegen
        </Button>
      </Leerzustand>
    );
  }

  return (
    <>
      <ReiterKopf text={`${produkte.length} Produkte`}>
        <Button
          variant="contained"
          size="small"
          startIcon={<Icon icon="tabler:plus" width={15} />}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={onAnlegen}
        >
          Produkt anlegen
        </Button>
      </ReiterKopf>

      <Stack spacing={1}>
        {produkte.map((p) => (
          <Paper key={p.id} variant="outlined" sx={{ p: 1.75, borderColor: FARBEN.rahmen }}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              mb={0.75}
              flexWrap="wrap"
              useFlexGap
            >
              <Typography sx={{ fontSize: '.8rem', fontWeight: 600 }}>{p.name}</Typography>
              <Pille label={PRODUCT_TYPES[p.typ] || p.typ} />
              {p.status !== 'aktiv' ? <Pille label="inaktiv" bg="var(--ef-ton-rot)" fg="var(--ef-ton-text-rot)" /> : null}
              {darfLoeschen ? (
                <Tooltip title="Produkt löschen">
                  <IconButton size="small" sx={{ ml: 'auto' }} onClick={() => onLoeschen(p.id)}>
                    <Icon icon="tabler:trash" width={15} />
                  </IconButton>
                </Tooltip>
              ) : null}
            </Stack>
            <Stack direction="row" spacing={2.5} flexWrap="wrap" useFlexGap>
              {[
                ['Soll', p.sollzins],
                ['Eff.', p.effektivzins],
                ['BLA', p.bla],
                ['Zinsbindung', p.zinsbindung],
                ['Tilgung', p.tilgung]
              ]
                .filter(([, v]) => v)
                .map(([l, v]) => (
                  <Typography key={l} sx={{ fontSize: '.72rem', color: FARBEN.textLeise }}>
                    {l}: <b style={{ color: FARBEN.text }}>{v}</b>
                  </Typography>
                ))}
            </Stack>
            {p.besonderheiten ? (
              <Typography sx={{ fontSize: '.72rem', color: FARBEN.textLeise, mt: 0.75 }}>
                {p.besonderheiten}
              </Typography>
            ) : null}
          </Paper>
        ))}
      </Stack>
    </>
  );
}

export function ProduktDialog({ offen, onSchliessen, onSpeichern }) {
  const leer = {
    name: '',
    typ: 'annuitaet',
    sollzins: '',
    effektivzins: '',
    bla: '',
    zinsbindung: '',
    tilgung: '',
    besonderheiten: '',
    status: 'aktiv'
  };
  const [f, setF] = React.useState(leer);
  React.useEffect(() => {
    if (offen) setF(leer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offen]);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: '.95rem', fontWeight: 700 }}>Produkt anlegen</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.5} sx={{ pt: 0.5 }}>
          <TextField label="Produktname" value={f.name} onChange={set('name')} {...KLEIN} />
          <TextField select label="Produktart" value={f.typ} onChange={set('typ')} {...KLEIN}>
            {Object.entries(PRODUCT_TYPES).map(([k, l]) => (
              <MenuItem key={k} value={k}>
                {l}
              </MenuItem>
            ))}
          </TextField>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField label="Sollzins" value={f.sollzins} onChange={set('sollzins')} {...KLEIN} />
            <TextField
              label="Effektivzins"
              value={f.effektivzins}
              onChange={set('effektivzins')}
              {...KLEIN}
            />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField label="Beleihungsauslauf" value={f.bla} onChange={set('bla')} {...KLEIN} />
            <TextField
              label="Zinsbindung"
              value={f.zinsbindung}
              onChange={set('zinsbindung')}
              {...KLEIN}
            />
            <TextField label="Tilgung" value={f.tilgung} onChange={set('tilgung')} {...KLEIN} />
          </Stack>
          <TextField
            label="Besonderheiten"
            value={f.besonderheiten}
            onChange={set('besonderheiten')}
            multiline
            rows={2}
            {...KLEIN}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button sx={{ textTransform: 'none' }} onClick={onSchliessen}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={!f.name.trim()}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={() => onSpeichern(f)}
        >
          Speichern
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ── Kontakte ─────────────────────────────────────────────────────────────── */

function initialen(name) {
  return String(name || '')
    .split(' ')
    .map((t) => t[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function BankKontakte({ bank, kontakte, darfLoeschen, onAnlegen, onLoeschen }) {
  return (
    <>
      <ReiterKopf text={`${kontakte.length} Ansprechpartner für ${bank.name}`}>
        <Button
          variant="contained"
          size="small"
          startIcon={<Icon icon="tabler:plus" width={15} />}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={onAnlegen}
        >
          Kontakt anlegen
        </Button>
      </ReiterKopf>

      {kontakte.length === 0 ? (
        <Leerzustand text={TEXTE.kontakteLeer} />
      ) : (
        <Stack spacing={1.25}>
          {kontakte.map((k) => (
            <Paper key={k.id} variant="outlined" sx={{ p: 1.75, borderColor: FARBEN.rahmen }}>
              <Stack direction="row" alignItems="flex-start" spacing={1.5}>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    bgcolor: 'var(--ef-ton-blau)',
                    color: 'var(--ef-ton-text-blau)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '.75rem',
                    fontWeight: 600,
                    flexShrink: 0
                  }}
                >
                  {initialen(k.name)}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" alignItems="center" spacing={1} mb={0.25}>
                    <Typography sx={{ fontSize: '.78rem', fontWeight: 500 }}>{k.name}</Typography>
                    {k.hauptkontakt ? (
                      <Pille label="Hauptkontakt" bg="#dbeafe" fg="var(--ef-ton-text-blau)" />
                    ) : null}
                    {k.kreditentscheider ? (
                      <Pille label="Kreditentscheider" bg="var(--ef-ton-gelb)" fg="#a16207" />
                    ) : null}
                  </Stack>
                  <Typography sx={{ fontSize: '.7rem', color: FARBEN.textLeise, mb: 0.75 }}>
                    {k.funktion} · Region: {k.region}
                  </Typography>
                  <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                    {k.email ? (
                      <Link
                        href={`mailto:${k.email}`}
                        sx={{ fontSize: '.7rem', color: FARBEN.primaer, textDecoration: 'none' }}
                      >
                        <Icon icon="tabler:mail" width={12} style={{ verticalAlign: '-2px' }} />{' '}
                        {k.email}
                      </Link>
                    ) : null}
                    {k.telefon ? (
                      <Link
                        href={`tel:${k.telefon}`}
                        sx={{ fontSize: '.7rem', color: FARBEN.text, textDecoration: 'none' }}
                      >
                        <Icon icon="tabler:phone" width={12} style={{ verticalAlign: '-2px' }} />{' '}
                        {k.telefon}
                      </Link>
                    ) : null}
                  </Stack>
                </Box>
                {darfLoeschen ? (
                  <Tooltip title="Kontakt löschen">
                    <IconButton size="small" onClick={() => onLoeschen(k.id)}>
                      <Icon icon="tabler:trash" width={15} />
                    </IconButton>
                  </Tooltip>
                ) : null}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </>
  );
}

export function KontaktDialog({ offen, onSchliessen, onSpeichern }) {
  const leer = {
    name: '',
    funktion: '',
    region: '',
    email: '',
    telefon: '',
    hauptkontakt: false,
    kreditentscheider: false,
    notiz: ''
  };
  const [f, setF] = React.useState(leer);
  React.useEffect(() => {
    if (offen) setF(leer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offen]);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: '.95rem', fontWeight: 700 }}>Kontakt anlegen</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.5} sx={{ pt: 0.5 }}>
          <TextField label="Name" value={f.name} onChange={set('name')} {...KLEIN} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField label="Funktion" value={f.funktion} onChange={set('funktion')} {...KLEIN} />
            <TextField label="Region" value={f.region} onChange={set('region')} {...KLEIN} />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField label="E-Mail" value={f.email} onChange={set('email')} {...KLEIN} />
            <TextField label="Telefon" value={f.telefon} onChange={set('telefon')} {...KLEIN} />
          </Stack>
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={f.hauptkontakt}
                onChange={(e) => setF((v) => ({ ...v, hauptkontakt: e.target.checked }))}
              />
            }
            label={<Typography sx={{ fontSize: '.78rem' }}>Hauptkontakt</Typography>}
          />
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={f.kreditentscheider}
                onChange={(e) => setF((v) => ({ ...v, kreditentscheider: e.target.checked }))}
              />
            }
            label={
              <Typography sx={{ fontSize: '.78rem' }}>
                Kreditentscheider (bevorzugter Empfänger der Kriterien-Anfrage)
              </Typography>
            }
          />
          <TextField
            label="Notiz"
            value={f.notiz}
            onChange={set('notiz')}
            multiline
            rows={2}
            {...KLEIN}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button sx={{ textTransform: 'none' }} onClick={onSchliessen}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={!f.name.trim()}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={() => onSpeichern(f)}
        >
          Speichern
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ── Notizen ──────────────────────────────────────────────────────────────── */

export function BankNotizen({ bank, notizen, darfLoeschen, onAnlegen, onLoeschen }) {
  return (
    <>
      <ReiterKopf text={`Vermittler-Notizen und Erfahrungen mit ${bank.name}`}>
        <Button
          variant="contained"
          size="small"
          startIcon={<Icon icon="tabler:plus" width={15} />}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={onAnlegen}
        >
          Notiz hinzufügen
        </Button>
      </ReiterKopf>

      {notizen.length === 0 ? (
        <Leerzustand text={TEXTE.notizenLeer} />
      ) : (
        <Stack spacing={1}>
          {notizen.map((n) => (
            <Paper
              key={n.id}
              variant="outlined"
              sx={{
                p: 1.5,
                borderColor: FARBEN.rahmen,
                borderLeft: `3px solid ${n.farbe || FARBEN.primaer}`
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                <Typography sx={{ fontSize: '.75rem', fontWeight: 500 }}>{n.autor}</Typography>
                <Typography sx={{ fontSize: '.66rem', color: FARBEN.textSehrLeise }}>
                  {String(n.createdAt || '').slice(0, 10)}
                  {n.tag ? ` · ${n.tag}` : ''}
                </Typography>
                {darfLoeschen ? (
                  <Tooltip title="Notiz löschen">
                    <IconButton size="small" sx={{ ml: 'auto' }} onClick={() => onLoeschen(n.id)}>
                      <Icon icon="tabler:trash" width={15} />
                    </IconButton>
                  </Tooltip>
                ) : null}
              </Stack>
              <Typography sx={{ fontSize: '.76rem', color: FARBEN.text, lineHeight: 1.55 }}>
                {n.text}
              </Typography>
            </Paper>
          ))}
        </Stack>
      )}
    </>
  );
}

export function NotizDialog({ offen, onSchliessen, onSpeichern }) {
  const [f, setF] = React.useState({ text: '', tag: '' });
  React.useEffect(() => {
    if (offen) setF({ text: '', tag: '' });
  }, [offen]);

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: '.95rem', fontWeight: 700 }}>Notiz hinzufügen</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.5} sx={{ pt: 0.5 }}>
          <TextField
            label="Schlagwort"
            value={f.tag}
            onChange={(e) => setF((v) => ({ ...v, tag: e.target.value }))}
            {...KLEIN}
          />
          <TextField
            label="Notiz"
            value={f.text}
            onChange={(e) => setF((v) => ({ ...v, text: e.target.value }))}
            multiline
            rows={4}
            {...KLEIN}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button sx={{ textTransform: 'none' }} onClick={onSchliessen}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={!f.text.trim()}
          sx={{
            textTransform: 'none',
            bgcolor: FARBEN.primaer,
            '&:hover': { bgcolor: FARBEN.primaerDunkel }
          }}
          onClick={() => onSpeichern(f)}
        >
          Speichern
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ── Dokumente ────────────────────────────────────────────────────────────── */

/** Dateigröße wie bibiApiSync(): ab 1.048.576 Byte in MB mit Komma, sonst KB (min. 1 KB). */
export function groesseText(bytes) {
  const b = Number(bytes || 0);
  if (b >= 1048576) return `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;

  return `${Math.max(1, Math.round(b / 1024))} KB`;
}

export function BankDokumente({ dokumente }) {
  return (
    <>
      <ReiterKopf text={`${dokumente.length} ${TEXTE.dokumenteKopf}`} />

      {dokumente.length === 0 ? (
        <Leerzustand text={TEXTE.dokumenteLeer} />
      ) : (
        <Stack spacing={0.75}>
          {dokumente.map((d) => {
            const istDrive = d.quelle === 'drive';
            const ziel =
              istDrive && d.driveFileId
                ? `https://drive.google.com/file/d/${d.driveFileId}/view`
                : '';

            return (
              <Paper
                key={d.id}
                variant="outlined"
                sx={{
                  p: 1.25,
                  borderColor: FARBEN.rahmen,
                  display: 'grid',
                  gridTemplateColumns: '30px 1fr auto',
                  gap: 1.5,
                  alignItems: 'center'
                }}
              >
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: 1,
                    bgcolor: istDrive ? '#e8f0fe' : 'var(--ef-ton-rot)',
                    color: istDrive ? '#1a73e8' : '#dc2626',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '.56rem',
                    fontWeight: 700
                  }}
                >
                  {istDrive ? <Icon icon="tabler:cloud" width={15} /> : 'PDF'}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: '.76rem', fontWeight: 500 }}>{d.name}</Typography>
                  <Typography sx={{ fontSize: '.66rem', color: FARBEN.textSehrLeise }}>
                    {d.kategorie} · {groesseText(d.dateiGroesse)} ·{' '}
                    {d.stand || String(d.updatedAt || '').slice(0, 10)}
                    {istDrive ? (
                      <span style={{ color: '#1a73e8' }}> · Google Drive</span>
                    ) : (
                      <span style={{ color: '#15803d' }}> · {d.quelle}</span>
                    )}
                  </Typography>
                </Box>
                {ziel ? (
                  <Button
                    size="small"
                    href={ziel}
                    target="_blank"
                    rel="noopener noreferrer"
                    startIcon={<Icon icon="tabler:external-link" width={14} />}
                    sx={{ textTransform: 'none', color: FARBEN.primaer }}
                  >
                    Öffnen
                  </Button>
                ) : (
                  <Tooltip title="Download läuft über easyhypo (S3) — im Suite-Port noch nicht angebunden">
                    <span>
                      <Button size="small" disabled sx={{ textTransform: 'none' }}>
                        Download
                      </Button>
                    </span>
                  </Tooltip>
                )}
              </Paper>
            );
          })}
        </Stack>
      )}
    </>
  );
}
