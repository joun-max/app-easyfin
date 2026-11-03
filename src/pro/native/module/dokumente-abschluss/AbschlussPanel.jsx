// ─────────────────────────────────────────────────────────────────────────────
// „Dokumente & Abschluss" — Sammelansicht des Pro-Bereichs.
//
// Ein einziger Einhängepunkt für den Orchestrator: dieses Panel bündelt alle
// Abschluss-Funktionen (Selbstauskunft-PDF, Einreichungsschreiben, Signatur,
// Objektunterlagen/Notar, Dokumenten-KI, Angebots-Detailmodal, Präsentation)
// und öffnet die Modale selbst. Optional lässt sich dasselbe über das
// Kebab-Menü (AbschlussMenue) auslösen.
//
// Props:
//   daten, aendere    — wie in allen Pro-Nativ-Bausteinen (applicantData)
//   caseId, ep2Nr     — Kontext für Links, PDF-Kopf und EasyDocs
//   angebote          — normalisierte Angebotsliste (optional)
//   markierteIds      — markierte Angebote für die Präsentation (optional)
//   ep2Detail         — (angebot, reiter) => Promise<any> (optional, Live-Daten)
//   vermittler        — {name, firma, telefon, email} für die Notar-Signatur
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { Alert, Box, Button, Grid, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import { liesPfad } from '../../feldWerkzeuge';
import SelbstauskunftAuswahl from './SelbstauskunftAuswahl';
import SignaturModal from './SignaturModal';
import ObjektunterlagenModal from './ObjektunterlagenModal';
import EinreichungsschreibenPanel from './EinreichungsschreibenPanel';
import MeilensteinBand from './MeilensteinBand';
import DokumentAnalyse from './DokumentAnalyse';
import GutachtenMatrix from './GutachtenMatrix';
import AngebotDetailModal from './AngebotDetailModal';
import { openEasyDocs } from './easyDocsSprung';
import { oeffneEasyAngebot } from './angebotPraesentation';
import { baueAnreicherung } from './bibiAnreicherung';
import { offerDetail, sollNum } from './angebotRechnen';
import { einkommensZusammensetzung, haushalteBilanzDaten } from './selbstauskunftDaten';

const API = '/api/pro/dokumente-abschluss';

function Kachel({ icon, titel, text, aktion, onClick }) {
  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={1}
      borderColor="divider"
      borderRadius="10px"
      p={2}
      height="100%"
      display="flex"
      flexDirection="column"
    >
      <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
        <Icon icon={icon} width={18} />
        <Typography fontSize={13.5} fontWeight={800}>
          {titel}
        </Typography>
      </Stack>
      <Typography fontSize={12.5} color="text.secondary" lineHeight={1.55} mb={1.5}>
        {text}
      </Typography>
      <Button
        size="small"
        variant="outlined"
        onClick={onClick}
        sx={{ mt: 'auto', textTransform: 'none', alignSelf: 'flex-start' }}
      >
        {aktion}
      </Button>
    </Box>
  );
}

export default function AbschlussPanel({
  daten,
  aendere,
  caseId,
  ep2Nr,
  angebote,
  markierteIds = [],
  ep2Detail,
  vermittler
}) {
  const [sa, setSa] = useState(false);
  const [sig, setSig] = useState(false);
  const [ou, setOu] = useState(false);
  const [angebot, setAngebot] = useState(null);
  const [meldung, setMeldung] = useState(null);
  // Wunschname des Biber-Assistenten — nur Meldungs-Texte; die Route
  // /api/pro/dokumente-abschluss/bibi-anreicherung bleibt unverändert.
  const { name: biberName } = useBiberName();

  // Haushaltszahlen für den Lebensphasen-Block des Angebotsdetails —
  // echte Werte aus der Akte statt der Demo-Annahmen des Originals.
  const haushalt = useMemo(() => {
    const hh = haushalteBilanzDaten(daten);
    const b = hh[0]?.bilanz;
    const ek = einkommensZusammensetzung(daten);
    return {
      nettoeinkommen: Math.round((b?.einnahmen ?? 0) - (b?.mietSum ?? 0)) || 0,
      miete: Math.round(b?.mietSum ?? 0),
      sonstigeRaten: Math.round(b?.schuldendienst ?? 0),
      lhk: Number(liesPfad(daten, 'proAnalyse.lebenshaltung')) || 0,
      einkommenGesamt: Math.round(ek.summe)
    };
  }, [daten]);

  const liste = Array.isArray(angebote) ? angebote : [];
  const bestesAngebot = liste.length
    ? [...liste].sort((a, b) => sollNum(a.soll) - sollNum(b.soll))[0]
    : null;

  const bibiAnreichern = async (o, d) => {
    setMeldung(null);
    try {
      const r = await fetch(`${API}/bibi-anreicherung`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anreicherung: baueAnreicherung(o, d ?? offerDetail(o, haushalt), { caseId })
        })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setMeldung(
        j?.data?.probelauf
          ? { art: 'warning', text: j.data.grund }
          : {
              art: 'success',
              text: `${biberName} angereichert: ${j.data.wiki} Wiki-Einträge, ${j.data.beobachtungen} Beobachtungen.`
            }
      );
    } catch (e) {
      setMeldung({ art: 'error', text: e?.message || `${biberName}-Anreicherung fehlgeschlagen` });
    }
  };

  const praesentieren = () => {
    const r = oeffneEasyAngebot(liste, markierteIds);
    setMeldung(
      r.ok
        ? { art: 'success', text: 'Angebotspräsentation geöffnet.' }
        : { art: 'warning', text: r.grund }
    );
  };

  return (
    <Box maxWidth={1100} mx="auto">
      {/* Das Aktionsmenü lebt seit dem 06.08.2026 GLOBAL in der Bereichsleiste
          der Pro-Akte (ProAkteNativ, neben „Vollständigkeit") — hier bewusst
          keine zweite Instanz. */}
      <Typography fontSize={18} fontWeight={800} color="var(--ef-tinte)">
        Dokumente &amp; Abschluss
      </Typography>
      <Typography fontSize={14} color="text.secondary" mt="2px" mb={2}>
        Selbstauskunft, Einreichungsschreiben, Unterschriften, Objektunterlagen und die Übergabe an
        EasyDocs — alles aus der erfassten Akte, ohne Doppelerfassung.
      </Typography>

      {meldung && (
        <Alert severity={meldung.art} sx={{ mb: 2 }} onClose={() => setMeldung(null)}>
          {meldung.text}
        </Alert>
      )}

      {/* Feingranulares Meilenstein-Tracking („Phasen"): additiv unter
          proAnalyse.meilensteine, schreibt über dasselbe `aendere()` wie jedes
          andere Feld dieser Akte. Die acht Backend-Stages bleiben unberührt. */}
      <Box mb={2}>
        <MeilensteinBand daten={daten} aendere={aendere} fallId={caseId} />
      </Box>

      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} sm={6} md={4}>
          <Kachel
            icon="teenyicons:pdf-outline"
            titel="Selbstauskunft drucken"
            text="Konsolidierte Finanzübersicht oder Vollversion mit maximaler Datentiefe (inkl. Grundschuld-Kapitalisierung und Vollstreckungs-Analyse)."
            aktion="Variante wählen"
            onClick={() => setSa(true)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Kachel
            icon="tabler:signature"
            titel="Unterschrift einholen"
            text="Persönlicher Signatur-Link per E-Mail oder SMS. Realer Versand ist serverseitig gesperrt, bis er freigeschaltet wird."
            aktion="Modal öffnen"
            onClick={() => setSig(true)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Kachel
            icon="tabler:file-search"
            titel="Objektunterlagen bestellen"
            text="Standarddokumente mit Preisen, Abt.-II-spezifische Unterlagen aus den erfassten Rechten, KI-Notarvergleich und Voranfrage."
            aktion="Modal öffnen"
            onClick={() => setOu(true)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Kachel
            icon="tabler:folder"
            titel="Unterlagenakte (EasyDocs)"
            text="Sprung in das zentrale Dokumentenmanagement — der Fall- und Vorschlagskontext wird mitgegeben."
            aktion="EasyDocs öffnen"
            onClick={() => {
              if (!openEasyDocs({ caseId })) {
                setMeldung({ art: 'warning', text: 'Navigation wurde blockiert.' });
              }
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Kachel
            icon="tabler:presentation"
            titel="Angebotspräsentation"
            text={
              liste.length
                ? `${markierteIds.length ? `${markierteIds.length} markierte` : `Top 5 nach Sollzins`} an die Kundenpräsentation übergeben.`
                : 'Noch keine Angebote geladen.'
            }
            aktion="Präsentieren"
            onClick={praesentieren}
          />
        </Grid>
        {bestesAngebot && (
          <Grid item xs={12} sm={6} md={4}>
            <Kachel
              icon="tabler:report-analytics"
              titel="Angebotsdetail & Tragfähigkeit"
              text={`${bestesAngebot.bank} · ${bestesAngebot.soll} % — sechs Reiter inkl. Lebensphasen, Stresszins und Belastungsquoten.`}
              aktion="Detail öffnen"
              onClick={() => setAngebot(bestesAngebot)}
            />
          </Grid>
        )}
      </Grid>

      <Box mb={2}>
        <EinreichungsschreibenPanel daten={daten} aendere={aendere} />
      </Box>

      {/* Sachverständigen-Gutachten: pro Datenfeld × Bankvorschlag abrufbar */}
      <Box mb={2}>
        <GutachtenMatrix caseId={caseId} angebote={liste} />
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <DokumentAnalyse modus="sze" daten={daten} aendere={aendere} caseId={caseId} />
        </Grid>
        <Grid item xs={12} md={6}>
          <DokumentAnalyse modus="grundbuch" daten={daten} aendere={aendere} caseId={caseId} />
        </Grid>
      </Grid>

      {/* Modale */}
      <SelbstauskunftAuswahl
        offen={sa}
        onSchliessen={() => setSa(false)}
        daten={daten}
        caseId={caseId}
        ep2Nr={ep2Nr}
      />
      <SignaturModal
        offen={sig}
        onSchliessen={() => setSig(false)}
        daten={daten}
        caseId={caseId}
        ep2Nr={ep2Nr}
      />
      <ObjektunterlagenModal
        offen={ou}
        onSchliessen={() => setOu(false)}
        daten={daten}
        vermittler={vermittler}
      />
      <AngebotDetailModal
        offen={!!angebot}
        onSchliessen={() => setAngebot(null)}
        angebot={angebot}
        haushalt={haushalt}
        ep2Detail={ep2Detail}
        caseId={caseId}
        onBibiAnreichern={bibiAnreichern}
        onAngebotWaehlen={(aktion) => {
          if (aktion === 'selbstauskunft') {
            setAngebot(null);
            setSa(true);
          }
        }}
      />
    </Box>
  );
}
