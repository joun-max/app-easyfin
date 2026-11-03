// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Live-Firmensuche (openregister.de) mit Kachel-Trefferliste.
//
// Portiert aus easyhypo-cowork/components/FirmenAutocomplete.jsx.
// Ablauf: tippen (≥ 3 Zeichen, 320 ms entprellt) → 1 Abruf (?suche=) →
// Treffer als Kacheln → Klick → 1 Detail-Abruf (?id=) → onSelect(Snapshot).
// Race-sicher: veraltete Antworten werden verworfen.
//
// WICHTIG: t.ort ist das REGISTERGERICHT, nicht die Firmenanschrift — es darf
// im Fallback nicht als Sitz/Ort übernommen werden (HANDOVER-Befund).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import { Box, ClickAwayListener, Paper, TextField, Typography } from '@mui/material';
import { firmaDetail, firmenSuche } from './datenquelle';
import { FARBE } from './konstanten';
import { KLEIN } from './bausteine';

const MIN_ZEICHEN = 3;

export default function FirmenAutocomplete({
  value,
  onChange,
  onSelect,
  label = 'Firmenname',
  placeholder = 'Firmenname tippen — Treffer auswählen',
  limit = 8,
  pflicht = false
}) {
  const [treffer, setTreffer] = useState([]);
  const [offen, setOffen] = useState(false);
  const [suchtLaeuft, setSuchtLaeuft] = useState(false);
  const [waehltLaeuft, setWaehltLaeuft] = useState(false);
  const [meldung, setMeldung] = useState('');
  const debounce = useRef();
  const reqId = useRef(0);

  useEffect(() => () => clearTimeout(debounce.current), []);

  function tippen(v) {
    onChange?.(v);
    setMeldung('');
    clearTimeout(debounce.current);
    if (!v || v.trim().length < MIN_ZEICHEN) {
      setTreffer([]);
      setOffen(false);

      return;
    }
    debounce.current = setTimeout(() => suchen(v.trim()), 320);
  }

  async function suchen(q) {
    const mein = ++reqId.current;
    setSuchtLaeuft(true);
    setOffen(true);
    try {
      const liste = await firmenSuche(q, limit);
      if (mein !== reqId.current) return; // veraltete Antwort verwerfen
      setTreffer(liste);
      setMeldung(liste.length ? '' : `Kein Handelsregister-Treffer für „${q}".`);
    } catch (e) {
      if (mein === reqId.current) {
        setTreffer([]);
        setMeldung(e.message || 'openregister.de nicht erreichbar.');
      }
    } finally {
      if (mein === reqId.current) setSuchtLaeuft(false);
    }
  }

  async function waehlen(t) {
    clearTimeout(debounce.current); // anstehende Suche abbrechen
    ++reqId.current; // in-flight-Suche als veraltet markieren
    setOffen(false);
    setTreffer([]);
    setWaehltLaeuft(true);
    onChange?.(t.name); // Name sofort übernehmen
    // Fallback bei fehlgeschlagenem Detailabruf: nur Kacheldaten. t.ort ist das
    // Registergericht → NICHT als Sitz/Ort schreiben.
    const fallback = {
      gefunden: true,
      companyId: t.companyId,
      name: t.name,
      rechtsform: t.rechtsform,
      hrNummer: t.hrNummer,
      registerGericht: t.ort,
      quelle: 'openregister.de'
    };
    try {
      const j = await firmaDetail(t.companyId);
      onSelect?.(j?.gefunden ? j : fallback);
    } catch {
      onSelect?.(fallback);
    } finally {
      setWaehltLaeuft(false);
    }
  }

  return (
    <ClickAwayListener onClickAway={() => setOffen(false)}>
      <Box sx={{ position: 'relative' }}>
        <TextField
          {...KLEIN}
          label={pflicht ? `${label} *` : label}
          placeholder={placeholder}
          value={value ?? ''}
          autoComplete="off"
          onChange={(e) => tippen(e.target.value)}
          onFocus={() => {
            if (treffer.length) setOffen(true);
          }}
          helperText={meldung || (suchtLaeuft ? 'sucht…' : waehltLaeuft ? 'lädt…' : ' ')}
          FormHelperTextProps={{ sx: { color: meldung ? '#C62828' : 'text.secondary', mx: 0 } }}
        />
        {offen && treffer.length > 0 ? (
          <Paper
            elevation={8}
            sx={{
              position: 'absolute',
              zIndex: 1300,
              top: '100%',
              left: 0,
              right: 0,
              mt: 0.5,
              p: 1,
              maxHeight: 320,
              overflow: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 1
            }}
          >
            {treffer.map((t) => (
              <Box
                key={t.companyId}
                component="button"
                type="button"
                onClick={() => waehlen(t)}
                sx={{
                  textAlign: 'left',
                  border: `1px solid ${FARBE.rahmen}`,
                  borderRadius: 1.5,
                  background: FARBE.flaeche,
                  p: '9px 11px',
                  cursor: 'pointer',
                  font: 'inherit',
                  '&:hover': { background: FARBE.tealHell }
                }}
              >
                <Typography sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1.25 }}>
                  {t.name}
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.4 }}>
                  {[t.ort, t.hrNummer, t.rechtsform ? String(t.rechtsform).toUpperCase() : null]
                    .filter(Boolean)
                    .join(' · ')}
                  {t.aktiv === false ? (
                    <Box component="span" sx={{ color: '#C62828' }}>
                      {' '}
                      · inaktiv
                    </Box>
                  ) : null}
                </Typography>
              </Box>
            ))}
          </Paper>
        ) : null}
      </Box>
    </ClickAwayListener>
  );
}
