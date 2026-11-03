// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz / EasyMod — Dialog „Fall übernehmen".
//
// Auftrag Martin, 30.08.2026: „in easymod fehlt die übernahme der Fälle aus den
// anderen modulen, man kann nur neu anlegen" · „bei easybiz dasselbe".
//
// Der Dialog zeigt die Fälle ALLER Module des Mandanten (EasyBaufi, EasyKredit,
// EasyBiz, EasyMod — je nach Ziel ohne das eigene) und legt aus dem gewählten
// Fall einen neuen Vorgang im Zielmodul an: Kopf, Antragsteller und — bei
// EasyMod — Objekt und Aktenvorbelegung kommen mit (siehe
// fallUebernahme.server.js). Der Quellfall bleibt unverändert.
//
// Bewusst KEIN Mehrfachimport: die Übernahme ist ein Beratungsschritt, kein
// Massenlauf. Für Listen gibt es den fynbiz-Import (EasyBiz).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useRef, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { holeFremdVorgaenge, uebernimmFall } from './datenquelle';
import { FARBE } from './konstanten';
import { rel } from './rechnen';

const KLEIN = { size: 'small' };

/** Modulfilter der Kopfzeile — das Zielmodul selbst fällt raus. */
const MODULE = [
  { wert: '', label: 'Alle' },
  { wert: 'baufi', label: 'EasyBaufi' },
  { wert: 'kredit', label: 'EasyKredit' },
  { wert: 'biz', label: 'EasyBiz' },
  { wert: 'mod', label: 'EasyMod' }
];

const th = {
  fontWeight: 700,
  fontSize: 12,

  color: 'text.secondary',
  py: 1
};

const td = { fontSize: 14, py: 1 };

/** Farbton je Herkunftsmodul — dieselbe Zuordnung wie in der Suite-Navigation. */
const MODUL_TON = {
  baufi: FARBE.primaer,
  kredit: FARBE.lila,
  biz: FARBE.orange,
  mod: FARBE.gruen
};

/**
 * @param {object}   p
 * @param {boolean}  p.offen
 * @param {'biz'|'mod'} p.zielModul   Modul, in das übernommen wird
 * @param {string}   p.zielTitel      Anzeigename des Zielmoduls (EasyBiz/EasyMod)
 * @param {Function} p.onClose
 * @param {Function} p.onUebernommen  (caseId, ergebnis) => void — springt in die Akte
 */
export default function FallUebernahmeDialog({
  offen,
  zielModul = 'biz',
  zielTitel = 'EasyBiz',
  onClose,
  onUebernommen
}) {
  const [modul, setModul] = useState('');
  const [suche, setSuche] = useState('');
  const [q, setQ] = useState('');
  const [zeilen, setZeilen] = useState([]);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState('');
  const [laeuft, setLaeuft] = useState('');
  const debounce = useRef();

  const laden = useCallback(async () => {
    setLaedt(true);
    try {
      setZeilen(await holeFremdVorgaenge({ q, modul, zielModul, limit: 100 }));
      setFehler('');
    } catch (e) {
      setZeilen([]);
      setFehler(`Fälle konnten nicht geladen werden: ${e.message}`);
    } finally {
      setLaedt(false);
    }
  }, [q, modul, zielModul]);

  useEffect(() => {
    if (offen) laden();
  }, [offen, laden]);

  /* Dialog frisch öffnen: Filter zurück auf Anfang. */
  useEffect(() => {
    if (!offen) return;
    setFehler('');
    setLaeuft('');
  }, [offen]);

  useEffect(() => () => clearTimeout(debounce.current), []);

  function suchen(wert) {
    setSuche(wert);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => setQ(wert), 300);
  }

  async function uebernehmen(zeile) {
    setLaeuft(String(zeile._id));
    setFehler('');
    try {
      const ergebnis = await uebernimmFall({ quelleId: zeile._id, zielModul });
      onUebernommen?.(ergebnis.caseId, { ...ergebnis, quelle: zeile });
      onClose?.();
    } catch (e) {
      setFehler(`Übernahme fehlgeschlagen: ${e.message}`);
    } finally {
      setLaeuft('');
    }
  }

  // Das Zielmodul ist keine Quelle für sich selbst.
  const modulFilter = MODULE.filter((m) => m.wert !== zielModul);

  return (
    <Dialog open={!!offen} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ fontSize: 16, fontWeight: 800, pb: 1 }}>
        {`Fall nach ${zielTitel} übernehmen`}
        <Typography sx={{ fontSize: 13.5, color: 'text.secondary', fontWeight: 400, mt: 0.5 }}>
          Aus dem gewählten Vorgang entsteht ein NEUER {zielTitel}-Vorgang mit Antragstellern
          {zielModul === 'mod' ? ', Objektdaten' : ''} und Herkunftsvermerk. Der Quellvorgang bleibt
          unverändert.
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          flexWrap="wrap"
          sx={{ p: 1.5, borderBottom: 1, borderColor: 'divider' }}
        >
          <Stack direction="row" gap={0.75} flexWrap="wrap">
            {modulFilter.map((m) => (
              <Box
                key={m.wert || 'alle'}
                component="button"
                type="button"
                onClick={() => setModul(m.wert)}
                sx={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  px: 1.4,
                  py: 0.7,
                  borderRadius: '5px',
                  cursor: 'pointer',
                  border: 1,
                  borderColor: modul === m.wert ? FARBE.primaer : 'divider',
                  bgcolor: modul === m.wert ? FARBE.primaer : 'transparent',
                  color: modul === m.wert ? '#fff' : 'text.secondary'
                }}
              >
                {m.label}
              </Box>
            ))}
          </Stack>
          <TextField
            {...KLEIN}
            value={suche}
            onChange={(e) => suchen(e.target.value)}
            placeholder="Suche: Vorgangsnr., Name, Adresse, Betreuer …"
            sx={{ flex: 1, minWidth: 220 }}
          />
          {laedt ? <CircularProgress size={18} /> : null}
        </Stack>

        {fehler ? (
          <Alert severity="error" sx={{ m: 1.5, fontSize: 14 }}>
            {fehler}
          </Alert>
        ) : null}

        <Box sx={{ maxHeight: '58vh', overflow: 'auto' }}>
          <Table size="small" stickyHeader sx={{ minWidth: 880 }}>
            <TableHead>
              <TableRow>
                {['Vorgang', 'Name / Antragsteller', 'Herkunft', 'Zweck', 'Adresse', 'Zuletzt', ''].map(
                  (h, i) => (
                    <TableCell key={i} sx={th}>
                      {h}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {zeilen.map((z) => (
                <TableRow key={String(z._id)} hover>
                  <TableCell sx={{ ...td, fontWeight: 700, color: FARBE.primaer }}>
                    {z.vorgangsnummer || '—'}
                  </TableCell>
                  <TableCell sx={{ ...td, fontWeight: 600 }}>
                    {z.anzeigeName || z.name || '—'}
                    {z.bereitsUebernommen ? (
                      <Typography sx={{ fontSize: 12, color: FARBE.gelb, fontWeight: 700 }}>
                        {`schon in ${zielTitel}`}
                      </Typography>
                    ) : null}
                  </TableCell>
                  <TableCell sx={td}>
                    <Chip
                      size="small"
                      label={z.modulLabel || z.modul}
                      sx={{
                        height: 20,
                        borderRadius: '4px',
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#fff',
                        bgcolor: MODUL_TON[z.modul] || FARBE.primaer
                      }}
                    />
                  </TableCell>
                  <TableCell sx={td}>{z.zweck || '—'}</TableCell>
                  <TableCell sx={td}>{z.adresse || '—'}</TableCell>
                  <TableCell sx={td}>{rel(z.updatedAt)}</TableCell>
                  <TableCell sx={{ ...td, textAlign: 'right' }}>
                    <Button
                      size="small"
                      variant={z.bereitsUebernommen ? 'outlined' : 'contained'}
                      disabled={Boolean(laeuft)}
                      onClick={() => uebernehmen(z)}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 700,
                        fontSize: 13.5,
                        borderRadius: '5px',
                        whiteSpace: 'nowrap',
                        ...(z.bereitsUebernommen
                          ? { color: FARBE.primaer, borderColor: FARBE.primaer }
                          : {
                              background: FARBE.primaer,
                              '&:hover': { background: FARBE.dunkel }
                            })
                      }}
                    >
                      {laeuft === String(z._id)
                        ? 'übernimmt …'
                        : z.bereitsUebernommen
                          ? 'öffnen'
                          : 'übernehmen'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!zeilen.length && !laedt ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ ...td, textAlign: 'center', py: 4, color: 'text.secondary' }}>
                    {q || modul
                      ? 'Keine Fälle zu diesem Filter.'
                      : 'Keine Fälle in den anderen Modulen gefunden.'}
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5 }}>
        <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mr: 'auto' }}>
          Kopie statt Umzug — der Quellvorgang läuft in seinem Modul unverändert weiter.
        </Typography>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>
          Schließen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
