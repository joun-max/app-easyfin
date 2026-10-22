// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Ausgaben-Spalte. Im Original nur verstreut vorhanden
// (Kreditraten Z. 10888, Energie 10940, PSD2 10946, LV 10951, Bauspar 10956,
// LHK 10961–10985); die übrigen Positionen waren dort nur Toast-Stubs
// („<key>: Erfassung folgt") und werden hier erstmals erfassbar gemacht.
// EP2-Zielpfade: financialSituation.ausgaben.{summeMietausgaben,
// unterhaltsverpflichtungen[], privateKrankenversicherung,
// sonstigeVersicherungsausgaben}.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/router';
import PositionsListe from '../../PositionsListe';
import {
  Erfassung,
  HerkunftChip,
  HinweisBox,
  InfoTip,
  KlassikListe,
  SpaltenKarte,
  SummenZeile,
  Zeile
} from './BilanzBausteine';
import { FARBE, LHK_METHODE_TEXT } from './bilanzKonstanten';
import { euroF } from './bilanzRechnenVoll';
import {
  ANDERE_AUSGABE_FELDER,
  UNTERHALT_FELDER,
  VERBRAUCHERVERTRAG_FELDER,
  VERSICHERUNG_AUSGABE_FELDER
} from './felderBilanzVoll';
import { P } from './bilanzDatenquelle';
import { uebernommeneVertragIds } from './vertragAusgabenMapping';
import VertraegeUebernahmeDialog from './VertraegeUebernahmeDialog';
import UnterhaltFristKarte from './UnterhaltFristKarte';
import { EnergieAboZeilen } from './EnergieSolarBausteine';

const INFO_ABOS =
  'Nicht direkt kreditentscheidungsrelevant. Wohnen-markierte Kategorien fließen in die Nebenkosten-Kalkulation ein. Alle anderen dienen der vollständigen Haushaltsbudget-Analyse.';

// [Schlüssel, Label, Info-Text, tabler-Icon] — Icons einfarbig #0177b3.
const ZEILEN = [
  [
    'kreditraten',
    'Kredit- & Darlehensraten',
    'Verbraucherkredite (auf Monat normalisiert: quartalsweise ÷ 3, jährlich ÷ 12) zuzüglich der Raten aller Bestandsimmobilien-Darlehen. Zur Ablösung markierte Verbindlichkeiten zählen nicht mit.',
    'tabler:credit-card'
  ],
  // Strom/Gas zählen seit 30.09.2026 in „Verbraucherverträge / Abos" (Martin:
  // „unter verbraucherverträgen") — keine eigene Ausgabenrubrik mehr.
  [
    'solarFinanzierung',
    'Solaranlagen — Finanzierung / Leasing / Pacht',
    'Monatliche Raten finanzierter, geleaster, gemieteter oder gepachteter Solaranlagen (Abschnitt „Solaranlage / Photovoltaik“). Mit einer Verbindlichkeit verknüpfte Finanzierungen zählen dort in den Kreditraten, abgelöste gar nicht.',
    'tabler:solar-panel'
  ],
  [
    'psd2',
    'Via PSD2 erkannte Verträge',
    'Wiederkehrende Versicherungs-/Vertragslastschriften aus der Kontoanalyse.',
    'tabler:shield-check'
  ],
  [
    'lvBeitraege',
    'Versicherungsbeiträge (LV/RV)',
    'Monatsbeiträge der Lebens-/Rentenversicherungen. Derselbe Vertrag steht mit seinem Rückkaufswert in den Aktiva.',
    'tabler:file-certificate'
  ],
  [
    'bausparBeitr',
    'Bausparbeiträge',
    'Monatliche Sparbeiträge der Bausparverträge.',
    'tabler:home-plus'
  ],
  [
    'mietausgaben',
    'Mietausgaben',
    'Warmmiete der selbst bewohnten Wohnung. Entfällt in der Regel beim Einzug in das Finanzierungsobjekt.',
    'tabler:home'
  ],
  [
    'unterhalt',
    'Unterhaltsverpflichtungen',
    'Titulierte und freiwillige Unterhaltszahlungen.',
    'tabler:scale'
  ],
  [
    'pkv',
    'Private Krankenversicherung',
    'PKV-Beiträge AT1/AT2 und Kinder. Bei Beamten nur der Eigenanteil neben der Beihilfe.',
    'tabler:first-aid-kit'
  ],
  [
    'sonstVers',
    'Andere Versicherungsausgaben',
    'Haftpflicht, Hausrat, Kfz, Rechtsschutz und Ähnliches.',
    'tabler:receipt'
  ],
  [
    'verbrauchervertraege',
    'Verbraucherverträge / Abos',
    'Mobilfunk, Internet, Streaming, Fitness — weiche Belastungsposition unterhalb der Verbindlichkeiten. Enthält die Strom-/Gas-Abschläge der aktiven Energieverträge (Jahresbetrag ÷ 12, wenn nur der erfasst ist), außer sie sind als „bereits in Lebenshaltungskosten enthalten“ markiert.',
    'tabler:device-mobile'
  ],
  [
    'andereAusgaben',
    'Andere Ausgaben',
    'Alles, was in keine der übrigen Kategorien passt.',
    'tabler:paperclip'
  ]
];

/**
 * Kleiner Herkunfts-Chip „aus Vertrag" im Stil von HerkunftChip (BilanzBausteine).
 *
 * WARUM EIGEN: HerkunftChip kennt nur die Label „Klassik", „Pro" und
 * „Klassik + Pro" und nimmt keinen freien Text. BilanzBausteine.jsx ist derzeit
 * für parallele Arbeit gesperrt, also bleibt der Chip hier — Maße, Farben und
 * Typografie sind bewusst identisch übernommen.
 */
function VertragChip() {
  return (
    <Box
      component="span"
      px={0.6}
      py={0.1}
      borderRadius="4px"
      bgcolor="var(--ef-ton-blau)"
      color="var(--ef-text, #1F2937)"
      border="1px solid var(--ef-rand, #E5E7EB)"
      fontSize={12.5}
      fontWeight={700}
      whiteSpace="nowrap"
      title="Aus dem Vertragsbestand des Kunden übernommen — Kopie, kein laufender Abgleich."
    >
      aus Vertrag
    </Box>
  );
}

export default function AusgabenSpalte({
  daten,
  aendere,
  roh,
  b,
  // Nur-Ansicht der Kundenakte: kein Übernahme-Knopf (er schriebe in den
  // Vorgang), stattdessen die Versicherungen des Kunden als Abgleich.
  nurAnsicht = false,
  vertragsVorschlaege = null
}) {
  const a = b.ausgaben;
  const router = useRouter();
  const [uebernahmeOffen, setUebernahmeOffen] = React.useState(false);

  // fallId der Route /easybaufi/[id]. ProAkteNativ.jsx und BilanzVollausbau.jsx
  // sind für parallele Arbeit gesperrt, es lässt sich also kein Prop nachziehen
  // (dasselbe Muster wie AntragstellerSpalte.springeZuGuetertrennung()).
  // BilanzVollausbau bekommt dieselbe Id von der Fallseite als `fallId={id}`.
  const fallId = String(
    Array.isArray(router?.query?.id) ? router.query.id[0] : (router?.query?.id ?? '')
  );

  // Pro-Liste des Schreibpfads (NICHT roh.vereint — dort stecken auch die
  // schreibgeschützten Klassik-Positionen). Angehängt wird ans Ende.
  const sonstVersPro = roh.sonstigeVersicherungen;
  const uebernehmeVertraege = React.useCallback(
    (neuePositionen) => {
      if (!neuePositionen?.length) return;
      aendere(`${P}.ausgaben.sonstigeVersicherungen`, [
        ...(Array.isArray(sonstVersPro) ? sonstVersPro : []),
        ...neuePositionen
      ]);
    },
    [aendere, sonstVersPro]
  );
  const [lhkEntwurf, setLhkEntwurf] = React.useState(
    roh.lebenshaltung === undefined || roh.lebenshaltung === null ? '' : String(roh.lebenshaltung)
  );
  React.useEffect(() => {
    setLhkEntwurf(
      roh.lebenshaltung === undefined || roh.lebenshaltung === null ? '' : String(roh.lebenshaltung)
    );
  }, [roh.lebenshaltung]);

  // onLhkInput(): Persistenz über den regulären applicantData-Pfad
  // proAnalyse.lebenshaltung (im Original window.__ehBridge.saveLhk()).
  const commitLhk = () => {
    const roh0 = String(lhkEntwurf).trim();
    aendere(`${P}.lebenshaltung`, roh0 === '' ? undefined : Number(roh0));
  };

  // ── Herkunft je Ausgabenzeile (Klassik / Pro / beides) ────────────────────
  const listeZuZeile = {
    kreditraten: 'verbindlichkeiten',
    lvBeitraege: 'lvVertraege',
    bausparBeitr: 'bausparVertraege',
    unterhalt: 'unterhaltsverpflichtungen',
    sonstVers: 'sonstigeVersicherungen',
    andereAusgaben: 'andereAusgaben'
  };
  const herkunftFuer = (k) => {
    if (k === 'mietausgaben') {
      return roh.mietausgabenHerkunft ? <HerkunftChip herkunft={roh.mietausgabenHerkunft} /> : null;
    }
    if (k === 'pkv') return roh.pkvHerkunft ? <HerkunftChip herkunft={roh.pkvHerkunft} /> : null;
    const key = listeZuZeile[k];
    if (!key) return null;
    const alle = roh.vereint?.[key] ?? [];
    if (!alle.length) return null;
    const klassik = alle.filter((p) => p?.herkunft === 'klassik').length;
    if (klassik && klassik < alle.length) return <HerkunftChip herkunft="pro" auchKlassik />;

    return <HerkunftChip herkunft={klassik ? 'klassik' : 'pro'} />;
  };
  const quelleFuer = (k) => {
    if (k === 'mietausgaben') {
      if (roh.mietausgabenHerkunft !== 'klassik') return undefined;

      return roh.mietausgabenEntfaellt
        ? 'aus der klassischen Erfassung · entfällt mit der Finanzierung'
        : 'aus der klassischen Erfassung';
    }
    if (k === 'pkv')
      return roh.pkvHerkunft === 'klassik' ? 'aus der klassischen Erfassung' : undefined;
    if (k === 'kreditraten' && b.abgeloesteVerbindlichkeiten > 0) {
      return `${b.abgeloesteVerbindlichkeiten} Position(en) zur Ablösung markiert — ${euroF(
        b.abgeloesteRaten
      )} nicht mitgerechnet`;
    }
    if (k === 'verbrauchervertraege' && b.ausgabenDetail?.energie > 0) {
      return `davon Strom & Gas ${euroF(b.ausgabenDetail.energie)} aus den Energieverträgen`;
    }
    if (k === 'solarFinanzierung') {
      const f = b.energieSolar?.finanzierung;
      return f?.anzahlVerknuepft > 0
        ? `${f.anzahlVerknuepft} Finanzierung(en) als Verbindlichkeit verknüpft — dort gezählt`
        : undefined;
    }

    return undefined;
  };

  return (
    <SpaltenKarte
      titel="Ausgaben (monatlich)"
      farbe="var(--ef-text, #1F2937)"
      kopfRechts={
        <Typography fontSize={14} fontWeight={800} fontFamily="inherit">
          {euroF(b.ausgabenGesamt)}
        </Typography>
      }
    >
      {/* Erfassung ZUERST, berechnete Zusammenfassung danach (Martin 18.08.2026). */}
      <Box mt={2}>
        <Erfassung titel="Mietausgaben & PKV" icon="tabler:receipt">
          <TextField
            size="small"
            fullWidth
            type="number"
            label="Mietausgaben / Monat (warm)"
            defaultValue={roh.mietausgaben ?? ''}
            onBlur={(ev) =>
              aendere(
                `${P}.ausgaben.summeMietausgaben`,
                ev.target.value === '' ? undefined : Number(ev.target.value)
              )
            }
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />
          <TextField
            size="small"
            fullWidth
            type="number"
            label="Private Krankenversicherung / Monat"
            defaultValue={roh.pkvBeitrag ?? ''}
            onBlur={(ev) =>
              aendere(
                `${P}.ausgaben.privateKrankenversicherung`,
                ev.target.value === '' ? undefined : Number(ev.target.value)
              )
            }
            InputLabelProps={{ shrink: true }}
            helperText="Bei Beamten nur der Eigenanteil neben der Beihilfe erfassen."
          />
        </Erfassung>
        <Erfassung
          titel={`Unterhaltsverpflichtungen (${roh.vereint.unterhaltsverpflichtungen.length})`}
          icon="tabler:scale"
        >
          <KlassikListe positionen={roh.vereint.unterhaltsverpflichtungen} />
          <PositionsListe
            pfad={`${P}.ausgaben.unterhaltsverpflichtungen`}
            felder={UNTERHALT_FELDER}
            daten={daten}
            onAenderung={aendere}
            neuVorlage={{ art: 'kindesunterhalt' }}
            leerText="Keine Unterhaltsverpflichtung erfasst."
            zeilenTitel={(x, i) => `Unterhalt ${i + 1}${x?.empfaenger ? ` · ${x.empfaenger}` : ''}`}
            // Reguläre Frist (Martin 30.09.2026): abgeleiteter Wert, schreibt
            // nichts — ein erfasstes „Befristet bis" hat Vorrang.
            zeilenFuss={(x) => <UnterhaltFristKarte eintrag={x} kinder={roh.kinder} />}
          />
        </Erfassung>
        <Erfassung
          titel={`Andere Versicherungsausgaben (${roh.vereint.sonstigeVersicherungen.length})`}
          icon="tabler:shield-check"
        >
          <KlassikListe positionen={roh.vereint.sonstigeVersicherungen} />
          {/* Martins Auftrag: „die anderen Versicherungsausgaben müssen mit dem
              Kunden verknüpft werden. hier finden wir alle Versicherungen unter
              Verträge" — Übernahme aus dem Vertragsbestand des Kunden. */}
          {nurAnsicht ? null : (
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon icon="tabler:link" width={16} />}
              onClick={() => setUebernahmeOffen(true)}
              sx={{
                textTransform: 'none',
                mb: 2,
                borderColor: FARBE.primaer,
                color: FARBE.primaer
              }}
            >
              Aus Verträgen übernehmen
            </Button>
          )}

          {/* ABGLEICH statt Übernahme (Kundenakte, Martin 21.08.2026): die
              Versicherungen des Kunden aus dem Vertragsbestand — mit Kennzeichen,
              ob der Vorgang sie bereits führt. Diese Zeilen sind NICHT in den
              Ausgabensummen des Vorgangs enthalten; die Übernahme bleibt ein
              bewusster Klick in der Fallakte (kein Auto-Sync). */}
          {nurAnsicht && Array.isArray(vertragsVorschlaege) && vertragsVorschlaege.length > 0 ? (
            <Box mb={2}>
              {(() => {
                const schon = uebernommeneVertragIds(roh.vereint.sonstigeVersicherungen);
                const offen = vertragsVorschlaege.filter((v) => !schon.has(v.vertragId));
                const summe = offen.reduce((s, v) => s + (Number(v.betrag) || 0), 0);

                return (
                  <>
                    <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap" mb={0.75}>
                      <Icon icon="tabler:link" width={15} color={FARBE.primaer} />
                      <Typography fontSize={13.5} fontWeight={700}>
                        Versicherungen aus den Verträgen des Kunden ({vertragsVorschlaege.length})
                      </Typography>
                      {offen.length ? (
                        <Typography fontSize={12.5} color="warning.main">
                          {offen.length} noch nicht im Vorgang · {euroF(summe)} mtl.
                        </Typography>
                      ) : (
                        <Typography fontSize={12.5} color="success.main">
                          alle bereits im Vorgang
                        </Typography>
                      )}
                    </Stack>
                    {vertragsVorschlaege.map((v) => {
                      const drin = schon.has(v.vertragId);

                      return (
                        <Stack
                          key={v.vertragId || `${v.gesellschaft}-${v.betrag}`}
                          direction="row"
                          justifyContent="space-between"
                          gap={1}
                          sx={{ py: 0.3 }}
                        >
                          <Typography fontSize={13.5} color="text.secondary">
                            {[v.gesellschaft || 'Versicherung', v.vnr].filter(Boolean).join(' · ')}
                            {drin ? ' — im Vorgang' : ' — nur im Kundenbestand'}
                          </Typography>
                          <Typography fontSize={13.5}>{euroF(v.betrag)}</Typography>
                        </Stack>
                      );
                    })}
                  </>
                );
              })()}
            </Box>
          ) : null}
          <PositionsListe
            pfad={`${P}.ausgaben.sonstigeVersicherungen`}
            felder={VERSICHERUNG_AUSGABE_FELDER}
            daten={daten}
            onAenderung={aendere}
            neuVorlage={{ sparte: 'haftpflicht' }}
            leerText="Keine weiteren Versicherungsausgaben erfasst."
            // PositionsListe hat keinen Zusatz-Slot je Zeile; der Zeilentitel
            // nimmt aber einen React-Knoten (er landet in einer <Typography>).
            // Darüber kommt der Herkunfts-Chip in die Liste, ohne die geteilte
            // PositionsListe anzufassen.
            zeilenTitel={(x, i) => (
              <Box component="span" display="inline-flex" alignItems="center" gap={0.5}>
                {`Versicherung ${i + 1}${x?.gesellschaft ? ` · ${x.gesellschaft}` : ''}`}
                {x?.herkunft === 'vertrag' ? <VertragChip /> : null}
              </Box>
            )}
          />
        </Erfassung>
        <Erfassung
          titel={`Verbraucherverträge / Abos (${roh.verbraucherVertraege.length})`}
          icon="tabler:device-mobile"
          // Abschnittstext des Prototyps (Infobutton-Sweep 03.08., Gruppe A4);
          // der Zahlungsweg-Tipp liegt als `tipp` in VERBRAUCHERVERTRAG_FELDER.
          zusatz={<InfoTip text={INFO_ABOS} />}
        >
          {/* Strom/Gas der aktiven Energieverträge — abgeleitet, schreibgeschützt,
              zählt in dieser Summe (Martin 30.09.2026). */}
          <EnergieAboZeilen b={b} aendere={aendere} nurAnsicht={nurAnsicht} />
          <PositionsListe
            pfad={`${P}.verbraucherVertraege`}
            felder={VERBRAUCHERVERTRAG_FELDER}
            daten={daten}
            onAenderung={aendere}
            neuVorlage={{ kategorie: 'mobilfunk', inhaber: 'at1' }}
            leerText="Keine Verbraucherverträge erfasst."
            zeilenTitel={(x, i) => `Vertrag ${i + 1}${x?.anbieter ? ` · ${x.anbieter}` : ''}`}
          />
        </Erfassung>
        <Erfassung
          titel={`Andere Ausgaben (${roh.vereint.andereAusgaben.length})`}
          icon="tabler:paperclip"
        >
          <KlassikListe positionen={roh.vereint.andereAusgaben} />
          <PositionsListe
            pfad={`${P}.ausgaben.andereAusgaben`}
            felder={ANDERE_AUSGABE_FELDER}
            daten={daten}
            onAenderung={aendere}
            leerText="Keine weiteren Ausgaben erfasst."
            zeilenTitel={(x, i) => `Ausgabe ${i + 1}${x?.bezeichnung ? ` · ${x.bezeichnung}` : ''}`}
          />
        </Erfassung>
      </Box>

      {ZEILEN.map(([k, label, tip, icon]) =>
        a[k] > 0 ? (
          <Zeile
            key={k}
            label={
              <Box component="span" display="inline-flex" alignItems="center" gap={0.6}>
                <Icon
                  icon={icon}
                  width={15}
                  color="var(--ef-text-leise, #6B7280)"
                  style={{ flexShrink: 0 }}
                />
                {label}
                {herkunftFuer(k)}
              </Box>
            }
            wert={euroF(a[k])}
            betrag={a[k]}
            hinweis={tip}
            quelle={quelleFuer(k)}
          />
        ) : null
      )}

      {/* Lebenshaltungskosten mit Pauschal-Vorschlag als Placeholder */}
      <Box
        p="8px 10px"
        mt={1}
        borderRadius="6px"
        bgcolor="var(--ef-flaeche-leise, #F9FAFB)"
        border="1px solid var(--ef-rand, #E5E7EB)"
      >
        <Typography fontSize={14} fontWeight={700} color="var(--ef-text, #1F2937)" mb={0.5}>
          Lebenshaltungskosten
        </Typography>
        <TextField
          size="small"
          fullWidth
          type="number"
          label="Lebenshaltung / Monat"
          value={lhkEntwurf}
          placeholder={b.lhkPauschale > 0 ? String(b.lhkPauschale) : '0'}
          onChange={(ev) => setLhkEntwurf(ev.target.value)}
          onBlur={commitLhk}
          InputLabelProps={{ shrink: true }}
          helperText={
            b.lhkManuell
              ? `Manuell gesetzt — Pauschalvorschlag wäre ${euroF(b.lhkPauschale)}.`
              : `Vorschlagswert (EP2-Pauschale): ${euroF(b.lhkPauschale)}. Eingabe hat Vorrang.`
          }
        />
        <Typography fontSize={14} color="var(--ef-text-sehr-leise)" mt={0.5}>
          {LHK_METHODE_TEXT}
        </Typography>
      </Box>

      <SummenZeile
        label="Summe Ausgaben"
        wert={euroF(b.ausgabenGesamt)}
        farbe="var(--ef-text, #1F2937)"
      />

      {b.ausgabenGesamt === 0 ? (
        <Box mt={1.5}>
          <HinweisBox farbe="warn">
            Ohne Ausgabenseite ist der ausgewiesene Cashflow systematisch zu hoch. Mindestens
            Lebenshaltung und Kreditraten erfassen.
          </HinweisBox>
        </Box>
      ) : null}

      <VertraegeUebernahmeDialog
        offen={uebernahmeOffen}
        schliessen={() => setUebernahmeOffen(false)}
        fallId={fallId}
        positionen={sonstVersPro}
        uebernehmen={uebernehmeVertraege}
      />
    </SpaltenKarte>
  );
}
