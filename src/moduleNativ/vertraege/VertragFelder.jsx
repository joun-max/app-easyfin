/**
 * ── Generischer Renderer der Sparten-Detailmasken ────────────────────────────
 *
 * Übernahme von easyhypo/components/VertragFormular.jsx (dort die Exporte
 * FeldInput / DetailSektion / cleanDetails / sektionKey) — gleiche Logik,
 * gleiche Speicherform, aber in MUI gebaut, damit der Bereich aussieht wie die
 * übrigen Reiter der Kundenansicht (kontaktdaten, adressen, angebote).
 *
 * Aufrufer: VertragFormular.jsx (Anlage) und VertragDetail.jsx (Anzeige +
 * Bearbeiten). Die Schemata kommen aus spartenDetails/ (68 Masken, 1:1-Port).
 *
 * SPEICHERFORM (unverändert gegenüber easyhypo — der Bestand muss in beiden
 * Oberflächen gleich gelesen werden):
 *   vertrag.details[<sparte>] = {
 *     <feld.key>: Wert,                       // nicht wiederholbare Sektionen: FLACH
 *     s<idx>_<slug-des-titels>: [ {…}, {…} ]  // wiederholbare Sektionen: Array
 *   }
 * Der Index im Sektionsschlüssel verhindert Slug-Kollisionen zweier gleich
 * betitelter Sektionen.
 */
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  Typography
} from '@mui/material';

import { CsSelect, CsTextField } from '@/@core/components/styledComponents';

/** Slug wie in easyhypo (components/VertragFormular.jsx). */
const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/** Speicher-Schlüssel wiederholbarer Sektionen (index-präfixiert). */
export const sektionKey = (idx, titel) => `s${idx}_${slug(titel)}`;

let _rid = 0;
const rid = () => `r${++_rid}`; // stabile Row-Id für wiederholbare Detailzeilen

/** _rowId ist nur UI-State — vor dem Speichern aus den Detailzeilen entfernen. */
export const cleanDetails = (d) =>
  Object.fromEntries(
    Object.entries(d ?? {}).map(([k, v]) => [
      k,
      Array.isArray(v) ? v.map(({ _rowId, ...rest }) => rest) : v
    ])
  );

const KEINE_ANGABE = 'keine Angabe';

const fmtDatum = (s) =>
  !s ? null : Number.isNaN(Date.parse(s)) ? s : new Date(s).toLocaleDateString('de-DE');

export const fmtEur = (x) =>
  `${Number(x).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/** Anzeigewert eines Detail-Felds (View-Modus, wörtlich wie easyhypo). */
export function feldAnzeige(feld, value) {
  if (feld.typ === 'checkbox') return value ? 'Ja' : value === false ? 'Nein' : null;
  if (value === null || value === undefined || value === '') return null;
  if (feld.typ === 'eur') return fmtEur(value);
  if (feld.typ === 'prozent') return `${Number(value).toLocaleString('de-DE')} %`;
  if (feld.typ === 'datum') return fmtDatum(value);
  if (feld.typ === 'zahl') {
    return `${Number(value).toLocaleString('de-DE')}${feld.einheit ? ` ${feld.einheit}` : ''}`;
  }

  return String(value);
}

/* ── Eingabe ──────────────────────────────────────────────────────────────── */

/** Ein Eingabefeld gemäss Feldtyp (text|zahl|eur|prozent|datum|textarea|select|checkbox). */
export function FeldInput({ feld, value, onChange }) {
  if (feld.typ === 'textarea') {
    return (
      <CsTextField
        fullWidth
        multiline
        minRows={2}
        size="small"
        placeholder={feld.placeholder}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  if (feld.typ === 'select') {
    return (
      <FormControl fullWidth size="small">
        <CsSelect
          displayEmpty
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          renderValue={(gewaehlt) => (gewaehlt ? String(gewaehlt) : '— wählen —')}
        >
          <MenuItem value="">— wählen —</MenuItem>
          {(feld.optionen ?? []).map((o) => (
            <MenuItem key={o} value={o}>
              {o}
            </MenuItem>
          ))}
        </CsSelect>
      </FormControl>
    );
  }

  if (feld.typ === 'checkbox') {
    return (
      <Checkbox checked={!!value} onChange={(e) => onChange(e.target.checked)} sx={{ p: 0.5 }} />
    );
  }

  const numerisch = feld.typ === 'eur' || feld.typ === 'prozent' || feld.typ === 'zahl';
  const suffix = feld.typ === 'eur' ? '€' : feld.typ === 'prozent' ? '%' : feld.einheit;

  return (
    <CsTextField
      fullWidth
      size="small"
      type={feld.typ === 'datum' ? 'date' : numerisch ? 'number' : 'text'}
      placeholder={feld.placeholder}
      value={value ?? ''}
      onChange={(e) =>
        onChange(numerisch ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)
      }
      InputProps={
        suffix
          ? { endAdornment: <InputAdornment position="end">{suffix}</InputAdornment> }
          : undefined
      }
      InputLabelProps={feld.typ === 'datum' ? { shrink: true } : undefined}
    />
  );
}

function DetailFeldEingabe({ feld, value, onChange }) {
  const spalten = feld.spalten ?? 1;

  return (
    <Grid item xs={12} sm={spalten >= 3 ? 12 : spalten === 2 ? 8 : 4}>
      <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
        {feld.label}
        {feld.ergaenzt ? ' *' : ''}
      </Typography>
      <FeldInput feld={feld} value={value} onChange={onChange} />
    </Grid>
  );
}

/**
 * Eine Sektion im Bearbeiten-Modus. Wiederholbare Sektionen bekommen
 * „+ hinzufügen" / „× entfernen" — wie in easyhypo.
 */
export function DetailSektionEingabe({ sektion, idx, det, setDet }) {
  const sk = sektionKey(idx, sektion.titel);

  if (sektion.wiederholbar) {
    const rows = Array.isArray(det[sk]) ? det[sk] : [];
    const setRows = (next) => setDet({ ...det, [sk]: next });

    return (
      <Box mt={3}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography as="p" variant="label1">
            {sektion.titel}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="mdi:plus" />}
            onClick={() => setRows([...rows, { _rowId: rid() }])}
          >
            hinzufügen
          </Button>
        </Stack>
        {rows.length === 0 && (
          <Typography as="p" variant="body2" color="text.secondary">
            Noch kein Eintrag.
          </Typography>
        )}
        {rows.map((row, i) => (
          <Box
            key={row._rowId ?? i}
            sx={{ border: '1px solid var(--ef-rahmen)', borderRadius: '4px', p: 2, mb: 1.5 }}
          >
            <Grid container spacing={2}>
              {sektion.felder.map((feld) => (
                <DetailFeldEingabe
                  key={feld.key}
                  feld={feld}
                  value={row[feld.key]}
                  onChange={(v) =>
                    setRows(rows.map((r, j) => (j === i ? { ...r, [feld.key]: v } : r)))
                  }
                />
              ))}
            </Grid>
            <Box textAlign="right" mt={1}>
              <Button
                size="small"
                color="error"
                onClick={() => setRows(rows.filter((_, j) => j !== i))}
              >
                × entfernen
              </Button>
            </Box>
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box mt={3}>
      <Typography as="p" variant="label1" sx={{ mb: 1 }}>
        {sektion.titel}
      </Typography>
      <Grid container spacing={2}>
        {sektion.felder.map((feld) => (
          <DetailFeldEingabe
            key={feld.key}
            feld={feld}
            value={det[feld.key]}
            onChange={(v) => setDet({ ...det, [feld.key]: v })}
          />
        ))}
      </Grid>
    </Box>
  );
}

/* ── Anzeige ──────────────────────────────────────────────────────────────── */

function AnzeigeFeld({ feld, value }) {
  const txt = feldAnzeige(feld, value);
  const spalten = feld.spalten ?? 1;

  return (
    <Grid item xs={12} sm={spalten >= 3 ? 12 : spalten === 2 ? 8 : 4}>
      <Typography as="p" variant="label2" color="text.secondary">
        {feld.label}
      </Typography>
      <Typography as="p" variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
        {txt ?? (
          <Box component="span" sx={{ color: 'text.disabled' }}>
            {KEINE_ANGABE}
          </Box>
        )}
      </Typography>
    </Grid>
  );
}

/** Eine Sektion read-only (leere Felder erscheinen als „keine Angabe"). */
export function AnzeigeSektion({ sektion, idx, det }) {
  const rows = sektion.wiederholbar
    ? Array.isArray(det[sektionKey(idx, sektion.titel)])
      ? det[sektionKey(idx, sektion.titel)]
      : []
    : null;

  return (
    <Box mt={3}>
      <Typography as="p" variant="label1" sx={{ mb: 1 }}>
        {sektion.titel}
        {sektion.wiederholbar ? ` (${rows.length})` : ''}
      </Typography>
      {sektion.wiederholbar ? (
        rows.length === 0 ? (
          <Typography as="p" variant="body2" color="text.disabled">
            Noch kein Eintrag.
          </Typography>
        ) : (
          rows.map((row, i) => (
            <Box
              key={i}
              sx={{
                border: '1px solid var(--ef-rahmen)',
                borderRadius: '4px',
                p: 2,
                mb: 1.5,
                backgroundColor: 'var(--ef-flaeche)'
              }}
            >
              <Grid container spacing={2}>
                {sektion.felder.map((feld) => (
                  <AnzeigeFeld key={feld.key} feld={feld} value={row[feld.key]} />
                ))}
              </Grid>
            </Box>
          ))
        )
      ) : (
        <Grid container spacing={2}>
          {sektion.felder.map((feld) => (
            <AnzeigeFeld key={feld.key} feld={feld} value={det[feld.key]} />
          ))}
        </Grid>
      )}
    </Box>
  );
}
