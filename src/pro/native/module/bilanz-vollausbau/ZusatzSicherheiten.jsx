// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Zusatzsicherheiten: Mietabtretungen (§ 398 BGB) und
// Kontoverpfändungen (§ 1273 BGB), Original Z. 20001–20038. Im Original gab es
// dafür KEIN Erfassungs-UI (nur Musterkunden-Seeds) — hier erstmals als echte
// Erfassung. Sie speisen K1/K2 der Konfliktprüfung, die Icons 🏠/🔒 der
// Rangtabelle und den Zusatzsicherheiten-Block des Vollstreckungsprofils.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import PositionsListe from '../../PositionsListe';
import { Erfassung, LeerZustand, SektionKarte } from './BilanzBausteine';
import { euroK } from './bilanzRechnenVoll';
import { KONTOVERPFAENDUNG_FELDER } from './felderBilanzVoll';
import { FARBE } from './bilanzKonstanten';
import { P } from './bilanzDatenquelle';

const MIET_HINWEIS =
  'Mietabtretungen werden je Wohneinheit direkt an der Immobilie erfasst (Antragsteller-Tab → ' +
  'Immobilie → Sicherheiten & Grundschulden → „Wohneinheiten & Mietabtretung“) und stehen hier zur Übersicht.';

const EP2_HINWEIS =
  'EP2 kennt für Mietabtretungen und Kontoverpfändungen keine Felder — sie werden ausschließlich ' +
  'in der Pro-Akte geführt und erscheinen nur im Akten-Export, nicht in der Europace-Übergabe.';

export default function ZusatzSicherheiten({ daten, aendere, roh, immoOpt }) {
  const { mietAbtretungen, kontoVerpfaendungen, grundschulden } = roh;
  const gsOpt = (grundschulden || []).map((g) => ({
    wert: g?.id,
    label: `${g?.glaeubigerName || 'Gläubiger offen'} · ${euroK(g?.betrag)}${g?.rang ? ` · ${g.rang}. Rang` : ''}`
  }));

  // EasyFin-Sektion (Martin 02.10.2026: „das darüber gefällt mir grafisch
  // nicht"): die zwei blauen Hinweiskästen sind Kopfzeile + ℹ geworden; der
  // blaue Erfassungsbalken der Kontoverpfändungen bleibt bewusst (Martin).
  return (
    <SektionKarte
      icon="tabler:shield-lock"
      titel="Zusatzsicherheiten"
      anzahl={mietAbtretungen.length + kontoVerpfaendungen.length}
      info={`${EP2_HINWEIS} ${MIET_HINWEIS}`}
      unterzeile="Mietabtretungen und Kontoverpfändungen — nur in der Pro-Akte, nicht in der Europace-Übergabe."
    >
      <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)" mb={0.75}>
        Mietabtretungen ({mietAbtretungen.length})
      </Typography>
      {mietAbtretungen.length === 0 ? (
        <Box mb={2}>
          <LeerZustand icon="tabler:home">
            Keine Mietabtretung erfasst — erfasst wird je Wohneinheit an der Immobilie (Sicherheiten
            &amp; Grundschulden → „Wohneinheiten &amp; Mietabtretung“).
          </LeerZustand>
        </Box>
      ) : (
        <Box mb={2}>
          {mietAbtretungen.map((m, i) => (
            <Stack
              key={i}
              direction="row"
              alignItems="center"
              gap={1}
              py={0.75}
              borderBottom="1px solid #F3F4F6"
              flexWrap="wrap"
            >
              <Icon icon="tabler:home" width={18} color={FARBE.primaer} />
              <Typography fontSize={14} fontWeight={600}>
                {m?.glaeubigerName || 'Gläubiger offen'}
              </Typography>
              <Typography fontSize={13.5} color="text.secondary">
                {euroK(m?.monatsbetrag)} / Monat
                {m?.bestelltAm ? ` · bestellt ${m.bestelltAm}` : ''}
              </Typography>
              <Box ml="auto" />
              <Chip
                size="small"
                label={m?.typ === 'offen' ? 'offen angezeigt' : 'still'}
                color={m?.typ === 'offen' ? 'success' : 'warning'}
                variant="outlined"
                sx={{ fontSize: 14 }}
              />
              {m?.typ === 'still' && !m?.angezeigtAm ? (
                <Chip
                  size="small"
                  icon={<Icon icon="tabler:alert-triangle" width={15} />}
                  label="Anfechtungsrisiko (§§ 130–132 InsO)"
                  sx={{
                    bgcolor: 'var(--ef-ton-gelb)',
                    color: 'var(--ef-ton-text-gelb)',
                    '& .MuiChip-icon': { color: 'inherit' },
                    fontSize: 11
                  }}
                />
              ) : null}
              <Chip
                size="small"
                label={m?.aktivitaet === 'aktiv' ? 'Bank zieht ein' : 'inaktiv'}
                sx={{ fontSize: 14 }}
              />
            </Stack>
          ))}
        </Box>
      )}

      {kontoVerpfaendungen.length > 0 && (
        <Box mb={1.5}>
          {kontoVerpfaendungen.map((k, i) => (
            <Stack
              key={i}
              direction="row"
              alignItems="center"
              gap={1}
              py={0.75}
              borderBottom="1px solid #F3F4F6"
              flexWrap="wrap"
            >
              <Icon icon="tabler:lock" width={18} color={FARBE.primaer} />
              <Typography fontSize={14} fontWeight={600}>
                {k?.glaeubigerName || 'Gläubiger offen'}
              </Typography>
              <Typography fontSize={13.5} color="text.secondary">
                {k?.kontoBezeichnung || 'Konto'}
                {k?.kontoIBAN ? ` · ${k.kontoIBAN}` : ''}
              </Typography>
              <Box ml="auto" />
              <Chip
                size="small"
                label={k?.kontoArt === 'mieteingang' ? 'Mieteingangskonto' : 'Standardkonto'}
                variant="outlined"
                sx={{ fontSize: 14 }}
              />
              {k?.angezeigtAnBankAm ? (
                <Chip
                  size="small"
                  label={`Anzeige an Bank ${k.angezeigtAnBankAm}`}
                  color="success"
                  variant="outlined"
                  sx={{ fontSize: 14 }}
                />
              ) : (
                <Chip
                  size="small"
                  icon={<Icon icon="tabler:alert-triangle" width={15} />}
                  label="Anzeige an Bank fehlt — Insolvenzfestigkeit offen"
                  sx={{
                    bgcolor: 'var(--ef-ton-rot)',
                    color: 'var(--ef-ton-text-rot)',
                    '& .MuiChip-icon': { color: 'inherit' },
                    fontSize: 11
                  }}
                />
              )}
              {k?.sperrkonto ? (
                <Chip size="small" label="Sperrkonto" sx={{ fontSize: 14 }} />
              ) : null}
            </Stack>
          ))}
        </Box>
      )}

      {/* ERFASSUNG der Mietabtretungen hier ENTFERNT (Martin 18.08.2026:
          „Mietabtretung muss im Immobilienmodul liegen nicht separat, sondern
          unter jeder Wohneinheit") — die Übersichtszeilen oben und alle
          Rechenwege lesen unverändert proAnalyse.mietAbtretungen. */}
      <Erfassung titel={`Kontoverpfändungen (${kontoVerpfaendungen.length})`} icon="tabler:lock">
        <PositionsListe
          pfad={`${P}.kontoVerpfaendungen`}
          felder={KONTOVERPFAENDUNG_FELDER(immoOpt, gsOpt)}
          daten={daten}
          onAenderung={aendere}
          neuVorlage={{ kontoArt: 'mieteingang', sperrkonto: false }}
          leerText="Keine Kontoverpfändung erfasst."
          zeilenTitel={(k, i) =>
            `Kontoverpfändung ${i + 1}${k?.glaeubigerName ? ` · ${k.glaeubigerName}` : ''}`
          }
        />
      </Erfassung>
    </SektionKarte>
  );
}
