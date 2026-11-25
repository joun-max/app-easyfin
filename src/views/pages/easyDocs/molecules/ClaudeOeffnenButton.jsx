import { Icon } from '@iconify/react';
import { Box, Tooltip } from '@mui/material';
import React from 'react';
import { useParams } from 'next/navigation';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * EasyDocs — „In Claude öffnen": startet einen claude.ai-Chat zum Fall.
 *
 * Teil des Claude-Connectors (Martins Phase 2, 20.08.2026): claude.ai-Projekte
 * lassen sich von außen NICHT anlegen — die Annäherung an „ein Projekt je
 * Fall" ist ein vorbereiteter Chat je Fall: der Knopf übergibt den Auftrag
 * samt Fall-Id per claude.ai/new?q=…; die Daten holt sich Claude dort über
 * den EasyFin-Connector (Tools aus server/mcp/kern.js), die KI-Nutzung läuft
 * über das Abo des Vermittlers.
 *
 * Reiner Link — funktioniert unabhängig davon, ob der Connector schon
 * verbunden ist (claude.ai fragt sonst nach der Verbindung).
 * ─────────────────────────────────────────────────────────────────────────────
 */

function ClaudeOeffnenButton() {
  const param = useParams();
  const fallId = param?.id;

  if (!fallId) return null;

  const auftrag =
    `Arbeite über den EasyFin-Connector am Fall mit der fallId ${fallId}: ` +
    'Hole die fall_uebersicht und die eingangskorb_liste. Lies dann die Eingangskorb-Dokumente ' +
    'mit dokument_lesen, bestimme je Dokument die Kategorie AUSSCHLIESSLICH aus katalog_liste ' +
    'und sortiere eindeutige Fälle mit dokument_zuordnen ein. Bei unklarem Antragsteller-Bezug ' +
    'applicant "unbekannt" lassen und das Dokument benennen statt raten. Fasse am Ende zusammen, ' +
    'was einsortiert wurde und was offen bleibt.';

  return (
    <Tooltip title="Fall in claude.ai öffnen — Claude arbeitet über den EasyFin-Connector mit Ihrem Claude-Abo (Verbindung unter claude.ai → Einstellungen → Connectors)">
      <Box
        component="a"
        href={`https://claude.ai/new?q=${encodeURIComponent(auftrag)}`}
        target="_blank"
        rel="noopener noreferrer"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.875,
          px: 1.75,
          py: 1,
          borderRadius: '8px',
          border: '1px solid var(--ef-rahmen-stark)',
          color: 'var(--ef-marke)',
          fontSize: 13,
          fontWeight: 700,
          cursor: 'pointer',
          textDecoration: 'none',
          '&:hover': { bgcolor: 'var(--ef-ton-blau)', borderColor: 'var(--ef-marke)' }
        }}>
        <Icon icon="tabler:message-chatbot" width={16} />
        In Claude öffnen
      </Box>
    </Tooltip>
  );
}

export default ClaudeOeffnenButton;
