// ─────────────────────────────────────────────────────────────────────────────
// InfoTip — kanonischer ⓘ-Baustein aller Pro-Nativ-Module.
//
// Martins Auftrag 03.08.: „die informationsbutton fehlen: prüfe einmal alle
// infobutton in easyhypo und füge die infobutton in easyfin hinzu".
//
// WARUM EIGENE DATEI: Der Baustein stand bisher ausschließlich in
// module/bilanz-vollausbau/BilanzBausteine.jsx und war für Module außerhalb der
// Bilanz (kfz, pruefungen, einkommen-kalkulatoren) nur über einen
// Modul-Querimport erreichbar; ElterngeldBlock.jsx hatte deshalb eine eigene
// lokale Kopie. Diese Datei ist ab jetzt die EINZIGE Definition.
// BilanzBausteine.jsx re-exportiert sie unverändert weiter — alle bestehenden
// Importe (`import { InfoTip } from './BilanzBausteine'`) bleiben gültig.
//
// Darstellung 1:1 wie die bisherige Bilanz-Variante: tabler:info-circle in
// #0177b3, hochgestellt, `cursor: help`, Tooltip oben mit Pfeil.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Tooltip } from '@mui/material';
import { Icon } from '@iconify/react';

/** Suite-Primärfarbe — identisch zu FARBE.primaer in bilanzKonstanten.js. */
const PRIMAER = '#0177b3';

export function InfoTip({ text }) {
  if (!text) return null;

  return (
    <Tooltip title={text} arrow placement="top">
      <Box
        component="span"
        ml={0.5}
        sx={{ cursor: 'help', color: PRIMAER, fontSize: 12.5, verticalAlign: 'super' }}
      >
        <Icon icon="tabler:info-circle" width={13} style={{ verticalAlign: 'middle' }} />
      </Box>
    </Tooltip>
  );
}

export default InfoTip;
