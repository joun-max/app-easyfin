// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — Untertab „Reverse Engineering".
//
// Nativer Nachbau von BankReverse() (bibi-modul.html Z. 8997):
//   4 Statistikkacheln (Katalog-Kriterien · beobachtet · im Wiki belegt · Lücken)
//   → Wiki-Liste der Bank (hier wird der Mail-Ingest sichtbar)
//   → Eingabefeld für EP2-Hinweisblöcke
//   → Beobachtungsliste
//   → Kriterien-Katalog nach Bereich, eingefärbt nach Abdeckungsstatus
//   → Mail-ENTWURF für offene Kriterien (Versand ausschließlich manuell)
//
// Der Markdown-Renderer des Originals (bibiMd) ist auf das Nötigste reduziert:
// Absätze, Aufzählungen, **fett**. Kein HTML aus dem Inhalt — die Wiki-Texte
// stammen aus dem Mail-Ingest und sind damit fremde Eingaben.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import { FARBEN } from './konstanten';
import { KRITERIEN_BEREICHE } from './kriterienKatalog';
import {
  REVERSE_ANFRAGE_TITEL,
  REVERSE_PLATZHALTER,
  REVERSE_TITEL,
  reverseErklaerung,
  TEXTE
} from './texte';
import { anfrageEntwurf, hinweiseErfassen, reverseLaden } from './datenquelle';

const STATUS_FARBE = { beobachtet: '#16a34a', wiki: '#2196F3', luecke: '#dc2626' };

/** Minimaler Markdown-Renderer für Wiki-Inhalte (Absätze, Listen, **fett**). */
function MarkdownLeicht({ text }) {
  const zeilen = String(text || '').split(/\r?\n/);

  return (
    <Box sx={{ fontSize: '.76rem', lineHeight: 1.6, color: FARBEN.text }}>
      {zeilen.map((z, i) => {
        const roh = z.trim();
        if (!roh) return <Box key={i} sx={{ height: 6 }} />;
        const liste = /^[-*•]\s+/.test(roh);
        const inhalt = liste ? roh.replace(/^[-*•]\s+/, '') : roh;
        const teile = inhalt.split(/\*\*(.+?)\*\*/g);

        return (
          <Typography
            key={i}
            component="div"
            sx={{ fontSize: '.76rem', pl: liste ? 2 : 0, position: 'relative' }}
          >
            {liste ? (
              <Box component="span" sx={{ position: 'absolute', left: 6 }}>
                •
              </Box>
            ) : null}
            {teile.map((t, j) =>
              j % 2 ? <b key={j}>{t}</b> : <React.Fragment key={j}>{t}</React.Fragment>
            )}
          </Typography>
        );
      })}
    </Box>
  );
}

export default function BankReverse({ bank }) {
  // Wunschname des Vermittlers (Standard 'Bibi') für die Erklärzeile.
  const { name: biberName } = useBiberName();

  const [daten, setDaten] = React.useState(null);
  const [fall, setFall] = React.useState('');
  const [hinweise, setHinweise] = React.useState('');
  const [meldung, setMeldung] = React.useState('');
  const [entwurf, setEntwurf] = React.useState(null);
  const [offenesWiki, setOffenesWiki] = React.useState(null);
  const [kopiert, setKopiert] = React.useState(false);

  const laden = React.useCallback(() => {
    if (!bank.id) return;
    reverseLaden(bank.id)
      .then(setDaten)
      .catch((e) => setMeldung(`Fehler: ${e.message}`));
  }, [bank.id]);

  React.useEffect(() => {
    setDaten(null);
    setEntwurf(null);
    setMeldung('');
    laden();
  }, [laden]);

  const senden = () => {
    if (!hinweise.trim()) return;
    setMeldung('');
    hinweiseErfassen({ bankId: bank.id, fallReferenz: fall, text: hinweise })
      .then((j) => {
        setMeldung(
          `${j.anzahl} Beobachtung(en) erfasst${j.erfolgsquote ? ` · Erfolgsquote ${j.erfolgsquote}` : ''}`
        );
        setHinweise('');
        setFall('');
        laden();
      })
      .catch((e) => setMeldung(`Fehler: ${e.message}`));
  };

  const entwurfHolen = () => {
    anfrageEntwurf(bank.id)
      .then(setEntwurf)
      .catch((e) => setMeldung(`Fehler: ${e.message}`));
  };

  const kopieren = () => {
    if (!entwurf?.inhalt || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(entwurf.inhalt)
      .then(() => {
        setKopiert(true);
        setTimeout(() => setKopiert(false), 2200);
      })
      .catch(() => {});
  };

  const stat = daten?.statistik;
  const wikis = daten?.wiki || [];
  const beob = daten?.beobachtungen || [];

  return (
    <Box>
      <Typography sx={{ fontSize: '.88rem', fontWeight: 700, mb: 0.5 }}>{REVERSE_TITEL}</Typography>
      <Typography sx={{ fontSize: '.73rem', color: FARBEN.textLeise, mb: 1.75, lineHeight: 1.55 }}>
        {reverseErklaerung(biberName)}
      </Typography>

      {daten === null ? (
        <Typography sx={{ fontSize: '.76rem', color: FARBEN.textSehrLeise, mb: 2 }}>
          {TEXTE.laedt}
        </Typography>
      ) : null}

      {stat ? (
        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap mb={2}>
          {[
            ['Katalog-Kriterien', stat.gesamt, FARBEN.textLeise],
            ['beobachtet', stat.beobachtet, '#16a34a'],
            ['im Wiki belegt', stat.nurWiki, '#2196F3'],
            ['Lücken', stat.luecken, '#dc2626']
          ].map(([l, v, c]) => (
            <Paper key={l} variant="outlined" sx={{ px: 1.75, py: 1, borderColor: FARBEN.rahmen }}>
              <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: c }}>{v}</Typography>
              <Typography sx={{ fontSize: '.6rem', color: FARBEN.textSehrLeise }}>{l}</Typography>
            </Paper>
          ))}
        </Stack>
      ) : null}

      {wikis.length > 0 ? (
        <Box mb={2}>
          <Typography sx={{ fontSize: '.78rem', fontWeight: 600, mb: 0.75 }}>
            📚 Erfasste Kriterien & Infos zu diesem Anbieter ({wikis.length})
          </Typography>
          <Paper variant="outlined" sx={{ borderColor: FARBEN.rahmen }}>
            {wikis.map((w) => (
              <Box key={w.id} sx={{ borderBottom: `0.5px solid ${FARBEN.flaeche}` }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ px: 1.75, py: 1.25, cursor: 'pointer' }}
                  onClick={() => setOffenesWiki(offenesWiki === w.id ? null : w.id)}
                >
                  <Typography sx={{ fontSize: '.76rem', fontWeight: 500 }}>
                    {w.titel}
                    <Box
                      component="span"
                      sx={{
                        fontSize: '.62rem',
                        fontWeight: 400,
                        color: FARBEN.textSehrLeise,
                        ml: 1
                      }}
                    >
                      {w.kategorie}
                      {w.gueltigAb ? ` · ab ${w.gueltigAb}` : ''}
                    </Box>
                  </Typography>
                  <Icon
                    icon={offenesWiki === w.id ? 'tabler:chevron-up' : 'tabler:chevron-down'}
                    width={14}
                  />
                </Stack>
                <Collapse in={offenesWiki === w.id}>
                  <Box sx={{ px: 2, pb: 1.5, bgcolor: 'var(--ef-flaeche)' }}>
                    <MarkdownLeicht text={w.inhalt} />
                  </Box>
                </Collapse>
              </Box>
            ))}
          </Paper>
        </Box>
      ) : null}

      <Paper variant="outlined" sx={{ p: 1.75, mb: 2, borderColor: FARBEN.rahmen }}>
        <Typography sx={{ fontSize: '.78rem', fontWeight: 600, mb: 1 }}>
          EP2-Hinweise einfügen (Erfolgsaussichten-Block)
        </Typography>
        <TextField
          size="small"
          fullWidth
          value={fall}
          onChange={(e) => setFall(e.target.value)}
          placeholder="Fallreferenz (z. B. EP2-Vorgangsnr. oder Kürzel)"
          sx={{ mb: 1 }}
        />
        <TextField
          size="small"
          fullWidth
          multiline
          rows={5}
          value={hinweise}
          onChange={(e) => setHinweise(e.target.value)}
          placeholder={REVERSE_PLATZHALTER}
        />
        <Stack direction="row" spacing={1.5} alignItems="center" mt={1.25}>
          <Button
            variant="contained"
            size="small"
            disabled={!hinweise.trim()}
            sx={{
              textTransform: 'none',
              bgcolor: FARBEN.primaer,
              '&:hover': { bgcolor: FARBEN.primaerDunkel }
            }}
            onClick={senden}
          >
            Beobachtungen erfassen
          </Button>
          {meldung ? (
            <Typography
              sx={{
                fontSize: '.73rem',
                color: meldung.startsWith('Fehler') ? '#dc2626' : '#16a34a'
              }}
            >
              {meldung}
            </Typography>
          ) : null}
        </Stack>
      </Paper>

      {beob.length > 0 ? (
        <Box mb={2}>
          <Typography sx={{ fontSize: '.78rem', fontWeight: 600, mb: 0.75 }}>
            Beobachtungen ({beob.length})
          </Typography>
          <Paper
            variant="outlined"
            sx={{ maxHeight: 220, overflowY: 'auto', borderColor: FARBEN.rahmen }}
          >
            {beob.map((b) => (
              <Box
                key={b.id}
                sx={{ px: 1.5, py: 1, borderBottom: `0.5px solid ${FARBEN.flaeche}` }}
              >
                <Typography sx={{ fontSize: '.73rem' }}>
                  <b>{b.parameter}</b>
                  {b.erfuellt === false ? (
                    <span style={{ color: '#dc2626' }}> · außerhalb</span>
                  ) : null}
                  {b.erfolgsquote ? ` · Quote ${b.erfolgsquote}` : ''}
                  {b.fallReferenz ? ` · Fall ${b.fallReferenz}` : ''}
                  {` · ${b.datumIso || ''}`}
                </Typography>
                {b.hinweisText ? (
                  <Typography sx={{ fontSize: '.7rem', color: FARBEN.textSehrLeise, mt: 0.25 }}>
                    {b.hinweisText}
                  </Typography>
                ) : null}
              </Box>
            ))}
          </Paper>
        </Box>
      ) : null}

      {daten?.katalog ? (
        <Box mb={2}>
          <Typography sx={{ fontSize: '.78rem', fontWeight: 600, mb: 0.75 }}>
            Kriterien-Katalog (EP erweiterte Finanzierungskriterien)
          </Typography>
          {KRITERIEN_BEREICHE.map((bereich) => (
            <Box key={bereich} mb={1}>
              <Typography
                sx={{
                  fontSize: '.68rem',
                  color: FARBEN.textSehrLeise,

                  letterSpacing: '.5px',
                  mt: 0.75,
                  mb: 0.5
                }}
              >
                {bereich}
              </Typography>
              <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap>
                {daten.katalog
                  .filter((k) => k.bereich === bereich)
                  .map((k) => (
                    <Box
                      key={k.name}
                      title={`${k.typ} · ${k.status === 'luecke' ? 'keine Daten' : k.status}`}
                      sx={{
                        fontSize: '.66rem',
                        px: 1.15,
                        py: 0.35,
                        borderRadius: 999,
                        border: `0.5px solid ${STATUS_FARBE[k.status]}`,
                        color: STATUS_FARBE[k.status],
                        bgcolor: 'var(--ef-karte)'
                      }}
                    >
                      {k.name}
                    </Box>
                  ))}
              </Stack>
            </Box>
          ))}
        </Box>
      ) : null}

      <Paper variant="outlined" sx={{ p: 1.75, borderColor: FARBEN.rahmen }}>
        <Typography sx={{ fontSize: '.78rem', fontWeight: 600, mb: 1 }}>
          {REVERSE_ANFRAGE_TITEL}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          sx={{ textTransform: 'none', color: FARBEN.primaer, borderColor: FARBEN.primaer }}
          onClick={entwurfHolen}
        >
          Mail-Entwurf für offene Kriterien erzeugen
        </Button>

        {entwurf?.betreff ? (
          <Box mt={1.5}>
            <Typography sx={{ fontSize: '.73rem', mb: 0.5 }}>
              <b>Betreff: </b>
              {entwurf.betreff}
            </Typography>
            <TextField
              size="small"
              fullWidth
              multiline
              rows={10}
              value={entwurf.inhalt}
              InputProps={{ readOnly: true }}
            />
            <Stack direction="row" spacing={1} mt={0.75} alignItems="center">
              <Button
                size="small"
                variant="outlined"
                sx={{ textTransform: 'none' }}
                onClick={kopieren}
              >
                {kopiert ? '✓ kopiert' : 'Text kopieren'}
              </Button>
              <Button
                size="small"
                variant="contained"
                href={`mailto:?subject=${encodeURIComponent(entwurf.betreff)}&body=${encodeURIComponent(
                  entwurf.inhalt
                )}`}
                sx={{
                  textTransform: 'none',
                  bgcolor: FARBEN.primaer,
                  '&:hover': { bgcolor: FARBEN.primaerDunkel }
                }}
              >
                In Mail-Programm öffnen
              </Button>
              <Typography sx={{ fontSize: '.66rem', color: '#a16207' }}>
                {entwurf.hinweis}
              </Typography>
            </Stack>
          </Box>
        ) : null}
      </Paper>
    </Box>
  );
}
