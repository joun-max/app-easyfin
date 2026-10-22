// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Amortisationsplan (Tilgungsplan) einer Darlehenskarte.
// Nativ-Port der Tabelle aus buildDarlehenHtml (Original Z. 23436–23458) und
// ihrer Befüllung in calcDarlehen (Z. 9218–9235).
//
// Spalten wörtlich wie im Original: Monat · Rate · Bankzins · Tilgung ·
// Restschuld · Ref-Zins · ΔZins · Σ ΔZins.
// Markierungen: ◄ aktueller Monat (m_past) · ⚡ Ablösemonat (m_AB) ·
// ⏱ Bindungsende — inklusive der Zeilenfarben des Originals.
//
// Zwei Ansichten:
//   • „Erste 12 Monate + Highlights" — exakt die Zeilenauswahl des Originals
//     (rows.filter(m <= 12 || m === mPast || m === mAB || m === B_months)),
//   • „Jahresübersicht" — jahresweise verdichtet (verdichteJahre), damit auch
//     lange Laufzeiten auf einen Blick lesbar sind.
//
// Gerechnet wird NICHT hier: die Zeilen kommen aus baueTilgungsplan()
// in proAnalyseRechnen.js (Port von buildSchedule).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { verdichteJahre } from '../../proAnalyseRechnen';

const MONO = 'inherit';
const z2 = (v) => (Number(v) || 0).toLocaleString('de-DE', { maximumFractionDigits: 2 });

const KOPF = ['Monat', 'Rate', 'Bankzins', 'Tilgung', 'Restschuld', 'Ref-Zins', 'ΔZins', 'Σ ΔZins'];
const KOPF_JAHR = ['Jahr', 'Σ Rate', 'Σ Bankzins', 'Σ Tilgung', 'Restschuld', '', '', 'Σ ΔZins'];

function Zelle({ children, farbe, fett, mono = true }) {
  return (
    <Box
      component="td"
      sx={{
        p: '3px 7px',
        textAlign: 'right',
        fontFamily: mono ? MONO : 'inherit',
        fontWeight: fett ? 700 : 400,
        color: farbe ?? '#374151',
        whiteSpace: 'nowrap'
      }}
    >
      {children}
    </Box>
  );
}

export default function AmortisationsPlan({ zeilen, mPast, mAbloese, mBindung, ansicht }) {
  const alle = Array.isArray(zeilen) ? zeilen : [];

  const gezeigt = React.useMemo(() => {
    if (ansicht === 'jahre') return verdichteJahre(alle);

    // Original-Auswahl: erste 12 Monate plus die drei Markierungsmonate.
    return alle.filter((r) => r.m <= 12 || r.m === mPast || r.m === mAbloese || r.m === mBindung);
  }, [alle, ansicht, mPast, mAbloese, mBindung]);

  if (!alle.length) {
    return (
      <Typography fontSize={14} color="text.secondary" fontStyle="italic" p={1}>
        Kein Plan berechenbar — Darlehensbetrag, Sollzins, Rate und Laufzeit erfassen.
      </Typography>
    );
  }

  const kopf = ansicht === 'jahre' ? KOPF_JAHR : KOPF;

  return (
    <Box
      mt={1}
      bgcolor="var(--ef-karte)"
      border="1px solid var(--ef-rahmen)"
      borderRadius="5px"
      sx={{ maxHeight: 300, overflow: 'auto' }}
    >
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <Box component="thead">
          <Box component="tr" sx={{ bgcolor: 'var(--ef-ton-text-gelb)', color: 'var(--ef-karte)' }}>
            {kopf.map((k, i) => (
              <Box
                key={i}
                component="th"
                sx={{
                  p: '5px 7px',
                  textAlign: 'right',
                  position: 'sticky',
                  top: 0,
                  bgcolor: 'var(--ef-ton-text-gelb)',
                  whiteSpace: 'nowrap'
                }}
              >
                {k}
              </Box>
            ))}
          </Box>
        </Box>
        <Box component="tbody">
          {ansicht === 'jahre'
            ? gezeigt.map((j) => (
                <Box key={j.jahr} component="tr" sx={{ borderBottom: '1px solid #F3F4F6' }}>
                  <Zelle mono={false} fett>
                    {j.jahr}. Jahr
                  </Zelle>
                  <Zelle>{z2(j.rate)}</Zelle>
                  <Zelle farbe="#DC2626">{z2(j.zins)}</Zelle>
                  <Zelle farbe="var(--ef-ton-text-gruen)">{z2(j.tilgung)}</Zelle>
                  <Zelle fett>{z2(j.restschuld)}</Zelle>
                  <Zelle>—</Zelle>
                  <Zelle>—</Zelle>
                  <Zelle fett farbe={j.kumDiff > 0 ? '#EA580C' : 'var(--ef-ton-text-gruen)'}>
                    {z2(j.kumDiff)}
                  </Zelle>
                </Box>
              ))
            : gezeigt.map((r) => {
                const istPast = r.m === mPast;
                const istAb = r.m === mAbloese;
                const istBind = r.m === mBindung;
                const bg = istPast
                  ? 'var(--ef-ton-gelb)'
                  : istAb
                    ? '#dcfce7'
                    : istBind
                      ? '#dbeafe'
                      : undefined;
                const marke = istPast ? ' ◄' : istAb ? ' ⚡' : istBind ? ' ⏱' : '';
                const monatFarbe = istPast
                  ? 'var(--ef-ton-text-gelb)'
                  : istAb
                    ? 'var(--ef-ton-text-gruen)'
                    : istBind
                      ? '#0177b3'
                      : '#374151';

                return (
                  <Box
                    key={r.m}
                    component="tr"
                    sx={{ bgcolor: bg, borderBottom: '1px solid #F3F4F6' }}
                  >
                    <Zelle farbe={monatFarbe} fett={istPast || istAb || istBind}>
                      {r.m}
                      {marke}
                    </Zelle>
                    <Zelle>{z2(r.rate)}</Zelle>
                    <Zelle farbe="#DC2626">{z2(r.zins)}</Zelle>
                    <Zelle farbe="var(--ef-ton-text-gruen)">{z2(r.tilgung)}</Zelle>
                    <Zelle fett>{z2(r.restschuld)}</Zelle>
                    <Zelle farbe="#6B7280">{z2(r.zinsRef)}</Zelle>
                    <Zelle farbe={r.diff > 0 ? '#EA580C' : 'var(--ef-ton-text-gruen)'}>
                      {z2(r.diff)}
                    </Zelle>
                    <Zelle fett farbe={r.kumDiff > 0 ? '#EA580C' : 'var(--ef-ton-text-gruen)'}>
                      {z2(r.kumDiff)}
                    </Zelle>
                  </Box>
                );
              })}
        </Box>
      </Box>

      <Stack
        direction="row"
        gap={1.75}
        flexWrap="wrap"
        p="6px 10px"
        bgcolor="var(--ef-flaeche)"
        borderTop="1px solid var(--ef-rahmen)"
        sx={{ position: 'sticky', bottom: 0 }}
      >
        <Typography fontSize={13.5} color="text.secondary">
          ◄ aktueller Monat (m_past)
        </Typography>
        <Typography fontSize={13.5} color="text.secondary">
          ⚡ Ablösemonat (m_AB)
        </Typography>
        <Typography fontSize={13.5} color="text.secondary">
          ⏱ Bindungsende
        </Typography>
      </Stack>
    </Box>
  );
}
