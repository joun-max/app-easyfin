// ─────────────────────────────────────────────────────────────────────────────
// Anmietungskartei — Nativ-UI (Bieneliste, Freischaltung, Einwilligung).
//
// Port von renderBieneListe / bieneFilter / selectAnmietProvider /
// hvFreischaltungAnfragen|Bestaetigen / hvEinladung* / sendAnmietungSMS /
// startAnmietPolling / syncAnmietUI / renderAnmietVerlauf
// (easybaufi-workflow.html L16536–16918).
//
// ⚠ VERSAND-GATE: SMS-Versand (seven.io) und E-Mail-Einladung sind NICHT
// scharf. Sie laufen nur, wenn NEXT_PUBLIC_PRUEFUNGEN_VERSAND === 'an' gesetzt
// ist; Standard ist AUS. Ohne Gate wird der Signaturlink lokal erzeugt und nur
// angezeigt/kopiert — es geht nichts an Kunden raus.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import { DISCLAIMER_SCHUFA_DEMO, FARBEN, hvEinladungMailtext } from './rechtstexte';
import {
  ANMIET_EASYASSET,
  EMAIL_REGEX,
  MOBIL_REGEX,
  anmietBadge,
  anmietTexte,
  bieneListe,
  darfProviderWaehlen,
  getProvider,
  leererAnmietStatus,
  signaturDokTitel,
  zeitstempel
} from './anmietungKartei';

const BASIS = 'proAnalyse.pruefungen.anmietung';

/** Versand-Gate: Standard aus. Nur 'an' schaltet echten SMS-/Mailversand frei. */
export const VERSAND_AKTIV = process.env.NEXT_PUBLIC_PRUEFUNGEN_VERSAND === 'an';

/** Polling-Intervall der Signatur-Session (Original: 8 Sekunden). */
const POLL_MS = 8000;

function ProviderKarte({ p, onWaehlen, onFreischalten, onBestaetigen }) {
  return (
    <Box
      border={`1.5px solid ${p.gewaehlt ? FARBEN.blau : FARBEN.border}`}
      bgcolor={p.gewaehlt ? '#f0f9ff' : 'var(--ef-karte)'}
      borderRadius="8px"
      p={1.5}
      sx={{ cursor: 'pointer', height: '100%' }}
      onClick={() => onWaehlen(p.id)}
    >
      <Stack direction="row" gap={1.25} alignItems="center" mb={1}>
        <Box
          width={34}
          height={34}
          borderRadius="8px"
          bgcolor={FARBEN.blau}
          color="#fff"
          display="flex"
          alignItems="center"
          justifyContent="center"
          fontSize={13.5}
          fontWeight={800}
        >
          {p.initialen}
        </Box>
        <Box flex={1} minWidth={0}>
          <Typography fontSize={14} fontWeight={700} noWrap title={p.name}>
            {p.name}
          </Typography>
          <Typography fontSize={12.5} color={FARBEN.g500} noWrap>
            {p.region}
            {p.einheiten ? ` · ${p.einheiten} Einheiten` : ''} · {p.software}
          </Typography>
        </Box>
      </Stack>
      <Stack direction="row" gap={0.75} flexWrap="wrap" alignItems="center">
        <Chip
          size="small"
          label={p.badge.text}
          sx={{ fontSize: 12, height: 24, bgcolor: p.badge.bg, color: p.badge.col }}
        />
        {p.schufa === 'aktiv' && p.badge.text.startsWith('🔒') && (
          <Button
            size="small"
            sx={{ textTransform: 'none', fontSize: 12 }}
            onClick={(e) => {
              e.stopPropagation();
              onFreischalten(p.id);
            }}
          >
            Freischaltung anfragen
          </Button>
        )}
        {p.badge.text.startsWith('⏳') && (
          <Button
            size="small"
            color="success"
            sx={{ textTransform: 'none', fontSize: 12 }}
            onClick={(e) => {
              e.stopPropagation();
              onBestaetigen(p.id);
            }}
          >
            Bestätigung erfassen
          </Button>
        )}
      </Stack>
    </Box>
  );
}

export default function AnmietungsKartei({ daten, aendere, at2Vorhanden = false, kundenName }) {
  const [filter, setFilter] = useState('alle');
  const [einladungOffen, setEinladungOffen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invKontakt, setInvKontakt] = useState('');
  const [invMail, setInvMail] = useState('');
  const [meldung, setMeldung] = useState(null);
  const timer = useRef({});

  const freischaltung = liesPfad(daten, `${BASIS}.freischaltung`) ?? {};
  const st = (at) => liesPfad(daten, `${BASIS}.at${at}`) ?? leererAnmietStatus();
  // Blattweise schreiben (nicht das ganze Objekt): so überschreibt ein später
  // ausgelöster Schreibvorgang (z. B. aus dem Polling-Intervall) keine
  // zwischenzeitlich geänderten Nachbarfelder.
  const setzStatus = (at, patch) => {
    Object.entries(patch).forEach(([k, v]) => aendere(`${BASIS}.at${at}.${k}`, v));
  };

  const gewaehlt = st(1).providerId || '';
  const liste = bieneListe(filter, freischaltung, gewaehlt);

  // ── Polling der Signatur-Session (useEffect mit Cleanup statt setInterval-Leak)
  useEffect(() => {
    const merker = timer.current;
    [1, 2].forEach((at) => {
      const s = st(at);
      if (s.status !== 'sms_gesendet' || !s.signToken) return;
      if (merker[at]) return;
      merker[at] = setInterval(async () => {
        try {
          const r = await fetch(`/api/sign/session?t=${encodeURIComponent(s.signToken)}`);
          const d = await r.json().catch(() => null);
          if (d?.status === 'signed') {
            clearInterval(merker[at]);
            merker[at] = null;
            setzStatus(at, { status: 'bestaetigt', bestaetigtAt: new Date().toISOString() });
          }
        } catch {
          /* Netzfehler ignorieren — nächster Tick versucht es erneut */
        }
      }, POLL_MS);
    });

    return () => {
      Object.keys(merker).forEach((k) => {
        if (merker[k]) clearInterval(merker[k]);
        merker[k] = null;
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st(1).status, st(1).signToken, st(2).status, st(2).signToken]);

  const providerWaehlen = (id) => {
    const pruef = darfProviderWaehlen(id, { freischaltung, neuerFall: true });
    if (!pruef.erlaubt) {
      setMeldung({ art: 'warning', text: pruef.meldung });

      return;
    }
    [1, 2].forEach((at) => setzStatus(at, { providerId: id }));
    setMeldung({ art: 'success', text: `Hausverwalter gewählt: ${getProvider(id)?.name}` });
  };

  const freischalten = (id) => {
    aendere(`${BASIS}.freischaltung`, { ...freischaltung, [id]: 'angefragt' });
    setMeldung({
      art: 'info',
      text: `Freischaltung bei ${getProvider(id)?.name} angefragt — Bestätigung der Hausverwaltung ausstehend`
    });
  };

  const bestaetigen = (id) => {
    aendere(`${BASIS}.freischaltung`, { ...freischaltung, [id]: 'freigeschaltet' });
    setMeldung({
      art: 'success',
      text: `✓ ${getProvider(id)?.name} freigeschaltet — jetzt als aktiver Hausverwalter wählbar`
    });
  };

  // ── Einwilligungs-Link erzeugen (+ optionaler SMS-Versand hinter Gate) ────
  const linkSenden = async (at) => {
    const s = st(at);
    const prov = getProvider(s.providerId);
    if (!prov) {
      setMeldung({
        art: 'warning',
        text: 'Bitte zuerst eine freigeschaltete Hausverwaltung auswählen'
      });

      return;
    }
    if (!s.zustimmung) {
      setMeldung({ art: 'warning', text: 'Bitte zuerst die Einwilligungs-Checkbox aktivieren' });

      return;
    }
    if (!s.mobil) {
      setMeldung({ art: 'warning', text: 'Mobilnummer fehlt' });

      return;
    }
    if (!MOBIL_REGEX.test(s.mobil)) {
      setMeldung({ art: 'warning', text: 'Mobilnummer ungültig' });

      return;
    }

    try {
      const r = await fetch('/api/sign/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doc: signaturDokTitel(prov.name),
          name: kundenName ?? '',
          via: VERSAND_AKTIV ? 'sms' : 'link'
        })
      });
      const d = await r.json().catch(() => null);
      if (!r.ok || !d?.link) throw new Error(d?.error || 'Signatur-Session nicht erstellbar');

      let versandt = false;
      if (VERSAND_AKTIV) {
        const sms = await fetch('/api/sms/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to: s.mobil, text: d.link })
        });
        versandt = sms.ok;
      }

      setzStatus(at, {
        status: 'sms_gesendet',
        smsAt: new Date().toISOString(),
        signToken: d.token ?? null,
        signUrl: d.link,
        preview: !versandt
      });
      setMeldung({
        art: versandt ? 'success' : 'warning',
        text: versandt
          ? `Einwilligungs-Link per SMS an ${s.mobil} gesendet.`
          : 'Versand ist ausgeschaltet (Gate NEXT_PUBLIC_PRUEFUNGEN_VERSAND) — es ging KEINE SMS raus. Link unten kopieren und selbst zustellen.'
      });
    } catch (e) {
      setMeldung({
        art: 'error',
        text: e?.message || 'Signatur-Link konnte nicht erstellt werden.'
      });
    }
  };

  const einladungSenden = async () => {
    if (!invName) {
      setMeldung({ art: 'warning', text: 'Bitte Name der Hausverwaltung angeben' });

      return;
    }
    if (!EMAIL_REGEX.test(invMail)) {
      setMeldung({ art: 'warning', text: 'Bitte gültige E-Mail angeben' });

      return;
    }
    try {
      const r = await fetch('/api/pro/pruefungen/hv-einladung', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: invName, kontakt: invKontakt, email: invMail })
      });
      const d = await r.json().catch(() => null);
      setEinladungOffen(false);
      setMeldung({
        art: d?.versendet ? 'success' : 'warning',
        text: d?.versendet
          ? `✉ EasyFin-Einladung an ${invName} gesendet (${invMail})`
          : `Nicht versendet: ${d?.grund || 'Versand-Gate aus oder SMTP fehlt'} — Text unten manuell verwenden.`
      });
    } catch {
      setMeldung({ art: 'error', text: 'Einladung konnte nicht gesendet werden.' });
    }
  };

  return (
    <Box>
      {meldung && (
        <Alert severity={meldung.art} sx={{ mb: 2, fontSize: 13.5 }} onClose={() => setMeldung(null)}>
          {meldung.text}
        </Alert>
      )}

      <Stack direction="row" alignItems="center" gap={1} mb={1.5} flexWrap="wrap">
        <Typography fontSize={14} fontWeight={700}>
          🐝 Bieneliste — angeschlossene Hausverwaltungen
        </Typography>
        <Box ml="auto" />
        <Button
          size="small"
          variant={filter === 'alle' ? 'contained' : 'outlined'}
          sx={{ textTransform: 'none' }}
          onClick={() => setFilter('alle')}
        >
          Alle
        </Button>
        <Button
          size="small"
          variant={filter === 'aktiv' ? 'contained' : 'outlined'}
          sx={{ textTransform: 'none' }}
          onClick={() => setFilter('aktiv')}
        >
          Nur aktive
        </Button>
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon icon="tabler:mail-plus" />}
          sx={{ textTransform: 'none' }}
          onClick={() => setEinladungOffen(true)}
        >
          Hausverwaltung einladen
        </Button>
      </Stack>

      <Grid container spacing={1.5} mb={2}>
        {liste.map((p) => (
          <Grid item xs={12} sm={6} md={4} key={p.id}>
            <ProviderKarte
              p={p}
              onWaehlen={providerWaehlen}
              onFreischalten={freischalten}
              onBestaetigen={bestaetigen}
            />
          </Grid>
        ))}
      </Grid>

      <Typography fontSize={12} color="text.secondary" mb={2}>
        {ANMIET_EASYASSET.name}: SCHUFA-Anbindung in Entwicklung — bis dahin läuft die Abfrage
        ausschließlich über eine angeschlossene Hausverwaltung. {DISCLAIMER_SCHUFA_DEMO}
      </Typography>

      {/* Einwilligung je Antragsteller */}
      <Grid container spacing={2}>
        {[1, ...(at2Vorhanden ? [2] : [])].map((at) => {
          const s = st(at);
          const t = anmietTexte(s.providerId);
          const badge = anmietBadge(s.status);

          return (
            <Grid item xs={12} md={at2Vorhanden ? 6 : 12} key={at}>
              <Box bgcolor="var(--ef-karte)" border={`1.5px solid ${badge.brd}`} borderRadius="8px" p={2}>
                <Stack direction="row" alignItems="center" gap={1} mb={1}>
                  <Typography fontSize={14} fontWeight={700}>
                    {t.karteiName} — AT{at}
                  </Typography>
                  <Chip
                    size="small"
                    label={badge.text}
                    sx={{ fontSize: 12, height: 24, bgcolor: badge.bg, color: badge.col }}
                  />
                </Stack>
                <Typography fontSize={12.5} color={FARBEN.g500} mb={1}>
                  Hausverwaltung: {t.providerName}
                </Typography>
                <Typography fontSize={13.5} color={FARBEN.g700} fontStyle="italic" mb={1.25}>
                  {t.consentText}
                </Typography>

                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={!!s.zustimmung}
                      onChange={(e) => setzStatus(at, { zustimmung: e.target.checked })}
                    />
                  }
                  label={
                    <Typography fontSize={13.5}>
                      Kunde stimmt der Aufnahme in die Anmietungskartei und der Bonitätsprüfung zu
                    </Typography>
                  }
                />

                <Stack direction="row" gap={1} mt={1} alignItems="center">
                  <TextField
                    size="small"
                    fullWidth
                    label="Mobilnummer"
                    value={s.mobil ?? ''}
                    onChange={(e) => setzStatus(at, { mobil: e.target.value })}
                  />
                  <Button
                    variant="contained"
                    sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
                    onClick={() => linkSenden(at)}
                  >
                    {VERSAND_AKTIV ? 'Link per SMS senden' : 'Link erzeugen'}
                  </Button>
                </Stack>

                {s.status !== 'ausstehend' && (
                  <Box mt={1.5} p={1.25} bgcolor={FARBEN.g50} borderRadius="6px">
                    <Typography
                      fontSize={12}
                      fontWeight={700}
                      color={FARBEN.g500}

                      letterSpacing=".04em"
                      mb={0.5}
                    >
                      Status-Verlauf
                    </Typography>
                    <Typography fontSize={12.5} color={FARBEN.g600}>
                      ✉ Link erstellt für {s.mobil} · {zeitstempel(s.smsAt)}
                      {s.preview ? ' (kein Versand — Gate aus)' : ''}
                    </Typography>
                    {s.status === 'bestaetigt' ? (
                      <Typography fontSize={12.5} color={FARBEN.gruenD} fontWeight={600}>
                        ✓ Einwilligung bestätigt · {zeitstempel(s.bestaetigtAt)}
                      </Typography>
                    ) : (
                      <Stack direction="row" alignItems="center" gap={1} mt={0.5} flexWrap="wrap">
                        <Typography fontSize={12.5} color={FARBEN.g500} fontStyle="italic">
                          Wartet auf Kunden-Bestätigung … (Seite prüft automatisch)
                        </Typography>
                        {s.preview && (
                          <Button
                            size="small"
                            sx={{ textTransform: 'none', fontSize: 12 }}
                            onClick={() =>
                              setzStatus(at, {
                                status: 'bestaetigt',
                                bestaetigtAt: new Date().toISOString()
                              })
                            }
                          >
                            Bestätigung manuell erfassen
                          </Button>
                        )}
                      </Stack>
                    )}
                    {s.signUrl && (
                      <Stack direction="row" alignItems="center" gap={1} mt={0.75}>
                        <TextField
                          size="small"
                          fullWidth
                          value={s.signUrl}
                          InputProps={{ readOnly: true, sx: { fontSize: 12 } }}
                        />
                        <Button
                          size="small"
                          sx={{ textTransform: 'none' }}
                          onClick={() => navigator.clipboard?.writeText(s.signUrl)}
                        >
                          Kopieren
                        </Button>
                      </Stack>
                    )}
                  </Box>
                )}
              </Box>
            </Grid>
          );
        })}
      </Grid>

      {/* Einladungs-Dialog */}
      <Dialog
        open={einladungOffen}
        onClose={() => setEinladungOffen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>
          Hausverwaltung zu EasyFin einladen
        </DialogTitle>
        <DialogContent>
          <Typography fontSize={13.5} color={FARBEN.g600} mb={2}>
            Lade eine noch nicht angebundene Hausverwaltung zu EasyFin ein. Die Einladungs-Mail
            erklärt, dass eine Hausverwaltungssoftware inklusive ist. Nach Registrierung erscheint
            die Hausverwaltung in der Bieneliste und kann für SCHUFA-Anfragen freigeschaltet werden.
          </Typography>
          <Stack gap={1.5}>
            <TextField
              size="small"
              label="Name der Hausverwaltung *"
              placeholder="z.B. Bauverein Rhein-Neckar eG"
              value={invName}
              onChange={(e) => setInvName(e.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5}>
              <TextField
                size="small"
                fullWidth
                label="Ansprechpartner"
                placeholder="Vor- und Nachname"
                value={invKontakt}
                onChange={(e) => setInvKontakt(e.target.value)}
              />
              <TextField
                size="small"
                fullWidth
                type="email"
                label="E-Mail *"
                placeholder="kontakt@hausverwaltung.de"
                value={invMail}
                onChange={(e) => setInvMail(e.target.value)}
              />
            </Stack>
            <Box>
              <Typography
                fontSize={12.5}
                fontWeight={700}
                color={FARBEN.g500}

                letterSpacing=".04em"
                mb={0.5}
              >
                Einladungstext (E-Mail-Vorschau)
              </Typography>
              <Box
                component="pre"
                m={0}
                p={1.5}
                maxHeight={190}
                overflow="auto"
                bgcolor={FARBEN.g50}
                border={`1px solid ${FARBEN.g200}`}
                borderRadius="6px"
                fontSize={12.5}
                lineHeight={1.55}
                color={FARBEN.g700}
                sx={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}
              >
                {hvEinladungMailtext({ name: invName, kontakt: invKontakt })}
              </Box>
            </Box>
            {!VERSAND_AKTIV && (
              <Alert severity="info" sx={{ fontSize: 12.5 }}>
                Versand-Gate ist aus (NEXT_PUBLIC_PRUEFUNGEN_VERSAND). Der Text kann kopiert und aus
                dem eigenen Postfach versendet werden.
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button sx={{ textTransform: 'none' }} onClick={() => setEinladungOffen(false)}>
            Abbrechen
          </Button>
          <Button
            variant="contained"
            sx={{ textTransform: 'none' }}
            onClick={einladungSenden}
            startIcon={<Icon icon="tabler:send" />}
          >
            EasyFin-Einladung senden
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
