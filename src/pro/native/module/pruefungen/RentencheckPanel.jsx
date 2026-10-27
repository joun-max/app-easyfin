// ─────────────────────────────────────────────────────────────────────────────
// RentencheckPanel — Karte im Prüfungen-Reiter: zeigt kompakt den letzten
// Stand je Antragsteller (Ampel, Datum, Befunde, Gutachten) und öffnet das
// Fenster RentencheckDialog (Martin 01.10.2026: „zusätzlich ein Fenster wie
// beim Netto-Gutachten").
//
// MARTINS AUFTRAG (wörtlich): „bei gesetzlicher Rente gehört auch ein
// Rentencheck mit dazu. erstelle hier eine Lösung für die erstellung eines
// rentengutachtens mit dokumenten upload und automatischer gutachtenerzeugung
// mit Rentenkontoprüfungsautomatisation. […] Hilfe: Unterstützung bieten
// hierbei Sozialverbände wie der VdK oder professionelle Rentenberater."
// Und: „das ist auch ein Button im reiter Prüfen."
//
// ⚖ jur. Freigabe OFFEN — das Ergebnis heißt „Rentencheck (Entwurf)" und ist
// eine interne Plausibilitätsprüfung, KEINE Rechts- oder Rentenberatung (RDG).
// Der Pflicht-Disclaimer steht in rentencheck.js (RENTENCHECK_DISCLAIMER).
//
// Logik (Upload, Akte-Ablage, Prüfung, Gutachten) liegt im Hook
// useRentencheck (rentencheckHook.js) und wird vom Dialog genutzt — hier nur
// der gespeicherte Stand aus proAnalyse.pruefungen.rentencheck.<at>.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { AmpelStatus, HinweisBox } from '../../AbschnittKarte';
import { liesPfad } from '../../feldWerkzeuge';
import { PR } from './votumPruefung';
import { RENTENCHECK_DISCLAIMER } from './rentencheck';
import RentencheckDialog, { AMPEL_ANZEIGE } from './RentencheckDialog';

const BTN = { textTransform: 'none', fontSize: 14 };

function StandZeile({ label, stand }) {
  const ampel = stand?.ampel ? AMPEL_ANZEIGE[stand.ampel] : null;

  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1.5}
      flexWrap="wrap"
      sx={{ border: '1px solid var(--ef-rahmen)', borderRadius: '6px', px: 1.5, py: 1 }}>
      <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)" minWidth={130}>
        {label}
      </Typography>
      {stand?.am ? (
        <>
          <AmpelStatus farbe={ampel?.hex ?? ''} label={ampel?.label ?? 'Ampel unbekannt'} />
          <Typography fontSize={13} color="var(--ef-text-leise)">
            {new Date(stand.am).toLocaleString('de-DE')} · {(stand.befunde ?? []).length} Befund(e)
            · {(stand.dokumente ?? []).length} Dokument(e)
            {stand.gutachtenAm
              ? ` · Gutachten-PDF ${new Date(stand.gutachtenAm).toLocaleDateString('de-DE')}`
              : ''}
          </Typography>
        </>
      ) : (
        <Typography fontSize={13} color="var(--ef-text-leise)">
          noch kein Rentencheck
        </Typography>
      )}
    </Stack>
  );
}

export default function RentencheckPanel({ daten, aendere, at2Vorhanden = false, fallId }) {
  const [offen, setOffen] = useState(false);
  const standAt1 = liesPfad(daten, `${PR}.rentencheck.at1`) ?? null;
  const standAt2 = liesPfad(daten, `${PR}.rentencheck.at2`) ?? null;

  return (
    <Box>
      <Typography fontSize={14} color="var(--ef-text-leise)" mb={1.5}>
        Renteninformation, Versicherungsverlauf, Rentenbescheid und private Renteninformationen
        (Riester, Rürup, bAV, private Rentenversicherung) hinterlegen — die Auslese prüft den
        Versicherungsverlauf auf Lücken und fehlende Beitragszeiten (Ausbildung, Kindererziehung),
        den Bescheid auf Rentenart, Beginndatum, Entgeltpunkte sowie KV-/PV-Abzüge und erstellt das
        Rentengutachten (Entwurf) als PDF im Briefbogen mit Ablage in EasyDocs.
      </Typography>

      <Stack gap={1} mb={1.5}>
        <StandZeile label="Antragsteller 1" stand={standAt1} />
        {at2Vorhanden && <StandZeile label="Antragsteller 2" stand={standAt2} />}
      </Stack>

      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
        <Button
          size="small"
          variant="contained"
          onClick={() => setOffen(true)}
          startIcon={<Icon icon="tabler:file-certificate" width={16} />}
          sx={BTN}>
          Rentencheck öffnen
        </Button>
        {!fallId && (
          <Typography fontSize={13} color="var(--ef-text-leise)">
            Keine Fall-Id — Akte-Ablage und Akte-Leiste sind im Fenster deaktiviert.
          </Typography>
        )}
      </Stack>

      <HinweisBox ton="info" icon="tabler:scale" mt={2} mb={0}>
        {RENTENCHECK_DISCLAIMER}
      </HinweisBox>

      <RentencheckDialog
        offen={offen}
        onSchliessen={() => setOffen(false)}
        daten={daten}
        aendere={aendere}
        fallId={fallId}
        at2Vorhanden={at2Vorhanden}
      />
    </Box>
  );
}
