// ─────────────────────────────────────────────────────────────────────────────
// Eine Projekt-Kachel der Kundenansicht.
//
// AUFTRAG (Martin, 29.07.26, wörtlich): „hier sollten wir eine Kacheloptik der
// Projekte führen, und wenn man die kachel öffnet sieht man alle mit dem
// projekt verbundenen cases" + „ein Projekt sollte möglichst mit einem Objekt
// aus easyimmo verbunden sein, und automatisch ein expose erzeugen".
//
// Aufklappen IN der Kachel (MUI Collapse) statt Dialog: die Kundenansicht nutzt
// Drawer/Dialog nur für Formulare und Löschbestätigungen (overview/index.jsx,
// projects/index.jsx), Datenlisten stehen inline in umrandeten Boxen
// (overview/index.jsx Z. 674–733). Dem Muster folgt die Kachel.
//
// Optik: MUI Card/Chip/Stack wie die Nachbarbereiche, Rahmen '1px solid #ccc',
// borderRadius 4px, Akzent über theme.palette.primary (#0177b3 / #016192,
// src/@core/theme/palette/index.js Z. 48–49).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import Link from 'next/link';

import { CsSelect } from '@/@core/components/styledComponents';
import { adressZeile as immoAdressZeile, immoAdresse } from './projektGruppierung';

/** Betrag in € — leere/0-Werte werden ausgelassen, nicht als „0 €" gezeigt. */
function euro(n) {
  const v = Number(n);

  return Number.isFinite(v) && v > 0 ? `${Math.round(v).toLocaleString('de-DE')} €` : '';
}

function flaeche(n) {
  const v = Number(n);

  return Number.isFinite(v) && v > 0 ? `${v.toLocaleString('de-DE')} m²` : '';
}

function datum(iso) {
  if (!iso) return '';
  const d = new Date(iso);

  return isNaN(d) ? String(iso) : d.toLocaleDateString('de-DE');
}

function Kennzahl({ label, wert }) {
  if (!wert) return null;

  return (
    <Box>
      <Typography as="p" sx={{ fontSize: '11px', color: 'text.secondary', lineHeight: 1.3 }}>
        {label}
      </Typography>
      <Typography as="p" sx={{ fontSize: '14px', fontWeight: 600 }}>
        {wert}
      </Typography>
    </Box>
  );
}

/** Fallzeile im aufgeklappten Bereich — Klick springt in den Fall. */
function FallZeile({ fall, letzte }) {
  const inhalt = (
    <Stack
      direction="row"
      alignItems="center"
      gap={2}
      sx={{
        padding: '8px 10px',
        borderBottom: letzte ? 'unset' : '1px solid #eee',
        '&:hover': { backgroundColor: 'var(--ef-ton-blau)' }
      }}
    >
      <Box sx={{ minWidth: 96 }}>
        <Typography
          as="p"
          color={fall.href ? 'primary' : 'text.primary'}
          sx={{ fontSize: '14px', fontWeight: 600 }}
        >
          {fall.caseId || '—'}
        </Typography>
      </Box>
      <Chip
        size="small"
        label={fall.artLabel}
        sx={{ borderRadius: '4px', height: 22, fontSize: '11px' }}
      />
      <Box sx={{ flex: 1 }}>
        <Typography as="p" sx={{ fontSize: '13px', color: 'text.secondary' }}>
          {fall.stageText || 'Status nicht gesetzt'}
        </Typography>
      </Box>
      <Typography as="p" sx={{ fontSize: '12px', color: 'text.secondary' }}>
        {datum(fall.datum)}
      </Typography>
      {fall.href ? <Icon icon="tabler:chevron-right" width={16} /> : null}
    </Stack>
  );

  if (!fall.href) return inhalt;

  return (
    <Link href={fall.href} style={{ textDecoration: 'none', color: 'inherit' }}>
      {inhalt}
    </Link>
  );
}

export default function ProjektKachel({
  kachel,
  immoObjekte = [],
  aufVerknuepfen,
  aufLoesen,
  aufExpose,
  aufLoeschen,
  arbeitet = false
}) {
  const [offen, setOffen] = useState(false);
  const [auswahl, setAuswahl] = useState('');

  const immo = kachel.immo;
  const immoId = immo ? String(immo._id ?? immo.id ?? '') : '';
  const immoBild = immo?.bildUrl || '';
  const vorschlag = Boolean(immo) && kachel.immoQuelle === 'auto';
  const gesetzt = Boolean(immo) && kachel.immoQuelle === 'manuell';

  return (
    <Card
      variant="outlined"
      sx={{
        border: '1px solid #ccc',
        borderRadius: '4px',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* ── Bildbanner (Martin 21.08.2026: „die projektansicht grafisch
          vereinheitlichen") — identisch zur ObjektKachel der Objekt-Zentrale:
          gleicher Verlauf, gleiche Höhe, Objektart-Piktogramm, Chip oben rechts.
          Ist ein EasyImmo-Objekt mit Bild verknüpft, tritt das Foto an die
          Stelle des Verlaufs. ── */}
      <Box
        sx={{
          height: 110,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: immoBild
            ? `center/cover no-repeat url(${immoBild})`
            : 'linear-gradient(135deg, #0177b3 0%, #0e9e96 100%)'
        }}
      >
        {immoBild ? null : (
          <Icon icon="mdi:home-outline" width={52} color="rgba(255,255,255,.85)" />
        )}
        {/* Plakette der Objekt-Zentrale (OBJ-000123), sofern die Kachel aus
            einem gespeicherten Kundenobjekt stammt — Zusammenführung 21.08.2026. */}
        {kachel.plakette ? (
          <Chip
            size="small"
            icon={<Icon icon="mdi:home-badge-outline" width={16} />}
            label={kachel.plakette}
            sx={{
              position: 'absolute',
              top: 8,
              left: 8,
              borderRadius: '4px',
              fontWeight: 700,
              backgroundColor: 'var(--ef-karte)'
            }}
          />
        ) : null}
        {kachel.marktwert ? (
          <Chip
            size="small"
            label={`MW ${euro(kachel.marktwert)}`}
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              borderRadius: '4px',
              fontWeight: 700,
              backgroundColor: 'rgba(255,255,255,.92)'
            }}
          />
        ) : null}
        <Chip
          size="small"
          label={kachel.projektartLabel}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            borderRadius: '4px',
            backgroundColor: 'rgba(255,255,255,.92)',
            fontWeight: 700
          }}
        />
      </Box>

      {/* ── Kopf: Titel + Projektart ── */}
      <Box sx={{ padding: '12px 14px', borderBottom: '1px solid #eee' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <Box sx={{ minWidth: 0 }}>
            <Typography as="p" sx={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.35 }}>
              {kachel.titel}
            </Typography>
            {kachel.adressZeile && kachel.adressZeile !== kachel.titel ? (
              <Typography as="p" sx={{ fontSize: '12.5px', color: 'text.secondary' }}>
                {kachel.adressZeile}
              </Typography>
            ) : null}
          </Box>
          {aufLoeschen ? (
            <IconButton
              size="small"
              onClick={() => aufLoeschen(kachel)}
              aria-label="Projekt löschen"
            >
              <Icon icon="tabler:trash" style={{ color: '#f00' }} width={18} />
            </IconButton>
          ) : null}
        </Stack>

        {/* Projektart steht jetzt im Banner (Vereinheitlichung 21.08.2026) —
            hier bleiben Fallzahl und Warnhinweis. */}
        <Stack direction="row" gap={1} mt={1.5} flexWrap="wrap" useFlexGap>
          <Chip
            size="small"
            variant="outlined"
            label={kachel.anzahlFaelle === 1 ? '1 Fall' : `${kachel.anzahlFaelle} Fälle`}
            sx={{ borderRadius: '4px', height: 24 }}
          />
          {/* Zusatz-Chips der Objekt-Zentrale (Besitzstatus, Eigentümer,
              Herkunftshinweis) — bleiben bei der Zusammenführung erhalten. */}
          {(kachel.zusatzChips ?? []).map((z, i) => (
            <Chip
              key={i}
              size="small"
              variant="outlined"
              color={z.farbe || undefined}
              icon={z.icon ? <Icon icon={z.icon} width={14} /> : undefined}
              label={z.label}
              sx={{ borderRadius: '4px', height: 24 }}
            />
          ))}
          {/* Martins Dauerregel: „pro Kunde immer nur ein Fall pro Objekt". */}
          {kachel.mehrfachWarnung ? (
            <Tooltip title="Pro Kunde sollte nur ein Fall je Objekt geführt werden — hier liegen mehrere Vorgänge am selben Objekt.">
              <Chip
                size="small"
                icon={<Icon icon="tabler:alert-triangle" width={14} />}
                label={`${kachel.anzahlFaelle} Fälle`}
                sx={{
                  borderRadius: '4px',
                  height: 24,
                  bgcolor: 'var(--ef-ton-orange)',
                  color: '#b25e02',
                  border: '1px solid #ffcc80'
                }}
              />
            </Tooltip>
          ) : null}
          {kachel.stageText ? (
            <Chip
              size="small"
              variant="outlined"
              label={kachel.stageText}
              sx={{ borderRadius: '4px', height: 24 }}
            />
          ) : null}
        </Stack>
      </Box>

      {/* ── Kennzahlen ── */}
      <Stack direction="row" gap={4} sx={{ padding: '10px 14px' }} flexWrap="wrap" useFlexGap>
        <Kennzahl label="Kaufpreis" wert={euro(kachel.kaufpreis)} />
        <Kennzahl label="Wohnfläche" wert={flaeche(kachel.wohnflaeche)} />
        <Kennzahl label="Grundstück" wert={flaeche(kachel.grundstueck)} />
        <Kennzahl label="Angelegt" wert={datum(kachel.createdAt)} />
      </Stack>

      {/* ── EasyImmo-Verknüpfung ── */}
      <Box sx={{ padding: '0 14px 12px 14px' }}>
        {immo ? (
          <Stack direction="row" gap={2} alignItems="center">
            {immoBild ? (
              /* Remote-Host unbekannt (S3/Portalbilder) → kein next/image;
                 gleiches Vorgehen wie moduleNativ/easyimmo/Expose.jsx Z. 152. */
              <img
                src={immoBild}
                alt="Objektbild"
                style={{
                  width: 64,
                  height: 48,
                  objectFit: 'cover',
                  borderRadius: 4,
                  background: 'var(--ef-ton-blau)'
                }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <Box
                sx={{
                  width: 64,
                  height: 48,
                  borderRadius: '4px',
                  bgcolor: 'var(--ef-ton-blau)',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <Icon icon="tabler:home" width={20} color="#7d99b3" />
              </Box>
            )}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography as="p" sx={{ fontSize: '13.5px', fontWeight: 600 }}>
                {immo.objekttitel || immoAdressZeile(immoAdresse(immo)) || 'EasyImmo-Objekt'}
              </Typography>
              <Stack
                direction="row"
                gap={1}
                mt={0.5}
                alignItems="center"
                flexWrap="wrap"
                useFlexGap
              >
                <Chip
                  size="small"
                  label={gesetzt ? 'EasyImmo verknüpft' : 'Vorschlag aus Adressabgleich'}
                  sx={{
                    borderRadius: '4px',
                    height: 22,
                    fontSize: '11px',
                    bgcolor: gesetzt ? '#e6f4ea' : '#e8f3fa',
                    color: gesetzt ? '#1e6b34' : 'primary.dark'
                  }}
                />
                {immo.immoNr ? (
                  <Typography as="span" sx={{ fontSize: '11.5px', color: 'text.secondary' }}>
                    {immo.immoNr}
                  </Typography>
                ) : null}
              </Stack>
            </Box>
            {vorschlag ? (
              <Button
                size="small"
                variant="contained"
                disabled={arbeitet}
                onClick={() =>
                  aufVerknuepfen?.({
                    kachel,
                    immoObjektId: immoId,
                    quelle: 'auto-bestaetigt'
                  })
                }
              >
                Übernehmen
              </Button>
            ) : (
              <Button
                size="small"
                color="inherit"
                disabled={arbeitet}
                onClick={() => aufLoesen?.({ kachel })}
              >
                Lösen
              </Button>
            )}
          </Stack>
        ) : immoObjekte.length === 0 ? (
          /* Keine EasyImmo-Objekte lesbar (leerer Bestand ODER kein
             easyhypo-Mandant hinter dem Suite-Konto → immoObjekteLaden()
             liefert bewusst []). Kein leeres Select anbieten. */
          <Stack direction="row" gap={1} alignItems="center">
            <Icon icon="tabler:link-off" width={16} color="#7d99b3" />
            <Typography as="p" sx={{ fontSize: '12.5px', color: 'text.secondary' }}>
              Keine EasyImmo-Objekte verfügbar — Exposé nutzt die Projekt- und Falldaten.
            </Typography>
          </Stack>
        ) : (
          <Stack direction="row" gap={1.5} alignItems="center">
            <CsSelect
              displayEmpty
              size="small"
              value={auswahl}
              onChange={(e) => setAuswahl(e.target.value)}
              sx={{ flex: 1, minWidth: 0 }}
              renderValue={(v) => {
                if (!v) {
                  return (
                    <Typography as="span" sx={{ fontSize: '13px', color: 'text.secondary' }}>
                      {kachel.immoKandidaten?.length
                        ? `${kachel.immoKandidaten.length} mögliche EasyImmo-Objekte — bitte wählen`
                        : 'EasyImmo-Objekt verknüpfen …'}
                    </Typography>
                  );
                }
                const o = immoObjekte.find((x) => String(x._id ?? x.id) === String(v));

                return o?.objekttitel || immoAdressZeile(immoAdresse(o || {})) || v;
              }}
            >
              {(kachel.immoKandidaten?.length ? kachel.immoKandidaten : immoObjekte).map((o) => {
                const id = String(o._id ?? o.id ?? '');

                return (
                  <MenuItem key={id} value={id}>
                    <Box>
                      <Typography as="p" sx={{ fontSize: '13.5px' }}>
                        {o.objekttitel || immoAdressZeile(immoAdresse(o)) || id}
                      </Typography>
                      <Typography as="p" sx={{ fontSize: '11.5px', color: 'text.secondary' }}>
                        {[o.immoNr, immoAdressZeile(immoAdresse(o))].filter(Boolean).join(' · ')}
                      </Typography>
                    </Box>
                  </MenuItem>
                );
              })}
            </CsSelect>
            <Button
              size="small"
              variant="outlined"
              disabled={!auswahl || arbeitet}
              onClick={() => aufVerknuepfen?.({ kachel, immoObjektId: auswahl, quelle: 'manuell' })}
            >
              Verknüpfen
            </Button>
          </Stack>
        )}
      </Box>

      <Box sx={{ flex: 1 }} />
      <Divider />

      {/* ── Aktionen ── */}
      <Stack direction="row" gap={1} sx={{ padding: '8px 10px' }} alignItems="center">
        <Button
          size="small"
          onClick={() => setOffen((v) => !v)}
          startIcon={<Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />}
          sx={{ textTransform: 'none' }}
        >
          {offen ? 'Fälle ausblenden' : `Fälle anzeigen (${kachel.anzahlFaelle})`}
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button
          size="small"
          variant="contained"
          disabled={arbeitet}
          startIcon={
            arbeitet ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon icon="tabler:file-text" width={16} />
            )
          }
          onClick={() => aufExpose?.(kachel)}
          sx={{ textTransform: 'none' }}
        >
          Exposé erzeugen
        </Button>
      </Stack>

      {/* ── Aufgeklappt: alle mit dem Projekt verbundenen Cases ── */}
      <Collapse in={offen} unmountOnExit>
        <Box sx={{ borderTop: '1px solid #eee', bgcolor: 'var(--ef-ton-blau)' }}>
          {kachel.faelle.length === 0 ? (
            <Typography
              as="p"
              sx={{
                padding: '14px',
                fontSize: '13px',
                color: 'text.secondary',
                textAlign: 'center'
              }}
            >
              Zu diesem Projekt ist noch kein Vorgang angelegt.
            </Typography>
          ) : (
            kachel.faelle.map((f, i) => (
              <FallZeile key={f.id || i} fall={f} letzte={i === kachel.faelle.length - 1} />
            ))
          )}
        </Box>
      </Collapse>
    </Card>
  );
}
