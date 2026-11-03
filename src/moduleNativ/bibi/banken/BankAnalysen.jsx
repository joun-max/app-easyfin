// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — die drei Analyse-Reiter eines Anbieters.
//
//   BankFinanzstaerke  ← BankFinanz()     (bibi-modul.html Z. 8808)
//   BankZinsraster     ← BankZinsraster() (Z. 8907) inkl. ZrBlaChart/ZrZbChart
//   BankQpKriterien    ← BankQpKriterien()(Z. 8958)
//
// Alle drei sind READ-ONLY. Befüllt werden die Bestände ausschließlich von
// easyhypo-Läufen (Bilanz-Upload + KI-Analyse, scripts/ep2-pricing,
// scripts/qp-kriterien). Der Bilanz-Upload des Originals ist im Suite-Port ein
// offener Punkt (S3 + KI-Analyse hängen an easyhypo).
//
// Die beiden SVG-Diagramme sind bewusst handgezeichnet (kein Chart-Paket): sie
// zeigen 5–10 Punkte, brauchen keine Achsenlogik und bleiben so ohne externe
// Abhängigkeit.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import {
  CAVEAT_TEXT,
  QP_LEER,
  QP_TITEL,
  TEXTE,
  ZINSRASTER_ERKLAERUNG,
  ZINSRASTER_LEER,
  ZINSRASTER_TITEL
} from './texte';
import { FARBEN, fmtEUR, fmtProzent } from './konstanten';
import { bilanzenLaden, qpKriterienLaden, zinsrasterLaden } from './datenquelle';

const ZELLE = { fontSize: '.74rem', py: 0.6 };
const KOPF = { fontSize: '.7rem', fontWeight: 600, color: FARBEN.textLeise, py: 0.6 };

/** Kennzahlzeilen der Finanzstärke-Tabelle (Reihenfolge wie im Original). */
const KENNZAHLEN = [
  ['bilanzsumme', 'Bilanzsumme', fmtEUR],
  ['eigenkapital', 'Eigenkapital', fmtEUR],
  ['ekQuote', 'EK-Quote', fmtProzent],
  ['jahresueberschuss', 'Jahresüberschuss', fmtEUR],
  ['zinsueberschuss', 'Zinsüberschuss', fmtEUR],
  ['provisionsueberschuss', 'Provisionsüberschuss', fmtEUR],
  ['cir', 'Cost-Income-Ratio', fmtProzent],
  ['kernkapitalquote', 'Kernkapitalquote', fmtProzent],
  ['kundenforderungen', 'Kundenforderungen', fmtEUR],
  ['kundeneinlagen', 'Kundeneinlagen', fmtEUR],
  ['mitarbeiter', 'Mitarbeiter', (v) => (v != null ? String(v) : '—')]
];

/** Gemeinsamer Ladehaken der drei Reiter. */
function useLaden(laden, bankId) {
  const [daten, setDaten] = React.useState(null);
  const [fehler, setFehler] = React.useState('');

  React.useEffect(() => {
    let abgebrochen = false;
    setDaten(null);
    setFehler('');
    if (!bankId) return undefined;
    laden(bankId)
      .then((d) => {
        if (!abgebrochen) setDaten(d);
      })
      .catch((e) => {
        if (!abgebrochen) {
          setFehler(e.message);
          setDaten({});
        }
      });

    return () => {
      abgebrochen = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankId]);

  return { daten, fehler };
}

function Kopfzeile({ titel, text }) {
  return (
    <>
      <Typography sx={{ fontSize: '.88rem', fontWeight: 700, mb: 0.5 }}>{titel}</Typography>
      {text ? (
        <Typography
          sx={{ fontSize: '.73rem', color: FARBEN.textLeise, mb: 1.75, lineHeight: 1.55 }}
        >
          {text}
        </Typography>
      ) : null}
    </>
  );
}

/* ── Finanzstärke ─────────────────────────────────────────────────────────── */

export function BankFinanzstaerke({ bank }) {
  const { daten, fehler } = useLaden(bilanzenLaden, bank.id);
  const zeilen = daten?.bilanzen || [];

  return (
    <Box>
      <Kopfzeile titel={TEXTE.finanzTitel} />
      {fehler ? (
        <Typography sx={{ fontSize: '.73rem', color: '#dc2626', mb: 1.5 }}>{fehler}</Typography>
      ) : null}

      {daten === null ? (
        <Typography sx={{ fontSize: '.76rem', color: FARBEN.textSehrLeise }}>
          {TEXTE.laedt}
        </Typography>
      ) : zeilen.length === 0 ? (
        <Typography sx={{ fontSize: '.76rem', color: FARBEN.textSehrLeise, mb: 2 }}>
          {TEXTE.finanzLeer}
        </Typography>
      ) : (
        <Box sx={{ overflowX: 'auto', mb: 2.25 }}>
          <Table size="small" sx={{ minWidth: 480 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={KOPF}>Kennzahl</TableCell>
                {zeilen.map((r) => (
                  <TableCell key={r.id} align="right" sx={KOPF}>
                    {r.jahr}
                    <Box
                      sx={{
                        fontSize: '.56rem',
                        fontWeight: 400,
                        color: r.status === 'analysiert' ? '#16a34a' : '#d97706'
                      }}
                    >
                      {r.status}
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {KENNZAHLEN.map(([schluessel, label, fmt]) => (
                <TableRow key={schluessel}>
                  <TableCell sx={{ ...ZELLE, color: FARBEN.textLeise }}>{label}</TableCell>
                  {zeilen.map((r) => (
                    <TableCell
                      key={r.id}
                      align="right"
                      sx={{ ...ZELLE, fontVariantNumeric: 'tabular-nums' }}
                    >
                      {fmt((r.kennzahlen || {})[schluessel])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {zeilen
        .filter((r) => r.analyseText)
        .map((r) => (
          <Paper
            key={`a${r.id}`}
            variant="outlined"
            sx={{ p: 1.5, mb: 1.25, borderColor: FARBEN.rahmen, bgcolor: 'var(--ef-ton-blau)' }}
          >
            <Typography sx={{ fontSize: '.76rem', whiteSpace: 'pre-wrap' }}>
              <b>Analyse {r.jahr}: </b>
              {r.analyseText}
            </Typography>
          </Paper>
        ))}

      <Typography sx={{ fontSize: '.66rem', color: FARBEN.textLeise, lineHeight: 1.55, mt: 1 }}>
        {CAVEAT_TEXT}
      </Typography>
    </Box>
  );
}

/* ── Konditionen (EP2) ────────────────────────────────────────────────────── */

/** Marge über Beleihungsauslauf (Original: ZrBlaChart). */
function BlaDiagramm({ raster }) {
  const basis = raster.basiszinsNominal || 0;
  const punkte = (raster.blaBaender || [])
    .map((b) => ({ x: b.vonBla, y: basis + b.marge }))
    .filter((q) => Number.isFinite(q.x) && Number.isFinite(q.y))
    .sort((a, b) => a.x - b.x);

  return <Linienbild punkte={punkte} farbe={FARBEN.primaer} beschriftung={(x) => `${x}%`} />;
}

/** Sollzins über die Zinsbindung (Original: ZrZbChart). */
function ZbDiagramm({ raster }) {
  const punkte = (raster.zinsbindungKurve || [])
    .map((z) => ({ x: z.jahre, y: z.sollzins }))
    .filter((q) => Number.isFinite(q.x) && Number.isFinite(q.y))
    .sort((a, b) => a.x - b.x);

  return <Linienbild punkte={punkte} farbe="#1d4ed8" beschriftung={(x) => `${x} J`} />;
}

function Linienbild({ punkte, farbe, beschriftung }) {
  if (punkte.length < 2) return null;
  const xs = punkte.map((q) => q.x);
  const ys = punkte.map((q) => q.y);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const W = 320;
  const H = 118;
  const L = 42;
  const R = 10;
  const T = 10;
  const B = 20;
  const sx = (x) => L + ((x - x0) / Math.max(x1 - x0, 1e-6)) * (W - L - R);
  const sy = (y) => T + (1 - (y - y0) / Math.max(y1 - y0, 1e-6)) * (H - T - B);

  return (
    <Box component="svg" width={W} height={H} sx={{ display: 'block', maxWidth: '100%' }}>
      <line x1={L} y1={sy(y0)} x2={W - R} y2={sy(y0)} stroke="#eef1f4" />
      <line x1={L} y1={sy(y1)} x2={W - R} y2={sy(y1)} stroke="#eef1f4" />
      <text x={L - 4} y={sy(y1) + 3} textAnchor="end" fontSize={12} fill={FARBEN.textSehrLeise}>
        {y1.toFixed(2).replace('.', ',')}
      </text>
      <text x={L - 4} y={sy(y0) + 3} textAnchor="end" fontSize={12} fill={FARBEN.textSehrLeise}>
        {y0.toFixed(2).replace('.', ',')}
      </text>
      <polyline
        points={punkte.map((q) => `${sx(q.x)},${sy(q.y)}`).join(' ')}
        fill="none"
        stroke={farbe}
        strokeWidth={1.6}
      />
      {punkte.map((q, i) => (
        <g key={i}>
          <circle cx={sx(q.x)} cy={sy(q.y)} r={2.6} fill={farbe} />
          <text x={sx(q.x)} y={H - 6} textAnchor="middle" fontSize={12} fill={FARBEN.textSehrLeise}>
            {beschriftung(q.x)}
          </text>
        </g>
      ))}
    </Box>
  );
}

export function BankZinsraster({ bank }) {
  const { daten, fehler } = useLaden(zinsrasterLaden, bank.id);
  const raster = daten?.raster || [];
  const bis = (b) => (b.bisBla == null || b.bisBla >= 900 ? '∞' : `${b.bisBla} %`);

  return (
    <Box>
      <Kopfzeile titel={ZINSRASTER_TITEL} text={ZINSRASTER_ERKLAERUNG} />
      {fehler ? (
        <Typography sx={{ fontSize: '.73rem', color: '#dc2626', mb: 1.5 }}>{fehler}</Typography>
      ) : null}
      {daten === null ? (
        <Typography sx={{ fontSize: '.76rem', color: FARBEN.textSehrLeise }}>
          {TEXTE.laedt}
        </Typography>
      ) : raster.length === 0 ? (
        <Typography sx={{ fontSize: '.76rem', color: FARBEN.textSehrLeise }}>
          {ZINSRASTER_LEER}
        </Typography>
      ) : null}

      {raster.map((r, idx) => (
        <Paper
          key={r.id || idx}
          variant="outlined"
          sx={{ p: 1.75, mb: 1.5, borderColor: FARBEN.rahmen }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            spacing={1.25}
            flexWrap="wrap"
            useFlexGap
            mb={1}
          >
            <Typography sx={{ fontSize: '.82rem', fontWeight: 600 }}>
              {r.produktName || '(Standardprodukt)'}
            </Typography>
            <Typography sx={{ fontSize: '.66rem', color: FARBEN.textSehrLeise }}>
              Stand {r.stand || '—'} · {r.rohPunkte || 0} Messpunkte
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap mb={1.25}>
            {[
              ['Referenz-Sollzins', fmtProzent(r.basiszinsNominal)],
              ['Einstand nominal', fmtProzent(r.einstandNominal)]
            ].map(([l, v]) => (
              <Paper
                key={l}
                variant="outlined"
                sx={{ px: 1.5, py: 0.9, bgcolor: 'var(--ef-ton-blau)', borderColor: FARBEN.rahmen }}
              >
                <Typography sx={{ fontSize: '.88rem', fontWeight: 700, color: FARBEN.primaer }}>
                  {v}
                </Typography>
                <Typography sx={{ fontSize: '.6rem', color: FARBEN.textSehrLeise }}>{l}</Typography>
              </Paper>
            ))}
          </Stack>

          {(r.blaBaender || []).length > 0 ? (
            <Stack
              direction="row"
              spacing={2.25}
              flexWrap="wrap"
              useFlexGap
              alignItems="flex-start"
            >
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {['BLA von', 'bis', 'Sollzins', 'Marge'].map((h) => (
                        <TableCell key={h} align="right" sx={KOPF}>
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {r.blaBaender.map((b, i) => (
                      <TableRow key={i}>
                        <TableCell align="right" sx={ZELLE}>
                          {b.vonBla} %
                        </TableCell>
                        <TableCell align="right" sx={ZELLE}>
                          {bis(b)}
                        </TableCell>
                        <TableCell align="right" sx={{ ...ZELLE, fontWeight: 600 }}>
                          {fmtProzent((r.basiszinsNominal || 0) + b.marge)}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{ ...ZELLE, color: b.marge >= 0 ? '#dc2626' : '#16a34a' }}
                        >
                          {(b.marge >= 0 ? '+' : '') + b.marge.toFixed(2).replace('.', ',')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              <BlaDiagramm raster={r} />
            </Stack>
          ) : null}

          {(r.zinsbindungKurve || []).length > 0 ? (
            <Box mt={1.5}>
              <Typography sx={{ fontSize: '.74rem', fontWeight: 600, mb: 0.5 }}>
                Zinsbindung (Zinsstruktur)
              </Typography>
              <Stack
                direction="row"
                spacing={2.25}
                flexWrap="wrap"
                useFlexGap
                alignItems="flex-start"
              >
                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {['Zinsbindung', 'Sollzins', 'Delta'].map((h) => (
                          <TableCell key={h} align="right" sx={KOPF}>
                            {h}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {r.zinsbindungKurve.map((z, i) => (
                        <TableRow key={i}>
                          <TableCell align="right" sx={ZELLE}>
                            {z.jahre} J
                          </TableCell>
                          <TableCell align="right" sx={{ ...ZELLE, fontWeight: 600 }}>
                            {fmtProzent(z.sollzins)}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{ ...ZELLE, color: z.margeDelta >= 0 ? '#dc2626' : '#16a34a' }}
                          >
                            {(z.margeDelta >= 0 ? '+' : '') +
                              z.margeDelta.toFixed(2).replace('.', ',')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
                <ZbDiagramm raster={r} />
              </Stack>
            </Box>
          ) : null}

          {(r.volumenBaender || []).length > 0 ? (
            <Typography sx={{ fontSize: '.73rem', mt: 1 }}>
              <b>Volumen: </b>
              {r.volumenBaender
                .map(
                  (v) =>
                    `${Math.round(v.vonEur / 1000)}–${
                      v.bisEur >= 9e8 ? '∞' : Math.round(v.bisEur / 1000)
                    } T€: ${(v.margeDelta >= 0 ? '+' : '') + v.margeDelta.toFixed(2).replace('.', ',')}`
                )
                .join(' · ')}
            </Typography>
          ) : null}

          {r.formelText ? (
            <Box
              sx={{
                mt: 1.25,
                p: 1.25,
                borderRadius: 1,
                bgcolor: 'var(--ef-ton-blau)',
                fontSize: '.66rem',
                color: FARBEN.textLeise,
                fontFamily: 'inherit',
                whiteSpace: 'pre-wrap'
              }}
            >
              {r.formelText}
            </Box>
          ) : null}
        </Paper>
      ))}
    </Box>
  );
}

/* ── Kriterien (QP) ───────────────────────────────────────────────────────── */

export function BankQpKriterien({ bank }) {
  const { daten, fehler } = useLaden(qpKriterienLaden, bank.id);
  const [filter, setFilter] = React.useState('');
  const doc = daten?.kriterien || null;

  if (daten === null) {
    return (
      <Box>
        <Kopfzeile titel={QP_TITEL} />
        <Typography sx={{ fontSize: '.76rem', color: FARBEN.textSehrLeise }}>
          {TEXTE.laedt}
        </Typography>
      </Box>
    );
  }

  if (!doc) {
    return (
      <Box>
        <Kopfzeile titel={QP_TITEL} />
        <Typography sx={{ fontSize: '.76rem', color: FARBEN.textSehrLeise }}>
          {fehler || QP_LEER}
        </Typography>
      </Box>
    );
  }

  const q = filter.trim().toLowerCase();
  const eintraege = (doc.kriterien || []).filter(
    (k) =>
      !q ||
      (k.label || '').toLowerCase().includes(q) ||
      (k.wert || '').toLowerCase().includes(q) ||
      (k.kategorie || '').toLowerCase().includes(q)
  );

  // Nach Kategorie gruppieren, Reihenfolge der ERSTEN Sichtung beibehalten.
  const gruppen = [];
  const index = {};
  eintraege.forEach((k) => {
    const g = k.kategorie || 'Weitere';
    if (index[g] == null) {
      index[g] = gruppen.length;
      gruppen.push({ kategorie: g, items: [] });
    }
    gruppen[index[g]].items.push(k);
  });
  const befuellt = (doc.kriterien || []).filter((k) => (k.wert || '').trim()).length;

  return (
    <Box>
      <Kopfzeile
        titel={QP_TITEL}
        text={`MYQ-Herauslagekriterien dieses Anbieters — Freitext-Regeln je Kriterium. Stand ${
          doc.stand || '—'
        } · ${(doc.kriterien || []).length} Kriterien (${befuellt} befüllt). Beobachtungsdaten aus Qualitypool.`}
      />
      <TextField
        size="small"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Kriterien filtern …"
        sx={{ maxWidth: 360, width: '100%', mb: 1.5 }}
      />
      {gruppen.map((g, gi) => (
        <Box key={`${g.kategorie}-${gi}`} mb={2}>
          <Typography sx={{ fontSize: '.78rem', fontWeight: 600, color: FARBEN.primaer, mb: 0.75 }}>
            {g.kategorie} ({g.items.length})
          </Typography>
          <Table size="small">
            <TableBody>
              {g.items.map((k, ki) => (
                <TableRow key={`${k.slug || k.label}-${ki}`}>
                  <TableCell
                    sx={{
                      ...ZELLE,
                      width: 220,
                      verticalAlign: 'top',
                      color: '#33404d',
                      fontWeight: 500
                    }}
                  >
                    {k.label}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...ZELLE,
                      verticalAlign: 'top',
                      whiteSpace: 'pre-wrap',
                      color: (k.wert || '').trim() ? '#33404d' : '#c2c8d0'
                    }}
                  >
                    {(k.wert || '').trim() || '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ))}
    </Box>
  );
}
