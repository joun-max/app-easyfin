// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — die drei bestandsweiten Ansichten neben der Kartei.
//
//   Galerie      ← GalerieTab()  (bibi-modul.html Z. 9162)
//   MasterTabelle← MasterTable() (Z. 8614)  inkl. CSV-Export
//   Pipeline     ← Pipeline()    (Z. 8704)  Kanban über BEZ_STATUS_ORDER
//
// Sie arbeiten alle auf DERSELBEN Bankenliste wie die Kartei und brauchen
// keinen eigenen Datenzugriff — deshalb bekommen sie die Liste als Prop und
// melden die Auswahl nach oben zurück (Klick öffnet den Anbieter in der Kartei).
//
// Abweichung von der Original-Master-Tabelle, bewusst: deren Typ-Select kannte
// nur 6 Werte (alle/banken/versicherungen/bausparkassen/investment/sonstige) und
// verbarg damit Energie, Leasing, Förderinstitute, Gewerbe und Immobilien
// komplett. Hier wird dieselbe PROVIDER_GROUPS-Liste wie überall verwendet, weil
// der eingeschränkte Select im Original erkennbar ein Ausbaurest war.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { Pille } from './bausteine';
import {
  BEZ_STATUS,
  BEZ_STATUS_DEFAULT,
  BEZ_STATUS_ORDER,
  FARBEN,
  PRIO_CFG,
  PROVIDER_GROUPS,
  anzeige
} from './konstanten';
import { TEXTE } from './texte';
import { logoUrl } from './datenquelle';

/* ── Galerie ──────────────────────────────────────────────────────────────── */

function Kachel({ bank, onOeffnen }) {
  const [fehlt, setFehlt] = React.useState(false);

  return (
    <Paper
      variant="outlined"
      onClick={() => onOeffnen(bank.id)}
      sx={{
        p: 1.25,
        borderColor: FARBEN.rahmen,
        cursor: 'pointer',
        textAlign: 'center',
        '&:hover': { borderColor: FARBEN.primaer }
      }}
    >
      <Box
        sx={{
          height: 54,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 0.75
        }}
      >
        {fehlt ? (
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 1.5,
              bgcolor: bank.farbe,
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '.8rem',
              fontWeight: 700
            }}
          >
            {(bank.name || '?').slice(0, 2).toUpperCase()}
          </Box>
        ) : (
          <Box
            component="img"
            src={bank.logoUrl || logoUrl({ bankId: bank.id })}
            alt=""
            loading="lazy"
            onError={() => setFehlt(true)}
            sx={{ maxWidth: '100%', maxHeight: 54, objectFit: 'contain' }}
          />
        )}
      </Box>
      <Typography
        sx={{
          fontSize: '.68rem',
          color: FARBEN.textLeise,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}
      >
        {bank.name}
      </Typography>
    </Paper>
  );
}

export function Galerie({ banken, onOeffnen }) {
  const [suche, setSuche] = React.useState('');
  const [gruppe, setGruppe] = React.useState('alle');

  const gefiltert = banken.filter(
    (b) =>
      (!suche || b.name.toLowerCase().includes(suche.toLowerCase())) &&
      (gruppe === 'alle' || b.gruppe === gruppe)
  );

  return (
    <Box sx={{ p: 2 }}>
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        mb={1.75}
        flexWrap="wrap"
        useFlexGap
      >
        <TextField
          size="small"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="Gesellschaft suchen…"
          sx={{ minWidth: 220 }}
        />
        <TextField
          select
          size="small"
          value={gruppe}
          onChange={(e) => setGruppe(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          {PROVIDER_GROUPS.map((g) => (
            <MenuItem key={g.key} value={g.key}>
              {g.label}
            </MenuItem>
          ))}
        </TextField>
        <Typography sx={{ fontSize: '.73rem', color: FARBEN.textSehrLeise }}>
          {gefiltert.length} Gesellschaften
        </Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))',
          gap: 1.25
        }}
      >
        {gefiltert.map((b) => (
          <Kachel key={b.id} bank={b} onOeffnen={onOeffnen} />
        ))}
      </Box>
    </Box>
  );
}

/* ── Master-Tabelle ───────────────────────────────────────────────────────── */

/** Spalten des CSV-Exports und der Tabelle (Reihenfolge wie im Original). */
const SPALTEN = [
  ['name', 'Partner'],
  ['kategorie', 'Typ'],
  ['gruppe', 'Gruppe'],
  ['status', 'Status'],
  ['bezStatus', 'Beziehungsstatus'],
  ['prioritaet', 'Priorität'],
  ['sla', 'SLA'],
  ['anbindung', 'Anbindung'],
  ['anzahlProdukte', 'Produkte'],
  ['anzahlKontakte', 'Kontakte'],
  ['anzahlDokumente', 'Dokumente'],
  ['anzahlNotizen', 'Notizen'],
  ['letzterKontakt', 'Letzter Kontakt'],
  ['naechsterSchritt', 'Nächster Schritt'],
  ['verantwortlich', 'Verantwortlich'],
  ['domain', 'Domain'],
  ['auszahlungDarlehen', 'Auszahlung Darlehen'],
  ['auszahlungProvision', 'Auszahlung Provision'],
  ['bibiKategorie', 'Katalog-Kategorie'],
  ['id', 'Kennung']
];

/** CSV-Feld: Anführungszeichen verdoppeln, immer quoten (Semikolon-Trennung). */
function csvFeld(v) {
  return `"${anzeige(v).replace(/"/g, '""')}"`;
}

export function MasterTabelle({ banken, onOeffnen }) {
  const [suche, setSuche] = React.useState('');
  const [gruppe, setGruppe] = React.useState('alle');
  const [status, setStatus] = React.useState('alle');

  const gefiltert = banken.filter((b) => {
    const q = suche.trim().toLowerCase();
    const passtSuche =
      !q ||
      b.name.toLowerCase().includes(q) ||
      (b.kategorie || '').toLowerCase().includes(q) ||
      (b.verantwortlich || '').toLowerCase().includes(q);

    return (
      passtSuche &&
      (gruppe === 'alle' || b.gruppe === gruppe) &&
      (status === 'alle' || (b.bezStatus || 'kein_kontakt') === status)
    );
  });

  const exportieren = () => {
    const kopf = SPALTEN.map(([, l]) => csvFeld(l)).join(';');
    const zeilen = gefiltert.map((b) => SPALTEN.map(([k]) => csvFeld(b[k])).join(';'));
    // BOM voranstellen, damit Excel UTF-8 erkennt (wie im Original).
    const blob = new Blob([`﻿${[kopf, ...zeilen].join('\n')}`], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bibi_Master_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        mb={1.75}
        flexWrap="wrap"
        useFlexGap
      >
        <TextField
          size="small"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="🔍 Partner / Typ / Kontakt suchen…"
          sx={{ minWidth: 260 }}
        />
        <TextField
          select
          size="small"
          value={gruppe}
          onChange={(e) => setGruppe(e.target.value)}
          sx={{ minWidth: 190 }}
        >
          {PROVIDER_GROUPS.map((g) => (
            <MenuItem key={g.key} value={g.key}>
              {g.key === 'alle' ? 'Alle Typen' : g.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="alle">Alle Status</MenuItem>
          {Object.keys(BEZ_STATUS).map((k) => (
            <MenuItem key={k} value={k}>
              {BEZ_STATUS[k].label}
            </MenuItem>
          ))}
        </TextField>
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon icon="tabler:download" width={15} />}
          sx={{ textTransform: 'none', color: FARBEN.primaer, borderColor: FARBEN.primaer }}
          onClick={exportieren}
        >
          CSV-Export
        </Button>
        <Typography sx={{ fontSize: '.73rem', color: FARBEN.textSehrLeise }}>
          {gefiltert.length} Partner
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ borderColor: FARBEN.rahmen, overflowX: 'auto' }}>
        <Table size="small" sx={{ minWidth: 1400 }}>
          <TableHead>
            <TableRow>
              {SPALTEN.map(([k, l]) => (
                <TableCell
                  key={k}
                  sx={{ fontSize: '.68rem', fontWeight: 700, color: FARBEN.textLeise }}
                >
                  {l}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {gefiltert.map((b) => (
              <TableRow key={b.id} hover sx={{ cursor: 'pointer' }} onClick={() => onOeffnen(b.id)}>
                {SPALTEN.map(([k]) => (
                  <TableCell key={k} sx={{ fontSize: '.7rem', whiteSpace: 'nowrap' }}>
                    {k === 'bezStatus'
                      ? (BEZ_STATUS[b.bezStatus] || BEZ_STATUS_DEFAULT).label
                      : anzeige(b[k])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}

/* ── Pipeline ─────────────────────────────────────────────────────────────── */

export function Pipeline({ banken, onOeffnen }) {
  // Nur Partner mit gesetztem Beziehungsstatus ≠ 'kein_kontakt' (Original).
  const relevant = banken.filter((b) => b.bezStatus && b.bezStatus !== 'kein_kontakt');

  if (relevant.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', color: FARBEN.textSehrLeise }}>
        <Typography sx={{ fontSize: '.8rem' }}>{TEXTE.pipelineLeer}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2, display: 'flex', gap: 1.5, overflowX: 'auto', alignItems: 'flex-start' }}>
      {BEZ_STATUS_ORDER.map((schluessel) => {
        const sc = BEZ_STATUS[schluessel];
        const karten = relevant.filter((b) => b.bezStatus === schluessel);

        return (
          <Box key={schluessel} sx={{ minWidth: 240, flex: '0 0 240px' }}>
            <Stack direction="row" alignItems="center" spacing={0.75} mb={1}>
              <Pille label={sc.label} bg={sc.bg} fg={sc.fg} />
              <Typography sx={{ fontSize: '.68rem', color: FARBEN.textSehrLeise }}>
                {karten.length}
              </Typography>
            </Stack>
            <Stack spacing={1}>
              {karten.map((b) => {
                const pc = PRIO_CFG[b.prioritaet];

                return (
                  <Paper
                    key={b.id}
                    variant="outlined"
                    onClick={() => onOeffnen(b.id)}
                    sx={{ p: 1.25, borderColor: FARBEN.rahmen, cursor: 'pointer' }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                      <Box
                        component="img"
                        src={b.logoUrl || logoUrl({ bankId: b.id })}
                        alt=""
                        loading="lazy"
                        sx={{ width: 22, height: 22, objectFit: 'contain', borderRadius: 0.75 }}
                      />
                      <Typography
                        sx={{
                          fontSize: '.74rem',
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {b.name}
                      </Typography>
                      {pc ? (
                        <Pille label={pc.label} bg={pc.bg} fg={pc.fg} sx={{ ml: 'auto' }} />
                      ) : null}
                    </Stack>
                    <Typography sx={{ fontSize: '.66rem', color: FARBEN.textSehrLeise }}>
                      {b.kategorie}
                    </Typography>
                    {b.naechsterSchritt ? (
                      <Typography sx={{ fontSize: '.68rem', color: FARBEN.textLeise, mt: 0.4 }}>
                        → {b.naechsterSchritt}
                      </Typography>
                    ) : null}
                  </Paper>
                );
              })}
            </Stack>
          </Box>
        );
      })}
    </Box>
  );
}
