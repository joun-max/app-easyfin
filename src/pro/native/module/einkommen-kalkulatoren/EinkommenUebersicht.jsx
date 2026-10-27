// ─────────────────────────────────────────────────────────────────────────────
// EinkommenUebersicht — Live-Einkommensliste des Haushalts
// (Nativ-Port von bilanzUpdateEinkommen + Einkommensteil bilanzUpdateAlles).
// Zeigt je Zeile Quelle, Betrag und Warnbanner (Mini-/Midijob), stellt bei
// Nebenbeschäftigungen brutto ↔ anrechenbar gegenüber, weist Kindergeld bzw.
// Familienzuschlag getrennt aus und zieht die Lebenshaltungskosten ab.
// Rechnet AUSSCHLIESSLICH über sammleHaushaltsEinkommen (eine Quelle).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo } from 'react';
import { Box, Chip, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { EK, euroDe2 } from './einkommenRechnen';
import { sammleHaushaltsEinkommen } from './haushaltsEinkommen';

const TEAL_L = '#f0fdfa';
const TEAL_B = 'rgba(14,116,144,.25)';

function Zeile({ label, quelle, betrag, warnung, farbe }) {
  const positiv = (Number(betrag) || 0) > 0;
  return (
    <Box
      p="6px 10px"
      mb="4px"
      borderRadius="5px"
      bgcolor={warnung ? '#fff7ed' : positiv ? TEAL_L : '#f9fafb'}
      border={`1px solid ${warnung ? '#fdba74' : positiv ? TEAL_B : '#e5e7eb'}`}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        flexWrap="wrap"
      >
        <Box>
          <Typography fontSize={14} fontWeight={600}>
            {label}
          </Typography>
          {quelle ? (
            <Typography fontSize={12.5} color="text.secondary">
              {quelle}
            </Typography>
          ) : null}
        </Box>
        <Typography
          fontSize={14}
          fontWeight={700}
          color={farbe ?? (positiv ? 'var(--ef-ton-text-teal)' : 'text.secondary')}
        >
          {euroDe2(betrag)}
        </Typography>
      </Stack>
      {warnung ? (
        <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={0.25}>
          {warnung}
        </Typography>
      ) : null}
    </Box>
  );
}

export default function EinkommenUebersicht({ daten, aendere, schuldendienst }) {
  const e = useMemo(() => sammleHaushaltsEinkommen(daten), [daten]);

  const ueberschuss = e.gesamtEinkommen - (Number(schuldendienst) || 0) - e.lhk;

  return (
    <Box mb={3}>
      <Typography fontWeight={700} fontSize={14} mb={1.5}>
        Einnahmen des Haushalts
      </Typography>

      <Zeile
        label={`Nettoeinkommen ${e.at1.name}`}
        quelle={`${e.at1.beschaeftLabel}${e.at1.jahresbasis ? ' · Jahresnetto ÷ 12' : ''}`}
        betrag={e.at1.netto}
        warnung={e.at1.warnung?.warn ? e.at1.warnung.msg : null}
      />
      {e.at2 && (
        <Zeile
          label={`Nettoeinkommen ${e.at2.name}`}
          quelle={`${e.at2.beschaeftLabel}${e.at2.jahresbasis ? ' · Jahresnetto ÷ 12' : ''}`}
          betrag={e.at2.netto}
          warnung={e.at2.warnung?.warn ? e.at2.warnung.msg : null}
        />
      )}

      {e.mieteinnahmen > 0 && (
        <Zeile label="Mieteinnahmen (Bestandsimmobilien)" betrag={e.mieteinnahmen} />
      )}

      {e.kindergeld.total > 0 && (
        <Zeile
          label={e.kindergeld.beamter ? 'Familienzuschlag (§ 40 BBesG)' : 'Kindergeld (§ 66 EStG)'}
          quelle={
            e.kindergeld.beamter
              ? `${e.kindergeld.anzahl} Kind(er) · Auszahlung über den Dienstherrn`
              : `${e.kindergeld.anzahl} Kind(er) · Familienkasse`
          }
          betrag={e.kindergeld.total}
          farbe={e.kindergeld.beamter ? 'var(--ef-ton-text-gelb)' : undefined}
        />
      )}

      {e.elterngeldTotal > 0 && (
        <Zeile
          label="Elterngeld (bankanerkannt)"
          quelle={`${e.elterngeldAktiv.length} Eintrag/Einträge`}
          betrag={e.elterngeldTotal}
        />
      )}

      {e.nebenbesch.length > 0 && (
        <Zeile
          label="Nebenbeschäftigungen (anrechenbar)"
          quelle={`brutto ${euroDe2(e.nebenbeschBrutto)} · Banken-Anrechnung ${
            e.nebenbeschBrutto > 0
              ? Math.round((e.nebenbeschAnrechenbar / e.nebenbeschBrutto) * 100)
              : 0
          } %`}
          betrag={e.nebenbeschAnrechenbar}
        />
      )}

      {e.zusatzrente > 0 && <Zeile label="Dauerhafte Zusatzrente" betrag={e.zusatzrente} />}
      {e.ehegattenunterhalt > 0 && (
        <Zeile label="Ehegattenunterhalt" betrag={e.ehegattenunterhalt} />
      )}

      {e.nebeneinkuenfteEp2 > 0 && e.nebenbesch.length === 0 && (
        <Zeile
          label="Nebeneinkünfte (EP2-Sammelfeld)"
          quelle="ohne Typ-Zuordnung — für die Banken-Anrechnung bitte oben typisiert erfassen"
          betrag={e.nebeneinkuenfteEp2}
        />
      )}

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        p="8px 10px"
        mt={1}
        borderRadius="5px"
        bgcolor="#0177b3"
        color="#fff"
      >
        <Typography fontSize={14} fontWeight={700} color="inherit">
          Summe Einnahmen
        </Typography>
        <Typography fontSize={14} fontWeight={800} color="inherit">
          {euroDe2(e.gesamtEinkommen)}
        </Typography>
      </Stack>

      {/* Lebenshaltungskosten (EP2-Methode) */}
      <Stack direction="row" alignItems="center" gap={1.5} mt={1.5} flexWrap="wrap">
        <TextField
          size="small"
          type="number"
          label="Lebenshaltungskosten (mtl.)"
          sx={{ width: 240 }}
          value={liesLhk(daten)}
          placeholder={String(e.lhkPauschale)}
          onChange={(ev) =>
            aendere(`${EK}.lhkManuell`, ev.target.value === '' ? undefined : ev.target.value)
          }
          InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
        />
        <Chip
          size="small"
          label={`EP2-Pauschale: ${euroDe2(e.lhkPauschale)} (800 Basis + 400 AT2 + 200 je Kind + 300 je Fahrzeug, max. 3)`}
          sx={{ fontSize: 12.5 }}
        />
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        p="8px 10px"
        mt={1.5}
        borderRadius="5px"
        border={1}
        borderColor="divider"
      >
        <Typography fontSize={14} fontWeight={700}>
          Überschuss nach Schuldendienst und Lebenshaltung
        </Typography>
        <Typography fontSize={14} fontWeight={800} color={ueberschuss >= 0 ? 'var(--ef-ton-text-teal)' : '#dc2626'}>
          {euroDe2(ueberschuss)}
        </Typography>
      </Stack>
    </Box>
  );
}

// Rohwert des manuellen LHK-Felds (leer = Pauschale als Platzhalter).
function liesLhk(daten) {
  const v = daten?.proAnalyse?.einkommen?.lhkManuell;
  return v === undefined || v === null ? '' : v;
}
