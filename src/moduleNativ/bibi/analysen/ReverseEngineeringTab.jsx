// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Bank-Reiter „Reverse Engineering".
//
// Port von BankReverse() aus easyhypo/public/bibi-modul.html. Aufbau von oben:
//   (a) Titel + Erklärsatz
//   (b) 4 Statistikkacheln (Katalog / beobachtet / im Wiki belegt / Lücken)
//   (c) Wiki-Akkordeon zu diesem Anbieter (Markdown-Rendering)
//   (d) Eingabekarte „EP2-Hinweise einfügen (Erfolgsaussichten-Block)"
//   (e) Liste der Beobachtungen (scrollend)
//   (f) Kriterien-Katalog als vier Bereichsgruppen mit farbcodierten Pillen
//   (g) Mail-ENTWURF für die offenen Kriterien
//
// Der Mail-Entwurf wird NICHT versendet — er wird angezeigt, kopiert oder ins
// Mailprogramm übergeben. Partnerkommunikation bleibt eine bewusste Handlung.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import { Karte, TabRahmen } from './Bausteine';
import * as daten from './datenquelle';
import { MARKE, MARKE_DUNKEL, REVERSE_STATUS_FARBE } from './konfiguration';
import { KRITERIEN_BEREICHE } from './kriterienAbdeckung';
import MiniMarkdown from './MiniMarkdown';
import { T } from './texte';

/** Eine Statistikkachel. */
function Kachel({ label, wert, farbe }) {
  return (
    <Box
      sx={{
        background: 'var(--ef-karte)',
        border: '0.5px solid #e1e5ea',
        borderRadius: '8px',
        padding: '8px 14px'
      }}
    >
      <Typography sx={{ fontSize: '17px', fontWeight: 700, color: farbe }}>{wert}</Typography>
      <Typography sx={{ fontSize: '10px', color: '#9aa3b0' }}>{label}</Typography>
    </Box>
  );
}

export default function ReverseEngineeringTab({ bank, darfBearbeiten = true }) {
  // Wunschname des Vermittlers (Standard 'Bibi') für den Erklärsatz.
  const { name: biberName } = useBiberName();

  const bankId = bank ? String(bank._id ?? bank.id ?? '') : '';
  const synchronisiert = /^[0-9a-fA-F]{24}$/.test(bankId);

  const [stand, setStand] = React.useState(null);
  const [hinweise, setHinweise] = React.useState('');
  const [fall, setFall] = React.useState('');
  const [meldung, setMeldung] = React.useState('');
  const [entwurf, setEntwurf] = React.useState(null);
  const [offenWiki, setOffenWiki] = React.useState(null);

  const laden = React.useCallback(() => {
    if (!synchronisiert) return;
    daten
      .reverseLaden(bankId)
      .then(setStand)
      .catch(() => setStand(null));
  }, [bankId, synchronisiert]);

  React.useEffect(() => {
    laden();
  }, [laden]);

  function hinweiseErfassen() {
    if (!hinweise.trim() || !synchronisiert) return;
    setMeldung('');
    daten
      .ep2HinweiseErfassen({ bankId, fallReferenz: fall, text: hinweise })
      .then((a) => {
        setMeldung(
          a.hinweis ||
            `${a.anzahl} Beobachtung(en) erfasst${
              a.erfolgsquote ? ` · Erfolgsquote ${a.erfolgsquote}` : ''
            }`
        );
        if (a.anzahl > 0) {
          setHinweise('');
          setFall('');
        }
        laden();
      })
      .catch((e) => setMeldung(`Fehler: ${e.message}`));
  }

  function entwurfHolen() {
    daten
      .kriterienAnfrageEntwurf(bankId)
      .then(setEntwurf)
      .catch((e) => setMeldung(`Fehler: ${e.message}`));
  }

  const statistik = stand?.statistik;
  const beobachtungen = stand?.beobachtungen ?? [];
  const wiki = stand?.wiki ?? [];
  const katalog = stand?.katalog ?? [];

  return (
    <TabRahmen>
      <Typography sx={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
        {T.reverseTitel}
      </Typography>
      <Typography sx={{ fontSize: '11.5px', color: '#5a6a7a', marginBottom: '14px' }}>
        {T.reverseUnter(biberName)}
      </Typography>

      {!synchronisiert ? (
        <Typography sx={{ fontSize: '11.5px', color: '#9aa3b0' }}>
          {T.nichtSynchronisiert}
        </Typography>
      ) : null}

      {statistik ? (
        <Stack
          direction="row"
          spacing={1.2}
          useFlexGap
          flexWrap="wrap"
          sx={{ marginBottom: '14px' }}
        >
          <Kachel label="Katalog-Kriterien" wert={statistik.gesamt} farbe="#5a6a7a" />
          <Kachel
            label="beobachtet"
            wert={statistik.beobachtet}
            farbe={REVERSE_STATUS_FARBE.beobachtet}
          />
          <Kachel
            label="im Wiki belegt"
            wert={statistik.nurWiki}
            farbe={REVERSE_STATUS_FARBE.wiki}
          />
          <Kachel label="Lücken" wert={statistik.luecken} farbe={REVERSE_STATUS_FARBE.luecke} />
        </Stack>
      ) : null}

      {wiki.length > 0 ? (
        <Box sx={{ marginBottom: '16px' }}>
          <Typography sx={{ fontWeight: 600, fontSize: '12.5px', marginBottom: '6px' }}>
            {`📚 Erfasste Kriterien & Infos zu diesem Anbieter (${wiki.length})`}
          </Typography>
          <Box sx={{ border: '0.5px solid #e1e5ea', borderRadius: '8px', background: 'var(--ef-karte)' }}>
            {wiki.map((w) => (
              <Box key={w._id} sx={{ borderBottom: '0.5px solid #f0f2f5' }}>
                <Box
                  onClick={() => setOffenWiki(offenWiki === w._id ? null : w._id)}
                  sx={{
                    padding: '9px 13px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <Typography sx={{ fontSize: '12px', fontWeight: 500 }}>
                    {w.titel}
                    <Box
                      component="span"
                      sx={{
                        fontSize: '10px',
                        fontWeight: 400,
                        color: '#9aa3b0',
                        marginLeft: '8px'
                      }}
                    >
                      {`${w.kategorie}${w.gueltigAb ? ` · ab ${w.gueltigAb}` : ''}`}
                    </Box>
                  </Typography>
                  <Box component="span" sx={{ color: '#9aa3b0', fontSize: '11px' }}>
                    {offenWiki === w._id ? '▴' : '▾'}
                  </Box>
                </Box>
                {offenWiki === w._id ? (
                  <Box sx={{ padding: '2px 16px 12px', background: 'var(--ef-flaeche)' }}>
                    <MiniMarkdown text={w.inhalt} />
                  </Box>
                ) : null}
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}

      <Karte sx={{ padding: '14px', marginBottom: '16px' }}>
        <Typography sx={{ fontWeight: 600, fontSize: '12.5px', marginBottom: '8px' }}>
          {T.reverseEingabeTitel}
        </Typography>
        <TextField
          size="small"
          fullWidth
          value={fall}
          onChange={(e) => setFall(e.target.value)}
          placeholder={T.reverseFallPlatzhalter}
          sx={{ marginBottom: '6px' }}
        />
        <TextField
          size="small"
          fullWidth
          multiline
          minRows={5}
          value={hinweise}
          onChange={(e) => setHinweise(e.target.value)}
          placeholder={T.reverseHinweisPlatzhalter}
        />
        <Stack direction="row" spacing={1.2} alignItems="center" sx={{ marginTop: '8px' }}>
          <Button
            variant="contained"
            size="small"
            disabled={!hinweise.trim() || !synchronisiert || !darfBearbeiten}
            onClick={hinweiseErfassen}
            sx={{
              textTransform: 'none',
              fontSize: '12px',
              background: '#1b6b45',
              '&:hover': { background: '#155235' }
            }}
          >
            {T.reverseErfassen}
          </Button>
          {meldung ? (
            <Typography
              sx={{
                fontSize: '11.5px',
                color: meldung.startsWith('Fehler') ? '#dc2626' : '#16a34a'
              }}
            >
              {meldung}
            </Typography>
          ) : null}
        </Stack>
      </Karte>

      {beobachtungen.length > 0 ? (
        <Box sx={{ marginBottom: '16px' }}>
          <Typography sx={{ fontWeight: 600, fontSize: '12.5px', marginBottom: '6px' }}>
            {`Beobachtungen (${beobachtungen.length})`}
          </Typography>
          <Box
            sx={{
              maxHeight: 220,
              overflowY: 'auto',
              border: '0.5px solid #e1e5ea',
              borderRadius: '8px'
            }}
          >
            {beobachtungen.map((b) => (
              <Box
                key={b._id}
                sx={{
                  padding: '7px 12px',
                  borderBottom: '0.5px solid #f0f2f5',
                  fontSize: '11.5px'
                }}
              >
                <b>{b.parameter}</b>
                {b.erfuellt === false ? (
                  <Box component="span" sx={{ color: '#dc2626' }}>
                    {' · außerhalb'}
                  </Box>
                ) : null}
                {b.erfolgsquote ? ` · Quote ${b.erfolgsquote}` : ''}
                {b.fallReferenz ? ` · Fall ${b.fallReferenz}` : ''}
                {` · ${b.datumIso || ''}`}
                {b.hinweisText ? (
                  <Box sx={{ color: '#9aa3b0', marginTop: '2px' }}>{b.hinweisText}</Box>
                ) : null}
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}

      {katalog.length > 0 ? (
        <Box sx={{ marginBottom: '16px' }}>
          <Typography sx={{ fontWeight: 600, fontSize: '12.5px', marginBottom: '6px' }}>
            {T.reverseKatalogTitel}
          </Typography>
          {KRITERIEN_BEREICHE.map((bereich) => (
            <Box key={bereich} sx={{ marginBottom: '8px' }}>
              <Typography
                sx={{
                  fontSize: '11px',
                  color: '#9aa3b0',
                  margin: '6px 0 4px',

                  letterSpacing: 0.5
                }}
              >
                {bereich}
              </Typography>
              <Stack direction="row" spacing={0.6} useFlexGap flexWrap="wrap">
                {katalog
                  .filter((k) => k.bereich === bereich)
                  .map((k) => (
                    <Box
                      key={k.name}
                      component="span"
                      title={`${k.typ} · ${k.status === 'luecke' ? 'keine Daten' : k.status}`}
                      sx={{
                        fontSize: '10.5px',
                        padding: '3px 9px',
                        borderRadius: '9999px',
                        border: `0.5px solid ${REVERSE_STATUS_FARBE[k.status]}`,
                        color: REVERSE_STATUS_FARBE[k.status],
                        background: 'var(--ef-karte)'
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

      <Karte sx={{ padding: '14px' }}>
        <Typography sx={{ fontWeight: 600, fontSize: '12.5px', marginBottom: '8px' }}>
          {T.reverseMailTitel}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          disabled={!synchronisiert}
          onClick={entwurfHolen}
          sx={{ textTransform: 'none', fontSize: '12px', color: MARKE, borderColor: MARKE }}
        >
          {T.reverseMailErzeugen}
        </Button>

        {entwurf?.betreff ? (
          <Box sx={{ marginTop: '10px' }}>
            <Typography sx={{ fontSize: '11.5px', marginBottom: '4px' }}>
              <b>Betreff: </b>
              {entwurf.betreff}
            </Typography>
            <TextField
              size="small"
              fullWidth
              multiline
              minRows={10}
              value={entwurf.inhalt}
              InputProps={{ readOnly: true }}
              sx={{ '& textarea': { fontSize: '11.5px' } }}
            />
            <Typography sx={{ fontSize: '10.5px', color: 'var(--ef-ton-text-gelb)', marginTop: '6px' }}>
              {entwurf.hinweis}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ marginTop: '6px' }}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => navigator.clipboard?.writeText(entwurf.inhalt)}
                sx={{
                  textTransform: 'none',
                  fontSize: '11.5px',
                  color: '#5a6a7a',
                  borderColor: 'var(--ef-rahmen)'
                }}
              >
                {T.reverseMailKopieren}
              </Button>
              <Button
                size="small"
                variant="contained"
                component="a"
                href={`mailto:?subject=${encodeURIComponent(
                  entwurf.betreff
                )}&body=${encodeURIComponent(entwurf.inhalt)}`}
                sx={{
                  textTransform: 'none',
                  fontSize: '11.5px',
                  background: MARKE,
                  '&:hover': { background: MARKE_DUNKEL }
                }}
              >
                {T.reverseMailOeffnen}
              </Button>
            </Stack>
          </Box>
        ) : null}
      </Karte>
    </TabRahmen>
  );
}
