/**
 * ── Vertragsdetailansicht (Vertiefung) ───────────────────────────────────────
 *
 * Übernahme von easyhypo/components/VertragDetail.jsx (363 Z.) — Nachbau der
 * AMEISE-Vertragsansicht, in MUI gebaut. Beschriftungen WÖRTLICH aus dem
 * Original (docs/specs/ameise-vertragsansicht-referenz.md in easyhypo-cowork):
 *
 *   Karte „GRUND- UND VERTRAGSDATEN" mit den Zeilen VSN · Sparte (mit Suffix
 *   „· bd-Code <code>") · Risiko / Objekt · Produkt / Tarif · Vertragstyp ·
 *   Status · Bestandsübertragung — rechts Laufzeit · Zahlweise · Beitrag ·
 *   Bruttojahresbeitrag · Gesellschaft · Letzte Änderung. Leere Felder erscheinen
 *   als „keine Angabe" wie im Original.
 *
 *   Karte „DETAILS – <Sparte>" rendert die Sektionen des Sparten-Detailschemas
 *   (spartenDetails/, 68 Masken). Fehlt eine Maske:
 *   „Für „<Sparte>" ist keine Detailmaske hinterlegt – die allgemeinen
 *    Vertragsdaten genügen."
 *
 *   Rechte Spalte „EREIGNISVERLAUF" mit Notizzeile „Notiz zum Vertrag…".
 *
 * ZUSATZ GEGENÜBER easyhypo: der Herkunfts-Chip (blau direkt / AMEISE /
 * manuell) aus vertragMeta.herkunftVon() — damit im Bestand sichtbar ist,
 * woher ein Vertrag kommt.
 *
 * Speichern läuft über PATCH /api/vertraege/:id und setzt NUR die geänderten
 * Felder; `details` wird serverseitig mischend geschrieben, damit die
 * AMEISE-Teilbäume anderer Sparten erhalten bleiben.
 */
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  IconButton,
  ListSubheader,
  MenuItem,
  Stack,
  Typography
} from '@mui/material';

import { CsSelect, CsTextField } from '@/@core/components/styledComponents';

import { ameiseVertragLink } from './ameiseLink';
import { DokumentOeffnenLink } from './DokumentOeffnenButton';
import { KuendigungDialog, maklermandatFuerVertrag } from './KuendigungDialog';
import { ereignisAnlegen, ereignisseLaden, vertragLoeschen, vertragSpeichern } from './datenquelle';
import { GESELLSCHAFTEN } from './gesellschaftenKatalog';
import { anbieterFuerSparte } from './produktanbieter';
import { getSparte, SPARTEN_GRUPPEN, spartenNachGruppe } from './sparten';
import { getDetailSchema } from './spartenDetails';
import { AnzeigeSektion, cleanDetails, DetailSektionEingabe, fmtEur } from './VertragFelder';
import {
  getVertragstyp,
  herkunftVon,
  jahresbeitrag,
  QUELLEN_META,
  statusLabel,
  STATUS_FARBEN,
  VERTRAGSSTATUS,
  zahlweiseLabel,
  ZAHLWEISEN
} from './vertragMeta';
import { pruefeVsn } from './vsnFormate';

const fmtDatum = (s) =>
  !s ? null : Number.isNaN(Date.parse(s)) ? s : new Date(s).toLocaleDateString('de-DE');

/** Grunddaten-Zeile (Label links, Wert rechts) — „keine Angabe" wie im Original. */
function GZeile({ label, children }) {
  return (
    <Stack direction="row" gap={2} sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
      <Box sx={{ width: 190, flexShrink: 0 }}>
        <Typography as="p" variant="label2" color="text.secondary">
          {label}
        </Typography>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography as="p" variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
          {children ?? (
            <Box component="span" sx={{ color: 'text.disabled' }}>
              keine Angabe
            </Box>
          )}
        </Typography>
      </Box>
    </Stack>
  );
}

function EreignisPanel({ events, laden, neuText, setNeuText, onNotiz }) {
  return (
    <Card sx={{ p: 2, position: { md: 'sticky' }, top: 0 }}>
      <Typography as="p" variant="label1" sx={{ mb: 1 }}>
        Ereignisverlauf
      </Typography>
      <Stack direction="row" gap={1} mb={2}>
        <CsTextField
          fullWidth
          size="small"
          placeholder="Notiz zum Vertrag…"
          value={neuText}
          onChange={(e) => setNeuText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onNotiz();
          }}
        />
        <Button variant="contained" size="small" onClick={onNotiz}>
          +
        </Button>
      </Stack>
      {laden ? (
        <Typography as="p" variant="body2" color="text.disabled">
          Lädt …
        </Typography>
      ) : events.length === 0 ? (
        <Typography as="p" variant="body2" color="text.disabled">
          Noch keine Ereignisse zu diesem Vertrag.
        </Typography>
      ) : (
        events.map((e) => {
          const q = QUELLEN_META[e.quelle] ?? QUELLEN_META.system;

          return (
            <Box
              key={e._id}
              sx={{
                borderLeft: `3px solid ${q.farbe}`,
                backgroundColor: 'var(--ef-flaeche)',
                borderRadius: '0 4px 4px 0',
                px: 1.5,
                py: 1,
                mb: 1
              }}
            >
              <Stack direction="row" alignItems="center" gap={1}>
                <span>{q.icon}</span>
                <Typography as="span" variant="body2" sx={{ color: q.farbe, fontWeight: 700 }}>
                  {q.label}
                </Typography>
                <Box sx={{ flex: 1 }} />
                <Typography as="span" variant="body2" color="text.secondary">
                  {e.createdAt
                    ? new Date(e.createdAt).toLocaleString('de-DE', {
                        dateStyle: 'short',
                        timeStyle: 'short'
                      })
                    : ''}
                </Typography>
              </Stack>
              <Typography as="p" variant="label2">
                {e.titel}
              </Typography>
              {e.detail && (
                <Typography as="p" variant="body2" color="text.secondary">
                  {e.detail}
                </Typography>
              )}
            </Box>
          );
        })
      )}
    </Card>
  );
}

export default function VertragDetail({
  vertrag,
  onBack,
  onChanged,
  onDeleted,
  // Dokumente des Vertrags + Zuordnung/KI-Auslese (Martins Auftrag 07.08.2026:
  // „nicht in der Vertragsübersicht die Dokumente anzeigen sondern erst wenn
  // man den vertrag geöffnet hat") — alles optional, gereicht aus Modul.jsx.
  dokumente = [],
  offeneDokumente = [],
  onKiAuslese,
  kiLaeuft = false,
  onDokumentZuordnen,
  onZuordnungLoesen
}) {
  const [v, setV] = useState(vertrag);
  const [bearbeiten, setBearbeiten] = useState(false);
  const [f, setF] = useState({});
  const [det, setDet] = useState({});
  const [speichert, setSpeichert] = useState(false);
  const [fehler, setFehler] = useState('');

  const [events, setEvents] = useState([]);
  const [eventsLaden, setEventsLaden] = useState(true);
  const [neuEvent, setNeuEvent] = useState('');
  const [kuendigungOffen, setKuendigungOffen] = useState(false);

  useEffect(() => {
    setV(vertrag);
    setBearbeiten(false);
  }, [vertrag?._id, vertrag]);

  const sparteMeta = getSparte(v.sparte);
  const spLabel = sparteMeta?.label ?? v.sparte ?? 'Vertrag';
  const schema = getDetailSchema(bearbeiten ? f.sparte || v.sparte : v.sparte);
  const typMeta = getVertragstyp(v.vertragstyp);
  const gruppen = useMemo(() => spartenNachGruppe(), []);
  const detAnzeige = (v.details ?? {})[v.sparte] ?? {};
  const herkunft = herkunftVon(v);
  const anbieterVorschlaege = useMemo(
    () => anbieterFuerSparte(bearbeiten ? f.sparte || v.sparte : v.sparte, GESELLSCHAFTEN),
    [bearbeiten, f.sparte, v.sparte]
  );

  async function ladeEvents() {
    if (!v?._id) return;
    setEventsLaden(true);
    try {
      const d = await ereignisseLaden(v._id);
      setEvents(d?.data ?? []);
    } catch {
      setEvents([]);
    } finally {
      setEventsLaden(false);
    }
  }

  useEffect(() => {
    ladeEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v?._id]);

  async function notizHinzufuegen() {
    const t = neuEvent.trim();
    if (!t) return;
    setNeuEvent('');
    try {
      await ereignisAnlegen({ vertragId: v._id, titel: t, typ: 'notiz' });
      ladeEvents();
    } catch {
      /* Verlauf ist unkritisch */
    }
  }

  function startBearbeiten() {
    setF({
      sparte: v.sparte ?? '',
      gesellschaft: v.gesellschaft ?? '',
      produkt: v.produkt ?? '',
      nummer: v.nummer ?? '',
      status: v.status ?? 'aktiv',
      beitrag: v.beitrag ?? '',
      zahlweise: v.zahlweise ?? 'jaehrlich',
      beginn: v.beginn ?? '',
      ablauf: v.ablauf ?? '',
      objekt: v.objekt ?? '',
      notizen: v.notizen ?? ''
    });
    setDet((v.details ?? {})[v.sparte] ?? {});
    setFehler('');
    setBearbeiten(true);
  }

  const setFeld = (k, x) => setF((p) => ({ ...p, [k]: x }));

  /** Sparte-Wechsel: Detailwerte der NEUEN Sparte laden (wie AMEISE/easyhypo). */
  function wechsleSparte(next) {
    setF((p) => ({ ...p, sparte: next }));
    setDet((v.details ?? {})[next] ?? {});
  }

  async function speichern() {
    setSpeichert(true);
    setFehler('');
    try {
      const neu = await vertragSpeichern(v._id, {
        sparte: f.sparte,
        gesellschaft: f.gesellschaft || null,
        produkt: f.produkt || null,
        nummer: f.nummer || null,
        status: f.status,
        beitrag: f.beitrag === '' || f.beitrag === null ? null : Number(f.beitrag),
        zahlweise: f.zahlweise,
        beginn: f.beginn || null,
        ablauf: f.ablauf || null,
        objekt: f.objekt || null,
        notizen: f.notizen || null,
        // Nur der Teilbaum der bearbeiteten Sparte — der Server mischt ihn in
        // die bestehenden details, andere Sparten bleiben unangetastet.
        details: { [f.sparte]: cleanDetails(det) }
      });
      setV(neu);
      setBearbeiten(false);
      onChanged?.(neu);
      ladeEvents();
    } catch (e) {
      setFehler(e?.message || 'Speichern fehlgeschlagen – bitte erneut versuchen.');
    } finally {
      setSpeichert(false);
    }
  }

  async function loeschen() {
    if (!window.confirm('Diesen Vertrag wirklich löschen?')) return;
    try {
      await vertragLoeschen(v._id);
      onDeleted?.();
    } catch (e) {
      setFehler(e?.message || 'Löschen fehlgeschlagen');
    }
  }

  const statusFarbe = STATUS_FARBEN[v.status ?? 'aktiv'] ?? '#616161';
  const jb = jahresbeitrag(v);
  /** Sprungziel in der AMEISE — null bei eigenen/manuell erfassten Verträgen. */
  const ameiseLink = ameiseVertragLink(v.legacyId);

  return (
    <Box>
      <Typography as="p" variant="body2" color="text.secondary" mb={2}>
        <Box
          component="span"
          onClick={() => onBack?.()}
          sx={{ cursor: 'pointer', color: 'primary.main' }}
        >
          Verträge
        </Box>{' '}
        / <b>Vertrag {v.nummer || spLabel}</b>
      </Typography>

      {/* Kopf */}
      <Stack direction="row" alignItems="center" gap={2} mb={2} flexWrap="wrap">
        <Chip
          size="small"
          label={`VERTRAG ${v.nummer || '—'}`}
          sx={{ backgroundColor: 'primary.dark', color: 'var(--ef-karte)', fontWeight: 700 }}
        />
        {/* Gesellschafts-Logo — Endpunkt liefert immer ein Bild (Marken-SVG,
            Favicon oder Initialen-Platzhalter), siehe /api/bibi/banken/logo. */}
        <Box
          component="img"
          alt={v.gesellschaft || spLabel}
          src={`/api/bibi/banken/logo?name=${encodeURIComponent(v.gesellschaft || spLabel)}`}
          sx={{
            width: 30,
            height: 30,
            borderRadius: '6px',
            border: '1px solid var(--ef-rahmen)',
            objectFit: 'contain',
            backgroundColor: 'var(--ef-karte)'
          }}
        />
        <Typography as="p" variant="label1">
          {v.gesellschaft || '—'} · {spLabel}
        </Typography>
        <Chip
          size="small"
          label={statusLabel(v.status)}
          sx={{ backgroundColor: statusFarbe, color: 'var(--ef-karte)', fontWeight: 700 }}
        />
        <Chip
          size="small"
          variant="outlined"
          label={herkunft.label}
          sx={{ borderColor: herkunft.farbe, color: herkunft.farbe }}
        />
        <Box sx={{ flex: 1 }} />
        {/* Sprung in die AMEISE — nur bei Verträgen aus dem blau-direkt-Bestand
            (siehe ameiseLink.js: Session-Proxy der AMEISE, kein eigener
            OAuth-Client nötig). */}
        {!bearbeiten && ameiseLink && (
          <Button
            variant="outlined"
            size="small"
            component="a"
            href={ameiseLink}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<Icon icon="mdi:open-in-new" />}
          >
            In der AMEISE öffnen
          </Button>
        )}
        {/* Kündigung + Maklermandat mit digitaler Vermittler-Unterschrift
            (25.09.2026) — nicht für EasyBaufi-Spiegel (nurLesen). */}
        {!bearbeiten && !v.nurLesen && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<Icon icon="mdi:file-sign" />}
            onClick={() => maklermandatFuerVertrag(v)}
          >
            Maklermandat
          </Button>
        )}
        {!bearbeiten && !v.nurLesen && (
          <Button
            variant="outlined"
            size="small"
            color="warning"
            startIcon={<Icon icon="mdi:file-cancel-outline" />}
            onClick={() => setKuendigungOffen(true)}
          >
            Kündigung erstellen
          </Button>
        )}
        {kuendigungOffen && (
          <KuendigungDialog
            offen
            onClose={() => setKuendigungOffen(false)}
            onErstellt={ladeEvents}
            vertrag={v}
          />
        )}
        {/* Virtuelle EasyBaufi-Einträge (nurLesen) sind ein SPIEGEL der
            Falldaten — bearbeitet wird im EasyBaufi-Vorgang, nicht hier. */}
        {!bearbeiten && !v.nurLesen && (
          <Button
            variant="contained"
            size="small"
            startIcon={<Icon icon="lucide:edit" />}
            onClick={startBearbeiten}
          >
            Bearbeiten
          </Button>
        )}
        {!bearbeiten && !v.nurLesen && (
          <Button variant="outlined" color="error" size="small" onClick={loeschen}>
            Vertrag löschen
          </Button>
        )}
        {v.nurLesen && (
          <Chip
            size="small"
            variant="outlined"
            label="Spiegel aus EasyBaufi — dort pflegen"
            sx={{ borderColor: '#2e7d32', color: '#2e7d32' }}
          />
        )}
      </Stack>
      {fehler && (
        <Typography as="p" variant="body2" color="error" mb={2}>
          {fehler}
        </Typography>
      )}

      <Grid container spacing={3} alignItems="flex-start">
        <Grid item xs={12} md={8}>
          {!bearbeiten ? (
            <>
              {/* Grund- und Vertragsdaten */}
              <Card sx={{ p: 3, mb: 3 }}>
                <Typography as="p" variant="label1" sx={{ mb: 1 }}>
                  Grund- und Vertragsdaten
                </Typography>
                <Grid container spacing={4}>
                  <Grid item xs={12} md={6}>
                    <GZeile label="VSN">{v.nummer}</GZeile>
                    <GZeile label="Sparte">
                      {spLabel}
                      {sparteMeta?.bdCode ? (
                        <Box component="span" sx={{ color: 'text.disabled' }}>
                          {' '}
                          · bd-Code {sparteMeta.bdCode}
                        </Box>
                      ) : null}
                    </GZeile>
                    {/* Das AMEISE-Risiko kommt beim blau-Import als Freitext
                        in details.risikoText an — `objekt` bleibt dort leer
                        (Martin 31.08.: „Risiko / Objekt: keine Angabe", obwohl
                        blau „Mönchwörtstraße 116" lieferte). */}
                    <GZeile label="Risiko / Objekt">{v.objekt || v.details?.risikoText}</GZeile>
                    <GZeile label="Produkt / Tarif">{v.produkt}</GZeile>
                    <GZeile label="Vertragstyp">{typMeta?.label ?? v.vertragstyp}</GZeile>
                    <GZeile label="Status">{statusLabel(v.status)}</GZeile>
                    {v.vertragstyp === 'fremd' && (
                      <GZeile label="Bestandsübertragung">
                        {v.bestandsuebertragung ? 'gewünscht / veranlasst' : 'nein'}
                      </GZeile>
                    )}
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <GZeile label="Laufzeit">
                      {v.beginn || v.ablauf
                        ? `${fmtDatum(v.beginn) ?? '—'} – ${fmtDatum(v.ablauf) ?? '—'}`
                        : null}
                    </GZeile>
                    <GZeile label="Zahlweise">{zahlweiseLabel(v.zahlweise)}</GZeile>
                    <GZeile label="Beitrag">
                      {v.beitrag !== null && v.beitrag !== undefined && v.beitrag !== ''
                        ? `${fmtEur(v.beitrag)} ${zahlweiseLabel(v.zahlweise)}`
                        : null}
                    </GZeile>
                    <GZeile label="Bruttojahresbeitrag">{jb ? fmtEur(jb) : null}</GZeile>
                    {/* Netto/Steuer je Zahlweise — kommen seit 31.08. mit dem
                        blau-Sync (mehr Detailfelder liefert die AMEISE nicht). */}
                    {v.details?.beitragNetto > 0 && (
                      <GZeile label="Nettobeitrag">
                        {`${fmtEur(v.details.beitragNetto)} ${zahlweiseLabel(v.zahlweise)}`}
                      </GZeile>
                    )}
                    {v.details?.beitragSteuer > 0 && (
                      <GZeile label="Versicherungssteuer">{fmtEur(v.details.beitragSteuer)}</GZeile>
                    )}
                    <GZeile label="Gesellschaft">{v.gesellschaft}</GZeile>
                    <GZeile label="Letzte Änderung">
                      {v.updatedAt ? new Date(v.updatedAt).toLocaleString('de-DE') : null}
                    </GZeile>
                  </Grid>
                </Grid>
                {v.notizen && (
                  <Box
                    mt={2}
                    sx={{
                      backgroundColor: 'var(--ef-flaeche)',
                      border: '1px solid var(--ef-rahmen)',
                      borderRadius: '4px',
                      p: 1.5
                    }}
                  >
                    <Typography as="p" variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      <b>Notizen:</b> {v.notizen}
                    </Typography>
                  </Box>
                )}
              </Card>

              {/* DETAILS (Vertiefung) */}
              <Card sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center">
                  <Typography as="p" variant="label1" sx={{ }}>
                    Details – {spLabel}
                  </Typography>
                  <Box sx={{ flex: 1 }} />
                  {!v.nurLesen && (
                    <Button variant="outlined" size="small" onClick={startBearbeiten}>
                      Bearbeiten
                    </Button>
                  )}
                </Stack>
                {schema ? (
                  schema.sektionen.map((sektion, idx) => (
                    <AnzeigeSektion key={idx} sektion={sektion} idx={idx} det={detAnzeige} />
                  ))
                ) : (
                  <Box
                    mt={2}
                    sx={{
                      backgroundColor: 'var(--ef-flaeche)',
                      border: '1px solid var(--ef-rahmen)',
                      borderRadius: '4px',
                      p: 2
                    }}
                  >
                    <Typography as="p" variant="body2" color="text.secondary">
                      Für „{spLabel}“ ist keine Detailmaske hinterlegt – die allgemeinen
                      Vertragsdaten genügen.
                    </Typography>
                  </Box>
                )}
              </Card>
            </>
          ) : (
            /* ── Bearbeiten-Modus ── */
            <Card sx={{ p: 3 }}>
              <Typography as="p" variant="label1" sx={{ mb: 2 }}>
                Grund- und Vertragsdaten bearbeiten
              </Typography>

              <Box mb={3} sx={{ maxWidth: 460 }}>
                <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                  Sparte / Produktart
                </Typography>
                <FormControl fullWidth size="small">
                  <CsSelect value={f.sparte} onChange={(e) => wechsleSparte(e.target.value)}>
                    {SPARTEN_GRUPPEN.map((g) => [
                      <ListSubheader key={`g-${g}`}>{g}</ListSubheader>,
                      ...gruppen[g].map((s) => (
                        <MenuItem key={s.key} value={s.key}>
                          {s.label}
                          {s.pro ? ' ◆' : ''}
                        </MenuItem>
                      ))
                    ])}
                  </CsSelect>
                </FormControl>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Gesellschaft
                  </Typography>
                  <Autocomplete
                    freeSolo
                    size="small"
                    options={anbieterVorschlaege}
                    value={f.gesellschaft}
                    onInputChange={(_, wert) => setFeld('gesellschaft', wert ?? '')}
                    renderInput={(params) => <CsTextField {...params} />}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Produkt / Tarif
                  </Typography>
                  <CsTextField
                    fullWidth
                    size="small"
                    value={f.produkt}
                    onChange={(e) => setFeld('produkt', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Vertrags-/VS-Nummer
                  </Typography>
                  <CsTextField
                    fullWidth
                    size="small"
                    value={f.nummer}
                    onChange={(e) => setFeld('nummer', e.target.value)}
                    onBlur={() => {
                      const p = pruefeVsn(f.gesellschaft, f.nummer);
                      if (p.normalisiert && p.normalisiert !== f.nummer)
                        setFeld('nummer', p.normalisiert);
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Status
                  </Typography>
                  <FormControl fullWidth size="small">
                    <CsSelect value={f.status} onChange={(e) => setFeld('status', e.target.value)}>
                      {VERTRAGSSTATUS.map((s) => (
                        <MenuItem key={s.value} value={s.value}>
                          {s.label}
                        </MenuItem>
                      ))}
                    </CsSelect>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Beitrag (€)
                  </Typography>
                  <CsTextField
                    fullWidth
                    size="small"
                    type="number"
                    value={f.beitrag}
                    onChange={(e) => setFeld('beitrag', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Zahlweise
                  </Typography>
                  <FormControl fullWidth size="small">
                    <CsSelect
                      value={f.zahlweise}
                      onChange={(e) => setFeld('zahlweise', e.target.value)}
                    >
                      {ZAHLWEISEN.map((z) => (
                        <MenuItem key={z.value} value={z.value}>
                          {z.label}
                        </MenuItem>
                      ))}
                    </CsSelect>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Beginn
                  </Typography>
                  <CsTextField
                    fullWidth
                    size="small"
                    type="date"
                    value={f.beginn}
                    InputLabelProps={{ shrink: true }}
                    onChange={(e) => setFeld('beginn', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Ablauf
                  </Typography>
                  <CsTextField
                    fullWidth
                    size="small"
                    type="date"
                    value={f.ablauf}
                    InputLabelProps={{ shrink: true }}
                    onChange={(e) => setFeld('ablauf', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                    Objekt / Risiko
                  </Typography>
                  <CsTextField
                    fullWidth
                    size="small"
                    value={f.objekt}
                    onChange={(e) => setFeld('objekt', e.target.value)}
                  />
                </Grid>
              </Grid>

              {schema && (
                <Box mt={4} pt={1} sx={{ borderTop: '1px solid var(--ef-rahmen)' }}>
                  <Typography as="p" variant="label1" sx={{ }}>
                    Details – {getSparte(f.sparte)?.label ?? f.sparte}
                  </Typography>
                  {schema.sektionen.map((sektion, idx) => (
                    <DetailSektionEingabe
                      key={idx}
                      sektion={sektion}
                      idx={idx}
                      det={det}
                      setDet={setDet}
                    />
                  ))}
                </Box>
              )}

              <Box mt={3}>
                <Typography as="p" variant="label2" sx={{ mb: 0.5 }}>
                  Notizen
                </Typography>
                <CsTextField
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                  value={f.notizen}
                  onChange={(e) => setFeld('notizen', e.target.value)}
                />
              </Box>

              <Divider sx={{ my: 3 }} />
              <Stack direction="row" justifyContent="flex-end" alignItems="center" gap={2}>
                {fehler && (
                  <Typography as="p" variant="body2" color="error">
                    {fehler}
                  </Typography>
                )}
                <Button variant="outlined" onClick={() => setBearbeiten(false)}>
                  Abbrechen
                </Button>
                <Button variant="contained" disabled={speichert} onClick={speichern}>
                  {speichert ? 'Speichern…' : 'Speichern'}
                </Button>
              </Stack>
            </Card>
          )}

          {/* ── Dokumente des Vertrags (nur echte Bestandsverträge — virtuelle
                 easybaufi:-Spiegel haben keine zuordenbaren Dokumente). Die
                 Übersicht zeigt bewusst KEINE Dokumente mehr (Martin 07.08.). */}
          {!v.nurLesen && (
            <Card sx={{ p: 3, mt: 3 }}>
              <Stack direction="row" alignItems="center" gap={1} mb={1}>
                <Icon icon="mdi:paperclip" width={16} />
                <Typography as="p" variant="label1" sx={{ }}>
                  Dokumente ({dokumente.length})
                </Typography>
                <Box sx={{ flex: 1 }} />
                {dokumente.length > 0 && onKiAuslese && (
                  <Button
                    size="small"
                    disabled={kiLaeuft}
                    startIcon={
                      kiLaeuft ? (
                        <CircularProgress size={13} />
                      ) : (
                        <Icon icon="mdi:creation" width={15} />
                      )
                    }
                    onClick={() => onKiAuslese(v)}
                  >
                    Details aus Dokumenten auslesen
                  </Button>
                )}
              </Stack>

              {dokumente.length ? (
                dokumente.map((d) => (
                  <Stack
                    key={d.id}
                    direction="row"
                    alignItems="center"
                    gap={1}
                    sx={{ py: 0.5, borderBottom: '1px solid #f5f5f5' }}
                  >
                    <Icon
                      icon={
                        String(d.mimeType ?? '').startsWith('image/')
                          ? 'mdi:file-image-outline'
                          : 'mdi:file-document-outline'
                      }
                      width={16}
                    />
                    <DokumentOeffnenLink dokumentId={d.id} name={d.name} />
                    {d.kategorie ? (
                      <Chip size="small" variant="outlined" label={d.kategorie} />
                    ) : null}
                    <Typography as="span" variant="body2" color="text.secondary">
                      {d.signedAt || d.erstelltAm
                        ? new Date(d.signedAt || d.erstelltAm).toLocaleDateString('de-DE')
                        : ''}
                    </Typography>
                    {onZuordnungLoesen && (
                      <IconButton
                        size="small"
                        title="Zuordnung entfernen"
                        aria-label="Zuordnung entfernen"
                        onClick={() => onZuordnungLoesen(d.id)}
                      >
                        <Icon icon="mdi:link-off" width={16} />
                      </IconButton>
                    )}
                  </Stack>
                ))
              ) : (
                <Typography as="p" variant="body2" color="text.disabled">
                  Diesem Vertrag ist noch kein Dokument zugeordnet.
                </Typography>
              )}

              {offeneDokumente.length > 0 && onDokumentZuordnen && (
                <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px dashed var(--ef-rahmen)' }}>
                  <Typography as="p" variant="label2" color="text.secondary" mb={0.5}>
                    Kundendokumente ohne Vertragszuordnung ({offeneDokumente.length})
                  </Typography>
                  {offeneDokumente.slice(0, 15).map((d) => (
                    <Stack key={d.id} direction="row" alignItems="center" gap={1} sx={{ py: 0.4 }}>
                      <Icon icon="mdi:file-question-outline" width={15} />
                      <DokumentOeffnenLink dokumentId={d.id} name={d.name} farbe="text.secondary" />
                      <Button
                        size="small"
                        startIcon={<Icon icon="mdi:link-variant" width={14} />}
                        onClick={() => onDokumentZuordnen(d.id)}
                      >
                        Diesem Vertrag zuordnen
                      </Button>
                    </Stack>
                  ))}
                  {offeneDokumente.length > 15 && (
                    <Typography as="p" variant="body2" color="text.disabled" mt={0.5}>
                      … und {offeneDokumente.length - 15} weitere.
                    </Typography>
                  )}
                </Box>
              )}
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <EreignisPanel
            events={events}
            laden={eventsLaden}
            neuText={neuEvent}
            setNeuText={setNeuEvent}
            onNotiz={notizHinzufuegen}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
