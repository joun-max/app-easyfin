// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — nativer Suite-Nachbau der Bausparproduktpflege (kein iframe).
// Quelle: easyhypo/public/easymod.html („Live-Engine v3.5") plus der
// Shell-Wrapper easyhypo/pages/easymod.jsx.
//
// UMBAU 25.08.2026 (Martin): „easymod komplett nach dem Vorbild von easybaufi
// umsetzen" · „beratung und Blankodarlehen in die klassik ansicht überführen".
//
// Aufbau seitdem — genau wie EasyBaufi und EasyBiz:
//   Modulebene  Fallliste (List | Pipeline | Relevant) + Tarifpflege (Admin)
//   Akte        ./VorgangDetail mit dem Umschalter [Klassisch | Pro]
//               Klassisch trägt die Beratung: Antragsteller (Selbstauskunft) ·
//               Immobilie · Vorhaben · Angebote (= Kundenwidget) · Blankodarlehen
//
// Beratung, Blankodarlehen und Selbstauskunft sind damit KEINE eigenen
// Modulreiter mehr — sie sind in die Klassik-Ansicht der Akte gewandert, wo sie
// am Vorgang hängen und gespeichert werden. Erhalten bleibt nur die
// SCHNELLBERATUNG über die Deep-Links ?mode=widget | blanko | selbstauskunft:
// dieselbe Rechnung ohne Vorgang, für das Gespräch zwischendurch und für
// bestehende Lesezeichen. Sie speichert bewusst nichts — dafür fehlt der
// Fallbezug, und genau den liefert jetzt die Akte.
//
// NICHT ÜBERNOMMEN: der öffentliche Kundenmodus (?public=1, Hausbank24-Embed).
// Der läuft weiterhin über easyhypo/public/easymod.html.
//
// Daten ausschließlich über ./datenquelle (Tarife, Blanko-Katalog) und
// easybiz/datenquelle (Vorgänge — gemeinsame Route, Positivliste ['biz','mod']).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import { useRouter } from 'next/router';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

// Fallübersicht im EasyBaufi-Design (List | Pipeline | Relevant) — geteilt mit
// EasyBiz, hier mit modul='mod' und den EasyMod-Pipeline-Spalten.
import VorgangsListe from '@/moduleNativ/easybiz/VorgangsListe';

import BlankoAnfrageDialog from './BlankoAnfrageDialog';
import BlankoPane from './BlankoPane';
import KundenWidget from './KundenWidget';
import NeuVorgangModal from './NeuVorgangModal';
import PraesentationsDialog from './PraesentationsDialog';
import SelbstauskunftPane from './SelbstauskunftPane';
import TarifPflege from './TarifPflege';
import VorgangDetail from './VorgangDetail';
import { darlehensBedarf } from './modernisierung';
import { trefferliste } from './rechenkern';
import { FARBEN, TEXTE, WIDGET_DEFAULTS } from './konstanten';
import {
  aktualisiereTarif,
  importiereTarife,
  ladeBlankoProdukte,
  ladeTarife,
  legeTarifAn,
  loescheTarif
} from './datenquelle';
import { praesentationsNutzlast } from './praesentation';
import ModulKopf from '../gemeinsam/ModulKopf';

/** Aktueller Monat als 'YYYY-MM' (Original: fillStartMonth). */
function aktuellerMonat() {
  const n = new Date();

  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
}

/** Deep-Link-Modi, die die fallose Schnellberatung öffnen. */
const SCHNELL_MODI = ['widget', 'blanko', 'selbstauskunft'];

/* ── Hero ─────────────────────────────────────────────────────────────────── */

/** Die drei Pillen rechts im Hero (Herkunft → Modul → Weitergabe). */
const PILLEN = [
  { vor: '↩ aus', stark: 'EasyBaufi', nach: '' },
  { vor: '', stark: 'EasyMod', nach: '' },
  { vor: '→', stark: 'EasyDocs', nach: '+ EasySign' }
];

function Hero() {
  // Wunschname des Biber-Assistenten — nur die Scope-Zeile 3 wechselt.
  const { name: biberName } = useBiberName();

  return (
    <>
      <ModulKopf
        modul="easymod"
        titel={TEXTE.heroTitel}
        untertitel={TEXTE.heroSub}
        aktionen={
          // Kettenpillen (Herkunft → Modul → Weitergabe). Bis 30.08.2026 liefen
          // sie mit 15 % Weiß und 0,74 rem über das Motiv — Martin: „schlecht
          // lesbar button oben rechts". Jetzt deckender Grund, größere Schrift,
          // und die mittlere Pille (das eigene Modul) sitzt deckend weiß, weil
          // sie den Standort in der Kette markiert.
          <Stack
            direction="row"
            gap={0.75}
            flexWrap="wrap"
            sx={{ fontSize: '.8rem', fontWeight: 600 }}>
            {PILLEN.map((p) => {
              const hier = p.stark === 'EasyMod';

              return (
                <Box
                  key={p.stark}
                  sx={{
                    background: hier ? '#fff' : 'rgba(255,255,255,.24)',
                    color: hier ? FARBEN.primaerDunkel : '#fff',
                    border: '1px solid rgba(255,255,255,.38)',
                    px: 1.5,
                    py: 0.6,
                    borderRadius: 7,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.6,
                    whiteSpace: 'nowrap'
                  }}>
                  {p.vor && (
                    <Box component="span" sx={{ opacity: 0.85 }}>
                      {p.vor}
                    </Box>
                  )}
                  <strong>{p.stark}</strong>
                  {p.nach && (
                    <Box component="span" sx={{ opacity: 0.85 }}>
                      {p.nach}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Stack>
        }
      />

      <Stack
        direction="row"
        flexWrap="wrap"
        gap={1.75}
        sx={{
          p: '10px 14px',
          mb: 1.75,
          background: `linear-gradient(135deg, ${FARBEN.combo} 0%, ${FARBEN.comboDunkel} 100%)`,
          color: '#fff',
          borderRadius: 1,
          fontSize: '.78rem',
          lineHeight: 1.5
        }}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Box
            component="span"
            sx={{
              background: 'rgba(255,255,255,.25)',
              px: 1,
              py: '2px',
              borderRadius: 5,
              fontWeight: 700,
              fontSize: '.7rem'
            }}>
            {TEXTE.scopeBadge}
          </Box>
          <span>{TEXTE.scopeZeile1}</span>
        </Stack>
        <Box sx={{ opacity: 0.85 }}>{TEXTE.scopeZeile2}</Box>
        <Box sx={{ opacity: 0.85 }}>{TEXTE.scopeZeile3(biberName)}</Box>
      </Stack>
    </>
  );
}

/* ── Modul ────────────────────────────────────────────────────────────────── */

export default function EasyModModul() {
  const router = useRouter();
  const modus = String(router.query.mode ?? '');
  const adminErlaubt = modus === 'admin';

  const [reiter, setzeReiter] = React.useState('vorgaenge');
  const [laedt, setzeLaedt] = React.useState(true);
  const [tarife, setzeTarife] = React.useState([]);
  const [quelle, setzeQuelle] = React.useState('');
  const [hinweis, setzeHinweis] = React.useState('');
  const [blankoProdukte, setzeBlankoProdukte] = React.useState([]);
  const [wegWahl, setzeWegWahl] = React.useState({});
  const [anfrage, setzeAnfrage] = React.useState(null);
  const [nutzlast, setzeNutzlast] = React.useState(null);
  const [meldung, setzeMeldung] = React.useState(null);

  // Fallliste ↔ Akte: der geöffnete Vorgang steht als Query-Parameter
  // `vorgang` in der URL (shallow routing, Muster easybiz/Modul.jsx) — damit
  // funktionieren Reload und Deep-Link.
  const [vorgangId, setzeVorgangId] = React.useState(null);
  const [listenStand, setzeListenStand] = React.useState(0);
  const [neuOffen, setzeNeuOffen] = React.useState(false);

  // Eingaben der fallosen Schnellberatung (nicht gespeichert, kein Fallbezug).
  const [eingabe, setzeEingabe] = React.useState({
    ...WIDGET_DEFAULTS,
    startMonth: aktuellerMonat()
  });
  const [selbstauskunft, setzeSelbstauskunft] = React.useState({});

  /*
   * Bedarf und Trefferliste der SCHNELLBERATUNG liegen hier und nicht im
   * Kundenwidget, seit die Selbstauskunft dieselben Angebote braucht (Martin
   * 06.08.2026). Zwei getrennte Rechnungen wären zwei Wahrheiten. In der Akte
   * übernimmt VorgangDetail dieselbe Rolle.
   */
  const bedarf = React.useMemo(
    () =>
      darlehensBedarf({
        massnahmenKosten: eingabe.massnahmenKosten,
        eigenleistung: eingabe.eigenleistung,
        foerderZuschuss: eingabe.foerderZuschuss
      }),
    [eingabe.massnahmenKosten, eingabe.eigenleistung, eingabe.foerderZuschuss]
  );

  const treffer = React.useMemo(
    () =>
      trefferliste(tarife, {
        ...eingabe,
        amount: bedarf.bedarf,
        massnahmenArten: Array.isArray(eingabe.massnahmenArten) ? eingabe.massnahmenArten : []
      }),
    [tarife, eingabe, bedarf.bedarf]
  );

  const schreibbar = quelle === 'datenbank';

  /* Deep-Link auswerten, sobald der Router bereit ist. */
  React.useEffect(() => {
    if (!router.isReady) return;
    if (modus === 'admin' || SCHNELL_MODI.includes(modus)) setzeReiter(modus);
  }, [router.isReady, modus]);

  /* Query → State (Deep-Link / Reload / Zurück-Taste). */
  React.useEffect(() => {
    if (!router.isReady) return;
    const q = router.query?.vorgang;
    setzeVorgangId(typeof q === 'string' && q ? q : null);
  }, [router.isReady, router.query?.vorgang]);

  /* Tarife laden. */
  const holeTarife = React.useCallback(async () => {
    const ergebnis = await ladeTarife();
    setzeTarife(ergebnis.tarife);
    setzeQuelle(ergebnis.quelle);
    setzeHinweis(ergebnis.hinweis || '');
    setzeLaedt(false);
  }, []);

  React.useEffect(() => {
    holeTarife();
  }, [holeTarife]);

  /*
   * Blanko-Katalog laden, sobald er gebraucht wird: im Schnellberatungs-Reiter
   * ODER in der Akte (deren Klassik-Ansicht hat den Blanko-Reiter). Vor dem
   * Umbau hing das allein am Modulreiter — in der Akte wäre die Liste leer
   * geblieben.
   */
  const blankoGebraucht = reiter === 'blanko' || Boolean(vorgangId);
  React.useEffect(() => {
    if (!blankoGebraucht || blankoProdukte.length) return undefined;
    let aktiv = true;
    ladeBlankoProdukte().then((e) => {
      if (aktiv) setzeBlankoProdukte(e.produkte);
    });

    return () => {
      aktiv = false;
    };
  }, [blankoGebraucht, blankoProdukte.length]);

  const zeigeMeldung = React.useCallback((text, art = 'success') => {
    setzeMeldung({ text, art });
  }, []);

  /* — Navigation Fallliste ↔ Akte — */

  const oeffneVorgang = React.useCallback(
    (id) => {
      setzeVorgangId(id);
      setzeNeuOffen(false);
      if (router?.isReady) {
        router.push(
          { pathname: router.pathname, query: { ...router.query, vorgang: id } },
          undefined,
          {
            shallow: true
          }
        );
      }
    },
    [router]
  );

  const zurueckZurListe = React.useCallback(() => {
    setzeVorgangId(null);
    setzeListenStand((n) => n + 1);
    if (router?.isReady) {
      const rest = { ...router.query };
      delete rest.vorgang;
      router.push({ pathname: router.pathname, query: rest }, undefined, { shallow: true });
    }
  }, [router]);

  /* — Schreibvorgänge der Tarifpflege: State erst nach der Antwort nachziehen — */

  async function anlegen(tarif) {
    const ergebnis = await legeTarifAn(tarif);
    if (ergebnis.ok && ergebnis.tarif) setzeTarife((liste) => [...liste, ergebnis.tarif]);

    return ergebnis;
  }

  async function aktualisieren(id, tarif) {
    const ergebnis = await aktualisiereTarif(id, tarif);
    if (ergebnis.ok && ergebnis.tarif) {
      setzeTarife((liste) => liste.map((t) => (t.id === id ? ergebnis.tarif : t)));
    }

    return ergebnis;
  }

  async function loeschen(id) {
    const ergebnis = await loescheTarif(id);
    if (ergebnis.ok) setzeTarife((liste) => liste.filter((t) => t.id !== id));

    return ergebnis;
  }

  async function importieren(liste) {
    const ergebnis = await importiereTarife(liste, { ersetzen: true });
    if (ergebnis.ok) setzeTarife(ergebnis.tarife);

    return ergebnis;
  }

  /* — Blanko: Einreichungsweg (reiner UI-Zustand) — */
  const waehleWeg = React.useCallback(
    (anbieter, weg) => {
      const produkt = blankoProdukte.find((p) => p.anbieter === anbieter);
      if (!produkt) return;
      // LBS ist auf 'plattform' festgelegt; nicht verfügbare Wege sind gesperrt.
      if (produkt.auszahlung === 'nur_plattform_mit_rechnung') return;
      if (!(produkt.einreichungswege || []).includes(weg)) return;
      setzeWegWahl((w) => ({ ...w, [anbieter]: weg }));
    },
    [blankoProdukte]
  );

  const oeffneAnfrage = React.useCallback((produkt, weg) => {
    const lbs = produkt.auszahlung === 'nur_plattform_mit_rechnung';
    if (weg === 'handelsvertreter' && lbs) return; // LBS: HV nicht möglich
    setzeAnfrage({ produkt, weg });
  }, []);

  /**
   * Kundenpräsentation. `eingabe.amount` ist seit dem Zuschnitt nur ein
   * Startwert; der gültige Betrag ist der abgeleitete Bedarf. Aus der Akte
   * kommt die Eingabe bereits fertig, deshalb ist sie hier optional.
   */
  const praesentiere = React.useCallback(
    (angebote, eingabeVonAussen) => {
      if (!angebote?.length) return;
      const basis = eingabeVonAussen ?? { ...eingabe, amount: bedarf.bedarf };
      setzeNutzlast(praesentationsNutzlast(angebote, basis));
    },
    [eingabe, bedarf.bedarf]
  );

  /* — Reiterleiste — */
  // Die Schnellberatungs-Reiter erscheinen nur, wenn sie per Deep-Link
  // angesprungen wurden. Ohne diesen Wächter stünden Beratung und
  // Blankodarlehen wieder gleichberechtigt neben den Vorgängen — genau das,
  // was der Umbau abgeschafft hat.
  const schnellAktiv = SCHNELL_MODI.includes(modus);
  const reiterListe = [
    ...(adminErlaubt ? [{ key: 'admin', label: '⚙️ Tarifpflege (Admin)' }] : []),
    { key: 'vorgaenge', label: '📁 Vorgänge' },
    ...(schnellAktiv
      ? [
          { key: 'widget', label: '🎯 Schnellberatung' },
          { key: 'blanko', label: '🏦 Blankodarlehen' },
          { key: 'selbstauskunft', label: '📋 Selbstauskunft' }
        ]
      : [])
  ];

  /* — Akte: rendert ohne Reiterleiste, sie bringt ihre eigene Aktenleiste mit — */
  if (vorgangId) {
    return (
      <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>
        <VorgangDetail
          id={vorgangId}
          onZurueck={zurueckZurListe}
          tarife={tarife}
          blankoProdukte={blankoProdukte}
          wegWahl={wegWahl}
          onWeg={waehleWeg}
          onAnfrage={oeffneAnfrage}
          onPraesentieren={praesentiere}
          onMeldung={zeigeMeldung}
        />

        <BlankoAnfrageDialog
          anfrage={anfrage}
          onSchliessen={() => setzeAnfrage(null)}
          onMeldung={zeigeMeldung}
        />
        <PraesentationsDialog nutzlast={nutzlast} onSchliessen={() => setzeNutzlast(null)} />

        <Snackbar
          open={Boolean(meldung)}
          autoHideDuration={3000}
          onClose={() => setzeMeldung(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
          <Alert
            severity={meldung?.art === 'error' ? 'error' : 'success'}
            onClose={() => setzeMeldung(null)}
            sx={{ fontSize: '.85rem' }}>
            {meldung?.text}
          </Alert>
        </Snackbar>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>
      <Hero />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ borderBottom: `1px solid ${FARBEN.rahmen}`, mb: 2 }}>
        <Tabs
          value={reiter}
          onChange={(_, wert) => setzeReiter(wert)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ minHeight: 44, '& .MuiTab-root': { minHeight: 44, textTransform: 'none' } }}>
          {reiterListe.map((r) => (
            <Tab key={r.key} value={r.key} label={r.label} />
          ))}
        </Tabs>
        <Stack direction="row" alignItems="center" gap={0.75} sx={{ px: 1.5, flexShrink: 0 }}>
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', background: '#4caf50' }} />
          <Typography sx={{ fontSize: '.75rem', color: FARBEN.gedaempft }}>
            {TEXTE.engineStatus}
          </Typography>
        </Stack>
      </Stack>

      {hinweis && (
        <Alert severity="info" sx={{ mb: 2, fontSize: '.82rem' }}>
          {hinweis}
        </Alert>
      )}

      {/* Ehrlicher Hinweis: die Schnellberatung speichert nichts. */}
      {SCHNELL_MODI.includes(reiter) && (
        <Alert severity="info" sx={{ mb: 2, fontSize: '.82rem' }}>
          Schnellberatung ohne Vorgang — Eingaben werden nicht gespeichert. Dieselbe Rechnung mit
          Selbstauskunft, Objektdaten und gemerkten Angeboten steht in der Vorgangsakte unter
          „Vorgänge“.
        </Alert>
      )}

      {laedt ? (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress size={28} />
          <Typography sx={{ mt: 1.5, fontSize: '.85rem', color: FARBEN.gedaempft }}>
            {TEXTE.ergebnisLaedt}
          </Typography>
        </Stack>
      ) : (
        <>
          {reiter === 'vorgaenge' && (
            <VorgangsListe
              modul="mod"
              titel="EasyMod"
              // Kein zweites Biberband: der Hero oben trägt bereits den
              // ModulKopf samt Scope-Zeile. Zähler, Umschalter, Suche und
              // „+ Neu" stehen stattdessen in der schlanken Leiste.
              mitKopf={false}
              aktualisierung={listenStand}
              onNeu={() => setzeNeuOffen(true)}
              onOeffnen={oeffneVorgang}
            />
          )}
          {reiter === 'widget' && (
            <KundenWidget
              tarife={tarife}
              eingabe={eingabe}
              onEingabe={setzeEingabe}
              bedarf={bedarf}
              treffer={treffer}
              onPraesentieren={praesentiere}
            />
          )}
          {reiter === 'blanko' && (
            <BlankoPane
              produkte={blankoProdukte}
              wegWahl={wegWahl}
              onWeg={waehleWeg}
              onAnfrage={oeffneAnfrage}
            />
          )}
          {reiter === 'selbstauskunft' && (
            <SelbstauskunftPane
              daten={selbstauskunft}
              onAendern={setzeSelbstauskunft}
              angebote={treffer}
            />
          )}
          {reiter === 'admin' && adminErlaubt && (
            <TarifPflege
              tarife={tarife}
              schreibbar={schreibbar}
              onAnlegen={anlegen}
              onAktualisieren={aktualisieren}
              onLoeschen={loeschen}
              onImportieren={importieren}
              onMeldung={zeigeMeldung}
            />
          )}
        </>
      )}

      <NeuVorgangModal
        offen={neuOffen}
        onClose={() => setzeNeuOffen(false)}
        onGeoeffnet={oeffneVorgang}
      />

      <BlankoAnfrageDialog
        anfrage={anfrage}
        onSchliessen={() => setzeAnfrage(null)}
        onMeldung={zeigeMeldung}
      />
      <PraesentationsDialog nutzlast={nutzlast} onSchliessen={() => setzeNutzlast(null)} />

      <Snackbar
        open={Boolean(meldung)}
        autoHideDuration={3000}
        onClose={() => setzeMeldung(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert
          severity={meldung?.art === 'error' ? 'error' : 'success'}
          onClose={() => setzeMeldung(null)}
          sx={{ fontSize: '.85rem' }}>
          {meldung?.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
