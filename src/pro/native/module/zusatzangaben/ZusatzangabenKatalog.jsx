// ─────────────────────────────────────────────────────────────────────────────
// ZUSATZANGABEN · plattformübergreifender Katalog der bankindividuellen
// Abfragen. Drei Varianten über die Prop `bereich`:
//
//     bereich="antragsteller"   Kunde + Haushalt   (Original-Gruppen 1–6)
//     bereich="immobilie"       Objekt/Beleihung   (Original-Gruppen A–I)
//     bereich="vorhaben"        Finanzierungswunsch (heute faktisch leer, s. u.)
//
// ── WAS DIESES MODUL LÖST ───────────────────────────────────────────────────
// Bisher gab es die Zusatzangaben DREIMAL nebeneinander:
//   · im easyhypo-Original als Attrappe (renderImmoBankZusatz() erzeugt Inputs
//     ohne id/name/onchange — nichts davon wurde je gespeichert),
//   · in der Suite-Klassisch als fünf bzw. sechs einzelne MUI-Formulare mit
//     echten EP2-Pfaden, aber ohne Bankzuordnung,
//   · als EP2-Enums (ZUSATZANGABEN_KUNDE_DSL, …_HAUSHALT_SANTANDER,
//     …_IMMOBILIE_SANTANDER), zu denen es nirgends ein Formular gibt.
// Hier laufen alle drei zusammen: EIN Katalog, jede Zeile eine Bank bzw.
// Bankgruppe, jedes Feld mit echtem Pfad und Herkunftsnachweis.
//
// ── DATENTEILUNG MIT KLASSISCH ──────────────────────────────────────────────
// Wo Klassisch bereits schreibt, schreibt Pro auf DENSELBEN Pfad
// (households[hh].applicants[at].additionalInfo.*, households[hh].additionInfo.*,
// financeObject.immobilie.additionalInformation.*). Es entsteht kein zweiter
// Datenbestand. Nur nachweislich unbelegte Felder gehen additiv nach
// proAnalyse.zusatzangaben.* (im Chip als „additiv" gekennzeichnet).
//
// ── ERGÄNZUNGEN GEGENÜBER DEM ORIGINAL (bewusst mitgebaut) ──────────────────
//   1. Haushalts- und Antragstellerwahl: die Bankabfragen gelten für JEDEN
//      Haushalt, nicht nur für Haushalt 1. Im Original hingen Gruppe 1–6 fest
//      an Haushalt 1, weitere Haushalte bekamen z. B. nie Ausweisdaten.
//   2. Kanonische Felder: „Branche" wird an alle bekannten EP2-Pfade
//      gespiegelt, „Anzahl KFZ" und „Lebenshaltungskosten" nutzen in allen
//      Bankgruppen denselben Pfad — im Original standen dafür sechs
//      konkurrierende Eingabefelder.
//   3. Füllstand je Zeile und Filter „nur befüllte Gruppen" + Volltextsuche.
//   4. Herkunfts-Chip je Feld.
//
// Props: { bereich, daten, aendere }
//   daten   = applicantData
//   aendere = (pfad, wert) => void   (schreibePfad + formDirty der Fallseite)
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Chip,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';
import BankZeile from './BankZeile';
import { basisKatalog } from './zusatzKatalog';
import { katalogLaden } from './dienste';
import {
  AT_SCHLUESSEL,
  atName,
  aufgeloesteFelder,
  baueCommit,
  gruppenStand,
  hatAt2,
  haushaltsAnzahl
} from './zusatzPfade';

const PRIMAER = '#0177b3';

/** Tooltip-Text des Original-Sektionskopfs (wörtlich, Z. 2830–2834). */
const KOPF_TOOLTIP =
  'Je nach ausgewähltem Bankprodukt verlangen die Banken unterschiedliche Zusatzangaben. ' +
  'Jede Zeile fasst die Abfragen einer Bank bzw. Bankgruppe zusammen (Logos repräsentieren ' +
  'die jeweiligen Produktanbieter). Über das + lässt sich jede Abfrage aufklappen.';

const BEREICH_TITEL = {
  antragsteller: 'Zusatzangaben · bankindividuelle Abfragen',
  immobilie: 'Zusatzangaben · bankindividuelle Abfragen zur Immobilie',
  vorhaben: 'Zusatzangaben · bankindividuelle Abfragen zum Vorhaben'
};

function passtZurSuche(gruppe, felder, haushaltFelder, suche) {
  if (!suche) return true;
  const text = suche.toLowerCase();
  const heuhaufen = [
    gruppe.titel,
    gruppe.herkunft,
    gruppe.hinweis,
    ...(gruppe.banken ?? []).map((b) => b.name),
    ...[...felder, ...haushaltFelder].map((f) => f.label)
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return heuhaufen.includes(text);
}

// haushaltIndex (optional): fixiert den Katalog auf EINEN Haushalt — genutzt
// von der Modulansicht der Zusatzhaushalte (Martin 18.08.2026: „die komplette
// Modulansicht für den Zweiten Haushalt"). Ohne die Prop bleibt der interne
// Haushalts-Umschalter wie bisher.
export default function ZusatzangabenKatalog({
  bereich = 'antragsteller',
  daten,
  aendere,
  haushaltIndex = null
}) {
  // Biber-Wunschname des Vermittlers — wechselt NUR Anzeige-Texte; Routen
  // (/api/bibi/*) und Code-Bezeichner bleiben unverändert.
  const { name: biberName } = useBiberName();
  const [gruppen, setGruppen] = React.useState(() => basisKatalog(bereich));
  const [ladeFehler, setLadeFehler] = React.useState(null);
  const [dynamischAnzahl, setDynamischAnzahl] = React.useState(0);
  const hhFix = haushaltIndex != null;
  const [hhFrei, setHh] = React.useState(0);
  const hh = hhFix ? Number(haushaltIndex) : hhFrei;
  const [at, setAt] = React.useState('firstApplicant');
  const [suche, setSuche] = React.useState('');
  const [nurBefuellt, setNurBefuellt] = React.useState(false);

  // Basis-Katalog sofort zeigen, Bibi-Anreicherung nachladen. Fällt die Route
  // aus (kein Suite-Token, Datenbank weg), bleibt der statische Katalog stehen
  // — die Zusatzangaben dürfen nie an der Wissensdatenbank hängen.
  React.useEffect(() => {
    let abgebrochen = false;
    setGruppen(basisKatalog(bereich));
    setLadeFehler(null);
    setDynamischAnzahl(0);

    katalogLaden(bereich)
      .then((antwort) => {
        if (abgebrochen || !Array.isArray(antwort?.gruppen)) return;
        setGruppen(antwort.gruppen);
        setDynamischAnzahl(Number(antwort?.dynamisch?.length ?? 0));
      })
      .catch((fehler) => {
        if (!abgebrochen) setLadeFehler(fehler.message);
      });

    return () => {
      abgebrochen = true;
    };
  }, [bereich]);

  const anzahlHaushalte = haushaltsAnzahl(daten);
  const at2Da = hatAt2(daten, hh);
  const kontext = React.useMemo(() => ({ hh, at }), [hh, at]);

  // Zweiter Antragsteller weggefallen? Dann zurück auf AT1, sonst zeigt der
  // Katalog Felder eines Antragstellers, den es nicht mehr gibt.
  React.useEffect(() => {
    if (at === 'secondApplicant' && !at2Da) setAt('firstApplicant');
  }, [at, at2Da]);

  const aufbereitet = React.useMemo(
    () =>
      gruppen.map((gruppe) => ({
        gruppe,
        felder: aufgeloesteFelder(gruppe, daten, kontext, 'felder'),
        haushaltFelder: aufgeloesteFelder(gruppe, daten, kontext, 'haushaltFelder'),
        anzeigen: (gruppe.anzeigen ?? []).map((a) => ({
          ...a,
          pfad: a.pfad.replace(/\{hh\}/g, String(hh)).replace(/\{at\}/g, at)
        })),
        stand: gruppenStand(gruppe, daten, kontext)
      })),
    [gruppen, daten, kontext, hh, at]
  );

  // Ein Index über ALLE aufgelösten Felder: der Commit-Wrapper findet darüber
  // Spiegelpfade und '@type'-Sicherung zum committeten Pfad.
  const felderIndex = React.useMemo(() => {
    const karte = new Map();
    aufbereitet.forEach((z) => {
      [...z.felder, ...z.haushaltFelder].forEach((f) => karte.set(f.pfad, f));
    });

    return karte;
  }, [aufbereitet]);

  const commit = React.useMemo(
    () => baueCommit(aendere, daten, felderIndex),
    [aendere, daten, felderIndex]
  );

  const sichtbar = aufbereitet.filter(
    (z) =>
      passtZurSuche(z.gruppe, z.felder, z.haushaltFelder, suche) &&
      (!nurBefuellt || z.stand.gefuellt > 0)
  );

  const gesamtStand = aufbereitet.reduce(
    (summe, z) => ({
      gefuellt: summe.gefuellt + z.stand.gefuellt,
      gesamt: summe.gesamt + z.stand.gesamt
    }),
    { gefuellt: 0, gesamt: 0 }
  );

  return (
    <ErrorBoundary>
      <Box mb={3}>
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1.5}>
          <Icon icon="tabler:building-bank" width={18} color={PRIMAER} />
          <Typography fontWeight={700} fontSize={14}>
            {BEREICH_TITEL[bereich] ?? BEREICH_TITEL.antragsteller}
          </Typography>
          <Tooltip title={KOPF_TOOLTIP}>
            <Box
              component="span"
              sx={{ display: 'inline-flex', color: 'var(--ef-text-sehr-leise)' }}
            >
              <Icon icon="tabler:info-circle" width={15} />
            </Box>
          </Tooltip>
          <Chip
            size="small"
            variant="outlined"
            label={`${gesamtStand.gefuellt}/${gesamtStand.gesamt} Felder befüllt`}
            sx={{ height: 24, fontSize: 12, borderColor: 'var(--ef-rahmen)' }}
          />
          {dynamischAnzahl > 0 ? (
            <Chip
              size="small"
              label={`${dynamischAnzahl} aus ${biberName}`}
              sx={{ height: 24, fontSize: 12, bgcolor: 'var(--ef-ton-blau)', color: '#7C3AED' }}
            />
          ) : null}
        </Stack>

        {/* Kontextwahl — nur im Antragsteller-Bereich sinnvoll: die
            bankindividuellen Abfragen gelten je Antragsteller und je Haushalt. */}
        {bereich === 'antragsteller' ? (
          <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap" mb={2}>
            {/* Bei fixiertem Haushalt (Modulansicht der Zusatzhaushalte)
                entfällt der Umschalter — der Kontext steht fest. */}
            {anzahlHaushalte > 1 && !hhFix ? (
              <TextField
                select
                size="small"
                label="Haushalt"
                value={hh}
                onChange={(e) => setHh(Number(e.target.value))}
                sx={{ minWidth: 160 }}
              >
                {Array.from({ length: anzahlHaushalte }, (_x, i) => (
                  <MenuItem key={i} value={i}>
                    Haushalt {i + 1}
                  </MenuItem>
                ))}
              </TextField>
            ) : null}
            <TextField
              select
              size="small"
              label="Antragsteller"
              value={at}
              onChange={(e) => setAt(e.target.value)}
              sx={{ minWidth: 220 }}
            >
              {AT_SCHLUESSEL.filter((s) => s === 'firstApplicant' || at2Da).map((schluessel) => (
                <MenuItem key={schluessel} value={schluessel}>
                  {schluessel === 'firstApplicant' ? 'AT1' : 'AT2'} ·{' '}
                  {atName(daten, hh, schluessel)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        ) : null}

        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap" mb={2}>
          <TextField
            size="small"
            label="Bank oder Feld suchen"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            sx={{ minWidth: 260 }}
          />
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={nurBefuellt}
                onChange={(e) => setNurBefuellt(e.target.checked)}
              />
            }
            label={<Typography fontSize={14}>Nur befüllte Gruppen</Typography>}
          />
        </Stack>

        {ladeFehler ? (
          <Alert severity="info" sx={{ mb: 2, fontSize: 14 }}>
            {biberName}-Anreicherung nicht geladen ({ladeFehler}). Angezeigt wird der Basis-Katalog
            aus Original und Klassisch — Eingaben werden normal gespeichert.
          </Alert>
        ) : null}

        {bereich === 'antragsteller' && anzahlHaushalte > 1 ? (
          <Alert severity="info" sx={{ mb: 2, fontSize: 14 }}>
            Die haushaltsbezogenen Angaben (KFZ, Lebenshaltungskosten) gehören zum gewählten
            Haushalt — im Original hingen sie fest an Haushalt 1.
          </Alert>
        ) : null}

        {sichtbar.length === 0 ? (
          <Typography color="text.secondary" fontSize={14}>
            Keine Bankgruppe passt zum Filter.
          </Typography>
        ) : (
          sichtbar.map((z) => (
            <BankZeile
              key={z.gruppe.id}
              gruppe={z.gruppe}
              felder={z.felder}
              haushaltFelder={z.haushaltFelder}
              anzeigen={z.anzeigen}
              stand={z.stand}
              daten={daten}
              onAenderung={commit}
              haushaltTitel={
                anzahlHaushalte > 1 ? `Haushalt ${hh + 1} (gilt für alle Personen)` : 'Haushalt'
              }
            />
          ))
        )}
      </Box>
    </ErrorBoundary>
  );
}
