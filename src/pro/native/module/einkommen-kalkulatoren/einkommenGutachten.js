// ─────────────────────────────────────────────────────────────────────────────
// Einkommensgutachten · FACHLICHE LOGIK
//
// Martin 06.08.2026: „das nettoeinkommenstool soll als ergebnis eine PDF
// Sachverständigen gutachten über die Einnahmen erzeugen".
//
// Diese Datei baut das Gutachten als DATENSTRUKTUR — Kopfdaten, Befund,
// Herleitung, Würdigung, Prüfvermerke. Das Zeichnen ins PDF macht
// einkommenGutachtenPdf.js. Die Trennung ist Absicht: der fachliche Inhalt
// bleibt ohne jsPDF testbar (npm run test:einkommengutachten).
//
// WAS DIESES GUTACHTEN IST (und was nicht):
// Es würdigt die vom Kalkulator ausgewerteten Entgeltnachweise und legt offen,
// wie aus ihnen ein anrechenbares Nettoeinkommen wird. Es ist eine gutachtliche
// Stellungnahme des Vermittlers gegenüber der Bank, KEIN Gutachten eines
// öffentlich bestellten Sachverständigen — der Titel darf das nicht suggerieren
// (§ 36 GewO). Deshalb heißt es „Gutachtliche Stellungnahme zum Einkommen".
//
// TRAGENDE FACHREGEL: Variable Bestandteile (Schicht-, Nacht-, Überstunden-,
// Bonuszahlungen) zählen nur, wenn sie NACHHALTIG fließen. Der Kalkulator legt
// die 75-%-Schwelle über die ausgewerteten Monate an; unterhalb davon fließen
// sie NICHT ins anrechenbare Einkommen. Das Gutachten muss diesen Schnitt
// benennen — sonst rechnet die Bank später anders als wir.
// ─────────────────────────────────────────────────────────────────────────────

/** Ab diesem Anteil ausgewerteter Monate gelten variable Anteile als nachhaltig. */
export const NACHHALTIG_SCHWELLE = 0.75;

/** Ab so vielen Monaten ist die Auswertung belastbar (Bankpraxis: 12 Monate). */
export const MONATE_BELASTBAR = 12;

export const GUTACHTEN_TITEL = 'Gutachtliche Stellungnahme zum Einkommen';

export const RECHTSHINWEIS =
  'Gutachtliche Stellungnahme des Finanzierungsvermittlers auf Grundlage der vorgelegten ' +
  'Entgeltnachweise. Keine Bewertung durch einen öffentlich bestellten und vereidigten ' +
  'Sachverständigen. Maßgeblich bleiben die Originalnachweise und die Kreditentscheidung ' +
  'des Instituts.';

const eur = (n) =>
  n == null || Number.isNaN(Number(n)) ? '—' : `${Number(n).toLocaleString('de-DE')} €`;

/** Datum als TT.MM.JJJJ — ohne Uhrzeit, das Gutachten ist tagesbezogen. */
export function datumDe(wert) {
  const d = wert instanceof Date ? wert : new Date(wert);
  if (Number.isNaN(d.getTime())) return '—';

  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Belastbarkeit der Datengrundlage — steuert die Würdigung.
 *   'belastbar'     ab 12 ausgewerteten Monaten
 *   'eingeschraenkt' 6 bis 11 Monate
 *   'unzureichend'   weniger als 6 Monate
 */
export function datenlage(monate) {
  const m = Number(monate) || 0;
  if (m >= MONATE_BELASTBAR) return 'belastbar';
  if (m >= 6) return 'eingeschraenkt';

  return 'unzureichend';
}

/**
 * Anrechenbares Einkommen und Spanne.
 * `anrechenbar` folgt der Bankpraxis: mit nachhaltigen variablen Anteilen der
 * Durchschnitt, sonst das Mindest-Netto. Die Differenz ist der Betrag, der bei
 * fehlender Nachhaltigkeit NICHT zählt — genau diese Zahl entscheidet später
 * über die Machbarkeit.
 */
export function einkommensRahmen(ergebnis = {}) {
  const min = Number(ergebnis.minNetto) || 0;
  const avg = Number(ergebnis.avgNetto) || 0;
  const nachhaltig = ergebnis.nachhaltig === true;
  const anrechenbar = nachhaltig ? avg : min;

  return {
    minNetto: min,
    avgNetto: avg,
    nachhaltig,
    anrechenbar,
    // Was durch die Nachhaltigkeitsprüfung wegfällt (nie negativ).
    nichtAngerechnet: Math.max(0, avg - anrechenbar),
    spanne: Math.max(0, avg - min)
  };
}

/**
 * Vollständiges Gutachten als Abschnittsliste.
 * Jeder Abschnitt: { titel, zeilen[] } — die PDF-Ausgabe rendert das linear,
 * die Bildschirmvorschau kann dieselbe Struktur nutzen.
 */
export function einkommenGutachten({
  person = {},
  beschaeftigung = '',
  arbeitgeber = '',
  ergebnis = null,
  zulagen = [],
  fallNummer = '',
  vermittler = {},
  stichtag = new Date()
} = {}) {
  const name = `${person.vorname ?? ''} ${person.nachname ?? ''}`.trim() || 'Antragsteller';
  const rahmen = einkommensRahmen(ergebnis ?? {});
  const monate = Number(ergebnis?.monate) || 0;
  const lage = datenlage(monate);

  const kopf = {
    titel: 'Gegenstand',
    zeilen: [
      `Antragsteller: ${name}`,
      beschaeftigung ? `Beschäftigung: ${beschaeftigung}` : null,
      arbeitgeber ? `Arbeitgeber: ${arbeitgeber}` : null,
      fallNummer ? `Vorgang: ${fallNummer}` : null,
      `Stichtag: ${datumDe(stichtag)}`,
      vermittler.name ? `Erstellt durch: ${vermittler.name}` : null
    ].filter(Boolean)
  };

  if (!ergebnis) {
    return {
      titel: GUTACHTEN_TITEL,
      abschnitte: [
        kopf,
        {
          titel: 'Befund',
          zeilen: [
            'Es liegt kein ausgewertetes Ergebnis vor. Ohne analysierte Entgeltnachweise kann ' +
              'keine Stellungnahme zum anrechenbaren Einkommen abgegeben werden.'
          ]
        }
      ],
      kennzahlen: rahmen,
      datenlage: 'unzureichend',
      hinweis: RECHTSHINWEIS
    };
  }

  const befund = {
    titel: 'Befund',
    zeilen: [
      `Anrechenbares Nettoeinkommen: ${eur(rahmen.anrechenbar)} monatlich.`,
      `Mindest-Netto laut Arbeitsvertrag: ${eur(rahmen.minNetto)} monatlich.`,
      `Durchschnitt einschließlich variabler Anteile: ${eur(rahmen.avgNetto)} monatlich.`,
      rahmen.nichtAngerechnet > 0
        ? `Nicht angerechnet: ${eur(rahmen.nichtAngerechnet)} monatlich — die variablen Anteile ` +
          'erreichen die Nachhaltigkeitsschwelle nicht.'
        : null
    ].filter(Boolean)
  };

  const herleitung = {
    titel: 'Herleitung',
    zeilen: [
      `Ausgewertet wurden ${monate} ${monate === 1 ? 'Entgeltnachweis' : 'Entgeltnachweise'}.`,
      ergebnis.nachhaltig
        ? `Variable Bestandteile flossen in ${ergebnis.miteVar} von ${monate} Monaten und gelten ` +
          `damit als nachhaltig (Schwelle ${Math.round(NACHHALTIG_SCHWELLE * 100)} %). Sie sind ` +
          `mit durchschnittlich ${eur(ergebnis.avgVar)} monatlich eingerechnet.`
        : `Variable Bestandteile flossen in ${ergebnis.miteVar ?? 0} von ${monate} Monaten und ` +
          `verfehlen damit die Schwelle von ${Math.round(NACHHALTIG_SCHWELLE * 100)} %. Sie bleiben ` +
          'außer Ansatz; maßgeblich ist das Mindest-Netto.',
      zulagen.length
        ? `Erfasste variable Bestandteile: ${zulagen.map((z) => z?.typ ?? z).join(', ')}.`
        : 'Variable Bestandteile wurden nicht festgestellt; das Grundgehalt bildet das Gesamteinkommen.'
    ]
  };

  const wuerdigungText = {
    belastbar:
      `Die Datengrundlage umfasst ${monate} Monate und ist für die Einkommensbeurteilung ` +
      'belastbar. Der ausgewiesene Betrag kann der Kapitaldienstrechnung zugrunde gelegt werden.',
    eingeschraenkt:
      `Die Datengrundlage umfasst lediglich ${monate} Monate. Für eine Vollbeurteilung sind ` +
      `${MONATE_BELASTBAR} Monate üblich; einzelne Institute fordern Nachweise nach.`,
    unzureichend:
      `Die Datengrundlage umfasst nur ${monate} Monate und trägt keine abschließende ` +
      'Beurteilung. Weitere Entgeltnachweise sind vor Einreichung beizubringen.'
  };

  const wuerdigung = {
    titel: 'Würdigung',
    zeilen: [
      wuerdigungText[lage],
      rahmen.spanne > 0
        ? `Zwischen Mindest- und Durchschnittsnetto liegen ${eur(rahmen.spanne)} monatlich. ` +
          'Diese Spanne ist der Verhandlungsspielraum gegenüber dem Institut.'
        : 'Mindest- und Durchschnittsnetto stimmen überein; das Einkommen ist ohne variable Anteile stabil.'
    ]
  };

  const pruefvermerke = [];
  if (lage !== 'belastbar') {
    pruefvermerke.push(
      `Weitere Entgeltnachweise anfordern, bis ${MONATE_BELASTBAR} Monate vorliegen.`
    );
  }
  if (!rahmen.nachhaltig && rahmen.spanne > 0) {
    pruefvermerke.push(
      'Bei fortgesetztem Zufluss der variablen Anteile Nachweis über einen längeren Zeitraum ' +
        'nachreichen — das hebt das anrechenbare Einkommen.'
    );
  }
  pruefvermerke.push('Originalnachweise zur Einreichung bereithalten (Bank prüft eigenständig).');
  pruefvermerke.push(
    'Abweichende Anrechnungsregeln einzelner Institute beachten; maßgeblich ist deren Votum.'
  );

  return {
    titel: GUTACHTEN_TITEL,
    abschnitte: [
      kopf,
      befund,
      herleitung,
      wuerdigung,
      { titel: 'Prüfvermerke', zeilen: pruefvermerke }
    ],
    kennzahlen: rahmen,
    datenlage: lage,
    hinweis: RECHTSHINWEIS
  };
}

/**
 * Gutachten als Blockliste für das Server-PDF (server/pdf/gutachtenPdf.js,
 * Martin 01.10.2026: Einkommensgutachten „auf den PDF-Weg ziehen"): Kennzahlen
 * als Ampelband, je Abschnitt Überschrift + Absätze, Rechtshinweis zuletzt.
 */
export function gutachtenBloecke(gutachten) {
  if (!gutachten) return [];
  const k = gutachten.kennzahlen ?? {};
  const bloecke = [
    {
      art: 'held',
      titel: gutachten.titel,
      untertitel: `Datenlage: ${gutachten.datenlage ?? '–'} · EasyBaufi Nettoeinkommen-Kalkulator`,
      kennzahlen: [
        ['Anrechenbar', eur(k.anrechenbar)],
        ['Mindest-Netto', eur(k.minNetto)],
        ['Ø inkl. Zulagen', eur(k.avgNetto)]
      ]
    }
  ];
  for (const abschnitt of gutachten.abschnitte ?? []) {
    bloecke.push({ art: 'ueberschrift', text: abschnitt.titel });
    for (const z of abschnitt.zeilen ?? [])
      bloecke.push({ art: 'absatz', text: String(z), gross: true });
  }
  if (gutachten.hinweis) bloecke.push({ art: 'hinweis', text: gutachten.hinweis });

  return bloecke;
}

/** Gutachten als Fließtext — für Notizfeld, Mail oder Vorschau. */
export function gutachtenText(gutachten) {
  if (!gutachten) return '';
  const zeilen = [gutachten.titel, ''];
  for (const abschnitt of gutachten.abschnitte ?? []) {
    zeilen.push(abschnitt.titel);
    abschnitt.zeilen.forEach((z) => zeilen.push(`  ${z}`));
    zeilen.push('');
  }
  if (gutachten.hinweis) zeilen.push(gutachten.hinweis);

  return zeilen.join('\n');
}
