// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Rangfolge-Übersicht „Rang ↗" (Original Z. 21470–21630)
// als Dialog: Kennzahlenleiste, Objekt-Filterbuttons, je Objekt die nach Rang
// sortierte Grundschuldliste mit nominaler und kapitalisierter Gesamtsumme.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import { HinweisBox } from './BilanzBausteine';
import { FARBE, rangErklaerung } from './bilanzKonstanten';
import { euroK } from './bilanzRechnenVoll';
import { rangaendKurz } from './felderBilanzVoll';
import { gsKapitalisiert, objektAuslauf, rangInfo } from '../../proAnalyseRechnen';
import { eigenerRangVon } from './verknuepfungRechnen';

function Kennzahl({ label, wert, farbe }) {
  return (
    <Box
      flex={1}
      minWidth={120}
      bgcolor="var(--ef-flaeche)"
      border={1}
      borderColor="divider"
      borderRadius="8px"
      p="8px 12px"
    >
      <Typography
        fontSize={13.5}
        fontWeight={700}

        letterSpacing=".04em"
        color={farbe ?? 'text.secondary'}
      >
        {label}
      </Typography>
      <Typography fontSize={16} fontWeight={800}>
        {wert} Einträge
      </Typography>
    </Box>
  );
}

export default function RangfolgeUebersicht({ offen, schliessen, grundschulden, immobilien }) {
  // Wunschname des Biber-Assistenten — nur die beiden Hinweis-Texte wechseln.
  const { name: biberName } = useBiberName();
  const [filter, setFilter] = React.useState('alle');
  const gsAlle = Array.isArray(grundschulden) ? grundschulden : [];

  const objekte = React.useMemo(() => {
    const ids = [...new Set(gsAlle.map((g) => g?.immoId).filter(Boolean))];
    return ids.map((id) => {
      const im = (immobilien || []).find((x) => String(x?.id) === String(id));
      return {
        id,
        label:
          [[im?.str, im?.nr].filter(Boolean).join(' '), im?.ort].filter(Boolean).join(', ') ||
          String(id),
        immo: im,
        liste: gsAlle
          .filter((g) => String(g?.immoId) === String(id))
          .sort((a, b) => eigenerRangVon(a) - eigenerRangVon(b))
      };
    });
  }, [gsAlle, immobilien]);

  const sichtbar = filter === 'alle' ? objekte : objekte.filter((o) => String(o.id) === filter);

  return (
    <Dialog
      open={!!offen}
      onClose={schliessen}
      // Breiter (Martin 30.09.2026): viele Objekte mit mehreren Rängen brauchen
      // Platz für Balken, Beträge und Hinweise nebeneinander.
      maxWidth={false}
      fullWidth
      scroll="paper"
      PaperProps={{ sx: { width: 'min(1400px, 96vw)', maxWidth: 'min(1400px, 96vw)' } }}>
      <DialogTitle
        sx={{
          background: FARBE.primaer,
          color: '#fff',
          fontSize: 15,
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center'
        }}
      >
        Rangfolge-Übersicht der Grundschulden
        <IconButton size="small" sx={{ ml: 'auto', color: '#fff' }} onClick={schliessen}>
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {gsAlle.length === 0 ? (
          <Typography fontSize={14} color="text.secondary">
            Noch keine Grundschulden erfasst.
          </Typography>
        ) : (
          <>
            <Stack direction="row" flexWrap="wrap" gap={1} mb={2}>
              <Kennzahl label="Erstrangig" wert={gsAlle.filter((g) => g?.rang === '1').length} />
              <Kennzahl
                label="Zweit-/Nachrang"
                wert={gsAlle.filter((g) => g?.rang && g.rang !== '1').length}
              />
              <Kennzahl
                label="Weite SZE ⚠"
                wert={gsAlle.filter((g) => g?.szTyp === 'weit').length}
                farbe={FARBE.orange}
              />
              <Kennzahl
                label="SZE fehlt ⚠"
                wert={gsAlle.filter((g) => !g?.szVorhanden).length}
                farbe="#DC2626"
              />
              <Kennzahl
                label="Briefgrundschulden"
                wert={gsAlle.filter((g) => g?.typ === 'brief').length}
              />
            </Stack>

            {/* Lesehilfe wörtlich aus dem Original (Z. 21563–21565) */}
            <HinweisBox farbe="info" titel="Wie lesen Sie diese Übersicht?">
              Je Objekt von oben nach unten: <b>1. Rang</b> wird bei Zwangsversteigerung zuerst
              bedient; der Balken zeigt den Anteil an der Belastung <i>dieses Objekts</i>.{' '}
              <b>{'„Kapitalisiert“'}</b> = Grundschuld inkl. dinglichem Zins über mehrere Jahre +
              einmaliger Nebenleistung — so setzen Banken die Belastung tatsächlich an (§ 10 Abs. 1
              Nr. 4 ZVG; wie oft ein Institut kapitalisiert, ist bankabhängig — Richtwerte aus der{' '}
              {biberName}-Wissensbasis, je Objekt als Deckungs-Ampel gegen den Marktwert gestellt).
            </HinweisBox>

            {objekte.length > 1 && (
              <Stack direction="row" flexWrap="wrap" gap={1} mb={2}>
                <Button
                  size="small"
                  variant={filter === 'alle' ? 'contained' : 'outlined'}
                  sx={{ textTransform: 'none' }}
                  onClick={() => setFilter('alle')}
                >
                  Alle Objekte
                </Button>
                {objekte.map((o) => (
                  <Button
                    key={o.id}
                    size="small"
                    variant={filter === String(o.id) ? 'contained' : 'outlined'}
                    sx={{ textTransform: 'none' }}
                    onClick={() => setFilter(String(o.id))}
                  >
                    {o.label}
                  </Button>
                ))}
              </Stack>
            )}

            {sichtbar.map((o) => {
              const nominal = o.liste.reduce((s, g) => s + (Number(g?.betrag) || 0), 0);
              const kap = o.liste.reduce((s, g) => s + gsKapitalisiert(g).kapBetrag, 0);
              const auslauf = objektAuslauf(o.immo, gsAlle);
              return (
                <Box key={o.id} mb={2.5}>
                  <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
                    <Typography fontSize={13.5} fontWeight={800}>
                      🏠 {o.label}
                    </Typography>
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`Marktwert ${euroK(o.immo?.marktwert)}`}
                    />
                    <Chip size="small" variant="outlined" label={`nominal ${euroK(nominal)}`} />
                    <Chip size="small" variant="outlined" label={`kapitalisiert ${euroK(kap)}`} />
                    {auslauf.auslaufKap != null ? (
                      <Chip
                        size="small"
                        label={`Auslauf ${auslauf.auslaufKap} % (kap.)`}
                        sx={{ bgcolor: auslauf.bg, color: auslauf.farbe, fontWeight: 700 }}
                      />
                    ) : null}
                  </Stack>

                  {o.liste.map((gs, i) => {
                    const ri = rangInfo(gs?.rang);
                    const erkl = rangErklaerung(gs?.rang);
                    const k = gsKapitalisiert(gs);
                    // Balkenanteil: Nominalbetrag dieser Grundschuld an der
                    // Gesamtbelastung genau dieses Objekts (Original Z. 21491).
                    const anteil = nominal > 0 ? ((Number(gs?.betrag) || 0) / nominal) * 100 : 0;
                    return (
                      <Box
                        key={gs?.id ?? i}
                        border={1}
                        borderColor="divider"
                        borderRadius="8px"
                        p={1.5}
                        mb={1}
                        sx={{ borderLeft: `4px solid ${ri.farbe}` }}
                      >
                        <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
                          <Box
                            width={30}
                            height={30}
                            borderRadius="50%"
                            bgcolor={ri.bg}
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                          >
                            <Typography fontSize={14} fontWeight={800} color={ri.farbe}>
                              {parseInt(gs?.rang, 10) || '–'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography fontSize={14} fontWeight={700}>
                              {gs?.glaeubigerName || 'Gläubiger unbekannt'}{' '}
                              <Typography component="span" fontSize={14} color="text.secondary">
                                · {gs?.typ === 'brief' ? '📜 Brief' : '📗 Buch'} · {ri.label}
                              </Typography>
                            </Typography>
                            <Typography fontSize={14} color="text.secondary" fontFamily="inherit">
                              {euroK(gs?.betrag)} · kapitalisiert ≈ {euroK(k.kapBetrag)} ({k.jahre}{' '}
                              J. Zins + {k.nebenleistungPct} % NL)
                            </Typography>
                          </Box>
                          <Box ml="auto" />
                          {gs?.rangaend ? (
                            <Chip
                              size="small"
                              label={`⚠ ${rangaendKurz(gs.rangaend)}`}
                              sx={{
                                bgcolor: 'var(--ef-ton-orange)',
                                color: 'var(--ef-ton-text-orange)',
                                fontSize: 11
                              }}
                            />
                          ) : null}
                          {gs?.typ === 'brief' && gs?.briefVerbleib ? (
                            <Chip
                              size="small"
                              label={`📜 Brief: ${gs.briefVerbleib}`}
                              sx={{ bgcolor: 'var(--ef-ton-blau)', fontSize: 14 }}
                            />
                          ) : null}
                        </Stack>

                        {/* Balken: Anteil an der Belastung dieses Objekts */}
                        <Box
                          height={8}
                          mt={1}
                          borderRadius="4px"
                          bgcolor="var(--ef-flaeche-stark)"
                          overflow="hidden"
                        >
                          <Box
                            height="100%"
                            width={`${Math.max(0, Math.min(100, anteil)).toFixed(1)}%`}
                            borderRadius="4px"
                            bgcolor={ri.farbe}
                            sx={{ opacity: 0.8, transition: 'width .4s' }}
                          />
                        </Box>
                        <Typography fontSize={14} color="text.secondary" mt="3px">
                          Anteil an der Belastung dieses Objekts: {anteil.toFixed(0)} %
                        </Typography>

                        {erkl ? (
                          <Box
                            mt={1}
                            p="7px 10px"
                            borderRadius="6px"
                            bgcolor={erkl.bg}
                            border={`1px solid ${erkl.border}`}
                          >
                            <Typography fontSize={14} color={erkl.color}>
                              {erkl.text}
                            </Typography>
                          </Box>
                        ) : null}
                      </Box>
                    );
                  })}
                </Box>
              );
            })}

            <HinweisBox farbe="info">
              Die kapitalisierten Beträge folgen der {biberName}-Wissensbasis zum dinglichen
              Grundschuldzins (§ 10 Abs. 1 Nr. 4 ZVG): Betrag × (1 + Zins × Jahre + Nebenleistung).
            </HinweisBox>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
