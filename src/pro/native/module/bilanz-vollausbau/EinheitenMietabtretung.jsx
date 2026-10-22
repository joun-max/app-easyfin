// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Wohneinheiten & Mietabtretung EINER Immobilie.
//
// Auftrag Martin 18.08.2026: „Mietabtretung muss im Immobilienmodul liegen
// nicht separat, sondern unter jeder Wohneinheit." Vorher lebte die Erfassung
// fallweit im Zusatzsicherheiten-Block der Gesamtbetrachtung — jetzt hängt sie
// hier je Objekt, gruppiert unter den Wohneinheiten.
//
// DATENHALTUNG UNVERÄNDERT: proAnalyse.mietAbtretungen bleibt das EINE
// fallweite Array (Konfliktprüfung K1/K2, Rangtabellen-Icons und
// Vollstreckungsprofil lesen es weiter) — diese Ansicht ist eine nach immoId
// gefilterte Sicht mit dem ECHTEN Array-Index als Schreibpfad (Muster
// DarlehenEditor). NEU ist nur das Zuordnungsfeld `einheitNr` je Abtretung.
// Wohneinheiten liegen im Objekt-Zusatzzweig (`${ZUSATZ}.einheiten`) mit den
// Feldnamen des easyhypo-Einheiten-Modals (einheitNr/lage/wohnflaeche/
// sollMieteMonat/mieterName/leerstand) — ein späterer Prototyp-/Biene-Sync
// findet dieselbe Form vor.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import FeldKatalog from '../../FeldKatalog';
import { liesPfad } from '../../feldWerkzeuge';
import { HinweisBox } from './BilanzBausteine';
import { euroK } from './bilanzRechnenVoll';
import { JA_NEIN } from './felderBilanzVoll';
import { P } from './bilanzDatenquelle';

const MIET_PFAD = `${P}.mietAbtretungen`;

// Feldsatz je Wohneinheit — Namen wie im easyhypo-Einheiten-Modal.
const EINHEIT_FELDER = [
  { pfad: 'einheitNr', label: 'Einheit Nr.', typ: 'text' },
  { pfad: 'lage', label: 'Lage (z. B. EG links)', typ: 'text' },
  { pfad: 'wohnflaeche', label: 'Wohnfläche (m²)', typ: 'betrag' },
  { pfad: 'sollMieteMonat', label: 'Kaltmiete / Monat', typ: 'betrag' },
  { pfad: 'mieterName', label: 'Mieter', typ: 'text' },
  { pfad: 'leerstand', label: 'Leerstand', typ: 'select', optionen: JA_NEIN }
];

// Feldsatz je Mietabtretung — wie MIETABTRETUNG_FELDER, aber OHNE die
// Zuordnungsfelder immoId/einheitNr (die trägt die Gruppierung).
const ABTRETUNG_FELDER = (gsOpt) => [
  { pfad: 'glaeubigerName', label: 'Gläubiger (Bank)', typ: 'text' },
  { pfad: 'grundschuldId', label: 'Zugehörige Grundschuld', typ: 'select', optionen: gsOpt },
  {
    pfad: 'typ',
    label: 'Art der Abtretung',
    typ: 'select',
    optionen: [
      { wert: 'still', label: 'Still (dem Mieter nicht angezeigt)' },
      { wert: 'offen', label: 'Offen (dem Mieter angezeigt)' }
    ]
  },
  { pfad: 'monatsbetrag', label: 'Abgetretene Miete / Monat', typ: 'betrag' },
  { pfad: 'bestelltAm', label: 'Bestellt am', typ: 'datum' },
  { pfad: 'angezeigtAm', label: 'Dem Mieter angezeigt am', typ: 'datum' },
  { pfad: 'mieterAnzahl', label: 'Anzahl Mieter', typ: 'text' },
  { pfad: 'mieterNamen', label: 'Mieternamen', typ: 'text' },
  {
    pfad: 'zessionsformular',
    label: 'Zessionsformular liegt vor',
    typ: 'select',
    optionen: JA_NEIN
  },
  {
    pfad: 'aktivitaet',
    label: 'Aktivität',
    typ: 'select',
    optionen: [
      { wert: 'inaktiv', label: 'Inaktiv (Bank zieht nicht ein)' },
      { wert: 'aktiv', label: 'Aktiv (Bank zieht ein)' }
    ]
  },
  { pfad: 'notizen', label: 'Notizen', typ: 'text' }
];

function AbtretungsKarte({ eintrag, index, daten, aendere, gsOpt }) {
  const felder = ABTRETUNG_FELDER(gsOpt).map((f) => ({
    ...f,
    pfad: `${MIET_PFAD}.${index}.${f.pfad}`
  }));
  const still = eintrag?.typ !== 'offen';

  return (
    <Box
      border={1}
      borderColor="divider"
      borderRadius="5px"
      p={1.5}
      mb={1}
      bgcolor="var(--ef-karte)"
    >
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
        <Typography fontSize={13.5} fontWeight={700}>
          🏠 Mietabtretung{eintrag?.glaeubigerName ? ` · ${eintrag.glaeubigerName}` : ''}
        </Typography>
        {still && !eintrag?.angezeigtAm ? (
          <Chip
            size="small"
            label="⚠ Anfechtungsrisiko (§§ 130–132 InsO)"
            sx={{ bgcolor: 'var(--ef-ton-gelb)', color: 'var(--ef-ton-text-gelb)', fontSize: 13.5 }}
          />
        ) : null}
        <Box ml="auto" />
        <Tooltip title="Mietabtretung löschen">
          <IconButton
            size="small"
            onClick={() => {
              const liste = liesPfad(daten, MIET_PFAD) ?? [];
              aendere(
                MIET_PFAD,
                liste.filter((_x, i) => i !== index)
              );
            }}
          >
            <Icon icon="tabler:trash" width={14} />
          </IconButton>
        </Tooltip>
      </Stack>
      <FeldKatalog
        felder={felder}
        daten={daten}
        onAenderung={aendere}
        spalten={{ xs: 12, sm: 6, md: 3 }}
      />
    </Box>
  );
}

/**
 * @param {object} p
 * @param {object} p.daten     applicantData
 * @param {Function} p.aendere Schreibweg der Pro-Akte
 * @param {string} p.zusatz    Objekt-Zusatzzweig (proAnalyse.objektZusatz.N bzw.
 *                             finanzierungsobjektZusatz) — trägt `einheiten`
 * @param {string} p.immoId    Objekt-Id für die Zuordnung der Abtretungen
 * @param {Array}  p.gsOpt     Grundschuld-Optionen dieses Objekts
 */
export default function EinheitenMietabtretung({ daten, aendere, zusatz, immoId, gsOpt }) {
  const einheitenRoh = liesPfad(daten, `${zusatz}.einheiten`);
  const einheiten = Array.isArray(einheitenRoh) ? einheitenRoh : [];
  const alle = liesPfad(daten, MIET_PFAD) ?? [];

  // Gefilterte Sicht mit ECHTEM Array-Index als Schreibpfad.
  const desObjekts = alle
    .map((eintrag, index) => ({ eintrag, index }))
    .filter((z) => z.eintrag?.immoId === immoId);
  const jeEinheit = (nr) =>
    desObjekts.filter((z) => String(z.eintrag?.einheitNr ?? '') === String(nr ?? ''));
  const ohneEinheit = desObjekts.filter(
    (z) =>
      !istBelegt(z.eintrag?.einheitNr) ||
      !einheiten.some((e) => String(e?.einheitNr ?? '') === String(z.eintrag.einheitNr))
  );

  const abtretungAnlegen = (einheitNr) =>
    aendere(MIET_PFAD, [
      ...alle,
      {
        immoId,
        einheitNr: einheitNr ?? undefined,
        typ: 'still',
        aktivitaet: 'inaktiv',
        zessionsformular: false
      }
    ]);

  const einheitAnlegen = () =>
    aendere(`${zusatz}.einheiten`, [...einheiten, { einheitNr: String(einheiten.length + 1) }]);

  const einheitLoeschen = (idx) =>
    aendere(
      `${zusatz}.einheiten`,
      einheiten.filter((_e, i) => i !== idx)
    );

  const summeMiete = einheiten.reduce((s, e) => s + (Number(e?.sollMieteMonat) || 0), 0);

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
        <Typography fontSize={14} fontWeight={700}>
          Wohneinheiten ({einheiten.length})
        </Typography>
        {summeMiete > 0 ? (
          <Chip
            size="small"
            variant="outlined"
            label={`Σ Kaltmiete ${euroK(summeMiete)} / Monat`}
            sx={{ fontSize: 13.5 }}
          />
        ) : null}
        <Box ml="auto" />
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon icon="tabler:door" width={14} />}
          onClick={einheitAnlegen}
          sx={{ textTransform: 'none', fontSize: 14 }}
        >
          Wohneinheit hinzufügen
        </Button>
      </Stack>

      {einheiten.length === 0 ? (
        <HinweisBox farbe="info">
          Noch keine Wohneinheit erfasst — „Wohneinheit hinzufügen&ldquo; legt die erste an.
          Mietabtretungen werden je Einheit direkt darunter erfasst.
        </HinweisBox>
      ) : null}

      {einheiten.map((e, idx) => {
        const zeilen = jeEinheit(e?.einheitNr);

        return (
          <Box
            key={`einheit-${idx}`}
            border={1}
            borderColor="divider"
            borderRadius="6px"
            p={1.5}
            mb={1.5}
            bgcolor="var(--ef-flaeche)"
          >
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
              <Icon icon="tabler:door" width={16} />
              <Typography fontSize={14} fontWeight={700}>
                Einheit {e?.einheitNr || idx + 1}
                {e?.lage ? ` · ${e.lage}` : ''}
              </Typography>
              {e?.leerstand === true || e?.leerstand === 'true' ? (
                <Chip
                  size="small"
                  label="Leerstand"
                  color="warning"
                  variant="outlined"
                  sx={{ fontSize: 13.5 }}
                />
              ) : e?.mieterName ? (
                <Chip
                  size="small"
                  label={e.mieterName}
                  variant="outlined"
                  sx={{ fontSize: 13.5 }}
                />
              ) : null}
              <Box ml="auto" />
              <Tooltip title="Wohneinheit löschen — Mietabtretungen bleiben erhalten und rutschen in die Gruppe ohne Einheiten-Zuordnung">
                <IconButton size="small" onClick={() => einheitLoeschen(idx)}>
                  <Icon icon="tabler:trash" width={14} />
                </IconButton>
              </Tooltip>
            </Stack>
            <FeldKatalog
              felder={EINHEIT_FELDER.map((f) => ({
                ...f,
                pfad: `${zusatz}.einheiten.${idx}.${f.pfad}`
              }))}
              daten={daten}
              onAenderung={aendere}
              spalten={{ xs: 12, sm: 6, md: 2 }}
            />

            <Stack direction="row" alignItems="center" gap={1} mt={1.5} mb={0.5}>
              <Typography fontSize={14} fontWeight={700} color="var(--ef-text-leise)">
                Mietabtretungen dieser Einheit ({zeilen.length})
              </Typography>
              <Box ml="auto" />
              <Button
                size="small"
                startIcon={<Icon icon="tabler:plus" width={13} />}
                onClick={() => abtretungAnlegen(e?.einheitNr || String(idx + 1))}
                sx={{ textTransform: 'none', fontSize: 14 }}
              >
                Mietabtretung erfassen
              </Button>
            </Stack>
            {zeilen.map((z) => (
              <AbtretungsKarte
                key={`ma-${z.index}`}
                eintrag={z.eintrag}
                index={z.index}
                daten={daten}
                aendere={aendere}
                gsOpt={gsOpt}
              />
            ))}
          </Box>
        );
      })}

      {/* Altbestand/Restgruppe: Abtretungen dieses Objekts ohne (gültige)
          Einheiten-Zuordnung — inkl. Nachzuordnung über das Einheit-Feld. */}
      {ohneEinheit.length > 0 ? (
        <Box mt={1}>
          <Typography fontSize={14} fontWeight={700} color="var(--ef-text-leise)" mb={0.5}>
            Ohne Einheiten-Zuordnung ({ohneEinheit.length})
          </Typography>
          {ohneEinheit.map((z) => (
            <Box key={`rest-${z.index}`}>
              <FeldKatalog
                felder={[
                  {
                    pfad: `${MIET_PFAD}.${z.index}.einheitNr`,
                    label: 'Wohneinheit zuordnen',
                    typ: 'select',
                    optionen: einheiten.map((e, i) => ({
                      wert: e?.einheitNr || String(i + 1),
                      label: `Einheit ${e?.einheitNr || i + 1}${e?.lage ? ` · ${e.lage}` : ''}`
                    }))
                  }
                ]}
                daten={daten}
                onAenderung={aendere}
                spalten={{ xs: 12, sm: 6, md: 3 }}
              />
              <AbtretungsKarte
                eintrag={z.eintrag}
                index={z.index}
                daten={daten}
                aendere={aendere}
                gsOpt={gsOpt}
              />
            </Box>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

const istBelegt = (w) => w !== undefined && w !== null && String(w).trim() !== '';
