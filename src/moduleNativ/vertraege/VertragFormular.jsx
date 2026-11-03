/**
 * ── Vertrags-/Antragserfassung ───────────────────────────────────────────────
 *
 * Übernahme von easyhypo/components/VertragFormular.jsx — ein generisches
 * Formular für alle drei Anlage-Wege (Fremdvertrag · eigener Antrag ·
 * servicierter Antrag), gebaut in MUI. Alle Beschriftungen und Hinweise sind
 * WÖRTLICH aus dem Original übernommen:
 *   „Sparte / Produktart" · „Vertragsdaten" · „Gesellschaft" ·
 *   „Produkt / Tarif" · „Vertrags-/VS-Nummer" · „Status" · „Beitrag (€)" ·
 *   „Zahlweise" · „Beginn" · „Ablauf" · „Objekt / Bezeichnung" ·
 *   „Bestandsübertragung / Maklerauftrag gewünscht" · „Notizen" ·
 *   „• Mindestangaben — offene Felder gelb, beim Speichern fehlende rot markiert."
 *
 * Die Sparte kommt aus sparten.js (80 Sparten, 62 mit bd-Code); existiert ein
 * Detailschema (spartenDetails/), rendert VertragFelder.jsx darunter die
 * „versicherten Risiken"-Maske.
 *
 * Gespeichert wird über datenquelle.vertragAnlegen() → POST /api/vertraege.
 */
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  Grid,
  ListSubheader,
  MenuItem,
  Stack,
  Typography
} from '@mui/material';

import { CsSelect, CsTextField } from '@/@core/components/styledComponents';

import { vertragAnlegen } from './datenquelle';
import { GESELLSCHAFTEN } from './gesellschaftenKatalog';
import { anbieterFuerSparte } from './produktanbieter';
import { getSparte, SPARTEN_GRUPPEN, spartenNachGruppe } from './sparten';
import { getDetailSchema } from './spartenDetails';
import { cleanDetails, DetailSektionEingabe } from './VertragFelder';
import { getVertragstyp, VERTRAGSSTATUS, ZAHLWEISEN } from './vertragMeta';
import { pruefeVsn } from './vsnFormate';

/** Mindestangaben — wörtlich wie in easyhypo. */
const MINDEST = ['sparte', 'gesellschaft', 'nummer', 'beginn', 'beitrag'];
const MINDEST_LABEL = {
  sparte: 'Sparte',
  gesellschaft: 'Gesellschaft',
  nummer: 'Vertrags-/VS-Nummer',
  beginn: 'Beginn',
  beitrag: 'Beitrag'
};

export default function VertragFormular({
  externeKundeId,
  kundenProfil,
  vertragstyp,
  onSaved,
  onCancel
}) {
  const meta = getVertragstyp(vertragstyp) ?? { label: 'Vertrag', value: vertragstyp };
  const istFremd = vertragstyp === 'fremd';

  const [f, setF] = useState({
    sparte: '',
    gesellschaft: '',
    produkt: '',
    nummer: '',
    status: 'aktiv',
    beitrag: '',
    zahlweise: 'jaehrlich',
    beginn: '',
    ablauf: '',
    objekt: '',
    bestandsuebertragung: false,
    notizen: ''
  });
  const [det, setDet] = useState({});
  const [speichert, setSpeichert] = useState(false);
  const [fehler, setFehler] = useState('');
  const [fehlt, setFehlt] = useState([]); // beim Speichern fehlende Mindestangaben
  const [vsnInfo, setVsnInfo] = useState(null);

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const gruppen = useMemo(() => spartenNachGruppe(), []);
  const schema = f.sparte ? getDetailSchema(f.sparte) : undefined;
  const sparteLabel = f.sparte ? getSparte(f.sparte)?.label : '';
  const anbieterVorschlaege = useMemo(
    () => anbieterFuerSparte(f.sparte, GESELLSCHAFTEN),
    [f.sparte]
  );

  // Detailwerte bei Sparte-Wechsel zurücksetzen (wie easyhypo).
  useEffect(() => {
    setDet({});
  }, [f.sparte]);

  /** Farbmarkierung der Mindestangaben: gelb = offen, rot = beim Speichern gefehlt. */
  const mindSx = (key) =>
    fehlt.includes(key)
      ? { '& .MuiOutlinedInput-root': { backgroundColor: 'var(--ef-ton-rot)' } }
      : f[key] === '' || f[key] === null || f[key] === undefined
        ? { '& .MuiOutlinedInput-root': { backgroundColor: 'var(--ef-ton-gelb)' } }
        : {};

  async function speichern() {
    const offen = MINDEST.filter((k) => f[k] === '' || f[k] === null || f[k] === undefined);
    setFehlt(offen);
    if (offen.includes('sparte') || offen.includes('gesellschaft')) {
      setFehler(`Mindestangaben fehlen: ${offen.map((k) => MINDEST_LABEL[k]).join(', ')}`);

      return;
    }
    setFehler(
      offen.length
        ? `Hinweis — Mindestangaben noch offen: ${offen.map((k) => MINDEST_LABEL[k]).join(', ')}`
        : ''
    );
    setSpeichert(true);
    try {
      const angelegt = await vertragAnlegen({
        externeKundeId,
        // Profilfelder für die AUTO-BRÜCKE: hat der Kunde noch keine
        // Bestandszuordnung, legt der Server sie beim Speichern selbst an
        // (POST /api/vertraege → brueckeAnlegenFuerAnlage).
        profil: kundenProfil ?? undefined,
        vertragstyp,
        sparte: f.sparte,
        gesellschaft: f.gesellschaft || undefined,
        produkt: f.produkt || undefined,
        nummer: f.nummer || undefined,
        status: f.status,
        beitrag: f.beitrag === '' ? undefined : Number(f.beitrag),
        zahlweise: f.zahlweise,
        beginn: f.beginn || undefined,
        ablauf: f.ablauf || undefined,
        objekt: f.objekt || undefined,
        bestandsuebertragung: istFremd ? !!f.bestandsuebertragung : undefined,
        notizen: f.notizen || undefined,
        details: schema ? { [f.sparte]: cleanDetails(det) } : undefined
      });
      onSaved?.(angelegt);
    } catch (e) {
      setFehler(e?.message || 'Speichern fehlgeschlagen – bitte erneut versuchen.');
    } finally {
      setSpeichert(false);
    }
  }

  return (
    <Box>
      <Typography as="p" variant="body2" color="text.secondary" mb={2}>
        <Box
          component="span"
          onClick={() => onCancel?.()}
          sx={{ cursor: 'pointer', color: 'primary.main' }}
        >
          Verträge
        </Box>{' '}
        / Typ wählen / <b>{meta.label}</b>
      </Typography>

      <Card sx={{ p: 3 }}>
        <Stack direction="row" alignItems="center" gap={2} mb={3}>
          <Chip label={meta.label} size="small" color="primary" />
          {sparteLabel && (
            <Typography as="p" variant="body2" color="text.secondary">
              {sparteLabel}
            </Typography>
          )}
        </Stack>

        {/* Sparte */}
        <Box mb={3} sx={{ maxWidth: 460 }}>
          <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
            Sparte / Produktart <span style={{ color: '#F9A825', fontWeight: 900 }}>•</span>
          </Typography>
          <FormControl fullWidth size="small" sx={mindSx('sparte')}>
            <CsSelect
              displayEmpty
              value={f.sparte}
              onChange={(e) => set('sparte', e.target.value)}
              renderValue={(v) => (v ? (getSparte(v)?.label ?? v) : '— Sparte wählen —')}
            >
              <MenuItem value="">— Sparte wählen —</MenuItem>
              {SPARTEN_GRUPPEN.map((g) => [
                <ListSubheader key={`g-${g}`}>{g}</ListSubheader>,
                ...gruppen[g].map((s) => (
                  <MenuItem key={s.key} value={s.key}>
                    {s.label}
                    {s.pro ? ' ◆' : ''}
                  </MenuItem>
                ))
              ])}
            </CsSelect>
          </FormControl>
        </Box>

        {/* Allgemeine Vertragsdaten */}
        <Typography as="p" variant="label1" sx={{ }}>
          Vertragsdaten
        </Typography>
        <Typography as="p" variant="body2" sx={{ color: '#b26a00', mb: 2 }}>
          • Mindestangaben — offene Felder gelb, beim Speichern fehlende rot markiert.
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Gesellschaft <span style={{ color: '#F9A825', fontWeight: 900 }}>•</span>
            </Typography>
            <Autocomplete
              freeSolo
              size="small"
              options={anbieterVorschlaege}
              value={f.gesellschaft}
              onInputChange={(_, wert) => set('gesellschaft', wert ?? '')}
              renderInput={(params) => (
                <CsTextField
                  {...params}
                  placeholder="Produktanbieter"
                  sx={mindSx('gesellschaft')}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Produkt / Tarif
            </Typography>
            <CsTextField
              fullWidth
              size="small"
              value={f.produkt}
              onChange={(e) => set('produkt', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Vertrags-/VS-Nummer <span style={{ color: '#F9A825', fontWeight: 900 }}>•</span>
            </Typography>
            <CsTextField
              fullWidth
              size="small"
              placeholder="wird an die Gesellschaft angepasst"
              value={f.nummer}
              sx={mindSx('nummer')}
              onChange={(e) => set('nummer', e.target.value)}
              onBlur={() => {
                const p = pruefeVsn(f.gesellschaft, f.nummer);
                if (p.normalisiert && p.normalisiert !== f.nummer) set('nummer', p.normalisiert);
                setVsnInfo(f.nummer ? p : null);
              }}
            />
            {vsnInfo?.status === 'ok' && (
              <Typography as="p" variant="body2" sx={{ color: '#1f7a33' }}>
                ✓ Format passt zur Gesellschaft
              </Typography>
            )}
            {vsnInfo?.status === 'hinweis' && (
              <Typography as="p" variant="body2" sx={{ color: '#b26a00' }}>
                {vsnInfo.hinweis}
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Status
            </Typography>
            <FormControl fullWidth size="small">
              <CsSelect value={f.status} onChange={(e) => set('status', e.target.value)}>
                {VERTRAGSSTATUS.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </CsSelect>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Beitrag (€) <span style={{ color: '#F9A825', fontWeight: 900 }}>•</span>
            </Typography>
            <CsTextField
              fullWidth
              size="small"
              type="number"
              placeholder="0,00"
              value={f.beitrag}
              sx={mindSx('beitrag')}
              onChange={(e) => set('beitrag', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Zahlweise
            </Typography>
            <FormControl fullWidth size="small">
              <CsSelect value={f.zahlweise} onChange={(e) => set('zahlweise', e.target.value)}>
                {ZAHLWEISEN.map((z) => (
                  <MenuItem key={z.value} value={z.value}>
                    {z.label}
                  </MenuItem>
                ))}
              </CsSelect>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Beginn <span style={{ color: '#F9A825', fontWeight: 900 }}>•</span>
            </Typography>
            <CsTextField
              fullWidth
              size="small"
              type="date"
              value={f.beginn}
              sx={mindSx('beginn')}
              InputLabelProps={{ shrink: true }}
              onChange={(e) => set('beginn', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Ablauf
            </Typography>
            <CsTextField
              fullWidth
              size="small"
              type="date"
              value={f.ablauf}
              InputLabelProps={{ shrink: true }}
              onChange={(e) => set('ablauf', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
              Objekt / Bezeichnung
            </Typography>
            <CsTextField
              fullWidth
              size="small"
              placeholder="z. B. versichertes Objekt"
              value={f.objekt}
              onChange={(e) => set('objekt', e.target.value)}
            />
          </Grid>
        </Grid>

        {istFremd && (
          <FormControlLabel
            sx={{ mt: 2 }}
            control={
              <Checkbox
                checked={f.bestandsuebertragung}
                onChange={(e) => set('bestandsuebertragung', e.target.checked)}
              />
            }
            label="Bestandsübertragung / Maklerauftrag gewünscht"
          />
        )}

        {/* Sparte-spezifische Detailmaske (generisch) */}
        {f.sparte &&
          (schema ? (
            <Box mt={4} pt={1} sx={{ borderTop: '1px solid var(--ef-rahmen)' }}>
              <Typography as="p" variant="label1" sx={{ }}>
                Details – {sparteLabel}
              </Typography>
              {schema.sektionen.map((sektion, idx) => (
                <DetailSektionEingabe
                  key={idx}
                  sektion={sektion}
                  idx={idx}
                  det={det}
                  setDet={setDet}
                />
              ))}
            </Box>
          ) : (
            <Box
              mt={3}
              sx={{
                backgroundColor: 'var(--ef-flaeche)',
                border: '1px solid var(--ef-rahmen)',
                borderRadius: '4px',
                p: 2
              }}
            >
              <Typography as="p" variant="body2" color="text.secondary">
                Für „{sparteLabel}" ist noch keine Detailmaske hinterlegt – die allgemeinen
                Vertragsdaten genügen.
              </Typography>
            </Box>
          ))}

        <Box mt={3}>
          <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
            Notizen
          </Typography>
          <CsTextField
            fullWidth
            multiline
            minRows={2}
            size="small"
            value={f.notizen}
            onChange={(e) => set('notizen', e.target.value)}
          />
        </Box>

        <Stack direction="row" justifyContent="flex-end" alignItems="center" gap={2} mt={4}>
          {fehler && (
            <Typography as="p" variant="body2" color="error">
              {fehler}
            </Typography>
          )}
          <Button variant="outlined" onClick={() => onCancel?.()}>
            Abbrechen
          </Button>
          <Button
            variant="contained"
            disabled={speichert}
            startIcon={<Icon icon="mdi:content-save-outline" />}
            onClick={speichern}
          >
            {speichert ? 'Speichern…' : `${meta.label} speichern`}
          </Button>
        </Stack>
      </Card>
    </Box>
  );
}
