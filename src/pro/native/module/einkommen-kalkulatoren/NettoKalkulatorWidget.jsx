// ─────────────────────────────────────────────────────────────────────────────
// NettoKalkulatorWidget — blaues Widget unter dem Beschäftigungs-Select je AT
// (Nativ-Port von atColHtml Z. 3415–3444 + atBeschaeftChange Z. 10429–10480).
// Enthält:
//   · MINDEST-NETTO (laut AV) und REALIST. Ø-NETTO (inkl. nachhaltiger Zulagen)
//   · Badge „N Monate · analysiert" + Nachhaltigkeits-Statuszeile
//   · Button „Nachweise hochladen & analysieren" → NettoKalkulatorDialog
//   · Jahres-Netto-Hinweis für Selbständige/Freiberufler (÷ 12)
//   · Mini-/Midijob-Plausibilisierung
//   · „Selbstständig seit" mit 24-Monats-Regel
//   · Fachhinweis je Beschäftigungsart
// Das Hauptfeld financialData.monthlyIncome bleibt die führende Größe;
// nettoMin/nettoAvg liegen unter proAnalyse.einkommen.<at>.
// ─────────────────────────────────────────────────────────────────────────────
//
// EasyFin-Design (Martin 30.09.2026: „dieses ist auch noch nicht das design von
// easyfin nativ, bitte anpassen, kein claude design"): AbschnittKarte mit
// blauem Kopf statt dunklem Farbverlauf + Emoji, Standard-TextField-Labels
// statt Versalien-Minischrift, Hinweise als ruhige HinweisBox. Datenpfade,
// Übernahme-Logik und Rechenkern unverändert.
import React, { useState } from 'react';
import { Box, Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import AbschnittKarte, { EF_BLAU, HinweisBox } from '../../AbschnittKarte';
import { liesPfad } from '../../feldWerkzeuge';
import BeschaeftigungHinweis from './BeschaeftigungHinweis';
import NettoKalkulatorDialog from './NettoKalkulatorDialog';
import SelbstaendigenNettoBlock from './SelbstaendigenNettoBlock';
import {
  NETTO_EINHEIT,
  NETTO_TITEL,
  checkMiniMidi,
  checkSelbstSeit,
  ekPfadAt,
  beschaeftSchluessel,
  kalkulatorSichtbar,
  nettoIstJahreswert,
  nettoMonat
} from './einkommenRechnen';

const BLAU = EF_BLAU;
const BLAU_D = '#016192';
const SELBST_ARTEN = ['selbststaendig', 'freiberufler'];

function BetragsFeld({ label, wert, onCommit }) {
  const [entwurf, setEntwurf] = useState(wert ?? '');
  React.useEffect(() => setEntwurf(wert ?? ''), [wert]);
  return (
    <Box flex={1} minWidth={220}>
      <TextField
        size="small"
        type="number"
        fullWidth
        label={label}
        // Label immer oben: leer würde es sonst mit „€ / Monat" kollidieren.
        InputLabelProps={{ shrink: true }}
        value={entwurf}
        onChange={(e) => setEntwurf(e.target.value)}
        onBlur={() => {
          const neu = entwurf === '' ? undefined : Number(entwurf);
          if (neu !== (wert ?? undefined)) onCommit(neu);
        }}
        InputProps={{
          endAdornment: <InputAdornment position="end">€ / Monat</InputAdornment>,
          sx: { fontSize: 15, fontWeight: 600 }
        }}
      />
    </Box>
  );
}

/**
 * Übernahme aus dem Kalkulator (Original nkUebernehmen) — EIN Weg für das
 * Widget und das Werkzeug-Modul unter Prüfungen (WerkzeugeBlock):
 * 'min'   → minNetto in nettoMin UND ins Hauptfeld
 * 'avg'   → avgNetto in nettoAvg UND ins Hauptfeld
 * 'beide' → beide Zusatzfelder, Hauptfeld bleibt auf dem Mindest-Netto
 */
export function nettoUebernehmen({ aendere, atSchluessel, atBasis, modus, ergebnis: r }) {
  if (!r) return;
  if (modus === 'min' || modus === 'beide') aendere(ekPfadAt(atSchluessel, 'minimumNetIncome'), r.minNetto);
  if (modus === 'avg' || modus === 'beide') aendere(ekPfadAt(atSchluessel, 'averageNetIncome'), r.avgNetto);
  if (modus === 'min' || modus === 'beide')
    aendere(`${atBasis}.financialData.monthlyIncome`, r.minNetto);
  if (modus === 'avg') aendere(`${atBasis}.financialData.monthlyIncome`, r.avgNetto);
}

export default function NettoKalkulatorWidget({
  atSchluessel,
  atBasis,
  nummer,
  daten,
  aendere,
  // Antrags-Id — Akte-Matching und EasyDocs-Ablage im Dialog (optional).
  fallId
}) {
  const [dialogOffen, setDialogOffen] = useState(false);

  const beschaeftEnum = liesPfad(daten, `${atBasis}.financialData.occupation.@type`);
  const schluessel = beschaeftSchluessel(beschaeftEnum);
  const nettoRoh = liesPfad(daten, `${atBasis}.financialData.monthlyIncome`);
  const steuerId = liesPfad(daten, `${atBasis}.financialData.taxId`);
  const vorname = liesPfad(daten, `${atBasis}.personData.person.firstName`) ?? '';
  const nachname = liesPfad(daten, `${atBasis}.personData.person.lastName`) ?? '';
  const name = `${vorname} ${nachname}`.trim() || `Antragsteller ${nummer ?? 1}`;

  const nettoMin = liesPfad(daten, ekPfadAt(atSchluessel, 'minimumNetIncome'));
  const nettoAvg = liesPfad(daten, ekPfadAt(atSchluessel, 'averageNetIncome'));
  const selbstSeit = liesPfad(daten, ekPfadAt(atSchluessel, 'selbstSeit'));
  const kalk = liesPfad(daten, ekPfadAt(atSchluessel, 'kalk')) ?? {};
  const ergebnis = kalk.result;

  const jahresbasis = nettoIstJahreswert(beschaeftEnum);
  const monatswert = nettoMonat(nettoRoh, beschaeftEnum);
  const miniMidi = checkMiniMidi(monatswert, beschaeftEnum);
  const selbstCheck = SELBST_ARTEN.includes(schluessel) ? checkSelbstSeit(selbstSeit) : null;
  const zeigeKalkulator = kalkulatorSichtbar(beschaeftEnum);

  const uebernehmen = (modus, r) => {
    nettoUebernehmen({ aendere, atSchluessel, atBasis, modus, ergebnis: r });
    setDialogOffen(false);
  };

  return (
    <Box mb={2}>
      {/* Einheiten-/Umrechnungshinweis für Selbständige */}
      {jahresbasis && (
        <HinweisBox ton="info" icon="tabler:calendar-stats">
          <Typography fontSize={14} color="inherit">
            Nettoeinkommen wird für diese Beschäftigungsart als{' '}
            <b>Jahreswert ({NETTO_EINHEIT(beschaeftEnum)})</b> erfasst.{' '}
            {monatswert > 0
              ? `Jahres-Netto erkannt → in der Haushaltsrechnung: ${Math.round(monatswert).toLocaleString('de-DE')} €/Monat`
              : 'Bitte Jahres-Netto eingeben (Selbständige) — Umrechnung auf Monat erfolgt automatisch.'}
          </Typography>
          <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.25}>
            {NETTO_TITEL(beschaeftEnum)}
          </Typography>
        </HinweisBox>
      )}

      {/* Mini-/Midijob-Plausibilisierung */}
      {miniMidi.warn && (
        <HinweisBox ton="warnung">
          <Typography fontSize={14} fontWeight={600} color="inherit">
            {miniMidi.msg}
          </Typography>
        </HinweisBox>
      )}

      {/* Fachhinweis je Beschäftigungsart */}
      <BeschaeftigungHinweis beschaeftEnum={beschaeftEnum} />

      {/* Selbstständig seit — 24-Monats-Regel */}
      {SELBST_ARTEN.includes(schluessel) && (
        <Box mb={1.5}>
          <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
            <TextField
              size="small"
              type="date"
              label="Selbstständig seit"
              InputLabelProps={{ shrink: true }}
              sx={{ width: 220 }}
              value={String(selbstSeit ?? '').slice(0, 10)}
              onChange={(e) => aendere(ekPfadAt(atSchluessel, 'selbstSeit'), e.target.value)}
            />
            {selbstCheck && (
              <Stack direction="row" alignItems="center" gap={0.75}>
                <Icon
                  icon={selbstCheck.warn ? 'tabler:alert-triangle' : 'tabler:circle-check'}
                  width={18}
                  color={selbstCheck.warn ? '#b45309' : '#15803d'}
                />
                <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)">
                  {selbstCheck.badge}
                </Typography>
              </Stack>
            )}
          </Stack>
          {selbstCheck?.warn && (
            <HinweisBox ton="warnung" mt={1} mb={0}>
              <Typography fontSize={14} color="inherit">
                {selbstCheck.hinweis}
              </Typography>
            </HinweisBox>
          )}
        </Box>
      )}

      {/* Kalkulator-Widget */}
      {zeigeKalkulator && (
        <AbschnittKarte
          icon="tabler:calculator"
          titel={`Nettoeinkommen-Kalkulator${nummer >= 2 ? ` AT${nummer}` : ''}`}
          untertitel={ergebnis ? `${ergebnis.monate} Monate · analysiert` : undefined}
          mb={0}>
          <Stack direction="row" gap={2} flexWrap="wrap" alignItems="flex-start">
            <BetragsFeld
              label="Mindest-Netto (laut AV)"
              wert={nettoMin}
              onCommit={(v) => aendere(ekPfadAt(atSchluessel, 'minimumNetIncome'), v)}
            />
            <BetragsFeld
              label="Realist. Ø-Netto (inkl. Zulagen)"
              wert={nettoAvg}
              onCommit={(v) => aendere(ekPfadAt(atSchluessel, 'averageNetIncome'), v)}
            />
          </Stack>

          <Stack direction="row" alignItems="center" gap={1.5} mt={2} flexWrap="wrap">
            {ergebnis ? (
              <Stack direction="row" alignItems="center" gap={0.75} flex={1} minWidth={220}>
                <Icon
                  icon={ergebnis.nachhaltig ? 'tabler:circle-check' : 'tabler:alert-triangle'}
                  width={18}
                  color={ergebnis.nachhaltig ? '#15803d' : '#b45309'}
                  style={{ flexShrink: 0 }}
                />
                <Typography fontSize={14} color="var(--ef-tinte)">
                  {ergebnis.nachhaltig
                    ? `Variable Zulagen nachhaltig nachgewiesen über ${ergebnis.miteVar} Monate`
                    : 'Variable Anteile nicht nachhaltig — nur Grundgehalt anerkannt'}
                </Typography>
              </Stack>
            ) : (
              <Box flex={1} />
            )}
            <Button
              variant="contained"
              startIcon={<Icon icon="tabler:upload" width={18} />}
              sx={{ textTransform: 'none', fontSize: 14 }}
              onClick={() => setDialogOffen(true)}>
              Nachweise hochladen &amp; analysieren
            </Button>
          </Stack>
        </AbschnittKarte>
      )}

      {/* Selbständige/Freiberufler: Kalkulator aus der Bilanz-/Ertragslage
          statt des früheren Hinweises „nicht anwendbar" (Auftrag: „der
          Nettoeinkommenskalkulator muss für die Selbständigen und Unternehmer
          aus der Bilanzanalyse folgen"). */}
      {!zeigeKalkulator && SELBST_ARTEN.includes(schluessel) && (
        <ErrorBoundary>
          <SelbstaendigenNettoBlock
            atSchluessel={atSchluessel}
            atBasis={atBasis}
            nummer={nummer}
            daten={daten}
            aendere={aendere}
            beschaeftEnum={beschaeftEnum}
          />
        </ErrorBoundary>
      )}

      {/* Rentner/Hausfrau/arbeitslos: es bleibt bei der manuellen Erfassung. */}
      {!zeigeKalkulator && schluessel && !SELBST_ARTEN.includes(schluessel) && (
        <Typography fontSize={14} color="var(--ef-text-leise)">
          Für diese Beschäftigungsart ist der Nettoeinkommen-Kalkulator nicht anwendbar — Einkommen
          bitte manuell erfassen.
        </Typography>
      )}

      <NettoKalkulatorDialog
        offen={dialogOffen}
        onSchliessen={() => setDialogOffen(false)}
        atSchluessel={atSchluessel}
        name={name}
        beschaeftEnum={beschaeftEnum}
        steuerIdMandant={steuerId}
        daten={daten}
        aendere={aendere}
        onUebernahme={uebernehmen}
        fallId={fallId}
      />
    </Box>
  );
}

export { BLAU, BLAU_D };
