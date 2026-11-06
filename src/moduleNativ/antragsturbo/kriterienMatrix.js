// ─────────────────────────────────────────────────────────────────────────────
// Kriterien-Matrix — Port von easyhypo/lib/antrag/kriterienMatrix.ts.
//
// Reine Funktion OHNE I/O: gleicht den Soll-Katalog BIBI_KRITERIEN_KATALOG je
// Bank gegen die Annahme-Regeln (BankRegel regelKlasse 'annahme') und den
// EP2-Body ab.
//
// Ergebnis je Kriterium × Bank:
//   'erfuellt'   mind. eine Annahme-Regel vorhanden, alle bewertbaren erfüllt
//   'verletzt'   mind. eine Annahme-Regel klar verfehlt
//   'ungeprueft' keine Regel hinterlegt ODER Daten fehlen ODER unlesbar
//
// Die Abdeckungs-Metrik ist bewusst KONSERVATIV — nie falsches Grün. Genau
// diese Quote treibt den Nachforderungs- und den Regelpflege-Loop.
// ─────────────────────────────────────────────────────────────────────────────
import { BIBI_KRITERIEN_KATALOG } from './bibiKriterien';
import { pruefeAnnahmeRegel, istRegelGueltig } from './bankRegelAnwenden';
import { KENNZAHL_LABELS } from './kennzahlen';

const SCHWERE_RANG = { ko: 3, muss: 2, soll: 1, info: 0 };

function haerteste(schweren) {
  let beste;
  for (const s of schweren) {
    if (!s) continue;
    if (beste === undefined || (SCHWERE_RANG[s] ?? 0) > (SCHWERE_RANG[beste] ?? 0)) beste = s;
  }

  return beste;
}

/** Nur aktive, zeitlich gültige Annahme-Regeln — deterministisch sortiert. */
export function filtereAnnahmeRegeln(regeln, nowIso) {
  return (regeln ?? [])
    .filter(
      (r) => !!r && r.aktiv === true && r.regelKlasse === 'annahme' && istRegelGueltig(r, nowIso)
    )
    .sort((a, b) => {
      const ka = `${a.kriterium}|${a.feldPfad}|${String(a._id ?? '')}`;
      const kb = `${b.kriterium}|${b.feldPfad}|${String(b._id ?? '')}`;

      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
}

/**
 * Baut die Kriterium-×-Bank-Matrix für EINE Bank.
 *
 * @param {object} basisBody EP2-Kundenangaben-Body (Basis oder bankspezifisch)
 * @param {Array}  regeln    alle BankRegel-Docs DIESER Bank (jede Klasse)
 * @param {{now?:Date}} [opts]
 */
export function baueKriterienMatrix(basisBody, regeln, opts) {
  const nowIso = (opts?.now ?? new Date()).toISOString();
  const annahmeRegeln = filtereAnnahmeRegeln(regeln, nowIso);

  const proKriterium = new Map();
  for (const r of annahmeRegeln) {
    const k = String(r.kriterium ?? '').trim();
    if (!k) continue;
    const liste = proKriterium.get(k);
    if (liste) liste.push(r);
    else proKriterium.set(k, [r]);
  }

  const zeilen = [];
  const benutzteKriterien = new Set();

  const bewerte = (kriterium, bereich, typ, kriteriumRegeln) => {
    if (kriteriumRegeln.length === 0) {
      return {
        kriterium,
        bereich,
        typ,
        status: 'ungeprueft',
        grund: 'keine_regel',
        regelIds: [],
        fehlendeFelder: [],
        belege: []
      };
    }
    const ergebnisse = kriteriumRegeln.map((regel) => ({
      regel,
      erg: pruefeAnnahmeRegel(basisBody, regel.bedingung)
    }));
    const verletzte = ergebnisse.filter((e) => e.erg.status === 'verletzt');
    const unbekannte = ergebnisse.filter((e) => e.erg.status === 'unbekannt');
    const fehlendeFelder = [...new Set(ergebnisse.flatMap((e) => e.erg.fehlendeFelder))];
    const belege = ergebnisse.flatMap((e) => e.erg.belege);
    const status =
      verletzte.length > 0 ? 'verletzt' : unbekannte.length > 0 ? 'ungeprueft' : 'erfuellt';
    const grund =
      status !== 'ungeprueft' ? 'regel' : fehlendeFelder.length > 0 ? 'daten_fehlen' : 'unlesbar';
    // Schwere: bei Verletzung nur die der verletzten Regeln; sonst die härteste hinterlegte.
    const schwere = haerteste(
      (verletzte.length > 0 ? verletzte : ergebnisse).map((e) => e.regel.schwere)
    );

    return {
      kriterium,
      bereich,
      typ,
      status,
      grund,
      schwere,
      regelIds: kriteriumRegeln.map((r) => r._id).filter((id) => id !== undefined),
      fehlendeFelder,
      belege
    };
  };

  for (const def of BIBI_KRITERIEN_KATALOG) {
    benutzteKriterien.add(def.name);
    zeilen.push(bewerte(def.name, def.bereich, def.typ, proKriterium.get(def.name) ?? []));
  }
  // Regeln außerhalb des Katalogs (frei gepflegte Kriterien) — nicht verlieren.
  for (const [kriterium, kriteriumRegeln] of proKriterium) {
    if (benutzteKriterien.has(kriterium)) continue;
    const bereich = String(kriteriumRegeln[0].bereich ?? 'Prozesse');
    zeilen.push(bewerte(kriterium, bereich, 'Zusatz', kriteriumRegeln));
  }

  const geprueft = zeilen.filter((z) => z.status !== 'ungeprueft').length;
  const ungeprueft = zeilen.length - geprueft;
  const prozent = zeilen.length === 0 ? 0 : Math.round((geprueft / zeilen.length) * 100);

  // fehlendeDatenpunkte: dedupliziert über feldPfad, Label = Kriterium-Kontext.
  const punktProPfad = new Map();
  for (const z of zeilen) {
    for (const pfad of z.fehlendeFelder) {
      if (!punktProPfad.has(pfad)) {
        punktProPfad.set(pfad, {
          kriterium: z.kriterium,
          feldPfad: pfad,
          label: `${z.kriterium}: Angabe »${KENNZAHL_LABELS[pfad] ?? pfad}« fehlt für die Bankprüfung`
        });
      }
    }
  }

  return {
    zeilen,
    abdeckung: { geprueft, ungeprueft, prozent },
    fehlendeDatenpunkte: [...punktProPfad.values()]
  };
}
