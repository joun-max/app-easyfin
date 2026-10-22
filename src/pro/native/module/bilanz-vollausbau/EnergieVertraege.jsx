// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Energieverträge (openEnergieModal + renderEnergieAusgaben,
// Original Z. 13287–13589). Erfassung über den Feldkatalog (~35 Felder),
// Anzeige als orange Ausgabenkachel mit Zeile je Vertrag und Summenzeile
// „Gesamt Energie / Monat" — die Summe geht als Ausgabe in die Bilanz ein.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import PositionsListe from '../../PositionsListe';
import { Erfassung, InfoTip, SummenZeile } from './BilanzBausteine';
import { FARBE } from './bilanzKonstanten';
import { euroF } from './bilanzRechnenVoll';
import { energieFelder, energieIcon } from './felderBilanzVoll';
import { P } from './bilanzDatenquelle';
import { energieAusgabenAuswertung } from './energieSolarRechnen';
// Anker des Erfassungsblocks — Sprungziel aus „Verbraucherverträge / Abos".
import { ENERGIE_ANKER } from './EnergieSolarBausteine';

const NICHT_ANGESETZT = {
  gekuendigt: 'gekündigt — nicht angesetzt',
  einspeisung: 'Einspeisung — siehe Solaranlage'
};

const INHABER_LABEL = { at1: 'AT1', at2: 'AT2', beide: 'Beide' };

// Abschnittsköpfe des Prototyps (Infobutton-Sweep 03.08., Gruppe A1). Die
// Feldebene liegt als `tipp` in ENERGIE_FELDER; PositionsListe/FeldKatalog
// rendern die ~35 Felder aber als FLACHES Raster ohne Abschnitte. Die zwei
// Abschnittstexte stehen deshalb als Legende über der Erfassung.
const INFO_MALO =
  'MaLo-ID (Marktlokations-ID): 11-stellige Pflichtangabe seit 2018. Identifiziert die Verbrauchsstelle eindeutig. Strom und Gas haben SEPARATE MaLo-IDs. Seit 06.06.2025 bei An/Ab/Ummeldung gesetzlich vorgeschrieben. Wichtig für Anbieterwechsel. Steht auf der Strom-/Gasrechnung.';
const INFO_BONI =
  'Viele Anbieter bieten Sofortboni, Jahresboni oder Treue-Cashbacks. Diese können den effektiven Arbeitspreis deutlich senken. Bei Kündigungsklauseln beachten: Boni oft mit Mindestvertragsdauer oder Rückzahlung bei Kündigung verbunden.';

export default function EnergieVertraege({ daten, aendere, vertraege }) {
  const liste = Array.isArray(vertraege) ? vertraege : [];
  // Dieselbe Rechnung wie die Ausgabenseite: aktive Bezugsverträge,
  // Abschlag oder Jahresbetrag ÷ 12 (energieSolarRechnen.js).
  const auswertung = energieAusgabenAuswertung(liste);
  const gesamt = auswertung.summe;

  return (
    <Box mt={2}>
      <Box
        bgcolor="var(--ef-ton-orange)"
        border="1px solid #FDBA74"
        borderRadius="10px"
        p="12px 14px"
        mb={1.5}
      >
        <Stack direction="row" alignItems="center" gap={0.75} mb={1}>
          <Icon icon="tabler:bolt" width={16} color={FARBE.primaer} />
          <Typography
            fontSize={13.5}
            fontWeight={800}

            letterSpacing=".05em"
            color={FARBE.amber}
          >
            Strom / Gas / Energieverträge
          </Typography>
          <Box ml="auto">
            <Chip size="small" variant="outlined" label={`${liste.length} Vertrag/Verträge`} />
          </Box>
        </Stack>

        {liste.length === 0 ? (
          <Typography fontSize={14} color="text.secondary">
            Noch keine Energieverträge erfasst — die Energiekosten fehlen damit auf der
            Ausgabenseite.
          </Typography>
        ) : (
          <>
            {liste.map((e, i) => {
              const verbrauch = Number(e?.jahresverbrauch) || Number(e?.jahresverbrauchGas) || 0;
              const z = auswertung.zeilen[i];
              return (
                <Stack
                  key={i}
                  direction="row"
                  alignItems="center"
                  gap={1}
                  py="5px"
                  borderBottom="1px solid #FDE68A"
                  flexWrap="wrap"
                >
                  <Typography fontSize={14}>{energieIcon(e?.art)}</Typography>
                  <Box minWidth={0}>
                    <Typography fontSize={14} fontWeight={600}>
                      {e?.anbieter || 'Anbieter offen'}
                      {e?.tarif ? (
                        <Typography component="span" fontSize={13.5} color="text.secondary">
                          {' '}
                          · {e.tarif}
                        </Typography>
                      ) : null}
                    </Typography>
                    <Typography fontSize={12.5} color="text.secondary">
                      {[
                        e?.vertragsnr ? `Nr. ${e.vertragsnr}` : '',
                        INHABER_LABEL[e?.inhaber] ?? '',
                        verbrauch ? `${Number(verbrauch).toLocaleString('de-DE')} kWh/Jahr` : ''
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Typography>
                  </Box>
                  <Box ml="auto" />
                  {e?.quelle === 'psd2' ? (
                    <Chip size="small" label="via PSD2 erkannt" sx={{ fontSize: 12 }} />
                  ) : null}
                  {z && !z.ansetzen ? (
                    <Chip
                      size="small"
                      variant="outlined"
                      label={NICHT_ANGESETZT[z.grund] ?? 'nicht angesetzt'}
                      sx={{ fontSize: 12.5 }}
                    />
                  ) : null}
                  {z?.quelle === 'jahr' ? (
                    <Typography fontSize={13.5} color="text.secondary">
                      Jahresbetrag ÷ 12
                    </Typography>
                  ) : null}
                  <Typography
                    fontSize={14}
                    fontWeight={700}
                    fontFamily="inherit"
                    color={FARBE.amber}
                  >
                    {euroF(z?.betrag ?? e?.monatBetrag)}
                  </Typography>
                </Stack>
              );
            })}
            <SummenZeile
              label="Gesamt Strom & Gas / Monat (aktive Verträge)"
              wert={euroF(gesamt)}
              farbe={FARBE.amber}
            />
          </>
        )}
      </Box>

      <Erfassung
        titel={`Energieverträge erfassen (${liste.length})`}
        icon="tabler:bolt"
        id={ENERGIE_ANKER}
      >
        <Typography fontSize={14} color="text.secondary" mb={1.25}>
          Energieanbieter und Netzbetreiber aus der Liste wählen oder frei eintippen. Die Abschläge
          aktiver Verträge zählen in den Ausgaben unter „Verbraucherverträge / Abos&ldquo;.
          Photovoltaik wird im eigenen Abschnitt „Solaranlage / Photovoltaik&ldquo; erfasst.
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={2} mb={1.25}>
          <Typography fontSize={12.5} fontWeight={700} color="text.secondary">
            Marktlokations-IDs &amp; Zähler
            <InfoTip text={INFO_MALO} />
          </Typography>
          <Typography fontSize={12.5} fontWeight={700} color="text.secondary">
            Boni &amp; Cashback
            <InfoTip text={INFO_BONI} />
          </Typography>
        </Stack>
        <PositionsListe
          pfad={`${P}.energieVertraege`}
          felder={energieFelder}
          daten={daten}
          onAenderung={aendere}
          neuVorlage={{ art: 'strom', inhaber: 'at1', status: 'aktiv', quelle: 'manuell' }}
          leerText="Noch keine Energieverträge erfasst."
          zeilenTitel={(e, i) =>
            `${energieIcon(e?.art)} Vertrag ${i + 1}${e?.anbieter ? ` · ${e.anbieter}` : ''}`
          }
          spalten={{ xs: 12, sm: 6, md: 3 }}
        />
      </Erfassung>
    </Box>
  );
}
