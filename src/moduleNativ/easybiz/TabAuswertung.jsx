// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Haupt-Reiter „AUSWERTUNG".
//
// Portiert aus auswHtml/renderAuswertung/runAnalyse im HTML-Embed. Drei
// Zustände, wörtlich übernommen:
//   1. Auswertung vorhanden → Karte „📈 KI-Auswertung" + „🔄 Neu analysieren"
//   2. Firmendaten vorhanden, aber keine Analyse → Aufforderung mit
//      „📈 Analyse durchführen"
//   3. gar nichts → Leerzustand
// Während des Laufs: „KI-Auswertung wird erstellt …".
//
// Das Ergebnis wird — wie im Original — im Firmen-Snapshot abgelegt
// (firmaRegister.auswertung = { text, erstelltAm }) und damit mitgespeichert.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Karte, Platzhalter } from './bausteine';
import { kiAuswertung } from './datenquelle';
import { zeitpunktDe } from './rechnen';

export default function TabAuswertung({ register, onRegister, onMeldung }) {
  const [laedt, setLaedt] = useState(false);

  async function analysieren() {
    if (!register?.name) {
      onMeldung?.('Keine Firmendaten für die Analyse', 'warn');

      return;
    }
    setLaedt(true);
    try {
      const d = await kiAuswertung(register);
      onRegister?.({ ...register, auswertung: { text: d.text, erstelltAm: d.erstelltAm } });
      onMeldung?.('✓ KI-Auswertung erstellt', 'ok');
    } catch (e) {
      onMeldung?.(e.message || 'KI-Dienst nicht erreichbar', 'warn');
    } finally {
      setLaedt(false);
    }
  }

  if (laedt) {
    return (
      <Karte>
        <Typography sx={{ fontSize: 14, color: '#65a30d' }}>
          KI-Auswertung wird erstellt …
        </Typography>
      </Karte>
    );
  }

  if (register?.auswertung?.text) {
    return (
      <Karte
        titel="📈 KI-Auswertung"
        unterTitel={[register.name, zeitpunktDe(register.auswertung.erstelltAm)]
          .filter(Boolean)
          .join(' · ')}
        kopfSx={{ background: 'var(--ef-ton-gruen)' }}
        sx={{ border: '1px solid rgba(101,163,13,.35)' }}
        aktion={
          <Button
            size="small"
            onClick={analysieren}
            sx={{ textTransform: 'none', color: '#3f6212' }}
          >
            🔄 Neu analysieren
          </Button>
        }
      >
        <Box sx={{ fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
          {register.auswertung.text}
        </Box>
        <Typography sx={{ mt: 1.5, fontSize: 12.5, color: 'text.secondary' }}>
          Automatisch erstellt auf Basis der openregister.de-Daten · keine Rechts- oder
          Bonitätsberatung
        </Typography>
      </Karte>
    );
  }

  if (register?.name) {
    return (
      <Platzhalter
        icon="📈"
        titel="Auswertung"
        text={`Firmendaten vorhanden – Analyse erstellen für ${register.name}.`}
        kinder={
          <Button
            variant="contained"
            onClick={analysieren}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              background: '#65a30d',
              '&:hover': { background: '#4d7c0f' }
            }}
          >
            📈 Analyse durchführen
          </Button>
        }
      />
    );
  }

  return (
    <Platzhalter
      icon="📈"
      titel="Auswertung"
      text="Noch keine Analyse. Nach einer Firmen-Abfrage erscheint hier die KI-Auswertung der openregister.de-Daten."
    />
  );
}
