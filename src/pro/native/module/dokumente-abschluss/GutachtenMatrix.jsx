// ─────────────────────────────────────────────────────────────────────────────
// Gutachten-Matrix — Sachverständigen-Gutachten pro Datenfeld × Bankvorschlag.
//
// Zeilen: die 13 Datenfelder (gutachtenZuordnung.js). Spalten: die
// Bankvorschläge des Falls (aus `angebote` + bereits angelegten Aufträgen).
// Je Zelle zwei Chips: K (Kurzgutachten) und L (Langgutachten) mit
// Status-Farbe; Tooltip zeigt Sachverständigen, Status und Ergebnis.
//
// „Vorschläge erzeugen" ruft POST gutachten-matrix auf: für jede Zelle ohne
// Auftrag wird 'vorgeschlagen' angelegt (bester SV der federführenden Rolle).
// Rollen ohne SV im eigenen Bestand bekommen den amtlichen Register-Link
// („SV finden", z. B. IHK-SVV-Suchmaske) direkt in der Zeile.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { Alert, Box, Button, Chip, Link, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

import { GUTACHTEN_FELDER } from './gutachtenZuordnung';

const API = '/api/pro/dokumente-abschluss/gutachten-matrix';

const STATUS_FARBE = {
  vorgeschlagen: 'default',
  angefragt: 'info',
  beauftragt: 'warning',
  geliefert: 'success',
  gegengezeichnet: 'success',
  abgelehnt: 'error',
  storniert: 'default'
};

function ChipZelle({ auftrag, variante }) {
  const label = variante === 'kurz' ? 'K' : 'L';
  if (!auftrag) {
    return (
      <Chip size="small" label={label} variant="outlined" sx={{ opacity: 0.35, fontWeight: 700 }} />
    );
  }
  const tip = [
    `${variante === 'kurz' ? 'Kurz' : 'Lang'}gutachten · ${auftrag.status}`,
    auftrag.sachverstaendigerName ? `SV: ${auftrag.sachverstaendigerName}` : 'SV: noch offen',
    auftrag.ergebnisZahl
      ? `Ergebnis: ${auftrag.ergebnisZahl}${auftrag.spanne ? ` (${auftrag.spanne})` : ''}`
      : '',
    auftrag.pdfS3Key
      ? `PDF: ${auftrag.dateiName || 'hinterlegt'} — Abruf über EasyDocs`
      : 'Noch kein PDF'
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{tip}</span>} arrow>
      <Chip
        size="small"
        label={label}
        color={STATUS_FARBE[auftrag.status] ?? 'default'}
        variant={auftrag.status === 'gegengezeichnet' || auftrag.pdfS3Key ? 'filled' : 'outlined'}
        icon={auftrag.pdfS3Key ? <Icon icon="tabler:file-check" width={13} /> : undefined}
        sx={{ fontWeight: 700 }}
      />
    </Tooltip>
  );
}

export default function GutachtenMatrix({ caseId, angebote }) {
  const [auftraege, setAuftraege] = useState([]);
  const [svAnzahl, setSvAnzahl] = useState(null);
  const [rollenOhneSv, setRollenOhneSv] = useState([]);
  const [laedt, setLaedt] = useState(false);
  const [meldung, setMeldung] = useState(null);

  const laden = useCallback(async () => {
    if (!caseId) return;
    try {
      const r = await fetch(`${API}?caseId=${encodeURIComponent(caseId)}`);
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setAuftraege(j?.data?.auftraege ?? []);
      setSvAnzahl((j?.data?.sachverstaendige ?? []).length);
    } catch (e) {
      setMeldung({ art: 'warning', text: `Gutachten-Matrix nicht ladbar: ${e?.message}` });
    }
  }, [caseId]);

  useEffect(() => {
    laden();
  }, [laden]);

  // Spalten: Bankvorschläge aus den Angeboten + Banken bereits angelegter Aufträge.
  const banken = useMemo(() => {
    const set = new Map();
    (Array.isArray(angebote) ? angebote : []).forEach((a) => {
      const name = String(a?.bank ?? '').trim();
      if (name && !set.has(name)) set.set(name, { bankName: name });
    });
    auftraege.forEach((a) => {
      if (a.bankName && !set.has(a.bankName)) set.set(a.bankName, { bankName: a.bankName });
    });

    return [...set.values()];
  }, [angebote, auftraege]);

  const index = useMemo(() => {
    const m = new Map();
    auftraege.forEach((a) => m.set(`${a.bankName}|${a.feldKey}|${a.variante}`, a));

    return m;
  }, [auftraege]);

  const vorschlagen = async () => {
    setLaedt(true);
    setMeldung(null);
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId, banken })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setRollenOhneSv(j?.data?.rollenOhneSv ?? []);
      setMeldung({
        art: 'success',
        text: `${j?.data?.angelegt ?? 0} Gutachten vorgeschlagen (${j?.data?.uebersprungen ?? 0} bestanden schon).`
      });
      await laden();
    } catch (e) {
      setMeldung({ art: 'error', text: e?.message || 'Vorschlag fehlgeschlagen' });
    } finally {
      setLaedt(false);
    }
  };

  const rollenLuecken = useMemo(() => new Set(rollenOhneSv), [rollenOhneSv]);

  return (
    <Box bgcolor="var(--ef-karte)" border={1} borderColor="divider" borderRadius="10px" p={2}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        mb={0.5}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon icon="tabler:certificate" width={18} />
          <Typography fontSize={13.5} fontWeight={800}>
            Sachverständigen-Gutachten (pro Datenfeld × Bankvorschlag)
          </Typography>
        </Stack>
        <Button
          size="small"
          variant="contained"
          disabled={laedt || !banken.length || !caseId}
          onClick={vorschlagen}
          sx={{ textTransform: 'none' }}
        >
          {laedt ? 'Erzeuge…' : 'Vorschläge erzeugen'}
        </Button>
      </Stack>
      <Typography fontSize={12.5} color="text.secondary" lineHeight={1.55} mb={1.5}>
        Je übermitteltem Datenfeld ein Kurz- (K) und ein Langgutachten (L), individualisiert auf die
        Herauslagekriterien der jeweiligen Bank. Quelle der Sachverständigen ist unsere eigene
        Datenbank
        {typeof svAnzahl === 'number' ? ` (${svAnzahl} aktive Einträge)` : ''}; amtliche Register
        wie das IHK-SVV dienen der Suche und Verifikation.
      </Typography>

      {meldung && (
        <Alert severity={meldung.art} sx={{ mb: 1.5 }} onClose={() => setMeldung(null)}>
          {meldung.text}
        </Alert>
      )}

      {!banken.length ? (
        <Alert severity="info">
          Noch keine Bankvorschläge — erst Angebote laden, dann entsteht hier die Matrix.
        </Alert>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Box component="table" sx={{ borderCollapse: 'collapse', width: '100%', minWidth: 640 }}>
            <Box component="thead">
              <Box component="tr">
                <Box
                  component="th"
                  sx={{
                    textAlign: 'left',
                    fontSize: 12.5,
                    color: 'text.secondary',
                    p: '6px 8px',
                    borderBottom: 1,
                    borderColor: 'divider'
                  }}
                >
                  Datenfeld / federführender SV
                </Box>
                {banken.map((b) => (
                  <Box
                    key={b.bankName}
                    component="th"
                    sx={{
                      fontSize: 12.5,
                      p: '6px 8px',
                      borderBottom: 1,
                      borderColor: 'divider',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {b.bankName}
                  </Box>
                ))}
              </Box>
            </Box>
            <Box component="tbody">
              {GUTACHTEN_FELDER.map((feld) => (
                <Box key={feld.key} component="tr" sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <Box
                    component="td"
                    sx={{ p: '6px 8px', borderBottom: 1, borderColor: 'divider', maxWidth: 260 }}
                  >
                    <Typography fontSize={13.5} fontWeight={700} lineHeight={1.3}>
                      {feld.label}{' '}
                      <Typography component="span" fontSize={12} color="text.secondary">
                        ({feld.gutachtenNr.join(', ')})
                      </Typography>
                    </Typography>
                    <Typography fontSize={12} color="text.secondary" lineHeight={1.3}>
                      {feld.rolleLabel}
                      {rollenLuecken.has(feld.rolleKey) && (
                        <>
                          {' — '}
                          <Link
                            href={feld.registerUrl}
                            target="_blank"
                            rel="noreferrer"
                            fontSize={12}
                          >
                            SV finden ({feld.registerName})
                          </Link>
                        </>
                      )}
                    </Typography>
                  </Box>
                  {banken.map((b) => (
                    <Box
                      key={b.bankName + feld.key}
                      component="td"
                      sx={{
                        p: '6px 8px',
                        borderBottom: 1,
                        borderColor: 'divider',
                        textAlign: 'center',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <Stack direction="row" gap={0.5} justifyContent="center">
                        <ChipZelle
                          auftrag={index.get(`${b.bankName}|${feld.key}|kurz`)}
                          variante="kurz"
                        />
                        <ChipZelle
                          auftrag={index.get(`${b.bankName}|${feld.key}|lang`)}
                          variante="lang"
                        />
                      </Stack>
                    </Box>
                  ))}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
