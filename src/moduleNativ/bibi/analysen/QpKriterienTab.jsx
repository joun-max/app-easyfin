// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Bank-Reiter „Kriterien (QP)".
//
// Port von BankQpKriterien() aus easyhypo/public/bibi-modul.html.
// Zeigt die Qualitypool/MYQ-Herauslagekriterien eines Produktanbieters als
// Freitext-Regeln, nach Kategorie gruppiert (Reihenfolge der ersten Sichtung).
//
// Reine Leseansicht: die Daten entstehen im MYQ-Extraktionslauf in easyhypo
// (scripts/qp-kriterien: Extraktor → Seed), nicht hier.
//
// ⚑ Solange dieser Lauf nicht abgelegt ist, liegt in der Datenbank kein
//   einziges BibiKriterium — dann erscheint der Leertext T.qpKeineDaten.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, TextField, Typography } from '@mui/material';

import { TabRahmen } from './Bausteine';
import * as daten from './datenquelle';
import { MARKE_DUNKEL } from './konfiguration';
import { T } from './texte';

/** Kriterien nach Kategorie gruppieren — Reihenfolge = erstes Auftreten. */
function gruppieren(kriterien) {
  const gruppen = [];
  const index = {};
  (kriterien ?? []).forEach((k) => {
    const g = k.kategorie || 'Weitere';
    if (index[g] == null) {
      index[g] = gruppen.length;
      gruppen.push({ kategorie: g, eintraege: [] });
    }
    gruppen[index[g]].eintraege.push(k);
  });

  return gruppen;
}

export default function QpKriterienTab({ bank }) {
  const bankId = bank ? String(bank._id ?? bank.id ?? '') : '';
  const synchronisiert = /^[0-9a-fA-F]{24}$/.test(bankId);

  // null = lädt noch · false = kein Datensatz · Objekt = Datensatz
  const [doc, setDoc] = React.useState(null);
  const [filter, setFilter] = React.useState('');

  React.useEffect(() => {
    if (!synchronisiert) {
      setDoc(false);

      return undefined;
    }
    let aktiv = true;
    setDoc(null);
    daten
      .qpKriterienLaden(bankId)
      .then((d) => {
        if (aktiv) setDoc(d || false);
      })
      .catch(() => {
        if (aktiv) setDoc(false);
      });

    return () => {
      aktiv = false;
    };
  }, [bankId, synchronisiert]);

  if (!synchronisiert) {
    return (
      <TabRahmen>
        <Typography sx={{ fontSize: '11.5px', color: '#9aa3b0' }}>
          {T.nichtSynchronisiert}
        </Typography>
      </TabRahmen>
    );
  }

  if (doc === null) {
    return (
      <TabRahmen>
        <Typography sx={{ fontSize: '12px', color: '#9aa3b0' }}>{T.laedt}</Typography>
      </TabRahmen>
    );
  }

  if (!doc) {
    return (
      <TabRahmen>
        <Typography sx={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
          {T.qpTitel}
        </Typography>
        <Typography sx={{ fontSize: '12px', color: '#9aa3b0' }}>{T.qpKeineDaten}</Typography>
      </TabRahmen>
    );
  }

  const alle = doc.kriterien ?? [];
  const q = filter.trim().toLowerCase();
  const gefiltert = alle.filter(
    (k) =>
      !q ||
      String(k.label ?? '')
        .toLowerCase()
        .includes(q) ||
      String(k.wert ?? '')
        .toLowerCase()
        .includes(q) ||
      String(k.kategorie ?? '')
        .toLowerCase()
        .includes(q)
  );
  const gruppen = gruppieren(gefiltert);
  const befuellt = alle.filter((k) => String(k.wert ?? '').trim()).length;

  return (
    <TabRahmen>
      <Typography sx={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
        {T.qpTitel}
      </Typography>
      <Typography sx={{ fontSize: '11.5px', color: '#5a6a7a', marginBottom: '10px' }}>
        {`MYQ-Herauslagekriterien dieses Anbieters — Freitext-Regeln je Kriterium. Stand ${
          doc.stand || '—'
        } · ${alle.length} Kriterien (${befuellt} befüllt). Beobachtungsdaten aus Qualitypool.`}
      </Typography>

      <TextField
        size="small"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder={T.qpFilter}
        sx={{ width: '100%', maxWidth: 360, marginBottom: '12px' }}
      />

      {gruppen.map((g, gi) => (
        <Box key={`g${gi}`} sx={{ marginBottom: '16px' }}>
          <Typography
            sx={{ fontWeight: 600, fontSize: '12.5px', color: MARKE_DUNKEL, marginBottom: '6px' }}
          >
            {`${g.kategorie} (${g.eintraege.length})`}
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', fontSize: '11.5px', width: '100%' }}>
              <tbody>
                {g.eintraege.map((k, ki) => {
                  const wert = String(k.wert ?? '').trim();

                  return (
                    <tr key={k.slug || ki}>
                      <td
                        style={{
                          padding: '4px 10px 4px 0',
                          verticalAlign: 'top',
                          width: 220,
                          color: '#33404d',
                          fontWeight: 500,
                          borderBottom: '0.5px solid #f0f2f5'
                        }}
                      >
                        {k.label}
                      </td>
                      <td
                        style={{
                          padding: '4px 0',
                          verticalAlign: 'top',
                          color: wert ? '#33404d' : '#c2c8d0',
                          whiteSpace: 'pre-wrap',
                          borderBottom: '0.5px solid #f0f2f5'
                        }}
                      >
                        {wert || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Box>
        </Box>
      ))}
    </TabRahmen>
  );
}
