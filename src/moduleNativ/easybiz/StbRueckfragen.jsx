// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Steuerberater-Rückfragen.
//
// Portiert aus dem Skriptblock „STEUERBERATER RÜCKFRAGEN MODULE" im HTML-Embed
// (renderStbLists / updateCounts / toggleAll* / addCustomFrage /
// generateStbEmail / copyStbEmail).
//
// ABWEICHUNG (bewusst, dokumentiert): Der Prototyp verschickte die E-Mail über
// einen Gmail-MCP-Server (mcp_servers im /api/ai/messages-Aufruf). Dieser Weg
// ist NICHT portiert — in der Suite gibt es weder die Passthrough-Route noch
// eine geprüfte Gmail-Anbindung, und ein unbeaufsichtigter Mailversand aus einer
// Serverroute wäre ohne Freigabe nicht vertretbar. Stattdessen: Entwurf per KI,
// „In Zwischenablage kopieren" und „Im E-Mail-Programm öffnen" (mailto), damit
// der Versand im Postfach des Vermittlers bestätigt wird. Offener Punkt.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Button, Checkbox, Grid, TextField, Typography } from '@mui/material';
import { Karte, KLEIN, Pille } from './bausteine';
import { kiStbMail } from './datenquelle';
import {
  FARBE,
  STB_DOKUMENTE_VORLAGE,
  STB_FRAGEN_VORLAGE,
  STB_KAT_FARBEN,
  STB_MAIL_START
} from './konstanten';

export const STB_START = {
  kanzlei: '',
  email: '',
  mandant: '',
  dokumente: STB_DOKUMENTE_VORLAGE,
  fragen: STB_FRAGEN_VORLAGE,
  betreff: '',
  text: STB_MAIL_START,
  verlauf: []
};

/** Anhak-Zeile mit Titel, Erläuterung und optionaler Prioritäts-/Kategorie-Marke. */
function Punkt({ eintrag, nummer, farbeAkzent, onToggle, children }) {
  return (
    <Box
      component="label"
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1,
        px: 2,
        py: 1.25,
        borderBottom: `1px solid ${FARBE.rahmen}`,
        cursor: 'pointer',
        '&:hover': { background: FARBE.flaeche }
      }}
    >
      <Checkbox
        size="small"
        checked={!!eintrag.checked}
        onChange={onToggle}
        sx={{ p: 0, mt: 0.25, color: farbeAkzent, '&.Mui-checked': { color: farbeAkzent } }}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
          {eintrag.kat ? (
            <Box
              component="span"
              sx={{
                fontSize: 12.5,
                fontWeight: 700,
                color: '#fff',
                px: 0.9,
                py: '1px',
                borderRadius: 5,
                background: STB_KAT_FARBEN[eintrag.kat] || '#374155'
              }}
            >
              {eintrag.kat}
            </Box>
          ) : null}
          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
            {nummer ? `${nummer}. ` : ''}
            {eintrag.label}
          </Typography>
        </Box>
        {eintrag.sub || eintrag.detail ? (
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.25, lineHeight: 1.5 }}>
            {eintrag.sub || eintrag.detail}
          </Typography>
        ) : null}
      </Box>
      {children}
    </Box>
  );
}

export default function StbRueckfragen({ stand, onAendern, fallName, onMeldung }) {
  const s = { ...STB_START, ...(stand ?? {}) };
  const [bearbeitet, setBearbeitet] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const [kopiert, setKopiert] = useState(false);
  const [neueFrage, setNeueFrage] = useState('');

  const dokumente = s.dokumente ?? [];
  const fragen = s.fragen ?? [];
  const gewaehlteDoks = dokumente.filter((d) => d.checked);
  const gewaehlteFragen = fragen.filter((f) => f.checked);
  const mandant = s.mandant || fallName || '';

  const setze = (patch) => onAendern({ ...s, ...patch });
  const toggle = (liste, feld, id) =>
    setze({ [feld]: liste.map((x) => (x.id === id ? { ...x, checked: !x.checked } : x)) });
  const alleUm = (liste, feld) => {
    const alle = liste.every((x) => x.checked);
    setze({ [feld]: liste.map((x) => ({ ...x, checked: !alle })) });
  };

  async function entwerfen() {
    if (!gewaehlteDoks.length && !gewaehlteFragen.length) {
      onMeldung?.('Bitte mindestens einen Punkt auswählen.', 'warn');

      return;
    }
    setLaedt(true);
    try {
      const d = await kiStbMail({
        kanzlei: s.kanzlei,
        mandant,
        dokumente: gewaehlteDoks,
        fragen: gewaehlteFragen
      });
      setze({ betreff: d?.betreff || s.betreff, text: d?.text || s.text });
      onMeldung?.('✓ E-Mail-Entwurf erstellt', 'ok');
    } catch (e) {
      onMeldung?.(e.message || 'Fehler beim Generieren. Bitte manuell verfassen.', 'warn');
    } finally {
      setLaedt(false);
    }
  }

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(`Betreff: ${s.betreff}\n\n${s.text}`);
      setKopiert(true);
      setTimeout(() => setKopiert(false), 2000);
    } catch {
      onMeldung?.('Kopieren nicht möglich', 'warn');
    }
  }

  /** Öffnet den Entwurf im Standard-Mailprogramm — der Versand bleibt beim Nutzer. */
  function imMailprogramm() {
    if (!s.email) {
      onMeldung?.('Bitte zuerst die E-Mail-Adresse der Kanzlei erfassen.', 'warn');

      return;
    }
    const url = `mailto:${encodeURIComponent(s.email)}?subject=${encodeURIComponent(
      s.betreff || ''
    )}&body=${encodeURIComponent(s.text || '')}`;
    if (typeof window !== 'undefined') window.location.href = url;
    setze({
      verlauf: [
        { betreff: s.betreff, zeitpunkt: new Date().toISOString() },
        ...(s.verlauf ?? [])
      ].slice(0, 10)
    });
  }

  function frageHinzufuegen() {
    const v = neueFrage.trim();
    if (!v) return;
    setze({
      fragen: [
        ...fragen,
        {
          id: `fc${Date.now()}`,
          label: v,
          detail: '(Individuell hinzugefügt)',
          checked: true,
          kat: 'Sonstig'
        }
      ]
    });
    setNeueFrage('');
  }

  return (
    <Box>
      <Box
        sx={{
          background: FARBE.orange,
          borderRadius: 2,
          p: 2,
          mb: 1.75,
          display: 'flex',
          alignItems: 'center',
          gap: 1.75,
          flexWrap: 'wrap'
        }}
      >
        <Typography sx={{ fontSize: 28 }}>📋</Typography>
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
            Steuerberater – Offene Rückfragen
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,.75)', fontSize: 12.5, mt: 0.25 }}>
            Fehlende Unterlagen &amp; Klärungsbedarf aus der Bilanzanalyse · Direkt per E-Mail an
            den Steuerberater senden
          </Typography>
        </Box>
        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            background: 'rgba(255,255,255,.15)',
            border: '1px solid rgba(255,255,255,.3)',
            borderRadius: 5,
            color: '#fff',
            fontSize: 12.5,
            fontWeight: 700
          }}
        >
          ⏳ {gewaehlteDoks.length + gewaehlteFragen.length} Punkte ausgewählt
        </Box>
      </Box>

      <Grid container spacing={1.75} alignItems="flex-start">
        <Grid item xs={12} md={7}>
          <Karte
            titel="📇 Steuerberater Kontakt"
            aktion={
              <Button
                size="small"
                onClick={() => setBearbeitet((v) => !v)}
                sx={{ textTransform: 'none' }}
              >
                {bearbeitet ? '✓ Fertig' : '✏ Bearbeiten'}
              </Button>
            }
          >
            {bearbeitet ? (
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    {...KLEIN}
                    label="Kanzlei / Name"
                    value={s.kanzlei}
                    onChange={(e) => setze({ kanzlei: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    {...KLEIN}
                    type="email"
                    label="E-Mail *"
                    value={s.email}
                    onChange={(e) => setze({ email: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    {...KLEIN}
                    label="Zuständig für"
                    value={s.mandant}
                    placeholder={fallName || ''}
                    onChange={(e) => setze({ mandant: e.target.value })}
                  />
                </Grid>
              </Grid>
            ) : (
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Box>
                  <Typography
                    sx={{ fontSize: 12, color: 'text.secondary' }}
                  >
                    Name / Kanzlei
                  </Typography>
                  <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{s.kanzlei || '–'}</Typography>
                </Box>
                <Box>
                  <Typography
                    sx={{ fontSize: 12, color: 'text.secondary' }}
                  >
                    E-Mail
                  </Typography>
                  <Typography sx={{ fontSize: 14, fontWeight: 600, color: FARBE.primaer }}>
                    {s.email || '–'}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    sx={{ fontSize: 12, color: 'text.secondary' }}
                  >
                    Zuständig für
                  </Typography>
                  <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{mandant || '–'}</Typography>
                </Box>
              </Box>
            )}
          </Karte>

          <Karte
            titel="📁 Fehlende Unterlagen"
            bodySx={{ p: 0 }}
            aktion={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Pille farbe={FARBE.orange} hintergrund={FARBE.orangeHell}>
                  {gewaehlteDoks.length} fehlend
                </Pille>
                <Button
                  size="small"
                  onClick={() => alleUm(dokumente, 'dokumente')}
                  sx={{ textTransform: 'none' }}
                >
                  Alle (ab)wählen
                </Button>
              </Box>
            }
          >
            {dokumente.map((d) => (
              <Punkt
                key={d.id}
                eintrag={d}
                farbeAkzent={FARBE.orange}
                onToggle={() => toggle(dokumente, 'dokumente', d.id)}
              >
                <Pille
                  farbe={d.prio === 'hoch' ? FARBE.rotDunkel : FARBE.gelb}
                  hintergrund={d.prio === 'hoch' ? FARBE.rotHell : FARBE.gelbHell}
                >
                  {d.prio === 'hoch' ? '● Dringend' : '○ Mittel'}
                </Pille>
              </Punkt>
            ))}
          </Karte>

          <Karte
            titel="❓ Offene Rückfragen – Bilanzanalyse"
            bodySx={{ p: 0 }}
            aktion={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Pille farbe={FARBE.rotDunkel} hintergrund={FARBE.rotHell}>
                  {gewaehlteFragen.length} offen
                </Pille>
                <Button
                  size="small"
                  onClick={() => alleUm(fragen, 'fragen')}
                  sx={{ textTransform: 'none' }}
                >
                  Alle (ab)wählen
                </Button>
              </Box>
            }
          >
            {fragen.map((f, i) => (
              <Punkt
                key={f.id}
                eintrag={f}
                nummer={i + 1}
                farbeAkzent={FARBE.rot}
                onToggle={() => toggle(fragen, 'fragen', f.id)}
              />
            ))}
          </Karte>

          <Karte titel="✏ Eigene Rückfrage hinzufügen">
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                {...KLEIN}
                placeholder="Fragestellung eingeben …"
                value={neueFrage}
                onChange={(e) => setNeueFrage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') frageHinzufuegen();
                }}
              />
              <Button
                variant="contained"
                size="small"
                onClick={frageHinzufuegen}
                sx={{
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  background: FARBE.primaer,
                  '&:hover': { background: FARBE.dunkel }
                }}
              >
                + Hinzufügen
              </Button>
            </Box>
          </Karte>
        </Grid>

        <Grid item xs={12} md={5}>
          <Karte
            titel="✉ E-Mail an Steuerberater"
            sx={{ position: { md: 'sticky' }, top: { md: 16 } }}
            kopfSx={{ background: '#0177b3' }}
          >
            <Button
              fullWidth
              onClick={entwerfen}
              disabled={laedt}
              sx={{
                height: 38,
                mb: 1.5,
                textTransform: 'none',
                fontWeight: 700,
                color: '#fff',
                background: FARBE.orange,
                '&:hover': { background: 'var(--ef-ton-text-orange)' }
              }}
            >
              {laedt ? 'KI verfasst E-Mail …' : '✨ E-Mail KI-gestützt verfassen'}
            </Button>

            <TextField
              {...KLEIN}
              label="Betreff"
              value={s.betreff}
              onChange={(e) => setze({ betreff: e.target.value })}
              sx={{ mb: 1.25 }}
            />
            <TextField
              {...KLEIN}
              label="Nachricht"
              multiline
              minRows={12}
              value={s.text}
              onChange={(e) => setze({ text: e.target.value })}
              sx={{ mb: 1.25 }}
            />
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.25,
                py: 1,
                background: FARBE.flaeche,
                border: `1px solid ${FARBE.rahmen}`,
                borderRadius: 1,
                mb: 1.5
              }}
            >
              <Typography sx={{ fontSize: 13.5, color: 'text.secondary' }}>An:</Typography>
              <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: FARBE.primaer }}>
                {s.email || '–'}
              </Typography>
            </Box>

            <Button
              fullWidth
              variant="contained"
              onClick={imMailprogramm}
              sx={{
                mb: 1,
                textTransform: 'none',
                fontWeight: 700,
                background: FARBE.primaer,
                '&:hover': { background: FARBE.dunkel }
              }}
            >
              📤 Im E-Mail-Programm öffnen
            </Button>
            <Button fullWidth variant="outlined" onClick={kopieren} sx={{ textTransform: 'none' }}>
              {kopiert ? '✓ Kopiert!' : '📋 In Zwischenablage kopieren'}
            </Button>

            {s.verlauf?.length ? (
              <Box sx={{ mt: 2, pt: 1.5, borderTop: `1px solid ${FARBE.rahmen}` }}>
                <Typography
                  sx={{ fontSize: 12, fontWeight: 800, mb: 1 }}
                >
                  Geöffnet
                </Typography>
                {s.verlauf.map((v, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      gap: 1,
                      py: 0.75,
                      fontSize: 13.5,
                      borderBottom: `1px solid ${FARBE.rahmen}`
                    }}
                  >
                    <Box component="span" sx={{ color: FARBE.gruenDunkel }}>
                      ✓
                    </Box>
                    <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
                      {(v.betreff || '').slice(0, 40)}…
                    </Box>
                    <Box component="span" sx={{ color: 'text.secondary' }}>
                      {new Date(v.zeitpunkt).toLocaleDateString('de-DE')}
                    </Box>
                  </Box>
                ))}
              </Box>
            ) : null}
          </Karte>
        </Grid>
      </Grid>
    </Box>
  );
}
