// ─────────────────────────────────────────────────────────────────────────────
// Aufenthaltsrecht der Pro-Antragstellerspalte (Pro-Parität).
// Original: easybaufi-workflow.html
//   • Aufenthaltstitel-Select voll/kurz .................. Z. 3102–3160
//   • atUpdateTitelHinweis() + TITEL_INFO (Ampel) ........ Z. 10055–10117
//   • openAufenthaltsCheck() + CHECKLISTE ................ Z. 10120–10196
//   • AUFENTHALT_LABELS .................................. Z. 10205
//   • checkArbeitserlaub() ............................... Z. 10045–10052
// Texte und Schwellwerte sind WÖRTLICH bzw. EXAKT übernommen.
// Rechtsnahe Hinweistexte: jur. Freigabe offen.
// ─────────────────────────────────────────────────────────────────────────────

// 30,44 Tage = mittlere Monatslänge; identisch in allen Monatsformeln des
// Originals (Voranschrift, Titelablauf, Selbstständigkeitsdauer).
export const MONAT_MS = 30.44 * 24 * 3600 * 1000;

// Volle Titelliste — 32 Einträge in 5 Gruppen, Reihenfolge wie im Original.
export const AUFENTHALTSTITEL_GRUPPEN = [
  {
    label: 'Unbefristete Titel (sehr gut)',
    eintraege: [
      { wert: 'niederlassung', label: 'Niederlassungserlaubnis (§ 9 AufenthG)' },
      {
        wert: 'niederlassung-fachkraft',
        label: 'Niederlassungserlaubnis für Fachkräfte (§ 18c AufenthG)'
      },
      {
        wert: 'niederlassung-humanitaer',
        label: 'Niederlassungserlaubnis humanitär (§ 26 Abs. 3/4 AufenthG)'
      },
      { wert: 'daueraufenthalt-eu', label: 'Erlaubnis zum Daueraufenthalt-EU (§ 9a AufenthG)' },
      { wert: 'eu-freizuegig', label: 'EU-Freizügigkeit (kein Titel erforderlich)' },
      {
        wert: 'daueraufenthaltskarte-eu',
        label: 'Daueraufenthaltskarte (Familienangehörige EU, FreizügG)'
      }
    ]
  },
  {
    label: 'Befristete Titel (Erwerbstätigkeit)',
    eintraege: [
      { wert: 'aufenthalt', label: 'Aufenthaltserlaubnis (§ 4 AufenthG)' },
      { wert: 'blue-card', label: 'Blaue Karte EU (§ 18g AufenthG)' },
      { wert: 'fachkraft', label: 'Aufenthaltserlaubnis Fachkraft (§ 18a/18b AufenthG)' },
      { wert: 'forscher', label: 'Aufenthaltserlaubnis Forschung (§ 18d AufenthG)' },
      { wert: 'ict-karte', label: 'ICT-Karte / Mobile-ICT (§ 19/19b AufenthG)' },
      { wert: 'beschaeftigung-19c', label: 'AE sonstige Beschäftigung (§ 19c AufenthG)' },
      { wert: 'selbstaendig', label: 'AE selbständige Tätigkeit (§ 21 AufenthG)' },
      { wert: 'chancenkarte', label: 'Chancenkarte (§ 20a AufenthG)' }
    ]
  },
  {
    label: 'Befristete Titel (Familie / Ausbildung / EU)',
    eintraege: [
      { wert: 'familiennachzug-de', label: 'AE Familiennachzug zu Deutschen (§ 28 AufenthG)' },
      {
        wert: 'familiennachzug',
        label: 'AE Familiennachzug zu Ausländern (§§ 29–36 AufenthG)'
      },
      { wert: 'ausbildung', label: 'Aufenthaltserlaubnis zur Ausbildung (§ 16a AufenthG)' },
      { wert: 'studium', label: 'Aufenthaltserlaubnis zum Studium (§ 16b AufenthG)' },
      {
        wert: 'daueraufenthalt-anderer-eu',
        label: 'AE für Daueraufenthaltsberechtigte anderer EU-Staaten (§ 38a AufenthG)'
      },
      { wert: 'aufenthaltskarte-eu', label: 'Aufenthaltskarte (Familienangehörige EU, FreizügG)' }
    ]
  },
  {
    label: 'Humanitäre Titel',
    eintraege: [
      {
        wert: 'humanitaer-25',
        label: 'AE humanitär / Flüchtling / subsidiär (§ 25 Abs. 1–3 AufenthG)'
      },
      { wert: 'bleiberecht', label: 'Bleiberecht (§ 25a/25b AufenthG)' },
      { wert: 'voruebergehender-schutz', label: 'Vorübergehender Schutz (§ 24 AufenthG)' }
    ]
  },
  {
    label: 'Eingeschränkte / Sondertitel',
    eintraege: [
      { wert: 'visum', label: 'Visum (D-Visum national)' },
      { wert: 'duldung', label: 'Duldung (§ 60a AufenthG)' },
      { wert: 'aufenthaltsgestattung', label: 'Aufenthaltsgestattung (Asylbewerber)' },
      { wert: 'fiktion', label: 'Fiktionsbescheinigung (§ 81 AufenthG)' }
    ]
  }
];

// EP2-Kurzform (voll=false, im Original AT2) — 6 Optionen.
export const AUFENTHALTSTITEL_KURZ = [
  { wert: 'aufenthalt', label: 'Aufenthaltserlaubnis' },
  { wert: 'niederlassung', label: 'Niederlassungserlaubnis' },
  { wert: 'daueraufenthalt-eu', label: 'Erlaubnis zum Daueraufenthalt-EU' },
  { wert: 'blue-card', label: 'EU Blue Card' },
  { wert: 'visum', label: 'Visum' },
  { wert: 'eu-freizuegig', label: 'EU-Freizügigkeit' }
];

export const AUFENTHALT_LABELS = {
  niederlassung: 'Niederlassungserlaubnis (§ 9 AufenthG)',
  'niederlassung-fachkraft': 'Niederlassungserlaubnis für Fachkräfte (§ 18c AufenthG)',
  'niederlassung-humanitaer': 'Niederlassungserlaubnis humanitär (§ 26 AufenthG)',
  'daueraufenthalt-eu': 'Erlaubnis zum Daueraufenthalt-EU',
  'daueraufenthaltskarte-eu': 'Daueraufenthaltskarte (FreizügG/EU)',
  'eu-freizuegig': 'EU-Freizügigkeit',
  aufenthalt: 'Aufenthaltserlaubnis (§ 4 AufenthG)',
  'blue-card': 'Blaue Karte EU (§ 18g AufenthG)',
  fachkraft: 'Aufenthaltserlaubnis Fachkraft (§ 18a/18b AufenthG)',
  forscher: 'Aufenthaltserlaubnis Forschung (§ 18d AufenthG)',
  'ict-karte': 'ICT-Karte (§ 19/19b AufenthG)',
  'beschaeftigung-19c': 'AE sonstige Beschäftigung (§ 19c AufenthG)',
  selbstaendig: 'AE selbständige Tätigkeit (§ 21 AufenthG)',
  chancenkarte: 'Chancenkarte (§ 20a AufenthG)',
  'familiennachzug-de': 'AE Familiennachzug zu Deutschen (§ 28 AufenthG)',
  'daueraufenthalt-anderer-eu': 'AE § 38a (Daueraufenthalt anderer EU-Staat)',
  'aufenthaltskarte-eu': 'Aufenthaltskarte (FreizügG/EU)',
  'humanitaer-25': 'AE humanitär (§ 25 Abs. 1–3 AufenthG)',
  bleiberecht: 'Bleiberecht (§ 25a/25b AufenthG)',
  'voruebergehender-schutz': 'Vorübergehender Schutz (§ 24 AufenthG)',
  ausbildung: 'Aufenthaltserlaubnis zur Ausbildung',
  studium: 'Aufenthaltserlaubnis zum Studium',
  familiennachzug: 'Aufenthaltserlaubnis (Familiennachzug)',
  visum: 'Visum',
  duldung: 'Duldung (§ 60a AufenthG)',
  aufenthaltsgestattung: 'Aufenthaltsgestattung',
  fiktion: 'Fiktionsbescheinigung (§ 81 AufenthG)'
};

// Bankakzeptanz-Ampel — Texte wörtlich aus TITEL_INFO (jur. Freigabe offen).
export const TITEL_INFO = {
  niederlassung: {
    ampel: 'gruen',
    text: 'Niederlassungserlaubnis — unbefristet. Kreditlaufzeit nicht eingeschränkt. Sehr gut für Bankpartner.'
  },
  'daueraufenthalt-eu': {
    ampel: 'gruen',
    text: 'Erlaubnis zum Daueraufenthalt-EU — unbefristet. Gleichgestellt mit Niederlassungserlaubnis. Sehr gut.'
  },
  'eu-freizuegig': {
    ampel: 'gruen',
    text: 'EU-Freizügigkeit — kein Aufenthaltstitel erforderlich. Vollständige Kreditfähigkeit wie Deutsche.'
  },
  aufenthalt: {
    ampel: 'gelb',
    text: 'Aufenthaltserlaubnis — befristet. Ablaufdatum prüfen: Viele Banken fordern Laufzeit ≤ Gültigkeitsdauer des Titels. Verlängerungsaussichten dokumentieren.'
  },
  'blue-card': {
    ampel: 'gelb',
    text: 'Blaue Karte EU (§ 18g AufenthG) — befristet, aber hochqualifiziert. Verlängerungsaussichten gut, NE nach 21–27 Monaten möglich. Banken meist akzeptabel.'
  },
  fachkraft: {
    ampel: 'gelb',
    text: 'Aufenthaltserlaubnis Fachkraft (§ 18a/18b) — befristet. Verlängerungsaussichten in der Regel gut. Ablaufdatum und Arbeitgeberstabilität prüfen.'
  },
  'niederlassung-fachkraft': {
    ampel: 'gruen',
    text: 'Niederlassungserlaubnis für Fachkräfte (§ 18c) — unbefristet. Kreditlaufzeit nicht eingeschränkt. Sehr gut.'
  },
  'niederlassung-humanitaer': {
    ampel: 'gruen',
    text: 'Niederlassungserlaubnis (§ 26 Abs. 3/4) — unbefristet. Wie § 9 zu behandeln. Sehr gut.'
  },
  'daueraufenthaltskarte-eu': {
    ampel: 'gruen',
    text: 'Daueraufenthaltskarte (FreizügG/EU) — Daueraufenthaltsrecht als Familienangehöriger von EU-Bürgern. Sehr gut.'
  },
  forscher: {
    ampel: 'gelb',
    text: 'AE Forschung (§ 18d) — befristet, qualifiziert. Verlängerung projektabhängig; Arbeitsvertrag/Institut prüfen.'
  },
  'ict-karte': {
    ampel: 'gelb',
    text: 'ICT-Karte (§ 19/19b) — konzerninterner Transfer, max. 3 Jahre, NICHT verlängerbar über die Höchstdauer. Restlaufzeit kritisch prüfen.'
  },
  'beschaeftigung-19c': {
    ampel: 'gelb',
    text: 'AE sonstige Beschäftigung (§ 19c) — befristet, an Beschäftigung gebunden. Ablaufdatum und Verlängerungsperspektive prüfen.'
  },
  selbstaendig: {
    ampel: 'gelb',
    text: 'AE selbständige Tätigkeit (§ 21) — befristet, an Geschäftserfolg gebunden. BWA/EÜR der letzten Jahre prüfen; Banken restriktiver.'
  },
  chancenkarte: {
    ampel: 'rot',
    text: 'Chancenkarte (§ 20a) — Titel zur Arbeitsplatzsuche, max. 1 Jahr, kein gesichertes Einkommen. Finanzierung erst nach Wechsel in einen Beschäftigungstitel.'
  },
  'familiennachzug-de': {
    ampel: 'gelb',
    text: 'AE Familiennachzug zu Deutschen (§ 28) — sehr gute Verlängerungs- und NE-Perspektive (NE nach 3 Jahren möglich). Von vielen Banken akzeptiert.'
  },
  'daueraufenthalt-anderer-eu': {
    ampel: 'gelb',
    text: '§ 38a — Daueraufenthaltsberechtigter eines anderen EU-Staats. Befristet in DE; Verlängerung üblich, Erwerbstätigkeit prüfen.'
  },
  'aufenthaltskarte-eu': {
    ampel: 'gelb',
    text: 'Aufenthaltskarte (FreizügG/EU) — abgeleitetes Recht als Familienangehöriger eines EU-Bürgers, i.d.R. 5 Jahre, danach Daueraufenthalt. Gute Perspektive.'
  },
  'humanitaer-25': {
    ampel: 'gelb',
    text: 'AE humanitär (§ 25 Abs. 1–3) — anerkannte Flüchtlinge/subsidiär Geschützte. Einzelfallentscheidung der Bank; Verlängerungshistorie und Beschäftigung dokumentieren.'
  },
  bleiberecht: {
    ampel: 'gelb',
    text: 'Bleiberecht (§ 25a/25b) — nachhaltige Integration vorausgesetzt. Befristet; NE-Perspektive vorhanden. Bank-Einzelfallprüfung.'
  },
  'voruebergehender-schutz': {
    ampel: 'rot',
    text: '⚠ Vorübergehender Schutz (§ 24) — an EU-Ratsbeschluss gekoppelt, Verlängerung politisch bestimmt. Die meisten Banken lehnen ab; Einzelfälle mit langem Arbeitsverhältnis möglich.'
  },
  ausbildung: {
    ampel: 'rot',
    text: 'Aufenthaltserlaubnis zur Ausbildung — temporär, Ziel ist Berufsausbildung. Finanzierung kaum möglich: Status nach Ausbildungsende unklar.'
  },
  studium: {
    ampel: 'rot',
    text: 'Aufenthaltserlaubnis zum Studium — temporär. Finanzierung kaum möglich: kein dauerhafter Aufenthaltsstatus gesichert.'
  },
  familiennachzug: {
    ampel: 'gelb',
    text: 'Aufenthaltserlaubnis Familiennachzug — abhängig vom Status des Haupttitelinhabers. Ablaufdatum prüfen, Verlängerung i.d.R. möglich wenn Ehe besteht.'
  },
  visum: {
    ampel: 'rot',
    text: 'Visum (D-Visum) — sehr kurze Laufzeit, temporärer Aufenthalt. Kreditfinanzierung kaum möglich. Umwandlung in Aufenthaltserlaubnis abwarten.'
  },
  duldung: {
    ampel: 'rot',
    text: '⛔ Duldung (§ 60a AufenthG) — kein gesicherter Aufenthaltsstatus. Finanzierung durch Banken in der Regel abgelehnt.'
  },
  aufenthaltsgestattung: {
    ampel: 'rot',
    text: '⛔ Aufenthaltsgestattung — Asylverfahren läuft noch. Finanzierung nicht möglich bis zur Anerkennung.'
  },
  fiktion: {
    ampel: 'gelb',
    text: 'Fiktionsbescheinigung (§ 81 AufenthG) — vorläufiges Dokument während Titelverlängerung. Kurz prüfen: Wird verlängert? Banken akzeptieren unterschiedlich.'
  }
};

export const AMPEL_FARBEN = {
  gruen: { bg: '#f0fdf4', border: '#86efac', text: 'var(--ef-ton-text-gruen)', dot: '#22c55e' },
  gelb: { bg: '#fffbeb', border: '#fde68a', text: '#854d0e', dot: '#f59e0b' },
  rot: { bg: '#fef2f2', border: '#fca5a5', text: 'var(--ef-ton-text-rot)', dot: '#ef4444' }
};

// Nur bei diesen (befristeten) Titeln rechnet das Original den Ablauf mit.
export const TITEL_MIT_ABLAUF = [
  'aufenthalt',
  'blue-card',
  'fachkraft',
  'ausbildung',
  'studium',
  'familiennachzug',
  'visum',
  'fiktion',
  'duldung'
];

// checkArbeitserlaub(): bei diesen Titeln ist die Arbeitserlaubnis entbehrlich.
export const ARBEITSERLAUBNIS_ENTBEHRLICH = [
  'niederlassung',
  'daueraufenthalt-eu',
  'blue-card',
  'eu-freizuegig'
];

// Broker-Checkliste je Titel (openAufenthaltsCheck) — Fallback bei unbekanntem Titel.
export const CHECKLISTE = {
  niederlassung: [
    'Niederlassungserlaubnis-Karte vorhanden?',
    'Behörde und Ausstellungsdatum notiert?',
    'Kein Ablaufdatum — ✓ unbefristet'
  ],
  'daueraufenthalt-eu': [
    'Aufenthaltsdokument „Daueraufenthalt-EU" vorhanden?',
    'Unbefristet — kein Ablaufdatum prüfen'
  ],
  'eu-freizuegig': [
    'EU-Reisepass oder Personalausweis vorhanden?',
    'Freizügigkeitsbescheinigung (sofern ausgestellt) vorhanden?',
    'Kein gesonderter Aufenthaltstitel erforderlich'
  ],
  aufenthalt: [
    'Aufenthaltserlaubniskarte vorhanden?',
    'Ablaufdatum notiert und Verlängerungsaussichten geprüft?',
    'Arbeitserlaubnis auf dem Dokument sichtbar?',
    'Kreditlaufzeit ≤ Gültigkeitsdauer oder Verlängerungsnachweis?',
    'Arbeitgeber-Bescheinigung bei befristetem Arbeitsvertrag?'
  ],
  'blue-card': [
    'Blaue Karte EU vorhanden?',
    'Ablaufdatum notiert?',
    'Mindestgehalt (§ 18g AufenthG) dokumentiert?',
    'Hochschulabschluss oder vergleichbare Qualifikation vorhanden?'
  ],
  fachkraft: [
    'Aufenthaltserlaubniskarte vorhanden?',
    'Fachkraft-Anerkennung (Berufsqualifikation) dokumentiert?',
    'Ablaufdatum und Verlängerungsaussichten geprüft?'
  ],
  familiennachzug: [
    'Aufenthaltstitel des Zusammenführenden geprüft?',
    'Eigener Titel gültig und Ablaufdatum notiert?',
    'Ehe-/Lebenspartnerschaftsurkunde vorhanden?'
  ],
  fiktion: [
    'Fiktionsbescheinigung vorhanden?',
    'Bisheriger Titel plus Verlängerungsantrag dokumentiert?',
    'Erwartetes Ausstellungsdatum des neuen Titels bekannt?',
    'Bank vorab anfragen ob Fiktionsbescheinigung akzeptiert wird!'
  ],
  duldung: [
    '⛔ Duldung — Finanzierung in der Regel nicht möglich.',
    'Status beim zuständigen Ausländeramt klären.',
    'Auf Anerkennung / sicheren Aufenthaltsstatus warten.'
  ],
  aufenthaltsgestattung: [
    '⛔ Aufenthaltsgestattung — Asylverfahren läuft.',
    'Finanzierung erst nach positivem Bescheid möglich.',
    'BAMF-Entscheidung abwarten.'
  ],
  visum: [
    '⛔ Visum — Kreditfinanzierung kaum möglich.',
    'Umwandlung in Aufenthaltserlaubnis anstreben.',
    'Ablaufdatum des Visums notiert?'
  ]
};

export const CHECKLISTE_FALLBACK = [
  'Dokument vorlegen lassen und Kopie anfertigen.',
  'Aufenthaltstitel und Ablaufdatum manuell prüfen.',
  'Bei Unsicherheit: Anwalt für Ausländerrecht konsultieren.'
];

export const DMS_HINWEIS =
  'Dokument: Kopie des Aufenthaltsdokuments im DMS hinterlegen. Bei befristeten Titeln: ' +
  'Verlängerungsnachweis anfordern oder Frist im Kalender vormerken.';

export function titelLabel(wert) {
  if (!wert) return '';
  for (const gruppe of AUFENTHALTSTITEL_GRUPPEN) {
    const treffer = gruppe.eintraege.find((e) => e.wert === wert);
    if (treffer) return treffer.label;
  }

  return AUFENTHALT_LABELS[wert] ?? String(wert);
}

// Monate bis zum Ablaufdatum (positiv = noch gültig) — Formel exakt wie Original.
export function monateBis(datum) {
  if (!datum) return null;
  const bis = new Date(datum);
  if (Number.isNaN(bis.getTime())) return null;

  return Math.round((bis.getTime() - Date.now()) / MONAT_MS);
}

// Monate seit einem Datum (positiv = liegt in der Vergangenheit).
export function monateSeit(datum) {
  if (!datum) return null;
  const von = new Date(datum);
  if (Number.isNaN(von.getTime())) return null;

  return Math.round((Date.now() - von.getTime()) / MONAT_MS);
}

// Ablauf-Zusatz der Ampelbox — Texte/Schwellen wörtlich aus atUpdateTitelHinweis.
export function ablaufHinweis(titel, gueltigBis) {
  if (!gueltigBis || !TITEL_MIT_ABLAUF.includes(titel)) return null;
  const monate = monateBis(gueltigBis);
  if (monate == null) return null;
  if (monate < 0) {
    return {
      farbe: 'var(--ef-ton-text-rot)',
      fett: true,
      text: `⛔ ABGELAUFEN seit ${Math.abs(monate)} Monaten!`
    };
  }
  if (monate <= 6) {
    return {
      farbe: 'var(--ef-ton-text-gelb)',
      fett: true,
      text: `⚠ Läuft in ${monate} Monaten ab — Verlängerung klären!`
    };
  }
  if (monate <= 24) return { farbe: '#854d0e', fett: false, text: `Noch ${monate} Monate gültig` };

  return { farbe: 'var(--ef-ton-text-gruen)', fett: false, text: `Noch ${monate} Monate gültig ✓` };
}
