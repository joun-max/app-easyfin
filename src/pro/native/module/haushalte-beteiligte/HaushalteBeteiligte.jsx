// ─────────────────────────────────────────────────────────────────────────────
// Einstieg „Weitere Antragsteller-Haushalte" (Haushalt 2..n + AT3/AT4-
// Haushalte) für den Antragsteller-Reiter der Pro-Akte — sitzt ganz unten
// nach der Bankverbindung (Martins Vorgabe 29.07.).
//
// Die frühere Einkommensübersicht dieses Bereichs (Netto AT1/AT2, Familien-
// leistungen, Kindergeld-Rangfolge) ist seit 18.08.2026 KOMPLETT entfernt —
// Martin: „doppelte anzeige von Haushaltseinnahmen … zusammenlegen" und
// „das hier rauslassen, ist auch doppelt". Einnahmen-Summen stehen im Modul
// „Einkommen", die Kindergeld-/Haushaltsschalter je Kind im Modul „Kinder &
// Familienleistungen" — beide rechnen mit denselben Angaben.
//
// Der Firmen-/Beteiligten-Block der Spalten AT1/AT2 von Haushalt 1 hängt NICHT
// hier, sondern wird über <SpaltenZusatz> direkt unter den jeweiligen
// FeldKatalog-Gruppen montiert (siehe Datei-Kopf dort).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box } from '@mui/material';
import ErrorBoundary from '@/services/ErrorBoundary';
import ZusatzHaushalte from './ZusatzHaushalte';
import { useHinweis } from './bausteine';

export default function HaushalteBeteiligte({
  daten,
  aendere,
  collectData,
  submitForms,
  setSubmitForms,
  fallId
}) {
  const { melde, leiste } = useHinweis();

  return (
    <Box>
      {leiste}
      <ErrorBoundary>
        <ZusatzHaushalte
          daten={daten}
          aendere={aendere}
          melde={melde}
          collectData={collectData}
          submitForms={submitForms}
          setSubmitForms={setSubmitForms}
          fallId={fallId}
        />
      </ErrorBoundary>
    </Box>
  );
}
