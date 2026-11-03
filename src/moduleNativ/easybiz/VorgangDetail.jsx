// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Vorgangsansicht (Kunde-Detail).
//
// Ersetzt die iframe-Schale /easybiz/[id] + easybiz-modul.html vollständig:
//   Kopfzeile   ‹ EasyBiz · Fallname · Chips (Vorgangsnummer, Zweck) ·
//               Lizenz-Plakette mit Ampelpunkt · Meta rechts
//   Haupt-Tabs  INFORMATIONEN · DOKUMENTE · AUSWERTUNG · MARKTBLICK
//   Sub-Tabs    Unternehmen · Ertragslage · Personen · Bonität · Anfragedaten ·
//               Anfragedetails · Detailfragen · §34i/§34c · Votum ·
//               Bankenspiegel · Anfragenhistorie · StB-Rückfragen
//
// Persistenz: Der Firmen-Snapshot geht nach Case.firmaRegister, der übrige
// Arbeitsstand nach Case.workflowState.easybiz — beides automatisch, entprellt.
// Das „Vorschau-Modus"-Banner und der beforeunload-Warner des Prototyps
// entfallen dadurch ersatzlos.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Snackbar,
  Tab,
  Tabs,
  Typography
} from '@mui/material';
import { AmpelPunkt, Chipchen, Karte, Platzhalter } from './bausteine';
import FincompareUebergabe from './FincompareUebergabe';
import Bankenspiegel, { BS_START } from './Bankenspiegel';
import LizenzCheck from './LizenzCheck';
import StbRueckfragen, { STB_START } from './StbRueckfragen';
import TabAuswertung from './TabAuswertung';
import TabDokumente from './TabDokumente';
import TabErtragslage from './TabErtragslage';
import TabUnternehmen, { UNTERNEHMEN_START } from './TabUnternehmen';
import { ERTRAGSLAGE_START } from './ertragslage';
import { FW_START } from './Firmenwert';
import {
  ANFRAGE_START,
  Anfragedaten,
  BONITAET_START,
  Bonitaet,
  DETAILFRAGEN_START,
  Detailfragen,
  VOTUM_START,
  Votum
} from './Formulare';
import { stageLabel } from '@/utils/stageKatalog';
import { FynbizZeichen } from '@/views/components/FynbizLogo';
import { holeVorgang, speichereBizDaten, speichereFirmaRegister } from './datenquelle';
import { fallName } from './firmaHelfer';
import { FARBE, HAUPT_TABS, PLATZHALTER, SUB_TABS } from './konstanten';
import { LC_START, badgeText, lizenzCheck } from './lizenzLogik';
import FallDropZone from '@/views/components/easydocs/FallDropZone';
import { stosseVermoegensLaufAn } from '@/moduleNativ/kunden/vermoegenAnstoss';

const BIZ_START = {
  lizenz: LC_START,
  firmenwert: FW_START,
  bankenspiegel: BS_START,
  votum: VOTUM_START,
  detailfragen: DETAILFRAGEN_START,
  anfrage: ANFRAGE_START,
  bonitaet: BONITAET_START,
  unternehmen: UNTERNEHMEN_START,
  ertragslage: ERTRAGSLAGE_START,
  stb: STB_START
};

const SPEICHER_VERZOEGERUNG_MS = 900;

export default function VorgangDetail({ id, onZurueck }) {
  const [vorgang, setVorgang] = useState(null);
  const [register, setRegister] = useState(null);
  const [biz, setBiz] = useState(BIZ_START);
  // Serverseitig gerechneter Firmenwert-Stand (workflowState.easybiz.firmenwertStand,
  // 30.09.2026). Bewusst NEBEN `biz`: ein setBiz aus der Speicherantwort löste
  // sonst den nächsten Autosave aus (Endlosschleife).
  const [serverStand, setServerStand] = useState(null);
  // Übergabe-Dialog FinCompare/fynbiz (Kopf-Button).
  const [fincompareOffen, setFincompareOffen] = useState(false);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');
  const [meldung, setMeldung] = useState(null);
  const [hauptTab, setHauptTab] = useState('info');
  const [subTab, setSubTab] = useState('unt');

  const bereit = useRef(false);
  const timer = useRef();

  const zeigeMeldung = useCallback((text, art = 'ok') => {
    setMeldung({ text, art: art === 'warn' ? 'warning' : 'success' });
  }, []);

  // ── Laden ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    let abgebrochen = false;
    bereit.current = false;
    setLaedt(true);
    holeVorgang(id)
      .then((d) => {
        if (abgebrochen) return;
        setVorgang(d);
        setRegister(d?.firmaRegister ?? null);
        setBiz({ ...BIZ_START, ...(d?.bizDaten ?? {}) });
        setServerStand(d?.bizDaten?.firmenwertStand ?? null);
        setFehler('');
      })
      .catch((e) => {
        if (!abgebrochen) setFehler(`Vorgang konnte nicht geladen werden: ${e.message}`);
      })
      .finally(() => {
        if (abgebrochen) return;
        setLaedt(false);
        // Erst nach dem Laden darf der Autosave anspringen — sonst würde der
        // Startzustand den gespeicherten Stand überschreiben.
        bereit.current = true;
      });

    return () => {
      abgebrochen = true;
      clearTimeout(timer.current);
    };
  }, [id]);

  // ── Autosave des Arbeitsstands (entprellt) ────────────────────────────────
  useEffect(() => {
    if (!bereit.current || !id) return undefined;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      speichereBizDaten(id, biz)
        .then((antwort) => {
          if (antwort?.bizDaten?.firmenwertStand) {
            setServerStand(antwort.bizDaten.firmenwertStand);
          }
          // Vermögensstand der Firma und ihrer Gesellschafter nachziehen
          // (entprellt, fire-and-forget — blockiert das Speichern nie).
          stosseVermoegensLaufAn(antwort?.vermoegen?.nachrechnen ?? [], { anlass: 'easybiz' });
        })
        .catch(() => zeigeMeldung('Arbeitsstand konnte nicht gespeichert werden', 'warn'));
    }, SPEICHER_VERZOEGERUNG_MS);

    return () => clearTimeout(timer.current);
  }, [biz, id, zeigeMeldung]);

  /** Firmen-Snapshot ändern → sofort am Vorgang persistieren. */
  const setzeRegister = useCallback(
    (neu) => {
      setRegister(neu);
      speichereFirmaRegister(id, neu).catch(() =>
        zeigeMeldung('Firmendaten konnten nicht am Vorgang gespeichert werden', 'warn')
      );
    },
    [id, zeigeMeldung]
  );

  const setzeTeil = useCallback(
    (schluessel) => (wert) => setBiz((alt) => ({ ...alt, [schluessel]: wert })),
    []
  );

  const name = fallName(vorgang, register);
  const lc = useMemo(
    () => lizenzCheck({ ...LC_START, ...(biz.lizenz ?? {}) }, name),
    [biz.lizenz, name]
  );

  if (laedt) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (fehler) {
    return (
      <Box>
        <Button onClick={onZurueck} sx={{ textTransform: 'none', mb: 1.5 }}>
          ‹ EasyBiz
        </Button>
        <Alert severity="error">{fehler}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Dateien auf den Vorgang ziehen → EasyDocs-Eingangskorb des verknüpften
          EasyFin-Falls (Martin 30.09.2026); ohne Verknüpfung klarer Hinweis. */}
      <FallDropZone
        modul="biz"
        vorgang={vorgang}
        onMeldung={(text, art) => zeigeMeldung(text, art === 'ok' ? 'ok' : 'warn')}
      />
      {/* ── Kopfzeile ───────────────────────────────────────────────────── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 2,
          flexWrap: 'wrap',
          pb: 1.5,
          mb: 1.5,
          borderBottom: `1px solid ${FARBE.rahmen}`
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
            <Button
              size="small"
              onClick={onZurueck}
              sx={{ textTransform: 'none', fontSize: 12.5, color: 'text.secondary', minWidth: 0 }}
            >
              ‹ EasyBiz
            </Button>
            <Typography sx={{ fontSize: 18, fontWeight: 800 }}>{name}</Typography>
            <Chipchen mono>{vorgang?.vorgangsnummer}</Chipchen>
            {vorgang?.zweck ? <Chipchen>{vorgang.zweck}</Chipchen> : null}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                py: 0.4,
                border: `1px solid ${FARBE.rahmen}`,
                borderRadius: 5,
                fontSize: 12.5,
                fontWeight: 700
              }}
            >
              <AmpelPunkt ampel={lc.ampel} />
              {badgeText(lc)}
            </Box>
          </Box>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>
            Leasing &amp; Mietkauf · Erfassung:{' '}
            {vorgang?.createdAt ? new Date(vorgang.createdAt).toLocaleDateString('de-DE') : '–'} ·{' '}
            <Box component="span" sx={{ color: FARBE.primaer, fontWeight: 500 }}>
              Geschäftskunde
            </Box>
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        <Box sx={{ display: 'flex', gap: 2.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { l: 'Kaufpreis', v: biz.anfrage?.kaufpreisNetto || '–' },
            { l: 'Laufzeit', v: biz.anfrage?.laufzeit || '–' },
            { l: 'Status', v: vorgang?.stage ? stageLabel(vorgang.stage) : '–' },
            { l: 'Vermittler', v: vorgang?.bearbeiter || '–' }
          ].map((m) => (
            <Box key={m.l}>
              <Typography
                sx={{ fontSize: 12, color: 'text.secondary' }}
              >
                {m.l}
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{m.v}</Typography>
            </Box>
          ))}
          {/* Datenübergabe an FinCompare/fynbiz (Martin 31.07.2026) — Dialog
              mit Dry-Run-Vorschau, gesendet wird nur auf Klick. */}
          <Button
            size="small"
            variant="outlined"
            onClick={() => setFincompareOffen(true)}
            startIcon={<FynbizZeichen groesse={15} />}
            sx={{ textTransform: 'none', fontSize: 12.5 }}
          >
            {biz.fincompare?.gesendetAm ? 'fynbiz (übergeben)' : 'An fynbiz übergeben'}
          </Button>
        </Box>
        <FincompareUebergabe
          caseId={String(vorgang?._id ?? id ?? '')}
          offen={fincompareOffen}
          onSchliessen={() => setFincompareOffen(false)}
          bizDaten={biz}
        />
      </Box>

      {/* ── Haupt-Reiter ────────────────────────────────────────────────── */}
      <Tabs
        value={hauptTab}
        onChange={(e, v) => setHauptTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: `1px solid ${FARBE.rahmen}`, mb: 1.75, minHeight: 40 }}
      >
        {HAUPT_TABS.map((t) => (
          <Tab
            key={t.id}
            value={t.id}
            label={t.label}
            sx={{ textTransform: 'none', fontSize: 13.5, fontWeight: 700, minHeight: 40 }}
          />
        ))}
      </Tabs>

      {hauptTab === 'info' ? (
        <Box>
          <Tabs
            value={subTab}
            onChange={(e, v) => setSubTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ borderBottom: `1px solid ${FARBE.rahmen}`, mb: 1.75, minHeight: 36 }}
          >
            {SUB_TABS.map((t) => (
              <Tab
                key={t.id}
                value={t.id}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    {t.ampel ? <AmpelPunkt ampel={lc.ampel} /> : null}
                    {t.hervor ? <AmpelPunkt ampel="y" /> : null}
                    {t.label}
                  </Box>
                }
                sx={{
                  textTransform: 'none',
                  fontSize: 14,
                  minHeight: 36,
                  color: t.hervor ? FARBE.orange : undefined,
                  fontWeight: t.hervor ? 600 : 400
                }}
              />
            ))}
          </Tabs>

          {subTab === 'unt' ? (
            <TabUnternehmen
              register={register}
              onRegister={setzeRegister}
              stand={biz.unternehmen}
              onAendern={setzeTeil('unternehmen')}
              firmenwertStand={biz.firmenwert}
              onFirmenwert={setzeTeil('firmenwert')}
              serverStand={serverStand}
              onMeldung={zeigeMeldung}
            />
          ) : null}
          {subTab === 'ertrag' ? (
            <TabErtragslage
              stand={biz.ertragslage}
              onAendern={setzeTeil('ertragslage')}
              vorgang={vorgang}
              register={register}
              onMeldung={zeigeMeldung}
            />
          ) : null}
          {subTab === 'per' ? (
            <Box>
              <Platzhalter {...PLATZHALTER.per} />
              <Box sx={{ mt: 1.75 }}>
                <Karte titel="Antragsteller des Vorgangs" bodySx={{ p: 2 }}>
                  {(vorgang?.antragsteller ?? []).length ? (
                    (vorgang.antragsteller ?? []).map((a) => (
                      <Typography key={a._id} sx={{ fontSize: 14, py: 0.5 }}>
                        {a.position}. {[a.vorname, a.nachname].filter(Boolean).join(' ') || a.firma}
                        {a.beziehungGeschaeftstaetigkeit
                          ? ` · ${a.beziehungGeschaeftstaetigkeit}`
                          : ''}
                      </Typography>
                    ))
                  ) : (
                    <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
                      Kein Antragsteller am Vorgang.
                    </Typography>
                  )}
                </Karte>
              </Box>
            </Box>
          ) : null}
          {subTab === 'bon' ? (
            <Bonitaet stand={biz.bonitaet} onAendern={setzeTeil('bonitaet')} />
          ) : null}
          {subTab === 'anf' ? (
            <Anfragedaten stand={biz.anfrage} onAendern={setzeTeil('anfrage')} vorgang={vorgang} />
          ) : null}
          {subTab === 'adet' ? <Platzhalter {...PLATZHALTER.adet} /> : null}
          {subTab === 'dfr' ? (
            <Detailfragen
              stand={biz.detailfragen}
              onAendern={setzeTeil('detailfragen')}
              onMeldung={zeigeMeldung}
            />
          ) : null}
          {subTab === 'lc' ? (
            <LizenzCheck
              stand={biz.lizenz}
              onAendern={setzeTeil('lizenz')}
              kundenname={name}
              onMeldung={zeigeMeldung}
            />
          ) : null}
          {subTab === 'vot' ? (
            <Votum stand={biz.votum} onAendern={setzeTeil('votum')} onMeldung={zeigeMeldung} />
          ) : null}
          {subTab === 'bs' ? (
            <Bankenspiegel
              stand={biz.bankenspiegel}
              onAendern={setzeTeil('bankenspiegel')}
              firmaName={name}
              onMeldung={zeigeMeldung}
            />
          ) : null}
          {subTab === 'his' ? <Platzhalter {...PLATZHALTER.his} /> : null}
          {subTab === 'stb' ? (
            <StbRueckfragen
              stand={biz.stb}
              onAendern={setzeTeil('stb')}
              fallName={name}
              onMeldung={zeigeMeldung}
            />
          ) : null}
        </Box>
      ) : null}

      {hauptTab === 'docs' ? (
        <TabDokumente
          register={register}
          onBankenspiegel={() => {
            setHauptTab('info');
            setSubTab('bs');
          }}
          onMeldung={zeigeMeldung}
        />
      ) : null}

      {hauptTab === 'auswertung' ? (
        <TabAuswertung register={register} onRegister={setzeRegister} onMeldung={zeigeMeldung} />
      ) : null}

      {hauptTab === 'markt' ? <Platzhalter {...PLATZHALTER.markt} /> : null}

      <Snackbar
        open={!!meldung}
        autoHideDuration={4000}
        onClose={() => setMeldung(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={meldung?.art ?? 'success'} onClose={() => setMeldung(null)}>
          {meldung?.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
