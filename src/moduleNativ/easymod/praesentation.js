// ─────────────────────────────────────────────────────────────────────────────
// EasyMod — Nutzlast der Angebotspräsentation.
//
// Port von angebotZuPayload() und praesentationsPayload() aus
// easyhypo/public/easymod.html (Z. 1724–1785). Das Original übergab diese
// Struktur über window.EasyAngebot (base64url im URL-Hash + localStorage-Key
// 'easyAngebotPayload') an die gemeinsame Seite /angebots-praesentation.html.
//
// Diese Seite ist in der Suite (noch) nicht nativ nachgebaut — siehe offene
// Punkte. Damit die Beratung nicht stillsteht, zeigt das Modul die Nutzlast in
// einem eigenen Dialog (./PraesentationsDialog) an. Die DATENSTRUKTUR bleibt
// bewusst unverändert (modul/titel/stand/parameter/angebote[…]), damit ein
// späterer Absprung auf die gemeinsame Präsentationsseite nichts umbauen muss.
//
// ZUSCHNITT 06.08.2026 (Martin): Bauspar-Kombikredit und Bausparvertrag sind
// aus EasyMod entfernt. Die beiden Zweige für type 'combo' und 'bauspar' samt
// ihren Phasenblöcken (Anspar-/Vorfinanzierungsphase, Bauspardarlehen) fielen
// damit weg — es bleibt der einphasige Blankokredit.
// ─────────────────────────────────────────────────────────────────────────────
import { TEXTE } from './konstanten';
import { formatMoney, formatPercent, labelZweck, truthy } from './formatierung';
import { formatDurationYearsMonths } from './rechenkern';

/** Höchstzahl der Angebote in einer Sammelpräsentation (Original: slice(0,5)). */
export const MAX_ANGEBOTE = 5;

/** Ein gerechnetes Angebot → Präsentationsblock. */
export function angebotZuNutzlast(angebot) {
  const kennzahlen = [];
  const push = (label, wert) => kennzahlen.push({ label, wert });

  const haupt = { label: 'Effektivzins', wert: formatPercent(angebot.blankoEffectiveRate) };
  push('Monatliche Rate', formatMoney(angebot.monthlyPayment));
  push('Sollzins', formatPercent(angebot.blankoNominalRate));
  push('Laufzeit', formatDurationYearsMonths(angebot.termMonths));
  push('Gesamtkosten', formatMoney(angebot.totalCost));
  if (angebot.blankoSpecialRepayment) push('Sondertilgung', angebot.blankoSpecialRepayment);

  return {
    anbieter: angebot.provider,
    produkt: angebot.product,
    tarif: angebot.tariffCode,
    badge: angebot.badge,
    demo: truthy(angebot.demo),
    hauptKennzahl: haupt,
    kennzahlen,
    phasen: [
      {
        titel: 'Modernisierungsdarlehen (ohne Grundschuld)',
        rate: `${formatMoney(angebot.monthlyPayment)} / Monat`,
        detail: `Sollzins ${formatPercent(angebot.blankoNominalRate)} · Effektiv ${formatPercent(
          angebot.blankoEffectiveRate
        )} · ${formatDurationYearsMonths(angebot.termMonths)}`
      }
    ],
    hinweis: angebot.notes || ''
  };
}

/** Gesamte Präsentationsnutzlast zu einer Auswahl von Angeboten. */
export function praesentationsNutzlast(angebote, eingabe) {
  return {
    modul: 'easymod',
    titel: TEXTE.praesentationTitel,
    stand: new Date().toLocaleDateString('de-DE'),
    // Der Darlehensbetrag ist seit dem Zuschnitt abgeleitet — die Präsentation
    // zeigt deshalb die Herleitung statt einer einzelnen Eingabezahl.
    parameter: [
      { label: 'Maßnahmenkosten', wert: formatMoney(eingabe.massnahmenKosten) },
      { label: 'Eigenleistung', wert: formatMoney(eingabe.eigenleistung) },
      { label: 'Förderzuschuss', wert: formatMoney(eingabe.foerderZuschuss) },
      { label: 'Darlehensbedarf', wert: formatMoney(eingabe.amount) },
      { label: 'Verwendungszweck', wert: labelZweck(eingabe.purpose) },
      { label: 'Wunschlaufzeit', wert: formatDurationYearsMonths(eingabe.termMonths) }
    ],
    angebote: (angebote || []).map(angebotZuNutzlast)
  };
}
