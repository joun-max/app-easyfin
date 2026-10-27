// ─────────────────────────────────────────────────────────────────────────────
// BankLogikDialog — Pflege der bankspezifischen Kalkulationslogik für das
// Selbständigen-Netto (BankRegel »Ansatz Einnahmen aus selbständiger
// Tätigkeit«, regelKlasse 'annahme').
//
// Aufrufer: src/pro/nativ/module/einkommen-kalkulatoren/SelbstaendigenNettoBlock.jsx
// („Logik pflegen…“).
//
// Vorbild: RentenFormelEditor in src/moduleNativ/antragsturbo/AbleitungPanel.jsx
// (Bank wählen → Parameter → speichern). Hier zusätzlich die Unterlagen-
// Checkliste, weil Martin sie im Beratungsgespräch braucht: „manche banken wollen
// vielleicht den JA25 zwingend haben die andere sagt uns reicht auch ein
// vorläufiger oder eine BWA incl. Susa […] oder businessplan."
//
// FACT-FORCING: der Dialog liefert KEINE Bankdaten mit. Die Schnellauswahl unten
// sind reine BEZEICHNUNGS-Vorschläge (Textbausteine für das Label), frei
// änderbar — was für eine Bank gilt, trägt ausschließlich der Pflegende ein.
// Leere Felder bleiben leer und fallen auf die bankübliche Näherung zurück.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';

import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import {
  LOGIK_FELD_LABEL,
  LOGIK_GRENZEN,
  UNTERLAGE_ANFORDERUNGEN
} from '@/moduleNativ/antragsturbo/selbstNettoLogik';

import { bankenSuchen, bankLogikSpeichern } from './bankLogikDienste';

const BLAU = '#0177b3';
const BLAU_D = '#016192';

/** Zahlenfelder in Anzeigereihenfolge. */
const ZAHLFELDER = [
  'afaAnteilProzent',
  'abschlagProzent',
  'avPauschaleProzent',
  'historieMinMonate',
  'historieVollMonate',
  'einAuftraggeberFaktor'
];

/** Bezeichnungs-Vorschläge für die Unterlagen-Zeilen (kein Bankwissen). */
const UNTERLAGE_VORSCHLAEGE = [
  'Jahresabschluss 2025 (JA25)',
  'Vorläufiger Jahresabschluss',
  'BWA inkl. Summen- und Saldenliste',
  'Einkommensteuerbescheid (letzte 2 Jahre)',
  'EÜR',
  'Businessplan',
  'Steuerberater-Bescheinigung'
];

const LEER = {
  gewichtVorjahr: '',
  gewichtVorvorjahr: '',
  gewichtLaufend: '',
  afaAnteilProzent: '',
  abschlagProzent: '',
  avPauschaleProzent: '',
  historieMinMonate: '',
  historieVollMonate: '',
  einAuftraggeberFaktor: ''
};

/** Gepflegte Logik → Formularzustand (leere Felder bleiben leer). */
function ausLogik(wert) {
  const w = wert ?? {};
  const g = w.gewichte ?? {};
  const s = (v) => (v === undefined || v === null ? '' : String(v));

  return {
    gewichtVorjahr: s(g.vorjahr),
    gewichtVorvorjahr: s(g.vorvorjahr),
    gewichtLaufend: s(g.laufend),
    afaAnteilProzent: s(w.afaAnteilProzent),
    abschlagProzent: s(w.abschlagProzent),
    avPauschaleProzent: s(w.avPauschaleProzent),
    historieMinMonate: s(w.historieMinMonate),
    historieVollMonate: s(w.historieVollMonate),
    einAuftraggeberFaktor: s(w.einAuftraggeberFaktor)
  };
}

/** Formularzustand → BankRegel.wert (nur ausgefüllte Felder wandern mit). */
function zuWert(felder, unterlagen, freitext) {
  const zahl = (v) => (String(v ?? '').trim() === '' ? undefined : Number(v));
  const gewichte = {};
  if (zahl(felder.gewichtVorjahr) !== undefined) gewichte.vorjahr = zahl(felder.gewichtVorjahr);
  if (zahl(felder.gewichtVorvorjahr) !== undefined) {
    gewichte.vorvorjahr = zahl(felder.gewichtVorvorjahr);
  }
  if (zahl(felder.gewichtLaufend) !== undefined) gewichte.laufend = zahl(felder.gewichtLaufend);

  const wert = {};
  if (Object.keys(gewichte).length) wert.gewichte = gewichte;
  ZAHLFELDER.forEach((feld) => {
    const n = zahl(felder[feld]);
    if (n !== undefined) wert[feld] = n;
  });

  const liste = (unterlagen ?? [])
    .map((u) => ({
      label: String(u.label ?? '').trim(),
      anforderung: u.anforderung ?? 'zwingend',
      ...(String(u.hinweis ?? '').trim() ? { hinweis: String(u.hinweis).trim() } : {})
    }))
    .filter((u) => u.label);
  if (liste.length) wert.unterlagen = liste;

  const text = String(freitext ?? '').trim();
  if (text) wert.freitext = text;

  return wert;
}

export default function BankLogikDialog({ offen, onSchliessen, logiken = [], onGespeichert }) {
  const [bank, setBank] = useState(null);
  const [suche, setSuche] = useState('');
  const [treffer, setTreffer] = useState([]);
  const [suchtGerade, setSuchtGerade] = useState(false);

  const [felder, setFelder] = useState(LEER);
  const [unterlagen, setUnterlagen] = useState([]);
  const [freitext, setFreitext] = useState('');

  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState('');
  const [fehler, setFehler] = useState('');

  const bestehend = bank?.id ? logiken.find((l) => l.bankId === bank.id) : null;

  // Tipp-Suche gegen /api/bibi/banken (Debounce, damit nicht jeder Tastendruck
  // eine Abfrage über ~1.170 Anbieter auslöst).
  useEffect(() => {
    if (!offen) return undefined;
    const q = suche.trim();
    if (q.length < 2) {
      setTreffer([]);

      return undefined;
    }
    let abgebrochen = false;
    setSuchtGerade(true);
    const timer = setTimeout(() => {
      bankenSuchen(q)
        .then((liste) => {
          if (!abgebrochen) setTreffer(liste);
        })
        .catch((f) => {
          if (!abgebrochen) setFehler(`Bankliste nicht ladbar: ${f.message}`);
        })
        .finally(() => {
          if (!abgebrochen) setSuchtGerade(false);
        });
    }, 300);

    return () => {
      abgebrochen = true;
      clearTimeout(timer);
    };
  }, [suche, offen]);

  const bankWaehlen = (neu) => {
    setBank(neu);
    setMeldung('');
    setFehler('');
    const vorhanden = neu?.id ? logiken.find((l) => l.bankId === neu.id) : null;
    if (vorhanden) {
      setFelder(ausLogik(vorhanden.wert));
      setUnterlagen((vorhanden.wert?.unterlagen ?? []).map((u) => ({ ...u })));
      setFreitext(vorhanden.wert?.freitext ?? '');
    } else {
      setFelder(LEER);
      setUnterlagen([]);
      setFreitext('');
    }
  };

  const setFeld = (feld, wert) => setFelder((alt) => ({ ...alt, [feld]: wert }));
  const setUnterlage = (i, feld, wert) =>
    setUnterlagen((alt) => alt.map((u, idx) => (idx === i ? { ...u, [feld]: wert } : u)));

  const speichern = async () => {
    setBusy(true);
    setFehler('');
    setMeldung('');
    try {
      const wert = zuWert(felder, unterlagen, freitext);
      const { regel, hinweise } = await bankLogikSpeichern({
        bankId: bank.id,
        regelId: bestehend?.global ? undefined : bestehend?.regelId,
        wert
      });
      setMeldung(
        `Kalkulationslogik für ${regel?.bankName || bank.name} gespeichert (Stand ${regel?.stand ?? ''}).` +
          (hinweise?.length ? ` ${hinweise.join(' ')}` : '')
      );
      if (typeof onGespeichert === 'function') onGespeichert(regel);
    } catch (f) {
      setFehler(f.felder?.length ? f.felder.join(' ') : f.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          background: '#0177b3',
          color: '#fff',
          fontSize: 15,
          fontWeight: 700,
          py: 1.5
        }}>
        Kalkulationslogik einer Bank pflegen
        <Typography fontSize={13.5} color="rgba(255,255,255,.85)">
          Wird als Bankregel „Ansatz Einnahmen aus selbständiger Tätigkeit“ gespeichert und
          zusätzlich in der Bibi-Wissensdatenbank hinterlegt.
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5, bgcolor: 'var(--ef-ton-blau)' }}>
        <Autocomplete
          size="small"
          options={treffer}
          value={bank}
          inputValue={suche}
          loading={suchtGerade}
          filterOptions={(x) => x}
          getOptionLabel={(o) => (typeof o === 'string' ? o : (o?.name ?? ''))}
          isOptionEqualToValue={(o, v) => String(o?.id) === String(v?.id)}
          onChange={(_ev, neu) => bankWaehlen(neu)}
          onInputChange={(_ev, neu, grund) => {
            if (grund !== 'reset') setSuche(neu);
          }}
          noOptionsText={
            suche.trim().length < 2 ? 'Mindestens 2 Zeichen eingeben' : 'Keine Bank gefunden'
          }
          renderInput={(params) => (
            <TextField
              {...params}
              label="Bank"
              placeholder="Name eingeben, z. B. Sparkasse…"
              helperText="Bestand der Bibi-Produktanbieter-Kartei"
              FormHelperTextProps={{ sx: { fontSize: 12.5, mx: 0 } }}
              InputProps={{ ...params.InputProps, sx: { bgcolor: 'var(--ef-karte)' } }}
            />
          )}
        />

        {bank ? (
          <>
            {bestehend ? (
              <Typography fontSize={13.5} color="var(--ef-ton-text-gruen)" mt={1}>
                ✓ Für {bank.name} ist bereits eine Logik hinterlegt
                {bestehend.stand ? ` (Stand ${bestehend.stand})` : ''}
                {bestehend.global
                  ? ' — firmenweit gepflegt; Speichern legt eine eigene Mandanten-Regel an.'
                  : ' — Speichern aktualisiert sie.'}
              </Typography>
            ) : (
              <Typography fontSize={13.5} color="text.secondary" mt={1}>
                Neue Logik für {bank.name}. Leere Felder bleiben bei der banküblichen Näherung des
                Kalkulators.
              </Typography>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography
              fontSize={12.5}
              fontWeight={800}
              color="var(--ef-tinte)"

              mb={1}>
              Rechenparameter der Bank
            </Typography>
            <Grid container spacing={1.5}>
              {[
                ['gewichtVorjahr', 'gewichte.vorjahr'],
                ['gewichtVorvorjahr', 'gewichte.vorvorjahr'],
                ['gewichtLaufend', 'gewichte.laufend']
              ].map(([feld, labelSchluessel]) => (
                <Grid item xs={12} sm={4} key={feld}>
                  <TextField
                    size="small"
                    fullWidth
                    type="number"
                    label={LOGIK_FELD_LABEL[labelSchluessel]}
                    value={felder[feld]}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ min: LOGIK_GRENZEN.gewicht[0], max: LOGIK_GRENZEN.gewicht[1] }}
                    onChange={(ev) => setFeld(feld, ev.target.value)}
                    InputProps={{ sx: { bgcolor: 'var(--ef-karte)' } }}
                  />
                </Grid>
              ))}
              {ZAHLFELDER.map((feld) => (
                <Grid item xs={12} sm={4} key={feld}>
                  <TextField
                    size="small"
                    fullWidth
                    type="number"
                    label={LOGIK_FELD_LABEL[feld]}
                    value={felder[feld]}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      min: LOGIK_GRENZEN[feld][0],
                      max: LOGIK_GRENZEN[feld][1],
                      step: feld === 'einAuftraggeberFaktor' ? 0.05 : 1
                    }}
                    onChange={(ev) => setFeld(feld, ev.target.value)}
                    InputProps={{ sx: { bgcolor: 'var(--ef-karte)' } }}
                  />
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Stack direction="row" alignItems="center" gap={1} mb={1} flexWrap="wrap">
              <Typography
                fontSize={12.5}
                fontWeight={800}
                color="var(--ef-tinte)"
>
                Unterlagen-Checkliste der Bank
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Icon icon="tabler:plus" width={14} />}
                sx={{ textTransform: 'none', fontSize: 13.5 }}
                onClick={() =>
                  setUnterlagen((alt) => [
                    ...alt,
                    { label: '', anforderung: 'zwingend', hinweis: '' }
                  ])
                }>
                Unterlage hinzufügen
              </Button>
            </Stack>

            <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1.5}>
              {UNTERLAGE_VORSCHLAEGE.map((v) => (
                <Chip
                  key={v}
                  size="small"
                  label={v}
                  onClick={() =>
                    setUnterlagen((alt) => [
                      ...alt,
                      { label: v, anforderung: 'zwingend', hinweis: '' }
                    ])
                  }
                  sx={{ fontSize: 12.5, bgcolor: 'var(--ef-karte)', cursor: 'pointer' }}
                />
              ))}
            </Stack>
            <Typography fontSize={12.5} color="text.secondary" mb={1.5}>
              Die Schaltflächen fügen nur die Bezeichnung ein — welche Unterlage die Bank
              tatsächlich verlangt, entscheidet die Pflege hier.
            </Typography>

            {unterlagen.length === 0 ? (
              <Typography fontSize={13.5} color="text.secondary" mb={1}>
                Noch keine Unterlage erfasst.
              </Typography>
            ) : null}

            <Stack gap={1}>
              {unterlagen.map((u, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <Stack key={`unterlage-${i}`} direction="row" gap={1} alignItems="flex-start">
                  <TextField
                    size="small"
                    fullWidth
                    label="Bezeichnung"
                    value={u.label ?? ''}
                    InputLabelProps={{ shrink: true }}
                    onChange={(ev) => setUnterlage(i, 'label', ev.target.value)}
                    InputProps={{ sx: { bgcolor: 'var(--ef-karte)' } }}
                  />
                  <TextField
                    select
                    size="small"
                    label="Anforderung"
                    value={u.anforderung ?? 'zwingend'}
                    InputLabelProps={{ shrink: true }}
                    sx={{ minWidth: 140 }}
                    onChange={(ev) => setUnterlage(i, 'anforderung', ev.target.value)}
                    InputProps={{ sx: { bgcolor: 'var(--ef-karte)' } }}>
                    {UNTERLAGE_ANFORDERUNGEN.map((a) => (
                      <MenuItem key={a} value={a}>
                        {a}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    size="small"
                    fullWidth
                    label="Hinweis (optional)"
                    value={u.hinweis ?? ''}
                    InputLabelProps={{ shrink: true }}
                    onChange={(ev) => setUnterlage(i, 'hinweis', ev.target.value)}
                    InputProps={{ sx: { bgcolor: 'var(--ef-karte)' } }}
                  />
                  <IconButton
                    size="small"
                    aria-label="Unterlage entfernen"
                    onClick={() => setUnterlagen((alt) => alt.filter((_, idx) => idx !== i))}>
                    <Icon icon="tabler:trash" width={16} />
                  </IconButton>
                </Stack>
              ))}
            </Stack>

            <TextField
              size="small"
              fullWidth
              multiline
              minRows={2}
              label="Freitext zur Einkommensermittlung dieser Bank"
              value={freitext}
              InputLabelProps={{ shrink: true }}
              onChange={(ev) => setFreitext(ev.target.value)}
              helperText="Erscheint im Kalkulator unter der Checkliste — z. B. Besonderheiten der Bank."
              FormHelperTextProps={{ sx: { fontSize: 12.5, mx: 0 } }}
              InputProps={{ sx: { bgcolor: 'var(--ef-karte)' } }}
              sx={{ mt: 2 }}
            />
          </>
        ) : (
          <Typography fontSize={14} color="text.secondary" mt={2}>
            Zuerst eine Bank wählen — danach erscheinen Rechenparameter und Unterlagen-Checkliste.
          </Typography>
        )}

        {fehler ? (
          <Box bgcolor="var(--ef-ton-rot)" border="1px solid #fca5a5" borderRadius="6px" p="8px 12px" mt={2}>
            <Typography fontSize={13.5} color="var(--ef-ton-text-rot)">
              {fehler}
            </Typography>
          </Box>
        ) : null}
        {meldung ? (
          <Box bgcolor="var(--ef-ton-gruen)" border="1px solid #86efac" borderRadius="6px" p="8px 12px" mt={2}>
            <Typography fontSize={13.5} color="var(--ef-ton-text-gruen)">
              {meldung}
            </Typography>
          </Box>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onSchliessen} sx={{ textTransform: 'none' }}>
          Schließen
        </Button>
        <Button
          variant="contained"
          disabled={busy || !bank?.id}
          onClick={speichern}
          startIcon={<Icon icon="tabler:device-floppy" width={15} />}
          sx={{ textTransform: 'none', bgcolor: BLAU, '&:hover': { bgcolor: BLAU_D } }}>
          {bestehend && !bestehend.global ? 'Logik aktualisieren' : 'Logik speichern'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
