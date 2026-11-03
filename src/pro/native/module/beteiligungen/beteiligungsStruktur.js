// ─────────────────────────────────────────────────────────────────────────────
// Beteiligungsstruktur — Baum aus proAnalyse.beteiligungen (REIN).
//
// Martin 30.09.2026: „wir brauchen eine Beteiligungsgrafik in der proakte wenn
// Firmen im Spiel sind". Jede Beteiligung hängt entweder direkt am Haushalt
// (gehaltenUeber leer) oder an einer anderen Beteiligung (gehaltenUeber = deren
// id). `anteil` ist der Anteil des jeweiligen Halters in Prozent; der
// durchgerechnete Anteil des Haushalts ist das Produkt entlang des Pfads.
//
// Bewertung: Die Bilanz summiert weiter NUR `anteilswert` (unverändert). Eine
// mittelbar gehaltene Firma steckt im Wert ihrer Mutter — die Grafik zeigt das
// als „in <Mutter> enthalten", statt einen zweiten Wert anzusetzen.
//
// Bürgschaften: Verbindlichkeiten der Art „bue" (Hauptschuldner = Firma) und
// Altbestand „av" mit „Bürgschaft" + Firmenname in der Bezeichnung.
//
// Alias-frei, damit `node` die Logik in Assertions laden kann.
// ─────────────────────────────────────────────────────────────────────────────

export const WURZEL_ID = '__haushalt__';

const zahl = (w) => {
  if (w === null || w === undefined || w === '') return null;
  const n = Number(String(w).replace(/\s/g, '').replace(',', '.'));

  return Number.isFinite(n) ? n : null;
};

const norm = (t) =>
  String(t ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Bürgschaften je Firma (Name-Treffer in der Bezeichnung). */
export function buergschaftenJeFirma(beteiligungen, verbindlichkeiten) {
  const ergebnis = {};
  const liste = Array.isArray(verbindlichkeiten) ? verbindlichkeiten : [];
  for (const b of beteiligungen ?? []) {
    const name = norm(b?.firma);
    if (!name) continue;
    const treffer = liste.filter((v) => {
      // Neue Art „bue" mit Hauptschuldner; Altbestand „av" mit Klartext.
      if (v?.typ === 'bue') {
        return norm(v?.hauptschuldner) === name || norm(v?.bezeichnung).includes(name);
      }

      return (
        v?.typ === 'av' &&
        /bürgschaft|buergschaft/i.test(String(v?.bezeichnung ?? '')) &&
        norm(v?.bezeichnung).includes(name)
      );
    });
    if (treffer.length) {
      ergebnis[b.id] = {
        anzahl: treffer.length,
        summe: treffer.reduce((s, v) => s + (zahl(v?.darlehensbetrag) ?? 0), 0),
        glaeubiger: [...new Set(treffer.map((v) => v?.glaeubiger).filter(Boolean))]
      };
    }
  }

  return ergebnis;
}

/**
 * Baut den Beteiligungsbaum.
 *
 * @param {object[]} beteiligungen  proAnalyse.beteiligungen
 * @param {{inhaber?: string, verbindlichkeiten?: object[]}} [opts]
 * @returns {{
 *   knoten: object[], kanten: object[], ebenen: number, spalten: number,
 *   warnungen: string[]
 * }}
 */
export function beteiligungsStruktur(beteiligungen, opts = {}) {
  const liste = (Array.isArray(beteiligungen) ? beteiligungen : []).filter(
    (b) => b && String(b.firma ?? '').trim()
  );
  const warnungen = [];
  const nachId = new Map();
  liste.forEach((b, i) =>
    nachId.set(String(b.id ?? `pos-${i}`), { ...b, id: String(b.id ?? `pos-${i}`) })
  );

  // Elternteil je Knoten; ungültige oder zyklische Verweise → direkt am Haushalt.
  const eltern = new Map();
  for (const [id, b] of nachId) {
    const ziel = String(b.gehaltenUeber ?? '').trim();
    if (!ziel) eltern.set(id, WURZEL_ID);
    else if (ziel === id || !nachId.has(ziel)) {
      if (ziel) warnungen.push(`${b.firma}: „gehalten über" verweist ins Leere — direkt angehängt`);
      eltern.set(id, WURZEL_ID);
    } else eltern.set(id, ziel);
  }
  for (const id of nachId.keys()) {
    const gesehen = new Set([id]);
    let akt = eltern.get(id);
    while (akt && akt !== WURZEL_ID) {
      if (gesehen.has(akt)) {
        warnungen.push(
          `${nachId.get(id).firma}: Kreisbezug bei „gehalten über" — direkt angehängt`
        );
        eltern.set(id, WURZEL_ID);
        break;
      }
      gesehen.add(akt);
      akt = eltern.get(akt);
    }
  }

  const kinder = new Map([[WURZEL_ID, []]]);
  for (const id of nachId.keys()) kinder.set(id, []);
  for (const [id, e] of eltern) kinder.get(e).push(id);

  const buergschaften = buergschaftenJeFirma([...nachId.values()], opts.verbindlichkeiten);

  // Durchgerechneter Anteil (Produkt entlang des Pfads, null = offen).
  const durch = new Map([[WURZEL_ID, 1]]);
  const ebene = new Map([[WURZEL_ID, 0]]);
  const reihenfolge = [];
  const besuche = (id) => {
    for (const kind of kinder.get(id)) {
      const a = zahl(nachId.get(kind).anteil);
      const oben = durch.get(id);
      durch.set(kind, oben === null || a === null ? null : oben * (a / 100));
      ebene.set(kind, ebene.get(id) + 1);
      reihenfolge.push(kind);
      besuche(kind);
    }
  };
  besuche(WURZEL_ID);

  // Layout: Blätter nebeneinander, Eltern mittig über ihren Kindern.
  const spalte = new Map();
  let naechste = 0;
  const lege = (id) => {
    const k = kinder.get(id);
    if (!k.length) {
      spalte.set(id, naechste);
      naechste += 1;
      return;
    }
    k.forEach(lege);
    spalte.set(id, (spalte.get(k[0]) + spalte.get(k[k.length - 1])) / 2);
  };
  lege(WURZEL_ID);

  const knoten = [
    {
      id: WURZEL_ID,
      typ: 'haushalt',
      titel: opts.inhaber || 'Haushalt',
      untertitel: `${liste.length} Beteiligung${liste.length === 1 ? '' : 'en'}`,
      ebene: 0,
      spalte: spalte.get(WURZEL_ID) ?? 0,
      status: 'haushalt'
    }
  ];
  const kanten = [];
  for (const id of reihenfolge) {
    const b = nachId.get(id);
    const elternId = eltern.get(id);
    const gesamt = zahl(b.gesamtwert);
    const anteil = zahl(b.anteil);
    const d = durch.get(id);
    const mittelbar = elternId !== WURZEL_ID;
    let status = 'ok';
    if (gesamt !== null && gesamt <= 0) status = 'ohneWert';
    else if (anteil === null) status = 'anteilOffen';
    knoten.push({
      id,
      typ: 'firma',
      titel: b.firma,
      untertitel: [b.rechtsform, b.hrNr].filter(Boolean).join(' · '),
      gesamtwert: gesamt,
      anteil,
      durchgerechnet: d,
      anteilswert: zahl(b.anteilswert),
      wertDurchgerechnet: gesamt !== null && d !== null ? gesamt * d : null,
      mittelbar,
      enthaltenIn: mittelbar ? nachId.get(elternId).firma : '',
      mitgesellschafter: String(b.mitgesellschafter ?? '').trim(),
      buergschaft: buergschaften[id] ?? null,
      ebene: ebene.get(id),
      spalte: spalte.get(id),
      status
    });
    kanten.push({
      von: elternId,
      nach: id,
      label: anteil === null ? 'Anteil offen' : `${String(anteil).replace('.', ',')} %`,
      offen: anteil === null
    });
  }

  return {
    knoten,
    kanten,
    ebenen: Math.max(0, ...knoten.map((k) => k.ebene)) + 1,
    spalten: Math.max(1, naechste),
    warnungen
  };
}
