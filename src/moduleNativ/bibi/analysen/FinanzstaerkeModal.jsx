// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Erfassungsdialog „📊 Finanzstärke-Analyse erfassen / bearbeiten".
//
// Port von AddBilanzModal (Override-Fassung) aus easyhypo/public/bibi-modul.html.
// Der Kennzahlblock richtet sich nach dem Partner-Typ:
//   Bank/Sparkasse + Bausparkasse → Größenkennzahlen + Kapital & Risiko
//                                   (Bausparkasse zusätzlich Zuteilung/Neugeschäft)
//   Versicherung                  → Solvency II
//   Investmentgesellschaft/KVG    → AuM / Mittelflüsse / Eigenmittel
//
// Alle Werte sind FREITEXT — im Original wurden auch Prozentzahlen als Text
// eingetippt („15,8", „~ 75 Mrd. €", „komfortabel"). Das bleibt so: hier wird
// nichts gerechnet, es ist eine redaktionelle Einschätzung.
//
// Gespeichert wird über /api/bibi/analysen-finanzstaerke (Upsert je Bank) —
// nicht mehr im localStorage wie im Original.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { HinweisBox } from './Bausteine';
import { AMPEL_CFG, MARKE, MARKE_DUNKEL } from './konfiguration';
import { CAVEAT_TEXT, T } from './texte';

/** Auswahl der Partner-Typen (Reihenfolge wie im Original-Select). */
const TYPEN = ['Bank/Sparkasse', 'Bausparkasse', 'Versicherung', 'Investmentgesellschaft/KVG'];

/** Trendauswahl mit Pfeilen (Original: trendSel). */
const TRENDS = [
  { wert: '', label: '-- wählen --' },
  { wert: 'steigend', label: 'steigend ↑' },
  { wert: 'stabil', label: 'stabil →' },
  { wert: 'fallend', label: 'fallend ↓' }
];

/** Leerformular — enthält ALLE Felder, damit React keine uncontrolled inputs sieht. */
const LEER = {
  jahr: '',
  typ: 'Bank/Sparkasse',
  ampel: 'na',
  rating: '',
  auswertung: '',
  quelle: '',
  stand: '',
  bilanzsumme: '',
  bilanzsummeTrend: '',
  kreditvolumen: '',
  einlagen: '',
  cet1: '',
  gesamtkapital: '',
  ldr: '',
  npl: '',
  cir: '',
  ekrendite: '',
  zuteilungsmasse: '',
  bausparNeu: '',
  solvency2: '',
  eigenmittel: '',
  bruttobeitraege: '',
  bruttobeitraegeTrend: '',
  combinedRatio: '',
  kapitalanlage: '',
  aum: '',
  nettomittel: '',
  eigenmittelKvg: '',
  ertragslage: '',
  verwahrstelle: ''
};

export default function FinanzstaerkeModal({
  offen,
  bank,
  vorhanden,
  standardTyp,
  onClose,
  onSpeichern
}) {
  const [f, setF] = React.useState(LEER);
  const [busy, setBusy] = React.useState(false);
  const [fehler, setFehler] = React.useState('');

  // Beim Öffnen frisch aus dem Bestand befüllen (oder Leerformular mit dem aus
  // der Bankkategorie abgeleiteten Partner-Typ).
  React.useEffect(() => {
    if (!offen) return;
    setFehler('');
    setF({
      ...LEER,
      typ: vorhanden?.typ || standardTyp || LEER.typ,
      ...Object.fromEntries(
        Object.keys(LEER)
          .filter((k) => vorhanden?.[k] !== undefined && vorhanden?.[k] !== null)
          .map((k) => [k, String(vorhanden[k])])
      )
    });
  }, [offen, vorhanden, standardTyp]);

  const setzen = (schluessel) => (e) =>
    setF((vorher) => ({ ...vorher, [schluessel]: e.target.value }));

  const feld = (label, schluessel, platzhalter) => (
    <TextField
      size="small"
      fullWidth
      label={label}
      placeholder={platzhalter || ''}
      value={f[schluessel] ?? ''}
      onChange={setzen(schluessel)}
    />
  );

  const trendFeld = (schluessel) => (
    <TextField
      size="small"
      fullWidth
      select
      label="Trend"
      value={f[schluessel] ?? ''}
      onChange={setzen(schluessel)}
    >
      {TRENDS.map((t) => (
        <MenuItem key={t.wert || 'leer'} value={t.wert}>
          {t.label}
        </MenuItem>
      ))}
    </TextField>
  );

  const typ = f.typ || '';
  const istVers = typ.includes('Versicherung');
  const istKvg = typ.includes('KVG') || typ.includes('Investment');
  const istBauspar = typ.includes('Bauspar');

  async function speichern() {
    setBusy(true);
    setFehler('');
    try {
      await onSpeichern(f);
      onClose();
    } catch (e) {
      setFehler(e?.message || 'Speichern fehlgeschlagen');
    } finally {
      setBusy(false);
    }
  }

  let kennzahlBlock;
  if (istVers) {
    kennzahlBlock = (
      <HinweisBox titel="🛡️ Versicherung (Solvency II)" bg="#f0fdf4" border="#bbf7d0" fg="#16a34a">
        <Grid container spacing={1.2} sx={{ marginTop: 0 }}>
          <Grid item xs={12} sm={6}>
            {feld('Solvency-II-Quote / SCR-Bedeckung (%)', 'solvency2', '209')}
          </Grid>
          <Grid item xs={12} sm={6}>
            {feld('Eigenmittel', 'eigenmittel', '> 90 Mrd. €')}
          </Grid>
          <Grid item xs={12} sm={6}>
            {feld('Gebuchte Bruttobeiträge', 'bruttobeitraege', '25 Mrd. €')}
          </Grid>
          <Grid item xs={12} sm={6}>
            {trendFeld('bruttobeitraegeTrend')}
          </Grid>
          <Grid item xs={12} sm={6}>
            {feld('Combined Ratio (%)', 'combinedRatio', '94')}
          </Grid>
          <Grid item xs={12} sm={6}>
            {feld('Kapitalanlageergebnis', 'kapitalanlage', 'solide')}
          </Grid>
        </Grid>
      </HinweisBox>
    );
  } else if (istKvg) {
    kennzahlBlock = (
      <HinweisBox
        titel="🛡️ Investmentgesellschaft / KVG"
        bg="#f0fdf4"
        border="#bbf7d0"
        fg="#16a34a"
      >
        <Grid container spacing={1.2}>
          <Grid item xs={12} sm={6}>
            {feld('Assets under Management', 'aum', '450 Mrd. €')}
          </Grid>
          <Grid item xs={12} sm={6}>
            {feld('Nettomittelflüsse', 'nettomittel', '+ 12 Mrd. €')}
          </Grid>
          <Grid item xs={12} sm={4}>
            {feld('Eigenmittel (KAGB/IFR)', 'eigenmittelKvg', '')}
          </Grid>
          <Grid item xs={12} sm={4}>
            {feld('Ertragslage', 'ertragslage', '')}
          </Grid>
          <Grid item xs={12} sm={4}>
            {feld('Verwahrstelle', 'verwahrstelle', '')}
          </Grid>
        </Grid>
      </HinweisBox>
    );
  } else {
    kennzahlBlock = (
      <>
        <HinweisBox
          titel="📈 Größenkennzahlen"
          bg="#f0f9ff"
          border="#bae6fd"
          fg={MARKE_DUNKEL}
          sx={{ marginBottom: '11px' }}
        >
          <Grid container spacing={1.2}>
            <Grid item xs={12} sm={6}>
              {feld('Bilanzsumme', 'bilanzsumme', '12,4 Mrd. €')}
            </Grid>
            <Grid item xs={12} sm={6}>
              {trendFeld('bilanzsummeTrend')}
            </Grid>
            <Grid item xs={12} sm={6}>
              {feld('Kreditvolumen', 'kreditvolumen', '8,1 Mrd. €')}
            </Grid>
            <Grid item xs={12} sm={6}>
              {feld('Kundeneinlagen', 'einlagen', '9,7 Mrd. €')}
            </Grid>
          </Grid>
        </HinweisBox>

        <HinweisBox
          titel="🛡️ Kapital & Risiko (Bank/Bausparkasse)"
          bg="#f0fdf4"
          border="#bbf7d0"
          fg="#16a34a"
        >
          <Grid container spacing={1.2}>
            <Grid item xs={12} sm={4}>
              {feld('CET1-Quote (%)', 'cet1', '15,8')}
            </Grid>
            <Grid item xs={12} sm={4}>
              {feld('Gesamtkapitalquote (%)', 'gesamtkapital', '17,2')}
            </Grid>
            <Grid item xs={12} sm={4}>
              {feld('Loan-to-Deposit (%)', 'ldr', '83')}
            </Grid>
            <Grid item xs={12} sm={4}>
              {feld('NPL-Quote (%)', 'npl', '1,4')}
            </Grid>
            <Grid item xs={12} sm={4}>
              {feld('Cost-Income-Ratio (%)', 'cir', '62')}
            </Grid>
            <Grid item xs={12} sm={4}>
              {feld('Eigenkapitalrendite (%)', 'ekrendite', '6,1')}
            </Grid>
            {istBauspar ? (
              <>
                <Grid item xs={12} sm={6}>
                  {feld('Zuteilungsmasse / Kollektiv', 'zuteilungsmasse', 'komfortabel')}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {feld('Bauspar-Neugeschäft', 'bausparNeu', 'stabil')}
                </Grid>
              </>
            ) : null}
          </Grid>
        </HinweisBox>
      </>
    );
  }

  return (
    <Dialog
      open={Boolean(offen)}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      PaperProps={{ sx: { maxWidth: 760, width: '100%' } }}
    >
      <DialogTitle sx={{ fontSize: '15px', fontWeight: 600 }}>
        {T.modalTitel}
        {bank?.name ? (
          <Typography
            component="span"
            sx={{ fontSize: '12px', color: '#9aa3b0', marginLeft: '8px' }}
          >
            {bank.name}
          </Typography>
        ) : null}
      </DialogTitle>

      <DialogContent sx={{ maxHeight: '66vh', overflowY: 'auto' }}>
        <Grid container spacing={1.2} sx={{ marginTop: 0, marginBottom: '11px' }}>
          <Grid item xs={12} sm={4}>
            {feld('Geschäftsjahr', 'jahr', '2024')}
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              size="small"
              fullWidth
              select
              label="Partner-Typ"
              value={f.typ}
              onChange={setzen('typ')}
            >
              {TYPEN.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              size="small"
              fullWidth
              select
              label="Einschätzung (Ampel)"
              value={f.ampel}
              onChange={setzen('ampel')}
            >
              {['na', 'gruen', 'gelb', 'rot'].map((a) => (
                <MenuItem key={a} value={a}>
                  {AMPEL_CFG[a].label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        {kennzahlBlock}

        <Grid container spacing={1.2} sx={{ marginTop: '2px', marginBottom: '11px' }}>
          <Grid item xs={12} sm={6}>
            {feld('Externes Rating', 'rating', 'z.B. AA (S&P)')}
          </Grid>
          <Grid item xs={12} sm={6}>
            {feld('Stand / Analysedatum', 'stand', 'z.B. 10/2025')}
          </Grid>
        </Grid>

        <TextField
          size="small"
          fullWidth
          multiline
          minRows={3}
          label="Auswertung / Begründung der Ampel"
          placeholder="2–3 Sätze: Puffer/Solvenz, Trends, Spielraum…"
          value={f.auswertung}
          onChange={setzen('auswertung')}
          sx={{ marginBottom: '11px' }}
        />

        <TextField
          size="small"
          fullWidth
          multiline
          minRows={2}
          label="Quelle"
          placeholder="Bundesanzeiger / Offenlegungsbericht / SFCR / Geschäftsbericht…"
          value={f.quelle}
          onChange={setzen('quelle')}
        />

        <Box
          sx={{
            marginTop: '11px',
            padding: '9px 11px',
            background: 'var(--ef-ton-orange)',
            border: '0.5px solid #fed7aa',
            borderRadius: '8px',
            fontSize: '10.5px',
            color: '#7c2d12',
            lineHeight: 1.5
          }}
        >
          {`⚠ ${CAVEAT_TEXT}`}
        </Box>

        {fehler ? (
          <Typography sx={{ marginTop: '10px', fontSize: '11.5px', color: '#dc2626' }}>
            {fehler}
          </Typography>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ padding: '12px 24px 18px' }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: '#5a6a7a' }}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={busy}
          onClick={speichern}
          startIcon={<Icon icon="tabler:check" width={16} />}
          sx={{ textTransform: 'none', background: MARKE, '&:hover': { background: MARKE_DUNKEL } }}
        >
          Speichern
        </Button>
      </DialogActions>
    </Dialog>
  );
}
