// ─────────────────────────────────────────────────────────────────────────────
// ElterngeldBlock — Nativ-Port von openElterngeldModal / egAutofill /
// egCalcPreview / saveElterngeld / renderElterngeld / removeElterngeld.
// Kernpunkte des Originals:
//   · egAutofill zieht das Ø-Netto BEVORZUGT aus dem Kalkulator-Ergebnis
//     (proAnalyse.einkommen.<at>.nettoAvg), sonst aus dem Hauptfeld.
//   · Nur Einträge mit bankAnerkannt === true fließen in die Haushaltsrechnung.
// Daten: applicantData.proAnalyse.einkommen.elterngeld[]
//
// EasyFin-Design 30.09.2026 (Martin: „deutlich größer und hier einen geführten
// prüfungsprozess wie beim onboarding" + „das auch im easyfin design"):
//   · Liste in der gemeinsamen AbschnittKarte, ruhige Zeilen statt Chips.
//   · Erfassen/Bearbeiten als Schritt-Assistent (ElterngeldAssistent.jsx).
//   · Datenlogik UNVERÄNDERT hier: autofill, Vorschau, speichern() schreiben
//     dieselben Felder unter `${EK}.elterngeld`.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Button, IconButton, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { InfoTip } from '../../InfoTip';
import AbschnittKarte from '../../AbschnittKarte';
import { liesPfad } from '../../feldWerkzeuge';
import {
  EG_BEZIEHER,
  EG_VARIANTEN,
  EK,
  calcElterngeldBetrag,
  ekPfadAt,
  elterngeldErsatzrate,
  elterngeldRestlaufzeit,
  euroDe,
  nettoMonat
} from './einkommenRechnen';
import {
  ELTERNGELD_PFAD,
  elterngeldListe,
  kanonischSchreiben
} from './einkommenListen';
import ElterngeldAssistent, { TEXT_OHNE_ANERKENNUNG, datumDe } from './ElterngeldAssistent';

// Info-Texte 1:1 aus dem Original (easybaufi-workflow.html Z. 17484–17574) —
// Martin 03.08.: „die erläuterung was elterngeld ist fehlt in easyfin pro"
// + „die informationsbutton fehlen".
const INFO_KREDITRELEVANZ =
  'Banken erkennen Elterngeld als Einkommen an, da es gesetzlich gesichert und bescheidpflichtig ist. Wichtig: Nach Ablauf des Elterngelds muss das Erwerbseinkommen wieder verfügbar sein. Einige Banken berücksichtigen Elterngeld nur, wenn der Bezug noch mind. 3–6 Monate andauert.';
const INFO_EINKOMMENSGRUNDLAGE =
  'Maßgeblich ist das durchschnittliche Nettoeinkommen der letzten 12 Monate vor der Geburt (§ 2c BEEG). Der Kalkulator übernimmt bevorzugt das Ø-Netto aus der Einkommensprüfung.';
const INFO_VARIANTE =
  'Basiselterngeld: voller Betrag, 12 Monate (+2 Partnermonate) · ElterngeldPlus: halber Betrag, doppelte Laufzeit, bis 28 Monate · Partnerschaftsbonus: je 4 zusätzliche ElterngeldPlus-Monate, wenn beide Elternteile gleichzeitig 25–30h/Woche arbeiten.';
// Nachtrag Infobutton-Sweep 03.08. (Gruppe A9): Blockkopf + Feld „Bezieher".
const INFO_BLOCK =
  'Elterngeld (BEEG § 1 ff.) gleicht den Einkommensausfall nach der Geburt aus. Basis-Elterngeld: 65-100% des letzten Nettoeinkommens, min. 300 € / max. 1.800 € pro Monat, für 12-14 Monate. ElterngeldPlus: halber Betrag, doppelte Laufzeit (24-28 Monate). Beide Elternteile können gleichzeitig beziehen. Relevant für die Kalkulation wenn aktuell Elterngeld bezogen wird oder baldige Geburt geplant ist.';
const INFO_BEZIEHER =
  'Elterngeld kann von Mutter, Vater oder beiden gleichzeitig (Partnermonate) bezogen werden. Bei gleichzeitigem Bezug kürzen sich die Monate nicht.';

// Info-Texte für den Assistenten (Definition bleibt hier — test:infotips
// prüft sie in dieser Datei).
const INFO_ASSISTENT = {
  bezieher: INFO_BEZIEHER,
  variante: INFO_VARIANTE,
  einkommensgrundlage: INFO_EINKOMMENSGRUNDLAGE,
  kreditrelevanz: INFO_KREDITRELEVANZ
};

// Kanonischer Pfad (= ${EK}.elterngeld); Lesen inkl. Altpfaden, Schreiben mit
// Migration-on-write — einkommenListen.js (Martin 01.10.2026).
const PFAD = ELTERNGELD_PFAD;
const AT_BASIS = {
  at1: 'households.0.applicants.firstApplicant',
  at2: 'households.0.applicants.secondApplicant'
};

const LEER = {
  bezieher: 'at1',
  bezieherName: '',
  variante: 'basis',
  netto: '',
  monate: 12,
  gebdatum: '',
  bezugVon: '',
  bezugBis: '',
  bankAnerkannt: false,
  rueckkehrGeplant: false,
  rueckkehrDatum: ''
};

const GRUEN = '#15803d';
const ROT = '#b91c1c';

export default function ElterngeldBlock({ daten, aendere }) {
  const liste = elterngeldListe(daten);
  const schreibe = kanonischSchreiben(daten, aendere, 'elterngeld');
  const [entwurf, setEntwurf] = useState(null);
  // Zähler je Öffnen → der Assistent startet jedes Mal frisch (key).
  const [assistentNr, setAssistentNr] = useState(0);

  // egAutofill: Ø-Netto bevorzugt aus dem Kalkulator, sonst Hauptfeld;
  // Geburtsdatum aus der Kinderliste (ungeborenes Kind mit Termin bevorzugt).
  const autofill = (bezieher) => {
    const basis = AT_BASIS[bezieher] ?? AT_BASIS.at1;
    const avg = liesPfad(daten, ekPfadAt(bezieher === 'at2' ? 'at2' : 'at1', 'nettoAvg'));
    const beschaeft = liesPfad(daten, `${basis}.financialData.occupation.@type`);
    const haupt = nettoMonat(liesPfad(daten, `${basis}.financialData.monthlyIncome`), beschaeft);
    const kinder = liesPfad(daten, 'households.0.childCapture.children') ?? [];
    const zusatz = liesPfad(daten, `${EK}.kinderZusatz`) ?? [];
    const erwarteterIndex = (Array.isArray(zusatz) ? zusatz : []).findIndex(
      (z) => z?.erwartet && z?.termin
    );
    const gebdatum =
      erwarteterIndex >= 0
        ? zusatz[erwarteterIndex].termin
        : (kinder?.[0]?.dob ?? kinder?.[0]?.dateOfBirth ?? '');
    const name =
      [
        liesPfad(daten, `${basis}.personData.person.firstName`),
        liesPfad(daten, `${basis}.personData.person.lastName`)
      ]
        .filter(Boolean)
        .join(' ') || (bezieher === 'at2' ? 'Antragsteller 2' : 'Antragsteller 1');
    return {
      netto: Number(avg) || Math.round(haupt) || '',
      gebdatum: String(gebdatum ?? '').slice(0, 10),
      bezieherName: name
    };
  };

  const neu = () => {
    const start = { ...LEER, ...autofill('at1') };
    setEntwurf({ ...start, id: null });
    setAssistentNr((n) => n + 1);
  };

  const bearbeiten = (e) => {
    setEntwurf({ ...e });
    setAssistentNr((n) => n + 1);
  };

  const vorschau = entwurf
    ? {
        betrag: calcElterngeldBetrag(entwurf.netto, entwurf.variante),
        rate: Math.round(elterngeldErsatzrate(entwurf.netto) * 1000) / 10
      }
    : null;

  const speichern = () => {
    if (!entwurf) return;
    const eintrag = {
      ...entwurf,
      id: entwurf.id ?? `eg-${Date.now()}`,
      netto: Number(entwurf.netto) || 0,
      monate: Number(entwurf.monate) || 0,
      betrag: calcElterngeldBetrag(entwurf.netto, entwurf.variante)
    };
    schreibe(
      PFAD,
      entwurf.id ? liste.map((x) => (x.id === entwurf.id ? eintrag : x)) : [...liste, eintrag]
    );
    setEntwurf(null);
  };

  const loeschen = (id) => {
    if (!window.confirm('Elterngeld-Eintrag entfernen?')) return;
    schreibe(
      PFAD,
      liste.filter((x) => x.id !== id)
    );
  };

  const anerkanntSumme = liste
    .filter((e) => e.bankAnerkannt === true)
    .reduce((s, e) => s + (Number(e.betrag) || 0), 0);

  return (
    <AbschnittKarte icon="tabler:baby-carriage" titel={`Elterngeld (${liste.length})`}>
      <Stack direction="row" alignItems="center" columnGap={2} rowGap={1.5} mb={2} flexWrap="wrap">
        <Typography fontSize={14} color="text.secondary" flex="1 1 280px">
          Elterngeld nach BEEG § 1 ff. — nur von der Bank anerkannte Einträge fließen in die
          Haushaltsrechnung.
          <InfoTip text={INFO_BLOCK} />
        </Typography>
        <Button
          variant="contained"
          startIcon={<Icon icon="tabler:plus" />}
          onClick={neu}
          sx={{ textTransform: 'none', fontSize: 14 }}>
          Elterngeld erfassen
        </Button>
      </Stack>

      {anerkanntSumme > 0 && (
        <Typography fontSize={14} color="var(--ef-tinte)" mb={1.5}>
          Bankanerkannt: <Box component="strong">{euroDe(anerkanntSumme)} / Monat</Box>
        </Typography>
      )}

      {liste.length === 0 ? (
        <Typography fontSize={14} color="text.secondary">
          Noch kein Elterngeld erfasst.
        </Typography>
      ) : (
        liste.map((e) => {
          const rest = elterngeldRestlaufzeit(e.bezugBis);
          const bezieher =
            EG_BEZIEHER.find((b) => b.wert === e.bezieher)?.label ??
            String(e.bezieher ?? '').toUpperCase();
          const variante = EG_VARIANTEN.find((v) => v.wert === e.variante)?.label ?? e.variante;
          const zeitraum =
            e.bezugVon || e.bezugBis ? `Bezug ${datumDe(e.bezugVon)} – ${datumDe(e.bezugBis)}` : '';
          const rueckkehr = e.rueckkehrGeplant
            ? `Vollzeitrückkehr geplant zum ${datumDe(e.rueckkehrDatum)}`
            : '';
          const farbe = e.bankAnerkannt ? GRUEN : ROT;

          return (
            <Box
              key={e.id}
              mb={1}
              px={2}
              py={1.5}
              sx={{
                border: '1px solid var(--ef-rahmen)',
                borderRadius: '6px',
                backgroundColor: 'var(--ef-karte)'
              }}>
              <Stack direction="row" alignItems="center" columnGap={3} rowGap={1} flexWrap="wrap">
                <Box minWidth={180}>
                  <Typography fontSize={15} fontWeight={600} color="var(--ef-tinte)">
                    {e.bezieherName || '—'}
                  </Typography>
                  <Typography fontSize={14} color="text.secondary">
                    {bezieher} · {variante}
                  </Typography>
                </Box>
                <Box minWidth={160}>
                  <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)">
                    {euroDe(e.betrag)} / Monat
                  </Typography>
                  <Typography fontSize={14} color="text.secondary">
                    {e.monate} Monate{rest ? ` · ${rest.text}` : ''}
                  </Typography>
                </Box>
                <Stack direction="row" alignItems="center" gap={0.75}>
                  <Icon
                    icon={e.bankAnerkannt ? 'tabler:circle-check' : 'tabler:circle-x'}
                    width={18}
                    color={farbe}
                    style={{ flexShrink: 0 }}
                  />
                  <Typography fontSize={14} fontWeight={600} color={farbe}>
                    {e.bankAnerkannt ? 'Von Bank anerkannt' : 'Nicht von Bank anerkannt'}
                  </Typography>
                </Stack>
                <Stack direction="row" gap={0.5} ml="auto">
                  <IconButton
                    size="small"
                    aria-label="Elterngeld bearbeiten"
                    onClick={() => bearbeiten(e)}>
                    <Icon icon="tabler:pencil" width={18} />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label="Elterngeld entfernen"
                    onClick={() => loeschen(e.id)}>
                    <Icon icon="tabler:trash" width={18} />
                  </IconButton>
                </Stack>
              </Stack>
              {zeitraum || rueckkehr ? (
                <Typography fontSize={14} color="text.secondary" mt={1}>
                  {[zeitraum, rueckkehr].filter(Boolean).join(' · ')}
                </Typography>
              ) : null}
              {!e.bankAnerkannt && (
                <Stack direction="row" alignItems="flex-start" gap={0.75} mt={1}>
                  <Icon
                    icon="tabler:alert-triangle"
                    width={18}
                    color="#b45309"
                    style={{ flexShrink: 0, marginTop: 1 }}
                  />
                  <Typography fontSize={14} color="var(--ef-tinte)">
                    {TEXT_OHNE_ANERKENNUNG}
                  </Typography>
                </Stack>
              )}
            </Box>
          );
        })
      )}

      <ElterngeldAssistent
        key={assistentNr}
        open={!!entwurf}
        entwurf={entwurf}
        setEntwurf={setEntwurf}
        autofill={autofill}
        vorschau={vorschau}
        onSpeichern={speichern}
        onAbbrechen={() => setEntwurf(null)}
        info={INFO_ASSISTENT}
      />
    </AbschnittKarte>
  );
}
