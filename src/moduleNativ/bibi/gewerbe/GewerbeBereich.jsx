// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „gewerbe" — Gewerbefinanzierung (Leasing · Factoring ·
// Businesskredit · Förderinstitute).
//
// NEUBAU 18.08.2026 (Martin: „dann neubau"). Der gleichnamige Reiter des alten
// bibi-modul.html bezog seine Tiefe aus `window.EASYGEWERBE`, einem
// localStorage-Katalog. Die 364 Gesellschaften selbst sind in der Kartei
// angekommen, ihre Struktur nicht: Sparten, Vertriebswege, Zielkunden und
// Produkte lagen als Fließtext im Notizfeld und waren weder filter- noch
// auswertbar.
//
// Aufbau: Spartenleiste → Anbieterliste → Detail mit Vertriebsweg, Zielkunden,
// Produkten und Anschreiben-Entwurf zum Kopieren.
//
// ⚑ KEIN VERSAND. Der Entwurf wird erzeugt und in die Zwischenablage gelegt —
//   verschickt wird er von Hand über das eigene Postfach. Diese Regel stammt
//   aus dem Original („KEIN automatischer Massenversand") und hat einen
//   rechtlichen Grund: Kaltakquise per Mail ist auch im B2B nur unter engen
//   Voraussetzungen zulässig (§ 7 UWG).
//
// ⚑ KEINE KONDITIONEN. Leasingfaktoren, Factoringgebühren und Zinssätze stehen
//   nicht im Katalog und gehören auch nicht hierher — sie stammen ausschließlich
//   aus der Kooperationsvereinbarung des jeweiligen Hauses.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { anschreibenEntwurf, gewerbeLaden } from './datenquelle';

const MARKE = '#0177b3';
const RAHMEN = '#e1e5ea';
const LEISE = '#5a6a7a';

/** Sparten wie im Katalog — Farbe je Sparte (aus dem Original übernommen). */
const SPARTEN = [
  { key: '', label: 'Alle', farbe: MARKE },
  { key: 'leasing', label: 'Leasing', farbe: '#0f766e' },
  { key: 'factoring', label: 'Factoring', farbe: '#7c3aed' },
  { key: 'gewerbekredit', label: 'Businesskredit', farbe: '#1e3a8a' },
  { key: 'plattform', label: 'Plattform', farbe: '#0d9488' },
  { key: 'mezzanine', label: 'Mezzanine', farbe: '#9333ea' },
  { key: 'sale-lease-back', label: 'Sale-and-lease-back', farbe: '#b45309' },
  { key: 'einkaufsfinanzierung', label: 'Einkaufsfinanzierung', farbe: '#0369a1' }
];

const SPARTE_FARBE = Object.fromEntries(SPARTEN.filter((s) => s.key).map((s) => [s.key, s.farbe]));
const SPARTE_LABEL = Object.fromEntries(SPARTEN.filter((s) => s.key).map((s) => [s.key, s.label]));

function euro(betrag) {
  return Number(betrag || 0).toLocaleString('de-DE', { maximumFractionDigits: 0 });
}

function Zeile({ a, aktiv, onWaehlen }) {
  return (
    <Box
      onClick={() => onWaehlen(a)}
      sx={{
        p: 1.2,
        cursor: 'pointer',
        borderBottom: `1px solid ${RAHMEN}`,
        background: aktiv ? '#eaf4fb' : 'transparent',
        borderLeft: `3px solid ${aktiv ? MARKE : 'transparent'}`,
        '&:hover': { background: aktiv ? '#eaf4fb' : '#f6f8fa' }
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.8}>
        {a.bankId ? (
          <Box
            component="img"
            src={`/api/bibi/banken/logo?bankId=${a.bankId}`}
            alt=""
            sx={{ width: 18, height: 18, objectFit: 'contain', flex: 'none', borderRadius: 0.5 }}
          />
        ) : (
          <Icon icon="tabler:building-warehouse" width={16} color={LEISE} />
        )}
        <Typography sx={{ fontSize: 14, fontWeight: 600, flex: 1, lineHeight: 1.3 }}>
          {a.name}
        </Typography>
        {a.unsicher ? (
          <Icon icon="tabler:alert-triangle" width={13} color="#b45309" title="Angaben unsicher" />
        ) : null}
      </Stack>
      <Stack direction="row" spacing={0.4} mt={0.5} flexWrap="wrap" useFlexGap>
        {(a.typen || []).map((t) => (
          <Chip
            key={t}
            size="small"
            label={SPARTE_LABEL[t] || t}
            sx={{
              height: 16,
              fontSize: 12,
              background: `${SPARTE_FARBE[t] || LEISE}18`,
              color: SPARTE_FARBE[t] || LEISE
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}

function Wert({ label, children }) {
  if (!children) return null;

  return (
    <Box mb={0.9}>
      <Typography
        sx={{ fontSize: 12, fontWeight: 700, color: '#8494a2', letterSpacing: '0.05em' }}
      >
        {label.toUpperCase()}
      </Typography>
      <Box sx={{ fontSize: 13.5, color: '#16202a', lineHeight: 1.5 }}>{children}</Box>
    </Box>
  );
}

export default function GewerbeBereich() {
  const [sparte, setSparte] = React.useState('');
  const [suche, setSuche] = React.useState('');
  const [suchbegriff, setSuchbegriff] = React.useState('');
  const [nurMitKontakt, setNurMitKontakt] = React.useState(false);
  const [daten, setDaten] = React.useState({ data: [], sparten: {} });
  const [laedt, setLaedt] = React.useState(true);
  const [fehler, setFehler] = React.useState('');
  const [gewaehlt, setGewaehlt] = React.useState(null);
  const [kopiert, setKopiert] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setSuchbegriff(suche.trim()), 350);

    return () => clearTimeout(t);
  }, [suche]);

  React.useEffect(() => {
    let abgebrochen = false;
    setLaedt(true);
    setFehler('');
    gewerbeLaden({ sparte, text: suchbegriff, nurMitKontakt })
      .then((d) => {
        if (abgebrochen) return;
        setDaten(d);
        setGewaehlt((vorher) => {
          const liste = d.data || [];
          if (vorher && liste.some((x) => x.id === vorher.id)) return vorher;

          return liste[0] || null;
        });
      })
      .catch((f) => !abgebrochen && setFehler(f.message))
      .finally(() => !abgebrochen && setLaedt(false));

    return () => {
      abgebrochen = true;
    };
  }, [sparte, suchbegriff, nurMitKontakt]);

  const entwurfKopieren = async () => {
    if (!gewaehlt) return;
    try {
      await navigator.clipboard.writeText(anschreibenEntwurf(gewaehlt));
      setKopiert(true);
      setTimeout(() => setKopiert(false), 2500);
    } catch {
      setFehler('Zwischenablage nicht verfügbar — Entwurf bitte von Hand übernehmen.');
    }
  };

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} mb={1.2} flexWrap="wrap" useFlexGap>
        <Icon icon="tabler:building-warehouse" width={17} color={MARKE} />
        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Gewerbefinanzierung</Typography>
        {daten.gesamt ? (
          <Chip
            size="small"
            label={`${daten.gesamt} Gesellschaften`}
            sx={{ height: 24, fontSize: 12, background: MARKE, color: '#fff' }}
          />
        ) : null}
        <Typography sx={{ fontSize: 12.5, color: LEISE }}>
          Leasing · Factoring · Businesskredit · Förderinstitute — Katalogstand 28.07.2026, ohne
          Konditionen.
        </Typography>
      </Stack>

      <Stack spacing={1} mb={1.2}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <TextField
            size="small"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            placeholder="Haus, Gruppe, Zielkunden, Produkt, Verband …"
            sx={{ flex: 1, minWidth: 240 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon icon="tabler:search" width={14} />
                </InputAdornment>
              )
            }}
          />
          <Chip
            size="small"
            icon={<Icon icon="tabler:address-book" width={13} />}
            label="nur mit Vertriebskontakt"
            onClick={() => setNurMitKontakt((v) => !v)}
            sx={{
              height: 30,
              fontSize: 12.5,
              cursor: 'pointer',
              background: nurMitKontakt ? MARKE : '#f2f5f7',
              color: nurMitKontakt ? '#fff' : LEISE,
              '& .iconify': { color: nurMitKontakt ? '#fff' : LEISE }
            }}
          />
        </Stack>

        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {SPARTEN.map((s) => (
            <Chip
              key={s.key || 'alle'}
              size="small"
              label={
                s.key && daten.sparten?.[s.key] ? `${s.label} (${daten.sparten[s.key]})` : s.label
              }
              onClick={() => setSparte(s.key)}
              sx={{
                height: 22,
                fontSize: 12.5,
                cursor: 'pointer',
                background: sparte === s.key ? s.farbe : '#f2f5f7',
                color: sparte === s.key ? '#fff' : LEISE,
                '&:hover': { background: sparte === s.key ? s.farbe : '#e6ebef' }
              }}
            />
          ))}
        </Stack>
      </Stack>

      {fehler ? (
        <Box
          sx={{
            p: 1.2,
            mb: 1,
            border: '1px solid #f3c6c6',
            background: '#fdf3f3',
            borderRadius: 1
          }}
        >
          <Typography sx={{ fontSize: 13.5, color: '#a33' }}>{fehler}</Typography>
        </Box>
      ) : null}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.2}>
        <Box
          sx={{
            width: { xs: '100%', md: 320 },
            flexShrink: 0,
            border: `1px solid ${RAHMEN}`,
            borderRadius: 1.5,
            overflow: 'hidden',
            maxHeight: 620,
            overflowY: 'auto',
            background: '#fff'
          }}
        >
          <Box
            sx={{ px: 1.2, py: 0.8, background: '#f6f8fa', borderBottom: `1px solid ${RAHMEN}` }}
          >
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: LEISE }}>
              {laedt ? 'lädt …' : `${daten.anzahl || 0} Häuser`}
              {!laedt && daten.inKartei ? ` · ${daten.inKartei} in der Kartei` : ''}
            </Typography>
          </Box>
          {laedt ? (
            <Stack alignItems="center" py={4}>
              <CircularProgress size={20} />
            </Stack>
          ) : null}
          {!laedt && !(daten.data || []).length ? (
            <Typography sx={{ p: 2, fontSize: 13.5, color: LEISE }}>Kein Treffer.</Typography>
          ) : null}
          {(daten.data || []).map((a) => (
            <Zeile key={a.id} a={a} aktiv={gewaehlt?.id === a.id} onWaehlen={setGewaehlt} />
          ))}
        </Box>

        <Box
          sx={{
            flex: 1,
            border: `1px solid ${RAHMEN}`,
            borderRadius: 1.5,
            p: 1.6,
            background: '#fff',
            maxHeight: 620,
            overflowY: 'auto'
          }}
        >
          {gewaehlt ? (
            <>
              <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                <Typography sx={{ fontSize: 14, fontWeight: 700, flex: 1 }}>
                  {gewaehlt.name}
                  {gewaehlt.rechtsform ? (
                    <Typography component="span" sx={{ fontSize: 12.5, color: LEISE, ml: 0.7 }}>
                      {gewaehlt.rechtsform}
                    </Typography>
                  ) : null}
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Icon icon={kopiert ? 'tabler:check' : 'tabler:copy'} width={14} />}
                  onClick={entwurfKopieren}
                  sx={{ fontSize: 12.5, textTransform: 'none' }}
                >
                  {kopiert ? 'kopiert' : 'Anschreiben-Entwurf'}
                </Button>
              </Stack>

              <Stack direction="row" spacing={0.4} mb={1.2} flexWrap="wrap" useFlexGap>
                {(gewaehlt.typen || []).map((t) => (
                  <Chip
                    key={t}
                    size="small"
                    label={SPARTE_LABEL[t] || t}
                    sx={{
                      height: 18,
                      fontSize: 12,
                      background: `${SPARTE_FARBE[t] || LEISE}18`,
                      color: SPARTE_FARBE[t] || LEISE
                    }}
                  />
                ))}
                {gewaehlt.pflege?.bezStatus ? (
                  <Chip
                    size="small"
                    label={`Anbindung: ${gewaehlt.pflege.bezStatus}`}
                    sx={{ height: 24, fontSize: 12, background: '#e8f6ee', color: '#0f7a3d' }}
                  />
                ) : null}
              </Stack>

              {gewaehlt.unsicher ? (
                <Box
                  sx={{
                    p: 1,
                    mb: 1.2,
                    border: '1px solid #f0dcc0',
                    background: '#fdf8f0',
                    borderRadius: 1
                  }}
                >
                  <Typography sx={{ fontSize: 12.5, color: '#8a5a12' }}>
                    Einzelne Angaben zu diesem Haus sind nicht abschließend belegt — vor der
                    Ansprache kurz gegenprüfen.
                  </Typography>
                </Box>
              ) : null}

              <Wert label="Gruppe">{gewaehlt.gruppe}</Wert>
              <Wert label="Reichweite">{gewaehlt.reichweite}</Wert>
              <Wert label="Zielkunden">{gewaehlt.zielkunden}</Wert>
              <Wert label="Produkte">
                {(gewaehlt.produkte || []).length ? (
                  <Box component="ul" sx={{ m: 0, pl: 2 }}>
                    {gewaehlt.produkte.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </Box>
                ) : null}
              </Wert>
              <Wert label="Volumen">
                {gewaehlt.volumenVonEur || gewaehlt.volumenBisEur
                  ? `${gewaehlt.volumenVonEur ? `ab ${euro(gewaehlt.volumenVonEur)} €` : ''}${
                      gewaehlt.volumenVonEur && gewaehlt.volumenBisEur ? ' · ' : ''
                    }${gewaehlt.volumenBisEur ? `bis ${euro(gewaehlt.volumenBisEur)} €` : ''}`
                  : ''}
              </Wert>
              <Wert label="Verband">{gewaehlt.verband}</Wert>
              <Wert label="BaFin">{gewaehlt.bafinLizenz}</Wert>

              <Box sx={{ borderTop: `1px solid ${RAHMEN}`, mt: 1.2, pt: 1.2 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: MARKE, mb: 0.8 }}>
                  Vertriebsweg
                </Typography>
                <Wert label="E-Mail">{gewaehlt.vertriebEmail}</Wert>
                <Wert label="Telefon">{gewaehlt.vertriebTelefon}</Wert>
                <Wert label="Kontaktformular">
                  {gewaehlt.vertriebKontaktUrl ? (
                    <Link
                      href={gewaehlt.vertriebKontaktUrl}
                      target="_blank"
                      rel="noopener"
                      sx={{ fontSize: 13.5 }}
                    >
                      {gewaehlt.vertriebKontaktUrl}
                    </Link>
                  ) : null}
                </Wert>
                <Wert label="Vermittlerportal">
                  {gewaehlt.vermittlerportal ? (
                    <Link
                      href={gewaehlt.vermittlerportal}
                      target="_blank"
                      rel="noopener"
                      sx={{ fontSize: 13.5 }}
                    >
                      {gewaehlt.vermittlerportal}
                    </Link>
                  ) : null}
                </Wert>
                <Stack direction="row" spacing={0.5} mt={0.5} flexWrap="wrap" useFlexGap>
                  {[
                    ['Partnerprogramm', gewaehlt.partnerprogramm],
                    ['API', gewaehlt.api],
                    ['SSO', gewaehlt.sso]
                  ].map(([label, wert]) => (
                    <Chip
                      key={label}
                      size="small"
                      label={`${label}: ${wert || 'unbekannt'}`}
                      sx={{
                        height: 18,
                        fontSize: 12,
                        background: wert === 'ja' ? '#e8f6ee' : '#f2f5f7',
                        color: wert === 'ja' ? '#0f7a3d' : LEISE
                      }}
                    />
                  ))}
                </Stack>
              </Box>

              {gewaehlt.hinweis ? (
                <Box sx={{ borderTop: `1px solid ${RAHMEN}`, mt: 1.2, pt: 1.2 }}>
                  <Wert label="Hinweis">{gewaehlt.hinweis}</Wert>
                </Box>
              ) : null}

              {gewaehlt.website || gewaehlt.quelle ? (
                <Typography sx={{ fontSize: 12, color: '#a3b0bb', mt: 1.2 }}>
                  {gewaehlt.website ? (
                    <Link
                      href={gewaehlt.website}
                      target="_blank"
                      rel="noopener"
                      sx={{ fontSize: 12 }}
                    >
                      Website
                    </Link>
                  ) : null}
                  {gewaehlt.website && gewaehlt.quelle ? ' · ' : ''}
                  {gewaehlt.quelle ? `Quelle: ${gewaehlt.quelle}` : ''}
                </Typography>
              ) : null}
            </>
          ) : (
            <Typography sx={{ fontSize: 13.5, color: LEISE }}>Links ein Haus wählen.</Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );
}
