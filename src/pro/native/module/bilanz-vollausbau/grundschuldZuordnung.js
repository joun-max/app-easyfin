// ─────────────────────────────────────────────────────────────────────────────
// GRUNDSCHULD EINMAL FÜHREN — Zuordnung Grundschuld ↔ Klassik-Darlehen
//
// MARTINS AUFTRAG (verbatim, 30.09.2026): „die Grundschuldlogik ist hier
// falsch, die Grundschulden werden so doppelt gezählt wir brauchen hier eine
// bessere zuweisung entwickle eine logik wie wir es darstellen mit den
// erfassten separaten grundschulden und es matchen mit der klassik ansicht"
// + „für alle kleinen förderdarlehen wurde hier die Grundschuld über die
// 594400 erfasst. ggf. erfasst man sie einmal und dann 0 bei den weiteren
// darlehen" → Go 30.09.2026 („1. go, 2. go umbau").
//
// RECHTLICHE GRUNDLAGE: Eine Grundschuld ist abstrakt (§ 1191 BGB), sie hängt
// an keinem einzelnen Darlehen. Welche Darlehen sie sichert, regelt allein die
// Zweckerklärung; eine Grundschuld für mehrere Darlehen darf die Bank voll für
// jedes davon verwerten (BGH XI ZR 181/96). Eine TEILUNG gibt es nur mit
// Grundbucheintrag (§§ 1151, 1152, 1192 BGB) — deshalb wird hier NICHT
// rechnerisch aufgeteilt.
//
// REGEL:
//   1. Führend ist das Grundschuld-Register je Objekt: jede eingetragene
//      Grundschuld genau einmal (Pro-Erfassung proAnalyse.grundschulden; ohne
//      Pro-Eintrag: identische Klassik-Beträge desselben Gläubigers = EINE
//      Grundschuld).
//   2. Das EP2-/Klassik-Feld `mortgage` je Darlehen ist die Projektion davon:
//      jede Grundschuld steht genau einmal beim „Trägerdarlehen" (bereits
//      eingetragener Träger bleibt; sonst Immobiliendarlehen vor
//      Förderdarlehen, größter Darlehensbetrag zuerst), alle übrigen
//      verknüpften Darlehen tragen 0 und zeigen „mitgesichert über …".
//   3. Summe der Klassik-Felder je Objekt = Summe des Registers → der
//      EP2-Export zählt nichts doppelt.
//
// Datei bewusst frei von React und Node-Modulen (Browser + Server +
// Assertions: scripts/grundschuldZuordnungAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────
import { HERKUNFT_KLASSIK, HERKUNFT_PRO, betragAus, klassikGeber } from './klassikMatching.js';

const listeAus = (v) => (Array.isArray(v) ? v : []);

/** Dieselbe Betragstoleranz wie gleicheGrundschuld(): 500 € bzw. 1 %. */
export function gleicherGsBetrag(a, b) {
  const x = betragAus(a);
  const y = betragAus(b);
  if (!(x > 0) || !(y > 0)) return false;

  return Math.abs(x - y) <= Math.max(500, 0.01 * Math.max(x, y));
}

/** Gläubigername normalisiert (nur Vergleichsschlüssel, nie Anzeige). */
const geberSchluessel = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9äöüß]/g, '');

/** Pro-Id eines Klassik-Darlehens (wie klassikDarlehenAlsPro). */
export const klassikDarlehenId = (objektIndex, index) => `klassik-darl-${objektIndex}-${index}`;

/** EP2-Grundschuldart ↔ Pro-Typ. */
export const GS_ART_EP2 = { brief: 'BRIEF_GRUNDSCHULD', buch: 'BUCH_GRUNDSCHULD' };
const typAusEp2 = (v) =>
  String(v ?? '') === 'BRIEF_GRUNDSCHULD'
    ? 'brief'
    : String(v ?? '') === 'BUCH_GRUNDSCHULD'
      ? 'buch'
      : '';

const istFoerder = (d) => /FOERDER/i.test(String(d?.['@type'] ?? d?.type ?? ''));
const darlehensGroesse = (d) =>
  betragAus(d?.loanAmount) || betragAus(d?.residualDebt?.current) || betragAus(d?.residualDebt);

/**
 * Klassik-Grundschuldfelder EINES Objekts gruppieren: gleicher Betrag +
 * gleicher (oder fehlender) Gläubiger = dieselbe Grundschuld, mehrfach
 * eingetragen. Liefert je Gruppe die beteiligten Zeilenindizes.
 *
 * @param {Array} loans Klassik loanList (roh, EP2-Form)
 * @param {(index:number)=>boolean} [ausschliessen] Zeilen, die schon über das Pro-Register gedeckt sind
 */
export function klassikGrundschuldGruppen(loans, ausschliessen = () => false) {
  const gruppen = [];
  listeAus(loans).forEach((d, i) => {
    const betrag = betragAus(d?.mortgage);
    if (!(betrag > 0) || ausschliessen(i)) return;
    const geber = geberSchluessel(klassikGeber(d));
    const g = gruppen.find(
      (x) => gleicherGsBetrag(x.betrag, betrag) && (!x.geber || !geber || x.geber === geber)
    );
    if (g) {
      g.indizes.push(i);
      if (!g.geber && geber) g.geber = geber;
    } else {
      gruppen.push({ betrag, geber, indizes: [i], typ: typAusEp2(d?.primaryDebtType) });
    }
  });

  return gruppen;
}

/**
 * Nominale Grundschuldsumme einer Klassik-Darlehensliste — jede mehrfach
 * eingetragene Grundschuld zählt EINMAL (Ersatz für ∑ loan.mortgage).
 */
export function klassikGrundschuldSumme(loans) {
  return klassikGrundschuldGruppen(loans).reduce((s, g) => s + g.betrag, 0);
}

/** Zeilenindex aus einer Pro-Darlehens-Id dieses Objekts (sonst null). */
function indexAusDarlehenId(id, objektIndex, anzahl) {
  const m = /^klassik-darl-(\d+)-(\d+)$/.exec(String(id ?? ''));
  if (!m || Number(m[1]) !== Number(objektIndex)) return null;
  const i = Number(m[2]);

  return i < anzahl ? i : null;
}

/**
 * Grundschuld-Register EINES Bestandsobjekts: jede Grundschuld genau einmal,
 * mit den Klassik-Darlehen (Zeilenindizes), die sie sichert.
 *
 * @param {object} p
 * @param {Array}  p.loans         Klassik loanList des Objekts
 * @param {number} p.objektIndex   Index in existingImmobilien
 * @param {Array}  [p.grundschulden] proAnalyse.grundschulden (alle Objekte)
 * @param {Array}  [p.paare]         proAnalyse.darlehenGrundschuld
 */
export function objektGrundschuldRegister({ loans, objektIndex, grundschulden = [], paare = [] }) {
  const zeilen = listeAus(loans);
  const immoId = `ep2-${objektIndex}`;
  const proGs = listeAus(grundschulden).filter(
    (g) => String(g?.immoId ?? '') === immoId && betragAus(g?.betrag) > 0
  );

  const register = proGs.map((g) => {
    const verknuepft = [
      ...new Set(
        listeAus(paare)
          .filter((p) => p?.grundschuldId === g.id)
          .map((p) => indexAusDarlehenId(p?.darlehenId, objektIndex, zeilen.length))
          .filter((i) => i !== null)
      )
    ];
    const ueberBetrag = verknuepft.length
      ? []
      : zeilen.map((d, i) => (gleicherGsBetrag(d?.mortgage, g.betrag) ? i : null)).filter((i) => i !== null);

    return {
      id: g.id,
      herkunft: HERKUNFT_PRO,
      betrag: betragAus(g.betrag),
      typ: g.typ || '',
      rang: g.rang ?? '',
      glaeubiger: g.glaeubigerName ?? '',
      darlehen: verknuepft.length ? verknuepft : ueberBetrag,
      belegtDurch: verknuepft.length ? 'verknuepfung' : ueberBetrag.length ? 'betrag' : 'keine'
    };
  });

  // Klassik-Zeilen, deren Betrag schon durch das Pro-Register erklärt ist:
  // gleich EINER Pro-Grundschuld des Objekts, gleich der Summe der mit dieser
  // Zeile verknüpften Pro-Grundschulden (Träger mehrerer) oder gleich der
  // Objektsumme.
  const objektSumme = register.reduce((s, g) => s + g.betrag, 0);
  const gedeckt = (i) => {
    const ist = betragAus(zeilen[i]?.mortgage);
    if (register.some((g) => gleicherGsBetrag(g.betrag, ist))) return true;
    const eigene = register.filter((g) => g.darlehen.includes(i));
    if (eigene.length > 1 && gleicherGsBetrag(eigene.reduce((s, g) => s + g.betrag, 0), ist)) {
      return true;
    }

    return register.length > 1 && gleicherGsBetrag(objektSumme, ist);
  };

  klassikGrundschuldGruppen(zeilen, gedeckt).forEach((gr) => {
    register.push({
      id: `klassik-gs-${objektIndex}-${gr.indizes[0]}`,
      herkunft: HERKUNFT_KLASSIK,
      betrag: gr.betrag,
      typ: gr.typ || '',
      rang: '',
      glaeubiger: klassikGeber(zeilen[gr.indizes[0]]),
      darlehen: gr.indizes,
      belegtDurch: 'betrag'
    });
  });

  return register;
}

/**
 * Soll-Zuordnung der Klassik-Felder eines Objekts.
 *
 * @returns {{
 *   register: Array,
 *   zeilen: Array<{index:number, ist:number, soll:number, traegerVon:Array, mitgesichertDurch:Array, art:string}>,
 *   summeIst: number, summeSoll: number, summeRegister: number,
 *   doppelt: boolean, fehlt: boolean, handlungsbedarf: boolean
 * }}
 */
export function grundschuldZuordnung({ loans, objektIndex, grundschulden = [], paare = [] }) {
  const liste = listeAus(loans);
  const register = objektGrundschuldRegister({ loans: liste, objektIndex, grundschulden, paare });
  const traeger = new Map(); // gsId → Zeilenindex
  const traegt = new Map(); // Zeilenindex → Anzahl getragener Grundschulden

  const rangfolge = (a, b) =>
    (traegt.get(a) || 0) - (traegt.get(b) || 0) ||
    Number(istFoerder(liste[a])) - Number(istFoerder(liste[b])) ||
    darlehensGroesse(liste[b]) - darlehensGroesse(liste[a]) ||
    a - b;

  [...register]
    .sort((a, b) => b.betrag - a.betrag)
    .forEach((g) => {
      if (!g.darlehen.length) return;
      const schonTraeger = g.darlehen.filter((i) => gleicherGsBetrag(liste[i]?.mortgage, g.betrag));
      const wahl =
        schonTraeger.length === 1 ? schonTraeger[0] : [...(schonTraeger.length ? schonTraeger : g.darlehen)].sort(rangfolge)[0];
      traeger.set(g.id, wahl);
      traegt.set(wahl, (traegt.get(wahl) || 0) + 1);
    });

  const zeilen = liste.map((d, i) => {
    const eigene = register.filter((g) => traeger.get(g.id) === i);
    const mit = register
      .filter((g) => g.darlehen.includes(i) && traeger.get(g.id) !== i)
      .map((g) => ({ id: g.id, betrag: g.betrag, rang: g.rang, typ: g.typ, traegerIndex: traeger.get(g.id) }));
    const art = eigene.length === 1 ? eigene[0].typ : '';

    return {
      index: i,
      ist: betragAus(d?.mortgage),
      soll: eigene.reduce((s, g) => s + g.betrag, 0),
      traegerVon: eigene.map((g) => ({ id: g.id, betrag: g.betrag, rang: g.rang, typ: g.typ, anzahlDarlehen: g.darlehen.length })),
      mitgesichertDurch: mit,
      art
    };
  });

  const summeIst = zeilen.reduce((s, z) => s + z.ist, 0);
  const summeSoll = zeilen.reduce((s, z) => s + z.soll, 0);
  const summeRegister = register.reduce((s, g) => s + g.betrag, 0);
  const doppelt = summeIst > summeSoll + 500;
  const fehlt = summeSoll > summeIst + 500;

  return {
    register,
    zeilen,
    summeIst,
    summeSoll,
    summeRegister,
    doppelt,
    fehlt,
    handlungsbedarf: doppelt || fehlt
  };
}

/**
 * Änderungsplan für die Klassik-Zeilen eines Objekts (nur abweichende):
 * `mortgage` → Sollwert; die Grundschuldart wird beim Träger nur gesetzt, wenn
 * das Register sie kennt und das Feld leer ist (vorhandene Werte bleiben).
 */
export function grundschuldKorrekturPlan(zuordnung, loans) {
  const liste = listeAus(loans);

  return listeAus(zuordnung?.zeilen)
    .map((z) => {
      const aenderung = {};
      if (!gleicherGsBetrag(z.ist, z.soll) && !(z.ist === 0 && z.soll === 0)) aenderung.mortgage = z.soll;
      if (z.traegerVon.length && z.art && !liste[z.index]?.primaryDebtType) {
        aenderung.primaryDebtType = GS_ART_EP2[z.art] ?? '';
      }

      return { index: z.index, alt: z.ist, ...aenderung };
    })
    .filter((a) => Object.keys(a).length > 2);
}

/**
 * Klassik-abgeleitete Grundschulden eines Objekts, die NICHT schon im
 * Pro-Register stehen — mehrfach eingetragene Beträge zählen einmal.
 * Gemeinsamer Ersatz für das bisherige
 *   klassikObjektGrundschulden(...).filter(k => !pro.some(gleicheGrundschuld))
 * in Bilanz, Objekt-Sicherheiten und Kundenakte.
 *
 * @param {Array} kGs   Ergebnis von klassikObjektGrundschulden()
 * @param {Array} proGs Pro-Grundschulden DIESES Objekts
 * @param {Array} [paare] proAnalyse.darlehenGrundschuld
 */
export function klassikGrundschuldenOhneProGegenstueck(kGs, proGs, paare = []) {
  const pro = listeAus(proGs).filter((g) => betragAus(g?.betrag) > 0);
  const summePro = pro.reduce((s, g) => s + betragAus(g.betrag), 0);

  return listeAus(kGs).filter((k) => {
    if (pro.some((p) => gleicherGsBetrag(p.betrag, k.betrag))) return false;
    const ids = listeAus(k.ausDarlehenListe).length ? k.ausDarlehenListe : [k.ausDarlehen];
    const verknuepft = pro.filter((p) =>
      listeAus(paare).some((x) => x?.grundschuldId === p.id && ids.includes(x?.darlehenId))
    );
    if (verknuepft.length > 1 && gleicherGsBetrag(verknuepft.reduce((s, p) => s + betragAus(p.betrag), 0), k.betrag)) {
      return false;
    }

    return !(pro.length > 1 && gleicherGsBetrag(summePro, k.betrag));
  });
}
