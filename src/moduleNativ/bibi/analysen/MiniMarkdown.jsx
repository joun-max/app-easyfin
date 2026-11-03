// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Mini-Markdown-Renderer für Wiki- und Kriterien-Inhalte.
//
// Port von bibiMd() aus easyhypo/public/bibi-modul.html. Kann bewusst nur das,
// was in den Bibi-Wiki-Einträgen tatsächlich vorkommt:
//   # / ## / ###   Überschriften
//   - • *          Aufzählungen
//   | … | … |      Tabellen (erste Zeile = Kopf, Trennzeile wird verworfen)
//   **fett**       Fettschrift
//   *kursiv*       einzeilige Quellen-/Standangabe (grau, klein)
//
// KEIN allgemeiner Markdown-Parser und ganz bewusst kein dangerouslySetInnerHTML:
// die Inhalte stammen aus Mail-Import und Dokumentenauslese, also aus Quellen,
// die man nicht als HTML in die Seite lassen will.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box } from '@mui/material';

import { MARKE_DUNKEL } from './konfiguration';

/** **fett** in Textteile zerlegen. */
function fett(text) {
  return String(text)
    .split(/(\*\*[^*]+\*\*)/g)
    .map((teil, i) =>
      teil.startsWith('**') && teil.endsWith('**') ? (
        <b key={i}>{teil.slice(2, -2)}</b>
      ) : (
        <React.Fragment key={i}>{teil}</React.Fragment>
      )
    );
}

/** Tabellenzeile „| a | b |" in Zellen zerlegen (Randleerzellen entfernen). */
function zellen(zeile) {
  return zeile
    .split('|')
    .map((c) => c.trim())
    .filter((c, i, a) => !(i === 0 && c === '') && !(i === a.length - 1 && c === ''));
}

export default function MiniMarkdown({ text }) {
  const zeilen = String(text ?? '').split('\n');
  const aus = [];
  let liste = [];
  let tabelle = [];

  const leeren = () => {
    if (liste.length) {
      aus.push(
        <Box component="ul" key={`u${aus.length}`} sx={{ m: '4px 0 8px 18px', p: 0 }}>
          {liste.map((l, i) => (
            <li key={i} style={{ marginBottom: 2 }}>
              {fett(l)}
            </li>
          ))}
        </Box>
      );
      liste = [];
    }
    if (tabelle.length) {
      const reihen = tabelle.map(zellen).filter((r) => !r.every((c) => /^[-: ]+$/.test(c)));
      aus.push(
        <Box key={`t${aus.length}`} sx={{ overflowX: 'auto', my: '6px' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: '11.5px' }}>
            <tbody>
              {reihen.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) =>
                    ri === 0 ? (
                      <th
                        key={ci}
                        style={{
                          border: '0.5px solid #e1e5ea',
                          padding: '4px 9px',
                          textAlign: 'left',
                          background: 'var(--ef-ton-blau)'
                        }}
                      >
                        {fett(c)}
                      </th>
                    ) : (
                      <td
                        key={ci}
                        style={{
                          border: '0.5px solid #e1e5ea',
                          padding: '4px 9px',
                          textAlign: 'left',
                          background: 'var(--ef-karte)'
                        }}
                      >
                        {fett(c)}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      );
      tabelle = [];
    }
  };

  zeilen.forEach((roh, i) => {
    const t = roh.trim();
    if (t.startsWith('|')) {
      tabelle.push(t);

      return;
    }
    if (/^[-•*]\s+/.test(t)) {
      leeren();
      liste.push(t.replace(/^[-•*]\s+/, ''));

      return;
    }
    leeren();
    if (!t) return;

    if (t.startsWith('### ')) {
      aus.push(
        <Box key={i} component="h5" sx={{ m: '10px 0 4px', fontSize: '12px' }}>
          {t.slice(4)}
        </Box>
      );
    } else if (t.startsWith('## ')) {
      aus.push(
        <Box
          key={i}
          component="h4"
          sx={{ m: '12px 0 5px', fontSize: '12.5px', color: MARKE_DUNKEL }}
        >
          {t.slice(3)}
        </Box>
      );
    } else if (t.startsWith('# ')) {
      aus.push(
        <Box key={i} component="h3" sx={{ m: '12px 0 6px', fontSize: '13.5px' }}>
          {t.slice(2)}
        </Box>
      );
    } else if (t.startsWith('*') && t.endsWith('*') && !t.startsWith('**')) {
      aus.push(
        <Box key={i} sx={{ color: '#9aa3b0', fontSize: '10.5px', my: '6px' }}>
          {t.replace(/^\*|\*$/g, '')}
        </Box>
      );
    } else {
      aus.push(
        <Box key={i} component="p" sx={{ m: '3px 0', lineHeight: 1.55 }}>
          {fett(t)}
        </Box>
      );
    }
  });

  leeren();

  return <Box sx={{ fontSize: '12px' }}>{aus}</Box>;
}
