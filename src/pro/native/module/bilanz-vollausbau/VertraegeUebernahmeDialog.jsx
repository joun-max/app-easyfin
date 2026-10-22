// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · „Aus Verträgen übernehmen" — Übernahme-Dialog für den
// Block „Andere Versicherungsausgaben" der Pro-Selbstauskunft.
//
// MARTINS AUFTRAG (verbatim): „die anderen Versicherungsausgaben müssen mit dem
// Kunden verknüpft werden. hier finden wir alle Versicherungen unter Verträge"
//
// WEG DER DATEN
//   1. fallId (Route /easybaufi/[id]) → GET /api/pro/bilanz-vollausbau/fall-kunde
//      → externeKundeId (EasyFin-Kunden-Id des Falls)
//   2. vertraegeLaden(externeKundeId) → GET /api/vertraege
//      → { data: [Vertrag], kundeId, verknuepft }
//   3. istUebernehmbar() filtert, vertragZuPosition() rechnet den Beitrag der
//      Zahlweise auf den Monat um (vertragMeta.monatsbeitrag)
//   4. „Übernehmen (n)" schreibt EINMAL das komplette neue Array nach
//      proAnalyse.ausgaben.sonstigeVersicherungen
//
// KEIN AUTO-SYNC — BEWUSST. Die Übernahme ist ein Klick, keine Live-Kopplung.
// Gründe: (a) der Berater korrigiert Beträge in der Bilanz regelmäßig von Hand
// (Beitragsanpassung, Selbstbehalt, hälftige Zurechnung bei zwei Haushalten) —
// ein Sync würde diese Korrekturen still überschreiben; (b) eine Kündigung im
// Bestand darf eine bereits eingereichte Selbstauskunft nicht rückwirkend
// verändern; (c) der Fall ist ein Schnappschuss zum Antragszeitpunkt. Wer den
// Bestand neu abgleichen will, löscht die Position und übernimmt erneut.
//
// DUBLETTENSCHUTZ: jede übernommene Position trägt `vertragId`. Verträge, deren
// Id schon in der Liste steht, erscheinen ausgegraut als „bereits übernommen"
// und lassen sich nicht doppelt anhaken.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { vertraegeLaden } from '@/moduleNativ/vertraege/datenquelle';
import { suiteAbruf } from '@/moduleNativ/dashboard/suiteAbruf';
import { getSparte } from '@/moduleNativ/vertraege/sparten';
import { zahlweiseLabel } from '@/moduleNativ/vertraege/vertragMeta';
import { HinweisBox } from './BilanzBausteine';
import { FARBE } from './bilanzKonstanten';
import { euroF } from './bilanzRechnenVoll';
import {
  ausschlussGrund,
  istUebernehmbar,
  uebernommeneVertragIds,
  vertragZuPosition
} from './vertragAusgabenMapping';

const NICHT_VERKNUEPFT =
  'Kunde ist noch nicht mit dem Vertragsbestand verknüpft — Zuordnung im Verträge-Reiter des Kunden.';

const KEIN_FALL =
  'Zu diesem Fall ist kein Kunde hinterlegt — die Verträge lassen sich deshalb nicht zuordnen.';

/** Vertrags-Id als String (die API liefert `_id`). */
const vertragIdVon = (v) => String(v?._id ?? v?.id ?? '');

/** Anzeigezeile: Gesellschaft · Produkt · VSN. */
function beschreibung(v) {
  return [v?.gesellschaft, v?.produkt, v?.nummer ? `VSN ${v.nummer}` : '']
    .map((s) => String(s ?? '').trim())
    .filter(Boolean)
    .join(' · ');
}

export default function VertraegeUebernahmeDialog({
  offen,
  schliessen,
  fallId,
  positionen,
  uebernehmen
}) {
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [verknuepft, setVerknuepft] = React.useState(true);
  const [kundeFehlt, setKundeFehlt] = React.useState(false);
  const [vertraege, setVertraege] = React.useState([]);
  const [gewaehlt, setGewaehlt] = React.useState({});

  const vorhanden = React.useMemo(() => uebernommeneVertragIds(positionen), [positionen]);

  // Beim Öffnen laden: erst die Kunden-Id des Falls, dann dessen Verträge.
  // Ein `abgebrochen`-Merker verhindert setState nach dem Schließen.
  React.useEffect(() => {
    if (!offen) return undefined;
    let abgebrochen = false;
    setLaeuft(true);
    setFehler('');
    setKundeFehlt(false);
    setVerknuepft(true);
    setVertraege([]);
    setGewaehlt({});

    (async () => {
      try {
        if (!fallId) throw new Error('Kein Fall geöffnet — Verträge können nicht geladen werden.');
        // suiteAbruf statt nacktem fetch: die Route reicht den Bearer an die
        // EasyFin-API weiter — ohne ihn kam „Kein Bearer-Token übergeben"
        // (Martin 18.08.2026, Screenshot).
        const kunde = await suiteAbruf(
          `/api/pro/bilanz-vollausbau/fall-kunde?fallId=${encodeURIComponent(fallId)}`
        );
        if (abgebrochen) return;
        const externeKundeId = String(kunde?.externeKundeId ?? '').trim();
        if (!externeKundeId) {
          setKundeFehlt(true);

          return;
        }
        const liste = await vertraegeLaden(externeKundeId);
        if (abgebrochen) return;
        setVerknuepft(Boolean(liste?.verknuepft));
        setVertraege(Array.isArray(liste?.data) ? liste.data : []);
      } catch (f) {
        if (!abgebrochen) setFehler(f?.message || 'Verträge konnten nicht geladen werden.');
      } finally {
        if (!abgebrochen) setLaeuft(false);
      }
    })();

    return () => {
      abgebrochen = true;
    };
  }, [offen, fallId]);

  // Übernehmbare Verträge, bereits übernommene nach unten.
  const kandidaten = React.useMemo(() => {
    const raus = vertraege
      .filter((v) => istUebernehmbar(v))
      .map((v) => {
        const id = vertragIdVon(v);

        return { vertrag: v, id, schonDa: vorhanden.has(id), position: vertragZuPosition(v) };
      });
    raus.sort((a, b) => Number(a.schonDa) - Number(b.schonDa));

    return raus;
  }, [vertraege, vorhanden]);

  const uebersprungen = React.useMemo(
    () => vertraege.filter((v) => !istUebernehmbar(v)).length,
    [vertraege]
  );

  const auswahl = kandidaten.filter((k) => gewaehlt[k.id] && !k.schonDa);
  const anzahl = auswahl.length;

  const umschalten = (id) => setGewaehlt((alt) => ({ ...alt, [id]: !alt[id] }));

  // EINE Schreiboperation: das vollständige neue Array an den Pfad.
  const jetztUebernehmen = () => {
    if (!anzahl) return;
    uebernehmen(auswahl.map((k) => k.position));
    schliessen();
  };

  return (
    <Dialog open={!!offen} onClose={schliessen} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 15, fontWeight: 800 }}
      >
        <Icon icon="tabler:link" width={18} color={FARBE.primaer} />
        Versicherungsausgaben aus Verträgen übernehmen
        <IconButton size="small" onClick={schliessen} sx={{ ml: 'auto' }} aria-label="Schließen">
          <Icon icon="tabler:x" width={18} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {laeuft ? <LinearProgress sx={{ mb: 2 }} /> : null}

        {fehler ? <HinweisBox farbe="kritisch">{fehler}</HinweisBox> : null}

        {!laeuft && !fehler && kundeFehlt ? (
          <HinweisBox farbe="warn">{KEIN_FALL}</HinweisBox>
        ) : null}

        {!laeuft && !fehler && !kundeFehlt && !verknuepft ? (
          <HinweisBox farbe="warn">{NICHT_VERKNUEPFT}</HinweisBox>
        ) : null}

        {!laeuft && !fehler && !kundeFehlt && verknuepft ? (
          <>
            <Typography fontSize={13.5} color="text.secondary" mb={1.5}>
              Beiträge werden aus der Zahlweise auf den Monat umgerechnet. Leben/Vorsorge,
              Bausparen, Krankenvollversicherung, Energie und Finanzierungen fehlen hier absichtlich
              — die zählen an anderer Stelle der Bilanz und wären sonst doppelt erfasst.
            </Typography>

            {kandidaten.length === 0 ? (
              <Typography fontSize={14} color="text.secondary">
                Keine übernehmbaren Verträge im Bestand
                {uebersprungen ? ` (${uebersprungen} nicht übernehmbar)` : ''}.
              </Typography>
            ) : (
              kandidaten.map((k) => (
                <Box
                  key={k.id}
                  border={1}
                  borderColor="divider"
                  borderRadius="7px"
                  p="8px 10px"
                  mb={1}
                  bgcolor={k.schonDa ? '#F9FAFB' : 'var(--ef-karte)'}
                  sx={{ opacity: k.schonDa ? 0.6 : 1 }}
                >
                  <Stack direction="row" alignItems="flex-start" gap={0.5}>
                    <Checkbox
                      size="small"
                      sx={{ p: 0.25, mt: '-2px' }}
                      checked={!!gewaehlt[k.id] && !k.schonDa}
                      disabled={k.schonDa}
                      onChange={() => umschalten(k.id)}
                      inputProps={{
                        'aria-label': `${getSparte(k.vertrag?.sparte)?.label ?? k.vertrag?.sparte} übernehmen`
                      }}
                    />
                    <Box flex={1} minWidth={0}>
                      <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
                        {getSparte(k.vertrag?.sparte)?.label ?? k.vertrag?.sparte}
                        {k.schonDa ? (
                          <Box component="span" fontSize={13.5} fontWeight={700} ml={0.75}>
                            <Box
                              component="span"
                              px={0.6}
                              py={0.1}
                              borderRadius="4px"
                              bgcolor="var(--ef-flaeche-stark)"
                              color="var(--ef-text-leise)"
                              border="1px solid var(--ef-rahmen-stark)"
                              whiteSpace="nowrap"
                            >
                              bereits übernommen
                            </Box>
                          </Box>
                        ) : null}
                      </Typography>
                      {beschreibung(k.vertrag) ? (
                        <Typography fontSize={14} color="text.secondary">
                          {beschreibung(k.vertrag)}
                        </Typography>
                      ) : null}
                    </Box>
                    <Box textAlign="right" flexShrink={0}>
                      <Typography fontSize={14} fontWeight={800} fontFamily="inherit">
                        {euroF(k.position.betrag)} / Monat
                      </Typography>
                      <Typography fontSize={13.5} color="text.secondary">
                        {euroF(k.vertrag?.beitrag)} {zahlweiseLabel(k.vertrag?.zahlweise)}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              ))
            )}

            {uebersprungen && kandidaten.length ? (
              <Typography fontSize={14} color="text.secondary" mt={1}>
                {uebersprungen} weitere Verträge sind hier nicht übernehmbar (u. a.{' '}
                {ausschlussGrund(vertraege.find((v) => !istUebernehmbar(v))) || 'andere Sparte'}).
              </Typography>
            ) : null}

            <Typography fontSize={14} color="text.secondary" mt={1.5}>
              Die Übernahme ist eine Kopie, keine laufende Verknüpfung: spätere Änderungen im
              Vertragsbestand wandern nicht automatisch in den Fall.
            </Typography>
          </>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button size="small" onClick={schliessen} sx={{ textTransform: 'none' }}>
          Abbrechen
        </Button>
        <Button
          size="small"
          variant="contained"
          disableElevation
          disabled={!anzahl}
          onClick={jetztUebernehmen}
          startIcon={<Icon icon="tabler:download" width={16} />}
          sx={{ textTransform: 'none', bgcolor: FARBE.primaer }}
        >
          Übernehmen ({anzahl})
        </Button>
      </DialogActions>
    </Dialog>
  );
}
