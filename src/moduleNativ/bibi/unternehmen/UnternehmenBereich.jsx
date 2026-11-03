// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Unternehmen — Wissensdatenbank der Unternehmen (easyRegister-Bestand):
// Suchfeld + blätterbare Liste, Klick öffnet das grafische Firmenprofil
// (openregister-Vorbild, FirmenProfil.jsx). Datenzugriff ausschließlich über
// moduleNativ/easyregister/datenquelle (Suite-Bearer, Positivlisten-Route).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { holeFirmenListe, holeFirmenProfil } from '@/moduleNativ/easyregister/datenquelle';
import FirmenProfil from './FirmenProfil';

const FARBE = { primaer: '#0177b3', rahmen: '#e2e6ec', textLeise: '#5a6a7a' };
const SEITE = 25;

const STATUS_PUNKT = {
  aktiv: '#16a34a',
  geloescht: '#dc2626',
  liquidation: '#ca8a04',
  unbekannt: '#94a3b8'
};

export default function UnternehmenBereich() {
  const [suche, setSuche] = useState('');
  const [liste, setListe] = useState([]);
  const [gesamt, setGesamt] = useState(0);
  const [seite, setSeite] = useState(0);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState('');
  const [profil, setProfil] = useState(null);
  const [profilLaedt, setProfilLaedt] = useState(false);
  const debounce = useRef();

  const laden = useCallback(async (q, s) => {
    setLaedt(true);
    setFehler('');
    try {
      const d = await holeFirmenListe({ q, limit: SEITE, skip: s * SEITE });
      setListe(d?.eintraege || []);
      setGesamt(d?.gesamt || 0);
    } catch (e) {
      setFehler(e.message || 'Firmenliste nicht erreichbar');
      setListe([]);
    } finally {
      setLaedt(false);
    }
  }, []);

  useEffect(() => {
    laden('', 0);

    return () => clearTimeout(debounce.current);
  }, [laden]);

  function tippen(v) {
    setSuche(v);
    setSeite(0);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => laden(v.trim(), 0), 320);
  }

  function blaettern(richtung) {
    const neu = Math.max(0, seite + richtung);
    setSeite(neu);
    laden(suche.trim(), neu);
  }

  async function oeffnen(companyId) {
    setProfilLaedt(true);
    setFehler('');
    try {
      const p = await holeFirmenProfil(companyId);
      if (p?.gefunden) setProfil(p);
      else setFehler(p?.hinweis || 'Firma nicht gefunden');
    } catch (e) {
      setFehler(e.message || 'Profil nicht erreichbar');
    } finally {
      setProfilLaedt(false);
    }
  }

  /* ── Profil-Ansicht ────────────────────────────────────────────────────── */
  if (profil) {
    return (
      <Box>
        <Button
          size="small"
          onClick={() => setProfil(null)}
          startIcon={<Icon icon="tabler:arrow-left" width={16} />}
          sx={{ textTransform: 'none', fontWeight: 600, mb: 1.5 }}
        >
          Zurück zur Unternehmensliste
        </Button>
        <FirmenProfil profil={profil} />
      </Box>
    );
  }

  /* ── Listen-Ansicht ────────────────────────────────────────────────────── */
  return (
    <Box>
      <Paper variant="outlined" sx={{ borderColor: FARBE.rahmen, borderRadius: 2, p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Unternehmen suchen (Name)…"
            value={suche}
            onChange={(e) => tippen(e.target.value)}
            sx={{ minWidth: 320 }}
            InputProps={{
              startAdornment: (
                <Icon
                  icon="tabler:search"
                  width={17}
                  style={{ marginRight: 8, color: 'var(--ef-text-sehr-leise)' }}
                />
              )
            }}
          />
          {laedt || profilLaedt ? <CircularProgress size={18} /> : null}
          <Box sx={{ flex: 1 }} />
          <Typography sx={{ fontSize: 14, color: FARBE.textLeise }}>
            {gesamt.toLocaleString('de-DE')} Unternehmen in der Wissensdatenbank
          </Typography>
        </Box>
      </Paper>

      {fehler ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setFehler('')}>
          {fehler}
        </Alert>
      ) : null}

      <Paper
        variant="outlined"
        sx={{ borderColor: FARBE.rahmen, borderRadius: 2, overflow: 'hidden' }}
      >
        <Table size="small">
          <TableHead>
            <TableRow sx={{ '& th': { fontWeight: 700, background: 'var(--ef-ton-blau)' } }}>
              <TableCell>Unternehmen</TableCell>
              <TableCell>Rechtsform</TableCell>
              <TableCell>Ort / Registergericht</TableCell>
              <TableCell>Register</TableCell>
              <TableCell>Quellen</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {liste.map((f) => (
              <TableRow
                key={f.companyId}
                hover
                onClick={() => oeffnen(f.companyId)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell sx={{ fontWeight: 600 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: STATUS_PUNKT[f.status] || STATUS_PUNKT.unbekannt,
                        flexShrink: 0
                      }}
                    />
                    {f.name}
                  </Box>
                </TableCell>
                <TableCell>{f.rechtsform || '—'}</TableCell>
                <TableCell>{f.ort || f.registerGericht || '—'}</TableCell>
                <TableCell sx={{ fontFamily: 'inherit', fontSize: 13.5 }}>
                  {f.hrNummer || '—'}
                </TableCell>
                <TableCell>
                  {(f.quellen || []).map((q) => (
                    <Chip
                      key={q}
                      size="small"
                      label={q}
                      sx={{ mr: 0.5, fontSize: 12, height: 24 }}
                    />
                  ))}
                </TableCell>
              </TableRow>
            ))}
            {!liste.length && !laedt ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography
                    sx={{ fontSize: 14, color: FARBE.textLeise, py: 2, textAlign: 'center' }}
                  >
                    Keine Unternehmen gefunden.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Paper>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          mt: 1.5,
          justifyContent: 'flex-end'
        }}
      >
        <Typography sx={{ fontSize: 13.5, color: FARBE.textLeise }}>
          Seite {seite + 1} von {Math.max(1, Math.ceil(gesamt / SEITE))}
        </Typography>
        <Button
          size="small"
          disabled={seite === 0 || laedt}
          onClick={() => blaettern(-1)}
          sx={{ textTransform: 'none' }}
        >
          Zurück
        </Button>
        <Button
          size="small"
          disabled={(seite + 1) * SEITE >= gesamt || laedt}
          onClick={() => blaettern(1)}
          sx={{ textTransform: 'none' }}
        >
          Weiter
        </Button>
      </Box>
    </Box>
  );
}
