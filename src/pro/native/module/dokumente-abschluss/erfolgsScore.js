// ─────────────────────────────────────────────────────────────────────────────
// EasyFin-Erfolgsaussichtsscore — eigener, TRANSPARENTER Score neben dem
// abgeleiteten EP2-Richtwert.
//
// Auftrag (verbatim, 07.08.2026): „ermittle neben dem ermittelten Score von
// Europace2 auch einen eigenen EasyFin Erfolgsaussichtsscore der alle
// Parameter die Easyfin kennt anzeigt und als Tabelle für den Vermittler
// darstellt".
//
// Abgrenzung: Der bestehende d.score aus angebotRechnen.js ist ein aus den
// Angebotsdaten ABGELEITETER Richtwert (Hash, gekennzeichnet „geschätzt") und
// bleibt als EP2-Spalte stehen. DIESER Score hier rechnet ausschließlich mit
// nachvollziehbaren Größen aus Akte und Angebot — jede Zeile der Tabelle nennt
// Wert, Bewertung und den Grund. KEIN Votum der Bank, keine Zufallsanteile.
//
// Bewertungslogik: jeder Parameter bewertet sich als gut (0 Abzug),
// ok (−0,5), schwach (−1) oder kritisch (−2). Score = 10 − Summe, min 0.
// „mindern" zählt schwach+kritisch — das ist die Zahl, die der Vermittler dem
// Kunden nennt.
// ─────────────────────────────────────────────────────────────────────────────

const ABZUG = { gut: 0, ok: 0.5, schwach: 1, kritisch: 2 };

const eur = (n) =>
  `${(Math.round(Number(n) * 100) / 100).toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} €`;
const pzt = (n) => `${(Math.round(Number(n) * 10) / 10).toLocaleString('de-DE')} %`;

/** Ein Parameter: erster zutreffender Schwellwert gewinnt. */
function stufe(wert, stufen) {
  for (const [grenze, bewertung] of stufen) {
    if (wert <= grenze) return bewertung;
  }

  return stufen[stufen.length - 1][1];
}

/**
 * @param {object} d Ergebnis von offerDetail() (angebotRechnen.js)
 * @returns {{score:number,max:number,mindern:number,gesamt:number,naeherung:boolean,
 *            parameter:Array<{name:string,wert:string,bewertung:string,hinweis:string}>}}
 */
export function easyfinErfolgsScore(d) {
  const lp = d?.lebensphasen ?? {};
  const restQuote = Number(d?.summe) > 0 ? (Number(d?.restschuld) / Number(d.summe)) * 100 : 0;
  const anschlussPuffer = Number(d?.ueberschuss) - Math.max(0, Number(lp?.deltaRateAnschluss) || 0);

  const parameter = [
    {
      name: 'Beleihungsauslauf',
      wert: pzt(d?.ba),
      bewertung: stufe(Number(d?.ba) || 0, [
        [60, 'gut'],
        [80, 'ok'],
        [100, 'schwach'],
        [Infinity, 'kritisch']
      ]),
      hinweis: 'Anteil des Darlehens am Beleihungswert — unter 60 % beste Konditionenklasse.'
    },
    {
      name: 'Belastungsquote aktuell',
      wert: pzt(lp?.quoteAktuell),
      bewertung: stufe(Number(lp?.quoteAktuell) || 0, [
        [35, 'gut'],
        [40, 'ok'],
        [45, 'schwach'],
        [Infinity, 'kritisch']
      ]),
      hinweis: 'Rate plus bestehende Verpflichtungen im Verhältnis zum Haushaltseinkommen.'
    },
    {
      name: 'Haushaltsüberschuss',
      wert: eur(d?.ueberschuss),
      bewertung:
        Number(d?.ueberschuss) >= 500
          ? 'gut'
          : Number(d?.ueberschuss) >= 0
            ? 'ok'
            : Number(d?.ueberschuss) >= -200
              ? 'schwach'
              : 'kritisch',
      hinweis: 'Was nach Rate, Bewirtschaftung und Lebenshaltung monatlich übrig bleibt.'
    },
    {
      name: 'Anfängliche Tilgung',
      wert: pzt(d?.tilg),
      bewertung: Number(d?.tilg) >= 2.5 ? 'gut' : Number(d?.tilg) >= 1.5 ? 'ok' : 'schwach',
      hinweis: 'Unter 1,5 % wächst die Restschuld-Falle am Zinsbindungsende.'
    },
    {
      name: 'Zinsbindung',
      wert: `${Number(d?.zb) || 0} Jahre`,
      bewertung: Number(d?.zb) >= 15 ? 'gut' : Number(d?.zb) >= 10 ? 'ok' : 'schwach',
      hinweis: 'Längere Bindung = geringeres Anschlussrisiko.'
    },
    {
      name: 'Restschuld am Zinsbindungsende',
      wert: `${eur(d?.restschuld)} (${pzt(restQuote)})`,
      bewertung: stufe(restQuote, [
        [50, 'gut'],
        [70, 'ok'],
        [Infinity, 'schwach']
      ]),
      hinweis: 'Je niedriger die Quote, desto kleiner das Zinsänderungsrisiko.'
    },
    {
      name: `Anschlussrate bei Stresszins ${(Number(lp?.stressZins) || 6).toLocaleString('de-DE')} %`,
      wert: `${eur(lp?.rateAnschluss)} (Δ ${eur(lp?.deltaRateAnschluss)})`,
      bewertung: anschlussPuffer >= 0 ? 'gut' : anschlussPuffer >= -200 ? 'schwach' : 'kritisch',
      hinweis: 'Trägt der heutige Überschuss auch die teurere Anschlussrate?'
    },
    {
      name: 'Belastungsquote im Renteneintritt',
      wert: pzt(lp?.quoteRente),
      bewertung: stufe(Number(lp?.quoteRente) || 0, [
        [40, 'gut'],
        [55, 'ok'],
        [Infinity, 'schwach']
      ]),
      hinweis: 'Angenommen ~55 % Nettoniveau — Banken prüfen genau diese Phase.'
    },
    {
      name: 'Belastungsquote bei Einkommensrückgang −20 %',
      wert: pzt(lp?.quoteSchock),
      bewertung: stufe(Number(lp?.quoteSchock) || 0, [
        [40, 'gut'],
        [45, 'ok'],
        [Infinity, 'schwach']
      ]),
      hinweis: 'Puffer für Elternzeit, Jobwechsel oder Krankheit.'
    },
    {
      name: 'Kalkulatorische Volltilgung',
      wert: `${Number(lp?.kalkLaufzeitJ ?? d?.laufzeitJ) || 0} Jahre`,
      bewertung:
        Number(lp?.kalkLaufzeitJ ?? d?.laufzeitJ) <= 30
          ? 'gut'
          : Number(lp?.kalkLaufzeitJ ?? d?.laufzeitJ) <= 40
            ? 'ok'
            : 'schwach',
      hinweis: 'Gesamtdauer bis zur Schuldenfreiheit bei gleicher Rate.'
    }
  ];

  const abzug = parameter.reduce((s, p) => s + (ABZUG[p.bewertung] ?? 0), 0);
  const score = Math.max(0, Math.round(10 - abzug));
  const mindern = parameter.filter(
    (p) => p.bewertung === 'schwach' || p.bewertung === 'kritisch'
  ).length;

  return {
    score,
    max: 10,
    mindern,
    gesamt: parameter.length,
    // Ohne echte Haushaltszahlen rechnen die Quoten mit Näherungswerten —
    // der Vermittler soll das der Tabelle ansehen.
    naeherung: d?.haushaltEcht === false,
    parameter
  };
}
