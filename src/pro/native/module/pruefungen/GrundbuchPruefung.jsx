// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen · Grundbuch — Upload, Rechte-Erkennung und Auswirkungsanalyse.
//
// AUFTRAG (Martin, 18.08.2026): „hier muss es auch eine grundbuchuploadfunktion
// geben, sodass die rechte direkt erkannt werden und analysiert werden, auch
// unter Prüfung muss es das tool geben."
//
// ── ES WIRD NICHTS NEU GEBAUT ────────────────────────────────────────────────
// Upload, KI-Auslese (/api/pro/bilanz-vollausbau/abt2-analyse), Vorschlagsliste
// und Übernahme stecken bereits in Abt2Grundbuch.jsx — bisher nur erreichbar
// über „Sicherheiten & Grundbuch" JE OBJEKT. Dieses Panel rendert DIESELBE
// Komponente mit einer Objektauswahl davor, damit das Werkzeug auch im
// Prüfungen-Reiter steht und jedes Objekt des Falls erreicht.
//
// ABLAGE bleibt unverändert und damit deckungsgleich mit dem Objektreiter:
//   Finanzierungsobjekt  → proAnalyse.finanzierungsobjektZusatz.abt2
//   Bestandsimmobilie i  → proAnalyse.objektZusatz[i].abt2
// Es entsteht KEIN zweiter Datenstand — was hier übernommen wird, steht sofort
// auch in der Objektansicht und in der Kreditanalyse.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Alert, Box, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

import ErrorBoundary from '@/services/ErrorBoundary';
import { liesPfad } from '@/pro/nativ/feldWerkzeuge';
import Abt2Grundbuch from '@/pro/nativ/module/bilanz-vollausbau/Abt2Grundbuch';
import { FINANZIERUNGSOBJEKT_ZUSATZ } from '@/pro/nativ/module/bilanz-vollausbau/objektSicherheiten';
import { finanzierungsobjektAlsImmobilie } from '@/pro/nativ/module/bilanz-vollausbau/finanzierungsobjektSicherheiten';

const EP2_BESTAND = 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';

/** Kurzbezeichnung eines Objekts für die Auswahl. */
const objektLabel = (immo, ersatz) => {
  const a = immo?.immobilie?.address || immo?.address || {};
  const zeile = [a.street, a.houseNo].filter(Boolean).join(' ');
  const ort = [a.plz, a.ort].filter(Boolean).join(' ');
  const text = [zeile, ort].filter(Boolean).join(', ');

  return text || ersatz;
};

function GrundbuchPruefung({ daten, aendere, vermittler }) {
  const [wahl, setWahl] = React.useState('fo');

  const bestand = React.useMemo(() => {
    const liste = liesPfad(daten, EP2_BESTAND);

    return Array.isArray(liste) ? liste : [];
  }, [daten]);

  const foImmo = React.useMemo(() => finanzierungsobjektAlsImmobilie(daten), [daten]);

  const istFo = wahl === 'fo';
  const index = istFo ? 0 : Number(wahl);
  const objekt = istFo ? foImmo : bestand[index];

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
        <Icon icon="tabler:book-2" width={18} />
        <Typography fontSize={14} fontWeight={600}>
          Grundbuch hochladen — Rechte erkennen und bewerten
        </Typography>
      </Stack>
      <Typography fontSize={13.5} color="text.secondary" mb={1.5}>
        Grundbuchauszug als PDF oder Bild hochladen: die Auslese schlägt die Rechte der Abteilung II
        vor, je übernommenem Recht folgen Auswirkungsanalyse und Unterlagenbedarf. Dasselbe Werkzeug
        wie im Objektreiter — übernommene Rechte stehen an beiden Stellen.
      </Typography>

      <TextField
        select
        size="small"
        label="Objekt"
        sx={{ minWidth: 320, mb: 2 }}
        value={wahl}
        onChange={(e) => setWahl(e.target.value)}
      >
        <MenuItem value="fo">
          Finanzierungsobjekt — {objektLabel(foImmo, 'Adresse noch offen')}
        </MenuItem>
        {bestand.map((immo, i) => (
          <MenuItem key={`bestand-${i}`} value={String(i)}>
            Bestandsimmobilie {i + 1} — {objektLabel(immo, 'Adresse noch offen')}
          </MenuItem>
        ))}
      </TextField>

      {/* Automatisch abgelegte Objektdokumente (Martin 20.08.2026): erkennt die
          EasyDocs-KI-Auslese einen Grundbuchauszug oder eine Sicherungszweck-
          erklärung, legt sie ihn hier am Objekt ab (immoDokumente.js) —
          sichtbar gemacht, damit der Automatismus nachvollziehbar bleibt. */}
      {(() => {
        const dokumente = liesPfad(
          daten,
          istFo
            ? 'proAnalyse.finanzierungsobjektZusatz.dokumente'
            : `proAnalyse.objektZusatz.${index}.dokumente`
        );

        if (!Array.isArray(dokumente) || !dokumente.length) return null;

        return (
          <Box
            sx={{
              mb: 2,
              p: 1.25,
              border: '1px solid var(--ef-rand, #e3e8ef)',
              borderRadius: '6px',
              background: 'var(--ef-flaeche, #f7f9fc)'
            }}
          >
            <Typography fontSize={14} fontWeight={600} mb={0.5}>
              Automatisch abgelegte Dokumente (EasyDocs-Erkennung)
            </Typography>
            {dokumente.map((d, i) => (
              <Stack key={`gbdok-${i}`} direction="row" alignItems="center" gap={0.75}>
                <Icon icon={d.typ === 'sze' ? 'tabler:file-shield' : 'tabler:book-2'} width={14} />
                <Typography fontSize={13.5}>
                  {d.typ === 'sze' ? 'Sicherungszweckerklärung' : 'Grundbuchauszug'} — {d.name}
                  {d.grundbuch?.blatt ? ` · Blatt ${d.grundbuch.blatt}` : ''}
                  {d.grundbuch?.amtsgericht ? ` · AG ${d.grundbuch.amtsgericht}` : ''}
                </Typography>
                {d.mediaUrl ? (
                  <Typography
                    component="a"
                    href={d.mediaUrl}
                    target="_blank"
                    rel="noreferrer"
                    fontSize={13.5}
                    sx={{ color: 'primary.main', textDecoration: 'none' }}
                  >
                    öffnen
                  </Typography>
                ) : null}
              </Stack>
            ))}
          </Box>
        );
      })()}

      {!istFo && !objekt ? (
        <Alert severity="info" sx={{ fontSize: 13.5 }}>
          Diese Bestandsimmobilie ist nicht mehr vorhanden — bitte oben ein Objekt wählen.
        </Alert>
      ) : (
        <ErrorBoundary>
          <Abt2Grundbuch
            daten={daten}
            aendere={aendere}
            index={index}
            basis={istFo ? FINANZIERUNGSOBJEKT_ZUSATZ : undefined}
            objekt={objekt}
            vermittler={vermittler}
          />
        </ErrorBoundary>
      )}
    </Box>
  );
}

export default GrundbuchPruefung;
