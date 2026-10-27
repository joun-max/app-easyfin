// ─────────────────────────────────────────────────────────────────────────────
// Die Sparkasse Bremen — Mietaufstellung, DSV-Vordruck 170430000 (11.2024),
// Querformat, je vermietetem Objekt ein Blatt mit 8 Mieterzeilen.
//
// Der Vordruck ist NICHT generisch: Logo und Schriftzug „Die Sparkasse Bremen"
// stehen fest im template (Teilformular LOGO, bind=none) — deshalb nur für
// Bremen katalogisiert.
//
// ── FELDBINDUNG (aus dem XFA-template, Koordinaten in mm) ───────────────────
// Kopf an PMSDATA (dataRef): KIZEILE21 „Name Antragsteller/Darlehensnehmer",
//   M3 „Mietaufstellung per" (dateTimeEdit → ISO), M4 „Immobilienart" (Kürzel
//   der Fußnote 1), M1 „Adresse Mietobjekt", PERSONENNR „Kundennummer" (Bank →
//   bleibt leer).
// Tabelle: Namensbindung in der Datengruppe V1, Zeilen y = 89 + 9·i (i = 0…7):
//   Spalte (x)                     Feld
//   Mieter (10)                    Textfeld9, 2, 3, 8, 4, 5, 6, 7 (je Zeile)
//   Nutzungsart G/W/ÖRM (22)       Textfeld1[i]
//   Geschoss/Lage (41)             Textfeld1[8 + i]
//   Wohn-/Nutzfläche m² (73)       NumerischesFeld9 … 16
//   Stellplätze Garage (88)        A2[0] … H2[0]   ┐ nicht befüllt: Art des
//   Stellplätze Tiefgarage (97)    A3 … H3         │ Stellplatzes ist im Fall
//   Stellplätze außen (111)        A2[1] … H2[1]   ┘ nicht erfasst
//   sonstige Information (122)     Textfeld1[16 + i]
//   Vertragsbeginn (184)           Textfeld1[24 + i]
//   Vertragsende (204)             Textfeld1[32 + i]
//   Netto-Kalt-Miete €/Monat (222) NumerischesFeld1 … 8
//   umlagef. Nebenkosten (251)     NumerischesFeld17 … 24
//   Summen GESAM3/GESAM4 rechnet der Vordruck selbst (calculate-Skript).
// Die Textfeld1-Indizes folgen der Dokumentreihenfolge des templates (die
// erste Geschoss-Zelle steht dort VOR den Flächenfeldern, die übrigen sieben
// dahinter — der Datenexport hat dieselbe Folge: 9 + 7 + 24 Knoten).
// scripts/xfaBankformulareAssertions.mjs prüft jede Zuordnung gegen die
// Koordinaten des templates.
//
// ── VORLAGENFALLE Mieter-Spalte ─────────────────────────────────────────────
// Laut Hinweis im Vordruck werden die Klarnamen der Mieter in der 1. Spalte
// durch BUCHSTABEN ersetzt (Beispielzeilen A/B/C). Deshalb steht dort nur der
// Buchstabe — kein Mietername im Dokument.
// ─────────────────────────────────────────────────────────────────────────────
import {
  antragstellerNamen,
  immobilienartKuerzel,
  inBlaetter,
  isoDatum,
  num,
  numMitNull,
  OSPLUS_ZU_LEEREN
} from './gemeinsam';

export const ID = 'sparkasse-bremen-mietaufstellung-dsv170430000';

/** Mieter-Spalte: Feldname je Zeile (nach y-Position im template). */
export const MIETER_FELDER = [
  'Textfeld9',
  'Textfeld2',
  'Textfeld3',
  'Textfeld8',
  'Textfeld4',
  'Textfeld5',
  'Textfeld6',
  'Textfeld7'
];

export const ZEILEN_JE_BLATT = 8;

/** Datenpfade einer Tabellenzeile i (0…7). */
export const spalten = (i) => ({
  mieter: `V1.${MIETER_FELDER[i]}`,
  nutzung: `V1.Textfeld1[${i}]`,
  lage: `V1.Textfeld1[${8 + i}]`,
  flaeche: `V1.NumerischesFeld${9 + i}`,
  info: `V1.Textfeld1[${16 + i}]`,
  beginn: `V1.Textfeld1[${24 + i}]`,
  ende: `V1.Textfeld1[${32 + i}]`,
  kaltmiete: `V1.NumerischesFeld${1 + i}`,
  nebenkosten: `V1.NumerischesFeld${17 + i}`
});

/** Ersatzbuchstabe für den Mieter (A, B, C …; ab der 27. Einheit Zahlen). */
const buchstabe = (n) => (n < 26 ? String.fromCharCode(65 + n) : String(n + 1));

export function sparkasseBremenMietaufstellung(daten, fall) {
  const luecken = [];
  const objekte = (fall.immobilien ?? []).filter((o) => o.vermietet);
  if (!objekte.length) luecken.push('Keine vermietete Bestandsimmobilie erfasst');

  const namen = antragstellerNamen(fall);
  if (!namen) luecken.push('Name des Antragstellers fehlt');

  const dokumente = [];
  for (const objekt of objekte) {
    const titel = objekt.anschrift || 'Objekt';
    if (!objekt.anschrift) luecken.push('Objektanschrift fehlt');
    const art = immobilienartKuerzel(objekt);
    if (!art)
      luecken.push(`${titel}: Immobilienart (ETW/EFH/MFH/WGH …) nicht eindeutig — bitte eintragen`);

    const einheiten = objekt.einheiten ?? [];
    if (einheiten.some((e) => e.ausGesamtmiete)) {
      luecken.push(`${titel}: Mieteinheiten nicht erfasst — nur Gesamtmiete in einer Zeile`);
    }
    if (einheiten.some((e) => e.stellplatz)) {
      luecken.push(
        `${titel}: Stellplätze (Garage/Tiefgarage/außen) — Art nicht erfasst, bitte eintragen`
      );
    }

    const blaetter = inBlaetter(einheiten, ZEILEN_JE_BLATT);
    blaetter.forEach((blatt, b) => {
      const pfade = {};
      blatt.forEach((e, i) => {
        const s = spalten(i);
        const lfd = b * ZEILEN_JE_BLATT + i;
        pfade[s.mieter] = buchstabe(lfd);
        pfade[s.nutzung] = e.ausGesamtmiete ? '' : e.gewerblich ? 'G' : 'W';
        pfade[s.lage] = e.lage ?? '';
        pfade[s.flaeche] = num(e.flaeche);
        pfade[s.info] = e.leer ? 'Leerstand' : e.ausGesamtmiete ? 'Gesamtmiete des Objekts' : '';
        pfade[s.beginn] = e.seit ?? '';
        pfade[s.ende] = e.bis ?? '';
        pfade[s.kaltmiete] = e.leer ? numMitNull(0) : num(e.kaltmiete);
        pfade[s.nebenkosten] = e.leer ? numMitNull(0) : num(e.nebenkosten);
      });

      dokumente.push({
        titel: blaetter.length > 1 ? `${titel} (Blatt ${b + 1})` : titel,
        xfa: {
          werte: {
            KIZEILE21: namen,
            M1: objekt.anschrift,
            M3: isoDatum(fall.heute),
            M4: art
          },
          pfade,
          zuLeerenPraefixe: OSPLUS_ZU_LEEREN
        }
      });
    });
  }

  if (dokumente.length) {
    luecken.push('Ort/Datum und Unterschrift des Eigentümers — handschriftlich');
  }

  return { dokumente, luecken: [...new Set(luecken)] };
}
