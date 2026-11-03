/**
 * ── Sparten-Katalog der Vertragserfassung (1:1-Port) ─────────────────────────
 *
 * PORT von C:\dev\easyhypo-cowork\lib\sparten.ts (184 Z.). Es wurden
 * AUSSCHLIESSLICH die TypeScript-Typen entfernt — Reihenfolge, `key`, `label`,
 * `gruppe`, `pro` und `bdCode` sind unverändert. Die Suite und easyhypo lesen
 * denselben Vertragsbestand (Übergangs-Datenbank), deshalb MUSS der Katalog
 * identisch bleiben: `key` steckt in den Dokumenten der Collection `vertrags`.
 *
 * Quelle der bdCodes: live erhoben am 12.07.2026 aus der AMEISE-Vertragsanlage
 * (docs/specs/ameise-vertragsansicht-referenz.md in easyhypo-cowork).
 *
 * Zahlen (von scripts/vertraegeAssertions.mjs geprüft):
 *   80 Sparten · 62 mit bdCode (AMEISE-Katalog) · 18 reine PRO-Sparten.
 *
 * `key`    – stabiler Slug (in DB/URLs/Detail-Registry verwenden, NIE umbenennen)
 * `label`  – Anzeigetext im Sparte-Dropdown
 * `gruppe` – Gruppierung fürs UI (optgroup)
 * `pro`    – true = EasyFin/EasyBaufi-Ergänzung (Finanzierung/Bank/Vermögen)
 * `bdCode` – blau direkt (AMEISE) Spartencode, fehlt bei reinen PRO-Sparten
 *
 * @typedef {'Leben & Vorsorge'|'Kranken'|'Unfall & Gesundheit'|'Haftpflicht'|
 *   'Sach – Privat'|'Sach & Gewerbe'|'KFZ & Verkehr'|'Rechtsschutz'|'Reise'|
 *   'Tier'|'Finanzierung'|'Vermögen & Bank'|'Energie'|'Sonstiges'} SpartenGruppe
 * @typedef {{key: string, label: string, gruppe: SpartenGruppe, pro?: true,
 *   bdCode?: string}} Sparte
 */

/** @type {Sparte[]} */
export const SPARTEN = [
  // ── Leben & Vorsorge ───────────────────────────────────────────────
  { key: 'ausbildung', label: 'Ausbildung', gruppe: 'Leben & Vorsorge', bdCode: '038' },
  { key: 'bav', label: 'bAV', gruppe: 'Leben & Vorsorge', bdCode: '951' },
  {
    key: 'berufsunfaehigkeit',
    label: 'Berufsunfähigkeit',
    gruppe: 'Leben & Vorsorge',
    bdCode: '035'
  },
  { key: 'gebrauchte-leben', label: 'gebrauchte Leben', gruppe: 'Leben & Vorsorge', bdCode: '130' },
  { key: 'kapitalleben', label: 'Kapitalleben', gruppe: 'Leben & Vorsorge', bdCode: '031' },
  {
    key: 'leben-mit-buz',
    label: 'Lebensversicherung mit BUZ',
    gruppe: 'Leben & Vorsorge',
    bdCode: '036'
  },
  { key: 'rente', label: 'Rente', gruppe: 'Leben & Vorsorge', bdCode: '034' },
  { key: 'riesterrente', label: 'Riesterrente', gruppe: 'Leben & Vorsorge', bdCode: '131' },
  { key: 'risikoleben', label: 'Risikoleben', gruppe: 'Leben & Vorsorge', bdCode: '030' },
  { key: 'sterbegeld', label: 'Sterbegeld', gruppe: 'Leben & Vorsorge', bdCode: '037' },
  { key: 'pflegerente', label: 'Pflegerente', gruppe: 'Leben & Vorsorge', bdCode: '902' },

  // ── Kranken ────────────────────────────────────────────────────────
  { key: 'bkv', label: 'bKV', gruppe: 'Kranken', bdCode: '952' },
  {
    key: 'gesetzliche-krankenkasse',
    label: 'gesetzliche Krankenkasse',
    gruppe: 'Kranken',
    bdCode: '012'
  },
  { key: 'krankenvoll', label: 'Krankenvoll', gruppe: 'Kranken', bdCode: '010' },
  { key: 'krankenzusatz', label: 'Krankenzusatz', gruppe: 'Kranken', bdCode: '013' },
  { key: 'praxistagegeld', label: 'Praxistagegeld', gruppe: 'Kranken', bdCode: '112' },
  { key: 'reisekranken', label: 'Reisekranken', gruppe: 'Kranken', bdCode: '011' },

  // ── Unfall & Gesundheit ────────────────────────────────────────────
  { key: 'unfall', label: 'Unfall', gruppe: 'Unfall & Gesundheit', bdCode: '020' },
  { key: 'dread-disease', label: 'Dread Disease', gruppe: 'Unfall & Gesundheit', bdCode: '032' },
  {
    key: 'grundfaehigkeiten',
    label: 'Grundfähigkeiten',
    gruppe: 'Unfall & Gesundheit',
    bdCode: '033'
  },

  // ── Haftpflicht ────────────────────────────────────────────────────
  { key: 'privathaftpflicht', label: 'Privathaftpflicht', gruppe: 'Haftpflicht', bdCode: '092' },
  {
    key: 'haus-grundstueckshaftpflicht',
    label: 'Haus- & Grundstückshaftpflicht',
    gruppe: 'Haftpflicht',
    bdCode: '097'
  },
  { key: 'berufshaftpflicht', label: 'Berufshaftpflicht', gruppe: 'Haftpflicht', bdCode: '090' },
  {
    key: 'betriebshaftpflicht',
    label: 'Betriebshaftpflicht',
    gruppe: 'Haftpflicht',
    bdCode: '089'
  },
  {
    key: 'gewaesserschadenhaftpflicht',
    label: 'Gewässerschadenhaftpflicht',
    gruppe: 'Haftpflicht',
    bdCode: '096'
  },
  {
    key: 'vermoegensschadenhaftpflicht',
    label: 'Vermögensschadenhaftpflicht',
    gruppe: 'Haftpflicht',
    bdCode: '099'
  },
  { key: 'hundehaftpflicht', label: 'Hundehaftpflicht', gruppe: 'Haftpflicht', bdCode: '093' },
  { key: 'pferdehaftpflicht', label: 'Pferdehaftpflicht', gruppe: 'Haftpflicht', bdCode: '091' },
  { key: 'jagdhaftpflicht', label: 'Jagdhaftpflicht', gruppe: 'Haftpflicht', bdCode: '088' },

  // ── Sach – Privat ──────────────────────────────────────────────────
  { key: 'wohngebaeude', label: 'Wohngebäude', gruppe: 'Sach – Privat', bdCode: '040' },
  { key: 'hausrat', label: 'Hausrat', gruppe: 'Sach – Privat', bdCode: '041' },
  { key: 'glasbruch', label: 'Glasbruch', gruppe: 'Sach – Privat', bdCode: '060' },

  // ── Sach & Gewerbe ─────────────────────────────────────────────────
  {
    key: 'gebaeude-gewerblich',
    label: 'Gebäude (gewerblich)',
    gruppe: 'Sach & Gewerbe',
    bdCode: '046'
  },
  { key: 'bauversicherung', label: 'Bauversicherung', gruppe: 'Sach & Gewerbe', bdCode: '095' },
  { key: 'inhalt', label: 'Inhalt', gruppe: 'Sach & Gewerbe', bdCode: '110' },
  {
    key: 'multirisk-gewerblich',
    label: 'MultiRisk (gewerblich)',
    gruppe: 'Sach & Gewerbe',
    bdCode: '210'
  },
  { key: 'elektronik', label: 'Elektronik', gruppe: 'Sach & Gewerbe', bdCode: '102' },
  { key: 'technische', label: 'Technische', gruppe: 'Sach & Gewerbe', bdCode: '100' },
  { key: 'ertragsausfall', label: 'Ertragsausfall', gruppe: 'Sach & Gewerbe', bdCode: '120' },
  { key: 'cyber', label: 'Cyber', gruppe: 'Sach & Gewerbe', bdCode: '200' },
  { key: 'transport', label: 'Transport', gruppe: 'Sach & Gewerbe', bdCode: '190' },
  { key: 'kaution', label: 'Kaution', gruppe: 'Sach & Gewerbe', bdCode: '910' },

  // ── KFZ & Verkehr ──────────────────────────────────────────────────
  { key: 'kfz-pkw', label: 'KFZ – PKW', gruppe: 'KFZ & Verkehr', bdCode: '050' },
  {
    key: 'kfz-gewerbliche-pkw',
    label: 'KFZ – gewerbliche PKW',
    gruppe: 'KFZ & Verkehr',
    bdCode: '056'
  },
  { key: 'kfz-lkw', label: 'KFZ – LKW', gruppe: 'KFZ & Verkehr', bdCode: '053' },
  { key: 'kfz-motorraeder', label: 'KFZ – Motorräder', gruppe: 'KFZ & Verkehr', bdCode: '051' },
  { key: 'kfz-anhaenger', label: 'KFZ – Anhänger', gruppe: 'KFZ & Verkehr', bdCode: '055' },
  { key: 'kfz-traktoren', label: 'KFZ – Traktoren', gruppe: 'KFZ & Verkehr', bdCode: '058' },
  { key: 'kfz-wohnmobile', label: 'KFZ – Wohnmobile', gruppe: 'KFZ & Verkehr', bdCode: '052' },
  { key: 'boot', label: 'Boot', gruppe: 'KFZ & Verkehr', bdCode: '059' },

  // ── Rechtsschutz ───────────────────────────────────────────────────
  { key: 'rechtsschutz', label: 'Rechtsschutz', gruppe: 'Rechtsschutz', bdCode: '070' },
  {
    key: 'rechtsschutz-firmen',
    label: 'Rechtsschutz für Firmen',
    gruppe: 'Rechtsschutz',
    bdCode: '071'
  },

  // ── Reise ──────────────────────────────────────────────────────────
  { key: 'reise', label: 'Reise', gruppe: 'Reise', bdCode: '105' },

  // ── Tier ───────────────────────────────────────────────────────────
  { key: 'tierleben-kranken', label: 'Tierleben /-kranken', gruppe: 'Tier', bdCode: '114' },

  // ── Finanzierung (Bestand + PRO) ───────────────────────────────────
  { key: 'baufinanzierung', label: 'Baufinanzierung', gruppe: 'Finanzierung', bdCode: '081' },
  { key: 'bausparen', label: 'Bausparen', gruppe: 'Finanzierung', bdCode: '080' },
  { key: 'kredit', label: 'Kredit', gruppe: 'Finanzierung', bdCode: '085' },
  {
    key: 'anschlussfinanzierung',
    label: 'Anschlussfinanzierung',
    gruppe: 'Finanzierung',
    pro: true
  },
  { key: 'forward-darlehen', label: 'Forward-Darlehen', gruppe: 'Finanzierung', pro: true },
  {
    key: 'modernisierungskredit',
    label: 'Modernisierungskredit',
    gruppe: 'Finanzierung',
    pro: true
  },
  { key: 'ratenkredit', label: 'Ratenkredit / Konsumkredit', gruppe: 'Finanzierung', pro: true },
  { key: 'privatkredit', label: 'Privatkredit (Robosave)', gruppe: 'Finanzierung', pro: true },
  { key: 'bauspardarlehen', label: 'Bauspardarlehen', gruppe: 'Finanzierung', pro: true },
  { key: 'leasing', label: 'Leasing', gruppe: 'Finanzierung', pro: true },
  { key: 'factoring', label: 'Factoring (gewerblich)', gruppe: 'Finanzierung', pro: true },

  // ── Vermögen & Bank (Bestand + PRO) ────────────────────────────────
  { key: 'investment-fonds', label: 'Investment-Fonds', gruppe: 'Vermögen & Bank', bdCode: '800' },
  { key: 'depot', label: 'Wertpapierdepot', gruppe: 'Vermögen & Bank', pro: true },
  { key: 'beteiligung', label: 'Beteiligung', gruppe: 'Vermögen & Bank', pro: true },
  { key: 'girokonto', label: 'Girokonto', gruppe: 'Vermögen & Bank', pro: true },
  { key: 'tagesgeld', label: 'Tagesgeld', gruppe: 'Vermögen & Bank', pro: true },
  { key: 'festgeld', label: 'Festgeld', gruppe: 'Vermögen & Bank', pro: true },

  // ── Energie (easyPower) ────────────────────────────────────────────
  { key: 'strom', label: 'Strom', gruppe: 'Energie', pro: true },
  { key: 'gas', label: 'Gas', gruppe: 'Energie', pro: true },
  { key: 'waermepumpenstrom', label: 'Wärmepumpenstrom', gruppe: 'Energie', pro: true },
  {
    key: 'nachtspeicherheizung',
    label: 'Nachtspeicherheizung (Heizstrom)',
    gruppe: 'Energie',
    pro: true
  },
  { key: 'autostrom', label: 'Autostrom', gruppe: 'Energie', pro: true },

  // ── Sonstiges ──────────────────────────────────────────────────────
  { key: 'kombination', label: 'Kombination', gruppe: 'Sonstiges', bdCode: '045' },
  { key: 'sonst-ohne-vst', label: 'sonst. ohne Vst.', gruppe: 'Sonstiges', bdCode: '810' },
  { key: 'sonstiges', label: 'Sonstiges', gruppe: 'Sonstiges', bdCode: '999' },
  { key: 'unbekannt', label: 'Unbekannt', gruppe: 'Sonstiges', bdCode: '888' }
];

/** Reihenfolge der Gruppen im Dropdown. @type {SpartenGruppe[]} */
export const SPARTEN_GRUPPEN = [
  'Leben & Vorsorge',
  'Kranken',
  'Unfall & Gesundheit',
  'Haftpflicht',
  'Sach – Privat',
  'Sach & Gewerbe',
  'KFZ & Verkehr',
  'Rechtsschutz',
  'Reise',
  'Tier',
  'Finanzierung',
  'Vermögen & Bank',
  'Energie',
  'Sonstiges'
];

const SPARTEN_BY_KEY = Object.fromEntries(SPARTEN.map((s) => [s.key, s]));

/** Sparten-Eintrag zu einem Slug. @returns {Sparte|undefined} */
export function getSparte(key) {
  return SPARTEN_BY_KEY[key];
}

/** Sparten nach Gruppe (für die optgroups im Dropdown). */
export function spartenNachGruppe() {
  const out = {};
  for (const g of SPARTEN_GRUPPEN) out[g] = [];
  for (const s of SPARTEN) out[s.gruppe].push(s);

  return out;
}

/**
 * Verträge nach den Sparten-GRUPPEN der Vertragsanlage bündeln (Martins
 * Auftrag, verbatim, 06.08.2026: „bitte alle Verträge nach Kategorien
 * sortieren, die du schon bei der Vertragsanlage abgefragt hast").
 *
 * Reihenfolge = SPARTEN_GRUPPEN (wie das Anlage-Dropdown); Verträge mit
 * unbekannter Sparte laufen unter 'Sonstiges'. Innerhalb einer Gruppe wird
 * nach Sparten-Label, dann Gesellschaft sortiert. Leere Gruppen entfallen.
 *
 * @param {Array<{sparte?: string, gesellschaft?: string}>} vertraege
 * @returns {Array<{gruppe: string, vertraege: object[]}>}
 */
export function gruppiereNachSpartenGruppe(vertraege = []) {
  const toepfe = new Map(SPARTEN_GRUPPEN.map((g) => [g, []]));
  for (const v of vertraege) {
    const gruppe = getSparte(v?.sparte)?.gruppe ?? 'Sonstiges';
    (toepfe.get(gruppe) ?? toepfe.get('Sonstiges')).push(v);
  }

  return SPARTEN_GRUPPEN.map((gruppe) => ({
    gruppe,
    vertraege: (toepfe.get(gruppe) ?? []).slice().sort((a, b) => {
      const la = getSparte(a?.sparte)?.label ?? String(a?.sparte ?? '');
      const lb = getSparte(b?.sparte)?.label ?? String(b?.sparte ?? '');

      return (
        la.localeCompare(lb, 'de') ||
        String(a?.gesellschaft ?? '').localeCompare(String(b?.gesellschaft ?? ''), 'de')
      );
    })
  })).filter((t) => t.vertraege.length > 0);
}

/**
 * bdCode → Sparte. Schlüssel des blau-direkt-/AMEISE-Bestandsabgleichs
 * (lib/blaudirekt/mapping.ts in easyhypo nutzt dieselbe Zuordnung).
 */
export const SPARTEN_BY_BDCODE = Object.fromEntries(
  SPARTEN.filter((s) => s.bdCode).map((s) => [s.bdCode, s])
);

/** Sparten-Slug zu einem AMEISE-Spartencode ('' wenn unbekannt). */
export function sparteZuBdCode(bdCode) {
  const treffer = SPARTEN_BY_BDCODE[String(bdCode ?? '').trim()];

  return treffer ? treffer.key : '';
}

export default SPARTEN;
