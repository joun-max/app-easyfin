// ─────────────────────────────────────────────────────────────────────────────
// Antragsreife-Score — Port von easyhypo/lib/antrag/antragsreife.ts.
//
// Reine Funktion OHNE I/O. Pflichtfeld-Herleitung: die Felder, die der
// EP2-Kundenangaben-Body braucht (./ep2Mapping.js) — teils bewusst STRENGER als
// das tolerante Mapping (objektart/baujahr/flaeche/nutzung werden dort
// gedefaultet, gelten hier aber als Reife-Voraussetzung, damit kein Vorgang mit
// Default-Objektdaten an Banken geht).
//
// Schwelle (Product-Owner-Entscheidung): 100 % der Pflichtfelder belegt UND
// Kern-Dokumente vorhanden (bei Selbständigen BWA/EÜR-artige Unterlagen).
//
// Dokument-Annahme: OHNE übergebene Dokumentliste wird bei selbständigen
// Antragstellern KONSERVATIV „BWA/EÜR fehlt" gemeldet — die Routen laden die
// KundeDocument-Liste deshalb immer mit.
// ─────────────────────────────────────────────────────────────────────────────

/** BWA/EÜR-artige Nachweise für Selbständige (heuristische Namens-/Kategorie-Erkennung). */
export const BWA_EUER_RX =
  /bwa|betriebswirtschaftliche\s*auswertung|e[üu]r|einnahmen[\s-]*[üu]berschuss|jahresabschluss|bilanz|steuerbescheid/i;

/** Belegt-Prüfung: 0 €/0 m² gilt fachlich als NICHT erfasst. */
export function istBelegt(v) {
  if (v === undefined || v === null) return false;
  if (typeof v === 'string') return v.trim() !== '';
  if (typeof v === 'number') return Number.isFinite(v) && v > 0;

  return true;
}

/** Beschäftigungs-Gruppe analog `beschaeftigungTyp` in ./ep2Mapping.js. */
export function beschGruppe(art) {
  const a = (art ?? '').toLowerCase();
  if (!a) return '';
  if (a.includes('selbst') || a.includes('freiberuf')) return 'selbststaendig';
  if (
    a.includes('rentner') ||
    a.includes('pension') ||
    a.includes('arbeitslos') ||
    a.includes('hausfrau') ||
    a.includes('hausmann')
  ) {
    return 'sonstig';
  }

  return 'angestellt';
}

/**
 * @param {object} caseFull Voll-Aggregat des Vorgangs (./caseVoll.server.js)
 * @param {Array<{name?:string, kategorie?:string}>} [dokumente]
 * @returns {{score:number, fehlend:Array, dokumenteFehlen:Array, schwelleErreicht:boolean}}
 */
export function antragsreife(caseFull, dokumente) {
  const fehlend = [];
  let gesamt = 0;

  const pruefe = (ok, feld, label, bereich) => {
    gesamt += 1;
    if (!ok) fehlend.push({ feld, label, bereich });
  };

  // ── Haushalt/Antragsteller — EP2 haushalte[].kunden[] (max. 2 exportiert) ──
  const antragsteller = (caseFull?.antragsteller ?? []).slice(0, 2);
  pruefe(
    antragsteller.length > 0,
    'antragsteller',
    'Mindestens ein Antragsteller erfasst',
    'Antragsteller'
  );

  antragsteller.forEach((a, i) => {
    const p = `antragsteller[${i}]`;
    const at = `AT${i + 1}`;
    pruefe(istBelegt(a.vorname), `${p}.vorname`, `${at}: Vorname`, 'Antragsteller');
    pruefe(istBelegt(a.nachname), `${p}.nachname`, `${at}: Nachname`, 'Antragsteller');
    pruefe(istBelegt(a.geburtsdatum), `${p}.geburtsdatum`, `${at}: Geburtsdatum`, 'Antragsteller');
    pruefe(
      istBelegt(a.staatsangehoerigkeit),
      `${p}.staatsangehoerigkeit`,
      `${at}: Staatsangehörigkeit`,
      'Antragsteller'
    );
    pruefe(
      istBelegt(a.familienstand),
      `${p}.familienstand`,
      `${at}: Familienstand`,
      'Antragsteller'
    );
    pruefe(istBelegt(a.strasse), `${p}.strasse`, `${at}: Straße (Wohnanschrift)`, 'Antragsteller');
    pruefe(
      istBelegt(a.hausnr),
      `${p}.hausnr`,
      `${at}: Hausnummer (Wohnanschrift)`,
      'Antragsteller'
    );
    pruefe(istBelegt(a.plz), `${p}.plz`, `${at}: PLZ (Wohnanschrift)`, 'Antragsteller');
    pruefe(istBelegt(a.ort), `${p}.ort`, `${at}: Ort (Wohnanschrift)`, 'Antragsteller');

    const gruppe = beschGruppe(a.beschaeftigungsart);
    pruefe(
      istBelegt(a.beschaeftigungsart),
      `${p}.beschaeftigungsart`,
      `${at}: Beschäftigungsart`,
      'Antragsteller'
    );
    // Nettoeinkommen: > 0 Pflicht bei Erwerbstätigen; bei 'sonstig'
    // (Rentner/Hausfrau/arbeitslos) ist 0 € legitim erfasst.
    const nettoOk =
      gruppe === 'sonstig'
        ? typeof a.nettoeinkommen === 'number' &&
          Number.isFinite(a.nettoeinkommen) &&
          a.nettoeinkommen >= 0
        : istBelegt(a.nettoeinkommen);
    pruefe(nettoOk, `${p}.nettoeinkommen`, `${at}: Nettoeinkommen`, 'Antragsteller');
    pruefe(
      istBelegt(a.email) || istBelegt(a.telefon),
      `${p}.kontakt`,
      `${at}: E-Mail oder Telefon`,
      'Antragsteller'
    );

    if (gruppe === 'angestellt') {
      pruefe(
        istBelegt(a.arbeitgeberName),
        `${p}.arbeitgeberName`,
        `${at}: Arbeitgeber`,
        'Antragsteller'
      );
      pruefe(
        istBelegt(a.arbeitgeberSeit),
        `${p}.arbeitgeberSeit`,
        `${at}: Beschäftigt seit`,
        'Antragsteller'
      );
    } else if (gruppe === 'selbststaendig') {
      pruefe(
        istBelegt(a.selbststaendigSeit),
        `${p}.selbststaendigSeit`,
        `${at}: Selbständig seit`,
        'Antragsteller'
      );
    }
  });

  // ── Finanzierungsobjekt — Wunsch-Immobilie, sonst erste ───────────────
  const immobilien = caseFull?.immobilien ?? [];
  const objekt = immobilien.find((im) => im.typ === 'wunsch') ?? immobilien[0];
  pruefe(!!objekt, 'finanzierungsobjekt', 'Finanzierungsobjekt erfasst', 'Finanzierungsobjekt');
  if (objekt) {
    pruefe(
      istBelegt(objekt.strasse),
      'finanzierungsobjekt.strasse',
      'Objekt: Straße',
      'Finanzierungsobjekt'
    );
    pruefe(
      istBelegt(objekt.hausnr),
      'finanzierungsobjekt.hausnr',
      'Objekt: Hausnummer',
      'Finanzierungsobjekt'
    );
    pruefe(istBelegt(objekt.plz), 'finanzierungsobjekt.plz', 'Objekt: PLZ', 'Finanzierungsobjekt');
    pruefe(istBelegt(objekt.ort), 'finanzierungsobjekt.ort', 'Objekt: Ort', 'Finanzierungsobjekt');
    pruefe(
      istBelegt(objekt.objektart),
      'finanzierungsobjekt.objektart',
      'Objekt: Objektart',
      'Finanzierungsobjekt'
    );
    pruefe(
      istBelegt(objekt.baujahr),
      'finanzierungsobjekt.baujahr',
      'Objekt: Baujahr',
      'Finanzierungsobjekt'
    );
    pruefe(
      istBelegt(objekt.flaeche),
      'finanzierungsobjekt.flaeche',
      'Objekt: Wohnfläche',
      'Finanzierungsobjekt'
    );
    pruefe(
      istBelegt(objekt.nutzung),
      'finanzierungsobjekt.nutzung',
      'Objekt: Nutzungsart',
      'Finanzierungsobjekt'
    );
    if (objekt.nutzung === 'vermietet' || objekt.nutzung === 'beides') {
      pruefe(
        istBelegt(objekt.mieteinnahmen),
        'finanzierungsobjekt.mieteinnahmen',
        'Objekt: Kaltmiete (vermietet)',
        'Finanzierungsobjekt'
      );
    }
  }

  // ── Finanzierungszweck/-bedarf ────────────────────────────────────────
  const zweck = String(caseFull?.zweck ?? '');
  pruefe(istBelegt(zweck), 'zweck', 'Finanzierungszweck', 'Finanzierungsbedarf');
  if (zweck === 'Anschlussfinanzierung' || zweck === 'Umschuldung') {
    const darlehen = caseFull?.darlehen ?? [];
    const hatRestschuld = darlehen.some((d) =>
      istBelegt(d.restschuldAbloese ?? d.restschuldAktuell)
    );
    pruefe(
      hatRestschuld,
      'darlehen.restschuld',
      'Bestehendes Darlehen mit Restschuld',
      'Finanzierungsbedarf'
    );
  } else if (
    zweck !== 'Modernisierung' &&
    zweck !== 'Modernisieren' &&
    zweck !== 'Kapitalbeschaffung'
  ) {
    pruefe(
      istBelegt(objekt?.kaufpreis ?? objekt?.marktwert),
      'finanzierungsbedarf.kaufpreis',
      'Kaufpreis/Herstellungskosten',
      'Finanzierungsbedarf'
    );
  }

  // ── Kern-Dokumente (eigenes Teilergebnis) ─────────────────────────────
  const dokumenteFehlen = [];
  const doks = dokumente ?? caseFull?.dokumente;
  const dokListe = Array.isArray(doks) ? doks : [];
  const hatBwaEuer = dokListe.some((d) =>
    BWA_EUER_RX.test(`${d?.name ?? ''} ${d?.kategorie ?? ''}`)
  );
  antragsteller.forEach((a, i) => {
    if (beschGruppe(a.beschaeftigungsart) === 'selbststaendig' && !hatBwaEuer) {
      dokumenteFehlen.push({
        feld: `dokumente.bwaEuer.at${i + 1}`,
        label: `AT${i + 1}: BWA/EÜR bzw. Jahresabschluss (selbständig)`,
        bereich: 'Dokumente'
      });
    }
  });

  const score = gesamt === 0 ? 0 : Math.round(((gesamt - fehlend.length) / gesamt) * 100);

  return {
    score,
    fehlend,
    dokumenteFehlen,
    schwelleErreicht: fehlend.length === 0 && dokumenteFehlen.length === 0
  };
}
