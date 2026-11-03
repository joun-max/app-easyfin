// ─────────────────────────────────────────────────────────────────────────────
// kfz · Fahrzeug-Editor der EasyBaufi-Pro-Akte (nativ).
//
// Port des Fahrzeug-Modals aus easybaufi-workflow.html (Z. 15154–15391:
// openFahrzeugModal/saveFahrzeug, Z. 17760–17930: fzKiWert/fzStartScan) in den
// Aufbau der Original-Karte:
//     1. Scan-Zone  „Fahrzeugschein / Fahrzeugbrief scannen"
//     2. FAHRZEUGDATEN
//     3. MARKTWERT (inkl. Button „KI-Wertindikation (Opus)")
//
// Statt eines Modals je Fahrzeug: eine aufklappbare Karte je Fahrzeug direkt in
// der Akte — dieselben Blöcke, aber ohne Kontextverlust und ohne Zwischen-
// speichern (jedes Feld committet beim Verlassen, das Autosave der Fallseite
// greift wie bei allen Katalogfeldern).
//
// ── WERTERMITTLUNG (Vorgabe Martin, wörtlich) ───────────────────────────────
//   „das kfz tool … hier machen wir eine Wertermittlung des Fahrzeugs durch KI
//    nicht schwacke kostet zu viel"
// Die Bewertungsquellen Schwacke und DAT entfallen deshalb ersatzlos aus der
// Auswahl (siehe kfzKonstanten.js). Standardquelle ist die KI-Indikation. Sie
// ist ausdrücklich KEIN Gutachten — der Pflichthinweis kommt serverseitig mit
// jeder Antwort und wird hier unverändert angezeigt.
//
// ── NICHTS WIRD ÜBERSCHRIEBEN ───────────────────────────────────────────────
// Weder der Scan noch die Indikation schreiben selbsttätig in die Akte. Beide
// liefern VORSCHLÄGE, die der Vermittler einzeln bestätigt. Felder, die bereits
// befüllt sind, sind in der Vorschlagsliste standardmäßig abgewählt und zeigen
// den bestehenden Wert daneben.
//
// Props: { daten, aendere, pfad? }
//        daten   = applicantData (EP2-Struktur)
//        aendere = (pfad, wert) => void   (schreibt in applicantData)
//        pfad    = Array-Pfad, Standard 'proAnalyse.fahrzeuge'
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import { InfoTip } from '../../InfoTip';
import { liesPfad } from '../../feldWerkzeuge';
import {
  abweichungProzent,
  baujahrAusErstzulassung,
  BLAU,
  datumIso,
  euroF,
  KFZ_TYPEN,
  KONFIDENZ_FARBEN,
  MARKEN,
  MARKTWERT_QUELLEN,
  MARKTWERT_QUELLE_STANDARD,
  quelleLabel,
  typIcon,
  ZUSTAENDE
} from './kfzKonstanten';
import { dateiAlsBase64, fehlerText, scheinAnalysieren, wertIndikation } from './kfzDienste';

const STANDARD_PFAD = 'proAnalyse.fahrzeuge';
const ERLAUBTE_TYPEN = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

/*  Infobutton-Sweep 03.08. (Gruppe A10) — Texte aus dem easyhypo-Prototyp.
    INFO_MARKTWERT ist die EINE bewusst angepasste Fassung: Pro hat Schwacke/DAT
    ersatzlos entfernt (kfzKonstanten.js), der Marktwert kommt als KI-Indikation.
    Pro führt weder ein Brief- noch ein Sicherungsübereignungsfeld — die drei
    übrigen Texte hängen deshalb am jeweils nächstliegenden Bestandsanker:
    Brief → Scan-Zone (liest genau ZB I/II), Verknüpfung → Feld „Finanziert",
    Sicherungsübereignung → Feld „Fahrzeughalter / Eigentümer".            */
const INFO_MARKTWERT =
  'Marktwert als geschätzter Verkehrswert (KI-Indikation oder Händlerschätzung). Leasingfahrzeuge gehören dem Leasinggeber – kein Vermögen des Leasingnehmers! Wertverlust-Analyse zeigt Abwertung seit Kauf.';
const INFO_FAHRZEUGBRIEF =
  'Der Fahrzeugbrief (Zulassungsbescheinigung Teil II) weist das Eigentum am Fahrzeug nach. Bei KFZ-Finanzierungen hält die Bank ihn als Sicherungsübereignung. Ohne Brief ist Verkauf/Abmeldung nicht möglich!';
const INFO_VERKNUEPFUNG =
  'Verknüpfe das Fahrzeug mit der KFZ-Finanzierung aus den Verbindlichkeiten. Als Sicherheit: der Fahrzeugbrief kann für eine beliebige Verbindlichkeit als Sicherungsübereignung hinterlegt werden.';
const INFO_SICHERUNGSUEBEREIGNUNG =
  'Bei Sicherungsübereignung überträgt der Eigentümer das wirtschaftliche Eigentum am Fahrzeug auf die Bank. Der Bank-Brief bleibt bis zur Tilgung beim Gläubiger.';

/* ═══════════════════════════════════════════════════════════════════════════
   Einzelfeld — Text/Zahl/Datum committen beim Verlassen, Select sofort
   ═══════════════════════════════════════════════════════════════════════════ */

function Feld({
  label,
  tipp,
  wert,
  typ = 'text',
  optionen,
  onCommit,
  endAdornment,
  platzhalter,
  hilfe,
  listeId
}) {
  const [entwurf, setEntwurf] = React.useState(wert ?? '');
  React.useEffect(() => {
    setEntwurf(wert ?? '');
  }, [wert]);

  // `tipp` optional und additiv — ⓘ am Feldlabel, gleiches Muster wie in
  // FeldKatalog.jsx. Ohne `tipp` bleibt das Label unverändert ein String.
  const beschriftung = tipp ? (
    <Box component="span">
      {label}
      <InfoTip text={tipp} />
    </Box>
  ) : (
    label
  );

  if (typ === 'select') {
    return (
      <TextField
        select
        size="small"
        fullWidth
        label={beschriftung}
        helperText={hilfe}
        value={wert ?? ''}
        onChange={(e) => onCommit(e.target.value === '' ? undefined : e.target.value)}
      >
        <MenuItem value="">
          <em>—</em>
        </MenuItem>
        {(optionen ?? []).map((o) => (
          <MenuItem key={String(o.wert)} value={o.wert}>
            {o.icon ? `${o.icon} ` : ''}
            {o.label}
          </MenuItem>
        ))}
      </TextField>
    );
  }

  const anzeige = typ === 'datum' ? String(entwurf ?? '').slice(0, 10) : (entwurf ?? '');

  return (
    <TextField
      size="small"
      fullWidth
      label={beschriftung}
      helperText={hilfe}
      placeholder={platzhalter}
      value={anzeige}
      {...(typ === 'datum' ? { type: 'date', InputLabelProps: { shrink: true } } : {})}
      {...(typ === 'zahl' || typ === 'betrag' ? { type: 'number' } : {})}
      {...(listeId ? { inputProps: { list: listeId } } : {})}
      {...(endAdornment
        ? {
            InputProps: {
              endAdornment: <InputAdornment position="end">{endAdornment}</InputAdornment>
            }
          }
        : {})}
      onChange={(e) => setEntwurf(e.target.value)}
      onBlur={() => {
        const alt = typ === 'datum' ? String(wert ?? '').slice(0, 10) : (wert ?? '');
        const roh = entwurf;
        const neu = (typ === 'zahl' || typ === 'betrag') && roh !== '' ? Number(roh) : roh;
        if (String(neu) !== String(alt)) onCommit(neu === '' ? undefined : neu);
      }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Block-Überschrift im Original-Look (Kapitälchen, grau)
   ═══════════════════════════════════════════════════════════════════════════ */

function BlockKopf({ text, zusatz }) {
  return (
    <Stack direction="row" alignItems="center" gap={0.75} mb={1.25}>
      <Typography
        fontSize={12.5}
        fontWeight={700}
        color="text.secondary"

        letterSpacing=".05em"
      >
        {text}
      </Typography>
      {zusatz}
    </Stack>
  );
}

function KonfidenzChip({ konfidenz }) {
  const farbe = KONFIDENZ_FARBEN[konfidenz] ?? KONFIDENZ_FARBEN.mittel;

  return (
    <Chip
      size="small"
      label={`Konfidenz: ${konfidenz || 'mittel'}`}
      sx={{ fontSize: 12, fontWeight: 700, background: farbe.bg, color: farbe.text }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   1. Scan-Zone — Fahrzeugschein / Fahrzeugbrief
   ═══════════════════════════════════════════════════════════════════════════ */

/** Reihenfolge und Beschriftung der übernehmbaren Vorschläge. */
const VORSCHLAG_FELDER = [
  { feld: 'marke', label: 'Marke' },
  { feld: 'modell', label: 'Modell / Ausstattung' },
  { feld: 'baujahr', label: 'Baujahr / EZ' },
  { feld: 'erstzulassung', label: 'Erstzulassung' },
  { feld: 'hsnTsn', label: 'HSN / TSN' },
  { feld: 'kennzeichen', label: 'Kennzeichen' },
  { feld: 'vin', label: 'Fahrgestellnummer (VIN)' },
  { feld: 'farbe', label: 'Farbe' },
  { feld: 'halter', label: 'Fahrzeughalter / Eigentümer' }
];

/**
 * Serverergebnis → Vorschlagsliste. Es werden ausschließlich Felder
 * vorgeschlagen, die die KI wirklich gelesen hat; abgeleitet wird nur das
 * Baujahr aus der Erstzulassung (rein numerisch, siehe kfzKonstanten.js).
 */
function vorschlaegeAus(ergebnis, fahrzeug) {
  if (!ergebnis) return [];
  const roh = {
    marke: ergebnis.marke,
    modell: ergebnis.modell,
    baujahr: baujahrAusErstzulassung(ergebnis.erstzulassung),
    erstzulassung: datumIso(ergebnis.erstzulassung),
    hsnTsn: ergebnis.hsnTsn,
    kennzeichen: ergebnis.kennzeichen ? String(ergebnis.kennzeichen).toUpperCase() : null,
    vin: ergebnis.vin,
    farbe: ergebnis.farbe,
    halter: ergebnis.halter
  };

  return VORSCHLAG_FELDER.map(({ feld, label }) => {
    const wert = roh[feld];
    if (wert === null || wert === undefined || String(wert).trim() === '') return null;
    const aktuell = fahrzeug?.[feld];
    const belegt = aktuell !== undefined && aktuell !== null && String(aktuell).trim() !== '';
    if (belegt && String(aktuell) === String(wert)) return null;

    return { feld, label, wert, aktuell: belegt ? String(aktuell) : '', belegt };
  }).filter(Boolean);
}

function ScanZone({ fahrzeug, schreibe }) {
  const dateiRef = React.useRef(null);
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [befund, setBefund] = React.useState(null);
  const [dateiname, setDateiname] = React.useState('');
  const [auswahl, setAuswahl] = React.useState({});

  const vorschlaege = React.useMemo(
    () => vorschlaegeAus(befund?.ergebnis, fahrzeug),
    [befund, fahrzeug]
  );

  const starte = async (datei) => {
    if (!datei) return;
    setFehler('');
    setBefund(null);
    setDateiname(datei.name);
    if (!ERLAUBTE_TYPEN.includes(datei.type)) {
      setFehler('Nur Bilder (JPG/PNG/WEBP) oder PDF werden ausgewertet.');

      return;
    }
    setLaeuft(true);
    try {
      const base64 = await dateiAlsBase64(datei);
      const antwort = await scheinAnalysieren({
        base64,
        mediaType: datei.type === 'image/jpg' ? 'image/jpeg' : datei.type,
        dateiname: datei.name
      });
      setBefund(antwort);
      // Vorbelegung der Auswahl: leere Felder ja, bereits befüllte nein.
      const start = {};
      vorschlaegeAus(antwort?.ergebnis, fahrzeug).forEach((v) => {
        start[v.feld] = !v.belegt;
      });
      setAuswahl(start);
    } catch (f) {
      setFehler(
        `${fehlerText(f, 'Server/KI nicht erreichbar')} — es wurde nichts in die Akte übernommen.`
      );
    } finally {
      setLaeuft(false);
      if (dateiRef.current) dateiRef.current.value = '';
    }
  };

  const uebernehmen = () => {
    vorschlaege.filter((v) => auswahl[v.feld]).forEach((v) => schreibe(v.feld, v.wert));
    setBefund(null);
    setAuswahl({});
  };

  const anzahlGewaehlt = vorschlaege.filter((v) => auswahl[v.feld]).length;

  return (
    <Box
      mb={1.5}
      p="16px 18px"
      sx={{
        border: '2px dashed #93c5fd',
        borderRadius: '8px',
        background: '#ffffff'
      }}
    >
      <Stack direction="row" alignItems="center" gap={1.25} mb={1.25}>
        <Typography fontSize={20}>📷</Typography>
        <Box>
          <Typography fontSize={14} fontWeight={700} color={BLAU}>
            Fahrzeugschein / Fahrzeugbrief scannen
            <InfoTip text={INFO_FAHRZEUGBRIEF} />
          </Typography>
          <Typography fontSize={12.5} color="text.secondary">
            Foto oder PDF hochladen – KI liest Marke, Modell, HSN/TSN, Erstzulassung, Kennzeichen,
            FIN/VIN, Fahrzeughalter automatisch aus
          </Typography>
        </Box>
      </Stack>

      <Box
        p={1.75}
        textAlign="center"
        sx={{ border: '1.5px dashed #93c5fd', borderRadius: '6px', background: 'var(--ef-karte)' }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          starte(e.dataTransfer?.files?.[0]);
        }}
      >
        <Typography fontSize={14} color={BLAU} mb={0.75}>
          📄 Datei hier ablegen oder
        </Typography>
        <input
          ref={dateiRef}
          type="file"
          accept="image/*,application/pdf"
          style={{ display: 'none' }}
          onChange={(e) => starte(e.target.files?.[0])}
        />
        <Button
          variant="contained"
          size="small"
          disabled={laeuft}
          sx={{ textTransform: 'none', background: BLAU, fontWeight: 700 }}
          startIcon={<Icon icon="tabler:upload" />}
          onClick={() => dateiRef.current?.click()}
        >
          Datei auswählen (Foto / PDF)
        </Button>
        <Typography fontSize={12.5} color="text.secondary" mt={0.75}>
          Fahrzeugschein (ZB Teil I) · Fahrzeugbrief (ZB Teil II) · Kaufvertrag · Foto des
          Typenschilds
        </Typography>
      </Box>

      {laeuft ? (
        <Stack direction="row" alignItems="center" gap={1} mt={1}>
          <CircularProgress size={14} />
          <Typography fontSize={13.5} color={BLAU}>
            „{dateiname}“ wird analysiert — Marke, Modell, HSN/TSN, FIN, Kennzeichen …
          </Typography>
        </Stack>
      ) : null}

      {fehler ? (
        <Alert severity="error" sx={{ mt: 1, fontSize: 13.5 }}>
          {fehler}
        </Alert>
      ) : null}

      {befund && !laeuft ? (
        <Box
          mt={1}
          p="10px 13px"
          sx={{
            border: '1px solid #bfdbfe',
            borderRadius: '7px',
            background: 'var(--ef-ton-blau)'
          }}
        >
          <Stack direction="row" alignItems="center" gap={1} mb={0.75} flexWrap="wrap">
            <Typography fontSize={14} fontWeight={700} color={BLAU} flex={1}>
              Scan ausgewertet · {vorschlaege.length} Vorschlag/Vorschläge aus „{dateiname}“
            </Typography>
            <KonfidenzChip konfidenz={befund?.ergebnis?.konfidenz} />
          </Stack>

          {vorschlaege.length === 0 ? (
            <Typography fontSize={13.5} color="text.secondary">
              Nichts Neues gelesen — entweder war das Dokument nicht auswertbar oder alle erkannten
              Werte stehen bereits so in der Akte. Es wurde nichts geändert.
            </Typography>
          ) : (
            <>
              {vorschlaege.map((v) => (
                <Stack
                  key={v.feld}
                  direction="row"
                  alignItems="center"
                  gap={1}
                  py={0.25}
                  flexWrap="wrap"
                >
                  <FormControlLabel
                    sx={{ mr: 0, '& .MuiFormControlLabel-label': { fontSize: 14 } }}
                    control={
                      <Checkbox
                        size="small"
                        checked={!!auswahl[v.feld]}
                        onChange={(e) => setAuswahl((a) => ({ ...a, [v.feld]: e.target.checked }))}
                      />
                    }
                    label={
                      <Box component="span">
                        {v.label}: <strong>{String(v.wert)}</strong>
                      </Box>
                    }
                  />
                  {v.belegt ? (
                    <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)">
                      erfasst: {v.aktuell} — würde überschrieben
                    </Typography>
                  ) : null}
                </Stack>
              ))}
              <Stack direction="row" gap={1} mt={1} flexWrap="wrap">
                <Button
                  size="small"
                  variant="contained"
                  disabled={anzahlGewaehlt === 0}
                  sx={{ textTransform: 'none', background: BLAU }}
                  startIcon={<Icon icon="tabler:check" />}
                  onClick={uebernehmen}
                >
                  {anzahlGewaehlt} Vorschlag/Vorschläge übernehmen
                </Button>
                <Button
                  size="small"
                  sx={{ textTransform: 'none' }}
                  onClick={() => {
                    setBefund(null);
                    setAuswahl({});
                  }}
                >
                  Verwerfen
                </Button>
              </Stack>
            </>
          )}

          {befund?.hinweisPflicht ? (
            <Typography fontSize={12} color="var(--ef-ton-text-gelb)" mt={1}>
              ⚠ {befund.hinweisPflicht}
            </Typography>
          ) : null}
        </Box>
      ) : null}
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. Marktwert-Block inkl. KI-Wertindikation (Opus)
   ═══════════════════════════════════════════════════════════════════════════ */

function MarktwertBlock({ fahrzeug, schreibe }) {
  // Wunschname des Biber-Assistenten — nur der Hinweis-Text unten wechselt.
  const { name: biberName } = useBiberName();
  const [zustand, setZustand] = React.useState('');
  const [laeuft, setLaeuft] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [befund, setBefund] = React.useState(null);

  const gespeichert = fahrzeug?.wertindikation;

  const starte = async () => {
    setFehler('');
    setBefund(null);
    if (!fahrzeug?.marke || (!fahrzeug?.modell && !fahrzeug?.baujahr)) {
      setFehler('Bitte mindestens Marke und Modell oder Baujahr erfassen.');

      return;
    }
    setLaeuft(true);
    try {
      const antwort = await wertIndikation({
        typ: fahrzeug?.typ,
        marke: fahrzeug?.marke,
        modell: fahrzeug?.modell,
        baujahr: fahrzeug?.baujahr,
        km: fahrzeug?.km,
        farbe: fahrzeug?.farbe,
        zustand,
        erfassterMarktwert: fahrzeug?.marktwert,
        kennzeichen: fahrzeug?.kennzeichen
      });
      setBefund(antwort);
    } catch (f) {
      setFehler(
        `${fehlerText(f, 'Server/KI nicht erreichbar')} — es wurde kein Marktwert gesetzt.`
      );
    } finally {
      setLaeuft(false);
    }
  };

  const uebernehmen = () => {
    const e = befund?.ergebnis;
    if (!e) return;
    schreibe('marktwert', Number(e.wert) || 0);
    schreibe('marktwertQuelle', 'ki_indikation');
    schreibe('wertindikation', {
      wert: Number(e.wert) || 0,
      spanneVon: Number(e.spanneVon) || 0,
      spanneBis: Number(e.spanneBis) || 0,
      konfidenz: e.konfidenz || 'mittel',
      begruendung: String(e.begruendung || ''),
      stand: befund?.stand || new Date().toISOString()
    });
    setBefund(null);
  };

  const ergebnis = befund?.ergebnis;
  const abweichung = ergebnis ? abweichungProzent(ergebnis.wert, fahrzeug?.marktwert) : 0;

  return (
    <Box
      p="12px 14px"
      mb={1.5}
      sx={{
        background: 'var(--ef-karte)',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '7px'
      }}
    >
      <BlockKopf text="💰 Marktwert" zusatz={<InfoTip text={INFO_MARKTWERT} />} />
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={4}>
          <Feld
            label="Kaufpreis (damals)"
            typ="betrag"
            endAdornment="€"
            wert={fahrzeug?.kaufpreis}
            onCommit={(w) => schreibe('kaufpreis', w)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Feld
            label="Aktueller Marktwert"
            typ="betrag"
            endAdornment="€"
            wert={fahrzeug?.marktwert}
            onCommit={(w) => schreibe('marktwert', w)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Feld
            label="Bewertungsquelle"
            typ="select"
            optionen={MARKTWERT_QUELLEN}
            wert={fahrzeug?.marktwertQuelle ?? MARKTWERT_QUELLE_STANDARD}
            onCommit={(w) => schreibe('marktwertQuelle', w)}
          />
        </Grid>
      </Grid>

      <Stack direction="row" alignItems="center" gap={1.5} mt={1.5} flexWrap="wrap">
        <TextField
          select
          size="small"
          label="Zustand (nur für die Schätzung)"
          value={zustand}
          onChange={(e) => setZustand(e.target.value)}
          sx={{ minWidth: 260 }}
          helperText="Wird nicht in der Akte gespeichert"
        >
          {ZUSTAENDE.map((z) => (
            <MenuItem key={z.wert || 'leer'} value={z.wert}>
              {z.label}
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant="contained"
          size="small"
          disabled={laeuft}
          onClick={starte}
          startIcon={laeuft ? <CircularProgress size={13} color="inherit" /> : <span>🤖</span>}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            background: '#0177b3'
          }}
        >
          KI-Wertindikation (Opus)
        </Button>
      </Stack>

      {fehler ? (
        <Alert severity="error" sx={{ mt: 1.25, fontSize: 13.5 }}>
          {fehler}
        </Alert>
      ) : null}

      {ergebnis ? (
        <Box
          mt={1.25}
          p="11px 13px"
          sx={{
            border: '1px solid #ddd6fe',
            background: 'var(--ef-ton-blau)',
            borderRadius: '7px'
          }}
        >
          <Stack direction="row" alignItems="center" gap={1} mb={0.75} flexWrap="wrap">
            <Typography fontSize={15}>🤖</Typography>
            <Typography fontSize={14} fontWeight={800} color="#5B21B6" flex={1}>
              KI-Indikation: {euroF(ergebnis.spanneVon)} – {euroF(ergebnis.spanneBis)}{' '}
              <Box component="span" fontWeight={600} color="text.secondary">
                (Mittel {euroF(ergebnis.wert)})
              </Box>
            </Typography>
            <KonfidenzChip konfidenz={ergebnis.konfidenz} />
          </Stack>
          {ergebnis.begruendung ? (
            <Typography fontSize={12.5} color="text.secondary" lineHeight={1.55} mb={0.75}>
              {ergebnis.begruendung}
            </Typography>
          ) : null}
          {ergebnis.vergleichsbasis ? (
            <Typography fontSize={12.5} color="text.secondary" mb={0.75}>
              Vergleichsbasis: {ergebnis.vergleichsbasis}
            </Typography>
          ) : null}
          {abweichung > 0.2 ? (
            <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mb={0.75}>
              ⚠ Abweichung zum erfassten Marktwert ({euroF(fahrzeug?.marktwert)}):{' '}
              {Math.round(abweichung * 100)} % — als Erkenntnis in {biberName} vermerkt.
            </Typography>
          ) : null}
          <Stack direction="row" gap={1} flexWrap="wrap" mb={0.75}>
            <Button
              size="small"
              variant="contained"
              sx={{ textTransform: 'none', background: BLAU }}
              startIcon={<Icon icon="tabler:check" />}
              onClick={uebernehmen}
            >
              Marktwert übernehmen ({euroF(ergebnis.wert)})
            </Button>
            <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setBefund(null)}>
              Verwerfen
            </Button>
          </Stack>
          {befund?.hinweisPflicht ? (
            <Box
              p="5px 8px"
              sx={{
                fontSize: 12,
                color: 'var(--ef-ton-text-gelb)',
                background: 'var(--ef-ton-gelb)',
                border: '1px solid #fde68a',
                borderRadius: '4px'
              }}
            >
              ⚠ {befund.hinweisPflicht}
            </Box>
          ) : null}
        </Box>
      ) : null}

      {gespeichert?.wert ? (
        <Typography fontSize={12.5} color="text.secondary" mt={1.25}>
          Zuletzt übernommene Indikation: {euroF(gespeichert.wert)} (Spanne{' '}
          {euroF(gespeichert.spanneVon)} – {euroF(gespeichert.spanneBis)}, Konfidenz{' '}
          {gespeichert.konfidenz || '–'}
          {gespeichert.stand ? ` · Stand ${String(gespeichert.stand).slice(0, 10)}` : ''})
        </Typography>
      ) : null}
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Fahrzeugkarte (Scan-Zone → Fahrzeugdaten → Marktwert)
   ═══════════════════════════════════════════════════════════════════════════ */

function FahrzeugKarte({
  fahrzeug,
  index,
  basisPfad,
  aendere,
  offen,
  umschalten,
  loeschen,
  firmenOptionen
}) {
  const schreibe = (feld, wert) => aendere(`${basisPfad}.${index}.${feld}`, wert);
  const titel =
    [fahrzeug?.marke, fahrzeug?.modell].filter(Boolean).join(' ') || `Fahrzeug ${index + 1}`;

  return (
    <Box
      border={1}
      borderColor="divider"
      borderRadius="8px"
      mb={1.5}
      sx={{ background: 'var(--ef-karte)' }}
    >
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        p="10px 12px"
        flexWrap="wrap"
        sx={{ cursor: 'pointer' }}
        onClick={umschalten}
      >
        <Typography fontSize={20}>{typIcon(fahrzeug?.typ)}</Typography>
        <Box minWidth={0}>
          <Typography fontSize={14} fontWeight={700}>
            {titel}
          </Typography>
          <Typography fontSize={12.5} color="text.secondary">
            {[
              fahrzeug?.kennzeichen,
              fahrzeug?.baujahr ? `EZ ${fahrzeug.baujahr}` : '',
              fahrzeug?.km ? `${Number(fahrzeug.km).toLocaleString('de-DE')} km` : '',
              fahrzeug?.halter
            ]
              .filter(Boolean)
              .join(' · ') || 'Noch keine Fahrzeugdaten erfasst'}
          </Typography>
        </Box>
        <Box ml="auto" />
        {fahrzeug?.marktwertQuelle ? (
          <Chip
            size="small"
            variant="outlined"
            label={quelleLabel(fahrzeug.marktwertQuelle)}
            sx={{ fontSize: 12 }}
          />
        ) : null}
        <Typography fontSize={14} fontWeight={700} fontFamily="inherit">
          {euroF(fahrzeug?.marktwert)}
        </Typography>
        <Tooltip title="Fahrzeug löschen">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm(`„${titel}" wirklich löschen?`)) loeschen();
            }}
          >
            <Icon icon="tabler:trash" width={16} />
          </IconButton>
        </Tooltip>
        <IconButton size="small">
          <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={18} />
        </IconButton>
      </Stack>

      <Collapse in={offen} unmountOnExit>
        <Divider />
        <Box p="12px 14px">
          <ScanZone fahrzeug={fahrzeug} schreibe={schreibe} />

          <Box
            p="12px 14px"
            mb={1.5}
            sx={{
              background: 'var(--ef-ton-blau)',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '7px'
            }}
          >
            <BlockKopf text="🚗 Fahrzeugdaten" />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Fahrzeugtyp"
                  typ="select"
                  optionen={KFZ_TYPEN}
                  wert={fahrzeug?.typ}
                  onCommit={(w) => schreibe('typ', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Marke"
                  platzhalter="z. B. Mercedes-Benz"
                  listeId="kfz-marken"
                  wert={fahrzeug?.marke}
                  onCommit={(w) => schreibe('marke', w)}
                />
                {/* Vorschlagsliste wie im Original (datalist, keine Pflichtauswahl). */}
                <datalist id="kfz-marken">
                  {MARKEN.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Modell / Ausstattung"
                  platzhalter="z. B. E 220d AMG Line"
                  wert={fahrzeug?.modell}
                  onCommit={(w) => schreibe('modell', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Baujahr / EZ"
                  typ="zahl"
                  platzhalter="2021"
                  wert={fahrzeug?.baujahr}
                  onCommit={(w) => schreibe('baujahr', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Erstzulassung"
                  typ="datum"
                  wert={fahrzeug?.erstzulassung}
                  onCommit={(w) => schreibe('erstzulassung', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="HSN / TSN"
                  platzhalter="0603 / BFT"
                  wert={fahrzeug?.hsnTsn}
                  onCommit={(w) => schreibe('hsnTsn', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Kennzeichen"
                  platzhalter="MA-XX 0000"
                  wert={fahrzeug?.kennzeichen}
                  onCommit={(w) => schreibe('kennzeichen', w ? String(w).toUpperCase() : w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Fahrgestellnummer (VIN)"
                  platzhalter="17-stellig"
                  wert={fahrzeug?.vin}
                  onCommit={(w) => schreibe('vin', w ? String(w).toUpperCase() : w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Farbe"
                  platzhalter="z. B. Anthrazit Metallic"
                  wert={fahrzeug?.farbe}
                  onCommit={(w) => schreibe('farbe', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Kilometerstand"
                  typ="zahl"
                  endAdornment="km"
                  wert={fahrzeug?.km}
                  onCommit={(w) => schreibe('km', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Fahrzeughalter / Eigentümer"
                  tipp={INFO_SICHERUNGSUEBEREIGNUNG}
                  platzhalter="Name laut Zulassungsbescheinigung"
                  wert={fahrzeug?.halter}
                  onCommit={(w) => schreibe('halter', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Kaufdatum"
                  typ="datum"
                  wert={fahrzeug?.kaufdatum}
                  onCommit={(w) => schreibe('kaufdatum', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Nächste HU / TÜV"
                  typ="datum"
                  wert={fahrzeug?.naechsteHu}
                  onCommit={(w) => schreibe('naechsteHu', w)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Finanziert"
                  tipp={INFO_VERKNUEPFUNG}
                  typ="select"
                  optionen={[
                    { wert: true, label: 'Ja' },
                    { wert: false, label: 'Nein' }
                  ]}
                  wert={fahrzeug?.finanziert}
                  onCommit={(w) => schreibe('finanziert', w)}
                  hilfe="Leasingfahrzeuge gehören dem Leasinggeber"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Feld
                  label="Als Vermögen ansetzen"
                  tipp="Nein, wenn das Fahrzeug Betriebsvermögen einer Firma ist: sein Wert steckt dann bereits in der Firmenbeteiligung und würde in der Bilanz doppelt zählen."
                  typ="select"
                  optionen={[
                    { wert: true, label: 'Ja' },
                    { wert: false, label: 'Nein — Betriebsvermögen, Wert in der Beteiligung' }
                  ]}
                  wert={fahrzeug?.alsVermoegen === false ? false : true}
                  onCommit={(w) => schreibe('alsVermoegen', w)}
                  hilfe="Gilt für alle Vermögenssummen (Bilanz, Selbstauskunft, Einreichung, Votum)"
                />
              </Grid>
              {/* Zuordnung Fahrzeug → Firma (Martin 01.10.2026): nur bei
                  Betriebsvermögen sichtbar — dort erscheint das Fahrzeug in der
                  Firmen-Vermögensbilanz der Beteiligung als nachrichtliche Zeile
                  „im Substanzwert enthalten". Rechnet nirgends mit. */}
              {fahrzeug?.alsVermoegen === false && firmenOptionen?.length ? (
                <Grid item xs={12} sm={6} md={4}>
                  <Feld
                    label="Gehört zu Firma"
                    tipp="Firmenbeteiligung, in deren Betriebsvermögen das Fahrzeug steht. Es erscheint dort nachrichtlich in der Vermögensbilanz der Firma."
                    typ="select"
                    optionen={firmenOptionen}
                    wert={fahrzeug?.gehoertZuFirma}
                    onCommit={(w) => schreibe('gehoertZuFirma', w)}
                    hilfe="Auswahl aus den Firmenbeteiligungen dieser Akte"
                  />
                </Grid>
              ) : null}
            </Grid>
          </Box>

          <MarktwertBlock fahrzeug={fahrzeug} schreibe={schreibe} />
        </Box>
      </Collapse>
    </Box>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Hauptkomponente
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * @param {Array<{wert:string,label:string}>} [props.firmenOptionen]  Optional:
 *   Firmenbeteiligungen der Akte für „Gehört zu Firma" (nur bei
 *   alsVermoegen:false). Ohne die Prop bleibt der Editor unverändert.
 */
export default function FahrzeugEditor({ daten, aendere, pfad = STANDARD_PFAD, firmenOptionen }) {
  const roh = liesPfad(daten, pfad);
  const liste = Array.isArray(roh) ? roh : [];
  const [offenId, setOffenId] = React.useState(null);

  const gesamt = liste.reduce((s, f) => s + (Number(f?.marktwert) || 0), 0);

  const anlegen = () => {
    const id = `pos-${Date.now()}`;
    aendere(pfad, [
      ...liste,
      { id, typ: KFZ_TYPEN[0].wert, marktwertQuelle: MARKTWERT_QUELLE_STANDARD }
    ]);
    setOffenId(id);
  };

  const loeschen = (index) =>
    aendere(
      pfad,
      liste.filter((_e, i) => i !== index)
    );

  return (
    <Box mb={3}>
      <Stack direction="row" alignItems="center" gap={1} mb={1.25} flexWrap="wrap">
        {/* Einfarbiges Tabler-Icon statt 🚗 — klassisches EasyFin-Design (30.09.2026). */}
        <Icon icon="tabler:car" width={20} color="#0177b3" style={{ flexShrink: 0 }} />
        <Typography fontSize={15} fontWeight={700}>
          Fahrzeuge &amp; Kfz-Vermögen ({liste.length})
        </Typography>
        <Chip
          size="small"
          variant="outlined"
          label={`Gesamt-Marktwert ${euroF(gesamt)}`}
          sx={{ fontSize: 12.5 }}
        />
        <Box ml="auto" />
        <Button
          size="small"
          variant="outlined"
          sx={{ textTransform: 'none' }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={anlegen}
        >
          Fahrzeug erfassen
        </Button>
      </Stack>

      <Typography fontSize={12.5} color="text.secondary" mb={1.5}>
        Marktwert per KI-Indikation (Opus) — bewusst ohne Schwacke/DAT (Lizenzkosten). Die
        Indikation ist kein Gutachten; für Beleihungszwecke gilt der Nachweis der Bank.
        Leasingfahrzeuge gehören dem Leasinggeber und sind kein Vermögen des Leasingnehmers.
      </Typography>

      {liste.length === 0 ? (
        <Typography fontSize={14} color="text.secondary">
          Noch keine Fahrzeuge erfasst.
        </Typography>
      ) : (
        liste.map((fahrzeug, index) => {
          const id = fahrzeug?.id ?? `idx-${index}`;

          return (
            <FahrzeugKarte
              key={id}
              fahrzeug={fahrzeug}
              index={index}
              basisPfad={pfad}
              aendere={aendere}
              offen={offenId === id}
              umschalten={() => setOffenId((a) => (a === id ? null : id))}
              loeschen={() => loeschen(index)}
              firmenOptionen={firmenOptionen}
            />
          );
        })
      )}
    </Box>
  );
}
