// ─────────────────────────────────────────────────────────────────────────────
// Sparkasse Nürnberg — Bankenspiegel, Vordruck SK094560 (Fassung Okt. 2024),
// Querformat, eine wiederholbare Tabellenzeile.
//
// Nicht generisch: „Sparkasse Nürnberg" steht fest im template (Fußzeile und
// Spaltenkopf „Kreditgeber (Sparkasse Nürnberg nicht notwendig)").
//
// ── FELDBINDUNG ─────────────────────────────────────────────────────────────
// Kopf (PMSDATA): KIZEILE21 „Firma:" (→ Antragsteller), STICHTAG
//   „Bankenspiegel per Stand:" (Textfeld). INSTITUT*/MARKELOGO/IMPRESSUM sind
//   Institutsdaten der Sparkasse → bleiben leer. AKTUELLESDATUM0 „Datum" der
//   Unterschrift → leer. UNTERSCHRIFTKLAR51/52 = Klarname unter der Unterschrift.
// Tabelle: Teilformular DS1.Inhalt.P4.Tabelle4.Zeile2 (occur max -1, OHNE
//   eigenes bind → Instanzzahl über Namensbindung an gleichnamige
//   Datengruppen). Seine Felder binden ABSOLUT und parallel an
//   PMSDATA.lfdNr4[*] (calculate: Index+1), Kreditgeber[*], Kreditart[*],
//   ursprKredit[*] (EUR, numericEdit), aktStand[*] (EUR, numericEdit),
//   Zinssatz[*] (%, numericEdit), Ablauf[*] (Ablauf der Zinsvereinbarung,
//   dateTimeEdit), Tilgungssatz[*] (%, numericEdit), Rate[*] (monatlich,
//   numericEdit), Rhythmus[*] („wenn nicht monatlich" → leer), Laufzeit[*]
//   (Darlehenslaufzeit/Kreditzusage bis, dateTimeEdit), Sicherheiten[*].
//
// ── VORLAGENFALLE leerer Export ─────────────────────────────────────────────
// Das datasets-Paket des Vordrucks enthält praktisch NICHTS (PMSDATA nur mit
// HILFSFELDSYSTEM, keine DS1-Datengruppen). Alle Knoten werden deshalb mit
// `knotenAnlegen` erzeugt: je Zeile i ein vollständiger Satz Spaltenknoten
// (leere Zellen als leerer Knoten — sonst verrutschten die Folgezeilen, weil
// Zeile i den i-ten Knoten jeder Spalte liest) und n Datengruppen
// DS1.Inhalt.P4.Tabelle4.Zeile2, damit Acrobat n Tabellenzeilen erzeugt.
// ─────────────────────────────────────────────────────────────────────────────
import { antragstellerNamen, isoDatum, num, OSPLUS_ZU_LEEREN, txt } from './gemeinsam';

export const ID = 'sparkasse-nuernberg-bankenspiegel-sk094560';

const P = 'PRINTJOB.PMSDATA';
export const SPALTEN = [
  'lfdNr4',
  'Kreditgeber',
  'Kreditart',
  'ursprKredit',
  'aktStand',
  'Zinssatz',
  'Ablauf',
  'Tilgungssatz',
  'Rate',
  'Rhythmus',
  'Laufzeit',
  'Sicherheiten'
];

/** Prozentsatz kanonisch mit bis zu 4 Nachkommastellen (Feldbild 9.99zz). */
const prozent = (v) => {
  const n = Number(String(v ?? '').replace(',', '.'));

  return Number.isFinite(n) && n !== 0 ? String(Math.round(n * 10000) / 10000) : '';
};

const EIGENE_SPARKASSE = /sparkasse\s+n(ü|ue)rnberg/i;

export function sparkasseNuernbergBankenspiegel(daten, fall) {
  const luecken = [];
  const alle = fall.verbindlichkeiten ?? [];
  const zeilen = alle.filter((v) => !EIGENE_SPARKASSE.test(txt(v.glaeubiger)));
  if (zeilen.length < alle.length) {
    luecken.push(
      'Kredite bei der Sparkasse Nürnberg sind laut Vordruck nicht anzugeben — ausgelassen'
    );
  }

  const namen = antragstellerNamen(fall);
  if (!namen) luecken.push('Name des Antragstellers fehlt');

  const pfade = {
    [`${P}.KIZEILE21`]: namen,
    [`${P}.STICHTAG`]: fall.heute,
    [`${P}.UNTERSCHRIFTKLAR51`]: fall.at1?.vollname ?? '',
    [`${P}.UNTERSCHRIFTKLAR52`]: fall.at2?.vollname ?? ''
  };

  zeilen.forEach((v, i) => {
    const werte = {
      lfdNr4: String(i + 1),
      Kreditgeber: txt(v.glaeubiger),
      Kreditart: txt(v.art),
      ursprKredit: num(v.betrag),
      aktStand: num(v.restschuld),
      Zinssatz: prozent(v.zins),
      Ablauf: isoDatum(v.zinsbindungBis),
      Tilgungssatz: prozent(v.tilgung),
      Rate: num(v.rate),
      Rhythmus: '',
      Laufzeit: isoDatum(v.laufzeitEnde),
      Sicherheiten: txt(v.sicherheiten)
    };
    for (const spalte of SPALTEN) pfade[`${P}.${spalte}[${i}]`] = werte[spalte];
  });

  if (!zeilen.length) {
    luecken.push('Keine Verbindlichkeiten erfasst — Tabelle bleibt leer');
  } else {
    if (zeilen.some((v) => !v.tilgung))
      luecken.push('Tilgungssatz nicht bei allen Krediten erfasst');
    if (zeilen.some((v) => !v.sicherheiten))
      luecken.push('Gestellte Sicherheiten/Covenants — nicht erfasst');
    luecken.push('Zahlungsrhythmus: leer = monatlich — abweichende Rhythmen bitte eintragen');
  }
  luecken.push('Datum und rechtsverbindliche Unterschrift(en) — handschriftlich');

  return {
    dokumente: [
      {
        titel: 'Bankenspiegel',
        xfa: {
          instanzen: { 'DS1.Inhalt.P4.Tabelle4.Zeile2': Math.max(1, zeilen.length) },
          pfade,
          knotenAnlegen: true,
          zuLeerenPraefixe: OSPLUS_ZU_LEEREN
        }
      }
    ],
    luecken: [...new Set(luecken)]
  };
}
