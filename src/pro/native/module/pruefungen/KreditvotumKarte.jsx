// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum — KARTE mit Angebotsauswahl (SeitenPanel + Prüfungen-Reiter).
//
// Martin 01.10.2026: „im Kreditvotumfeld muss nach dem jeweiligen Vorschlag
// gefragt werden, für den das Kreditvotum erzeugt werden soll". Deshalb steht
// die Angebotsauswahl VOR dem Knopf; ohne Auswahl gibt es kein Votum. Jedes
// Angebot bekommt sein eigenes Votum (proAnalyse.kreditvoten), die Chips
// darunter springen zwischen den bereits erzeugten Voten.
//
// Rein darstellend — Zustand und Abruf liefert useKreditvotum.js.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import ErrorBoundary from '@/services/ErrorBoundary';

import { KlappKopf, useEinklappen } from '../../SeitenModul';

import { FARBEN } from './rechtstexte';
import { OHNE_ANGEBOT } from './useKreditvotum';
import VotumErgebnis from './VotumErgebnis';

const AMPEL_FARBE = { GRUEN: FARBEN.gruenD, GELB: FARBEN.gelb, ROT: FARBEN.rot };
const AMPEL_BG = { GRUEN: FARBEN.gruenBg, GELB: FARBEN.gelbBg, ROT: FARBEN.rotBg };

const MACHBARKEIT_KURZ = {
  MACHBAR: 'machbar',
  MACHBAR_UNTER_VORBEHALT: 'Vorbehalt',
  NICHT_MACHBAR: 'nicht machbar'
};

/**
 * @param {object} p
 * @param {Array}  p.auswahl      angeboteZurAuswahl()
 * @param {string} p.gewaehlt     Schlüssel des gewählten Angebots
 * @param {(k:string)=>void} p.setGewaehlt
 * @param {object|null} p.votum   Votum zum gewählten Angebot
 * @param {Array}  p.voten        alle Voten des Falls
 * @param {boolean} p.laedt
 * @param {string|null} p.fehler
 * @param {()=>void} p.onErstellen  Klick auf „KI-Votum generieren"
 * @param {boolean} [p.kompakt]   rechte Spalte: schmale Darstellung
 * @param {boolean} [p.einklappbar] Kopf klappt den Inhalt weg (rechte Spalte)
 * @param {string}  [p.fallId]
 * @param {object}  [p.vorgang]   sammleVorgangsDaten() (Antragstellerzeilen)
 * @param {Array}   [p.anmerkungen]
 * @param {number}  [p.datenbasisPct]
 */
export default function KreditvotumKarte({
  auswahl = [],
  gewaehlt = '',
  setGewaehlt,
  votum,
  voten = [],
  laedt = false,
  fehler = null,
  onErstellen,
  kompakt = false,
  einklappbar = false,
  fallId,
  vorgang,
  anmerkungen = [],
  datenbasisPct
}) {
  const keineAngebote = auswahl.length === 0;
  const schluesselVon = (v) => v?.angebot?.schluessel ?? OHNE_ANGEBOT;
  const klappe = useEinklappen('kreditvotum');
  const zu = einklappbar && klappe.zu;

  const kopfChips = (
    <>
      {datenbasisPct !== undefined && (
        <Chip
          size="small"
          label={`Datenbasis ${datenbasisPct} %`}
          sx={{ fontSize: 12.5, color: datenbasisPct >= 80 ? FARBEN.gruenD : FARBEN.gelb }}
        />
      )}
      {voten.length > 0 && (
        <Chip size="small" label={`${voten.length} Votum/Voten`} sx={{ fontSize: 12.5 }} />
      )}
    </>
  );

  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={`1px solid ${FARBEN.border}`}
      borderRadius={1}
      p={kompakt ? 1.5 : 2}
      mb={kompakt ? 2 : 0}
      mt={kompakt ? 0 : 2}>
      {einklappbar ? (
        <KlappKopf
          titel="⚖ Kreditvotum"
          rechts={kopfChips}
          zu={zu}
          umschalten={klappe.umschalten}
        />
      ) : (
        <Stack direction="row" alignItems="center" gap={1} mb={1.25} flexWrap="wrap">
          <Typography fontSize={14} fontWeight={700}>
            ⚖ Kreditvotum
          </Typography>
          {kopfChips}
        </Stack>
      )}

      <Collapse in={!zu}>
        {/* Angebotsauswahl — Pflicht vor dem Votum */}
        <TextField
          select
          size="small"
          fullWidth
          label="Votum für welches Angebot?"
          value={gewaehlt}
          onChange={(e) => setGewaehlt?.(e.target.value)}
          helperText={
            keineAngebote
              ? 'Noch keine Angebote ermittelt oder gemerkt — ein bankneutrales Votum ist möglich.'
              : 'Angebote aus Merkliste und Europace-Ermittlung; je Angebot ein eigenes Votum.'
          }
          sx={{ mb: 1.25 }}>
          {!gewaehlt && (
            <MenuItem value="" disabled>
              Bitte Angebot wählen …
            </MenuItem>
          )}
          {auswahl.map((a) => {
            const vorhanden = voten.find((v) => schluesselVon(v) === a.schluessel);

            return (
              <MenuItem key={a.schluessel} value={a.schluessel}>
                <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
                  <span>{a.label}</span>
                  {a.gemerkt && (
                    <Chip size="small" label="gemerkt" sx={{ fontSize: 12, height: 24 }} />
                  )}
                  {a.machbarkeit && (
                    <Chip
                      size="small"
                      label={`EP2: ${MACHBARKEIT_KURZ[a.machbarkeit] ?? a.machbarkeit}`}
                      sx={{
                        fontSize: 12,
                        height: 24,
                        color:
                          a.machbarkeit === 'MACHBAR'
                            ? FARBEN.gruenD
                            : a.machbarkeit === 'NICHT_MACHBAR'
                              ? FARBEN.rot
                              : FARBEN.gelb
                      }}
                    />
                  )}
                  {vorhanden?.ampel && (
                    <Chip
                      size="small"
                      label={`Votum ${vorhanden.ampel} · ${vorhanden.score ?? '–'}`}
                      sx={{
                        fontSize: 12,
                        height: 24,
                        bgcolor: AMPEL_BG[vorhanden.ampel],
                        color: AMPEL_FARBE[vorhanden.ampel]
                      }}
                    />
                  )}
                </Stack>
              </MenuItem>
            );
          })}
          <MenuItem value={OHNE_ANGEBOT}>Ohne konkretes Angebot (bankneutrales Votum)</MenuItem>
        </TextField>

        <Stack direction="row" alignItems="center" gap={1} mb={1} flexWrap="wrap">
          <Button
            size="small"
            variant="contained"
            disabled={laedt || !gewaehlt}
            onClick={onErstellen}
            startIcon={
              laedt ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <Icon icon="tabler:sparkles" />
              )
            }
            sx={{ textTransform: 'none' }}>
            {votum ? 'Votum neu erstellen' : 'KI-Votum generieren'}
          </Button>
          {laedt && (
            <Typography fontSize={12.5} color={FARBEN.g600}>
              Falldaten, Bankannahmebedingungen und Europace-Angebot werden geprüft …
            </Typography>
          )}
        </Stack>

        {/* Bereits erzeugte Voten — Sprung je Angebot */}
        {voten.length > 1 && (
          <Stack direction="row" gap={0.5} flexWrap="wrap" mb={1}>
            {voten.map((v) => {
              const k = schluesselVon(v);

              return (
                <Chip
                  key={k}
                  size="small"
                  clickable
                  onClick={() => setGewaehlt?.(k)}
                  label={`${v.angebot?.label ?? 'bankneutral'} · ${v.ampel ?? '–'}`}
                  sx={{
                    fontSize: 12,
                    height: 24,
                    bgcolor: AMPEL_BG[v.ampel] ?? 'var(--ef-karte)',
                    color: AMPEL_FARBE[v.ampel] ?? FARBEN.g700,
                    border: `1px solid ${k === gewaehlt ? (AMPEL_FARBE[v.ampel] ?? FARBEN.g500) : FARBEN.border}`
                  }}
                />
              );
            })}
          </Stack>
        )}

        {fehler && (
          <Alert severity="error" sx={{ fontSize: 13.5, mb: 1 }}>
            {fehler}
          </Alert>
        )}

        {votum ? (
          <ErrorBoundary>
            <VotumErgebnis
              votum={votum}
              vorgang={vorgang}
              anmerkungen={anmerkungen}
              fallId={fallId}
              kompakt={kompakt}
            />
          </ErrorBoundary>
        ) : (
          !laedt && (
            <Typography fontSize={kompakt ? 11.5 : 12} color="text.secondary">
              {kompakt
                ? 'Angebot wählen und „KI-Votum generieren": Ersteinschätzung aus Bankannahmebedingungen, Europace-Angebot und Gesamtfall — wird am Fall gespeichert.'
                : 'Angebot wählen und „KI-Votum generieren" klicken: Das Votum prüft den Gesamtfall gegen die Annahmebedingungen der Bank (Bibi-Regeln, EP2-Finanzierungskriterien), die Europace-Machbarkeit des Angebots, Regulatorik, Stresszins-Haushaltsrechnung und die Prüfungen dieser Akte — vorher läuft der Pre-Check über 23 Prüfpunkte.'}
            </Typography>
          )
        )}
      </Collapse>
    </Box>
  );
}
