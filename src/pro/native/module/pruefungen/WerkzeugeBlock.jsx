// ─────────────────────────────────────────────────────────────────────────────
// WerkzeugeBlock — Akkordeon „Werkzeuge" im Bereich Prüfungen.
//
// Martin 01.10.2026: „Netto-Rechner als Tool-Modul unter Prüfungen". Je
// Antragsteller eine Zeile mit Namen und dem Button „Nettoeinkommen-Rechner
// öffnen" — es ist DERSELBE NettoKalkulatorDialog wie im Bereich Einkommen
// (gleiche Datenpfade proAnalyse.einkommen.<at>.kalk, gleiche Übernahme über
// nettoUebernehmen aus dem Widget). Keine zweite Rechenlogik.
//
// Props: { daten, aendere, at2Vorhanden, fallId }
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { EF_BLAU } from '../../AbschnittKarte';
import { liesPfad } from '../../feldWerkzeuge';
import NettoKalkulatorDialog from '../einkommen-kalkulatoren/NettoKalkulatorDialog';
import { nettoUebernehmen } from '../einkommen-kalkulatoren/NettoKalkulatorWidget';
import {
  BESCHAEFT_LABEL,
  beschaeftSchluessel,
  ekPfadAt
} from '../einkommen-kalkulatoren/einkommenRechnen';

const AT1_BASIS = 'households.0.applicants.firstApplicant';
const AT2_BASIS = 'households.0.applicants.secondApplicant';

function antragsteller(daten, nummer) {
  const basis = nummer === 2 ? AT2_BASIS : AT1_BASIS;
  const vorname = liesPfad(daten, `${basis}.personData.person.firstName`) ?? '';
  const nachname = liesPfad(daten, `${basis}.personData.person.lastName`) ?? '';
  const beschaeftEnum = liesPfad(daten, `${basis}.financialData.occupation.@type`);
  const beschaeftLabel = BESCHAEFT_LABEL[beschaeftSchluessel(beschaeftEnum)] ?? '';
  const kalk = liesPfad(daten, ekPfadAt(`at${nummer}`, 'kalk')) ?? {};

  return {
    schluessel: `at${nummer}`,
    basis,
    nummer,
    name: `${vorname} ${nachname}`.trim() || `Antragsteller ${nummer}`,
    beschaeftEnum,
    beschaeftLabel,
    steuerId: liesPfad(daten, `${basis}.financialData.taxId`),
    monate: kalk.result?.monate ?? 0
  };
}

export default function WerkzeugeBlock({ daten, aendere, at2Vorhanden = false, fallId }) {
  const [offenFuer, setOffenFuer] = useState('');

  const zeilen = [antragsteller(daten, 1), ...(at2Vorhanden ? [antragsteller(daten, 2)] : [])];

  return (
    <Box>
      <Typography fontSize={14} color="var(--ef-text-leise)" mb={1.5}>
        Rechner der Pro-Akte als Werkzeug — dieselben Daten und Ergebnisse wie im Bereich
        „Einkommen“; eine Übernahme landet in den Einkommensfeldern des Antragstellers.
      </Typography>

      <Stack gap={1}>
        {zeilen.map((z) => (
          <Stack
            key={z.schluessel}
            direction="row"
            alignItems="center"
            gap={1.5}
            flexWrap="wrap"
            px={2}
            py={1.25}
            sx={{
              border: '1px solid var(--ef-rahmen)',
              borderRadius: '6px',
              backgroundColor: 'var(--ef-flaeche)'
            }}>
            <Icon icon="tabler:user" width={20} color={EF_BLAU} style={{ flexShrink: 0 }} />
            <Box flex={1} minWidth={200}>
              <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)">
                {z.name}
              </Typography>
              <Typography fontSize={14} color="var(--ef-text-leise)">
                {[
                  `Antragsteller ${z.nummer}`,
                  z.beschaeftLabel,
                  z.monate ? `${z.monate} Monate analysiert` : 'noch nicht analysiert'
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            </Box>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon icon="tabler:calculator" width={16} />}
              sx={{ textTransform: 'none', fontSize: 14, whiteSpace: 'nowrap' }}
              onClick={() => setOffenFuer(z.schluessel)}>
              Nettoeinkommen-Rechner öffnen
            </Button>
          </Stack>
        ))}
      </Stack>

      {zeilen.map((z) => (
        <NettoKalkulatorDialog
          key={z.schluessel}
          offen={offenFuer === z.schluessel}
          onSchliessen={() => setOffenFuer('')}
          atSchluessel={z.schluessel}
          name={z.name}
          beschaeftEnum={z.beschaeftEnum}
          steuerIdMandant={z.steuerId}
          daten={daten}
          aendere={aendere}
          onUebernahme={(modus, ergebnis) => {
            nettoUebernehmen({
              aendere,
              atSchluessel: z.schluessel,
              atBasis: z.basis,
              modus,
              ergebnis
            });
            setOffenFuer('');
          }}
          fallId={fallId}
        />
      ))}
    </Box>
  );
}
