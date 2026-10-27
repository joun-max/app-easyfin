// ─────────────────────────────────────────────────────────────────────────────
// Sozialleistungen — Katalog + regelbasierter Anspruchs-Check.
//
// MARTINS AUFTRAG (wörtlich, 06.08.2026): „liste hier alle Sozialleistungen
// auf die einhaushalt beziehen könnte, sodass wir sie auch erfassen können,
// falls jemandem sozialleistungen zustehen sollten aufgrund der einkommens und
// gesamtsituation sollte eine automatische empfehlung folgen, erstelle dafür
// ein tool zur Beratung in diesem abschnitt"
//
// REINE DATEI OHNE I/O — Browser (SozialleistungenBlock) und Assertionslauf
// (scripts/sozialleistungenAssertions.mjs) importieren dieselben Regeln.
//
// FACHLICHE LEITPLANKEN:
//   · Der Check ist eine HEURISTISCHE Beratungs-Hinweisliste („prüfen"), KEINE
//     Anspruchsberechnung — echte Ansprüche hängen von Bedarfsgemeinschaft,
//     Vermögen, Miete/Belastung u. v. m. ab. Alle Schwellen sind benannte
//     Richtwert-Konstanten mit Kommentar.
//   · Wortlaut unter juristischem Freigabevorbehalt (wie die Kurzgutachten).
//   · `bankUeblich` beschreibt, ob Banken die Leistung ÜBLICHERWEISE als
//     Einkommen anrechnen — je Bank abweichend (Bibi-Bankwissen schlägt das).
// ─────────────────────────────────────────────────────────────────────────────

// Pfad-Wurzel = EK aus einkommenRechnen.js ('proAnalyse.einkommen'). Bewusst
// als Literal statt Import (30.09.2026): einkommenRechnen.js importiert seit
// 21.08. endungslos ('../../feldWerkzeuge') und ist im reinen Node-ESM-
// Assertionslauf nicht mehr ladbar — `npm run test:sozialleistungen` brach
// dadurch schon beim Import ab. Der Katalog bleibt so ohne Bundler prüfbar;
// die Gleichheit des Pfads sichert scripts/sozialleistungenAssertions.mjs.
const EK = 'proAnalyse.einkommen';

/** Erfasste Leistungen des Haushalts:
 *  [{ typ, betragMonat, empfaenger: 'AT1'|'AT2'|'kind', imNettoEnthalten }] */
export const SL_PFAD = `${EK}.sozialleistungen`;

/** Vollständiger Haushalts-Katalog (Deutschland, Stand 01/2026). */
export const SOZIALLEISTUNGEN = [
  {
    typ: 'kindergeld',
    name: 'Kindergeld',
    recht: '§§ 62 ff., 66 EStG',
    traeger: 'Familienkasse der Agentur für Arbeit',
    kurz: '259 € je Kind und Monat (ab 01.01.2026); bei Beamten als Familienzuschlag in den Bezügen.',
    bankUeblich: 'ja'
  },
  {
    typ: 'kinderzuschlag',
    name: 'Kinderzuschlag (KiZ)',
    recht: '§ 6a BKGG',
    traeger: 'Familienkasse',
    kurz: 'Bis 297 € je Kind für erwerbstätige Eltern mit geringem Einkommen — einkommensabhängig.',
    bankUeblich: 'teils'
  },
  {
    typ: 'wohngeld',
    name: 'Wohngeld / Lastenzuschuss',
    recht: 'WoGG (§ 7: Lastenzuschuss für Eigentümer)',
    traeger: 'Wohngeldstelle der Gemeinde',
    kurz: 'Zuschuss zu Miete ODER Belastung selbstgenutzten Eigentums — für Baufi der Lastenzuschuss.',
    bankUeblich: 'teils'
  },
  {
    typ: 'elterngeld',
    name: 'Elterngeld (Basis/Plus)',
    recht: 'BEEG',
    traeger: 'Elterngeldstelle des Landes',
    kurz: '65–100 % des wegfallenden Nettos (300–1.800 €), bis 14 Basis-Monate je Kind.',
    bankUeblich: 'teils'
  },
  {
    typ: 'mutterschaftsgeld',
    name: 'Mutterschaftsgeld',
    recht: '§ 24i SGB V · § 19 MuSchG',
    traeger: 'Krankenkasse + Arbeitgeberzuschuss',
    kurz: 'In den Schutzfristen vor/nach der Geburt — befristet.',
    bankUeblich: 'nein'
  },
  {
    typ: 'unterhaltsvorschuss',
    name: 'Unterhaltsvorschuss',
    recht: 'UhVorschG',
    traeger: 'Jugendamt',
    kurz: 'Für Alleinerziehende, wenn der andere Elternteil nicht/zu wenig Unterhalt zahlt.',
    bankUeblich: 'teils'
  },
  {
    typ: 'kindesunterhalt',
    name: 'Kindes-/Trennungsunterhalt',
    recht: '§§ 1601 ff. BGB (privatrechtlich)',
    traeger: 'unterhaltspflichtiger Elternteil',
    kurz: 'Laufender Unterhalt — mit Titel/Nachweis von vielen Banken als Einkommen anerkannt.',
    bankUeblich: 'teils'
  },
  {
    typ: 'buergergeld',
    name: 'Bürgergeld',
    recht: 'SGB II',
    traeger: 'Jobcenter',
    kurz: 'Grundsicherung für Erwerbsfähige — von Banken nicht als Einkommen anerkannt.',
    bankUeblich: 'nein'
  },
  {
    typ: 'grundsicherung',
    name: 'Grundsicherung im Alter / bei Erwerbsminderung',
    recht: 'SGB XII',
    traeger: 'Sozialamt',
    kurz: 'Für dauerhaft voll Erwerbsgeminderte und Ältere mit geringer Rente.',
    bankUeblich: 'nein'
  },
  {
    typ: 'alg1',
    name: 'Arbeitslosengeld I',
    recht: 'SGB III',
    traeger: 'Agentur für Arbeit',
    kurz: '60/67 % des Netto-Entgelts, befristet (i. d. R. 12–24 Monate).',
    bankUeblich: 'nein'
  },
  {
    typ: 'krankengeld',
    name: 'Krankengeld',
    recht: 'SGB V',
    traeger: 'Krankenkasse',
    kurz: 'Ab der 7. AU-Woche, max. 78 Wochen — befristete Lohnersatzleistung.',
    bankUeblich: 'nein'
  },
  {
    typ: 'kurzarbeitergeld',
    name: 'Kurzarbeitergeld',
    recht: 'SGB III',
    traeger: 'Agentur für Arbeit (über Arbeitgeber)',
    kurz: 'Befristeter Entgeltersatz bei Arbeitsausfall — in der Haushaltsrechnung kritisch.',
    bankUeblich: 'nein'
  },
  {
    typ: 'pflegegeld',
    name: 'Pflegegeld',
    recht: 'SGB XI',
    traeger: 'Pflegekasse',
    kurz: 'Bei häuslicher Pflege (Pflegegrad 2–5) — bei Dauerhaftigkeit teils anrechenbar.',
    bankUeblich: 'teils'
  },
  {
    typ: 'emRente',
    name: 'Erwerbsminderungsrente',
    recht: 'SGB VI',
    traeger: 'Deutsche Rentenversicherung',
    kurz: 'Bei unbefristeter Bewilligung von vielen Banken als Einkommen anerkannt.',
    bankUeblich: 'teils'
  },
  {
    typ: 'waisenrente',
    name: 'Waisen-/Halbwaisenrente',
    recht: 'SGB VI',
    traeger: 'Deutsche Rentenversicherung',
    kurz: 'Für Kinder verstorbener Versicherter — bis 18/25 (Ausbildung).',
    bankUeblich: 'teils'
  },
  {
    typ: 'bafoegBab',
    name: 'BAföG / Berufsausbildungsbeihilfe',
    recht: 'BAföG · § 56 SGB III',
    traeger: 'BAföG-Amt / Agentur für Arbeit',
    kurz: 'Ausbildungsförderung — als teils rückzahlbares Darlehen kein Bank-Einkommen.',
    bankUeblich: 'nein'
  },
  {
    typ: 'but',
    name: 'Bildung & Teilhabe (BuT)',
    recht: '§ 28 SGB II',
    traeger: 'Jobcenter / Kommune',
    kurz: 'Sachleistungen für Kinder (Schulbedarf, Mittagessen, Vereine) neben KiZ/Wohngeld/Bürgergeld.',
    bankUeblich: 'nein'
  },
  {
    typ: 'landesfamiliengeld',
    name: 'Landes-Familiengeld',
    recht: 'Landesrecht (z. B. Bayerisches Familiengeld)',
    traeger: 'Zentrum Bayern Familie und Soziales u. a.',
    kurz: 'Länderspezifische Familienleistungen zusätzlich zum Kindergeld.',
    bankUeblich: 'teils'
  }
];

export const slKatalogEintrag = (typ) => SOZIALLEISTUNGEN.find((s) => s.typ === typ) ?? null;

/* ── Richtwerte des Empfehlungs-Checks (HEURISTIK, keine Anspruchsprüfung) ──
   Bewusst grob und konservativ formuliert: der Check soll den Vermittler auf
   PRÜFENSWERTE Leistungen stoßen, nicht Ansprüche berechnen. */

/** KiZ-Prüfempfehlung: Haushaltsnetto (ohne Kindergeld) unter Sockel + je Kind. */
export const KIZ_SOCKEL = 2200; // € — grober Korridor für 0 Kinder
export const KIZ_JE_KIND = 450; // € je Kind zusätzlich

/** Wohngeld-/Lastenzuschuss-Prüfempfehlung: Netto unter Sockel + je Kind. */
export const WOHNGELD_SOCKEL = 2000; // €
export const WOHNGELD_JE_KIND = 500; // €

/** Elterngeld-Fenster: Kind unter diesem Alter (Jahre) oder erwartet. */
export const ELTERNGELD_ALTER_MAX = 1;

/**
 * Regelbasierter Sozialleistungs-Check.
 *
 * @param {{
 *   kinder: Array<{alter?: number|null, erwartet?: boolean}>,
 *   nettoHaushalt: number,          // Summe AT-Netto €/Monat (0 = unbekannt)
 *   kindergeldErfasst: boolean,     // Summe > 0 oder in Bezügen (Beamte)
 *   elterngeldErfasst: boolean,
 *   alleinerziehendVermutet: boolean,
 *   erfassteTypen: string[]         // bereits im Tool erfasste Leistungen
 * }} lage
 * @returns {Array<{typ: string, name: string, grund: string}>}
 */
/**
 * Stand der kuratierten amtlichen Eckwerte in diesem Katalog (Kindergeldsatz,
 * KiZ-Höchstbetrag, Prüfkorridore). WICHTIG: Es gibt KEINE offene Echtzeit-
 * Schnittstelle der Ämter für Anspruchs- oder Leistungsdaten — BA-Familienkasse,
 * Wohngeldstellen und Jugendämter bieten Dritten keinen Datenabruf (Sozial-
 * geheimnis, § 35 SGB I). „Aktualisierte Daten der Ämter" heißt deshalb:
 * kuratierte Eckwerte mit Standdatum + Rechtsquelle je Leistung; Bescheide
 * liefert der Kunde (Portal-Upload), die KI-Auslese übernimmt die Werte.
 */
export const SL_ECKWERTE_STAND = '01.01.2026';

/**
 * Automatischer Anspruchs-Check über ALLE Katalog-Leistungen (Martin 11.08.:
 * „alle Leistungen abfragen und prüfen in einem automatisierten verfahren").
 *
 * Baut auf sozialleistungsCheck() auf und bewertet zusätzlich jede übrige
 * Leistung — Ergebnis je Katalogeintrag:
 *   'erfasst'          bereits im Tool erfasst
 *   'empfohlen'        Regel schlägt an → sehr wahrscheinlich prüfwürdig
 *   'unwahrscheinlich' Merkmale sprechen klar dagegen (mit Grund)
 *   'pruefen'          keine automatische Regel möglich → manuell klären
 *
 * @param {Parameters<typeof sozialleistungsCheck>[0]} lage
 * @returns {Array<{typ:string,name:string,status:string,grund:string,recht:string,traeger:string}>}
 */
export function sozialleistungsVollCheck(lage) {
  const kinder = Array.isArray(lage?.kinder) ? lage.kinder : [];
  const kinderZahl = kinder.length;
  const netto = Number(lage?.nettoHaushalt) || 0;
  const erfasst = new Set(lage?.erfassteTypen ?? []);
  const empfohlen = new Map(sozialleistungsCheck(lage).map((e) => [e.typ, e.grund]));
  const kleinkind = kinder.some(
    (k) => k?.erwartet === true || (typeof k?.alter === 'number' && k.alter < ELTERNGELD_ALTER_MAX)
  );

  const KINDER_LEISTUNGEN = new Set([
    'kindergeld',
    'kinderzuschlag',
    'elterngeld',
    'mutterschaftsgeld',
    'unterhaltsvorschuss',
    'kindesunterhalt'
  ]);

  return SOZIALLEISTUNGEN.map((s) => {
    const basis = { typ: s.typ, name: s.name, recht: s.recht, traeger: s.traeger };
    if (erfasst.has(s.typ)) {
      return { ...basis, status: 'erfasst', grund: 'Bereits im Haushalt erfasst.' };
    }
    if (empfohlen.has(s.typ)) {
      return { ...basis, status: 'empfohlen', grund: empfohlen.get(s.typ) };
    }
    if (KINDER_LEISTUNGEN.has(s.typ) && kinderZahl === 0) {
      return { ...basis, status: 'unwahrscheinlich', grund: 'Keine Kinder im Haushalt erfasst.' };
    }
    if ((s.typ === 'elterngeld' || s.typ === 'mutterschaftsgeld') && kinderZahl > 0 && !kleinkind) {
      return {
        ...basis,
        status: 'unwahrscheinlich',
        grund: 'Kein Kind unter 1 Jahr und keine Geburt erwartet.'
      };
    }
    if (s.typ === 'kinderzuschlag' && kinderZahl > 0 && netto > 0) {
      return {
        ...basis,
        status: 'unwahrscheinlich',
        grund: `Haushaltsnetto über dem KiZ-Prüfkorridor (Richtwert ≤ ${(
          KIZ_SOCKEL +
          KIZ_JE_KIND * kinderZahl
        ).toLocaleString('de-DE')} €).`
      };
    }
    if (s.typ === 'wohngeld' && netto > 0) {
      return {
        ...basis,
        status: 'unwahrscheinlich',
        grund: `Haushaltsnetto über dem Wohngeld-Prüfkorridor (Richtwert ≤ ${(
          WOHNGELD_SOCKEL +
          WOHNGELD_JE_KIND * kinderZahl
        ).toLocaleString('de-DE')} €).`
      };
    }

    return {
      ...basis,
      status: 'pruefen',
      grund:
        'Keine automatische Regel aus den Falldaten möglich — im Gespräch klären (Merkmale wie Erwerbsstatus, Ausbildung oder Pflege liegen der Akte nicht strukturiert vor).'
    };
  });
}

export function sozialleistungsCheck(lage) {
  const kinder = Array.isArray(lage?.kinder) ? lage.kinder : [];
  const netto = Number(lage?.nettoHaushalt) || 0;
  const erfasst = new Set(lage?.erfassteTypen ?? []);
  const empfehlungen = [];
  const rate = (typ, grund) => {
    if (erfasst.has(typ)) return;
    const eintrag = slKatalogEintrag(typ);
    if (eintrag) empfehlungen.push({ typ, name: eintrag.name, grund });
  };

  const kinderZahl = kinder.length;

  if (kinderZahl > 0 && !lage?.kindergeldErfasst) {
    rate(
      'kindergeld',
      `${kinderZahl} Kind${kinderZahl === 1 ? '' : 'er'} erfasst, aber kein Kindergeldbezug gesetzt.`
    );
  }

  if (kinderZahl > 0 && netto > 0 && netto <= KIZ_SOCKEL + KIZ_JE_KIND * kinderZahl) {
    rate(
      'kinderzuschlag',
      `Haushaltsnetto ${Math.round(netto).toLocaleString('de-DE')} € liegt im KiZ-Prüfkorridor (Richtwert ≤ ${(
        KIZ_SOCKEL +
        KIZ_JE_KIND * kinderZahl
      ).toLocaleString('de-DE')} € bei ${kinderZahl} Kind${kinderZahl === 1 ? '' : 'ern'}).`
    );
  }

  if (netto > 0 && netto <= WOHNGELD_SOCKEL + WOHNGELD_JE_KIND * kinderZahl) {
    rate(
      'wohngeld',
      'Einkommen im Wohngeld-Prüfkorridor — für Eigentümer als LASTENZUSCHUSS (§ 7 WoGG) prüfen.'
    );
  }

  const kleinkind = kinder.some(
    (k) => k?.erwartet === true || (typeof k?.alter === 'number' && k.alter < ELTERNGELD_ALTER_MAX)
  );
  if (kleinkind && !lage?.elterngeldErfasst) {
    rate(
      'elterngeld',
      'Kind unter 1 Jahr bzw. errechneter Termin erfasst — Elterngeldanspruch prüfen.'
    );
    rate('mutterschaftsgeld', 'Rund um die Geburt: Mutterschaftsgeld in den Schutzfristen prüfen.');
  }

  if (lage?.alleinerziehendVermutet && kinderZahl > 0) {
    rate(
      'unterhaltsvorschuss',
      'Nur ein Antragsteller mit Kind(ern) — bei Alleinerziehenden Unterhaltsvorschuss prüfen.'
    );
    rate(
      'kindesunterhalt',
      'Kindesunterhalt des anderen Elternteils erfassen (mit Titel oft bankanerkannt).'
    );
  }

  return empfehlungen;
}
