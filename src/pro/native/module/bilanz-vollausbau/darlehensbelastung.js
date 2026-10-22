// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · DARLEHENSBELASTUNGSQUOTE über alle Darlehen des Haushalts
// (Martin 01.10.2026: „Berechnung für die Darlehensbelastungsquote über alle
// Darlehen hinweg unter dem Reinvermögen … dazu den Berechnungsweg, einmal mit
// und einmal ohne neues Angebot").
//
// REINES JS (kein React) — geprüft in scripts/darlehensbelastungAssertions.mjs.
//
// Zähler  = Σ monatliche Darlehensraten des Haushalts
//             Immobiliendarlehen (Bestandsobjekte + bestehende Darlehen am
//             Finanzierungsobjekt)                       b.bestandsImmoRaten + b.foImmoRaten
//           + Verbraucherkredite (Raten-/Privat-/Rahmenkredit, Kreditkarte …)
//                                                        b.verbRatenVerbraucher
//           + Kredite finanzierter Solaranlagen          b.ausgaben.solarFinanzierung
//           OHNE neues Angebot (= heute):
//           + Raten der zur Ablösung markierten Verbindlichkeiten — sie laufen
//             HEUTE noch, erst die neue Finanzierung löst sie ab (b.abgeloesteRaten)
//           MIT neuem Angebot (= nach der Finanzierung):
//           + Rate des neuen Angebots; die abgelösten Raten fallen weg
// Nenner  = Einnahmen mtl. der Bilanz (b.gesamtEinkommen) — exakt die Zahl der
//           KPI-Kachel „Einkommen mtl." (Netto AT1/AT2, Kindergeld, Elterngeld,
//           Mieteinnahmen, Nebenbeschäftigung, Klassik-Einnahmen, PV). Dieselbe
//           Basis wie die DSTI-Schuldendienstquote des Kreditvotums
//           (pruefungen/votumPruefung.js → votumKennzahlen).
// Quote   = Zähler ÷ Nenner × 100, eine Nachkommastelle. Ampel wie die
//           Tragfähigkeits-Ampel des Einkommensbereichs (quotenAmpel:
//           < 35 % tragfähig, ≤ 45 % angespannt, darüber kritisch).
//
// NEUES ANGEBOT — es wird NICHTS geraten, Reihenfolge der Quellen:
//   1. In EP2 GEMERKTES Angebot des Vorgangs (ep2Angebote der Fallseite →
//      flacheAngebote, Merkmal `gemerkt`, Feld rateMonatlich). Mehrere gemerkte
//      Angebote sind ALTERNATIVEN, keine Summe: gerechnet wird das mit dem
//      niedrigsten Sollzins, die übrigen werden mit ihrer Rate genannt.
//   2. Sonst „Geplantes Darlehen (Neugeschäft)" der Lebensphasenplanung
//      (proAnalyse.lebensphasen.geplanteDarlehen): erfasste Rate, sonst die
//      Annuität aus Nominal/Sollzins/Tilgung — dieselbe Regel wie der
//      Lebensphasen-Kern (annuitaet). Mehrere geplante Darlehen SUMMIEREN sich
//      (Bausteine einer Finanzierung).
//   3. Sonst kein Angebot: die Variante „mit" bleibt leer („–") und nennt, was
//      zu tun ist.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { flacheAngebote } from '../angebote/angeboteLogik';
import { annuitaet } from '../lebensphasen/lebensphasenRechnen';
import { LP_PFAD } from '../lebensphasen/lebensphasenQuelle';
import { quotenAmpel } from '../einkommen-kalkulatoren/einkommenRechnen';

const z = (v) => {
  const n = Number(v);

  return Number.isFinite(n) ? n : 0;
};
const r2 = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;
const alsListe = (v) => (Array.isArray(v) ? v : []);
const text = (v) => String(v ?? '').trim();
/** Sollzins aus EP2 (Number) oder Blanko-/Direktzeilen („3,45"). */
const sollzinsZahl = (v) => parseFloat(String(v ?? '').replace(',', '.')) || 0;

/** Anbietername einer flachen Angebotszeile (EP2: produktAnbieter.name). */
export function angebotAnbieter(zeile) {
  return (
    text(zeile?.produktAnbieter?.name) ||
    text(zeile?.anbieterName) ||
    text(zeile?.bank) ||
    'Anbieter'
  );
}

/**
 * Das „neue Angebot" für die Variante MIT: gemerktes EP2-Angebot, sonst
 * geplante Darlehen der Lebensphasenplanung, sonst null.
 *
 * @param {object} daten     applicationData der Pro-Akte
 * @param {unknown[]} angebote ep2Angebote der Fallseite (gemerkte oder frische)
 * @returns {null | {quelle:'ep2'|'geplant', rate:number, label:string,
 *   darlehensSumme:number, sollZins:number|null,
 *   positionen:{label:string, rate:number, berechnet?:boolean}[],
 *   alternativen:{label:string, rate:number, sollZins:number|null}[]}}
 */
export function neuesAngebotErmitteln(daten, angebote) {
  const gemerkte = flacheAngebote(angebote)
    .filter((zl) => zl?.gemerkt === true && z(zl?.rateMonatlich) > 0)
    .sort((a, b) => (sollzinsZahl(a?.sollZins) || 99) - (sollzinsZahl(b?.sollZins) || 99));
  if (gemerkte.length) {
    const [erstes, ...weitere] = gemerkte;
    const label = `Gemerktes Angebot ${angebotAnbieter(erstes)}`;
    const rate = r2(z(erstes.rateMonatlich));

    return {
      quelle: 'ep2',
      rate,
      label,
      darlehensSumme: z(erstes.darlehensSumme),
      sollZins: sollzinsZahl(erstes.sollZins) || null,
      positionen: [{ label, rate }],
      alternativen: weitere.map((w) => ({
        label: angebotAnbieter(w),
        rate: r2(z(w.rateMonatlich)),
        sollZins: sollzinsZahl(w.sollZins) || null
      }))
    };
  }

  const geplante = alsListe(liesPfad(daten, LP_PFAD.geplanteDarlehen))
    .map((g, i) => {
      const rateErfasst = z(g?.rate);
      const berechnet = !(rateErfasst > 0);
      const rate = berechnet
        ? annuitaet(g?.nominal, g?.sollzins, g?.tilgungProzent)
        : r2(rateErfasst);

      return {
        label: text(g?.label) || `Geplantes Darlehen ${i + 1}`,
        rate,
        nominal: z(g?.nominal),
        berechnet
      };
    })
    .filter((g) => g.rate > 0);
  if (geplante.length) {
    return {
      quelle: 'geplant',
      rate: r2(geplante.reduce((s, g) => s + g.rate, 0)),
      label:
        geplante.length === 1
          ? `${geplante[0].label} (Lebensphasenplanung)`
          : `${geplante.length} geplante Darlehen (Lebensphasenplanung)`,
      darlehensSumme: r2(geplante.reduce((s, g) => s + g.nominal, 0)),
      sollZins: null,
      positionen: geplante.map((g) => ({ label: g.label, rate: g.rate, berechnet: g.berechnet })),
      alternativen: []
    };
  }

  return null;
}

/**
 * Darlehensbelastungsquote in zwei Varianten — ohne (heute) und mit neuem
 * Angebot (nach der Finanzierung) — samt Berechnungsweg (Posten, Summe,
 * Nenner, Quote, Ampel).
 *
 * @param {object} b  Ergebnis von berechneBilanzVoll()
 * @param {ReturnType<typeof neuesAngebotErmitteln>} [neuesAngebot]
 */
export function berechneDarlehensbelastung(b, neuesAngebot = null) {
  const immoRaten = r2(z(b?.bestandsImmoRaten) + z(b?.foImmoRaten));
  const verbraucherRaten = r2(z(b?.verbRatenVerbraucher));
  const solarRaten = r2(z(b?.ausgaben?.solarFinanzierung));
  const abgeloesteRaten = r2(z(b?.abgeloesteRaten));
  const abgeloesteAnzahl = z(b?.abgeloesteVerbindlichkeiten);
  const nenner = r2(z(b?.gesamtEinkommen));
  const neueRate = neuesAngebot ? r2(z(neuesAngebot.rate)) : 0;

  const posten = (mit) => [
    {
      key: 'immo',
      label: 'Immobiliendarlehen (Bestand + Finanzierungsobjekt)',
      betrag: immoRaten
    },
    { key: 'verbraucher', label: 'Verbraucherkredite', betrag: verbraucherRaten },
    ...(solarRaten > 0
      ? [{ key: 'solar', label: 'Solaranlagen-Finanzierung', betrag: solarRaten }]
      : []),
    ...(abgeloesteRaten > 0
      ? [
          mit
            ? {
                key: 'abgeloest',
                label: `Zur Ablösung markiert (${abgeloesteAnzahl}) — entfällt mit der Finanzierung`,
                betrag: 0,
                entfaellt: abgeloesteRaten
              }
            : {
                key: 'abgeloest',
                label: `Zur Ablösung markiert (${abgeloesteAnzahl}) — läuft heute noch`,
                betrag: abgeloesteRaten
              }
        ]
      : []),
    ...(mit ? [{ key: 'neu', label: neuesAngebot.label, betrag: neueRate, neu: true }] : [])
  ];

  const variante = (mit) => {
    const p = posten(mit);
    const summe = r2(p.reduce((s, x) => s + x.betrag, 0));
    const quote = nenner > 0 ? r1((summe / nenner) * 100) : null;

    return { posten: p, summe, quote, ampel: quotenAmpel(quote) };
  };

  const ohne = variante(false);
  const mit = neuesAngebot ? variante(true) : null;

  const hinweise = [];
  if (mit && z(b?.foImmoRaten) > 0) {
    hinweise.push(
      'Bestehende Darlehen am Finanzierungsobjekt zählen in beiden Varianten weiter. Löst das ' +
        'neue Angebot sie ab (Anschlussfinanzierung/Umschuldung), ihr Laufzeitende in der ' +
        'Vermögensbilanz auf den Ablösetermin setzen — sonst zählen beide Raten.'
    );
  }
  if (neuesAngebot?.alternativen?.length) {
    hinweise.push(
      `${neuesAngebot.alternativen.length} weitere gemerkte Angebote sind Alternativen und ` +
        'nicht mitgerechnet — gerechnet wird das Angebot mit dem niedrigsten Sollzins.'
    );
  }

  return {
    nenner,
    hatDaten: nenner > 0 || ohne.summe > 0,
    ohne,
    mit,
    neuesAngebot,
    deltaQuote: mit && mit.quote != null && ohne.quote != null ? r1(mit.quote - ohne.quote) : null,
    hinweise
  };
}
