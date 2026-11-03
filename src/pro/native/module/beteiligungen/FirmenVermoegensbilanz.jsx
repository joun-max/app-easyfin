// ─────────────────────────────────────────────────────────────────────────────
// Aufklappbare Firmen-Vermögensbilanz je Beteiligung (Pro-Akte, Block
// „Firmenbeteiligungen", eingehängt über PositionsListe.zeilenFuss).
//
// Martin 01.10.2026: Aus der Vermögensbilanz der Firma soll sich der
// Firmenwert sichtbar ableiten — Bilanzsumme Aktiva → − Beteiligungsbuchwert
// → + Töchter (Look-through) → = wirksame Aktiva → − Verbindlichkeiten →
// = Firmen-Gesamtwert. Datenquelle ist der gespeicherte EasyBiz-Stand
// (useFirmenwertStand); die Zeilen rechnet firmenbilanzLogik.herleitungAusStand.
// Die Akte ändert sich NUR über „Wert übernehmen" (Klick).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Collapse, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { euroDe, formatDeZahl } from '@/utils/zahlFormat';
import { FARBE } from '../bilanz-vollausbau/bilanzKonstanten';
import {
  abweichungAkteStand,
  anteilProzent,
  herleitungAusStand,
  standHinweise,
  uebernahmeWerte
} from './firmenbilanzLogik';

const AKTE_LINK = (caseId) => `/pro/easybiz?vorgang=${encodeURIComponent(caseId)}`;
const SUCH_LINK = (firma) => `/pro/easybiz?firma=${encodeURIComponent(firma ?? '')}`;

const FELD_LABEL = { gesamtwert: 'Firmen-Gesamtwert', anteilswert: 'Anteilswert' };

const datumDe = (iso) => {
  const d = iso ? new Date(iso) : null;

  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('de-DE') : '';
};

const stichtagDe = (roh) => {
  const t = String(roh ?? '').trim();
  if (!t) return '';

  return /^\d{4}-\d{2}-\d{2}/.test(t) ? datumDe(t) : t;
};

function LinkText({ href, children }) {
  return (
    <Box
      component="a"
      href={href}
      target="_blank"
      rel="noopener"
      sx={{
        color: FARBE.primaer,
        fontSize: 13.5,
        fontWeight: 600,
        textDecoration: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        '&:hover': { textDecoration: 'underline' }
      }}
    >
      {children}
      <Icon icon="tabler:external-link" width={14} />
    </Box>
  );
}

/** Eine Herleitungszeile: Zeichen · Bezeichnung · Betrag. */
function HerleitungsZeile({ z }) {
  const summe = z.typ === 'zwischen' || z.typ === 'ergebnis';
  const ergebnis = z.typ === 'ergebnis';
  const leise = z.grau || z.typ === 'nachrichtlich';
  const farbe = leise
    ? 'var(--ef-text-sehr-leise)'
    : ergebnis
      ? FARBE.primaerDunkel
      : 'var(--ef-text, #1F2937)';

  return (
    <Box
      display="grid"
      gridTemplateColumns="18px minmax(0, 1fr) auto"
      columnGap={1}
      alignItems="baseline"
      py={summe ? '7px' : '4px'}
      pl={z.typ === 'tochter' ? 1.5 : 0}
      borderTop={summe ? '1px solid var(--ef-rahmen)' : 'none'}
      mt={summe ? '4px' : 0}
    >
      <Typography fontSize={14} fontWeight={700} color={farbe} textAlign="center">
        {z.zeichen}
      </Typography>
      <Box minWidth={0}>
        <Typography
          fontSize={ergebnis ? 15 : 14}
          fontWeight={summe ? 700 : 500}
          color={farbe}
          component="div"
        >
          {z.label}
          {z.typ === 'tochter' && z.caseId ? (
            <Box component="span" ml={1}>
              <LinkText href={AKTE_LINK(z.caseId)}>Akte</LinkText>
            </Box>
          ) : null}
        </Typography>
        {z.typ === 'tochter' ? (
          <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)">
            {z.grau
              ? `${formatDeZahl(z.anteil, 2)} % · ${z.grund}`
              : `Firmenwert ${euroDe(z.firmenwert)} × ${formatDeZahl(z.anteil, 2)} % = Beitrag`}
          </Typography>
        ) : null}
      </Box>
      <Typography
        fontSize={ergebnis ? 15 : 14}
        fontWeight={summe ? 800 : 600}
        color={farbe}
        textAlign="right"
        whiteSpace="nowrap"
        sx={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {z.grau && z.typ === 'tochter' ? '–' : euroDe(z.betrag)}
      </Typography>
    </Box>
  );
}

function HinweisZeile({ h }) {
  const ernst = h.stufe === 'vorlaeufig' || h.stufe === 'warnung';

  return (
    <Stack direction="row" gap={0.75} alignItems="flex-start" mt={0.5}>
      <Icon
        icon={ernst ? 'tabler:alert-triangle' : 'tabler:info-circle'}
        width={16}
        color={ernst ? 'var(--ef-ton-text-gelb)' : 'var(--ef-text-sehr-leise)'}
        style={{ flexShrink: 0, marginTop: 2 }}
      />
      <Typography fontSize={13.5} color={ernst ? 'var(--ef-ton-text-gelb)' : 'text.secondary'}>
        {h.text}
      </Typography>
    </Stack>
  );
}

function AbschnittTitel({ children }) {
  return (
    <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)" mb={0.75}>
      {children}
    </Typography>
  );
}

/** Kurzstatus rechts im Kopf (auch eingeklappt sichtbar). */
function KopfStatus({ info, herleitung, abweichung }) {
  const v = info?.verknuepfung?.status;
  if (!info?.caseId) {
    const textJeStatus = {
      sucht: 'EasyBiz-Vorgang wird gesucht …',
      mehrdeutig: 'mehrere Treffer in EasyBiz',
      keiner: 'nicht mit EasyBiz verknüpft',
      ohneSchluessel: 'nicht mit EasyBiz verknüpft',
      fehler: 'EasyBiz nicht erreichbar'
    };

    return (
      <Typography fontSize={13.5} color="var(--ef-text-sehr-leise)">
        {textJeStatus[v] ?? 'nicht mit EasyBiz verknüpft'}
      </Typography>
    );
  }
  if (info.laedt) {
    return (
      <Typography fontSize={13.5} color="var(--ef-text-sehr-leise)">
        EasyBiz-Stand wird geladen …
      </Typography>
    );
  }
  if (herleitung.gesamt === null) {
    return (
      <Typography fontSize={13.5} color="var(--ef-text-sehr-leise)">
        noch kein Firmenwert in EasyBiz
      </Typography>
    );
  }

  return (
    <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" justifyContent="flex-end">
      {info.stand?.vollstaendig === false ? (
        <Typography fontSize={12.5} fontWeight={600} color="var(--ef-ton-text-gelb)">
          vorläufig
        </Typography>
      ) : null}
      {abweichung.abweichend ? (
        <Typography
          fontSize={12.5}
          fontWeight={700}
          color="var(--ef-ton-text-gelb)"
          sx={{
            px: 0.75,
            borderRadius: '4px',
            border: '1px solid var(--ef-ton-rand-gelb, #E5C07B)'
          }}
        >
          weicht von der Akte ab
        </Typography>
      ) : null}
      <Typography fontSize={14} color="text.secondary">
        Firmenwert lt. EasyBiz
      </Typography>
      <Typography
        fontSize={15}
        fontWeight={800}
        color="var(--ef-tinte)"
        sx={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {euroDe(herleitung.gesamt)}
      </Typography>
    </Stack>
  );
}

/** Kein Vorgang verknüpft: Suchstand, Mehrdeutigkeit, Link „in EasyBiz bewerten". */
function OhneVerknuepfung({ position, index, info, onVerknuepfen, nurLesen }) {
  const v = info?.verknuepfung ?? {};
  const meldung = {
    sucht: 'Der passende EasyBiz-Vorgang wird über HR-Nummer und Firmenname gesucht.',
    keiner:
      'Kein EasyBiz-Vorgang mit dieser HR-Nummer bzw. diesem Firmennamen gefunden. Lege die Firma in EasyBiz an und bewerte sie — die Verknüpfung erfolgt danach automatisch.',
    ohneSchluessel: 'Für die Suche fehlen Firmenname bzw. HR-Nummer.',
    mehrdeutig:
      'Mehrere EasyBiz-Vorgänge passen zu dieser Firma — es wird nichts automatisch verknüpft. Bitte den richtigen Vorgang wählen.',
    fehler: `EasyBiz-Suche fehlgeschlagen (${v.fehler || 'unbekannter Fehler'}).`
  }[v.status];

  return (
    <Box>
      <Typography fontSize={14} color="text.secondary" mb={1}>
        {meldung ?? 'Diese Beteiligung ist noch nicht mit einem EasyBiz-Vorgang verknüpft.'}
      </Typography>
      {v.status === 'mehrdeutig'
        ? (v.treffer ?? []).map((t) => (
            <Stack key={t.caseId} direction="row" alignItems="center" gap={1.5} mb={0.75}>
              <Typography fontSize={14} fontWeight={600}>
                {t.name || 'ohne Namen'}
              </Typography>
              <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)">
                {[t.vorgangsnummer ? `Vorgang ${t.vorgangsnummer}` : '', t.hrNr]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
              <LinkText href={AKTE_LINK(t.caseId)}>ansehen</LinkText>
              {!nurLesen ? (
                <Button
                  size="small"
                  variant="text"
                  onClick={() => onVerknuepfen?.(position, index, t.caseId)}
                  sx={{ textTransform: 'none', fontSize: 13.5, py: 0, minWidth: 0 }}
                >
                  verknüpfen
                </Button>
              ) : null}
            </Stack>
          ))
        : null}
      <LinkText href={SUCH_LINK(position?.firma)}>in EasyBiz bewerten</LinkText>
    </Box>
  );
}

export default function FirmenVermoegensbilanz({
  position,
  index,
  info,
  fahrzeuge,
  onUebernehmen,
  onNeuLaden,
  onVerknuepfen,
  nurLesen = false
}) {
  const [offen, setOffen] = React.useState(false);
  const stand = info?.stand ?? null;
  const herleitung = React.useMemo(() => herleitungAusStand(stand), [stand]);
  const abweichung = React.useMemo(() => abweichungAkteStand(position, stand), [position, stand]);
  const hinweise = React.useMemo(() => standHinweise(stand), [stand]);
  const werte = uebernahmeWerte(position, stand);
  const anteil = anteilProzent(position?.anteil);
  const betriebsFz = fahrzeuge ?? { liste: [], summe: 0 };

  if (!String(position?.firma ?? '').trim()) return null;

  return (
    <Box
      mt={1.5}
      border="1px solid var(--ef-rahmen)"
      borderRadius="6px"
      bgcolor="var(--ef-karte)"
      overflow="hidden"
    >
      <Stack
        component="button"
        type="button"
        direction="row"
        alignItems="center"
        gap={1}
        flexWrap="wrap"
        onClick={() => setOffen((o) => !o)}
        aria-expanded={offen}
        sx={{
          width: '100%',
          px: 1.5,
          py: 1,
          border: 0,
          bgcolor: 'var(--ef-flaeche)',
          cursor: 'pointer',
          textAlign: 'left',
          font: 'inherit',
          color: 'inherit'
        }}
      >
        <Icon
          icon="tabler:chevron-right"
          width={18}
          color={FARBE.primaer}
          style={{ transform: offen ? 'rotate(90deg)' : 'none', transition: 'transform .15s' }}
        />
        <Icon icon="tabler:scale" width={18} color={FARBE.primaer} />
        <Typography fontSize={14} fontWeight={600} color={FARBE.primaer}>
          {offen ? 'Vermögensbilanz ausblenden' : 'Vermögensbilanz anzeigen'}
        </Typography>
        <Box ml="auto">
          <KopfStatus info={info} herleitung={herleitung} abweichung={abweichung} />
        </Box>
      </Stack>

      <Collapse in={offen} unmountOnExit>
        <Box p="14px 16px">
          {!info?.caseId ? (
            <OhneVerknuepfung
              position={position}
              index={index}
              info={info}
              onVerknuepfen={onVerknuepfen}
              nurLesen={nurLesen}
            />
          ) : info.laedt ? (
            <Typography fontSize={14} color="text.secondary">
              EasyBiz-Stand wird geladen …
            </Typography>
          ) : info.fehler ? (
            <Stack gap={1}>
              <Typography fontSize={14} color="var(--ef-ton-text-rot)">
                EasyBiz-Stand konnte nicht geladen werden ({info.fehler}).
              </Typography>
              <Stack direction="row" gap={2}>
                <LinkText href={AKTE_LINK(info.caseId)}>EasyBiz-Akte öffnen</LinkText>
                <Button
                  size="small"
                  variant="text"
                  onClick={() => onNeuLaden?.(info.caseId)}
                  sx={{ textTransform: 'none', fontSize: 13.5, py: 0, minWidth: 0 }}
                >
                  erneut laden
                </Button>
              </Stack>
            </Stack>
          ) : (
            <>
              {/* Kopfzeile: Methode, Stichtag, Berechnung, Akte */}
              <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" mb={1.25}>
                <Typography fontSize={12.5} color="text.secondary">
                  {[
                    herleitung.methode ? `Methode: ${herleitung.methode}` : '',
                    stand?.stichtag ? `Stichtag ${stichtagDe(stand.stichtag)}` : '',
                    stand?.berechnetAm ? `berechnet am ${datumDe(stand.berechnetAm)}` : '',
                    info.vorgangsnummer ? `Vorgang ${info.vorgangsnummer}` : ''
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'EasyBiz-Vorgang verknüpft'}
                </Typography>
                <Box ml="auto" />
                <LinkText href={AKTE_LINK(info.caseId)}>
                  {herleitung.gesamt === null ? 'in EasyBiz bewerten' : 'EasyBiz-Akte öffnen'}
                </LinkText>
                <Button
                  size="small"
                  variant="text"
                  onClick={() => onNeuLaden?.(info.caseId)}
                  startIcon={<Icon icon="tabler:refresh" width={14} />}
                  sx={{ textTransform: 'none', fontSize: 13.5, py: 0, minWidth: 0 }}
                >
                  neu laden
                </Button>
              </Stack>

              {herleitung.art === 'ohne' ? (
                <Typography fontSize={14} color="text.secondary" mb={1}>
                  Für diesen Vorgang ist noch kein Firmenwert gespeichert — die Bewertung in
                  EasyBiz abschließen und speichern.
                </Typography>
              ) : (
                <Box mb={1.5}>
                  <AbschnittTitel>Herleitung des Firmenwerts</AbschnittTitel>
                  {herleitung.zeilen.map((z) => (
                    <HerleitungsZeile key={z.key} z={z} />
                  ))}
                  {herleitung.negativBegrenzt ? (
                    <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" mt={0.5}>
                      Die Verbindlichkeiten übersteigen die wirksamen Aktiva — der Substanzwert
                      ist auf 0 begrenzt.
                    </Typography>
                  ) : null}
                  {!herleitung.stimmig ? (
                    <HinweisZeile
                      h={{
                        stufe: 'warnung',
                        text: 'Die Herleitung trifft den gespeicherten Firmenwert nicht — den Vorgang in EasyBiz neu speichern.'
                      }}
                    />
                  ) : null}
                </Box>
              )}

              {betriebsFz.liste.length ? (
                <Box mb={1.5}>
                  <AbschnittTitel>Betriebsvermögen (nachrichtlich)</AbschnittTitel>
                  {betriebsFz.liste.map((f) => (
                    <Box
                      key={f.id}
                      display="grid"
                      gridTemplateColumns="18px minmax(0, 1fr) auto"
                      columnGap={1}
                      py="4px"
                    >
                      <Icon icon="tabler:car" width={16} color="var(--ef-text-sehr-leise)" />
                      <Box minWidth={0}>
                        <Typography fontSize={14} color="text.secondary">
                          {f.bezeichnung}
                          {f.kennzeichen && f.kennzeichen !== f.bezeichnung
                            ? ` · ${f.kennzeichen}`
                            : ''}
                        </Typography>
                        <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)">
                          im Substanzwert enthalten — zählt nicht zusätzlich
                        </Typography>
                      </Box>
                      <Typography
                        fontSize={14}
                        color="text.secondary"
                        whiteSpace="nowrap"
                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {euroDe(f.marktwert)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : null}

              {hinweise.length ? (
                <Box mb={1.5}>
                  <AbschnittTitel>
                    {stand?.vollstaendig === false ? 'Vorläufig — offene Punkte' : 'Hinweise'}
                  </AbschnittTitel>
                  {hinweise.map((h) => (
                    <HinweisZeile key={`${h.code}-${h.text}`} h={h} />
                  ))}
                </Box>
              ) : null}

              {werte ? (
                <Box
                  p="10px 12px"
                  borderRadius="6px"
                  border="1px solid"
                  borderColor={
                    abweichung.abweichend ? 'var(--ef-ton-rand-gelb, #E5C07B)' : 'var(--ef-rahmen)'
                  }
                  bgcolor={abweichung.abweichend ? 'var(--ef-ton-gelb, #fffbeb)' : 'var(--ef-flaeche)'}
                >
                  <AbschnittTitel>Abgleich mit der Akte</AbschnittTitel>
                  {abweichung.felder.map((f) => (
                    <Stack
                      key={f.feld}
                      direction="row"
                      alignItems="baseline"
                      gap={1.5}
                      flexWrap="wrap"
                      mb={0.5}
                    >
                      <Typography fontSize={14} minWidth={150}>
                        {FELD_LABEL[f.feld] ?? f.feld}
                      </Typography>
                      <Typography fontSize={14} color="text.secondary">
                        Akte {f.akte === null ? '–' : euroDe(f.akte)}
                      </Typography>
                      <Typography fontSize={14} color="text.secondary">
                        EasyBiz {euroDe(f.easybiz)}
                      </Typography>
                      <Typography
                        fontSize={14}
                        fontWeight={700}
                        color={f.abweichend ? 'var(--ef-ton-text-gelb)' : 'var(--ef-ton-text-gruen)'}
                      >
                        {f.abweichend
                          ? f.differenz === null
                            ? 'in der Akte leer'
                            : `Differenz ${f.differenz > 0 ? '+' : ''}${euroDe(f.differenz)}`
                          : 'stimmt'}
                      </Typography>
                    </Stack>
                  ))}
                  {position?.gehaltenUeber ? (
                    <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" mt={0.5}>
                      Mittelbar gehalten — der Anteilswert bleibt unberührt, der Wert steckt in der
                      Mutterfirma.
                    </Typography>
                  ) : anteil === null ? (
                    <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" mt={0.5}>
                      Ohne erfassten Anteil wird nur der Firmen-Gesamtwert übernommen.
                    </Typography>
                  ) : null}
                  {!nurLesen ? (
                    <Stack direction="row" alignItems="center" gap={1.5} mt={1} flexWrap="wrap">
                      <Button
                        size="small"
                        variant="contained"
                        disabled={!abweichung.abweichend}
                        onClick={() => onUebernehmen?.(position, index, werte)}
                        sx={{ textTransform: 'none', fontSize: 13.5, boxShadow: 'none' }}
                      >
                        Wert übernehmen
                      </Button>
                      <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)">
                        {abweichung.abweichend
                          ? `Setzt ${Object.keys(werte)
                              .map((k) => FELD_LABEL[k] ?? k)
                              .join(' und ')} der Akte auf den EasyBiz-Stand.`
                          : 'Akte und EasyBiz-Stand stimmen überein.'}
                      </Typography>
                    </Stack>
                  ) : null}
                </Box>
              ) : null}
            </>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}
