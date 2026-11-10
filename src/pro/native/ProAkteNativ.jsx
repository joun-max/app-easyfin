// ─────────────────────────────────────────────────────────────────────────────
// EasyBaufi Pro — NATIVE Ansicht (kein iframe, Phase 1 der Nativ-Migration).
// Tab-Struktur EXAKT wie die easyhypo-Pro-Akte (easybaufi-workflow.html):
//   Antragsteller | Immobilie | Vorhaben | Gesamtbetrachtung der Haushalte
// KEIN eigener Haushalt-Tab — Kinder, Finanzgruppen, Bestandsimmobilien,
// Zusatzangaben und Bankverbindung gehören in den Antragsteller-Tab.
// Arbeitet direkt auf applicantData (EP2-Struktur der applications-Collection);
// gleiche Speicherpipeline wie Klassisch → identische Fall-IDs, kein Import.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import ErrorBoundary from '@/services/ErrorBoundary';
import { CsSelectSM } from '@/@core/components/styledComponents';
import ChildrenBlock from '@/views/pages/dashboard/partner/applicant/ChildrenBlock';
import PropertyBlock from '@/views/pages/dashboard/partner/applicant/PropertyBolck';
import Immobile from '@/views/pages/dashboard/partner/applicant/Immobile';
import Vorhaban from '@/views/pages/dashboard/partner/applicant/Vorhaban';
import BankDetails from '@/views/components/forms/BankDetails';
import { antragstellerGruppen } from './antragstellerFelder';
import { istGefuellt, liesPfad, schreibePfad } from './feldWerkzeuge';
import { atHatName, hhAnzeigeName } from './module/haushalte-beteiligte/haushaltsModell';
import AntragstellerBasis from './module/antragsteller-basis/AntragstellerBasis';
import KlappAbschnitt from './KlappAbschnitt';
import { EinkommenBereich, ElterngeldBlock, KindergeldBlock } from './module/einkommen-kalkulatoren';
import BilanzVollausbau from './module/bilanz-vollausbau/BilanzVollausbau';
import SozialleistungenBlock from './module/einkommen-kalkulatoren/SozialleistungenBlock';
import ImmoKreditAnalyse from './ImmoKreditAnalyse';
import ZusatzangabenKatalog from './module/zusatzangaben/ZusatzangabenKatalog';
import PlakettenChip from '@/moduleNativ/vertraege/PlakettenChip';
import { fallAdresse } from '@/views/pages/customers/projekte/projektGruppierung';
import ExposeImportBlock from '@/moduleNativ/easyimmo/ExposeImportBlock';
import GrundbuchPruefung from './module/pruefungen/GrundbuchPruefung';
import ObjektSicherheiten from './module/bilanz-vollausbau/ObjektSicherheitenAbschnitt';
import { FINANZIERUNGSOBJEKT_ID } from './module/bilanz-vollausbau/objektSicherheiten';

const AT1_BASIS = 'households.0.applicants.firstApplicant';
const AT2_BASIS = 'households.0.applicants.secondApplicant';

// Reihenfolge und Benennung 1:1 wie in der easyhypo-Pro-Akte.
const BEREICHE = [
  { wert: 'antragsteller', label: 'Antragsteller', icon: 'carbon:user' },
  { wert: 'immobilie', label: 'Immobilie', icon: 'carbon:home' },
  { wert: 'vorhaben', label: 'Vorhaben', icon: 'tabler:stack-2' },
  // { wert: 'pruefungen', label: 'Prüfungen', icon: 'tabler:shield-check' },
  // { wert: 'gesamt', label: 'Gesamtbetrachtung der Haushalte', icon: 'tabler:chart-line' },
  // { wert: 'abschluss', label: 'Dokumente & Abschluss', icon: 'tabler:file-check' },
  // Aftersales schliesst hinten an: der Bereich greift erst nach der Zusage.
  // { wert: 'auszahlung', label: 'Auszahlung & Aftersales', icon: 'tabler:cash' }
];

// Kernpfade für die Vollständigkeits-Anzeige (AT1 + Objekt + Zweck).
const KERN_PFADE = [
  ...antragstellerGruppen(AT1_BASIS).flatMap((g) => g.felder.map((f) => f.pfad)),
  'financeObject.immobilie.address.street',
  'financeObject.immobilie.address.ort',
  'financeObject.immobilie.typ.@type',
  'financeRequirement.finPurpose.@type'
];

const euro = (n) =>
  Number(n || 0).toLocaleString('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  });

// KlappAbschnitt (blauer Modulkopf) seit 18.08.2026 ausgelagert nach
// ./KlappAbschnitt.jsx — auch die Zusatzhaushalte rendern damit dieselbe
// Modulansicht (Import-Kreis ProAkteNativ <-> HaushalteBeteiligte vermieden).

export default function ProAkteNativ({
  collectData,
  submitForms,
  setSubmitForms,
  saving,
  fallId,
  ep2Nr,
  ep2Angebote,
  aktionsMenue = null,
  startBereich = ''
}) {
  const { applicantData, setApplicantData, formDirty, setFormDirty } = useAuth();
  // `startBereich` kommt aus der Adresse (?bereich=…) und ist der Sprung, den
  // der Aftersales-Hinweis auf dem Dashboard auslöst (Auftrag Martin 17.08.26:
  // der Aftersales soll sich „automatisch öffnen"). Unbekannte Werte werden
  // still verworfen — eine verbogene Adresse darf keinen leeren Reiter zeigen.
  const [bereich, setBereich] = useState(() =>
    BEREICHE.some((b) => b.wert === startBereich) ? startBereich : 'antragsteller'
  );
  const [zielBereich, setZielBereich] = useState(null);

  // Aufklapp-Zustand der Hauptmodule im Antragsteller-Tab (Default: alles offen).
  const [klapp, setKlapp] = useState({
    haushalt: true,
    kinder: true,
    bilanz: true,
    // Beteiligungsstruktur (Martin 30.09.2026) — nur sichtbar mit Firmen.
    beteiligungen: true,
    bestand: true,
    immoAnalyse: true,
    // Zusatzangaben (bankindividuelle Abfragen) als eigenes Klappmodul —
    // Martin 11.08.: „Zusatzangaben als blaues Header modul erstellen sodass
    // die zusatzangaben ausklappbar werden". Der Katalog ist lang; ohne
    // Kopfzeile hing er ohne Rahmen unter dem letzten blauen Modul.
    zusatzangaben: true,
    objekt: true,
    // Immobilie-Reiter: Sicherheiten & Grundbuch des Finanzierungsobjekts.
    objektSicherheiten: true,
    // Grundbuch-Werkzeug im Immobilien-Reiter (Martin 18.08.2026).
    grundbuch: false,
    // Sozialleistungen als eigenes Modul, default zu (Martin 18.08.2026:
    // „organisiere das nochmal übersichtlicher ggf. eigene module").
    sozial: false,
    // Bankverbindung als eigenes Modul (Martin 18.08.2026).
    banking: true
  });
  const klappe = (key) => setKlapp((k) => ({ ...k, [key]: !k[key] }));
  const alleKlappen = (offen) =>
    setKlapp({
      haushalt: offen,
      kinder: offen,
      bilanz: offen,
      beteiligungen: offen,
      bestand: offen,
      immoAnalyse: offen,
      zusatzangaben: offen,
      objekt: offen,
      objektSicherheiten: offen,
      grundbuch: offen
    });
  const alleOffen = Object.values(klapp).every(Boolean);

  // Katalog-Änderung: direkt in die EP2-Struktur schreiben; das Autosave der
  // Fallseite (formDirty → Tipp-Pause → Speichern) übernimmt den Rest.
  const aendere = (pfad, wert) => {
    setApplicantData((prev) => schreibePfad(prev, pfad, wert));
    setFormDirty(true);
  };

  // Die Katalog-Werte liegen bereits in applicantData. Damit die Speicher-
  // pipeline der Fallseite (wartet auf eine applicantData-Änderung NACH
  // submitForms) auch in reinen Katalog-Bereichen anspringt, melden wir uns
  // wie ein Formular: Referenzwechsel ohne inhaltliche Änderung.
  useEffect(() => {
    if (submitForms) setApplicantData((prev) => ({ ...prev }));
  }, [submitForms]); // eslint-disable-line react-hooks/exhaustive-deps

  // Bereichswechsel wie in Klassisch: erst speichern, dann wechseln.
  const wechselBereich = (_e, ziel) => {
    if (!ziel || ziel === bereich) return;
    if (formDirty) {
      setZielBereich(ziel);
      setSubmitForms(true);
    } else {
      setBereich(ziel);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  useEffect(() => {
    if (zielBereich && !formDirty && !saving) {
      setBereich(zielBereich);
      setZielBereich(null);
    }
  }, [zielBereich, formDirty, saving]);

  // Nachzügler-Sprung: Next füllt `router.query` erst nach der Hydratation
  // (router.isReady). Beim ersten Rendern kann `startBereich` deshalb noch leer
  // sein — dann greift der useState-Anfangswert nicht. Dieser Effekt holt den
  // Sprung genau EINMAL nach; danach schaltet nur noch der Mensch um, sonst
  // würde jeder Reiterwechsel wieder in den Aftersales zurückspringen.
  const startGesetzt = useRef(false);
  useEffect(() => {
    if (startGesetzt.current) return;
    if (!startBereich || !BEREICHE.some((b) => b.wert === startBereich)) return;
    startGesetzt.current = true;
    setBereich(startBereich);
  }, [startBereich]);

  const at2 = liesPfad(applicantData, AT2_BASIS);
  const at2Vorhanden = !!(at2 && Object.keys(at2).length > 0);

  const gefuellt = KERN_PFADE.filter((p) => istGefuellt(liesPfad(applicantData, p))).length;
  const prozent = Math.round((gefuellt / KERN_PFADE.length) * 100);

  const zweck = liesPfad(applicantData, 'financeRequirement.finPurpose.@type') ?? '';
  const haushalt0 = applicantData?.households?.[0] ?? {};

  return (
    <Box>
      {/* Bereichsleiste (sticky) mit Vollständigkeit */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          background: 'var(--ef-karte)',
          borderBottom: 1,
          borderColor: 'divider',
          mb: 3
        }}>
        <Stack direction="row" alignItems="center">
          <Tabs value={bereich} onChange={wechselBereich} sx={{ minHeight: '41px' }}>
            {BEREICHE.map((b) => (
              <Tab
                key={b.wert}
                value={b.wert}
                label={b.label}
                icon={<Icon icon={b.icon} />}
                iconPosition="start"
                sx={{
                  minHeight: '41px',
                  textTransform: 'none',
                  // Gesamtbetrachtung ist wie im Original optisch abgesetzt
                  ml: b.wert === 'gesamt' ? '22px' : 0
                }}
              />
            ))}
          </Tabs>
          <Box ml="auto" pr={1}>
            {/* Nur noch das Aktionsmenü — der Vollständigkeits-Chip wanderte in
                die Titelzeile der Analyse-Kachel (SeitenPanel), weil er hier
                mit den Reitern kollidierte (Martin 07.08.2026: „dann
                überschneidet es sich nicht mehr grafisch"). */}
            {aktionsMenue ?? null}
          </Box>
        </Stack>
      </Box>

      {/* ── ANTRAGSTELLER: Stammdaten AT1/AT2 + Kinder + Finanzen + Bestand +
             Zusatzangaben + Bankverbindung (wie iframe-AT-Tab) ─────────────── */}
      {bereich === 'antragsteller' && (
        <Box>
          <Stack direction="row" justifyContent="flex-end" mt={1}>
            <Button
              size="small"
              variant="text"
              startIcon={
                <Icon icon={alleOffen ? 'tabler:chevrons-up' : 'tabler:chevrons-down'} width={14} />
              }
              onClick={() => alleKlappen(!alleOffen)}
              sx={{ textTransform: 'none', fontSize: 13.5 }}>
              {alleOffen ? 'Alle Module schließen' : 'Alle Module öffnen'}
            </Button>
          </Stack>

          {/* 1. Haushalt: EIN weisser Rahmen um ALLE Module dieses Haushalts
              (Martin 18.08.2026: "die Module haushalt1 und Haushalt2 in einem
              eigenen weissen rahmen einfassen") - gleiche Kartenoptik wie die
              Haushaltskarten der Klassik-Fallseite. */}
          <Box
            sx={{
              backgroundColor: 'var(--ef-karte)',
              border: '1px solid var(--ef-rahmen-stark)',
              borderRadius: '6px',
              padding: '10px 20px 14px',
              marginTop: '16px',
              overflow: 'hidden'
            }}>
            <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
              <Typography
                sx={{
                  display: 'inline-block',
                  px: 1,
                  fontSize: 13.5,
                  fontWeight: 800,
                  lineHeight: '20px',
                  color: 'var(--ef-text-leise)',
                  backgroundColor: 'var(--ef-flaeche-stark)',
                  borderRadius: '3px'
                }}>
                1. Haushalt
              </Typography>
              <Typography fontWeight={700} fontSize={13.5}>
                {hhAnzeigeName(applicantData, 0)}
              </Typography>
              <Chip
                size="small"
                variant="outlined"
                sx={{ fontSize: 12.5 }}
                label={`${[1, 2].filter((s) => atHatName(applicantData, s, 0)).length} von 2 Antragstellern`}
              />
            </Stack>
            <KlappAbschnitt
              icon="carbon:user"
              titel="Haushalt & Antragsteller"
              offen={klapp.haushalt}
              onToggle={() => klappe('haushalt')}>
              <Box>
                {/* Erfahrung gehört INS Haushalt-Modul (Martin 03.08., Screenshot 1).
                Boolean-Cast: EP2 erwartet true/false, e.target.value ist String. */}
                <Stack direction="row" alignItems="center" gap={3} mb={3} flexWrap="wrap">
                  <Typography color="text.secondary" fontSize={14}>
                    Erfahrung: Hat einer der Antragsteller bereits eine Immobilie finanziert?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      value={haushalt0?.expRealEstateFin ?? ''}
                      onChange={(e) =>
                        aendere('households.0.expRealEstateFin', e.target.value === 'true')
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
                  <AntragstellerBasis daten={applicantData} aendere={aendere} />
                </ErrorBoundary>

                {/* Renteneintritt, Einnahmen & Einkommensübersicht gehören ebenfalls
                zum Haushalt-Modul (Martin 03.08., Screenshot 2). */}
                <Divider sx={{ my: 3 }} />
                <ErrorBoundary>
                  <EinkommenBereich daten={applicantData} aendere={aendere} fallId={fallId} />
                </ErrorBoundary>
              </Box>
            </KlappAbschnitt>

            {/* Kinder-Stammdaten VOR dem Einkommensbereich: der Kindergeld-Block
              verweist auf diese Erfassung — beide lesen dieselbe Quelle.
              Kindergeld + Elterngeld hängen seit 03.08. DIREKT am Kinder-Block
              (Martin: „diese beiden informationsmodule kind gehören direkt
              zusammen, bitte nicht auseinanderziehen"). */}
            <KlappAbschnitt
              icon="tabler:baby-carriage"
              titel="Kinder & Familienleistungen"
              offen={klapp.kinder}
              onToggle={() => klappe('kinder')}>
              <ErrorBoundary>
                <ChildrenBlock
                  collectData={collectData}
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  aendere={aendere}
                />
              </ErrorBoundary>
              <Box mt={2}>
                <ErrorBoundary>
                  <KindergeldBlock daten={applicantData} aendere={aendere} kinderZeilen={false} />
                </ErrorBoundary>
                <Divider sx={{ my: 3 }} />
                <ErrorBoundary>
                  <ElterngeldBlock daten={applicantData} aendere={aendere} />
                </ErrorBoundary>
              </Box>
            </KlappAbschnitt>

            {/* Sozialleistungs-Check & Erfassung als EIGENES Modul, default zu
              (Martin 18.08.2026: „organisiere das nochmal übersichtlicher
              ggf. eigene module") — vorher hing der Katalog mit im
              Kinder-Modul und machte es unlesbar lang. */}
            <KlappAbschnitt
              icon="tabler:heart-handshake"
              titel="Sozialleistungen"
              offen={klapp.sozial}
              onToggle={() => klappe('sozial')}>
              <ErrorBoundary>
                <SozialleistungenBlock daten={applicantData} aendere={aendere} />
              </ErrorBoundary>
            </KlappAbschnitt>

            <KlappAbschnitt
              icon="tabler:scale"
              titel="Vermögensbilanz"
              offen={klapp.bilanz}
              onToggle={() => klappe('bilanz')}>
              <ErrorBoundary>
                <BilanzVollausbau
                  daten={applicantData}
                  aendere={aendere}
                  at2Vorhanden={at2Vorhanden}
                  fallId={fallId}
                  angebote={ep2Angebote}
                  ueberschrift="Vermögensbilanz des Haushalts"
                  unterzeile="Aktiva, Passiva und Reinvermögen — Positionen unten erfassen, Autosave beim Feldwechsel"
                />
              </ErrorBoundary>
            </KlappAbschnitt>

            {(liesPfad(applicantData, 'proAnalyse.beteiligungen') ?? []).some((b) =>
              String(b?.firma ?? '').trim()
            ) ? (
              <KlappAbschnitt
                icon="tabler:hierarchy-2"
                titel="Beteiligungsstruktur — Firmenverflechtung & Bewertung"
                offen={klapp.beteiligungen}
                onToggle={() => klappe('beteiligungen')}>
                <ErrorBoundary>
                  <BeteiligungsGrafik
                    daten={applicantData}
                    inhaber={[
                      liesPfad(
                        applicantData,
                        'households.0.applicants.firstApplicant.personData.person.firstName'
                      ),
                      liesPfad(
                        applicantData,
                        'households.0.applicants.firstApplicant.personData.person.lastName'
                      )
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  />
                </ErrorBoundary>
              </KlappAbschnitt>
            ) : null}

            <KlappAbschnitt
              icon="tabler:building-community"
              titel="Bestandsimmobilien"
              offen={klapp.bestand}
              onToggle={() => klappe('bestand')}>
              <ErrorBoundary>
                <PropertyBlock
                  collectData={collectData}
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}

                  proSicherheiten={{ daten: applicantData, aendere, caseId: fallId }}
                />
              </ErrorBoundary>
            </KlappAbschnitt>

            <KlappAbschnitt
              icon="tabler:shield-lock"
              titel="Gesamt-Immobiliensituation — Zusammenfassung Sicherheiten & Kreditanalyse"
              offen={klapp.immoAnalyse}
              onToggle={() => klappe('immoAnalyse')}>
              <ErrorBoundary>
                <ImmoKreditAnalyse daten={applicantData} aendere={aendere} />
              </ErrorBoundary>
            </KlappAbschnitt>

            {/* Bankindividuelle Zusatzangaben (plattformübergreifender Katalog,
              module/zusatzangaben) — ersetzt die fünf Klassisch-Akkordeons
              „Zusätzliche Informationen": gleiche EP2-Pfade, aber EIN
              Schreibweg (aendere) statt Formik-Doppelerfassung; die
              Klassik-Ansicht behält ihre Formulare unverändert. */}
            <KlappAbschnitt
              icon="tabler:building-bank"
              titel="Zusatzangaben · bankindividuelle Abfragen"
              offen={klapp.zusatzangaben}
              onToggle={() => klappe('zusatzangaben')}>
              <ZusatzangabenKatalog
                bereich="antragsteller"
                daten={applicantData}
                aendere={aendere}
              />
            </KlappAbschnitt>

            <KlappAbschnitt
              icon="tabler:credit-card"
              titel="Bankverbindung"
              offen={klapp.banking}
              onToggle={() => klappe('banking')}>
              <ErrorBoundary>
                <BankDetails submitForms={submitForms} setSubmitForms={setSubmitForms} />
              </ErrorBoundary>
            </KlappAbschnitt>
          </Box>

          {/* „Weitere Antragsteller-Haushalte" — auf Martins Ansage ganz unten
              nach der Bankverbindung („nicht in der Mitte"). */}
          <Divider sx={{ my: 3 }} />
          <ErrorBoundary>
            {/* <HaushalteBeteiligte
              daten={applicantData}
              aendere={aendere}
              collectData={collectData}
              submitForms={submitForms}
              setSubmitForms={setSubmitForms}
              fallId={fallId}
            /> */}
          </ErrorBoundary>
        </Box>
      )}

      {/* ── IMMOBILIE: Zweck + Objektdaten + Zusatzangaben (wie iframe) ────── */}
      {bereich === 'immobilie' && (
        <Box>
          {/* Immobilienplakette (Kundenobjekt-Zentrale, lesend): erscheint nur,
              wenn die Objektadresse auf ein KundenObjekt matcht — d. h. das
              Objekt ist andernorts als Bestandsobjekt/Projekt erfasst. */}
          <Box mb={2}>
            <ErrorBoundary>

            <PlakettenChip {...fallAdresse(applicantData)} />
            </ErrorBoundary>
          </Box>
          {/* Exposé-Import (Martin 18.08.2026): ScoutID/Immowelt/Kleinanzeigen
              oder Link → leere Objektfelder werden befüllt und es entsteht
              automatisch ein EasyImmo-Objekt mit Exposé. */}
          <ErrorBoundary>
            <ExposeImportBlock daten={applicantData} aendere={aendere} />
          </ErrorBoundary>

          <Box className="bg_main" mb={3}>
            <Typography as="label" variant="label1" mb={1} display="block">
              Wofür wird die Finanzierung verwendet?
            </Typography>
            <CsSelectSM
              className="border_0"
              sx={{ minWidth: '300px' }}
              value={zweck}
              onChange={(e) => aendere('financeRequirement.finPurpose.@type', e.target.value)}>
              <MenuItem value="KAUF_NEUBAU_VOM_BAUTRAEGER">Kauf Neubau vom Bauträger</MenuItem>
              <MenuItem value="KAUF">Kauf einer Bestandsimmobilie</MenuItem>
              <MenuItem value="NEUBAU">Eigenes Bauvorhaben</MenuItem>
              <MenuItem value="MODERNISIERUNG_UMBAU_ANBAU">Modernisierung / Umbau</MenuItem>
              <MenuItem value="ANSCHLUSSFINANZIERUNG">Anschlussfinanzierung</MenuItem>
              <MenuItem value="KAPITALBESCHAFFUNG">Kapitalbeschaffung</MenuItem>
            </CsSelectSM>
          </Box>
          {/* Objektdaten als Klappmodul (Martin 03.08.: „Bitte auch die Module
              für Immobilie einklappbar wie in klassik"). Feinere Zerlegung
              (Basisangaben/Nutzung/Wertangabe/Energieausweis einzeln) bräuchte
              einen Umbau der Klassik-geteilten Immobile.jsx — bewusst nicht. */}
          <KlappAbschnitt
            icon="carbon:home"
            titel="Immobilie — Objektdaten, Nutzung & Energieausweis"
            offen={klapp.objekt}
            onToggle={() => klappe('objekt')}>
            <ErrorBoundary>
              <Immobile
                collectData={collectData}
                submitForms={submitForms}
                setSubmitForms={setSubmitForms}
              />
            </ErrorBoundary>
          </KlappAbschnitt>

          {/* Grundbuch direkt im Immobilien-Reiter (Martin 18.08.2026: „hier
              muss es auch eine grundbuchuploadfunktion geben, sodass die rechte
              direkt erkannt werden und analysiert werden"). Es ist DIESELBE
              Komponente wie unten in „Sicherheiten & Grundbuch" und im
              Prüfungen-Reiter — gleiche Ablage
              (proAnalyse.finanzierungsobjektZusatz.abt2), also ein Datenstand
              an drei Zugängen, kein zweiter Erfassungsweg. */}
          <KlappAbschnitt
            icon="tabler:book-2"
            titel="Grundbuch — Rechte erkennen & Auswirkung prüfen"
            offen={klapp.grundbuch}
            onToggle={() => klappe('grundbuch')}>
            <ErrorBoundary>
              <GrundbuchPruefung daten={applicantData} aendere={aendere} />
            </ErrorBoundary>
          </KlappAbschnitt>

          {/* Sicherheiten & Grundbuch des FINANZIERUNGSOBJEKTS — dieselbe
              Pro-Logik wie im Antragsteller-Reiter je Bestandsimmobilie
              (ObjektSicherheitenAbschnitt: Grundschulden Abt. III mit Rang/SZE,
              Abt.-II-Rechte mit KI-Auslese, DarlehenEditor mit Zinsdifferenz,
              Amortisationsplan, abgetretenen Verträgen und Refi-Profil,
              Kreditvertrag-/SZE-Upload). Ablage: immoId 'finanzierungsobjekt'
              in proAnalyse.immoDarlehen/.grundschulden plus der eigene Zweig
              proAnalyse.finanzierungsobjektZusatz — die Vermögensbilanz rechnet
              nur Bestandsobjekte, hier entsteht KEINE Doppelrechnung. */}
          <KlappAbschnitt
            icon="tabler:shield-lock"
            titel="Sicherheiten & Grundbuch — Finanzierungsobjekt"
            offen={klapp.objektSicherheiten}
            onToggle={() => klappe('objektSicherheiten')}>
            {/* Erwerbsjahr (Martin 04.08.: „das Erwerbsjahr des Objektes fehlt
                in der Immobilienansicht.") — der EP2-Vorgang kennt kein
                Erwerbsjahr (nur das Baujahr financeObject.immobilie.typ.
                building.constructionYear), deshalb Suite-Zusatzpfad
                proAnalyse.objekt.erwerbsjahr statt einer erfundenen
                EP2-Struktur. */}
            <TextField
              size="small"
              type="number"
              label="Erwerbsjahr"
              sx={{ maxWidth: 300, mb: 2 }}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: 1900, max: new Date().getFullYear(), step: 1 }}
              value={liesPfad(applicantData, 'proAnalyse.objekt.erwerbsjahr') ?? ''}
              onChange={(e) => {
                const roh = e.target.value;
                aendere('proAnalyse.objekt.erwerbsjahr', roh === '' ? undefined : Number(roh));
              }}
              helperText="Suite-Zusatz — relevant u. a. für § 489 BGB (10-Jahres-Kündigungsrecht) und Haltefristen; kein EP2-Feld"
            />
            <ErrorBoundary>
              <ObjektSicherheiten
                daten={applicantData}
                aendere={aendere}
                caseId={fallId}
                objektSchluessel={FINANZIERUNGSOBJEKT_ID}
              />
            </ErrorBoundary>
          </KlappAbschnitt>

          <Divider sx={{ my: 3 }} />
          {/* Bankindividuelle Zusatzangaben zum Vorhaben-Objekt
              (financeObject.immobilie.*) — Katalog ersetzt das Klassisch-Paket
              ImmobileAdditionalInfo (gleiche Pfade, ein Schreibweg). */}
          <ZusatzangabenKatalog bereich="immobilie" daten={applicantData} aendere={aendere} />
        </Box>
      )}

      {/* ── VORHABEN (wie iframe) ──────────────────────────────────────────── */}
      {bereich === 'vorhaben' && (
        <Box>
          <ErrorBoundary>
            <Vorhaban
              collectData={collectData}
              submitForms={submitForms}
              setSubmitForms={setSubmitForms}
              // Schaltet die Pro-Zusätze im Finanzbedarf frei (Kaufpreis nach
              // Wertansatz mit Begründungs-Auswahl) — in Klassik bleibt es beim
              // Familienverkauf-Button.
              proAnsicht
            />
          </ErrorBoundary>
          {/* Vorhaben-Zusatzangaben: heute nur Offen-Zeilen (im Original und
              in Klassisch existiert kein bankindividueller Vorhaben-Block) —
              füllt sich über die Bibi-Ernte des Konditionslaufs. */}
          <ZusatzangabenKatalog bereich="vorhaben" daten={applicantData} aendere={aendere} />
          {/* Angebote: seit 01.10.2026 EIN Abschnitt am Seitenende der Fallseite
              (AngeboteAbschnitt) — in jedem Reiter, nicht mehr nur hier. */}
        </Box>
      )}
    </Box>
  );
}
