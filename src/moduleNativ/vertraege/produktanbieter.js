/**
 * ── Produktanbieter-Matching je Sparte (1:1-Port der Vorschlagslisten) ───────
 *
 * PORT von easyhypo-cowork/lib/produktanbieter.ts (238 Z.).
 * Übernommen wurden die kuratierten Anbieterlisten (Basis: AMEISE-
 * Gesellschaftskatalog, docs/specs/ameise-vertragsansicht-referenz.md) und
 * anbieterFuerSparte(). NICHT übernommen: alleVersichererKuratiert() — die
 * Funktion gehört zum easyhypo-Direktanbindungsprozess (lib/direktanbindung.ts)
 * und hat in der Vertragsansicht keinen Aufrufer.
 *
 * KATALOG (seit 06.08.2026): der gepflegte Gesellschaften-Katalog ist als
 * statisches Modul portiert (./gesellschaftenKatalog.js, 91 Einträge) und wird
 * von VertragFormular.jsx / VertragDetail.jsx als zweites Argument übergeben —
 * anders als easyhypo (dort GET /api/gesellschaften wegen je-Org-Archivierung,
 * die die Vertragsanlage nicht braucht). Freitext bleibt in jedem Fall möglich
 * (Autocomplete freeSolo).
 */
import { getSparte } from './sparten.js';

/* Gruppen mit Bank-Anbietern; alle übrigen Gruppen sind Versicherungsgeschäft. */
const BANK_GRUPPEN = ['Finanzierung', 'Vermögen & Bank', 'Sonstiges'];

/* ── Kuratierte Anbieter je Sparten-Gruppe ───────────────────────────── */
const GRUPPEN_ANBIETER = {
  'Leben & Vorsorge': [
    'Allianz Lebensversicherungs-AG',
    'Alte Leipziger Lebensversicherung',
    'Baloise Lebensversicherung',
    'Canada Life',
    'Continentale Lebensversicherung',
    'CosmosDirekt',
    'Debeka Lebensversicherung',
    'Die Bayerische',
    'ERGO Vorsorge Lebensversicherung',
    'Europa Lebensversicherung',
    'Generali Deutschland Lebensversicherung',
    'Gothaer Lebensversicherung',
    'Hannoversche Lebensversicherung',
    'HDI Lebensversicherung',
    'LV 1871',
    'Nürnberger Lebensversicherung',
    'R+V Lebensversicherung',
    'Signal Iduna Lebensversicherung',
    'Stuttgarter Lebensversicherung',
    'Swiss Life',
    'Volkswohl Bund Lebensversicherung',
    'WWK Lebensversicherung',
    'Württembergische Lebensversicherung',
    'Zurich Deutscher Herold Lebensversicherung',
    'Condor Lebensversicherung',
    'Dialog Lebensversicherung',
    'Allianz Life Luxembourg S.A.'
  ],
  Kranken: [
    'Allianz Private Krankenversicherung',
    'ARAG Krankenversicherung',
    'AXA Krankenversicherung',
    'Barmenia Krankenversicherung',
    'Continentale Krankenversicherung',
    'Debeka Krankenversicherung',
    'DKV Deutsche Krankenversicherung',
    'Generali Deutschland Krankenversicherung (ehem. Central)',
    'Gothaer Krankenversicherung',
    'Hallesche Krankenversicherung',
    'HanseMerkur Krankenversicherung',
    'Inter Krankenversicherung',
    'LKH Landeskrankenhilfe',
    'Münchener Verein',
    'Nürnberger Krankenversicherung',
    'ottonova',
    'R+V Krankenversicherung',
    'SDK Süddeutsche Krankenversicherung',
    'Signal Iduna Krankenversicherung',
    'uniVersa Krankenversicherung',
    'UKV Union Krankenversicherung',
    'Bayerische Beamtenkrankenkasse (BBKK)',
    'Alte Oldenburger Krankenversicherung',
    'Advigon Versicherung'
  ],
  'Unfall & Gesundheit': [
    'Allianz Versicherungs-AG',
    'AXA Versicherung',
    'Baloise',
    'Barmenia Allgemeine',
    'Continentale Sachversicherung',
    'Debeka Allgemeine',
    'Die Bayerische',
    'ERGO Versicherung',
    'Gothaer Allgemeine',
    'Die Haftpflichtkasse',
    'HanseMerkur',
    'HDI Versicherung',
    'InterRisk',
    'Janitos Versicherung',
    'LVM Versicherung',
    'Nürnberger Allgemeine',
    'R+V Allgemeine Versicherung',
    'Signal Iduna Allgemeine',
    'Stuttgarter Versicherung',
    'VHV Allgemeine Versicherung',
    'Volkswohl Bund Sachversicherung',
    'Württembergische Versicherung',
    'Zurich Gruppe Deutschland'
  ],
  Haftpflicht: [
    'Adam Riese',
    'Allianz Versicherungs-AG',
    'Ammerländer Versicherung',
    'asspario Versicherungsdienst',
    'AXA Versicherung',
    'Baloise',
    'BavariaDirekt',
    'Continentale Sachversicherung',
    'Debeka Allgemeine',
    'DEVK Versicherungen',
    'ERGO Versicherung',
    'GEV Grundeigentümer-Versicherung',
    'Gothaer Allgemeine',
    'Die Haftpflichtkasse',
    'HanseMerkur',
    'HDI Versicherung',
    'Helvetia Versicherungen',
    'InterRisk',
    'Janitos Versicherung',
    'Konzept & Marketing',
    'LVM Versicherung',
    'NV-Versicherungen',
    'R+V Allgemeine Versicherung',
    'rhion.digital',
    'Signal Iduna Allgemeine',
    'VHV Allgemeine Versicherung',
    'Waldenburger Versicherung',
    'Württembergische Versicherung',
    'Zurich Gruppe Deutschland'
  ],
  'Sach – Privat': [
    'Adam Riese',
    'Allianz Versicherungs-AG',
    'Ammerländer Versicherung',
    'AXA Versicherung',
    'Baloise',
    'BavariaDirekt',
    'Continentale Sachversicherung',
    'Debeka Allgemeine',
    'DEVK Versicherungen',
    'Docura',
    'Domcura',
    'ERGO Versicherung',
    'GEV Grundeigentümer-Versicherung',
    'Gothaer Allgemeine',
    'Die Haftpflichtkasse',
    'HanseMerkur',
    'HDI Versicherung',
    'Helvetia Versicherungen',
    'InterRisk',
    'Janitos Versicherung',
    'Konzept & Marketing',
    'LVM Versicherung',
    'NV-Versicherungen',
    'Provinzial',
    'R+V Allgemeine Versicherung',
    'rhion.digital',
    'Signal Iduna Allgemeine',
    'VHV Allgemeine Versicherung',
    'Waldenburger Versicherung',
    'Württembergische Versicherung',
    'Zurich Gruppe Deutschland'
  ],
  'Sach & Gewerbe': [
    'Allianz Versicherungs-AG',
    'andsafe',
    'AXA Versicherung',
    'Baloise',
    'Chubb',
    'Continentale Sachversicherung',
    'ERGO Versicherung',
    'Gothaer Allgemeine',
    'HDI Versicherung',
    'Helvetia Versicherungen',
    'Hiscox',
    'Mannheimer Versicherung',
    'Markel Insurance',
    'Nürnberger Allgemeine',
    'R+V Allgemeine Versicherung',
    'rhion.digital',
    'Signal Iduna Allgemeine',
    'VHV Allgemeine Versicherung',
    'Victor Insurance',
    'Württembergische Versicherung',
    'Zurich Gruppe Deutschland',
    'Allianz Global Corporate & Specialty (Allianz Commercial)'
  ],
  'KFZ & Verkehr': [
    'HUK-COBURG',
    'HUK24',
    'Allianz Versicherungs-AG',
    'Allianz Direct',
    'ADAC Autoversicherung',
    'AXA Versicherung',
    'Baloise',
    'BavariaDirekt',
    'CosmosDirekt',
    'DA Direkt',
    'DEVK Versicherungen',
    'ERGO Versicherung',
    'Gothaer Allgemeine',
    'HDI Versicherung',
    'Itzehoer Versicherung',
    'KRAVAG (R+V)',
    'LVM Versicherung',
    'Nürnberger Allgemeine',
    'R+V Allgemeine Versicherung',
    'Signal Iduna Allgemeine',
    'Verti Versicherung',
    'VHV Allgemeine Versicherung',
    'Württembergische Versicherung',
    'Zurich Gruppe Deutschland'
  ],
  Rechtsschutz: [
    'ARAG',
    'Advocard Rechtsschutzversicherung',
    'Allrecht Rechtsschutzversicherung',
    'Auxilia Rechtsschutz (KS/AUXILIA)',
    'DEURAG Deutsche Rechtsschutz-Versicherung',
    'ERGO Rechtsschutz (D.A.S.)',
    'DMB Rechtsschutz',
    'ÖRAG Rechtsschutzversicherung',
    'Roland Rechtsschutz',
    'R+V Allgemeine Versicherung',
    'Itzehoer Rechtsschutz'
  ],
  Reise: [
    'Allianz Travel',
    'ERGO Reiseversicherung',
    'HanseMerkur Reiseversicherung',
    'TravelSecure (Würzburger)',
    'LTA Lifecard-Travel-Assistance',
    'ADAC Versicherung',
    'AXA Assistance',
    'Europ Assistance',
    'BD24 Berlin Direkt Versicherung',
    'AWP P&C (Allianz Partners)'
  ],
  Tier: [
    'AGILA Haustierversicherung',
    'Uelzener Versicherungen',
    'Barmenia Allgemeine',
    'HanseMerkur',
    'Helvetia (PetCare)',
    'Figo Pet',
    'DFV Deutsche Familienversicherung',
    'GHV Versicherung',
    'R+V Allgemeine Versicherung',
    'Die Haftpflichtkasse (PETPROTECT)'
  ],
  Finanzierung: [
    'Bausparkasse Schwäbisch Hall',
    'Wüstenrot Bausparkasse',
    'LBS Landesbausparkasse',
    'BHW Bausparkasse',
    'Alte Leipziger Bauspar',
    'Debeka Bausparkasse',
    'Signal Iduna Bauspar',
    'Bausparkasse Mainz',
    'Aachener Bausparkasse',
    'DZ HYP',
    'Münchener Hypothekenbank',
    'ING',
    'Commerzbank',
    'Santander Consumer Bank',
    'Targobank',
    'Creditplus Bank',
    'SWK Bank',
    'Allianz Baufinanzierung'
  ],
  'Vermögen & Bank': [
    'Union Investment',
    'DWS',
    'Deka Investment',
    'Allianz Global Investors',
    'Fidelity International',
    'Flossbach von Storch',
    'Amundi Deutschland',
    'comdirect (Commerzbank)',
    'ING',
    'Consorsbank',
    'Scalable Capital',
    'Trade Republic',
    'flatex',
    'FIL Fondsbank (FFB)',
    'ebase'
  ],
  Energie: [],
  Sonstiges: []
};

/* ── Spartenspezifische Overrides (präziser als die Gruppe) ──────────── */
const SPARTEN_ANBIETER = {
  'gesetzliche-krankenkasse': [
    'Techniker Krankenkasse (TK)',
    'Barmer',
    'DAK-Gesundheit',
    'AOK – Die Gesundheitskasse',
    'IKK classic',
    'KKH Kaufmännische Krankenkasse',
    'hkk Krankenkasse',
    'Knappschaft',
    'SBK Siemens-Betriebskrankenkasse',
    'mkk – meine krankenkasse (BKK VBU)',
    'Audi BKK',
    'Bosch BKK'
  ],
  boot: [
    'Pantaenius Yachtversicherungen',
    'Allianz Esa EuroShip',
    'Zurich Gruppe Deutschland',
    'AXA Versicherung',
    'Helvetia Versicherungen',
    'Baloise',
    'R+V Allgemeine Versicherung'
  ],
  cyber: [
    'Hiscox',
    'Markel Insurance',
    'HDI Versicherung',
    'Allianz Versicherungs-AG',
    'AXA Versicherung',
    'Zurich Gruppe Deutschland',
    'Baloise',
    'Gothaer Allgemeine',
    'R+V Allgemeine Versicherung',
    'Victor Insurance',
    'Chubb',
    'andsafe'
  ],
  kaution: [
    'VHV Allgemeine Versicherung',
    'R+V Allgemeine Versicherung',
    'Allianz Trade (Euler Hermes)',
    'Zurich Gruppe Deutschland',
    'Tokio Marine HCC',
    'Atradius'
  ],
  transport: [
    'KRAVAG (R+V)',
    'Allianz Versicherungs-AG',
    'AXA Versicherung',
    'Baloise',
    'Chubb',
    'Helvetia Versicherungen',
    'HDI Versicherung',
    'Mannheimer Versicherung',
    'Württembergische Versicherung',
    'Zurich Gruppe Deutschland'
  ],
  berufshaftpflicht: [
    'Allianz Versicherungs-AG',
    'AXA Versicherung',
    'Continentale Sachversicherung',
    'ERGO Versicherung',
    'Gothaer Allgemeine',
    'HDI Versicherung',
    'Hiscox',
    'Markel Insurance',
    'R+V Allgemeine Versicherung',
    'rhion.digital',
    'VHV Allgemeine Versicherung',
    'Victor Insurance',
    'Zurich Gruppe Deutschland',
    'andsafe'
  ],
  betriebshaftpflicht: [
    'Allianz Versicherungs-AG',
    'andsafe',
    'AXA Versicherung',
    'Baloise',
    'Continentale Sachversicherung',
    'ERGO Versicherung',
    'Gothaer Allgemeine',
    'HDI Versicherung',
    'Helvetia Versicherungen',
    'Nürnberger Allgemeine',
    'R+V Allgemeine Versicherung',
    'rhion.digital',
    'Signal Iduna Allgemeine',
    'VHV Allgemeine Versicherung',
    'Württembergische Versicherung',
    'Zurich Gruppe Deutschland'
  ],
  vermoegensschadenhaftpflicht: [
    'Allianz Versicherungs-AG',
    'AXA Versicherung',
    'ERGO Versicherung',
    'Gothaer Allgemeine',
    'HDI Versicherung',
    'Hiscox',
    'Markel Insurance',
    'R+V Allgemeine Versicherung',
    'Victor Insurance',
    'VHV Allgemeine Versicherung',
    'Zurich Gruppe Deutschland'
  ],
  hundehaftpflicht: [
    'Adam Riese',
    'AGILA Haustierversicherung',
    'Ammerländer Versicherung',
    'Baloise',
    'Barmenia Allgemeine',
    'GEV Grundeigentümer-Versicherung',
    'GHV Versicherung',
    'Die Haftpflichtkasse',
    'Helvetia Versicherungen',
    'InterRisk',
    'NV-Versicherungen',
    'R+V Allgemeine Versicherung',
    'Uelzener Versicherungen',
    'VHV Allgemeine Versicherung'
  ],
  pferdehaftpflicht: [
    'Uelzener Versicherungen',
    'GHV Versicherung',
    'Barmenia Allgemeine',
    'Die Haftpflichtkasse',
    'Helvetia Versicherungen',
    'R+V Allgemeine Versicherung'
  ],
  jagdhaftpflicht: [
    'Gothaer Allgemeine',
    'ERGO Versicherung',
    'Die Haftpflichtkasse',
    'GHV Versicherung',
    'R+V Allgemeine Versicherung',
    'Waldenburger Versicherung'
  ],
  bausparen: [
    'Bausparkasse Schwäbisch Hall',
    'Wüstenrot Bausparkasse',
    'LBS Landesbausparkasse',
    'BHW Bausparkasse',
    'Alte Leipziger Bauspar',
    'Debeka Bausparkasse',
    'Signal Iduna Bauspar',
    'Bausparkasse Mainz',
    'Aachener Bausparkasse'
  ],
  ratenkredit: [
    'Santander Consumer Bank',
    'Targobank',
    'Creditplus Bank',
    'SWK Bank',
    'ING',
    'Postbank',
    'Deutsche Bank',
    'Commerzbank',
    'norisbank',
    'Younited Credit'
  ]
};

/**
 * Alle kuratierten VERSICHERER (ohne Bank-/Fonds-Gruppen, ohne gesetzliche
 * Krankenkassen) mit ihren Sparten-Gruppen — Basis des Direktanbindungs-
 * Anfrageprozesses (Bibi-Reiter „Anbindungen").
 *
 * Nachgeport 25.08.2026: Beim Erstport dieser Datei wurde die Funktion bewusst
 * ausgelassen, weil der Direktanbindungsprozess damals nur in easyhypo lebte
 * (siehe Kopfkommentar) — mit der Portierung des Prozesses gehört sie hierher.
 * Logik 1:1 aus easyhypo `lib/produktanbieter.ts`.
 */
export function alleVersichererKuratiert() {
  const map = new Map();
  const namen = new Map();
  const add = (name, gruppe) => {
    const key = name.toLowerCase();
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(gruppe);
    namen.set(key, name);
  };
  for (const [gruppe, liste] of Object.entries(GRUPPEN_ANBIETER)) {
    if (BANK_GRUPPEN.includes(gruppe) || gruppe === 'Energie') continue;
    for (const n of liste ?? []) add(n, gruppe);
  }
  for (const [sparte, liste] of Object.entries(SPARTEN_ANBIETER)) {
    if (sparte === 'gesetzliche-krankenkasse' || sparte === 'bausparen' || sparte === 'ratenkredit')
      continue;
    const gruppe = getSparte(sparte)?.gruppe ?? 'Sonstiges';
    for (const n of liste) add(n, gruppe);
  }

  return [...map.entries()]
    .map(([key, gruppen]) => ({ name: namen.get(key), gruppen: [...gruppen].sort() }))
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

/**
 * Vorschlagsliste fürs Gesellschaft-Feld: kuratierte Anbieter der Sparte/Gruppe
 * zuerst, danach passende Einträge aus dem gepflegten Gesellschaften-Katalog
 * (Banken nur bei Bank-Gruppen). Ohne Sparte: kompletter Katalog.
 */
export function anbieterFuerSparte(sparteKey, katalog = []) {
  const sp = sparteKey ? getSparte(sparteKey) : undefined;
  if (!sp) return katalog.map((g) => g.name);

  const kuratiert = SPARTEN_ANBIETER[sp.key] ?? GRUPPEN_ANBIETER[sp.gruppe] ?? [];
  const bankGruppe = BANK_GRUPPEN.includes(sp.gruppe);
  const ausKatalog = katalog
    .filter((g) => (bankGruppe ? true : g.typ === 'versicherer'))
    .map((g) => g.name);

  const gesehen = new Set();
  const out = [];
  for (const name of [...kuratiert, ...ausKatalog]) {
    const key = name.toLowerCase();
    if (!gesehen.has(key)) {
      gesehen.add(key);
      out.push(name);
    }
  }
  return out;
}
