// ─────────────────────────────────────────────────────────────────────────────
// AT-Raster der Pro-Akte: AT1 immer, AT2 als Slot (leer oder belegt),
// AT3/AT4 nur wenn belegt — Port von renderATTab() (Z. 3505–4550, AT-Grid-Teil)
// inkl. at2LeerSlotHtml() (Z. 26466–26483) und entferneAT() (Z. 26486–26506).
//
// Default-Export für den Orchestrator: <AntragstellerBasis daten aendere />
// ersetzt in ProAkteNativ.jsx den bisherigen <Grid container spacing={4}>-Block
// mit AT1/AT2 (Z. 203–268).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import AntragstellerSpalte from './AntragstellerSpalte';
import At2KundenPicker from './At2KundenPicker';
import {
  ALLE_SLOTS,
  atHatName,
  atKurzLabel,
  atSlotBelegt,
  neueSpalteVorlage,
  proBasis,
  slotBasis
} from './atSlots';
import { liesPfad } from '../../feldWerkzeuge';

const BLAU = '#0177b3';

export default function AntragstellerBasis({ daten, aendere, haushaltIndex = 0 }) {
  const [pickerOffen, setPickerOffen] = React.useState(false);
  const [hervorgehoben, setHervorgehoben] = React.useState(null);
  const refs = React.useRef({});

  // haushaltIndex ist ADDITIV (Default 0 = Haushalt 1 = Altverhalten).
  // Martins Auftrag 30.07.: „ein weiterer Antragssteller Haushalt muss die
  // komplette Antragssteller Ansicht 1 zu 1 nach unten hin erweitern, keine
  // beschränkten angaben" — deshalb wird DIESE Komponente in ZusatzHaushalte
  // wiederverwendet statt eine zweite, kleinere Maske zu pflegen.
  const hh = Number(haushaltIndex) || 0;
  const istZusatzHaushalt = hh > 0;

  const at2Vorhanden = atSlotBelegt(daten, 2, hh) || atHatName(daten, 2, hh);
  // AT3/AT4 sind per EP2-Regel je EIGENE Haushalte und existieren daher nur
  // im Raster von Haushalt 1 — ein Zusatzhaushalt hat genau zwei Plätze.
  const zusatzSlots = istZusatzHaushalt
    ? []
    : [3, 4].filter((n) => atHatName(daten, n) || atSlotBelegt(daten, n));

  // firmaBeteiligterZuAT(): zur Spalte scrollen und 1,6 s hervorheben.
  const springeZuAt = (slot) => {
    const el = refs.current[slot];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setHervorgehoben(slot);
    window.setTimeout(() => setHervorgehoben(null), 1600);
  };

  // entferneAT(): erst der eigene Bestätigungsdialog (Martin 31.07.: „ein feld
  // der bestätigung anzeigen aber nicht im browser" — window.confirm raus),
  // dann Slot leeren, Pro-Zusatzdaten verwerfen und Verknüpfungen lösen.
  const [loeschSlot, setLoeschSlot] = React.useState(null);
  const entferneAt = (slot) => setLoeschSlot(slot);

  const entferneAtBestaetigt = () => {
    const slot = loeschSlot;
    setLoeschSlot(null);
    if (!slot) return;
    aendere(slotBasis(slot, hh), null);
    aendere(proBasis(slot, hh, daten), null);
    // Beteiligten-Verknüpfungen auf diesen Slot lösen — im Zusatzhaushalt nur
    // innerhalb seiner beiden Spalten (die AT1–AT4-Verknüpfung ist
    // Haushalt-1-Logik, siehe FirmaBeteiligte).
    (istZusatzHaushalt ? [1, 2] : ALLE_SLOTS).forEach((n) => {
      const liste = liesPfad(daten, `${proBasis(n, hh, daten)}.firma.beteiligte`);
      if (!Array.isArray(liste)) return;
      if (!liste.some((b) => Number(b?.atSlot) === slot)) return;
      aendere(
        `${proBasis(n, hh, daten)}.firma.beteiligte`,
        liste.map((b) => (Number(b?.atSlot) === slot ? { ...b, atSlot: null } : b))
      );
    });
  };

  const at2Anlegen = () => aendere(slotBasis(2, hh), neueSpalteVorlage(2));

  // waehleAT2Kunde(): Kundendatensatz in den AT2-Slot mergen.
  const kundeUebernehmen = (kunde) => {
    const basis = slotBasis(2, hh);
    aendere(basis, {
      ...(liesPfad(daten, basis) ?? neueSpalteVorlage(2)),
      personData: {
        ...(liesPfad(daten, `${basis}.personData`) ?? {}),
        person: {
          ...(liesPfad(daten, `${basis}.personData.person`) ?? {}),
          firstName: kunde.vorname ?? '',
          lastName: kunde.nachname ?? '',
          ...(kunde.anrede ? { gender: kunde.anrede } : {})
        },
        ...(kunde.geburtsdatum ? { dob: kunde.geburtsdatum } : {}),
        ...(kunde.geburtsort ? { birthPlace: kunde.geburtsort } : {})
      },
      ...(kunde.email || kunde.telefon
        ? {
            contactInfo: {
              ...(liesPfad(daten, `${basis}.contactInfo`) ?? {}),
              ...(kunde.email ? { email: kunde.email } : {}),
              ...(kunde.telefon
                ? {
                    telephone: {
                      phonePrefix: kunde.telefonVorwahl ?? '',
                      phoneNumber: kunde.telefon
                    }
                  }
                : {})
            }
          }
        : {}),
      ...(kunde.strasse || kunde.plz || kunde.ort
        ? {
            livingSituation: {
              ...(liesPfad(daten, `${basis}.livingSituation`) ?? {}),
              address: {
                street: kunde.strasse ?? '',
                houseNo: kunde.hausnummer ?? '',
                plz: kunde.plz ?? '',
                ort: kunde.ort ?? ''
              }
            }
          }
        : {})
    });
    aendere(`${proBasis(2, hh, daten)}.herkunft`, {
      quelle: 'kundenmodul',
      kundeId: kunde.id ?? null
    });
    setPickerOffen(false);
    springeZuAt(2);
  };

  const spaltenRahmen = (slot, inhalt) => (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        height: '100%',
        transition: 'box-shadow .3s',
        boxShadow: hervorgehoben === slot ? '0 0 0 3px rgba(1,119,179,.65)' : 'none'
      }}>
      {inhalt}
    </Paper>
  );

  return (
    // Haushalts-Karte (Martin 18.08.2026: „mit weißem hintergrundrahmen die
    // Haushalte zusammenfassen … grafisch zu umschließen als 1. Haushalt und
    // 2. Haushalt") — je Haushalt EIN umschließender Rahmen, beschriftet auf
    // der Rahmenlinie; hell weiß, im Dark der Karten-Token, kantig.
    // Kein eigener Karten-Rahmen mehr: die Pro-Akte ummantelt jeden Haushalt
    // bereits selbst ("Haushalt N:"-Kopf in ProAkteNativ/ZusatzHaushalte) —
    // die 18.08.-Karte hier erzeugte einen Doppelrahmen (Martin, Screenshot).
    <Box>
      <Grid container spacing={3}>
        {/* AT1 immer halbbreit: der AT2-Slot (auch als Leer-Karte) steht per
            Martins Vorgabe IMMER rechts daneben, nie darunter. */}
        <Grid item xs={12} md={6}>
          {spaltenRahmen(
            1,
            <ErrorBoundary>
              <AntragstellerSpalte
                slot={1}
                voll
                daten={daten}
                aendere={aendere}
                onSpringeZuAt={springeZuAt}
                haushaltIndex={hh}
                spaltenRef={(el) => {
                  refs.current[1] = el;
                }}
              />
            </ErrorBoundary>
          )}
        </Grid>

        <Grid item xs={12} md={6}>
          {at2Vorhanden ? (
            spaltenRahmen(
              2,
              <ErrorBoundary>
                <AntragstellerSpalte
                  slot={2}
                  // Zusatzhaushalte laufen immer mit der vollen Feldtiefe
                  // („keine beschränkten angaben", Martin 30.07.); in
                  // Haushalt 1 bleibt die EP2-Kurzform für AT2 wie bisher.
                  voll={istZusatzHaushalt || !!liesPfad(daten, `${proBasis(2, hh, daten)}.voll`)}
                  removable
                  daten={daten}
                  aendere={aendere}
                  onEntfernen={entferneAt}
                  onSpringeZuAt={springeZuAt}
                  haushaltIndex={hh}
                  spaltenRef={(el) => {
                    refs.current[2] = el;
                  }}
                />
              </ErrorBoundary>
            )
          ) : (
            // at2LeerSlotHtml(): gestrichelte Karte statt leerer Felder
            <Paper
              variant="outlined"
              sx={{
                p: 4,
                height: '100%',
                borderStyle: 'dashed',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.5,
                textAlign: 'center'
              }}>
              <Icon icon="tabler:user-plus" width={34} color={BLAU} />
              <Typography fontWeight={700}>{atKurzLabel(2, hh)}</Typography>
              <Typography fontSize={14} color="text.secondary">
                Noch kein zweiter Antragsteller zugeordnet
              </Typography>
              <Stack direction="row" gap={1} flexWrap="wrap" justifyContent="center">
                <Button
                  variant="contained"
                  size="small"
                  sx={{ background: BLAU, textTransform: 'none' }}
                  startIcon={<Icon icon="tabler:users" />}
                  onClick={() => setPickerOffen(true)}>
                  Aus Kundenmodul hinzufügen
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none' }}
                  startIcon={<Icon icon="tabler:plus" />}
                  onClick={at2Anlegen}>
                  Leer anlegen
                </Button>
              </Stack>
            </Paper>
          )}
        </Grid>

        {zusatzSlots.map((n) => (
          <Grid item xs={12} md={6} key={n}>
            {spaltenRahmen(
              n,
              <ErrorBoundary>
                <AntragstellerSpalte
                  slot={n}
                  voll
                  removable
                  daten={daten}
                  aendere={aendere}
                  onEntfernen={entferneAt}
                  onSpringeZuAt={springeZuAt}
                  spaltenRef={(el) => {
                    refs.current[n] = el;
                  }}
                />
              </ErrorBoundary>
            )}
          </Grid>
        ))}
      </Grid>

      {zusatzSlots.length ? (
        <Typography fontSize={12.5} color="text.secondary" mt={2}>
          AT3/AT4 laufen nach der EP2-Haushaltsregel mit je EIGENEM Haushalt (genau 2 Antragsteller
          bilden einen Haushalt) — die Gesamtbetrachtung konsolidiert über alle Haushalte.
        </Typography>
      ) : null}

      <At2KundenPicker
        offen={pickerOffen}
        onSchliessen={() => setPickerOffen(false)}
        onUebernehmen={kundeUebernehmen}
      />

      {/* Eigener Bestätigungsdialog statt window.confirm (Browser-Popup). */}
      <Dialog open={loeschSlot !== null} onClose={() => setLoeschSlot(null)} maxWidth="xs">
        <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>
          {`Antragsteller ${loeschSlot ?? ''} entfernen?`}
        </DialogTitle>
        <DialogContent>
          <Typography fontSize={14} color="text.secondary">
            Alle Angaben dieses Antragstellers in dieser Akte werden entfernt; Verknüpfungen zu
            Beteiligten werden gelöst. Die Aktion lässt sich nicht rückgängig machen.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLoeschSlot(null)} sx={{ textTransform: 'none' }}>
            Abbrechen
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={entferneAtBestaetigt}
            startIcon={<Icon icon="tabler:trash" width={15} />}
            sx={{ textTransform: 'none' }}>
            Entfernen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
