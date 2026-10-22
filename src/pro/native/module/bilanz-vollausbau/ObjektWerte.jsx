// ─────────────────────────────────────────────────────────────────────────────
// Objektwerte EINER Immobilie (Marktwert, Mieteinnahmen) im Zonen-Design von
// „Analyse & Berechnung" — links die Eingaben, rechts die daraus gerechneten
// Sicherheitenwerte. Ersetzt die zwei FeldKatalog-Felder oben im Abschnitt
// „Sicherheiten & Grundschulden" (Martin 02.10.2026: „das feld Marktwert …
// ich möchte es bearbeiten können" / „diesen Teil grafisch überarbeiten, an
// easyfin design anpassen").
//
// MARKTWERT — EIN Wert, BEIDE Pfade (Martin 02.10.2026: Eingabe hier soll in
// die Erfassung zurückschreiben). Wie objektWertLauf.js/WertindikationFeld:
// geschrieben wird zugleich die Klassik-/EP2-Erfassung (`ep2MarktwertPfad`:
// existingImmobilien[i].marketValue bzw. finPurpose.marketValueFinancingObject)
// UND <zusatzPfad>.marktwert samt marktwertQuelle/-Stand — wer nur eine Seite
// schreibt, lässt Pro-Akte, Bilanz, Selbstauskunft und EP2-Export driften.
// Beide Erfassungsfelder sind direkt an applicantData gebunden (kein eigener
// Formik-Zustand), die Eingabe erscheint dort sofort.
//
// MIETE bleibt eine Analyse-Übersteuerung (<zusatzPfad>.mieteinnahmen): das
// Erfassungsfeld (Nutzung.jsx) hält einen eigenen Formik-Zustand und würde
// einen Rückschrieb beim nächsten Speichern wieder überschreiben.
//
// VALUE-Schnittstelle (Marktwert per API): vorbereitet, noch nicht angebunden.
// Reservierte Ablage für später: <zusatzPfad>.marktwertQuelle = 'value' und
// <zusatzPfad>.marktwertValue = { wert, stand, … }.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { euro } from '../../proAnalyseRechnen';
import { EingabeFeld, EingabeZone, ErgebnisKachel, ZonenRaster, zahlDe } from './AnalyseZonen';
import { HerkunftMarke } from './feldHerkunft';

/** Herkunft eines Objektwerts → Feldherkunft-Schlüssel der Zonen. */
const herkunftVon = (h) => (h === 'pro' ? 'manuell' : h === 'klassik' ? 'erfasst' : 'eb');

/** Marktwert gleich in Analyse und Erfassung → gilt als „erfasst". */
const marktwertHerkunft = (im) =>
  im?.marktwertHerkunft === 'pro' &&
  Number(im?.marktwert) > 0 &&
  Number(im?.marktwert) === Number(im?.marktwertKlassik)
    ? 'klassik'
    : im?.marktwertHerkunft;

function Zuruecksetzen({ text, onClick }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        alignSelf: 'flex-start',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        mt: '-8px',
        p: 0,
        border: 0,
        background: 'none',
        cursor: 'pointer',
        font: 'inherit',
        fontSize: 13,
        fontWeight: 600,
        color: 'var(--ef-marke, #0177b3)',
        '&:hover': { textDecoration: 'underline' }
      }}
    >
      <Icon icon="tabler:arrow-back-up" width={14} />
      {text}
    </Box>
  );
}

/**
 * @param {object} p
 * @param {object} p.im          vereinigtes Objekt (marktwert, …Herkunft, …Klassik)
 * @param {string} p.zusatzPfad  Ablagezweig der Übersteuerung
 * @param {Function} p.aendere
 * @param {object} p.aus         objektAuslauf(im, gs)
 * @param {number} p.frei        freieGrundschuld(im, …)
 * @param {string} p.idPrefix    eindeutige Feld-IDs je Objekt
 * @param {string} p.ep2MarktwertPfad  Marktwert-Feld der Erfassung (Rückschrieb)
 */
export default function ObjektWerte({
  im,
  zusatzPfad,
  aendere,
  aus,
  frei,
  idPrefix,
  ep2MarktwertPfad
}) {
  const mw = Number(im?.marktwert) || 0;
  const miete = Number(im?.mieteinnahmen) || 0;
  const mwKlassik = Number(im?.marktwertKlassik) || 0;
  const mieteKlassik = Number(im?.mieteinnahmenKlassik) || 0;

  const mwHerkunft = marktwertHerkunft(im);

  // Marktwert: Erfassung + Analyse zugleich (s. Kopf).
  const schreibeMarktwert = (v) => {
    const zahl = v === undefined || Number(v) <= 0 ? undefined : Number(v);
    if (ep2MarktwertPfad) aendere(ep2MarktwertPfad, zahl);
    aendere(`${zusatzPfad}.marktwert`, zahl);
    aendere(`${zusatzPfad}.marktwertQuelle`, zahl === undefined ? undefined : 'manuell');
    aendere(
      `${zusatzPfad}.marktwertStand`,
      zahl === undefined ? undefined : new Date().toISOString()
    );
  };

  // Miete: gleicher Wert wie in der Erfassung → keine Übersteuerung ablegen.
  const schreibeMiete = (v) =>
    aendere(
      `${zusatzPfad}.mieteinnahmen`,
      v === undefined || Number(v) <= 0 || Number(v) === mieteKlassik ? undefined : Number(v)
    );

  const marktwertText =
    mwHerkunft === 'pro'
      ? `Abweichend von der Erfassung (${euro(mwKlassik)}) — eine neue Eingabe gleicht beide an.`
      : 'Eine Änderung hier wird auch in die Erfassung und damit nach EP2 übernommen.';
  const mieteText =
    im?.mieteinnahmenHerkunft === 'pro'
      ? `In der Analyse übersteuert${mieteKlassik ? ` — Erfassung: ${euro(mieteKlassik)}` : ''}. EP2 bleibt unverändert.`
      : 'Aus der Nutzungserfassung. Eine Änderung hier gilt nur für die Analyse — EP2 bleibt unverändert.';

  const beleihungswert = mw * 0.8;
  const rendite = mw > 0 && miete > 0 ? ((miete * 12) / mw) * 100 : null;
  const ergaenzt = [mw, miete].filter((w) => w > 0).length;

  return (
    <Box mb={2}>
      <ZonenRaster>
        <EingabeZone
          ergaenzt={ergaenzt}
          gesamt={2}
          untertitel="Marktwert wird mit der Erfassung abgeglichen, die Miete gilt nur für die Analyse."
        >
          <Stack gap="14px">
            <EingabeFeld
              id={`${idPrefix}-marktwert`}
              label="Marktwert"
              einheit="€"
              wert={mw || ''}
              platzhalter="z. B. 350000"
              herkunft={herkunftVon(mwHerkunft)}
              info={`${marktwertText} Basis für Beleihungswert, Auslauf und freie Grundschuld.`}
              onCommit={schreibeMarktwert}
            />
            {mwHerkunft === 'pro' && mwKlassik ? (
              <Zuruecksetzen
                text={`Wert der Erfassung übernehmen (${euro(mwKlassik)})`}
                onClick={() => schreibeMarktwert(mwKlassik)}
              />
            ) : null}
          </Stack>
          <Stack gap="14px">
            <EingabeFeld
              id={`${idPrefix}-miete`}
              label="Mieteinnahmen / Monat"
              einheit="€"
              wert={miete || ''}
              platzhalter="Netto-Kaltmiete"
              herkunft={herkunftVon(im?.mieteinnahmenHerkunft)}
              info={`Netto-Kaltmiete. ${mieteText}`}
              onCommit={schreibeMiete}
            />
            {im?.mieteinnahmenHerkunft === 'pro' && mieteKlassik ? (
              <Zuruecksetzen
                text={`Erfassung übernehmen (${euro(mieteKlassik)})`}
                onClick={() => aendere(`${zusatzPfad}.mieteinnahmen`, undefined)}
              />
            ) : null}
          </Stack>

          {/* VALUE-Marktwert per API — vorbereitet, noch ohne Anbindung. */}
          <Stack
            direction="row"
            alignItems="center"
            gap={1}
            flexWrap="wrap"
            sx={{ gridColumn: '1 / -1' }}
          >
            <Tooltip title="Die VALUE-Schnittstelle ist noch nicht angebunden — der abgerufene Marktwert wird dann hier eingetragen und als Herkunft gekennzeichnet.">
              <span>
                <Button
                  size="small"
                  variant="outlined"
                  disabled
                  startIcon={<Icon icon="tabler:cloud-download" width={16} />}
                  sx={{ textTransform: 'none' }}
                >
                  Marktwert über VALUE abrufen
                </Button>
              </span>
            </Tooltip>
            <Typography fontSize={13} color="var(--ef-text-leise)">
              Schnittstelle in Vorbereitung
            </Typography>
          </Stack>
        </EingabeZone>

        <Box
          border="1px solid var(--ef-marke-rand)"
          borderRadius="12px"
          p="16px 18px"
          bgcolor="var(--ef-marke-ton)"
          display="flex"
          flexDirection="column"
          gap="12px"
        >
          <Stack direction="row" alignItems="center" gap={1}>
            <Typography fontSize={16} fontWeight={700} color="var(--ef-tinte)">
              Sicherheitenwerte
            </Typography>
            <HerkunftMarke art="live" />
          </Stack>
          <Box
            display="grid"
            gap="12px"
            sx={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}
          >
            <ErgebnisKachel
              gross
              label="Beleihungswert"
              wert={mw ? euro(beleihungswert) : '–'}
              leer={!mw}
              unter={mw ? '80 % vom Marktwert (konservativ)' : 'wartet auf Marktwert'}
              info="Konservativer Ansatz: 80 % des Marktwerts — dieselbe Basis wie der freie Beleihungsraum unten."
            />
            <ErgebnisKachel
              gross
              label="Freie Grundschuld"
              wert={mw ? euro(frei) : '–'}
              leer={!mw}
              unter={mw ? 'Beleihungswert − Restschulden' : 'wartet auf Marktwert'}
              info="Beleihungswert (80 %) abzüglich der Restschulden aller Darlehen dieses Objekts — Spielraum für neue Finanzierungen."
            />
            <ErgebnisKachel
              label="Auslauf"
              wert={aus?.auslaufNom == null ? '–' : `${aus.auslaufNom} %`}
              leer={aus?.auslaufNom == null}
              unter={
                aus?.auslaufKap == null
                  ? 'wartet auf Marktwert'
                  : `kapitalisiert ${aus.auslaufKap} % (inkl. dinglicher Zinsen)`
              }
              info="Summe der eingetragenen Grundschulden im Verhältnis zum Marktwert — nominal und kapitalisiert (mit dinglichen Zinsen). Ampel: bis 80 % gut, bis 110 % Hinweis, darüber kritisch."
            />
            <ErgebnisKachel
              label="Bruttomietrendite"
              wert={rendite == null ? '–' : `${zahlDe(rendite, 1)} %`}
              leer={rendite == null}
              unter={
                rendite == null ? 'braucht Marktwert und Miete' : 'Jahreskaltmiete ÷ Marktwert'
              }
              info="Jahresnettokaltmiete (Monatsmiete × 12) im Verhältnis zum Marktwert."
            />
          </Box>
        </Box>
      </ZonenRaster>
    </Box>
  );
}
