// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Objektübergreifende Vollstreckungs-Analyse
// (openVollstreckungsAnalyse, Original Z. 20353–20509) mit Zeitstrahl
// (buildVollstreckungsZeitstrahl Z. 20305–20352), Rangtabelle, Szenario-Texten
// und globaler Konfliktzusammenfassung. Erklär-Popups (openZvErklaerung)
// als eigener Dialog über der Analyse.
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import { HinweisBox } from './BilanzBausteine';
import {
  BIBI_RANG_WIRKUNG,
  BIBI_ZV_ERKLAERUNG,
  BIBI_ZV_HEILUNG,
  BIBI_ZV_RUECKFUEHRUNG,
  FARBE,
  PROFIL_KATEGORIE,
  ZEITSTRAHL_LEGENDE,
  ZEITSTRAHL_TITEL,
  einschaetzungText
} from './bilanzKonstanten';
import { euroK } from './bilanzRechnenVoll';
import {
  SEVERITY_INFO,
  VOLLSTRECKUNG_DISCLAIMER,
  bewertetVollstreckung,
  gsKapitalisiert,
  objektAuslauf
} from '../../proAnalyseRechnen';
import {
  eigenerRangVon,
  ermittleVollstreckungsKonflikte,
  getZusatzSicherheiten,
  vollstreckungsZeitstrahl
} from './verknuepfungRechnen';

function ErklaerDialog({ schluessel, schliessen }) {
  // Wunschname des Biber-Assistenten — nur für die Fußnote (Anzeige-Text).
  const { name: biberName } = useBiberName();
  const e = schluessel ? BIBI_ZV_ERKLAERUNG[schluessel] : null;
  return (
    <Dialog open={!!e} onClose={schliessen} maxWidth="sm" fullWidth>
      {e ? (
        <>
          <DialogTitle
            sx={{
              background: FARBE.primaer,
              color: '#fff',
              fontSize: 14.5,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center'
            }}
          >
            ⚖ {e.titel}
            <IconButton size="small" sx={{ ml: 'auto', color: '#fff' }} onClick={schliessen}>
              <Icon icon="tabler:x" width={18} />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            {e.absaetze.map((a, i) => (
              <Typography key={i} fontSize={14} mb={1.25} lineHeight={1.6}>
                {a}
              </Typography>
            ))}
            <Box component="ul" pl={2.5} mb={1.25}>
              {e.punkte.map((p, i) => (
                <Typography key={i} component="li" fontSize={14} lineHeight={1.7}>
                  {p}
                </Typography>
              ))}
            </Box>
            {e.nachtrag.map((a, i) => (
              <Typography key={i} fontSize={14} mb={1.25} lineHeight={1.6}>
                {a}
              </Typography>
            ))}
            <HinweisBox farbe="info">{e.bankpraxis}</HinweisBox>
            <Typography fontSize={14} color="var(--ef-text-sehr-leise)">
              {e.fussnote(biberName)}
            </Typography>
          </DialogContent>
        </>
      ) : null}
    </Dialog>
  );
}

function Zeitstrahl({ gsListe, immobilien, oeffneErklaerung }) {
  const { name: biberName } = useBiberName();
  const { stufen, dauer } = vollstreckungsZeitstrahl(gsListe, immobilien);
  return (
    <Box
      bgcolor="var(--ef-flaeche)"
      border={1}
      borderColor="divider"
      borderRadius="8px"
      p="12px 16px"
      mb={2}
    >
      <Typography
        fontSize={14}
        fontWeight={800}

        letterSpacing=".05em"
        color="var(--ef-text-leise)"
        mb="4px"
      >
        {ZEITSTRAHL_TITEL}
        <Typography
          component="span"
          fontSize={14}
          fontWeight={600}
          textTransform="none"
          color="var(--ef-text-leise)"
        >
          {' '}
          — geschätzter Weg bis Zuschlag: {dauer}
        </Typography>
      </Typography>
      <Stack direction="row" alignItems="center" gap="5px" mb={1}>
        <Box width={9} height={9} bgcolor="#22c55e" borderRadius="2px" />
        <Typography fontSize={14} color="var(--ef-ton-text-gruen)">
          {ZEITSTRAHL_LEGENDE(biberName)}
        </Typography>
      </Stack>

      {stufen.map((s, i) => {
        const heilung = BIBI_ZV_HEILUNG[s.key];
        // Was „wieder gezahlt" auf DIESER Stufe konkret heißt: nur der
        // Rückstand oder die gesamte Restschuld — und ob eine ausgesprochene
        // Kündigung bestehen bleibt.
        const rueck = BIBI_ZV_RUECKFUEHRUNG[s.key];
        const hatErkl = !!BIBI_ZV_ERKLAERUNG[s.key];
        return (
          <Stack key={s.key} direction="row" gap="10px" alignItems="stretch">
            <Stack alignItems="center" width={14} flexShrink={0}>
              <Box
                width={12}
                height={12}
                borderRadius="50%"
                bgcolor={s.c}
                mt="2px"
                flexShrink={0}
                boxShadow={s.warn ? '0 0 0 3px #fee2e2' : 'none'}
              />
              {i < stufen.length - 1 ? (
                <Box width="2px" flex={1} minHeight={18} bgcolor="var(--ef-flaeche-stark)" />
              ) : null}
            </Stack>
            <Box pb="12px" minWidth={0} flex={1}>
              <Stack direction="row" alignItems="center" gap="6px" flexWrap="wrap">
                <Typography
                  component="span"
                  fontSize={13.5}
                  fontFamily="inherit"
                  bgcolor={s.warn ? 'var(--ef-ton-rot)' : '#F3F4F6'}
                  color={s.warn ? 'var(--ef-ton-text-rot)' : '#4B5563'}
                  px="6px"
                  borderRadius="3px"
                >
                  {s.m}
                </Typography>
                <Typography fontSize={13.5} fontWeight={700} color={s.warn ? '#dc2626' : '#374151'}>
                  {s.t}
                </Typography>
                {hatErkl ? (
                  <Button
                    size="small"
                    onClick={() => oeffneErklaerung(s.key)}
                    sx={{
                      fontSize: 13.5,
                      py: 0,
                      px: 1,
                      minWidth: 0,
                      borderRadius: 20,
                      textTransform: 'none',
                      bgcolor: 'var(--ef-ton-blau)',
                      color: 'var(--ef-ton-text-lila)',
                      border: '1px solid #c4b5fd',
                      fontWeight: 700
                    }}
                  >
                    ℹ Was bedeutet das?
                  </Button>
                ) : null}
              </Stack>
              <Typography fontSize={14} color="var(--ef-text-leise)" lineHeight={1.55} mt="2px">
                {s.d}
              </Typography>
              {heilung ? (
                <Box
                  mt="5px"
                  p="5px 9px"
                  bgcolor="var(--ef-ton-gruen)"
                  borderLeft="3px solid #22c55e"
                  borderRadius="0 4px 4px 0"
                >
                  <Typography fontSize={14} color="var(--ef-ton-text-gruen)" lineHeight={1.5}>
                    <b>↩ Wenn wieder gezahlt wird:</b> {heilung}
                  </Typography>
                  {rueck ? (
                    <Stack gap="2px" mt="4px">
                      <Typography
                        fontSize={14}
                        color="var(--ef-ton-text-gruen)"
                        lineHeight={1.45}
                      >
                        <b>Was ist zu zahlen:</b> {rueck.zahlung}
                      </Typography>
                      <Typography
                        fontSize={14}
                        color="var(--ef-ton-text-gruen)"
                        lineHeight={1.45}
                      >
                        <b>Kündigung des Darlehens:</b> {rueck.kuendigung}
                      </Typography>
                      <Typography
                        fontSize={14}
                        color="var(--ef-ton-text-gruen)"
                        lineHeight={1.45}
                      >
                        <b>Anspruch oder Kulanz:</b> {rueck.anspruch}
                      </Typography>
                    </Stack>
                  ) : null}
                </Box>
              ) : null}
            </Box>
          </Stack>
        );
      })}
    </Box>
  );
}

/**
 * Erklärblock „Was die Rangstelle für die Verteilung bedeutet" — aufklappbar,
 * standardmäßig zu, damit die Rangtabelle nicht nach unten gedrückt wird.
 */
function RangWirkung() {
  const [offen, setOffen] = React.useState(false);

  return (
    <Box
      mb={1.25}
      p="7px 10px"
      bgcolor="var(--ef-flaeche)"
      border="1px solid var(--ef-rahmen)"
      borderRadius="6px"
      onClick={() => setOffen((v) => !v)}
      sx={{ cursor: 'pointer' }}
    >
      <Stack direction="row" alignItems="center" gap="6px">
        <Icon icon={offen ? 'tabler:chevron-down' : 'tabler:chevron-right'} width={13} />
        <Typography fontSize={13.5} fontWeight={700} color="var(--ef-text-leise)">
          {BIBI_RANG_WIRKUNG.titel}
        </Typography>
        <Typography fontSize={14} color="var(--ef-text-sehr-leise)">
          {offen ? '— zuklappen' : '— aufklappen'}
        </Typography>
      </Stack>
      {offen ? (
        <Stack gap="5px" mt="6px">
          {BIBI_RANG_WIRKUNG.absaetze.map((text) => (
            <Typography
              key={text.slice(0, 40)}
              fontSize={14}
              color="var(--ef-text-leise)"
              lineHeight={1.55}
            >
              {text}
            </Typography>
          ))}
        </Stack>
      ) : null}
    </Box>
  );
}

export default function VollstreckungsAnalyse({ offen, schliessen, roh }) {
  const [erklaerung, setErklaerung] = React.useState(null);
  const { grundschulden, immobilien, mietAbtretungen, kontoVerpfaendungen } = roh;
  const gsAlle = Array.isArray(grundschulden) ? grundschulden : [];

  const objekte = React.useMemo(() => {
    const ids = [...new Set(gsAlle.map((g) => g?.immoId).filter(Boolean))];
    return ids.map((id) => {
      const im = (immobilien || []).find((x) => String(x?.id) === String(id));
      return {
        id,
        immo: im,
        label:
          [[im?.str, im?.nr].filter(Boolean).join(' '), im?.ort].filter(Boolean).join(', ') ||
          String(id),
        liste: gsAlle
          .filter((g) => String(g?.immoId) === String(id))
          .sort((a, b) => eigenerRangVon(a) - eigenerRangVon(b))
      };
    });
  }, [gsAlle, immobilien]);

  const alleKonflikte = gsAlle.flatMap((gs) =>
    ermittleVollstreckungsKonflikte(gs, {
      grundschulden: gsAlle,
      mietAbtretungen,
      kontoVerpfaendungen
    }).map((k) => ({ ...k, gs }))
  );

  return (
    <>
      <Dialog open={!!offen} onClose={schliessen} maxWidth="xl" fullWidth scroll="paper">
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
          Vollstreckungs-Analyse über alle Objekte
          <IconButton size="small" sx={{ ml: 'auto', color: '#fff' }} onClick={schliessen}>
            <Icon icon="tabler:x" width={18} />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <HinweisBox farbe="info">{VOLLSTRECKUNG_DISCLAIMER}</HinweisBox>

          {objekte.length === 0 ? (
            <Typography fontSize={14.5} color="text.secondary">
              Noch keine Grundschulden mit Objektbezug erfasst.
            </Typography>
          ) : (
            objekte.map((o) => {
              const mw = Number(o.immo?.marktwert) || 0;
              const nominal = o.liste.reduce((s, g) => s + (Number(g?.betrag) || 0), 0);
              const kap = o.liste.reduce((s, g) => s + gsKapitalisiert(g).kapBetrag, 0);
              const auslauf = objektAuslauf(o.immo, gsAlle);
              return (
                <Box key={o.id} mb={3}>
                  <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
                    <Typography fontSize={15.5} fontWeight={800}>
                      🏠 {o.label}
                    </Typography>
                    <Chip size="small" variant="outlined" label={`Marktwert ${euroK(mw)}`} />
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`Belastung nominal ${euroK(nominal)}`}
                    />
                    <Chip size="small" variant="outlined" label={`kapitalisiert ${euroK(kap)}`} />
                    {auslauf.auslaufNom != null ? (
                      <Chip
                        size="small"
                        label={`Auslauf ${auslauf.auslaufNom} % nom. / ${auslauf.auslaufKap} % kap.`}
                        sx={{ bgcolor: auslauf.bg, color: auslauf.farbe, fontWeight: 700 }}
                      />
                    ) : null}
                  </Stack>

                  <Zeitstrahl
                    gsListe={o.liste}
                    immobilien={immobilien}
                    oeffneErklaerung={setErklaerung}
                  />

                  {/* Was der Rang für die Verteilung bedeutet — direkt über der
                      Rangtabelle, weil dort die Deckungsquoten stehen (Martin
                      06.08.2026). Entwurf, jur. Freigabe offen. */}
                  <RangWirkung />

                  <TableContainer sx={{ overflowX: 'auto', mb: 1.5 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Rang</TableCell>
                          <TableCell>Gläubiger</TableCell>
                          <TableCell align="right">Forderung</TableCell>
                          <TableCell align="right">Mind.-Gebot</TableCell>
                          <TableCell align="right">Deckung</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Sicherheiten</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {o.liste.map((gs, i) => {
                          const bew = bewertetVollstreckung(gs, gsAlle, mw);
                          const kat = PROFIL_KATEGORIE[bew.kategorie];
                          const z = getZusatzSicherheiten(mietAbtretungen, kontoVerpfaendungen, gs);
                          const konf = ermittleVollstreckungsKonflikte(gs, {
                            grundschulden: gsAlle,
                            mietAbtretungen,
                            kontoVerpfaendungen
                          });
                          return (
                            <TableRow key={gs?.id ?? i}>
                              <TableCell>{parseInt(gs?.rang, 10) || '–'}</TableCell>
                              <TableCell>{gs?.glaeubigerName || '–'}</TableCell>
                              <TableCell align="right">{euroK(gs?.betrag)}</TableCell>
                              <TableCell align="right">{euroK(bew.calc.geringstesGebot)}</TableCell>
                              <TableCell align="right">{bew.deckungsGrad} %</TableCell>
                              <TableCell>
                                <Chip
                                  size="small"
                                  label={kat.label}
                                  sx={{ bgcolor: kat.bg, color: kat.text, fontWeight: 700 }}
                                />
                              </TableCell>
                              <TableCell>
                                {z.mietAbtretungen.length ? '🏠' : ''}
                                {z.kontoVerpfaendungen.length ? '🔒' : ''}
                                {konf.length ? ` ⚠${konf.length}` : ''}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {/* Szenario-Texte „Wenn Gläubiger X versteigert …" */}
                  {o.liste.map((gs, i) => {
                    const bew = bewertetVollstreckung(gs, gsAlle, mw);
                    const kat = PROFIL_KATEGORIE[bew.kategorie];
                    return (
                      <Box
                        key={`sz-${gs?.id ?? i}`}
                        bgcolor={kat.bg}
                        border={`1px solid ${kat.border}`}
                        borderRadius="6px"
                        p="9px 12px"
                        mb={1}
                      >
                        <Typography fontSize={13.5} fontWeight={700} color={kat.text} mb={0.25}>
                          Wenn {gs?.glaeubigerName || 'dieser Gläubiger'} versteigert …
                        </Typography>
                        <Typography fontSize={13.5} color={kat.text}>
                          {einschaetzungText(bew.kategorie, bew.deckungsGrad)}
                        </Typography>
                        <Typography fontSize={14} color={kat.text} mt={0.5}>
                          Geringstes Gebot {euroK(bew.calc.geringstesGebot)} (Verfahrenskosten{' '}
                          {euroK(bew.calc.verfahren)} + öffentliche Lasten{' '}
                          {euroK(bew.calc.oeffLasten)} + vorrangige Rechte{' '}
                          {euroK(bew.calc.vorrangSumme)}) · realistischer Erlös{' '}
                          {euroK(bew.realistischerErloes)} · nach Vorrang{' '}
                          {euroK(bew.erloesNachVorrang)}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              );
            })
          )}

          {alleKonflikte.length > 0 && (
            <Box mt={2}>
              <Typography fontSize={14.5} fontWeight={800} mb={1}>
                Globale Hinweisliste ({alleKonflikte.length})
              </Typography>
              {alleKonflikte.map((k, i) => {
                const s = SEVERITY_INFO[k.severity];
                return (
                  <Box
                    key={i}
                    bgcolor={s.bg}
                    border={`1px solid ${s.border}`}
                    borderRadius="6px"
                    p="8px 12px"
                    mb={1}
                  >
                    <Typography fontSize={13.5} fontWeight={700} color={s.text}>
                      {s.icon} {k.titel}
                      <Typography component="span" fontSize={14} fontWeight={400} color={s.text}>
                        {' '}
                        · {k.norm} · {k.gs?.glaeubigerName || 'Gläubiger offen'}
                      </Typography>
                    </Typography>
                    <Typography fontSize={13.5} color={s.text}>
                      {k.text}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          )}
        </DialogContent>
      </Dialog>
      <ErklaerDialog schluessel={erklaerung} schliessen={() => setErklaerung(null)} />
    </>
  );
}
