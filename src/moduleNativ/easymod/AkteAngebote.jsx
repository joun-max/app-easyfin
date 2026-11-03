// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Reiter „Angebote" der Vorgangsakte.
//
// Auftrag Martin 25.08.2026: „quasi die klassikselbstauskunft der easybaufi
// übernehmen, aber die angebotsrechnung ist das Kundenwidget".
//
// Genau das passiert hier: gerendert wird das ECHTE <KundenWidget/>, nicht ein
// Nachbau. Seine Eingabe ist `daten.vorhaben` — die Feldpfade dort tragen die
// Schlüssel aus WIDGET_DEFAULTS, deshalb braucht es keinen Mapper. Was die
// Akte ergänzt:
//
//   • MERKEN — ein gerechnetes Angebot wird als Momentaufnahme am Vorgang
//     abgelegt (Konditionen ändern sich; ohne Momentaufnahme stünde später
//     eine andere Rate in der Akte als im Kundengespräch).
//   • DECKUNG — die Haushaltsrechnung der Selbstauskunft wird gegen die Rate
//     gehalten. In der fallosen Beratung macht das der Selbstauskunft-Reiter;
//     in der Akte gehört es neben die Angebote, weil dort entschieden wird.
//
// Der Vorgangsbezug ist der ganze Unterschied zur Schnellberatung: dort läuft
// dieselbe Rechnung, nur ohne Speicherung.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import KundenWidget from './KundenWidget';
import { KennZeile } from './AkteBausteine';
import { FARBEN } from './konstanten';
import { formatMoney } from './formatierung';
import { bedarfDerAkte, haushaltsRechnungAkte, rateGedecktAkte, widgetEingabe } from './akteFelder';

/** Kennung eines Angebots — Tarif plus Laufzeit, damit zwei Laufzeiten desselben
 *  Tarifs als zwei Merkposten nebeneinander stehen können. */
function angebotsKennung(a) {
  return [a?.id ?? a?.tariffCode ?? a?.provider ?? '?', a?.termMonths ?? '?'].join('|');
}

/** Momentaufnahme eines Angebots — nur, was die Akte später zeigen muss. */
function momentaufnahme(a) {
  return {
    kennung: angebotsKennung(a),
    provider: a.provider ?? '',
    product: a.product ?? '',
    tariffCode: a.tariffCode ?? '',
    amount: a.amount ?? 0,
    monthlyPayment: a.monthlyPayment ?? 0,
    termMonths: a.termMonths ?? 0,
    totalCost: a.totalCost ?? 0,
    effektivzins: a.blankoEffectiveRate ?? a.sortEffectiveRate ?? 0,
    gemerktAm: new Date().toISOString()
  };
}

/**
 * @param {object}   p
 * @param {object}   p.daten     Akte (Case.workflowState.easymod)
 * @param {Function} p.onAendern (naechsteAkte) => void — ganze Akte, nicht Pfad
 * @param {object[]} p.tarife    normalisierte EasyMod-Tarife
 * @param {object[]} p.treffer   gerechnete Angebote (aus der Akte, eine Wahrheit)
 * @param {Function} p.onPraesentieren
 */
export default function AkteAngebote({ daten, onAendern, tarife, treffer, onPraesentieren }) {
  const bedarf = React.useMemo(() => bedarfDerAkte(daten), [daten]);
  const eingabe = React.useMemo(() => widgetEingabe(daten), [daten]);
  const rechnung = React.useMemo(() => haushaltsRechnungAkte(daten), [daten]);

  const gemerkt = Array.isArray(daten?.gemerkteAngebote) ? daten.gemerkteAngebote : [];
  const gemerkteKennungen = React.useMemo(() => new Set(gemerkt.map((g) => g.kennung)), [gemerkt]);

  /* Eingaben des Widgets landen unter `vorhaben` — `amount` NICHT übernehmen:
     der Betrag ist abgeleitet (Bedarf), sonst gäbe es zwei Wahrheiten. */
  const setzeVorhaben = React.useCallback(
    (neueEingabe) => {
      const { amount, ...rest } = neueEingabe ?? {};

      onAendern({ ...daten, vorhaben: { ...(daten?.vorhaben ?? {}), ...rest } });
    },
    [daten, onAendern]
  );

  function merken(angebot) {
    const eintrag = momentaufnahme(angebot);
    if (gemerkteKennungen.has(eintrag.kennung)) return;
    onAendern({ ...daten, gemerkteAngebote: [...gemerkt, eintrag] });
  }

  function vergessen(kennung) {
    onAendern({ ...daten, gemerkteAngebote: gemerkt.filter((g) => g.kennung !== kennung) });
  }

  // Günstigste Rate der gerechneten Angebote — daran misst sich der Überschuss.
  const guenstigsteRate = React.useMemo(() => {
    const raten = (treffer ?? []).map((a) => Number(a.monthlyPayment)).filter((r) => r > 0);

    return raten.length ? Math.min(...raten) : 0;
  }, [treffer]);
  const deckung = React.useMemo(
    () => rateGedecktAkte(daten, guenstigsteRate),
    [daten, guenstigsteRate]
  );

  return (
    <Box>
      {/* ── Kopfband: Bedarf und Tragfähigkeit auf einen Blick ───────────── */}
      <Paper variant="outlined" sx={{ p: 1.75, mb: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          gap={{ xs: 1.5, md: 4 }}
          divider={
            <Box
              sx={{
                borderLeft: `1px solid ${FARBEN.rahmen}`,
                display: { xs: 'none', md: 'block' }
              }}
            />
          }
        >
          <Box sx={{ minWidth: 200, flex: 1 }}>
            <Typography fontSize={12.5} fontWeight={800} color={FARBEN.gedaempft} mb={0.75}>
              DARLEHENSBEDARF
            </Typography>
            <KennZeile label="Maßnahmenkosten" wert={formatMoney(bedarf.kosten)} />
            <KennZeile
              label="Eigenleistung (anrechenbar)"
              wert={formatMoney(bedarf.eigenleistungAnrechenbar)}
              abzug
            />
            <KennZeile label="Förderzuschuss" wert={formatMoney(bedarf.zuschuss)} abzug />
            <Box sx={{ borderTop: `1px solid ${FARBEN.rahmen}`, mt: 0.75, pt: 0.75 }}>
              <KennZeile label="Bedarf" wert={formatMoney(bedarf.bedarf)} stark />
            </Box>
          </Box>

          <Box sx={{ minWidth: 200, flex: 1 }}>
            <Typography fontSize={12.5} fontWeight={800} color={FARBEN.gedaempft} mb={0.75}>
              HAUSHALT (aus der Selbstauskunft)
            </Typography>
            <KennZeile label="Einnahmen mtl." wert={formatMoney(rechnung.einnahmen)} />
            <KennZeile label="Ausgaben mtl." wert={formatMoney(rechnung.ausgaben)} abzug />
            <Box sx={{ borderTop: `1px solid ${FARBEN.rahmen}`, mt: 0.75, pt: 0.75 }}>
              <KennZeile
                label="Frei verfügbar"
                wert={formatMoney(rechnung.frei)}
                stark
                warnung={rechnung.frei < 0}
              />
            </Box>
          </Box>
        </Stack>

        {deckung ? (
          <Alert
            severity={deckung.traegt ? 'success' : 'warning'}
            sx={{ mt: 1.5, fontSize: '.8rem' }}
          >
            {deckung.traegt
              ? `Der Überschuss trägt die günstigste Rate (${formatMoney(guenstigsteRate)}); es bleiben ${formatMoney(deckung.rest)} monatlich.`
              : `Der Überschuss trägt die günstigste Rate (${formatMoney(guenstigsteRate)}) rechnerisch nicht — es fehlen ${formatMoney(Math.abs(deckung.rest))} monatlich.`}{' '}
            Beratungsgröße ohne Haushaltspauschale — ersetzt keine Kapitaldienstprüfung.
          </Alert>
        ) : (
          <Alert severity="info" sx={{ mt: 1.5, fontSize: '.8rem' }}>
            Sobald Angebote gerechnet sind, wird der Haushaltsüberschuss hier gegen die günstigste
            Rate gehalten.
          </Alert>
        )}
      </Paper>

      {/* ── Gemerkte Angebote ────────────────────────────────────────────── */}
      {gemerkt.length ? (
        <Paper variant="outlined" sx={{ p: 1.75, mb: 2 }}>
          <Typography fontSize={14} fontWeight={700} mb={1}>
            {`Gemerkte Angebote (${gemerkt.length})`}
          </Typography>
          <Stack gap={0.75}>
            {gemerkt.map((g) => (
              <Stack
                key={g.kennung}
                direction="row"
                alignItems="center"
                gap={1.25}
                sx={{ borderBottom: `1px solid ${FARBEN.rahmen}`, pb: 0.75 }}
              >
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography fontSize={14} fontWeight={600} noWrap>
                    {g.provider}
                    {g.product ? ` · ${g.product}` : ''}
                  </Typography>
                  <Typography fontSize={12.5} color={FARBEN.gedaempft}>
                    {`${formatMoney(g.amount)} · ${g.termMonths} Monate · gemerkt am ${new Date(
                      g.gemerktAm
                    ).toLocaleDateString('de-DE')}`}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={`${formatMoney(g.monthlyPayment)} / Monat`}
                  sx={{ height: 22, fontSize: 12.5, fontWeight: 700 }}
                />
                <Typography fontSize={12.5} color={FARBEN.gedaempft} sx={{ whiteSpace: 'nowrap' }}>
                  {`Gesamt ${formatMoney(g.totalCost)}`}
                </Typography>
                <IconButton
                  size="small"
                  aria-label="Angebot aus der Merkliste entfernen"
                  onClick={() => vergessen(g.kennung)}
                >
                  <Icon icon="tabler:trash" width={16} />
                </IconButton>
              </Stack>
            ))}
          </Stack>
          <Typography fontSize={12.5} color={FARBEN.gedaempft} mt={1.25} lineHeight={1.5}>
            Momentaufnahme zum Zeitpunkt des Merkens. Konditionen ändern sich — vor der Einreichung
            bitte neu rechnen.
          </Typography>
        </Paper>
      ) : null}

      {/* ── Die Rechnung selbst: das Kundenwidget ─────────────────────────── */}
      <KundenWidget
        tarife={tarife}
        eingabe={eingabe}
        onEingabe={setzeVorhaben}
        bedarf={bedarf}
        treffer={treffer}
        onPraesentieren={onPraesentieren}
      />

      {/* Merken liegt bewusst UNTER der Ergebnisliste als eigene Leiste: die
          Angebotskarten sind ein geteilter Baustein (auch die fallose Beratung
          und die Kundenpräsentation rendern sie) und bekommen keinen
          fallgebundenen Knopf verpasst. */}
      {(treffer ?? []).length ? (
        <Paper variant="outlined" sx={{ p: 1.5, mt: 2 }}>
          <Typography fontSize={14} fontWeight={700} mb={1}>
            Angebot am Vorgang merken
          </Typography>
          <Stack direction="row" gap={1} flexWrap="wrap">
            {treffer.map((a) => {
              const kennung = angebotsKennung(a);
              const schon = gemerkteKennungen.has(kennung);

              return (
                <Button
                  key={kennung}
                  size="small"
                  variant={schon ? 'contained' : 'outlined'}
                  disabled={schon}
                  onClick={() => merken(a)}
                  startIcon={<Icon icon={schon ? 'tabler:check' : 'tabler:bookmark'} width={15} />}
                  sx={{ textTransform: 'none', fontSize: 13.5 }}
                >
                  {`${a.provider} · ${formatMoney(a.monthlyPayment)}`}
                </Button>
              );
            })}
          </Stack>
        </Paper>
      ) : null}
    </Box>
  );
}
