// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „feed" — „Was Bibi zuletzt gelernt und gefunden hat".
//
// Aufbau von oben nach unten:
//   1. Wächter-Zentrale  (drei Schalter + „Jetzt ausführen", ./WaechterZentrale)
//   2. Überblick         (Einträge im Zeitraum, Bestand je Typ, Zeitraumfilter)
//   3. Karten            chronologisch: neue Wissenseinträge (nach Typ), jüngster
//                        Opportunity-Snapshot, Wertlauf, PC24-Abgleich,
//                        Konditionslauf
//   4. KI-Kostenüberblick aus BibiKiLog (Aufrufe/Tokens je Aufgabe, Tag/Woche)
//
// Datenweg: ausschließlich GET /api/bibi/feed über ./datenquelle.js. Die
// Verdichtung selbst liegt in ./aggregation.js (reine Funktionen, auch von der
// Route und den Assertions benutzt) — diese Datei rechnet nichts nach.
//
// ⚑ NUR LESEND. Der Feed löst keinen Lauf aus; das tut allein die Zentrale über
//   die bestehenden Exporte aus src/services/bibiKonditionsWaechter.js.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import LernPruefliste from './LernPruefliste';
import WaechterZentrale from './WaechterZentrale';
import { FEED_ZEITRAEUME, FEED_ZEITRAUM_STANDARD, typLabel } from './aggregation';
import { feedLaden } from './datenquelle';

const MARKE = '#0177b3';
const MARKE_DUNKEL = '#016192';
const RAHMEN = '#e1e5ea';
const LEISE = '#5a6a7a';

/** Symbol und Farbe je Kartenart. */
const KARTEN_STIL = {
  wissen: { icon: 'tabler:bulb', farbe: '#0177b3' },
  opportunity: { icon: 'tabler:trending-up', farbe: '#1b6b45' },
  wertlauf: { icon: 'tabler:home-search', farbe: '#7c3aed' },
  pc24: { icon: 'tabler:arrows-shuffle', farbe: 'var(--ef-ton-text-gelb)' },
  konditionen: { icon: 'tabler:percentage', farbe: 'var(--ef-ton-text-teal)' }
};

/** Zahl mit deutschen Tausenderpunkten; Euro-Werte ohne Nachkommastellen. */
function fmt(wert, einheit) {
  const n = Number(wert);
  if (!Number.isFinite(n)) return '—';
  const text = n.toLocaleString('de-DE', { maximumFractionDigits: einheit === '€' ? 0 : 2 });

  return einheit ? `${text} ${einheit}` : text;
}

/** Zeitpunkt lesbar (leer, wenn unbekannt). */
function fmtZeit(ms) {
  if (!ms) return '';

  return new Date(ms).toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/** Kennzahlenzeile einer Karte. */
function Kennzahlen({ eintraege }) {
  if (!eintraege?.length) return null;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(3,1fr)', md: 'repeat(4,1fr)' },
        gap: 1,
        mt: 1.25
      }}
    >
      {eintraege.map((k) => (
        <Box key={k.label} sx={{ border: `0.5px solid ${RAHMEN}`, borderRadius: 1, p: 1 }}>
          <Typography
            sx={{
              fontSize: 12,
              color: '#9aa3b0',

              letterSpacing: '.04em',
              fontWeight: 700
            }}
          >
            {k.label}
          </Typography>
          <Typography sx={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {fmt(k.wert, k.einheit)}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

/** Hinweisliste (Datenhygiene, Teilfehler eines Laufs). */
function Hinweise({ liste }) {
  if (!liste?.length) return null;

  return (
    <Box sx={{ mt: 1.25, p: 1.25, background: 'var(--ef-ton-orange)', borderRadius: 1 }}>
      <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'var(--ef-ton-text-gelb)', mb: 0.5 }}>
        HINWEISE DES LAUFS
      </Typography>
      {liste.slice(0, 8).map((h, i) => (
        <Typography key={i} sx={{ fontSize: 12.5, color: '#7c2d12', lineHeight: 1.5 }}>
          {`· ${h}`}
        </Typography>
      ))}
      {liste.length > 8 ? (
        <Typography sx={{ fontSize: 12.5, color: '#7c2d12', fontStyle: 'italic' }}>
          {`… und ${liste.length - 8} weitere`}
        </Typography>
      ) : null}
    </Box>
  );
}

/**
 * Quellenzeile einer Karte auf den Wunschnamen ziehen.
 *
 * Die Aggregation liefert fest 'Bibi-Wissensdatenbank (bibiwikieintrags)' — dort
 * bleibt der Text unangetastet (Route und Feed-Assertions hängen daran), ersetzt
 * wird erst hier bei der Anzeige. Die übrigen Quellen ('Opportunity-Lauf
 * (BibiOpportunitySnapshot)' …) tragen „Bibi" nur im Modellnamen und bleiben
 * deshalb bewusst unverändert.
 *
 * @param {string} quelle
 * @param {string} name Wunschname des Vermittlers
 */
function quelleAnzeige(quelle, name) {
  if (!quelle) return '';

  return String(quelle).replace(/^Bibi-Wissensdatenbank/, `${name}-Wissensdatenbank`);
}

/** Eine Feed-Karte. */
function FeedKarte({ karte, biberName }) {
  const stil = KARTEN_STIL[karte.art] ?? { icon: 'tabler:point', farbe: MARKE };

  return (
    <Box sx={{ border: `0.5px solid ${RAHMEN}`, borderRadius: 1.5, p: 2, mb: 1.5 }}>
      <Stack direction="row" alignItems="flex-start" spacing={1.25}>
        <Icon icon={stil.icon} width={20} color={stil.farbe} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{karte.titel}</Typography>
          <Typography sx={{ fontSize: 12.5, color: LEISE, mt: 0.25 }}>
            {[
              fmtZeit(karte.zeitMs),
              quelleAnzeige(karte.quelle, biberName),
              karte.vorschau ? 'Vorschau' : ''
            ]
              .filter(Boolean)
              .join(' · ')}
          </Typography>
        </Box>
      </Stack>

      <Kennzahlen eintraege={karte.kennzahlen} />

      {/* Wissenskarte: Gliederung nach Typ mit Beispieltiteln */}
      {karte.art === 'wissen'
        ? (karte.gruppen ?? []).map((g) => (
            <Box key={g.typ} sx={{ mt: 1.25 }}>
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Chip
                  label={`${typLabel(g.typ)} · ${g.anzahl}`}
                  size="small"
                  sx={{ height: 24, fontSize: 12, background: 'var(--ef-ton-blau)', color: MARKE_DUNKEL }}
                />
                {g.anbieter?.length ? (
                  <Typography sx={{ fontSize: 12, color: LEISE }}>
                    {g.anbieter.slice(0, 4).join(' · ')}
                    {g.anbieter.length > 4 ? ` +${g.anbieter.length - 4}` : ''}
                  </Typography>
                ) : null}
              </Stack>
              <Box component="ul" sx={{ m: '4px 0 0', pl: 2.5, listStyle: 'disc' }}>
                {(g.beispiele ?? []).map((b) => (
                  <li key={b.id || b.titel}>
                    <Typography component="span" sx={{ fontSize: 12.5, lineHeight: 1.55 }}>
                      {b.titel}
                    </Typography>
                    {b.anbieter ? (
                      <Typography component="span" sx={{ fontSize: 12.5, color: LEISE }}>
                        {` · ${b.anbieter}`}
                      </Typography>
                    ) : null}
                  </li>
                ))}
                {g.anzahl > (g.beispiele?.length ?? 0) ? (
                  <li>
                    <Typography
                      component="span"
                      sx={{ fontSize: 12.5, color: LEISE, fontStyle: 'italic' }}
                    >
                      {`… und ${g.anzahl - g.beispiele.length} weitere`}
                    </Typography>
                  </li>
                ) : null}
              </Box>
            </Box>
          ))
        : null}

      {/* Opportunity-Karte: neue Chancen namentlich */}
      {karte.art === 'opportunity' && karte.neue?.length ? (
        <Box sx={{ mt: 1.25 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, color: LEISE, mb: 0.5 }}>
            {`NEU SEIT DEM LETZTEN LAUF (${karte.neueGesamt})`}
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: '#1a2332', lineHeight: 1.55 }}>
            {karte.neue.join(' · ')}
          </Typography>
        </Box>
      ) : null}

      {/* Konditionskarte: Angebote knapp */}
      {karte.art === 'konditionen' && karte.angebote?.length ? (
        <Box sx={{ mt: 1.25, overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 12.5, minWidth: 420 }}>
            <thead>
              <tr>
                {['Anbieter', 'Produkt', 'Sollzins', 'Effektiv', 'Zinsbindung', 'PLZ'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '4px 8px',
                      borderBottom: `1px solid ${RAHMEN}`,
                      color: LEISE
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {karte.angebote.map((a, i) => (
                <tr key={`${a.anbieter}-${i}`}>
                  <td style={{ padding: '3px 8px' }}>{a.anbieter}</td>
                  <td style={{ padding: '3px 8px' }}>{a.produkt}</td>
                  <td style={{ padding: '3px 8px' }}>{a.sollZins ?? '—'}</td>
                  <td style={{ padding: '3px 8px' }}>{a.effektivZins ?? '—'}</td>
                  <td style={{ padding: '3px 8px' }}>{a.zinsbindung ?? '—'}</td>
                  <td style={{ padding: '3px 8px' }}>{a.plz}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {karte.angeboteGesamt > karte.angebote.length ? (
            <Typography sx={{ fontSize: 12.5, color: LEISE, fontStyle: 'italic', mt: 0.5 }}>
              {`… und ${karte.angeboteGesamt - karte.angebote.length} weitere Angebote`}
            </Typography>
          ) : null}
        </Box>
      ) : null}

      <Hinweise liste={karte.hinweise} />
    </Box>
  );
}

/** KI-Kostenüberblick (Aufrufe/Tokens — bewusst keine Euro-Beträge). */
function KiKosten({ kosten }) {
  const jeAufgabe = kosten?.jeAufgabe ?? [];

  return (
    <Box sx={{ border: `0.5px solid ${RAHMEN}`, borderRadius: 1.5, p: 2, mt: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Icon icon="tabler:coin" width={19} color={MARKE_DUNKEL} />
        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>KI-Aufrufe (BibiKiLog)</Typography>
      </Stack>

      <Kennzahlen
        eintraege={[
          { label: '24 h · Aufrufe', wert: kosten?.tag?.aufrufe ?? 0 },
          { label: '24 h · Input-Tokens', wert: kosten?.tag?.inputTokens ?? 0 },
          { label: '24 h · Output-Tokens', wert: kosten?.tag?.outputTokens ?? 0 },
          { label: '24 h · Fehler', wert: kosten?.tag?.fehler ?? 0 },
          { label: '7 Tage · Aufrufe', wert: kosten?.woche?.aufrufe ?? 0 },
          { label: '7 Tage · Input-Tokens', wert: kosten?.woche?.inputTokens ?? 0 },
          { label: '7 Tage · Output-Tokens', wert: kosten?.woche?.outputTokens ?? 0 },
          { label: '7 Tage · Fehler', wert: kosten?.woche?.fehler ?? 0 }
        ]}
      />

      {jeAufgabe.length ? (
        <Box sx={{ mt: 1.5, overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 12.5, minWidth: 460 }}>
            <thead>
              <tr>
                {['Aufgabe', 'Aufrufe', 'Input', 'Output', 'Fehler', 'Modell(e)'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '4px 8px',
                      borderBottom: `1px solid ${RAHMEN}`,
                      color: LEISE
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jeAufgabe.slice(0, 20).map((a) => (
                <tr key={a.aufgabe}>
                  <td style={{ padding: '3px 8px' }}>{a.aufgabe}</td>
                  <td style={{ padding: '3px 8px', fontVariantNumeric: 'tabular-nums' }}>
                    {fmt(a.aufrufe)}
                  </td>
                  <td style={{ padding: '3px 8px', fontVariantNumeric: 'tabular-nums' }}>
                    {fmt(a.inputTokens)}
                  </td>
                  <td style={{ padding: '3px 8px', fontVariantNumeric: 'tabular-nums' }}>
                    {fmt(a.outputTokens)}
                  </td>
                  <td style={{ padding: '3px 8px' }}>{fmt(a.fehler)}</td>
                  <td style={{ padding: '3px 8px', color: LEISE }}>{a.modelle?.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      ) : (
        <Typography sx={{ fontSize: 12.5, color: LEISE, mt: 1 }}>
          Für den gewählten Zeitraum liegen keine KI-Protokollzeilen vor. Das Protokoll wird nur
          geschrieben, wenn EASYFIN_SUITE_MONGODB_URI in der Server-Umgebung gesetzt ist.
        </Typography>
      )}

      <Typography sx={{ fontSize: 12, color: LEISE, mt: 1, fontStyle: 'italic' }}>
        Es werden bewusst keine Euro-Beträge ausgewiesen: BibiKiLog führt keine Preisfelder, und
        Modellpreise gehören nicht hartkodiert in eine Anzeige.
      </Typography>
    </Box>
  );
}

export default function FeedBereich() {
  // Wunschname des Vermittlers (Standard 'Bibi') für die Überschrift.
  const { name: biberName } = useBiberName();
  const [zeitraum, setZeitraum] = React.useState(FEED_ZEITRAUM_STANDARD);
  const [daten, setDaten] = React.useState(null);
  const [laedt, setLaedt] = React.useState(false);
  const [fehler, setFehler] = React.useState('');

  const laden = React.useCallback((z) => {
    setLaedt(true);
    setFehler('');
    feedLaden({ zeitraum: z })
      .then((d) => setDaten(d))
      .catch((e) => setFehler(e?.message || 'Feed nicht ladbar'))
      .finally(() => setLaedt(false));
  }, []);

  React.useEffect(() => {
    laden(zeitraum);
  }, [laden, zeitraum]);

  const karten = daten?.karten ?? [];
  const ueberblick = daten?.ueberblick ?? {};
  const statistik = daten?.statistik ?? {};

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <WaechterZentrale onFertig={() => laden(zeitraum)} />

      {/* Lern-Prüfliste des Chats: offene Vermittlermeldungen freigeben/verwerfen.
          Blendet sich selbst aus, wenn nichts offen ist. */}
      <LernPruefliste />

      {/* Überblick + Zeitraumfilter */}
      <Box sx={{ border: `0.5px solid ${RAHMEN}`, borderRadius: 1.5, p: 2, mb: 2 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          spacing={1}
          sx={{ mb: 1 }}
        >
          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
            {`Was ${biberName} zuletzt gelernt und gefunden hat`}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Tabs
              value={zeitraum}
              onChange={(_e, v) => setZeitraum(v)}
              sx={{
                minHeight: 0,
                '& .MuiTabs-indicator': { display: 'none' },
                '& .MuiTab-root': {
                  textTransform: 'none',
                  minHeight: 0,
                  fontSize: 12.5,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: '999px',
                  border: 1,
                  borderColor: 'divider',
                  mr: 0.5
                },
                '& .Mui-selected': {
                  bgcolor: MARKE,
                  borderColor: MARKE,
                  color: '#fff !important',
                  fontWeight: 600
                }
              }}
            >
              {FEED_ZEITRAEUME.map((z) => (
                <Tab key={z.key} value={z.key} label={z.label} />
              ))}
            </Tabs>
            <Button
              size="small"
              onClick={() => laden(zeitraum)}
              disabled={laedt}
              startIcon={
                laedt ? <CircularProgress size={12} /> : <Icon icon="tabler:refresh" width={14} />
              }
              sx={{ textTransform: 'none', fontSize: 12.5, color: MARKE }}
            >
              Aktualisieren
            </Button>
          </Stack>
        </Stack>

        {fehler ? (
          <Typography sx={{ fontSize: 13.5, color: '#dc2626' }}>{`Fehler: ${fehler}`}</Typography>
        ) : null}

        <Kennzahlen
          eintraege={[
            { label: 'Neue Einträge im Zeitraum', wert: ueberblick.neueEintraege ?? 0 },
            { label: 'Karten', wert: ueberblick.kartenAnzahl ?? 0 },
            { label: 'Wissensbestand gesamt', wert: ueberblick.bestandGesamt ?? 0 },
            { label: 'Typen im Bestand', wert: ueberblick.typenGesamt ?? 0 }
          ]}
        />

        {Object.keys(statistik).length ? (
          <Stack direction="row" spacing={0.75} sx={{ mt: 1.25, flexWrap: 'wrap', gap: 0.75 }}>
            {Object.entries(statistik)
              .sort((a, b) => b[1] - a[1])
              .map(([typ, anzahl]) => (
                <Chip
                  key={typ}
                  size="small"
                  label={`${typLabel(typ)}: ${anzahl}`}
                  sx={{ height: 21, fontSize: 12 }}
                />
              ))}
          </Stack>
        ) : null}
      </Box>

      {/* Karten */}
      {laedt && !daten ? (
        <Stack direction="row" alignItems="center" spacing={1} sx={{ p: 2 }}>
          <CircularProgress size={16} />
          <Typography sx={{ fontSize: 14, color: LEISE }}>Feed wird geladen …</Typography>
        </Stack>
      ) : null}

      {daten && !karten.length ? (
        <Box
          sx={{
            border: `0.5px dashed ${RAHMEN}`,
            borderRadius: 1.5,
            p: 4,
            textAlign: 'center',
            color: LEISE,
            mb: 2
          }}
        >
          <Icon icon="tabler:mood-empty" width={26} />
          <Typography sx={{ mt: 1, fontSize: 13.5, fontWeight: 600 }}>
            Im gewählten Zeitraum gibt es nichts Neues
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13.5 }}>
            Entweder war kein Lauf aktiv, oder es sind keine neuen Wissenseinträge entstanden. Die
            Läufe lassen sich oben einschalten oder direkt ausführen.
          </Typography>
        </Box>
      ) : null}

      {karten.map((k) => (
        <FeedKarte key={`${k.art}-${k.zeitMs}`} karte={k} biberName={biberName} />
      ))}

      <KiKosten kosten={daten?.kiKosten} />
    </Box>
  );
}
