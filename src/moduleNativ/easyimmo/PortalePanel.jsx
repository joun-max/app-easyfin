// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo · Einstellungen — „Website verbinden": Portal-Pushliste.
//
// Jeder Makler verbindet hier seine Immobilienportale (Auftrag Martin
// 31.07.2026): Pushliste der gängigen Portale (portalKatalog.js, OpenImmo als
// Branchenstandard), je Portal Pflege der eigenen Zugangsdaten (FTP/API) in
// einem Dialog. Gespeichert wird AES-verschlüsselt über /api/easyimmo/portale;
// zurück kommt nur eine Maskierung — Passwörter erscheinen nie wieder.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useState } from 'react';

import { Icon } from '@iconify/react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import LocalServices from '@/services/LocalServices';

import { Karte } from './bausteine';
import { FARBE } from './konstanten';
import { OPENIMMO_HINWEIS, PORTAL_PUSHLISTE, UEBERTRAGUNG_LABEL } from './portalKatalog';

function suiteToken() {
  try {
    return LocalServices.getServices('token') || '';
  } catch {
    return '';
  }
}

async function ruf(method, body) {
  const token = suiteToken();
  const r = await fetch('/api/easyimmo/portale', {
    method,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const daten = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(daten?.error || `HTTP ${r.status}`);

  return daten;
}

export default function PortalePanel({ demo, aufMeldung }) {
  const [verbunden, setVerbunden] = useState({}); // portal → {maskiert, aktiv, ...}
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');
  const [dialogPortal, setDialogPortal] = useState(null); // Katalogeintrag
  const [eingaben, setEingaben] = useState({});
  const [speichert, setSpeichert] = useState(false);

  const laden = useCallback(() => {
    if (demo) {
      setLaedt(false);

      return;
    }
    setLaedt(true);
    ruf('GET')
      .then((d) => {
        const map = {};
        for (const p of d?.portale ?? []) map[p.portal] = p;
        setVerbunden(map);
      })
      .catch((e) => setFehler(e.message))
      .finally(() => setLaedt(false));
  }, [demo]);

  useEffect(() => {
    laden();
  }, [laden]);

  const oeffnen = (portal) => {
    setEingaben({});
    setFehler('');
    setDialogPortal(portal);
  };

  const speichern = async () => {
    if (!dialogPortal) return;
    setSpeichert(true);
    setFehler('');
    try {
      await ruf('POST', { portal: dialogPortal.schluessel, daten: eingaben });
      setDialogPortal(null);
      aufMeldung?.(`${dialogPortal.name} verbunden ✓`);
      laden();
    } catch (e) {
      setFehler(e.message);
    } finally {
      setSpeichert(false);
    }
  };

  const trennen = async (portal) => {
    try {
      await ruf('DELETE', { portal: portal.schluessel });
      aufMeldung?.(`${portal.name} getrennt`);
      laden();
    } catch (e) {
      setFehler(e.message);
    }
  };

  return (
    <Karte titel="Website verbinden — Immobilienportale (Pushliste)" icon="tabler:world-share">
      <Typography fontSize={14} color={FARBE.soft} mb={1.5}>
        {OPENIMMO_HINWEIS}
      </Typography>

      {demo ? (
        <Alert severity="info" sx={{ mb: 1.5, fontSize: 14 }}>
          Demo-Modus — Portal-Zugänge lassen sich erst nach Anmeldung pflegen.
        </Alert>
      ) : null}

      {fehler && !dialogPortal ? (
        <Alert severity="error" sx={{ mb: 1.5 }} onClose={() => setFehler('')}>
          {fehler}
        </Alert>
      ) : null}

      {laedt ? (
        <Stack alignItems="center" py={2}>
          <CircularProgress size={22} />
        </Stack>
      ) : (
        PORTAL_PUSHLISTE.map((p) => {
          const v = verbunden[p.schluessel];
          const braucht = p.zugangsfelder.length > 0;

          return (
            <Stack
              key={p.schluessel}
              direction="row"
              alignItems="center"
              spacing={1.5}
              flexWrap="wrap"
              sx={{ py: 1.5, borderBottom: `1px solid ${FARBE.linie}` }}
            >
              <Box sx={{ flex: 1, minWidth: 220 }}>
                <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                  <Typography fontSize={13.5} fontWeight={700}>
                    {p.name}
                  </Typography>
                  {p.standard ? (
                    <Chip
                      label="Pushliste"
                      size="small"
                      sx={{ height: 24, fontSize: 12, bgcolor: 'var(--ef-ton-blau)' }}
                    />
                  ) : null}
                  <Chip
                    label={UEBERTRAGUNG_LABEL[p.uebertragung] ?? p.uebertragung}
                    size="small"
                    variant="outlined"
                    sx={{ height: 24, fontSize: 12 }}
                  />
                </Stack>
                <Typography fontSize={12.5} color={FARBE.soft} mt={0.25}>
                  {p.dokuHinweis}
                </Typography>
                {v?.maskiert && Object.keys(v.maskiert).length ? (
                  <Typography fontSize={12.5} color={FARBE.soft} mt={0.25}>
                    {`Zugang: ${Object.values(v.maskiert).join(' · ')}${
                      v.letzterPushAm
                        ? ` · letzter Push ${new Date(v.letzterPushAm).toLocaleDateString('de-DE')}`
                        : ''
                    }`}
                  </Typography>
                ) : null}
              </Box>

              {braucht ? (
                <>
                  <Chip
                    size="small"
                    color={v ? 'success' : 'default'}
                    variant={v ? 'filled' : 'outlined'}
                    label={v ? 'verbunden' : 'nicht verbunden'}
                    sx={{ height: 22, fontSize: 12.5 }}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={demo}
                    onClick={() => oeffnen(p)}
                    sx={{ textTransform: 'none' }}
                  >
                    {v ? 'Zugang ändern' : 'Verbinden'}
                  </Button>
                  {v ? (
                    <Button
                      size="small"
                      color="error"
                      disabled={demo}
                      onClick={() => trennen(p)}
                      sx={{ textTransform: 'none' }}
                    >
                      Trennen
                    </Button>
                  ) : null}
                </>
              ) : (
                <Chip size="small" variant="outlined" label="ohne Zugang" sx={{ height: 22 }} />
              )}
            </Stack>
          );
        })
      )}

      {/* Zugangs-Dialog: Felder aus dem Katalog des gewählten Portals. */}
      <Dialog open={!!dialogPortal} onClose={() => setDialogPortal(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>
          {dialogPortal ? `${dialogPortal.name} verbinden` : ''}
        </DialogTitle>
        <DialogContent>
          {dialogPortal ? (
            <>
              <Typography fontSize={13.5} color="text.secondary" mb={2}>
                {dialogPortal.dokuHinweis}
              </Typography>
              {fehler ? (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setFehler('')}>
                  {fehler}
                </Alert>
              ) : null}
              <Stack gap={2.5}>
                {dialogPortal.zugangsfelder.map((f) => (
                  <TextField
                    key={f.feld}
                    label={f.label}
                    size="small"
                    fullWidth
                    type={f.typ === 'passwort' ? 'password' : 'text'}
                    autoComplete={f.typ === 'passwort' ? 'new-password' : 'off'}
                    value={eingaben[f.feld] ?? ''}
                    onChange={(e) => setEingaben((x) => ({ ...x, [f.feld]: e.target.value }))}
                  />
                ))}
              </Stack>
              <Typography fontSize={12.5} color="text.secondary" mt={2}>
                Die Zugangsdaten werden verschlüsselt gespeichert und nie wieder im Klartext
                angezeigt.
              </Typography>
            </>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogPortal(null)} sx={{ textTransform: 'none' }}>
            Abbrechen
          </Button>
          <Button
            variant="contained"
            disabled={
              speichert ||
              !dialogPortal ||
              dialogPortal.zugangsfelder.some((f) => !String(eingaben[f.feld] ?? '').trim())
            }
            onClick={speichern}
            startIcon={
              speichert ? <CircularProgress size={14} /> : <Icon icon="tabler:plug" width={15} />
            }
            sx={{ textTransform: 'none' }}
          >
            Speichern
          </Button>
        </DialogActions>
      </Dialog>
    </Karte>
  );
}
