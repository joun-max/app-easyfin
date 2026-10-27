// ─────────────────────────────────────────────────────────────────────────────
// ElterngeldAssistent — geführter Prüfprozess „Elterngeld erfassen/bearbeiten".
//
// Martin 30.09.2026: „deutlich größer und hier einen geführten prüfungsprozess
// wie beim onboarding" + „das auch im easyfin design".
//
// VORBILD: Partner-Onboarding der Suite (src/views/pages/partnerOnboarding/
// index.jsx). Gleiche Bausteine: StepperWrapper, horizontaler MUI-Stepper mit
// Chevron (tabler:chevron-right) als Verbinder, je Schritt ein abgerundeter
// Avatar (CustomAvatar) mit Tabler-Icon und Titel darunter, bereits erreichte
// Schritte anklickbar (directJump-Regel: index <= erreichter Schritt), unten
// „Zurück" (outlined, secondary, large) links und „Weiter" (contained, large)
// rechts.
// Abweichungen wegen der EasyFin-Designregeln: erreichte Schritte in
// Primärblau-hell statt Grün; unter md nur der aktive Schritt plus
// „Schritt n von 5" (das Onboarding blendet die Leiste dort ganz aus).
//
// REINE DARSTELLUNG: Entwurf, autofill(), Vorschau und speichern() bleiben im
// ElterngeldBlock. Dieser Dialog ändert ausschließlich den Entwurf (setEntwurf)
// — keine neuen Felder, kein neuer Pfad; gespeichert wird nur über onSpeichern
// im letzten Schritt.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  useMediaQuery
} from '@mui/material';
import MuiStep from '@mui/material/Step';
import { styled, useTheme } from '@mui/material/styles';
import { Icon } from '@iconify/react';
import CustomAvatar from '@/views/components/Avatar';
import StepperCustomDot from '@/views/components/StepperCustomDot';
import StepperWrapper from '@/views/components/StepperWrapper';
import { InfoTip } from '../../InfoTip';
import { EF_BLAU, HinweisBox, UnterTitel } from '../../AbschnittKarte';
import { EG_BEZIEHER, EG_VARIANTEN, elterngeldRestlaufzeit, euroDe } from './einkommenRechnen';

// ── Schritte ────────────────────────────────────────────────────────────────
const SCHRITTE = [
  { slug: 'bezieher', titel: 'Wer bezieht?', icon: 'tabler:user' },
  { slug: 'variante', titel: 'Variante', icon: 'tabler:list-details' },
  { slug: 'zeitraum', titel: 'Einkommen & Zeitraum', icon: 'tabler:calendar-event' },
  { slug: 'bank', titel: 'Bankensicht', icon: 'tabler:building-bank' },
  { slug: 'ergebnis', titel: 'Ergebnis & Prüfung', icon: 'tabler:clipboard-check' }
];
const S_BEZIEHER = 0;
const S_VARIANTE = 1;
const S_ZEITRAUM = 2;
const S_BANK = 3;
const S_ERGEBNIS = SCHRITTE.length - 1;

// ── Texte ───────────────────────────────────────────────────────────────────
// Erklärkarten 1:1 aus der bisherigen Box „Was ist Elterngeld?" (Inhalt
// unverändert) — jetzt als Auswahlkarten je EG_VARIANTEN-`wert`.
// 'kombi' hatte keine eigene Erklärkarte: der Text beschreibt nur Label und
// Vorschau (calcElterngeldBetrag rechnet 'kombi' mit dem Basisbetrag).
const VARIANTEN_KARTEN = {
  basis: {
    titel: 'Basis-Elterngeld',
    text: '65–100 % des letzten Nettoeinkommens · Min. 300 € · Max. 1.800 €/Monat · 12 Monate (+2 Partnermonate)'
  },
  plus: {
    titel: 'ElterngeldPlus',
    text: 'Halber Betrag, doppelte Laufzeit · Bis zu 28 Monate nutzbar · Ideal bei Teilzeitarbeit nach der Geburt'
  },
  kombi: {
    titel: 'Kombination Basis + Plus',
    text: 'Basiselterngeld- und ElterngeldPlus-Monate kombiniert · Die Vorschau rechnet mit dem Betrag des Basiselterngelds'
  },
  bonus: {
    titel: 'Partnerschaftsbonus',
    text: 'Beide Elternteile arbeiten gleichzeitig 25–30h/Woche → je 4 zusätzliche ElterngeldPlus-Monate'
  }
};
const TEXT_KREDITVERGABE =
  'Elterngeld wird als Einkommen anerkannt, gilt aber nur befristet. Banken prüfen, ob und wann das reguläre Erwerbseinkommen wieder zur Verfügung steht.';
const TEXT_BERECHNUNG =
  'Vereinfachte Berechnung nach BEEG § 2 (Ersatzrate 65–100 %, Klammer 300–1.800 €; ElterngeldPlus = halber Betrag, mind. 150 €). Keine Behördenauskunft.';
export const TEXT_OHNE_ANERKENNUNG =
  'Ohne Bankanerkennung fließt dieses Einkommen NICHT in die Haushaltsrechnung ein.';

// Ton → Icon/Farbe, gleiche Werte wie HinweisBox in AbschnittKarte.jsx.
const TOENE = {
  info: { icon: 'tabler:info-circle', farbe: EF_BLAU },
  warnung: { icon: 'tabler:alert-triangle', farbe: '#b45309' },
  ok: { icon: 'tabler:circle-check', farbe: '#15803d' },
  fehler: { icon: 'tabler:circle-x', farbe: '#b91c1c' }
};

const HILFE = { sx: { fontSize: 14, mx: 0.5 } };

// ── Datum (rein textuell, keine Zeitzonen-Verschiebung) ─────────────────────
/** 'JJJJ-MM-TT' aus einem ISO-Text, sonst ''. */
export function isoTag(wert) {
  const s = String(wert ?? '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

/** TT.MM.JJJJ für die Anzeige, '—' wenn leer/ungültig. */
export function datumDe(wert) {
  const s = isoTag(wert);
  return s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : '—';
}

function tagDanach(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Vorschlag „Bezug bis" = Bezug von + Bezugsmonate − 1 Tag (Lebensmonate).
 * Fehlt der Stichtag im Zielmonat (z. B. 31. → Februar), endet der Zeitraum am
 * Monatsletzten (§ 188 Abs. 3 BGB). Nur UI-Vorbelegung im Entwurf — keine
 * Rechenregel für Betrag oder Haushaltsrechnung.
 */
function bezugsEndeVorschlag(von, monate) {
  const tag = isoTag(von);
  const n = Math.round(Number(monate));
  if (!tag || !Number.isFinite(n) || n < 1) return '';
  const j = Number(tag.slice(0, 4));
  const m = Number(tag.slice(5, 7)) - 1;
  const t = Number(tag.slice(8, 10));
  const letzterTag = new Date(Date.UTC(j, m + n + 1, 0)).getUTCDate();
  const ende =
    t > letzterTag ? new Date(Date.UTC(j, m + n, letzterTag)) : new Date(Date.UTC(j, m + n, t - 1));

  return ende.toISOString().slice(0, 10);
}

/**
 * „Zu prüfen" — reine Hinweise aus den erfassten Angaben (keine neue
 * Rechenregel). Restlaufzeit über elterngeldRestlaufzeit, Texte aus den
 * bestehenden Info-Texten des Blocks.
 */
function pruefpunkte(e) {
  const punkte = [
    {
      ton: 'info',
      text: 'Elterngeldbescheid liegt vor? Elterngeld ist bescheidpflichtig — der Bescheid gehört zu den Unterlagen für die Bank.'
    }
  ];
  const netto = Number(e.netto) || 0;
  const monate = Number(e.monate) || 0;
  const von = isoTag(e.bezugVon);
  const bis = isoTag(e.bezugBis);
  const rueckkehr = isoTag(e.rueckkehrDatum);
  const rest = elterngeldRestlaufzeit(bis);

  if (!e.bankAnerkannt) {
    punkte.push({ ton: 'warnung', text: TEXT_OHNE_ANERKENNUNG, schritt: S_BANK });
  }
  if (!isoTag(e.gebdatum)) {
    punkte.push({ ton: 'warnung', text: 'Geburtsdatum fehlt.', schritt: S_BEZIEHER });
  }
  if (netto <= 0) {
    punkte.push({
      ton: 'warnung',
      text: 'Ø-Netto 12 Monate vor Geburt fehlt — die Vorschau rechnet dann mit dem Mindestbetrag.',
      schritt: S_ZEITRAUM
    });
  }
  if (monate < 1 || monate > 28) {
    punkte.push({ ton: 'warnung', text: 'Bezugsmonate außerhalb von 1–28.', schritt: S_ZEITRAUM });
  }
  if (!bis) {
    punkte.push({
      ton: 'warnung',
      text: 'Bezugszeitraum unvollständig — ohne „Bezug bis“ lässt sich die Restlaufzeit nicht bestimmen.',
      schritt: S_ZEITRAUM
    });
  } else if (!von) {
    punkte.push({
      ton: 'warnung',
      text: 'Bezugszeitraum unvollständig — „Bezug von“ fehlt.',
      schritt: S_ZEITRAUM
    });
  }
  if (rest?.abgelaufen) {
    punkte.push({
      ton: 'fehler',
      text: `Bezug abgelaufen (Bezug bis ${datumDe(bis)}) — kein laufendes Elterngeld mehr.`,
      schritt: S_ZEITRAUM
    });
  } else if (rest && rest.monate <= 6) {
    punkte.push({
      ton: 'warnung',
      text: `${rest.text} — einige Banken berücksichtigen Elterngeld nur, wenn der Bezug noch mind. 3–6 Monate andauert.`,
      schritt: S_ZEITRAUM
    });
  } else if (rest) {
    punkte.push({ ton: 'info', text: `Restlaufzeit: ${rest.text} (Bezug bis ${datumDe(bis)}).` });
  }
  if (!e.rueckkehrGeplant) {
    punkte.push({
      ton: 'warnung',
      text: 'Keine Vollzeitrückkehr erfasst — Banken prüfen, ob und wann das reguläre Erwerbseinkommen wieder zur Verfügung steht.',
      schritt: S_BANK
    });
  } else if (!rueckkehr) {
    punkte.push({
      ton: 'warnung',
      text: 'Vollzeitrückkehr geplant, aber ohne Datum.',
      schritt: S_BANK
    });
  } else if (bis && rueckkehr > tagDanach(bis)) {
    punkte.push({
      ton: 'warnung',
      text: `Lücke zwischen Bezugsende (${datumDe(bis)}) und Rückkehr (${datumDe(rueckkehr)}) — Einkommen für diese Zeit klären.`,
      schritt: S_BANK
    });
  }
  if (!punkte.some((p) => p.ton === 'warnung' || p.ton === 'fehler')) {
    punkte.push({ ton: 'ok', text: 'Keine offenen Punkte aus den erfassten Angaben.' });
  }

  return punkte;
}

// ── Stepper-Schritt wie im Partner-Onboarding ───────────────────────────────
const Schritt = styled(MuiStep)(({ theme }) => ({
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(2),
  '&:first-of-type': { paddingLeft: 0 },
  '&:last-of-type': { paddingRight: 0 },
  '& .MuiStepLabel-iconContainer': { display: 'none' },
  '& .step-label': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center !important',
    justifyContent: 'center'
  },
  '& + svg': {
    flexShrink: 0,
    color: theme.palette.text.disabled,
    [theme.breakpoints.down('md')]: { display: 'none !important' }
  },
  '&.Mui-completed + svg': { color: theme.palette.primary.main }
}));

// ── Bausteine ───────────────────────────────────────────────────────────────
function Absatz({ children, mb = 2.5 }) {
  return (
    <Typography fontSize={15} color="text.secondary" lineHeight={1.6} mb={mb}>
      {children}
    </Typography>
  );
}

/** Anklickbare Erklärkarte (Radio): Auswahl = Primärblau-Rahmen + Häkchen. */
function VarianteKarte({ gewaehlt, titel, text, onWaehlen }) {
  return (
    <Box
      role="radio"
      aria-checked={gewaehlt}
      tabIndex={0}
      onClick={onWaehlen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onWaehlen();
        }
      }}
      sx={{
        height: '100%',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        p: 2,
        borderRadius: '6px',
        cursor: 'pointer',
        backgroundColor: 'var(--ef-karte)',
        border: '1px solid',
        borderColor: gewaehlt ? EF_BLAU : 'var(--ef-rahmen)',
        boxShadow: gewaehlt ? `0 0 0 1px ${EF_BLAU}` : 'none',
        transition: 'border-color .15s, box-shadow .15s',
        '&:hover': { borderColor: EF_BLAU },
        '&:focus-visible': { outline: `2px solid ${EF_BLAU}`, outlineOffset: 2 }
      }}>
      <Icon
        icon={gewaehlt ? 'tabler:circle-check' : 'tabler:circle'}
        width={22}
        color={gewaehlt ? EF_BLAU : 'var(--ef-text-sehr-leise)'}
        style={{ flexShrink: 0, marginTop: 1 }}
      />
      <Box minWidth={0}>
        <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)">
          {titel}
        </Typography>
        {text ? (
          <Typography fontSize={15} color="text.secondary" lineHeight={1.55} mt={0.5}>
            {text}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
}

/** Große, gut klickbare Auswahlzeile statt Mini-Checkbox. */
function AuswahlZeile({ checked, onChange, titel, text, children }) {
  return (
    <Box
      mb={1.5}
      sx={{
        borderRadius: '6px',
        backgroundColor: 'var(--ef-karte)',
        border: '1px solid',
        borderColor: checked ? EF_BLAU : 'var(--ef-rahmen)',
        boxShadow: checked ? `0 0 0 1px ${EF_BLAU}` : 'none',
        transition: 'border-color .15s, box-shadow .15s'
      }}>
      <Box
        component="label"
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1,
          px: 2,
          py: 1.5,
          cursor: 'pointer'
        }}>
        <Checkbox
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          sx={{ p: 0.5, mt: -0.25 }}
        />
        <Box minWidth={0}>
          <Typography fontSize={15} fontWeight={600} color="var(--ef-tinte)" lineHeight={1.5}>
            {titel}
          </Typography>
          {text ? (
            <Typography fontSize={15} color="text.secondary" lineHeight={1.5}>
              {text}
            </Typography>
          ) : null}
        </Box>
      </Box>
      {children ? (
        <Box px={2} pb={2} pl={{ xs: 2, sm: 7 }}>
          {children}
        </Box>
      ) : null}
    </Box>
  );
}

function Kennzahl({ label, wert, betont = false }) {
  return (
    <Box
      height="100%"
      px={2}
      py={1.5}
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '6px',
        backgroundColor: 'var(--ef-flaeche)'
      }}>
      <Typography fontSize={14} color="text.secondary">
        {label}
      </Typography>
      <Typography
        fontSize={betont ? 22 : 18}
        fontWeight={700}
        lineHeight={1.35}
        color={betont ? EF_BLAU : 'var(--ef-tinte)'}>
        {wert}
      </Typography>
    </Box>
  );
}

function Liste({ children }) {
  return (
    <Box
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '6px',
        backgroundColor: 'var(--ef-karte)',
        '& > * + *': { borderTop: '1px solid var(--ef-rahmen)' }
      }}>
      {children}
    </Box>
  );
}

function AendernKnopf({ onClick }) {
  return (
    <Button
      size="small"
      onClick={onClick}
      sx={{ textTransform: 'none', fontSize: 14, minWidth: 0, flexShrink: 0 }}>
      Ändern
    </Button>
  );
}

// ── Assistent ───────────────────────────────────────────────────────────────
export default function ElterngeldAssistent({
  open,
  entwurf,
  setEntwurf,
  autofill,
  vorschau,
  onSpeichern,
  onAbbrechen,
  info = {}
}) {
  const theme = useTheme();
  const klein = useMediaQuery(theme.breakpoints.down('sm'));

  // Bearbeiten eines bestehenden Eintrags startet direkt bei „Ergebnis &
  // Prüfung": alle Schritte sind bereits ausgefüllt, die Prüfliste zeigt sofort,
  // was fehlt, und jeder Schritt ist über die Leiste oder „Ändern" erreichbar.
  // (Der Block mountet den Assistenten je Öffnen neu — key —, daher reicht der
  // Startwert.)
  const bestehend = Boolean(entwurf?.id);
  const [schritt, setSchritt] = useState(bestehend ? S_ERGEBNIS : S_BEZIEHER);
  const [erreicht, setErreicht] = useState(bestehend ? S_ERGEBNIS : S_BEZIEHER);
  // Welche Zeitraum-Felder noch der automatische Vorschlag sind (vom Nutzer
  // nicht überschrieben). Reiner UI-Zustand, wird nicht gespeichert.
  const [vorschlag, setVorschlag] = useState({ von: false, bis: false });
  const inhaltRef = useRef(null);

  useEffect(() => {
    if (inhaltRef.current) inhaltRef.current.scrollTop = 0;
  }, [schritt]);

  const setze = (teil) => setEntwurf((e) => (e ? { ...e, ...teil } : e));

  // „Bezug von/bis" aus dem Geburtsdatum vorschlagen — nur für leere Felder
  // (bzw. Felder, die noch unser eigener Vorschlag sind).
  const zeitraumVorschlagen = () => {
    if (!entwurf) return;
    const vonNeu = !isoTag(entwurf.bezugVon) || vorschlag.von;
    const bisNeu = !isoTag(entwurf.bezugBis) || vorschlag.bis;
    const von = vonNeu ? isoTag(entwurf.gebdatum) : isoTag(entwurf.bezugVon);
    if (!von || (!vonNeu && !bisNeu)) return;
    const bis = bisNeu ? bezugsEndeVorschlag(von, entwurf.monate) : '';
    setze({
      ...(vonNeu ? { bezugVon: von } : {}),
      ...(bisNeu && bis ? { bezugBis: bis } : {})
    });
    setVorschlag({ von: vonNeu, bis: bisNeu && Boolean(bis) });
  };

  const geheZu = (ziel) => {
    if (ziel === S_ZEITRAUM) zeitraumVorschlagen();
    setSchritt(ziel);
    setErreicht((r) => Math.max(r, ziel));
  };
  const weiter = () => geheZu(Math.min(schritt + 1, S_ERGEBNIS));
  const zurueck = () => geheZu(Math.max(schritt - 1, 0));
  // Onboarding-Regel (directJump): nur bereits erreichte Schritte anspringen.
  const springe = (i) => {
    if (i <= erreicht && i !== schritt) geheZu(i);
  };

  // Bezieherwechsel: bestehende egAutofill-Logik unverändert.
  const waehleBezieher = (wert) =>
    setEntwurf((e) => ({
      ...e,
      bezieher: wert,
      ...autofill(wert === 'beide' ? 'at1' : wert)
    }));

  const aendereVon = (wert) => {
    setze({
      bezugVon: wert,
      ...(vorschlag.bis ? { bezugBis: bezugsEndeVorschlag(wert, entwurf.monate) } : {})
    });
    setVorschlag((v) => ({ ...v, von: false }));
  };
  const aendereBis = (wert) => {
    setze({ bezugBis: wert });
    setVorschlag((v) => ({ ...v, bis: false }));
  };
  const aendereMonate = (wert) =>
    setze({
      monate: wert,
      ...(vorschlag.bis && isoTag(entwurf.bezugVon)
        ? { bezugBis: bezugsEndeVorschlag(entwurf.bezugVon, wert) }
        : {})
    });

  const rateText = vorschau ? `${String(vorschau.rate).replace('.', ',')} %` : '—';

  // ── Schrittinhalte ────────────────────────────────────────────────────────
  const inhaltBezieher = () => (
    <>
      <UnterTitel icon="tabler:user">
        Wer bezieht Elterngeld?
        <InfoTip text={info.bezieher} />
      </UnterTitel>
      <Absatz>
        Beim Wechsel des Beziehers werden Name, Ø-Netto und Geburtsdatum neu aus der Akte vorbelegt
        — das Ø-Netto bevorzugt aus der Einkommensprüfung, das Geburtsdatum bevorzugt vom erwarteten
        Kind mit Termin.
      </Absatz>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <TextField
            select
            fullWidth
            label="Bezieher"
            value={entwurf.bezieher}
            onChange={(e) => waehleBezieher(e.target.value)}
            helperText={entwurf.bezieherName ? `Vorbelegt für ${entwurf.bezieherName}` : ' '}
            FormHelperTextProps={HILFE}>
            {EG_BEZIEHER.map((b) => (
              <MenuItem key={b.wert} value={b.wert}>
                {b.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            type="date"
            label="Geburtsdatum"
            InputLabelProps={{ shrink: true }}
            value={String(entwurf.gebdatum ?? '').slice(0, 10)}
            onChange={(e) => setze({ gebdatum: e.target.value })}
            helperText="Bei erwartetem Kind: errechneter Geburtstermin"
            FormHelperTextProps={HILFE}
          />
        </Grid>
      </Grid>
    </>
  );

  const inhaltVariante = () => (
    <>
      <UnterTitel icon="tabler:list-details">
        Bezugsvariante wählen
        <InfoTip text={info.variante} />
      </UnterTitel>
      <Absatz>
        Was ist Elterngeld? Die Karten zeigen die Eckdaten der Varianten — wählen Sie die
        zutreffende Variante aus.
      </Absatz>
      <Grid container spacing={2} role="radiogroup" aria-label="Bezugsvariante">
        {EG_VARIANTEN.map((v) => {
          const karte = VARIANTEN_KARTEN[v.wert] ?? { titel: v.label, text: '' };

          return (
            <Grid item xs={12} sm={6} key={v.wert}>
              <VarianteKarte
                gewaehlt={entwurf.variante === v.wert}
                titel={karte.titel}
                text={karte.text}
                onWaehlen={() => setze({ variante: v.wert })}
              />
            </Grid>
          );
        })}
      </Grid>
    </>
  );

  const inhaltZeitraum = () => (
    <>
      <UnterTitel icon="tabler:cash">
        Einkommen vor der Geburt
        <InfoTip text={info.einkommensgrundlage} />
      </UnterTitel>
      <Absatz>Das Ø-Netto ist aus der Akte vorbelegt und kann überschrieben werden.</Absatz>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            type="number"
            label="Ø-Netto 12 Monate vor Geburt"
            value={entwurf.netto}
            onChange={(e) => setze({ netto: e.target.value })}
            InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
          />
        </Grid>
      </Grid>

      <UnterTitel icon="tabler:calendar-event" mt={3.5}>
        Bezugszeitraum
      </UnterTitel>
      <Absatz>
        „Bezug von/bis“ wird aus dem Geburtsdatum vorgeschlagen, solange die Felder leer sind (bis =
        von + Bezugsmonate − 1 Tag). Der Vorschlag kann überschrieben werden.
      </Absatz>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            type="number"
            label="Bezugsmonate (1–28)"
            inputProps={{ min: 1, max: 28 }}
            value={entwurf.monate}
            onChange={(e) => aendereMonate(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            type="date"
            label="Bezug von"
            InputLabelProps={{ shrink: true }}
            value={String(entwurf.bezugVon ?? '').slice(0, 10)}
            onChange={(e) => aendereVon(e.target.value)}
            helperText={vorschlag.von ? 'Vorschlag aus dem Geburtsdatum' : ' '}
            FormHelperTextProps={HILFE}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            type="date"
            label="Bezug bis"
            InputLabelProps={{ shrink: true }}
            value={String(entwurf.bezugBis ?? '').slice(0, 10)}
            onChange={(e) => aendereBis(e.target.value)}
            helperText={vorschlag.bis ? 'Vorschlag: von + Bezugsmonate − 1 Tag' : ' '}
            FormHelperTextProps={HILFE}
          />
        </Grid>
      </Grid>
      {!isoTag(entwurf.gebdatum) && !isoTag(entwurf.bezugVon) ? (
        <HinweisBox ton="info" mt={2} mb={0}>
          <Typography component="span" fontSize={15}>
            Ohne Geburtsdatum (Schritt 1) gibt es keinen Vorschlag für den Bezugszeitraum.
          </Typography>
        </HinweisBox>
      ) : null}
      {vorschau ? (
        <Typography fontSize={15} color="var(--ef-tinte)" mt={2.5}>
          Vorschau:{' '}
          <Box component="strong" color={EF_BLAU}>
            {euroDe(vorschau.betrag)} / Monat
          </Box>{' '}
          · Ersatzrate {rateText}
        </Typography>
      ) : null}
    </>
  );

  const inhaltBank = () => (
    <>
      <UnterTitel icon="tabler:building-bank">Bankensicht</UnterTitel>
      <HinweisBox ton="info" mb={2.5}>
        <Typography component="div" fontSize={15} lineHeight={1.6}>
          <Box component="strong">Wichtig für die Kreditvergabe:</Box> {TEXT_KREDITVERGABE}
        </Typography>
        {info.kreditrelevanz ? (
          <Typography component="div" fontSize={15} lineHeight={1.6} mt={1}>
            {info.kreditrelevanz}
          </Typography>
        ) : null}
      </HinweisBox>
      <AuswahlZeile
        checked={!!entwurf.bankAnerkannt}
        onChange={(wert) => setze({ bankAnerkannt: wert })}
        titel="Von der Bank als Einkommen anerkannt"
        text="Nur dann Eingang in die Haushaltsrechnung."
      />
      <AuswahlZeile
        checked={!!entwurf.rueckkehrGeplant}
        onChange={(wert) => setze({ rueckkehrGeplant: wert })}
        titel="Vollzeitrückkehr geplant"
        text="Rückkehr ins reguläre Erwerbseinkommen nach dem Elterngeldbezug.">
        {entwurf.rueckkehrGeplant ? (
          <Grid container>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Rückkehr zum"
                InputLabelProps={{ shrink: true }}
                value={String(entwurf.rueckkehrDatum ?? '').slice(0, 10)}
                onChange={(e) => setze({ rueckkehrDatum: e.target.value })}
              />
            </Grid>
          </Grid>
        ) : null}
      </AuswahlZeile>
    </>
  );

  const inhaltErgebnis = () => {
    const monate = Number(entwurf.monate) || 0;
    const netto = Number(entwurf.netto) || 0;
    const bezieherLabel =
      EG_BEZIEHER.find((b) => b.wert === entwurf.bezieher)?.label ?? entwurf.bezieher;
    const varianteLabel =
      EG_VARIANTEN.find((v) => v.wert === entwurf.variante)?.label ?? entwurf.variante;
    const zeitraum =
      isoTag(entwurf.bezugVon) || isoTag(entwurf.bezugBis)
        ? ` · ${datumDe(entwurf.bezugVon)} – ${datumDe(entwurf.bezugBis)}`
        : '';
    let rueckkehr = 'nicht erfasst';
    if (entwurf.rueckkehrGeplant) {
      rueckkehr = isoTag(entwurf.rueckkehrDatum)
        ? `geplant zum ${datumDe(entwurf.rueckkehrDatum)}`
        : 'geplant, ohne Datum';
    }
    const angaben = [
      [
        'Bezieher',
        `${bezieherLabel}${entwurf.bezieherName ? ` · ${entwurf.bezieherName}` : ''}`,
        S_BEZIEHER
      ],
      ['Geburtsdatum', datumDe(entwurf.gebdatum), S_BEZIEHER],
      ['Bezugsvariante', varianteLabel || '—', S_VARIANTE],
      ['Ø-Netto vor Geburt', netto > 0 ? euroDe(netto) : '—', S_ZEITRAUM],
      ['Bezug', `${monate} Monate${zeitraum}`, S_ZEITRAUM],
      ['Bankanerkennung', entwurf.bankAnerkannt ? 'Ja' : 'Nein', S_BANK],
      ['Vollzeitrückkehr', rueckkehr, S_BANK]
    ];

    return (
      <>
        <UnterTitel icon="tabler:clipboard-check">Ergebnis</UnterTitel>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Kennzahl label="Elterngeld / Monat" wert={euroDe(vorschau?.betrag)} betont />
          </Grid>
          <Grid item xs={6} md={3}>
            <Kennzahl label="Ersatzrate" wert={rateText} />
          </Grid>
          <Grid item xs={6} md={3}>
            <Kennzahl label="Laufzeit" wert={`${entwurf.monate || 0} Monate`} />
          </Grid>
          <Grid item xs={6} md={3}>
            <Kennzahl
              label="Gesamtleistung"
              wert={euroDe((vorschau?.betrag ?? 0) * (Number(entwurf.monate) || 0))}
            />
          </Grid>
        </Grid>
        <Typography fontSize={14} color="text.secondary" mt={1.5}>
          {TEXT_BERECHNUNG}
        </Typography>

        <Grid container spacing={3} mt={0.5}>
          <Grid item xs={12} md={6}>
            <UnterTitel icon="tabler:list-details">Erfasste Angaben</UnterTitel>
            <Liste>
              {angaben.map(([label, wert, ziel]) => (
                <Stack key={label} direction="row" alignItems="center" gap={1.5} px={2} py={1}>
                  <Typography fontSize={14} color="text.secondary" width={140} flexShrink={0}>
                    {label}
                  </Typography>
                  <Typography fontSize={15} color="var(--ef-tinte)" flex={1} minWidth={0}>
                    {wert}
                  </Typography>
                  <AendernKnopf onClick={() => geheZu(ziel)} />
                </Stack>
              ))}
            </Liste>
          </Grid>
          <Grid item xs={12} md={6}>
            <UnterTitel icon="tabler:checklist">Zu prüfen</UnterTitel>
            <Liste>
              {pruefpunkte(entwurf).map((p) => {
                const t = TOENE[p.ton] ?? TOENE.info;

                return (
                  <Stack
                    key={p.text}
                    direction="row"
                    alignItems="flex-start"
                    gap={1.25}
                    px={2}
                    py={1.25}>
                    <Icon
                      icon={t.icon}
                      width={20}
                      color={t.farbe}
                      style={{ flexShrink: 0, marginTop: 1 }}
                    />
                    <Typography fontSize={15} color="var(--ef-tinte)" lineHeight={1.5} flex={1}>
                      {p.text}
                    </Typography>
                    {typeof p.schritt === 'number' ? (
                      <AendernKnopf onClick={() => geheZu(p.schritt)} />
                    ) : null}
                  </Stack>
                );
              })}
            </Liste>
          </Grid>
        </Grid>
      </>
    );
  };

  const INHALTE = [inhaltBezieher, inhaltVariante, inhaltZeitraum, inhaltBank, inhaltErgebnis];
  const letzter = schritt === S_ERGEBNIS;

  return (
    <Dialog
      open={open}
      // Kein Schließen per Klick daneben — sonst ginge der halbe Durchlauf
      // verloren. Escape, „Abbrechen" und das X schließen weiterhin.
      onClose={(_, grund) => {
        if (grund !== 'backdropClick') onAbbrechen();
      }}
      maxWidth="md"
      fullWidth
      fullScreen={klein}
      scroll="paper">
      {entwurf && (
        <>
          <DialogTitle component="div" sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
            <Stack direction="row" alignItems="flex-start" gap={2}>
              <Box flex={1} minWidth={0}>
                <Typography fontSize={20} fontWeight={700} color="var(--ef-tinte)">
                  {entwurf.id ? 'Elterngeld bearbeiten' : 'Elterngeld erfassen'}
                </Typography>
                <Typography fontSize={15} color="text.secondary">
                  BEEG § 1 ff. · Basiselterngeld / ElterngeldPlus / Partnerschaftsbonus
                </Typography>
              </Box>
              <IconButton aria-label="Schließen" onClick={onAbbrechen} sx={{ mt: -0.5 }}>
                <Icon icon="tabler:x" width={20} />
              </IconButton>
            </Stack>
          </DialogTitle>

          <Box px={3} pb={2} borderBottom="1px solid var(--ef-rahmen)">
            <StepperWrapper>
              <Stepper
                activeStep={schritt}
                connector={<Icon icon="tabler:chevron-right" width={20} />}
                sx={{ justifyContent: 'space-between' }}>
                {SCHRITTE.map((s, i) => {
                  const aktiv = i === schritt;
                  const besucht = i <= erreicht;
                  const RenderAvatar = besucht ? CustomAvatar : Avatar;

                  return (
                    <Schritt
                      key={s.slug}
                      sx={aktiv ? undefined : { display: { xs: 'none', md: 'block' } }}>
                      <StepLabel StepIconComponent={StepperCustomDot}>
                        <Box
                          className="step-label"
                          role="button"
                          tabIndex={besucht && !aktiv ? 0 : -1}
                          aria-current={aktiv ? 'step' : undefined}
                          onClick={() => springe(i)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              springe(i);
                            }
                          }}
                          sx={{ cursor: besucht ? 'pointer' : 'default' }}>
                          <RenderAvatar
                            variant="rounded"
                            {...(besucht && { color: 'primary', skin: aktiv ? 'filled' : 'light' })}
                            sx={{
                              width: 40,
                              height: 40,
                              mr: '0 !important',
                              ...(aktiv && { boxShadow: (t) => t.shadows[5] })
                            }}>
                            <Icon icon={s.icon} width={22} />
                          </RenderAvatar>
                          <Typography className="step-title" mt={1} textAlign="center">
                            {s.titel}
                          </Typography>
                        </Box>
                      </StepLabel>
                    </Schritt>
                  );
                })}
              </Stepper>
            </StepperWrapper>
            <Typography
              fontSize={14}
              color="text.secondary"
              textAlign="center"
              mt={1}
              sx={{ display: { xs: 'block', md: 'none' } }}>
              Schritt {schritt + 1} von {SCHRITTE.length}
            </Typography>
          </Box>

          <DialogContent
            ref={inhaltRef}
            sx={{
              px: 3,
              py: 3,
              minHeight: { md: 440 },
              borderBottom: '1px solid var(--ef-rahmen)'
            }}>
            {INHALTE[schritt]()}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between', gap: 1.5 }}>
            <Button
              size="large"
              variant="outlined"
              color="secondary"
              disabled={schritt === 0}
              onClick={zurueck}
              startIcon={<Icon icon="tabler:chevron-left" />}
              sx={{ textTransform: 'none', fontSize: 15 }}>
              Zurück
            </Button>
            <Stack direction="row" gap={1.5}>
              <Button
                size="large"
                color="secondary"
                onClick={onAbbrechen}
                sx={{ textTransform: 'none', fontSize: 15 }}>
                Abbrechen
              </Button>
              {letzter ? (
                <Button
                  size="large"
                  variant="contained"
                  onClick={onSpeichern}
                  startIcon={<Icon icon="tabler:device-floppy" />}
                  sx={{ textTransform: 'none', fontSize: 15 }}>
                  Speichern
                </Button>
              ) : (
                <Button
                  size="large"
                  variant="contained"
                  onClick={weiter}
                  endIcon={<Icon icon="tabler:chevron-right" />}
                  sx={{ textTransform: 'none', fontSize: 15 }}>
                  Weiter
                </Button>
              )}
            </Stack>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
