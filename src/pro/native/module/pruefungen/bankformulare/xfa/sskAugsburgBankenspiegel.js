// ─────────────────────────────────────────────────────────────────────────────
// Stadtsparkasse Augsburg — Banken- und Verbindlichkeitsaufstellung,
// Vordruck SK32161 (01/2024), Querformat, dynamische Tabellen.
//
// Nicht generisch: „Stadtsparkasse Augsburg" steht fest im Kopf des templates.
//
// ── FELDBINDUNG (Namensbindung unter Seite1, Spalten = Reihenfolge der
//    Tabellenzellen; Kopfzeilen im template als <draw>) ───────────────────────
// Kopf (PMSDATA): STICHTAG „(Stichtag)", KIZEILE21/KIZEILE22 „für:" (Name,
//   Anschrift). Ankreuzfelder KREDITLINIEN/DARLEHEN („Ich/wir versichere(n),
//   dass … keine …") sind Kundenerklärungen — werden NIE gesetzt.
// 1. Revolvierende Kreditlinien — Tabelle1:
//   feste Zeilen r = 1…4: Kreditlinien.Zeile<r>.Textfeld1<r><c>, danach
//   wiederholbar KreditlinieZeile[k].Tabellenzeile_dyn.Zeile5 (Zelle150 =
//   lfd. Nr., Textfeld151…158). Spalten c: 1 Kreditgeber, 2 Kreditart,
//   3 Höhe der Kreditlinie (T€), 4 Laufzeit, 5 Zinssatz % p. a.,
//   6 Annuität/Tilgung p. a. (T€), 7 Sicherheiten/Covenants,
//   8 Verwendungszweck/Ergänzungen.
// 2. Darlehen und sonstige Verbindlichkeiten — Tabelle2:
//   feste Zeilen r = 1…5: Darlehen.Zeile<r>.Textfeld2<r><c>, danach
//   wiederholbar Darlehenzeile[k].Tabellenzeile_dyn.Zeile7 (Textfeld270 =
//   lfd. Nr., Textfeld271…2710). Spalten c: 1 Kreditgeber, 2 Kreditart,
//   3 Saldo (Valuta) T€, 4 Kreditlaufzeit (endfällig zum), 5 Zinssatz % p. a.,
//   6 Ende der Zinsbindung, 7 Ratenhöhe p. a. (T€), 8 Ratenart
//   (Tilgung/Annuität — nicht erfasst, bleibt leer), 9 Sicherheiten,
//   10 Verwendungszweck/Ergänzungen.
// Alle Tabellenzellen sind Textfelder → deutsch formatiert.
// Unterschrift: Textfeld1 trägt im Export „Augsburg, den" (Ort der fremden
// Sitzung) → geleert; Datum bleibt leer.
// ─────────────────────────────────────────────────────────────────────────────
import { antragstellerNamen, de, teurDe, OSPLUS_ZU_LEEREN } from './gemeinsam';

export const ID = 'ssk-augsburg-bankenspiegel-sk32161';

export const FESTE_KREDITLINIEN = 4;
export const FESTE_DARLEHEN = 5;

/** Revolvierende Linien erkennt nur der ausdrückliche Name — sonst Darlehen. */
const REVOLVIEREND = /dispo|rahmenkredit|kontokorrent|kreditlinie|kreditkarte|abrufkredit/i;

/** Pfad der Zelle c einer Kreditlinien-Zeile (0-basiert über alle Zeilen). */
export function kreditlinienZelle(zeile, c) {
  if (zeile < FESTE_KREDITLINIEN) {
    const r = zeile + 1;

    return `Seite1.Tabelle1.Kreditlinien.Zeile${r}.Textfeld1${r}${c}`;
  }
  const k = zeile - FESTE_KREDITLINIEN;
  const feld = c === 0 ? 'Zelle150' : `Textfeld15${c}`;

  return `Seite1.Tabelle1.KreditlinieZeile[${k}].Tabellenzeile_dyn.Zeile5.${feld}`;
}

/** Pfad der Zelle c einer Darlehenszeile (0-basiert über alle Zeilen). */
export function darlehenZelle(zeile, c) {
  if (zeile < FESTE_DARLEHEN) {
    const r = zeile + 1;

    return `Seite1.Tabelle2.Darlehen.Zeile${r}.Textfeld2${r}${c}`;
  }
  const k = zeile - FESTE_DARLEHEN;

  return `Seite1.Tabelle2.Darlehenzeile[${k}].Tabellenzeile_dyn.Zeile7.Textfeld27${c}`;
}

const zweckText = (v) =>
  [v.zweck !== v.art ? v.zweck : '', v.immobilie && `Objekt ${v.immobilie}`]
    .filter(Boolean)
    .join(', ');

export function sskAugsburgBankenspiegel(daten, fall) {
  const luecken = [];
  const alle = fall.verbindlichkeiten ?? [];
  const linien = alle.filter((v) => REVOLVIEREND.test(`${v.art} ${v.zweck}`));
  const darlehen = alle.filter((v) => !linien.includes(v));

  const namen = antragstellerNamen(fall);
  if (!namen) luecken.push('Name des Antragstellers fehlt');

  const pfade = {
    // Ort der fremden Sitzung („Augsburg, den") leeren.
    'Seite1.Unterschrift.Textfeld1': ''
  };
  const instanzen = {};

  linien.forEach((v, z) => {
    const zelle = (c) => kreditlinienZelle(z, c);
    if (z >= FESTE_KREDITLINIEN) pfade[zelle(0)] = `${z + 1}.`;
    pfade[zelle(1)] = v.glaeubiger;
    pfade[zelle(2)] = v.art;
    pfade[zelle(3)] = teurDe(v.betrag);
    pfade[zelle(4)] = v.laufzeitEnde;
    pfade[zelle(5)] = de(v.zins, 2, false);
    pfade[zelle(6)] = teurDe((Number(v.rate) || 0) * 12);
    pfade[zelle(7)] = v.sicherheiten;
    pfade[zelle(8)] = zweckText(v);
  });
  if (linien.length > FESTE_KREDITLINIEN) {
    instanzen['Seite1.Tabelle1.KreditlinieZeile'] = linien.length - FESTE_KREDITLINIEN;
  }

  darlehen.forEach((v, z) => {
    const zelle = (c) => darlehenZelle(z, c);
    if (z >= FESTE_DARLEHEN) pfade[zelle(0)] = `${z + 1}.`;
    pfade[zelle(1)] = v.glaeubiger;
    pfade[zelle(2)] = v.art;
    pfade[zelle(3)] = teurDe(v.restschuld);
    pfade[zelle(4)] = v.laufzeitEnde;
    pfade[zelle(5)] = de(v.zins, 2, false);
    pfade[zelle(6)] = v.zinsbindungBis;
    pfade[zelle(7)] = teurDe((Number(v.rate) || 0) * 12);
    pfade[zelle(9)] = v.sicherheiten;
    pfade[zelle(10)] = zweckText(v);
    if (!v.restschuld) luecken.push(`${v.glaeubiger || 'Verbindlichkeit'}: Saldo nicht erfasst`);
  });
  if (darlehen.length > FESTE_DARLEHEN) {
    instanzen['Seite1.Tabelle2.Darlehenzeile'] = darlehen.length - FESTE_DARLEHEN;
  }

  if (!alle.length) {
    luecken.push(
      'Keine Verbindlichkeiten erfasst — Erklärung „keine weiteren Verbindlichkeiten" kreuzt der Kunde selbst an'
    );
  }
  if (darlehen.length) luecken.push('Ratenart (Tilgung/Annuität) — nicht erfasst, bitte eintragen');
  if (!linien.length) {
    luecken.push(
      'Revolvierende Kreditlinien (Dispo, Rahmenkredit …) — keine erfasst; ggf. Kunde ankreuzen lassen'
    );
  }
  if (alle.some((v) => !v.sicherheiten))
    luecken.push('Sicherheiten/Covenants je Kredit — nicht erfasst');
  luecken.push('Ort, Datum und Unterschrift(en) — handschriftlich');

  return {
    dokumente: [
      {
        titel: 'Banken- und Verbindlichkeitsaufstellung',
        xfa: {
          werte: {
            STICHTAG: fall.heute,
            KIZEILE21: namen,
            KIZEILE22: fall.at1?.anschrift ?? ''
          },
          instanzen,
          pfade,
          zuLeerenPraefixe: OSPLUS_ZU_LEEREN
        }
      }
    ],
    luecken: [...new Set(luecken)],
    // für Assertions/Diagnose
    anzahl: { kreditlinien: linien.length, darlehen: darlehen.length }
  };
}
