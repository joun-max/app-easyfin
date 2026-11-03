// ─────────────────────────────────────────────────────────────────────────────
// Angebots-Detailmodal mit SECHS Reitern — Nativ-Port von openOfferDetail /
// renderOfferDetailModal und der Reiterinhalte odTabErlaeuterungen /
// odTabMeldungen / odTabBerechnungen / odTabUnterlagen / odTabTilgung /
// odTabDokumente (easybaufi-workflow.html 8229–8544, 8716–8755).
//
// Gegenüber dem Suite-Pendant OfferDetails.jsx (4 Reiter) kommen hinzu:
// „Erläuterungen" (mit Erfolgsaussichten-Donut), „Meldungen" und
// „Dokumente & Unterlagen" — plus der komplette Lebensphasen-/Tragfähigkeits-
// block (Stresszins, Rentenquote, Einkommensschock).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import LiveOderBerechnet from './LiveOderBerechnet';
import ProduktOptionenBlock from '../angebote/ProduktOptionenBlock';
import { eurFmt, getBankColor, offerDetail, quotenAmpel } from './angebotRechnen';
import { easyfinErfolgsScore } from './erfolgsScore';
import { openEasyDocs } from './easyDocsSprung';
import { BHW_VORDRUCKE } from '../pruefungen/bhwFormular';
import { ANLAGEN_KNOEPFE } from '../pruefungen/SparkassenSelbstauskunft';
import {
  UNTERLAGEN_EP2_ZUORDNUNG,
  UNTERLAGEN_HINWEIS_TEXT,
  UNTERLAGEN_HINWEIS_TITEL
} from './texte';

const TEAL_D = '#016192';

const REITER = [
  { wert: 'erlaeuterungen', label: 'Erläuterungen' },
  { wert: 'meldungen', label: 'Meldungen' },
  { wert: 'berechnungen', label: 'Berechnungen' },
  { wert: 'unterlagen', label: 'Unterlagen' },
  { wert: 'tilgung', label: 'Tilgungspläne' },
  { wert: 'dokumente', label: 'Dokumente & Unterlagen' }
];

/**
 * Zusatzformulare der Prüfungen, die zum Anbieter des Angebots passen.
 * Kataloge sind die echten Vordruck-Listen aus dem Prüfungen-Modul —
 * kommt dort eine Bank dazu, erscheint sie hier automatisch mit.
 * Sparkassen matchen auch als „Spk"/„Kreissparkasse"/„Stadtsparkasse".
 */
function zusatzformulareFuerBank(bankName) {
  const name = String(bankName ?? '');
  // Defensiv: fehlt ein Katalog (Modul umbenannt, Eintrag entfernt), lieber keine
  // Zusatzformulare zeigen als die Detailansicht mit einem Absturz zu zerlegen.
  const liste = (katalog, label) =>
    Array.isArray(katalog) ? katalog.map((e) => ({ titel: e.titel, bankLabel: label })) : [];

  if (/sparkasse|\bspk\b/i.test(name)) return liste(ANLAGEN_KNOEPFE, 'Sparkassen-Anlage');
  if (/\bbhw\b/i.test(name)) return liste(BHW_VORDRUCKE, 'BHW-Vordruck');

  return [];
}

function SekBalken({ titel, rechts }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      bgcolor={TEAL_D}
      color="#fff"
      p="9px 16px"
      mt={1.75}
      fontSize={14}
      fontWeight={700}
      borderRadius="5px 5px 0 0"
    >
      <span>{titel}</span>
      {rechts ? <span>{rechts}</span> : null}
    </Stack>
  );
}

function Feld({ label, wert, stark }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      gap={1.5}
      py={0.9}
      borderBottom="1px solid #f8fafc"
      fontSize={14}
    >
      <Typography fontSize={14} color="text.secondary">
        {label}
      </Typography>
      <Typography
        fontSize={14}
        fontWeight={stark ? 700 : 500}
        fontFamily="inherit"
        textAlign="right"
      >
        {wert}
      </Typography>
    </Stack>
  );
}

/** Lebensphasen-Zeile mit Belastungsquoten-Ampel. */
function LpZeile({ label, wert, quote }) {
  const farbe = quote != null ? quotenAmpel(quote) : null;
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="center"
      gap={1.5}
      py={0.9}
      borderBottom="1px solid #f8fafc"
    >
      <Typography fontSize={14} color="text.secondary">
        {label}
      </Typography>
      <Stack direction="row" alignItems="center" gap={1.5}>
        {wert ? (
          <Typography fontSize={14} fontWeight={600} fontFamily="inherit">
            {wert}
          </Typography>
        ) : null}
        {quote != null && (
          <Stack direction="row" alignItems="center" gap={0.6}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: farbe }} />
            <Typography fontSize={14} fontWeight={700} color={farbe} fontFamily="inherit">
              {String(quote).replace('.', ',')} %
            </Typography>
          </Stack>
        )}
      </Stack>
    </Stack>
  );
}

/** Erfolgsaussichten-Donut (score/max) — Original odDonut. */
function Donut({ score, max = 10 }) {
  const r = 33;
  const c = 2 * Math.PI * r;
  const off = c * (1 - score / max);
  const col = score >= 8 ? '#16a34a' : score >= 6 ? '#f59e0b' : '#dc2626';
  return (
    <svg width="82" height="82" viewBox="0 0 82 82" style={{ flexShrink: 0 }}>
      <circle cx="41" cy="41" r={r} fill="none" stroke="#f1f5f9" strokeWidth="9" />
      <circle
        cx="41"
        cy="41"
        r={r}
        fill="none"
        stroke={col}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={c.toFixed(1)}
        strokeDashoffset={off.toFixed(1)}
        transform="rotate(-90 41 41)"
      />
      <text x="41" y="39" textAnchor="middle" fontSize="19" fontWeight="800" fill="#111827">
        {score}
      </text>
      <text x="41" y="55" textAnchor="middle" fontSize="10" fill="#9ca3af">
        von {max}
      </text>
    </svg>
  );
}

export default function AngebotDetailModal({
  offen,
  onSchliessen,
  angebot,
  haushalt,
  ep2Detail, // (angebot, reiter) => Promise<any>  — optional
  // EP2-Finanzierungsbausteine (angebotsBausteine aus angeboteLogik.js) —
  // optional; die Pro-Angebotsliste reicht sie durch (Martin 20.08.2026:
  // Detailansicht „ähnlich wie in Europace2").
  bausteine = [],
  // Produktanbieter für „Produktoptionen der Bank" (Bankenblatt-Katalog,
  // Martin 01.10.2026) — ohne Angabe gilt der Bankname des Angebots.
  anbieterNamen,
  caseId,
  onAngebotWaehlen,
  onBibiAnreichern
}) {
  const [tab, setTab] = useState('erlaeuterungen');
  // Wunschname des Biber-Assistenten — nur der Anzeige-Text des Buttons wechselt.
  const { name: biberName } = useBiberName();
  const d = useMemo(() => (angebot ? offerDetail(angebot, haushalt) : null), [angebot, haushalt]);
  if (!angebot || !d) return null;

  const o = angebot;
  const bc = getBankColor(o.bank);
  const detailLader = (reiter) =>
    typeof ep2Detail === 'function' ? () => ep2Detail(o, reiter) : undefined;

  const berechneteMeldungen = (
    <Box fontSize={14}>
      <Typography fontSize={14} color="text.secondary" mb={1}>
        Berechnete Einschätzung — {d.paramsAus} von 52 Parametern mindern die Erfolgsaussichten.
      </Typography>
      <Feld label="Erfolgsaussichten (abgeleitet)" wert={`${d.score}/10`} />
      <Feld
        label="Anpassungsstatus EP2"
        wert={o.anpassungsStatus ?? 'keine Anpassung gemeldet'}
        stark={o.anpassungsStatus === 'ANGEPASST'}
      />
    </Box>
  );

  const berechneteUnterlagen = (
    <Typography fontSize={13.5} color="text.secondary">
      Keine zusätzlichen EP2-Unterlagendaten.
    </Typography>
  );

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      {/* Kopf */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        p={2}
        borderBottom={1}
        borderColor="divider"
      >
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '6px',
            bgcolor: bc.bg,
            color: bc.text,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800
          }}
        >
          {String(o.bank ?? '?').charAt(0)}
        </Box>
        <Box>
          <Typography fontSize={14.5} fontWeight={800}>
            {o.bank}
          </Typography>
          <Typography fontSize={12.5} color="text.secondary">
            {o.typ || 'Annuitätendarlehen'} · {eurFmt(d.summe)} · Soll {o.soll} % / Effektiv {o.eff}{' '}
            % · Rate {o.rate} €
          </Typography>
        </Box>
        <IconButton onClick={onSchliessen} sx={{ ml: 'auto' }} size="small">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </Stack>

      {Array.isArray(bausteine) && bausteine.length > 0 && (
        <Box sx={{ px: 3, pb: 1.5 }}>
          {bausteine.map((b, i) => (
            <Box
              key={`bs-${i}`}
              sx={{
                mt: i ? 1 : 0,
                p: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '6px',
                bgcolor: 'var(--ef-flaeche, #f7f9fc)'
              }}
            >
              <Stack direction="row" alignItems="baseline" gap={1} mb={0.75}>
                <Icon
                  icon={b.art === 'bauspar' ? 'tabler:building-bank' : 'tabler:coins'}
                  width={15}
                />
                <Typography fontSize={14} fontWeight={700}>
                  {b.titel}
                </Typography>
                {b.anbieter ? (
                  <Typography fontSize={12.5} color="text.secondary">
                    {b.anbieter}
                  </Typography>
                ) : null}
              </Stack>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                  columnGap: 2,
                  rowGap: 0.75
                }}
              >
                {b.zeilen.map((z2) => (
                  <Box key={z2.label}>
                    <Typography fontSize={12} color="text.secondary">
                      {z2.label}
                    </Typography>
                    <Typography fontSize={14} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {z2.wert}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <ProduktOptionenBlock
        anbieterNamen={
          Array.isArray(anbieterNamen) && anbieterNamen.some(Boolean)
            ? anbieterNamen
            : [o.bank, ...(Array.isArray(bausteine) ? bausteine.map((b) => b.anbieter) : [])]
        }
        aussenSx={{ mx: 3, mt: 0, mb: 1.5 }}
      />

      <Tabs
        value={tab}
        onChange={(_e, v) => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 40 }}
      >
        {REITER.map((r) => (
          <Tab
            key={r.wert}
            value={r.wert}
            label={r.label}
            sx={{ textTransform: 'none', minHeight: 40, fontSize: 14 }}
          />
        ))}
      </Tabs>

      <DialogContent sx={{ pt: 2 }}>
        {/* ── Erläuterungen ── */}
        {tab === 'erlaeuterungen' && (
          <Box>
            <Box
              bgcolor="var(--ef-ton-blau)"
              border="1px solid #bfdbfe"
              borderRadius="6px"
              p="12px 14px"
            >
              <Typography fontSize={14} lineHeight={1.55}>
                Dieses Angebot der <b>{o.bank}</b> (Pool {o.pool} · {o.poolId}) ist ein{' '}
                <b>{o.typ || 'Annuitätendarlehen'}</b> über <b>{eurFmt(d.summe)}</b> mit {d.zb}{' '}
                Jahren Zinsbindung. Sollzins <b>{o.soll} %</b> / Effektivzins <b>{o.eff} %</b>,
                anfängliche Tilgung {d.tilg.toFixed(1).replace('.', ',')} %.
              </Typography>
            </Box>

            <SekBalken titel="Erfolgsaussichten" />
            <Stack
              direction="row"
              gap={2.5}
              alignItems="center"
              border="1px solid #f1f5f9"
              borderTop="none"
              p="12px 16px"
            >
              <Donut score={d.score} />
              <Box flex={1}>
                <Typography fontSize={14} color="text.secondary">
                  {d.paramsAus} von 52 Parametern mindern die Erfolgsaussichten.
                </Typography>
                <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={0.75}>
                  ⚠ Abgeleiteter Richtwert aus den Angebotsdaten — kein Votum der Bank.
                </Typography>
              </Box>
            </Stack>

            {/* EasyFin-Erfolgsaussichtsscore — eigener transparenter Score NEBEN
                dem EP2-Richtwert (Martin 07.08.2026): jede Zeile nennt Wert,
                Bewertung und Grund; keine Zufallsanteile, kein Bankvotum. */}
            {(() => {
              const es = easyfinErfolgsScore(d);
              const farbe = {
                gut: '#16a34a',
                ok: '#0369a1',
                schwach: 'var(--ef-ton-text-gelb)',
                kritisch: '#dc2626'
              };

              return (
                <>
                  <SekBalken titel="EasyFin-Erfolgsaussichtsscore" />
                  <Box border="1px solid #f1f5f9" borderTop="none" p="12px 16px">
                    <Stack direction="row" gap={2.5} alignItems="center" mb={1}>
                      <Donut score={es.score} />
                      <Box flex={1}>
                        <Typography fontSize={14} color="text.secondary">
                          {es.mindern} von {es.gesamt} EasyFin-Parametern mindern die
                          Erfolgsaussichten.
                        </Typography>
                        <Typography fontSize={12.5} color="#0369a1" mt={0.75}>
                          Eigene EasyFin-Rechnung aus Akte und Angebot — transparent je Zeile, kein
                          Votum der Bank.
                        </Typography>
                        {es.naeherung && (
                          <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={0.5}>
                            ⚠ Haushaltszahlen teils Näherungswerte — Selbstauskunft vervollständigen
                            schärft den Score.
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                    {es.parameter.map((p) => (
                      <Stack
                        key={p.name}
                        direction="row"
                        alignItems="baseline"
                        gap={1}
                        sx={{ borderTop: '1px dashed #f1f5f9', py: 0.6 }}
                        title={p.hinweis}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            alignSelf: 'center',
                            flexShrink: 0,
                            bgcolor: farbe[p.bewertung] ?? '#94a3b8'
                          }}
                        />
                        <Typography fontSize={12.5} sx={{ flex: 1 }}>
                          {p.name}
                        </Typography>
                        <Typography fontSize={12.5} fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                          {p.wert}
                        </Typography>
                        <Typography
                          fontSize={12}
                          fontWeight={700}
                          sx={{ width: 52, textAlign: 'right', color: farbe[p.bewertung] }}
                        >
                          {p.bewertung}
                        </Typography>
                      </Stack>
                    ))}
                  </Box>
                </>
              );
            })()}

            <SekBalken titel="Lebensphasen & Tragfähigkeit" />
            <Box border="1px solid #f1f5f9" borderTop="none" p="10px 16px">
              <LpZeile
                label={`Restschuld nach ${d.zb} Jahren Zinsbindung`}
                wert={eurFmt(d.lebensphasen.restschuld)}
              />
              <LpZeile
                label="Kalkulatorische Volltilgung"
                wert={`${d.lebensphasen.kalkLaufzeitJ} Jahre`}
              />
              <LpZeile
                label={`Anschlussrate bei Stresszins ${d.lebensphasen.stressZins.toFixed(1).replace('.', ',')} %`}
                wert={`${eurFmt(d.lebensphasen.rateAnschluss)} (Δ ${
                  d.lebensphasen.deltaRateAnschluss >= 0 ? '+' : ''
                }${eurFmt(d.lebensphasen.deltaRateAnschluss)})`}
              />
              <LpZeile
                label="Belastungsquote aktuell"
                wert={eurFmt(d.lebensphasen.belastungAktuell)}
                quote={d.lebensphasen.quoteAktuell}
              />
              <LpZeile
                label={`Renteneintritt (~55 % Niveau, ${eurFmt(d.lebensphasen.rentenNetto)})`}
                quote={d.lebensphasen.quoteRente}
              />
              <LpZeile
                label={`Einkommensrückgang −20 % (${eurFmt(d.lebensphasen.schockNetto)})`}
                quote={d.lebensphasen.quoteSchock}
              />
              {!d.haushaltEcht && (
                <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={1}>
                  ⚠ Kein Haushalts-Nettoeinkommen am Fall erfasst — die Quoten rechnen mit den
                  Standardannahmen (3.000 € netto, 990 € Lebenshaltung). Erst nach Erfassung
                  belastbar.
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {/* ── Meldungen (live oder berechnet) ── */}
        {tab === 'meldungen' && (
          <LiveOderBerechnet
            live={!!o.live}
            laden={detailLader('meldungen')}
            cacheKey={`${o.id}|meldungen`}
            berechnet={berechneteMeldungen}
          />
        )}

        {/* ── Berechnungen ── */}
        {tab === 'berechnungen' && (
          <Box>
            <SekBalken titel="Beleihung & Kondition" />
            <Box border="1px solid #f1f5f9" borderTop="none" p="10px 16px">
              <Feld
                label="Beleihungsauslauf"
                wert={`${d.ba.toFixed(2).replace('.', ',')} %`}
                stark
              />
              <Feld
                label="Konditionsauslauf"
                wert={`${d.konditionsauslauf.toFixed(2).replace('.', ',')} %`}
              />
              <Feld label="Beleihungswert" wert={eurFmt(d.beleihwert)} stark />
              <Feld
                label="Einstand nominal"
                wert={`${d.einstandNominal.toFixed(2).replace('.', ',')} %`}
              />
              <Feld
                label="Marge nominal (abgeleitet)"
                wert={`${d.margeNominal.toFixed(2).replace('.', ',')} %`}
              />
              <Feld label="Grundbuchkosten (abgeleitet)" wert={eurFmt(d.grundbuch)} />
              <Feld label="Bewirtschaftungskosten" wert={eurFmt(d.bewirtschaftung)} />
            </Box>

            <SekBalken titel="Haushaltsrechnung" />
            <Box border="1px solid #f1f5f9" borderTop="none" p="10px 16px">
              <Feld label="Nettoeinkommen" wert={eurFmt(d.nettoeinkommen)} />
              <Feld label="Mieteinnahmen" wert={eurFmt(d.miete)} />
              <Feld label="Summe Einnahmen" wert={eurFmt(d.summeEinkommen)} stark />
              <Feld label="Rate dieses Angebots" wert={eurFmt(d.rateMtl)} />
              <Feld label="Raten weiterer Darlehen" wert={eurFmt(d.sonstigeRaten)} />
              <Feld label="Belastung gesamt" wert={eurFmt(d.belastungAntrag)} stark />
              <Feld label="Lebenshaltung" wert={eurFmt(d.lhk)} />
              <Feld label="Überschuss" wert={eurFmt(d.ueberschuss)} stark />
            </Box>
            <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={1}>
              ⚠ Marge, Grundbuchkosten und Erfolgsaussichten sind aus den Angebotsdaten abgeleitete
              Richtwerte, keine von der Bank gemeldeten Werte.
            </Typography>
          </Box>
        )}

        {/* ── Unterlagen → EasyDocs ── */}
        {tab === 'unterlagen' && (
          <Box>
            <Stack
              direction="row"
              gap={1.5}
              alignItems="flex-start"
              bgcolor="var(--ef-ton-orange)"
              border="1px solid #fed7aa"
              borderRadius="6px"
              p="14px 16px"
            >
              <Typography fontSize={20}>📁</Typography>
              <Box flex={1}>
                <Typography
                  fontSize={14}
                  fontWeight={700}
                  color="var(--ef-ton-text-orange)"
                  mb={0.5}
                >
                  {UNTERLAGEN_HINWEIS_TITEL}
                </Typography>
                <Typography fontSize={13.5} color="var(--ef-ton-text-orange)" lineHeight={1.5}>
                  {UNTERLAGEN_HINWEIS_TEXT(o.bank)}
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  sx={{ mt: 1.5, textTransform: 'none', bgcolor: '#0177b3' }}
                  onClick={() => openEasyDocs({ caseId, bank: o.bank, angebotId: o.id })}
                >
                  Unterlagenakte in EasyDocs öffnen →
                </Button>
              </Box>
            </Stack>

            {o.live && (
              <Box mt={2}>
                <SekBalken titel="Benötigte Unterlagen (EP2)" />
                <Box border="1px solid #f1f5f9" borderTop="none" p="12px 16px">
                  <LiveOderBerechnet
                    live
                    laden={detailLader('unterlagen')}
                    cacheKey={`${o.id}|unterlagen`}
                    berechnet={berechneteUnterlagen}
                  />
                </Box>
              </Box>
            )}

            <Typography fontSize={12.5} color="text.secondary" mt={1.75} lineHeight={1.5}>
              {UNTERLAGEN_EP2_ZUORDNUNG}
            </Typography>
          </Box>
        )}

        {/* ── Tilgungspläne ── */}
        {tab === 'tilgung' && (
          <Box>
            <SekBalken
              titel={`Tilgungsplan — Zinsbindung ${d.zb} Jahre`}
              rechts={`Rate mtl. ${eurFmt(d.rateMtl)}`}
            />
            <Box border="1px solid #f1f5f9" borderTop="none">
              <Box
                display="grid"
                gridTemplateColumns="60px 1fr 1fr 1fr 1fr"
                gap={1}
                p="8px 12px"
                bgcolor="var(--ef-flaeche)"
                borderBottom="2px solid var(--ef-rahmen)"
                fontSize={12}
                fontWeight={800}
                color="text.secondary"

                letterSpacing=".04em"
              >
                <div>Jahr</div>
                <div style={{ textAlign: 'right' }}>Restschuld Anfang</div>
                <div style={{ textAlign: 'right' }}>Zinsen</div>
                <div style={{ textAlign: 'right' }}>Tilgung</div>
                <div style={{ textAlign: 'right' }}>Restschuld Ende</div>
              </Box>
              {d.sched.map((s) => (
                <Box
                  key={s.jahr}
                  display="grid"
                  gridTemplateColumns="60px 1fr 1fr 1fr 1fr"
                  gap={1}
                  p="7px 12px"
                  borderBottom="1px solid #f8fafc"
                  fontSize={13.5}
                  fontFamily="inherit"
                >
                  <div style={{ fontWeight: 700 }}>{s.jahr}</div>
                  <div style={{ textAlign: 'right' }}>{eurFmt(s.anfang)}</div>
                  <div style={{ textAlign: 'right', color: 'var(--ef-ton-text-gelb)' }}>
                    {eurFmt(s.zinsen)}
                  </div>
                  <div style={{ textAlign: 'right', color: '#16a34a' }}>{eurFmt(s.tilgung)}</div>
                  <div style={{ textAlign: 'right', fontWeight: 600 }}>{eurFmt(s.ende)}</div>
                </Box>
              ))}
            </Box>
            <Typography fontSize={12.5} color="text.secondary" mt={1.25}>
              Restschuld am Ende der Zinsbindung: <b>{eurFmt(d.restschuld)}</b> · kalk. Volltilgung
              nach ca. {d.laufzeitJ} Jahren. Vollständige Tilgungspläne kommen aus EP2
              (detail=zahlungsplaene).
            </Typography>
          </Box>
        )}

        {/* ── Dokumente & Unterlagen ── */}
        {tab === 'dokumente' && (
          <Box>
            <SekBalken titel="Dokumente & Unterlagen" />
            <Box border="1px solid #f1f5f9" borderTop="none" borderRadius="0 0 5px 5px">
              {[
                ['Finanzierungsvorschlag (PDF)', `${o.bank} · ${eurFmt(d.summe)}`, null],
                ['Europäisches Standardisiertes Merkblatt (ESIS)', 'PAngV-konform', 'esis'],
                ['Tilgungsplan (PDF)', `${d.zb} Jahre Zinsbindung`, 'tilgung'],
                ['Selbstauskunft', 'Haushalt', 'selbstauskunft'],
                ['Objektunterlagen-Checkliste', `für ${o.bank}`, 'objektunterlagen'],
                // Zusatzformulare der Prüfungen (Martin 24.08.2026: „zeige hier
                // unter dokumente die Zusatzformulare die selbst befüllt werden
                // von uns in Prüfungen an … Sparkassen und BHW … mit den
                // Angeboten matchen"): der Anbietername der Zeile entscheidet,
                // welcher Vordruck-Katalog angehängt wird. Befüllt wird
                // weiterhin im Reiter Prüfungen → Originalbankvordrucke.
                ...zusatzformulareFuerBank(o.bank).map((f) => [
                  f.titel,
                  `${f.bankLabel} · wird von uns befüllt`,
                  'pruefungen'
                ])
              ].map(([titel, unter, aktion]) => (
                <Stack
                  key={titel}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  gap={1.5}
                  p="10px 14px"
                  borderBottom="1px solid #f8fafc"
                >
                  <Stack direction="row" alignItems="center" gap={1.25}>
                    <Typography fontSize={16}>📄</Typography>
                    <Box>
                      <Typography fontSize={14} fontWeight={600}>
                        {titel}
                      </Typography>
                      <Typography fontSize={12.5} color="text.secondary">
                        {unter}
                      </Typography>
                    </Box>
                  </Stack>
                  <Button
                    size="small"
                    sx={{ textTransform: 'none', fontSize: 13.5 }}
                    disabled={aktion !== 'selbstauskunft' && aktion !== 'tilgung'}
                    onClick={() => {
                      if (aktion === 'selbstauskunft') onAngebotWaehlen?.('selbstauskunft', o);
                      if (aktion === 'tilgung') setTab('tilgung');
                    }}
                  >
                    {aktion === 'selbstauskunft'
                      ? 'Erzeugen'
                      : aktion === 'tilgung'
                        ? 'Anzeigen'
                        : aktion === 'pruefungen'
                          ? 'Reiter Prüfungen'
                          : 'Noch nicht verdrahtet'}
                  </Button>
                </Stack>
              ))}
            </Box>
            <Typography fontSize={12.5} color="text.secondary" mt={1.25}>
              ESIS, Finanzierungsvorschlag-PDF und die bankspezifische Objektunterlagen-Checkliste
              sind noch nicht generiert — die Verwaltung erfolgt in EasyDocs (Reiter „Unterlagen“).
              {zusatzformulareFuerBank(o.bank).length > 0 &&
                ' Die Zusatzformulare dieses Anbieters werden im Reiter „Prüfungen“ → Originalbankvordrucke aus der Akte befüllt.'}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        {typeof onBibiAnreichern === 'function' && (
          <Button
            size="small"
            variant="outlined"
            sx={{ textTransform: 'none', mr: 'auto' }}
            startIcon={<Icon icon="tabler:brain" />}
            onClick={() => onBibiAnreichern(o, d)}
          >
            In {biberName}-Wissensbasis übernehmen
          </Button>
        )}
        <Button onClick={onSchliessen} sx={{ textTransform: 'none' }}>
          Schließen
        </Button>
        <Button
          variant="contained"
          sx={{ textTransform: 'none', bgcolor: '#0177b3' }}
          onClick={() => onAngebotWaehlen?.('waehlen', o)}
        >
          Angebot wählen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
