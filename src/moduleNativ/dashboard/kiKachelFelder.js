// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · KI-Kacheln — Feldlexikon und Kennzahlen je Vorgang.
//
// REINE FUNKTIONEN, KEIN I/O (Muster: kachelKatalog.js).
//
// ⚑ WARUM EIN LEXIKON UND KEIN FREIER CODE. Martins Auftrag (17.08.2026):
//   „wenn dir oder Bibi eine neue Option auffällt Geschäft mit den vorhandenen
//   Daten zu machen, so dürfen automatisiert neue Kacheln laufend erzeugt
//   werden". Der naheliegende Weg — die KI schreibt eine JavaScript-Bedingung,
//   die Suite führt sie aus — ist der falsche: ausgeführter Modelltext ist eine
//   offene Tür in den Server, und ein Tippfehler im generierten Code legt das
//   Dashboard lahm.
//
//   Stattdessen bekommt die KI GENAU diese Kennzahlenliste und darf daraus nur
//   deklarative Bedingungen bauen ({feld, operator, wert}). Ausgewertet werden
//   sie von kiKachelRegel.js — kein eval, kein new Function. Ein Feld, das hier
//   nicht steht, existiert für die KI nicht: unbekannte Felder werden bei der
//   Prüfung verworfen, nicht geraten.
//
// ⚑ KEINE PERSONENDATEN. Die Kennzahlen sind bewusst Zahlen und Merkmale, keine
//   Namen, Adressen oder Geburtsdaten. Was der KI zur Ideenfindung vorgelegt
//   wird, ist die Verteilung dieser Kennzahlen über den Bestand — nie ein
//   einzelner Kunde. Siehe kiKachelEntdecker.server.js.
// ─────────────────────────────────────────────────────────────────────────────

/** Zahl aus beliebigem Wert; null statt NaN (fehlende Werte bleiben fehlend). */
function zahl(wert) {
  if (wert === null || wert === undefined || wert === '') return null;
  const n = Number(wert);

  return Number.isFinite(n) ? n : null;
}

/** Summe über eine Liste; leere Liste → 0. */
function summe(liste, hole) {
  return (Array.isArray(liste) ? liste : []).reduce((s, e) => s + (zahl(hole(e)) ?? 0), 0);
}

/** Kleinster Wert einer Liste; ohne brauchbaren Wert → null. */
function kleinster(werte) {
  const rein = werte.map(zahl).filter((n) => n !== null);

  return rein.length ? Math.min(...rein) : null;
}

/** Größter Wert einer Liste; ohne brauchbaren Wert → null. */
function groesster(werte) {
  const rein = werte.map(zahl).filter((n) => n !== null);

  return rein.length ? Math.max(...rein) : null;
}

/** Ganze Monate zwischen jetzt und einem Datum (negativ = Vergangenheit). */
function monateBis(iso, jetzt) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;

  return (d.getFullYear() - jetzt.getFullYear()) * 12 + (d.getMonth() - jetzt.getMonth());
}

/** Volle Tage seit einem Datum; ohne Datum null. */
function tageSeit(wert, jetzt) {
  if (!wert) return null;
  const d = new Date(wert);
  if (Number.isNaN(d.getTime())) return null;

  return Math.floor((jetzt.getTime() - d.getTime()) / 86400000);
}

/** Alter in Jahren aus einem Geburtsdatum. */
function alterJahre(iso, jetzt) {
  const m = monateBis(iso, jetzt);

  return m === null ? null : Math.floor(-m / 12);
}

/**
 * Das Lexikon: jede Kennzahl, die eine KI-Regel prüfen darf.
 *
 * `einheit` und `beschreibung` gehen wörtlich in den Prompt — sie sind der
 * einzige Weg, auf dem das Modell erfährt, was eine Zahl bedeutet. `art`
 * steuert, welche Operatoren erlaubt sind (kiKachelRegel.js).
 */
export const FELD_LEXIKON = [
  // ── Vorgang ──────────────────────────────────────────────────────────────
  {
    feld: 'fall.tageOhneBewegung',
    art: 'zahl',
    einheit: 'Tage',
    beschreibung: 'Tage seit der letzten Änderung am Vorgang'
  },
  {
    feld: 'fall.zweck',
    art: 'text',
    beschreibung: 'Finanzierungszweck des Vorgangs (z. B. kauf, neubau, umschuldung)'
  },
  {
    feld: 'fall.stage',
    art: 'text',
    beschreibung: 'Bearbeitungsstand des Vorgangs in der Pipeline'
  },

  // ── Antragsteller ────────────────────────────────────────────────────────
  {
    feld: 'at.anzahl',
    art: 'zahl',
    einheit: 'Personen',
    beschreibung: 'Anzahl erfasster Antragsteller im Haushalt'
  },
  {
    feld: 'at.nettoeinkommenSumme',
    art: 'zahl',
    einheit: 'EUR/Monat',
    beschreibung: 'Summe der monatlichen Nettoeinkommen aller Antragsteller'
  },
  {
    feld: 'at.alterAeltester',
    art: 'zahl',
    einheit: 'Jahre',
    beschreibung: 'Alter des ältesten Antragstellers'
  },
  {
    feld: 'at.alterJuengster',
    art: 'zahl',
    einheit: 'Jahre',
    beschreibung: 'Alter des jüngsten Antragstellers'
  },
  {
    feld: 'at.hatSelbststaendige',
    art: 'wahrheit',
    beschreibung: 'Mindestens ein Antragsteller ist selbständig'
  },
  {
    feld: 'at.steuerlastSumme',
    art: 'zahl',
    einheit: 'EUR/Jahr',
    beschreibung: 'Summe der jährlichen Steuerlast aller Antragsteller'
  },

  // ── Haushalt ─────────────────────────────────────────────────────────────
  {
    feld: 'kinder.anzahl',
    art: 'zahl',
    einheit: 'Kinder',
    beschreibung: 'Anzahl der erfassten Kinder im Haushalt'
  },
  {
    feld: 'kinder.alterJuengstes',
    art: 'zahl',
    einheit: 'Jahre',
    beschreibung: 'Alter des jüngsten Kindes'
  },

  // ── Immobilien ───────────────────────────────────────────────────────────
  {
    feld: 'immo.anzahl',
    art: 'zahl',
    einheit: 'Objekte',
    beschreibung: 'Anzahl erfasster Immobilien (Vorhaben und Bestand)'
  },
  {
    feld: 'immo.anzahlBestand',
    art: 'zahl',
    einheit: 'Objekte',
    beschreibung: 'Anzahl der Bestandsimmobilien'
  },
  {
    feld: 'immo.anzahlVermietet',
    art: 'zahl',
    einheit: 'Objekte',
    beschreibung: 'Anzahl vermieteter Immobilien'
  },
  {
    feld: 'immo.marktwertSumme',
    art: 'zahl',
    einheit: 'EUR',
    beschreibung: 'Summe der Marktwerte aller Bestandsimmobilien'
  },
  {
    feld: 'immo.mieteinnahmenSumme',
    art: 'zahl',
    einheit: 'EUR/Monat',
    beschreibung: 'Summe der monatlichen Mieteinnahmen'
  },
  {
    feld: 'immo.baujahrAeltestes',
    art: 'zahl',
    einheit: 'Jahr',
    beschreibung: 'Baujahr der ältesten Immobilie'
  },
  {
    feld: 'immo.anzahlUnmodernisiert',
    art: 'zahl',
    einheit: 'Objekte',
    beschreibung: 'Anzahl Immobilien ohne erfasste Modernisierung'
  },
  {
    feld: 'immo.hatErbbaurecht',
    art: 'wahrheit',
    beschreibung: 'Mindestens eine Immobilie steht auf Erbbaurecht'
  },

  // ── Darlehen ─────────────────────────────────────────────────────────────
  {
    feld: 'darlehen.anzahl',
    art: 'zahl',
    einheit: 'Darlehen',
    beschreibung: 'Anzahl erfasster Bestandsdarlehen'
  },
  {
    feld: 'darlehen.restschuldSumme',
    art: 'zahl',
    einheit: 'EUR',
    beschreibung: 'Summe der Restschulden aller Darlehen'
  },
  {
    feld: 'darlehen.rateSumme',
    art: 'zahl',
    einheit: 'EUR/Monat',
    beschreibung: 'Summe der monatlichen Raten'
  },
  {
    feld: 'darlehen.sollzinsMax',
    art: 'zahl',
    einheit: 'Prozent',
    beschreibung: 'Höchster Sollzins unter den Bestandsdarlehen'
  },
  {
    feld: 'darlehen.sollzinsMin',
    art: 'zahl',
    einheit: 'Prozent',
    beschreibung: 'Niedrigster Sollzins unter den Bestandsdarlehen'
  },
  {
    feld: 'darlehen.monateBisBindungsende',
    art: 'zahl',
    einheit: 'Monate',
    beschreibung: 'Monate bis zum nächsten Zinsbindungsende (negativ = bereits abgelaufen)'
  },
  {
    feld: 'darlehen.jahreSeitAeltestemStart',
    art: 'zahl',
    einheit: 'Jahre',
    beschreibung: 'Jahre seit dem Start des ältesten Darlehens'
  },
  {
    feld: 'darlehen.hatSondertilgungsrecht',
    art: 'wahrheit',
    beschreibung: 'Mindestens ein Darlehen hat ein vereinbartes Sondertilgungsrecht'
  },

  // ── Abgeleitete Kennzahlen ───────────────────────────────────────────────
  {
    feld: 'kennzahl.beleihungsauslauf',
    art: 'zahl',
    einheit: 'Prozent',
    beschreibung:
      'Restschuld im Verhältnis zum Marktwert der Bestandsimmobilien (100 = voll ausgelastet)'
  },
  {
    feld: 'kennzahl.freierSpielraumBis80',
    art: 'zahl',
    einheit: 'EUR',
    beschreibung: 'Kapital, das bis zu 80 % Beleihungsauslauf noch aufgenommen werden könnte'
  },
  {
    feld: 'kennzahl.mietrendite',
    art: 'zahl',
    einheit: 'Prozent',
    beschreibung: 'Jahresmiete im Verhältnis zum Marktwert der Bestandsimmobilien'
  },
  {
    feld: 'kennzahl.rateZuEinkommen',
    art: 'zahl',
    einheit: 'Prozent',
    beschreibung: 'Anteil der monatlichen Darlehensraten am Haushaltsnettoeinkommen'
  }
];

/** Alle erlaubten Feldnamen. */
export const FELD_NAMEN = FELD_LEXIKON.map((f) => f.feld);

/** Lexikoneintrag zu einem Feldnamen; unbekannt → undefined. */
export function feldDefinition(feld) {
  return FELD_LEXIKON.find((f) => f.feld === String(feld));
}

/**
 * Kennzahlen eines Vorgangs — die Werte, gegen die KI-Regeln geprüft werden.
 *
 * Fehlende Angaben bleiben `null` und werden NICHT durch 0 ersetzt: „kein
 * Sollzins erfasst" und „Sollzins 0 %" sind verschiedene Aussagen, und eine
 * Regel `sollzins < 1` darf nicht auf jedem ungepflegten Fall feuern.
 * Ausnahme sind Zählungen und Summen — dort ist 0 die richtige Antwort.
 *
 * @param {object} fall Voll-Aggregat (dashboardDaten.server.js)
 * @param {Date} [jetzt]
 * @returns {Record<string, number|string|boolean|null>}
 */
export function kennzahlenAusFall(fall, jetzt = new Date()) {
  const c = fall ?? {};
  const ast = Array.isArray(c.antragsteller) ? c.antragsteller : [];
  const kinder = Array.isArray(c.kinder) ? c.kinder : [];
  const immobilien = Array.isArray(c.immobilien) ? c.immobilien : [];
  const darlehen = Array.isArray(c.darlehen) ? c.darlehen : [];
  const bestand = immobilien.filter((im) => im?.typ === 'bestand');

  const restschuldSumme = summe(darlehen, (d) => d?.restschuldAbloese ?? d?.restschuld);
  const marktwertSumme = summe(bestand, (im) => im?.marktwert);
  const mieteinnahmenSumme = summe(immobilien, (im) => im?.mieteinnahmen);
  const nettoSumme = summe(ast, (a) => a?.nettoeinkommen);
  const rateSumme = summe(darlehen, (d) => d?.rate);

  // Verhältniszahlen nur bilden, wenn der Nenner trägt — sonst entstünde
  // Unendlich oder eine 0, die wie ein gemessener Wert aussähe.
  const beleihungsauslauf =
    marktwertSumme > 0 ? Math.round((restschuldSumme / marktwertSumme) * 1000) / 10 : null;
  const freierSpielraum =
    marktwertSumme > 0 ? Math.round(marktwertSumme * 0.8 - restschuldSumme) : null;
  const mietrendite =
    marktwertSumme > 0
      ? Math.round(((mieteinnahmenSumme * 12) / marktwertSumme) * 1000) / 10
      : null;
  const rateZuEinkommen = nettoSumme > 0 ? Math.round((rateSumme / nettoSumme) * 1000) / 10 : null;

  return {
    'fall.tageOhneBewegung': tageSeit(c.updatedAt, jetzt),
    'fall.zweck': String(c.zweck ?? ''),
    'fall.stage': String(c.stage ?? ''),

    'at.anzahl': ast.length,
    'at.nettoeinkommenSumme': nettoSumme,
    'at.alterAeltester': groesster(ast.map((a) => alterJahre(a?.geburtsdatum, jetzt))),
    'at.alterJuengster': kleinster(ast.map((a) => alterJahre(a?.geburtsdatum, jetzt))),
    'at.hatSelbststaendige': ast.some((a) => String(a?.beschaeftigungsart) === 'selbststaendig'),
    'at.steuerlastSumme': summe(ast, (a) => a?.steuerlastJahr),

    'kinder.anzahl': kinder.length,
    'kinder.alterJuengstes': kleinster(kinder.map((k) => alterJahre(k?.geburtsdatum, jetzt))),

    'immo.anzahl': immobilien.length,
    'immo.anzahlBestand': bestand.length,
    'immo.anzahlVermietet': immobilien.filter((im) => im?.nutzung === 'vermietet').length,
    'immo.marktwertSumme': marktwertSumme,
    'immo.mieteinnahmenSumme': mieteinnahmenSumme,
    'immo.baujahrAeltestes': kleinster(immobilien.map((im) => im?.baujahr)),
    'immo.anzahlUnmodernisiert': immobilien.filter((im) => im?.baujahr && !im?.modernisiert).length,
    'immo.hatErbbaurecht': immobilien.some((im) => Boolean(im?.erbbaurecht)),

    'darlehen.anzahl': darlehen.length,
    'darlehen.restschuldSumme': restschuldSumme,
    'darlehen.rateSumme': rateSumme,
    'darlehen.sollzinsMax': groesster(darlehen.map((d) => d?.sollzins)),
    'darlehen.sollzinsMin': kleinster(darlehen.map((d) => d?.sollzins)),
    'darlehen.monateBisBindungsende': kleinster(darlehen.map((d) => monateBis(d?.bindEnd, jetzt))),
    'darlehen.jahreSeitAeltestemStart': (() => {
      const aeltestes = kleinster(darlehen.map((d) => d?.startYear));

      return aeltestes === null ? null : jetzt.getFullYear() - aeltestes;
    })(),
    'darlehen.hatSondertilgungsrecht': darlehen.some((d) =>
      Boolean(d?.sondertilgungProzent || d?.sondertilgungRecht || d?.sondertilgung)
    ),

    'kennzahl.beleihungsauslauf': beleihungsauslauf,
    'kennzahl.freierSpielraumBis80': freierSpielraum,
    'kennzahl.mietrendite': mietrendite,
    'kennzahl.rateZuEinkommen': rateZuEinkommen
  };
}

/**
 * Verteilung einer Kennzahl über den Bestand — die Vorlage für den KI-Prompt.
 *
 * Zahlen werden zu Spannweite/Median verdichtet, Texte und Wahrheitswerte zu
 * Häufigkeiten. Damit sieht das Modell, WO im Bestand überhaupt Masse liegt,
 * ohne je einen einzelnen Kunden zu sehen.
 *
 * @param {Array<object>} kennzahlenListe Ergebnisse von kennzahlenAusFall()
 * @returns {Array<object>} je Lexikoneintrag eine Zeile
 */
export function bestandsProfil(kennzahlenListe) {
  const liste = Array.isArray(kennzahlenListe) ? kennzahlenListe : [];

  return FELD_LEXIKON.map((def) => {
    const werte = liste.map((k) => k?.[def.feld]).filter((w) => w !== null && w !== undefined);
    const basis = { feld: def.feld, einheit: def.einheit ?? '', gepflegt: werte.length };

    if (!werte.length) return { ...basis, hinweis: 'im Bestand nirgends gepflegt' };

    if (def.art === 'wahrheit') {
      return { ...basis, trifftZu: werte.filter(Boolean).length };
    }

    if (def.art === 'text') {
      const zaehler = new Map();
      for (const w of werte) {
        const s = String(w);
        if (!s) continue;
        zaehler.set(s, (zaehler.get(s) ?? 0) + 1);
      }

      return {
        ...basis,
        haeufigste: [...zaehler.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([wert, anzahl]) => ({ wert, anzahl }))
      };
    }

    const sortiert = werte
      .map(Number)
      .filter(Number.isFinite)
      .sort((a, b) => a - b);
    if (!sortiert.length) return { ...basis, hinweis: 'keine auswertbaren Zahlen' };

    const bei = (anteil) =>
      sortiert[Math.min(sortiert.length - 1, Math.floor(sortiert.length * anteil))];

    return {
      ...basis,
      min: sortiert[0],
      p25: bei(0.25),
      median: bei(0.5),
      p75: bei(0.75),
      max: sortiert[sortiert.length - 1]
    };
  });
}
