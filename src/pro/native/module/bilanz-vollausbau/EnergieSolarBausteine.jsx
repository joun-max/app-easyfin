// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Anzeige-Bausteine Energie/Solar für die Einnahmen- und
// Ausgabenspalte (Martin 30.09.2026: „die strom und gas einnahmen und ausgaben
// müssen auch in der einnahmen und ausgabenbilanz angezeigt werden").
//
//   · EnergieAboZeilen      — Strom/Gas-Abschläge der aktiven Energieverträge
//     als abgeleitete, schreibgeschützte Zeilen im Block „Verbraucherverträge
//     / Abos" + Schalter „bereits in Lebenshaltungskosten enthalten“.
//   · SolarEinnahmenZeilen  — eigene Pro-Einnahmepositionen „Einspeisevergütung
//     (Photovoltaik)" (steuerfrei nach § 3 Nr. 72 EStG) und „Einkünfte aus
//     Gewerbebetrieb (Photovoltaik)" (§ 15 EStG), je Anlage mit dem Schalter
//     „von der Bank als Einkommen anerkannt“. EP2 kennt beide Positionen nicht
//     (wie Mietabtretungen) — sie leben nur in Pro und im Akten-Export.
//
// Gerechnet wird ausschließlich in energieSolarRechnen.js; hier wird nur
// angezeigt und über `aendere` in die bestehenden Pfade geschrieben.
// Bewusst eigene Datei: BilanzBausteine.jsx wird parallel umgebaut und nur
// benutzt, nicht geändert.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { InfoTip, Zeile } from './BilanzBausteine';
import { FARBE } from './bilanzKonstanten';
import { euroF } from './bilanzRechnenVoll';
import { P } from './bilanzDatenquelle';

/** Anker der Erfassungsblöcke (Sprungziele der Verweise). */
export const ENERGIE_ANKER = 'bilanz-erfassung-energie';
export const SOLAR_ANKER = 'bilanz-erfassung-solar';

export const ENERGIE_LHK_PFAD = `${P}.ausgaben.energieInLebenshaltungEnthalten`;

export const TIPP_EINSPEISUNG =
  'Einspeisevergütung nach EEG: für 20 Jahre (zzgl. Inbetriebnahmejahr) gesetzlich fest. Einnahmen aus Photovoltaikanlagen bis 30 kWp sind seit 2022 nach § 3 Nr. 72 EStG steuerfrei — keine gewerbliche Tätigkeit. Angesetzt wird nur, was die Bank als Einkommen anerkennt. EP2 kennt diese Position nicht; sie erscheint in Pro und im Akten-Export.';

export const TIPP_PV_GEWERBE =
  'Nicht nach § 3 Nr. 72 EStG steuerfreie Anlagen erzielen Einkünfte aus Gewerbebetrieb (§ 15 EStG). Nachweis: EÜR / Anlage G der letzten 2 Jahre; Banken setzen in der Regel den Gewinn an, nicht die Vergütung. Info: Gewerbesteuerbefreiung nach § 3 Nr. 32 GewStG bis 30 kW; Nullsteuersatz nach § 12 Abs. 3 UStG für Lieferung und Installation bis 30 kWp.';

/**
 * Erfassungsblock (<details>) aufklappen und in den Blick scrollen.
 * Erfassung setzt `open` nur beim Rendern — der native Zustand darf hier
 * direkt gesetzt werden, React fasst ihn danach nicht mehr an.
 */
export function springeZu(anker) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(anker);
  if (!el) return;
  if ('open' in el) el.open = true;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Kleines Herkunfts-Etikett im Stil der HerkunftChips (freier Text). */
function Etikett({ children, titel }) {
  return (
    <Box
      component="span"
      title={titel}
      px={0.75}
      py={0.1}
      borderRadius="4px"
      bgcolor="var(--ef-ton-blau)"
      color={FARBE.primaerDunkel}
      border={`1px solid ${FARBE.primaer}`}
      fontSize={13.5}
      fontWeight={700}
      whiteSpace="nowrap"
    >
      {children}
    </Box>
  );
}

function VerweisKnopf({ label, anker }) {
  return (
    <Button
      size="small"
      variant="text"
      onClick={() => springeZu(anker)}
      startIcon={<Icon icon="tabler:arrow-down-right" width={16} />}
      sx={{ textTransform: 'none', fontSize: 14, py: 0, color: FARBE.primaer }}
    >
      {label}
    </Button>
  );
}

const ART_LABEL = {
  strom: 'Strom',
  gas: 'Gas',
  strom_gas: 'Strom & Gas',
  fernwaerme: 'Fernwärme'
};

/**
 * Strom-/Gas-Abschläge als abgeleitete Zeilen im Block „Verbraucherverträge /
 * Abos". Schreibgeschützt — bearbeitet wird im Erfassungsblock
 * „Energieverträge erfassen“.
 */
export function EnergieAboZeilen({ b, aendere, nurAnsicht = false }) {
  const e = b?.energieSolar?.energie;
  if (!e || e.zeilen.length === 0) return null;
  const aktiv = e.zeilen.filter((z) => z.ansetzen);

  return (
    <Box
      mb={1.5}
      borderRadius="7px"
      bgcolor="var(--ef-flaeche)"
      border="1px solid var(--ef-rahmen)"
      p="12px 16px"
      role="group"
    >
      <Stack direction="row" alignItems="center" gap={0.75} mb={0.75} flexWrap="wrap">
        <Icon icon="tabler:bolt" width={18} color={FARBE.primaer} />
        <Typography fontSize={14} fontWeight={700} color={FARBE.primaerDunkel}>
          Strom &amp; Gas aus den Energieverträgen ({aktiv.length})
        </Typography>
        <Etikett titel="Abgeleitet aus „Energieverträge erfassen“ — dort bearbeiten.">
          Energieverträge
        </Etikett>
        {nurAnsicht ? null : (
          <Box ml="auto">
            <VerweisKnopf label="In Energieverträgen bearbeiten" anker={ENERGIE_ANKER} />
          </Box>
        )}
      </Stack>
      {aktiv.length === 0 ? (
        <Typography fontSize={14} color="text.secondary">
          Kein aktiver Bezugsvertrag — gekündigte Verträge und PV-Einspeiseverträge zählen nicht.
        </Typography>
      ) : (
        aktiv.map((z) => (
          <Stack
            key={`${z.index}-${z.id ?? ''}`}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={1}
            py="4px"
          >
            <Typography fontSize={14} color="var(--ef-tinte)" minWidth={0}>
              {ART_LABEL[z.art] ?? 'Energie'} · {z.anbieter || 'Anbieter offen'}
              {z.tarif ? (
                <Box component="span" color="var(--ef-text-sehr-leise)">
                  {` · ${z.tarif}`}
                </Box>
              ) : null}
              {z.quelle === 'jahr' ? (
                <Box component="span" color="var(--ef-text-sehr-leise)">
                  {' · Jahresbetrag ÷ 12'}
                </Box>
              ) : null}
            </Typography>
            <Typography fontSize={14} fontWeight={700} fontFamily="inherit">
              {euroF(z.betrag)}
            </Typography>
          </Stack>
        ))
      )}
      <FormControlLabel
        sx={{ mt: 0.5 }}
        control={
          <Checkbox
            size="small"
            checked={e.inLebenshaltungEnthalten}
            disabled={nurAnsicht}
            onChange={(ev) => aendere(ENERGIE_LHK_PFAD, ev.target.checked ? true : undefined)}
          />
        }
        label={
          <Typography fontSize={14} color="text.secondary">
            Bereits in Lebenshaltungskosten enthalten — nicht zusätzlich ansetzen
            <InfoTip text="Setzt die Lebenshaltungspauschale Energie bereits an (je nach Bank), würden die Abschläge doppelt zählen. Angehakt bleiben die Verträge sichtbar, zählen aber nicht in der Summe." />
          </Typography>
        }
      />
      <Typography fontSize={14} color="text.secondary">
        {e.inLebenshaltungEnthalten
          ? `Nicht angesetzt: ${euroF(e.summe)} / Monat (in der Lebenshaltung enthalten).`
          : `Angesetzt in „Verbraucherverträge / Abos“: ${euroF(e.angesetzt)} / Monat.`}
      </Typography>
    </Box>
  );
}

/** Schalter „von der Bank als Einkommen anerkannt“ je Anlage. */
function AnerkanntSchalter({ zeile, aendere, nurAnsicht, text }) {
  return (
    <FormControlLabel
      sx={{ display: 'flex', ml: 0, mr: 0, alignItems: 'flex-start' }}
      control={
        <Checkbox
          size="small"
          checked={zeile.anerkannt}
          disabled={nurAnsicht}
          sx={{ pt: 0.25 }}
          onChange={(ev) =>
            aendere(`${P}.solaranlagen.${zeile.index}.bankAnerkannt`, ev.target.checked)
          }
        />
      }
      label={
        <Typography fontSize={14} color="text.secondary">
          {text}
        </Typography>
      }
    />
  );
}

const kwp = (n) => (n > 0 ? ` · ${n.toLocaleString('de-DE', { maximumFractionDigits: 2 })} kWp` : '');

/**
 * Pro-Einnahmepositionen der Solaranlagen — „Einspeisevergütung
 * (Photovoltaik)" und „Einkünfte aus Gewerbebetrieb (Photovoltaik)“.
 */
export function SolarEinnahmenZeilen({ b, aendere, nurAnsicht = false }) {
  const ein = b?.energieSolar?.einnahmen;
  if (!ein) return null;
  const { einspeisung, gewerbe } = ein;

  return (
    <>
      {einspeisung.zeilen.length > 0 ? (
        <Box mb="4px">
          <Zeile
            label="Einspeisevergütung (Photovoltaik)"
            quelle={`Pro-Position · aus ${einspeisung.zeilen.length} Solaranlage${
              einspeisung.zeilen.length === 1 ? '' : 'n'
            } · steuerfrei nach § 3 Nr. 72 EStG`}
            wert={euroF(einspeisung.angesetzt)}
            betrag={einspeisung.angesetzt}
            hinweis={TIPP_EINSPEISUNG}
            rechts={
              nurAnsicht ? null : <VerweisKnopf label="Solaranlage" anker={SOLAR_ANKER} />
            }
          />
          <Box pl="10px" pb="6px">
            {einspeisung.zeilen.map((z) => (
              <Box key={`e-${z.index}`}>
                <AnerkanntSchalter
                  zeile={z}
                  aendere={aendere}
                  nurAnsicht={nurAnsicht}
                  text={
                    <>
                      {z.bezeichnung}
                      {kwp(z.leistungKwp)} ·{' '}
                      {z.verguetung > 0
                        ? `${euroF(z.verguetung)} / Monat${z.verguetungQuelle === 'jahr' ? ' (Jahr ÷ 12)' : ''}`
                        : `kein Betrag erfasst${
                            z.schaetzung !== null
                              ? ` — Schätzung ca. ${euroF(z.schaetzung)} (nicht angesetzt)`
                              : ''
                          }`}{' '}
                      — von der Bank als Einkommen anerkannt
                    </>
                  }
                />
                {z.status === 'offen' ? (
                  <Typography fontSize={14} color="var(--ef-ton-text-gelb)" pl={4} mb={0.5}>
                    {z.einordnungText}
                    {z.leistungKwp > 30
                      ? ' · Über 30 kWp: gewerblich — ggf. als selbstständige Nebentätigkeit erfassen.'
                      : ''}
                  </Typography>
                ) : null}
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}

      {gewerbe.zeilen.length > 0 ? (
        <Box mb="4px">
          <Zeile
            label="Einkünfte aus Gewerbebetrieb (Photovoltaik)"
            quelle="Pro-Position · Gewinn lt. EÜR / Anlage G · § 15 EStG"
            wert={euroF(gewerbe.angesetzt)}
            betrag={gewerbe.angesetzt}
            hinweis={TIPP_PV_GEWERBE}
            warnung="Nachweis: EÜR / Anlage G der letzten 2 Jahre; Banken setzen i. d. R. den Gewinn an, nicht die Vergütung."
            rechts={
              nurAnsicht ? null : <VerweisKnopf label="Solaranlage" anker={SOLAR_ANKER} />
            }
          />
          <Box pl="10px" pb="6px">
            {gewerbe.zeilen.map((z) => (
              <Box key={`g-${z.index}`}>
                <AnerkanntSchalter
                  zeile={z}
                  aendere={aendere}
                  nurAnsicht={nurAnsicht}
                  text={
                    <>
                      {z.bezeichnung}
                      {kwp(z.leistungKwp)} ·{' '}
                      {z.gewinnErfasst
                        ? `Gewinn ${euroF(z.gewinn)} / Monat`
                        : 'Gewinn nicht erfasst — an der Solaranlage eintragen'}
                      {z.verguetung > 0 ? ` (Vergütung ${euroF(z.verguetung)} nur Info)` : ''} — von
                      der Bank als Einkommen anerkannt
                    </>
                  }
                />
                <Typography fontSize={14} color="text.secondary" pl={4} mb={0.5}>
                  {z.einordnungText}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}
    </>
  );
}
