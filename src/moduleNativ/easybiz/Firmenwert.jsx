// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Firmenwertermittlung & Beteiligungen.
//
// Portiert aus calcFirmenwert / selectBewMethod / addGesellschafter /
// syncBeteiligungToEasyBaufi im HTML-Embed. Die Rechenwege liegen in
// rechnen.js (firmenwert/anteilsWerte) und sind dort 1:1 übernommen.
//
// Übergabe an EasyBaufi: window._beteiligungAsset — bewusst wie im Original NUR
// im selben Browserkontext (kein DB-Weg). Das Gegenstück syncFromEasyBIZ() im
// EasyBaufi-Workflow liest genau diese Struktur.
//
// NAV mit Look-through (30.09.2026): beim Substanzwert kann eine Holding die
// EasyBiz-Firmenwerte ihrer Töchter einrechnen (Schalter + Beteiligungs-
// buchwert). Gerechnet wird serverseitig beim Speichern
// (src/server/easybiz/firmenwertStand.js). Review 30.09.2026: Bei aktivem
// Look-through ist der NAV NUR serverseitig bestimmbar (Tochterwerte aus der
// DB) — Summe, Gesellschafter-Anteilswerte, „als Vermögen" und die
// Übertragung nach EasyBaufi nehmen dann den SERVERSTAND, nie die
// Browser-Rechnung ohne Töchter (die gäbe z. B. 340.342,76 statt 1.549.684,30).
// Ohne Serverstand ist die Übertragung gesperrt. Ohne Look-through bleibt es
// die Browser-Rechnung aus den Eingaben (streng gleich zum Serverstand).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Karte, Kleinlabel, KLEIN } from './bausteine';
import { FARBE, FW_METHODEN, FW_METHODEN_KURZ, FW_MULTIPLIKATOR_TIP } from './konstanten';
import { anteilsWerte, datumDe, eur, firmenwert, zahlDe, zeitpunktDe } from './rechnen';

export const FW_START = {
  methode: 0,
  eingaben: {
    ebitda: '',
    mult: '6',
    debt: '',
    ertrag: '',
    kapzins: '12',
    aktiva: '',
    passiva: '',
    fcf: '',
    wachs: '2',
    diskont: '10',
    markt: ''
  },
  gesellschafter: []
};

/** Leere Gesellschafterzeile (Original: addGesellschafter → Anteil 0). */
function neueZeile(nr) {
  return { id: `g${nr}-${Date.now()}`, name: '', funktion: '', anteil: '0', alsVermoegen: false };
}

/**
 * Vorbelegung der Gesellschaftertabelle aus den Vertretungsberechtigten des
 * Registerauszugs. ABWEICHUNG zum Prototyp (dokumentiert): dort standen drei
 * fest verdrahtete Demo-Personen mit 33,33/33,33/33,34 % — die entfallen, weil
 * ein echter Vorgang seine Personen aus dem Handelsregister bezieht.
 */
export function gesellschafterAusRegister(register) {
  const vert = register?.vertreter ?? [];
  if (!vert.length) return [neueZeile(1)];

  return vert.map((v, i) => ({
    id: `hr${i}`,
    name: v.name || '',
    funktion: v.rolle || '',
    anteil: '0',
    alsVermoegen: false
  }));
}

function BetragsFeld({ label, wert, onChange, suffix = '€', schritt, hinweis }) {
  return (
    <TextField
      {...KLEIN}
      type="number"
      label={
        hinweis ? (
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            {label}
            <Tooltip title={hinweis}>
              <Box component="span" sx={{ cursor: 'help', fontSize: 12.5 }}>
                ℹ
              </Box>
            </Tooltip>
          </Box>
        ) : (
          label
        )
      }
      value={wert ?? ''}
      onChange={(e) => onChange(e.target.value)}
      inputProps={schritt ? { step: schritt } : undefined}
      InputProps={{ endAdornment: <InputAdornment position="end">{suffix}</InputAdornment> }}
    />
  );
}

/**
 * Serverstand des Firmenwerts (nur lesend): Wert, Methode, Look-through-Töchter
 * und Hinweise, die den Stand vorläufig machen.
 */
function ServerStand({ stand, mitLookThrough }) {
  const hinweise = (stand?.hinweise ?? []).filter((h) => h.stufe !== 'info');
  const toechter = stand?.lookThrough ?? [];

  return (
    <Box
      sx={{
        mt: 1.5,
        p: 1.5,
        border: `1px dashed ${FARBE.lila}60`,
        borderRadius: 1.5,
        fontSize: 12
      }}>
      <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: FARBE.lila }}>
        Serverstand:{' '}
        {stand?.gesamt === null || stand?.gesamt === undefined ? '–' : eur(stand.gesamt)}
        <Box component="span" sx={{ fontWeight: 400, color: 'text.secondary', ml: 1 }}>
          {stand?.methode || ''}
          {stand?.berechnetAm ? ` · berechnet ${zeitpunktDe(stand.berechnetAm)}` : ''}
          {stand?.vollstaendig === false ? ' · vorläufig' : ''}
        </Box>
      </Typography>
      {mitLookThrough && toechter.length ? (
        <Table size="small" sx={{ mt: 0.75 }}>
          <TableBody>
            {toechter.map((t) => (
              <TableRow key={t.caseId || t.externeKundeId || t.name}>
                <TableCell sx={{ py: 0.25, fontSize: 13.5 }}>{t.name}</TableCell>
                <TableCell sx={{ py: 0.25, fontSize: 13.5, textAlign: 'right' }}>
                  {Number(t.anteil || 0).toLocaleString('de-DE')} %
                </TableCell>
                <TableCell sx={{ py: 0.25, fontSize: 13.5, textAlign: 'right', fontWeight: 600 }}>
                  {t.gezaehlt ? eur(t.wert) : `– (${t.grund || 'nicht gezählt'})`}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}
      {mitLookThrough && !toechter.length ? (
        <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>
          Keine EasyBiz-Tochter führt diese Firma als Gesellschafterin.
        </Typography>
      ) : null}
      {hinweise.map((h) => (
        <Typography
          key={`${h.code}-${h.text}`}
          sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>
          {h.stufe === 'vorlaeufig' ? '⚠ ' : 'ℹ '}
          {h.text}
        </Typography>
      ))}
    </Box>
  );
}

export default function Firmenwert({ stand, onAendern, firmaName, onMeldung, serverStand }) {
  const s = { ...FW_START, ...(stand ?? {}) };
  const eingaben = { ...FW_START.eingaben, ...(s.eingaben ?? {}) };
  const zeilen = s.gesellschafter?.length ? s.gesellschafter : [neueZeile(1)];

  const navAktiv = s.methode === 2 && s.lookThrough === true;
  const serverGesamt =
    serverStand?.gesamt !== null &&
    serverStand?.gesamt !== undefined &&
    Number.isFinite(Number(serverStand.gesamt))
      ? Number(serverStand.gesamt)
      : null;
  // NAV: nur der Serverstand kennt die Tochterwerte.
  const gesamt = navAktiv ? (serverGesamt ?? 0) : firmenwert(s.methode, eingaben);
  const { zeilen: berechnet, vermoegen } = anteilsWerte(gesamt, zeilen);

  const setzeEingabe = (k, v) => onAendern({ ...s, eingaben: { ...eingaben, [k]: v } });
  const setzeZeilen = (neu) => onAendern({ ...s, gesellschafter: neu });
  const setzeZeile = (id, k, v) =>
    setzeZeilen(zeilen.map((z) => (z.id === id ? { ...z, [k]: v } : z)));

  function uebertragen() {
    if (navAktiv && serverGesamt === null) {
      onMeldung?.('NAV noch nicht berechnet — bitte speichern und dann übertragen', 'warn');

      return;
    }
    if (gesamt <= 0) {
      onMeldung?.('Bitte zuerst Wert berechnen', 'warn');

      return;
    }
    if (typeof window !== 'undefined') {
      window._beteiligungAsset = {
        firma: firmaName || '',
        gesamtwert: gesamt,
        anteilswert: vermoegen,
        methode: navAktiv ? 'NAV' : FW_METHODEN_KURZ[s.methode],
        ts: datumDe()
      };
    }
    onMeldung?.(`✓ Beteiligung (${zahlDe(vermoegen)} €) nach EasyBaufi übertragen!`, 'ok');
  }

  const th = {
    fontSize: 12.5,
    fontWeight: 700,
    color: 'text.secondary',

    py: 0.75
  };
  const zelleInput = {
    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
    '& input': { fontSize: 14, py: 0.5 }
  };

  return (
    <Karte
      titel="💼 Firmenwertermittlung & Beteiligungen"
      unterTitel="Unternehmenswert auf Basis Kennzahlen"
      sx={{ border: `1.5px solid ${FARBE.lila}40` }}
      kopfSx={{ background: FARBE.lilaHell }}>
      <Kleinlabel>Gesellschafter & Anteile</Kleinlabel>
      <Box sx={{ overflowX: 'auto', mb: 2 }}>
        <Table size="small" sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={th}>Name</TableCell>
              <TableCell sx={th}>Funktion</TableCell>
              <TableCell sx={{ ...th, textAlign: 'right' }}>Anteil %</TableCell>
              <TableCell sx={{ ...th, textAlign: 'right' }}>Wert (auf Anteil)</TableCell>
              <TableCell sx={{ ...th, textAlign: 'center' }}>Als Vermögen</TableCell>
              <TableCell sx={{ ...th, width: 40 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {berechnet.map((z) => (
              <TableRow key={z.id}>
                <TableCell sx={{ py: 0.5 }}>
                  <TextField
                    {...KLEIN}
                    placeholder="Name"
                    value={z.name ?? ''}
                    onChange={(e) => setzeZeile(z.id, 'name', e.target.value)}
                    sx={zelleInput}
                  />
                </TableCell>
                <TableCell sx={{ py: 0.5 }}>
                  <TextField
                    {...KLEIN}
                    placeholder="Funktion"
                    value={z.funktion ?? ''}
                    onChange={(e) => setzeZeile(z.id, 'funktion', e.target.value)}
                    sx={zelleInput}
                  />
                </TableCell>
                <TableCell sx={{ py: 0.5, textAlign: 'right' }}>
                  <TextField
                    {...KLEIN}
                    type="number"
                    value={z.anteil ?? ''}
                    onChange={(e) => setzeZeile(z.id, 'anteil', e.target.value)}
                    inputProps={{ min: 0, max: 100, style: { textAlign: 'right' } }}
                    sx={{ ...zelleInput, width: 96 }}
                  />
                </TableCell>
                <TableCell
                  sx={{
                    py: 0.5,
                    textAlign: 'right',
                    fontWeight: 700,
                    color: FARBE.lila,
                    fontFamily: 'inherit',
                    fontSize: 12.5
                  }}>
                  {gesamt > 0 ? eur(z.wert) : '–'}
                </TableCell>
                <TableCell sx={{ py: 0.5, textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={!!z.alsVermoegen}
                    onChange={(e) => setzeZeile(z.id, 'alsVermoegen', e.target.checked)}
                    style={{ accentColor: FARBE.lila, width: 15, height: 15 }}
                    aria-label="Als Vermögen werten"
                  />
                </TableCell>
                <TableCell sx={{ py: 0.5 }}>
                  <IconButton
                    size="small"
                    aria-label="Gesellschafter entfernen"
                    onClick={() => setzeZeilen(zeilen.filter((x) => x.id !== z.id))}>
                    <Icon icon="mdi:trash-can-outline" width={16} />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Button
          size="small"
          onClick={() => setzeZeilen([...zeilen, neueZeile(zeilen.length + 1)])}
          sx={{ mt: 0.75, textTransform: 'none', fontSize: 13.5 }}>
          + Gesellschafter hinzufügen
        </Button>
      </Box>

      <Kleinlabel>
        Wertermittlung
        <Box component="span" sx={{ fontWeight: 400, textTransform: 'none', ml: 1 }}>
          Methode wählen – Wert wird auf Anteile heruntergerechnet
        </Box>
      </Kleinlabel>
      <Box sx={{ display: 'flex', gap: 0.75, mb: 1.5, flexWrap: 'wrap' }}>
        {FW_METHODEN.map((m, i) => {
          const aktiv = i === s.methode;

          return (
            <Button
              key={m}
              size="small"
              onClick={() => onAendern({ ...s, methode: i })}
              sx={{
                borderRadius: 5,
                px: 1.5,
                textTransform: 'none',
                fontSize: 13.5,
                fontWeight: 600,
                border: `1.5px solid ${aktiv ? FARBE.lila : '#cbd5e1'}`,
                background: aktiv ? FARBE.lilaHell : 'var(--ef-karte)',
                color: aktiv ? FARBE.lila : 'text.secondary'
              }}>
              {m}
            </Button>
          );
        })}
      </Box>

      <Box
        sx={{
          background: FARBE.lilaHell,
          border: `1px solid ${FARBE.lila}40`,
          borderRadius: 1.75,
          p: 1.75,
          mb: 1.5
        }}>
        <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: FARBE.lila, mb: 1.25 }}>
          {
            [
              'EBITDA-Multiplikator',
              'Ertragswertmethode (IDW S1 vereinfacht)',
              'Substanzwert (Liquidationswert)',
              'DCF-Methode (vereinfacht)',
              'Marktwert / Einigungswert (manuell)'
            ][s.methode]
          }
        </Typography>
        <Grid container spacing={1.5}>
          {s.methode === 0 ? (
            <>
              <Grid item xs={12} sm={4}>
                <BetragsFeld
                  label="EBITDA (letztes GJ)"
                  wert={eingaben.ebitda}
                  onChange={(v) => setzeEingabe('ebitda', v)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <BetragsFeld
                  label="Multiplikator"
                  suffix="x"
                  schritt="0.5"
                  hinweis={FW_MULTIPLIKATOR_TIP}
                  wert={eingaben.mult}
                  onChange={(v) => setzeEingabe('mult', v)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <BetragsFeld
                  label="Abzüge (Nettoverschuldung)"
                  wert={eingaben.debt}
                  onChange={(v) => setzeEingabe('debt', v)}
                />
              </Grid>
            </>
          ) : null}
          {s.methode === 1 ? (
            <>
              <Grid item xs={12} sm={6}>
                <BetragsFeld
                  label="Nachhaltiger Jahresertrag"
                  wert={eingaben.ertrag}
                  onChange={(v) => setzeEingabe('ertrag', v)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <BetragsFeld
                  label="Kapitalisierungszins (%)"
                  suffix="%"
                  schritt="0.5"
                  wert={eingaben.kapzins}
                  onChange={(v) => setzeEingabe('kapzins', v)}
                />
              </Grid>
            </>
          ) : null}
          {s.methode === 2 ? (
            <>
              <Grid item xs={12} sm={6}>
                <BetragsFeld
                  label="Bilanzsumme Aktiva"
                  wert={eingaben.aktiva}
                  onChange={(v) => setzeEingabe('aktiva', v)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <BetragsFeld
                  label="Gesamtverbindlichkeiten"
                  wert={eingaben.passiva}
                  onChange={(v) => setzeEingabe('passiva', v)}
                />
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={s.lookThrough === true}
                      onChange={(e) => onAendern({ ...s, lookThrough: e.target.checked })}
                      sx={{ color: FARBE.lila, '&.Mui-checked': { color: FARBE.lila } }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: 13.5 }}>
                      NAV mit Look-through (Beteiligungen aus EasyBiz)
                    </Typography>
                  }
                />
              </Grid>
              {s.lookThrough === true ? (
                <Grid item xs={12} sm={6}>
                  <BetragsFeld
                    label="davon Beteiligungsbuchwerte in Aktiva"
                    hinweis="Wird beim NAV durch die EasyBiz-Firmenwerte der Töchter ersetzt (× Anteil laut Gesellschafterliste der Tochter)."
                    wert={s.beteiligungsBuchwert}
                    onChange={(v) => onAendern({ ...s, beteiligungsBuchwert: v })}
                  />
                </Grid>
              ) : null}
              <Grid item xs={12} sm={6}>
                <BetragsFeld
                  label="Forderungen ggü. Gesellschaftern, NICHT in den Aktiva"
                  hinweis="Betrag, der aus den Aktiva bewusst herausgerechnet ist (z. B. Darlehen der Firma an den Gesellschafter). 0 = die Forderung steht in den Aktiva. Leer = nicht angegeben — dann bleibt das Personenvermögen vorläufig, sobald der Gesellschafter eine Verbindlichkeit ggü. der Firma hat."
                  wert={s.gesellschafterForderungAbgezogen}
                  onChange={(v) => onAendern({ ...s, gesellschafterForderungAbgezogen: v })}
                />
              </Grid>
            </>
          ) : null}
          {s.methode === 3 ? (
            <>
              <Grid item xs={12} sm={4}>
                <BetragsFeld
                  label="Free Cashflow (p.a.)"
                  wert={eingaben.fcf}
                  onChange={(v) => setzeEingabe('fcf', v)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <BetragsFeld
                  label="Wachstumsrate (%)"
                  suffix="%"
                  schritt="0.5"
                  wert={eingaben.wachs}
                  onChange={(v) => setzeEingabe('wachs', v)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <BetragsFeld
                  label="Diskontierungszins (%)"
                  suffix="%"
                  schritt="0.5"
                  wert={eingaben.diskont}
                  onChange={(v) => setzeEingabe('diskont', v)}
                />
              </Grid>
            </>
          ) : null}
          {s.methode === 4 ? (
            <Grid item xs={12}>
              <BetragsFeld
                label="Vereinbarter / geschätzter Unternehmenswert (Equity Value)"
                wert={eingaben.markt}
                onChange={(v) => setzeEingabe('markt', v)}
              />
            </Grid>
          ) : null}
        </Grid>
      </Box>

      {gesamt > 0 ? (
        <Box
          sx={{
            p: 2,
            background: '#0177b3',
            borderRadius: 2,
            color: '#fff'
          }}>
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid item xs={12} sm={4}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, opacity: 0.65 }}>
                {navAktiv ? 'NAV MIT LOOK-THROUGH (SERVERSTAND)' : 'UNTERNEHMENSWERT (GESAMT)'}
              </Typography>
              <Typography sx={{ fontSize: 18, fontWeight: 800, fontFamily: 'inherit' }}>
                {eur(gesamt)}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, opacity: 0.65 }}>
                BEWERTUNGSMETHODE
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                {navAktiv ? 'Substanzwert (NAV)' : FW_METHODEN[s.methode]}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, opacity: 0.65 }}>
                ALS VERMÖGEN GEWERTET
              </Typography>
              <Typography
                sx={{ fontSize: 18, fontWeight: 800, fontFamily: 'inherit', color: '#c4b5fd' }}>
                {eur(vermoegen)}
              </Typography>
            </Grid>
          </Grid>
          <Grid
            container
            spacing={1}
            sx={{ borderTop: '1px solid rgba(255,255,255,.2)', pt: 1.25 }}>
            {berechnet.map((z) => (
              <Grid item xs={12} sm={4} key={z.id}>
                <Box
                  sx={{
                    background: 'rgba(255,255,255,.12)',
                    borderRadius: 1,
                    p: 1,
                    borderLeft: '3px solid rgba(255,255,255,.4)'
                  }}>
                  <Typography sx={{ fontSize: 12, opacity: 0.65 }}>
                    {z.name || 'Anteil'} · {z.prozent.toFixed(2)}%
                  </Typography>
                  <Typography sx={{ fontSize: 14, fontWeight: 700, fontFamily: 'inherit' }}>
                    {eur(z.wert)}
                  </Typography>
                  <Typography sx={{ fontSize: 12, mt: 0.25, opacity: z.alsVermoegen ? 1 : 0.4 }}>
                    {z.alsVermoegen ? '✓ Als Vermögen' : '– nicht aktiviert'}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
          <Box
            sx={{ mt: 1.5, display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <Button
              size="small"
              onClick={() => onMeldung?.('Firmenwertermittlung exportiert', 'ok')}
              sx={{
                textTransform: 'none',
                color: '#fff',
                background: 'rgba(255,255,255,.15)',
                border: '1px solid rgba(255,255,255,.3)',
                fontWeight: 600
              }}>
              📋 In Unterlagen exportieren
            </Button>
            <Button
              size="small"
              onClick={uebertragen}
              sx={{
                textTransform: 'none',
                background: 'var(--ef-karte)',
                color: FARBE.lila,
                fontWeight: 700,
                '&:hover': { background: 'var(--ef-ton-lila)' }
              }}>
              🔗 Nach EasyBaufi übertragen
            </Button>
          </Box>
        </Box>
      ) : null}

      {serverStand ? (
        <ServerStand
          stand={serverStand}
          mitLookThrough={s.methode === 2 && s.lookThrough === true}
        />
      ) : null}
    </Karte>
  );
}
