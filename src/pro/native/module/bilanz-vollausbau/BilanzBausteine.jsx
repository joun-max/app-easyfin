// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Wiederverwendete Darstellungs-Bausteine
// (Kachel, Zeile, Balken, Info-Tip, Erfassungs-Aufklapper). Farben #0177b3 /
// #016192; Balkenverläufe wie im Original (grün/rot bzw. blau/rot).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
// Zentrale Zahl-/Euroformatierung der Suite (src/utils/zahlFormat.js) — keine
// zweite Formatierlogik im Modul.
import { euroDe } from '@/utils/zahlFormat';
// InfoTip lebt seit dem Infobutton-Sweep (03.08.) EINMAL in src/pro/nativ/
// InfoTip.jsx — auch die kfz-, pruefungen- und einkommen-Module brauchen ihn.
// Hier nur noch re-exportiert: alle bisherigen Importe
// (`import { InfoTip } from './BilanzBausteine'`) bleiben unverändert gültig.
import { InfoTip } from '../../InfoTip';
import { FARBE } from './bilanzKonstanten';

const MONO = 'inherit';

export { InfoTip };

export function Kachel({ label, wert, farbe, hinweis, aktion }) {
  return (
    <Box
      flex={1}
      minWidth={165}
      bgcolor="var(--ef-karte)"
      border={1}
      borderColor="divider"
      borderRadius="10px"
      p="14px 16px"
    >
      <Stack direction="row" alignItems="center">
        <Typography fontSize={13.5} fontWeight={700} letterSpacing=".05em" color="text.secondary">
          {label}
          <InfoTip text={hinweis} />
        </Typography>
        {aktion ? <Box ml="auto">{aktion}</Box> : null}
      </Stack>
      <Typography fontSize={22} fontWeight={800} fontFamily={MONO} color={farbe ?? 'text.primary'}>
        {wert}
      </Typography>
    </Box>
  );
}

/**
 * KPI-Kachel der Kopfzeile (Original Z. 4211–4227): kleines Versal-Label mit
 * Emoji, darunter der Wert in Monospace. Vier Stück nebeneinander im Raster mit
 * durchgehender Trennlinie.
 */
export function KpiKachel({ label, wert, farbe, hinweis, icon }) {
  return (
    <Box p="13px 18px" sx={{ borderLeft: '1px solid', borderColor: 'divider' }}>
      <Typography
        component="div"
        fontSize={13.5}
        fontWeight={700}
        letterSpacing=".08em"
        color="var(--ef-text-sehr-leise)"
        mb="4px"
        display="flex"
        alignItems="center"
        gap={0.5}
      >
        {icon ? <Icon icon={icon} width={13} color={FARBE.primaer} /> : null}
        {label}
        <InfoTip text={hinweis} />
      </Typography>
      <Typography
        fontSize={18}
        fontWeight={700}
        fontFamily={MONO}
        letterSpacing="-.01em"
        color={farbe ?? '#1F2937'}
      >
        {wert}
      </Typography>
    </Box>
  );
}

/**
 * Ergebnis-Kachel der zweiten Kopfzeile (Original Z. 4230–4265): Label links,
 * großer Wert rechts, darunter Balken und die Fußzeile
 * „Vermögen − Verbindlichkeiten / EK-Quote n %" bzw.
 * „Einnahmen − Ausgaben / Sparquote n %".
 */
export function ErgebnisKachel({
  label,
  hinweis,
  wert,
  farbe,
  breite,
  positiv,
  variante,
  fussLinks,
  fussRechts,
  hintergrund
}) {
  const verlauf =
    variante === 'cashflow'
      ? positiv
        ? FARBE.blau
        : FARBE.rot
      : positiv
        ? FARBE.gruen
        : FARBE.rot;
  return (
    <Box p="13px 18px" sx={{ background: hintergrund }}>
      <Stack direction="row" alignItems="baseline" justifyContent="space-between" gap={1} mb={1}>
        <Typography
          fontSize={13.5}
          fontWeight={800}
          letterSpacing=".06em"
          color="var(--ef-text-leise)"
        >
          {label}
          <InfoTip text={hinweis} />
        </Typography>
        <Typography
          fontSize={21}
          fontWeight={800}
          fontFamily={MONO}
          letterSpacing="-.01em"
          color={farbe}
        >
          {wert}
        </Typography>
      </Stack>
      <Box height={9} borderRadius="5px" bgcolor="var(--ef-flaeche-stark)" overflow="hidden">
        <Box
          height="100%"
          width={`${breite}%`}
          borderRadius="5px"
          sx={{ background: verlauf, transition: 'width .5s' }}
        />
      </Box>
      <Stack direction="row" justifyContent="space-between" mt="5px" gap={1}>
        <Typography fontSize={13.5} color="var(--ef-text-leise)">
          {fussLinks}
        </Typography>
        <Typography fontSize={13.5} fontWeight={700} color={farbe}>
          {fussRechts}
        </Typography>
      </Stack>
    </Box>
  );
}

/**
 * Spaltenkopf „Aktiva / Passiva" (Original Z. 4267–4277 und 4374–4382):
 * Titel, erklärende Unterzeile, rechts die Summe in Monospace.
 */
/**
 * Einheitliches Spaltenraster der Aktiv-/Passivspalte (Martin 30.09.2026: „die
 * werte hier nochmal einheitlicher Untereinander in einer einheitlichen
 * Spalte"): Bezeichnung | Betrag (feste Breite, rechtsbündig) | Aktionen (feste
 * Breite). Kopf, Zeilen und Summe nutzen dasselbe Raster — die Beträge stehen
 * damit exakt untereinander, egal ob eine Zeile „+", PSD2 oder nichts hat.
 */
const BILANZ_RASTER = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 170px 100px',
  columnGap: '10px',
  alignItems: 'center'
};

export function SpaltenKopf({ titel, unterzeile, summe }) {
  return (
    <Box
      sx={{ ...BILANZ_RASTER, alignItems: 'end' }}
      mb="14px"
      pb="8px"
      minHeight={42}
      borderBottom={1}
      borderColor="divider"
    >
      <Box minWidth={0}>
        <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)" letterSpacing=".01em">
          {titel}
        </Typography>
        <Typography fontSize={14} color="var(--ef-text-sehr-leise)" mt="1px" noWrap>
          {unterzeile}
        </Typography>
      </Box>
      <Typography
        fontSize={16}
        fontWeight={700}
        fontFamily={MONO}
        color="var(--ef-tinte)"
        whiteSpace="nowrap"
        textAlign="right"
      >
        {summe}
      </Typography>
      <Box />
    </Box>
  );
}

/**
 * Bilanzzeile der Aktiv-/Passivspalte (Original .b-row/.b-row-hdr):
 * Label mit Info-Icon, Betrag in der festen Betragsspalte, danach die
 * Aktionsknöpfe („+", PSD2 …) in der festen Aktionsspalte. Ohne `wert` nutzen
 * die Aktionen Betrags- und Aktionsspalte gemeinsam (z. B. „+ Buch + Brief …").
 */
export function BilanzZeile({ label, hinweis, wert, betrag, farbe, aktionen, unterzeile }) {
  const aktiv = betrag === undefined ? true : Number(betrag) > 0;
  const mitWert = wert !== undefined;
  return (
    <Box mb="9px">
      <Box sx={BILANZ_RASTER}>
        <Typography
          fontSize={14}
          fontWeight={600}
          color={aktiv ? '#374151' : '#9CA3AF'}
          minWidth={0}
        >
          {label}
          <InfoTip text={hinweis} />
        </Typography>
        {mitWert ? (
          <Typography
            fontSize={15}
            fontWeight={700}
            fontFamily={MONO}
            color="var(--ef-text, #1F2937)"
            textAlign="right"
            whiteSpace="nowrap"
          >
            {wert}
          </Typography>
        ) : null}
        <Box
          sx={mitWert ? {} : { gridColumn: '2 / 4', justifySelf: 'end' }}
          display="flex"
          alignItems="center"
          minWidth={0}
        >
          {aktionen}
        </Box>
      </Box>
      {unterzeile ? (
        <Typography fontSize={14} color="var(--ef-text-sehr-leise)" mt="2px">
          {unterzeile}
        </Typography>
      ) : null}
    </Box>
  );
}

export function Zeile({ label, wert, betrag, farbe, hinweis, quelle, warnung, rechts }) {
  const aktiv = betrag === undefined ? true : Number(betrag) > 0;
  return (
    <Box
      p="6px 10px"
      mb="4px"
      borderRadius="5px"
      bgcolor={aktiv ? 'var(--ef-feld, #FFFFFF)' : 'var(--ef-flaeche-leise, #F9FAFB)'}
      border={`1px solid ${warnung ? 'var(--ef-ton-rand-gelb, #E5C07B)' : 'var(--ef-rand, #E5E7EB)'}`}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Box minWidth={0}>
          <Typography
            fontSize={14}
            fontWeight={600}
            color={aktiv ? 'var(--ef-text, #1F2937)' : 'var(--ef-text-leise, #9CA3AF)'}
          >
            {label}
            <InfoTip text={hinweis} />
          </Typography>
          {quelle ? (
            <Typography fontSize={14} color="var(--ef-text-sehr-leise)">
              {quelle}
            </Typography>
          ) : null}
        </Box>
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography
            fontSize={15}
            fontWeight={700}
            fontFamily={MONO}
            color="var(--ef-text, #1F2937)"
          >
            {wert}
          </Typography>
          {rechts}
        </Stack>
      </Stack>
      {warnung ? (
        <Typography fontSize={14} fontWeight={600} color="var(--ef-ton-text-gelb)" mt="3px">
          {warnung}
        </Typography>
      ) : null}
    </Box>
  );
}

/**
 * Summe als Ergebnis (Martin 30.09.2026: „Die summen unten Präsenter als
 * Ergebnis präsentieren"): eigene Ergebnisleiste mit Primärblau-Oberkante,
 * 15/18 px statt 13 px Fließtext. `raster` legt den Betrag in die Betragsspalte
 * der Aktiv-/Passivspalte (BILANZ_RASTER), sonst rechtsbündig.
 */
export function SummenZeile({ label, wert, farbe, raster = false }) {
  return (
    <Box
      mt={1.5}
      px="14px"
      py="12px"
      borderRadius="6px"
      bgcolor="var(--ef-ton-blau, #eff6ff)"
      borderTop={`3px solid ${FARBE.primaer}`}
      sx={
        raster
          ? { ...BILANZ_RASTER, alignItems: 'center' }
          : { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }
      }
    >
      <Typography fontSize={15} fontWeight={800} color={FARBE.primaerDunkel}>
        {label}
      </Typography>
      <Typography
        fontSize={18}
        fontWeight={800}
        fontFamily={MONO}
        color={farbe ?? FARBE.primaerDunkel}
        textAlign="right"
        whiteSpace="nowrap"
      >
        {wert}
      </Typography>
      {raster ? <Box /> : null}
    </Box>
  );
}

/** Fortschrittsbalken mit Verlauf; breite = 0–100 (bereits geklemmt). */
export function QuotenBalken({ breite, positiv, variante, beschriftung, farbe }) {
  const verlauf =
    variante === 'cashflow'
      ? positiv
        ? FARBE.blau
        : FARBE.rot
      : positiv
        ? FARBE.gruen
        : FARBE.rot;
  return (
    <Box mt={1}>
      <Box height={8} borderRadius="4px" bgcolor="var(--ef-flaeche-stark)" overflow="hidden">
        <Box
          height="100%"
          width={`${breite}%`}
          sx={{ background: verlauf, transition: 'width .3s' }}
        />
      </Box>
      <Typography fontSize={14} fontWeight={700} mt="4px" color={farbe}>
        {beschriftung}
      </Typography>
    </Box>
  );
}

export function SpaltenKarte({ titel, farbe, kopfRechts, children }) {
  return (
    <Box
      bgcolor="var(--ef-karte)"
      border={1}
      borderColor="divider"
      borderRadius="10px"
      p="14px 16px"
      height="100%"
    >
      <Stack direction="row" alignItems="center" mb={1}>
        <Typography
          fontSize={13.5}
          fontWeight={800}
          letterSpacing=".05em"
          color={farbe ?? 'text.secondary'}
        >
          {titel}
        </Typography>
        {kopfRechts ? <Box ml="auto">{kopfRechts}</Box> : null}
      </Stack>
      {children}
    </Box>
  );
}

/**
 * Sektion im EasyFin-Design (Martin 02.10.2026: „das darüber gefällt mir
 * grafisch nicht" — Grundschulden, Verknüpfungsprüfung, Zusatzsicherheiten):
 * weiße Karte mit feinem Rahmen, Kopf mit Icon-Kachel, Titel, Zähler,
 * Kurzinfo (ℹ statt Fließtext) und Aktionen rechts. Gleiche Formensprache wie
 * SeitenKarte (Fallakte) und die Zonen von „Analyse & Berechnung".
 */
export function SektionKarte({
  icon,
  titel,
  anzahl,
  info,
  unterzeile,
  rechts,
  aktionen,
  children,
  mt = 3
}) {
  return (
    <Box
      mt={mt}
      bgcolor="var(--ef-karte)"
      border="1px solid var(--ef-rahmen)"
      borderRadius="12px"
      overflow="hidden"
    >
      <Stack
        direction="row"
        alignItems="center"
        gap={1.25}
        flexWrap="wrap"
        px={{ xs: 1.5, md: 2 }}
        py={1.5}
        borderBottom={children ? '1px solid var(--ef-rahmen)' : 'none'}
      >
        {icon ? (
          <Box
            sx={{
              width: 32,
              height: 32,
              flexShrink: 0,
              borderRadius: '8px',
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'var(--ef-ton-blau)',
              color: FARBE.primaer
            }}
          >
            <Icon icon={icon} width={18} />
          </Box>
        ) : null}
        <Box minWidth={0}>
          <Stack direction="row" alignItems="center" gap={1}>
            <Typography fontSize={16} fontWeight={700} color="var(--ef-tinte)">
              {titel}
            </Typography>
            {anzahl != null ? (
              <Box
                component="span"
                sx={{
                  px: '8px',
                  height: 22,
                  borderRadius: '999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                  bgcolor: 'var(--ef-flaeche-stark)',
                  color: 'var(--ef-text-leise)'
                }}
              >
                {anzahl}
              </Box>
            ) : null}
            {info ? <InfoTip text={info} /> : null}
          </Stack>
          {unterzeile ? (
            <Typography fontSize={13.5} color="var(--ef-text-leise)" mt="2px">
              {unterzeile}
            </Typography>
          ) : null}
        </Box>
        {rechts ? <Box>{rechts}</Box> : null}
        {aktionen ? (
          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" ml="auto">
            {aktionen}
          </Stack>
        ) : null}
      </Stack>
      {children ? <Box p={{ xs: 1.5, md: 2 }}>{children}</Box> : null}
    </Box>
  );
}

/** Leerer Zustand einer Sektion: Icon + Satz, gestrichelt umrandet. */
export function LeerZustand({ icon = 'tabler:inbox', children }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1.25}
      p="14px 16px"
      borderRadius="10px"
      border="1px dashed var(--ef-rahmen-stark)"
      bgcolor="var(--ef-flaeche)"
    >
      <Icon icon={icon} width={20} color="var(--ef-text-leise)" style={{ flexShrink: 0 }} />
      <Typography fontSize={14} color="var(--ef-text-leise)">
        {children}
      </Typography>
    </Stack>
  );
}

/** Ruhige Statuszeile (z. B. „keine Konflikte") mit Ampelpunkt. */
export function StatusZeile({ ton = 'ok', children }) {
  const farbe = {
    ok: 'var(--ef-ton-text-gruen)',
    warn: 'var(--ef-ton-text-gelb)',
    kritisch: 'var(--ef-ton-text-rot)'
  }[ton];
  const icon = {
    ok: 'tabler:circle-check',
    warn: 'tabler:alert-triangle',
    kritisch: 'tabler:alert-octagon'
  }[ton];

  return (
    <Stack direction="row" alignItems="center" gap={1}>
      <Icon icon={icon} width={18} color={farbe} style={{ flexShrink: 0 }} />
      <Typography fontSize={14} fontWeight={600} color={farbe}>
        {children}
      </Typography>
    </Stack>
  );
}

/**
 * Abgesetzter Abschnitt unterhalb der Grundschulden (Martin 01.10.2026:
 * „irritierend … weiter heruntersetzen oder abgrenzen … kein Violett, keine
 * verspielten Logos"): Trennlinie mit Luft nach oben, einfarbiges tabler-Icon
 * in Primärblau, Titel, Unterzeile; `rechts` z. B. für eine Summe.
 */
export function AbschnittKopf({ icon, titel, unterzeile, rechts }) {
  return (
    <Box mt="40px" pt="24px" borderTop={1} borderColor="divider" mb="16px">
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        {icon ? (
          <Icon icon={icon} width={20} color={FARBE.primaer} style={{ flexShrink: 0 }} />
        ) : null}
        <Typography fontSize={16} fontWeight={700} color="var(--ef-tinte)">
          {titel}
        </Typography>
        {rechts ? <Box ml="auto">{rechts}</Box> : null}
      </Stack>
      {unterzeile ? (
        <Typography fontSize={13.5} color="text.secondary" mt={0.5}>
          {unterzeile}
        </Typography>
      ) : null}
    </Box>
  );
}

/**
 * Erfassungs-Aufklapper. `icon` erwartet einen tabler-Namen und wird einfarbig
 * in #0177b3 gesetzt (Martins Vorgabe 30.07.: „die icons in der bilanz sollen
 * einfarbig sein wie im rest des UI" — keine bunten Emojis mehr).
 */
//
// Klassisches EasyFin-Design (Martin 30.09.2026: „bitte das Design hier im
// klassischen easyfin design machen, so ists viel zu klein"): Kopf wie
// KlappAbschnitt.jsx — Primärblau, weiße Schrift, Pfeil LINKS, 20er-Icon.
// Bewusst weiter <details>/<summary>: kein Zustand, Tastatur und Suche im
// Browser funktionieren, `offen` bleibt der Startzustand.
export function Erfassung({ titel, icon, children, offen, id, zusatz }) {
  return (
    <Box
      component="details"
      id={id}
      open={offen || undefined}
      mb={2}
      sx={{
        borderRadius: '6px',
        overflow: 'hidden',
        backgroundColor: 'var(--ef-karte)',
        boxShadow: '0 2px 6px rgba(47, 43, 61, 0.10)',
        '&[open] > summary .erfassung-pfeil': { transform: 'rotate(90deg)' }
      }}
    >
      <Box
        component="summary"
        sx={{
          listStyle: 'none',
          '&::-webkit-details-marker': { display: 'none' },
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2.5,
          py: 1.5,
          cursor: 'pointer',
          userSelect: 'none',
          backgroundColor: 'primary.main',
          color: '#fff',
          fontSize: 15,
          fontWeight: 600,
          // Chips/Zusätze im Kopf lesbar auf Blau halten.
          '& .MuiChip-root': { backgroundColor: '#fff' }
        }}
      >
        <Icon
          className="erfassung-pfeil"
          icon="tabler:chevron-right"
          width={18}
          style={{ flexShrink: 0, transition: 'transform .15s' }}
        />
        {icon ? <Icon icon={icon} width={20} style={{ flexShrink: 0 }} /> : null}
        <Box component="span" display="inline-flex" alignItems="center" gap={1} flexWrap="wrap">
          {titel}
          {zusatz}
        </Box>
      </Box>
      <Box p={2.5}>{children}</Box>
    </Box>
  );
}

/**
 * Herkunfts-Chip einer Bilanzposition: „Klassik" = aus der klassischen
 * Erfassung (households.0.financialSituation.*), „Pro" = in der Pro-Analyse
 * erfasst, „Klassik + Pro" = in beiden Welten erfasst und zusammengeführt.
 */
export function HerkunftChip({ herkunft, auchKlassik, titel }) {
  const klassik = herkunft === 'klassik';
  const beides = !klassik && !!auchKlassik;
  const label = beides ? 'Klassik + Pro' : klassik ? 'Klassik' : 'Pro';
  const stil = klassik
    ? { bg: '#F0F9FF', fg: FARBE.primaerDunkel, br: FARBE.primaer }
    : beides
      ? { bg: '#f0fdf4', fg: 'var(--ef-ton-text-gruen)', br: '#86efac' }
      : { bg: '#F3F4F6', fg: '#4B5563', br: '#D1D5DB' };

  return (
    <Tooltip
      title={
        titel ??
        (klassik
          ? 'Position aus der klassischen Erfassung — dort auch zu bearbeiten.'
          : beides
            ? 'In Klassik und Pro erfasst — als eine Position zusammengeführt.'
            : 'In der Pro-Analyse erfasst.')
      }
    >
      <Box
        component="span"
        px={0.6}
        py={0.1}
        borderRadius="4px"
        bgcolor={stil.bg}
        color={stil.fg}
        border={`1px solid ${stil.br}`}
        fontSize={14}
        fontWeight={700}
        whiteSpace="nowrap"
      >
        {label}
      </Box>
    </Tooltip>
  );
}

export function HinweisBox({ farbe = 'info', titel, children }) {
  const stil = {
    info: { bg: '#eff6ff', border: '#bfdbfe', text: 'var(--ef-ton-text-blau)' },
    warn: { bg: '#fffbeb', border: '#fde68a', text: 'var(--ef-ton-text-gelb)' },
    kritisch: { bg: '#fef2f2', border: '#fca5a5', text: 'var(--ef-ton-text-rot)' },
    ok: { bg: '#f0fdf4', border: '#86efac', text: 'var(--ef-ton-text-gruen)' }
  }[farbe];
  // Martin 30.09.2026: „diese erklärtexte müssen etwas größer sein, sodass man
  // es versteht und liest, es ist wichtig" — Text 12 → 14 px, Titel 14,5 px.
  return (
    <Box
      bgcolor={stil.bg}
      border={`1px solid ${stil.border}`}
      borderRadius="8px"
      p="12px 16px"
      mb={1.5}
    >
      {titel ? (
        <Typography fontSize={14.5} fontWeight={700} color={stil.text} mb={0.5}>
          {titel}
        </Typography>
      ) : null}
      <Typography component="div" fontSize={14} lineHeight={1.55} color={stil.text}>
        {children}
      </Typography>
    </Box>
  );
}

/**
 * Schreibgeschützte Auflistung der Klassik-Positionen einer Bilanzart.
 *
 * WARUM READ-ONLY: Die Klassik-Formulare (views/components/forms/
 * financialGroups/**) sind Formik-Formulare, deren onSubmit den EP2-`_id`
 * jeder Position gegen `importData` abgleicht (z. B. InstallmentLoan.jsx
 * Z. 59–66) und über submitForms in die Speicherkette einhängt. Ein Schreiben
 * aus der Pro-Bilanz würde diesen Abgleich umgehen. Zusätzlich sind mehrere
 * Klassik-Positionen SUMMENFELDER (ein Objekt statt einer Liste, etwa
 * totalBankAndSavingsBalance) — eine Pro-Bearbeitung würde den Sammelwert
 * überschreiben. Deshalb: hier anzeigen und rechnen, ändern im Klassik-Block.
 */
export function KlassikListe({ positionen, betragFeld = 'betrag', titel }) {
  const liste = (Array.isArray(positionen) ? positionen : []).filter(
    (p) => p?.herkunft === 'klassik'
  );
  if (!liste.length) return null;

  return (
    <Box
      mb={1.5}
      borderRadius="7px"
      bgcolor="var(--ef-flaeche)"
      border="1px solid var(--ef-rahmen)"
      p="12px 16px"
      role="group"
    >
      <Stack direction="row" alignItems="center" gap={0.75} mb={0.75} flexWrap="wrap">
        <Icon icon="tabler:table-import" width={18} color={FARBE.primaer} />
        <Typography fontSize={14} fontWeight={700} color={FARBE.primaerDunkel}>
          {titel ?? 'Aus der klassischen Erfassung'} ({liste.length})
        </Typography>
        <HerkunftChip herkunft="klassik" />
      </Stack>
      {liste.map((p, i) => (
        <Stack
          key={p.klassikPfad ?? i}
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap={1}
          py="5px"
        >
          <Typography fontSize={13.5} color="var(--ef-tinte)" minWidth={0}>
            {p.klassikBlock ?? 'Klassik-Position'}
            {p.glaeubiger || p.gesellschaft || p.bank || p.gv || p.geber ? (
              <Box component="span" color="var(--ef-text-sehr-leise)">
                {` · ${p.glaeubiger || p.gesellschaft || p.bank || p.gv || p.geber}`}
              </Box>
            ) : null}
          </Typography>
          <Typography fontSize={14} fontWeight={700} fontFamily={MONO} color="var(--ef-tinte)">
            {euroDe(p[betragFeld] ?? p.betrag ?? 0)}
          </Typography>
        </Stack>
      ))}
      <Typography fontSize={13.5} color="var(--ef-text-leise)" mt={0.75}>
        Diese Positionen stammen aus der klassischen Erfassung im Antragsteller-Reiter und rechnen
        in der Bilanz mit. Änderungen bitte dort vornehmen — so bleibt der EP2-Datenstand
        konsistent.
      </Typography>
    </Box>
  );
}

export const MONO_FONT = MONO;
