// ─────────────────────────────────────────────────────────────────────────────
// Spalten-Zusatz für Haushalt 1 (AT1/AT2) — der Teil des Antragsteller-Blocks,
// den ProAkteNativ.jsx heute nicht kennt: juristische Person, Firmen-Check,
// Beziehung zur Firma und die Beteiligten hinter der Firma.
//
// Der Orchestrator montiert diese Komponente UNTERHALB der FeldKatalog-Gruppen
// je AT-Spalte (AT1_BASIS bzw. AT2_BASIS). Sie trägt zugleich den Sprung-Anker
// `at-spalte-<basis>`, den die Beteiligten-Karten für „↓ Zu ATn springen"
// anspringen (Original: #at<n>-col).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box } from '@mui/material';
import ErrorBoundary from '@/services/ErrorBoundary';
import FirmenAntragsteller from './FirmenAntragsteller';
import { useHinweis } from './bausteine';

export default function SpaltenZusatz({ daten, aendere, spalte, melde: meldeExtern }) {
  const { melde: meldeIntern, leiste } = useHinweis();
  const melde = meldeExtern ?? meldeIntern;

  return (
    <Box id={`at-spalte-${spalte}`}>
      {meldeExtern ? null : leiste}
      <ErrorBoundary>
        <FirmenAntragsteller daten={daten} aendere={aendere} spalte={spalte} melde={melde} />
      </ErrorBoundary>
    </Box>
  );
}
