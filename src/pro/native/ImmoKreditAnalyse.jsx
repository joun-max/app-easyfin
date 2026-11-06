// ─────────────────────────────────────────────────────────────────────────────
// Immobilienkreditanalyse (Bestand) — GESAMT-ZUSAMMENFASSUNG.
//
// UMBAU 31.07.2026 (Martin): „die übersicht der Immobilien sollte in der logik
// beibehalten werden, aber die Sicherheiten und grundschulden analyse direkt
// in den jeweiligen Immobilien erfolgen, nicht als Separates modul unter allen
// Objekten. […] Es sollte darunter nur eine Zusammenfassung der Gesamten
// Immobiliensituation sicherheiten und Kreditanalyse geben, nicht aber eine
// einzelne erneute erfassung."
//
// Die frühere Per-Objekt-Erfassung (DarlehenEditor, Grundschulden, Abt. II,
// Rangfolge, Upload) lebt jetzt in module/bilanz-vollausbau/ObjektSicherheiten
// und hängt im Immobilien-Akkordeon des jeweiligen Objekts (PropertyBolck,
// nur Pro). Hier bleibt:
//   · EINE Zusammenfassungstabelle über alle Bestandsobjekte (Kennzahlen je
//     Objekt + Gesamtzeile, Sprung zum Objektabschnitt per Klick),
//   · „Darlehen/Grundschulden ohne Objektzuordnung" (nichts verschwindet).
//
// DATENHALTUNG UNVERÄNDERT — reine Lesesicht auf dieselben Pfade.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import DarlehenEditor from './module/bilanz-vollausbau/DarlehenEditor';
import DarlehenErgebnisMosaik from './module/bilanz-vollausbau/DarlehenErgebnisMosaik';
import GrundschuldErfassung from './module/bilanz-vollausbau/GrundschuldErfassung';
import { immoOptionen, leseBilanzDaten } from './module/bilanz-vollausbau/bilanzDatenquelle';
import { FARBE } from './module/bilanz-vollausbau/bilanzKonstanten';
import { auslaufFarbe } from './module/bilanz-vollausbau/ObjektSicherheitenAbschnitt';
import {
  darlehenOhneObjekt,
  grundschuldenOhneObjekt,
  indizesVon
} from './module/bilanz-vollausbau/objektSicherheiten';
import { liesPfad } from './feldWerkzeuge';
import { objektSicht, objektSichtGesamt } from './module/bilanz-vollausbau/objektSicht';
import { euro, vereinigeBestandsObjekte } from './proAnalyseRechnen';

const P = 'proAnalyse';
const EP2_BESTAND = 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';

/** Zum Objektabschnitt im Immobilien-Akkordeon springen (Anker immo-objekt-N). */
function springeZuObjekt(n) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(`immo-objekt-${n}`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function ImmoKreditAnalyse({ daten, aendere }) {
  const roh = React.useMemo(() => leseBilanzDaten(daten), [daten]);
  const objekte = React.useMemo(
    () =>
      vereinigeBestandsObjekte(liesPfad(daten, EP2_BESTAND), liesPfad(daten, `${P}.objektZusatz`)),
    [daten]
  );

  const darlehen = roh.immoDarlehen;
  const grundschulden = roh.grundschulden;
  const opt = React.useMemo(() => immoOptionen(roh.immobilien), [roh.immobilien]);
  const objektIds = objekte.map((im) => im.id);

  const ohneObjekt = darlehenOhneObjekt(darlehen, objektIds);
  const gsOhneObjekt = grundschuldenOhneObjekt(grundschulden, objektIds);

  // Kennzahlen je Objekt — dieselbe Rechnung wie im Objektabschnitt
  // (ObjektSicherheiten), hier nur verdichtet dargestellt. Seit 01.10.2026 als
  // reine Funktion (objektSicht.js), damit die vollständige Selbstauskunft
  // exakt dieselben Werte druckt.
  const zeilen = React.useMemo(
    () => objekte.map((im, i) => objektSicht(daten, roh, im, i)),
    [daten, objekte, roh]
  );

  const gesamt = React.useMemo(() => objektSichtGesamt(zeilen), [zeilen]);

  const th = {
    textAlign: 'left',
    padding: '6px 10px',
    fontSize: 12,
    color: 'var(--ef-text-leise)',

    borderBottom: '1px solid var(--ef-rahmen)',
    whiteSpace: 'nowrap'
  };
  const td = {
    padding: '7px 10px',
    fontSize: 14,
    borderBottom: '1px solid #F1F5F9',
    whiteSpace: 'nowrap'
  };

  return (
    <Box mt={3}>
      <Stack direction="row" alignItems="center" gap={1} mb={1}>
        <Icon icon="tabler:building-estate" width={20} color={FARBE.primaer} />
        <Typography fontWeight={700} fontSize={15}>
          Gesamt-Immobiliensituation — Sicherheiten &amp; Kreditanalyse
        </Typography>
        <Chip
          size="small"
          variant="outlined"
          label={`${objekte.length} Objekt${objekte.length === 1 ? '' : 'e'} · ${gesamt.darlehen} Darlehen · ${gesamt.gs} Grundschuld${gesamt.gs === 1 ? '' : 'en'}`}
          sx={{ height: 22, fontSize: 12.5 }}
        />
      </Stack>
      <Typography fontSize={13.5} color="text.secondary" mb={1.5}>
        Nur Zusammenfassung — erfasst und analysiert wird direkt in der jeweiligen Immobilie
        (Abschnitt „Sicherheiten &amp; Grundschulden&ldquo; im Immobilien-Akkordeon, Klick auf eine
        Zeile springt hin).
      </Typography>

      {objekte.length === 0 ? (
        <Typography fontSize={14} color="text.secondary" mb={2}>
          Keine Bestandsimmobilien im Fall erfasst — bitte oben im Block „Bestandsimmobilien&ldquo;
          anlegen.
        </Typography>
      ) : (
        <Box
          border={1}
          borderColor="divider"
          borderRadius={1}
          bgcolor="var(--ef-karte)"
          mb={2}
          overflow="auto"
        >
          <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 780 }}>
            <thead>
              <tr>
                {[
                  'Objekt',
                  'Marktwert',
                  '∑ Restschuld',
                  '∑ Rate',
                  'Auslauf (nom/kap)',
                  'Freie Grundschuld',
                  'Darlehen',
                  'GS',
                  'Abt. II'
                ].map((h) => (
                  <th key={h} style={th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {zeilen.map((z) => (
                <tr
                  key={z.nr}
                  onClick={() => springeZuObjekt(z.nr)}
                  style={{ cursor: 'pointer' }}
                  title="Zum Sicherheitenabschnitt dieser Immobilie springen"
                >
                  <td style={{ ...td, fontWeight: 700 }}>{`${z.nr}. ${z.adresse}`}</td>
                  <td style={td}>{z.marktwert ? euro(z.marktwert) : '—'}</td>
                  <td style={td}>{euro(z.restschuld)}</td>
                  <td style={td}>{euro(z.rate)}</td>
                  <td style={td}>
                    <Chip
                      size="small"
                      variant="outlined"
                      color={auslaufFarbe(z.auslaufKap)}
                      label={
                        z.auslaufKap === null
                          ? 'Marktwert fehlt'
                          : `${z.auslaufNom} % / ${z.auslaufKap} %`
                      }
                      sx={{ height: 24, fontSize: 12 }}
                    />
                  </td>
                  <td style={{ ...td, color: z.frei > 0 ? '#15803d' : undefined }}>
                    {euro(z.frei)}
                  </td>
                  <td style={td}>{z.anzahlDarlehen}</td>
                  <td style={td}>{z.anzahlGs}</td>
                  <td style={td}>
                    {z.abt2 ? (
                      <Chip
                        size="small"
                        variant="outlined"
                        color={
                          z.abt2 === 'rot' ? 'error' : z.abt2 === 'gelb' ? 'warning' : 'success'
                        }
                        label={z.abt2}
                        sx={{ height: 24, fontSize: 12 }}
                      />
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
              <tr>
                <td style={{ ...td, fontWeight: 800 }}>Gesamt</td>
                <td style={{ ...td, fontWeight: 800 }}>{euro(gesamt.marktwert)}</td>
                <td style={{ ...td, fontWeight: 800 }}>{euro(gesamt.restschuld)}</td>
                <td style={{ ...td, fontWeight: 800 }}>{euro(gesamt.rate)}</td>
                <td style={td} />
                <td
                  style={{
                    ...td,
                    fontWeight: 800,
                    color: gesamt.frei > 0 ? '#15803d' : undefined
                  }}
                >
                  {euro(gesamt.frei)}
                </td>
                <td style={{ ...td, fontWeight: 800 }}>{gesamt.darlehen}</td>
                <td style={{ ...td, fontWeight: 800 }}>{gesamt.gs}</td>
                <td style={td} />
              </tr>
            </tbody>
          </table>
        </Box>
      )}

      {/* ── Darlehen/Grundschulden ohne Objektzuordnung — nichts verschwindet ── */}
      {ohneObjekt.length > 0 || gsOhneObjekt.length > 0 ? (
        <Box border={1} borderColor="divider" borderRadius={1} bgcolor="var(--ef-karte)" p={2} mb={2}>
          <Stack direction="row" alignItems="center" gap={1} mb={1}>
            <Icon icon="tabler:link-off" width={18} color={FARBE.orange} />
            <Typography fontSize={14} fontWeight={700}>
              Darlehen ohne Objektzuordnung
            </Typography>
            <Chip
              size="small"
              variant="outlined"
              color={ohneObjekt.length > 0 ? 'warning' : 'default'}
              label={`${ohneObjekt.length} Position${ohneObjekt.length === 1 ? '' : 'en'}`}
              sx={{ height: 22, fontSize: 12.5 }}
            />
          </Stack>
          <Typography fontSize={13.5} color="text.secondary" mb={1.5}>
            Diese Positionen zählen in der Gesamtbilanz, erscheinen aber in keinem Objektabschnitt.
            Über das Feld „Immobilie&ldquo; in der Karte lassen sie sich einer Bestandsimmobilie
            zuordnen — danach wandern sie automatisch in deren Sicherheitenabschnitt.
          </Typography>
          <ErrorBoundary>
            <DarlehenEditor
              titel="Darlehen ohne Zuordnung"
              pfad={`${P}.immoDarlehen`}
              daten={daten}
              aendere={aendere}
              immoOptionen={opt}
              nurIndizes={indizesVon(ohneObjekt)}
              leerText="Alle Darlehen sind einer Immobilie zugeordnet."
              hinzufuegenLabel="Darlehen ohne Zuordnung"
              mitSummary={false}
            />
          </ErrorBoundary>
          <DarlehenErgebnisMosaik sicht={ohneObjekt} />
          {gsOhneObjekt.length > 0 ? (
            <>
              <Divider sx={{ my: 2 }} />
              <ErrorBoundary>
                <GrundschuldErfassung
                  daten={daten}
                  aendere={aendere}
                  roh={roh}
                  immoOpt={opt}
                  nurIndizes={indizesVon(gsOhneObjekt)}
                  titel="Grundschulden ohne Objektzuordnung"
                />
              </ErrorBoundary>
            </>
          ) : null}
        </Box>
      ) : null}
    </Box>
  );
}
