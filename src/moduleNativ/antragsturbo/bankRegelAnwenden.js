// ─────────────────────────────────────────────────────────────────────────────
// BankRegel-Anwendung — Port von easyhypo/lib/antrag/bankRegelAnwenden.ts.
//
// Override-Layer über dem EP2-Kundenangaben-Mapping (./ep2Mapping.js): wendet
// den maschinenlesbaren Regelkatalog (BankRegel) bankspezifisch auf einen
// Kundenangaben-Body an — Dry-run-tauglich, reine Funktion OHNE I/O.
//
// COMPLIANCE-KERN (verbindliche PO-Entscheidung, unverändert übernommen):
//  - NUR Regeln mit faktentreu === true UND aktiv === true UND erfüllter
//    Bedingung werden automatisch angewandt.
//  - Regeln mit faktentreu === false werden NIE angewandt — sie erzeugen einen
//    Prüf-Flag (pruefFlags[]) zur menschlichen Bewertung.
//  - Jede Datenänderung wird vollständig auditiert (aenderungen[]).
//  - Der Basis-Body wird NICHT mutiert (Deep-Clone via JSON-Roundtrip).
//
// feldPfad-Format: Punktpfade mit optionaler Array-Notation je Segment,
//   'finanzierungsobjekt.immobilie.typ.@type'
//   'haushalte[].kunden[].finanzielles.einkommenNetto'  (ALLE Elemente)
//   'haushalte[0].kunden[1].personendaten.…'            (fester Index)
// Wurzel: Root, wenn das erste Segment dort existiert; sonst `kundenangaben`.
//
// bedingung-Format: { pfad, op: 'eq'|'ne'|'gt'|'lt'|'exists', wert? } oder ein
// ARRAY solcher Objekte (UND-Verknüpfung). UNLESBARE Bedingung → Regel wird
// KONSERVATIV NICHT angewandt und als Prüf-Flag gemeldet (kein stilles Raten).
// ─────────────────────────────────────────────────────────────────────────────

const SEGMENT_RX = /^([A-Za-z0-9_@$äöüÄÖÜß-]+)(\[(\d*)\])?$/;

function parsePfad(pfad) {
  const roh = String(pfad ?? '').trim();
  if (!roh) return null;
  const segmente = [];
  for (const teil of roh.split('.')) {
    const m = teil.match(SEGMENT_RX);
    if (!m) return null;
    segmente.push({ name: m[1], array: m[2] ? (m[3] === '' ? 'alle' : Number(m[3])) : 'none' });
  }

  return segmente;
}

function istObjekt(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** Wurzel bestimmen: Root, wenn das erste Segment dort existiert; sonst kundenangaben. */
function wurzelFuerPfad(body, erstesSegment) {
  if (Object.prototype.hasOwnProperty.call(body, erstesSegment)) return body;
  const ka = body.kundenangaben;
  if (istObjekt(ka)) return ka;

  return body;
}

function liesZiel(z) {
  return Array.isArray(z.parent) ? z.parent[Number(z.key)] : z.parent[String(z.key)];
}

function setzeZiel(z, wert) {
  if (Array.isArray(z.parent)) z.parent[Number(z.key)] = wert;
  else z.parent[String(z.key)] = wert;
}

/**
 * Löst einen Pfad auf die Liste der Blatt-Ziele auf.
 * `erzeugen` (nur 'setze'): fehlende Zwischen-OBJEKTE werden angelegt;
 * Arrays werden NIE erzeugt, '[]' fächert nur über existierende Elemente.
 */
function findeZiele(wurzel, segmente, erzeugen) {
  let container = [{ node: wurzel, pfad: '' }];
  const ziele = [];

  for (let i = 0; i < segmente.length; i++) {
    const seg = segmente[i];
    const letztes = i === segmente.length - 1;
    const naechste = [];

    for (const c of container) {
      if (Array.isArray(c.node)) continue; // Segmentname auf Array ohne Index → nicht auflösbar
      const o = c.node;
      const pfadBasis = c.pfad ? `${c.pfad}.${seg.name}` : seg.name;
      let wert = o[seg.name];

      if (seg.array === 'none') {
        if (letztes) {
          ziele.push({ parent: o, key: seg.name, pfad: pfadBasis });
        } else {
          if (!istObjekt(wert) && !Array.isArray(wert)) {
            if (!erzeugen) continue;
            wert = {};
            o[seg.name] = wert;
          }
          naechste.push({ node: wert, pfad: pfadBasis });
        }
        continue;
      }

      // Array-Zugriff ('alle' oder fester Index) — Array muss existieren.
      if (!Array.isArray(wert)) continue;
      const arr = wert;
      const indizes = seg.array === 'alle' ? arr.map((_, idx) => idx) : [seg.array];
      for (const idx of indizes) {
        if (idx < 0 || idx >= arr.length) continue;
        const elPfad = `${pfadBasis}[${idx}]`;
        if (letztes) {
          ziele.push({ parent: arr, key: idx, pfad: elPfad });
        } else {
          let el = arr[idx];
          if (!istObjekt(el) && !Array.isArray(el)) {
            if (!erzeugen) continue;
            el = {};
            arr[idx] = el;
          }
          naechste.push({ node: el, pfad: elPfad });
        }
      }
    }
    if (!letztes) container = naechste;
  }

  return ziele;
}

/** Alle Werte unter einem Pfad lesen (für Bedingungen; ohne Anlegen). */
export function liesWerte(body, pfad) {
  const segmente = parsePfad(pfad);
  if (!segmente) return [];
  const wurzel = wurzelFuerPfad(body, segmente[0].name);

  return findeZiele(wurzel, segmente, false).map(liesZiel);
}

// ── Bedingungs-Auswertung ────────────────────────────────────────────

function istBelegt(v) {
  return v !== undefined && v !== null && v !== '';
}

/** Tolerante Zahl-Konvertierung ('1234,56'-Komma etc.). */
export function zahl(v) {
  const n = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);

  return typeof v !== 'boolean' && v !== null && v !== '' && Number.isFinite(n) ? n : undefined;
}

function istBedingung(v) {
  return (
    istObjekt(v) &&
    typeof v.pfad === 'string' &&
    v.pfad.trim() !== '' &&
    (v.op === 'eq' || v.op === 'ne' || v.op === 'gt' || v.op === 'lt' || v.op === 'exists')
  );
}

function vergleiche(wert, op, soll) {
  switch (op) {
    case 'exists':
      return soll === false ? !istBelegt(wert) : istBelegt(wert);
    case 'eq':
    case 'ne': {
      const a = zahl(wert);
      const b = zahl(soll);
      const gleich = a !== undefined && b !== undefined ? a === b : String(wert) === String(soll);

      return op === 'eq' ? gleich : !gleich;
    }
    case 'gt':
    case 'lt': {
      const a = zahl(wert);
      const b = zahl(soll);
      if (a === undefined || b === undefined) return false;

      return op === 'gt' ? a > b : a < b;
    }
    default:
      return false;
  }
}

/**
 * Wertet BankRegel.bedingung aus.
 * @returns {'erfuellt'|'nicht_erfuellt'|'unlesbar'}
 */
export function pruefeBedingung(body, bedingung) {
  if (bedingung === undefined || bedingung === null || bedingung === '') return 'erfuellt';
  const liste = Array.isArray(bedingung) ? bedingung : [bedingung];
  if (liste.length === 0) return 'erfuellt';
  for (const b of liste) {
    if (!istBedingung(b)) return 'unlesbar';
    const werte = liesWerte(body, b.pfad);
    // '[]'-Wildcard: MINDESTENS EIN Element muss erfüllen. Leerer Treffer:
    // nur 'exists' mit wert===false ist dann erfüllt (Feld fehlt ja).
    const erfuellt =
      werte.length === 0
        ? b.op === 'exists' && b.wert === false
        : werte.some((w) => vergleiche(w, b.op, b.wert));
    if (!erfuellt) return 'nicht_erfuellt';
  }

  return 'erfuellt';
}

/**
 * Wertet die bedingung einer Annahme-Regel (regelKlasse 'annahme') aus.
 * Unterschied zu pruefeBedingung: unterscheidet „klar verfehlt" von „mangels
 * Daten nicht bewertbar". Priorität: verletzt > unbekannt > erfuellt.
 */
export function pruefeAnnahmeRegel(body, bedingung) {
  const belege = [];
  const fehlendeFelder = [];
  if (bedingung === undefined || bedingung === null || bedingung === '') {
    return { status: 'unbekannt', fehlendeFelder, belege };
  }
  const liste = Array.isArray(bedingung) ? bedingung : [bedingung];
  if (liste.length === 0) return { status: 'unbekannt', fehlendeFelder, belege };

  let verletzt = false;
  let unbekannt = false;
  for (const b of liste) {
    if (!istBedingung(b)) return { status: 'unbekannt', fehlendeFelder, belege };
    const werte = liesWerte(body, b.pfad);
    const belegt = werte.filter(istBelegt);
    if (b.op === 'exists') {
      // exists fragt genau die Belegung ab — „Daten fehlen" ist hier eine Antwort.
      const erfuellt =
        werte.length === 0 ? b.wert === false : werte.some((w) => vergleiche(w, b.op, b.wert));
      belege.push({ feld: b.pfad, wert: belegt.length ? String(belegt[0]) : '(leer)' });
      if (!erfuellt) verletzt = true;
      continue;
    }
    if (belegt.length === 0) {
      unbekannt = true;
      fehlendeFelder.push(b.pfad);
      continue;
    }
    belege.push({ feld: b.pfad, wert: String(belegt[0]) });
    if (!belegt.some((w) => vergleiche(w, b.op, b.wert))) verletzt = true;
  }
  const status = verletzt ? 'verletzt' : unbekannt ? 'unbekannt' : 'erfuellt';

  return { status, fehlendeFelder, belege };
}

/** Gültigkeitsfenster: ISO-Stringvergleich, leere Strings = offen,
 *  gueltigBis datumsgenau INKLUSIV (Präfix-Vergleich). */
export function istRegelGueltig(regel, nowIso) {
  if (regel.gueltigAb && nowIso < regel.gueltigAb) return false;
  if (regel.gueltigBis && nowIso.slice(0, regel.gueltigBis.length) > regel.gueltigBis) return false;

  return true;
}

// ── Hilfen ───────────────────────────────────────────────────────────

/** Deep-Clone via JSON — der Kundenangaben-Body ist JSON-serialisierbar. */
function klon(v) {
  return v === undefined ? v : JSON.parse(JSON.stringify(v));
}

function wertGleich(a, b) {
  if (a === b) return true;

  return JSON.stringify(a) === JSON.stringify(b);
}

function begruendungFuer(regel) {
  const teile = [`Bankregel »${regel.kriterium}«`];
  if (regel.produktName) teile.push(`Produkt ${regel.produktName}`);
  teile.push(`Operation ${regel.operation}`);
  if (regel.stand) teile.push(`Stand ${regel.stand}`);

  return teile.join(', ');
}

function hinweisTextFuer(regel) {
  const eigener = typeof regel.wert === 'string' ? regel.wert.trim() : '';
  if (regel.operation === 'hinweis' && eigener) return eigener;
  if (!regel.faktentreu) {
    return (
      eigener ||
      `Nicht-faktentreue Regel »${regel.kriterium}« (${regel.operation} auf ${regel.feldPfad}) — ` +
        'manuelle Prüfung erforderlich, wird NICHT automatisch angewandt.'
    );
  }

  return eigener || `Hinweis »${regel.kriterium}« (${regel.feldPfad})`;
}

// ── Hauptfunktion ────────────────────────────────────────────────────

/**
 * Wendet einen Bank-Regelsatz auf einen EP2-Kundenangaben-Body an (Dry-run).
 * `basisBody` wird NICHT mutiert.
 */
export function wendeBankRegelnAn(basisBody, regeln, opts) {
  const angepasst = klon(basisBody ?? {});
  const aenderungen = [];
  const pruefFlags = [];
  const jetztIso = (opts?.now ?? new Date()).toISOString();

  // Deterministische Reihenfolge: prioritaet aufsteigend (hohe Priorität
  // zuletzt → gewinnt bei Feldkonflikten), dann kriterium/feldPfad, final _id.
  const sortiert = [...(regeln ?? [])].sort((a, b) => {
    const p = (a.prioritaet ?? 0) - (b.prioritaet ?? 0);
    if (p !== 0) return p;
    const ka = `${a.kriterium}|${a.feldPfad}`;
    const kb = `${b.kriterium}|${b.feldPfad}`;
    if (ka !== kb) return ka < kb ? -1 : 1;
    const ia = String(a._id ?? '');
    const ib = String(b._id ?? '');

    return ia < ib ? -1 : ia > ib ? 1 : 0;
  });

  for (const regel of sortiert) {
    if (!regel || regel.aktiv !== true) continue; // inaktiv = bewusst abgeschaltet, kein Flag
    // Annahme-/K.O.-Regeln verändern NIE den Body (Auswertung nur in bankMachbarkeit.js).
    if (regel.regelKlasse === 'annahme') continue;
    if (!istRegelGueltig(regel, jetztIso)) continue;

    const bedingungsStatus = pruefeBedingung(angepasst, regel.bedingung);
    if (bedingungsStatus === 'unlesbar') {
      pruefFlags.push({
        regelId: regel._id,
        kriterium: regel.kriterium,
        feldPfad: regel.feldPfad,
        quelle: regel.quelle,
        hinweisText: `Regel »${regel.kriterium}«: Bedingung unlesbar — Regel wurde konservativ NICHT angewandt.`
      });
      continue;
    }
    if (bedingungsStatus === 'nicht_erfuellt') continue;

    // Compliance-Gate: nicht-faktentreue Regeln werden NIE angewandt.
    if (regel.faktentreu !== true) {
      pruefFlags.push({
        regelId: regel._id,
        kriterium: regel.kriterium,
        feldPfad: regel.feldPfad,
        quelle: regel.quelle,
        hinweisText: hinweisTextFuer(regel)
      });
      continue;
    }

    if (regel.operation === 'hinweis') {
      pruefFlags.push({
        regelId: regel._id,
        kriterium: regel.kriterium,
        feldPfad: regel.feldPfad,
        quelle: regel.quelle,
        hinweisText: hinweisTextFuer(regel)
      });
      continue;
    }

    const segmente = parsePfad(regel.feldPfad);
    if (!segmente) {
      pruefFlags.push({
        regelId: regel._id,
        kriterium: regel.kriterium,
        feldPfad: regel.feldPfad,
        quelle: regel.quelle,
        hinweisText: `Regel »${regel.kriterium}«: feldPfad '${regel.feldPfad}' unlesbar — nicht angewandt.`
      });
      continue;
    }
    const wurzel = wurzelFuerPfad(angepasst, segmente[0].name);
    // Zwischen-Objekte nur anlegen, wenn 'setze' wirklich einen Wert schreibt.
    const ziele = findeZiele(
      wurzel,
      segmente,
      regel.operation === 'setze' && regel.wert !== undefined
    );
    const protokolliere = (ziel, alt, neu) => {
      aenderungen.push({
        feld: ziel.pfad,
        alt: klon(alt),
        neu: klon(neu),
        regelId: regel._id,
        quelle: regel.quelle,
        begruendung: begruendungFuer(regel),
        faktentreu: true
      });
    };

    switch (regel.operation) {
      case 'setze': {
        const neu = klon(regel.wert);
        for (const ziel of ziele) {
          const alt = liesZiel(ziel);
          if (wertGleich(alt, neu)) continue;
          setzeZiel(ziel, klon(neu));
          protokolliere(ziel, alt, neu);
        }
        break;
      }
      case 'faktor': {
        const faktor = zahl(regel.wert);
        if (faktor === undefined) break;
        for (const ziel of ziele) {
          const alt = liesZiel(ziel);
          const n = zahl(alt);
          if (n === undefined) continue; // nicht numerisch/fehlend → Regel greift nicht
          const neu = Math.round(n * faktor * 100) / 100;
          if (neu === n) continue;
          setzeZiel(ziel, neu);
          protokolliere(ziel, alt, neu);
        }
        break;
      }
      case 'kappe': {
        const grenze = zahl(regel.wert);
        if (grenze === undefined) break;
        for (const ziel of ziele) {
          const alt = liesZiel(ziel);
          const n = zahl(alt);
          if (n === undefined || n <= grenze) continue;
          setzeZiel(ziel, grenze);
          protokolliere(ziel, alt, grenze);
        }
        break;
      }
      case 'weglassen': {
        // Rückwärts, damit splice()-Indizes bei mehreren Array-Zielen stabil bleiben.
        for (let i = ziele.length - 1; i >= 0; i--) {
          const ziel = ziele[i];
          const alt = liesZiel(ziel);
          if (alt === undefined) continue;
          if (Array.isArray(ziel.parent)) ziel.parent.splice(Number(ziel.key), 1);
          else delete ziel.parent[String(ziel.key)];
          protokolliere(ziel, alt, undefined);
        }
        break;
      }
      case 'klassifiziere': {
        if (!istObjekt(regel.wert)) break; // Mapping-Objekt erwartet
        const mapping = regel.wert;
        for (const ziel of ziele) {
          const alt = liesZiel(ziel);
          if (!istBelegt(alt)) continue;
          const schluessel = String(alt);
          if (!Object.prototype.hasOwnProperty.call(mapping, schluessel)) continue;
          const neu = klon(mapping[schluessel]);
          if (wertGleich(alt, neu)) continue;
          setzeZiel(ziel, neu);
          protokolliere(ziel, alt, neu);
        }
        break;
      }
      default:
        break;
    }
  }

  return { angepasst, aenderungen, pruefFlags };
}
