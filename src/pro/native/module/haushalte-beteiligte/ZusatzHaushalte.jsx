// ─────────────────────────────────────────────────────────────────────────────
// „Weitere Antragsteller-Haushalte" — Nativ-Port von renderWeitereHaushalte /
// addAntragstellerHaushalt / removeHaushalt (easybaufi-workflow.html Z. 3013–3078).
//
// AUFTRAG MARTIN 30.07. (verbatim): „ein weiterer Antragssteller Haushalt muss
// die komplette Antragssteller Ansicht 1 zu 1 nach unten hin erweitern, keine
// beschränkten angaben."
//
// Umsetzung: Je Zusatzhaushalt wird DIESELBE Komponente gerendert wie für
// Haushalt 1 — <AntragstellerBasis haushaltIndex={n} /> — inklusive beider
// AT-Spalten, Antragsteller-Art (Privatperson/Firma), Anrede + Titel, Person,
// weitere Kontaktwege, Anschrift, Wohnhaft-seit/Voranschriften, Familienstand
// + Gütertrennung, Staatsangehörigkeit/Aufenthalt, PEP, Beschäftigung &
// Einkommen inkl. Selbstständigen-Block mit Handelsregister-Abgleich und
// Beteiligungsstruktur, Legitimation — und der „AT2 hinzufügen"-Logik
// (Kundenmodul-Picker bzw. leer anlegen).
//
// Es gibt damit KEINE zweite, kleinere Antragsteller-Maske mehr, die
// nachgezogen werden müsste. Der frühere Kurz-Katalog (antragstellerGruppen +
// FirmenAntragsteller) ist entfallen; die EP2-Pfade sind identisch geblieben
// (households.<n>.applicants.first|secondApplicant — atBasis() hier,
// slotBasis(slot, haushaltIndex) dort), deshalb ist KEINE Migration und keine
// Lesefallback-Brücke nötig: Bestandsdaten der alten Kurzmaske erscheinen
// unverändert in den neuen Vollfeldern.
//
// Die volle Ansicht ist lang, deshalb steckt jeder Haushalt in einem
// Accordion (Default ZU). Der Haushalts-Kopf (Nummer, Namen, Löschen) bleibt.
//
// AT3/AT4-Haushalte (aus „Selbstauskunft erweitern" der Beteiligten) werden
// mitgerendert und als solche gekennzeichnet — sie sind per EP2-Regel eigene
// Haushalte; ihre proAnalyse-Zusatzdaten behalten die Altpfade at3/at4
// (siehe altSlotDesHaushalts in atSlots.js), damit derselbe Mensch im
// AT-Raster von Haushalt 1 und hier NICHT auf zwei Datenstände läuft.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Accordion,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import AntragstellerBasis from '../antragsteller-basis/AntragstellerBasis';
import EinkommenBereich from '../einkommen-kalkulatoren/EinkommenBereich';
import ChildrenBlock from '@/views/pages/dashboard/partner/applicant/ChildrenBlock';
import PropertyBlock from '@/views/pages/dashboard/partner/applicant/PropertyBolck';
import BankDetails from '@/views/components/forms/BankDetails';
import ZusatzangabenKatalog from '../zusatzangaben/ZusatzangabenKatalog';
import KlappAbschnitt from '../../KlappAbschnitt';
import SozialleistungenBlock from '../einkommen-kalkulatoren/SozialleistungenBlock';
import BilanzVollausbau from '../bilanz-vollausbau/BilanzVollausbau';
import ImmoKreditAnalyse from '../../ImmoKreditAnalyse';
import { MAX_AT_JE_HAUSHALT } from '../antragsteller-basis/atSlots';
import { BLAU, Badge, useHinweis } from './bausteine';
import {
  HERKUNFT_AT3,
  HERKUNFT_AT4,
  atBasis,
  atHatName,
  hhAnzeigeName,
  haushaltAnlegen,
  haushaltEntfernen,
  haushalteListe,
  leererHaushalt
} from './haushaltsModell';
import { EP2_HAUSHALTSREGEL } from './texte';

/** Anzahl belegter Antragsteller-Spalten eines Haushalts (EP2: max. 2). */
function belegteSpalten(daten, index) {
  return ['first', 'second'].filter((s) => atHatName(daten, atBasis(index, s))).length;
}

export default function ZusatzHaushalte({
  daten,
  aendere,
  melde: meldeExtern,
  collectData,
  submitForms,
  setSubmitForms,
  fallId
}) {
  const { melde: meldeIntern, leiste } = useHinweis();
  const melde = meldeExtern ?? meldeIntern;
  const liste = haushalteListe(daten);
  const weitere = liste.slice(1);
  // Default ZU: die volle Antragsteller-Ansicht ist lang, der AT-Tab soll
  // nicht explodieren. Ein frisch angelegter Haushalt öffnet sich sofort.
  const [offen, setOffen] = React.useState({});
  // Aufklapp-Zustand der Module JE Haushalt. Haushaltsbezogene Module starten
  // OFFEN (wie Haushalt 1); die fallweiten Analysen (Sozialleistungen, Bilanz,
  // Gesamt-Immobiliensituation) starten ZU — sie rechnen über den GANZEN Fall
  // und würden sonst je Haushalt identisch doppelt aufgeklappt rendern.
  const FALLWEIT_ZU = ['sozial', 'bilanz', 'immoAnalyse'];
  const [modulStand, setModulStand] = React.useState({});
  const modulOffen = (hh, key) => {
    const wert = modulStand[`${hh}:${key}`];

    return wert === undefined ? !FALLWEIT_ZU.includes(key) : wert;
  };
  const modulKlappe = (hh, key) =>
    setModulStand((z) => ({ ...z, [`${hh}:${key}`]: !modulOffen(hh, key) }));

  const anlegen = () => {
    const neu = haushaltAnlegen(daten);
    aendere('households', neu);
    const index = neu.length - 1;
    setOffen((z) => ({ ...z, [index]: true }));
    melde(`Haushalt ${neu.length} angelegt`, 'ok');
    // Sprung zur neuen Gruppe (Original: scrollIntoView auf #hh-grp-<nr>)
    window.setTimeout(() => {
      document.getElementById(`hh-grp-${index}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 60);
  };

  const entfernen = (index) => {
    if (!window.confirm(`Haushalt ${index + 1} wirklich entfernen?`)) return;
    aendere('households', haushaltEntfernen(daten, index));
    setOffen((z) => {
      const kopie = { ...z };
      delete kopie[index];

      return kopie;
    });
    melde(`Haushalt ${index + 1} entfernt`, 'ok');
  };

  return (
    <Box>
      {meldeExtern ? null : leiste}
      <Stack direction="row" alignItems="center" gap={2} mb={1} flexWrap="wrap">
        <Typography fontWeight={700} fontSize={15}>
          Weitere Antragsteller-Haushalte
        </Typography>
        <Chip size="small" variant="outlined" label={`${liste.length || 1} Haushalt(e)`} />
        <Button
          size="small"
          variant="outlined"
          sx={{ ml: 'auto', textTransform: 'none' }}
          startIcon={<Icon icon="tabler:home-plus" />}
          onClick={anlegen}>
          Antragsteller-Haushalt hinzufügen
        </Button>
      </Stack>
      <Typography fontSize={12.5} color="text.secondary" mb={2}>
        {EP2_HAUSHALTSREGEL}. Jeder Zusatzhaushalt hat denselben Feldumfang wie Haushalt 1; die
        Einkommen fließen in die Gesamtbetrachtung der Haushalte ein.
      </Typography>

      {weitere.length === 0 ? (
        <Typography fontSize={14} color="var(--ef-text-sehr-leise)" mb={2}>
          Noch keine weiteren Haushalte angelegt.
        </Typography>
      ) : null}

      {weitere.map((h, i) => {
        const index = i + 1;
        const eigen = h?.proHerkunft === HERKUNFT_AT3 || h?.proHerkunft === HERKUNFT_AT4;
        const atNr = h?.proHerkunft === HERKUNFT_AT3 ? 3 : 4;
        const anzahl = belegteSpalten(daten, index);

        return (
          <Accordion
            key={`hh-${index}`}
            id={`hh-grp-${index}`}
            disableGutters
            expanded={!!offen[index]}
            onChange={(_e, auf) => setOffen((z) => ({ ...z, [index]: auf }))}
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: '10px !important',
              bgcolor: 'var(--ef-karte)',
              mb: 2,
              '&::before': { display: 'none' },
              scrollMarginTop: 80
            }}>
            <AccordionSummary expandIcon={<Icon icon="tabler:chevron-down" width={18} />}>
              <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" width="100%">
                <Icon icon="tabler:home" width={18} color={BLAU} />
                <Typography fontWeight={700} fontSize={13.5}>
                  Haushalt {index + 1}: {eigen ? '' : hhAnzeigeName(daten, index)}
                </Typography>
                {eigen ? (
                  <Badge
                    text={`AT${atNr} · eigener Haushalt`}
                    bg="var(--ef-ton-gelb)"
                    farbe="var(--ef-ton-text-gelb)"
                  />
                ) : null}
                <Chip
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: 12.5 }}
                  label={`${anzahl} von ${MAX_AT_JE_HAUSHALT} Antragstellern`}
                />
                <Box flex={1} />
                <Tooltip title="Haushalt entfernen">
                  <IconButton
                    size="small"
                    component="span"
                    onClick={(e) => {
                      e.stopPropagation();
                      entfernen(index);
                    }}>
                    <Icon icon="tabler:trash" width={17} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0 }}>
              {/* KOMPLETTE Modulansicht wie Haushalt 1 (Martin 18.08.2026:
                  „die komplette Modulansicht für den Zweiten Haushalt") —
                  dieselben blauen Klappmodule, alle auf households.<index>
                  verdrahtet. Fallweite Module (Kindergeld-Rechnung,
                  Sozialleistungen, Vermögensbilanz, Gesamt-Immobilien-
                  situation) laufen EINMAL über den Fall. */}
              <KlappAbschnitt
                icon="carbon:user"
                titel="Haushalt & Antragsteller"
                offen={modulOffen(index, 'haushalt')}
                onToggle={() => modulKlappe(index, 'haushalt')}>
                <Stack direction="row" alignItems="center" gap={3} mb={3} flexWrap="wrap">
                  <Typography color="text.secondary" fontSize={14}>
                    Erfahrung: Hat einer der Antragsteller bereits eine Immobilie finanziert?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      value={h?.expRealEstateFin ?? ''}
                      onChange={(e) =>
                        aendere(`households.${index}.expRealEstateFin`, e.target.value === 'true')
                      }>
                      <FormControlLabel value={true} control={<Radio size="small" />} label="Ja" />
                      <FormControlLabel
                        value={false}
                        control={<Radio size="small" />}
                        label="Nein"
                      />
                    </RadioGroup>
                  </FormControl>
                </Stack>
                <ErrorBoundary>
                  <AntragstellerBasis daten={daten} aendere={aendere} haushaltIndex={index} />
                </ErrorBoundary>
                <Divider sx={{ my: 3 }} />
                <ErrorBoundary>
                  <EinkommenBereich
                    daten={daten}
                    aendere={aendere}
                    haushaltIndex={index}
                    fallId={fallId}
                  />
                </ErrorBoundary>
              </KlappAbschnitt>

              <KlappAbschnitt
                icon="tabler:baby-carriage"
                titel="Kinder dieses Haushalts"
                offen={modulOffen(index, 'kinder')}
                onToggle={() => modulKlappe(index, 'kinder')}>
                {/* Bewusst OHNE aendere: die Kindergeld-Schalter schreiben die
                    fallweite Zusatzliste (kinderZusatz an Haushalt 1); die
                    Kindergeld-RECHNUNG läuft über die Gesamtbetrachtung. */}
                <ErrorBoundary>
                  <ChildrenBlock haushaltIndex={index} />
                </ErrorBoundary>
              </KlappAbschnitt>

              <KlappAbschnitt
                icon="tabler:heart-handshake"
                titel="Sozialleistungen"
                offen={modulOffen(index, 'sozial')}
                onToggle={() => modulKlappe(index, 'sozial')}>
                <ErrorBoundary>
                  <SozialleistungenBlock daten={daten} aendere={aendere} />
                </ErrorBoundary>
              </KlappAbschnitt>

              <KlappAbschnitt
                icon="tabler:scale"
                titel="Vermögensbilanz"
                offen={modulOffen(index, 'bilanz')}
                onToggle={() => modulKlappe(index, 'bilanz')}>
                <ErrorBoundary>
                  <BilanzVollausbau
                    daten={daten}
                    aendere={aendere}
                    at2Vorhanden
                    fallId={fallId}
                    ueberschrift="Vermögensbilanz des Haushalts"
                    unterzeile="Konsolidiert über ALLE Haushalte des Falls — identisch mit dem Bilanz-Modul von Haushalt 1"
                  />
                </ErrorBoundary>
              </KlappAbschnitt>

              <KlappAbschnitt
                icon="tabler:building-community"
                titel="Bestandsimmobilien"
                offen={modulOffen(index, 'bestand')}
                onToggle={() => modulKlappe(index, 'bestand')}>
                {/* OHNE proSicherheiten: der Sicherheiten-/Analyse-Abschnitt
                    (ObjektSicherheiten) liest die EP2-Objekte fest aus
                    Haushalt 1 — für Zusatzhaushalte würde er fremde Objekte
                    spiegeln. Erfassung und Bilanzzufluss sind vollständig. */}
                <ErrorBoundary>
                  <PropertyBlock
                    collectData={collectData}
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                    haushaltIndex={index}
                  />
                </ErrorBoundary>
              </KlappAbschnitt>

              <KlappAbschnitt
                icon="tabler:shield-lock"
                titel="Gesamt-Immobiliensituation — Zusammenfassung Sicherheiten & Kreditanalyse"
                offen={modulOffen(index, 'immoAnalyse')}
                onToggle={() => modulKlappe(index, 'immoAnalyse')}>
                <ErrorBoundary>
                  <ImmoKreditAnalyse daten={daten} aendere={aendere} />
                </ErrorBoundary>
              </KlappAbschnitt>

              <KlappAbschnitt
                icon="tabler:building-bank"
                titel="Zusatzangaben · bankindividuelle Abfragen"
                offen={modulOffen(index, 'zusatzangaben')}
                onToggle={() => modulKlappe(index, 'zusatzangaben')}>
                <ZusatzangabenKatalog
                  bereich="antragsteller"
                  daten={daten}
                  aendere={aendere}
                  haushaltIndex={index}
                />
              </KlappAbschnitt>

              <KlappAbschnitt
                icon="tabler:credit-card"
                titel="Bankverbindung"
                offen={modulOffen(index, 'banking')}
                onToggle={() => modulKlappe(index, 'banking')}>
                <ErrorBoundary>
                  <BankDetails
                    submitForms={submitForms}
                    setSubmitForms={setSubmitForms}
                    haushaltIndex={index}
                  />
                </ErrorBoundary>
              </KlappAbschnitt>

              <Typography fontSize={12.5} color="text.secondary" mt={2}>
                Haushaltsübergreifende Module (Kindergeld-Rechnung, Sozialleistungen,
                Vermögensbilanz, Gesamt-Immobiliensituation) werden für den Fall EINMAL geführt; die
                Werte dieses Haushalts laufen über die Gesamtbetrachtung der Haushalte in die
                Konsolidierung.
              </Typography>
            </AccordionDetails>
          </Accordion>
        );
      })}
      <Divider sx={{ my: 2 }} />
    </Box>
  );
}

export { leererHaushalt };
