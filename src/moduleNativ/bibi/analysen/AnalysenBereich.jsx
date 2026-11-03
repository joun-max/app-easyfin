// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Einstiegspunkt des Bereichs (Default-Export).
//
// Der Bereich „Analysen" besteht im Original aus fünf Ansichten auf ZWEI
// Ebenen. Diese Komponente bündelt beide und entscheidet anhand der Prop
// `bank`, welche Ebene sie zeigt:
//
//   OHNE bank → Suite-Ebene (Vollbild-Reiter)
//               • Regulierung            (ContextBar-Position 2, Icon 'shield')
//               • Spezialfinanzierungen  (ContextBar-Position 3, Icon 'gauge',
//                                         Badge „NEU")
//
//   MIT  bank → Bank-Ebene (Reiter innerhalb einer Anbieter-Akte)
//               • Finanzstärke        (bankTab 'bilanz')
//               • Kriterien (QP)      (bankTab 'qpkriterien')
//               • Reverse Engineering (bankTab 'reverse')
//
// Der Integrations-Agent kann entweder diese Komponente einhängen ODER die
// fünf Ansichten einzeln verwenden — sie sind unten namentlich re-exportiert
// und funktionieren eigenständig. Zwischen den beiden Ebenen gibt es bewusst
// keine gemeinsame Navigation: die Suite-Reiter sitzen in der ContextBar, die
// Bank-Reiter im Tab-Streifen der Anbieter-Akte.
//
// Der Bank-Reiter „Konditionen (EP2)" (BankZinsraster) liegt im selben
// Tab-Streifen, gehört aber zum Pricing-Bereich und ist hier nicht enthalten.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Tab, Tabs } from '@mui/material';

import FinanzstaerkeTab from './FinanzstaerkeTab';
import { MARKE } from './konfiguration';
import QpKriterienTab from './QpKriterienTab';
import RegulierungTab from './RegulierungTab';
import ReverseEngineeringTab from './ReverseEngineeringTab';
import SpezialfinanzierungenTab from './SpezialfinanzierungenTab';

/** Reiter der Suite-Ebene (Reihenfolge wie in der ContextBar des Originals). */
export const SUITE_ANSICHTEN = [
  { key: 'regulierung', label: 'Regulierung' },
  { key: 'spezialfinanzierungen', label: 'Spezialfinanzierungen' }
];

/** Reiter der Bank-Ebene (Reihenfolge wie im Bank-Tab-Streifen des Originals). */
export const BANK_ANSICHTEN = [
  { key: 'finanzstaerke', label: 'Finanzstärke' },
  { key: 'qpkriterien', label: 'Kriterien (QP)' },
  { key: 'reverse', label: 'Reverse Engineering' }
];

const TAB_SX = {
  minHeight: 38,
  '& .MuiTab-root': {
    minHeight: 38,
    textTransform: 'none',
    fontSize: '12.5px',
    fontWeight: 600,
    color: '#5a6a7a'
  },
  '& .Mui-selected': { color: `${MARKE} !important` },
  '& .MuiTabs-indicator': { backgroundColor: MARKE }
};

/**
 * @param {object}   props
 * @param {object}   [props.bank]            Bibi-Bank; gesetzt → Bank-Ebene
 * @param {object[]} [props.banken]          Bankbestand (Spezialfinanzierungen)
 * @param {Function} [props.onOpenBank]      (bankId) → Sprung in die Anbieter-Akte
 * @param {string}   [props.ansicht]         gesteuerter Reiter (Schlüssel s. o.)
 * @param {Function} [props.onAnsichtWechsel] Rückmeldung bei Reiterwechsel
 * @param {boolean}  [props.darfBearbeiten]  Schreibrechte (Default true)
 */
export default function AnalysenBereich({
  bank = null,
  banken = [],
  onOpenBank,
  ansicht,
  onAnsichtWechsel,
  darfBearbeiten = true
}) {
  const ansichten = bank ? BANK_ANSICHTEN : SUITE_ANSICHTEN;
  const [intern, setIntern] = React.useState(ansichten[0].key);

  // Von außen gesteuert, wenn `ansicht` einen bekannten Schlüssel enthält —
  // sonst hält die Komponente den Zustand selbst.
  const aktiv = ansichten.some((a) => a.key === ansicht) ? ansicht : intern;

  // Ebenenwechsel (Bank gewählt / verlassen): auf den ersten Reiter der neuen
  // Ebene zurückfallen, sonst zeigte der Streifen einen Schlüssel der anderen
  // Ebene an und Tabs würde vor einem unbekannten value warnen.
  React.useEffect(() => {
    setIntern(ansichten[0].key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(bank)]);

  const wechseln = (_e, neu) => {
    setIntern(neu);
    if (typeof onAnsichtWechsel === 'function') onAnsichtWechsel(neu);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <Tabs
        value={aktiv}
        onChange={wechseln}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ ...TAB_SX, borderBottom: '0.5px solid #e1e5ea', flexShrink: 0 }}
      >
        {ansichten.map((a) => (
          <Tab key={a.key} value={a.key} label={a.label} />
        ))}
      </Tabs>

      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        {!bank && aktiv === 'regulierung' ? <RegulierungTab /> : null}
        {!bank && aktiv === 'spezialfinanzierungen' ? (
          <SpezialfinanzierungenTab banken={banken} onOpenBank={onOpenBank} />
        ) : null}

        {bank && aktiv === 'finanzstaerke' ? (
          <FinanzstaerkeTab bank={bank} darfBearbeiten={darfBearbeiten} />
        ) : null}
        {bank && aktiv === 'qpkriterien' ? <QpKriterienTab bank={bank} /> : null}
        {bank && aktiv === 'reverse' ? (
          <ReverseEngineeringTab bank={bank} darfBearbeiten={darfBearbeiten} />
        ) : null}
      </Box>
    </Box>
  );
}

/* ── Einzelansichten für die Tab-Einhängung durch den Integrations-Agenten ── */
export { default as RegulierungTab } from './RegulierungTab';
export { default as SpezialfinanzierungenTab } from './SpezialfinanzierungenTab';
export { default as FinanzstaerkeTab } from './FinanzstaerkeTab';
export { default as QpKriterienTab } from './QpKriterienTab';
export { default as ReverseEngineeringTab } from './ReverseEngineeringTab';

/* ── Datenzugriff und Formatierer (z. B. für die Master-Tabelle) ──────────── */
export * as analysenDaten from './datenquelle';
export { finanzKennzahl, AMPEL_CFG } from './konfiguration';
