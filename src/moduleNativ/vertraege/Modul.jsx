/**
 * ── Verträge-Bereich der Kundenansicht ───────────────────────────────────────
 *
 * Ersetzt das „Coming soon" hinter dem Sidebar-Punkt „Verträge"
 * (src/views/components/CustomerMenu.jsx → /customers/[id]/vertrage).
 *
 * Übernahme von easyhypo/pages/kunden/[id].jsx (Vertragsliste Z. 636-664,
 * Anlage-Flow Z. 666-688) — Beschriftungen WÖRTLICH:
 *   Kopf „Verträge" + Button „+ Vertrag / Antrag anlegen"
 *   3er-Tab-Leiste mit Zählern: Aktiv (Default) · Storniert · Mitversichert
 *   Zeile: Sparten-Initial · „{gesellschaft} · {produkt|Sparte}" ·
 *          „{Sparte}[ · {objekt}][ · {nummer}]" · Beitrag + Zahlweise · „›"
 *   Leerzustand „Keine {aktiv|storniert|mitversichert}en Verträge erfasst."
 *   Fusszeile „Bruttojahresbeitrag: <b>{x} EUR</b>"
 *   Anlage: drei Karten „Servicierter Antrag" / „Eigener Antrag" /
 *   „Fremdvertrag" mit den Original-Texten und CTAs.
 *
 * ZUSATZ: Herkunfts-Chip je Vertrag (blau direkt / AMEISE / manuell). Solange
 * der Kunde keinem Bestandskunden zugeordnet ist, steht statt der Liste der
 * Hinweis mit den Kandidaten des Signalabgleichs — es wird nichts geraten und
 * nichts automatisch geschrieben.
 *
 * IMPORT PER BLAU-DIREKT-NUMMER (Martin 02.10.2026, Fall „Azeem Ahmad Sheikh"):
 * Der Signalabgleich findet nur, was schon im Bestandsspiegel liegt. Kennt der
 * Vermittler die blau-direkt-Kundennummer, holt „Aus blau direkt importieren"
 * den Kunden samt Verträgen und hängt ihn DETERMINISTISCH an
 * (POST /api/blaudirekt/import-bruecke). Der Bestandsabgleich ÜBER ALLE KUNDEN
 * (AbgleichPanel) stand bis dahin hier in der Kundenakte und zeigte fremde
 * Kunden — er lebt nur noch unter Einstellungen → blau direkt.
 *
 * DIREKT-ZUORDNUNG (Martins Auftrag, verbatim, 30.07.2026): „wieso steht hier
 * etwas von easyhypo, die daten ziehen wir doch direkt aus blaudirekt in easyfin
 * bitte direkt die verträge aus blau hier dem kunden zusortieren". Jeder Kandidat
 * hat deshalb einen Knopf „Zuordnen" (POST /api/vertraege/bruecke, EINE Brücke je
 * Klick). Bei Match-Güte „unsicher" erst nach Bestätigungsdialog MIT Offenlegung
 * der Signale (zuordnung.js → unsicherHinweis). Steht schon eine andere
 * Zuordnung, antwortet die Route 409 — dann zeigt der Dialog die bestehende
 * Zuordnung, und nur ein ausdrückliches „Ja" hängt um. Nach Erfolg werden die
 * Verträge des Kunden sofort nachgeladen.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { toast } from 'react-toastify';

import { ameiseKundeLink } from './ameiseLink';
import {
  bestandsdokumenteLaden,
  bestandSyncKunde,
  brueckeLaden,
  brueckeSetzen,
  dokumenteZuordnen,
  dokumentVertragSetzen,
  importBrueckeAnlegen,
  vertraegeLaden,
  vertragKiAuslese
} from './datenquelle';
import { istKundendokument } from './dokumentZuordnung';
import { getSparte, gruppiereNachSpartenGruppe } from './sparten';
import VertragDetail from './VertragDetail';
import VertragFormular from './VertragFormular';
import {
  herkunftVon,
  istFremdbetreut,
  jahresbeitrag,
  STATUS_FARBEN,
  statusFeinLabel,
  VERTRAGSTYPEN,
  zahlweiseLabel
} from './vertragMeta';
import { unsicherHinweis } from './zuordnung';
import ModulKopf from '../gemeinsam/ModulKopf';

/**
 * Die Listen-Reiter mit ihrem Status-Filter. Seit 06.08.2026 erscheinen ALLE
 * Stati (Martins Auftrag: „Bitte auch die Stati der Verträge darstellen …
 * in beantragung") — vorher fielen beantragt/ruhend in keinen Reiter.
 */
const REITER = [
  { key: 'aktiv', label: 'Aktiv', leer: 'aktiven' },
  { key: 'beantragt', label: 'Beantragt', leer: 'beantragten' },
  { key: 'ruhend', label: 'Beitragsfrei / Ruhend', leer: 'beitragsfreien' },
  { key: 'storniert', label: 'Storniert', leer: 'stornierten' },
  { key: 'mitversichert', label: 'Mitversichert', leer: 'mitversicherten' }
];

const euro = (n) => `${Number(n || 0).toLocaleString('de-DE')} €`;

function VertragZeile({ v, onOeffnen }) {
  const spLabel = getSparte(v.sparte)?.label ?? v.sparte ?? 'Vertrag';
  const herkunft = herkunftVon(v);
  // Feiner Status (AMEISE-Label, z. B. „Beitragsfrei", „Aktiv (DV)",
  // „In Bestandsübertragung", „Aktiv ohne Betreuung") — Farbe je Grob-Status.
  const status = statusFeinLabel(v);

  return (
    <Card
      onClick={() => onOeffnen(v)}
      title="Vertragsansicht öffnen"
      sx={{ p: 2, mb: 1, cursor: 'pointer', '&:hover': { backgroundColor: 'var(--ef-flaeche)' } }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* Gesellschafts-Logo (Martins Auftrag 06.08.2026: „alle logos der
          Versicherunge und sonstigen Institute immer neben den Informationen
          anzeigen") — der Endpunkt liefert IMMER ein Bild: Marken-SVG,
          Favicon oder Initialen-Platzhalter (siehe /api/bibi/banken/logo). */}
        <Box
          component="img"
          alt={v.gesellschaft ?? spLabel}
          src={`/api/bibi/banken/logo?name=${encodeURIComponent(v.gesellschaft ?? spLabel)}`}
          sx={{
            width: 36,
            height: 36,
            borderRadius: '8px',
            border: '1px solid var(--ef-rahmen)',
            objectFit: 'contain',
            backgroundColor: 'var(--ef-karte)',
            flexShrink: 0
          }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography as="p" variant="label2">
            {v.gesellschaft ?? '—'} · {v.produkt ?? spLabel}
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            {spLabel}
            {v.objekt ? ` · ${v.objekt}` : ''}
            {v.nummer ? ` · ${v.nummer}` : ''}
          </Typography>
        </Box>
        {/* Spaltenraster (Martin 12.08.2026, verbatim: „bitte ordentlich in
            Spalten untereinander") — feste Breiten, damit Status, Herkunft
            und Beitrag über alle Zeilen fluchten; der Bestandsübertragungs-
            Hinweis wohnt in der Statusspalte, statt das Raster zu verschieben. */}
        <Stack sx={{ width: 185, flexShrink: 0 }} alignItems="flex-start" gap={0.5}>
          <Chip
            size="small"
            label={status.label}
            sx={{ backgroundColor: status.farbe, color: 'var(--ef-karte)', fontWeight: 700 }}
          />
          {v.bestandsuebertragung && (
            <Chip
              size="small"
              variant="outlined"
              label="Bestandsübertragung"
              sx={{ borderColor: '#b26a00', color: '#b26a00' }}
            />
          )}
        </Stack>
        <Box sx={{ width: 100, flexShrink: 0 }}>
          <Chip
            size="small"
            variant="outlined"
            label={herkunft.label}
            sx={{ borderColor: herkunft.farbe, color: herkunft.farbe }}
          />
        </Box>
        <Box sx={{ textAlign: 'right', width: 120, flexShrink: 0 }}>
          <Typography as="p" variant="label2">
            {v.beitrag ? euro(v.beitrag) : '—'}
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            {zahlweiseLabel(v.zahlweise)}
          </Typography>
        </Box>
        <Icon icon="mdi:chevron-right" width={20} />
      </Box>
    </Card>
  );
}

export default function VertraegeModul({
  externeKundeId,
  kundenProfil = {},
  profilFehler = false
}) {
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [bruecke, setBruecke] = useState(null);
  const [vertraege, setVertraege] = useState([]);
  const [reiter, setReiter] = useState('aktiv');
  const [ansicht, setAnsicht] = useState('liste'); // liste | typ | formular
  const [formTyp, setFormTyp] = useState(null);
  const [detail, setDetail] = useState(null);
  /** blau-direkt-Kundennummer für den Direktimport (nur ohne Zuordnung sichtbar). */
  const [bdNummer, setBdNummer] = useState('');
  const [bdImportLaeuft, setBdImportLaeuft] = useState(false);
  /** Hinweisdialog „Verträge über PSD auslesen" (Funktion in Vorbereitung). */
  const [psdOffen, setPsdOffen] = useState(false);
  /** Kandidat, der wegen Güte „unsicher" erst bestätigt werden muss. */
  const [bestaetigung, setBestaetigung] = useState(null);
  /** 409 der Route: es steht schon eine ANDERE Zuordnung. */
  const [konflikt, setKonflikt] = useState(null);
  /** kundeId, die gerade geschrieben wird (sperrt nur diese Zeile). */
  const [schreibt, setSchreibt] = useState('');
  /** Bestandsdokumente des Kunden (kundedocuments) für die Anzeige je Vertrag. */
  const [dokumente, setDokumente] = useState([]);
  const [zuordnenLaeuft, setZuordnenLaeuft] = useState(false);
  /** Vertrags-Id, deren KI-Auslese gerade läuft (sperrt nur diesen Knopf). */
  const [kiLaeuftId, setKiLaeuftId] = useState('');

  const laden_ = useCallback(async () => {
    if (!externeKundeId) return;
    setLaden(true);
    setFehler('');
    try {
      const b = await brueckeLaden(externeKundeId, kundenProfil);
      setBruecke(b);
      if (b?.verknuepft) {
        const d = await vertraegeLaden(externeKundeId);
        setVertraege(d?.data ?? []);
        // Dokumente sind Komfort — ein Fehler hier reisst die Verträge nicht ab.
        const doks = await bestandsdokumenteLaden(externeKundeId).catch(() => null);
        setDokumente(doks?.data ?? []);
      } else {
        setVertraege([]);
        setDokumente([]);
      }
    } catch (e) {
      setFehler(e?.message || 'Verträge konnten nicht geladen werden');
    } finally {
      setLaden(false);
    }
    // kundenProfil ist ein neu erzeugtes Objekt je Render — bewusst nicht in den Deps.
  }, [externeKundeId]);

  useEffect(() => {
    laden_();
  }, [laden_]);

  /**
   * Lazy-Vertragssync: ist der Kunde mit einem AMEISE-Bestandskunden verknüpft,
   * werden dessen Verträge EINMAL je Seitenaufruf frisch aus blau direkt
   * gezogen (Server drosselt über blaudirektSyncAt). Best-effort — ohne
   * AMEISE-Anbindung oder bei Fehlern bleibt die Ansicht unverändert.
   */
  const syncGestartet = useRef(false);
  useEffect(() => {
    if (syncGestartet.current) return;
    if (!bruecke?.verknuepft) return;
    if (!String(bruecke?.kunde?.legacyId ?? '').startsWith('blaudirekt:')) return;
    syncGestartet.current = true;
    (async () => {
      try {
        const s = await bestandSyncKunde(externeKundeId);
        if (s?.synchronisiert) {
          const d = await vertraegeLaden(externeKundeId);
          setVertraege(d?.data ?? []);
        }
      } catch {
        /* Sync ist Komfort — die Ansicht zeigt weiter den letzten Stand. */
      }
    })();
  }, [bruecke, externeKundeId]);

  /**
   * Einen Kandidaten zuordnen. Schreibt GENAU EINE Brücke; bei 409 (es steht
   * schon eine andere Zuordnung) öffnet sich der Änderungsdialog, der die
   * bestehende Zuordnung zeigt — nur von dort aus wird mit `uebersteuern`
   * umgehängt. Nach Erfolg werden Brücke und Verträge sofort nachgeladen.
   */
  async function zuordnen(kandidat, { uebersteuern = false } = {}) {
    if (!kandidat?.kundeId) return;
    setSchreibt(kandidat.kundeId);
    setFehler('');
    try {
      const d = await brueckeSetzen({
        externeKundeId,
        kundeId: kandidat.kundeId,
        uebersteuern,
        profil: kundenProfil
      });
      setBestaetigung(null);
      setKonflikt(null);
      toast.success(
        d?.aktion === 'unveraendert'
          ? 'Zuordnung bestand bereits — Verträge werden geladen'
          : `${kandidat.anzeige} zugeordnet — Verträge werden geladen`
      );
      await laden_();
    } catch (e) {
      setBestaetigung(null);
      if (e?.status === 409 && e?.daten?.bestehend) {
        setKonflikt({ kandidat, bestehend: e.daten.bestehend, meldung: e.message });
      } else {
        setFehler(e?.message || 'Zuordnung fehlgeschlagen');
      }
    } finally {
      setSchreibt('');
    }
  }

  /**
   * Kunde per blau-direkt-Nummer importieren und zuordnen. Die Nummer gibt der
   * Vermittler selbst ein — damit ist die Zuordnung eindeutig, kein Signal-
   * Raten. Eine bestehende ANDERE Zuordnung bleibt unangetastet (Route).
   */
  async function ausBlauDirektImportieren() {
    const nummer = bdNummer.replace(/\D/g, '');
    if (nummer.length < 6) {
      toast.error('Bitte die blau-direkt-Kundennummer eingeben (mind. 6 Ziffern).');

      return;
    }
    setBdImportLaeuft(true);
    setFehler('');
    try {
      const d = await importBrueckeAnlegen({
        externeKundeId,
        blaudirektId: nummer,
        profil: kundenProfil
      });
      if (d?.hinweis) toast.info(d.hinweis);
      else {
        toast.success(
          `Aus blau direkt importiert${
            d?.vertraege ? ` — ${d.vertraege.neu + d.vertraege.aktualisiert} Verträge` : ''
          }`
        );
      }
      setBdNummer('');
      await laden_();
    } catch (e) {
      setFehler(e?.message || 'Import aus blau direkt fehlgeschlagen');
    } finally {
      setBdImportLaeuft(false);
    }
  }

  /** Treffer werden direkt geschrieben, „unsicher" erst nach Offenlegung. */
  function zuordnenKlick(kandidat) {
    if (kandidat?.stufe === 'match') zuordnen(kandidat);
    else setBestaetigung(kandidat);
  }

  /* ── Dokument→Vertrag-Zuordnung + KI-Auslese ────────────────────────── */

  async function dokumenteNachladen() {
    const doks = await bestandsdokumenteLaden(externeKundeId).catch(() => null);
    setDokumente(doks?.data ?? []);
  }

  /** Auto-Zuordnung aller offenen Dokumente — nur eindeutige Signale. */
  async function dokumenteZuordnenKlick() {
    setZuordnenLaeuft(true);
    try {
      const d = await dokumenteZuordnen(externeKundeId);
      toast.success(
        `${d?.zugeordnet ?? 0} von ${d?.geprueft ?? 0} Dokumenten zugeordnet` +
          (d?.offen
            ? ` — ${d.offen} ohne eindeutigen Vertrag (im Vertrag manuell zuordenbar)`
            : '') +
          (d?.kundendokumente ? ` — ${d.kundendokumente} Maklerdokumente bleiben am Kunden` : '')
      );
      await dokumenteNachladen();
    } catch (e) {
      toast.error(e?.message || 'Dokument-Zuordnung fehlgeschlagen');
    } finally {
      setZuordnenLaeuft(false);
    }
  }

  /** Ein offenes Dokument von Hand einem Vertrag zuordnen. */
  async function manuellZuordnen(dokumentId, vertragId) {
    try {
      await dokumentVertragSetzen(dokumentId, vertragId);
      toast.success(vertragId ? 'Dokument zugeordnet' : 'Zuordnung entfernt');
      await dokumenteNachladen();
    } catch (e) {
      toast.error(e?.message || 'Zuordnung fehlgeschlagen');
    }
  }

  /**
   * KI-Auslese EINES Vertrags: Server liest die zugeordneten Dokumente aus und
   * ergänzt ausschliesslich leere Vertragsfelder (nichts wird überschrieben).
   */
  async function kiAuslese(v) {
    setKiLaeuftId(String(v._id));
    try {
      const d = await vertragKiAuslese(v._id);
      const erg = d?.data?.ergaenzt ?? [];
      toast.success(
        erg.length
          ? `KI-Auslese: ${erg.length} Feld${erg.length === 1 ? '' : 'er'} ergänzt (${erg.join(', ')})`
          : 'KI-Auslese fertig — keine leeren Felder zu ergänzen'
      );
      (d?.data?.hinweise ?? []).slice(0, 3).forEach((h) => toast.info(h));
      // Liste UND offene Vertiefung mit den ergänzten Feldern aktualisieren.
      const frisch = await vertraegeLaden(externeKundeId);
      setVertraege(frisch?.data ?? []);
      const neu = (frisch?.data ?? []).find((x) => String(x._id) === String(v._id));
      if (neu) setDetail((prev) => (prev && String(prev._id) === String(v._id) ? neu : prev));
    } catch (e) {
      toast.error(e?.message || 'KI-Auslese fehlgeschlagen');
    } finally {
      setKiLaeuftId('');
    }
  }

  const nachStatus = useMemo(() => {
    const raus = { aktiv: [], beantragt: [], ruhend: [], storniert: [], mitversichert: [] };
    for (const v of vertraege) {
      // Jeder Status hat seinen Reiter — nichts fällt mehr unter den Tisch.
      (raus[v.status] ?? raus.aktiv).push(v);
    }

    return raus;
  }, [vertraege]);

  const liste = nachStatus[reiter] ?? [];
  const jahresBeitrag = useMemo(
    () => nachStatus.aktiv.reduce((s, v) => s + jahresbeitrag(v), 0),
    [nachStatus]
  );

  /** Dokumente je Vertrag; ohne vertragId → manueller Zuordnungsblock unten. */
  const dokumenteJeVertrag = useMemo(() => {
    const m = new Map();
    for (const d of dokumente) {
      if (!d.vertragId) continue;
      if (!m.has(d.vertragId)) m.set(d.vertragId, []);
      m.get(d.vertragId).push(d);
    }

    return m;
  }, [dokumente]);
  // Ohne Makler↔Kunde-Dokumente (Maklervertrag/-vollmacht, GwG …) — die
  // gehören zum Kunden und sind kein Zuordnungskandidat (Martin, 07.08.2026).
  const dokumenteOffen = useMemo(
    () => dokumente.filter((d) => !d.vertragId && !istKundendokument(d)),
    [dokumente]
  );

  // Spinner nur, solange noch nichts angezeigt werden kann. Beim Nachladen
  // hinter einer offenen Vertragsvertiefung würde er die Ansicht abreissen.
  if (laden && !detail) {
    return (
      <Stack alignItems="center" py={6}>
        <CircularProgress size={28} />
      </Stack>
    );
  }

  /* ── Vertragsvertiefung ─────────────────────────────────────────────── */
  if (detail) {
    return (
      <VertragDetail
        vertrag={detail}
        dokumente={dokumenteJeVertrag.get(String(detail._id)) ?? []}
        offeneDokumente={dokumenteOffen}
        onKiAuslese={kiAuslese}
        kiLaeuft={kiLaeuftId === String(detail._id)}
        onDokumentZuordnen={(dokumentId) => manuellZuordnen(dokumentId, String(detail._id))}
        onZuordnungLoesen={(dokumentId) => manuellZuordnen(dokumentId, null)}
        onBack={() => setDetail(null)}
        onChanged={(nv) => {
          setDetail(nv);
          laden_();
          toast.success('Vertrag gespeichert');
        }}
        onDeleted={() => {
          setDetail(null);
          laden_();
          toast.success('Vertrag gelöscht');
        }}
      />
    );
  }

  /* ── Anlage: Typ wählen ─────────────────────────────────────────────── */
  if (ansicht === 'typ') {
    return (
      <Box>
        <Typography as="p" variant="body2" color="text.secondary" mb={2}>
          <Box
            component="span"
            onClick={() => setAnsicht('liste')}
            sx={{ cursor: 'pointer', color: 'primary.main' }}
          >
            Verträge
          </Box>{' '}
          / Typ wählen
        </Typography>
        <Grid container spacing={3}>
          {VERTRAGSTYPEN.map((vt) => (
            <Grid item xs={12} md={4} key={vt.value}>
              <Card sx={{ p: 3, height: '100%' }}>
                <Typography as="p" variant="label1">
                  {vt.label}
                </Typography>
                <Typography
                  as="p"
                  variant="body2"
                  color="text.secondary"
                  sx={{ minHeight: 86, mt: 1 }}
                >
                  {vt.beschreibung}
                </Typography>
                <Button
                  fullWidth
                  variant={vt.value === 'fremd' ? 'contained' : 'outlined'}
                  onClick={() => {
                    setFormTyp(vt.value);
                    setAnsicht('formular');
                  }}
                >
                  {vt.cta}
                </Button>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  /* ── Anlage: Formular ───────────────────────────────────────────────── */
  if (ansicht === 'formular' && formTyp) {
    return (
      <VertragFormular
        externeKundeId={externeKundeId}
        kundenProfil={kundenProfil}
        vertragstyp={formTyp}
        onSaved={() => {
          setFormTyp(null);
          setAnsicht('liste');
          laden_();
          toast.success('Vertrag gespeichert');
        }}
        onCancel={() => {
          setFormTyp(null);
          setAnsicht('typ');
        }}
      />
    );
  }

  /* ── Liste ──────────────────────────────────────────────────────────── */
  // Signal-Offenlegung des unsicheren Kandidaten (reine Funktion, zuordnung.js).
  /** Sprungziel in der AMEISE — null, sobald der Kunde nicht aus dem Bestand kommt. */
  const ameiseLink = bruecke?.verknuepft ? ameiseKundeLink(bruecke?.kunde?.legacyId) : null;
  const offenlegung = bestaetigung ? unsicherHinweis(bestaetigung, kundenProfil) : null;
  const datum = (w) => (w ? new Date(w).toLocaleDateString('de-DE') : '');

  return (
    <Box>
      <ModulKopf
        modul="vertraege"
        icon="tabler:file-certificate"
        titel="Verträge"
        untertitel="Bestandsverträge aus blau direkt und der AMEISE, PSD-Auslese und manuell angelegte Anträge"
        // Oben rechts stehen zwei Knöpfe in EINER Reihe auf gleicher Höhe:
        // der Absprung und die Hauptaktion. Die drei Beschaffungswege sitzen
        // unten auf der gemalten Glasleiste (Martin 20.08.2026: „button oben
        // im logo nicht zu erkennen") — fünf Knöpfe in einer Reihe brachen
        // über den Biberkopf und verschwanden im hellen Motiv.
        aktionen={
          <>
            {/* Sprung in die AMEISE — erscheint nur bei Bestandskunden aus blau
              direkt. Der Session-Proxy der AMEISE meldet den Makler an (bzw.
              nutzt seine bestehende Sitzung) und landet auf dem Kunden;
              siehe ameiseLink.js. */}
            {ameiseLink && (
              <Button
                size="small"
                variant="outlined"
                component="a"
                href={ameiseLink}
                target="_blank"
                rel="noopener noreferrer"
                title="Per SSO in der AMEISE öffnen — der Absprung meldet den Makler mit an"
                startIcon={<Icon icon="mdi:open-in-new" />}
              >
                In der AMEISE öffnen
                {/* „SSO" bleibt sichtbar (Martin 10.08.2026: der Knopf meldet
                  den Makler mit an, ist also kein reiner Link) — steht seit
                  20.08.2026 aber als Kürzel-Pille IM Knopf statt als eigene
                  Zeile darüber. Als Überschrift machte es die Glaspille des
                  Kopfes zweizeilig, das Kürzel saß eingequetscht auf ihrer
                  Oberkante und stieß an den Bandrand. */}
                <Typography
                  component="span"
                  variant="caption"
                  sx={{
                    ml: 0.75,
                    px: 0.6,
                    borderRadius: 999,
                    bgcolor: 'rgba(255,255,255,.22)',
                    fontSize: 12,
                    fontWeight: 700,
                    lineHeight: 1.7,
                    letterSpacing: '0.08em'
                  }}
                >
                  SSO
                </Typography>
              </Button>
            )}
            {/* Manuelles Anlegen ist IMMER möglich — ohne Brücke legt der Server
              sie beim Speichern automatisch an (Martins Auftrag 06.08.2026). */}
            <Button
              size="small"
              variant="contained"
              startIcon={<Icon icon="mdi:plus" />}
              onClick={() => setAnsicht('typ')}
            >
              Vertrag / Antrag anlegen
            </Button>
          </>
        }
        // Auf der gemalten Glasleiste: alles, was Verträge INS Modul holt.
        // Der Grund dort ist fast weiß, der ModulKopf färbt die Knöpfe
        // deshalb in Markenblau — lesbar, ohne das Motiv zu überdecken.
        // Kurze Beschriftungen, weil links neben den Biberpfoten nur rund
        // 500 px frei sind; die volle Bedeutung steht im title.
        werkzeuge={
          <>
            {bruecke?.verknuepft && (
              <Button
                size="small"
                variant="text"
                disabled={zuordnenLaeuft}
                title="Kundendokumente automatisch den passenden Verträgen zuordnen"
                startIcon={
                  zuordnenLaeuft ? <CircularProgress size={14} /> : <Icon icon="mdi:file-link" />
                }
                onClick={dokumenteZuordnenKlick}
              >
                Dokumente zuordnen
              </Button>
            )}
            <Button
              size="small"
              variant="text"
              title="Verträge über PSD (Kontoumsätze) auslesen"
              startIcon={<Icon icon="mdi:bank-transfer" />}
              onClick={() => setPsdOffen(true)}
            >
              PSD-Auslese
            </Button>
          </>
        }
      />

      {fehler && (
        <Typography as="p" variant="body2" color="error" mb={2}>
          {fehler}
        </Typography>
      )}

      {!bruecke?.verknuepft ? (
        <Card sx={{ p: 3 }}>
          <Typography as="p" variant="label1" mb={1}>
            Noch kein Bestandskunde zugeordnet
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary" mb={2}>
            Bestandsverträge (blau direkt / AMEISE) hängen am zentralen Kundenbestand — Kunde einmal
            zuordnen, danach erscheinen alle Verträge automatisch.
          </Typography>
          {bruecke?.vorschlaege?.length ? (
            <>
              <Typography as="p" variant="label2" mb={1}>
                Kandidaten aus dem Bestand:
              </Typography>
              {bruecke.vorschlaege.map((v) => (
                <Stack
                  key={v.kundeId}
                  direction="row"
                  alignItems="center"
                  gap={2}
                  sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}
                >
                  <Chip
                    size="small"
                    color={v.stufe === 'match' ? 'success' : 'warning'}
                    label={v.stufe === 'match' ? 'Treffer' : 'unsicher'}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography as="p" variant="label2">
                      {v.anzeige} {v.nummer ? `· ${v.nummer}` : ''}
                    </Typography>
                    <Typography as="p" variant="body2" color="text.secondary">
                      {v.begruendung}
                      {v.legacyId ? ` · ${v.legacyId}` : ''}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant={v.stufe === 'match' ? 'contained' : 'outlined'}
                    disabled={!!schreibt}
                    startIcon={
                      schreibt === v.kundeId ? (
                        <CircularProgress size={14} />
                      ) : (
                        <Icon icon="mdi:link-variant" />
                      )
                    }
                    onClick={() => zuordnenKlick(v)}
                  >
                    Zuordnen
                  </Button>
                </Stack>
              ))}
              <Typography as="p" variant="body2" color="text.disabled" mt={2}>
                „Zuordnen“ schreibt nur die Verknüpfung dieses Kunden. Am Vertragsbestand und am
                Kundenstamm wird nichts geändert.
              </Typography>
            </>
          ) : profilFehler ? (
            <Typography as="p" variant="body2" color="error">
              Kundenprofil konnte nicht geladen werden — ohne Profildaten kann der Abgleich keine
              Kandidaten vorschlagen. Bitte Seite neu laden oder erneut anmelden.
            </Typography>
          ) : (
            <Typography as="p" variant="body2" color="text.disabled">
              Kein Bestandskunde mit gemeinsamem Signal gefunden.
              {bruecke?.diagnose?.bestand === 0
                ? ' (Der Bestand ist noch leer — blau-direkt-Import ausstehend.)'
                : ''}
            </Typography>
          )}
          {/* Direktimport per Nummer — greift auch, wenn der Kunde noch gar
              nicht im Bestandsspiegel liegt (dann findet der Abgleich nichts). */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            gap={1.5}
            mt={3}
            pt={2}
            sx={{ borderTop: '1px solid #f0f0f0' }}
          >
            <TextField
              size="small"
              label="blau-direkt-Kundennummer"
              placeholder="z. B. 5009553820"
              value={bdNummer}
              onChange={(e) => setBdNummer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !bdImportLaeuft) ausBlauDirektImportieren();
              }}
              inputProps={{ inputMode: 'numeric' }}
              sx={{ minWidth: 240 }}
            />
            <Button
              variant="outlined"
              disabled={bdImportLaeuft || !bdNummer.trim()}
              startIcon={
                bdImportLaeuft ? <CircularProgress size={14} /> : <Icon icon="mdi:cloud-download" />
              }
              onClick={ausBlauDirektImportieren}
            >
              Aus blau direkt importieren
            </Button>
          </Stack>
          <Typography as="p" variant="body2" color="text.disabled" mt={1}>
            Holt den Kunden samt Verträgen und Dokumenten aus blau direkt und ordnet ihn diesem
            Kunden zu. Eine bestehende andere Zuordnung wird nicht verändert.
          </Typography>
        </Card>
      ) : (
        <>
          {/* Status-Verteilung wie in der AMEISE (Martins Auftrag 06.08.2026):
              gestapelter Balken + Prozent-Legende über alle Verträge. */}
          {vertraege.length > 0 && (
            <Box mb={2}>
              <Stack direction="row" sx={{ height: 14, borderRadius: '7px', overflow: 'hidden' }}>
                {REITER.filter((r) => nachStatus[r.key]?.length > 0).map((r) => (
                  <Box
                    key={r.key}
                    title={`${r.label}: ${nachStatus[r.key].length}`}
                    sx={{
                      width: `${(nachStatus[r.key].length / vertraege.length) * 100}%`,
                      backgroundColor: STATUS_FARBEN[r.key] ?? '#616161'
                    }}
                  />
                ))}
              </Stack>
              <Stack direction="row" gap={2} mt={0.75} flexWrap="wrap">
                {REITER.filter((r) => nachStatus[r.key]?.length > 0).map((r) => (
                  <Typography key={r.key} as="span" variant="body2" color="text.secondary">
                    <Box
                      component="span"
                      sx={{
                        display: 'inline-block',
                        width: 10,
                        height: 10,
                        borderRadius: '3px',
                        backgroundColor: STATUS_FARBEN[r.key] ?? '#616161',
                        mr: 0.75
                      }}
                    />
                    {Math.round((nachStatus[r.key].length / vertraege.length) * 100)} % {r.label} (
                    {nachStatus[r.key].length})
                  </Typography>
                ))}
              </Stack>
            </Box>
          )}
          <Tabs value={reiter} onChange={(_, v) => setReiter(v)} sx={{ mb: 2 }}>
            {REITER.map((r) => (
              <Tab
                key={r.key}
                value={r.key}
                label={`${r.label} ${nachStatus[r.key]?.length ?? 0}`}
              />
            ))}
          </Tabs>

          {liste.length ? (
            /* Nach den Sparten-GRUPPEN der Vertragsanlage gebündelt — gleiche
               Reihenfolge wie das Anlage-Dropdown (SPARTEN_GRUPPEN). Im
               Aktiv-Reiter zusätzlich zweigeteilt (Martin 12.08.2026,
               verbatim: „aktive verträge müssen in betreut vom makler und
               fremdbetreuung unterteilt werden") — Signal ist der AMEISE-
               Status X „aktiv ohne Betreuung" (istFremdbetreut). */
            (reiter === 'aktiv'
              ? [
                  {
                    titel: 'Betreut vom Makler',
                    teil: liste.filter((v) => !istFremdbetreut(v))
                  },
                  { titel: 'Fremdbetreuung', teil: liste.filter((v) => istFremdbetreut(v)) }
                ]
              : [{ titel: '', teil: liste }]
            )
              .filter((s) => s.teil.length > 0)
              .map((s) => (
                <Box key={s.titel || 'alle'} mb={3}>
                  {s.titel && (
                    <Stack direction="row" alignItems="center" gap={1.5} sx={{ mb: 1, mt: 3 }}>
                      <Icon
                        icon={
                          s.titel === 'Fremdbetreuung'
                            ? 'mdi:account-off-outline'
                            : 'mdi:account-check-outline'
                        }
                        width={18}
                      />
                      <Typography as="p" variant="h6">
                        {s.titel}
                      </Typography>
                      <Chip size="small" label={s.teil.length} />
                    </Stack>
                  )}
                  {gruppiereNachSpartenGruppe(s.teil).map(({ gruppe, vertraege: gv }) => (
                    <Box key={gruppe} mb={2}>
                      <Stack direction="row" alignItems="center" gap={1.5} sx={{ mb: 1, mt: 2 }}>
                        <Typography as="p" variant="label1" sx={{}}>
                          {gruppe}
                        </Typography>
                        <Chip size="small" label={gv.length} />
                      </Stack>
                      {gv.map((v) => (
                        <VertragZeile key={v._id} v={v} onOeffnen={setDetail} />
                      ))}
                    </Box>
                  ))}
                </Box>
              ))
          ) : (
            <Card sx={{ p: 3 }}>
              <Typography as="p" variant="body2" color="text.secondary">
                Keine {REITER.find((r) => r.key === reiter)?.leer ?? `${reiter}en`} Verträge
                erfasst.
              </Typography>
            </Card>
          )}

          {nachStatus.aktiv.length > 0 && (
            <Box textAlign="right" mt={1}>
              <Typography as="p" variant="body2" color="text.secondary">
                Bruttojahresbeitrag: <b>{Number(jahresBeitrag).toLocaleString('de-DE')} EUR</b>
              </Typography>
            </Box>
          )}
        </>
      )}

      {/* PSD-Auslese: Platzhalter — die Funktion wird separat gebaut, sobald die
          eigene PSD2-Schnittstelle steht (BaFin-Zertifizierung als Kontoinformations-
          dienst läuft; der Prozess war wegen aufgebrauchter Ressourcen unterbrochen). */}
      <Dialog open={psdOffen} onClose={() => setPsdOffen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Verträge über PSD auslesen</DialogTitle>
        <DialogContent>
          <Typography as="p" variant="body2" mb={2}>
            Hier werden Verträge künftig automatisch aus den Kontoumsätzen des Kunden erkannt
            (Beiträge, Gesellschaften, Zahlweisen) — über unsere eigene PSD2-Schnittstelle.
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            EasyFin wird direkter PSD2-Schnittstellenbetreiber; die BaFin-Zertifizierung läuft.
            Sobald die Zulassung vorliegt, wird dieser Knopf freigeschaltet.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setPsdOffen(false)}>
            Verstanden
          </Button>
        </DialogActions>
      </Dialog>

      {/* Unsicherer Kandidat: erst zuordnen, wenn die Signale offengelegt sind. */}
      <Dialog open={!!bestaetigung} onClose={() => setBestaetigung(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Unsichere Zuordnung bestätigen?</DialogTitle>
        <DialogContent>
          <Typography as="p" variant="label2" mb={1}>
            {bestaetigung?.anzeige}
            {bestaetigung?.nummer ? ` · ${bestaetigung.nummer}` : ''}
          </Typography>
          <Typography as="p" variant="body2" mb={1}>
            {offenlegung?.kopf}
          </Typography>
          <Box component="ul" sx={{ pl: 3, m: 0, mb: 2 }}>
            {(offenlegung?.abweichungen ?? []).map((a) => (
              <Box component="li" key={a}>
                <Typography as="span" variant="body2" color="text.secondary">
                  {a}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography as="p" variant="body2" color="text.secondary">
            Mit „Ja, zuordnen“ wird ausschliesslich die Verknüpfung dieses Kunden geschrieben;
            danach erscheinen die Bestandsverträge hier. Am Vertragsbestand und am Kundenstamm wird
            nichts geändert und nichts gelöscht.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBestaetigung(null)}>Abbrechen</Button>
          <Button
            variant="contained"
            disabled={!!schreibt}
            startIcon={schreibt ? <CircularProgress size={16} /> : null}
            onClick={() => zuordnen(bestaetigung)}
          >
            Ja, zuordnen
          </Button>
        </DialogActions>
      </Dialog>

      {/* 409 der Route: es steht schon eine ANDERE Zuordnung. */}
      <Dialog open={!!konflikt} onClose={() => setKonflikt(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Bestehende Zuordnung ändern?</DialogTitle>
        <DialogContent>
          <Typography as="p" variant="body2" mb={2}>
            {konflikt?.meldung}
          </Typography>
          <Typography as="p" variant="label2">
            Bisher zugeordnet
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary" mb={2}>
            {konflikt?.bestehend?.bezeichnung || '—'}
            {konflikt?.bestehend?.kundeNummer ? ` · ${konflikt.bestehend.kundeNummer}` : ''}
            {konflikt?.bestehend?.erstelltVon ? ` · durch ${konflikt.bestehend.erstelltVon}` : ''}
            {datum(konflikt?.bestehend?.erstelltAm)
              ? ` · ${datum(konflikt.bestehend.erstelltAm)}`
              : ''}
            {konflikt?.bestehend?.begruendung ? ` · ${konflikt.bestehend.begruendung}` : ''}
          </Typography>
          <Typography as="p" variant="label2">
            Neu zuordnen
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary" mb={2}>
            {konflikt?.kandidat?.anzeige}
            {konflikt?.kandidat?.nummer ? ` · ${konflikt.kandidat.nummer}` : ''}
            {konflikt?.kandidat?.begruendung ? ` · ${konflikt.kandidat.begruendung}` : ''}
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            Die Verknüpfung wird umgehängt — danach zeigt dieser Bereich die Verträge des neu
            zugeordneten Bestandskunden. Verträge selbst werden dabei nicht verändert, verschoben
            oder gelöscht; die vorherige Zuordnung wird als Beleg mitgeschrieben.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setKonflikt(null)}>Abbrechen</Button>
          <Button
            variant="contained"
            color="warning"
            disabled={!!schreibt}
            startIcon={schreibt ? <CircularProgress size={16} /> : null}
            onClick={() => zuordnen(konflikt?.kandidat, { uebersteuern: true })}
          >
            Ja, Zuordnung ändern
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
