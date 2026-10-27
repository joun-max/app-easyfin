// ─────────────────────────────────────────────────────────────────────────────
// SozialleistungenBlock — Beratungstool im Modul „Sozialleistungen" der
// Pro-Akte (Martin 06.08.2026): Katalog aller Haushalts-Sozialleistungen,
// Erfassung je Leistung und Prüf-Empfehlungen aus der Haushaltslage.
//
// 30.09.2026 (Martin): „bei den sozialleistungen auch ein geführter Prozess wie
// im onboarding sodass der vermittler schritt für schritt gefragt wird und zum
// richtigen ergebnis kommt" + „außerdem alles ans easyfin design anpassen".
//   · Die gelbe Box „Automatische Empfehlung" und der aufklappbare
//     „Automatische Anspruchs-Check" sind im geführten Check aufgegangen
//     (SozialleistungenStrecke.jsx, Regeln in sozialleistungenGefuehrt.js).
//   · EasyFin-Bauform: Abschnitte als `Erfassung` (BilanzBausteine.jsx —
//     Primärblau, weiße 15-px-Kopfschrift), Inhalte in Paper outlined, keine
//     Warnflächen/Emojis, Schrift ≥ 14 px.
//
// Diese Datei ist der ADAPTER Akte → Fakten (akteFakten) und die Erfassung.
// Erfasste Beträge werden NICHT automatisch in die Haushaltsrechnung
// eingerechnet — sie sind Beratungs-/Nachweisdaten; die Einrechnung bleibt
// bewusst Handarbeit („im Netto enthalten"-Flag verhindert Doppelansatz).
// Wortlaut unter juristischem Freigabevorbehalt (wie die Kurzgutachten).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { feldStil, liesPfad } from '../../feldWerkzeuge';
import { Erfassung } from '../bilanz-vollausbau/BilanzBausteine';
import { FARBE } from '../bilanz-vollausbau/bilanzKonstanten';
import { euroDe } from './einkommenRechnen';
import { SL_PFAD, SOZIALLEISTUNGEN, slKatalogEintrag } from './sozialleistungenKatalog';
import {
  SL_CHECK_PFAD,
  SL_SCHRITTE,
  slAntworten,
  slStand,
  sozialleistungsGefuehrterCheck
} from './sozialleistungenGefuehrt';
import SozialleistungenStrecke from './SozialleistungenStrecke';
// Akte → Fakten seit 01.10.2026 als reine Funktion (auch für die vollständige
// Selbstauskunft, die dasselbe Check-Ergebnis druckt).
import { akteFakten } from './sozialleistungenAkte';

/** Bank-Anerkennung als umrandeter Chip (keine Pastellfläche). */
const BANK_CHIP = {
  ja: { label: 'bankübl. anerkannt', farbe: FARBE.gruen },
  teils: { label: 'je nach Bank', farbe: FARBE.primaerDunkel },
  nein: { label: 'kein Bank-Einkommen', farbe: FARBE.grau }
};

function BankChip({ bankUeblich }) {
  const stil = BANK_CHIP[bankUeblich];
  if (!stil) return null;

  return (
    <Chip
      size="small"
      variant="outlined"
      label={stil.label}
      sx={{ fontSize: 14, height: 28, color: stil.farbe, borderColor: stil.farbe, flex: 'none' }}
    />
  );
}

export default function SozialleistungenBlock({ daten, aendere }) {
  const [hinweis, setHinweis] = useState('');

  const erfasstRoh = liesPfad(daten, SL_PFAD);
  const erfasst = Array.isArray(erfasstRoh) ? erfasstRoh : [];

  /* ── Geführter Check: Akte-Fakten, gespeicherter Stand, Ergebnis ── */
  const akte = akteFakten(daten, erfasst);
  const stand = slStand(liesPfad(daten, SL_CHECK_PFAD));
  const antworten = slAntworten(akte, stand.antworten);
  const ergebnis = sozialleistungsGefuehrterCheck(akte, antworten.werte);
  const setzeStand = (neu) => aendere(SL_CHECK_PFAD, neu);

  /* ── Erfassung (bestehender Weg: proAnalyse.einkommen.sozialleistungen) ── */
  const setzeListe = (neu) => aendere(SL_PFAD, neu);
  const zeileAendern = (i, teil) =>
    setzeListe(erfasst.map((e, idx) => (idx === i ? { ...e, ...teil } : e)));
  const zeileLoeschen = (i) => setzeListe(erfasst.filter((_e, idx) => idx !== i));
  const zeileNeu = (typ = '') =>
    setzeListe([...erfasst, { typ, betragMonat: '', empfaenger: 'AT1', imNettoEnthalten: false }]);
  const ausErgebnisErfassen = (typ) => {
    zeileNeu(typ);
    const name = slKatalogEintrag(typ)?.name ?? 'Leistung';
    setHinweis(
      `„${name}" ist als Zeile unter „Erfasste Sozialleistungen" angelegt — Betrag und Empfänger dort ergänzen.`
    );
  };

  const summeZusaetzlich = erfasst
    .filter((e) => !e.imNettoEnthalten)
    .reduce((s, e) => s + (Number(e.betragMonat) || 0), 0);

  const standChip = stand.abgeschlossenAm
    ? `abgeschlossen am ${new Date(stand.abgeschlossenAm).toLocaleDateString('de-DE')}`
    : stand.aktualisiertAm
      ? `Schritt ${stand.schritt + 1} von ${SL_SCHRITTE.length}`
      : 'noch nicht begonnen';

  return (
    <Box>
      {/* ── 1. Geführter Check ── */}
      <Erfassung
        titel="Geführter Sozialleistungs-Check"
        icon="tabler:route"
        offen
        zusatz={
          <Chip
            size="small"
            label={standChip}
            sx={{ fontSize: 14, height: 26, color: FARBE.primaerDunkel, fontWeight: 600 }}
          />
        }
      >
        <SozialleistungenStrecke
          akte={akte}
          stand={stand}
          antworten={antworten}
          ergebnis={ergebnis}
          setzeStand={setzeStand}
          onErfassen={ausErgebnisErfassen}
        />
      </Erfassung>

      {/* ── 2. Erfasste Leistungen ── */}
      <Erfassung
        id="sozialleistungen-erfasst"
        titel={`Erfasste Sozialleistungen (${erfasst.length})`}
        icon="tabler:clipboard-list"
        offen={erfasst.length > 0}
        zusatz={
          summeZusaetzlich > 0 ? (
            <Chip
              size="small"
              label={`${euroDe(summeZusaetzlich)} / Monat zusätzlich erfasst`}
              sx={{ fontSize: 14, height: 26, color: FARBE.gruen, fontWeight: 600 }}
            />
          ) : null
        }
      >
        {erfasst.length === 0 ? (
          <Typography fontSize={14} color="text.secondary" mb={1}>
            Noch keine Leistung erfasst. Leistungen aus dem Ergebnis des Checks mit „erfassen"
            übernehmen oder hier manuell anlegen.
          </Typography>
        ) : null}

        {erfasst.map((e, i) => {
          const eintrag = slKatalogEintrag(e.typ);

          return (
            <Paper
              key={`${e.typ}-${i}`}
              variant="outlined"
              sx={{ p: '12px 14px', mb: 1.25, borderColor: 'var(--ef-rahmen)' }}
            >
              <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
                <TextField
                  select
                  size="small"
                  label="Leistung"
                  value={e.typ ?? ''}
                  onChange={(ev) => zeileAendern(i, { typ: ev.target.value })}
                  sx={{ minWidth: 260, ...feldStil(false) }}
                >
                  {SOZIALLEISTUNGEN.map((s) => (
                    <MenuItem key={s.typ} value={s.typ}>
                      {s.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  size="small"
                  label="€ / Monat"
                  type="number"
                  value={e.betragMonat ?? ''}
                  onChange={(ev) => zeileAendern(i, { betragMonat: ev.target.value })}
                  sx={{ width: 130, ...feldStil(false) }}
                />
                <TextField
                  select
                  size="small"
                  label="Empfänger"
                  value={e.empfaenger ?? 'AT1'}
                  onChange={(ev) => zeileAendern(i, { empfaenger: ev.target.value })}
                  sx={{ width: 130, ...feldStil(false) }}
                >
                  <MenuItem value="AT1">AT1</MenuItem>
                  <MenuItem value="AT2">AT2</MenuItem>
                  <MenuItem value="kind">Kind</MenuItem>
                </TextField>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={e.imNettoEnthalten === true}
                      onChange={(ev) => zeileAendern(i, { imNettoEnthalten: ev.target.checked })}
                    />
                  }
                  label={<Typography fontSize={14}>im Nettoeinkommen bereits enthalten</Typography>}
                />
                {eintrag ? <BankChip bankUeblich={eintrag.bankUeblich} /> : null}
                <Tooltip title="Zeile entfernen">
                  <IconButton
                    size="small"
                    aria-label="Zeile entfernen"
                    onClick={() => zeileLoeschen(i)}
                    sx={{ ml: 'auto' }}
                  >
                    <Icon icon="tabler:trash" width={18} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Paper>
          );
        })}

        <Button
          variant="outlined"
          onClick={() => zeileNeu()}
          startIcon={<Icon icon="tabler:plus" width={18} />}
          sx={{ mt: 0.5, textTransform: 'none', fontSize: 15 }}
        >
          Leistung erfassen
        </Button>
      </Erfassung>

      {/* ── 3. Gesamtkatalog ── */}
      <Erfassung
        titel={`Alle Leistungen (${SOZIALLEISTUNGEN.length}) — Katalog`}
        icon="tabler:list-details"
      >
        {SOZIALLEISTUNGEN.map((s) => (
          <Stack
            key={s.typ}
            direction="row"
            alignItems="flex-start"
            gap={2}
            py={1.25}
            borderBottom="1px solid var(--ef-rahmen)"
            flexWrap="wrap"
            sx={{ '&:last-of-type': { borderBottom: 'none' } }}
          >
            <Box minWidth={240} flex="0 0 240px">
              <Typography fontSize={15} fontWeight={700}>
                {s.name}
              </Typography>
              <Typography fontSize={14} color="text.secondary">
                {s.recht} · {s.traeger}
              </Typography>
            </Box>
            <Typography fontSize={14} color="text.secondary" flex={1} minWidth={240}>
              {s.kurz}
            </Typography>
            <BankChip bankUeblich={s.bankUeblich} />
          </Stack>
        ))}
      </Erfassung>

      <Typography fontSize={14} color="text.secondary" mt={0.5}>
        Heuristische Beratungshilfe (Richtwerte), keine Rechtsauskunft und keine Anspruchsberechnung
        — Wortlaut unter juristischem Freigabevorbehalt. Erfasste Beträge fließen nicht automatisch
        in die Haushaltsrechnung ein.
      </Typography>

      {/* Rückmeldung nach „erfassen" im Ergebnis — der Knopf sitzt tief in der
        Liste, deshalb als Snackbar statt Inline-Hinweis. */}
      <Snackbar
        open={Boolean(hinweis)}
        autoHideDuration={7000}
        onClose={() => setHinweis('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        message={<Typography fontSize={14}>{hinweis}</Typography>}
        action={
          <Button
            size="small"
            color="inherit"
            onClick={() => {
              setHinweis('');
              document
                .getElementById('sozialleistungen-erfasst')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            sx={{ textTransform: 'none', fontSize: 14 }}
          >
            Zur Erfassung
          </Button>
        }
      />
    </Box>
  );
}
