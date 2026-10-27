// ─────────────────────────────────────────────────────────────────────────────
// PositionsListe — generische editierbare Liste auf einem Array-Pfad in
// applicantData (Phase 0 der Nativ-Migration). Jede Zeile rendert ihre
// Felder über FeldKatalog (Blur-Commit → Autosave der Fallseite greift);
// Anlegen/Löschen schreibt das komplette Array über onAenderung.
// Verbraucher: Vermögensbilanz-Positionen, Immobiliendarlehen, Grundschulden.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import FeldKatalog from './FeldKatalog';
import { liesPfad } from './feldWerkzeuge';

/**
 * @param {number[]} [props.nurIndizes]  Rein additive GEFILTERTE SICHT: nur die
 *   Zeilen mit diesen echten Array-Indizes werden gerendert. Die Feldpfade
 *   bleiben `<pfad>.<echterIndex>.<feld>`, Anlegen/Löschen arbeiten weiter auf
 *   dem vollständigen Array — der Speicherweg ändert sich also nicht. Ohne die
 *   Prop verhält sich die Liste unverändert (alle Zeilen).
 *   Verbraucher: objektweise Grundschuldliste in ImmoKreditAnalyse.
 * @param {string} [props.hinzufuegenLabel]  Beschriftung des Anlege-Buttons.
 * @param {(eintrag, index) => React.ReactNode} [props.zeilenAktion]  Zusatz neben
 *   dem Zeilentitel (z. B. Sprung in die EasyBiz-Akte einer Beteiligung).
 * @param {(eintrag, index) => React.ReactNode} [props.zeilenFuss]  Optional,
 *   additiv: abgeleitete Anzeige UNTER den Feldern einer Zeile (z. B. die
 *   berechnete reguläre Unterhaltsfrist). Schreibt nichts; ohne die Prop
 *   bleibt die Liste unverändert. 30987358006  SBIN0003147  MUNNI DEVI
 */
export default function PositionsListe({
  titel,
  pfad,
  felder,
  daten,
  onAenderung,
  neuVorlage,
  leerText,
  zeilenTitel,
  spalten,
  nurIndizes,
  hinzufuegenLabel,
  zeilenAktion,
  zeilenFuss,
  // ADDITIV 02.10.2026: Anlegen läuft über eigene Knöpfe des Aufrufers
  // (z. B. Buch-/Briefgrundschuld) — dann kein zweiter „Hinzufügen"-Knopf.
  ohneAnlegen = false
}) {
  const eintraege = liesPfad(daten, pfad);
  const liste = Array.isArray(eintraege) ? eintraege : [];
  // Löschen OHNE Browser-Dialog (Martin 30.09.2026: „löschen von
  // kontoverpfändungen ohne browser frage"): der erste Klick fragt direkt in
  // der Zeile nach, erst „Löschen" entfernt den Eintrag.
  const [loeschFrage, setLoeschFrage] = React.useState(null);
  const erlaubt = Array.isArray(nurIndizes) ? nurIndizes.map(Number) : null;
  const sichtbar = liste
    .map((eintrag, index) => ({ eintrag, index }))
    .filter((e) => (erlaubt ? erlaubt.includes(e.index) : true));

  // Jede Zeile bekommt eine stabile String-ID — Verknüpfungsschlüssel für
  // Objekt ↔ Darlehen ↔ Grundschuld (Vergleiche immer über String(id)).
  const anlegen = () =>
    onAenderung(pfad, [...liste, { id: `pos-${Date.now()}`, ...(neuVorlage ?? {}) }]);
  const loeschen = (index) =>
    onAenderung(
      pfad,
      liste.filter((_e, i) => i !== index)
    );

  return (
    <Box mb={3}>
      <Stack direction="row" alignItems="center" mb={1}>
        {titel ? (
          <Typography fontWeight={600} fontSize={14}>
            {titel} ({sichtbar.length})
          </Typography>
        ) : null}
        {ohneAnlegen ? null : (
          <Button
            size="small"
            sx={{ ml: 'auto', textTransform: 'none' }}
            startIcon={<Icon icon="tabler:plus" />}
            onClick={anlegen}
          >
            {hinzufuegenLabel ?? 'Hinzufügen'}
          </Button>
        )}
      </Stack>
      {sichtbar.length === 0 ? (
        <Typography color="text.secondary" fontSize={14}>
          {leerText ?? 'Noch keine Einträge erfasst.'}
        </Typography>
      ) : (
        sichtbar.map(({ eintrag, index }) => (
          <Box
            key={index}
            border={1}
            borderColor="divider"
            borderRadius={1}
            p={2}
            mb={1.5}
            position="relative"
          >
            <Stack direction="row" alignItems="center" mb={1}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                {zeilenTitel ? zeilenTitel(eintrag, index) : `Position ${index + 1}`}
              </Typography>
              {zeilenAktion ? zeilenAktion(eintrag, index) : null}
              {loeschFrage === index ? (
                <Stack direction="row" alignItems="center" gap={1} ml="auto">
                  <Typography fontSize={14} fontWeight={600} color="error.main">
                    Eintrag löschen?
                  </Typography>
                  <Button
                    size="small"
                    color="error"
                    variant="contained"
                    sx={{ textTransform: 'none', minWidth: 0 }}
                    onClick={() => {
                      setLoeschFrage(null);
                      loeschen(index);
                    }}
                  >
                    Löschen
                  </Button>
                  <Button
                    size="small"
                    sx={{ textTransform: 'none', minWidth: 0 }}
                    onClick={() => setLoeschFrage(null)}
                  >
                    Abbrechen
                  </Button>
                </Stack>
              ) : (
                <Tooltip title="Eintrag löschen">
                  <IconButton
                    size="small"
                    sx={{ ml: 'auto' }}
                    onClick={() => setLoeschFrage(index)}
                  >
                    <Icon icon="tabler:trash" width={16} />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
            <FeldKatalog
              // `felder` darf auch eine Funktion sein: (eintrag, index) =>
              // Feldliste. Damit leitet eine Zeile ihre Felder aus der eigenen
              // Auswahl ab — z. B. zeigt ein Rahmenkredit Limit und
              // Inanspruchnahme statt Rate und Laufzeitende (Martin 06.08.2026:
              // „bei den Kreditarten müssen denk ich andere Abfragefelder
              // erscheinen"). Arrays verhalten sich unverändert.
              felder={(typeof felder === 'function' ? felder(eintrag, index) : felder).map((f) => ({
                ...f,
                pfad: `${pfad}.${index}.${f.pfad}`
              }))}
              daten={daten}
              onAenderung={onAenderung}
              spalten={spalten ?? { xs: 12, sm: 6, md: 3 }}
            />
            {zeilenFuss ? zeilenFuss(eintrag, index) : null}
          </Box>
        ))
      )}
    </Box>
  );
}
