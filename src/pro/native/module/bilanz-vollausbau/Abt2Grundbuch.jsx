// ─────────────────────────────────────────────────────────────────────────────
// Grundbuchdetails + Abteilung II je Bestandsobjekt — Nativ-Port von
// buildGrundbuchAbt2Block / openAbt2Modal / handleGrundbuchFile /
// kiEintragUebernehmen / abt2KeineRechte (easybaufi-workflow.html
// Z. 22196–22293, 24130–24800). Alle deutschen Labels wörtlich aus dem Original.
//
// Inhalt (Reihenfolge wie im Original):
//   1. Grundbuchdetails: Grundbuch von (Ort) · Blatt-Nr. · Amtsgericht,
//      Flurstücke (Gemarkung/Flur/Flurstück), „Kein Grundbuch verfügbar",
//      „Objektunterlagen bestellen" (öffnet den vorhandenen Bestelldialog).
//   2. Abteilung II — Lasten & Beschränkungen: Upload-Zone mit KI-Analyse
//      (→ /api/pro/bilanz-vollausbau/abt2-analyse), Vorschlagsliste zum
//      Übernehmen, „✓ Keine Rechte vorhanden", „Recht erfassen" mit
//      Beratungspanel, „Weitere Kommentare zum Grundbuch".
//
// Datenhaltung (je Objekt, Index = Position im Bestandsobjekt-Array):
//   proAnalyse.objektZusatz[i].gbOrt / gbBlatt / gbAmtsgericht / keinGrundbuch
//   proAnalyse.objektZusatz[i].flurstuecke[]
//   proAnalyse.objektZusatz[i].abt2 = { rechte: [], kommentar: '', keineRechte: bool }
//
// WICHTIG (fachlich): Die KI-Erkennung ist ein VORSCHLAG. Nichts wird
// automatisch in die Akte geschrieben — jeder Eintrag muss übernommen werden.
// Der Pflichthinweis der Route wird angezeigt; jur. Freigabe der Texte offen.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogContent,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import BiberIcon from '../../BiberIcon';
import FeldKatalog from '../../FeldKatalog';
import { InfoTip } from '../../InfoTip';
import PositionsListe from '../../PositionsListe';
import { liesPfad } from '../../feldWerkzeuge';
import {
  ABT2_GRUPPEN,
  ABT2_RECHTE_TYPEN,
  AMPEL_FARBE,
  AMPEL_HINTERGRUND,
  AMPEL_TEXT,
  KATEGORIE_LABEL,
  abt2Blockierer,
  abt2Gesamtampel,
  abt2Typ,
  benoetigteDokumente
} from './abt2Katalog';
import { ABT2_UNTERLAGEN } from '../dokumente-abschluss/objektunterlagenKatalog';
import ObjektunterlagenModal from '../dokumente-abschluss/ObjektunterlagenModal';
import RechtDokumentAnalyse from './RechtDokumentAnalyse';

// Abschnittstext des Prototyps am Abt.-II-Kopf (Infobutton-Sweep 03.08., A8).
const INFO_ABT2 =
  'Abteilung II des Grundbuchs enthält alle Lasten und Beschränkungen am Grundstück außer Grundpfandrechten. Dazu zählen: Dienstbarkeiten (Wegerecht, Nießbrauch, Wohnrecht), Vorkaufsrechte, Reallasten, Auflassungsvormerkungen sowie Verfügungsbeschränkungen (Insolvenz, Zwangsversteigerung). Viele dieser Rechte beeinflussen den Beleihungswert oder können die Finanzierung blockieren.';

const TEAL = '#0177b3';
const TEAL_D = '#016192';
// EasyFin-Suite-Optik (Martin: „das UI auch im Easyfindesign"): heller
// Abschnittskopf mit Textfarbe statt des dunklen Original-Gradients
// (linear-gradient(135deg,#014e75,#0177b3) mit weißer Schrift).
const KOPF_BG = '#F8FAFC';
const MAX_MB = 4;

const LEER_RECHT = {
  typ: '',
  lfdNr: '',
  datum: '',
  gbBlatt: '',
  inhaber: '',
  befristet: 'nein',
  befristetBis: '',
  betrag: 0,
  turnus: 'monatl',
  status: 'eingetragen',
  zustimmung: 'nicht_noetig',
  nutzungsbeeintr: 'keine',
  loeschungsbereitschaft: 'nicht_noetig',
  auszugVorhanden: 'ja',
  notiz: '',
  massnahme: ''
};

const STATUS_OPT = [
  { wert: 'eingetragen', label: 'Eingetragen (aktiv)' },
  { wert: 'loeschungsbewilligt', label: 'Löschungsbewilligung liegt vor' },
  { wert: 'geloescht', label: 'Gelöscht' },
  { wert: 'unbekannt', label: 'Unbekannt / prüfen' }
];
const ZUSTIMMUNG_OPT = [
  { wert: 'nicht_noetig', label: 'Nicht erforderlich' },
  { wert: 'liegt_vor', label: 'Liegt vor / wird erteilt' },
  { wert: 'ausstehend', label: '⚠ Noch ausstehend' },
  { wert: 'nicht_erteilt', label: '⛔ Nicht erteilt' }
];
const NUTZUNG_OPT = [
  { wert: 'keine', label: 'Keine' },
  { wert: 'gering', label: 'Gering (Nebenpfad o.ä.)' },
  { wert: 'mittel', label: 'Mittel (Teilfläche)' },
  { wert: 'stark', label: 'Stark (Hauptnutzung)' }
];
const LOESCHUNG_OPT = [
  { wert: 'nicht_noetig', label: 'Nicht erforderlich' },
  { wert: 'ja', label: '✓ Bereit zur Löschung' },
  { wert: 'nein', label: '⛔ Keine Löschung möglich' },
  { wert: 'unbekannt', label: '? Noch ungeklärt' }
];
const TURNUS_OPT = [
  { wert: 'monatl', label: 'Monatlich' },
  { wert: 'quartl', label: 'Quartalsweise' },
  { wert: 'jährl', label: 'Jährlich' },
  { wert: 'einmal', label: 'Einmalig' }
];
const AUSZUG_OPT = [
  { wert: 'ja', label: '✓ Vorhanden' },
  { wert: 'angefordert', label: '⏳ Angefordert' },
  { wert: 'nein', label: '✗ Noch nicht' }
];

function Abschnitt({ icon, titel }) {
  return (
    <Stack direction="row" alignItems="center" gap={0.75} mt={2} mb={1} pb={0.5}>
      <BiberIcon zeichen={icon} groesse={15} />
      <Typography
        fontSize={13.5}
        fontWeight={700}
        color={TEAL_D}

        letterSpacing=".07em"
      >
        {titel}
      </Typography>
    </Stack>
  );
}

/** Rechte Spalte des Erfassungsdialogs — Live-Beratungspanel zum gewählten Typ. */
function BeratungsPanel({ typKey }) {
  const t = typKey ? abt2Typ(typKey) : null;
  if (!t) {
    return (
      <Stack alignItems="center" justifyContent="center" height="100%" p={4} gap={1.5}>
        <Typography fontSize={48} sx={{ opacity: 0.25 }}>
          📗
        </Typography>
        <Typography fontSize={14} fontWeight={600} color="text.disabled">
          Rechtstyp auswählen
        </Typography>
        <Typography fontSize={13.5} color="text.disabled" textAlign="center" maxWidth={240}>
          Wählen Sie links ein Recht aus dem Dropdown — hier erscheint dann die vollständige
          Erklärung für das Kundengespräch.
        </Typography>
      </Stack>
    );
  }
  const farbe = AMPEL_FARBE[t.ampel];
  const unterlagen = ABT2_UNTERLAGEN[t.key] ?? [];

  return (
    <Box p={2.5}>
      <Stack direction="row" alignItems="center" gap={1.25} mb={1}>
        <BiberIcon zeichen={t.icon} groesse={30} />
        <Box>
          <Typography fontSize={15} fontWeight={800} lineHeight={1.2}>
            {t.name}
          </Typography>
          <Typography fontSize={14} sx={{ opacity: 0.7 }} fontFamily="inherit">
            {t.legal}
          </Typography>
        </Box>
        <Chip
          size="small"
          label={KATEGORIE_LABEL[t.bankPruefung.kategorie]}
          sx={{
            ml: 'auto',
            fontWeight: 700,
            fontSize: 14,
            bgcolor: AMPEL_HINTERGRUND[t.ampel],
            color: AMPEL_TEXT[t.ampel],
            border: `1px solid ${farbe}`
          }}
        />
      </Stack>
      <Typography
        fontSize={13.5}
        fontWeight={600}

        letterSpacing=".06em"
        sx={{ opacity: 0.65 }}
        mb={2}
      >
        {t.gruppe}
      </Typography>

      <Typography
        fontSize={13.5}
        fontWeight={700}
        color="text.secondary"

        letterSpacing=".06em"
        mb={0.75}
      >
        📘 Was ist das?
      </Typography>
      <Typography fontSize={14} lineHeight={1.7} mb={2}>
        {t.beschr}
      </Typography>

      <Box
        borderRadius="8px"
        p={1.75}
        mb={2}
        border={`1px solid ${farbe}`}
        bgcolor={AMPEL_HINTERGRUND[t.ampel]}
      >
        <Typography
          fontSize={13.5}
          fontWeight={700}

          letterSpacing=".06em"
          color={AMPEL_TEXT[t.ampel]}
          mb={0.75}
        >
          💡 Auswirkung auf Kreditentscheidung
        </Typography>
        <Typography fontSize={14} lineHeight={1.7} color={AMPEL_TEXT[t.ampel]}>
          {t.auswirkung}
        </Typography>
      </Box>

      <Box border={1} borderColor="divider" borderRadius="8px" mb={2} bgcolor="var(--ef-karte)">
        <Stack
          direction="row"
          alignItems="center"
          gap={1}
          px={1.75}
          py={1}
          bgcolor="var(--ef-flaeche)"
        >
          <Typography fontSize={14}>🏦</Typography>
          <Typography
            fontSize={14}
            fontWeight={700}
            color="text.secondary"

            letterSpacing=".05em"
          >
            Bankprüfung
          </Typography>
        </Stack>
        <Divider />
        <Box p={1.75}>
          <Typography
            fontSize={13.5}
            fontWeight={700}
            color="text.secondary"

            letterSpacing=".05em"
          >
            Kernfrage
          </Typography>
          <Typography fontSize={14} fontWeight={600} mb={1.5} lineHeight={1.5}>
            {t.bankPruefung.kernfrage}
          </Typography>
          <Typography
            fontSize={13.5}
            fontWeight={700}
            color="text.secondary"

            letterSpacing=".05em"
            mb={0.5}
          >
            Prüfschritte
          </Typography>
          <Stack gap={0.5}>
            {t.bankPruefung.pruefschritte.map((s) => (
              <Typography key={s} fontSize={14}>
                • {s}
              </Typography>
            ))}
          </Stack>
          {t.bankPruefung.dealbreaker ? (
            <Box
              mt={1.25}
              p={1.25}
              bgcolor="var(--ef-ton-rot)"
              border="1px solid #fca5a5"
              borderRadius="5px"
            >
              <Typography
                fontSize={13.5}
                fontWeight={700}
                color="var(--ef-ton-text-rot)"

                letterSpacing=".05em"
              >
                ⛔ Dealbreaker
              </Typography>
              <Typography fontSize={13.5} color="var(--ef-ton-text-rot)" lineHeight={1.5}>
                {t.bankPruefung.dealbreaker}
              </Typography>
            </Box>
          ) : null}
        </Box>
      </Box>

      <Stack
        direction="row"
        alignItems="center"
        gap={1.25}
        p={1.5}
        mb={2}
        border={1}
        borderColor="divider"
        borderRadius="8px"
      >
        <Typography fontSize={18}>📉</Typography>
        <Box flex={1} minWidth={0}>
          <Typography
            fontSize={13.5}
            fontWeight={700}
            color="text.secondary"

            letterSpacing=".05em"
          >
            Wertabzug Beleihungswert
          </Typography>
          <Typography fontSize={13.5} color="text.secondary" lineHeight={1.5}>
            {t.wertabzugFaktor.hinweis}
          </Typography>
        </Box>
        <Typography
          fontSize={14}
          fontWeight={800}
          fontFamily="inherit"
          color={farbe}
          flexShrink={0}
        >
          {t.wertabzugFaktor.typ === 'kein'
            ? '0 %'
            : t.wertabzugFaktor.typ === 'blockierend'
              ? 'blockierend'
              : t.wertabzugFaktor.max
                ? `${t.wertabzugFaktor.min}–${t.wertabzugFaktor.max} ${t.wertabzugFaktor.einheit}`
                : 'individuell'}
        </Typography>
      </Stack>

      {unterlagen.length > 0 ? (
        <>
          <Typography
            fontSize={13.5}
            fontWeight={700}
            color="text.secondary"

            letterSpacing=".06em"
            mb={1}
          >
            📎 Benötigte Unterlagen / Grundakte
          </Typography>
          <Stack gap={0.5}>
            {unterlagen.map((u) => (
              <Typography key={u} fontSize={14}>
                • {u}
              </Typography>
            ))}
          </Stack>
        </>
      ) : null}
    </Box>
  );
}

// `basis` (optional, additiv 04.08.2026): abweichender Ablagezweig für Objekte
// OHNE Index in existingImmobilien — konkret das FINANZIERUNGSOBJEKT, das
// proAnalyse.finanzierungsobjektZusatz nutzt (proAnalyse.objektZusatz ist ein
// Index-Array; ein String-Schlüssel darauf ginge beim Speichern verloren).
// Ohne die Prop bleibt der Pfad für alle Bestandsobjekte unverändert.
export default function Abt2Grundbuch({ daten, aendere, index, objekt, vermittler, basis = null }) {
  const B = basis ?? `proAnalyse.objektZusatz.${index}`;
  const abt2 = liesPfad(daten, `${B}.abt2`) ?? {};
  const rechte = useMemo(() => (Array.isArray(abt2.rechte) ? abt2.rechte : []), [abt2.rechte]);
  const keineRechte = !!abt2.keineRechte;
  const keinGrundbuch = !!liesPfad(daten, `${B}.keinGrundbuch`);

  const [dialog, setDialog] = useState(null); // { entwurf, position|null }
  const [bestellung, setBestellung] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [datei, setDatei] = useState(null);
  const [fehler, setFehler] = useState('');
  const [meldung, setMeldung] = useState('');
  const [hinweis, setHinweis] = useState('');
  const [vorschlaege, setVorschlaege] = useState(null);
  const [ueberZone, setUeberZone] = useState(false);
  const dateiFeld = useRef(null);

  const ampel = abt2Gesamtampel(rechte);
  const blockierer = abt2Blockierer(rechte);

  const setzeRechte = (liste) => {
    aendere(`${B}.abt2.rechte`, liste);
    aendere(`${B}.abt2.keineRechte`, false);
  };

  const keineRechteBestaetigen = () => {
    aendere(`${B}.abt2.rechte`, []);
    aendere(`${B}.abt2.keineRechte`, true);
    setVorschlaege(null);
  };

  // ── KI-Analyse des Grundbuchauszugs ───────────────────────────────────────
  const analysiere = async (file) => {
    if (!file) return;
    setFehler('');
    setMeldung('');
    setVorschlaege(null);
    setDatei({ name: file.name, kb: Math.round(file.size / 1024) });
    if (file.size > MAX_MB * 1024 * 1024) {
      setFehler(`Datei zu groß (maximal ${MAX_MB} MB).`);
      return;
    }
    setLaeuft(true);
    try {
      const base64 = await new Promise((auf, ab) => {
        const leser = new FileReader();
        leser.onload = () => auf(String(leser.result).split(',')[1]);
        leser.onerror = () => ab(new Error('Datei konnte nicht gelesen werden.'));
        leser.readAsDataURL(file);
      });
      const antwort = await fetch('/api/pro/bilanz-vollausbau/abt2-analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dateiBase64: base64,
          dateiTyp: file.type || 'application/pdf',
          dateiName: file.name
        })
      });
      const ergebnis = await antwort.json();
      if (!antwort.ok) throw new Error(ergebnis?.error || 'Analyse fehlgeschlagen');
      setHinweis(ergebnis.hinweis || '');
      if (ergebnis.fehler === 'kein_grundbuch') {
        setFehler(ergebnis.meldung);
        return;
      }
      // Grundbuch-Metafelder übernehmen (wie Original: nur füllen, nie leeren)
      const meta = ergebnis.meta ?? {};
      if (meta.grundbuchOrt) aendere(`${B}.gbOrt`, meta.grundbuchOrt);
      if (meta.blattNr) aendere(`${B}.gbBlatt`, meta.blattNr);
      if (meta.amtsgericht) aendere(`${B}.gbAmtsgericht`, meta.amtsgericht);
      if (Array.isArray(ergebnis.flurstuecke) && ergebnis.flurstuecke.length) {
        aendere(
          `${B}.flurstuecke`,
          ergebnis.flurstuecke.map((f, i) => ({
            id: `fs-${Date.now()}-${i}`,
            gemarkung: f.gemarkung || '',
            flur: f.flur || '',
            flurstueck: f.flurstueck || ''
          }))
        );
      }
      // Abteilung I (Eigentümer): sticht in allen Bankvordrucken die
      // Vorbelegung „Eigentümer = Antragsteller" (sparkassenFormular.
      // objektEigentuemer). Wird nur gesetzt, wenn die Analyse wirklich
      // Eigentümer gelesen hat — sonst bliebe eine leere Aussage stehen.
      if (ergebnis.abt1) aendere(`${B}.abt1`, ergebnis.abt1);

      const erkannt = Array.isArray(ergebnis.abt2) ? ergebnis.abt2 : [];
      if (erkannt.length === 0) {
        setMeldung('Abteilung II geprüft — keine Einträge gefunden.');
        keineRechteBestaetigen();
        return;
      }
      setVorschlaege(erkannt);
    } catch (err) {
      setFehler(`Analyse fehlgeschlagen: ${err?.message || err}`);
    } finally {
      setLaeuft(false);
    }
  };

  const ausVorschlag = (e, i) => {
    const t = abt2Typ(e?.typKey);
    return {
      ...LEER_RECHT,
      id: `abt2-${Date.now()}-${i}`,
      typ: t.key,
      lfdNr: e?.lfdNr || '',
      datum: e?.datum || '',
      inhaber: e?.inhaber || '',
      loeschungsbereitschaft: 'unbekannt',
      notiz: e?.notiz || '',
      quelle: 'ki'
    };
  };

  const uebernehmen = (i) => {
    setzeRechte([...rechte, ausVorschlag(vorschlaege[i], i)]);
    const rest = vorschlaege.filter((_v, k) => k !== i);
    setVorschlaege(rest.length ? rest : null);
  };

  const alleUebernehmen = () => {
    setzeRechte([...rechte, ...vorschlaege.map(ausVorschlag)]);
    setVorschlaege(null);
    setMeldung(
      `${vorschlaege.length} Einträge übernommen — bitte Details prüfen und ggf. ergänzen.`
    );
  };

  // ── Erfassungsdialog ──────────────────────────────────────────────────────
  const dialogFeld = (schluessel, wert) =>
    setDialog((d) => ({ ...d, entwurf: { ...d.entwurf, [schluessel]: wert } }));

  const speichern = () => {
    if (!dialog?.entwurf?.typ) return;
    const eintrag = { id: dialog.entwurf.id ?? `abt2-${Date.now()}`, ...dialog.entwurf };
    setzeRechte(
      dialog.position == null
        ? [...rechte, eintrag]
        : rechte.map((r, i) => (i === dialog.position ? eintrag : r))
    );
    setDialog(null);
  };

  const loeschen = (position) => {
    if (!window.confirm('Recht wirklich löschen?')) return;
    aendere(
      `${B}.abt2.rechte`,
      rechte.filter((_r, i) => i !== position)
    );
    setDialog(null);
  };

  const entwurfTyp = dialog?.entwurf?.typ ? abt2Typ(dialog.entwurf.typ) : null;

  return (
    <Box mt={1.5}>
      {/* ═══ GRUNDBUCHDETAILS ═══ */}
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1} mb={1}>
        <Typography fontSize={14} fontWeight={700}>
          Grundbuchdetails:
        </Typography>
        <Box ml="auto" />
        <Button
          size="small"
          variant={keinGrundbuch ? 'contained' : 'outlined'}
          color={keinGrundbuch ? 'warning' : 'inherit'}
          sx={{ textTransform: 'none', fontSize: 14 }}
          onClick={() => aendere(`${B}.keinGrundbuch`, !keinGrundbuch)}
        >
          Kein Grundbuch verfügbar
        </Button>
        <Button
          size="small"
          variant="contained"
          sx={{ textTransform: 'none', fontSize: 14, bgcolor: TEAL, fontWeight: 700 }}
          onClick={() => setBestellung(true)}
        >
          📦 Objektunterlagen bestellen
        </Button>
      </Stack>

      <FeldKatalog
        felder={[
          { pfad: `${B}.gbOrt`, label: 'Grundbuch von (Ort)' },
          { pfad: `${B}.gbBlatt`, label: 'Blatt-Nr.' },
          { pfad: `${B}.gbAmtsgericht`, label: 'Amtsgericht' }
        ]}
        daten={daten}
        onAenderung={aendere}
        spalten={{ xs: 12, sm: 4 }}
      />

      <PositionsListe
        titel="Flurstücke"
        pfad={`${B}.flurstuecke`}
        felder={[
          { pfad: 'gemarkung', label: 'Gemarkung' },
          { pfad: 'flur', label: 'Flur' },
          { pfad: 'flurstueck', label: 'Flurstück' }
        ]}
        daten={daten}
        onAenderung={aendere}
        zeilenTitel={(_e, i) => `Flurstück ${i + 1}`}
        leerText="Noch kein Flurstück erfasst."
        spalten={{ xs: 12, sm: 4 }}
      />

      {/* ═══ ABTEILUNG II ═══ */}
      <Box
        border={1}
        borderColor="divider"
        borderRadius="8px"
        overflow="hidden"
        bgcolor="var(--ef-karte)"
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1}
          px={1.75}
          py={1.25}
          borderBottom={1}
          borderColor="divider"
          sx={{ bgcolor: KOPF_BG }}
        >
          <Stack direction="row" alignItems="center" gap={1}>
            <Icon icon="tabler:book-2" width={18} color={TEAL} />
            <Box>
              <Typography fontSize={14} fontWeight={700} color="text.primary">
                Abteilung II — Lasten &amp; Beschränkungen
              </Typography>
              <Typography fontSize={13.5} color="text.secondary">
                Dienstbarkeiten · Vorkaufsrechte · Reallasten · Verfügungsbeschränkungen
                <InfoTip text={INFO_ABT2} />
              </Typography>
            </Box>
          </Stack>
          {keineRechte ? (
            <Chip
              size="small"
              variant="outlined"
              color="success"
              label="Keine Rechte"
              sx={{ height: 22, fontSize: 13.5, fontWeight: 700 }}
            />
          ) : ampel ? (
            <Chip
              size="small"
              label={`${rechte.length} Recht${rechte.length === 1 ? '' : 'e'} erfasst`}
              sx={{
                bgcolor: AMPEL_HINTERGRUND[ampel],
                color: AMPEL_TEXT[ampel],
                fontWeight: 700,
                fontSize: 10.5
              }}
            />
          ) : null}
        </Stack>

        {/* Upload + KI-Analyse */}
        <Box px={1.75} py={1.5} bgcolor="var(--ef-flaeche)" borderBottom={1} borderColor="divider">
          <Stack direction="row" alignItems="center" gap={0.75} mb={1}>
            <Icon icon="tabler:cloud-upload" width={16} color={TEAL} />
            <Typography
              fontSize={13.5}
              fontWeight={700}
              color={TEAL_D}

              letterSpacing=".06em"
            >
              Grundbuchauszug hochladen &amp; automatisch prüfen
            </Typography>
          </Stack>
          <Box
            onDragOver={(e) => {
              e.preventDefault();
              setUeberZone(true);
            }}
            onDragLeave={() => setUeberZone(false)}
            onDrop={(e) => {
              e.preventDefault();
              setUeberZone(false);
              analysiere(e.dataTransfer?.files?.[0]);
            }}
            onClick={() => dateiFeld.current?.click()}
            sx={{
              border: `1.5px dashed ${ueberZone ? TEAL : '#cbd5e1'}`,
              borderRadius: '8px',
              p: 1.75,
              textAlign: 'center',
              cursor: 'pointer',
              bgcolor: ueberZone ? '#EFF6FF' : 'var(--ef-karte)',
              transition: '.2s'
            }}
          >
            <input
              ref={dateiFeld}
              type="file"
              accept=".pdf,image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                analysiere(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            {laeuft ? (
              <Stack alignItems="center" gap={1}>
                <CircularProgress size={22} />
                <Typography fontSize={13.5} fontWeight={600} color={TEAL_D}>
                  KI analysiert Grundbuchauszug …
                </Typography>
                <Typography fontSize={14} color="text.secondary">
                  Abteilung II wird auf Lasten &amp; Beschränkungen geprüft. Bitte warten.
                </Typography>
              </Stack>
            ) : (
              <>
                <Icon icon="tabler:file-typography" width={22} color="var(--ef-text-sehr-leise)" />
                <Typography fontSize={13.5} fontWeight={600} color={TEAL_D}>
                  {datei ? datei.name : 'Grundbuchauszug hierher ziehen oder klicken'}
                </Typography>
                <Typography fontSize={14} color="text.secondary">
                  {datei
                    ? `${datei.kb} KB`
                    : 'PDF oder Bild · KI analysiert Abt. II automatisch auf Lasten & Beschränkungen'}
                </Typography>
              </>
            )}
          </Box>

          {fehler ? (
            <Box
              mt={1}
              p={1.25}
              bgcolor="var(--ef-ton-rot)"
              border="1px solid #fca5a5"
              borderRadius="7px"
            >
              <Typography fontSize={13.5} color="var(--ef-ton-text-rot)">
                ⛔ {fehler}
              </Typography>
            </Box>
          ) : null}
          {meldung ? (
            <Box
              mt={1}
              p={1.25}
              bgcolor="var(--ef-ton-gruen)"
              border="1px solid #86efac"
              borderRadius="7px"
            >
              <Typography fontSize={13.5} color="var(--ef-ton-text-gruen)" fontWeight={600}>
                ✅ {meldung}
              </Typography>
            </Box>
          ) : null}

          {/* KI-Vorschläge */}
          <Collapse in={!!vorschlaege?.length}>
            {vorschlaege?.length ? (
              <Box
                mt={1}
                border={1}
                borderColor="divider"
                borderRadius="8px"
                bgcolor="var(--ef-karte)"
              >
                <Typography
                  px={1.5}
                  py={1}
                  fontSize={14}
                  fontWeight={700}
                  color="text.secondary"

                  letterSpacing=".05em"
                  bgcolor="var(--ef-flaeche)"
                >
                  KI-Ergebnis — Bitte prüfen vor Übernahme
                </Typography>
                <Divider />
                {vorschlaege.map((e, i) => {
                  const t = abt2Typ(e.typKey);
                  return (
                    <Stack
                      key={`${e.typKey}-${i}`}
                      direction="row"
                      alignItems="flex-start"
                      gap={1}
                      px={1.5}
                      py={1}
                      borderBottom="1px solid #f0f0f0"
                    >
                      <Box
                        width={8}
                        height={8}
                        borderRadius="50%"
                        mt={0.75}
                        flexShrink={0}
                        bgcolor={AMPEL_FARBE[t.ampel]}
                      />
                      <Box flex={1} minWidth={0}>
                        <Typography fontSize={14} fontWeight={700}>
                          <BiberIcon zeichen={t.icon} groesse={14} style={{ marginRight: 4 }} />
                          {t.name}
                        </Typography>
                        {e.inhaber ? (
                          <Typography fontSize={14} color="text.secondary">
                            👤 {e.inhaber}
                            {e.datum ? ` · ${e.datum}` : ''}
                          </Typography>
                        ) : null}
                        {e.lfdNr ? (
                          <Typography fontSize={14} color="text.disabled">
                            Nr. {e.lfdNr}
                          </Typography>
                        ) : null}
                        {e.notiz ? (
                          <Typography fontSize={14} color="text.disabled" fontStyle="italic">
                            „{String(e.notiz).slice(0, 140)}…&ldquo;
                          </Typography>
                        ) : null}
                        {/* Automatischer Dokumentvorschlag nach der
                            Grundbuch-Lesung: welche weiterführenden Unterlagen
                            dieses Recht braucht (Quelle: benoetigteDokumente →
                            ABT2_UNTERLAGEN). Nach dem Übernehmen erscheinen
                            genau diese als Upload-Slots am Recht. */}
                        <Stack direction="row" gap={0.5} flexWrap="wrap" mt={0.5}>
                          <Typography fontSize={13.5} color="text.secondary">
                            Danach nötig:
                          </Typography>
                          {benoetigteDokumente(t.key).map((dok) => (
                            <Chip
                              key={dok}
                              size="small"
                              variant="outlined"
                              label={dok}
                              sx={{ height: 24, fontSize: 13.5 }}
                            />
                          ))}
                        </Stack>
                      </Box>
                      <Button
                        size="small"
                        variant="contained"
                        sx={{ bgcolor: TEAL, textTransform: 'none', fontSize: 14, flexShrink: 0 }}
                        onClick={() => uebernehmen(i)}
                      >
                        + Übernehmen
                      </Button>
                    </Stack>
                  );
                })}
                <Stack direction="row" justifyContent="flex-end" p={1}>
                  <Button
                    size="small"
                    variant="contained"
                    sx={{ bgcolor: TEAL, textTransform: 'none', fontWeight: 700 }}
                    onClick={alleUebernehmen}
                  >
                    ✓ Alle {vorschlaege.length} übernehmen
                  </Button>
                </Stack>
              </Box>
            ) : null}
          </Collapse>

          {hinweis ? (
            <Typography fontSize={13.5} color="text.secondary" mt={1}>
              {hinweis}
            </Typography>
          ) : null}
        </Box>

        {/* Rechte-Liste */}
        <Box px={1.75} py={1.25}>
          <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1} mb={1.25}>
            <Typography fontSize={14} color="text.secondary">
              {keineRechte
                ? '✓ Keine Rechte vorhanden'
                : rechte.length === 0
                  ? 'Keine Rechte erfasst'
                  : `${rechte.length} Recht${rechte.length === 1 ? '' : 'e'} erfasst`}
            </Typography>
            <Box ml="auto" />
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              sx={{ textTransform: 'none', fontSize: 14 }}
              onClick={keineRechteBestaetigen}
            >
              ✓ Keine Rechte vorhanden
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<Icon icon="tabler:plus" width={14} />}
              sx={{ bgcolor: TEAL, textTransform: 'none', fontSize: 13.5, fontWeight: 700 }}
              onClick={() => setDialog({ entwurf: { ...LEER_RECHT }, position: null })}
            >
              Recht erfassen
            </Button>
          </Stack>

          {blockierer.length > 0 ? (
            <Box
              mb={1.25}
              p={1.25}
              bgcolor="var(--ef-ton-rot)"
              border="1px solid #fca5a5"
              borderRadius="7px"
            >
              <Typography fontSize={13.5} fontWeight={700} color="var(--ef-ton-text-rot)">
                ⛔ {blockierer.length} blockierende{blockierer.length === 1 ? 's' : ''} Recht
                {blockierer.length === 1 ? '' : 'e'} in Abt. II — ohne Erledigung keine
                Grundschuldeintragung bzw. keine Auszahlung.
              </Typography>
            </Box>
          ) : null}

          {rechte.length === 0 ? (
            keineRechte ? (
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
                px={1.75}
                py={1.25}
                bgcolor="var(--ef-ton-gruen)"
                border="1px solid #86efac"
                borderRadius="7px"
              >
                <Typography fontSize={14} fontWeight={600} color="var(--ef-ton-text-gruen)">
                  ✓ Keine Rechte in Abteilung II vorhanden — bestätigt.
                </Typography>
              </Stack>
            ) : (
              <Stack
                alignItems="center"
                gap={1}
                p={2.25}
                bgcolor="var(--ef-flaeche)"
                border="1.5px dashed var(--ef-rahmen)"
                borderRadius="8px"
                textAlign="center"
              >
                <Typography fontSize={28} sx={{ opacity: 0.25 }}>
                  📗
                </Typography>
                <Typography fontSize={13.5} fontWeight={600} color="text.disabled">
                  Noch keine Rechte erfasst
                </Typography>
                <Typography fontSize={14} color="text.disabled" maxWidth={300} lineHeight={1.6}>
                  Grundbuchauszug hochladen für automatische Erkennung — oder Rechte manuell über
                  „Recht erfassen&ldquo; hinzufügen.
                </Typography>
              </Stack>
            )
          ) : (
            <Stack gap={1}>
              {rechte.map((r, i) => {
                const t = abt2Typ(r.typ);
                return (
                  <Stack
                    key={r.id ?? i}
                    direction="row"
                    alignItems="flex-start"
                    gap={1}
                    px={1.5}
                    py={1.25}
                    border={1}
                    borderColor="divider"
                    borderRadius="7px"
                    borderLeft={`3px solid ${AMPEL_FARBE[t.ampel]}`}
                  >
                    <Box flex={1} minWidth={0}>
                      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                        <Typography fontSize={14} fontWeight={700}>
                          <BiberIcon zeichen={t.icon} groesse={14} style={{ marginRight: 4 }} />
                          {t.name}
                        </Typography>
                        <Chip
                          size="small"
                          label={KATEGORIE_LABEL[t.bankPruefung.kategorie]}
                          sx={{
                            height: 18,
                            fontSize: 13.5,
                            fontWeight: 700,
                            bgcolor: AMPEL_HINTERGRUND[t.ampel],
                            color: AMPEL_TEXT[t.ampel]
                          }}
                        />
                        {r.status && r.status !== 'eingetragen' ? (
                          <Chip
                            size="small"
                            label={STATUS_OPT.find((s) => s.wert === r.status)?.label ?? r.status}
                            sx={{ height: 24, fontSize: 13.5 }}
                          />
                        ) : null}
                        {r.quelle === 'ki' ? (
                          <Chip
                            size="small"
                            label="KI-Vorschlag"
                            sx={{ height: 24, fontSize: 13.5 }}
                          />
                        ) : null}
                      </Stack>
                      <Typography fontSize={14} color="text.secondary">
                        {[
                          r.lfdNr ? `Nr. ${r.lfdNr}` : '',
                          r.inhaber ? `👤 ${r.inhaber}` : '',
                          r.datum || '',
                          t.legal
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </Typography>
                      {r.notiz ? (
                        <Typography fontSize={14} color="text.disabled" fontStyle="italic">
                          „{String(r.notiz).slice(0, 160)}&ldquo;
                        </Typography>
                      ) : null}
                      {r.massnahme ? (
                        <Typography fontSize={14} color={TEAL_D} fontWeight={600}>
                          → {r.massnahme}
                        </Typography>
                      ) : null}
                      {/* Upload-Slots je benötigtem Dokument + direkte
                          KI-Auswirkungsanalyse (Martin: „hier in der
                          Rechteanalyse muss auch ein uploadfeld … hier muss
                          eine direkte AI analyse … mit hinweisen der
                          AUswirkkung"). Die Slot-Liste kommt aus
                          benoetigteDokumente(typKey) — automatisch, sobald das
                          Recht aus der Grundbuch-Lesung übernommen wurde. */}
                      <RechtDokumentAnalyse
                        recht={r}
                        basis={`${B}.abt2.rechte.${i}`}
                        aendere={aendere}
                        objektAdresse={[objekt?.str, objekt?.nr, objekt?.ort]
                          .filter(Boolean)
                          .join(' ')}
                      />
                    </Box>
                    <Tooltip title="Recht bearbeiten">
                      <IconButton
                        size="small"
                        onClick={() => setDialog({ entwurf: { ...r }, position: i })}
                      >
                        <Icon icon="tabler:pencil" width={16} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Recht löschen">
                      <IconButton size="small" onClick={() => loeschen(i)}>
                        <Icon icon="tabler:trash" width={16} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                );
              })}
            </Stack>
          )}
        </Box>

        {/* Kommentarfeld */}
        <Box px={1.75} py={1.25} bgcolor="var(--ef-flaeche)" borderTop={1} borderColor="divider">
          <TextField
            size="small"
            fullWidth
            multiline
            minRows={2}
            label="Weitere Kommentare zum Grundbuch"
            defaultValue={abt2.kommentar ?? ''}
            onBlur={(e) => {
              if (e.target.value !== (abt2.kommentar ?? '')) {
                aendere(`${B}.abt2.kommentar`, e.target.value);
              }
            }}
          />
        </Box>
      </Box>

      {/* ═══ ERFASSUNGSDIALOG ═══ */}
      <Dialog open={!!dialog} onClose={() => setDialog(null)} maxWidth="lg" fullWidth>
        <Stack
          direction="row"
          alignItems="center"
          gap={1.5}
          px={2.25}
          py={1.5}
          borderBottom={1}
          borderColor="divider"
          sx={{ bgcolor: KOPF_BG }}
        >
          <Icon icon="tabler:book-2" width={20} color={TEAL} />
          <Box>
            <Typography fontSize={15} fontWeight={700} color="text.primary">
              {dialog?.position == null ? 'Recht in Abteilung II erfassen' : 'Recht bearbeiten'}
            </Typography>
            <Typography fontSize={14} color="text.secondary">
              Grundbuch · Abteilung II · Lasten und Beschränkungen
            </Typography>
          </Box>
          <Box ml="auto" />
          <IconButton size="small" onClick={() => setDialog(null)}>
            <Icon icon="tabler:x" width={18} />
          </IconButton>
        </Stack>
        <DialogContent dividers sx={{ p: 0 }}>
          <Grid container>
            <Grid
              item
              xs={12}
              md={5}
              sx={{ p: 2.25, borderRight: { md: '1px solid var(--ef-rahmen)' } }}
            >
              <TextField
                select
                size="small"
                fullWidth
                label="Art des Rechts / Vermerks *"
                value={dialog?.entwurf?.typ ?? ''}
                onChange={(e) => dialogFeld('typ', e.target.value)}
              >
                <MenuItem value="">
                  <em>– bitte wählen –</em>
                </MenuItem>
                {ABT2_GRUPPEN.flatMap((g) => [
                  <MenuItem key={`g-${g}`} disabled sx={{ opacity: 1, fontWeight: 700 }}>
                    {g}
                  </MenuItem>,
                  ...ABT2_RECHTE_TYPEN.filter((t) => t.gruppe === g).map((t) => (
                    <MenuItem key={t.key} value={t.key} sx={{ pl: 3 }}>
                      <BiberIcon zeichen={t.icon} groesse={16} style={{ marginRight: 6 }} />
                      {t.name}
                    </MenuItem>
                  ))
                ])}
              </TextField>

              <Abschnitt icon="📋" titel="Grundbuchdaten" />
              <Grid container spacing={1.5}>
                <Grid item xs={6}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Lfd. Nr. im Grundbuch"
                    placeholder="z.B. 1"
                    value={dialog?.entwurf?.lfdNr ?? ''}
                    onChange={(e) => dialogFeld('lfdNr', e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    size="small"
                    fullWidth
                    type="date"
                    label="Eintragungsdatum"
                    InputLabelProps={{ shrink: true }}
                    value={String(dialog?.entwurf?.datum ?? '').slice(0, 10)}
                    onChange={(e) => dialogFeld('datum', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Grundbuch von / Blatt-Nr."
                    placeholder="z.B. Mannheim / 12345"
                    value={dialog?.entwurf?.gbBlatt ?? ''}
                    onChange={(e) => dialogFeld('gbBlatt', e.target.value)}
                  />
                </Grid>
              </Grid>

              <Abschnitt icon="👤" titel="Berechtigter & Laufzeit" />
              <Grid container spacing={1.5}>
                <Grid item xs={12}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Berechtigter / Inhaber"
                    placeholder="z.B. Stadt Mannheim / Max Mustermann"
                    value={dialog?.entwurf?.inhaber ?? ''}
                    onChange={(e) => dialogFeld('inhaber', e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Befristet?"
                    value={dialog?.entwurf?.befristet ?? 'nein'}
                    onChange={(e) => dialogFeld('befristet', e.target.value)}
                  >
                    <MenuItem value="nein">Nein / lebenslang</MenuItem>
                    <MenuItem value="ja">Ja</MenuItem>
                  </TextField>
                </Grid>
                {dialog?.entwurf?.befristet === 'ja' ? (
                  <Grid item xs={6}>
                    <TextField
                      size="small"
                      fullWidth
                      type="date"
                      label="Befristet bis"
                      InputLabelProps={{ shrink: true }}
                      value={String(dialog?.entwurf?.befristetBis ?? '').slice(0, 10)}
                      onChange={(e) => dialogFeld('befristetBis', e.target.value)}
                    />
                  </Grid>
                ) : null}
                {entwurfTyp?.hatBetrag ? (
                  <>
                    <Grid item xs={6}>
                      <TextField
                        size="small"
                        fullWidth
                        type="number"
                        label="Betrag / Jahreswert"
                        value={dialog?.entwurf?.betrag ?? 0}
                        onChange={(e) => dialogFeld('betrag', Number(e.target.value))}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        select
                        size="small"
                        fullWidth
                        label="Turnus"
                        value={dialog?.entwurf?.turnus ?? 'monatl'}
                        onChange={(e) => dialogFeld('turnus', e.target.value)}
                      >
                        {TURNUS_OPT.map((o) => (
                          <MenuItem key={o.wert} value={o.wert}>
                            {o.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  </>
                ) : null}
              </Grid>

              <Abschnitt icon="⚖️" titel="Bewertung & Finanzierung" />
              <Grid container spacing={1.5}>
                {[
                  { s: 'status', label: 'Status', opt: STATUS_OPT },
                  { s: 'zustimmung', label: 'Zustimmung Finanzierung', opt: ZUSTIMMUNG_OPT },
                  { s: 'nutzungsbeeintr', label: 'Nutzungsbeeinträchtigung', opt: NUTZUNG_OPT },
                  {
                    s: 'loeschungsbereitschaft',
                    label: 'Löschungsbereitschaft',
                    opt: LOESCHUNG_OPT
                  }
                ].map((f) => (
                  <Grid item xs={6} key={f.s}>
                    <TextField
                      select
                      size="small"
                      fullWidth
                      label={f.label}
                      value={dialog?.entwurf?.[f.s] ?? f.opt[0].wert}
                      onChange={(e) => dialogFeld(f.s, e.target.value)}
                    >
                      {f.opt.map((o) => (
                        <MenuItem key={o.wert} value={o.wert}>
                          {o.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                ))}
              </Grid>

              <Abschnitt icon="📎" titel="Dokumente & Notizen" />
              <Grid container spacing={1.5}>
                <Grid item xs={12}>
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Grundbuchauszug / Grundakte"
                    value={dialog?.entwurf?.auszugVorhanden ?? 'ja'}
                    onChange={(e) => dialogFeld('auszugVorhanden', e.target.value)}
                  >
                    {AUSZUG_OPT.map((o) => (
                      <MenuItem key={o.wert} value={o.wert}>
                        {o.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    size="small"
                    fullWidth
                    multiline
                    minRows={3}
                    label="Wortlaut aus Grundbuchauszug"
                    placeholder="Exakter Wortlaut aus dem Grundbuchauszug …"
                    value={dialog?.entwurf?.notiz ?? ''}
                    onChange={(e) => dialogFeld('notiz', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    size="small"
                    fullWidth
                    multiline
                    minRows={2}
                    label="Nächste Maßnahme / ToDo"
                    placeholder="z.B. Rangrücktritt anfordern, Löschungsbewilligung beauftragen …"
                    value={dialog?.entwurf?.massnahme ?? ''}
                    onChange={(e) => dialogFeld('massnahme', e.target.value)}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} md={7} sx={{ bgcolor: 'var(--ef-ton-blau)' }}>
              <BeratungsPanel typKey={dialog?.entwurf?.typ} />
            </Grid>
          </Grid>
        </DialogContent>
        <Stack direction="row" justifyContent="space-between" p={1.5} bgcolor="var(--ef-flaeche)">
          {dialog?.position != null ? (
            <Button
              size="small"
              color="error"
              sx={{ textTransform: 'none' }}
              onClick={() => loeschen(dialog.position)}
            >
              🗑 Löschen
            </Button>
          ) : (
            <Box />
          )}
          <Stack direction="row" gap={1}>
            <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setDialog(null)}>
              Abbrechen
            </Button>
            <Button
              size="small"
              variant="contained"
              disabled={!dialog?.entwurf?.typ}
              sx={{ bgcolor: TEAL, textTransform: 'none', fontWeight: 700 }}
              onClick={speichern}
            >
              ✓ Speichern
            </Button>
          </Stack>
        </Stack>
      </Dialog>

      {/* ═══ OBJEKTUNTERLAGEN BESTELLEN (vorhandener Dialog) ═══ */}
      <ObjektunterlagenModal
        offen={bestellung}
        onSchliessen={() => setBestellung(false)}
        daten={daten}
        vermittler={vermittler}
        abt2Liste={rechte}
        grundbuch={{
          ort: liesPfad(daten, `${B}.gbOrt`) ?? objekt?.ort ?? '',
          blatt: liesPfad(daten, `${B}.gbBlatt`) ?? '',
          amtsgericht: liesPfad(daten, `${B}.gbAmtsgericht`) ?? ''
        }}
      />
    </Box>
  );
}
