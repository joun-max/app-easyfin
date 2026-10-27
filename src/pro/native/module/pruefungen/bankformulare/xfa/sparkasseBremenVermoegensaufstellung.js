// ─────────────────────────────────────────────────────────────────────────────
// Die Sparkasse Bremen — Vermögensaufstellung, DSV-Vordruck 170450000
// (05.2017), Querformat, zwei Seiten (V1 Immobilien, R1 sonstige
// Verbindlichkeiten und Vermögenswerte).
//
// Nicht generisch: Schriftzug „Die Sparkasse Bremen / Finanzdienstleistung"
// steht fest im template (bind=none) — deshalb nur für Bremen katalogisiert.
//
// ── FELDBINDUNG SEITE 1 (V1, Namensbindung; Zeilen y = 65 + 9·i, i = 0…9) ────
//   Kopf (PMSDATA): KIZEILE21 „Name Antragsteller/Darlehensnehmer",
//   KIZEILE22 „Anschrift", DateField1 (in V1) „Vermögensaufstellung per" (ISO),
//   PERSONENNR „Kundennummer" (Bank → leer).
//   Spalte (x)                               Feld
//   Objekt Anschrift (19)                    Textfeld1[i]
//   Art¹ (74)                                Textfeld1[10 + i]
//   Wohnfläche qm (86)                       Textfeld1[20 + i]
//   Gewerbefläche qm (104)                   Textfeld1[30 + i]
//   Jahresnettomiete² T€ (119)               A … J            (numericEdit)
//   Belastung Zins+Tilgung p. a. T€ (138)    A1 … J1          (numericEdit)
//   Sollzins % (168)                         Textfeld1[40 + i]
//   Tilgung % / LV-/BSV-Beitrag (183)        Textfeld1[50 + i], Zeile 10: [79]
//   Zinsfestschreibung bis (206)             Textfeld1[59 + i]
//   Gläubiger (229)                          Textfeld1[69 + i]
//   Darlehensrestbetrag T€ (256)             A2 … J2          (numericEdit)
//   Verkehrswert T€ (273)                    A3 … J3          (numericEdit)
//   Summen GESAMT, GESAMT1, GESAMT2, GESAM3 rechnet der Vordruck selbst.
// VORLAGENFALLE Tilgungsspalte: Zeilen 1–9 liegen in einem Teilformular, die
// 10. Zelle steht als letztes Textfeld1 der Seite (Index 79) — deshalb kein
// durchgehender Index.
//
// ── FELDBINDUNG SEITE 2 (R1, eindeutige Namen) ──────────────────────────────
//   Sonstige Verbindlichkeiten, 5 Zeilen k = 1…5: _k Gläubiger, _k_2
//   Verwendungszweck, Zk Zins & Tilgung p. a. T€, RESTk Restbetrag T€.
//   Sonstige Vermögenswerte, 7 Zeilen mit fester Beschriftung:
//     1 Bargeld/Bankguthaben (_1_5, BETRAG1)   2 Rückkaufswert LV (_2_5, BETRAG2)
//     3 Wertpapiere (Aktien) (_3_5, BETRAG3)   4 Festverzinsliche (_4_5, BETRAG4)
//     5 Sonstige (_5_5, BETRAG5)               6 Immobilienfonds (_6, BETRAG6)
//     7 Sonstige Vermögensgegenstände (_7_2, BETRAG7)
//   Bausparguthaben und Wertpapierdepots (Aktien/Renten nicht unterschieden)
//   laufen unter 5 „Sonstige" mit Klartext — Zeile 3/4 bleiben leer.
// ─────────────────────────────────────────────────────────────────────────────
import {
  antragstellerNamen,
  de,
  deKurz,
  immobilienartKuerzel,
  inBlaetter,
  isoDatum,
  teurNum,
  OSPLUS_ZU_LEEREN
} from './gemeinsam';

export const ID = 'sparkasse-bremen-vermoegensaufstellung-dsv170450000';
export const ZEILEN_JE_BLATT = 10;
const BUCHSTABEN = 'ABCDEFGHIJ';

/** Datenpfade der Immobilienzeile i (0…9) auf Seite 1. */
export const spalten = (i) => ({
  anschrift: `V1.Textfeld1[${i}]`,
  art: `V1.Textfeld1[${10 + i}]`,
  wohnflaeche: `V1.Textfeld1[${20 + i}]`,
  gewerbeflaeche: `V1.Textfeld1[${30 + i}]`,
  jahresmiete: `V1.${BUCHSTABEN[i]}`,
  belastung: `V1.${BUCHSTABEN[i]}1`,
  zins: `V1.Textfeld1[${40 + i}]`,
  tilgung: `V1.Textfeld1[${i < 9 ? 50 + i : 79}]`,
  zinsbindung: `V1.Textfeld1[${59 + i}]`,
  glaeubiger: `V1.Textfeld1[${69 + i}]`,
  restschuld: `V1.${BUCHSTABEN[i]}2`,
  verkehrswert: `V1.${BUCHSTABEN[i]}3`
});

/** Feste Zeilen „Sonstige Vermögenswerte" (Seite 2). */
export const VERMOEGEN_ZEILEN = {
  bank: { text: 'R1._1_5', betrag: 'R1.BETRAG1' },
  lv: { text: 'R1._2_5', betrag: 'R1.BETRAG2' },
  aktien: { text: 'R1._3_5', betrag: 'R1.BETRAG3' },
  renten: { text: 'R1._4_5', betrag: 'R1.BETRAG4' },
  sonstige: { text: 'R1._5_5', betrag: 'R1.BETRAG5' },
  fonds: { text: 'R1._6', betrag: 'R1.BETRAG6' },
  gegenstaende: { text: 'R1._7_2', betrag: 'R1.BETRAG7' }
};

/** Zeile k (1…5) „Sonstige Verbindlichkeiten" (Seite 2). */
export const verbindlichkeitZeile = (k) => ({
  glaeubiger: `R1._${k}`,
  zweck: `R1._${k}_2`,
  belastung: `R1.Z${k}`,
  rest: `R1.REST${k}`
});

const summe = (liste, feld) => liste.reduce((s, e) => s + (Number(e[feld]) || 0), 0);
const einmal = (werte) => [...new Set(werte.filter(Boolean))].join(' / ');

/** Wohn- und Gewerbefläche aus den Einheiten; ohne Einheiten die Wohnfläche. */
function flaechen(objekt) {
  const einheiten = (objekt.einheiten ?? []).filter((e) => !e.ausGesamtmiete);
  if (!einheiten.length) return { wohnen: objekt.wohnflaeche, gewerbe: '' };

  return {
    wohnen: summe(
      einheiten.filter((e) => !e.gewerblich),
      'flaeche'
    ),
    gewerbe: summe(
      einheiten.filter((e) => e.gewerblich),
      'flaeche'
    )
  };
}

export function sparkasseBremenVermoegensaufstellung(daten, fall) {
  const luecken = [];
  const immobilien = fall.immobilien ?? [];
  const verbindlichkeiten = fall.verbindlichkeiten ?? [];
  const anschriften = new Set(immobilien.map((o) => o.anschrift).filter(Boolean));

  const namen = antragstellerNamen(fall);
  if (!namen) luecken.push('Name des Antragstellers fehlt');
  if (!fall.at1?.anschrift) luecken.push('Anschrift des Antragstellers fehlt');

  // ── Seite 1: Immobilien ────────────────────────────────────────────────────
  const zeilenPfade = immobilien.map((objekt) => {
    const titel = objekt.anschrift || 'Objekt';
    const darlehen = verbindlichkeiten.filter(
      (v) => objekt.anschrift && v.immobilie === objekt.anschrift
    );
    const art = immobilienartKuerzel(objekt);
    if (!art) luecken.push(`${titel}: Objektart (Kürzel ETW/EFH/MFH …) nicht eindeutig`);
    if (darlehen.length && darlehen.some((d) => !d.tilgung)) {
      luecken.push(`${titel}: Tilgungssatz nicht erfasst`);
    }
    const f = flaechen(objekt);

    return (i) => {
      const s = spalten(i);

      return {
        [s.anschrift]: objekt.anschrift,
        [s.art]: art,
        [s.wohnflaeche]: deKurz(f.wohnen),
        [s.gewerbeflaeche]: deKurz(f.gewerbe),
        [s.jahresmiete]: objekt.vermietet ? teurNum(objekt.mieteJahr) : '',
        [s.belastung]: teurNum((Number(objekt.rate) || 0) * 12),
        [s.zins]: einmal(darlehen.map((d) => de(d.zins, 2, false))),
        [s.tilgung]: einmal(darlehen.map((d) => de(d.tilgung, 2, false))),
        [s.zinsbindung]: einmal(darlehen.map((d) => d.zinsbindungBis)),
        [s.glaeubiger]: objekt.darlehensgeber || einmal(darlehen.map((d) => d.glaeubiger)),
        [s.restschuld]: teurNum(objekt.restschuld),
        [s.verkehrswert]: teurNum(objekt.marktwert)
      };
    };
  });

  // ── Seite 2: sonstige Verbindlichkeiten (alles ohne Objektbezug) ──────────
  const sonstigeV = verbindlichkeiten.filter((v) => !v.immobilie || !anschriften.has(v.immobilie));
  const seite2 = {};
  sonstigeV.slice(0, 5).forEach((v, n) => {
    const z = verbindlichkeitZeile(n + 1);
    seite2[z.glaeubiger] = v.glaeubiger;
    seite2[z.zweck] = [v.art, v.zweck].filter((x, i, a) => x && a.indexOf(x) === i).join(' – ');
    seite2[z.belastung] = teurNum((Number(v.rate) || 0) * 12);
    seite2[z.rest] = teurNum(v.restschuld);
  });
  if (sonstigeV.length > 5) {
    luecken.push(`Mehr als 5 sonstige Verbindlichkeiten (${sonstigeV.length}) — Rest auf Beiblatt`);
  }

  // ── Seite 2: sonstige Vermögenswerte ──────────────────────────────────────
  const vermoegen = fall.vermoegen ?? [];
  const nachArt = (art) => vermoegen.filter((v) => v.art === art);
  const zeile = (ziel, liste, text) => {
    if (!liste.length) return;
    seite2[ziel.text] = text;
    seite2[ziel.betrag] = teurNum(summe(liste, 'betrag'));
  };
  const institute = (liste) => einmal(liste.map((v) => v.institut));
  const bank = nachArt('Bankguthaben');
  zeile(VERMOEGEN_ZEILEN.bank, bank, institute(bank));
  const lv = nachArt('Lebens-/Rentenversicherung');
  zeile(VERMOEGEN_ZEILEN.lv, lv, institute(lv));
  const sonstige = [...nachArt('Bausparguthaben'), ...nachArt('Wertpapiere/Fonds')];
  zeile(
    VERMOEGEN_ZEILEN.sonstige,
    sonstige,
    sonstige
      .map((v) => {
        const was = v.art === 'Bausparguthaben' ? 'Bausparguthaben' : 'Wertpapierdepot/Fonds';
        const t = v.betrag ? `${de(v.betrag / 1000, 1)} T€` : '';

        return [was, v.institut, t && `(${t})`].filter(Boolean).join(' ');
      })
      .join('; ')
  );
  const gegenstaende = nachArt('Sonstige Vermögenswerte');
  zeile(VERMOEGEN_ZEILEN.gegenstaende, gegenstaende, institute(gegenstaende) || 'Sachwerte');

  // ── Blätter: je 10 Immobilien; Seite 2 nur auf dem ersten Blatt ───────────
  const blaetter = inBlaetter(zeilenPfade, ZEILEN_JE_BLATT);
  const dokumente = blaetter.map((blatt, b) => {
    const pfade = { 'V1.DateField1': isoDatum(fall.heute), ...(b === 0 ? seite2 : {}) };
    blatt.forEach((bauer, i) => Object.assign(pfade, bauer(i)));

    return {
      titel: blaetter.length > 1 ? `Vermögensaufstellung (Blatt ${b + 1})` : 'Vermögensaufstellung',
      xfa: {
        werte: { KIZEILE21: namen, KIZEILE22: fall.at1?.anschrift ?? '' },
        pfade,
        zuLeerenPraefixe: OSPLUS_ZU_LEEREN
      }
    };
  });

  if (!immobilien.length) luecken.push('Keine Bestandsimmobilie erfasst — Seite 1 bleibt leer');
  if (immobilien.length) {
    luecken.push('Besitzanteile: eingetragen sind Gesamtsummen — Eigenanteil ggf. ergänzen');
  }
  luecken.push(
    'Eventualverbindlichkeiten (Bürgschaften, Mietgarantien …) — vom Kunden zu ergänzen'
  );
  luecken.push('Ort/Datum und Unterschrift — handschriftlich');

  return { dokumente, luecken: [...new Set(luecken)] };
}
