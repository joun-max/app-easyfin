// ─────────────────────────────────────────────────────────────────────────────
// Pro-Paritätsbereich „Prüfungen" — Container mit den drei Akkordeons des
// Originals:
//   ⚖ §34i / §34k / §34c Lizenz-Check   (startet GESCHLOSSEN)
//   🐝 Anmietungskartei                 (startet OFFEN)
//   🔎 SCHUFA-Bonitätsprüfung AT1 & AT2 (startet GESCHLOSSEN)
// plus Kreditvotum JE ANGEBOT (Martin 01.10.2026): Angebotsauswahl → Pre-Check
// (23 Prüfpunkte, Berater-Anmerkungen) → serverseitiges Votum aus Bank-
// annahmebedingungen, Europace-Angebot und Gesamtfall (useKreditvotum.js,
// KreditvotumKarte.jsx — dieselbe Karte wie in der rechten Spalte).
//
// Port der Akkordeon-Mechanik toggleAcc(hdr) auf MUI-Accordions
// (easybaufi-workflow.html L3585 / L3763 / L3882, Mechanik L7034ff).
//
// Props: { daten, aendere, at2Vorhanden, fallId, mandant, kunde, angebote, gemerkte }
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Grid,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import { liesPfad } from '../../feldWerkzeuge';
import { FARBEN } from './rechtstexte';
import LizenzCheck34 from './LizenzCheck34';
import AnmietungsKartei from './AnmietungsKartei';
import SchufaPruefung from './SchufaPruefung';
import OriginalBankvordrucke from './OriginalBankvordrucke';
import VotumPreCheck, { getBrokerAnmerkungen } from './VotumPreCheck';
import KreditvotumKarte from './KreditvotumKarte';
import useKreditvotum from './useKreditvotum';
import FoerderungsPruefung from './foerderung/FoerderungsPruefung';
import BeteiligungsPruefung from './beteiligung/BeteiligungsPruefung';
import GuetertrennungsBeratung from './guetertrennung/GuetertrennungsBeratung';
import RentencheckPanel from './RentencheckPanel';
// Werkzeuge (Martin 01.10.2026): Netto-Rechner je Antragsteller als Tool-Modul.
import WerkzeugeBlock from './WerkzeugeBlock';
// Grundbuch-Upload mit Rechte-Erkennung — dieselbe Komponente wie im Objektreiter.
import GrundbuchPruefung from './GrundbuchPruefung';
import { RENTENCHECK_ANKER } from './rentencheck';
import {
  checkSelbstSeit,
  sammleVorgangsDaten,
  votumChecks,
  votumVollstaendigkeit
} from './votumPruefung';
import { pruefungenPillen } from './pruefungenStatus';
// Anker-Id des Gütertrennungs-Akkordeons — dieselbe Konstante nutzt der
// Absprung-Button im Antragsteller-Tab (springeZuGuetertrennung).
import { GT_ANKER } from './guetertrennung/guetertrennungTexte';

/**
 * `ankerId`/`offen`/`onToggle` sind optional und rein additiv: ohne sie
 * verhält sich das Akkordeon unverändert (uncontrolled, defaultExpanded).
 * Mit `offen` wird es steuerbar — das braucht der Absprung aus dem
 * Antragsteller-Tab auf die Gütertrennung (#pruefung-guetertrennung).
 */
function Akkordeon({ titel, iconName, standardOffen = false, ankerId, offen, onToggle, children }) {
  const gesteuert = typeof offen === 'boolean';
  return (
    <Accordion
      id={ankerId}
      {...(gesteuert
        ? { expanded: offen, onChange: (_e, neu) => onToggle?.(neu) }
        : { defaultExpanded: standardOffen })}
      disableGutters
      sx={{
        mb: 1,
        border: `1px solid ${FARBEN.border}`,
        borderRadius: 1,
        '&:before': { display: 'none' }
      }}>
      <AccordionSummary expandIcon={<Icon icon="tabler:chevron-down" />}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon icon={iconName} width={18} />
          <Typography fontSize={13.5} fontWeight={700}>
            {titel}
          </Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails>{children}</AccordionDetails>
    </Accordion>
  );
}

/**
 * Selbstständigkeitsdauer je Antragsteller (Port von checkSelbstSeit,
 * easybaufi-workflow.html L17352–17367): unter 24 Monaten warnt die Zeile,
 * darüber zeigt sie die Dauer in Jahren.
 */
function SelbststaendigBlock({ daten, aendere, at2Vorhanden }) {
  const pfad = (at) => `proAnalyse.pruefungen.selbststaendig.at${at}Seit`;

  return (
    <Grid container spacing={2}>
      {[1, ...(at2Vorhanden ? [2] : [])].map((at) => {
        const wert = String(liesPfad(daten, pfad(at)) ?? '').slice(0, 10);
        const pruef = checkSelbstSeit(wert);

        return (
          <Grid item xs={12} md={at2Vorhanden ? 6 : 12} key={at}>
            <TextField
              size="small"
              fullWidth
              type="date"
              label={`AT${at}: selbstständig seit`}
              InputLabelProps={{ shrink: true }}
              value={wert}
              onChange={(e) => aendere(pfad(at), e.target.value || undefined)}
            />
            {pruef && (
              <Stack direction="row" alignItems="center" gap={1} mt={1} flexWrap="wrap">
                <Chip
                  size="small"
                  label={pruef.badge}
                  sx={{
                    fontSize: 12.5,
                    bgcolor: pruef.kritisch ? FARBEN.rotBg : FARBEN.gruenBg,
                    color: pruef.kritisch ? FARBEN.rot : FARBEN.gruenD,
                    fontWeight: 700
                  }}
                />
                <Typography fontSize={12.5} color={pruef.kritisch ? FARBEN.rot : FARBEN.g600}>
                  {pruef.text}
                </Typography>
              </Stack>
            )}
          </Grid>
        );
      })}
    </Grid>
  );
}

export default function PruefungenTab({
  daten,
  aendere,
  at2Vorhanden = false,
  fallId,
  mandant = 'Kredithaus24',
  kunde = {},
  angebote = [],
  gemerkte = []
}) {
  const [preCheckOffen, setPreCheckOffen] = useState(false);
  const [gtOffen, setGtOffen] = useState(false);
  const [rcOffen, setRcOffen] = useState(false);

  // Absprung aus einem anderen Reiter: der Button dort setzt das URL-Fragment
  // (#pruefung-guetertrennung bzw. #pruefung-rentencheck) und wechselt den
  // Bereich. Hier wird das Fragment ausgewertet — Akkordeon öffnen und
  // anscrollen. ProAkteNativ.jsx bleibt unangetastet (paralleler Lauf).
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const anker = { [GT_ANKER]: setGtOffen, [RENTENCHECK_ANKER]: setRcOffen };
    const pruefeAnker = () => {
      const id = window.location.hash.replace(/^#/, '');
      const oeffne = anker[id];
      if (!oeffne) return;
      oeffne(true);
      // Nach dem Aufklappen scrollen; das Akkordeon animiert.
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 250);
    };
    pruefeAnker();
    window.addEventListener('hashchange', pruefeAnker);
    return () => window.removeEventListener('hashchange', pruefeAnker);
  }, []);

  const vorgang = useMemo(() => sammleVorgangsDaten(daten), [daten]);
  const checks = useMemo(() => votumChecks(vorgang), [vorgang]);
  const vollst = votumVollstaendigkeit(checks);
  const pillen = pruefungenPillen(daten);
  const anmerkungen = getBrokerAnmerkungen(daten, checks);

  // Votum je Angebot — Zustand/Abruf in useKreditvotum.js (suiteAbruf mit
  // Bearer + Sitzungs-Cookie; das nackte fetch() lief in „Sitzung ungültig").
  const kv = useKreditvotum({ daten, aendere, fallId, angebote, gemerkte });

  // Pre-Check (23 Prüfpunkte + Berater-Anmerkungen) läuft VOR dem Votum; die
  // Anmerkungen gehen mit ins Dossier und ins Votum (beraterAnmerkungen).
  const votumErstellen = async () => {
    setPreCheckOffen(false);
    await kv.erstellen({ anmerkungen });
  };

  return (
    <Box>
      {/* Kompaktleiste der Prüfergebnisse */}
      {pillen.length > 0 && (
        <Stack direction="row" gap={0.75} flexWrap="wrap" mb={2}>
          {pillen.map((p) => (
            <Chip
              key={p.schluessel}
              size="small"
              label={`${p.label}: ${p.text}`}
              sx={{ fontSize: 12.5, bgcolor: p.bg, color: p.farbe, fontWeight: 600 }}
            />
          ))}
        </Stack>
      )}

      {/* Grundbuch-Werkzeug auch hier (Martin 18.08.2026) — dieselbe Erkennung
          und Ablage wie im Objektreiter, nur mit Objektauswahl davor. */}
      <Akkordeon
        titel="📗 Grundbuch — Rechte erkennen & Auswirkung prüfen"
        iconName="tabler:book-2">
        <ErrorBoundary>
          <GrundbuchPruefung daten={daten} aendere={aendere} />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="⚖ §34i / §34k / §34c Lizenz-Check — Welche Vermittler-Erlaubnis benötige ich?"
        iconName="tabler:scale">
        <ErrorBoundary>
          <LizenzCheck34 daten={daten} aendere={aendere} mandant={mandant} fallId={fallId} />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="🐝 Anmietungskartei — Hausverwaltung & Einwilligung"
        iconName="tabler:building-community">
        <ErrorBoundary>
          <AnmietungsKartei
            daten={daten}
            aendere={aendere}
            at2Vorhanden={at2Vorhanden}
            kundenName={kunde.name}
          />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="🧾 Selbstständigkeit — Dauer & Bankanforderungen"
        iconName="tabler:briefcase">
        <ErrorBoundary>
          <SelbststaendigBlock daten={daten} aendere={aendere} at2Vorhanden={at2Vorhanden} />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="👥 Beteiligungsstruktur & Finanzierungsempfehlung"
        iconName="tabler:users-group">
        <ErrorBoundary>
          <BeteiligungsPruefung daten={daten} />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="🏦 Originalbankvordrucke automatisch befüllen"
        iconName="tabler:building-bank">
        <ErrorBoundary>
          <OriginalBankvordrucke daten={daten} kunde={kunde} />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="🏛 EasyWohnbauförderung — 19 Programme in 16 Bundesländern"
        iconName="tabler:building-bank">
        <ErrorBoundary>
          <FoerderungsPruefung daten={daten} aendere={aendere} />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="⚖ Gütertrennung — Beratung & Notar-Vorbereitung"
        iconName="tabler:writing-sign"
        ankerId={GT_ANKER}
        offen={gtOffen}
        onToggle={setGtOffen}>
        <ErrorBoundary>
          <GuetertrennungsBeratung daten={daten} aendere={aendere} at2Vorhanden={at2Vorhanden} />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="Werkzeuge — Nettoeinkommen-Rechner je Antragsteller"
        iconName="tabler:tools">
        <ErrorBoundary>
          <WerkzeugeBlock
            daten={daten}
            aendere={aendere}
            at2Vorhanden={at2Vorhanden}
            fallId={fallId}
          />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon
        titel="🧓 Rentencheck (Kontenklärung & Bescheidprüfung) — Entwurf"
        iconName="tabler:file-certificate"
        ankerId={RENTENCHECK_ANKER}
        offen={rcOffen}
        onToggle={setRcOffen}>
        <ErrorBoundary>
          <RentencheckPanel
            daten={daten}
            aendere={aendere}
            at2Vorhanden={at2Vorhanden}
            fallId={fallId}
          />
        </ErrorBoundary>
      </Akkordeon>

      <Akkordeon titel="🔎 SCHUFA-Bonitätsprüfung — Antragsteller 1 & 2" iconName="tabler:search">
        <ErrorBoundary>
          <SchufaPruefung
            daten={daten}
            aendere={aendere}
            at2Vorhanden={at2Vorhanden}
            kunde={kunde}
          />
        </ErrorBoundary>
      </Akkordeon>

      {/* Kreditvotum je Angebot — Auswahl, Pre-Check, Ergebnis */}
      <KreditvotumKarte
        fallId={fallId}
        vorgang={vorgang}
        anmerkungen={anmerkungen}
        datenbasisPct={vollst.pct}
        auswahl={kv.auswahl}
        gewaehlt={kv.gewaehlt}
        setGewaehlt={kv.setGewaehlt}
        votum={kv.votum}
        voten={kv.voten}
        laedt={kv.laedt}
        fehler={kv.fehler}
        onErstellen={() => setPreCheckOffen(true)}
      />

      <VotumPreCheck
        offen={preCheckOffen}
        onSchliessen={() => setPreCheckOffen(false)}
        daten={daten}
        aendere={aendere}
        onStarten={votumErstellen}
      />
    </Box>
  );
}
