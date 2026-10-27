// ─────────────────────────────────────────────────────────────────────────────
// Kinder & Familienleistungen · KURZGUTACHTEN
//
// Erzeugt zwei knappe Beratungstexte für die Pro-Akte (Martin 06.08.2026: „eine
// erzeugung eines kurzen Gutachtens jeweils immer zur Kinder und
// Familienleistungen ist wichtig. Ggf. auch zum thema Familienzuschlag
// Wohngeld oder sonstigen sozialen leistungen"):
//
//   kinderGutachten()            — Bestand: Anzahl, Alter, Haushaltszugehörigkeit,
//                                  erwartete Geburten
//   familienleistungenGutachten() — Leistungen: Kindergeld bzw. Familienzuschlag,
//                                  Elterngeld, Hinweise auf Kinderzuschlag,
//                                  Wohngeld und Unterhaltsvorschuss
//
// FACHLICHER KERN für die Baufinanzierung ist NICHT der heutige Betrag, sondern
// der WEGFALL-ZEITPUNKT: Kindergeld endet mit dem 18. Geburtstag und läuft nur
// bei Ausbildung/Studium bis längstens 25 weiter (§ 32 Abs. 4 EStG). Bei einer
// Zinsbindung von 10–15 Jahren fällt es also während der Laufzeit weg. Genau
// diese Kante muss im Kapitaldienst sichtbar sein — deshalb rechnet
// `kindergeldWegfall()` je Kind das Jahr aus.
//
// Rein funktional, kein React/DOM-Bezug, `heute` ist Parameter — damit aus
// scripts/familienGutachtenAssertions.mjs heraus testbar.
//
// ACHTUNG: Alle Texte stehen unter juristischem Freigabevorbehalt. Sie sind
// Beratungshilfe für den Vermittler, KEINE Rechtsauskunft an den Kunden.
// ─────────────────────────────────────────────────────────────────────────────

/** Kindergeld je Kind ab 01.01.2026 (§ 66 Abs. 1 EStG i.V.m. BKGG). */
export const KINDERGELD_JE_KIND = 259;

/** Altersgrenzen des Kindergeldanspruchs (§ 32 Abs. 4 EStG). */
export const ALTER_REGELENDE = 18;
export const ALTER_AUSBILDUNGSENDE = 25;

/** Freigabevermerk unter jedem erzeugten Text. */
export const FREIGABEVERMERK =
  'Beratungshilfe, keine Rechtsauskunft — Wortlaut unter juristischem Freigabevorbehalt.';

/** Datum tolerant lesen: Date, ISO-String oder deutsches TT.MM.JJJJ. */
export function alsDatum(wert) {
  if (!wert) return null;
  if (wert instanceof Date) return Number.isNaN(wert.getTime()) ? null : wert;
  const roh = String(wert).trim();
  if (!roh) return null;
  const de = roh.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  const d = de ? new Date(Number(de[3]), Number(de[2]) - 1, Number(de[1])) : new Date(roh);

  return Number.isNaN(d.getTime()) ? null : d;
}

/** Alter in vollen Jahren am Stichtag. */
export function alterAm(geburt, stichtag) {
  const g = alsDatum(geburt);
  const s = alsDatum(stichtag);
  if (!g || !s) return null;
  let jahre = s.getFullYear() - g.getFullYear();
  const vorGeburtstag =
    s.getMonth() < g.getMonth() || (s.getMonth() === g.getMonth() && s.getDate() < g.getDate());
  if (vorGeburtstag) jahre -= 1;

  return jahre;
}

/**
 * Wegfall des Kindergeldanspruchs für ein Kind.
 * `jahrRegel` = Jahr des 18. Geburtstags, `jahrMax` = Jahr des 25. (Ausbildung).
 * Ohne Geburtsdatum bleibt beides null — dann wird im Text nichts behauptet.
 */
export function kindergeldWegfall(kind, stichtag) {
  const g = alsDatum(kind?.geb);
  if (!g) return { jahrRegel: null, jahrMax: null, restJahre: null };
  const jahrRegel = g.getFullYear() + ALTER_REGELENDE;
  const jahrMax = g.getFullYear() + ALTER_AUSBILDUNGSENDE;
  const alter = alterAm(g, stichtag);
  const restJahre = alter == null ? null : Math.max(0, ALTER_REGELENDE - alter);

  return { jahrRegel, jahrMax, restJahre };
}

/** Kinder, die zählen: im Haushalt lebend und bereits geboren. */
function imHaushalt(kinder) {
  return (Array.isArray(kinder) ? kinder : []).filter((k) => k?.wohnhaft !== false && !k?.erwartet);
}

/** Kinder mit Kindergeldbezug (Schalter in der Kinderzeile). */
function mitKindergeld(kinder) {
  return imHaushalt(kinder).filter((k) => k?.kindergeld === true);
}

const eur = (n) => `${Number(n || 0).toLocaleString('de-DE')} €`;

/**
 * KURZGUTACHTEN „Kinder" — Bestand und Zeitachse.
 * Gibt { titel, saetze[], pruefpunkte[], hinweis } zurück; die UI rendert daraus
 * eine Liste. Ohne Kinder kommt ein sauberer Leerbefund statt eines leeren Texts.
 */
export function kinderGutachten(kinder, heute = new Date()) {
  const alle = Array.isArray(kinder) ? kinder : [];
  const haushalt = imHaushalt(alle);
  const erwartet = alle.filter((k) => k?.erwartet === true);
  const auswaerts = alle.filter((k) => k?.wohnhaft === false && !k?.erwartet);
  const saetze = [];
  const pruefpunkte = [];

  if (!alle.length) {
    return {
      titel: 'Kinder',
      saetze: ['Im Haushalt sind keine Kinder erfasst.'],
      pruefpunkte: ['Bei Kindern außerhalb des Haushalts an Unterhaltsverpflichtungen denken.'],
      hinweis: FREIGABEVERMERK
    };
  }

  const alterListe = haushalt
    .map((k) => alterAm(k?.geb, heute))
    .filter((a) => a != null)
    .sort((a, b) => a - b);

  saetze.push(
    `${haushalt.length} ${haushalt.length === 1 ? 'Kind lebt' : 'Kinder leben'} im Haushalt` +
      (alterListe.length
        ? ` (Alter ${alterListe.join(', ')} ${alterListe.length === 1 ? 'Jahr' : 'Jahre'}).`
        : '.')
  );

  if (auswaerts.length) {
    saetze.push(
      `${auswaerts.length} ${auswaerts.length === 1 ? 'Kind lebt' : 'Kinder leben'} außerhalb des Haushalts — Unterhaltsleistungen prüfen und als Ausgabe erfassen.`
    );
    pruefpunkte.push('Unterhaltszahlungen für auswärtige Kinder belegen (Titel/Vereinbarung).');
  }

  if (erwartet.length) {
    const termine = erwartet.map((k) => k?.termin).filter(Boolean);
    saetze.push(
      `${erwartet.length} ${erwartet.length === 1 ? 'Kind ist' : 'Kinder sind'} erwartet` +
        (termine.length ? ` (Termin ${termine.join(', ')}).` : '.') +
        ' Der Haushaltsbedarf steigt ab Geburt, das Einkommen kann durch Elternzeit sinken.'
    );
    pruefpunkte.push('Einkommensverlauf während der Elternzeit mit der Bank abstimmen.');
  }

  // Zeitachse: wann verliert der Haushalt das Kindergeld?
  const wegfaelle = haushalt
    .map((k) => ({ name: k?.name, ...kindergeldWegfall(k, heute) }))
    .filter((w) => w.jahrRegel != null)
    .sort((a, b) => a.jahrRegel - b.jahrRegel);

  if (wegfaelle.length) {
    const erste = wegfaelle[0];
    const letzte = wegfaelle[wegfaelle.length - 1];
    saetze.push(
      `Kindergeld entfällt regulär ab ${erste.jahrRegel}` +
        (wegfaelle.length > 1 ? ` bis ${letzte.jahrRegel}` : '') +
        ` (18. Geburtstag, § 32 Abs. 4 EStG); bei Ausbildung oder Studium längstens bis ${letzte.jahrMax}.`
    );
    if (erste.restJahre != null && erste.restJahre <= 10) {
      pruefpunkte.push(
        `Erster Wegfall in ${erste.restJahre} ${erste.restJahre === 1 ? 'Jahr' : 'Jahren'} — innerhalb einer 10-jährigen Zinsbindung. Kapitaldienst ohne dieses Einkommen gegenrechnen.`
      );
    }
  } else {
    pruefpunkte.push('Geburtsdaten der Kinder ergänzen — sonst ist der Kindergeld-Wegfall blind.');
  }

  const ohneAngabe = haushalt.filter((k) => k?.kindergeld !== true).length;
  if (ohneAngabe) {
    pruefpunkte.push(
      `Für ${ohneAngabe} ${ohneAngabe === 1 ? 'Kind' : 'Kinder'} ist kein Kindergeldbezug gesetzt — prüfen, ob der Bezug bei der anderen Person liegt.`
    );
  }

  return { titel: 'Kinder', saetze, pruefpunkte, hinweis: FREIGABEVERMERK };
}

/**
 * KURZGUTACHTEN „Familienleistungen".
 *
 * `beamter` schaltet auf den kindbezogenen Familienzuschlag um: Beamte,
 * Soldaten und Richter bekommen kein Kindergeld über die Familienkasse,
 * sondern den Zuschlag über den Dienstherrn (§ 40 BBesG). Der steckt bereits
 * in den Bezügen — deshalb darf er nicht ein zweites Mal als Einnahme stehen.
 * `inBezuegenEnthalten` bildet genau den Schalter aus dem Kindergeld-Block ab.
 */
export function familienleistungenGutachten(
  {
    kinder = [],
    kindergeldMonatlich = null,
    elterngeldMonatlich = 0,
    beamter = false,
    inBezuegenEnthalten = false,
    alleinerziehend = false
  } = {},
  heute = new Date()
) {
  const bezugKinder = mitKindergeld(kinder);
  const anzahl = bezugKinder.length;
  const betrag =
    kindergeldMonatlich != null ? Number(kindergeldMonatlich) : anzahl * KINDERGELD_JE_KIND;
  const saetze = [];
  const pruefpunkte = [];

  if (!anzahl && !elterngeldMonatlich) {
    return {
      titel: 'Familienleistungen',
      saetze: ['Es sind keine Familienleistungen erfasst.'],
      pruefpunkte: [
        'Bei Kindern im Haushalt den Kindergeldbezug in der Kinderzeile setzen.',
        'Wohngeld (§ 7 WoGG) und Kinderzuschlag (§ 6a BKGG) sind einkommensabhängig — bei knapper Tragfähigkeit prüfen.'
      ],
      hinweis: FREIGABEVERMERK
    };
  }

  if (anzahl) {
    if (beamter) {
      saetze.push(
        `Kindbezogener Familienzuschlag für ${anzahl} ${anzahl === 1 ? 'Kind' : 'Kinder'} über den Dienstherrn (§ 40 BBesG) — kein Kindergeld über die Familienkasse.`
      );
      saetze.push(
        inBezuegenEnthalten
          ? 'Der Zuschlag ist bereits Teil der Bezüge und wird deshalb NICHT zusätzlich als Einnahme angesetzt.'
          : 'Der Zuschlag ist als eigene Einnahme angesetzt — gegen die Bezügemitteilung prüfen, damit er nicht doppelt zählt.'
      );
      if (!inBezuegenEnthalten) {
        pruefpunkte.push(
          'Bezügemitteilung heranziehen: Ist der Familienzuschlag im Netto schon enthalten? Dann den Schalter „im Nettoeinkommen enthalten" setzen.'
        );
      }
    } else {
      saetze.push(
        `Kindergeld für ${anzahl} ${anzahl === 1 ? 'Kind' : 'Kinder'}: ${eur(betrag)} monatlich, Auszahlung über die Familienkasse (§ 66 EStG, ${eur(KINDERGELD_JE_KIND)} je Kind ab 01.01.2026).`
      );
    }
  }

  if (elterngeldMonatlich > 0) {
    saetze.push(
      `Elterngeld ${eur(elterngeldMonatlich)} monatlich — zeitlich befristet (BEEG). Banken rechnen es in der Regel NICHT dauerhaft an; maßgeblich ist das Einkommen nach der Elternzeit.`
    );
    pruefpunkte.push('Rückkehrdatum und Stundenumfang nach der Elternzeit dokumentieren.');
  }

  // Weitere Leistungen: nur als Prüfhinweis, nie als gesetzte Einnahme —
  // sie sind einkommensabhängig und ohne Bescheid nicht belastbar.
  pruefpunkte.push(
    'Kinderzuschlag (§ 6a BKGG) kommt bei kleinem Erwerbseinkommen zusätzlich in Betracht — nur mit Bescheid ansetzen.'
  );
  pruefpunkte.push(
    'Wohngeld (§ 7 WoGG) entfällt für selbst genutztes Wohneigentum in der Regel; ein Lastenzuschuss ist gesondert zu prüfen.'
  );
  if (alleinerziehend) {
    pruefpunkte.push(
      'Alleinerziehend: Unterhaltsvorschuss (UhVorschG) und Entlastungsbetrag (§ 24b EStG) prüfen.'
    );
  }

  const wegfaelle = bezugKinder
    .map((k) => kindergeldWegfall(k, heute))
    .filter((w) => w.jahrRegel != null)
    .map((w) => w.jahrRegel)
    .sort((a, b) => a - b);
  if (wegfaelle.length) {
    saetze.push(
      `Dieser Zufluss ist endlich: erster Wegfall ${wegfaelle[0]}, letzter ${wegfaelle[wegfaelle.length - 1]}.`
    );
  }

  return { titel: 'Familienleistungen', saetze, pruefpunkte, hinweis: FREIGABEVERMERK };
}

/** Beide Gutachten als Fließtext — für Notizfeld, Mail oder PDF-Anlage. */
export function gutachtenAlsText(gutachten) {
  if (!gutachten) return '';
  const zeilen = [gutachten.titel, ...(gutachten.saetze ?? [])];
  if (gutachten.pruefpunkte?.length) {
    zeilen.push('', 'Zu prüfen:');
    gutachten.pruefpunkte.forEach((p) => zeilen.push(`· ${p}`));
  }
  if (gutachten.hinweis) zeilen.push('', gutachten.hinweis);

  return zeilen.join('\n');
}
