// ─────────────────────────────────────────────────────────────────────────────
// Sozialleistungen — geführter Prüfprozess (Regel-/Ablaufkern, REINE Datei).
//
// MARTINS AUFTRAG (wörtlich, 30.09.2026): „bei den sozialleistungen auch ein
// geführter Prozess wie im onboarding sodass der vermittler schritt für
// schritt gefragt wird und zum richtigen ergebnis kommt"
//
// AUFBAU
//   · SL_SCHRITTE   Haushalt → Kinder → Einkommen → Wohnen → Besondere Lagen
//                   → Ergebnis (Bauform der Onboarding-Strecke, UI in
//                   SozialleistungenStrecke.jsx).
//   · SL_FRAGEN     Jede Frage nennt die Katalog-Leistungen, die sie speist
//                   (`leistungen`). Der Assertionslauf prüft, dass jede Antwort
//                   das Ergebnis mindestens einer dieser Leistungen verändert —
//                   es gibt keine Frage ohne Regelwirkung.
//   · Akte-Werte    (Kinder, Einkommen, Familienstand, AT2, Objektnutzung,
//                   Alter, Beschäftigung) werden NICHT erneut abgefragt: sie
//                   erscheinen als „Aus der Akte" zum Bestätigen bzw. belegen
//                   Fragen vor (slVorbelegung). Eine Angabe des Vermittlers
//                   hat Vorrang vor der Vorbelegung.
//   · Regelkern     sozialleistungsGefuehrterCheck() baut auf dem bestehenden
//                   sozialleistungsVollCheck() auf und entscheidet zusätzlich
//                   die Leistungen, für die der Akte bisher Merkmale fehlten.
//                   Unbeantwortete Fragen ändern NICHTS (Status bleibt wie im
//                   Voll-Check — nichts raten).
//
// FACHLICHE LEITPLANKEN (wie im Katalog): heuristische Hinweisliste, KEINE
// Anspruchsprüfung/-zusage. Alle neuen Texte sind als „prüfen" formuliert.
// Wortlaut unter juristischem Freigabevorbehalt.
//
// Datenpfad (fallweit, deutsche camelCase-Felder, EINE Stelle):
//   proAnalyse.sozialleistungenCheck = {
//     antworten: { <frageId>: 'ja'|'nein'|…, nettoHaushaltAngabe: '2400' },
//     bestaetigteSchritte: ['haushalt', …],   // mit „Weiter" bestätigt
//     schritt: 0–5,                           // zuletzt offener Schritt
//     erreichterSchritt: 0–5,                 // weitester erreichter Schritt
//     aktualisiertAm: ISO, abgeschlossenAm: ISO|null
//   }
// ─────────────────────────────────────────────────────────────────────────────

import { SOZIALLEISTUNGEN, sozialleistungsVollCheck } from './sozialleistungenKatalog.js';
import { FAMILIENSTAND_OPTIONEN } from '../../../../utils/personKataloge.js';

export const SL_CHECK_PFAD = 'proAnalyse.sozialleistungenCheck';

/** Schritte der Strecke (Reihenfolge = Ablauf). */
export const SL_SCHRITTE = [
  {
    id: 'haushalt',
    titel: 'Haushalt',
    untertitel: 'Familienstand',
    icon: 'tabler:users',
    einleitung:
      'Die Haushaltsdaten stammen aus der Akte. Bitte prüfen und mit „Weiter" bestätigen — Abweichungen im Bereich Antragsteller korrigieren, der Check liest sie von dort.'
  },
  {
    id: 'kinder',
    titel: 'Kinder',
    untertitel: 'Alleinerziehend',
    icon: 'tabler:baby-carriage',
    einleitung:
      'Kinder, Kindergeld und Elterngeld stammen aus dem Modul „Kinder & Familienleistungen". Ergänzend die Fragen zur Familiensituation beantworten.'
  },
  {
    id: 'einkommen',
    titel: 'Einkommen',
    untertitel: 'Erwerb & Bedarf',
    icon: 'tabler:wallet',
    einleitung:
      'Beschäftigung und Nettoeinkommen stammen aus der Akte. Die Fragen betreffen alle Personen im Haushalt.'
  },
  {
    id: 'wohnen',
    titel: 'Wohnen',
    untertitel: 'Wohnsituation',
    icon: 'tabler:home',
    einleitung: 'Die Wohnsituation entscheidet, ob Wohngeld als Miet- oder Lastenzuschuss zu prüfen ist.'
  },
  {
    id: 'lagen',
    titel: 'Besondere Lagen',
    untertitel: 'Pflege · Ausbildung',
    icon: 'tabler:heart-handshake',
    einleitung: 'Pflege, Erwerbsminderung, Ausbildung und Alter — jeweils für die Personen im Haushalt.'
  },
  {
    id: 'ergebnis',
    titel: 'Ergebnis',
    untertitel: 'Auswertung',
    icon: 'tabler:list-check',
    einleitung:
      'Auswertung aus Akte und Angaben — regelbasierte Hinweisliste, keine Anspruchsberechnung. Unbeantwortete Fragen bleiben „zu prüfen".'
  }
];

export const SL_SCHRITT_IDS = SL_SCHRITTE.map((s) => s.id);
const LETZTER_SCHRITT = SL_SCHRITTE.length - 1;

const JA_NEIN = [
  { wert: 'ja', label: 'Ja' },
  { wert: 'nein', label: 'Nein' }
];

/**
 * Fragen der Strecke. `sichtbar(ctx)` mit ctx = { kinderZahl, akteNetto,
 * akteErwartet, antworten } — Fragen, deren Antwort schon in der Akte steht,
 * sind ausgeblendet (nicht erneut abfragen).
 */
export const SL_FRAGEN = [
  /* ── Kinder ── */
  {
    id: 'geburtErwartet',
    schritt: 'kinder',
    text: 'Wird derzeit ein Kind erwartet?',
    hilfe: 'In der Akte ist kein erwartetes Kind erfasst. Ein erwartetes Kind bitte zusätzlich im Modul „Kinder & Familienleistungen" eintragen.',
    optionen: JA_NEIN,
    leistungen: ['elterngeld', 'mutterschaftsgeld'],
    sichtbar: (k) => !k.akteErwartet
  },
  {
    id: 'alleinerziehend',
    schritt: 'kinder',
    text: 'Ist der Antragsteller alleinerziehend — lebt das Kind also nicht mit dem anderen Elternteil im Haushalt?',
    hilfe: 'Vorbelegt aus Familienstand und Mitantragsteller der Akte — bitte bestätigen oder korrigieren.',
    optionen: JA_NEIN,
    leistungen: ['unterhaltsvorschuss', 'kindesunterhalt'],
    sichtbar: (k) => k.kinderZahl > 0
  },
  {
    id: 'unterhaltAndererElternteil',
    schritt: 'kinder',
    text: 'Zahlt der andere Elternteil Unterhalt für das Kind?',
    hilfe: 'Vorbelegt, wenn beim Kind in der Akte Unterhaltseinkünfte erfasst sind.',
    optionen: [
      { wert: 'regelmaessig', label: 'Ja, regelmäßig' },
      { wert: 'teilweise', label: 'Unregelmäßig oder zu wenig' },
      { wert: 'nein', label: 'Nein' }
    ],
    leistungen: ['unterhaltsvorschuss', 'kindesunterhalt'],
    sichtbar: (k) => k.kinderZahl > 0 && k.antworten.alleinerziehend === 'ja'
  },
  {
    id: 'elternteilVerstorben',
    schritt: 'kinder',
    text: 'Ist ein Elternteil eines Kindes im Haushalt verstorben?',
    optionen: JA_NEIN,
    leistungen: ['waisenrente'],
    sichtbar: (k) => k.kinderZahl > 0
  },

  /* ── Einkommen & Erwerb ── */
  {
    id: 'nettoHaushaltAngabe',
    schritt: 'einkommen',
    typ: 'betrag',
    text: 'Wie hoch ist das Nettoeinkommen des Haushalts (€ pro Monat)?',
    hilfe: 'In der Akte ist noch kein Nettoeinkommen erfasst. Der Wert dient nur diesem Check — die Einkommenserfassung bleibt im Bereich Einkommen.',
    leistungen: ['kinderzuschlag', 'wohngeld'],
    sichtbar: (k) => !(k.akteNetto > 0)
  },
  {
    id: 'arbeitslos',
    schritt: 'einkommen',
    text: 'Ist eine Person im Haushalt arbeitslos gemeldet oder wird es absehbar?',
    optionen: JA_NEIN,
    leistungen: ['alg1'],
    sichtbar: () => true
  },
  {
    id: 'arbeitsunfaehig',
    schritt: 'einkommen',
    text: 'Ist eine Person im Haushalt länger als sechs Wochen arbeitsunfähig?',
    optionen: JA_NEIN,
    leistungen: ['krankengeld'],
    sichtbar: () => true
  },
  {
    id: 'kurzarbeit',
    schritt: 'einkommen',
    text: 'Ist eine Person im Haushalt in Kurzarbeit?',
    optionen: JA_NEIN,
    leistungen: ['kurzarbeitergeld'],
    sichtbar: () => true
  },
  {
    id: 'lebensunterhaltGedeckt',
    schritt: 'einkommen',
    text: 'Deckt das Einkommen des Haushalts den laufenden Lebensunterhalt?',
    optionen: [
      { wert: 'ja', label: 'Ja' },
      { wert: 'nein', label: 'Nein' },
      { wert: 'unklar', label: 'Unklar' }
    ],
    leistungen: ['buergergeld', 'grundsicherung'],
    sichtbar: () => true
  },

  /* ── Wohnen ── */
  {
    id: 'wohnsituation',
    schritt: 'wohnen',
    text: 'Wie wohnt der Haushalt nach der Finanzierung?',
    hilfe: 'Vorbelegt aus der Nutzungsart des Finanzierungsobjekts, soweit erfasst.',
    optionen: [
      { wert: 'eigentum', label: 'Im eigenen, selbst genutzten Objekt' },
      { wert: 'miete', label: 'Zur Miete' },
      { wert: 'mietfrei', label: 'Ohne Miete und ohne Belastung (z. B. bei Angehörigen)' }
    ],
    leistungen: ['wohngeld'],
    sichtbar: () => true
  },

  /* ── Besondere Lagen ── */
  {
    id: 'pflegeImHaushalt',
    schritt: 'lagen',
    text: 'Wird eine Person im Haushalt zu Hause gepflegt (Pflegegrad 2 bis 5)?',
    optionen: JA_NEIN,
    leistungen: ['pflegegeld'],
    sichtbar: () => true
  },
  {
    id: 'erwerbsminderung',
    schritt: 'lagen',
    text: 'Liegt bei einer Person im Haushalt eine festgestellte oder beantragte Erwerbsminderung vor (z. B. infolge Krankheit oder Behinderung)?',
    optionen: JA_NEIN,
    leistungen: ['emRente', 'grundsicherung'],
    sichtbar: () => true
  },
  {
    id: 'ausbildung',
    schritt: 'lagen',
    text: 'Ist eine Person im Haushalt in Ausbildung oder im Studium?',
    optionen: JA_NEIN,
    leistungen: ['bafoegBab', 'waisenrente'],
    sichtbar: () => true
  },
  {
    id: 'rentenalter',
    schritt: 'lagen',
    text: 'Hat ein Antragsteller die Regelaltersgrenze erreicht?',
    hilfe: 'Vorbelegt aus dem Geburtsdatum der Antragsteller, soweit erfasst.',
    optionen: JA_NEIN,
    leistungen: ['grundsicherung'],
    sichtbar: () => true
  }
];

export const slFrage = (id) => SL_FRAGEN.find((f) => f.id === id) ?? null;

/** Leistungen, die ohne Frage allein aus Akte-Daten entschieden werden. */
export const SL_AKTE_LEISTUNGEN = [
  'kindergeld',
  'kinderzuschlag',
  'elterngeld',
  'mutterschaftsgeld',
  'landesfamiliengeld',
  'but'
];

/* ── Akte → Vorbelegung ──────────────────────────────────────────────────── */

/** Richtwerte der Vorbelegung „Regelaltersgrenze" (Jahre). Unter 65 ist sie
 *  für alle heute Erwerbstätigen sicher nicht erreicht, ab 67 sicher erreicht;
 *  dazwischen hängt sie vom Jahrgang ab → keine Vorbelegung. */
export const RENTENALTER_SICHER = 67;
export const RENTENALTER_SICHER_NICHT = 65;

const PARTNER_FAMILIENSTAENDE = ['VERHEIRATET', 'LEBENSPARTNERSCHAFT'];

const leer = (w) => w === undefined || w === null || w === '';

function kinderDerAkte(akte) {
  return Array.isArray(akte?.kinder) ? akte.kinder : [];
}

/**
 * Vorbelegung der Fragen aus bereits erfassten Akte-Daten.
 *
 * @param {object} akte  Fakten aus der Akte (siehe SozialleistungenBlock.jsx)
 * @returns {Record<string, string>}
 */
export function slVorbelegung(akte) {
  const v = {};
  const kinder = kinderDerAkte(akte);
  const at = Array.isArray(akte?.antragsteller) ? akte.antragsteller : [];
  const beschaeft = at.map((a) => a?.beschaeftigung).filter(Boolean);

  if (kinder.some((k) => k?.erwartet === true)) v.geburtErwartet = 'ja';

  if (kinder.length > 0) {
    if (akte?.at2Vorhanden) v.alleinerziehend = 'nein';
    else if (PARTNER_FAMILIENSTAENDE.includes(akte?.familienstand)) v.alleinerziehend = 'nein';
    // Wie die bisherige Heuristik (alleinerziehendVermutet = kein AT2).
    else v.alleinerziehend = 'ja';
  }
  // EP2-Kinderfeld ismaintenance/maintenance = Unterhaltseinkünfte für das Kind.
  if (kinder.some((k) => k?.unterhalt === true)) v.unterhaltAndererElternteil = 'regelmaessig';

  if (beschaeft.includes('arbeitslos')) v.arbeitslos = 'ja';
  if (beschaeft.includes('student') || beschaeft.includes('azubi')) v.ausbildung = 'ja';

  const alter = at.map((a) => a?.alter);
  if (alter.some((x) => typeof x === 'number' && x >= RENTENALTER_SICHER)) v.rentenalter = 'ja';
  else if (
    alter.length > 0 &&
    alter.every((x) => typeof x === 'number' && x < RENTENALTER_SICHER_NICHT)
  ) {
    v.rentenalter = 'nein';
  }

  if (['EIGENGENUTZT', 'TEILVERMIETET'].includes(akte?.objektNutzung)) v.wohnsituation = 'eigentum';

  return v;
}

/**
 * Wirksame Antworten = Vorbelegung aus der Akte, überschrieben durch jede
 * gespeicherte Angabe des Vermittlers.
 *
 * @returns {{ werte: Record<string,string>, quellen: Record<string,'akte'|'angabe'> }}
 */
export function slAntworten(akte, gespeichert) {
  const vorbelegt = slVorbelegung(akte);
  const werte = { ...vorbelegt };
  const quellen = {};
  Object.keys(vorbelegt).forEach((id) => {
    quellen[id] = 'akte';
  });
  Object.entries(gespeichert && typeof gespeichert === 'object' ? gespeichert : {}).forEach(
    ([id, wert]) => {
      if (!slFrage(id) || leer(wert)) return;
      werte[id] = wert;
      quellen[id] = 'angabe';
    }
  );

  return { werte, quellen };
}

/**
 * Lage für den bestehenden Regelkern (sozialleistungsVollCheck) aus Akte und
 * wirksamen Antworten.
 */
export function slLage(akte, antworten = {}) {
  const a = antworten ?? {};
  const kinder = kinderDerAkte(akte).map((k) => ({
    alter: typeof k?.alter === 'number' ? k.alter : null,
    erwartet: k?.erwartet === true
  }));
  if (a.geburtErwartet === 'ja' && !kinder.some((k) => k.erwartet)) {
    kinder.push({ alter: null, erwartet: true });
  }
  const akteNetto = Number(akte?.nettoHaushalt) || 0;
  const angabeNetto = Number(String(a.nettoHaushaltAngabe ?? '').replace(',', '.')) || 0;

  return {
    kinder,
    nettoHaushalt: akteNetto > 0 ? akteNetto : Math.max(0, angabeNetto),
    kindergeldErfasst: akte?.kindergeldErfasst === true,
    elterngeldErfasst: akte?.elterngeldErfasst === true,
    alleinerziehendVermutet: leer(a.alleinerziehend)
      ? !akte?.at2Vorhanden
      : a.alleinerziehend === 'ja',
    erfassteTypen: Array.isArray(akte?.erfassteTypen) ? akte.erfassteTypen : []
  };
}

/** Kontext für `sichtbar()` der Fragen. */
export function slFragenKontext(akte, antworten = {}) {
  const lage = slLage(akte, antworten);

  return {
    kinderZahl: lage.kinder.length,
    akteNetto: Number(akte?.nettoHaushalt) || 0,
    akteErwartet: kinderDerAkte(akte).some((k) => k?.erwartet === true),
    antworten: antworten ?? {}
  };
}

/** Sichtbare Fragen eines Schritts. */
export function slFragenFuerSchritt(schrittId, akte, antworten = {}) {
  const ctx = slFragenKontext(akte, antworten);

  return SL_FRAGEN.filter((f) => f.schritt === schrittId && f.sichtbar(ctx));
}

/** Sichtbare, noch unbeantwortete Fragen eines Schritts. */
export function slOffeneFragen(schrittId, akte, antworten = {}) {
  return slFragenFuerSchritt(schrittId, akte, antworten).filter((f) => leer(antworten?.[f.id]));
}

/* ── Regelkern des geführten Checks ──────────────────────────────────────── */

const empfohlen = (grund) => ({ status: 'empfohlen', grund });
const pruefen = (grund) => ({ status: 'pruefen', grund });
const nicht = (grund) => ({ status: 'unwahrscheinlich', grund });
const erfasst = (grund) => ({ status: 'erfasst', grund });

/** Ja/Nein-Frage → empfohlen/nicht einschlägig; unbeantwortet → null. */
const jaNeinRegel = (frageId, jaGrund, neinGrund) => (k) =>
  k.a[frageId] === 'ja' ? empfohlen(jaGrund) : k.a[frageId] === 'nein' ? nicht(neinGrund) : null;

/**
 * Regeln je Leistung. Rückgabe null = Ergebnis des Voll-Checks bleibt.
 * k = { a (wirksame Antworten), akte, lage, kinderZahl, erwartet, basis (Eintrag) }
 */
const GEFUEHRTE_REGELN = {
  kindergeld: (k) =>
    k.kinderZahl > 0 && k.lage.kindergeldErfasst
      ? erfasst('Kindergeld ist im Modul „Kinder & Familienleistungen" erfasst.')
      : null,

  elterngeld: (k) =>
    k.lage.elterngeldErfasst
      ? erfasst('Elterngeld ist im Modul „Kinder & Familienleistungen" erfasst.')
      : null,

  mutterschaftsgeld: (k) =>
    k.erwartet ? empfohlen('Geburt erwartet — Mutterschaftsgeld in den Schutzfristen prüfen.') : null,

  wohngeld: (k) => {
    if (k.a.wohnsituation === 'mietfrei') {
      return nicht(
        'Laut Angabe weder Miete noch Belastung aus selbst genutztem Eigentum — Wohngeld setzt Wohnkosten voraus.'
      );
    }
    if (k.a.wohnsituation === 'miete' && k.basis.status === 'empfohlen') {
      return empfohlen('Einkommen im Wohngeld-Prüfkorridor — bei Miete als Mietzuschuss prüfen.');
    }

    return null;
  },

  unterhaltsvorschuss: (k) => {
    if (k.kinderZahl === 0) return null;
    if (k.a.alleinerziehend === 'nein') {
      return nicht(
        'Laut Angabe nicht alleinerziehend — Unterhaltsvorschuss setzt voraus, dass das Kind bei nur einem Elternteil lebt.'
      );
    }
    if (k.a.alleinerziehend !== 'ja') return null;
    if (k.a.unterhaltAndererElternteil === 'regelmaessig') {
      return nicht(
        'Der andere Elternteil zahlt laut Angabe regelmäßig Unterhalt — Unterhaltsvorschuss kommt nur bei ausbleibendem oder zu geringem Unterhalt in Betracht.'
      );
    }
    if (['teilweise', 'nein'].includes(k.a.unterhaltAndererElternteil)) {
      return empfohlen(
        'Alleinerziehend, Unterhalt bleibt aus oder ist zu gering — Unterhaltsvorschuss beim Jugendamt prüfen.'
      );
    }

    return empfohlen(
      'Alleinerziehend angegeben — Unterhaltsvorschuss prüfen, falls der andere Elternteil keinen oder zu wenig Unterhalt zahlt.'
    );
  },

  kindesunterhalt: (k) => {
    if (k.kinderZahl === 0) return null;
    if (kinderDerAkte(k.akte).some((x) => x?.unterhalt === true)) {
      return erfasst('Unterhaltseinkünfte sind beim Kind in der Akte erfasst.');
    }
    if (k.a.alleinerziehend === 'nein') {
      return pruefen(
        'Nicht alleinerziehend — Unterhalt für Kinder aus früheren Beziehungen im Gespräch klären.'
      );
    }
    if (k.a.alleinerziehend !== 'ja') return null;
    if (['regelmaessig', 'teilweise'].includes(k.a.unterhaltAndererElternteil)) {
      return empfohlen(
        'Laufender Unterhalt des anderen Elternteils — mit Titel oder Nachweis erfassen (von vielen Banken als Einkommen anerkannt).'
      );
    }
    if (k.a.unterhaltAndererElternteil === 'nein') {
      return pruefen(
        'Laut Angabe kein laufender Unterhalt — Anspruch und Titel gegenüber dem anderen Elternteil im Gespräch klären.'
      );
    }

    return empfohlen(
      'Alleinerziehend angegeben — laufenden Unterhalt des anderen Elternteils erfassen (mit Titel oft bankanerkannt).'
    );
  },

  waisenrente: (k) => {
    if (k.kinderZahl > 0) {
      if (k.a.elternteilVerstorben === 'ja') {
        return empfohlen(
          'Ein Elternteil eines Kindes ist laut Angabe verstorben — Waisen- bzw. Halbwaisenrente prüfen.'
        );
      }
      if (k.a.elternteilVerstorben === 'nein') {
        return nicht('Laut Angabe ist kein Elternteil der Kinder verstorben.');
      }

      return null;
    }
    if (k.a.ausbildung === 'ja') {
      return pruefen(
        'Ausbildung angegeben — Waisenrente kommt bei Tod eines Elternteils auch für junge Erwachsene in Ausbildung in Betracht; im Gespräch klären.'
      );
    }
    if (k.a.ausbildung === 'nein') return nicht('Keine Kinder im Haushalt erfasst.');

    return null;
  },

  buergergeld: (k) => {
    if (k.a.lebensunterhaltGedeckt === 'nein') {
      return empfohlen(
        'Einkommen deckt laut Angabe den Lebensunterhalt nicht — ergänzendes Bürgergeld prüfen.'
      );
    }
    if (k.a.lebensunterhaltGedeckt === 'ja') {
      return nicht('Lebensunterhalt laut Angabe aus eigenem Einkommen gedeckt.');
    }
    if (k.a.lebensunterhaltGedeckt === 'unklar') {
      return pruefen('Bedarfsdeckung unklar — Einkommen und Bedarf im Gespräch klären.');
    }

    return null;
  },

  grundsicherung: (k) => {
    if (k.a.rentenalter === 'nein' && k.a.erwerbsminderung === 'nein') {
      return nicht('Weder Regelaltersgrenze erreicht noch Erwerbsminderung angegeben.');
    }
    const alterOderEm = k.a.rentenalter === 'ja' || k.a.erwerbsminderung === 'ja';
    if (alterOderEm && k.a.lebensunterhaltGedeckt === 'nein') {
      return empfohlen(
        'Regelaltersgrenze bzw. Erwerbsminderung und nicht gedeckter Lebensunterhalt — Grundsicherung (SGB XII) prüfen.'
      );
    }
    if (alterOderEm && k.a.lebensunterhaltGedeckt === 'ja') {
      return nicht('Lebensunterhalt laut Angabe gedeckt.');
    }

    return null;
  },

  alg1: jaNeinRegel(
    'arbeitslos',
    'Arbeitslosigkeit angegeben — Anspruch und Bezugsdauer beim Arbeitslosengeld I prüfen.',
    'Laut Angabe ist niemand im Haushalt arbeitslos.'
  ),
  krankengeld: jaNeinRegel(
    'arbeitsunfaehig',
    'Arbeitsunfähigkeit über sechs Wochen angegeben — Krankengeld der Krankenkasse prüfen.',
    'Laut Angabe keine längere Arbeitsunfähigkeit im Haushalt.'
  ),
  kurzarbeitergeld: jaNeinRegel(
    'kurzarbeit',
    'Kurzarbeit angegeben — Kurzarbeitergeld prüfen und in der Haushaltsrechnung als befristet behandeln.',
    'Laut Angabe keine Kurzarbeit im Haushalt.'
  ),
  pflegegeld: jaNeinRegel(
    'pflegeImHaushalt',
    'Häusliche Pflege mit Pflegegrad 2 bis 5 angegeben — Pflegegeld der Pflegekasse prüfen.',
    'Laut Angabe wird niemand im Haushalt zu Hause gepflegt.'
  ),
  emRente: jaNeinRegel(
    'erwerbsminderung',
    'Erwerbsminderung angegeben — Erwerbsminderungsrente und deren Befristung prüfen.',
    'Laut Angabe keine Erwerbsminderung im Haushalt.'
  ),
  bafoegBab: jaNeinRegel(
    'ausbildung',
    'Ausbildung bzw. Studium angegeben — BAföG bzw. Berufsausbildungsbeihilfe prüfen.',
    'Laut Angabe niemand in Ausbildung oder Studium.'
  ),

  landesfamiliengeld: (k) =>
    k.kinderZahl === 0
      ? nicht('Keine Kinder im Haushalt erfasst.')
      : pruefen('Länderspezifische Leistung — Bundesland und Alter der Kinder im Gespräch klären.')
};

/** BuT setzt KiZ, Wohngeld oder Bürgergeld voraus — daher nach den anderen. */
const BUT_VORAUSSETZUNGEN = ['kinderzuschlag', 'wohngeld', 'buergergeld'];

function butRegel(kinderZahl, statusVon) {
  if (kinderZahl === 0) return nicht('Keine Kinder im Haushalt erfasst.');
  const stati = BUT_VORAUSSETZUNGEN.map(statusVon);
  if (stati.some((s) => s === 'empfohlen' || s === 'erfasst')) {
    return empfohlen(
      'Kinderzuschlag, Wohngeld oder Bürgergeld kommt in Frage — Bildung & Teilhabe für die Kinder zusammen damit prüfen.'
    );
  }
  if (stati.every((s) => s === 'unwahrscheinlich')) {
    return nicht(
      'Kinderzuschlag, Wohngeld und Bürgergeld sind nach den Angaben nicht einschlägig — Bildung & Teilhabe setzt einen dieser Bezüge voraus.'
    );
  }

  return null;
}

/**
 * Geführter Anspruchs-Check über ALLE Katalog-Leistungen.
 *
 * @param {object} akte       Akte-Fakten (siehe SozialleistungenBlock.jsx)
 * @param {object} antworten  WIRKSAME Antworten (slAntworten(...).werte)
 * @returns {Array<{typ,name,recht,traeger,status,grund}>}  Katalog-Reihenfolge
 */
export function sozialleistungsGefuehrterCheck(akte, antworten = {}) {
  const a = antworten ?? {};
  const lage = slLage(akte, a);
  const kinderZahl = lage.kinder.length;
  const erwartet = lage.kinder.some((x) => x.erwartet);

  const ergebnis = sozialleistungsVollCheck(lage).map((eintrag) => {
    if (eintrag.status === 'erfasst' || eintrag.typ === 'but') return eintrag;
    const regel = GEFUEHRTE_REGELN[eintrag.typ];
    const neu = regel ? regel({ a, akte, lage, kinderZahl, erwartet, basis: eintrag }) : null;

    return neu ? { ...eintrag, ...neu } : eintrag;
  });

  const statusVon = (typ) => ergebnis.find((e) => e.typ === typ)?.status;

  return ergebnis.map((eintrag) => {
    if (eintrag.typ !== 'but' || eintrag.status === 'erfasst') return eintrag;
    const neu = butRegel(kinderZahl, statusVon);

    return neu ? { ...eintrag, ...neu } : eintrag;
  });
}

/* ── Ergebnis-Darstellung ─────────────────────────────────────────────────── */

/** Gruppen des Ergebnis-Schritts (Reihenfolge = Anzeige). */
export const SL_ERGEBNIS_GRUPPEN = [
  {
    status: 'empfohlen',
    titel: 'In Frage kommend',
    unterzeile: 'Nach den Angaben prüfenswert — Anspruch mit dem Kunden prüfen.',
    icon: 'tabler:circle-check'
  },
  {
    status: 'pruefen',
    titel: 'Zu prüfen',
    unterzeile: 'Aus Akte und Angaben nicht entscheidbar — im Gespräch klären.',
    icon: 'tabler:help-circle'
  },
  {
    status: 'unwahrscheinlich',
    titel: 'Nicht einschlägig',
    unterzeile: 'Nach den Angaben nicht zutreffend.',
    icon: 'tabler:circle-minus'
  },
  {
    status: 'erfasst',
    titel: 'Bereits erfasst',
    unterzeile: 'In der Akte bereits erfasst.',
    icon: 'tabler:checks'
  }
];

export function slErgebnisGruppen(liste) {
  const zeilen = Array.isArray(liste) ? liste : [];

  return SL_ERGEBNIS_GRUPPEN.map((g) => ({
    ...g,
    zeilen: zeilen.filter((z) => z.status === g.status)
  }));
}

/** Zählung je Status (Kurzstand über der Strecke). */
export function slErgebnisZaehlung(liste) {
  const z = { empfohlen: 0, pruefen: 0, unwahrscheinlich: 0, erfasst: 0 };
  (Array.isArray(liste) ? liste : []).forEach((e) => {
    if (z[e.status] !== undefined) z[e.status] += 1;
  });

  return z;
}

/* ── Akte-Anzeige je Schritt („Aus der Akte — bestätigen") ───────────────── */

const euro = (n) => `${Math.round(Number(n) || 0).toLocaleString('de-DE')} €`;
const NUTZUNG_LABEL = {
  EIGENGENUTZT: 'selbst genutzt',
  TEILVERMIETET: 'teilweise vermietet',
  VERMIETET: 'vermietet (Kapitalanlage)'
};

function familienstandLabel(wert) {
  return FAMILIENSTAND_OPTIONEN.find((o) => o.wert === wert)?.label ?? '';
}

/**
 * Anzeigezeilen der Akte-Daten je Schritt.
 * @returns {Array<{label: string, wert: string}>}
 */
export function slAkteZeilen(schrittId, akte) {
  const at = Array.isArray(akte?.antragsteller) ? akte.antragsteller : [];
  const kinder = kinderDerAkte(akte);
  const at1 = at.find((x) => x?.rolle === 'AT1');
  const at2 = at.find((x) => x?.rolle === 'AT2');

  if (schrittId === 'haushalt') {
    return [
      { label: 'Antragsteller 1', wert: at1?.name || 'Name nicht erfasst' },
      {
        label: 'Familienstand',
        wert: familienstandLabel(akte?.familienstand) || 'nicht erfasst'
      },
      {
        label: 'Mitantragsteller (AT2)',
        wert: akte?.at2Vorhanden ? at2?.name || 'erfasst' : 'keiner erfasst'
      },
      { label: 'Kinder im Haushalt', wert: String(kinder.length) },
      {
        label: 'Personen im Haushalt (Antragsteller und Kinder)',
        wert: String(1 + (akte?.at2Vorhanden ? 1 : 0) + kinder.length)
      }
    ];
  }

  if (schrittId === 'kinder') {
    const zeilen = kinder.length
      ? kinder.map((k, i) => ({
          label: k?.name || `Kind ${i + 1}`,
          wert:
            (k?.erwartet
              ? 'erwartet'
              : typeof k?.alter === 'number'
                ? `${k.alter} ${k.alter === 1 ? 'Jahr' : 'Jahre'}`
                : 'Alter nicht erfasst') + (k?.unterhalt ? ' · Unterhalt erfasst' : '')
        }))
      : [{ label: 'Kinder', wert: 'keine erfasst' }];

    return [
      ...zeilen,
      { label: 'Kindergeld', wert: akte?.kindergeldErfasst ? 'erfasst' : 'nicht erfasst' },
      { label: 'Elterngeld', wert: akte?.elterngeldErfasst ? 'erfasst' : 'nicht erfasst' }
    ];
  }

  if (schrittId === 'einkommen') {
    const netto = Number(akte?.nettoHaushalt) || 0;

    return [
      ...at.map((x) => ({
        label: `${x.rolle} · ${x.beschaeftigungLabel || 'Beschäftigung nicht erfasst'}`,
        wert: Number(x.netto) > 0 ? `${euro(x.netto)} netto / Monat` : 'kein Netto erfasst'
      })),
      { label: 'Haushaltsnetto', wert: netto > 0 ? `${euro(netto)} / Monat` : 'nicht erfasst' }
    ];
  }

  if (schrittId === 'wohnen') {
    return [
      {
        label: 'Nutzung des Finanzierungsobjekts',
        wert: NUTZUNG_LABEL[akte?.objektNutzung] ?? 'nicht erfasst'
      }
    ];
  }

  if (schrittId === 'lagen') {
    return at.map((x) => ({
      label: `Alter ${x.rolle}`,
      wert: typeof x.alter === 'number' ? `${x.alter} Jahre` : 'Geburtsdatum nicht erfasst'
    }));
  }

  return [];
}

/* ── Gespeicherter Stand (Wiederaufnahme) ────────────────────────────────── */

const klemme = (n) => Math.min(LETZTER_SCHRITT, Math.max(0, Number.isInteger(n) ? n : 0));

/** Gespeicherten Stand normalisieren (fehlende/kaputte Werte → Startzustand). */
export function slStand(roh) {
  const s = roh && typeof roh === 'object' ? roh : {};
  const schritt = klemme(s.schritt);

  return {
    antworten: s.antworten && typeof s.antworten === 'object' ? { ...s.antworten } : {},
    bestaetigteSchritte: Array.isArray(s.bestaetigteSchritte)
      ? s.bestaetigteSchritte.filter((id) => SL_SCHRITT_IDS.includes(id))
      : [],
    schritt,
    erreichterSchritt: Math.max(schritt, klemme(s.erreichterSchritt)),
    aktualisiertAm: s.aktualisiertAm ?? null,
    abgeschlossenAm: s.abgeschlossenAm ?? null
  };
}

/** Eine Antwort setzen (unbekannte Frage → Stand unverändert). */
export function slAntwortSetzen(stand, frageId, wert, jetzt) {
  const s = slStand(stand);
  if (!slFrage(frageId)) return s;

  return { ...s, antworten: { ...s.antworten, [frageId]: wert }, aktualisiertAm: jetzt };
}

/**
 * Schritt wechseln. `bestaetigen` (Knopf „Weiter") hakt den aktuellen Schritt
 * ab; der Sprung in den Ergebnis-Schritt per „Weiter" schließt den Check ab.
 * Direktsprünge (Stepper) gehen nur bis zum weitesten erreichten Schritt —
 * wie in der Onboarding-Strecke.
 */
export function slSchrittWechseln(stand, ziel, { bestaetigen = false } = {}, jetzt) {
  const s = slStand(stand);
  const zielIndex = klemme(ziel);
  if (!bestaetigen && zielIndex > s.erreichterSchritt) return s;

  const aktuelleId = SL_SCHRITT_IDS[s.schritt];
  const bestaetigteSchritte =
    bestaetigen && !s.bestaetigteSchritte.includes(aktuelleId)
      ? [...s.bestaetigteSchritte, aktuelleId]
      : s.bestaetigteSchritte;
  const abschluss = bestaetigen && zielIndex === LETZTER_SCHRITT;

  return {
    ...s,
    bestaetigteSchritte,
    schritt: zielIndex,
    erreichterSchritt: Math.max(s.erreichterSchritt, zielIndex),
    aktualisiertAm: jetzt,
    abgeschlossenAm: abschluss ? jetzt : s.abgeschlossenAm
  };
}

/** Check neu beginnen (erfasste Leistungen bleiben unberührt). */
export function slZuruecksetzen(jetzt) {
  return { ...slStand(null), aktualisiertAm: jetzt };
}

/** Plausibilitäts-Hilfe für den Assertionslauf: alle Katalog-Typen. */
export const SL_KATALOG_TYPEN = SOZIALLEISTUNGEN.map((s) => s.typ);
