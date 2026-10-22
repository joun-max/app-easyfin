// Feldherkunft (Marken + Farblogik) — eigene Datei, damit Darlehens-Editor,
// Klassik-Analyse und die gemeinsamen Analyse-Zonen sie ohne Kreisimport
// nutzen (Martin 01.10.2026: „Analyse & Berechnung" in Klassik UND Pro).
import React from 'react';
import { Box, Tooltip } from '@mui/material';
import { Icon } from '@iconify/react';

// ── Feldherkunft (Original: data-fh + body.feldherkunft-an, Z. 978–1090) ────
// Martin 18.08.2026: „felder sind nicht markiert als berechnet oder von EP2
// exportiert oder aktualisiert" — jedes Feld traegt seine Herkunft.
//
// Farblogik neu (Martin 30.09.2026: „ansicht zu klein, vor allem die
// farblogik — im easyfin design und größer"):
//  • Jede Herkunft hat EINE eigene Farbe (vorher doppelt: Gruen = EP2 und
//    ERFASST, Orange = +EB und MANUELL).
//  • Die Marke traegt immer Symbol + Wort, mind. 11 px — nie Farbe allein.
//  • Rahmen bleiben neutral. Nur „Ergaenzen" (gestrichelt) und „Manuell"
//    (Bernstein) greifen in den Feldrahmen ein — dort ist etwas zu tun.
// Schluessel bleiben unveraendert (ep2, eb, live, …), nur die Darstellung.
export const FELDHERKUNFT = {
  live: {
    label: 'Live',
    icon: 'tabler:bolt',
    farbe: '#0177b3',
    hinweis: 'live berechnet/aktualisiert',
    stil: { bg: '#0177b3', fg: '#ffffff', rand: '1px solid #0177b3' }
  },
  eb: {
    label: 'Ergänzen',
    icon: 'tabler:plus',
    farbe: '#0188cc',
    hinweis: 'EasyBaufi-Ergänzung (nicht in EP2) — noch offen',
    stil: { bg: 'transparent', fg: 'var(--ef-marke)', rand: '1px dashed #0188cc' },
    feldRahmen: { farbe: '#0188cc', art: 'dashed' }
  },
  erfasst: {
    label: 'Erfasst',
    icon: 'tabler:user',
    farbe: '#4b5563',
    hinweis: 'vom Vermittler erfasst',
    stil: {
      bg: 'var(--ef-flaeche-stark)',
      fg: 'var(--ef-tinte)',
      rand: '1px solid var(--ef-rahmen-stark)'
    }
  },
  ep2: {
    label: 'EP2',
    icon: 'tabler:download',
    farbe: '#0f766e',
    hinweis: 'aus Europace 2 übernommen',
    stil: { bg: 'var(--ef-ton-teal)', fg: 'var(--ef-ton-text-teal)', rand: '1px solid #99d5cf' }
  },
  docs: {
    label: 'EasyDocs',
    icon: 'tabler:file-text',
    farbe: '#6d28d9',
    hinweis: 'aus dem Kreditvertrag (EasyDocs) ausgelesen',
    stil: { bg: 'var(--ef-ton-lila)', fg: 'var(--ef-ton-text-lila)', rand: '1px solid #d4c4f7' }
  },
  manuell: {
    label: 'Manuell',
    icon: 'tabler:pencil',
    farbe: '#d97706',
    hinweis: 'berechneten Wert manuell überschrieben',
    stil: {
      bg: 'var(--ef-ton-orange)',
      fg: 'var(--ef-ton-text-orange)',
      rand: '1px solid #f0b86c'
    },
    feldRahmen: { farbe: '#d97706', art: 'solid' }
  },
  static: {
    label: 'Demo',
    icon: 'tabler:circle-dashed',
    farbe: '#6b7280',
    hinweis: 'statisch / Demo-Wert',
    stil: {
      bg: 'var(--ef-flaeche)',
      fg: 'var(--ef-text-leise)',
      rand: '1px dashed var(--ef-text-sehr-leise)'
    }
  }
};

/** Herkunfts-Marke (Chip) — Symbol + Wort, frei im Layout platzierbar. */
export function HerkunftMarke({ art, gross = false, titel }) {
  const def = FELDHERKUNFT[art];
  if (!def) return null;

  return (
    <Tooltip title={titel ?? `${def.label} = ${def.hinweis}`}>
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          flexShrink: 0,
          height: gross ? 28 : 26,
          px: gross ? '10px' : '8px',
          boxSizing: 'border-box',
          borderRadius: '999px',
          fontSize: 13.5,
          fontWeight: 700,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          bgcolor: def.stil.bg,
          color: def.stil.fg,
          border: def.stil.rand
        }}>
        <Icon icon={def.icon} width={14} />
        {def.label}
      </Box>
    </Tooltip>
  );
}
