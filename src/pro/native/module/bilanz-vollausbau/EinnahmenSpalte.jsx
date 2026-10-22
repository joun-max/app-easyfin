// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Einnahmen-Spalte (Port von bilanzUpdateEinkommen(),
// Original Z. 10649–10747): AT1/AT2-Netto über nettoMonat() mit Minijob-/
// Midijob-Plausibilitätswarnung, Mieteinnahmen mit Objektzähler, Kindergeld
// bzw. Familienzuschlag (§ 40 BBesG) und Elterngeld — plus Nebenbeschäftigung.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import PositionsListe from '../../PositionsListe';
import {
  Erfassung,
  HinweisBox,
  KlassikListe,
  SpaltenKarte,
  SummenZeile,
  Zeile
} from './BilanzBausteine';
import {
  BESCHAEFT_LABELS,
  KG_HINWEIS_BEAMTER,
  KG_LABEL_BEAMTER,
  KG_LABEL_STANDARD,
  MIDIJOB_MAX,
  MINIJOB_GRENZE
} from './bilanzKonstanten';
import {
  beschaeftigungsArt,
  checkMiniMidi,
  euroF,
  nettoBasisHinweis,
  nettoMonat
} from './bilanzRechnenVoll';
import { ELTERNGELD_FELDER, NEBENBESCHAEFTIGUNG_FELDER } from './felderBilanzVoll';
import { KINDER_ZUSATZ } from './bilanzDatenquelle';
import {
  ELTERNGELD_PFAD,
  NEBENBESCH_PFAD,
  datenMitKanonListe,
  istNebenbeschKurzerfassung,
  kanonischSchreiben,
  nebenbeschaeftigungenListe
} from '../einkommen-kalkulatoren/einkommenListen';
import { getNebenbeschAnrechenbar } from '../einkommen-kalkulatoren/einkommenRechnen';
import { NEBENBESCH_TYPEN } from '../einkommen-kalkulatoren/nebenbeschTypen';
import { SolarEinnahmenZeilen } from './EnergieSolarBausteine';

const MINIMIDI_HINWEIS =
  `Minijob-Grenze ${MINIJOB_GRENZE} € · Midijob-Übergangsbereich bis ${MIDIJOB_MAX} €. ` +
  'Passt der eingetragene Betrag nicht zur gewählten Beschäftigungsart, wird die Zeile orange ' +
  'markiert — die Bank stuft sonst um.';

export default function EinnahmenSpalte({ daten, aendere, roh, b, at1Name, at2Name }) {
  const at1Art = beschaeftigungsArt(roh.at1Art);
  const at2Art = beschaeftigungsArt(roh.at2Art);
  const at1Check = checkMiniMidi(nettoMonat(roh.at1NettoRoh, roh.at1Art), roh.at1Art);
  const at2Check = checkMiniMidi(nettoMonat(roh.at2NettoRoh, roh.at2Art), roh.at2Art);
  const at1Basis = nettoBasisHinweis(roh.at1NettoRoh, roh.at1Art);
  const at2Basis = nettoBasisHinweis(roh.at2NettoRoh, roh.at2Art);
  const e = b.einnahmen;
  const kg = e.kindergeldDetail;
  // Kanonische Listen (Sicht + Schreib-Hülle mit Migration-on-write).
  const egDaten = datenMitKanonListe(daten, 'elterngeld');
  const egSchreiben = kanonischSchreiben(daten, aendere, 'elterngeld');
  const nbDaten = datenMitKanonListe(daten, 'nebenbeschaeftigungen');
  const nbSchreiben = kanonischSchreiben(daten, aendere, 'nebenbeschaeftigungen');
  const nbAlle = nebenbeschaeftigungenListe(daten);
  // Kurzerfassungen (ohne Katalog-Typ) editiert die Bilanz direkt; Katalog-
  // Einträge des Einkommensbereichs erscheinen hier nur lesend.
  const nbKurzIndizes = nbAlle
    .map((n, i) => (istNebenbeschKurzerfassung(n) ? i : null))
    .filter((i) => i !== null);
  const nbKatalog = nbAlle
    .filter((n) => !istNebenbeschKurzerfassung(n))
    .map((eintrag) => ({ eintrag, a: getNebenbeschAnrechenbar(eintrag) }));
  const at2Zeigen = !!at2Name || e.at2Netto > 0;

  return (
    <SpaltenKarte
      titel="Einnahmen (monatlich)"
      farbe="var(--ef-text, #1F2937)"
      kopfRechts={
        <Typography fontSize={14} fontWeight={800} fontFamily="inherit">
          {euroF(b.gesamtEinkommen)}
        </Typography>
      }
    >
      {/* Erfassung ZUERST, berechnete Zusammenfassung danach (Martin 18.08.2026). */}
      <Box mt={2}>
        {/* Elterngeld + Nebenbeschäftigungen: EIN kanonischer Pfad je Thema
            (einkommenListen.js, Martin 01.10.2026). Diese Liste und der Block
            im Einkommensbereich bearbeiten DIESELBEN Einträge; Altdaten werden
            angezeigt und beim ersten Schreiben übernommen. */}
        <Erfassung
          titel={`Elterngeld (${roh.elterngeldEintraege.length})`}
          icon="tabler:baby-carriage"
        >
          <PositionsListe
            pfad={ELTERNGELD_PFAD}
            felder={ELTERNGELD_FELDER}
            daten={egDaten}
            onAenderung={egSchreiben}
            neuVorlage={{ bankAnerkannt: false }}
            leerText="Kein Elterngeld erfasst."
            zeilenTitel={(x, i) =>
              `Elterngeld ${i + 1}${x?.bezieherName ? ` · ${x.bezieherName}` : ''}`
            }
          />
        </Erfassung>
        <Erfassung
          titel={`Nebenbeschäftigungen (${roh.vereint.nebenbeschaeftigungen.length})`}
          icon="tabler:briefcase"
        >
          <KlassikListe positionen={roh.vereint.nebenbeschaeftigungen} betragFeld="betrag" />
          {nbKatalog.length > 0 && (
            <Box mb={1.5}>
              <Typography fontSize={13.5} color="text.secondary" mb={0.5}>
                Aus dem Einkommensbereich (Bearbeitung dort, Banken-Anrechnung je Tätigkeit):
              </Typography>
              {nbKatalog.map(({ eintrag, a }) => (
                <Stack
                  key={eintrag.id}
                  direction="row"
                  justifyContent="space-between"
                  gap={1}
                  py="4px"
                >
                  <Typography fontSize={13.5} color="var(--ef-tinte)">
                    {String(eintrag.at ?? 'at1').toUpperCase()} ·{' '}
                    {NEBENBESCH_TYPEN[eintrag.typ]?.label ?? eintrag.typ}
                    {eintrag.taetigkeit || eintrag.arbeitgeber
                      ? ` · ${eintrag.taetigkeit || eintrag.arbeitgeber}`
                      : ''}
                  </Typography>
                  <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
                    {euroF(a.betrag)}
                  </Typography>
                </Stack>
              ))}
            </Box>
          )}
          <PositionsListe
            pfad={NEBENBESCH_PFAD}
            felder={NEBENBESCHAEFTIGUNG_FELDER}
            daten={nbDaten}
            onAenderung={nbSchreiben}
            nurIndizes={nbKurzIndizes}
            neuVorlage={{ at: 'at1', art: 'minijob' }}
            leerText="Keine Nebenbeschäftigung erfasst."
            zeilenTitel={(x, i) =>
              `Nebenbeschäftigung ${i + 1}${x?.bezeichnung ? ` · ${x.bezeichnung}` : ''}`
            }
          />
        </Erfassung>
        {/* Kinder: NUR das Wohnhaft-Kennzeichen, und zwar auf DEMSELBEN Pfad wie
            der Kindergeld-Block (KINDER_ZUSATZ = proAnalyse.einkommen.kinderZusatz).
            Martins Auftrag 30.07.: „kinder sind jetzt doppelt erfasst bzw.
            Dargestellt, bitte logisch zusammenfassen" — Stammdaten bleiben allein
            im Block „Kinder", vorher schrieb diese Zeile in eine eigene Kopie
            (proAnalyse.kindZusatz). */}
        <Erfassung
          titel={`Kinder — Wohnhaft-Kennzeichen (${roh.kinder.length})`}
          icon="tabler:mood-kid"
        >
          <Typography fontSize={13.5} color="text.secondary" mb={1}>
            Kinder werden im Antragsteller-Reiter im Block „Kinder&ldquo; erfasst, die
            Kindergeld-Angaben im Block „Kindergeld / Familienleistungen&ldquo;. Für die
            Kindergeldrechnung zählt zusätzlich, ob das Kind im Haushalt wohnt — EP2 hat dafür kein
            Feld, deshalb wird es als Pro-Zusatz geführt. Ohne Angabe gilt „wohnhaft&ldquo;.
            Dieselbe Angabe wie im Kindergeld-Block.
          </Typography>
          {roh.kinder.length === 0 ? (
            <Typography fontSize={14} color="text.secondary">
              Noch keine Kinder erfasst.
            </Typography>
          ) : (
            roh.kinder.map((k, i) => (
              <Stack key={i} direction="row" alignItems="center" gap={1} mb={1}>
                <Typography fontSize={14} minWidth={160}>
                  {k?.name || `Kind ${i + 1}`}
                </Typography>
                <Chip
                  size="small"
                  label={k?.kindergeld ? 'Kindergeld: ja' : 'Kindergeld: nein'}
                  variant="outlined"
                  color={k?.kindergeld ? 'success' : 'default'}
                />
                <Chip
                  size="small"
                  label={k?.wohnhaft !== false ? 'im Haushalt wohnhaft' : 'nicht im Haushalt'}
                  onClick={() =>
                    aendere(`${KINDER_ZUSATZ}.${i}.wohnhaft`, !(k?.wohnhaft !== false))
                  }
                  color={k?.wohnhaft !== false ? 'primary' : 'default'}
                  variant={k?.wohnhaft !== false ? 'filled' : 'outlined'}
                  sx={{ cursor: 'pointer' }}
                />
              </Stack>
            ))
          )}
        </Erfassung>
      </Box>

      <Zeile
        label={at1Name}
        quelle={BESCHAEFT_LABELS[at1Art] || at1Art || 'Beschäftigungsart offen'}
        wert={euroF(e.at1Netto)}
        betrag={e.at1Netto}
        warnung={at1Check.warn ? at1Check.msg : ''}
        hinweis={at1Basis.hinweis || MINIMIDI_HINWEIS}
      />
      {at1Basis.hinweis ? (
        <Typography fontSize={14} color="var(--ef-text-sehr-leise)" mb="6px" ml="10px">
          {at1Basis.hinweis}
        </Typography>
      ) : null}

      {at2Zeigen ? (
        <>
          <Zeile
            label={at2Name || 'Antragsteller 2'}
            quelle={BESCHAEFT_LABELS[at2Art] || at2Art || 'Beschäftigungsart offen'}
            wert={euroF(e.at2Netto)}
            betrag={e.at2Netto}
            farbe={e.at2Netto > 0 ? 'var(--ef-text, #1F2937)' : 'var(--ef-text-leise, #9CA3AF)'}
            warnung={at2Check.warn ? at2Check.msg : ''}
            hinweis={at2Basis.hinweis || MINIMIDI_HINWEIS}
          />
          {at2Basis.hinweis ? (
            <Typography fontSize={14} color="var(--ef-text-sehr-leise)" mb="6px" ml="10px">
              {at2Basis.hinweis}
            </Typography>
          ) : null}
        </>
      ) : null}

      {e.mietCount > 0 ? (
        <Zeile
          label="Mieteinnahmen"
          quelle={`${e.mietCount} Immobilie${e.mietCount !== 1 ? 'n' : ''}`}
          wert={euroF(e.mieteinnahmen)}
          betrag={e.mieteinnahmen}
          hinweis="Kaltmieten der Bestandsimmobilien aus dem Antragsteller-Reiter. Banken kürzen üblicherweise pauschal — der hier gezeigte Wert ist der erfasste Bruttowert."
        />
      ) : null}

      {e.kindergeld > 0 ? (
        <Box
          p="6px 10px"
          mb="4px"
          borderRadius="5px"
          bgcolor="var(--ef-feld, #FFFFFF)"
          border="1px solid var(--ef-rand, #E5E7EB)"
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography fontSize={14} fontWeight={600} color="var(--ef-text, #1F2937)">
                Familienleistungen
              </Typography>
              <Typography fontSize={14} color="var(--ef-text-sehr-leise)">
                {kg.beamter ? KG_LABEL_BEAMTER : KG_LABEL_STANDARD} · {kg.detail.length} Kind
                {kg.detail.length > 1 ? 'er' : ''}
              </Typography>
              {kg.beamter ? (
                <Typography fontSize={13.5} fontWeight={600} color="var(--ef-ton-text-gelb)">
                  {KG_HINWEIS_BEAMTER}
                </Typography>
              ) : null}
            </Box>
            <Typography
              fontSize={15}
              fontWeight={700}
              fontFamily="inherit"
              color="var(--ef-text, #1F2937)"
            >
              {euroF(e.kindergeld)}
            </Typography>
          </Stack>
        </Box>
      ) : null}

      {e.elterngeld > 0 ? (
        <Zeile
          label="Elterngeld"
          quelle={e.elterngeldEintraege
            .map((x) => x?.bezieherName)
            .filter(Boolean)
            .join(' / ')}
          wert={euroF(e.elterngeld)}
          betrag={e.elterngeld}
          farbe="var(--ef-ton-text-gruen)"
          hinweis="Nur Einträge, die als von der Bank anerkannt markiert sind, fließen in die Einnahmen ein."
        />
      ) : null}

      {e.nebenbeschaeftigung > 0 ? (
        <Zeile
          label="Nebenbeschäftigung"
          quelle="Σ anrechenbar (Bankansatz, nicht brutto)"
          wert={euroF(e.nebenbeschaeftigung)}
          betrag={e.nebenbeschaeftigung}
          hinweis="Angesetzt wird der anrechenbare Betrag. Ist er leer, wird ersatzweise der erfasste Nettobetrag verwendet. Positionen aus der klassischen Erfassung zählen mit ihrem erfassten Monatsbetrag."
        />
      ) : null}

      {/* Photovoltaik: eigene Pro-Positionen „Einspeisevergütung" (steuerfrei,
          § 3 Nr. 72 EStG) bzw. „Einkünfte aus Gewerbebetrieb" (§ 15 EStG) —
          abgeleitet aus den Solaranlagen (Martin 30.09.2026). */}
      <SolarEinnahmenZeilen b={b} aendere={aendere} />

      {/* Einnahmearten, die es nur in der klassischen Erfassung gibt
          (Dauerhafte Zusatzrente, Ehegattenunterhalt, variables Einkommen,
          andere Einnahmen) — Martins Auftrag 30.07.: aus der klassischen
          Ansicht in die Pro-Bilanz matchen. */}
      {(e.klassik ?? []).map((k) => (
        <Zeile
          key={k.schluessel}
          label={k.label}
          quelle="aus der klassischen Erfassung"
          wert={euroF(k.betrag)}
          betrag={k.betrag}
          hinweis={`Erfasst im Klassik-Block „${k.klassikBlock}". Bearbeitung dort — hier nur Anzeige und Rechnung.`}
        />
      ))}

      <SummenZeile label="Summe Einnahmen" wert={euroF(b.gesamtEinkommen)} />

      {(at1Check.warn || at2Check.warn) && (
        <Box mt={1.5}>
          <HinweisBox farbe="warn" titel="Beschäftigungsart passt nicht zum Betrag">
            {at1Check.warn ? <div>{at1Check.msg}</div> : null}
            {at2Check.warn ? <div>{at2Check.msg}</div> : null}
          </HinweisBox>
        </Box>
      )}
    </SpaltenKarte>
  );
}
