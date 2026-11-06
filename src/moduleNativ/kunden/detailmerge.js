// ─────────────────────────────────────────────────────────────────────────────
// Detailmerging der Kundenzusammenlegung — REINE Regeln, keine Datenbank.
//
// Beschlüsse Martin 09.09.2026 (Grill-Interview, Entscheidungsprotokoll):
//
//   FELDKLASSEN
//     haupt      Anrede, Titel, Vorname, Nachname, Geburtsdatum, Nationalität,
//                E-Mail, Hauptadresse — Tabelle nebeneinander, der MENSCH wählt.
//     tiefe      Beruf, Arbeitgeber, Status, Familienstand, Einkommen, … — die
//                KI entscheidet (im Dialog mit Bestätigung, im Massenlauf ohne).
//     sensibel   Steuer-ID, IBAN, BIC, Kontoinhaber — NUR Mensch, nie KI.
//     liste      Kontakte, Adressen, Beziehungen, Objekte, Dokumente, Social —
//                werden VEREINIGT (Dubletten-Schlüssel), nichts geht verloren.
//     identitaet Kundennummer, Anlagedatum, Rolle, Vermittler, Eltern — immer
//                führende Akte, gesperrt.
//
//   FÜHRENDE AKTE — Regelkette (fuehrendeAkteWaehlen):
//     1. Akte mit App-/Login-Konto (die Akte, die der Kunde in seiner App sieht)
//     2. ältere Kundennummer
//     3. mehr Fälle
//     Im Kundenkontext bleibt der geöffnete Kunde führend (Oberfläche).
//
//   KI-SPIELRAUM: wählen (A/B) UND Schreibweise normalisieren — mit WACHE
//   (wertWache): der normalisierte Wert behält alle Ziffern des gewählten
//   Ausgangswerts und beginnt mit denselben Buchstaben. Fällt die Wache, bleibt
//   die reine Wahl. Geburtsdatum: nur exakt A oder B. Sensibel/haupt: nie 'wert'.
//
//   GEBURTSDATUM abweichend ⇒ Merge blockiert (auch im Dialog).
//
// Wer schreibt, ist src/pages/api/kunden/zusammenfuehren.js (Undo-Log, Mandant,
// Allowlist). Diese Datei rechnet nur: Vergleich, Wahlprüfung, Ergebnis-$set.
// Assertions: npm run test:detailmerge (scripts/detailmergeAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────

export const KLASSEN = ['haupt', 'tiefe', 'sensibel', 'liste', 'identitaet'];

export const KLASSE_LABEL = {
  haupt: 'Hauptdaten',
  tiefe: 'Datentiefe',
  sensibel: 'Sensibel',
  liste: 'Listen',
  identitaet: 'Identität'
};

/**
 * Feldkatalog auf Shivs user_profile-Dokument (Inventur der lokalen App-DB
 * 08.09.2026, 2.649 Kundenakten). `pfad` ist der Mongo-Punktpfad am Profil.
 * `virtuell: true` = Zeile der Oberfläche, die aus einer Liste abgeleitet wird
 * (Hauptadresse) und beim Schreiben in die Liste zurückfließt.
 */
export const FELD_KATALOG = [
  // ── Hauptdaten (Mensch) ──────────────────────────────────────────────────
  { pfad: 'data.salutation', label: 'Anrede', klasse: 'haupt', art: 'anrede' },
  { pfad: 'data.title', label: 'Titel', klasse: 'haupt', art: 'text' },
  { pfad: 'data.firstName', label: 'Vorname', klasse: 'haupt', art: 'text' },
  { pfad: 'data.lastName', label: 'Nachname', klasse: 'haupt', art: 'text' },
  { pfad: 'data.dob', label: 'Geburtsdatum', klasse: 'haupt', art: 'datum', blockiert: true },
  { pfad: 'data.nationality', label: 'Nationalität', klasse: 'haupt', art: 'text' },
  { pfad: 'email', label: 'E-Mail (Profil)', klasse: 'haupt', art: 'email' },
  { pfad: 'hauptadresse', label: 'Hauptadresse', klasse: 'haupt', art: 'adresse', virtuell: true },
  // ── Datentiefe (KI) ──────────────────────────────────────────────────────
  { pfad: 'data.profession', label: 'Beruf', klasse: 'tiefe', art: 'text' },
  { pfad: 'data.company', label: 'Arbeitgeber / Firma', klasse: 'tiefe', art: 'text' },
  { pfad: 'data.employmentStatus', label: 'Beschäftigungsstatus', klasse: 'tiefe', art: 'text' },
  { pfad: 'data.maritalStatus', label: 'Familienstand', klasse: 'tiefe', art: 'objekt' },
  { pfad: 'data.monthlyIncome', label: 'Monatseinkommen', klasse: 'tiefe', art: 'betrag' },
  { pfad: 'data.otherIncome', label: 'Weitere Einkünfte', klasse: 'tiefe', art: 'betrag' },
  { pfad: 'data.residencyStatus', label: 'Aufenthaltsstatus', klasse: 'tiefe', art: 'text' },
  { pfad: 'data.notEUCitizen', label: 'Nicht-EU-Bürger', klasse: 'tiefe', art: 'bool' },
  { pfad: 'data.legalForm', label: 'Rechtsform', klasse: 'tiefe', art: 'text' },
  { pfad: 'data.origin', label: 'Herkunft', klasse: 'tiefe', art: 'text' },
  { pfad: 'data.contactPerson', label: 'Ansprechpartner', klasse: 'tiefe', art: 'text' },
  { pfad: 'data.financialData.occupation', label: 'Tätigkeit', klasse: 'tiefe', art: 'text' },
  {
    pfad: 'data.financialData.monthlyIncome',
    label: 'Einkommen (Finanzdaten)',
    klasse: 'tiefe',
    art: 'betrag'
  },
  { pfad: 'data.financialData.otherInfo', label: 'Sonstige Angaben', klasse: 'tiefe', art: 'text' },
  // ── Sensibel (nur Mensch) ────────────────────────────────────────────────
  { pfad: 'data.financialData.taxId', label: 'Steuer-ID', klasse: 'sensibel', art: 'text' },
  { pfad: 'data.bankDetails.iban', label: 'IBAN', klasse: 'sensibel', art: 'iban' },
  { pfad: 'data.bankDetails.bic', label: 'BIC', klasse: 'sensibel', art: 'text' },
  {
    pfad: 'data.bankDetails.accountHolderName',
    label: 'Kontoinhaber',
    klasse: 'sensibel',
    art: 'text'
  },
  // ── Listen (vereinigt) ───────────────────────────────────────────────────
  { pfad: 'data.contacts', label: 'Kontakte', klasse: 'liste', art: 'liste' },
  { pfad: 'data.addresses', label: 'Adressen', klasse: 'liste', art: 'liste' },
  { pfad: 'data.relationships', label: 'Beziehungen', klasse: 'liste', art: 'liste' },
  { pfad: 'data.projects', label: 'Objekte', klasse: 'liste', art: 'liste' },
  { pfad: 'data.documents', label: 'Dokumente', klasse: 'liste', art: 'liste' },
  { pfad: 'socialLinks', label: 'Social-Links', klasse: 'liste', art: 'liste' },
  {
    pfad: 'data.bankDetails.customerReferIds',
    label: 'Kundenreferenzen',
    klasse: 'liste',
    art: 'liste'
  }
];

/** Felder, die NIE aus der Dublette kommen — Identität der führenden Akte. */
export const IDENTITAET_PFADE = [
  '_id',
  '__v',
  'createdAt',
  'updatedAt',
  'deletedAt',
  'zusammengelegtIn',
  'userType',
  'userRoleId',
  'parents',
  'profileId',
  'active',
  'data.customerId',
  'data.@type',
  'data.fullName',
  'data.mediator',
  'data.medator'
];

/** Datenfelder (data.*), die der Vergleich BEWUSST nicht als unbekannt meldet. */
const BEKANNTE_DATA_UNTERBAEUME = ['financialData', 'bankDetails'];

// ── Normalisierung ───────────────────────────────────────────────────────────

export const nurZiffern = (w) => String(w ?? '').replace(/\D+/g, '');

const trimm = (w) => String(w ?? '').trim();
const klein = (w) => trimm(w).toLowerCase();
const kompakt = (w) =>
  klein(w)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '');

const ANREDE_MAP = {
  herr: 'HERR',
  mr: 'HERR',
  male: 'HERR',
  m: 'HERR',
  frau: 'FRAU',
  mrs: 'FRAU',
  ms: 'FRAU',
  female: 'FRAU',
  w: 'FRAU',
  f: 'FRAU',
  divers: 'DIVERS',
  d: 'DIVERS'
};

/** Anrede auf HERR/FRAU/DIVERS bringen (HERR, Frau, MALE, m …). */
export function normAnrede(w) {
  const k = klein(w);
  if (!k) return '';

  return ANREDE_MAP[k] ?? trimm(w).toUpperCase();
}

/**
 * Datum auf YYYY-MM-DD bringen. Akzeptiert Date, ISO-Zeichenkette (10 oder 24
 * Zeichen) und DD.MM.YYYY. Unlesbar ⇒ Rohtext (dann ist ein Konflikt ehrlich).
 */
export function normDatum(w) {
  if (w === undefined || w === null || w === '') return '';
  if (w instanceof Date) return Number.isNaN(w.getTime()) ? '' : w.toISOString().slice(0, 10);
  const s = trimm(w);
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;

  return s;
}

/** Telefon auf Ziffernkette mit nationaler Null (0049… / +49… → 0…). */
export function normTelefon(w) {
  let z = nurZiffern(w);
  if (z.startsWith('0049')) z = `0${z.slice(4)}`;
  else if (z.startsWith('49') && z.length > 10) z = `0${z.slice(2)}`;

  return z;
}

export const normMail = (w) => klein(w);
export const normIban = (w) => trimm(w).replace(/\s+/g, '').toUpperCase();

function normBetrag(w) {
  if (w === undefined || w === null || w === '') return '';
  if (typeof w === 'number') return String(w);
  if (typeof w === 'object') return JSON.stringify(sortiert(w));
  const s = trimm(w).replace(/[€\s]/g, '');
  // „2.500,00" → 2500 ; „2500.00" → 2500
  const deutsch = /^\d{1,3}(\.\d{3})*(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s;
  const n = Number(deutsch);

  return Number.isFinite(n) ? String(n) : klein(s);
}

function sortiert(o) {
  if (Array.isArray(o)) return o.map(sortiert);
  if (o && typeof o === 'object' && !(o instanceof Date) && !o._bsontype) {
    return Object.fromEntries(
      Object.keys(o)
        .filter((k) => k !== '_id')
        .sort()
        .map((k) => [k, sortiert(o[k])])
    );
  }
  if (o && typeof o === 'object' && typeof o.toHexString === 'function') return o.toHexString();

  return o;
}

/** Vergleichsform je Feldart. */
export function normWert(wert, art) {
  if (istLeer(wert)) return '';
  switch (art) {
    case 'anrede':
      return normAnrede(wert);
    case 'datum':
      return normDatum(wert);
    case 'email':
      return normMail(wert);
    case 'iban':
      return normIban(wert);
    case 'betrag':
      return normBetrag(wert);
    case 'bool':
      return String(wert === true || String(wert).toLowerCase() === 'true');
    case 'objekt':
      return typeof wert === 'object' ? JSON.stringify(sortiert(wert)) : kompakt(wert);
    case 'adresse':
      return adressSchluessel(wert);
    default:
      return typeof wert === 'object' ? JSON.stringify(sortiert(wert)) : kompakt(wert);
  }
}

/** Anzeigeform je Feldart (für Tabelle und KI-Eingabe). */
export function anzeigeWert(wert, art) {
  if (istLeer(wert)) return '';
  if (art === 'adresse') return adresseAnzeige(wert);
  if (art === 'datum') {
    const d = normDatum(wert);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);

    return m ? `${m[3]}.${m[2]}.${m[1]}` : d;
  }
  if (art === 'objekt' && wert && typeof wert === 'object') {
    // Familienstand {@type, separateGoodAgreed}
    const typ = wert['@type'] ?? wert.type ?? '';
    const rest = Object.entries(wert)
      .filter(([k]) => !['@type', 'type', '_id'].includes(k))
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');

    return [typ, rest].filter(Boolean).join(' · ');
  }
  if (wert && typeof wert === 'object') {
    if (typeof wert.toHexString === 'function') return wert.toHexString();
    if (wert instanceof Date) return wert.toISOString().slice(0, 10);

    return JSON.stringify(sortiert(wert));
  }

  return String(wert);
}

// ── Leerwert / Pfade ─────────────────────────────────────────────────────────

/** Leerer Wert im Sinne von „darf aus der Dublette ergänzt werden". */
export const istLeer = (w) =>
  w === undefined ||
  w === null ||
  w === '' ||
  (Array.isArray(w) && w.length === 0) ||
  (typeof w === 'object' &&
    !Array.isArray(w) &&
    !(w instanceof Date) &&
    !w._bsontype &&
    typeof w.toHexString !== 'function' &&
    Object.keys(w).length === 0);

export const wertAnPfad = (doc, pfad) =>
  String(pfad)
    .split('.')
    .reduce((o, k) => (o == null ? undefined : o[k]), doc);

/**
 * Existiert der Pfad? Liefert den ersten FEHLENDEN Präfix-Pfad (für $unset im
 * Undo) oder null, wenn alles vorhanden ist.
 */
export function fehlenderPraefix(doc, pfad) {
  const teile = String(pfad).split('.');
  let o = doc;
  for (let i = 0; i < teile.length; i += 1) {
    if (o === null || typeof o !== 'object' || !Object.hasOwn(o, teile[i])) {
      return teile.slice(0, i + 1).join('.');
    }
    o = o[teile[i]];
  }

  return null;
}

// ── Listen: Dubletten-Schlüssel und Vereinigung ──────────────────────────────

function adressSchluessel(a) {
  if (!a || typeof a !== 'object') return kompakt(a);

  // Ringstrasse 2 und Ringstr. 2 sind dieselbe Anschrift.
  const strasse = kompakt(`${a.street ?? a.strasse ?? ''}${a.address1 ?? ''}`).replace(
    /strasse|str\b/g,
    'str'
  );

  return [strasse, nurZiffern(a.zipCode ?? a.zip ?? a.plz), kompakt(a.city ?? a.ort)].join('|');
}

function adresseAnzeige(a) {
  if (!a || typeof a !== 'object') return String(a ?? '');
  const zeile1 = [a.street ?? a.strasse ?? '', a.address1 ?? ''].filter(Boolean).join(' ');
  const zeile2 = [a.zipCode ?? a.zip ?? a.plz ?? '', a.city ?? a.ort ?? '']
    .filter(Boolean)
    .join(' ');

  return [zeile1, zeile2, a.country && a.country !== 'DE' ? a.country : '']
    .filter(Boolean)
    .join(', ');
}

const oidText = (v) =>
  v && typeof v === 'object' && typeof v.toHexString === 'function'
    ? v.toHexString()
    : String(v ?? '');

/** Dubletten-Schlüssel je Liste — gleiche Schlüssel = gleicher Eintrag. */
export function listenSchluessel(pfad, e) {
  switch (pfad) {
    case 'data.contacts': {
      const typ = String(e?.['@type'] ?? e?.type ?? '').toUpperCase();
      const roh = e?.value ?? e?.wert ?? '';
      const wert = /MAIL/.test(typ) ? normMail(roh) : normTelefon(roh) || kompakt(roh);

      return wert ? `${/MAIL/.test(typ) ? 'MAIL' : 'TEL'}|${wert}` : '';
    }
    case 'data.addresses':
    case 'data.projects': {
      const s = adressSchluessel(e);

      return s.replace(/\|/g, '') ? s : '';
    }
    case 'data.relationships':
      return oidText(e?.relatedCustomerId);
    case 'data.documents':
      return oidText(e?.mediaId) || kompakt(e?.documentName);
    case 'socialLinks':
      return klein(e?.url);
    case 'data.bankDetails.customerReferIds':
      return oidText(e);
    default:
      return JSON.stringify(sortiert(e));
  }
}

const istAktivEintrag = (e) => !(e && typeof e === 'object' && e.deletedAt);

/**
 * Vereinigung A ∪ B je Liste: A bleibt in Reihenfolge, aus B kommen nur
 * Einträge mit neuem Schlüssel. Soft-gelöschte Einträge der Dublette wandern
 * nicht. Beziehungen auf die beiden Akten selbst fallen weg (Selbstverweis).
 * Adressen: `isMain` trägt nur die Hauptadresse der führenden Akte — hat sie
 * keine, die der Dublette (hauptadresseWahl 'b' dreht das um).
 */
export function listeVereinigen(pfad, a, b, { eigeneIds = [], hauptadresseWahl = 'a' } = {}) {
  const listeA = Array.isArray(a) ? a : [];
  const listeB = Array.isArray(b) ? b : [];
  const eigene = new Set(eigeneIds.map(oidText));
  const bekannt = new Set();
  const ergebnis = [];
  const push = (e, quelle) => {
    if (pfad === 'data.relationships' && eigene.has(oidText(e?.relatedCustomerId))) return false;
    const s = listenSchluessel(pfad, e);
    if (s && bekannt.has(s)) return false;
    if (s) bekannt.add(s);
    ergebnis.push({ eintrag: e, quelle });

    return true;
  };
  for (const e of listeA) push(e, 'a');
  let neuAusB = 0;
  for (const e of listeB) {
    if (!istAktivEintrag(e)) continue;
    if (push(e, 'b')) neuAusB += 1;
  }

  let liste = ergebnis.map((r) => r.eintrag);
  if (pfad === 'data.addresses') {
    const hauptA = listeA.find((x) => x?.isMain && istAktivEintrag(x));
    const hauptB = listeB.find((x) => x?.isMain && istAktivEintrag(x));
    const ziel =
      hauptadresseWahl === 'b' && hauptB
        ? adressSchluessel(hauptB)
        : hauptA
          ? adressSchluessel(hauptA)
          : hauptB
            ? adressSchluessel(hauptB)
            : '';
    liste = ergebnis.map(({ eintrag, quelle }) => {
      if (!eintrag || typeof eintrag !== 'object') return eintrag;
      const istHaupt = Boolean(ziel) && adressSchluessel(eintrag) === ziel;
      if (quelle === 'a' && Boolean(eintrag.isMain) === istHaupt) return eintrag;

      return { ...eintrag, isMain: istHaupt };
    });
  }

  return { liste, neuAusB, anzahlA: listeA.length, anzahlB: listeB.filter(istAktivEintrag).length };
}

// ── Vergleich ────────────────────────────────────────────────────────────────

const hauptadresseVon = (profil) => {
  const l = Array.isArray(profil?.data?.addresses) ? profil.data.addresses : [];

  return l.find((x) => x?.isMain && istAktivEintrag(x)) ?? null;
};

function feldStatus(nA, nB) {
  if (!nA && !nB) return 'leer';
  if (nA && !nB) return 'nur-a';
  if (!nA && nB) return 'nur-b';

  return nA === nB ? 'gleich' : 'konflikt';
}

/**
 * Beide Akten feldweise gegenüberstellen.
 *
 * @returns {{ felder: Array, listen: Array, konflikte: {haupt:string[], tiefe:string[], sensibel:string[]},
 *   blockiert: Array<{pfad:string, grund:string}>, unbekannteFelder: string[] }}
 */
export function vergleiche(fuehrend, dublette) {
  const felder = [];
  const listen = [];
  const konflikte = { haupt: [], tiefe: [], sensibel: [] };
  const blockiert = [];
  const eigeneIds = [fuehrend?._id, dublette?._id].filter(Boolean);

  for (const def of FELD_KATALOG) {
    if (def.klasse === 'liste') {
      const a = wertAnPfad(fuehrend, def.pfad);
      const b = wertAnPfad(dublette, def.pfad);
      const v = listeVereinigen(def.pfad, a, b, { eigeneIds });
      listen.push({
        pfad: def.pfad,
        label: def.label,
        anzahlA: v.anzahlA,
        anzahlB: v.anzahlB,
        neuAusB: v.neuAusB,
        ergebnis: v.liste.length
      });
      continue;
    }
    const wertA = def.virtuell ? hauptadresseVon(fuehrend) : wertAnPfad(fuehrend, def.pfad);
    const wertB = def.virtuell ? hauptadresseVon(dublette) : wertAnPfad(dublette, def.pfad);
    const nA = normWert(wertA, def.art);
    const nB = normWert(wertB, def.art);
    const status = feldStatus(nA, nB);
    const feld = {
      pfad: def.pfad,
      label: def.label,
      klasse: def.klasse,
      art: def.art,
      a: { wert: wertA ?? null, anzeige: anzeigeWert(wertA, def.art) },
      b: { wert: wertB ?? null, anzeige: anzeigeWert(wertB, def.art) },
      status,
      vorschlag: status === 'nur-b' ? 'b' : 'a',
      entscheidet:
        def.klasse === 'tiefe'
          ? 'ki'
          : def.klasse === 'sensibel' || def.klasse === 'haupt'
            ? 'mensch'
            : 'regel'
    };
    if (status === 'konflikt') {
      if (def.blockiert) {
        feld.blockiert = true;
        blockiert.push({
          pfad: def.pfad,
          grund: `${def.label} weicht ab (${feld.a.anzeige} ≠ ${feld.b.anzeige}) — keine Dublette, Merge gesperrt.`
        });
      } else {
        konflikte[def.klasse].push(def.pfad);
      }
    }
    felder.push(feld);
  }

  // Unbekannte data-Felder (neue Backend-Felder): wie Datentiefe behandeln,
  // damit nichts still verloren geht — und als unbekannt melden (Katalogpflege).
  const unbekannteFelder = [];
  const bekannt = new Set(FELD_KATALOG.map((f) => f.pfad));
  const identitaet = new Set(IDENTITAET_PFADE);
  const alleKeys = new Set([
    ...Object.keys(fuehrend?.data ?? {}),
    ...Object.keys(dublette?.data ?? {})
  ]);
  for (const k of [...alleKeys].sort()) {
    const pfad = `data.${k}`;
    if (bekannt.has(pfad) || identitaet.has(pfad) || BEKANNTE_DATA_UNTERBAEUME.includes(k))
      continue;
    const wertA = fuehrend?.data?.[k];
    const wertB = dublette?.data?.[k];
    const listig = Array.isArray(wertA) || Array.isArray(wertB);
    if (listig) {
      const v = listeVereinigen(pfad, wertA, wertB, { eigeneIds });
      listen.push({
        pfad,
        label: k,
        anzahlA: v.anzahlA,
        anzahlB: v.anzahlB,
        neuAusB: v.neuAusB,
        ergebnis: v.liste.length,
        unbekannt: true
      });
      unbekannteFelder.push(pfad);
      continue;
    }
    const art = typeof wertA === 'object' || typeof wertB === 'object' ? 'objekt' : 'text';
    const nA = normWert(wertA, art);
    const nB = normWert(wertB, art);
    const status = feldStatus(nA, nB);
    felder.push({
      pfad,
      label: k,
      klasse: 'tiefe',
      art,
      a: { wert: wertA ?? null, anzeige: anzeigeWert(wertA, art) },
      b: { wert: wertB ?? null, anzeige: anzeigeWert(wertB, art) },
      status,
      vorschlag: status === 'nur-b' ? 'b' : 'a',
      entscheidet: 'ki',
      unbekannt: true
    });
    if (status === 'konflikt') konflikte.tiefe.push(pfad);
    unbekannteFelder.push(pfad);
  }

  return { felder, listen, konflikte, blockiert, unbekannteFelder };
}

// ── Führende Akte ────────────────────────────────────────────────────────────

const nummer = (p) => {
  const n = Number(p?.data?.customerId ?? p?.customerId);

  return Number.isFinite(n) && n > 0 ? n : Number.POSITIVE_INFINITY;
};

/**
 * Regelkette (Beschluss 09.09.2026). `info` = { a: {faelle, appKonto}, b: {…} }.
 * Liefert { fuehrend: 'a'|'b', regel, grund }.
 */
export function fuehrendeAkteWaehlen(a, b, info = {}) {
  const ia = info.a ?? {};
  const ib = info.b ?? {};
  if (Boolean(ia.appKonto) !== Boolean(ib.appKonto)) {
    const f = ia.appKonto ? 'a' : 'b';

    return {
      fuehrend: f,
      regel: 'app-konto',
      grund: 'Diese Akte hat ein App-/Login-Konto — der Kunde sieht sie in seiner App.'
    };
  }
  const na = nummer(a);
  const nb = nummer(b);
  if (na !== nb) {
    const f = na < nb ? 'a' : 'b';

    return {
      fuehrend: f,
      regel: 'aeltere-kundennummer',
      grund: `Ältere Kundennummer (${Math.min(na, nb)}) bleibt erhalten.`
    };
  }
  const fa = Number(ia.faelle ?? 0);
  const fb = Number(ib.faelle ?? 0);
  if (fa !== fb) {
    const f = fa > fb ? 'a' : 'b';

    return {
      fuehrend: f,
      regel: 'mehr-faelle',
      grund: `Mehr Fälle (${Math.max(fa, fb)} gegenüber ${Math.min(fa, fb)}).`
    };
  }
  const ca = a?.createdAt instanceof Date ? a.createdAt.getTime() : Number.POSITIVE_INFINITY;
  const cb = b?.createdAt instanceof Date ? b.createdAt.getTime() : Number.POSITIVE_INFINITY;
  if (ca !== cb) {
    const f = ca < cb ? 'a' : 'b';

    return {
      fuehrend: f,
      regel: 'aelter-angelegt',
      grund: 'Früher angelegte Akte bleibt erhalten.'
    };
  }

  return { fuehrend: 'a', regel: 'akte-a', grund: 'Gleichstand — Akte A bleibt führend.' };
}

// ── Wahlprüfung ──────────────────────────────────────────────────────────────

const buchstabenPraefix = (w, n = 3) => kompakt(w).replace(/[0-9]/g, '').slice(0, n);

/**
 * Wache für normalisierte KI-Werte: alle Ziffern des Ausgangswerts bleiben
 * (Reihenfolge inklusive) und die ersten Buchstaben stimmen überein — der Wert
 * stammt „im Kern" aus dem gewählten Ausgangswert. Betragsfelder: gleicher
 * Zahlwert. Datum: exakt gleich. Objekt/Bool: nur A/B, nie Freitext.
 */
export function wertWache(wert, quelle, art) {
  if (typeof wert !== 'string' && typeof wert !== 'number' && typeof wert !== 'boolean')
    return false;
  if (String(wert).length > 200) return false;
  if (istLeer(wert) || istLeer(quelle)) return false;
  if (art === 'datum') return normDatum(wert) === normDatum(quelle);
  if (art === 'betrag') return normBetrag(wert) === normBetrag(quelle);
  if (art === 'objekt' || art === 'bool' || art === 'adresse') return false;
  if (typeof quelle === 'object') return false;
  if (nurZiffern(wert) !== nurZiffern(quelle)) return false;
  const pa = buchstabenPraefix(wert);
  const pb = buchstabenPraefix(quelle);
  if (!pa && !pb) return true;

  return Boolean(pa) && Boolean(pb) && pa === pb;
}

/**
 * Feldwahl des Aufrufers prüfen und auf eine kanonische Form bringen.
 * feldwahl: { [pfad]: 'a'|'b' | { wahl:'a'|'b'|'wert', wert?, quelle?, begruendung? } }
 *
 * Regeln: nur Katalog-/Vergleichsfelder; 'wert' nur in der Datentiefe und nur
 * durch die Wache; blockierte Felder (Geburtsdatum-Konflikt) lassen sich nicht
 * wählen; gesperrte Identitätsfelder nie.
 *
 * @returns {{ ok: boolean, fehler: string[], wahl: Object<string, {wahl, wert?, quelle, begruendung}> }}
 */
export function feldwahlPruefen(feldwahl, vergleich) {
  const fehler = [];
  const wahl = {};
  if (feldwahl === undefined || feldwahl === null) return { ok: true, fehler, wahl };
  if (typeof feldwahl !== 'object' || Array.isArray(feldwahl)) {
    return { ok: false, fehler: ['feldwahl muss ein Objekt { pfad: Wahl } sein.'], wahl };
  }
  const jePfad = new Map(vergleich.felder.map((f) => [f.pfad, f]));
  for (const [pfad, roh] of Object.entries(feldwahl)) {
    const feld = jePfad.get(pfad);
    if (!feld) {
      fehler.push(`${pfad}: kein wählbares Feld.`);
      continue;
    }
    const e = typeof roh === 'string' ? { wahl: roh } : roh && typeof roh === 'object' ? roh : null;
    if (!e || !['a', 'b', 'wert'].includes(e.wahl)) {
      fehler.push(`${pfad}: Wahl muss 'a', 'b' oder 'wert' sein.`);
      continue;
    }
    if (feld.blockiert) {
      fehler.push(`${pfad}: ${feld.label} ist gesperrt (abweichendes Geburtsdatum).`);
      continue;
    }
    const quelle = e.quelle === 'ki' ? 'ki' : 'mensch';
    const begruendung = String(e.begruendung ?? '').slice(0, 400);
    if (e.wahl === 'wert') {
      if (feld.klasse !== 'tiefe') {
        fehler.push(`${pfad}: Freiwerte nur in der Datentiefe (${KLASSE_LABEL[feld.klasse]}).`);
        continue;
      }
      const basis = e.basis === 'b' ? 'b' : 'a';
      const quellwert = feld[basis].wert;
      const alternativ = feld[basis === 'a' ? 'b' : 'a'].wert;
      const passt = wertWache(e.wert, quellwert, feld.art)
        ? basis
        : wertWache(e.wert, alternativ, feld.art)
          ? basis === 'a'
            ? 'b'
            : 'a'
          : '';
      if (!passt) {
        fehler.push(
          `${pfad}: normalisierter Wert „${String(e.wert).slice(0, 60)}" stammt nicht erkennbar aus A oder B (Wache).`
        );
        continue;
      }
      wahl[pfad] = { wahl: 'wert', wert: e.wert, basis: passt, quelle, begruendung };
      continue;
    }
    if (e.wahl === 'b' && (feld.status === 'nur-a' || feld.status === 'leer')) {
      fehler.push(`${pfad}: Akte B hat dort keinen Wert.`);
      continue;
    }
    wahl[pfad] = { wahl: e.wahl, quelle, begruendung };
  }

  return { ok: fehler.length === 0, fehler, wahl };
}

// ── Ergebnis ($set für die führende Akte) ────────────────────────────────────

/**
 * Aus Vergleich + geprüfter Wahl das $set auf die führende Akte ableiten.
 * Ohne Wahl gilt die Regel: nur-b ⇒ ergänzen, Konflikt ⇒ führende Akte.
 * Listen werden immer vereinigt (nur geschrieben, wenn sich etwas ändert).
 *
 * @returns {{ set: Object<string, any>, entscheidungen: Array<{pfad,label,klasse,wahl,quelle,begruendung,vorher,nachher}>,
 *   offeneKonflikte: string[] }}
 */
export function ergebnisBerechnen(fuehrend, dublette, vergleich, wahl = {}) {
  const set = {};
  const entscheidungen = [];
  const offeneKonflikte = [];
  const eigeneIds = [fuehrend?._id, dublette?._id].filter(Boolean);
  let hauptadresseWahl = 'a';

  for (const feld of vergleich.felder) {
    const w = wahl[feld.pfad];
    if (feld.blockiert) continue;
    if (feld.status === 'konflikt' && !w) offeneKonflikte.push(feld.pfad);
    const effektiv = w ?? (feld.status === 'nur-b' ? { wahl: 'b', quelle: 'regel' } : null);
    if (!effektiv || effektiv.wahl === 'a') continue;
    const nachher = effektiv.wahl === 'wert' ? effektiv.wert : feld.b.wert;
    // Gleicher Rohwert (Wahl B auf einem gleich-Feld) ⇒ kein $set, keine Entscheidung.
    if (feld.pfad !== 'hauptadresse' && JSON.stringify(nachher) === JSON.stringify(feld.a.wert)) {
      continue;
    }
    if (feld.pfad === 'hauptadresse') {
      if (effektiv.wahl === 'b') hauptadresseWahl = 'b';
      entscheidungen.push({
        pfad: feld.pfad,
        label: feld.label,
        klasse: feld.klasse,
        wahl: effektiv.wahl,
        quelle: effektiv.quelle,
        begruendung: effektiv.begruendung ?? '',
        vorher: feld.a.anzeige,
        nachher: feld.b.anzeige
      });
      continue;
    }
    set[feld.pfad] = nachher;
    entscheidungen.push({
      pfad: feld.pfad,
      label: feld.label,
      klasse: feld.klasse,
      wahl: effektiv.wahl,
      quelle: effektiv.quelle,
      begruendung: effektiv.begruendung ?? '',
      vorher: feld.a.anzeige,
      nachher: anzeigeWert(nachher, feld.art)
    });
  }

  // Listen vereinigen (Hauptadresse-Wahl fließt in isMain ein).
  for (const def of FELD_KATALOG.filter((f) => f.klasse === 'liste')) {
    const a = wertAnPfad(fuehrend, def.pfad);
    const b = wertAnPfad(dublette, def.pfad);
    const v = listeVereinigen(def.pfad, a, b, { eigeneIds, hauptadresseWahl });
    const geaendert =
      JSON.stringify(sortiert(v.liste)) !== JSON.stringify(sortiert(Array.isArray(a) ? a : []));
    if (geaendert) set[def.pfad] = v.liste;
  }
  for (const l of vergleich.listen.filter((x) => x.unbekannt)) {
    const a = wertAnPfad(fuehrend, l.pfad);
    const b = wertAnPfad(dublette, l.pfad);
    const v = listeVereinigen(l.pfad, a, b, { eigeneIds });
    if (v.neuAusB) set[l.pfad] = v.liste;
  }

  // Abgeleitete Felder der führenden Akte nachziehen.
  if ('data.firstName' in set || 'data.lastName' in set) {
    const vor = 'data.firstName' in set ? set['data.firstName'] : fuehrend?.data?.firstName;
    const nach = 'data.lastName' in set ? set['data.lastName'] : fuehrend?.data?.lastName;
    const voll = [vor, nach].filter(Boolean).join(' ').trim();
    if (voll && voll !== String(fuehrend?.data?.fullName ?? '')) set['data.fullName'] = voll;
  }

  return { set, entscheidungen, offeneKonflikte };
}

// ── KI ───────────────────────────────────────────────────────────────────────

export const KI_AUFGABE = 'kunden-detailmerge';

/** Antwortform (json_schema) — nur Datentiefe-Konflikte, Wahl + Normalisierung. */
export const KI_SCHEMA = {
  type: 'object',
  properties: {
    entscheidungen: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          pfad: { type: 'string' },
          wahl: { type: 'string', enum: ['a', 'b'] },
          normalisiert: { type: 'string' },
          begruendung: { type: 'string' }
        },
        required: ['pfad', 'wahl', 'normalisiert', 'begruendung'],
        additionalProperties: false
      }
    }
  },
  required: ['entscheidungen'],
  additionalProperties: false
};

export const KI_SYSTEM =
  'Du hilfst einem deutschen Finanzierungsvermittler, zwei Kundenakten derselben Person zusammenzulegen. ' +
  'Du bekommst je Feld die Werte beider Akten (A = führende Akte, B = Dublette) mit Änderungszeitpunkten. ' +
  'Entscheide je Feld, welcher Wert fachlich gilt: vollständiger, aktueller, plausibler. ' +
  'Bei Lebenslage-Feldern (Beruf, Arbeitgeber, Status, Familienstand, Einkommen) gilt im Zweifel der jüngere Stand. ' +
  'Du darfst die Schreibweise des gewählten Werts vereinheitlichen (Groß-/Kleinschreibung, Abkürzungen ausschreiben, Formate), ' +
  'aber NIEMALS Inhalte erfinden oder Zahlen ändern; ohne Änderung gib in normalisiert den gewählten Wert unverändert zurück. ' +
  'Antworte ausschließlich als JSON nach dem Schema, eine Entscheidung je Pfad, Begründung in einem kurzen deutschen Satz.';

/**
 * Eingabe der KI: NUR Datentiefe-Konflikte (Beschluss: haupt/sensibel nie).
 * Kein Name, kein Geburtsdatum, keine Adresse — die KI sieht Feldwerte, nicht
 * die Person. `null` ⇒ nichts zu entscheiden (kein Aufruf nötig).
 */
export function kiAnfrageBauen(vergleich, { aktualisiertA = null, aktualisiertB = null } = {}) {
  const felder = vergleich.felder.filter((f) => f.klasse === 'tiefe' && f.status === 'konflikt');
  if (!felder.length) return null;
  const zeit = (d) =>
    d instanceof Date ? d.toISOString().slice(0, 10) : d ? String(d).slice(0, 10) : 'unbekannt';
  const zeilen = felder.map(
    (f) => `- pfad: ${f.pfad} | Feld: ${f.label} | A: „${f.a.anzeige}" | B: „${f.b.anzeige}"`
  );
  const inhalt =
    `Akte A zuletzt geändert: ${zeit(aktualisiertA)}; Akte B zuletzt geändert: ${zeit(aktualisiertB)}.\n\n` +
    `Konfliktfelder:\n${zeilen.join('\n')}\n\n` +
    'Gib für JEDEN Pfad genau eine Entscheidung zurück.';

  return { system: KI_SYSTEM, inhalt, schema: KI_SCHEMA, felder: felder.map((f) => f.pfad) };
}

/**
 * KI-Antwort in eine geprüfte Feldwahl übersetzen. Alles, was die Wache nicht
 * besteht, fällt auf die reine Wahl zurück; fremde/unerlaubte Pfade werden
 * verworfen und gemeldet. Fehlende Konfliktfelder bleiben offen.
 *
 * @returns {{ wahl: Object, verworfen: string[], fehlend: string[] }}
 */
export function kiAntwortPruefen(daten, vergleich) {
  const erlaubt = new Map(
    vergleich.felder
      .filter((f) => f.klasse === 'tiefe' && f.status === 'konflikt')
      .map((f) => [f.pfad, f])
  );
  const wahl = {};
  const verworfen = [];
  const liste = Array.isArray(daten?.entscheidungen) ? daten.entscheidungen : [];
  for (const e of liste) {
    const feld = erlaubt.get(String(e?.pfad ?? ''));
    if (!feld || !['a', 'b'].includes(e?.wahl)) {
      verworfen.push(`${String(e?.pfad ?? '?')}: nicht erlaubt`);
      continue;
    }
    const begruendung = String(e.begruendung ?? '').slice(0, 400);
    const gewaehlt = feld[e.wahl].wert;
    const norm = typeof e.normalisiert === 'string' ? e.normalisiert.trim() : '';
    const unveraendert = !norm || norm === String(gewaehlt ?? '');
    if (!unveraendert && wertWache(norm, gewaehlt, feld.art)) {
      wahl[feld.pfad] = { wahl: 'wert', wert: norm, basis: e.wahl, quelle: 'ki', begruendung };
      continue;
    }
    if (!unveraendert)
      verworfen.push(
        `${feld.pfad}: Normalisierung „${norm.slice(0, 40)}" verworfen (Wache), Wahl ${e.wahl.toUpperCase()} übernommen`
      );
    wahl[feld.pfad] = { wahl: e.wahl, quelle: 'ki', begruendung };
  }
  const fehlend = [...erlaubt.keys()].filter((p) => !wahl[p]);

  return { wahl, verworfen, fehlend };
}
