// ─────────────────────────────────────────────────────────────────────────────
// Kreditvotum — PRE-CHECK-DIALOG (6 Kategorien / 23 Einzelchecks).
//
// Port von genKreditvotum / addVotumFeld / addBrokerAnmerkung /
// getBrokerAnmerkungen sowie der Blöcke Baukosten und Konditionierung
// (easybaufi-workflow.html L15510–15795, L15799–16002).
// Hinweis: addBrokerAnmerkung war im Original DOPPELT definiert (L15958 und
// L16136) — hier bereinigt zu genau einer Sammelfunktion.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { InfoTip } from '../../InfoTip';
import { liesPfad } from '../../feldWerkzeuge';
import { DISCLAIMER_BAUKOSTEN, DISCLAIMER_VOTUM, FARBEN } from './rechtstexte';
import {
  sammleVorgangsDaten,
  votumChecks,
  votumRisikohinweise,
  votumVollstaendigkeit
} from './votumPruefung';
import {
  BK_ART_OPTIONEN,
  BK_REGION_OPTIONEN,
  baukostenArtAusZweck,
  calcBaukosten,
  regionAusPlz
} from './baukosten';
import { KONDITION_RICHTUNGEN, ZINSBINDUNG_OPTIONEN, calcKonditionierung } from './konditionierung';

const BASIS = 'proAnalyse.pruefungen.votum';

// Erklärtexte der Blöcke Baukosten und Konditionierung (Infobutton-Sweep
// 03.08., Gruppe A11) — 1:1 aus dem easyhypo-Prototyp.
const INFO_BAUKOSTEN =
  'Bewertet ob die geplanten Bau-/Modernisierungskosten realistisch sind — basierend auf regionalen Baukostenindizes, Kostensteigerung der letzten Jahre und Wohnfläche. Unrealistische Kostenpläne sind ein häufiger Risikofaktor.';
const INFO_WOHNFLAECHE = 'Wohnfläche in m² — Basis für Baukosten-je-m²-Kalkulation.';
const INFO_KONDITIONIERUNG =
  'Hier wird die Kondition des Bankpartners aus Europace2 eingetragen. Das Tool empfiehlt ob der Vermittler die Kondition erhöhen oder senken sollte — basierend auf Risikolage, Beleihungsauslauf und Marktumfeld.';

const SCHWERE_FARBE = { hoch: FARBEN.rot, mittel: FARBEN.gelb, niedrig: FARBEN.g600 };

/**
 * Sammelt alle Berater-Anmerkungen ein: Inline-Felder je Prüfpunkt,
 * Kategorie-Zusatzfelder ('[Kategorie] Bezeichnung') und den Sonstiges-Block.
 * @returns {{label:string, text:string}[]}
 */
export function getBrokerAnmerkungen(daten, checks) {
  const anm = liesPfad(daten, `${BASIS}.anmerkungen`) ?? {};
  const zusatz = liesPfad(daten, `${BASIS}.zusatzfelder`) ?? [];
  const baukostenAnm = liesPfad(daten, `${BASIS}.baukostenAnmerkung`) ?? '';
  const sonstiges = liesPfad(daten, `${BASIS}.sonstiges`) ?? '';

  const liste = [];
  checks.forEach((kat) => {
    kat.felder.forEach((f, i) => {
      const t = anm[`${kat.id}-${i}`];
      if (t && String(t).trim())
        liste.push({ label: `${kat.kat} — ${f.label}`, text: String(t).trim() });
    });
  });
  zusatz.forEach((z) => {
    if (z?.text && String(z.text).trim()) {
      liste.push({
        label: `[${z.kat}] ${z.bezeichnung || 'Eigenes Feld'}`,
        text: String(z.text).trim()
      });
    }
  });
  if (String(baukostenAnm).trim()) {
    liste.push({ label: 'Baukostenplanung', text: String(baukostenAnm).trim() });
  }
  if (String(sonstiges).trim()) {
    liste.push({ label: 'Sonstiges', text: String(sonstiges).trim() });
  }

  return liste;
}

export default function VotumPreCheck({ offen, onSchliessen, daten, aendere, onStarten }) {
  const [neuesFeld, setNeuesFeld] = useState({});

  const d = useMemo(() => sammleVorgangsDaten(daten), [daten]);
  const checks = useMemo(() => votumChecks(d), [d]);
  const gesamt = votumVollstaendigkeit(checks);
  const risiken = votumRisikohinweise(d);

  const w = (k, fallback = '') => liesPfad(daten, `${BASIS}.${k}`) ?? fallback;
  const setz = (k, v) => aendere(`${BASIS}.${k}`, v === '' ? undefined : v);

  // ── Baukosten ────────────────────────────────────────────────────────────
  const bkArt = w('baukosten.art') || baukostenArtAusZweck(d.finanz.zweck, d.objekt.objektart);
  const bkRegion = w('baukosten.region') || regionAusPlz(d.objekt.plz);
  const bkWfl = w('baukosten.wohnflaeche', d.objekt.wohnflaeche || '');
  const bkKosten = w('baukosten.kosten', d.objekt.modernisierung || '');
  const bkPuffer = w('baukosten.puffer', 10);
  const bkGu = w('baukosten.gu', 'nein');

  const bk = calcBaukosten({
    art: bkArt,
    wohnflaeche: bkWfl,
    region: bkRegion,
    kosten: bkKosten,
    puffer: bkPuffer,
    gu: bkGu
  });

  // ── Konditionierung ──────────────────────────────────────────────────────
  const kond = calcKonditionierung({
    ep2Zins: w('kond.ep2Zins'),
    beleihungsauslauf: d.objekt.beleihungsauslauf,
    ekQuote: d.finanz.ekQuote,
    schufaScore: d.schufa.minScore,
    harteNeg: d.schufa.harteNeg,
    beschaeftigung: d.at1.beschaeft,
    probezeit: d.at1.probezeit,
    befristet: d.at1.befristet,
    zinsbindung: w('kond.zinsbindung'),
    darlehen: d.finanz.darlehensbetrag,
    tilgung: w('kond.tilgung', 2),
    richtung: w('kond.richtung', 'auto'),
    manuellerZins: w('kond.manuellerZins')
  });

  const feldHinzufuegen = (katId, katName) => {
    const eingabe = neuesFeld[katId];
    if (!eingabe?.bezeichnung) return;
    const bestand = liesPfad(daten, `${BASIS}.zusatzfelder`) ?? [];
    aendere(`${BASIS}.zusatzfelder`, [
      ...bestand,
      { kat: katName, bezeichnung: eingabe.bezeichnung, text: eingabe.text ?? '' }
    ]);
    setNeuesFeld({ ...neuesFeld, [katId]: { bezeichnung: '', text: '' } });
  };

  const zusatzfelder = liesPfad(daten, `${BASIS}.zusatzfelder`) ?? [];
  const anmerkungen = liesPfad(daten, `${BASIS}.anmerkungen`) ?? {};

  return (
    <Dialog open={!!offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontSize: 16, fontWeight: 800 }}>
        ⚖ Kreditvotum erstellen
        <Typography fontSize={12.5} color="text.secondary">
          Datenprüfung — bitte fehlende Angaben vor der Analyse ergänzen
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {/* Vollständigkeits-Balken */}
        <Box
          sx={{ background: '#ffffff' }}
          border={`1.5px solid ${FARBEN.gruenBrd}`}
          borderRadius="8px"
          p="12px 15px"
          mb={2}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.75}>
            <Typography fontSize={13.5} fontWeight={700} color={FARBEN.gruenD}>
              Datenvollständigkeit: {gesamt.pct} %
            </Typography>
            <Typography fontSize={12.5} color={FARBEN.g500}>
              {gesamt.okCount}/{gesamt.gesamt} vollständig · {gesamt.warnCount} Warnhinweise
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={gesamt.pct}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: FARBEN.g100,
              '& .MuiLinearProgress-bar': { bgcolor: gesamt.farbe }
            }}
          />
          <Typography fontSize={12.5} color={FARBEN.g600} mt={0.75}>
            {gesamt.text}
          </Typography>
        </Box>

        {/* Kategorien */}
        <Stack gap={1}>
          {checks.map((kat) => {
            const katOk = kat.felder.filter((f) => f.ok).length;
            const katWarn = kat.felder.filter((f) => f.warn).length;
            const alle = kat.felder.length;
            const brd = katOk === alle ? FARBEN.gruenBrd : katWarn > 0 ? FARBEN.gelbBrd : '#fca5a5';
            const bg = katOk === alle ? FARBEN.gruenBg : katWarn > 0 ? FARBEN.gelbBg : '#fff5f5';
            const col = katOk === alle ? FARBEN.gruenD : katWarn > 0 ? FARBEN.gelb : FARBEN.rot;

            return (
              <Box key={kat.id} bgcolor={bg} border={`1px solid ${brd}`} borderRadius="7px">
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  p="7px 12px"
                >
                  <Typography fontSize={14} fontWeight={700} color={col}>
                    {kat.kat}
                  </Typography>
                  <Typography fontSize={12.5} fontWeight={600} color={col}>
                    {katOk}/{alle} ✓{katWarn ? ` · ${katWarn} ⚠` : ''}
                  </Typography>
                </Stack>
                <Stack gap={0.5} p="0 12px 8px">
                  {kat.felder.map((f, i) => {
                    const fc = !f.ok ? FARBEN.rot : f.warn ? FARBEN.gelb : FARBEN.gruenD;
                    const zeichen = !f.ok ? '✕' : f.warn ? '⚠' : '✓';
                    const key = `${kat.id}-${i}`;

                    return (
                      <Stack
                        key={key}
                        direction={{ xs: 'column', sm: 'row' }}
                        alignItems={{ sm: 'flex-start' }}
                        gap={1}
                        p="5px 8px"
                        bgcolor="var(--ef-karte)"
                        borderRadius="5px"
                      >
                        <Typography fontSize={13.5} fontWeight={700} color={fc} width={14}>
                          {zeichen}
                        </Typography>
                        <Box flex="0 0 190px" minWidth={0}>
                          <Typography fontSize={13.5} color={FARBEN.g600} fontWeight={600}>
                            {f.label}
                          </Typography>
                          <Typography fontSize={12.5} color={fc} fontWeight={700}>
                            {f.val}
                          </Typography>
                        </Box>
                        <TextField
                          size="small"
                          fullWidth
                          multiline
                          placeholder="Anmerkung …"
                          value={anmerkungen[key] ?? ''}
                          onChange={(e) => setz(`anmerkungen.${key}`, e.target.value)}
                          inputProps={{ style: { fontSize: 12.5 } }}
                        />
                      </Stack>
                    );
                  })}

                  {/* Eigene Felder dieser Kategorie */}
                  {zusatzfelder
                    .map((z, idx) => ({ ...z, idx }))
                    .filter((z) => z.kat === kat.kat)
                    .map((z) => (
                      <Stack
                        key={z.idx}
                        direction="row"
                        gap={1}
                        p="5px 8px"
                        bgcolor="var(--ef-karte)"
                        borderRadius="5px"
                      >
                        <Chip
                          size="small"
                          label={z.bezeichnung}
                          sx={{ fontSize: 12, height: 24 }}
                        />
                        <TextField
                          size="small"
                          fullWidth
                          multiline
                          value={z.text ?? ''}
                          onChange={(e) => {
                            const kopie = [...zusatzfelder];
                            kopie[z.idx] = { ...kopie[z.idx], text: e.target.value };
                            aendere(`${BASIS}.zusatzfelder`, kopie);
                          }}
                          inputProps={{ style: { fontSize: 12.5 } }}
                        />
                        <Button
                          size="small"
                          color="error"
                          sx={{ minWidth: 32 }}
                          onClick={() =>
                            aendere(
                              `${BASIS}.zusatzfelder`,
                              zusatzfelder.filter((_, i2) => i2 !== z.idx)
                            )
                          }
                        >
                          <Icon icon="tabler:x" />
                        </Button>
                      </Stack>
                    ))}

                  <Stack direction="row" gap={1} alignItems="center">
                    <TextField
                      size="small"
                      placeholder="Eigenes Feld — Bezeichnung"
                      value={neuesFeld[kat.id]?.bezeichnung ?? ''}
                      onChange={(e) =>
                        setNeuesFeld({
                          ...neuesFeld,
                          [kat.id]: { ...(neuesFeld[kat.id] ?? {}), bezeichnung: e.target.value }
                        })
                      }
                      inputProps={{ style: { fontSize: 12.5 } }}
                    />
                    <Button
                      size="small"
                      startIcon={<Icon icon="tabler:plus" />}
                      sx={{ textTransform: 'none', fontSize: 12.5 }}
                      onClick={() => feldHinzufuegen(kat.id, kat.kat)}
                    >
                      Feld
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            );
          })}
        </Stack>

        {/* Baukosten */}
        <Box
          sx={{ background: '#ffffff' }}
          border="1.5px solid var(--ef-rahmen)"
          borderRadius="8px"
          p="12px 15px"
          mt={2}
        >
          <Typography fontSize={14} fontWeight={700} color="#6D28D9" mb={1.25}>
            🏗 Baukostenplanung &amp; Realisierungswahrscheinlichkeit
            <InfoTip text={INFO_BAUKOSTEN} />
          </Typography>
          <Grid container spacing={1.25} mb={1.25}>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                size="small"
                fullWidth
                label="Art des Vorhabens"
                value={bkArt}
                onChange={(e) => setz('baukosten.art', e.target.value)}
              >
                <MenuItem value="">
                  <em>– wählen –</em>
                </MenuItem>
                {BK_ART_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label={
                  <Box component="span">
                    Wohnfläche (m²)
                    <InfoTip text={INFO_WOHNFLAECHE} />
                  </Box>
                }
                value={bkWfl}
                onChange={(e) => setz('baukosten.wohnflaeche', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                size="small"
                fullWidth
                label="Region / Bundesland"
                value={bkRegion}
                onChange={(e) => setz('baukosten.region', e.target.value)}
              >
                {BK_REGION_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="Geplante Kosten (€)"
                value={bkKosten}
                onChange={(e) => setz('baukosten.kosten', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="Eingeplanter Puffer (%)"
                value={bkPuffer}
                onChange={(e) => setz('baukosten.puffer', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                size="small"
                fullWidth
                label="GU / Festpreisvertrag"
                value={bkGu}
                onChange={(e) => setz('baukosten.gu', e.target.value)}
              >
                <MenuItem value="ja">Ja — GU / Bauträger mit Festpreis</MenuItem>
                <MenuItem value="nein">Nein — Eigenregie / Einzelgewerke</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          {bk && (
            <Box
              bgcolor={bk.farben.bg}
              border={`1.5px solid ${bk.farben.brd}`}
              borderRadius="7px"
              p="10px 14px"
            >
              <Typography
                fontSize={12.5}
                color={FARBEN.g400}

                fontWeight={600}
                mb={0.5}
              >
                Realisierungswahrscheinlichkeit
              </Typography>
              <Stack direction="row" alignItems="center" gap={1.25} mb={1.25}>
                <LinearProgress
                  variant="determinate"
                  value={bk.prozent}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    flex: 1,
                    bgcolor: FARBEN.g200,
                    '& .MuiLinearProgress-bar': { bgcolor: bk.farben.col }
                  }}
                />
                <Typography
                  fontSize={16}
                  fontWeight={900}
                  color={bk.farben.col}
                  fontFamily="inherit"
                >
                  {bk.prozent} %
                </Typography>
                <Typography fontSize={14} fontWeight={700} color={bk.farben.col}>
                  {bk.text}
                </Typography>
              </Stack>
              {bk.midKosten > 0 && (
                <Grid container spacing={1} mb={1.25}>
                  {[
                    ['Richtwert Min.', bk.minKosten, false],
                    ['Richtwert Mittel', bk.midKosten, true],
                    ['Richtwert Max.', bk.maxKosten, false]
                  ].map(([label, wert, hervor]) => (
                    <Grid item xs={4} key={label}>
                      <Box
                        p="7px 10px"
                        bgcolor="var(--ef-karte)"
                        borderRadius="5px"
                        border={`${hervor ? 1.5 : 1}px solid ${hervor ? bk.farben.brd : FARBEN.border}`}
                        textAlign="center"
                      >
                        <Typography
                          fontSize={12}
                          color={FARBEN.g400}

                          fontWeight={600}
                        >
                          {label}
                        </Typography>
                        <Typography
                          fontSize={14}
                          fontWeight={700}
                          color={hervor ? bk.farben.col : FARBEN.g700}
                          fontFamily="inherit"
                        >
                          {Number(wert).toLocaleString('de-DE')} €
                        </Typography>
                        {hervor && (
                          <Typography fontSize={12} color={FARBEN.g400}>
                            {bk.richtwert.toLocaleString('de-DE')} €/m²
                          </Typography>
                        )}
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
              <Stack gap={0.5}>
                {bk.punkte.map((p, i) => (
                  <Typography key={i} fontSize={13.5} color={p.col} lineHeight={1.55}>
                    → {p.text}
                  </Typography>
                ))}
              </Stack>
              {bk.kostenMitPuffer > 0 && (
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  mt={1}
                  p="7px 10px"
                  bgcolor="var(--ef-karte)"
                  border={`1px solid ${FARBEN.border}`}
                  borderRadius="5px"
                >
                  <Typography fontSize={13.5} color={FARBEN.g600}>
                    Kalkulation inkl. {bk.puffer} % Puffer:
                  </Typography>
                  <Typography
                    fontSize={13.5}
                    fontWeight={700}
                    color={FARBEN.g700}
                    fontFamily="inherit"
                  >
                    {bk.kostenMitPuffer.toLocaleString('de-DE')} €
                  </Typography>
                </Stack>
              )}
              <Typography fontSize={12} color="text.secondary" mt={1}>
                {DISCLAIMER_BAUKOSTEN}
              </Typography>
            </Box>
          )}
          <TextField
            size="small"
            fullWidth
            multiline
            sx={{ mt: 1.25 }}
            placeholder="Anmerkung zur Baukostenplanung …"
            value={w('baukostenAnmerkung')}
            onChange={(e) => setz('baukostenAnmerkung', e.target.value)}
            inputProps={{ style: { fontSize: 12.5 } }}
          />
        </Box>

        {/* Automatische Risikohinweise */}
        <Box
          bgcolor={FARBEN.lilaBg}
          border="1.5px solid rgba(124,58,237,.3)"
          borderRadius="8px"
          p="11px 14px"
          mt={2}
        >
          <Typography fontSize={13.5} fontWeight={700} color={FARBEN.lila} mb={0.75}>
            💡 Automatische Risikohinweise
          </Typography>
          {risiken.length === 0 ? (
            <Typography fontSize={13.5} color={FARBEN.g600}>
              Keine automatischen Risikotreffer aus den erfassten Daten.
            </Typography>
          ) : (
            risiken.map((r, i) => (
              <Typography
                key={i}
                fontSize={13.5}
                color={SCHWERE_FARBE[r.schwere]}
                fontWeight={700}
                lineHeight={1.75}
              >
                ⚠ {r.text}
              </Typography>
            ))
          )}
          <Typography fontSize={12.5} color={FARBEN.g500} mt={0.5}>
            Das KI-Votum berücksichtigt alle erfassten Daten und Ihre manuellen Anmerkungen.
          </Typography>
        </Box>

        {/* Konditionierung */}
        <Box
          sx={{ background: '#ffffff' }}
          border="1.5px solid #fdba74"
          borderRadius="8px"
          p="12px 15px"
          mt={2}
        >
          <Typography fontSize={14} fontWeight={700} color={FARBEN.orange} mb={1.25}>
            📊 Konditionierung — Europace2 Bankpartner-Konditionen
            <InfoTip text={INFO_KONDITIONIERUNG} />
          </Typography>
          <Grid container spacing={1.25}>
            <Grid item xs={6} sm={3}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="EP2 Nominalzins (%)"
                inputProps={{ step: 0.01 }}
                value={w('kond.ep2Zins')}
                onChange={(e) => setz('kond.ep2Zins', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                size="small"
                fullWidth
                label="Bankpartner"
                value={w('kond.bank')}
                onChange={(e) => setz('kond.bank', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                select
                size="small"
                fullWidth
                label="Zinsbindung"
                value={w('kond.zinsbindung')}
                onChange={(e) => setz('kond.zinsbindung', e.target.value)}
              >
                <MenuItem value="">
                  <em>–</em>
                </MenuItem>
                {ZINSBINDUNG_OPTIONEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="Anfangstilgung (%)"
                inputProps={{ step: 0.1 }}
                value={w('kond.tilgung', 2)}
                onChange={(e) => setz('kond.tilgung', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="Manuell angepasster Zins (%)"
                inputProps={{ step: 0.01 }}
                value={w('kond.manuellerZins')}
                onChange={(e) => setz('kond.manuellerZins', e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                select
                size="small"
                fullWidth
                label="Richtung"
                value={w('kond.richtung', 'auto')}
                onChange={(e) => setz('kond.richtung', e.target.value)}
              >
                {KONDITION_RICHTUNGEN.map((o) => (
                  <MenuItem key={o.wert} value={o.wert}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {kond ? (
            <Box
              mt={1.5}
              p="10px 13px"
              bgcolor="var(--ef-karte)"
              border={`1px solid ${FARBEN.border}`}
              borderRadius="6px"
            >
              <Typography fontSize={14} fontWeight={700} color={FARBEN.orange} mb={0.75}>
                {kond.empfehlungstext}
              </Typography>
              <Stack direction="row" gap={2} flexWrap="wrap" mb={0.75}>
                <Chip size="small" label={`EP2 ${kond.basis.toFixed(2)} %`} sx={{ fontSize: 12.5 }} />
                <Chip
                  size="small"
                  label={`Empfehlung ${kond.empfohlen.toFixed(2)} %`}
                  sx={{ fontSize: 12.5 }}
                />
                {kond.rateEmpfohlen > 0 && (
                  <Chip
                    size="small"
                    label={`Rate ${kond.rateEmpfohlen.toLocaleString('de-DE')} €/Monat (${kond.rateDelta >= 0 ? '+' : ''}${kond.rateDelta} €)`}
                    sx={{ fontSize: 12.5 }}
                  />
                )}
              </Stack>
              {kond.begruendung.map((b, i) => (
                <Typography key={i} fontSize={13.5} color={b.col} lineHeight={1.55}>
                  → {b.text}
                </Typography>
              ))}
              <Typography fontSize={12} color="text.secondary" mt={0.75}>
                Erfahrungswerte des Vermittlers, keine Bankpreisliste — verbindlich ist allein das
                EP2-Angebot.
              </Typography>
            </Box>
          ) : (
            <Typography fontSize={12.5} color={FARBEN.g500} mt={1}>
              EP2-Nominalzins eintragen, um eine Konditionsempfehlung zu erhalten.
            </Typography>
          )}
        </Box>

        {/* Sonstiges */}
        <TextField
          size="small"
          fullWidth
          multiline
          minRows={2}
          sx={{ mt: 2 }}
          label="Weitere Felder / Sonstige Anmerkungen"
          value={w('sonstiges')}
          onChange={(e) => setz('sonstiges', e.target.value)}
        />

        <Typography fontSize={12} color="text.secondary" display="block" mt={2}>
          {DISCLAIMER_VOTUM}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button sx={{ textTransform: 'none' }} onClick={onSchliessen}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          startIcon={<Icon icon="tabler:sparkles" />}
          sx={{ textTransform: 'none' }}
          onClick={() => onStarten?.(getBrokerAnmerkungen(daten, checks))}
        >
          Votum jetzt erstellen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
