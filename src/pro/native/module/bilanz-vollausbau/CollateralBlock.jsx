// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · „Abgetretene Verträge (Collaterals)" je Immobiliendarlehen
// (Original Z. 23467–23492 und addCollateral/removeCollateral Z. 23706–23728).
// Das Original erfasst über zwei prompt()-Dialoge — hier durch ein echtes
// Formular ersetzt; die vier Schnell-Anlage-Knöpfe des Originals
// (+ Bausparvertrag / + Lebensversicherung / + Depot/Wertpapiere / + Sonstiges)
// bleiben erhalten und legen die Zeile direkt mit dem richtigen `typ` an.
// Damit wird der Zusammenhang „LV/Bauspar ist an Darlehen X abgetreten"
// erstmals in der Suite abbildbar.
//
// Zwei Betriebsarten:
//   • ohne `nurIndex` — die Gesamtübersicht über alle Darlehen (wie bisher),
//   • mit  `nurIndex` — genau ein Darlehen, ohne Überschrift und Rahmen:
//     so hängt der Block als Abschnitt in der Darlehenskarte des Editors.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import PositionsListe from '../../PositionsListe';
import { AbschnittKopf, Erfassung } from './BilanzBausteine';
import { euroK, summe } from './bilanzRechnenVoll';
import { COLLATERAL_FELDER, collateralIcon, collateralLabel } from './felderBilanzVoll';
import { FARBE } from './bilanzKonstanten';
import { P } from './bilanzDatenquelle';

// Schnell-Anlage-Leiste des Originals (Z. 23486–23491) — Reihenfolge wörtlich;
// das „+" steckt seit 01.10.2026 im Plus-Icon wie bei Buch-/Briefgrundschuld.
const SCHNELL = [
  ['bauspar', 'Bausparvertrag'],
  ['lv', 'Lebensversicherung'],
  ['depot', 'Depot/Wertpapiere'],
  ['sonstig', 'Sonstiges']
];

// EasyFin-Design statt Lila (Martin 01.10.2026: „kein violett keine verspielten
// logos"): Primärblau, neutrale Karten, einfarbige tabler-Icons.

/** Liste + Schnellanlage + Erfassungsformular für EIN Darlehen. */
function CollateralListe({ daten, aendere, d, index }) {
  const coll = Array.isArray(d?.collaterals) ? d.collaterals : [];
  const pfad = `${P}.immoDarlehen.${index}.collaterals`;

  const anlegen = (typ) =>
    aendere(pfad, [...coll, { typ, bezeichnung: '', wert: null, notizen: '' }]);
  const entfernen = (ci) =>
    aendere(
      pfad,
      coll.filter((_e, k) => k !== ci)
    );

  return (
    <>
      {coll.length === 0 ? (
        <Typography fontSize={13.5} color="text.secondary" mb={1}>
          Keine Sicherheiten zugeordnet.
        </Typography>
      ) : (
        coll.map((c, ci) => (
          <Stack
            key={ci}
            direction="row"
            alignItems="center"
            gap={1.25}
            p="7px 10px"
            mb="4px"
            bgcolor="var(--ef-karte)"
            border="1px solid var(--ef-rahmen)"
            borderRadius="6px"
            flexWrap="wrap"
          >
            <Icon icon={collateralIcon(c?.typ)} width={18} color={FARBE.primaer} />
            <Box minWidth={0}>
              <Typography fontSize={13.5} fontWeight={600} color="var(--ef-tinte)">
                {c?.bezeichnung || collateralLabel(c?.typ)}
              </Typography>
              {c?.notizen ? (
                <Typography fontSize={13} color="text.secondary">
                  {c.notizen}
                </Typography>
              ) : null}
            </Box>
            <Box ml="auto" />
            {c?.wert ? (
              <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
                {euroK(c.wert)}
              </Typography>
            ) : null}
            <Tooltip title="Entfernen">
              <IconButton size="small" onClick={() => entfernen(ci)}>
                <Icon icon="tabler:x" width={14} />
              </IconButton>
            </Tooltip>
          </Stack>
        ))
      )}

      <Stack direction="row" gap={1} flexWrap="wrap" mt={1} mb={1.5}>
        {SCHNELL.map(([typ, label]) => (
          <Button
            key={typ}
            size="small"
            variant="outlined"
            startIcon={<Icon icon="tabler:plus" width={15} />}
            onClick={() => anlegen(typ)}
            sx={{ textTransform: 'none' }}
          >
            {label}
          </Button>
        ))}
      </Stack>

      <Erfassung titel={`Abgetretene Verträge bearbeiten (${coll.length})`} icon="tabler:pencil">
        <PositionsListe
          pfad={pfad}
          felder={COLLATERAL_FELDER}
          daten={daten}
          onAenderung={aendere}
          neuVorlage={{ typ: 'bauspar' }}
          leerText="Noch nichts abgetreten."
          zeilenTitel={(c, ci) =>
            `Sicherheit ${ci + 1} · ${c?.bezeichnung || collateralLabel(c?.typ)}`
          }
          spalten={{ xs: 12, sm: 6, md: 3 }}
        />
      </Erfassung>
    </>
  );
}

export default function CollateralBlock({ daten, aendere, immoDarlehen, nurIndex }) {
  const liste = Array.isArray(immoDarlehen) ? immoDarlehen : [];

  // ── Karten-Modus: nur dieses Darlehen, ohne Überschrift/Rahmen ────────────
  if (nurIndex != null) {
    const d = liste[nurIndex];
    if (!d) return null;

    return <CollateralListe daten={daten} aendere={aendere} d={d} index={nurIndex} />;
  }

  if (liste.length === 0) return null;

  return (
    <Box>
      <AbschnittKopf
        icon="tabler:file-certificate"
        titel="Abgetretene Verträge je Darlehen"
        unterzeile="Bausparverträge, Lebensversicherungen oder Depots, die an ein Darlehen abgetreten
          sind — etwa als Sondertilgungsquelle oder als Tilgungsersatz eines endfälligen Darlehens."
      />

      {liste.map((d, i) => {
        const coll = Array.isArray(d?.collaterals) ? d.collaterals : [];

        return (
          <Box
            key={d?.id ?? i}
            border={1}
            borderColor="divider"
            bgcolor="var(--ef-karte)"
            borderRadius="6px"
            p={2}
            mb={1.5}
          >
            <Stack direction="row" alignItems="center" mb={1} flexWrap="wrap" gap={1}>
              <Icon icon="tabler:building-bank" width={18} color={FARBE.primaer} />
              <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
                {d?.geber || 'Darlehensgeber offen'} · {euroK(d?.darlehensbetrag)}
              </Typography>
              <Box ml="auto" />
              <Typography fontSize={13.5} color="text.secondary">
                Sicherheitenwert{' '}
                <Box component="span" fontWeight={700} color="var(--ef-tinte)">
                  {euroK(summe(coll, 'wert'))}
                </Box>
              </Typography>
            </Stack>

            <CollateralListe daten={daten} aendere={aendere} d={d} index={i} />
          </Box>
        );
      })}
    </Box>
  );
}
