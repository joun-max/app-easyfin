// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Unternehmen — Firmenprofil, KOMPLETT-REDESIGN 03.08.2026
// (Auftrag Martin: „Beziehungen Stammdaten Historie Management Gesellschafter
// beteiligungen publikationen einmal komplett neu designen").
//
// Aufbau:
//   HERO       dunkler Kopf: Name, Status, ID/Gründung/Rechtsform-Chips,
//              „Aktualisieren" (On-Demand-Refresh, Credit-bewusst serverseitig)
//   KENNZAHLEN 6er-Band: Rechtsform · Kapital · Gründung · Branche (WZ) ·
//              LEI · Risikoindikator (Slot, Befüllung nach Anbieterwahl)
//   BEZIEHUNGEN BeziehungsNetz (Gesellschafter/Management/Beteiligungen als
//              EIN Graph) — die zentrale neue Ansicht
//   dann       Stammdaten · Historie-Zeitleiste · Management · Gesellschafter
//              (Donut/Graph) · Beteiligungen · Publikationen
//   SIDEBAR    Bonität & Branche · Insolvenzen · Datenquellen · Erfassungsstand
//
// Leere Sektionen benennen ihren Erfassungsstand (nichts erfinden).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { aktualisiereFirma } from '@/moduleNativ/easyregister/datenquelle';
import BeteiligungsGrafik from './BeteiligungsGrafik';
import BeziehungsNetz from './BeziehungsNetz';

const FARBE = {
  primaer: '#0177b3',
  heroVon: '#0f2f4b',
  heroBis: '#01578a',
  rahmen: '#e2e6ec',
  gruen: '#16a34a',
  gelb: '#ca8a04',
  rot: '#dc2626',
  textLeise: '#5a6a7a'
};

const STATUS = {
  aktiv: { label: 'Aktiv', farbe: FARBE.gruen },
  geloescht: { label: 'Gelöscht', farbe: FARBE.rot },
  liquidation: { label: 'In Liquidation', farbe: FARBE.gelb },
  unbekannt: { label: 'Status unbekannt', farbe: '#64748b' }
};

const QUELLE_LABEL = {
  'bibi-bestand': 'Bibi-/Bestandsimport',
  kundenstamm: 'Kundenstamm',
  'openregister.de': 'openregister.de',
  handelsregister: 'Handelsregister (live)',
  gleif: 'GLEIF (LEI, CC0)',
  'ki-extraktion': 'KI-Extraktion',
  websuche: 'Web-Crawl'
};

function Sektion({ icon, titel, untertitel, children }) {
  return (
    <Paper variant="outlined" sx={{ borderColor: FARBE.rahmen, borderRadius: 2.5, p: 2.5, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: untertitel ? 0.25 : 1.5 }}>
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: 1.5,
            display: 'grid',
            placeItems: 'center',
            background: 'var(--ef-ton-blau)',
            color: FARBE.primaer,
            flexShrink: 0
          }}
        >
          <Icon icon={icon} width={17} />
        </Box>
        <Typography sx={{ fontSize: 16, fontWeight: 800, color: 'var(--ef-tinte)' }}>
          {titel}
        </Typography>
      </Box>
      {untertitel ? (
        <Typography sx={{ fontSize: 13.5, color: FARBE.textLeise, mb: 1.5, ml: 4.75 }}>
          {untertitel}
        </Typography>
      ) : null}
      {children}
    </Paper>
  );
}

function Leer({ text }) {
  return (
    <Typography sx={{ fontSize: 14, color: FARBE.textLeise, fontStyle: 'italic' }}>
      {text}
    </Typography>
  );
}

/** Kennzahl im Kopfband. */
function Kennzahl({ label, wert, hinweis }) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 1.5, borderColor: FARBE.rahmen, borderRadius: 2, minWidth: 0 }}
    >
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 700,
          color: FARBE.textLeise,

          letterSpacing: 0.4
        }}
      >
        {label}
      </Typography>
      <Typography
        noWrap
        sx={{ fontSize: 15, fontWeight: 800, color: wert ? '#0f172a' : '#94a3b8', mt: 0.25 }}
      >
        {wert || '—'}
      </Typography>
      {hinweis ? (
        <Typography sx={{ fontSize: 12, color: FARBE.textLeise }}>{hinweis}</Typography>
      ) : null}
    </Paper>
  );
}

/** Historie: horizontale Zeitleiste mit alternierenden Event-Pills. */
function Zeitleiste({ ereignisse, gruendung }) {
  const punkte = [
    ...(gruendung ? [{ datum: gruendung, text: 'Eintragung' }] : []),
    ...(ereignisse || [])
  ]
    .filter((e) => e.datum)
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum)))
    .slice(-8);

  if (!punkte.length) {
    return (
      <Leer text="Noch keine Ereignisse erfasst — die Firmenhistorie entsteht mit dem Change-Feed (Phase 2)." />
    );
  }

  const B = 680;

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <svg width={B} height="96" viewBox={`0 0 ${B} 96`} role="img" aria-label="Firmenhistorie">
        <defs>
          <linearGradient id="zeitachse" x1="0" x2="1">
            <stop offset="0" stopColor="#0177b3" />
            <stop offset="1" stopColor="#0e9f6e" />
          </linearGradient>
        </defs>
        <line
          x1="18"
          y1="68"
          x2={B - 18}
          y2="68"
          stroke="url(#zeitachse)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {punkte.map((p, i) => {
          const x = 34 + (i * (B - 100)) / Math.max(punkte.length - 1, 1);
          const label = p.text || p.typ || '';
          const kurz = label.length > 20 ? `${label.slice(0, 19)}…` : label;
          const farbe = ['#6d5bd0', '#0177b3', '#0e9f6e', '#8a4f9e'][i % 4];
          const oben = i % 2 === 0;

          return (
            <g key={`${p.datum}-${i}`}>
              <line x1={x} y1={oben ? 30 : 50} x2={x} y2="66" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx={x} cy="68" r="4.5" fill="#fff" stroke={farbe} strokeWidth="2.5" />
              <rect x={x - 52} y={oben ? 10 : 34} width="104" height="18" rx="9" fill={farbe} />
              <text
                x={x}
                y={oben ? 23 : 47}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#fff"
              >
                {kurz}
              </text>
              <text x={x} y="90" textAnchor="middle" fontSize="9" fill="#64748b">
                {String(p.datum).slice(0, 10)}
              </text>
            </g>
          );
        })}
      </svg>
    </Box>
  );
}

export default function FirmenProfil({ profil: initialProfil }) {
  const [profil, setProfil] = useState(initialProfil);
  const [laedt, setLaedt] = useState(false);
  const [meldung, setMeldung] = useState(null);

  const f = profil?.firma || {};
  const st = STATUS[f.status] || STATUS.unbekannt;
  const hrNummer = f.registerArt && f.registerNummer ? `${f.registerArt} ${f.registerNummer}` : '';
  const adresse = [f.strasse, [f.plz, f.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const quellen = [...new Set((f.quelle || []).map((q) => q.typ))];
  const management = f.vertreter || [];

  async function aktualisieren() {
    setLaedt(true);
    setMeldung(null);
    try {
      const r = await aktualisiereFirma(f.companyId);
      if (r?.aktualisiert && r.profil) {
        setProfil(r.profil);
        setMeldung({ art: 'success', text: 'Live-Daten übernommen.' });
      } else {
        setMeldung({ art: 'info', text: r?.hinweis || 'Keine neue Quelle verfügbar.' });
      }
    } catch (e) {
      setMeldung({ art: 'error', text: e.message || 'Aktualisierung fehlgeschlagen' });
    } finally {
      setLaedt(false);
    }
  }

  return (
    <Box>
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <Paper
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          mb: 2,
          background: `linear-gradient(120deg, ${FARBE.heroVon}, ${FARBE.heroBis})`,
          color: '#fff'
        }}
      >
        <Box sx={{ p: { xs: 2, md: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: 2.5,
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(255,255,255,0.12)',
                fontSize: 26,
                flexShrink: 0
              }}
            >
              🏢
            </Box>
            <Box sx={{ flex: 1, minWidth: 240 }}>
              <Typography
                component="h2"
                sx={{ fontSize: { xs: 20, md: 26 }, fontWeight: 800, lineHeight: 1.15 }}
              >
                {f.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.75, mt: 1, flexWrap: 'wrap' }}>
                <Chip
                  size="small"
                  label={st.label}
                  sx={{ fontWeight: 700, color: '#fff', background: st.farbe }}
                />
                <Chip
                  size="small"
                  label={f.companyId}
                  sx={{
                    fontFamily: 'inherit',
                    fontSize: 12.5,
                    color: '#fff',
                    background: 'rgba(255,255,255,0.14)'
                  }}
                />
                {f.gruendungsdatum ? (
                  <Chip
                    size="small"
                    icon={<Icon icon="tabler:calendar" width={14} color="#fff" />}
                    label={`Gründung ${String(f.gruendungsdatum).slice(0, 10)}`}
                    sx={{ color: '#fff', background: 'rgba(255,255,255,0.14)' }}
                  />
                ) : null}
              </Box>
            </Box>
            <Button
              variant="contained"
              size="small"
              disabled={laedt}
              onClick={aktualisieren}
              startIcon={<Icon icon="tabler:refresh" width={16} />}
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                background: 'rgba(255,255,255,0.16)',
                '&:hover': { background: 'rgba(255,255,255,0.28)' }
              }}
            >
              {laedt ? 'Aktualisiert…' : 'Aktualisieren'}
            </Button>
          </Box>
        </Box>
      </Paper>

      {meldung ? (
        <Alert severity={meldung.art} sx={{ mb: 2 }} onClose={() => setMeldung(null)}>
          {meldung.text}
        </Alert>
      ) : null}

      {/* ── KENNZAHLEN-BAND ──────────────────────────────────────────────── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' },
          gap: 1.25,
          mb: 2
        }}
      >
        <Kennzahl label="Rechtsform" wert={f.rechtsform} />
        <Kennzahl
          label="Kapital"
          wert={
            Number.isFinite(f.kapitalBetrag) && f.kapitalBetrag
              ? `${Number(f.kapitalBetrag).toLocaleString('de-DE')} €`
              : ''
          }
        />
        <Kennzahl label="Register" wert={hrNummer} hinweis={f.registerGericht || undefined} />
        <Kennzahl
          label="Branche (WZ)"
          wert={f.wzCode}
          hinweis={f.wzCode ? undefined : 'Klassifikation folgt'}
        />
        <Kennzahl label="LEI" wert={f.lei} />
        <Kennzahl
          label="Risikoindikator"
          wert={f.bonitaet?.score != null ? String(f.bonitaet.score) : ''}
          hinweis={f.bonitaet?.score != null ? f.bonitaet.anbieter : 'nach Anbieterwahl'}
        />
      </Box>

      <Grid container spacing={2}>
        {/* ── Hauptspalte ───────────────────────────────────────────────── */}
        <Grid item xs={12} md={8}>
          <Sektion
            icon="tabler:affiliate"
            titel="Beziehungen"
            untertitel="Gesellschafter, Management und Beteiligungen als Netz"
          >
            <BeziehungsNetz
              firmaName={f.name}
              gesellschafter={profil?.gesellschafter}
              beteiligungen={profil?.beteiligungen}
              management={management}
            />
          </Sektion>

          <Sektion icon="tabler:id-badge-2" titel="Stammdaten">
            <Grid container spacing={1.5}>
              {[
                ['Register', [f.registerGericht, hrNummer].filter(Boolean).join(' ')],
                ['Adresse', adresse],
                ['Gegenstand', f.gegenstand]
              ]
                .filter(([, w]) => w)
                .map(([k, w]) => (
                  <Grid item xs={12} key={k}>
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: FARBE.textLeise,

                        letterSpacing: 0.4
                      }}
                    >
                      {k}
                    </Typography>
                    <Typography sx={{ fontSize: 13.5, whiteSpace: 'pre-wrap' }}>{w}</Typography>
                  </Grid>
                ))}
            </Grid>
            {!f.gegenstand && !adresse && !hrNummer ? (
              <Leer
                text={
                  'Nur Basisdaten aus dem Bestand — vollständige Registerdaten kommen mit dem Live-Abruf (Phase 2) oder per „Aktualisieren".'
                }
              />
            ) : null}
          </Sektion>

          <Sektion
            icon="tabler:timeline"
            titel="Historie"
            untertitel="Grafischer Überblick der Firmengeschichte"
          >
            <Zeitleiste ereignisse={profil?.ereignisse} gruendung={f.gruendungsdatum} />
          </Sektion>

          <Sektion
            icon="tabler:users"
            titel="Management"
            untertitel="Juristische Vertretung des Unternehmens"
          >
            {management.length ? (
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 700, background: 'var(--ef-ton-blau)' } }}>
                    <TableCell>Name</TableCell>
                    <TableCell>Rolle</TableCell>
                    <TableCell>Start</TableCell>
                    <TableCell>Ende</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {management.map((v) => (
                    <TableRow key={`${v.name}-${v.rolle}`}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 26,
                              height: 26,
                              borderRadius: '50%',
                              display: 'grid',
                              placeItems: 'center',
                              background: 'var(--ef-ton-blau)',
                              color: '#7c5bd0',
                              fontSize: 12.5,
                              fontWeight: 800,
                              flexShrink: 0
                            }}
                          >
                            {String(v.name || '?')
                              .split(/\s+/)
                              .map((t) => t[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </Box>
                          {v.name}
                        </Box>
                      </TableCell>
                      <TableCell>{v.rolle || '—'}</TableCell>
                      <TableCell>{v.seit || '—'}</TableCell>
                      <TableCell>{v.bis || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Leer text="Vertretungsberechtigte noch nicht erfasst — kommen mit dem Registerabruf." />
            )}
          </Sektion>

          <Sektion
            icon="tabler:chart-donut-3"
            titel="Gesellschafter"
            untertitel="Eigentümerstruktur mit Anteilen"
          >
            {(profil?.gesellschafter || []).length ? (
              <>
                <BeteiligungsGrafik firmaName={f.name} gesellschafter={profil.gesellschafter} />
                <Table size="small" sx={{ mt: 1.5 }}>
                  <TableHead>
                    <TableRow
                      sx={{ '& th': { fontWeight: 700, background: 'var(--ef-ton-blau)' } }}
                    >
                      <TableCell>Name</TableCell>
                      <TableCell>Ort</TableCell>
                      <TableCell align="right">Anteil</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {profil.gesellschafter.map((g) => (
                      <TableRow key={`${g.name}-${g.rolle}`}>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {g.art === 'firma' ? '🏢 ' : '👤 '}
                          {g.name}
                        </TableCell>
                        <TableCell>{g.ort || '—'}</TableCell>
                        <TableCell align="right">
                          {Number.isFinite(g.prozentAnteil)
                            ? `${g.prozentAnteil.toFixed(2)} %`
                            : 'unbekannt'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            ) : (
              <Leer text="Gesellschafterliste noch nicht erfasst — kommt mit der Dokumenten-Extraktion (Phase 2)." />
            )}
          </Sektion>

          <Sektion
            icon="tabler:building-community"
            titel="Beteiligungen"
            untertitel="Beteiligungen an anderen Unternehmen"
          >
            {(profil?.beteiligungen || []).length ? (
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 700, background: 'var(--ef-ton-blau)' } }}>
                    <TableCell>Name</TableCell>
                    <TableCell>Start</TableCell>
                    <TableCell align="right">Anteil</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {profil.beteiligungen.map((b) => (
                    <TableRow key={b.companyId || b.name}>
                      <TableCell sx={{ fontWeight: 600 }}>{b.name}</TableCell>
                      <TableCell>{b.seit || '—'}</TableCell>
                      <TableCell align="right">
                        {Number.isFinite(b.prozentAnteil)
                          ? `${b.prozentAnteil.toFixed(2)} %`
                          : 'unbekannt'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Leer text="Keine Beteiligungen erfasst." />
            )}
          </Sektion>

          <Sektion
            icon="tabler:news"
            titel="Publikationen"
            untertitel="Registerbekanntmachungen und Veröffentlichungen"
          >
            {(profil?.ereignisse || []).length ? (
              <Box sx={{ position: 'relative', pl: 2.5 }}>
                <Box
                  sx={{
                    position: 'absolute',
                    left: 6,
                    top: 4,
                    bottom: 4,
                    width: 2,
                    background: 'var(--ef-ton-blau)',
                    borderRadius: 1
                  }}
                />
                {profil.ereignisse.slice(0, 12).map((e, i) => (
                  <Box key={`${e.datum}-${i}`} sx={{ position: 'relative', pb: 1.5 }}>
                    <Box
                      sx={{
                        position: 'absolute',
                        left: -22.5,
                        top: 4,
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: FARBE.primaer
                      }}
                    />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: FARBE.textLeise }}>
                      {String(e.datum).slice(0, 10)} · {e.typ}
                    </Typography>
                    <Typography sx={{ fontSize: 14 }}>{e.text || '—'}</Typography>
                  </Box>
                ))}
              </Box>
            ) : (
              <Leer text="Noch keine Bekanntmachungen im Log — der monatliche Pflege-Zyklus und der Change-Feed (Phase 2) füllen diese Liste." />
            )}
          </Sektion>
        </Grid>

        {/* ── Sidebar ───────────────────────────────────────────────────── */}
        <Grid item xs={12} md={4}>
          <Sektion icon="tabler:gauge" titel="Bonität & Branche">
            {f.bonitaet?.score != null ? (
              <Box>
                <Typography sx={{ fontSize: 26, fontWeight: 800, color: FARBE.primaer }}>
                  {f.bonitaet.score}
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: FARBE.textLeise }}>
                  {f.bonitaet.anbieter} · Skala {f.bonitaet.skala || '—'} · Stand{' '}
                  {f.bonitaet.stand || '—'}
                </Typography>
              </Box>
            ) : (
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 600, mb: 0.5 }}>
                  Risikoindikator in Vorbereitung
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: FARBE.textLeise }}>
                  Kein Bonitätsscore ist kostenlos beziehbar (Recherche 03.08.2026). Optionen:
                  Creditsafe-API (Sandbox frei) oder eigener Indikator aus freien Registerdaten —
                  Anbieterwahl und juristische Freigabe stehen aus.
                </Typography>
              </Box>
            )}
            <Box sx={{ mt: 1.5, pt: 1.5, borderTop: `1px solid ${FARBE.rahmen}` }}>
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: FARBE.textLeise,

                  letterSpacing: 0.4
                }}
              >
                Branchenschlüssel
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 700, mt: 0.25 }}>
                {f.wzCode || '—'}
              </Typography>
            </Box>
          </Sektion>

          {(profil?.insolvenzen || []).length ? (
            <Sektion icon="tabler:alert-triangle" titel="Insolvenzen">
              {profil.insolvenzen.map((i) => (
                <Box key={`${i.gericht}-${i.aktenzeichen}`} sx={{ mb: 1 }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 700, color: FARBE.rot }}>
                    {i.verfahrensart || 'Insolvenzverfahren'} · {i.status}
                  </Typography>
                  <Typography sx={{ fontSize: 13.5, color: FARBE.textLeise }}>
                    {i.gericht} · {i.aktenzeichen}
                  </Typography>
                </Box>
              ))}
            </Sektion>
          ) : null}

          <Sektion icon="tabler:database" titel="Datenquellen">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {quellen.length ? (
                quellen.map((q) => (
                  <Box key={q} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Icon icon="tabler:point-filled" width={14} color={FARBE.primaer} />
                    <Typography sx={{ fontSize: 14 }}>{QUELLE_LABEL[q] || q}</Typography>
                  </Box>
                ))
              ) : (
                <Leer text="Keine Herkunftsangabe." />
              )}
              {f.letzterAbruf ? (
                <Typography sx={{ fontSize: 12.5, color: FARBE.textLeise, mt: 0.5 }}>
                  Letzter Abruf: {new Date(f.letzterAbruf).toLocaleDateString('de-DE')}
                </Typography>
              ) : null}
            </Box>
          </Sektion>

          <Sektion icon="tabler:progress-check" titel="Erfassungsstand">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {[
                ['Stammdaten', true],
                ['Rechtsform', !!f.rechtsform],
                ['Registerdaten (HR-Nr.)', !!hrNummer],
                ['Branche (WZ)', !!f.wzCode],
                ['Vertretung', management.length > 0],
                ['Gesellschafter', (profil?.gesellschafter || []).length > 0],
                ['Historie/Publikationen', (profil?.ereignisse || []).length > 0]
              ].map(([label, ok]) => (
                <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Icon
                    icon={ok ? 'tabler:circle-check-filled' : 'tabler:circle-dashed'}
                    width={15}
                    color={ok ? FARBE.gruen : '#94a3b8'}
                  />
                  <Typography sx={{ fontSize: 14, color: ok ? '#1e293b' : FARBE.textLeise }}>
                    {label}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Typography sx={{ fontSize: 12.5, color: FARBE.textLeise, mt: 1.25 }}>
              {
                'Fehlende Teile ergänzen der monatliche Pflege-Zyklus und der On-Demand-Abruf („Aktualisieren").'
              }
            </Typography>
          </Sektion>
        </Grid>
      </Grid>
    </Box>
  );
}
