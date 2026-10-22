// ─────────────────────────────────────────────────────────────────────────────
// Sicherheiten & Grundschulden EINER Bestandsimmobilie — eingebettet in deren
// Immobilien-Akkordeon (PropertyBolck), NICHT mehr als separates Modul unter
// allen Objekten.
//
// Auftrag Martin 31.07.2026: „die Sicherheiten und grundschulden analyse
// direkt in den jeweiligen Immobilien erfolgen, nicht als Separates modul
// unter allen Objekten. So wiederholen sich informationen und es verwirrt."
// und: „die Kreditverträge und Sicherungszweckerklärung sollten dann auch
// direkt im modul der jeweiligen immobilie hochladungsfähig zur analyse sein."
//
// HERKUNFT: dieser Abschnitt ist der frühere map-Body aus ImmoKreditAnalyse.jsx
// (dort stand er je Objekt unterhalb ALLER Immobilien). Verschoben, nicht
// dupliziert — ImmoKreditAnalyse zeigt nur noch die Gesamt-Zusammenfassung.
//
// DATENHALTUNG UNVERÄNDERT: proAnalyse.immoDarlehen, proAnalyse.grundschulden,
// proAnalyse.darlehenGrundschuld, proAnalyse.objektZusatz — gefilterte Sichten
// (objektSicherheiten.js) mit dem echten Array-Index als Schreibpfad.
// Der Anker `immo-objekt-<n>` wandert mit (BilanzVollausbau verlinkt darauf).
//
// ── ADDITIV 04.08.2026: derselbe Abschnitt für das FINANZIERUNGSOBJEKT ───────
// Auftrag Martin: „im hauptreiter immobilien, fehlt unter der Darlehenserfassung
// die gesamte neue Logik wie im Antragssteller". Mit der Prop
// objektSchluessel='finanzierungsobjekt' rendert dieselbe Komponente das
// Vorhaben-Objekt (ProAkteNativ, bereich 'immobilie'). Abweichende Ablage NUR in
// diesem Zweig:
//   Darlehen        → proAnalyse.immoDarlehen mit immoId 'finanzierungsobjekt'
//                     (Bilanz summiert nur Objekte mit typ 'bestand')
//   Grundschulden   → proAnalyse.finanzierungsobjektZusatz.grundschulden
//                     (EIGENER Zweig, weil freieGrundschuldDetail nach jeder
//                     Grundschuld-immoId gruppiert — sonst Bilanzzeile mit
//                     Marktwert 0)
//   Zusatz/Grundbuch→ proAnalyse.finanzierungsobjektZusatz.*
//   Anker           → `immo-finanzierungsobjekt`
// Für Bestandsobjekte (ohne die Prop) bleibt jeder Pfad und jedes Verhalten
// unverändert — abgesichert über scripts/immoSicherheitenAssertions.mjs und
// scripts/finanzierungsobjektSicherheitenAssertions.mjs.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Accordion,
  Button,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Divider,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import { liesPfad } from '../../feldWerkzeuge';
import {
  euro,
  freieGrundschuld,
  objektAuslauf,
  vereinigeBestandsObjekte
} from '../../proAnalyseRechnen';
import DokumentAnalyse from '../dokumente-abschluss/DokumentAnalyse';
import Abt2Grundbuch from './Abt2Grundbuch';
import DarlehenEditor from './DarlehenEditor';
import EinheitenMietabtretung from './EinheitenMietabtretung';
import DarlehenErgebnisMosaik from './DarlehenErgebnisMosaik';
import DarlehenGrundschuldVerknuepfung from './DarlehenGrundschuldVerknuepfung';
import FreieGrundschuldKachel from './FreieGrundschuldKachel';
import ObjektWerte from './ObjektWerte';
import GrundschuldErfassung from './GrundschuldErfassung';
import RangfolgeUebersicht from './RangfolgeUebersicht';
import { HerkunftChip, HinweisBox } from './BilanzBausteine';
import { abt2Gesamtampel } from './abt2Katalog';
import { immoOptionen, leseBilanzDaten } from './bilanzDatenquelle';
import { FARBE } from './bilanzKonstanten';
import { freieGrundschuldDetail } from './bilanzRechnenVoll';
import { klassikGrundschuldenOhneProGegenstueck } from './grundschuldZuordnung';
import {
  gleichePosition,
  klassikObjektDarlehen,
  klassikObjektGrundschulden
} from './klassikMatching';
import {
  FINANZIERUNGSOBJEKT_GRUNDSCHULDEN,
  FINANZIERUNGSOBJEKT_ZUSATZ,
  darlehenDesObjekts,
  grundschuldenDesObjekts,
  istFinanzierungsobjekt,
  objektDarlehenSummen
} from './objektSicherheiten';
import {
  finanzierungsobjektAlsImmobilie,
  finanzierungsobjektOhneDarlehen,
  klassikFinanzierungsobjektDarlehen
} from './finanzierungsobjektSicherheiten';

const P = 'proAnalyse';
const EP2_BESTAND = 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';
// Marktwert-Feld des Vorhabens in der Erfassung (Basisangaben.jsx).
const FO_MARKTWERT_ERFASSUNG = 'financeRequirement.finPurpose.marketValueFinancingObject';

/** Suite-Chip mit Label und Wert — Kennzahlen der Objekt-Kopfzeile. */
export function KennzahlChip({ icon, label, wert, farbe, variante = 'outlined' }) {
  return (
    <Chip
      size="small"
      variant={variante}
      color={farbe ?? 'default'}
      icon={icon ? <Icon icon={icon} width={14} /> : undefined}
      label={
        <Box component="span" sx={{ fontSize: 14 }}>
          <Box component="span" sx={{ color: 'text.secondary' }}>
            {label}{' '}
          </Box>
          <Box component="span" sx={{ fontWeight: 700 }}>
            {wert}
          </Box>
        </Box>
      }
      sx={{ height: 24 }}
    />
  );
}

/** Auslauf-Ampel → Suite-Farbschema (success/warning/error). */
export function auslaufFarbe(auslaufKap) {
  if (auslaufKap === null || auslaufKap === undefined) return 'default';
  if (auslaufKap <= 80) return 'success';
  if (auslaufKap <= 110) return 'warning';
  return 'error';
}

/**
 * Aufklappbarer Abschnitt im EasyFin-Design (Martin 02.10.2026: „an easyfin
 * design anpassen") — weiße Karte, feiner Rahmen, Icon-Kachel im Kopf wie
 * SeitenKarte; vorher blau getönte Accordion-Köpfe.
 */
export function Abschnitt({ titel, iconName, zusatz, standardOffen = false, children }) {
  return (
    <Accordion
      defaultExpanded={standardOffen}
      disableGutters
      TransitionProps={{ unmountOnExit: true }}
      sx={{
        mt: 1.5,
        boxShadow: 'none',
        bgcolor: 'var(--ef-karte)',
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '10px !important',
        overflow: 'hidden',
        '&:before': { display: 'none' },
        '&.Mui-expanded > .MuiAccordionSummary-root': {
          borderBottom: '1px solid var(--ef-rahmen)'
        }
      }}
    >
      <AccordionSummary
        expandIcon={<Icon icon="tabler:chevron-down" width={18} color="var(--ef-text-leise)" />}
        sx={{
          minHeight: 52,
          px: 2,
          '&:hover': { bgcolor: 'var(--ef-flaeche)' },
          '& .MuiAccordionSummary-content': { my: 1 }
        }}
      >
        <Stack direction="row" alignItems="center" gap={1.25} flexWrap="wrap" width="100%" pr={1}>
          <Box
            sx={{
              width: 30,
              height: 30,
              flexShrink: 0,
              borderRadius: '8px',
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'var(--ef-ton-blau)',
              color: FARBE.primaer
            }}
          >
            <Icon icon={iconName} width={18} />
          </Box>
          <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)">
            {titel}
          </Typography>
          {zusatz}
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ p: { xs: 1.5, md: 2 } }}>{children}</AccordionDetails>
    </Accordion>
  );
}

/**
 * Klassik-Darlehen einer Bestandsimmobilie — schreibgeschützte Karten.
 * (Begründung des Read-only unverändert aus ImmoKreditAnalyse: die Liste
 * gehört dem Formik-Formular ExistingPropertyLoans.jsx.)
 */
export function KlassikDarlehenKarten({
  darlehen,
  objektNummer,
  quelleText = null,
  uebernehmen = null
}) {
  if (!darlehen?.length) return null;

  return (
    <Box mt={1.5}>
      <Stack direction="row" alignItems="center" gap={0.75} mb={0.75} flexWrap="wrap">
        <Icon icon="tabler:table-import" width={16} color={FARBE.primaer} />
        <Typography fontSize={14} fontWeight={700}>
          Bestehende Darlehen aus der Bestandserfassung
        </Typography>
      </Stack>
      {darlehen.map((d, di) => (
        <Box
          key={`${d.glaeubiger ?? ''}-${di}`}
          border={1}
          borderColor="divider"
          borderRadius={1}
          p={1.5}
          mb={1}
          bgcolor="var(--ef-flaeche)"
        >
          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={0.5}>
            <Typography fontSize={14} fontWeight={700}>
              {d.glaeubiger || 'Darlehensgeber unbekannt'}
            </Typography>
            <HerkunftChip herkunft="klassik" />
            {d.kontonummer ? (
              <Typography fontSize={14} color="text.secondary">
                Kto. {d.kontonummer}
              </Typography>
            ) : null}
          </Stack>
          <Stack direction="row" flexWrap="wrap" gap={2}>
            {[
              ['Restschuld', d.restschuldAktuell ? euro(d.restschuldAktuell) : '—'],
              ['Rate / Monat', d.rate ? euro(d.rate) : '—'],
              ['Sollzins', d.sollzins ? `${d.sollzins} %` : '—'],
              ['Zinsbindung bis', d.zinsbindungBis || '—'],
              ['Laufzeitende', d.laufzeitende || '—'],
              [
                'Restschuld zur Ablösung',
                d.restschuldAbloese ? euro(d.restschuldAbloese) : 'nicht erfasst'
              ]
            ].map(([label, wert]) => (
              <Box key={label}>
                <Typography fontSize={13.5} color="var(--ef-text-sehr-leise)">
                  {label}
                </Typography>
                <Typography fontSize={13.5} fontWeight={600}>
                  {wert}
                </Typography>
              </Box>
            ))}
          </Stack>
          <Typography fontSize={13.5} color="var(--ef-text-leise)" mt={0.5}>
            {quelleText ??
              `Erfasst am Bestandsobjekt ${objektNummer} (bestehende Darlehen). Die Werte zählen in Auslauf, freie Grundschuld und Bilanz mit.`}
          </Typography>
          {uebernehmen ? (
            <Box mt={1}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Icon icon="tabler:calculator" width={14} />}
                onClick={() => uebernehmen(d)}
                sx={{ textTransform: 'none', fontSize: 14 }}
              >
                In die Analyse übernehmen — volle Berechnung (Tilgung, Zinsdifferenz, Grundschulden)
              </Button>
            </Box>
          ) : null}
        </Box>
      ))}
    </Box>
  );
}

/**
 * Der komplette Sicherheiten-/Analyse-Abschnitt EINER Immobilie.
 *
 * @param {object} p
 * @param {object} p.daten      applicantData
 * @param {Function} p.aendere  Schreibweg der Pro-Akte
 * @param {number} p.objektIndex Index in existingImmobilien (== objektZusatz-Index)
 * @param {object} [p.vermittler]
 * @param {string} [p.caseId]   für die Dokument-KI (Kreditvertrag/SZE-Upload)
 * @param {string} [p.objektSchluessel] ADDITIV 04.08.2026: mit
 *   'finanzierungsobjekt' (FINANZIERUNGSOBJEKT_ID) rendert derselbe Abschnitt
 *   das FINANZIERUNGSOBJEKT des Vorhabens statt einer Bestandsimmobilie —
 *   Auftrag Martin: „im hauptreiter immobilien, fehlt unter der
 *   Darlehenserfassung die gesamte neue Logik wie im Antragssteller".
 *   Ohne die Prop bleibt jedes Verhalten für Bestandsobjekte unverändert.
 */
// nurDarlehen: rendert NUR die Darlehens-Analyse-Gruppe (Editor + Klassik-
// Karten + Mosaik) ohne Accordion — direkt unter der Darlehens-Erfassung
// (Martin 18.08.2026). ohneDarlehen: das Sicherheiten-Accordion ohne diese
// Gruppe (sonst stünde sie doppelt).
export default function ObjektSicherheiten({
  daten,
  aendere,
  objektIndex,
  vermittler,
  caseId,
  objektSchluessel = null,
  nurDarlehen = false,
  ohneDarlehen = false
}) {
  const [rangOffen, setRangOffen] = React.useState(false);

  // Finanzierungsobjekt-Zweig: eigener Ablageschlüssel statt Array-Index.
  const istFO = istFinanzierungsobjekt(objektSchluessel);
  const i = Number(objektIndex) || 0;
  const roh = React.useMemo(() => leseBilanzDaten(daten), [daten]);
  const objekte = React.useMemo(
    () =>
      vereinigeBestandsObjekte(liesPfad(daten, EP2_BESTAND), liesPfad(daten, `${P}.objektZusatz`)),
    [daten]
  );
  const foImmo = React.useMemo(
    () => (istFO ? finanzierungsobjektAlsImmobilie(daten) : null),
    [daten, istFO]
  );
  const im = istFO ? foImmo : objekte[i];
  // Ablagezweig der objektbezogenen Zusatzangaben. Bestand: Index-Array
  // proAnalyse.objektZusatz[i]. Finanzierungsobjekt: EIGENER Zweig
  // proAnalyse.finanzierungsobjektZusatz (ein String-Schlüssel auf dem
  // Index-Array würde von schreibePfad() als kopie[NaN] abgelegt und beim
  // JSON-Speichern verloren gehen).
  const ZUSATZ = istFO ? FINANZIERUNGSOBJEKT_ZUSATZ : `${P}.objektZusatz.${i}`;
  const opt = React.useMemo(
    () => (istFO ? [{ wert: im?.id, label: 'Finanzierungsobjekt' }] : immoOptionen(roh.immobilien)),
    [istFO, im?.id, roh.immobilien]
  );

  if (!im) return null;

  const darlehen = roh.immoDarlehen;
  // Grundschuldquelle: Bestand aus dem gemeinsamen Array, Finanzierungsobjekt
  // aus dem EIGENEN Zweig. Grund (nachgemessen 04.08.): freieGrundschuldDetail
  // in bilanzRechnenVoll gruppiert nach JEDER Grundschuld-immoId — eine
  // FO-Grundschuld im gemeinsamen Array erzeugte in der Vermögensbilanz eine
  // Zeile mit Marktwert 0 und hätte den Gesamtwert „freie Grundschuld"
  // verfälscht. bilanzDatenquelle liest den FO-Zweig nicht.
  const foGrundschulden = liesPfad(daten, FINANZIERUNGSOBJEKT_GRUNDSCHULDEN);
  const grundschulden = istFO
    ? Array.isArray(foGrundschulden)
      ? foGrundschulden
      : []
    : roh.grundschulden;
  // Verknüpfungs-/Kollisionsprüfung arbeitet auf der jeweiligen Objektwelt.
  const rohObjekt = istFO ? { ...roh, grundschulden, immobilien: [im] } : roh;

  // Adapter für die Dokument-KI (DokumentAnalyse liest/schreibt fest
  // proAnalyse.grundschulden): im Finanzierungsobjekt-Zweig sieht sie dessen
  // Grundschulden und schreibt die SZE-Erkennung dorthin zurück. Die
  // Darlehensübernahme (proAnalyse.immoDarlehen + uebernahmeImmoId) bleibt
  // unangetastet — dort liegen die FO-Darlehen ohnehin.
  const dokDaten = istFO
    ? { ...daten, proAnalyse: { ...(daten?.proAnalyse ?? {}), grundschulden } }
    : daten;
  const dokAendere = istFO
    ? (pfad, wert) =>
        aendere(
          String(pfad).startsWith(`${P}.grundschulden`)
            ? String(pfad).replace(`${P}.grundschulden`, FINANZIERUNGSOBJEKT_GRUNDSCHULDEN)
            : pfad,
          wert
        )
    : aendere;

  // Klassik ↔ Pro je Objekt (Logik unverändert aus ImmoKreditAnalyse; für das
  // Finanzierungsobjekt liest finanzierungsobjektSicherheiten.js dieselbe Form
  // aus financeObject.*).
  const kDarlehen = istFO
    ? klassikFinanzierungsobjektDarlehen(daten)
    : klassikObjektDarlehen(daten, i, im.id);
  const kGs = klassikObjektGrundschulden(kDarlehen);

  const sicht = darlehenDesObjekts(darlehen, im.id);
  const kDarlehenNeu = kDarlehen.filter((k) => !sicht.some((p) => gleichePosition(p.eintrag, k)));
  const gsSicht = grundschuldenDesObjekts(grundschulden, im.id);
  // Grundschuld EINMAL (Martin 30.09.2026): Klassik-Mehrfacheinträge und
  // bereits im Pro-Register geführte Grundschulden zählen nicht zusätzlich.
  const kGsNeu = klassikGrundschuldenOhneProGegenstueck(
    kGs,
    gsSicht.map((p) => p.eintrag),
    liesPfad(daten, `${P}.darlehenGrundschuld`)
  );

  const darlehenAlle = [...darlehen, ...kDarlehenNeu];
  const grundschuldenAlle = [...grundschulden, ...kGsNeu];

  const aus = objektAuslauf(im, grundschuldenAlle);
  const frei = freieGrundschuld(im, darlehenAlle, grundschuldenAlle);
  const adresse =
    [im.str, im.nr, im.ort].filter(Boolean).join(' ') ||
    (istFO ? 'Finanzierungsobjekt' : `Immobilie ${i + 1}`);
  const summen = objektDarlehenSummen([...sicht.map((e) => e.eintrag), ...kDarlehenNeu]);
  const freiDetail = freieGrundschuldDetail(
    [...gsSicht.map((e) => e.eintrag), ...kGsNeu],
    [im],
    darlehenAlle
  );
  const gbZusatz = liesPfad(daten, `${ZUSATZ}.abt2`) ?? {};
  const rechte = Array.isArray(gbZusatz.rechte) ? gbZusatz.rechte : [];
  const abt2Ampel = abt2Gesamtampel(rechte);

  const darlehenGruppe = (
    <>
      {/* 1 Darlehen dieser Immobilie — Vollfelder inkl. Sonderprodukte */}
      <ErrorBoundary>
        <DarlehenEditor
          titel={
            istFO
              ? 'Darlehen des Finanzierungsobjektes (Analyse)'
              : 'Darlehen dieser Immobilie (Analyse)'
          }
          pfad={`${P}.immoDarlehen`}
          daten={daten}
          aendere={aendere}
          immoOptionen={opt}
          nurImmoId={im.id}
          leerText="Für diese Immobilie ist noch kein Darlehen erfasst — „Darlehen erfassen“ legt es direkt hier an."
          mitSummary={false}
        />
      </ErrorBoundary>

      {/* 1b Klassik-Darlehen DIESES Objekts — read-only, voll gerechnet. */}
      {/* Die Vorschau-Karten + „In die Analyse übernehmen" sind ENTFERNT
          (Martin 19.08.2026: „dieses vorschaufeld … ist auch eher verwirrend,
          wenn die daten da sind, dann direkt in die erweiterungsfelder hin
          ableiten oder kalkulieren") — die Bestandsdarlehen laufen seit dem
          18.08. AUTOMATISCH durch die volle Analyse direkt an ihrer
          Erfassungszeile (DarlehenAnalyseKlassik); ihre Werte zählen
          unverändert in Auslauf, freie Grundschuld und Bilanz. */}
      {kDarlehenNeu.length ? (
        <Typography fontSize={14} color="text.secondary" mt={1}>
          {kDarlehenNeu.length} Bestandsdarlehen aus der Erfassung zählen in Auslauf, freie
          Grundschuld und Bilanz — Analyse &amp; Berechnung direkt an der Darlehenserfassung.
        </Typography>
      ) : null}

      {/* 2 Berechnungsergebnis (Pro + Klassik, dedupliziert) */}
      {/* NUR Pro-eigene Positionen (Martin 19.08.2026: "keine Doppelfelder")
          — Klassik-Darlehen und ihre Spiegel (klassikRef) tragen die komplette
          Analyse direkt an der Erfassungszeile. */}
      <DarlehenErgebnisMosaik sicht={sicht.filter((z) => !z.eintrag?.klassikRef)} />
    </>
  );

  if (nurDarlehen) return <Box mt={2}>{darlehenGruppe}</Box>;

  return (
    // Anker bleibt erhalten: Bilanz und Klassik-Objektliste verlinken mit
    // „= Immobilie N" hierher (jetzt im Immobilien-Akkordeon selbst).
    <Box id={istFO ? 'immo-finanzierungsobjekt' : `immo-objekt-${i + 1}`} mt={2}>
      <Abschnitt
        standardOffen={istFO}
        titel={
          istFO
            ? `Sicherheiten & Grundbuch — Finanzierungsobjekt${adresse === 'Finanzierungsobjekt' ? '' : ` · ${adresse}`}`
            : `Sicherheiten & Grundschulden — ${adresse}`
        }
        iconName="tabler:shield-lock"
        zusatz={
          <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap" ml="auto">
            <KennzahlChip
              icon="tabler:percentage"
              label="Auslauf"
              wert={
                aus.auslaufKap === null
                  ? 'Marktwert fehlt'
                  : `${aus.auslaufNom} % / kap. ${aus.auslaufKap} %`
              }
              farbe={auslaufFarbe(aus.auslaufKap)}
            />
            <KennzahlChip
              icon="tabler:cash-banknote"
              label="∑ Restschuld"
              wert={euro(summen.restschuld)}
            />
            <KennzahlChip
              icon="tabler:shield-check"
              label="Freie GS"
              wert={euro(frei)}
              farbe={frei > 0 ? 'success' : 'default'}
            />
            <Chip
              size="small"
              variant="outlined"
              label={`${summen.anzahl} Darlehen${
                kDarlehenNeu.length ? ` (davon ${kDarlehenNeu.length} aus Klassik)` : ''
              }`}
              sx={{ height: 21, fontSize: 13.5 }}
            />
            {gbZusatz.keineRechte && rechte.length === 0 ? (
              <Chip
                size="small"
                color="success"
                variant="outlined"
                label="Abt. II: keine Rechte"
                sx={{ height: 21, fontSize: 13.5 }}
              />
            ) : abt2Ampel ? (
              <Chip
                size="small"
                variant="outlined"
                color={abt2Ampel === 'rot' ? 'error' : abt2Ampel === 'gelb' ? 'warning' : 'success'}
                label={`Abt. II: ${rechte.length} Recht${rechte.length === 1 ? '' : 'e'}`}
                sx={{ height: 21, fontSize: 13.5 }}
              />
            ) : null}
          </Stack>
        }
      >
        {/* Abgrenzung zur einfachen Klassik-Darlehensliste des Immobilie-Tabs
            (Martin 04.08.) — es wird NICHTS doppelt gerechnet: die Positionen
            dieses Abschnitts tragen immoId 'finanzierungsobjekt' und werden von
            bilanzRechnenVoll (ID-Filter über die Bestandsobjekte) nicht
            summiert. */}
        {istFO ? (
          <HinweisBox farbe="info">
            Die einfache Darlehensliste oben (Klassik) bleibt führend für EP2 — dieser Abschnitt
            ergänzt Grundbuch-Details (Abt. II/III, Rang, SZE, Upload-Analyse) je
            Finanzierungsobjekt.
          </HinweisBox>
        ) : null}
        {istFO && finanzierungsobjektOhneDarlehen(daten) ? (
          <HinweisBox farbe="warn">
            Im Klassik-Block ist „keine bestehenden Darlehen des Finanzierungsobjektes“ bestätigt.
            Grundschulden und Abt.-II-Rechte lassen sich hier trotzdem erfassen (z. B. Lasten des
            Verkäufers, die zur Löschung anstehen).
          </HinweisBox>
        ) : null}

        {/* Objektwerte im Zonen-Design (Martin 02.10.2026): Marktwert und
            Miete direkt bearbeitbar, rechts die daraus gerechneten
            Sicherheitenwerte; VALUE-Abruf vorbereitet. */}
        <ObjektWerte
          im={im}
          zusatzPfad={ZUSATZ}
          aendere={aendere}
          aus={aus}
          frei={frei}
          idPrefix={istFO ? 'objektwerte-fo' : `objektwerte-${i + 1}`}
          // Rückschrieb in die Erfassung (Martin 02.10.2026).
          ep2MarktwertPfad={istFO ? FO_MARKTWERT_ERFASSUNG : `${EP2_BESTAND}.${i}.marketValue`}
        />

        {ohneDarlehen ? null : darlehenGruppe}

        <Divider sx={{ my: 2 }} />

        {/* 3 Grundschulden dieses Objekts — DIESELBE Komponente für Bestand und
            Finanzierungsobjekt (Martin 04.08.: „im hauptreiter immobilien, fehlt
            unter der Darlehenserfassung die gesamte neue Logik wie im
            Antragssteller"). Damit stehen auch am Finanzierungsobjekt der
            Abt.-III-Infotext, die getrennte Buch-/Brief-Anlage, der
            Gesamtbetrag, die Rangerklärung, das SZE-Farbfeedback und der
            Shortcut „Darlehen direkt aus der Grundschuld anlegen" zur
            Verfügung — vorher war das ein reduzierter Nachbau.
            EINZIGER Unterschied: der Ablagepfad (Prop grundschuldPfad). */}
        <ErrorBoundary>
          <GrundschuldErfassung
            daten={daten}
            aendere={aendere}
            // Bestand: rohObjekt === roh (identische Referenz) → Verhalten
            // unverändert. Finanzierungsobjekt: grundschulden aus dem eigenen
            // Zweig, damit die Schreibindizes zur angezeigten Liste passen.
            roh={rohObjekt}
            immoOpt={opt}
            nurImmoId={im.id}
            titel={
              istFO ? 'Grundschulden des Finanzierungsobjektes' : 'Grundschulden dieser Immobilie'
            }
            oeffneRang={() => setRangOffen(true)}
            // Bestand: Default proAnalyse.grundschulden. Finanzierungsobjekt:
            // eigener Zweig — freieGrundschuldDetail() gruppiert nach JEDER
            // vorkommenden Grundschuld-immoId, eine FO-Grundschuld im
            // gemeinsamen Array erzeugte eine Bilanzzeile mit Marktwert 0.
            grundschuldPfad={istFO ? FINANZIERUNGSOBJEKT_GRUNDSCHULDEN : undefined}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <DarlehenGrundschuldVerknuepfung aendere={aendere} roh={rohObjekt} nurImmoId={im.id} />
        </ErrorBoundary>
        <FreieGrundschuldKachel detail={freiDetail.detail} gesamt={freiDetail.gesamt} />

        {/* 3b Wohneinheiten & Mietabtretung (Martin 18.08.2026: „Mietabtretung
            muss im Immobilienmodul liegen nicht separat, sondern unter jeder
            Wohneinheit") — Ablage weiter fallweit in proAnalyse.mietAbtretungen
            (Konfliktprüfung/Rangtabelle/Vollstreckung lesen unverändert),
            hier die objektbezogene Erfassung je Einheit. */}
        <Abschnitt titel="Wohneinheiten & Mietabtretung" iconName="tabler:door">
          <ErrorBoundary>
            <EinheitenMietabtretung
              daten={daten}
              aendere={aendere}
              zusatz={ZUSATZ}
              immoId={im.id}
              gsOpt={[...gsSicht.map((e) => e.eintrag), ...kGsNeu].map((g) => ({
                wert: g?.id,
                label: `${g?.glaeubigerName || 'Gläubiger offen'} · ${euro(g?.betrag ?? 0)}${
                  g?.rang ? ` · ${g.rang}. Rang` : ''
                }`
              }))}
            />
          </ErrorBoundary>
        </Abschnitt>

        {/* 4 Grundbuch & Abteilung II */}
        <Abschnitt titel="Grundbuch & Abteilung II" iconName="tabler:book-2">
          <ErrorBoundary>
            <Abt2Grundbuch
              daten={daten}
              aendere={aendere}
              index={i}
              // Finanzierungsobjekt: eigener Ablagezweig statt objektZusatz[i].
              basis={istFO ? ZUSATZ : undefined}
              objekt={im}
              vermittler={vermittler}
            />
          </ErrorBoundary>
        </Abschnitt>

        {/* 5 Kreditvertrag & SZE — Upload zur Analyse direkt am Objekt
            (Martin 31.07.2026). Die Dokument-KI (modus 'sze') liest
            Sicherungszweckerklärungen UND Kreditvertragsdaten aus und schreibt
            die Erkennungen an die Grundschulden/Darlehen dieser Akte. */}
        <Abschnitt
          titel="Kreditvertrag & Sicherungszweckerklärung — Upload & KI-Analyse"
          iconName="tabler:file-upload"
        >
          <ErrorBoundary>
            <DokumentAnalyse
              modus="sze"
              daten={dokDaten}
              aendere={dokAendere}
              caseId={caseId}
              // Erkannte Vertragsdaten landen per Button als BELEGTES Darlehen
              // in der Darlehensübersicht DIESER Immobilie (überschreibbar).
              uebernahmeImmoId={im.id}
            />
          </ErrorBoundary>
        </Abschnitt>
      </Abschnitt>

      {/* Rangfolge-Übersicht nur für dieses Objekt */}
      <RangfolgeUebersicht
        offen={rangOffen}
        schliessen={() => setRangOffen(false)}
        grundschulden={grundschuldenDesObjekts([...grundschulden, ...kGsNeu], im.id).map(
          (e) => e.eintrag
        )}
        immobilien={[im]}
      />
    </Box>
  );
}
