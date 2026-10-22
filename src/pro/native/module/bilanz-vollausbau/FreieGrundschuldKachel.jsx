// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Detailkachel des freien Beleihungsraums
// (#bilanz-freie-gs-info, Original Z. 10856–10882): je Immobilie der
// vollständige Rechenweg „Marktwert / × 80 % / − RS / = freier Raum", darunter
// die Gesamtsumme. Blendet sich aus, wenn keine Zeile geliefert wird.
//
// Geändert 11.08.2026 (Auftrag Martin, „Beides: Anzeige + Formel"): Der Schritt
// „+ GS-Zins×2" ist aus der Rechenkette RAUS — der dingliche Zins erweitert den
// Sicherungsrahmen der bestehenden Grundschuld, nicht den freien Raum
// (bilanzRechnenVoll.freieGrundschuldDetail). Er wird darunter als eigene,
// nachrichtliche Zeile ausgewiesen, damit die Zahl nicht verloren geht.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { InfoTip } from './BilanzBausteine';
import { FARBE, FREIE_GS_METHODE, FREIE_GS_TITEL } from './bilanzKonstanten';
import { euroK } from './bilanzRechnenVoll';

export default function FreieGrundschuldKachel({ detail, gesamt }) {
  if (!detail || detail.length === 0) return null;
  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={1}
      borderColor="divider"
      borderRadius="10px"
      p="12px 14px"
      mt={1.5}
    >
      <Typography
        fontSize={13.5}
        fontWeight={700}

        letterSpacing=".05em"
        color={FARBE.primaerDunkel}
        mb="6px"
      >
        {FREIE_GS_TITEL}
        <InfoTip text={FREIE_GS_METHODE} />
      </Typography>

      {/* Tabellarisch statt Fließtext (Martin 18.08.2026: „zu klein
          geschrieben nicht übersichtlich"): Objektname links, Ergebnis
          rechtsbündig wie in der Gesamtzeile — der Rechenweg steht als
          Sekundärzeile darunter. */}
      {detail.map((d) => (
        <Box key={d.immoId} py="8px" borderBottom="1px solid var(--ef-rahmen)">
          <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap="12px">
            <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
              {d.immo}
              <Typography component="span" fontSize={14} color="var(--ef-text-sehr-leise)">
                {' '}
                ·{' '}
                {/* „lastenfrei" nur noch, wenn es belegt ist (Martin 11.08.2026):
                    ohne erfasste Darlehensdaten steht dort der ehrliche Hinweis
                    statt einer Behauptung. */}
                {d.gsCount
                  ? `${d.gsCount} Grundschuld${d.gsCount !== 1 ? 'en' : ''}`
                  : d.belegt
                    ? 'lastenfrei (Darlehensstand erfasst)'
                    : 'Darlehen nicht erfasst — Raum unbekannt'}
              </Typography>
            </Typography>
            <Typography
              fontSize={14}
              fontWeight={700}
              whiteSpace="nowrap"
              fontFamily="inherit"
              color={
                !d.belegt
                  ? 'var(--ef-text-sehr-leise)'
                  : d.freierSpielraum > 0
                    ? 'var(--ef-ton-text-gruen)'
                    : 'var(--ef-ton-text-rot)'
              }
            >
              {d.belegt ? euroK(d.freierSpielraum) : 'nicht ermittelbar'}
            </Typography>
          </Stack>
          <Typography fontSize={14} color="var(--ef-text-leise)" mt="2px">
            {d.belegt
              ? `${euroK(d.marktwert)} Marktwert × 80 % = ${euroK(d.beleihungswert)} − ${euroK(
                  d.restschuld
                )} Restschuld = ${euroK(d.freierSpielraum)} freier Raum`
              : `${euroK(d.marktwert)} Marktwert × 80 % = ${euroK(
                  d.beleihungswert
                )} — Darlehensstand nachtragen`}
          </Typography>
          {/* Nachrichtlich: Sicherungsrahmen der BESTEHENDEN Grundschulden
              (Nominalbetrag + 2× kapitalisierter dinglicher Zins). Er wirkt
              zugunsten des bestehenden Gläubigers und ist deshalb seit
              11.08.2026 kein Bestandteil des freien Raums mehr. */}
          {d.gsCount ? (
            <Typography fontSize={13.5} color="var(--ef-text-sehr-leise)" mt="1px">
              Sicherungsrahmen der bestehenden Grundschulden: {euroK(d.gsBetrag)} +{' '}
              {euroK(d.gsZinsKapitalisiert)} dinglicher Zins (2×) = {euroK(d.sicherungsrahmen)} —
              wirkt für den bestehenden Gläubiger, zählt NICHT zum freien Raum
              {d.zinsAngenommen ? ' · Zinssatz angenommen (18 %), nicht erfasst' : ''}
            </Typography>
          ) : null}
        </Box>
      ))}

      <Stack direction="row" justifyContent="space-between" mt="8px">
        <Typography fontSize={14.5} fontWeight={800} color="var(--ef-ton-text-gruen)">
          Gesamt freier Beleihungsraum:
        </Typography>
        <Typography
          fontSize={14.5}
          fontWeight={700}
          color="var(--ef-ton-text-gruen)"
          fontFamily="inherit"
        >
          {euroK(gesamt)}
        </Typography>
      </Stack>
    </Box>
  );
}
