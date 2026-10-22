// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Solaranlage / Photovoltaik — eigener Erfassungsblock
// (Martin 30.09.2026: „den Reiter Solaranlage bitte herauslösen diese kann
// auch finanziert werden").
//
// Datenpfad: proAnalyse.solaranlagen[] (neu). Je Anlage: Objektbezug,
// Leistung, Speicher, Inbetriebnahme/Erweiterung, Gebäudeart und Einheiten
// (vorbelegt aus der verknüpften Immobilie), Einspeisevergütung, MaLo/Zähler,
// Betreiber und Finanzierung (Kredit / Leasing / Miete / Pacht).
//
// Rechnung (energieSolarRechnen.js, in berechneBilanzVoll eingebunden):
//   · steuerliche Einordnung § 3 Nr. 72 EStG → Einnahmeposition
//     „Einspeisevergütung (Photovoltaik)" bzw. „Einkünfte aus Gewerbebetrieb
//     (Photovoltaik)"
//   · Finanzierung → Passiva (Restschuld) und Ausgaben (Rate), außer die
//     Finanzierung ist mit einer erfassten Verbindlichkeit verknüpft.
//
// PV-Altangaben der Energieverträge bleiben dort unverändert stehen; dieser
// Block zeigt sie nur an und kopiert sie auf Wunsch in eine neue Anlage.
// Unternehmen/EasyBiz: KEINE automatische Anlage, nur der Hinweis + Link.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import PositionsListe from '../../PositionsListe';
import { Erfassung, InfoTip } from './BilanzBausteine';
import { FARBE } from './bilanzKonstanten';
import { euroF } from './bilanzRechnenVoll';
import { P } from './bilanzDatenquelle';
import { solaranlageFelder } from './felderBilanzVoll';
import { FINANZIERUNGSOBJEKT_ID } from './objektSicherheiten';
import {
  PV_BETREIBER,
  pvAltdaten,
  pvBankAnerkannt,
  schaetzeEinspeiseverguetungMonat,
  solaranlageAusAltdaten,
  verbindlichkeitSchluessel
} from './energieSolarRechnen';
import { SOLAR_ANKER, TIPP_PV_GEWERBE } from './EnergieSolarBausteine';

const SOLAR_PFAD = `${P}.solaranlagen`;

const VERB_TYP = {
  rk: 'Ratenkredit / Leasing',
  pk: 'Privatkredit',
  rah: 'Rahmenkredit',
  kk: 'Kreditkarte',
  av: 'Andere Verbindlichkeit',
  bue: 'Bürgschaft'
};

const STATUS = {
  steuerfrei: { label: 'steuerfrei § 3 Nr. 72 EStG', farbe: 'success' },
  gewerblich: { label: 'gewerblich § 15 EStG', farbe: 'warning' },
  offen: { label: 'Einordnung offen', farbe: 'default' }
};

const ZUORDNUNG = {
  steuerfrei: 'Einnahmen: Einspeisevergütung (Photovoltaik)',
  gewerblich: 'Einnahmen: Einkünfte aus Gewerbebetrieb (Photovoltaik)',
  offen: 'Einnahmen: vorläufig Einspeisevergütung (Photovoltaik)'
};

const INTRO =
  'Photovoltaikanlagen werden hier eigenständig erfasst — mit Objektbezug, steuerlicher Einordnung nach § 3 Nr. 72 EStG und Finanzierung. Die Vergütung erscheint in den Einnahmen, eine Finanzierung mit Restschuld in den Passiva und mit ihrer Rate in den Ausgaben. Ist dieselbe Finanzierung schon als Verbindlichkeit erfasst, wird sie verknüpft und nur dort gezählt.';

const kwpText = (n) =>
  n > 0 ? `${Number(n).toLocaleString('de-DE', { maximumFractionDigits: 2 })} kWp` : '';

export default function SolarAnlagen({ daten, aendere, roh, b, immoOpt }) {
  const anlagen = Array.isArray(roh?.solaranlagen) ? roh.solaranlagen : [];
  const es = b?.energieSolar;
  const einordnung = es?.einordnung?.anlagen ?? [];
  const finanzierung = es?.finanzierung ?? { restschuld: 0, rate: 0, zeilen: [] };

  // Objektbezug: Bestands-/Zusatzobjekte + Finanzierungsobjekt.
  const immoOptionen = React.useMemo(
    () => [
      ...(immoOpt ?? []),
      { wert: FINANZIERUNGSOBJEKT_ID, label: 'Finanzierungsobjekt (laufender Vorgang)' }
    ],
    [immoOpt]
  );

  // Verknüpfbare Verbindlichkeiten (Pro + Klassik, vereinigt).
  const verbindlichkeitOptionen = React.useMemo(
    () =>
      (roh?.vereint?.verbindlichkeiten ?? [])
        .map((v) => ({
          wert: verbindlichkeitSchluessel(v),
          label: [
            VERB_TYP[v?.typ] ?? 'Verbindlichkeit',
            v?.glaeubiger || 'ohne Gläubiger',
            `Restschuld ${euroF(v?.restschuld)}`,
            v?.herkunft === 'klassik' ? 'Klassik' : ''
          ]
            .filter(Boolean)
            .join(' · ')
        }))
        .filter((o) => o.wert),
    [roh?.vereint?.verbindlichkeiten]
  );

  const altdaten = React.useMemo(
    () => pvAltdaten(roh?.energieVertraege, anlagen),
    [roh?.energieVertraege, anlagen]
  );

  /**
   * Schreibweg mit einer Ausnahme: Wird eine Pro-Verbindlichkeit OHNE Id
   * verknüpft (z. B. über die Schnell-Add-Knöpfe angelegt), bekommt sie jetzt
   * eine Id — sonst hinge die Verknüpfung am Listenindex und kippte beim
   * Löschen einer früheren Position. Rein additiv (nur das Feld `id`).
   */
  const schreibe = React.useCallback(
    (pfad, wert) => {
      const treffer = /^pro-index-(\d+)$/.exec(String(wert ?? ''));
      if (String(pfad).endsWith('.finanzierung.verbindlichkeitId') && treffer) {
        const neueId = `verb-${Date.now()}`;
        aendere(`${P}.verbindlichkeiten.${treffer[1]}.id`, neueId);
        aendere(pfad, neueId);

        return;
      }
      aendere(pfad, wert);
    },
    [aendere]
  );

  const uebernehmen = (alt) => {
    const vertrag = (roh?.energieVertraege ?? [])[alt.index];
    aendere(SOLAR_PFAD, [
      ...anlagen,
      { id: `solar-${Date.now()}`, ...solaranlageAusAltdaten(vertrag, alt.index) }
    ]);
  };

  const felder = React.useCallback(
    (anlage, index) => {
      const e = einordnung[index];

      return solaranlageFelder(anlage, {
        immoOptionen,
        verbindlichkeitOptionen,
        vorgabe: roh?.solarObjektInfo?.[String(anlage?.immoId ?? '')] ?? {},
        einordnung: e,
        bankAnerkanntStandard: pvBankAnerkannt({ ...anlage, bankAnerkannt: undefined }, e?.status),
        schaetzungMonat: schaetzeEinspeiseverguetungMonat(anlage)
      });
    },
    [einordnung, immoOptionen, verbindlichkeitOptionen, roh?.solarObjektInfo]
  );

  const betreiberLabel = (w) => PV_BETREIBER.find((x) => x.wert === w)?.label ?? 'Betreiber offen';

  return (
    <Erfassung
      titel={`Solaranlage / Photovoltaik (${anlagen.length})`}
      icon="tabler:solar-panel"
      id={SOLAR_ANKER}
      zusatz={
        <>
          {finanzierung.restschuld > 0 ? (
            <Chip
              size="small"
              variant="outlined"
              label={`Restschuld ${euroF(finanzierung.restschuld)}`}
              sx={{ height: 24, fontSize: 12.5 }}
            />
          ) : null}
          {finanzierung.rate > 0 ? (
            <Chip
              size="small"
              variant="outlined"
              label={`Rate ${euroF(finanzierung.rate)} / Monat`}
              sx={{ height: 24, fontSize: 12.5 }}
            />
          ) : null}
        </>
      }
    >
      <Typography fontSize={14} color="text.secondary" mb={1.5}>
        {INTRO}
      </Typography>

      {/* ── PV-Altangaben aus den Energieverträgen (nur lesen) ──────────── */}
      {altdaten.length > 0 ? (
        <Box
          mb={2}
          borderRadius="7px"
          bgcolor="var(--ef-flaeche)"
          border="1px solid var(--ef-rahmen)"
          p="12px 16px"
        >
          <Stack direction="row" alignItems="center" gap={0.75} mb={0.75}>
            <Icon icon="tabler:table-import" width={18} color={FARBE.primaer} />
            <Typography fontSize={14} fontWeight={700} color={FARBE.primaerDunkel}>
              PV-Angaben aus den Energieverträgen ({altdaten.length})
            </Typography>
          </Stack>
          <Typography fontSize={14} color="text.secondary" mb={1}>
            Diese Angaben stammen aus der Zeit vor dem eigenen Solar-Abschnitt und bleiben im
            Energievertrag unverändert erhalten. Übernehmen legt eine neue Solaranlage als Kopie an.
            PV-Einspeiseverträge zählen nicht als Strom-/Gas-Ausgabe.
          </Typography>
          {altdaten.map((a) => (
            <Stack
              key={a.schluessel}
              direction="row"
              alignItems="center"
              gap={1}
              py="4px"
              flexWrap="wrap"
            >
              <Typography fontSize={14} color="var(--ef-tinte)" minWidth={0} flex={1}>
                {a.art === 'solar' ? 'PV-Einspeisevertrag' : 'Energievertrag'}
                {a.anbieter ? ` · ${a.anbieter}` : ''}
                {a.pvKwp ? ` · ${a.pvKwp} kWp` : ''}
                {a.einspeisverg ? ` · ${a.einspeisverg} ct/kWh` : ''}
                {a.monat?.betrag > 0 ? ` · ${euroF(a.monat.betrag)} / Monat` : ''}
                {a.maloEinspeis ? ` · MaLo ${a.maloEinspeis}` : ''}
              </Typography>
              {a.uebernommen ? (
                <Chip size="small" color="success" variant="outlined" label="übernommen" />
              ) : (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Icon icon="tabler:copy" width={16} />}
                  onClick={() => uebernehmen(a)}
                  sx={{
                    textTransform: 'none',
                    fontSize: 14,
                    borderColor: FARBE.primaer,
                    color: FARBE.primaer
                  }}
                >
                  Als Solaranlage übernehmen
                </Button>
              )}
            </Stack>
          ))}
        </Box>
      ) : null}

      {/* ── Steuerliche Einordnung & Bilanz-Zuordnung ──────────────────── */}
      {einordnung.length > 0 ? (
        <Box
          mb={2}
          borderRadius="7px"
          bgcolor="var(--ef-karte)"
          border="1px solid var(--ef-rahmen)"
          p="12px 16px"
        >
          <Stack direction="row" alignItems="center" gap={0.75} mb={0.75}>
            <Icon icon="tabler:receipt-tax" width={18} color={FARBE.primaer} />
            <Typography fontSize={14} fontWeight={700} color={FARBE.primaerDunkel}>
              Steuerliche Einordnung &amp; Zuordnung in der Bilanz
              <InfoTip text={TIPP_PV_GEWERBE} />
            </Typography>
          </Stack>
          {einordnung.map((e) => {
            const a = anlagen[e.index] ?? {};
            const st = STATUS[e.status] ?? STATUS.offen;
            const firma = String(a?.betreiberGesellschaft ?? '').trim();

            return (
              <Box key={`einordnung-${e.index}`} py="6px" borderTop="1px solid var(--ef-rahmen)">
                <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                  <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)">
                    {String(a?.bezeichnung ?? '').trim() || `Anlage ${e.index + 1}`}
                    {e.leistungKwp > 0 ? ` · ${kwpText(e.leistungKwp)}` : ''} ·{' '}
                    {betreiberLabel(a?.betreiber)}
                  </Typography>
                  <Chip size="small" color={st.farbe} variant="outlined" label={st.label} />
                </Stack>
                <Typography fontSize={14} color="text.secondary">
                  {e.text} → {ZUORDNUNG[e.status] ?? ZUORDNUNG.offen}
                </Typography>
                {e.hinweise.map((h) => (
                  <Typography key={h} fontSize={14} color="var(--ef-ton-text-gelb)">
                    {h}
                  </Typography>
                ))}
                {e.easybizEmpfohlen ? (
                  <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                    <Typography fontSize={14} color="var(--ef-ton-text-gelb)">
                      Als Unternehmen in EasyBiz anlegen empfohlen
                      {e.betreiberSummeKwp > 100
                        ? ` (Σ ${kwpText(e.betreiberSummeKwp)} beim Betreiber)`
                        : ' (Betreiber ist eine Gesellschaft)'}
                      .
                    </Typography>
                    <Button
                      size="small"
                      variant="text"
                      component="a"
                      href={firma ? `/pro/easybiz?firma=${encodeURIComponent(firma)}` : '/pro/easybiz'}
                      target="_blank"
                      rel="noopener"
                      startIcon={<Icon icon="tabler:external-link" width={14} />}
                      sx={{ textTransform: 'none', fontSize: 14, py: 0 }}
                    >
                      EasyBiz öffnen
                    </Button>
                  </Stack>
                ) : null}
              </Box>
            );
          })}
        </Box>
      ) : null}

      {/* ── Finanzierungen: verknüpft / abgelöst / Annahmen ───────────── */}
      {finanzierung.zeilen.some(
        (z) => z.verknuepft || z.verknuepfungFehlt || z.restschuldAusDarlehensbetrag || z.abgeloest
      ) ? (
        <Box mb={2}>
          {finanzierung.zeilen.map((z) => (
            <Typography key={`fin-${z.index}`} fontSize={14} color="text.secondary">
              {z.bezeichnung}:{' '}
              {z.verknuepft
                ? 'mit einer erfassten Verbindlichkeit verknüpft — Restschuld und Rate zählen dort.'
                : z.verknuepfungFehlt
                  ? 'verknüpfte Verbindlichkeit nicht mehr vorhanden — die Solar-Finanzierung zählt selbst.'
                  : [
                      z.restschuldAusDarlehensbetrag
                        ? 'Restschuld fehlt — Darlehensbetrag angesetzt.'
                        : '',
                      z.abgeloest
                        ? `wird abgelöst — Rate ${euroF(z.rate)} fällt aus den Ausgaben.`
                        : ''
                    ]
                      .filter(Boolean)
                      .join(' ') || 'zählt in Passiva und Ausgaben.'}
            </Typography>
          ))}
        </Box>
      ) : null}

      <PositionsListe
        pfad={SOLAR_PFAD}
        felder={felder}
        daten={daten}
        onAenderung={schreibe}
        neuVorlage={{ betreiber: 'at1', finanzierung: { finanziert: false } }}
        leerText="Noch keine Solaranlage erfasst."
        hinzufuegenLabel="Solaranlage hinzufügen"
        zeilenTitel={(a, i) =>
          `Anlage ${i + 1}${a?.bezeichnung ? ` · ${a.bezeichnung}` : ''}${
            einordnung[i]?.leistungKwp > 0 ? ` · ${kwpText(einordnung[i].leistungKwp)}` : ''
          }`
        }
        zeilenAktion={(_a, i) => {
          const st = STATUS[einordnung[i]?.status] ?? null;

          return st ? (
            <Chip
              size="small"
              color={st.farbe}
              variant="outlined"
              label={st.label}
              sx={{ ml: 1, height: 24, fontSize: 12.5 }}
            />
          ) : null;
        }}
        spalten={{ xs: 12, sm: 6, md: 3 }}
      />
    </Erfassung>
  );
}
