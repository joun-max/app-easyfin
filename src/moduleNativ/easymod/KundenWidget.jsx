// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Reiter „Kundenwidget (Beratung)".
//
// UMBAU 06.08.2026 (Martin): „das Easymod bitte in die Form von Easybaufi pro
// umbauen, aber um die Felder kürzen die nicht notwendig sind für ein
// Modernisierungsdarlehen, dafür aber die Felder hinzufügen die relevant sind."
//
// Formsprache wie die Pro-Nativ-Module (src/pro/nativ/module/*): aufklappbare
// Abschnitte mit Chevron links (Bauform aus KlappAbschnitt in
// ProAkteNativ.jsx), InfoTip am Feldlabel, Chip-Kopfzeilen mit dem Füllstand
// des Abschnitts.
//
// GESTRICHEN gegenüber dem Original:
//   · „Eigentumsumschreibung seit (Jahren)" und „Eigentumsverhältnis" — ein
//     Blankodarlehen ohne Grundschuld prüft kein Grundbuch,
//   · „Produktart" — es gibt nur noch das Modernisierungsdarlehen,
//   · „Zielrate (EUR, optional)" — sie wurde seit dem Original eingesammelt und
//     NIE ausgewertet (collectCustomerInput las budget, tariffMatchesInput
//     ignorierte es). Ein Feld ohne Wirkung ist schlechter als keins.
//
// NEU ist der Maßnahmenblock. Der Finanzierungsbedarf ist deshalb KEIN
// Eingabefeld mehr, sondern das Ergebnis von darlehensBedarf():
//     Maßnahmenkosten − anrechenbare Eigenleistung − Förderzuschuss.
//
// Gerechnet wird weiterhin ausschließlich in ./rechenkern (trefferliste =
// filtern → rechnen → sortieren).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { InfoTip } from '@/pro/nativ/InfoTip';

import AngebotsKarte from './AngebotsKarte';
import { FARBEN, LAUFZEIT_OPTIONEN, SORTIER_OPTIONEN, TEXTE, ZWECK_OPTIONEN } from './konstanten';
import {
  AUSZAHLUNG_OPTIONEN,
  FOERDER_PROGRAMME,
  MASSNAHMEN_ARTEN,
  NACHWEIS_OPTIONEN,
  darlehensBedarf,
  nachweisHinweis
} from './modernisierung';
import { formatMoney, truthy } from './formatierung';
import { trefferliste } from './rechenkern';
import { MAX_ANGEBOTE } from './praesentation';

const FELD_SX = { mb: 1.25 };

/** Aufklappbarer Abschnitt in der Pro-Formsprache (Chevron links). */
function KlappAbschnitt({ icon, titel, chip, offen, onToggle, children }) {
  return (
    <Box mb={1.5}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.25}
        borderRadius={0.5}
        color="#fff"
        p={1.25}
        onClick={onToggle}
        sx={{ backgroundColor: FARBEN.primaer, cursor: 'pointer', userSelect: 'none' }}
      >
        <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={16} />
        <Icon icon={icon} width={18} />
        <Typography color="inherit" fontWeight={600} fontSize={14} flex={1}>
          {titel}
        </Typography>
        {chip ? (
          <Chip
            size="small"
            label={chip}
            sx={{ height: 24, fontSize: 12, bgcolor: 'rgba(255,255,255,.22)', color: 'var(--ef-karte)' }}
          />
        ) : null}
      </Stack>
      <Collapse in={offen}>
        <Paper variant="outlined" sx={{ p: 1.75, borderTop: 'none', borderRadius: '0 0 4px 4px' }}>
          {children}
        </Paper>
      </Collapse>
    </Box>
  );
}

/** Label mit ⓘ — die Pro-Module setzen den Erklärtext ans Label, nicht darunter. */
function Beschriftung({ text, tipp }) {
  if (!tipp) return text;

  return (
    <Box component="span">
      {text}
      <InfoTip text={tipp} />
    </Box>
  );
}

/** Eine Zeile der Bedarfsherleitung. */
function BedarfsZeile({ label, wert, abzug, stark }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={1}>
      <Typography
        fontSize={13.5}
        color={stark ? FARBEN.text : '#616161'}
        fontWeight={stark ? 700 : 400}
      >
        {label}
      </Typography>
      <Typography
        fontSize={stark ? 14 : 12.5}
        fontWeight={stark ? 700 : 500}
        color={stark ? FARBEN.primaer : FARBEN.text}
        sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        {abzug ? `− ${formatMoney(wert)}` : formatMoney(wert)}
      </Typography>
    </Stack>
  );
}

/** Ankreuzliste der Maßnahmenarten. */
function MassnahmenAuswahl({ gewaehlt, onSchalten }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
        mb: 1.5
      }}
    >
      {MASSNAHMEN_ARTEN.map((o) => (
        <FormControlLabel
          key={o.value}
          control={
            <Checkbox
              size="small"
              checked={gewaehlt.includes(o.value)}
              onChange={() => onSchalten(o.value)}
            />
          }
          label={
            <Stack direction="row" alignItems="center" gap={0.5}>
              <Typography fontSize={14}>{o.label}</Typography>
              {/* Förderfähigkeit ist ein Beratungshinweis, keine Zusage. */}
              {o.foerderbar ? (
                <Chip
                  size="small"
                  label="förderfähig"
                  sx={{ height: 24, fontSize: 12, bgcolor: 'var(--ef-ton-gruen)', color: '#1b5e20' }}
                />
              ) : null}
            </Stack>
          }
        />
      ))}
    </Box>
  );
}

/**
 * @param {object} p
 * @param {object[]} p.tarife   normalisierte EasyMod-Tarife
 * @param {object}   p.eingabe  Beratungseingabe (WIDGET_DEFAULTS-Form)
 * @param {object}   p.bedarf   Ergebnis von darlehensBedarf() — kommt aus dem
 *   Modul, damit die Selbstauskunft mit DERSELBEN Zahl rechnet (Martin
 *   06.08.2026). Wird die Komponente ohne die Prop verwendet, rechnet sie
 *   selbst weiter, statt leer dazustehen.
 * @param {object[]} p.treffer  gerechnete Angebote, ebenfalls aus dem Modul
 */
export default function KundenWidget({
  tarife,
  eingabe,
  onEingabe,
  bedarf: bedarfVonAussen,
  treffer: trefferVonAussen,
  onPraesentieren
}) {
  const [klapp, setzeKlapp] = React.useState({ massnahme: true, foerderung: true, finanz: true });
  const umschalten = (schluessel) => setzeKlapp((k) => ({ ...k, [schluessel]: !k[schluessel] }));

  const setze = (feld) => (ereignis) => onEingabe({ ...eingabe, [feld]: ereignis.target.value });
  const setzeZahl = (feld) => (ereignis) =>
    onEingabe({ ...eingabe, [feld]: Number(ereignis.target.value) || 0 });

  const gewaehlteArten = React.useMemo(
    () => (Array.isArray(eingabe.massnahmenArten) ? eingabe.massnahmenArten : []),
    [eingabe.massnahmenArten]
  );

  function schalteArt(value) {
    const neu = gewaehlteArten.includes(value)
      ? gewaehlteArten.filter((v) => v !== value)
      : [...gewaehlteArten, value];
    onEingabe({ ...eingabe, massnahmenArten: neu });
  }

  // Der Bedarf wird OHNE tariflichen Eigenleistungsdeckel gerechnet: welcher
  // Tarif am Ende wie viel Muskelhypothek anerkennt, entscheidet sich am
  // einzelnen Angebot. Hier zählt die Sicht des Kunden.
  //
  // Beides kommt im Normalfall fertig aus dem Modul (siehe Props). Der lokale
  // Zweig ist nur der Rückfall für eine Verwendung ohne die Prop.
  const eigenerBedarf = React.useMemo(
    () =>
      darlehensBedarf({
        massnahmenKosten: eingabe.massnahmenKosten,
        eigenleistung: eingabe.eigenleistung,
        foerderZuschuss: eingabe.foerderZuschuss
      }),
    [eingabe.massnahmenKosten, eingabe.eigenleistung, eingabe.foerderZuschuss]
  );
  const bedarf = bedarfVonAussen ?? eigenerBedarf;

  // Die Trefferliste rechnet mit dem abgeleiteten Bedarf, nicht mit einem
  // separat eingegebenen Betrag — eine Wahrheit.
  const eigeneTreffer = React.useMemo(
    () =>
      trefferVonAussen
        ? []
        : trefferliste(tarife, {
            ...eingabe,
            amount: bedarf.bedarf,
            massnahmenArten: gewaehlteArten
          }),
    [trefferVonAussen, tarife, eingabe, bedarf.bedarf, gewaehlteArten]
  );
  const treffer = trefferVonAussen ?? eigeneTreffer;

  const irgendeinDemo = React.useMemo(() => tarife.some((t) => truthy(t.demo)), [tarife]);

  const besteRate = React.useMemo(
    () => (treffer.length ? [...treffer].sort((a, b) => a.startBurden - b.startBurden)[0] : null),
    [treffer]
  );
  const besteKosten = React.useMemo(
    () => (treffer.length ? [...treffer].sort((a, b) => a.totalCost - b.totalCost)[0] : null),
    [treffer]
  );

  // Tarife, die einen Verwendungsnachweis verlangen, der noch nicht vorliegt.
  const nachweisHinweise = React.useMemo(() => {
    const texte = treffer.map((t) => nachweisHinweis(t, eingabe.nachweisStand)).filter(Boolean);

    return [...new Set(texte)];
  }, [treffer, eingabe.nachweisStand]);

  const metaText = treffer.length
    ? `${treffer.length} passende Angebote · Darlehensbedarf ${formatMoney(bedarf.bedarf)}`
    : TEXTE.keinTrefferMeta;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '380px 1fr' },
        gap: 2,
        alignItems: 'start'
      }}
    >
      {/* ── LINKS: Eingabe ─────────────────────────────────────────────── */}
      <Box sx={{ position: { lg: 'sticky' }, top: { lg: 70 } }}>
        <KlappAbschnitt
          icon="tabler:tools"
          titel="Modernisierungsmaßnahme"
          chip={gewaehlteArten.length ? `${gewaehlteArten.length} gewählt` : 'keine Auswahl'}
          offen={klapp.massnahme}
          onToggle={() => umschalten('massnahme')}
        >
          <Typography fontSize={13.5} fontWeight={600} mb={0.5}>
            Maßnahmenart
            <InfoTip text="Mehrfachauswahl möglich. Tarife, die eine gewählte Art nicht finanzieren, fallen aus der Liste." />
          </Typography>
          <MassnahmenAuswahl gewaehlt={gewaehlteArten} onSchalten={schalteArt} />

          <TextField
            fullWidth
            size="small"
            type="number"
            label={
              <Beschriftung
                text="Maßnahmenkosten gesamt (EUR)"
                tipp="Summe aller Handwerkerangebote inklusive Material."
              />
            }
            value={eingabe.massnahmenKosten}
            onChange={setzeZahl('massnahmenKosten')}
            inputProps={{ min: 0, step: 500 }}
            sx={FELD_SX}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label={
              <Beschriftung
                text="davon Eigenleistung (EUR)"
                tipp="Muskelhypothek. Institute rechnen sie nur bis zu einem Anteil der Kosten an — der tarifliche Deckel steht am jeweiligen Angebot."
              />
            }
            value={eingabe.eigenleistung}
            onChange={setzeZahl('eigenleistung')}
            inputProps={{ min: 0, step: 500 }}
            sx={FELD_SX}
          />
          <TextField
            fullWidth
            select
            size="small"
            label={
              <Beschriftung
                text="Verwendungsnachweis"
                tipp="Stand der Rechnungen bzw. Handwerkerangebote. Manche Tarife verlangen den Nachweis nach Auszahlung."
              />
            }
            value={eingabe.nachweisStand}
            onChange={setze('nachweisStand')}
            sx={FELD_SX}
          >
            {NACHWEIS_OPTIONEN.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            select
            size="small"
            label={
              <Beschriftung
                text="Auszahlung"
                tipp="Einmalauszahlung oder Abruf nach Baufortschritt gegen Rechnungsvorlage."
              />
            }
            value={eingabe.auszahlungsArt}
            onChange={setze('auszahlungsArt')}
          >
            {AUSZAHLUNG_OPTIONEN.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </KlappAbschnitt>

        <KlappAbschnitt
          icon="tabler:leaf"
          titel="Förderung (KfW / BAFA)"
          chip={eingabe.foerderZuschuss > 0 ? formatMoney(eingabe.foerderZuschuss) : 'keine'}
          offen={klapp.foerderung}
          onToggle={() => umschalten('foerderung')}
        >
          <TextField
            fullWidth
            select
            size="small"
            label={
              <Beschriftung
                text="Förderprogramm"
                tipp="Nur als Referenz erfasst. Förderquoten und Höchstbeträge ändern sich mehrfach jährlich und werden hier bewusst nicht gerechnet."
              />
            }
            value={eingabe.foerderProgramm}
            onChange={setze('foerderProgramm')}
            sx={FELD_SX}
          >
            {FOERDER_PROGRAMME.map((o) => (
              <MenuItem key={o.value || 'keine'} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            size="small"
            type="number"
            label={
              <Beschriftung
                text="Erwarteter Zuschuss (EUR)"
                tipp="Vom Berater erfasster Betrag. Er mindert den Darlehensbedarf und ist keine Förderzusage."
              />
            }
            value={eingabe.foerderZuschuss}
            onChange={setzeZahl('foerderZuschuss')}
            inputProps={{ min: 0, step: 500 }}
          />
        </KlappAbschnitt>

        <KlappAbschnitt
          icon="tabler:cash"
          titel="Finanzierung"
          chip={formatMoney(bedarf.bedarf)}
          offen={klapp.finanz}
          onToggle={() => umschalten('finanz')}
        >
          {/* Herleitung des Bedarfs — sichtbar, damit die Zahl nachvollziehbar
              bleibt und nicht als Blackbox dasteht. */}
          <Paper variant="outlined" sx={{ p: 1.25, mb: 1.5, bgcolor: FARBEN.flaeche }}>
            <BedarfsZeile label="Maßnahmenkosten" wert={bedarf.kosten} />
            <BedarfsZeile label="Eigenleistung" wert={bedarf.eigenleistungAnrechenbar} abzug />
            <BedarfsZeile label="Förderzuschuss" wert={bedarf.zuschuss} abzug />
            <Box sx={{ borderTop: `1px solid ${FARBEN.rahmen}`, mt: 0.75, pt: 0.75 }}>
              <BedarfsZeile label="Darlehensbedarf" wert={bedarf.bedarf} stark />
            </Box>
          </Paper>

          <TextField
            fullWidth
            select
            size="small"
            label={
              <Beschriftung
                text="Wunschlaufzeit (Monate)"
                tipp="Jeder Tarif klemmt die Laufzeit zusätzlich auf seinen eigenen zulässigen Rahmen."
              />
            }
            value={eingabe.termMonths}
            onChange={setzeZahl('termMonths')}
            sx={FELD_SX}
          >
            {LAUFZEIT_OPTIONEN.map((m) => (
              <MenuItem key={m} value={m}>
                {`${m} Monate`}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            select
            size="small"
            label="Verwendungszweck"
            value={eingabe.purpose}
            onChange={setze('purpose')}
            sx={FELD_SX}
          >
            {ZWECK_OPTIONEN.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            size="small"
            type="month"
            label="Finanzierungsbeginn"
            value={eingabe.startMonth}
            onChange={setze('startMonth')}
            InputLabelProps={{ shrink: true }}
            sx={FELD_SX}
          />
          <TextField
            fullWidth
            select
            size="small"
            label={
              <Beschriftung
                text="Lebenspartner mitverpflichten?"
                tipp="Manche Tarife verlangen die Mitverpflichtung zwingend."
              />
            }
            value={eingabe.partnerObligated ? 'true' : 'false'}
            onChange={(e) => onEingabe({ ...eingabe, partnerObligated: e.target.value === 'true' })}
            sx={FELD_SX}
          >
            <MenuItem value="false">Nein</MenuItem>
            <MenuItem value="true">Ja</MenuItem>
          </TextField>
          <TextField
            fullWidth
            select
            size="small"
            label="Sortierung"
            value={eingabe.sortMode}
            onChange={setze('sortMode')}
          >
            {SORTIER_OPTIONEN.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </KlappAbschnitt>

        {treffer.length ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            <Paper variant="outlined" sx={{ p: 1.25, textAlign: 'center' }}>
              <Typography fontSize="1.05rem" fontWeight={700} color={FARBEN.primaer}>
                {formatMoney(besteRate.startBurden)}
              </Typography>
              <Typography fontSize=".7rem" color={FARBEN.gedaempft} lineHeight={1.35}>
                {`Günstigste Startbelastung bei ${besteRate.provider}`}
              </Typography>
            </Paper>
            <Paper variant="outlined" sx={{ p: 1.25, textAlign: 'center' }}>
              <Typography fontSize="1.05rem" fontWeight={700} color={FARBEN.primaer}>
                {formatMoney(besteKosten.totalCost)}
              </Typography>
              <Typography fontSize=".7rem" color={FARBEN.gedaempft} lineHeight={1.35}>
                {`Niedrigste Gesamtkosten bei ${besteKosten.provider}`}
              </Typography>
            </Paper>
          </Box>
        ) : null}
      </Box>

      {/* ── RECHTS: Ergebnisse ─────────────────────────────────────────── */}
      <Box sx={{ minWidth: 0 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          gap={1}
          sx={{ mb: 1.5 }}
        >
          <Box>
            <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: FARBEN.text }}>
              {TEXTE.ergebnisTitel}
            </Typography>
            <Typography sx={{ fontSize: '.8rem', color: FARBEN.gedaempft }}>{metaText}</Typography>
          </Box>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="mdi:printer" />}
            onClick={() => typeof window !== 'undefined' && window.print()}
          >
            Drucken
          </Button>
        </Stack>

        {irgendeinDemo && (
          <Alert severity="warning" sx={{ mb: 1.5, fontSize: '.8rem' }}>
            {TEXTE.demoHinweis}
          </Alert>
        )}

        {nachweisHinweise.map((text) => (
          <Alert key={text} severity="info" sx={{ mb: 1.5, fontSize: '.8rem' }}>
            {text}
          </Alert>
        ))}

        {!tarife.length ? (
          // Ohne gepflegte Tarife ist „Kein Treffer — prüfe den Betrag"
          // irreführend: es gibt schlicht nichts zu treffen. Der Unterschied
          // kostete am 06.08.2026 eine halbe Fehlersuche.
          <Alert severity="warning" sx={{ fontSize: '.82rem' }}>
            <strong>Keine Tarife vorhanden.</strong> Für diesen Mandanten ist noch kein
            Modernisierungstarif gepflegt — anzulegen in der Tarifpflege (EasyMod mit{' '}
            <code>?mode=admin</code> öffnen).
          </Alert>
        ) : bedarf.bedarf <= 0 ? (
          <Alert severity="info" sx={{ fontSize: '.82rem' }}>
            Aus Maßnahmenkosten, Eigenleistung und Zuschuss ergibt sich kein Darlehensbedarf — das
            Vorhaben trägt sich ohne Finanzierung.
          </Alert>
        ) : !treffer.length ? (
          <Alert severity="error" sx={{ fontSize: '.82rem' }}>
            <strong>{TEXTE.keinTrefferTitel}</strong> {TEXTE.keinTrefferText}
          </Alert>
        ) : (
          <>
            <Stack direction="row" justifyContent="flex-end" sx={{ mb: 1.25 }}>
              <Button
                size="small"
                variant="contained"
                startIcon={<Icon icon="mdi:presentation" />}
                onClick={() => onPraesentieren(treffer.slice(0, MAX_ANGEBOTE))}
                sx={{ bgcolor: FARBEN.primaer, '&:hover': { bgcolor: FARBEN.primaerDunkel } }}
              >
                {`Angebotspräsentation (${Math.min(treffer.length, MAX_ANGEBOTE)} beste)`}
              </Button>
            </Stack>

            {treffer.map((angebot) => (
              <AngebotsKarte
                key={angebot.id}
                angebot={angebot}
                onPraesentieren={(a) => onPraesentieren([a])}
              />
            ))}
          </>
        )}

        <Typography
          sx={{
            mt: 1.5,
            pt: 1.25,
            borderTop: `1px solid ${FARBEN.rahmen}`,
            fontSize: '.75rem',
            color: FARBEN.gedaempft,
            lineHeight: 1.5
          }}
        >
          {TEXTE.fussnote}
        </Typography>
      </Box>
    </Box>
  );
}
