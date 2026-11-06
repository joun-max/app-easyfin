// ─────────────────────────────────────────────────────────────────────────────
// WERTINDIKATION — Objektwert-Feld je Immobilie (Vorbild: „Europace Objektwert
// — powered by VALUE" in BaufiSmart: indikativer Marktwert mit Spanne +
// indikativer Beleihungswert).
//
// WICHTIG (Quellenlage, siehe src/server/wertlauf/objektWertLauf.js Kopf):
// Es gibt KEINEN API-Weg, diese Werte über Europace abzurufen. Die Felder hier
// sind deshalb ERFASSUNG, keine Ermittlung: der Berater überträgt die Werte aus
// BaufiSmart/ValuePaper oder pflegt sie von Hand. Quelle + Stand laufen als
// Metadaten mit, damit die Herkunft lesbar bleibt. Sobald ein direkter
// Value-AG-API-Zugang existiert (Anfrage läuft), bekommt dieses Feld einen
// Abruf-Button — bis dahin bewusst keiner, es wird kein Wert erfunden.
//
// Speicherorte entscheidet der EINBINDENDE Host (beide Seiten pflegen, sonst
// driften Klassik und Pro auseinander — Warnung objektWertLauf.js Z. 89–93):
//   · Vorhaben:  proAnalyse.vorhabenWert  + Spiegel des Marktwerts nach
//                financeRequirement.finPurpose.marketValueFinancingObject
//   · Bestand i: proAnalyse.objektZusatz[i] + Spiegel nach
//                households…existingImmobilien[i].marketValue
// ─────────────────────────────────────────────────────────────────────────────

import { Box, Stack, Typography } from '@mui/material';
import React from 'react';
import ZahlFeldSM from '@/views/components/molecules/ZahlFeldSM';
import { euroDe } from '@/utils/zahlFormat';

/** Anzeigetext für die Quelle eines Werts. */
const QUELLE_TEXTE = {
  manuell: 'manuell erfasst',
  valuepaper: 'ValuePaper (BaufiSmart)',
  'europace-wertlauf': 'Objektwert-Lauf (Konsolidierung)',
  ki_indikation: 'KI-Indikation'
};

/** ISO-Stand → deutsches Datum; Rohtext bleibt stehen, wenn kein Datum lesbar. */
function standDe(stand) {
  const d = new Date(String(stand ?? ''));

  return Number.isNaN(d.getTime()) ? String(stand ?? '') : d.toLocaleDateString('de-DE');
}

/**
 * Objektwert-Feld (Marktwert, Spanne von/bis, Beleihungswert).
 *
 * @param {{
 *   wert?: {marktwert?:number, spanneMin?:number, spanneMax?:number,
 *           beleihungswert?:number, quelle?:string, stand?:string},
 *   onAendern: (neuerWert:object) => void,
 *   kompakt?: boolean
 * }} props  `onAendern` bekommt den KOMPLETTEN neuen Wert-Datensatz; Quelle
 *   wird bei jeder Handänderung auf 'manuell' und Stand auf jetzt gesetzt.
 */
export default function WertindikationFeld({ wert = {}, onAendern, kompakt = false }) {
  const setze = (feld) => (zahl) => {
    onAendern?.({
      ...wert,
      [feld]: zahl,
      quelle: 'manuell',
      stand: new Date().toISOString()
    });
  };

  const felder = [
    { feld: 'marktwert', label: 'Indikativer Marktwert' },
    { feld: 'spanneMin', label: 'Spanne von' },
    { feld: 'spanneMax', label: 'Spanne bis' },
    { feld: 'beleihungswert', label: 'Indikativer Beleihungswert' }
  ];

  const quelleText = QUELLE_TEXTE[wert?.quelle] ?? wert?.quelle ?? '';
  const spanne =
    wert?.spanneMin > 0 && wert?.spanneMax > 0
      ? `${euroDe(wert.spanneMin)} – ${euroDe(wert.spanneMax)}`
      : '';

  return (
    <Box>
      {!kompakt && (
        <Typography as="p" variant="label1" fontWeight={600} mb={1}>
          Objektwert (Wertindikation)
        </Typography>
      )}
      <Stack direction="row" gap={kompakt ? 3 : 5} flexWrap="wrap" alignItems="flex-end">
        {felder.map(({ feld, label }) => (
          <Box key={feld} sx={{ minWidth: kompakt ? 140 : 180 }}>
            <Typography as="label" variant="label1" mb={1} sx={{ display: 'block' }}>
              {label}
            </Typography>
            <ZahlFeldSM
              name={`wertindikation.${feld}`}
              value={wert?.[feld]}
              onValueChange={setze(feld)}
            />
          </Box>
        ))}
      </Stack>
      {(wert?.marktwert > 0 || quelleText) && (
        <Typography as="p" variant="label1" mt={1} sx={{ color: 'text.secondary' }}>
          {wert?.marktwert > 0 ? `${euroDe(wert.marktwert)}` : ''}
          {spanne ? ` | Spanne: ${spanne}` : ''}
          {wert?.beleihungswert > 0 ? ` | Beleihungswert: ${euroDe(wert.beleihungswert)}` : ''}
          {quelleText ? ` · Quelle: ${quelleText}` : ''}
          {wert?.stand ? ` · Stand: ${standDe(wert.stand)}` : ''}
        </Typography>
      )}
    </Box>
  );
}
