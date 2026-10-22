// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Refinanzierungs-Profil einer Darlehenskarte.
// Nativ-Port von buildRefiWidgetForDarlehen() und
// openBankRefinanzierungModal() aus
// C:/dev/easyhypo-cowork/public/easybaufi-workflow.html (Z. 18731–18930).
//
// Aufbau wie im Original:
//   • Kopfzeile (aufklappbar) mit FK-Mittelzins und Marge,
//   • Mosaik  FK-Mittelzins · EK-Anteil × Kosten · Gross-Marge · Netto nach EK,
//   • Stacked-Bar der Refi-Quellen-Anteile mit Legende,
//   • Quelle / Stand / Vermittler-Notiz,
//   • Verhandlungs-Argument bei negativer bzw. ≥ 1 %-Punkt Marge,
//   • Modal zum Erfassen des Profils (Quick-Templates, Anteile, Marktzinsen).
//
// NEU gegenüber dem Original (Martins Auftrag „Anschlussfinanzierungs-
// Betrachtung"): das Szenario zum Zinsbindungsende — Restschuld bei
// Bindungsende, frei wählbarer Szenario-Zins (vorbelegt aus dem Referenzzins
// des Zinsdifferenz-Blocks bzw. dem Bundesbank-Import) und die daraus
// folgende neue Rate für die gewünschte Restlaufzeit.
//
// Datenhaltung: die Profile liegen als Liste unter
// proAnalyse.bankRefinanzierungen — dieselbe Liste, die glaeubigerOptionen()
// bereits als Gläubiger-Quelle liest.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import { calcPMT, euro2 } from '../../proAnalyseRechnen';
import { InfoTip } from './BilanzBausteine';
import { P } from './bilanzDatenquelle';
import { FARBE } from './bilanzKonstanten';
import {
  REFI_ARGUMENT_NEGATIV,
  REFI_ARGUMENT_POSITIV,
  REFI_HINWEIS_QUELLE,
  REFI_PROFILE_TEMPLATES,
  REFI_PROFIL_LEER,
  REFI_QUELLEN,
  anteilSumme,
  darlehenMarge,
  findeRefiProfil,
  margeFarbe,
  mittelRefiZins
} from './refiKatalog';

const MONO = 'inherit';
const PFAD = `${P}.bankRefinanzierungen`;
const p2 = (v) => (v == null ? '–' : `${Number(v).toFixed(2)} %`);

const TIP_ANSCHLUSS =
  'Betrachtung zum Ende der Sollzinsbindung: Welche Restschuld ist dann noch offen, und ' +
  'welche Rate ergibt sich, wenn zu einem angenommenen Zins prolongiert oder umgeschuldet ' +
  'wird? Der Szenario-Zins ist mit dem Referenzzins aus dem Zinsdifferenz-Block vorbelegt ' +
  '(bei Bundesbank-Import also mit einem echten Marktsatz) — er ist frei überschreibbar und ' +
  'ausdrücklich KEINE Zinsprognose.';

// jur. Freigabe offen — rechtsnaher Hinweistext der Anschluss-Betrachtung.
const ANSCHLUSS_HINWEIS =
  'Modellrechnung mit frei gewähltem Szenario-Zins — keine Zinsprognose und kein Angebot. ' +
  'Die tatsächlichen Konditionen der Anschlussfinanzierung stehen erst bei Prolongation fest.';

function MosaikKachel({ label, wert, farbe, rand }) {
  return (
    <Box
      borderRadius="5px"
      p="7px 10px"
      bgcolor="rgba(255,255,255,.6)"
      border="1px solid rgba(0,0,0,.08)"
      borderLeft={`3px solid ${rand}`}
    >
      <Typography
        fontSize={13.5}
        fontWeight={700}

        letterSpacing=".05em"
        color={farbe}
        mb="2px"
      >
        {label}
      </Typography>
      <Typography fontSize={14} fontWeight={800} fontFamily={MONO} color={farbe}>
        {wert}
      </Typography>
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Modal: Refi-Profil erfassen / bearbeiten
   ═══════════════════════════════════════════════════════════════════════════ */

function RefiProfilModal({ offen, schliessen, bankName, profil, marktzinsen, speichern }) {
  const [entwurf, setEntwurf] = React.useState(null);

  React.useEffect(() => {
    if (!offen) return;
    setEntwurf(
      profil
        ? { ...profil, anteile: { ...(profil.anteile ?? {}) } }
        : {
            bankName,
            bankTyp: '',
            anteile: {},
            quelleInfo: '',
            standDatum: new Date().toISOString().slice(0, 10),
            vermittlerNotizen: '',
            bestaetigtVon: ''
          }
    );
  }, [offen, profil, bankName]);

  if (!entwurf) return null;

  const setzeAnteil = (key, wert) =>
    setEntwurf((e) => ({ ...e, anteile: { ...e.anteile, [key]: Number(wert) || 0 } }));
  const vorlage = (key) =>
    setEntwurf((e) => ({
      ...e,
      bankTyp: key,
      anteile: { ...REFI_PROFILE_TEMPLATES[key].anteile }
    }));

  const summe = anteilSumme(entwurf.anteile);

  return (
    <Dialog open={offen} onClose={schliessen} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{ background: FARBE.primaer, color: '#fff' }}
      >
        <Typography fontSize={16} fontWeight={800}>
          🏦 Refinanzierungs-Profil: {bankName || '–'}
        </Typography>
        <Typography fontSize={14} sx={{ opacity: 0.85 }}>
          Vermittler-Beobachtung — wird perspektivisch in EasyWissen / BIBi AI konsolidiert
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        {/* Quick-Templates */}
        <Box
          p="10px 13px"
          bgcolor="var(--ef-ton-blau)"
          border="1px solid #bfdbfe"
          borderRadius="5px"
          mb={2}
        >
          <Typography
            fontSize={14}
            fontWeight={700}
            color="var(--ef-ton-text-blau)"

            letterSpacing=".05em"
            mb={0.75}
          >
            ⚡ Quick-Start: Typisches Profil übernehmen
          </Typography>
          <Stack direction="row" gap={0.5} flexWrap="wrap">
            {Object.entries(REFI_PROFILE_TEMPLATES).map(([key, t]) => (
              <Button
                key={key}
                size="small"
                variant="outlined"
                onClick={() => vorlage(key)}
                sx={{ textTransform: 'none', fontSize: 14, py: 0.25 }}
              >
                {t.label}
              </Button>
            ))}
          </Stack>
        </Box>

        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              select
              size="small"
              fullWidth
              label="Banktyp"
              value={entwurf.bankTyp ?? ''}
              onChange={(e) => setEntwurf((x) => ({ ...x, bankTyp: e.target.value }))}
            >
              <MenuItem value="">
                <em>– wählen –</em>
              </MenuItem>
              {Object.entries(REFI_PROFILE_TEMPLATES).map(([k, t]) => (
                <MenuItem key={k} value={k}>
                  {t.label}
                </MenuItem>
              ))}
              <MenuItem value="sonstig">Sonstig / Spezial</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              fullWidth
              type="date"
              label="Stand der Information"
              InputLabelProps={{ shrink: true }}
              value={String(entwurf.standDatum ?? '').slice(0, 10)}
              onChange={(e) => setEntwurf((x) => ({ ...x, standDatum: e.target.value }))}
            />
          </Grid>
        </Grid>

        <Stack direction="row" alignItems="baseline" justifyContent="space-between" mb={0.75}>
          <Typography
            fontSize={14}
            fontWeight={700}
            color="text.secondary"

            letterSpacing=".05em"
          >
            Refinanzierungs-Quellen (Anteile in %)
          </Typography>
          <Typography
            fontSize={14}
            fontFamily={MONO}
            fontWeight={700}
            color={summe === 100 ? 'var(--ef-ton-text-gruen)' : '#EA580C'}
          >
            Σ: {summe} %
          </Typography>
        </Stack>

        <Grid container spacing={1} mb={2}>
          {Object.entries(REFI_QUELLEN).map(([key, q]) => (
            <Grid item xs={12} sm={6} key={key}>
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
                p="7px 10px"
                bgcolor="var(--ef-karte)"
                border="1px solid var(--ef-rahmen)"
                borderLeft={`3px solid ${q.farbe}`}
                borderRadius="4px"
              >
                <Typography fontSize={16}>{q.icon}</Typography>
                <Box minWidth={0} flex={1}>
                  <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)">
                    {q.label}
                    <InfoTip text={q.beschreibung} />
                  </Typography>
                  {q.nurFuer ? (
                    <Typography fontSize={13.5} color={FARBE.orange}>
                      Nur für: {q.nurFuer}
                    </Typography>
                  ) : null}
                </Box>
                <TextField
                  size="small"
                  type="number"
                  value={entwurf.anteile?.[key] ?? 0}
                  onChange={(e) => setzeAnteil(key, e.target.value)}
                  sx={{ width: 84 }}
                  inputProps={{ min: 0, max: 100, step: 1, style: { textAlign: 'right' } }}
                />
              </Stack>
            </Grid>
          ))}
        </Grid>

        <TextField
          size="small"
          fullWidth
          label="Quelle der Information"
          placeholder="z.B. Geschäftsbericht 2024, Vermittler-Gespräch, Branchen-Schätzung"
          InputLabelProps={{ shrink: true }}
          value={entwurf.quelleInfo ?? ''}
          onChange={(e) => setEntwurf((x) => ({ ...x, quelleInfo: e.target.value }))}
          sx={{ mb: 1.5 }}
        />
        <TextField
          size="small"
          fullWidth
          multiline
          rows={3}
          label="Vermittler-Notizen / Beobachtungen"
          placeholder="Eigene Beobachtungen zur Refi-Strategie dieser Bank — wird in EasyWissen konsolidiert"
          InputLabelProps={{ shrink: true }}
          value={entwurf.vermittlerNotizen ?? ''}
          onChange={(e) => setEntwurf((x) => ({ ...x, vermittlerNotizen: e.target.value }))}
        />

        <Box component="details" mt={2}>
          <Box component="summary" sx={{ cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
            📈 Verwendete Marktzinsen
          </Box>
          <Box
            mt={0.75}
            p="8px 11px"
            bgcolor="var(--ef-flaeche)"
            border="1px solid var(--ef-rahmen)"
            borderRadius="4px"
          >
            {Object.entries(marktzinsen).map(([k, v]) => (
              <Stack key={k} direction="row" justifyContent="space-between">
                <Typography fontSize={14}>{k}</Typography>
                <Typography fontSize={14} fontFamily={MONO} fontWeight={600}>
                  {Number(v).toFixed(2)} %
                </Typography>
              </Stack>
            ))}
            <Typography fontSize={13.5} color="text.secondary" fontStyle="italic" mt={0.75}>
              Pfandbrief-, Senior- und ABS-Sätze folgen dem Bundesbank-Import aus dem
              Zinsdifferenz-Block; die übrigen Werte sind Erfahrungswerte und vom Vermittler zu
              pflegen.
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" justifyContent="flex-end" gap={1} mt={2}>
          <Button size="small" onClick={schliessen} sx={{ textTransform: 'none' }}>
            Abbrechen
          </Button>
          <Button
            size="small"
            variant="contained"
            sx={{ textTransform: 'none' }}
            onClick={() => {
              speichern(entwurf);
              schliessen();
            }}
          >
            🏦 Refi-Profil speichern
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Anschlussfinanzierungs-Szenario zum Zinsbindungsende
   ═══════════════════════════════════════════════════════════════════════════ */

function AnschlussSzenario({ d, live, vorbelegung }) {
  const restschuld = live.restschuldBindungsende;
  const restMonateVertrag = Math.max(
    0,
    Math.round((Number(d?.laufzeitJahre) || 0) * 12) - live.monateBindung
  );
  const [zins, setZins] = React.useState('');
  const [jahre, setJahre] = React.useState('');

  const zinsEffektiv = zins === '' ? Number(vorbelegung) || 0 : Number(zins) || 0;
  const jahreEffektiv =
    jahre === ''
      ? Math.max(1, Math.round((restMonateVertrag || 240) / 12))
      : Math.max(1, Number(jahre) || 1);
  const monate = Math.round(jahreEffektiv * 12);

  const neueRate =
    restschuld > 0 && zinsEffektiv > 0 && monate > 0
      ? calcPMT(restschuld, zinsEffektiv / 100 / 12, monate)
      : 0;
  const alteRate = Number(live.rate) || 0;
  const delta = neueRate - alteRate;

  if (!(restschuld > 0)) {
    return (
      <Typography fontSize={14} color="text.secondary" fontStyle="italic">
        Für das Szenario werden Darlehensbetrag, Sollzins, Rate, Zinsbindung und Zinsbindungsbeginn
        benötigt.
      </Typography>
    );
  }

  return (
    <Box>
      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={6} md={3}>
          <Box
            p="7px 10px"
            bgcolor="var(--ef-karte)"
            border="1px solid var(--ef-rahmen)"
            borderRadius="5px"
          >
            <Typography
              fontSize={13.5}
              fontWeight={700}
              color="text.secondary"

            >
              Restschuld bei Bindungsende
            </Typography>
            <Typography
              fontSize={14}
              fontWeight={800}
              fontFamily={MONO}
              color={FARBE.primaerDunkel}
            >
              {euro2(restschuld)}
            </Typography>
            <Typography fontSize={13.5} color="text.secondary">
              {live.zinsbindungBis || '– kein Datum –'}
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            type="number"
            label="Szenario-Zins p.a."
            placeholder={String(vorbelegung ?? '')}
            InputLabelProps={{ shrink: true }}
            value={zins}
            onChange={(e) => setZins(e.target.value)}
            helperText={
              zins === ''
                ? `Vorbelegt: ${p2(vorbelegung)} (Referenzzins)`
                : 'Manuell gesetzt — Feld leeren nutzt wieder den Referenzzins'
            }
            FormHelperTextProps={{ sx: { fontSize: 13.5, mx: 0 } }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            type="number"
            label="Neue Laufzeit (Jahre)"
            placeholder={String(Math.max(1, Math.round((restMonateVertrag || 240) / 12)))}
            InputLabelProps={{ shrink: true }}
            value={jahre}
            onChange={(e) => setJahre(e.target.value)}
            helperText={`Restlaufzeit lt. Vertrag: ${restMonateVertrag} M`}
            FormHelperTextProps={{ sx: { fontSize: 13.5, mx: 0 } }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Box
            p="7px 10px"
            bgcolor="var(--ef-karte)"
            border="1px solid var(--ef-rahmen)"
            borderRadius="5px"
          >
            <Typography
              fontSize={13.5}
              fontWeight={700}
              color="text.secondary"

            >
              Neue Rate mtl.
            </Typography>
            <Typography
              fontSize={14}
              fontWeight={800}
              fontFamily={MONO}
              color={delta > 0 ? '#DC2626' : 'var(--ef-ton-text-gruen)'}
            >
              {euro2(neueRate)}
            </Typography>
            <Typography fontSize={13.5} color={delta > 0 ? '#DC2626' : 'var(--ef-ton-text-gruen)'}>
              {alteRate > 0
                ? `${delta >= 0 ? '+' : ''}${euro2(delta)} gegenüber heute`
                : 'Keine heutige Rate erfasst'}
            </Typography>
          </Box>
        </Grid>
      </Grid>
      <Typography fontSize={13.5} color="text.secondary" mt={1}>
        {ANSCHLUSS_HINWEIS}
      </Typography>
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Widget
   ═══════════════════════════════════════════════════════════════════════════ */

export default function RefiProfilBlock({ daten, aendere, d, live, marktzinsen }) {
  const [offen, setOffen] = React.useState(false);
  const [modalOffen, setModalOffen] = React.useState(false);

  const profile = React.useMemo(() => {
    const roh = liesPfad(daten, PFAD);

    return Array.isArray(roh) ? roh : [];
  }, [daten]);

  const bankName = d?.geber ?? '';
  const profil = findeRefiProfil(profile, bankName);
  const marge = darlehenMarge(d, profile, marktzinsen);
  const rechnung = profil ? mittelRefiZins(profil, marktzinsen) : null;

  const speichern = (entwurf) => {
    const idx = profile.findIndex((r) => String(r?.bankName ?? '') === String(entwurf.bankName));
    const neu =
      idx >= 0
        ? profile.map((r, i) => (i === idx ? { ...r, ...entwurf } : r))
        : [...profile, entwurf];
    aendere(PFAD, neu);
  };

  // Szenario-Zins-Vorbelegung: Referenzzins der Karte, sonst Pfandbriefsatz.
  const vorbelegung = live.referenzzins > 0 ? live.referenzzins : marktzinsen.pfandbrief;

  const margeF = margeFarbe(marge?.marge);

  return (
    <Box mt={1.25}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        flexWrap="wrap"
        p="7px 11px"
        borderRadius="5px"
        sx={{
          cursor: 'pointer',
          background: profil ? FARBE.primaer : '#F5F7F9',
          border: profil ? 'none' : '1px dashed var(--ef-rahmen-stark)',
          color: profil ? '#fff' : 'text.secondary'
        }}
        onClick={() => setOffen((o) => !o)}
      >
        <Icon icon={offen ? 'tabler:chevron-down' : 'tabler:chevron-right'} width={14} />
        <Typography fontSize={14} fontWeight={700} color="inherit">
          🏦 Refinanzierungs-Profil{' '}
          <Box component="span" fontWeight={400} sx={{ opacity: 0.85 }}>
            {bankName || '–'}
            {profil ? '' : ' — keine Daten erfasst'}
          </Box>
        </Typography>
        <Box ml="auto" />
        {profil ? (
          <Typography fontSize={14} fontWeight={700} fontFamily={MONO} color="inherit">
            {p2(rechnung?.mittelzins)} FK ·{' '}
            {marge?.marge != null
              ? `${marge.marge >= 0 ? '+' : ''}${marge.marge.toFixed(2)}% Marge`
              : '–'}
          </Typography>
        ) : null}
      </Stack>

      <Collapse in={offen} unmountOnExit>
        <Box
          mt={1}
          p="11px 13px"
          bgcolor="var(--ef-flaeche)"
          border="1px solid #d1fae5"
          borderRadius="5px"
        >
          {!profil ? (
            <Box
              p="10px 13px"
              bgcolor="var(--ef-ton-gelb)"
              border="1px solid #fde68a"
              borderRadius="5px"
            >
              <Typography fontSize={14} color="var(--ef-ton-text-gelb)" mb={1}>
                {REFI_PROFIL_LEER(bankName)}
              </Typography>
              <Button
                size="small"
                variant="contained"
                sx={{ textTransform: 'none', fontSize: 14 }}
                onClick={() => setModalOffen(true)}
                disabled={!bankName}
              >
                + Refi-Profil anlegen
              </Button>
              {!bankName ? (
                <Typography fontSize={13.5} color="text.secondary" mt={0.75}>
                  Erst den Darlehensgeber erfassen — das Profil hängt am Banknamen.
                </Typography>
              ) : null}
            </Box>
          ) : (
            <>
              {/* Mosaik */}
              <Box
                display="grid"
                gridTemplateColumns={{ xs: '1fr 1fr', md: 'repeat(4,1fr)' }}
                gap={1}
                mb={1.25}
              >
                <MosaikKachel
                  label="FK-Mittelzins"
                  wert={p2(rechnung?.mittelzins)}
                  farbe="#0F766E"
                  rand="#0d9488"
                />
                <MosaikKachel
                  label="EK-Anteil × Kosten"
                  wert={`${rechnung?.ekAnteil ?? 0}% × ${rechnung?.ekKosten ?? 0}%`}
                  farbe="var(--ef-ton-text-gelb)"
                  rand="#d97706"
                />
                <MosaikKachel
                  label="Gross-Marge"
                  wert={
                    marge?.marge != null
                      ? `${marge.marge >= 0 ? '+' : ''}${marge.marge.toFixed(2)}%`
                      : '–'
                  }
                  farbe={margeF}
                  rand={margeF}
                />
                <MosaikKachel
                  label="Netto nach EK"
                  wert={
                    marge?.nettoMarge != null
                      ? `${marge.nettoMarge >= 0 ? '+' : ''}${marge.nettoMarge.toFixed(2)}%`
                      : '–'
                  }
                  farbe={
                    marge?.nettoMarge < 0 ? 'var(--ef-ton-text-rot)' : 'var(--ef-ton-text-gruen)'
                  }
                  rand={marge?.nettoMarge < 0 ? '#dc2626' : '#16a34a'}
                />
              </Box>

              {/* Stacked-Bar der Anteile */}
              <Typography
                fontSize={13.5}
                fontWeight={700}

                letterSpacing=".05em"
                color="text.secondary"
                mb={0.5}
              >
                Refinanzierungs-Quellen-Anteile
              </Typography>
              <Stack
                direction="row"
                height={24}
                borderRadius="4px"
                overflow="hidden"
                border="1px solid var(--ef-rahmen)"
              >
                {(rechnung?.details ?? []).map((dt) => (
                  <Tooltip
                    key={dt.key}
                    title={`${dt.label} · ${dt.anteil}% · ${dt.zins.toFixed(2)}%${dt.istEk ? ' (EK-Kosten)' : ' (Marktzins)'}`}
                  >
                    <Box
                      flex={dt.anteil}
                      bgcolor={REFI_QUELLEN[dt.key]?.farbe ?? '#94a3b8'}
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      overflow="hidden"
                      sx={{ borderRight: '1px solid rgba(255,255,255,.3)' }}
                    >
                      <Typography fontSize={13.5} fontWeight={700} color="#fff" noWrap>
                        {dt.anteil > 7 ? `${dt.anteil}%` : ''}
                      </Typography>
                    </Box>
                  </Tooltip>
                ))}
              </Stack>
              <Stack direction="row" gap={1} flexWrap="wrap" mt={0.75} mb={1.25}>
                {(rechnung?.details ?? []).map((dt) => (
                  <Stack key={dt.key} direction="row" alignItems="center" gap={0.5}>
                    <Box
                      width={8}
                      height={8}
                      borderRadius="2px"
                      bgcolor={REFI_QUELLEN[dt.key]?.farbe ?? '#94a3b8'}
                    />
                    <Typography fontSize={13.5} color="text.secondary">
                      {dt.label} {dt.anteil}% × {dt.zins.toFixed(2)}%
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              {/* Quelle / Stand / Notiz */}
              <Box
                p="8px 11px"
                bgcolor="var(--ef-karte)"
                border="1px solid var(--ef-rahmen)"
                borderRadius="5px"
              >
                <Typography fontSize={14} color="text.secondary">
                  <b>Quelle:</b> {profil.quelleInfo || '–'} · Stand {profil.standDatum || '–'}
                </Typography>
                {profil.vermittlerNotizen ? (
                  <Typography fontSize={14} color="text.secondary" mt="3px">
                    <b>Vermittler-Notiz:</b> {profil.vermittlerNotizen}
                  </Typography>
                ) : null}
              </Box>

              {/* Verhandlungs-Argument */}
              {marge?.marge != null && marge.marge < 0 ? (
                <Box
                  mt={1}
                  p="8px 11px"
                  bgcolor="var(--ef-ton-rot)"
                  border="1px solid #fca5a5"
                  borderRadius="5px"
                >
                  <Typography fontSize={14} color="var(--ef-ton-text-rot)">
                    💬 <b>Verhandlungs-Argument:</b>{' '}
                    {REFI_ARGUMENT_NEGATIV(marge.sollzins, rechnung.mittelzins.toFixed(2))}
                  </Typography>
                </Box>
              ) : null}
              {marge?.marge != null && marge.marge >= 1 ? (
                <Box
                  mt={1}
                  p="8px 11px"
                  bgcolor="var(--ef-ton-gruen)"
                  border="1px solid #86efac"
                  borderRadius="5px"
                >
                  <Typography fontSize={14} color="var(--ef-ton-text-gruen)">
                    💬 <b>Verhandlungs-Argument:</b>{' '}
                    {REFI_ARGUMENT_POSITIV(
                      marge.sollzins,
                      rechnung.mittelzins.toFixed(2),
                      marge.marge.toFixed(2)
                    )}
                  </Typography>
                </Box>
              ) : null}

              <Stack direction="row" gap={1} alignItems="center" mt={1} flexWrap="wrap">
                <Button
                  size="small"
                  variant="contained"
                  sx={{ textTransform: 'none', fontSize: 14 }}
                  onClick={() => setModalOffen(true)}
                >
                  ✏ Profil bearbeiten
                </Button>
                <Typography fontSize={13.5} color="text.secondary" fontStyle="italic">
                  {REFI_HINWEIS_QUELLE}
                </Typography>
              </Stack>
            </>
          )}

          {/* Anschlussfinanzierung zum Zinsbindungsende */}
          <Box mt={1.5} pt={1.5} borderTop="1px solid #d1fae5">
            <Stack direction="row" alignItems="center" gap={0.5} mb={1} flexWrap="wrap">
              <Typography
                fontSize={14}
                fontWeight={700}

                letterSpacing=".05em"
                color={FARBE.primaerDunkel}
              >
                ⏱ Anschlussfinanzierung zum Zinsbindungsende
              </Typography>
              <InfoTip text={TIP_ANSCHLUSS} />
              {live.referenzzinsQuelle === 'importiert' ? (
                <Chip
                  size="small"
                  label="Szenario-Zins aus Bundesbank-Import"
                  sx={{
                    height: 18,
                    fontSize: 13.5,
                    bgcolor: 'var(--ef-ton-blau)',
                    color: FARBE.primaerDunkel
                  }}
                />
              ) : null}
            </Stack>
            <AnschlussSzenario d={d} live={live} vorbelegung={vorbelegung} />
          </Box>
        </Box>
      </Collapse>

      <RefiProfilModal
        offen={modalOffen}
        schliessen={() => setModalOffen(false)}
        bankName={bankName}
        profil={profil}
        marktzinsen={marktzinsen}
        speichern={speichern}
      />
    </Box>
  );
}
