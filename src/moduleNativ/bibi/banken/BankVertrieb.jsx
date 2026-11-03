// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — Untertab „Vertrieb & Anbindung".
//
// Nativer Nachbau von BankSla() in der ZWEITEN Fassung (bibi-modul.html
// Z. 8101). Die erste Definition (Z. 6929, SLA-Balken) wurde im Original von
// dieser überschrieben und ist damit toter Code — sie wird bewusst NICHT
// portiert.
//
// Aufbau: [Energie-Vertriebsinfo] → Block E → Block F → Auszahlungsmodalität.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Abschnitt, InfoRaster, Merkmal } from './bausteine';
import { EnergieVertriebInfo } from './BankProfil';
import { ERLAUBNIS, FARBEN } from './konstanten';
import {
  HINWEIS_AUSZAHLUNG_MITTE,
  HINWEIS_AUSZAHLUNG_SCHLUSS,
  HINWEIS_AUSZAHLUNG_VORSPANN
} from './texte';

function Unterlabel({ children }) {
  return (
    <Typography
      sx={{
        fontSize: '.6rem',

        letterSpacing: '.04em',
        color: FARBEN.textSehrLeise,
        fontWeight: 700,
        mb: 0.6
      }}
    >
      {children}
    </Typography>
  );
}

export default function BankVertrieb({ bank }) {
  const p = bank.profil || {};
  const energie = bank.energie || null;
  const vertraege = Array.isArray(p.vertragsarten) ? p.vertragsarten : [];

  return (
    <Box>
      {energie ? <EnergieVertriebInfo energie={energie} /> : null}

      <Abschnitt
        titel="E · Vermittler-/Tippgeber-Anbindung & Vergütung"
        farbe={FARBEN.primaer}
        hintergrund="var(--ef-ton-blau)"
        rahmen="var(--ef-rahmen)"
      >
        <Box mb={1.5}>
          <Unterlabel>Mögliche Verträge</Unterlabel>
          {vertraege.length ? (
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
              {vertraege.map((v) => (
                <Merkmal key={v} label={v} bg="#dcfce7" fg="#15803d" />
              ))}
            </Stack>
          ) : (
            <Typography
              sx={{ fontSize: '.72rem', color: FARBEN.textSehrLeise, fontStyle: 'italic' }}
            >
              keine hinterlegt
            </Typography>
          )}
        </Box>

        <Box mb={1.5}>
          <Unterlabel>Erlaubnisbezug (GewO)</Unterlabel>
          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
            {ERLAUBNIS.map((e) => (
              <Merkmal
                key={e.key}
                label={e.label}
                bg={p[e.key] ? '#dcfce7' : '#f1f5f9'}
                fg={p[e.key] ? '#15803d' : FARBEN.textSehrLeise}
              />
            ))}
          </Stack>
        </Box>

        <InfoRaster
          eintraege={[
            { label: 'Gewerbliches Geschäft möglich', wert: p.gewerblich },
            { label: 'Vergütung', wert: p.verguetung },
            { label: 'Stornohaftung / Haftungszeiten', wert: p.stornohaftung },
            { label: 'Onboarding / Nachweise', wert: p.onboarding }
          ]}
        />
      </Abschnitt>

      <Abschnitt
        titel="F · Technische Integration & Kooperationen"
        farbe="#1976D2"
        hintergrund="var(--ef-ton-blau)"
        rahmen="var(--ef-rahmen)"
      >
        <InfoRaster
          eintraege={[
            { label: 'Vertriebs-/Partnerportal', wert: p.portalUrl },
            { label: 'Portal-Funktionsumfang', wert: p.portalFunktionen },
            { label: 'Schnittstellen / APIs', wert: p.apis },
            { label: 'SSO', wert: p.sso },
            { label: 'BiPRO (Versicherer)', wert: p.bipro },
            { label: 'Maklerverwaltungs-/Vergleichsanbindung', wert: p.mvp },
            { label: 'Datenzugänge', wert: p.datenzugaenge },
            { label: 'EasyFin-Anbindung', wert: p.easyfin },
            { label: 'Kooperationen', wert: p.kooperationen }
          ]}
        />
      </Abschnitt>

      <Abschnitt
        titel="Auszahlungsmodalität (Darlehen & Provision)"
        farbe="#a16207"
        hintergrund="var(--ef-ton-gelb)"
        rahmen="#fde68a"
      >
        <InfoRaster
          spalten={1}
          eintraege={[
            { label: 'Auszahlungsmodalität Darlehen', wert: bank.auszahlungDarlehen },
            { label: 'Auszahlung Provision', wert: bank.auszahlungProvision },
            { label: 'SLA / Bearbeitung', wert: bank.sla },
            { label: 'Anbindung', wert: bank.anbindung }
          ]}
        />
        <Typography sx={{ fontSize: '.66rem', color: '#a16207', mt: 1, lineHeight: 1.5 }}>
          {HINWEIS_AUSZAHLUNG_VORSPANN}
          <b>Auszahlungsmodalität</b>
          {HINWEIS_AUSZAHLUNG_MITTE}
          <b>Provisionsstruktur</b>
          {HINWEIS_AUSZAHLUNG_SCHLUSS}
        </Typography>
      </Abschnitt>
    </Box>
  );
}
