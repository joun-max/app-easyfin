// ─────────────────────────────────────────────────────────────────────────────
// Bibi AI — Einstiegspunkt des nativen Moduls in der EasyFin-Suite (kein
// iframe). Diese Datei ist reine Integration: sie hängt die drei fertig
// gebauten Bereiche in einen gemeinsamen Reiterstreifen und hält den wenigen
// Zustand, den sich die Bereiche teilen.
//
//   Anbieter-Kartei → ./banken/BankenBereich.jsx  (Produktanbieter-Kartei,
//                    Galerie, Master-Tabelle, Pipeline)
//   Analysen       → ./analysen/AnalysenBereich.jsx (Suite-Ebene: Regulierung
//                    und Spezialfinanzierungen; die drei Bank-Reiter der Akte
//                    liegen bereits im Tab-Streifen der Kartei)
//   Bibi-Chat      → ./avatar/AvatarBereich.jsx   (sprechendes Maskottchen +
//                    KI-Chat auf dem Bibi-Wissen)
//   Feed           → ./feed/FeedBereich.jsx      (was Bibi zuletzt gelernt und
//                    gefunden hat; im Kopf die Wächter-Zentrale mit den drei
//                    Lauf-Schaltern — bisher hatte der Konditionslauf GAR KEINE
//                    Oberfläche und war nur per localStorage einschaltbar)
//
// Der Feed hängt bewusst als LETZTER Reiter und ist NICHT die Voreinstellung:
// Einstieg bleibt die Anbieter-Kartei, damit sich das gewohnte Verhalten des
// Moduls nicht ändert.
//
// Mount-Verhalten: ein Bereich wird beim ersten Besuch montiert und danach nur
// noch aus- und eingeblendet (display none/block). So gehen Filter, Auswahl
// und der Chatverlauf beim Reiterwechsel nicht verloren — der Verlauf des
// Avatars lebt bewusst nur im State (siehe AvatarBereich), ein Unmount würde
// ihn löschen. Gleichzeitig lädt die Bankenliste nicht schon beim Öffnen des
// Chats und das Mikrofon wird nicht angefasst, solange niemand den Chat öffnet.
//
// Jeder Reiter läuft in einer eigenen ErrorBoundary (@/services/ErrorBoundary),
// damit ein Fehler in einem Bereich die anderen beiden nicht mitreißt.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { useRouter } from 'next/router';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import ModulKopf from '../gemeinsam/ModulKopf';

import ErrorBoundary from '@/services/ErrorBoundary';

import AnalysenBereich from './analysen/AnalysenBereich';
import AvatarBereich from './avatar/AvatarBereich';
import BankenBereich from './banken/BankenBereich';
import { bankenLaden } from './banken/datenquelle';
import BiberNameDialog from './biberName/BiberNameDialog';
import useBiberName from './biberName/useBiberName';
import EreignisBereich from './ereignisse/EreignisBereich';
import FeedBereich from './feed/FeedBereich';
import AnbindungenBereich from './anbindungen/AnbindungenBereich';
import GewerbeBereich from './gewerbe/GewerbeBereich';
import KriterienAnfrageBereich from './kriterienanfrage/KriterienAnfrageBereich';
import UnternehmenBereich from './unternehmen/UnternehmenBereich';
import WissenBereich from './wissen/WissenBereich';

/** Hausfarben der Suite (identisch zu banken/konstanten.js · FARBEN). */
const FARBE = {
  primaer: '#0177b3',
  dunkel: '#016192',
  rahmen: '#e1e5ea',
  textLeise: '#5a6a7a'
};

/**
 * Kopfzeile — Untertitel wörtlich aus der Modul-Registry. Der Titel ist seit
 * dem Wunschnamen-Feature dynamisch: `${name} AI` aus useBiberName()
 * (Standard 'Bibi AI'); daneben öffnet ein Stift den Namens-Dialog.
 */
const MODUL_UNTERTITEL = 'EasyWissen inkl. Direktanbindungen';

/**
 * Reiter des Moduls in fester Reihenfolge. Das Chat-Label trägt den
 * Wunschnamen und wird deshalb erst im Render gebaut (`${name}-Chat`);
 * die `key`s bleiben Code-Bezeichner und damit unverändert.
 */
const BEREICHE = [
  // Der Reiter heißt „Anbieter-Kartei", weil neben Banken auch Versicherer,
  // Energie- und Bausparanbieter darin liegen (Martin, 30.07.2026). Der KEY
  // bleibt 'banken' — er steckt in Deep-Links (/pro/bibi?bank=…) und Zuständen.
  { key: 'banken', label: 'Anbieter-Kartei', icon: 'tabler:building-bank' },
  // easyRegister-Bestand: Wissensdatenbank der Unternehmen mit grafischem
  // Firmenprofil (openregister-Vorbild) — Auftrag Martin 03.08.2026.
  { key: 'unternehmen', label: 'Unternehmen', icon: 'tabler:building-skyscraper' },
  // Die Wissensdatenbank war der erste Reiter des alten bibi-modul.html. Der
  // Bestand (4.560 Einträge) zog beim Umbau mit um, die Oberfläche nicht —
  // nachgezogen am 18.08.2026 (Martin: „in bibi fehlen noch einige module
  // die in easyhypo enthalten waren").
  { key: 'wissen', label: 'Wissen', icon: 'tabler:book' },
  // Gewerbefinanzierung: 364 Häuser mit Sparten und Vertriebsweg. Im alten
  // bibi-modul.html hing die Tiefe an einem localStorage-Katalog; neu gebaut
  // am 18.08.2026 auf daten/gewerbefinanzierer-katalog.json.
  { key: 'gewerbe', label: 'Gewerbe', icon: 'tabler:building-warehouse' },
  // Direktanbindungen Versicherer + Strom/Gas samt Schnittstellen-Matrix —
  // Port der easyhypo-Seite /direktanbindungen am 25.08.2026 (Gap-Liste #3–6).
  // Der Untertitel des Moduls („inkl. Direktanbindungen") versprach den
  // Bereich schon vor dem Port.
  { key: 'anbindungen', label: 'Anbindungen', icon: 'tabler:plug-connected' },
  { key: 'analysen', label: 'Analysen', icon: 'tabler:chart-histogram' },
  // Banken um ihre Kriterienkataloge bitten, mit Nachfassen — halbautomatisch
  // über das eigene Postfach (Martin 01.10.2026).
  { key: 'anfrage', label: 'Kriterien-Anfrage', icon: 'tabler:mail-forward' },
  { key: 'chat', label: 'Bibi-Chat', icon: 'tabler:message-chatbot' },
  { key: 'feed', label: 'Feed', icon: 'tabler:radar' },
  // Änderungsprotokoll der Kartei. Im alten bibi-modul.html lag es nur im
  // localStorage des jeweiligen Rechners; serverseitig neu gebaut am
  // 18.08.2026 (siehe server/modelle/BibiEreignis.js).
  { key: 'ereignisse', label: 'Ereignisse', icon: 'tabler:clock-hour-4' }
];

/** Ersatzanzeige, falls ein Bereich (noch) nicht ausgeliefert wird. */
function Platzhalter({ label }) {
  return (
    <Box
      sx={{
        border: `0.5px dashed ${FARBE.rahmen}`,
        borderRadius: 1.5,
        p: 4,
        textAlign: 'center',
        color: FARBE.textLeise
      }}
    >
      <Icon icon="tabler:tool" width={26} />
      <Typography sx={{ mt: 1, fontSize: 14, fontWeight: 600 }}>
        {label} ist noch nicht verfügbar
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: 14 }}>
        Der Bereich wird gerade gebaut und erscheint hier, sobald er ausgeliefert ist.
      </Typography>
    </Box>
  );
}

/** Ein Reiterinhalt: bleibt nach dem ersten Besuch montiert, nur versteckt. */
function BereichsPanel({ aktiv, montiert, label, children }) {
  if (!montiert) return null;
  return (
    <Box
      role="tabpanel"
      hidden={!aktiv}
      sx={{ display: aktiv ? 'flex' : 'none', flexDirection: 'column', flex: 1, minHeight: 0 }}
    >
      <ErrorBoundary key={label}>{children}</ErrorBoundary>
    </Box>
  );
}

export default function BibiModul() {
  const router = useRouter();
  const [reiter, setReiter] = React.useState('banken');

  // Wunschname des Vermittlers (Standard 'Bibi') + „Name ändern"-Dialog.
  const { name: biberName } = useBiberName();
  const [nameDialogOffen, setNameDialogOffen] = React.useState(false);

  // Bereits besuchte Reiter bleiben montiert (siehe Kopfkommentar).
  const [besucht, setBesucht] = React.useState({ banken: true });

  // Ansicht der Kartei (Produktanbieter · Galerie · Master-Tabelle · Pipeline)
  // liegt hier, weil der Sprung aus den Spezialfinanzierungen sie umstellt.
  const [bankenAnsicht, setBankenAnsicht] = React.useState('kartei');

  // Bank-Vorauswahl der Kartei: kommt aus der globalen Suche
  // (/pro/bibi?bank=<id>) oder dem Sprung aus den Spezialfinanzierungen.
  const [bankVorauswahl, setBankVorauswahl] = React.useState('');

  React.useEffect(() => {
    const ziel = router?.query?.bank;
    if (typeof ziel === 'string' && ziel) {
      setBankVorauswahl(ziel);
      setBankenAnsicht('kartei');
      setReiter('banken');
    }
  }, [router?.query?.bank]);

  // Bankbestand für die Bank-Chips der Spezialfinanzierungen. Wird erst beim
  // ersten Öffnen des Analysen-Reiters geholt — die Kartei lädt ihre eigene
  // Liste selbst, ein gemeinsamer Speicher würde ihre Aktualisierungen (Anlegen,
  // Speichern) umgehen.
  const [analysenBanken, setAnalysenBanken] = React.useState([]);
  const bankenGeholt = React.useRef(false);

  const reiterWechseln = React.useCallback((_e, neu) => {
    setReiter(neu);
    setBesucht((b) => (b[neu] ? b : { ...b, [neu]: true }));
  }, []);

  React.useEffect(() => {
    if (reiter !== 'analysen' || bankenGeholt.current) return;
    bankenGeholt.current = true;
    bankenLaden()
      .then((d) => setAnalysenBanken(d?.banken || []))
      .catch(() => {
        // Ohne Bestand bleiben die Bank-Chips unverlinkt — der Katalog der
        // Spezialfinanzierungen ist statisch und funktioniert weiterhin.
        setAnalysenBanken([]);
      });
  }, [reiter]);

  /**
   * Sprung aus den Spezialfinanzierungen in die Anbieter-Akte: schaltet auf
   * die Kartei um und öffnet die Bank direkt (Vorauswahl-Prop des
   * BankenBereichs — gleicher Weg wie der Suchtreffer /pro/bibi?bank=<id>).
   */
  const bankOeffnen = React.useCallback(
    (bankId) => {
      if (bankId) setBankVorauswahl(String(bankId));
      setBankenAnsicht('kartei');
      reiterWechseln(null, 'banken');
    },
    [reiterWechseln]
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* ── Kopf: gemeinsamer ModulKopf der Suite ───────────────────────────*/}
      <ModulKopf
        modul={`bibi-${(biberName || 'bibi').toLowerCase()}`}
        icon="tabler:brain"
        titel={`${biberName} AI`}
        untertitel={MODUL_UNTERTITEL}
        aktionen={
          <IconButton
            size="small"
            onClick={() => setNameDialogOffen(true)}
            title="Name ändern"
            aria-label="Name ändern"
          >
            <Icon icon="tabler:pencil" width={16} />
          </IconButton>
        }
      />

      {/* „Name ändern" — derselbe Dialog wie beim Erst-Login, hier gesteuert:
          Schließen ohne Speichern ändert nichts. */}
      <BiberNameDialog offen={nameDialogOffen} onZu={() => setNameDialogOffen(false)} />

      {/* ── Bereichsreiter ──────────────────────────────────────────────────*/}
      <Tabs
        value={reiter}
        onChange={reiterWechseln}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          mb: 2,
          minHeight: 0,
          '& .MuiTabs-indicator': { display: 'none' },
          '& .MuiTab-root': {
            textTransform: 'none',
            minHeight: 0,
            borderRadius: '999px',
            border: 1,
            borderColor: 'divider',
            px: 2,
            py: 1,
            mr: 0.75,
            fontSize: 14,
            gap: 0.75
          },
          '& .Mui-selected': {
            bgcolor: FARBE.primaer,
            borderColor: FARBE.primaer,
            color: '#fff !important',
            fontWeight: 600
          }
        }}
      >
        {BEREICHE.map((b) => (
          <Tab
            key={b.key}
            value={b.key}
            label={b.key === 'chat' ? `${biberName}-Chat` : b.label}
            icon={<Icon icon={b.icon} width={17} />}
            iconPosition="start"
          />
        ))}
      </Tabs>

      {/* ── Anbieter-Kartei ─────────────────────────────────────────────────*/}
      <BereichsPanel aktiv={reiter === 'banken'} montiert={besucht.banken} label="Anbieter-Kartei">
        {typeof BankenBereich === 'function' ? (
          /*
            vorauswahlId war bisher NICHT durchgereicht: `bankVorauswahl` wurde aus
            /pro/bibi?bank=<id> und aus dem Sprung der Spezialfinanzierungen gesetzt,
            aber nie an den BankenBereich gegeben (dessen Prop heißt `vorauswahlId`).
            Der Deep-Link schaltete deshalb nur den Reiter um, ohne die Bank zu öffnen —
            entgegen dem Kopfkommentar dieser Datei. Ergänzt am 30.07.2026.
          */
          <BankenBereich
            ansicht={bankenAnsicht}
            onAnsicht={setBankenAnsicht}
            vorauswahlId={bankVorauswahl}
          />
        ) : (
          <Platzhalter label="Die Anbieter-Kartei" />
        )}
      </BereichsPanel>

      {/* ── Unternehmen (easyRegister-Bestand) ──────────────────────────────*/}
      <BereichsPanel
        aktiv={reiter === 'unternehmen'}
        montiert={besucht.unternehmen}
        label="Unternehmen"
      >
        {typeof UnternehmenBereich === 'function' ? (
          <UnternehmenBereich />
        ) : (
          <Platzhalter label="Der Bereich Unternehmen" />
        )}
      </BereichsPanel>

      {/* ── Wissensdatenbank ────────────────────────────────────────────────*/}
      <BereichsPanel aktiv={reiter === 'wissen'} montiert={besucht.wissen} label="Wissen">
        {typeof WissenBereich === 'function' ? (
          <WissenBereich />
        ) : (
          <Platzhalter label="Die Wissensdatenbank" />
        )}
      </BereichsPanel>

      {/* ── Gewerbefinanzierung ─────────────────────────────────────────────*/}
      <BereichsPanel aktiv={reiter === 'gewerbe'} montiert={besucht.gewerbe} label="Gewerbe">
        {typeof GewerbeBereich === 'function' ? (
          <GewerbeBereich />
        ) : (
          <Platzhalter label="Die Gewerbefinanzierung" />
        )}
      </BereichsPanel>

      {/* ── Kriterien-Anfrage an Banken ─────────────────────────────────────*/}
      <BereichsPanel
        aktiv={reiter === 'anfrage'}
        montiert={besucht.anfrage}
        label="Kriterien-Anfrage"
      >
        <KriterienAnfrageBereich />
      </BereichsPanel>

      {/* ── Anbindungen (Versicherer · Strom & Gas · Matrix) ────────────────*/}
      <BereichsPanel
        aktiv={reiter === 'anbindungen'}
        montiert={besucht.anbindungen}
        label="Anbindungen"
      >
        {typeof AnbindungenBereich === 'function' ? (
          <AnbindungenBereich />
        ) : (
          <Platzhalter label="Der Bereich Anbindungen" />
        )}
      </BereichsPanel>

      {/* ── Analysen (Suite-Ebene) ──────────────────────────────────────────*/}
      <BereichsPanel aktiv={reiter === 'analysen'} montiert={besucht.analysen} label="Analysen">
        {typeof AnalysenBereich === 'function' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 520 }}>
            <AnalysenBereich banken={analysenBanken} onOpenBank={bankOeffnen} />
          </Box>
        ) : (
          <Platzhalter label="Der Bereich Analysen" />
        )}
      </BereichsPanel>

      {/* ── Bibi-Chat ───────────────────────────────────────────────────────*/}
      <BereichsPanel aktiv={reiter === 'chat'} montiert={besucht.chat} label="Bibi-Chat">
        {typeof AvatarBereich === 'function' ? (
          <AvatarBereich />
        ) : (
          <Platzhalter label={`Der ${biberName}-Chat`} />
        )}
      </BereichsPanel>

      {/* ── Feed + Wächter-Zentrale ─────────────────────────────────────────*/}
      <BereichsPanel aktiv={reiter === 'feed'} montiert={besucht.feed} label="Feed">
        {typeof FeedBereich === 'function' ? (
          <FeedBereich />
        ) : (
          <Platzhalter label={`Der ${biberName}-Feed`} />
        )}
      </BereichsPanel>

      {/* ── Ereignisse (Änderungsprotokoll) ─────────────────────────────────*/}
      <BereichsPanel
        aktiv={reiter === 'ereignisse'}
        montiert={besucht.ereignisse}
        label="Ereignisse"
      >
        {typeof EreignisBereich === 'function' ? (
          <EreignisBereich />
        ) : (
          <Platzhalter label="Das Änderungsprotokoll" />
        )}
      </BereichsPanel>
    </Box>
  );
}
