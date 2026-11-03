// ─────────────────────────────────────────────────────────────────────────────
// Pro-Angebote — überarbeitete Angebotssynchronisation (NUR Pro-Akte).
//
// Ersetzt in der Pro-Akte NUR die Angebotstabelle des Klassik-Dialogs
// (ApplicationOffers.jsx bleibt für Nicht-Pro unangetastet):
//   · die Angebote kommen SYNCHRON aus Klassik (Prop `angebote`) — Poolauswahl
//     und „Aktualisieren" liegen in ApplicationOffers, hier gibt es KEINEN
//     zweiten Angebotsabgleich (Martin 07.08.2026: „angebote in pro bitte immer
//     syncron aus klassik ableiten"),
//   · alle Spalten sortierbar (Produktanbieter, Soll/Effektiv, Rate,
//     Beleihungs-Auslauf, Summe, Annahmefrist, Weg),
//   · Schalter „Direkteinreichung ohne EP2" (wie Beratungsansicht) blendet je
//     regionalem Angebot den Mail-Einreichungsweg ein + EasyFin-Direktangebote
//     (Blanko optional, Sparkasse Vorderpfalz bei gewerblich),
//   · Produktanbieter-Logos mit Fallback (EP2-Logo → /api/bibi/banken/logo → Initialen),
//   · Optik im EasyFin-Design (01.10.2026: Primärblau, 14 px, ruhige Leiste
//     statt dunklem Band mit Orange; Palette KH24 hier auf FARBE.primaer).
//
// Mail-Einreichung: NUR Entwurf (mailto + Zwischenablage) — kein Autoversand,
// Wortlaut unter jur. Freigabevorbehalt.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import { Icon } from '@iconify/react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  IconButton
} from '@mui/material';

import {
  deleteSavedOffer,
  getBibiKontakteApi,
  saveOffer,
  savedOffer
} from '@/services/api/private';
import { useAuth } from '@/hooks/useAuth';
// Dasselbe Detailmodal, das auch das Abschlusspanel bedient (sechs Reiter).
// Es bleibt unverändert — die Pro-Zeile wird über zeileAlsAngebot() in seine
// Angebotsform gebracht.
import AngebotDetailModal from '@/pro/nativ/module/dokumente-abschluss/AngebotDetailModal';
import ProduktOptionenBlock from './ProduktOptionenBlock';

import {
  KH24 as KH24_BASIS,
  SPALTEN,
  angebotsBausteine,
  angebotsVersandMail,
  antragsSignale,
  antragsUebersicht,
  deDatum,
  einreichungsMail,
  flacheAngebote,
  gegenzeichnung,
  mischeApiAntraege,
  gelernteKontakteAusWissen,
  gesamtListe,
  logoUrl,
  sortiereAngebote,
  zeileAlsAngebot,
  zeilenFlagge,
  zinsBindungText
} from './angeboteLogik';
// Die Blankozeilen rechnen aus den EasyMod-Tarifen des Mandanten (Martin
// 06.08.2026: „nicht verlinken auf den Blankorechner"). Derselbe Datenzugang,
// den auch das EasyMod-Modul benutzt — keine zweite Route.
import { ladeTarife } from '@/moduleNativ/easymod/datenquelle';
// „Unterschrift auf der Selbstauskunft per SMS einholen" (Martin 19.08.2026):
// dieselbe Signaturstrecke wie im Abschlusspanel (SCHUFA), hier mit
// Selbstauskunft und SMS vorgewählt.
import SignaturModal from '@/pro/nativ/module/dokumente-abschluss/SignaturModal';
import { FARBE } from '@/pro/nativ/module/bilanz-vollausbau/bilanzKonstanten';

// EasyFin-Design (Martin 01.10.2026: „die grafische anpassung an das easyfin
// design für die angebote ist noch nicht vorgenommen"; Vorgabe
// docs/specs/easyfin-design-durchgang.md): Primärblau #0177b3 statt KH24-Blau,
// KEIN Orange mehr als Aktions-/Schalterfarbe — `sekundaer` zeigt deshalb
// ebenfalls auf das Primärblau. Die Palette in angeboteLogik bleibt unberührt.
const KH24 = { ...KH24_BASIS, primaer: FARBE.primaer, sekundaer: FARBE.primaer };

// Zahlenspalten rechtsbündig (Kopf und Zellen), Ziffern gleicher Breite.
const ZAHL_SPALTEN = new Set([
  'sollZins',
  'rateMonatlich',
  'beleihungsAuslauf',
  'darlehensSumme',
  'zinsBindung',
  'provision'
]);
const ZAHL_SX = { textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' };

// MUI Switch in Primärblau (Daumen + Spur) — keine orangefarbenen Schalter.
const SCHALTER_SX = {
  '& .MuiSwitch-switchBase.Mui-checked': { color: FARBE.primaer },
  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
    bgcolor: FARBE.primaer,
    opacity: 0.5
  }
};

/** Bearer des eingeloggten Suite-Nutzers (Muster: MeilensteinBand.suiteToken). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

/**
 * Kopfzeilen für die /api/pro/angebote/*-Routen. Ohne den Bearer antworten sie
 * 401 „Kein Bearer-Token übergeben" — der Cookie allein reicht nicht, die
 * EasyFin-API prüft beides (suiteAuth.server.js).
 */
function apiKopf(mitJson = false) {
  const token = suiteToken();

  return {
    Accept: 'application/json',
    ...(mitJson ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

/**
 * Geschützte Datei (Entwurf .eml / Vorschau-PDF) mit Bearer laden und öffnen.
 * Ein plain <a href> schickt keinen Authorization-Header — die Entwurfsroute
 * würde 401 antworten. Deshalb fetch → Blob → Objekt-URL
 * (Muster: pruefungen/SparkassenSelbstauskunft.speichere).
 */
async function geschuetztOeffnen(url, { dateiname = '', imTab = false } = {}) {
  const antwort = await fetch(url, { headers: apiKopf(), credentials: 'include' });
  if (!antwort.ok) {
    const inhalt = await antwort.json().catch(() => null);
    throw new Error(inhalt?.error || `HTTP ${antwort.status}`);
  }
  const kopf = antwort.headers.get('Content-Disposition') || '';
  const name = /filename="([^"]+)"/.exec(kopf)?.[1] || dateiname;
  const blob = await antwort.blob();
  const objektUrl = URL.createObjectURL(blob);
  if (imTab) {
    window.open(objektUrl, '_blank', 'noopener');
    // Der Tab hält den Blob selbst — die URL darf erst verzögert weg.
    setTimeout(() => URL.revokeObjectURL(objektUrl), 60000);
  } else {
    const a = document.createElement('a');
    a.href = objektUrl;
    a.download = name || 'Entwurf.eml';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objektUrl);
  }
}

const eur = (n) =>
  n === null || n === undefined || n === '' ? '—' : `${Number(n).toLocaleString('de-DE')} €`;
const pz = (n) =>
  n === null || n === undefined || n === '' ? '—' : `${Number(n).toLocaleString('de-DE')} %`;

/** Anbieter-Logo mit dreistufigem Fallback: EP2 → Bibi-Logo-Route → Initialen. */
function AnbieterLogo({ zeile }) {
  const [kaputt, setKaputt] = useState(false);
  const url = logoUrl(zeile);
  const name = zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? '?';

  if (!url || kaputt) {
    return (
      <Avatar sx={{ width: 30, height: 30, fontSize: 13.5, bgcolor: KH24.primaer }}>
        {name
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase()}
      </Avatar>
    );
  }

  return (
    <Avatar
      src={url}
      alt={name}
      variant="rounded"
      imgProps={{ onError: () => setKaputt(true) }}
      /* Logo-Platte: bewusst in beiden Modi weiss (dunkle Bankenlogos). */
      sx={{ width: 30, height: 30, bgcolor: '#fff', border: `1px solid ${KH24.rahmen}` }}
    />
  );
}

/** Grösse lesbar — der Berater sieht, wie schwer die Mail wird. */
const mb = (bytes) => {
  const n = Number(bytes) || 0;
  if (!n) return '';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;

  return `${(n / 1024 / 1024).toFixed(1)} MB`.replace('.', ',');
};

/**
 * Mail-Einreichungsdialog (Entwurf, kein Autoversand).
 *
 * Zwei Stufen, seit dem Auftrag vom 06.08.2026:
 *   1. Der schnelle Textentwurf wie bisher (einreichungsMail) — sofort da,
 *      ohne Serverrunde.
 *   2. „Vollständiges Paket erzeugen": erzeugt serverseitig Selbstauskunft,
 *      DVV/VVI und Darlehensangebot als PDF, sammelt die Bonitäts- und
 *      Objektunterlagen aus EasyDocs, legt einen Bank-EasyDocs-Link an und
 *      liefert den Entwurf als .eml MIT allen Anhängen zum Öffnen im
 *      Mailprogramm.
 *
 * Versendet wird in KEINER der beiden Stufen etwas.
 */
function EinreichungModal({ zeile, offen, onSchliessen, caseId, fallNummer, vermittler }) {
  const kontakte = zeile?.einreichKontakte?.kontakte ?? [];
  const [kontaktIdx, setKontaktIdx] = useState(0);
  const [kopiert, setKopiert] = useState(false);
  const [paket, setPaket] = useState(null);
  const [paketLaeuft, setPaketLaeuft] = useState(false);
  const [paketFehler, setPaketFehler] = useState('');
  const [linkKopiert, setLinkKopiert] = useState(false);

  useEffect(() => {
    setKontaktIdx(0);
    setKopiert(false);
    setPaket(null);
    setPaketFehler('');
    setLinkKopiert(false);
  }, [zeile]);

  // Das Paket gehört zu EINEM Empfänger (der Portal-Link steht im Text) —
  // wechselt der Ansprechpartner, ist der erzeugte Entwurf nicht mehr der
  // richtige und wird verworfen.
  useEffect(() => {
    setPaket(null);
  }, [kontaktIdx]);

  const kontakt = kontakte[kontaktIdx];

  const paketErzeugen = async () => {
    setPaketLaeuft(true);
    setPaketFehler('');
    try {
      const antwort = await fetch('/api/pro/angebote/einreichung', {
        method: 'POST',
        headers: apiKopf(true),
        credentials: 'include',
        body: JSON.stringify({
          caseId,
          zeile,
          kontakt: { name: kontakt?.name ?? '', email: kontakt?.email ?? '' },
          fallNummer,
          vermittler
        })
      });
      const inhalt = await antwort.json().catch(() => null);
      if (!antwort.ok) {
        setPaketFehler(inhalt?.error || 'Das Einreichungspaket konnte nicht erzeugt werden.');
      } else {
        setPaket(inhalt?.data ?? null);
      }
    } catch {
      setPaketFehler('Das Einreichungspaket konnte nicht erzeugt werden.');
    } finally {
      setPaketLaeuft(false);
    }
  };

  if (!zeile) return null;

  // Solange kein Paket erzeugt ist, gilt der schnelle Textentwurf.
  const einfach = einreichungsMail({ zeile, kontakt, fallNummer, vermittler });
  const mail = paket
    ? { an: paket.an || einfach.an, betreff: paket.betreff, text: paket.text }
    : einfach;

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontSize: 16, fontWeight: 800, color: KH24.dunkel }}>
        {`Direkteinreichung über Handelsvertreter — ${zeile?.produktAnbieter?.name ?? ''}`}
      </DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2, fontSize: 14 }}>
          Es wird NICHTS automatisch versendet — der Entwurf öffnet Ihr Mailprogramm bzw. lässt sich
          kopieren. Wortlaut unter juristischem Freigabevorbehalt.
        </Alert>

        {kontakte.length ? (
          <>
            <Typography fontSize={13.5} fontWeight={700} mb={0.5}>
              Ansprechpartner (Sachbearbeiter/Handelsvertreter)
            </Typography>
            <Select
              size="small"
              fullWidth
              value={kontaktIdx}
              onChange={(e) => setKontaktIdx(Number(e.target.value))}
              sx={{ mb: 2 }}
            >
              {kontakte.map((k, i) => (
                <MenuItem key={k.email || i} value={i}>
                  {`${k.name} — ${k.email}`}
                  {k.gelernt && (
                    <Chip
                      size="small"
                      label="aus Fall gelernt"
                      sx={{
                        ml: 1,
                        height: 17,
                        fontSize: 13.5,
                        color: '#1b5e20',
                        bgcolor: 'rgba(46,125,50,0.12)'
                      }}
                    />
                  )}
                </MenuItem>
              ))}
            </Select>
          </>
        ) : (
          <Alert severity="warning" sx={{ mb: 2, fontSize: 14 }}>
            Für dieses Institut ist noch kein Ansprechpartner hinterlegt — Kontakt über die
            Bibi-Anbieter-Kartei ergänzen.
          </Alert>
        )}

        {/* Stufe 2: vollständiges Paket mit Anlagen und Bank-EasyDocs-Link */}
        {!paket && (
          <Button
            fullWidth
            variant="contained"
            onClick={paketErzeugen}
            disabled={paketLaeuft || !caseId}
            startIcon={
              paketLaeuft ? (
                <CircularProgress size={15} sx={{ color: '#fff' }} />
              ) : (
                <Icon icon="tabler:package" width={16} />
              )
            }
            sx={{ textTransform: 'none', bgcolor: KH24.sekundaer, fontWeight: 700, mb: 2 }}
          >
            {paketLaeuft
              ? 'Selbstauskunft, VVI und Angebot werden erzeugt …'
              : 'Vollständiges Paket erzeugen (Anlagen + Bank-EasyDocs-Link)'}
          </Button>
        )}

        {paketFehler && (
          <Alert severity="error" sx={{ mb: 2, fontSize: 14 }} onClose={() => setPaketFehler('')}>
            {paketFehler}
          </Alert>
        )}

        <Box
          sx={{
            border: `1px solid ${KH24.rahmen}`,
            borderRadius: 1.5,
            p: 1.5,
            bgcolor: KH24.flaeche,
            whiteSpace: 'pre-wrap',
            fontSize: 14,
            mb: 2
          }}
        >
          <Typography fontSize={13.5} fontWeight={700} mb={0.5}>
            {`Betreff: ${mail.betreff}`}
          </Typography>
          {mail.text}
        </Box>

        {paket && (
          <Box sx={{ mb: 2 }}>
            <Typography fontSize={13.5} fontWeight={700} color={KH24.dunkel} mb={0.75}>
              {`Anlagen (${paket.anhaenge?.length ?? 0}${
                paket.anhangBytes ? ` · ${mb(paket.anhangBytes)}` : ''
              })`}
            </Typography>
            <Stack gap={0.4} mb={1.25}>
              {(paket.anhaenge ?? []).map((a) => (
                <Stack key={a.name} direction="row" alignItems="center" gap={1}>
                  <Icon icon="tabler:paperclip" width={13} color={KH24.primaer} />
                  <Typography fontSize={14} flex={1} noWrap>
                    {a.label || a.name}
                  </Typography>
                  <Typography fontSize={13.5} color="text.secondary">
                    {mb(a.groesse)}
                  </Typography>
                </Stack>
              ))}
            </Stack>

            {!!paket.nurPortal?.length && (
              <Alert severity="info" sx={{ mb: 1.25, fontSize: 14, py: 0.25 }}>
                {`${paket.nurPortal.length} Unterlage(n) sind für den Mailversand zu umfangreich und liegen nur im Bank-EasyDocs-Portal.`}
              </Alert>
            )}

            {paket.portal?.url && (
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
                sx={{ border: `1px solid ${KH24.rahmen}`, borderRadius: 1.5, px: 1.25, py: 0.75 }}
              >
                <Icon icon="tabler:link" width={15} color={KH24.primaer} />
                <Typography fontSize={14} flex={1} noWrap title={paket.portal.url}>
                  {paket.portal.url}
                </Typography>
                <Button
                  size="small"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(paket.portal.url);
                      setLinkKopiert(true);
                    } catch {
                      setLinkKopiert(false);
                    }
                  }}
                  startIcon={
                    <Icon icon={linkKopiert ? 'tabler:check' : 'tabler:copy'} width={13} />
                  }
                  sx={{ textTransform: 'none', fontSize: 14, color: KH24.dunkel, flexShrink: 0 }}
                >
                  {linkKopiert ? 'Kopiert' : 'Link'}
                </Button>
              </Stack>
            )}

            {(paket.hinweise ?? []).map((h) => (
              <Alert key={h} severity="warning" sx={{ mt: 1, fontSize: 14, py: 0.25 }}>
                {h}
              </Alert>
            ))}
          </Box>
        )}

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {paket?.entwurfUrl && (
            <Button
              variant="contained"
              onClick={() =>
                geschuetztOeffnen(paket.entwurfUrl, { dateiname: 'Einreichung.eml' }).catch((f) =>
                  setPaketFehler(`Entwurf nicht abrufbar: ${f.message}`)
                )
              }
              startIcon={<Icon icon="tabler:mail-down" width={16} />}
              sx={{ textTransform: 'none', bgcolor: KH24.primaer }}
            >
              Entwurf mit Anhängen öffnen (.eml)
            </Button>
          )}
          <Button
            variant={paket ? 'outlined' : 'contained'}
            disabled={!mail.an}
            href={`mailto:${mail.an}?subject=${encodeURIComponent(mail.betreff)}&body=${encodeURIComponent(mail.text)}`}
            startIcon={<Icon icon="tabler:mail" width={16} />}
            sx={
              paket
                ? { textTransform: 'none', color: KH24.dunkel, borderColor: KH24.rahmen }
                : { textTransform: 'none', bgcolor: KH24.primaer }
            }
          >
            {paket ? 'Nur Text (ohne Anhänge)' : 'Im Mailprogramm öffnen'}
          </Button>
          <Button
            variant="outlined"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${mail.betreff}\n\n${mail.text}`);
                setKopiert(true);
              } catch {
                setKopiert(false);
              }
            }}
            startIcon={<Icon icon={kopiert ? 'tabler:check' : 'tabler:copy'} width={16} />}
            sx={{ textTransform: 'none', color: KH24.dunkel, borderColor: KH24.rahmen }}
          >
            {kopiert ? 'Kopiert' : 'Entwurf kopieren'}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

/** Platzhalter der Anschreiben-Vorlagen füllen (Serverfassung: kundenPaket.vorlageText). */
function vorlageFuellen(text, anzahl) {
  const n = anzahl === 1 ? 'ein Finanzierungsangebot' : `${anzahl} Finanzierungsangebote`;

  return String(text ?? '')
    .replace(/\{n\}/g, n)
    .replace(/\{objekt\}/g, '');
}

/** Ein Abschnitt im Versanddialog — hält die drei Stufen optisch auseinander. */
function Abschnitt({ nummer, titel, zusatz, children }) {
  return (
    <Box sx={{ mb: 2.25 }}>
      <Stack direction="row" alignItems="center" gap={1} mb={0.75}>
        <Avatar sx={{ width: 18, height: 24, fontSize: 13.5, bgcolor: KH24.primaer }}>
          {nummer}
        </Avatar>
        <Typography fontSize={14} fontWeight={800} color={KH24.dunkel}>
          {titel}
        </Typography>
        {zusatz ? (
          <Typography fontSize={14} color="text.secondary">
            {zusatz}
          </Typography>
        ) : null}
      </Stack>
      {children}
    </Box>
  );
}

/**
 * Angebotspräsentation an den KUNDEN.
 *
 * Bewusst getrennt von EinreichungModal: dort ist der Empfänger die Bank bzw.
 * deren Handelsvertreter, hier der Antragsteller. Das Sicherheitsmuster ist
 * identisch — nur Entwurf (.eml/mailto/Zwischenablage), kein Autoversand.
 *
 * Drei Stufen (Auftrag Martin 13.08.2026, Go 18.08.2026):
 *   1. Anschreiben — Vorlage, freier Text oder KI-individualisiert
 *      (api/pro/angebote/anschreiben-ki),
 *   2. Anlagen ankreuzen — erzeugbare PDFs und die Unterlagen der Akte,
 *   3. Paket erzeugen: Angebotspräsentation als PDF im eigenen Design, Vorschau
 *      im Browser, Entwurf als .eml MIT Anhängen.
 *
 * Ohne Paket bleibt der schnelle mailto-Textentwurf wie bisher — der Dialog
 * funktioniert also auch ohne S3 und ohne KI-Schlüssel.
 *
 * `daten` sind die vollen Falldaten (applicantData) — sie speisen die
 * SMS-Signaturstrecke (Selbstauskunft unterschreiben lassen), die neben dem
 * Mailversand angeboten wird.
 */
function VersandModal({
  zeilen = [],
  offen,
  onSchliessen,
  kunde,
  fallNummer,
  vermittler,
  caseId,
  daten
}) {
  const [empfaenger, setEmpfaenger] = useState('');
  const [kopiert, setKopiert] = useState(false);
  // Unterschrift auf der Selbstauskunft per SMS/E-Mail — öffnet die
  // vorhandene Signaturstrecke mit Selbstauskunft + SMS vorgewählt.
  const [signaturOffen, setSignaturOffen] = useState(false);

  // Auswahlliste und Vorlagen kommen vom Server: kundenPaket.js hängt am
  // Dokumentenkatalog und hat nichts im Client-Bündel verloren.
  const [katalog, setKatalog] = useState(null);
  const [katalogFehler, setKatalogFehler] = useState('');

  const [vorlage, setVorlage] = useState('');
  const [anschreiben, setAnschreiben] = useState('');
  const [anschreibenQuelle, setAnschreibenQuelle] = useState('vorlage');
  const [stil, setStil] = useState('sachlich');
  const [kiLaeuft, setKiLaeuft] = useState(false);
  const [kiFehler, setKiFehler] = useState('');
  const [kiHinweise, setKiHinweise] = useState([]);

  const [erzeugte, setErzeugte] = useState(['praesentation']);
  const [dokumentIds, setDokumentIds] = useState([]);

  const [paket, setPaket] = useState(null);
  const [paketLaeuft, setPaketLaeuft] = useState(false);
  const [paketFehler, setPaketFehler] = useState('');

  // Direktversand (noreply@easyfin.io): zweistufig — erster Klick fragt nach,
  // zweiter sendet. `gesendet` sperrt den Knopf danach (Server lehnt Doppel-
  // versand ohnehin mit 409 ab).
  const [sendenNachfrage, setSendenNachfrage] = useState(false);
  const [sendenLaeuft, setSendenLaeuft] = useState(false);
  const [gesendet, setGesendet] = useState(null);

  // Für die automatische Erstellung (siehe Effekt weiter unten): ob sie in
  // dieser Öffnung schon lief, und ein Griff auf paketErzeugen(), das erst
  // hinter dem frühen Return definiert werden kann.
  const autoErledigt = useRef(false);
  const erzeugenRef = useRef(null);

  const anzahl = zeilen.length;

  useEffect(() => {
    if (!offen) return undefined;
    setEmpfaenger(kunde?.email ?? '');
    setKopiert(false);
    setPaket(null);
    setPaketFehler('');
    setKiFehler('');
    setKiHinweise([]);
    // Beim erneuten Öffnen soll wieder automatisch erzeugt werden.
    autoErledigt.current = false;

    let aktiv = true;
    setKatalogFehler('');
    fetch(`/api/pro/angebote/kundenversand?caseId=${encodeURIComponent(caseId ?? '')}`, {
      headers: apiKopf(),
      credentials: 'include'
    })
      .then((r) => r.json().catch(() => null))
      .then((inhalt) => {
        if (!aktiv) return;
        const daten = inhalt?.data;
        if (!daten) {
          setKatalogFehler(inhalt?.error || 'Die Unterlagen des Falls sind nicht abrufbar.');

          return;
        }
        setKatalog(daten);
        // Vorbelegung der Haken: die Präsentation immer, Unterlagen nur, wenn
        // die Serverregel sie als sinnvoll markiert (kundenPaket.KUNDEN_SPERRE).
        setErzeugte(
          (daten.erzeugbar ?? []).filter((e) => e.pflicht || e.standard).map((e) => e.key)
        );
        setDokumentIds((daten.unterlagen ?? []).filter((u) => u.standard).map((u) => u.id));
        const erste = (daten.vorlagen ?? [])[0];
        if (erste) {
          setVorlage(erste.key);
          setAnschreiben((vorher) => vorher || vorlageFuellen(erste.text, anzahl));
        }
      })
      .catch(() => {
        if (aktiv) setKatalogFehler('Die Unterlagen des Falls sind nicht abrufbar.');
      });

    return () => {
      aktiv = false;
    };
    // `anzahl` steht bewusst NICHT in den Abhängigkeiten: der Dialog ist modal,
    // die Auswahl kann sich bei geöffnetem Fenster nicht ändern. Ein erneuter
    // Lauf würde nur den Katalog ein zweites Mal holen und die Haken
    // zurücksetzen.
  }, [offen, kunde?.email, caseId]);

  // Das Paket gehört zu GENAU diesem Stand. Ändert sich Anschreiben, Auswahl
  // oder Empfänger, ist der erzeugte Entwurf nicht mehr der richtige.
  useEffect(() => {
    setPaket(null);
    setSendenNachfrage(false);
    setGesendet(null);
  }, [anschreiben, erzeugte, dokumentIds, empfaenger, anzahl]);

  /**
   * „die immer generiert wird" (Martin 18.08.2026): die Präsentation entsteht
   * EINMAL automatisch, sobald der Dialog seine Auswahlliste hat — ohne
   * Knopfdruck. Bearbeitet der Berater danach etwas, verwirft der Effekt
   * darüber das Paket und der Knopf „neu erzeugen" kommt zurück. Bewusst
   * nicht bei jeder Änderung neu: sonst liefe bei jedem Tastendruck im
   * Anschreiben ein PDF-Lauf.
   */
  useEffect(() => {
    if (!offen || !katalog || autoErledigt.current) return;
    autoErledigt.current = true;
    erzeugenRef.current?.();
  }, [offen, katalog]);

  if (!offen || !zeilen.length) return null;

  const vorlageWaehlen = (key) => {
    setVorlage(key);
    const gewaehlt = (katalog?.vorlagen ?? []).find((v) => v.key === key);
    if (gewaehlt) {
      setAnschreiben(vorlageFuellen(gewaehlt.text, anzahl));
      setAnschreibenQuelle('vorlage');
    }
  };

  const kiSchreiben = async () => {
    setKiLaeuft(true);
    setKiFehler('');
    setKiHinweise([]);
    try {
      const antwort = await fetch('/api/pro/angebote/anschreiben-ki', {
        method: 'POST',
        headers: apiKopf(true),
        credentials: 'include',
        body: JSON.stringify({ caseId, anzahl, stil })
      });
      const inhalt = await antwort.json().catch(() => null);
      if (!antwort.ok) {
        setKiFehler(inhalt?.error || 'Das Anschreiben konnte nicht erzeugt werden.');
      } else {
        setAnschreiben(inhalt?.data?.anschreiben ?? '');
        setAnschreibenQuelle('ki');
        setKiHinweise(inhalt?.data?.hinweise ?? []);
      }
    } catch {
      setKiFehler('Das Anschreiben konnte nicht erzeugt werden.');
    } finally {
      setKiLaeuft(false);
    }
  };

  const paketErzeugen = async () => {
    setPaketLaeuft(true);
    setPaketFehler('');
    try {
      const antwort = await fetch('/api/pro/angebote/kundenversand', {
        method: 'POST',
        headers: apiKopf(true),
        credentials: 'include',
        body: JSON.stringify({
          caseId,
          zeilen,
          anschreiben,
          anschreibenQuelle,
          empfaenger: { name: kunde?.name ?? '', email: empfaenger.trim() },
          erzeugte,
          dokumentIds,
          fallNummer,
          vermittler
        })
      });
      const inhalt = await antwort.json().catch(() => null);
      if (!antwort.ok) {
        setPaketFehler(inhalt?.error || 'Die Präsentation konnte nicht erzeugt werden.');
      } else {
        setPaket(inhalt?.data ?? null);
      }
    } catch {
      setPaketFehler('Die Präsentation konnte nicht erzeugt werden.');
    } finally {
      setPaketLaeuft(false);
    }
  };

  // Der Auto-Effekt oben steht VOR dieser Definition (Hooks dürfen nicht hinter
  // den frühen Return) — er ruft die Funktion deshalb über diese Ref.
  erzeugenRef.current = paketErzeugen;

  /** Direktversand über das System-Postfach — erst nach der Nachfrage. */
  const jetztSenden = async () => {
    if (!paket?.kundenAngebotId) return;
    setSendenLaeuft(true);
    setPaketFehler('');
    try {
      const antwort = await fetch('/api/pro/angebote/kundenversand-senden', {
        method: 'POST',
        headers: apiKopf(true),
        credentials: 'include',
        body: JSON.stringify({ id: paket.kundenAngebotId })
      });
      const inhalt = await antwort.json().catch(() => null);
      if (!antwort.ok) {
        setPaketFehler(inhalt?.error || 'Der Versand ist fehlgeschlagen.');
      } else {
        setGesendet(inhalt?.data ?? { gesendet: true });
      }
    } catch {
      setPaketFehler('Der Versand ist fehlgeschlagen.');
    } finally {
      setSendenLaeuft(false);
      setSendenNachfrage(false);
    }
  };

  // Solange kein Paket erzeugt ist, gilt der schnelle Textentwurf von bisher.
  const einfach = angebotsVersandMail({
    zeilen,
    kunde: { name: kunde?.name, email: empfaenger.trim() },
    fallNummer,
    vermittler
  });
  const mail = paket
    ? { an: paket.an || einfach.an, betreff: paket.betreff, text: paket.text }
    : einfach;

  const unterlagen = katalog?.unterlagen ?? [];
  const gruppen = [...new Set(unterlagen.map((u) => u.gruppe))];
  const umschalten = (liste, setzen, wert) =>
    setzen(liste.includes(wert) ? liste.filter((x) => x !== wert) : [...liste, wert]);

  return (
    <Dialog
      open={offen}
      onClose={onSchliessen}
      maxWidth="lg"
      fullWidth
      // Martin 19.08.2026: „dieses fenster kann ruhig breiter und größer sein"
      // — fast volle Höhe, damit Anschreiben, Anlagen und Entwurf ohne langes
      // Scrollen nebeneinander sichtbar sind.
      PaperProps={{ sx: { minHeight: '92vh' } }}
    >
      <DialogTitle
        sx={{
          fontSize: 16,
          fontWeight: 800,
          color: KH24.dunkel,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: 'wrap'
        }}
      >
        {`Angebotspräsentation — ${anzahl} ${anzahl === 1 ? 'Angebot' : 'Angebote'} an den Kunden`}
        {/* Versand oben rechts (Ticket „Versendungsbutton", 01.09.2026): exakt der
            Zweistufen-Fluss des Buttons in der Aktionsleiste unten — beide teilen
            denselben Zustand, die Sicherheitsnachfrage erscheint deshalb an beiden. */}
        {paket?.kundenAngebotId && paket?.versandMoeglich && !gesendet && (
          <Button
            size="small"
            variant="contained"
            disabled={sendenLaeuft || !mail.an}
            onClick={() => (sendenNachfrage ? jetztSenden() : setSendenNachfrage(true))}
            startIcon={
              sendenLaeuft ? (
                <CircularProgress size={14} sx={{ color: '#fff' }} />
              ) : (
                <Icon icon={sendenNachfrage ? 'tabler:alert-circle' : 'tabler:send'} width={15} />
              )
            }
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              bgcolor: sendenNachfrage ? 'var(--ef-ton-text-gelb, #b45309)' : KH24.sekundaer
            }}
          >
            {sendenLaeuft
              ? 'Wird versendet …'
              : sendenNachfrage
                ? 'Wirklich senden?'
                : 'Jetzt senden'}
          </Button>
        )}
      </DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2, fontSize: 14 }}>
          Versendet wird erst nach Ihrem Klick auf „Jetzt senden" (Absender noreply@easyfin.io) —
          bis dahin nur Entwurf, Mailprogramm oder Zwischenablage. Die Übersicht ist unverbindlich;
          die vorvertraglichen Pflichtangaben (ESIS) liefert erst das verbindliche Bankangebot.
          Wortlaut unter juristischem Freigabevorbehalt.
        </Alert>

        <Abschnitt
          nummer="1"
          titel="Empfänger (Antragsteller)"
          zusatz="mehrere Adressen mit Komma trennen"
        >
          <TextField
            size="small"
            fullWidth
            placeholder="kunde@example.de, partnerin@example.de"
            value={empfaenger}
            onChange={(e) => setEmpfaenger(e.target.value)}
          />
          {!kunde?.email && (
            <Alert severity="warning" sx={{ mt: 1, fontSize: 14 }}>
              Am Fall ist keine E-Mail des ersten Antragstellers erfasst — Adresse bitte eintragen
              oder im Reiter „Antragsteller“ ergänzen.
            </Alert>
          )}
        </Abschnitt>

        <Abschnitt nummer="2" titel="Anschreiben" zusatz="steht im PDF und in der Mail">
          <Stack direction="row" flexWrap="wrap" gap={1} mb={1} useFlexGap>
            <Select
              size="small"
              value={vorlage}
              onChange={(e) => vorlageWaehlen(e.target.value)}
              displayEmpty
              sx={{ fontSize: 14, minWidth: 190 }}
            >
              {(katalog?.vorlagen ?? []).map((v) => (
                <MenuItem key={v.key} value={v.key} sx={{ fontSize: 14 }}>
                  {v.label}
                </MenuItem>
              ))}
            </Select>
            <Select
              size="small"
              value={stil}
              onChange={(e) => setStil(e.target.value)}
              sx={{ fontSize: 14, minWidth: 130 }}
            >
              <MenuItem value="sachlich" sx={{ fontSize: 14 }}>
                Ton: sachlich
              </MenuItem>
              <MenuItem value="herzlich" sx={{ fontSize: 14 }}>
                Ton: herzlich
              </MenuItem>
              <MenuItem value="knapp" sx={{ fontSize: 14 }}>
                Ton: knapp
              </MenuItem>
            </Select>
            <Button
              size="small"
              variant="contained"
              onClick={kiSchreiben}
              disabled={kiLaeuft || !caseId}
              startIcon={
                kiLaeuft ? (
                  <CircularProgress size={13} sx={{ color: '#fff' }} />
                ) : (
                  <Icon icon="tabler:sparkles" width={14} />
                )
              }
              sx={{ textTransform: 'none', fontSize: 14, bgcolor: KH24.sekundaer }}
            >
              {kiLaeuft ? 'Bibi schreibt …' : 'Mit KI individualisieren'}
            </Button>
          </Stack>

          <TextField
            size="small"
            fullWidth
            multiline
            minRows={5}
            value={anschreiben}
            onChange={(e) => {
              setAnschreiben(e.target.value);
              setAnschreibenQuelle('frei');
            }}
            placeholder="Anrede und Grußformel werden automatisch ergänzt — hier steht nur der Text dazwischen."
            inputProps={{ style: { fontSize: 14, lineHeight: 1.5 } }}
          />
          <Typography fontSize={13.5} color="text.secondary" mt={0.5}>
            Anrede und Grußformel setzt EasyFin aus den erfassten Daten — die KI schreibt bewusst
            keine Zahlen, die Konditionen stehen in der Tabelle.
          </Typography>

          {kiFehler && (
            <Alert severity="error" sx={{ mt: 1, fontSize: 14 }} onClose={() => setKiFehler('')}>
              {kiFehler}
            </Alert>
          )}
          {kiHinweise.map((h) => (
            <Alert key={h} severity="warning" sx={{ mt: 1, fontSize: 14, py: 0.25 }}>
              {h}
            </Alert>
          ))}
        </Abschnitt>

        <Abschnitt nummer="3" titel="Anlagen" zusatz="was der Kunde mitbekommt">
          {katalogFehler && (
            <Alert severity="warning" sx={{ mb: 1, fontSize: 14 }}>
              {katalogFehler}
            </Alert>
          )}

          <Box
            sx={{
              border: `1px solid ${KH24.rahmen}`,
              borderRadius: 1.5,
              p: 1.25,
              bgcolor: '#fff'
            }}
          >
            <Typography fontSize={14} fontWeight={800} color={KH24.dunkel} mb={0.25}>
              Von EasyFin erzeugt
            </Typography>
            {(katalog?.erzeugbar ?? []).map((e) => (
              <FormControlLabel
                key={e.key}
                sx={{ display: 'flex', ml: 0 }}
                control={
                  <Checkbox
                    size="small"
                    checked={e.pflicht || erzeugte.includes(e.key)}
                    disabled={e.pflicht}
                    onChange={() => umschalten(erzeugte, setErzeugte, e.key)}
                    sx={{ py: 0.25, color: KH24.primaer, '&.Mui-checked': { color: KH24.primaer } }}
                  />
                }
                label={
                  <Typography fontSize={13.5}>
                    {e.label}
                    {e.pflicht ? ' (immer dabei)' : ''}
                  </Typography>
                }
              />
            ))}

            {gruppen.map((g) => (
              <Box key={g} mt={1}>
                <Typography fontSize={14} fontWeight={800} color={KH24.dunkel} mb={0.25}>
                  {katalog?.gruppenLabel?.[g] ?? g}
                </Typography>
                {unterlagen
                  .filter((u) => u.gruppe === g)
                  .map((u) => (
                    <FormControlLabel
                      key={u.id}
                      sx={{ display: 'flex', ml: 0 }}
                      control={
                        <Checkbox
                          size="small"
                          checked={dokumentIds.includes(u.id)}
                          onChange={() => umschalten(dokumentIds, setDokumentIds, u.id)}
                          sx={{
                            py: 0.25,
                            color: KH24.primaer,
                            '&.Mui-checked': { color: KH24.primaer }
                          }}
                        />
                      }
                      label={
                        <Typography fontSize={13.5}>
                          {u.name}
                          {u.groesse ? (
                            <Typography component="span" fontSize={13.5} color="text.secondary">
                              {`  ${mb(u.groesse)}`}
                            </Typography>
                          ) : null}
                        </Typography>
                      }
                    />
                  ))}
              </Box>
            ))}

            {katalog && !unterlagen.length && (
              <Typography fontSize={14} color="text.secondary" mt={0.75}>
                In der Akte liegen keine versendbaren Unterlagen — es geht nur die
                Angebotspräsentation mit.
              </Typography>
            )}
          </Box>

          {katalog?.s3 === false && (
            <Alert severity="warning" sx={{ mt: 1, fontSize: 14, py: 0.25 }}>
              S3 ist nicht konfiguriert (BIBI_S3_*) — PDFs können nicht abgelegt und deshalb nicht
              angehängt werden. Der Textentwurf funktioniert trotzdem.
            </Alert>
          )}
        </Abschnitt>

        {/* Stufe 4: Paket erzeugen */}
        {!paket && (
          <Button
            fullWidth
            variant="contained"
            onClick={paketErzeugen}
            disabled={paketLaeuft || !caseId}
            startIcon={
              paketLaeuft ? (
                <CircularProgress size={15} sx={{ color: '#fff' }} />
              ) : (
                <Icon icon="tabler:file-text" width={16} />
              )
            }
            sx={{ textTransform: 'none', bgcolor: KH24.primaer, fontWeight: 700, mb: 2 }}
          >
            {paketLaeuft
              ? 'Grafische Angebotspräsentation wird erzeugt …'
              : 'Präsentation mit den Änderungen neu erzeugen'}
          </Button>
        )}

        {paketFehler && (
          <Alert severity="error" sx={{ mb: 2, fontSize: 14 }} onClose={() => setPaketFehler('')}>
            {paketFehler}
          </Alert>
        )}

        {/* Mailvorschau (Martin 19.08.2026): Kopf wie im Mailprogramm — Von,
            An, Betreff — darunter der vollständige Text. */}
        <Box
          sx={{
            border: `1px solid ${KH24.rahmen}`,
            borderRadius: 1.5,
            bgcolor: KH24.flaeche,
            fontSize: 14,
            mb: 2,
            overflow: 'hidden'
          }}
        >
          <Box sx={{ px: 1.5, py: 1, bgcolor: '#fff', borderBottom: `1px solid ${KH24.rahmen}` }}>
            <Typography fontSize={14}>
              <b>Von:</b> {paket?.von ?? 'EasyFin <noreply@easyfin.io>'}
            </Typography>
            <Typography fontSize={14}>
              <b>An:</b> {mail.an || '—'}
            </Typography>
            <Typography fontSize={14}>
              <b>Betreff:</b> {mail.betreff}
            </Typography>
          </Box>
          <Box sx={{ p: 1.5, whiteSpace: 'pre-wrap' }}>{mail.text}</Box>
        </Box>

        {paket && (
          <Box sx={{ mb: 2 }}>
            <Typography fontSize={13.5} fontWeight={700} color={KH24.dunkel} mb={0.75}>
              {`Anlagen (${paket.anhaenge?.length ?? 0}${
                paket.anhangBytes ? ` · ${mb(paket.anhangBytes)}` : ''
              }) — anklicken öffnet die Vorschau`}
            </Typography>
            <Stack gap={0.4} mb={1.25}>
              {(paket.anhaenge ?? []).map((a) => (
                <Stack
                  key={a.name}
                  direction="row"
                  alignItems="center"
                  gap={1}
                  onClick={
                    a.vorschauUrl
                      ? () =>
                          geschuetztOeffnen(a.vorschauUrl, { imTab: true }).catch((f) =>
                            setPaketFehler(`Vorschau nicht abrufbar: ${f.message}`)
                          )
                      : undefined
                  }
                  sx={
                    a.vorschauUrl
                      ? {
                          cursor: 'pointer',
                          borderRadius: 1,
                          px: 0.5,
                          '&:hover': { bgcolor: KH24.flaeche }
                        }
                      : { px: 0.5 }
                  }
                >
                  <Icon icon="tabler:paperclip" width={13} color={KH24.primaer} />
                  <Typography
                    fontSize={14}
                    flex={1}
                    noWrap
                    sx={a.vorschauUrl ? { color: KH24.primaer } : null}
                  >
                    {a.label || a.name}
                  </Typography>
                  {a.vorschauUrl ? <Icon icon="tabler:eye" width={13} /> : null}
                  <Typography fontSize={13.5} color="text.secondary">
                    {mb(a.groesse)}
                  </Typography>
                </Stack>
              ))}
            </Stack>

            {!!paket.nichtAngehaengt?.length && (
              <Alert severity="info" sx={{ mb: 1.25, fontSize: 14, py: 0.25 }}>
                {`${paket.nichtAngehaengt.length} Unterlage(n) sind für den Mailversand zu umfangreich und wurden nicht angehängt.`}
              </Alert>
            )}

            {(paket.hinweise ?? []).map((h) => (
              <Alert key={h} severity="warning" sx={{ mt: 1, fontSize: 14, py: 0.25 }}>
                {h}
              </Alert>
            ))}
          </Box>
        )}

        {gesendet && (
          <Alert severity="success" sx={{ mb: 2, fontSize: 14 }}>
            {`Versendet an ${gesendet.an ?? mail.an} (Absender ${
              gesendet.von ?? 'noreply@easyfin.io'
            }, ${gesendet.anhaenge ?? 0} Anhänge).`}
            {gesendet.archiviert
              ? ` ${gesendet.archiviert} Dokument(e) als Archivkopie in EasyDocs abgelegt.`
              : ''}
          </Alert>
        )}

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {/* Direktversand — nur wenn das Paket erzeugt ist und SMTP steht.
              Zweistufig: erster Klick fragt nach, zweiter sendet wirklich. */}
          {paket?.kundenAngebotId && paket?.versandMoeglich && !gesendet && (
            <Button
              variant="contained"
              disabled={sendenLaeuft || !mail.an}
              onClick={() => (sendenNachfrage ? jetztSenden() : setSendenNachfrage(true))}
              startIcon={
                sendenLaeuft ? (
                  <CircularProgress size={15} sx={{ color: '#fff' }} />
                ) : (
                  <Icon icon={sendenNachfrage ? 'tabler:alert-circle' : 'tabler:send'} width={16} />
                )
              }
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                bgcolor: sendenNachfrage ? 'var(--ef-ton-text-gelb, #b45309)' : KH24.sekundaer
              }}
            >
              {sendenLaeuft
                ? 'Wird versendet …'
                : sendenNachfrage
                  ? `Wirklich an ${mail.an} senden?`
                  : 'Jetzt senden (noreply@easyfin.io)'}
            </Button>
          )}
          {paket?.vorschauUrl && (
            <Button
              variant="outlined"
              onClick={() =>
                geschuetztOeffnen(paket.vorschauUrl, { imTab: true }).catch((f) =>
                  setPaketFehler(`Vorschau nicht abrufbar: ${f.message}`)
                )
              }
              startIcon={<Icon icon="tabler:eye" width={16} />}
              sx={{ textTransform: 'none', color: KH24.dunkel, borderColor: KH24.rahmen }}
            >
              PDF ansehen
            </Button>
          )}
          {paket?.entwurfUrl && (
            <Button
              variant="contained"
              onClick={() =>
                geschuetztOeffnen(paket.entwurfUrl, {
                  dateiname: 'Finanzierungsangebote.eml'
                }).catch((f) => setPaketFehler(`Entwurf nicht abrufbar: ${f.message}`))
              }
              startIcon={<Icon icon="tabler:mail-down" width={16} />}
              sx={{ textTransform: 'none', bgcolor: KH24.primaer }}
            >
              Entwurf mit Anhängen öffnen (.eml)
            </Button>
          )}
          <Button
            variant={paket ? 'outlined' : 'contained'}
            disabled={!mail.an}
            href={`mailto:${mail.an}?subject=${encodeURIComponent(mail.betreff)}&body=${encodeURIComponent(mail.text)}`}
            startIcon={<Icon icon="tabler:mail" width={16} />}
            sx={
              paket
                ? { textTransform: 'none', color: KH24.dunkel, borderColor: KH24.rahmen }
                : { textTransform: 'none', bgcolor: KH24.primaer }
            }
          >
            {paket ? 'Nur Text (ohne Anhänge)' : 'Im Mailprogramm öffnen'}
          </Button>
          {/* Unterschriften direkt aus dem Versanddialog (Martin 19.08.2026):
              Selbstauskunft per SMS gegenzeichnen lassen — gleiche Strecke wie
              die SCHUFA-Unterschrift (SignaturModal), SMS vorgewählt. */}
          <Button
            variant="outlined"
            onClick={() => setSignaturOffen(true)}
            startIcon={<Icon icon="tabler:signature" width={16} />}
            sx={{ textTransform: 'none', color: KH24.sekundaer, borderColor: KH24.sekundaer }}
          >
            Selbstauskunft per SMS unterschreiben lassen
          </Button>
          <Button
            variant="outlined"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${mail.betreff}\n\n${mail.text}`);
                setKopiert(true);
              } catch {
                setKopiert(false);
              }
            }}
            startIcon={<Icon icon={kopiert ? 'tabler:check' : 'tabler:copy'} width={16} />}
            sx={{ textTransform: 'none', color: KH24.dunkel, borderColor: KH24.rahmen }}
          >
            {kopiert ? 'Kopiert' : 'Entwurf kopieren'}
          </Button>
        </Stack>

        <SignaturModal
          offen={signaturOffen}
          onSchliessen={() => setSignaturOffen(false)}
          daten={daten}
          caseId={caseId}
          ep2Nr={fallNummer}
          dokumentVorwahl="Selbstauskunft"
          kanalVorwahl="sms"
        />
      </DialogContent>
    </Dialog>
  );
}

/**
 * Hauptpanel.
 *
 * Props:
 *   id           — Fall-Id (loan application)
 *   angebote     — EP2-Ergebnisliste AUS KLASSIK (ApplicationOffers.ep2Offers).
 *                  EINZIGE Angebotsquelle: das Panel ruft selbst nichts ab.
 *   laedt        — Ladezustand des Klassik-Abrufs (offerLoading)
 *   pools        — EP2-Pools (wie ApplicationOffers: {_id, intigrationId, caseId});
 *                  dienen hier nur noch der Plakette an der Zeile
 *   gewerblich   — Vorhaben gewerblich? (steuert Spk-Vorderpfalz-Direktangebot)
 *   darlehensSumme, fallNummer, vermittler — Kontext für Direktzeilen/Mail
 *   caseId       — Fall-Id für den EasyDocs-Sprung im Detailmodal (Standard: id)
 *   haushalt     — {nettoeinkommen, miete, lhk, sonstigeRaten} für den
 *                  Lebensphasen-Block des Detailmodals. Ohne diese Zahlen
 *                  rechnet das Modal mit Standardannahmen und weist selbst
 *                  darauf hin.
 *   kunde        — {name, email} des ersten Antragstellers für den Versand
 *   daten        — volle Falldaten (applicantData) für die Signaturstrecke
 *                  (Selbstauskunft per SMS aus dem Versanddialog)
 */
export default function AngebotslisteProPanel({
  id,
  angebote = [],
  // Rohe EP2-Ereignisse je Pool — Quelle der Gegenzeichnungs-Anzeige.
  poolEreignisse = [],
  // Anträge der EP2-Vorgangs-API (/api/ep2/antraege/{caseId}) — exakte
  // Angebotsnummer des Antrags + Status beider Seiten; Ereignisse = Rückfall.
  ep2Antraege = [],
  laedt = false,
  pools = [],
  gewerblich = false,
  darlehensSumme = 0,
  fallNummer = '',
  vermittler,
  caseId,
  haushalt,
  kunde,
  daten
}) {
  // Berateransicht („Vollständige Darstellung"): schaltet die Provisionsspalte
  // frei — derselbe Kontext-Schalter, den auch die Klassik-Tabelle nutzt.
  const { provisionState } = useAuth();
  const spalten = useMemo(
    () => SPALTEN.filter((s) => !s.nurBerater || provisionState),
    [provisionState]
  );

  const [orderBy, setOrderBy] = useState('sollZins');
  const [order, setOrder] = useState('asc');
  const [ohneEp2An, setOhneEp2An] = useState(true);
  const [blankoAn, setBlankoAn] = useState(true);
  // EasyMod-Tarife des Mandanten — Rechenbasis der Blankozeilen.
  const [blankoTarife, setBlankoTarife] = useState([]);
  const [einreichZeile, setEinreichZeile] = useState(null);
  const [merken, setMerken] = useState({});
  // zeilenKey → Id des gespeicherten Angebots (für das Entmerken).
  const [merkIds, setMerkIds] = useState({});
  // Angeklickte Zeile → Detailmodal; Haken je Zeile → Versandauswahl.
  const [detailZeile, setDetailZeile] = useState(null);
  const [auswahl, setAuswahl] = useState([]);
  const [versandOffen, setVersandOffen] = useState(false);

  // EP2-Vorgangsnummer → Plakette (PartnerId). Die Angebotszeile führt nur
  // `pool.label`/`pool.caseId` mit; die Plakette steht an der Integration.
  // Bei mehreren Poolingpartnern muss an der Zeile ablesbar bleiben, aus
  // welcher Plakette das Angebot stammt.
  const plaketteJeFall = useMemo(() => {
    const karte = new Map();
    pools.forEach((p) => {
      const fall = String(p?.caseId ?? '');
      const plakette = p?.intigrationId?.settings?.partnerId;
      if (fall && plakette) karte.set(fall, String(plakette));
    });
    return karte;
  }, [pools]);

  // Tarife einmal holen, sobald der Blankoschalter das erste Mal an ist. Fällt
  // der Abruf aus, liefert ladeTarife() die Demo-Tarife — die Liste bleibt
  // bedienbar, und die Zeilen tragen dann sichtbar den Demo-Vermerk.
  useEffect(() => {
    if (!blankoAn || blankoTarife.length) return undefined;
    let aktiv = true;
    ladeTarife().then((ergebnis) => {
      if (aktiv) setBlankoTarife(ergebnis.tarife ?? []);
    });

    return () => {
      aktiv = false;
    };
  }, [blankoAn, blankoTarife.length]);

  // Gelernte Bank-Ansprechpartner (Bibi-Wissen, z. B. Kreditsachbearbeiter aus
  // EP2-Anträgen) — einmal je Dialog geladen; ohne Antwort bleibt es beim
  // statischen Katalog. Martin 21.08.2026: „die gelernten Bibi-Kontakte dort
  // zusätzlich einzublenden … ja machen".
  const [gelernteKontakte, setGelernteKontakte] = useState([]);
  useEffect(() => {
    let aktiv = true;
    getBibiKontakteApi()
      .then((antwort) => {
        if (!aktiv) return;
        const daten = Array.isArray(antwort?.data) ? antwort.data : [];
        setGelernteKontakte(gelernteKontakteAusWissen(daten));
      })
      .catch(() => {});

    return () => {
      aktiv = false;
    };
  }, []);

  const zeilen = useMemo(() => {
    const basis = flacheAngebote(angebote);
    const alle = gesamtListe(basis, {
      ohneEp2An,
      blankoAn,
      gewerblich,
      darlehensSumme,
      blankoTarife,
      gelernteKontakte
    });
    return sortiereAngebote(alle, orderBy, order);
  }, [
    angebote,
    ohneEp2An,
    blankoAn,
    gewerblich,
    darlehensSumme,
    blankoTarife,
    gelernteKontakte,
    orderBy,
    order
  ]);

  // Die Auswahl wird gegen die aktuelle Liste gefiltert statt beim Neuladen
  // geleert: ein kurzer Poolwechsel soll die Haken nicht verwerfen, aber
  // verschwundene Zeilen dürfen auch nicht mitgezählt oder mitversendet werden.
  // Gegenzeichnung (Martin 20.08.2026): Annahme + beidseitige Unterschrift aus
  // dem Ereignisstrom; Zeilen-Haken nur bei eindeutigem Anbieter-Treffer
  // (Begruendung im Kopf von antragsSignale/gegenzeichnung in angeboteLogik).
  const ereignisLage = useMemo(() => {
    const alleLogs = (Array.isArray(poolEreignisse) ? poolEreignisse : []).flatMap(
      (p) => p?.logs ?? []
    );
    // Vorgangs-API-Anträge veredeln die Ereignis-Signale (exakte
    // Angebotsnummer + aktueller Status beider Seiten; Martin 21.08.2026:
    // „…die logik die extraktion von EP2 optimieren").
    const signale = mischeApiAntraege(antragsSignale(alleLogs), ep2Antraege);
    return { signale, gegen: gegenzeichnung(zeilen, signale) };
  }, [poolEreignisse, ep2Antraege, zeilen]);
  const signale = ereignisLage.signale;
  const gegen = ereignisLage.gegen;
  // Der EINE Antrag des Vorgangs (EP2-Statusmodell beider Seiten) —
  // gerendert als hervorgehobene Zeile ueber den Angeboten.
  const antrag = useMemo(() => antragsUebersicht(signale), [signale]);

  // Aufklappzustand der EP2-Detailbausteine je Zeile (Martin 21.08.2026:
  // „kein + button zum ausklappen der details“).
  const [detailsOffen, setDetailsOffen] = useState({});

  // In EP2 bereits gemerkte Angebote (Entfaltungs-Merkmal `gemerkt`) starten
  // als „Gemerkt“ — sonst bietet der Knopf ein Merken an, das EP2 ablehnt
  // (Martin 21.08.2026: „angebot kann nicht mehr gemerkt werden“).
  useEffect(() => {
    setMerken((m) => {
      const kopie = { ...m };
      zeilen.forEach((z) => {
        if (z?.gemerkt && !kopie[z.zeilenKey]) kopie[z.zeilenKey] = 'ok';
      });
      return kopie;
    });
  }, [zeilen]);

  // EP2-gemerkte Angebote automatisch in die Suite uebernehmen (Martin
  // 21.08.2026: „wieso wenn die angebote gemerkt sind, kann ich sie mir nicht
  // in der checkliste anzeigen lassen…" — die EasyDocs-Checkliste liest die
  // SUITE-gespeicherten Angebote; eine Merkung, die nur in Europace liegt,
  // sah sie nie). Gleiches Muster wie savedStartedOfferOfEp2 in Offers.jsx:
  // nur fehlende, sequentiell, einmal je Dialog.
  const suiteUebernahmeLief = useRef(false);
  useEffect(() => {
    const ep2Gemerkte = zeilen.filter((z) => z?.quelle === 'ep2' && z?.gemerkt);
    if (suiteUebernahmeLief.current || !ep2Gemerkte.length || !id) return;
    suiteUebernahmeLief.current = true;
    (async () => {
      try {
        const res = await savedOffer(id);
        const flach = Array.isArray(res?.data?.offers) ? res.data.offers.flat() : [];
        // Dubletten-Schluessel ist die GEMERKTE-Angebots-Id aus Europace —
        // Self-Link und Konditionen aendern sich mit JEDER neuen Ermittlung
        // (Befund 30.08.2026, Fall 102386: Href traegt die frische
        // ergebnislisteId, der Zins den Tagesstand → die alte Heuristik sah
        // nie eine Dublette und haette je Dialog erneut gespeichert).
        const gemerkteIdVon = (o) =>
          o?.angebotId ??
          o?.offer?.gemerktesAngebot?.id ??
          o?.offer?.id ??
          o?.gemerktesAngebot?.id ??
          null;
        const gespeicherteIds = new Set(flach.map(gemerkteIdVon).filter(Boolean));
        const fehlend = ep2Gemerkte.filter((z) => {
          if (z?.id && gespeicherteIds.has(z.id)) return false;
          const href = z?._links?._self?.href;
          return !flach.some(
            (o) =>
              (href && o?._links?._self?.href === href) ||
              ((o?.produktAnbieter?.name ?? o?.anbieterName) ===
                (z?.produktAnbieter?.name ?? z?.anbieterName) &&
                Number(o?.sollZins) === Number(z?.sollZins) &&
                Number(o?.darlehensSumme) === Number(z?.darlehensSumme))
          );
        });
        let uebernommen = 0;
        for (const z of fehlend) {
          const teile = String(z?._links?._self?.href ?? '').split('/');
          // offerNumber = gemerkte-Id (eindeutig; laufendeNummer/Position sind
          // es NICHT — zwei gemerkte Angebote koennen dieselbe laufendeNummer
          // tragen, Fall 102386: 2x HypoVereinsbank mit lfdNr 3). Das Backend
          // (offerApi v5) loest die Id ueber die gemerkteangebote-API auf.
          // eslint-disable-next-line no-await-in-loop
          const antwort = await saveOffer({
            resultId: z?.ergebnislisteId,
            offerNumber: z?.id ?? teile[teile.length - 1],
            integrationId: z?.pool?.id,
            importExportId: z?.pool?.importExportId,
            id
          });
          if (antwort?.success) uebernommen += 1;
        }
        if (uebernommen) {
          toast.success(
            uebernommen +
              ' in EP2 gemerkte Angebote in die Suite übernommen — jetzt unter „Gespeicherte Angebote" und in der EasyDocs-Checkliste wählbar.'
          );
        }
      } catch {
        // Naechstes Oeffnen versucht es erneut — kein Fehlerlaerm.
        suiteUebernahmeLief.current = false;
      }
    })();
  }, [zeilen, id]);

  const gewaehlteZeilen = useMemo(
    () => zeilen.filter((z) => auswahl.includes(z.zeilenKey)),
    [zeilen, auswahl]
  );
  const alleGewaehlt = zeilen.length > 0 && gewaehlteZeilen.length === zeilen.length;

  // Das Detailmodal erwartet die Angebotsform aus dokumente-abschluss; für
  // Zeilen ohne Pricing (Blanko, Direktweg) liefert die Abbildung null und es
  // wird kein Detail geöffnet.
  const detailAngebot = useMemo(() => zeileAlsAngebot(detailZeile), [detailZeile]);

  const zeileUmschalten = (zeilenKey) =>
    setAuswahl((prev) =>
      prev.includes(zeilenKey) ? prev.filter((k) => k !== zeilenKey) : [...prev, zeilenKey]
    );

  const sortiere = (key) => {
    if (orderBy === key) {
      setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrderBy(key);
      setOrder('asc');
    }
  };

  const angebotMerken = async (zeile) => {
    // Nur echte EP2-Zeilen lassen sich in EP2 speichern.
    if (zeile.quelle !== 'ep2') return;
    const teile = String(zeile?._links?._self?.href ?? '').split('/');
    // Bereits gemerkte Zeilen ueber ihre eindeutige gemerkte-Id speichern
    // (s. Auto-Uebernahme); frisch zu merkende brauchen die LISTENPOSITION —
    // nur die kennt der Europace-Merken-Aufruf.
    const offerNo = zeile?.gemerkt && zeile?.id ? zeile.id : teile[teile.length - 1];
    setMerken((m) => ({ ...m, [zeile.zeilenKey]: 'laedt' }));
    try {
      const res = await saveOffer({
        resultId: zeile?.ergebnislisteId,
        offerNumber: offerNo,
        integrationId: zeile?.pool?.id,
        importExportId: zeile?.pool?.importExportId,
        id
      });
      setMerken((m) => ({ ...m, [zeile.zeilenKey]: res?.success ? 'ok' : 'fehler' }));
      // Id des gespeicherten Angebots für das spätere Entmerken festhalten —
      // die Antwortform ist je Backend-Stand unterschiedlich tief verpackt.
      const neuId =
        res?.data?.offer?.id ?? res?.data?.offer?._id ?? res?.data?.id ?? res?.data?._id;
      if (res?.success && neuId) {
        setMerkIds((m) => ({ ...m, [zeile.zeilenKey]: neuId }));
      }
    } catch {
      setMerken((m) => ({ ...m, [zeile.zeilenKey]: 'fehler' }));
    }
  };

  // Zweiter Klick auf „Gemerkt" hebt die Merkung wieder auf (Martin 18.08.).
  // Fehlt die Id aus der Save-Antwort, wird sie über die gespeicherten Angebote
  // des Falls nachgeschlagen (Self-Link, ersatzweise Anbieter+Zins+Summe).
  const angebotEntmerken = async (zeile) => {
    setMerken((m) => ({ ...m, [zeile.zeilenKey]: 'laedt' }));
    try {
      let offerId = merkIds[zeile.zeilenKey];
      if (!offerId) {
        const res = await savedOffer(id);
        const flach = Array.isArray(res?.data?.offers) ? res.data.offers.flat() : [];
        const href = zeile?._links?._self?.href;
        const treffer =
          (href && flach.find((o) => o?._links?._self?.href === href)) ||
          flach.find(
            (o) =>
              (o?.produktAnbieter?.name ?? o?.anbieterName) ===
                (zeile?.produktAnbieter?.name ?? zeile?.anbieterName) &&
              Number(o?.sollZins) === Number(zeile?.sollZins) &&
              Number(o?.darlehensSumme) === Number(zeile?.darlehensSumme)
          );
        offerId = treffer?.id ?? treffer?._id;
      }
      if (!offerId && zeile?.gemerkt) {
        // In EP2 gemerkt, aber nie ueber die Suite gespeichert — die Merkung
        // liegt allein in Europace und kann nur dort entfernt werden.
        toast.info('Dieses Angebot ist in Europace gemerkt — Entmerken ist nur dort möglich.');
        setMerken((m) => ({ ...m, [zeile.zeilenKey]: 'ok' }));
        return;
      }
      if (!offerId) throw new Error('Gespeichertes Angebot nicht gefunden');
      const res = await deleteSavedOffer(offerId);
      if (!res?.success) throw new Error('Löschen fehlgeschlagen');
      setMerken((m) => {
        const kopie = { ...m };
        delete kopie[zeile.zeilenKey];
        return kopie;
      });
      setMerkIds((m) => {
        const kopie = { ...m };
        delete kopie[zeile.zeilenKey];
        return kopie;
      });
    } catch {
      // Merkung besteht weiter — Zustand zurück auf „ok", kein Datenverlust.
      setMerken((m) => ({ ...m, [zeile.zeilenKey]: 'ok' }));
    }
  };

  return (
    <Box>
      {/* Kopf im EasyFin-Design (01.10.2026): ruhige Werkzeugleiste auf
          Fläche mit Primärblau-Oberkante statt dunklem Band mit Orange-Linie;
          Schalter als MUI Switch in Primärblau, Beschriftung 14 px. Der
          Abschnittskopf „Angebote" (blau) liegt bereits darüber. */}
      <Box
        sx={{
          bgcolor: 'var(--ef-flaeche)',
          border: `1px solid ${KH24.rahmen}`,
          borderTop: `3px solid ${FARBE.primaer}`,
          borderRadius: '6px 6px 0 0',
          px: 2,
          py: 1
        }}
      >
        <Stack direction="row" alignItems="center" flexWrap="wrap" columnGap={2} rowGap={0.5}>
          <Icon icon="tabler:list-details" width={20} color={FARBE.primaer} />
          <Typography fontSize={15} fontWeight={700} color={FARBE.primaerDunkel}>
            Angebotsliste
          </Typography>
          <Box flex={1} />
          <FormControlLabel
            sx={{ mr: 0 }}
            control={
              <Switch
                size="small"
                checked={ohneEp2An}
                onChange={(e) => setOhneEp2An(e.target.checked)}
                sx={SCHALTER_SX}
              />
            }
            label={
              // Martin 06.08.2026: „Direkteinreichung ohne EP2" beschreibt nur,
              // was NICHT passiert. Fachlich zutreffend ist der Weg über den
              // Handelsvertreter des Instituts — so heißt der Schalter jetzt.
              <Typography fontSize={14} color={KH24.dunkel}>
                Direkteinreichung über Handelsvertreter des Instituts
              </Typography>
            }
          />
          <FormControlLabel
            sx={{ mr: 0 }}
            control={
              <Switch
                size="small"
                checked={blankoAn}
                onChange={(e) => setBlankoAn(e.target.checked)}
                sx={SCHALTER_SX}
              />
            }
            label={
              <Typography fontSize={14} color={KH24.dunkel}>
                Blanko-Angebot
              </Typography>
            }
          />
        </Stack>
      </Box>

      <Box
        sx={{
          border: `1px solid ${KH24.rahmen}`,
          borderTop: 0,
          borderRadius: '0 0 6px 6px',
          p: 2
        }}
      >
        {/* KEINE eigene Poolauswahl mehr: Pools wählen und „Aktualisieren"
            passiert oberhalb in der Klassik-Ansicht (ApplicationOffers), deren
            Ergebnisliste als Prop `angebote` hier ankommt. Fehler meldet
            Klassik per Toast — kein zweites Fehlerbanner. */}
        {laedt && (
          <Box>
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} animation="wave" height={44} sx={{ transform: 'scale(1,0.85)' }} />
            ))}
          </Box>
        )}

        {!laedt && zeilen.length > 0 && (
          <Stack
            direction="row"
            alignItems="center"
            flexWrap="wrap"
            gap={1.5}
            mb={1.5}
            // Ergebnisleiste wie SummenZeile (BilanzBausteine): Primärblau-
            // Oberkante, Ergebnis 15 px fett — reine Darstellung der Liste.
            sx={{
              bgcolor: 'var(--ef-ton-blau, #eff6ff)',
              borderTop: `3px solid ${FARBE.primaer}`,
              borderRadius: '6px',
              px: '14px',
              py: '10px'
            }}
          >
            <Typography fontSize={15} fontWeight={800} color={FARBE.primaerDunkel}>
              {zeilen.length === 1 ? '1 Angebot' : `${zeilen.length} Angebote`}
            </Typography>
            <Typography fontSize={14} color={KH24.dunkel}>
              {gewaehlteZeilen.length
                ? `${gewaehlteZeilen.length} ausgewählt`
                : 'Zeile anklicken öffnet die Angebotsdetails — Haken setzen für den Versand.'}
            </Typography>
            {antrag && (
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
                flexWrap="wrap"
                sx={{
                  ml: 1.5,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: '6px',
                  border: '1px solid ' + (antrag.vollGegengezeichnet ? '#2e7d32' : KH24.rahmen),
                  bgcolor: antrag.vollGegengezeichnet ? 'rgba(46,125,50,0.08)' : KH24.flaeche
                }}
              >
                <Icon icon="tabler:file-certificate" width={14} color="#2e7d32" />
                <Typography fontSize={14} fontWeight={700} sx={{ color: KH24.dunkel }}>
                  {'Antrag ' +
                    (antrag.antragsNummer || '—') +
                    ' · ' +
                    (antrag.anbieterName || 'Anbieter unbekannt') +
                    (antrag.angebotNummer != null ? ' · Angebot Nr. ' + antrag.angebotNummer : '') +
                    (antrag.angenommenAm ? ' · angenommen ' + deDatum(antrag.angenommenAm) : '')}
                </Typography>
                {antrag.bank && (
                  <Chip
                    size="small"
                    label={
                      'Bank: ' +
                      antrag.bank.status +
                      (antrag.bank.zeitpunkt ? ' (' + deDatum(antrag.bank.zeitpunkt) + ')' : '')
                    }
                    sx={{ height: 24, fontSize: 13.5, color: '#fff', bgcolor: antrag.bank.farbe }}
                  />
                )}
                {antrag.kunde && (
                  <Chip
                    size="small"
                    label={
                      'Kunde: ' +
                      antrag.kunde.status +
                      (antrag.kunde.zeitpunkt ? ' (' + deDatum(antrag.kunde.zeitpunkt) + ')' : '')
                    }
                    sx={{ height: 24, fontSize: 13.5, color: '#fff', bgcolor: antrag.kunde.farbe }}
                  />
                )}
                {antrag.vollGegengezeichnet && (
                  <Typography fontSize={14} fontWeight={700} sx={{ color: '#1b5e20' }}>
                    beidseitig gegengezeichnet
                  </Typography>
                )}
                {antrag.fortschritt && (
                  <Chip
                    size="small"
                    variant="outlined"
                    label={antrag.fortschritt}
                    sx={{ height: 24, fontSize: 13.5, color: '#1b5e20', borderColor: '#2e7d32' }}
                  />
                )}
                {antrag.sachbearbeiter?.name && (
                  <Tooltip
                    title={
                      'Kreditsachbearbeiter: ' +
                      antrag.sachbearbeiter.name +
                      (antrag.sachbearbeiter.email ? ' · ' + antrag.sachbearbeiter.email : '') +
                      (antrag.sachbearbeiter.telefon ? ' · ' + antrag.sachbearbeiter.telefon : '')
                    }
                  >
                    <Icon icon="tabler:user-circle" width={14} color="#5a6a7a" />
                  </Tooltip>
                )}
                {gegen.mehrdeutig && (
                  <Tooltip
                    title={
                      (antrag.anbieterName || 'Der Anbieter') +
                      ' hat mehrere Angebote in der Liste — welches Angebot der Antrag ist, überliefert EP2 nicht; die Alternativen tragen deshalb keine Antrags-Flagge.'
                    }
                  >
                    <Icon icon="tabler:info-circle" width={14} color="#5a6a7a" />
                  </Tooltip>
                )}
              </Stack>
            )}
            <Box flex={1} />
            {gewaehlteZeilen.length > 0 && (
              <Button
                size="small"
                variant="text"
                onClick={() => setAuswahl([])}
                sx={{ textTransform: 'none', fontSize: 14, color: KH24.dunkel }}
              >
                Auswahl aufheben
              </Button>
            )}
            <Tooltip
              title={
                gewaehlteZeilen.length
                  ? 'Anschreiben, PDF-Präsentation und Anlagen für den Kunden zusammenstellen'
                  : 'Erst mindestens ein Angebot auswählen'
              }
            >
              <span>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!gewaehlteZeilen.length}
                  onClick={() => setVersandOffen(true)}
                  startIcon={<Icon icon="tabler:send" width={14} />}
                  sx={{
                    textTransform: 'none',
                    fontSize: 14,
                    fontWeight: 600,
                    bgcolor: KH24.primaer,
                    '&:hover': { bgcolor: FARBE.primaerDunkel }
                  }}
                >
                  Angebotspräsentation
                </Button>
              </span>
            </Tooltip>
          </Stack>
        )}

        {!laedt && zeilen.length > 0 && (
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 960 }}>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      bgcolor: KH24.flaeche,
                      fontWeight: 700,
                      fontSize: 14,
                      textTransform: 'none',
                      letterSpacing: 0,
                      color: KH24.dunkel,
                      borderBottom: `2px solid ${FARBE.primaer}`
                    }
                  }}
                >
                  <TableCell sx={{ width: 34, p: 0.5 }} />
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={alleGewaehlt}
                      indeterminate={gewaehlteZeilen.length > 0 && !alleGewaehlt}
                      onChange={() =>
                        setAuswahl(alleGewaehlt ? [] : zeilen.map((z) => z.zeilenKey))
                      }
                      inputProps={{ 'aria-label': 'Alle Angebote für den Versand auswählen' }}
                      sx={{ color: KH24.primaer, '&.Mui-checked': { color: KH24.primaer } }}
                    />
                  </TableCell>
                  {spalten.map((s) => (
                    <TableCell
                      key={s.key}
                      sortDirection={orderBy === s.key ? order : false}
                      align={ZAHL_SPALTEN.has(s.key) ? 'right' : 'left'}
                    >
                      {s.ohneSort ? (
                        s.label
                      ) : (
                        <TableSortLabel
                          active={orderBy === s.key}
                          direction={orderBy === s.key ? order : 'asc'}
                          onClick={() => sortiere(s.key)}
                          // Sortierpfeil bei Zahlenspalten links, damit die
                          // Beschriftung bündig über den Zahlen steht.
                          sx={ZAHL_SPALTEN.has(s.key) ? { flexDirection: 'row-reverse' } : undefined}
                        >
                          {s.label}
                        </TableSortLabel>
                      )}
                    </TableCell>
                  ))}
                  <TableCell align="right">Aktion</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {zeilen.map((z) => {
                  const direkt = z.quelle === 'easyfin';
                  const anbieter = z?.produktAnbieter?.name ?? z?.anbieterName ?? 'Angebot';
                  // Zeilen ohne Pricing (Blanko, gewerblicher Direktweg) haben
                  // kein rechenbares Detail — sie bleiben unklickbar, statt ein
                  // Modal mit erfundenen Zahlen zu öffnen.
                  const hatDetail = !!zeileAlsAngebot(z);
                  const bausteine = angebotsBausteine(z);
                  const flagge = zeilenFlagge(z, signale, gegen.zeilenKey);
                  const aufgeklappt = Boolean(detailsOffen[z.zeilenKey]);
                  return (
                    <React.Fragment key={z.zeilenKey}>
                      <TableRow
                        hover
                        onClick={hatDetail ? () => setDetailZeile(z) : undefined}
                        sx={{
                          ...(direkt ? { bgcolor: 'var(--ef-flaeche)' } : null),
                          cursor: hatDetail ? 'pointer' : 'default'
                        }}
                      >
                        {/* EP2-Detailbausteine aufklappen (Martin 21.08.2026). */}
                        <TableCell sx={{ width: 34, p: 0.5 }} onClick={(e) => e.stopPropagation()}>
                          {bausteine.length > 0 && (
                            <IconButton
                              size="small"
                              aria-label={aufgeklappt ? 'Details einklappen' : 'Details ausklappen'}
                              onClick={() =>
                                setDetailsOffen((o) => ({ ...o, [z.zeilenKey]: !o[z.zeilenKey] }))
                              }
                            >
                              <Icon
                                icon={aufgeklappt ? 'tabler:minus' : 'tabler:plus'}
                                width={15}
                              />
                            </IconButton>
                          )}
                        </TableCell>
                        {/* Haken und Aktionsknöpfe dürfen die Zeile nicht öffnen. */}
                        <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            size="small"
                            checked={auswahl.includes(z.zeilenKey)}
                            onChange={() => zeileUmschalten(z.zeilenKey)}
                            inputProps={{ 'aria-label': `${anbieter} für den Versand auswählen` }}
                            sx={{ color: KH24.primaer, '&.Mui-checked': { color: KH24.primaer } }}
                          />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" alignItems="center" gap={1}>
                            <AnbieterLogo zeile={z} />
                            <Box>
                              <Typography fontSize={14} fontWeight={700} color={KH24.dunkel}>
                                {z?.produktAnbieter?.name ?? z?.anbieterName ?? '—'}
                              </Typography>
                              <Typography fontSize={13.5} color="text.secondary">
                                {direkt
                                  ? z.wegLabel
                                  : `${z?.pool?.label ?? 'EP2'} (${z?.pool?.caseId ?? ''})${
                                      plaketteJeFall.get(String(z?.pool?.caseId ?? ''))
                                        ? ` · Plakette ${plaketteJeFall.get(
                                            String(z?.pool?.caseId ?? '')
                                          )}`
                                        : ''
                                    }`}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        {/* Status als EIGENE Spalte (Martin 24.08.2026: „die
                            stages bitte in grafisch untereinander, ggf. in einer
                            eigenen spalte") — die Chips standen am Anbieternamen
                            und rissen die Zeilen optisch auseinander. */}
                        <TableCell sx={{ width: 128 }}>
                          {flagge ? (
                            <Tooltip title={flagge.titel}>
                              <Chip
                                size="small"
                                icon={
                                  <Icon
                                    icon={
                                      flagge.art === 'abgewiesen'
                                        ? 'tabler:circle-x'
                                        : flagge.art === 'befuerwortet'
                                          ? 'tabler:thumb-up'
                                          : 'tabler:signature'
                                    }
                                    width={12}
                                  />
                                }
                                label={flagge.label}
                                sx={{
                                  height: 24,
                                  fontSize: 12.5,
                                  color: '#fff',
                                  bgcolor: flagge.farbe,
                                  '& .MuiChip-icon': { color: '#fff' }
                                }}
                              />
                            </Tooltip>
                          ) : (
                            <Typography fontSize={14} color="text.disabled">
                              —
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell sx={ZAHL_SX}>
                          <Typography fontSize={14} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                            {z.sollZins == null ? '—' : `${pz(z.sollZins)} / ${pz(z.effektivZins)}`}
                          </Typography>
                        </TableCell>
                        {/* Monatsrate = Ergebniswert der Zeile, deutlich gesetzt. */}
                        <TableCell sx={{ ...ZAHL_SX, fontWeight: 700, color: FARBE.primaerDunkel }}>
                          {eur(z.rateMonatlich)}
                        </TableCell>
                        <TableCell sx={ZAHL_SX}>
                          {pz(z?.beleihung?.['0']?.auslauf ?? z?.beleihungsAuslauf)}
                        </TableCell>
                        <TableCell sx={ZAHL_SX}>{eur(z.darlehensSumme)}</TableCell>
                        <TableCell sx={ZAHL_SX}>
                          {zinsBindungText(z)}
                        </TableCell>
                        {/* Provision nur in der Berateransicht — Direkt-/Blanko-
                          zeilen kennen keine EP2-Provision und zeigen „—". */}
                        {provisionState && (
                          <TableCell sx={ZAHL_SX}>
                            {pz(z.provisionKundenbetreuerRelativ)}
                          </TableCell>
                        )}
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{deDatum(z.annahmeFrist)}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            variant="outlined"
                            label={direkt ? 'ohne EP2' : 'EP2'}
                            sx={{
                              height: 24,
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: FARBE.primaer,
                              borderColor: FARBE.primaer,
                              bgcolor: direkt ? 'var(--ef-ton-blau, #eff6ff)' : 'transparent'
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                          {direkt ? (
                            // Blankozeilen tragen ihre Kondition jetzt selbst
                            // (Martin 06.08.2026: „nicht verlinken auf den
                            // Blankorechner"). Sie werden eingereicht wie jede
                            // andere Direktzeile — aber nur, wenn zum Institut
                            // ein Kontakt hinterlegt ist; sonst liefe der Knopf
                            // in einen leeren Dialog.
                            z.weg === 'blanko' && !z.einreichKontakte?.kontakte?.length ? (
                              <Tooltip
                                title={`${z.produktName}${
                                  z.tarifCode ? ` · ${z.tarifCode}` : ''
                                } — kein Einreichkontakt hinterlegt`}
                              >
                                <Chip
                                  size="small"
                                  label="ohne Grundschuld"
                                  sx={{
                                    height: 24,
                                    fontSize: 12.5,
                                    color: KH24.dunkel,
                                    border: `1px solid ${KH24.rahmen}`,
                                    bgcolor: KH24.flaeche
                                  }}
                                />
                              </Tooltip>
                            ) : (
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() => setEinreichZeile(z)}
                                startIcon={<Icon icon="tabler:mail-forward" width={14} />}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: 14,
                                  bgcolor: KH24.sekundaer,
                                  '&:hover': { bgcolor: FARBE.primaerDunkel }
                                }}
                              >
                                Einreichen
                              </Button>
                            )
                          ) : (
                            <Tooltip
                              title={
                                merken[z.zeilenKey] === 'ok'
                                  ? 'Merkung aufheben'
                                  : 'Angebot in EP2 merken'
                              }
                            >
                              <span>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  disabled={merken[z.zeilenKey] === 'laedt'}
                                  onClick={() =>
                                    merken[z.zeilenKey] === 'ok'
                                      ? angebotEntmerken(z)
                                      : angebotMerken(z)
                                  }
                                  startIcon={
                                    merken[z.zeilenKey] === 'laedt' ? (
                                      <CircularProgress size={12} />
                                    ) : (
                                      <Icon
                                        icon={
                                          merken[z.zeilenKey] === 'ok'
                                            ? 'tabler:star-filled'
                                            : 'tabler:star'
                                        }
                                        width={14}
                                      />
                                    )
                                  }
                                  sx={{
                                    textTransform: 'none',
                                    fontSize: 14,
                                    color: KH24.primaer,
                                    borderColor: KH24.primaer
                                  }}
                                >
                                  {merken[z.zeilenKey] === 'ok' ? 'Gemerkt' : 'Merken'}
                                </Button>
                              </span>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                      {aufgeklappt && bausteine.length > 0 && (
                        <TableRow>
                          <TableCell colSpan={99} sx={{ py: 1.25, bgcolor: KH24.flaeche }}>
                            {bausteine.map((b, bi) => (
                              <Box
                                key={'bs-' + z.zeilenKey + '-' + bi}
                                sx={{
                                  mt: bi ? 1 : 0,
                                  p: 1.25,
                                  border: '1px solid ' + KH24.rahmen,
                                  borderRadius: '6px',
                                  bgcolor: '#fff'
                                }}
                              >
                                <Stack direction="row" alignItems="baseline" gap={1} mb={0.5}>
                                  <Icon
                                    icon={
                                      b.art === 'bauspar' ? 'tabler:building-bank' : 'tabler:coins'
                                    }
                                    width={14}
                                  />
                                  <Typography fontSize={13.5} fontWeight={700}>
                                    {b.titel}
                                  </Typography>
                                  {b.anbieter ? (
                                    <Typography fontSize={14} color="text.secondary">
                                      {b.anbieter}
                                    </Typography>
                                  ) : null}
                                </Stack>
                                <Box
                                  sx={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                                    columnGap: 2,
                                    rowGap: 0.5
                                  }}
                                >
                                  {b.zeilen.map((paar) => (
                                    <Box key={paar.label}>
                                      <Typography fontSize={13.5} color="text.secondary">
                                        {paar.label}
                                      </Typography>
                                      <Typography
                                        fontSize={13.5}
                                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                                      >
                                        {paar.wert}
                                      </Typography>
                                    </Box>
                                  ))}
                                </Box>
                              </Box>
                            ))}
                            {/* Produktoptionen/Sonderprodukte laut Bankenblatt
                                (Martin 01.10.2026) — nur intern, nicht im Kundenversand. */}
                            <ProduktOptionenBlock
                              anbieterNamen={[anbieter, ...bausteine.map((b) => b.anbieter)]}
                              dicht
                            />
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        )}

        {!laedt && !zeilen.length && (
          <Typography fontSize={14} color="text.secondary">
            {angebote.length
              ? 'Keine Angebote zur aktuellen Poolauswahl.'
              : 'Noch keine Angebote abgerufen — oben Pools wählen und „Aktualisieren" klicken.'}
          </Typography>
        )}
      </Box>

      <EinreichungModal
        zeile={einreichZeile}
        offen={!!einreichZeile}
        onSchliessen={() => setEinreichZeile(null)}
        caseId={id}
        fallNummer={fallNummer}
        vermittler={vermittler}
      />

      <VersandModal
        zeilen={gewaehlteZeilen}
        offen={versandOffen}
        onSchliessen={() => setVersandOffen(false)}
        kunde={kunde}
        fallNummer={fallNummer}
        vermittler={vermittler}
        caseId={caseId ?? id}
        daten={daten}
      />

      {/* onBibiAnreichern wird bewusst NICHT gereicht: die Anreicherungsroute
          gehört zum Abschlusspanel. Ohne die Prop blendet das Modal den Knopf
          selbst aus. */}
      <AngebotDetailModal
        offen={!!detailAngebot}
        onSchliessen={() => setDetailZeile(null)}
        angebot={detailAngebot}
        bausteine={angebotsBausteine(detailZeile)}
        anbieterNamen={[
          detailZeile?.produktAnbieter?.name ?? detailZeile?.anbieterName ?? '',
          ...angebotsBausteine(detailZeile).map((b) => b.anbieter)
        ]}
        haushalt={haushalt}
        caseId={caseId ?? id}
        onAngebotWaehlen={(aktion) => {
          // „Angebot wählen" setzt den Versand-Haken der Zeile. Die
          // Selbstauskunft-Aktion des Dokumente-Reiters bleibt dem
          // Abschlusspanel vorbehalten und wird hier nicht bedient.
          const schluessel = detailZeile?.zeilenKey;
          if (aktion !== 'waehlen' || !schluessel) return;
          setAuswahl((prev) => (prev.includes(schluessel) ? prev : [...prev, schluessel]));
          setDetailZeile(null);
        }}
      />
    </Box>
  );
}
