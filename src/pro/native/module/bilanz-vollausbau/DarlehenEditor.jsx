// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Darlehens-Vollerfassung (Nativ-Port von buildDarlehenHtml,
// Original C:/dev/easyhypo-cowork/public/easybaufi-workflow.html Z. 23343–23520).
// Je Darlehen eine aufklappbare Karte mit Kopfzeilen-Badge
// „{Geber} · {Betrag} € · {Sollzins} %", Sonderprodukte-Chip (Bibi-Katalog,
// Original Z. 18999–19020) und den Original-Blöcken IN DERSELBEN REIHENFOLGE:
//   1  Basisdaten             (Darlehensart … Erwerbsjahr / Beginn)
//   2  ⚙ Tilgungsparameter    (Start-/aktueller Tilgungssatz, m_past, Ablösemonat)
//   3  📊 Aktuelle Stände     (Restschuld heute + Abgleich, Restschuld zum
//                              Ablösetermin, IBAN, Grundschuldart Brief/Buch)
//   4  🔗 Sichernde Grundschulden — DarlehenGrundschuldVerknuepfung im
//                              Karten-Modus (m:n-Tabelle proAnalyse.darlehenGrundschuld)
//   5  📉 Zinsdifferenz (Bankzins vs. Referenzzins) mit ECHTEM Bundesbank-Import
//                              (/api/pro/bilanz-vollausbau/referenzzins) und dem
//                              aufklappbaren Amortisationsplan
//   6  📐 Berechnungsergebnis  (Mosaik-Box, Original Z. 9238–9258)
//   7  📋 Abgetretene Verträge (Collaterals) — CollateralBlock im Karten-Modus
//   8  🏦 Refinanzierungs-Profil + Anschlussfinanzierungs-Szenario
//
// Live-Werte kommen aus analysiereDarlehen()/calcRS()/baueTilgungsplan()
// (proAnalyseRechnen.js) — keine zweite Rechenlogik. Bidirektionale
// Datum↔Jahre-Logik wie im Original (onBindEndChange/onLaufzeitEndeChange
// Z. 9270–9299): ein manuell gesetztes „Zinsbindung bis" bzw. „Laufzeitende"
// rechnet die Jahre zurück.
// Datenhaltung: applicantData.proAnalyse.immoDarlehen[i].* über {daten, aendere};
// alle bisherigen Feldnamen bleiben unverändert, neue Felder sind rein additiv.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import { liesPfad, istGefuellt } from '../../feldWerkzeuge';
import { euro2, monthsBetween, restschuldAmpel } from '../../proAnalyseRechnen';
import { darlehenLive } from '../../darlehenLiveKern';
import AmortisationsPlan from './AmortisationsPlan';
import CollateralBlock from './CollateralBlock';
import DarlehenGrundschuldVerknuepfung from './DarlehenGrundschuldVerknuepfung';
import RefiProfilBlock from './RefiProfilBlock';
import { InfoTip } from './BilanzBausteine';
import { leseBilanzDaten } from './bilanzDatenquelle';
import { referenzzinsLaden, sonderprodukteAnreichern } from './darlehenDienste';
import { marktzinsenMitBundesbank } from './refiKatalog';
import { FARBE } from './bilanzKonstanten';
import { FELDHERKUNFT, HerkunftMarke } from './feldHerkunft';
import {
  EingabeFeld,
  EingabeZone,
  ErgebnisZone,
  HerkunftFilter,
  ZeitachseKarte,
  ZonenRaster,
  ergebnisHerkunftArten
} from './AnalyseZonen';
import { darlehenDesObjekts, neuesDarlehen } from './objektSicherheiten';

const MONO = 'inherit';

// Darlehensarten wörtlich aus dem Original-Select
export const DARLEHENSARTEN = [
  'Immobiliendarlehen',
  'Bauspardarlehen',
  'KfW',
  'Nachrangdarlehen',
  'Endfälliges Darlehen'
];

// Original-Tooltips (data-tip) 1:1 — sie erklären die Live-Felder.
const TIP = {
  bindEnd:
    'Ende der Sollzinsbindung — berechnet aus Zinsbindungsbeginn + Zinsbindung (Jahre). Bis zu diesem Datum ist der Sollzins vertraglich fest; danach folgt eine Anschlussfinanzierung bzw. Prolongation zu dann gültigen Konditionen. Manuell überschreibbar — dann wird die Dauer zurückgerechnet.',
  laufzeitende:
    'Voraussichtliches Ende der gesamten Darlehenslaufzeit — berechnet aus Beginn + Laufzeit (Jahre), also der Zeitpunkt der vollständigen Rückzahlung bei gleichbleibender Tilgung. Liegt i.d.R. nach dem Zinsbindungsende. Manuell überschreibbar — dann wird die Laufzeit zurückgerechnet.',
  takt: 'Tilgungssatz bezogen auf die aktuelle Restschuld (nicht mehr auf den ursprünglichen Darlehensbetrag). Bei Annuitätendarlehen steigt der effektive Tilgungssatz über die Laufzeit, weil bei konstanter Rate der Zinsanteil sinkt und der Tilgungsanteil wächst. Live berechnet.',
  mPast:
    'Vorberechnet aus Zinsbindungsbeginn bis heute. Überschreibbar — Feld leeren setzt zurück auf automatische Berechnung.',
  abloese:
    'Monat — gezählt ab Darlehensbeginn (Monat 0 = Zinsbindungsbeginn) — zu dem das Darlehen vorzeitig vollständig abgelöst oder umgeschuldet werden soll. Beispiel: 72 = nach 6 Jahren. Bestimmt die Restschuld zum Ablösetermin und die noch ausstehende Zinsdifferenz; im Amortisationsplan mit dem Blitz-Symbol markiert.',
  rsAkt:
    'Noch offene Darlehensschuld zum heutigen Stichtag — live aus dem Tilgungsverlauf (Restschuld nach den bereits vergangenen Monaten m_past). Kann aus EP2 importiert oder vom Vermittler überschrieben werden; Feld leeren setzt zurück auf die Berechnung.',
  rsAB: 'Voraussichtliche Restschuld zum gewählten Ablösemonat — die Summe, die bei einer Ablösung/Umschuldung zu diesem Termin noch zu tilgen wäre. Basis für die Vorfälligkeitsentschädigung und die Höhe der Anschlussfinanzierung. Live berechnet.',
  // Block 4 — 🔗 Sichernde Grundschulden (Original Z. 23342)
  grundschulden:
    'Welche Grundschuld(en) sichern dieses Darlehen? Eine Grundschuld kann auch mehrere Darlehen sichern, und ein Darlehen kann durch mehrere Grundschulden gesichert sein (z.B. wenn auf zwei Immobilien verteilt).',
  // Block 5 — 📉 Zinsdifferenz (Original Z. 23418–23434)
  zinsdiff:
    'ΔZins = monatliche Zinsdifferenz: der von der Bank vereinnahmte Sollzins minus der Refinanzierungszins (Referenzzins) auf die jeweilige Restschuld. Σ ΔZins = die über die Zeit aufsummierte (kumulierte) Zinsdifferenz — näherungsweise die Bruttomarge der Bank aus dem Zinsgeschäft.',
  rref: 'Referenzzins = Refinanzierungssatz der Bank, also die Rendite, zu der sie sich am Kapitalmarkt refinanziert (z.B. Pfandbriefrendite zum Darlehensbeginn). Sollzins − Referenzzins ergibt die Bankmarge. Aus der Bundesbank importierbar oder manuell überschreibbar.',
  zdPast:
    'Kumulierte Zinsdifferenz vom Darlehensbeginn bis heute (m_past = bereits vergangene Monate). Näherungsweise die Zinsmarge, die die Bank bis jetzt vereinnahmt hat.',
  zdBind:
    'Kumulierte Zinsdifferenz über die gesamte Sollzinsbindung (Beginn bis Ende der Festzinsperiode). Die gesamte Zinsmarge der Bank für die Bindungsfrist.',
  zdFuture:
    'Noch ausstehende Zinsmarge: Σ gesamt − Σ bisher. Die Zinsdifferenz, die bei einer Ablösung/Umschuldung heute bis zum Bindungsende noch offen ist — relevant für Vorfälligkeit und Wechselargumentation.',
  amort:
    'Der Amortisationsplan (Tilgungsplan) schlüsselt für jeden Monat auf, wie sich die Rate in Zins- und Tilgungsanteil teilt und wie die Restschuld dadurch sinkt. Bei Annuitätendarlehen bleibt die Rate konstant, der Zinsanteil sinkt und der Tilgungsanteil wächst. Diese Tabelle ergänzt zusätzlich den Refinanzierungs-/Referenzzins, die monatliche Zinsdifferenz (ΔZins) und die kumulierte Zinsdifferenz (Σ ΔZins ≈ Bankmarge). Markierungen: ◄ aktueller Monat, ⚡ Ablösemonat, ⏱ Bindungsende.',
  collaterals:
    'Bausparverträge, Lebensversicherungen oder Depots, die an dieses Darlehen abgetreten bzw. verpfändet sind — etwa als Sondertilgungsquelle oder als Tilgungsersatz eines endfälligen Darlehens.'
};

// Auswählbare Bundesbank-Reihen des Imports (Serverkatalog: REFERENZZINS_ARTEN
// in src/pages/api/pro/bilanz-vollausbau/referenzzins.js).
const REFERENZ_REIHEN = [
  {
    wert: 'pfandbrief',
    label: 'Pfandbriefrendite (Zinsstruktur, RLZ = Zinsbindung)',
    kurz: 'Pfandbrief'
  },
  { wert: 'bund', label: 'Bundeswertpapiere (Zinsstruktur, RLZ = Zinsbindung)', kurz: 'Bund' },
  {
    wert: 'mfi',
    label: 'Wohnungsbaukredite Neugeschäft (MFI-Zinsstatistik)',
    kurz: 'MFI-Wohnungsbau'
  }
];

// Quellenlink der Zinsdifferenz-Kopfzeile — wörtlich aus dem Original.
const BUNDESBANK_QUELLE =
  'https://www.bundesbank.de/de/statistiken/geld-und-kapitalmaerkte/zinssaetze-und-renditen/taegliche-zinsstruktur-fuer-pfandbriefe-650734';

// jur. Freigabe offen — rechtsnaher Pflichthinweis unter der Marge.
const MARGEN_HINWEIS =
  'Die Zinsdifferenz ist eine Näherung für die Bruttomarge aus dem Zinsgeschäft und beruht auf ' +
  'einem Marktdurchschnitt, nicht auf dem tatsächlichen Refinanzierungssatz des Instituts.';

// ── Sonderprodukte (SONDERPRODUKT_KATALOG, Original Z. 18999–19020) ──────────
export const SONDERPRODUKT_KATALOG = {
  generisch: [
    {
      icon: '🔧',
      titel: 'Tilgungssatzwechsel',
      text: 'Tilgungssatz während der Zinsbindung i.d.R. 1–3× pro Jahr kostenfrei änderbar (häufig zwischen 1 % und 10 % p.a.).'
    },
    {
      icon: '💶',
      titel: 'Sondertilgung',
      text: 'Jährliche kostenfreie Sondertilgung üblich (oft 5 % der Darlehenssumme p.a.).'
    },
    {
      icon: '⏱',
      titel: 'Forward-Darlehen',
      text: 'Zinssicherung für die Anschlussfinanzierung bis zu 36–60 Monate im Voraus möglich.'
    }
  ],
  institutsspezifisch: [
    {
      keys: ['münchener', 'muenchener', 'mhb', 'mhyp'],
      icon: '🔁',
      titel: 'Sondertilgung mit Wiederauszahlung (Münchener Modell)',
      text: 'Geleistete Sondertilgungen können bei Bedarf wieder abgerufen/ausgezahlt werden — Liquiditätsreserve ohne erneute Grundschuldbestellung.'
    },
    {
      keys: ['ing'],
      icon: '🎯',
      titel: 'Volltilgerdarlehen',
      text: 'Feste Rate bis zur vollständigen Tilgung zum Zinsbindungsende — kein Zinsänderungsrisiko, häufig mit Zinsrabatt.'
    },
    {
      keys: ['dkb', 'sparkasse', 'volksbank'],
      icon: '⏸',
      titel: 'Ratenpause / Tilgungsaussetzung',
      text: 'Vorübergehendes Aussetzen der Tilgung in definierten Zeiträumen möglich.'
    }
  ]
};

export function getSonderprodukteFuerBank(bankName) {
  if (!bankName) return [];
  const norm = String(bankName).toLowerCase().trim();
  const spezifisch = SONDERPRODUKT_KATALOG.institutsspezifisch
    .filter((e) => e.keys.some((k) => norm.includes(k)))
    .map((e) => ({ icon: e.icon, titel: e.titel, text: e.text }));
  return SONDERPRODUKT_KATALOG.generisch.concat(spezifisch);
}

// ── Live-Kennzahlen einer Darlehenszeile ────────────────────────────────────
// Der Rechenkern liegt seit 30.08.2026 in ../../darlehenLiveKern.js (UI-frei),
// damit ihn auch serverseitige Sichten nutzen können — hier unverändert
// re-exportiert, damit alle bestehenden Importe aus dieser Datei weiterlaufen.
export { darlehenLive };

// Herleitungswege des Zinsbindungsbeginns — Klartext für Tooltips/Fußnoten.
export const BIND_START_WEG = {
  erfasst: 'erfasst (Vermittler/EasyDocs)',
  restschuld: 'rückgerechnet aus dem Tilgungsverlauf zur erfassten Restschuld',
  bindEnde: 'Zinsbindungsende minus Bindungsdauer',
  erwerbsjahr: 'grob aus dem Erwerbsjahr (01.01.)',
  leer: 'nicht herleitbar'
};

// Jahre aus zwei Daten (yearsBetweenDates, Original Z. 9040–9043)
export const jahreZwischen = (startISO, endISO) => Math.round(monthsBetween(startISO, endISO) / 12);

// Feldherkunft (FELDHERKUNFT, HerkunftMarke) liegt in ./feldHerkunft —
// hier re-exportiert, damit bestehende Importe weiter funktionieren.
export { FELDHERKUNFT, HerkunftMarke };

/** Eck-Marke fuer die MUI-Outlined-Felder (Label im Rahmen) — jetzt lesbar gross. */
export function HerkunftBadge({ art }) {
  if (!FELDHERKUNFT[art]) return null;

  return (
    <Box
      component="span"
      sx={{
        position: 'absolute',
        top: -11,
        right: -4,
        zIndex: 5,
        lineHeight: 0,
        '& > span': { height: 20, fontSize: 10.5, px: '7px' }
      }}>
      <HerkunftMarke art={art} />
    </Box>
  );
}

/** Legende (Original Z. 4570–4576) — Marken mit Klartext. */
export function FeldherkunftLegende() {
  return (
    <Stack direction="row" alignItems="center" gap="8px 16px" flexWrap="wrap">
      <Typography fontSize={13.5} fontWeight={700} color="text.secondary">
        Feldherkunft:
      </Typography>
      {Object.entries(FELDHERKUNFT).map(([art, def]) => (
        <Stack key={art} direction="row" alignItems="center" gap={0.75}>
          <HerkunftMarke art={art} />
          <Typography fontSize={13.5} color="text.secondary">
            {def.hinweis}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

// ── Einzelfeld: Entwurf im State, Commit beim Verlassen (wie FeldKatalog) ────
export function Feld({
  label,
  hinweis,
  wert,
  typ = 'text',
  optionen,
  einheit,
  platzhalter,
  readonly,
  hintergrund,
  onCommit,
  reset,
  fussnote,
  herkunft
}) {
  const [entwurf, setEntwurf] = React.useState(wert ?? '');
  React.useEffect(() => {
    setEntwurf(wert ?? '');
  }, [wert]);

  // Rahmen nur bei Handlungsbedarf einfaerben (Ergaenzen / Manuell).
  const fhRahmen = FELDHERKUNFT[herkunft]?.feldRahmen;
  const beschriftung = (
    <>
      {label}
      <InfoTip text={hinweis} />
    </>
  );

  if (typ === 'select') {
    return (
      <Box sx={{ position: 'relative' }}>
        <HerkunftBadge art={herkunft} />
        <TextField
          select
          size="small"
          fullWidth
          sx={undefined}
          label={beschriftung}
          value={wert ?? ''}
          onChange={(e) => onCommit(e.target.value === '' ? undefined : e.target.value)}>
          <MenuItem value="">
            <em>—</em>
          </MenuItem>
          {(optionen ?? []).map((o) => (
            <MenuItem key={String(o.wert)} value={o.wert}>
              {o.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
    );
  }

  const istZahl = typ === 'betrag' || typ === 'prozent' || typ === 'zahl';
  const anzeige = typ === 'datum' ? String(entwurf ?? '').slice(0, 10) : (entwurf ?? '');

  return (
    <Box sx={{ position: 'relative' }}>
      <HerkunftBadge art={herkunft} />
      <TextField
        size="small"
        fullWidth
        label={beschriftung}
        value={anzeige}
        placeholder={platzhalter}
        type={typ === 'datum' ? 'date' : istZahl ? 'number' : 'text'}
        InputLabelProps={typ === 'datum' || platzhalter ? { shrink: true } : undefined}
        InputProps={{
          readOnly: !!readonly,
          endAdornment:
            einheit || reset ? (
              <InputAdornment position="end">
                {einheit ? (
                  <Typography fontSize={14} color="text.secondary">
                    {einheit}
                  </Typography>
                ) : null}
                {reset ? (
                  <Tooltip title={reset.titel}>
                    <IconButton size="small" onClick={reset.onClick} sx={{ ml: 0.25 }}>
                      <Icon icon="tabler:refresh" width={14} color={FARBE.primaer} />
                    </IconButton>
                  </Tooltip>
                ) : null}
              </InputAdornment>
            ) : undefined
        }}
        sx={{
          ...(hintergrund ? { '& .MuiInputBase-root': { bgcolor: hintergrund } } : {}),
          ...(fhRahmen
            ? {
                '& fieldset': {
                  borderColor: `${fhRahmen.farbe}${fhRahmen.art === 'dashed' ? 'aa' : ''}`,
                  borderStyle: fhRahmen.art,
                  borderWidth: fhRahmen.art === 'solid' ? 2 : 1
                }
              }
            : {})
        }}
        onChange={(e) => setEntwurf(e.target.value)}
        onBlur={() => {
          if (readonly) return;
          const roh = entwurf;
          const alt = typ === 'datum' ? String(wert ?? '').slice(0, 10) : (wert ?? '');
          if (String(roh ?? '') === String(alt ?? '')) return;
          if (roh === '' || roh === null || roh === undefined) return onCommit(undefined);
          onCommit(istZahl ? Number(roh) : roh);
        }}
      />
      {fussnote ? <Box mt={0.4}>{fussnote}</Box> : null}
    </Box>
  );
}

// ── Block-Rahmen (Original: farbige Kästen mit Kapitälchen-Überschrift) ─────
function Block({ titel, hinweis, farbe, hintergrund, rahmen, aktionen, children }) {
  return (
    <Box
      mt={1.25}
      p="10px 12px"
      border={`1px solid ${rahmen}`}
      borderRadius="6px"
      // `background` (nicht bgcolor), damit auch die Verläufe des Originals
      // („linear-gradient(135deg,#fffbeb,#fef3c7)") funktionieren.
      sx={{ background: hintergrund }}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
        <Typography fontSize={14} fontWeight={700} color={farbe} letterSpacing=".05em">
          {titel}
          <InfoTip text={hinweis} />
        </Typography>
        {aktionen}
      </Stack>
      {children}
    </Box>
  );
}

// ── Mosaik-Kachel der Box „📐 Berechnungsergebnis" (Original Z. 9253–9257) ──
function ErgebnisFeld({ label, wert, rand }) {
  return (
    <Box
      borderRadius="5px"
      p="7px 10px"
      bgcolor="rgba(255,255,255,.12)"
      borderLeft={`3px solid ${rand}`}>
      <Typography
        fontSize={13.5}
        fontWeight={700}
        letterSpacing=".05em"
        sx={{ opacity: 0.65 }}
        mb="3px">
        {label}
      </Typography>
      <Typography fontSize={14} fontWeight={800} fontFamily={MONO}>
        {wert}
      </Typography>
    </Box>
  );
}

// ── Eine Darlehenskarte ─────────────────────────────────────────────────────
function DarlehenKarte({
  d,
  index,
  basis,
  immoFix = false,
  daten,
  roh,
  alleDarlehen,
  aendere,
  immoOptionen,
  geberVorschlaege,
  mitSummary,
  standardOffen,
  onLoeschen
}) {
  const [offen, setOffen] = React.useState(!!standardOffen);
  const [sonderOffen, setSonderOffen] = React.useState(false);
  const [sonstigOffen, setSonstigOffen] = React.useState(false);
  // Block 5 — Bundesbank-Import
  const [reihe, setReihe] = React.useState('pfandbrief');
  const [importLaeuft, setImportLaeuft] = React.useState(false);
  const [importMeldung, setImportMeldung] = React.useState(null);
  // Block 5 — Amortisationsplan
  const [planOffen, setPlanOffen] = React.useState(false);
  const [planAnsicht, setPlanAnsicht] = React.useState('monate');
  // Sonderprodukte-Modal — Live-Anreicherung aus Bibi
  const [bibiExtra, setBibiExtra] = React.useState(null);
  // Herkunft-Filter der Analyse-Zonen (wie Klassik)
  const [filter, setFilter] = React.useState(null);

  const setz = (feld, wert) => aendere(`${basis}.${index}.${feld}`, wert);
  // Der Plan läuft über bis zu ~400 Monatszeilen — nur neu rechnen, wenn sich
  // die Darlehenszeile tatsächlich geändert hat.
  const live = React.useMemo(() => darlehenLive(d), [d]);
  const sonderprodukte = getSonderprodukteFuerBank(d?.geber);
  const ampel = restschuldAmpel(live.restschuldDiff);
  const marktzinsen = React.useMemo(
    () =>
      marktzinsenMitBundesbank(live.referenzzinsQuelle === 'importiert' ? live.referenzzins : null),
    [live.referenzzins, live.referenzzinsQuelle]
  );

  const badge = `${d?.geber || '–'} · ${(Number(d?.darlehensbetrag) || 0).toLocaleString('de-DE')} € · ${
    d?.sollzins || 0
  } %`;

  // Bekannte Geber + „Sonstiger" (Freitext) — Freitext bleibt der Speicherweg.
  const geberBekannt = geberVorschlaege.includes(d?.geber ?? '');
  const zeigeFreitext = sonstigOffen || (istGefuellt(d?.geber) && !geberBekannt);

  // onBindEndChange(): manuelles Bindungsende → Zinsbindung (Jahre) zurückrechnen
  const bindEndeGesetzt = (val) => {
    setz('bindEnd', val || undefined);
    if (d?.bindStart && val) {
      const jahre = jahreZwischen(d.bindStart, val);
      if (jahre > 0) setz('zinsbindungJahre', jahre);
    }
  };
  // onLaufzeitEndeChange(): manuelles Laufzeitende → Laufzeit (Jahre) zurückrechnen
  const laufzeitEndeGesetzt = (val) => {
    setz('laufzeitende', val || undefined);
    if (d?.bindStart && val) {
      const jahre = jahreZwischen(d.bindStart, val);
      if (jahre > 0) setz('laufzeitJahre', jahre);
    }
  };
  // onMonatePastChange(): Wert setzen = manuell, leeren = zurück auf Automatik
  const monatePastGesetzt = (val) => {
    if (val === undefined || val === null || val === '' || Number.isNaN(Number(val))) {
      setz('monatePastManuell', false);
      setz('monatePast', undefined);
      return;
    }
    setz('monatePast', Number(val));
    setz('monatePastManuell', true);
  };
  // onRestschuldAktuellChange(): analog — leeren fällt auf Berechnung/Import zurück
  const restschuldGesetzt = (val) => {
    if (val === undefined || val === null || val === '' || Number.isNaN(Number(val))) {
      setz('restschuldAktuell', undefined);
      setz('restschuldManuell', false);
      return;
    }
    setz('restschuldAktuell', Number(val));
    setz('restschuldManuell', true);
  };

  // onReferenzzinsChange(): Wert setzen = manuell, leeren = zurück auf Import
  const referenzzinsGesetzt = (val) => {
    if (val === undefined || val === null || val === '' || Number.isNaN(Number(val))) {
      setz('referenzzinsManuell', false);
      if (d?.referenzzinsImportiert == null) setz('referenzzins', undefined);
      else setz('referenzzins', Number(d.referenzzinsImportiert));

      return;
    }
    setz('referenzzins', Number(val));
    setz('referenzzinsManuell', true);
  };
  // resetReferenzzins(): auf den Import zurück (bzw. leer, wenn keiner da ist)
  const referenzzinsReset = () => {
    setz('referenzzinsManuell', false);
    if (d?.referenzzinsImportiert != null) setz('referenzzins', Number(d.referenzzinsImportiert));
    else setz('referenzzins', undefined);
  };

  /**
   * importReferenzzinsBundesbank(): im Original eine hartcodierte Tabelle nach
   * Beginnjahr — hier der echte Abruf der Bundesbank-Zeitreihe für
   * Zinsbindungsbeginn + Zinsbindung (genau das, was der Original-Kommentar als
   * „Produktion" beschrieb). Die Route legt den Satz zusätzlich in Bibi ab.
   */
  const bundesbankImport = async () => {
    setImportLaeuft(true);
    setImportMeldung(null);
    try {
      const erg = await referenzzinsLaden({
        art: reihe,
        jahre: Number(d?.zinsbindungJahre) || 0,
        datum: d?.bindStart || ''
      });
      setz('referenzzinsImportiert', erg.referenzzins);
      setz('referenzzins', erg.referenzzins);
      setz('referenzzinsManuell', false); // Import führend
      setz('referenzzinsSerie', erg.serie);
      setz('referenzzinsSerienId', erg.serienId);
      setz('referenzzinsPeriode', erg.periode);
      setz('referenzzinsStand', erg.stand ?? '');
      setImportMeldung({
        art: 'ok',
        text:
          `Referenzzins importiert: ${erg.referenzzins.toLocaleString('de-DE')} % ` +
          `(${erg.label}, Periode ${erg.periode}${erg.exakt ? '' : ' — nächstgelegener Stützpunkt'})` +
          (erg.wissen?.status ? ` · Bibi: ${erg.wissen.status}` : '')
      });
    } catch (fehler) {
      setImportMeldung({
        art: 'fehler',
        text:
          fehler?.status === 401
            ? 'Nicht angemeldet — der Bundesbank-Import läuft über die Suite-Sitzung.'
            : fehler?.message || 'Bundesbank-Import fehlgeschlagen'
      });
    } finally {
      setImportLaeuft(false);
    }
  };

  /**
   * Best-effort-Anreicherung der Sonderprodukte aus Bibi (Original Z. 19063–19078).
   * Schlägt sie fehl, bleibt es beim kuratierten Katalog — genau wie im Original.
   */
  const sonderprodukteOeffnen = () => {
    setSonderOffen(true);
    if (bibiExtra || !d?.geber) return;
    setBibiExtra({ laeuft: true, eintraege: [], bank: null });
    sonderprodukteAnreichern(d.geber)
      .then((erg) =>
        setBibiExtra({ laeuft: false, eintraege: erg.eintraege ?? [], bank: erg.bank ?? null })
      )
      .catch(() => setBibiExtra({ laeuft: false, eintraege: [], bank: null, fehler: true }));
  };

  // ── Analyse-Zonen wie in der Klassik-Erfassung (Martin 01.10.2026:
  // „klassik und pro") — gleiche Bausteine aus ./AnalyseZonen, gleiche Rechnung.
  const eingabeHk = (wert) => (istGefuellt(wert) ? 'erfasst' : 'eb');
  const hk = {
    tilgungSatzStart: eingabeHk(d?.tilgungSatzStart),
    monateAbloese: eingabeHk(d?.monateAbloese),
    startYear: eingabeHk(d?.startYear),
    // Pro-Korrekturen: leer = live, gesetzt = manuell (EP2-Restschuld = ep2)
    mPast: live.mPastManuell ? 'manuell' : 'live',
    restschuld:
      live.quelle === 'berechnet' ? 'live' : live.quelle === 'importiert' ? 'ep2' : 'manuell',
    beginn: live.bindStartWeg === 'erfasst' ? 'erfasst' : 'live',
    bindBis: d?.bindEnd ? 'erfasst' : 'live',
    rsAbloese: live.restschuldAbloeseQuelle === 'erfasst' ? 'ep2' : 'live'
  };
  const eingabeArten = [hk.tilgungSatzStart, hk.monateAbloese, hk.startYear];
  const zaehler = [...eingabeArten, hk.mPast, hk.restschuld, ...ergebnisHerkunftArten(hk)].reduce(
    (acc, art) => ({ ...acc, [art]: (acc[art] || 0) + 1 }),
    {}
  );
  const ergaenzt = eingabeArten.filter((a) => a !== 'eb').length;
  const abloeseFehlt = !live.monateAbloese && live.restschuldAbloeseQuelle !== 'erfasst';
  const fid = (feld) => `dlk-${String(d?.id ?? index).replace(/[^a-z0-9]/gi, '-')}-${feld}`;
  const restschuldUnter =
    live.quelle === 'berechnet'
      ? undefined
      : `${live.quelle === 'importiert' ? 'EP2' : 'Manuell'} ${euro2(live.rsAktuell)} · Δ ${
          live.restschuldDiff > 0 ? '+' : ''
        }${euro2(live.restschuldDiff)} (${ampel.text})`;

  const sp = { xs: 12, sm: 6, md: 3 };

  return (
    <Box border={1} borderColor="divider" borderRadius="6px" overflow="hidden" mb={1}>
      {/* Kopfzeile mit Badge + Sonderprodukte-Chip (Original-Header) */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        flexWrap="wrap"
        p="7px 12px"
        bgcolor="var(--ef-flaeche)"
        sx={{ cursor: 'pointer' }}
        onClick={() => setOffen((o) => !o)}>
        <Icon icon={offen ? 'tabler:chevron-down' : 'tabler:chevron-up'} width={15} />
        <Typography fontSize={14} fontWeight={700} color={FARBE.primaerDunkel}>
          Darlehen {index + 1}
        </Typography>
        <Typography fontSize={14} color="text.secondary" fontFamily={MONO}>
          {badge}
        </Typography>
        <Box ml="auto" />
        {sonderprodukte.length > 0 ? (
          <Tooltip title="Bekannte Sonderprodukte & Vertragsoptionen dieses Instituts (Quelle: Bibi)">
            <Chip
              size="small"
              label={`💡 Sonderprodukte (${sonderprodukte.length})`}
              onClick={(e) => {
                e.stopPropagation();
                sonderprodukteOeffnen();
              }}
              sx={{
                bgcolor: 'var(--ef-ton-gelb)',
                border: '1px solid #fde68a',
                color: 'var(--ef-ton-text-gelb)',
                fontWeight: 700,
                fontSize: 10.5
              }}
            />
          </Tooltip>
        ) : null}
        <Tooltip title="Darlehen löschen">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Darlehen wirklich löschen?')) onLoeschen();
            }}>
            <Icon icon="tabler:trash" width={15} />
          </IconButton>
        </Tooltip>
      </Stack>

      <Collapse in={offen} unmountOnExit>
        <Box p="12px">
          {/* ── 1 Basisdaten ─────────────────────────────────────────────── */}
          <Grid container spacing={2}>
            {/* Im Objekt-Kontext (nurImmoId) entfaellt das Feld — die
                Immobilie steht am Accordion selbst (Martin 19.08.2026:
                "anschrift nochmal ist nicht nötig"). */}
            {!immoFix ? (
              <Grid item {...sp}>
                <Feld
                  label="Immobilie"
                  typ="select"
                  optionen={immoOptionen}
                  wert={d?.immoId}
                  onCommit={(v) => setz('immoId', v)}
                />
              </Grid>
            ) : null}
            <Grid item {...sp}>
              <Feld
                label="Darlehensart"
                herkunft="ep2"
                typ="select"
                optionen={DARLEHENSARTEN.map((w) => ({ wert: w, label: w }))}
                wert={d?.art}
                onCommit={(v) => setz('art', v)}
              />
            </Grid>
            <Grid item {...sp}>
              {zeigeFreitext ? (
                <Feld
                  label="Darlehensgeber"
                  wert={d?.geber}
                  herkunft="ep2"
                  platzhalter="Institut eintragen"
                  onCommit={(v) => setz('geber', v)}
                />
              ) : (
                <Feld
                  label="Darlehensgeber"
                  herkunft="ep2"
                  typ="select"
                  optionen={[
                    ...geberVorschlaege.map((n) => ({ wert: n, label: n })),
                    { wert: '__sonstiger__', label: 'Sonstiger …' }
                  ]}
                  wert={d?.geber}
                  onCommit={(v) => {
                    if (v === '__sonstiger__') {
                      setSonstigOffen(true);
                      return;
                    }
                    setz('geber', v);
                  }}
                />
              )}
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Grundschuld"
                herkunft="ep2"
                typ="betrag"
                einheit="€"
                wert={d?.grundschuld}
                onCommit={(v) => setz('grundschuld', v)}
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Darlehensbetrag (PV)"
                herkunft="ep2"
                typ="betrag"
                einheit="€"
                wert={d?.darlehensbetrag}
                onCommit={(v) => setz('darlehensbetrag', v)}
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Sollzins p.a."
                herkunft="ep2"
                typ="prozent"
                einheit="%"
                wert={d?.sollzins}
                onCommit={(v) => setz('sollzins', v)}
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Rate monatl."
                herkunft="ep2"
                typ="betrag"
                einheit="€"
                wert={d?.rate}
                onCommit={(v) => setz('rate', v)}
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Zinsbindung (Jahre)"
                herkunft="ep2"
                typ="zahl"
                wert={d?.zinsbindungJahre}
                onCommit={(v) => setz('zinsbindungJahre', v)}
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Laufzeit (Jahre)"
                herkunft="ep2"
                typ="zahl"
                wert={d?.laufzeitJahre}
                onCommit={(v) => setz('laufzeitJahre', v)}
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Zinsbindungsbeginn"
                herkunft="ep2"
                typ="datum"
                wert={d?.bindStart}
                onCommit={(v) => setz('bindStart', v)}
                fussnote={
                  !d?.bindStart && live.bindStart ? (
                    <Typography fontSize={13.5} color="text.secondary">
                      Abgeleitet: {live.bindStart} — {BIND_START_WEG[live.bindStartWeg]}
                    </Typography>
                  ) : undefined
                }
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Zinsbindung bis"
                herkunft="live"
                hinweis={TIP.bindEnd}
                typ="datum"
                hintergrund="var(--ef-flaeche-stark)"
                wert={live.zinsbindungBis}
                onCommit={bindEndeGesetzt}
                reset={
                  d?.bindEnd
                    ? {
                        titel: 'Auf Berechnung aus Beginn + Zinsbindung (Jahre) zurücksetzen',
                        onClick: () => setz('bindEnd', undefined)
                      }
                    : undefined
                }
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="Laufzeitende"
                herkunft="live"
                hinweis={TIP.laufzeitende}
                typ="datum"
                hintergrund="var(--ef-flaeche-stark)"
                wert={live.laufzeitende}
                onCommit={laufzeitEndeGesetzt}
                reset={
                  d?.laufzeitende
                    ? {
                        titel: 'Auf Berechnung aus Beginn + Laufzeit (Jahre) zurücksetzen',
                        onClick: () => setz('laufzeitende', undefined)
                      }
                    : undefined
                }
              />
            </Grid>
            <Grid item {...sp}>
              <Feld
                label="IBAN / Kontonummer"
                herkunft="ep2"
                platzhalter="DE..."
                wert={d?.iban}
                onCommit={(v) => setz('iban', v)}
              />
            </Grid>
            <Grid item xs={12}>
              <Stack direction="row" alignItems="center" gap={1}>
                <Typography fontSize={14} color="text.secondary">
                  Grundschuldart
                </Typography>
                <Box sx={{ position: 'relative', width: 34, height: 14 }}>
                  <HerkunftBadge art="ep2" />
                </Box>
              </Stack>
              <RadioGroup
                row
                value={d?.grundschuldart === 'brief' ? 'brief' : 'buch'}
                onChange={(e) => setz('grundschuldart', e.target.value)}>
                <FormControlLabel
                  value="brief"
                  control={<Radio size="small" />}
                  label={<Typography fontSize={14}>Briefgrundschuld</Typography>}
                />
                <FormControlLabel
                  value="buch"
                  control={<Radio size="small" />}
                  label={<Typography fontSize={14}>Buchgrundschuld</Typography>}
                />
              </RadioGroup>
            </Grid>
          </Grid>

          {/* ── 2+3 Analyse & Berechnung (ersetzt „Tilgungsparameter" und
              „Aktuelle Stände"; dieselben Bausteine wie die Klassik-Erfassung) */}
          <Box
            mt={2}
            p={{ xs: '14px', md: '18px 20px' }}
            border="1px solid var(--ef-rahmen)"
            borderRadius="12px"
            bgcolor="var(--ef-karte)"
            display="flex"
            flexDirection="column"
            gap="18px">
            <Stack gap={1.5}>
              <Box>
                <Typography
                  fontSize={18}
                  lineHeight="24px"
                  fontWeight={700}
                  color="var(--ef-tinte)">
                  Analyse & Berechnung
                </Typography>
                <Typography fontSize={13.5} color="var(--ef-text-leise)" mt={0.25}>
                  Links ergänzen, rechts rechnet EasyBaufi live. Weiß = Eingabe, gestrichelt = noch
                  offen, blau = berechnet.
                </Typography>
              </Box>
              <HerkunftFilter zaehler={zaehler} filter={filter} setFilter={setFilter} />
            </Stack>

            <ZeitachseKarte
              live={live}
              abloeseFehlt={abloeseFehlt}
              abloeseFeldId={fid('abloese')}
              onAbloeseSetzen={(m) => setz('monateAbloese', m)}
            />

            <ZonenRaster>
              <EingabeZone
                ergaenzt={ergaenzt}
                gesamt={eingabeArten.length}
                untertitel="EasyBaufi-Ergänzung — nicht in EP2 enthalten. Korrekturen überschreiben Live-Werte, leeren = zurück auf Automatik.">
                <EingabeFeld
                  id={fid('tilgung')}
                  label="Start-Tilgung p. a."
                  einheit="%"
                  platzhalter={
                    live.ok && live.tilgungssatzStart != null
                      ? String(live.tilgungssatzStart.toFixed(2))
                      : ''
                  }
                  wert={d?.tilgungSatzStart}
                  herkunft={hk.tilgungSatzStart}
                  filter={filter}
                  info="Anfänglicher Tilgungssatz aus dem Darlehensvertrag oder EP2 — fehlt er, wird er aus Rate, Sollzins und Ursprungsbetrag berechnet (Platzhalter)."
                  onCommit={(v) => setz('tilgungSatzStart', v)}
                />
                <EingabeFeld
                  id={fid('abloese')}
                  label="Ablösemonat"
                  einheit="Monat"
                  platzhalter={
                    live.monateAbloeseAbgeleitet ? String(live.monateAbloese) : 'z. B. 72'
                  }
                  wert={d?.monateAbloese}
                  herkunft={hk.monateAbloese}
                  filter={filter}
                  info={TIP.abloese}
                  onCommit={(v) => setz('monateAbloese', v)}
                />
                <EingabeFeld
                  id={fid('startYear')}
                  label="Erwerbsjahr"
                  platzhalter="z. B. 2010"
                  wert={d?.startYear}
                  herkunft={hk.startYear}
                  filter={filter}
                  info="Jahr des Immobilienerwerbs — gibt der Kunde oder Vermittler an; kann ggf. aus dem Grundbuch (Abt. I, Auflassung) ausgelesen werden."
                  onCommit={(v) => setz('startYear', v)}
                />
                <EingabeFeld
                  id={fid('mPast')}
                  label="Vergangene Monate (Korrektur)"
                  einheit="M"
                  platzhalter={String(live.mPastAuto ?? live.mPast)}
                  wert={live.mPastManuell ? d?.monatePast : ''}
                  herkunft={hk.mPast}
                  filter={filter}
                  info={`${TIP.mPast} Leer lassen = automatisch aus Zinsbindungsbeginn bis heute.`}
                  onCommit={monatePastGesetzt}
                />
                <EingabeFeld
                  id={fid('restschuld')}
                  label="Aktuelle Restschuld (Korrektur)"
                  einheit="€"
                  platzhalter={live.ok ? String(Math.round(live.rsTheoretisch)) : ''}
                  wert={live.quelle === 'berechnet' ? '' : d?.restschuldAktuell}
                  herkunft={hk.restschuld}
                  filter={filter}
                  info={`${TIP.rsAkt} Leer lassen = live aus dem Tilgungsverlauf.`}
                  onCommit={restschuldGesetzt}
                />
              </EingabeZone>
              <ErgebnisZone
                live={live}
                hk={hk}
                filter={filter}
                beginnWegText={BIND_START_WEG[live.bindStartWeg] || BIND_START_WEG.leer}
                restschuldUnter={restschuldUnter}
              />
            </ZonenRaster>
          </Box>

          {/* ── 4 🔗 Sichernde Grundschulden ─────────────────────────────── */}
          <Block
            titel="🔗 Sichernde Grundschulden"
            hinweis={TIP.grundschulden}
            farbe="var(--ef-text-leise)"
            hintergrund="var(--ef-flaeche)"
            rahmen="var(--ef-rahmen)">
            <ErrorBoundary>
              <DarlehenGrundschuldVerknuepfung
                aendere={aendere}
                roh={roh}
                nurDarlehenId={d?.id ?? null}
              />
            </ErrorBoundary>
          </Block>

          {/* ── 5 📉 Zinsdifferenz (Bankzins vs. Referenzzins) ───────────── */}
          <Block
            titel="📉 Zinsdifferenz (Bankzins vs. Referenzzins)"
            hinweis={TIP.zinsdiff}
            farbe="var(--ef-text-leise)"
            hintergrund="var(--ef-flaeche)"
            rahmen="var(--ef-rahmen)"
            aktionen={
              <>
                <TextField
                  select
                  size="small"
                  value={reihe}
                  onChange={(e) => setReihe(e.target.value)}
                  sx={{ minWidth: 230, bgcolor: 'var(--ef-karte)', borderRadius: '4px' }}
                  SelectProps={{ sx: { fontSize: 14, height: 30 } }}>
                  {REFERENZ_REIHEN.map((r) => (
                    <MenuItem key={r.wert} value={r.wert} sx={{ fontSize: 13.5 }}>
                      {r.label}
                    </MenuItem>
                  ))}
                </TextField>
                <Button
                  size="small"
                  variant="contained"
                  disabled={importLaeuft}
                  onClick={bundesbankImport}
                  startIcon={
                    importLaeuft ? (
                      <CircularProgress size={12} color="inherit" />
                    ) : (
                      <Icon icon="tabler:download" width={13} />
                    )
                  }
                  sx={{ textTransform: 'none', fontSize: 13.5, py: 0.3 }}>
                  {importLaeuft ? 'lädt …' : 'Bundesbank-Import'}
                </Button>
                <Link
                  href={BUNDESBANK_QUELLE}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ fontSize: 13.5, color: FARBE.primaer }}>
                  Quelle ↗
                </Link>
              </>
            }>
            {importMeldung ? (
              <Box
                mb={1}
                p="6px 10px"
                borderRadius="5px"
                bgcolor={importMeldung.art === 'ok' ? '#f0fdf4' : '#fef2f2'}
                border={`1px solid ${importMeldung.art === 'ok' ? '#86efac' : '#fca5a5'}`}>
                <Typography
                  fontSize={14}
                  color={
                    importMeldung.art === 'ok'
                      ? 'var(--ef-ton-text-gruen)'
                      : 'var(--ef-ton-text-rot)'
                  }>
                  {importMeldung.art === 'ok' ? '✓ ' : '⚠ '}
                  {importMeldung.text}
                </Typography>
              </Box>
            ) : null}

            <Grid container spacing={2}>
              <Grid item {...sp}>
                <Feld
                  label="Referenzzins p.a. (r_ref)"
                  herkunft="live"
                  hinweis={TIP.rref}
                  typ="prozent"
                  einheit="%"
                  hintergrund="var(--ef-flaeche-stark)"
                  wert={live.referenzzins || ''}
                  onCommit={referenzzinsGesetzt}
                  reset={
                    d?.referenzzinsManuell || d?.referenzzinsImportiert != null
                      ? { titel: 'Auf Import zurücksetzen', onClick: referenzzinsReset }
                      : undefined
                  }
                  fussnote={
                    live.referenzzinsQuelle === 'importiert' ? (
                      <Typography fontSize={13.5} color={FARBE.primaer}>
                        Bundesbank-Import
                        {d?.referenzzinsSerie ? ` (${d.referenzzinsSerie})` : ''}
                        {d?.referenzzinsPeriode ? ` · ${d.referenzzinsPeriode}` : ''} · Marge{' '}
                        {live.marge >= 0 ? '+' : ''}
                        {live.marge.toFixed(2)} %
                      </Typography>
                    ) : live.referenzzinsQuelle === 'manuell' ? (
                      <Typography fontSize={13.5} color="text.secondary">
                        Manuell · Marge {live.marge >= 0 ? '+' : ''}
                        {live.marge.toFixed(2)} %
                      </Typography>
                    ) : (
                      <Typography fontSize={13.5} color={FARBE.orange}>
                        Kein Referenzzins — bitte importieren oder eingeben
                      </Typography>
                    )
                  }
                />
              </Grid>
              <Grid item {...sp}>
                <Feld
                  label="Σ ΔZins bisher (bis m_past)"
                  herkunft="live"
                  hinweis={TIP.zdPast}
                  typ="betrag"
                  einheit="€"
                  readonly
                  hintergrund="var(--ef-flaeche-stark)"
                  wert={live.zinsdiffPast}
                  onCommit={() => {}}
                />
              </Grid>
              <Grid item {...sp}>
                <Feld
                  label="Σ ΔZins gesamt (bis Bindungsende)"
                  herkunft="live"
                  hinweis={TIP.zdBind}
                  typ="betrag"
                  einheit="€"
                  readonly
                  hintergrund="var(--ef-flaeche-stark)"
                  wert={live.zinsdiffBindung}
                  onCommit={() => {}}
                />
              </Grid>
              <Grid item {...sp}>
                <Feld
                  label="Ausstehende ΔZins (heute → Ende)"
                  herkunft="live"
                  hinweis={TIP.zdFuture}
                  typ="betrag"
                  einheit="€"
                  readonly
                  hintergrund="var(--ef-flaeche-stark)"
                  wert={live.zinsdiffFuture}
                  onCommit={() => {}}
                />
              </Grid>
            </Grid>

            <Typography fontSize={13.5} color="text.secondary" mt={0.75}>
              {MARGEN_HINWEIS}
            </Typography>

            {/* ── 5b 📊 Amortisationsplan (im Zinsdifferenz-Block wie im Original) ─ */}
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mt={1}>
              <Button
                size="small"
                onClick={() => setPlanOffen((o) => !o)}
                startIcon={
                  <Icon
                    icon={planOffen ? 'tabler:chevron-down' : 'tabler:chevron-right'}
                    width={14}
                  />
                }
                sx={{
                  textTransform: 'none',
                  fontSize: 14,
                  color: FARBE.primaer,
                  fontWeight: 700
                }}>
                📊 Amortisationsplan {planOffen ? 'ausblenden' : 'anzeigen'}
              </Button>
              <InfoTip text={TIP.amort} />
              {planOffen ? (
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={planAnsicht}
                  onChange={(_e, v) => v && setPlanAnsicht(v)}
                  sx={{ ml: 'auto', bgcolor: 'var(--ef-karte)' }}>
                  <ToggleButton
                    value="monate"
                    sx={{ textTransform: 'none', fontSize: 13.5, py: 0.2 }}>
                    Erste 12 Monate + Highlights
                  </ToggleButton>
                  <ToggleButton
                    value="jahre"
                    sx={{ textTransform: 'none', fontSize: 13.5, py: 0.2 }}>
                    Jahresübersicht
                  </ToggleButton>
                </ToggleButtonGroup>
              ) : null}
            </Stack>
            <Collapse in={planOffen} unmountOnExit>
              <AmortisationsPlan
                zeilen={live.planZeilen}
                mPast={live.mPast}
                mAbloese={live.monateAbloese}
                mBindung={live.monateBindung}
                ansicht={planAnsicht}
              />
            </Collapse>
          </Block>

          {/* ── 6 📐 Berechnungsergebnis (Mosaik, Original Z. 9238–9258) ─── */}
          {mitSummary && live.ok ? (
            <Box
              mt={1.25}
              p="12px 14px"
              borderRadius="7px"
              color="#fff"
              sx={{ background: FARBE.primaer }}>
              <Typography
                fontSize={13.5}
                fontWeight={700}
                letterSpacing=".05em"
                sx={{ opacity: 0.7 }}
                mb={1}>
                📐 Berechnungsergebnis
              </Typography>
              <Box
                display="grid"
                gridTemplateColumns={{ xs: '1fr 1fr', md: 'repeat(4,1fr)' }}
                gap={1}>
                <ErgebnisFeld label="Monatsrate (PMT)" wert={euro2(live.rate)} rand="#7dd3e8" />
                <ErgebnisFeld
                  label="Restschuld m_AB"
                  wert={euro2(live.restschuldAbloese)}
                  rand="#86efac"
                />
                <ErgebnisFeld label="Gesamtzinsen" wert={euro2(live.gesamtzins)} rand="#fca5a5" />
                <ErgebnisFeld
                  label="Akt. Tilgungssatz"
                  wert={
                    live.tilgungssatzAktuell == null
                      ? '–'
                      : `${live.tilgungssatzAktuell.toFixed(3)} %`
                  }
                  rand="#c4b5fd"
                />
                <ErgebnisFeld
                  label="Σ ΔZins bisher"
                  wert={euro2(live.zinsdiffPast)}
                  rand="#fde68a"
                />
                <ErgebnisFeld
                  label="Σ ΔZins gesamt"
                  wert={euro2(live.zinsdiffBindung)}
                  rand="#fde68a"
                />
                <ErgebnisFeld
                  label="Aussteh. ΔZins"
                  wert={euro2(live.zinsdiffFuture)}
                  rand="#fed7aa"
                />
                <ErgebnisFeld
                  label="Plan-Monate"
                  wert={`${live.planZeilen.length} M`}
                  rand="#e2e8f0"
                />
              </Box>
            </Box>
          ) : null}

          {/* ── 7 📋 Abgetretene Verträge (Collaterals) ──────────────────── */}
          <Block
            titel="Abgetretene Verträge (Collaterals)"
            hinweis={TIP.collaterals}
            farbe="var(--ef-text-leise)"
            hintergrund="var(--ef-flaeche)"
            rahmen="var(--ef-rahmen)">
            <ErrorBoundary>
              <CollateralBlock
                daten={daten}
                aendere={aendere}
                immoDarlehen={alleDarlehen}
                nurIndex={index}
              />
            </ErrorBoundary>
          </Block>

          {/* ── 8 🏦 Refi-Profil + Anschlussfinanzierung ─────────────────── */}
          <ErrorBoundary>
            <RefiProfilBlock
              daten={daten}
              aendere={aendere}
              d={d}
              live={live}
              marktzinsen={marktzinsen}
            />
          </ErrorBoundary>
        </Box>
      </Collapse>

      {/* Sonderprodukte-Modal (Original openSonderprodukteModal, Z. 19023–19060) */}
      <Dialog open={sonderOffen} onClose={() => setSonderOffen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ background: '#b45309', color: 'var(--ef-karte)' }}>
          <Typography fontSize={16} fontWeight={800}>
            💡 Sonderprodukte &amp; Vertragsoptionen
          </Typography>
          <Typography fontSize={14} sx={{ opacity: 0.9 }}>
            {d?.geber || '–'} · Quelle: Bibi-Wissensdatenbank
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {sonderprodukte.map((it) => (
            <Stack
              key={it.titel}
              direction="row"
              gap={1.25}
              p="10px 12px"
              mb={0.9}
              border={1}
              borderColor="divider"
              borderLeft="3px solid #f59e0b"
              borderRadius="6px">
              <Typography fontSize={18}>{it.icon}</Typography>
              <Box>
                <Typography fontSize={14} fontWeight={700}>
                  {it.titel}
                </Typography>
                <Typography fontSize={14} color="text.secondary">
                  {it.text}
                </Typography>
                <Chip
                  size="small"
                  label="Quelle: Bibi-Produktblatt"
                  sx={{ mt: 0.6, fontSize: 13.5, height: 24 }}
                />
              </Box>
            </Stack>
          ))}
          {/* Live-Anreicherung aus Bibi (Original Z. 19063–19078: dort die
              easyhypo-Routen bibi-banken + bibi-wiki; in der Suite nativ
              /api/bibi/banken und /api/bibi/wissen). Best effort — Fehler
              bleiben still. */}
          {bibiExtra?.laeuft ? (
            <Stack direction="row" alignItems="center" gap={1} mt={1}>
              <CircularProgress size={13} />
              <Typography fontSize={14} color="text.secondary">
                Bibi-Wissensdatenbank wird abgefragt …
              </Typography>
            </Stack>
          ) : null}
          {bibiExtra && !bibiExtra.laeuft && bibiExtra.eintraege.length > 0 ? (
            <Box mt={1.25}>
              <Typography
                fontSize={13.5}
                fontWeight={700}
                color="var(--ef-ton-text-gelb)"
                letterSpacing=".05em"
                mb={0.75}>
                Aus Bibi (live){bibiExtra.bank?.name ? ` · ${bibiExtra.bank.name}` : ''}:
              </Typography>
              {bibiExtra.eintraege.map((w) => (
                <Box
                  key={String(w._id)}
                  p="9px 12px"
                  mb={0.75}
                  bgcolor="var(--ef-ton-gelb)"
                  border="1px solid #fde68a"
                  borderRadius="6px">
                  <Typography fontSize={13.5} fontWeight={700} color="var(--ef-tinte)" mb="2px">
                    {w.titel || '–'}
                  </Typography>
                  <Typography fontSize={14} color="text.secondary">
                    {String(w.inhalt || '').slice(0, 200)}
                    {String(w.inhalt || '').length > 200 ? '…' : ''}
                  </Typography>
                  {w.stand ? (
                    <Typography fontSize={13.5} color="text.secondary" mt="2px">
                      Stand {w.stand}
                    </Typography>
                  ) : null}
                </Box>
              ))}
            </Box>
          ) : null}
          {bibiExtra && !bibiExtra.laeuft && bibiExtra.eintraege.length === 0 ? (
            <Typography fontSize={13.5} color="text.secondary" fontStyle="italic" mt={1}>
              Keine zusätzlichen Bibi-Einträge zu diesem Institut — es gilt der kuratierte Katalog.
            </Typography>
          ) : null}

          <Box
            p="9px 12px"
            bgcolor="var(--ef-ton-blau)"
            border="1px solid #bfdbfe"
            borderRadius="6px"
            mt={1}>
            <Typography fontSize={14} color="var(--ef-ton-text-blau)">
              ℹ Prüfe zusätzlich den Darlehensvertrag auf individuelle Sonderkonditionen (z. B.
              abweichende Tilgungs- oder Sondertilgungsrechte).
            </Typography>
          </Box>
          <Stack direction="row" justifyContent="flex-end" mt={1.5}>
            <Button size="small" variant="contained" onClick={() => setSonderOffen(false)}>
              Schließen
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

// ── Editor über alle Darlehen ───────────────────────────────────────────────
/**
 * @param {string} [props.nurImmoId]  Gefilterte Sicht: nur Darlehen dieser
 *   Immobilie werden gezeigt, und „+ Darlehen erfassen" legt neue Positionen
 *   direkt MIT dieser immoId an. Der Datenpfad bleibt unverändert
 *   proAnalyse.immoDarlehen — es wird nichts umgezogen, nur gefiltert
 *   dargestellt; die Karten schreiben weiter auf ihren echten Array-Index.
 * @param {number[]} [props.nurIndizes]  Alternative Filterung über die echten
 *   Indizes (Abschnitt „Darlehen ohne Objektzuordnung").
 */
export default function DarlehenEditor({
  daten,
  aendere,
  immoOptionen,
  pfad = 'proAnalyse.immoDarlehen',
  titel = '🏛 Darlehen',
  // ImmoKreditAnalyse zeigt die Mosaik-Box bereits unterhalb des Editors —
  // dort bleibt sie in der Karte aus, damit sie nicht doppelt erscheint.
  mitSummary = true,
  nurImmoId = null,
  nurIndizes = null,
  leerText,
  hinzufuegenLabel
}) {
  const rohListe = liesPfad(daten, pfad);
  const liste = Array.isArray(rohListe) ? rohListe : [];

  // Sichtbare Positionen MIT ihrem echten Index (Schreibpfad!). Ohne Filter
  // bleibt es die vollständige Liste — Verhalten des Gesamt-Tabs unverändert.
  const sichtbar = React.useMemo(() => {
    if (Array.isArray(nurIndizes)) {
      const erlaubt = nurIndizes.map(Number);
      return liste
        .map((eintrag, index) => ({ eintrag, index }))
        .filter((e) => erlaubt.includes(e.index));
    }
    if (nurImmoId != null) return darlehenDesObjekts(liste, nurImmoId);
    return liste.map((eintrag, index) => ({ eintrag, index }));
  }, [liste, nurImmoId, nurIndizes]);

  // Block „🔗 Sichernde Grundschulden" braucht Grundschulden, Verknüpfungen und
  // Objekte des Falls. leseBilanzDaten() ist die einzige Lesestelle dafür und
  // rein funktional — der zweite Aufruf neben BilanzVollausbau ist unkritisch.
  const bilanzRoh = React.useMemo(() => leseBilanzDaten(daten), [daten]);

  // Vorschlagsliste der Darlehensgeber aus dem Fall (Darlehen + Grundschulden)
  const geberVorschlaege = React.useMemo(() => {
    const gs = liesPfad(daten, 'proAnalyse.grundschulden');
    const namen = [
      ...liste.map((x) => x?.geber),
      ...(Array.isArray(gs) ? gs.map((x) => x?.glaeubigerName) : [])
    ]
      .map((s) => String(s ?? '').trim())
      .filter(Boolean);
    return [...new Set(namen)].sort((a, b) => a.localeCompare(b, 'de'));
  }, [daten, liste]);

  // Neue Position bekommt die Objektzuordnung der gefilterten Sicht direkt mit.
  const anlegen = () => aendere(pfad, [...liste, neuesDarlehen(nurImmoId)]);
  const loeschen = (i) =>
    aendere(
      pfad,
      liste.filter((_e, k) => k !== i)
    );

  return (
    <Box mb={3}>
      <Stack direction="row" alignItems="center" mb={1}>
        <Typography fontWeight={600} fontSize={14}>
          {titel} ({sichtbar.length})
        </Typography>
        <Button
          size="small"
          sx={{ ml: 'auto', textTransform: 'none' }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={anlegen}>
          {hinzufuegenLabel ?? (nurImmoId != null ? 'Darlehen erfassen' : 'Hinzufügen')}
        </Button>
      </Stack>

      {sichtbar.length === 0 ? (
        <Typography color="text.secondary" fontSize={14}>
          {leerText ?? 'Noch keine Darlehen erfasst.'}
        </Typography>
      ) : (
        sichtbar.map(({ eintrag: d, index }, position) => (
          <DarlehenKarte
            immoFix={Boolean(nurImmoId)}
            key={d?.id ?? index}
            d={d}
            index={index}
            // Erste SICHTBARE Karte offen — in der ungefilterten Gesamtsicht ist
            // das wie bisher die Karte mit Index 0.
            standardOffen={position === 0}
            basis={pfad}
            daten={daten}
            roh={bilanzRoh}
            alleDarlehen={liste}
            aendere={aendere}
            immoOptionen={immoOptionen ?? []}
            geberVorschlaege={geberVorschlaege}
            mitSummary={mitSummary}
            onLoeschen={() => loeschen(index)}
          />
        ))
      )}
    </Box>
  );
}
