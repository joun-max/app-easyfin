// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Berechnungsergebnis je Darlehen als Kachel-Mosaik.
//
// HERKUNFT: 1:1 aus ImmoKreditAnalyse.jsx herausgezogen (dort lag die Box
// unterhalb des gemeinsamen DarlehenEditors und listete ALLE Darlehen des
// Falls). Sie wird jetzt JE OBJEKT gezeigt — mit denselben Kennzahlen aus
// analysiereDarlehen()/restschuldAmpel() (proAnalyseRechnen.js), also ohne
// eigene Rechenlogik.
//
// OPTIK: EasyFin-Suite statt Original-Gradient — weiße Karte, 1 px
// divider-Rahmen, Kennzahl-Kacheln auf #F8FAFC, Werte in Mono, Ampelfarbe nur
// am linken Rand der betroffenen Kachel. Die Nummerierung folgt dem echten
// Index in proAnalyse.immoDarlehen, damit „Darlehen 3" hier und in der
// Editor-Karte dieselbe Position bezeichnet.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import {
  addMonths,
  analysiereDarlehen,
  euro,
  euro2,
  restschuldAmpel
} from '../../proAnalyseRechnen';
// Zinsdifferenz/Referenzzins aus DERSELBEN Rechenquelle wie die Editor-Karte
// (Martin 18.08.2026: „wo ist … ertragskalkulation für die bank,
// refinanzierungszinssatz?") — keine zweite Logik.
import { Feld, darlehenLive } from './DarlehenEditor';
import { InfoTip } from './BilanzBausteine';
import { FARBE } from './bilanzKonstanten';


// Erklärtexte je Kachel — Kurzfassungen der Original-Tooltips.
const KACHEL_INFO = {
  annuitaet:
    'Rechnerische Monatsrate (PMT) aus Darlehensbetrag, Sollzins und Laufzeit — Vergleichswert zur erfassten Rate.',
  rate: 'Erfasste Monatsrate — mit ihr rechnen Tilgungsverlauf, Restschuld und alle Live-Werte.',
  restschuld:
    'Noch offene Darlehensschuld zum heutigen Stichtag — live aus dem Tilgungsverlauf. Kann aus EP2 importiert oder manuell überschrieben werden.',
  tilgungssatz:
    'Tilgungssatz bezogen auf die AKTUELLE Restschuld. Bei Annuitätendarlehen wächst der Tilgungsanteil über die Laufzeit, weil der Zinsanteil sinkt — live berechnet.',
  bindungBis:
    'Ende der Sollzinsbindung — bis dahin ist der Sollzins vertraglich fest, danach folgt Anschlussfinanzierung oder Prolongation.',
  laufzeitende:
    'Voraussichtliches Ende der gesamten Darlehenslaufzeit — Zeitpunkt der vollständigen Rückzahlung bei gleichbleibender Tilgung.',
  monateGelaufen: 'Bereits vergangene Monate seit Zinsbindungsbeginn (m_past).',
  gesamtzinsen:
    'Summe aller Zinszahlungen über die geplante Laufzeit: Rate × Monate − Darlehensbetrag.',
  monateBis:
    'Restliche Monate der Sollzinsbindung ab heute — das Zeitfenster bis zur Anschlussfinanzierung.',
  par489:
    '§ 489 Abs. 1 Nr. 2 BGB: Bei mehr als 10 Jahren Zinsbindung ist das Darlehen 10 Jahre nach vollständigem Empfang mit 6 Monaten Frist OHNE Vorfälligkeitsentschädigung kündbar.',
  rref: 'Referenzzins = Refinanzierungssatz der Bank am Kapitalmarkt (z. B. Pfandbriefrendite). Sollzins − Referenzzins ergibt die Bankmarge.',
  marge: 'Sollzins − Referenzzins = Bruttomarge der Bank pro Jahr auf die Restschuld.',
  ertragBindung:
    'Kumulierte Zinsdifferenz über die gesamte Sollzinsbindung — näherungsweise die gesamte Zinsmarge der Bank für die Bindungsfrist.',
  ertragOffen:
    'Noch ausstehende Zinsmarge (Σ gesamt − Σ bisher) — relevant für Vorfälligkeit und Wechselargumentation bei Ablösung heute.'
};

// Jede Kennzahl im Feld-Design der Darlehenskarte (Martin 18.08.2026:
// „dieses design … ist viel besser … bitte alles daraufhin anpassen"):
// MUI-Outlined mit Label im Rahmen, Eck-Badge der Herkunft, ℹ-Hover.
function Kachel({ label, wert, tag, info }) {
  return (
    <Feld
      label={label}
      hinweis={info}
      wert={wert}
      readonly
      hintergrund="var(--ef-flaeche-stark)"
      herkunft={tag}
      onCommit={() => {}}
    />
  );
}

/**
 * @param {Array} props.sicht  [{ eintrag, index }] aus objektSicherheiten.js
 *                             (echter Index = Nummer der Darlehenskarte)
 */
export default function DarlehenErgebnisMosaik({ sicht }) {
  const liste = Array.isArray(sicht) ? sicht : [];
  if (liste.length === 0) return null;

  return (
    <>
      {liste.map(({ eintrag: d, index }) => {
        const a = analysiereDarlehen(d);
        if (!a.ok)
          return (
            <Box
              key={d?.id ?? index}
              border={1}
              borderColor="divider"
              borderRadius="8px"
              bgcolor="var(--ef-flaeche)"
              p={1.5}
              mb={1.5}
            >
              <Stack direction="row" alignItems="center" gap={0.75}>
                <Icon icon="tabler:calculator-off" width={15} color={FARBE.grau} />
                <Typography fontSize={14} color="text.secondary">
                  Darlehen {index + 1}: Berechnung nicht möglich — Darlehensbetrag, Sollzins und
                  Laufzeit erfassen.
                </Typography>
              </Stack>
            </Box>
          );
        const ampel = restschuldAmpel(a.restschuldDiff);
        // Zinsbindungs-/Ertragswerte (Martin 18.08.2026: „wo ist noch die zu
        // laufenden monate bis zinsbindungsende, sonderkündigungszeitpunkt
        // nach 10 jahren …, ertragskalkulation für die bank,
        // refinanzierungszinssatz?").
        const live = darlehenLive(d);
        const monateBisBindung = Math.max(0, live.monateBindung - live.mPast);
        // § 489 Abs. 1 Nr. 2 BGB: bei Zinsbindung > 10 Jahre ist das Darlehen
        // 10 Jahre nach Vollauszahlung mit 6 Monaten Frist kündbar — auch mit
        // hergeleitetem Zinsbindungsbeginn (live.bindStart).
        const par489 = live.par489Moeglich
          ? {
              zehnJahre: addMonths(live.bindStart, 120),
              kuendbarZum: addMonths(live.bindStart, 126)
            }
          : null;
        const hatRef = live.referenzzinsQuelle !== 'leer';

        return (
          <Box
            key={d?.id ?? index}
            border={1}
            borderColor="divider"
            borderRadius="8px"
            bgcolor="var(--ef-karte)"
            p={1.75}
            mb={1.5}
          >
            <Stack direction="row" alignItems="center" gap={0.75} mb={1}>
              <Icon icon="tabler:calculator" width={16} color={FARBE.primaer} />
              <Typography
                fontSize={14}
                fontWeight={700}

                letterSpacing=".05em"
                color={FARBE.primaerDunkel}
              >
                Berechnungsergebnis — Darlehen {index + 1}
                {d?.geber ? ` · ${d.geber}` : ''}
              </Typography>
            </Stack>
            <Grid container spacing={1}>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Annuität (berechnet)"
                  info={KACHEL_INFO.annuitaet}
                  wert={euro2(a.rateBerechnet)}
                  tag="live"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Rate (angesetzt)"
                  info={KACHEL_INFO.rate}
                  wert={euro2(a.rate)}
                  tag={Number(d?.rate) > 0 ? 'erfasst' : 'live'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Restschuld heute"
                  info={KACHEL_INFO.restschuld}
                  wert={euro2(a.rsAktuell)}
                  tag={
                    a.quelle === 'manuell' ? 'manuell' : a.quelle === 'importiert' ? 'ep2' : 'live'
                  }
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Akt. Tilgungssatz"
                  info={KACHEL_INFO.tilgungssatz}
                  wert={
                    live.tilgungssatzAktuell == null
                      ? '–'
                      : `${live.tilgungssatzAktuell.toFixed(3)} %`
                  }
                  tag="live"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Zinsbindung bis"
                  info={KACHEL_INFO.bindungBis}
                  wert={a.zinsbindungBis || '–'}
                  tag={d?.bindEnd || d?.zinsbindungBis ? 'erfasst' : 'live'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Laufzeitende"
                  info={KACHEL_INFO.laufzeitende}
                  wert={a.laufzeitende || '–'}
                  tag={d?.laufzeitende ? 'erfasst' : 'live'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Monate gelaufen"
                  info={KACHEL_INFO.monateGelaufen}
                  wert={String(a.monatePast)}
                  tag="live"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Gesamtzinsen (Plan)"
                  info={KACHEL_INFO.gesamtzinsen}
                  wert={euro(a.gesamtzins)}
                  tag="live"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Monate bis Bindungsende"
                  info={KACHEL_INFO.monateBis}
                  wert={`${monateBisBindung} M`}
                  tag="live"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="§ 489 Sonderkündigung"
                  info={KACHEL_INFO.par489}
                  wert={
                    par489 ? `kündbar zum ${par489.kuendbarZum}` : 'entfällt (Bindung bis 10 J.)'
                  }
                  farbe={par489 ? FARBE.amber : undefined}
                  tag="live"
                />
              </Grid>
            </Grid>

            {/* Ertragskalkulation der Bank — Zinsdifferenz gegen den
                Refinanzierungszins (dieselben Werte wie im Zinsdifferenz-Block
                der Darlehenskarte). */}
            <Typography
              fontSize={13.5}
              fontWeight={700}

              letterSpacing=".05em"
              color="var(--ef-ton-text-gelb)"
              mt={1.25}
              mb={0.5}
            >
              Ertragskalkulation Bank (Zinsdifferenz)
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Refinanzierungszins (r_ref)"
                  info={KACHEL_INFO.rref}
                  wert={hatRef ? `${live.referenzzins.toLocaleString('de-DE')} %` : '– erfassen'}
                  tag={
                    live.referenzzinsQuelle === 'importiert'
                      ? 'ep2'
                      : live.referenzzinsQuelle === 'manuell'
                        ? 'manuell'
                        : undefined
                  }
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Bankmarge p.a."
                  info={KACHEL_INFO.marge}
                  wert={hatRef ? `${live.marge >= 0 ? '+' : ''}${live.marge.toFixed(2)} %` : '–'}
                  tag={hatRef ? 'live' : undefined}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Σ Bankertrag Bindung"
                  info={KACHEL_INFO.ertragBindung}
                  wert={hatRef ? euro2(live.zinsdiffBindung) : '–'}
                  tag={hatRef ? 'live' : undefined}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel
                  label="Aussteh. Ertrag (heute → Ende)"
                  info={KACHEL_INFO.ertragOffen}
                  wert={hatRef ? euro2(live.zinsdiffFuture) : '–'}
                  tag={hatRef ? 'live' : undefined}
                />
              </Grid>
            </Grid>
            {!hatRef ? (
              <Typography fontSize={13.5} color="text.secondary" mt={0.5}>
                Refinanzierungszins in der Darlehenskarte erfassen oder per Bundesbank-Import laden
                — dann rechnen Bankmarge und Ertragskalkulation live.
              </Typography>
            ) : null}
            {/* Annuität ≠ angesetzte Rate erklären (Martin 18.08.2026: „aber
                hier sind ganz andere daten berechnet. annuität berechnet?
                angesetzt?") — gerechnet wird mit der ERFASSTEN Rate. */}
            {Number(d?.rate) > 0 && Math.abs(a.rateBerechnet - a.rate) > 1 ? (
              <Typography fontSize={13.5} mt={1} color="text.secondary">
                Die erfasste Rate ({euro2(a.rate)}) weicht von der rechnerischen Annuität (
                {euro2(a.rateBerechnet)}) ab — z. B. durch Tilgungssatzwechsel oder Sonderkondition.
                Alle Live-Werte rechnen mit der erfassten Rate.
              </Typography>
            ) : null}
            {a.quelle === 'manuell' && (
              <Typography fontSize={13.5} mt={1} color="text.secondary">
                Restschuld-Abgleich: {euro2(a.restschuldDiff)} —{' '}
                <Box component="span" sx={{ color: ampel.farbe, fontWeight: 700 }}>
                  {ampel.text}
                </Box>
              </Typography>
            )}
          </Box>
        );
      })}
    </>
  );
}
