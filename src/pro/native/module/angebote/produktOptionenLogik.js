// ─────────────────────────────────────────────────────────────────────────────
// Produktoptionen der Bank — reine Logik (kein React, kein Fetch).
//
// Auftrag Martin 01.10.2026: „in der Detailansicht bitte die Produktoptions-
// erweiterungen die die Bank anbietet zeigen, Tilgungsänderungsoptionen,
// Münchener Reverse z. B. — durchsuche dazu alle Angebotsbankenblätter auf
// Sonderprodukte".
//
// Quelle: die myQ-Produktanbieterblätter (513 Banken, easyfin-Repo
// docs/finanzierung/myq-produktanbieter, Ernte 07.09.2026). Das Skript
// scripts/produktOptionenErnte.mjs wertet sie mit bankblattAuswerten() aus und
// schreibt daten/produktOptionenKatalog.json; die Detailansicht ordnet ein
// Angebot über findeBankblatt() dem Blatt seines Produktanbieters zu.
//
// Regeln: nur wörtlich Belegtes (Freitext der Bank, gekürzt nur in der
// Anzeige), nichts geraten. Interne Vermittlerinfo — gehört NICHT in
// Kunden-PDF/-Mail (angebotsBausteine bleibt deshalb unverändert).
// ─────────────────────────────────────────────────────────────────────────────
import { normalisiereAnbieter } from '@/moduleNativ/antragsturbo/anbieterNorm';

/**
 * Kriterien der Bankenblätter, die eine Produktoption beschreiben — in
 * Anzeigereihenfolge. gruppe steuert die Zwischenüberschrift der Anzeige.
 */
export const OPTIONS_KRITERIEN = [
  { slug: 'tilgungssatzwechsel', label: 'Tilgungssatzwechsel', gruppe: 'tilgung' },
  { slug: 'tilgungsaussetzung', label: 'Tilgungsaussetzung', gruppe: 'tilgung' },
  { slug: 'tilgungsbeginn', label: 'Tilgungsbeginn / tilgungsfreie Zeit', gruppe: 'tilgung' },
  { slug: 'besonderheit-zur-tilgung', label: 'Besonderheit zur Tilgung', gruppe: 'tilgung' },
  {
    slug: 'sondertilgung-p.a.-kostenfrei-max.-percent',
    label: 'Sondertilgung (Bankregel)',
    gruppe: 'sondertilgung'
  },
  { slug: 'nichtabnahmeoption', label: 'Nichtabnahmeoption', gruppe: 'auszahlung' },
  {
    slug: 'bz-freie-zeit-kostenfrei-max.-monate-neubau',
    label: 'Bereitstellungszinsfreie Zeit (Neubau)',
    gruppe: 'auszahlung'
  },
  {
    slug: 'bz-freie-zeit-kostenfrei-max.-monate-nicht-neubau',
    label: 'Bereitstellungszinsfreie Zeit (Bestand)',
    gruppe: 'auszahlung'
  },
  { slug: 'forwarddarlehen', label: 'Forwarddarlehen', gruppe: 'weitere' },
  { slug: 'forwardperiode-in-monaten', label: 'Forwardperiode (Monate)', gruppe: 'weitere' },
  { slug: 'variables-darlehen', label: 'Variables Darlehen', gruppe: 'weitere' },
  { slug: 'tilgungsersatzprodukte', label: 'Tilgungsersatzprodukte', gruppe: 'weitere' }
];

export const OPTIONS_GRUPPEN = {
  tilgung: 'Tilgung ändern',
  sondertilgung: 'Sondertilgung',
  auszahlung: 'Auszahlung & Bereitstellung',
  weitere: 'Weitere Optionen'
};

/**
 * Benannte Sonderprodukte — Muster über ALLE Texte eines Blatts (Kriterien,
 * Vertriebstipps, Dokumenttitel, News). Bewusst eng gefasst: nur Begriffe, die
 * ein eigenes Produkt/Feature bezeichnen, keine Allerweltswörter („Bonus",
 * „Energie" lieferten in der Ernte überwiegend Fehltreffer).
 */
export const SONDERPRODUKT_MUSTER = [
  { name: 'Münchener Reverse', muster: /m(ü|ue)nchener\s+reverse/i },
  { name: 'Münchener Forward', muster: /m(ü|ue)nchener\s+forward/i },
  { name: 'Familiendarlehen', muster: /familiendarlehen/i },
  {
    name: 'Wiederauszahlbare Sondertilgung',
    muster: /wiederauszahlbare?\s+sondertilgung/i
  },
  { name: 'Darlehen 67+', muster: /darlehen\s*67\s*\+/i },
  { name: 'BestAger-Darlehen', muster: /best\s?ager/i },
  { name: 'Rückzahlungsoption', muster: /r(ü|ue)ckzahlungsoption/i },
  {
    name: 'Grünes Darlehen / Grüne Baufinanzierung',
    muster: /gr(ü|ue)nes\s+darlehen|gr(ü|ue)ne\s+baufinanzierung/i
  },
  { name: 'Ratenpause / Ratenaussetzung', muster: /ratenpause|ratenaussetzung/i },
  { name: 'Erweiterte Sondertilgung', muster: /erweiterte\s+sondertilgung/i },
  { name: 'Wohn-Riester', muster: /wohn-?\s?riester/i }
];

// Dokumenttitel, die KEIN Produkt beschreiben (Checklisten, Prozesse, Recht).
const KEIN_PRODUKTDOKUMENT =
  /checkliste|unterlage|antrag|st(ä|ae)rken|highlights|verkaufshilfe|ablauf|merkblatt|verbraucherdarlehen|informationen|\binfos?\b|parameter|plattform|faden|tipp|webinar|abfrage|energieausweis|datenschutz|legitimation|ident|leitfaden|anleitung|gebiet|ausleihbezirk|herauslage|richtlinie|kriterien|preisverzeichnis|entgelt|faq|handbuch|schulung|pr(ä|ae)sentation|seminar|nachschlage|fibel|l(ä|ae)nderliste|unterschrift|auszahlung|protokoll|hinweis|tipps|formular|rating|abwicklung|eingabe|nachweis|bedingungen|ausf(ü|ue)ll|tarifanpassung|online.?banking|neukundenmappe|beileger|coupon|steckbrief|sensitivit|\bgeg\b|energieklasse|vermittlungsgesch|begleitinformation|konditionsanpassung|grunds(ä|ae)tze|kombinatorik|disagioabschl|versicherung|kompakt|tarif(ü|ue)bersicht|tarifkarte|(ü|ue)berblick|rahmenkriterien|produktgeberinfo|broschüre|factsheet\.pdf$|^factsheet$|^produktangebot$|^flyer$/i;

// Positivliste: ein Produktdokument nennt ein Produkt/Feature. Ohne diesen
// Filter landeten in der Ernte Webinare, Stammtische und Flurkarten-Hinweise.
const PRODUKT_HINWEIS =
  /darlehen|kredit|hypo\b|allzweckhypo|baufi(?!smart)|topzins|zinsgarantie|tilgung|option|flex|green|gr(ü|ue)n(?!d)|energ(?!ieausweis)|klima|premium|turbo|reverse|riester|wahlzuteilung|best\s?ager|67|future|zusatzobjekt|zwischenfinanzierung|anschlussfinanzierung|kombi|tiny\s?house|ferienimmobilie|gemeinwohlbonus|oneclick|freiraum|plusline|sondertilgung|pflege/i;

// Gruppen ohne Baufinanzierungsbezug (Ratenkredit-Blätter) — die Angebotsliste
// zeigt Immobiliendarlehen, ein RK-Blatt derselben Bank wäre die falsche Quelle.
export const AUSGESCHLOSSENE_GRUPPEN = new Set(['ratenkredite']);

const leer = (t) => !String(t ?? '').trim();
const glatt = (t) =>
  String(t ?? '')
    .replace(/\s+/g, ' ')
    .trim();

/** „Nein", „nicht möglich", „wird nicht angeboten" → Option ausdrücklich nicht verfügbar. */
export function istVerneint(text) {
  const t = glatt(text).toLowerCase();

  return (
    /^(nein|nicht möglich|nicht moeglich|keine?|entfällt|entfaellt|-)\b/.test(t) ||
    /wird nicht angeboten|nicht angeboten\b/.test(t)
  );
}

/** Titel eines Produktdokuments aufbereiten — '' wenn es kein Produktdokument ist. */
export function produktDokumentTitel(dateiname, bankName = '') {
  let t = String(dateiname ?? '')
    .replace(/\.(pdf|docx?|xlsx?)$/i, '')
    .replace(/_/g, ' ')
    .replace(/\b\d{1,2}[ .-]?\d{2,4}\b/g, ' ') // Datumsreste „05 2026", „04.2025"
    .replace(/\b20\d{2}(-\d{2}){0,2}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  // Banknamen am Anfang abschneiden („Kasseler Sparkasse Flyer - Premium Paket")
  const bank = String(bankName ?? '').trim();
  if (bank && t.toLowerCase().startsWith(bank.toLowerCase())) t = t.slice(bank.length).trim();
  // Kürzel der Bank vorn („BKM Blankodarlehen", „PSD ImmoEnergie" → ohne Kürzel)
  const kuerzel = bank.split(/[\s-]+/)[0];
  if (kuerzel && /^[A-ZÄÖÜ]{2,5}$/.test(kuerzel) && t.startsWith(`${kuerzel} `)) {
    t = t.slice(kuerzel.length).trim();
  }
  t = t
    .replace(/^(factsheet|produktblatt|flyer|onepager|highlightblatt|vorstellung)\b[\s:-]*/i, '')
    .replace(/[\s-]*(onepager|flyer)$/i, '')
    .replace(/^[-–:\s]+|[-–:\s]+$/g, '')
    .trim();
  if (
    t.length < 4 ||
    !PRODUKT_HINWEIS.test(t) ||
    KEIN_PRODUKTDOKUMENT.test(t) ||
    KEIN_PRODUKTDOKUMENT.test(dateiname)
  ) {
    return '';
  }

  return t;
}

/**
 * News zählen nur, wenn sie aktuell sind: myQ schreibt „19.08." für das
 * laufende Jahr und „02.04.20" für ältere. Alte Meldungen (Corona-Stundungen
 * 2020, Aktionen 2024) beschreiben kein heutiges Produkt.
 */
export function newsAktuell(datum, heute = new Date()) {
  const m = String(datum ?? '').match(/^\d{1,2}\.\d{1,2}\.(\d{2,4})?$/);
  if (!m) return false;
  if (!m[1]) return true;
  const jahr = Number(m[1].length === 2 ? `20${m[1]}` : m[1]);

  return jahr >= heute.getFullYear() - 1;
}

/** Fundstelle um einen Treffer herum (für den Tooltip „wo steht das?"). */
function auszug(text, index, laenge = 160) {
  const t = String(text ?? '');
  const start = Math.max(0, index - 60);
  const roh = t
    .slice(start, start + laenge)
    .replace(/\s+/g, ' ')
    .trim();

  return `${start > 0 ? '…' : ''}${roh}${start + laenge < t.length ? '…' : ''}`;
}

/**
 * Ein Bankenblatt (myQ-JSON) auf Produktoptionen und Sonderprodukte auswerten.
 *
 * @returns {null | {
 *   name: string, gruppe: string, schluessel: string, stand: string, geaendert: string,
 *   optionen: Array<{slug:string,label:string,gruppe:string,text:string,verneint:boolean}>,
 *   sonderprodukte: Array<{name:string,quelle:string,auszug:string}>
 * }}  null, wenn das Blatt nichts davon trägt oder ausgeschlossen ist.
 */
export function bankblattAuswerten(blatt) {
  if (!blatt?.name || AUSGESCHLOSSENE_GRUPPEN.has(blatt.gruppe)) return null;

  const kriterien = Array.isArray(blatt.kriterien) ? blatt.kriterien : [];
  const jeSlug = new Map(kriterien.map((k) => [String(k?.slug ?? ''), k]));

  const optionen = [];
  for (const o of OPTIONS_KRITERIEN) {
    const text = String(jeSlug.get(o.slug)?.wert ?? '').trim();
    if (leer(text)) continue;
    // „Besonderheit zur Tilgung" ist im Blatt teils mit fremdem Text befüllt
    // (HVB: Kaufpreis/Nebenkosten) — nur übernehmen, wenn es um Tilgung geht.
    if (o.slug === 'besonderheit-zur-tilgung' && !/tilg|rate|sondertilg/i.test(text)) continue;
    optionen.push({ ...o, text, verneint: istVerneint(text) });
  }

  // Alle Texte des Blatts mit Quellenangabe — Basis der Sonderproduktsuche.
  const quellen = [
    ...kriterien
      .filter((k) => !leer(k?.wert))
      .map((k) => ({ quelle: `Kriterium „${k.label ?? k.slug}"`, text: String(k.wert) })),
    ...(Array.isArray(blatt.abschnitte) ? blatt.abschnitte : [])
      .filter((a) => !leer(a?.text))
      .map((a) => ({ quelle: a.ueberschrift || 'Vertriebstipp', text: String(a.text) })),
    ...(Array.isArray(blatt.formulare) ? blatt.formulare : [])
      .filter((f) => !leer(f?.name))
      .map((f) => ({ quelle: 'Dokument', text: String(f.name) })),
    ...(Array.isArray(blatt.news) ? blatt.news : [])
      .filter((n) => !leer(n?.titel) && newsAktuell(n?.datum))
      .map((n) => ({ quelle: `News ${n.datum ?? ''}`.trim(), text: String(n.titel) }))
  ];

  const sonderprodukte = [];
  const gesehen = new Set();
  for (const { name, muster } of SONDERPRODUKT_MUSTER) {
    for (const q of quellen) {
      const m = muster.exec(q.text);
      if (!m) continue;
      if (!gesehen.has(name)) {
        gesehen.add(name);
        sonderprodukte.push({ name, quelle: q.quelle, auszug: auszug(q.text, m.index) });
      }
      break;
    }
  }

  // Produktinformations-Dokumente der Bank (Factsheets, Produktblätter) als
  // weitere Sonderprodukte — ohne Dubletten zu den benannten Treffern.
  for (const f of Array.isArray(blatt.formulare) ? blatt.formulare : []) {
    if (!/produkt/i.test(String(f?.kategorie ?? ''))) continue;
    const titel = produktDokumentTitel(f?.name, blatt.name);
    if (!titel) continue;
    // Schon als benanntes Sonderprodukt erfasst („Pflichten … Grüne Baufinanzierung")
    if (SONDERPRODUKT_MUSTER.some(({ muster }) => muster.test(titel))) continue;
    const schon = [...gesehen].some(
      (n) =>
        normalisiereAnbieter(n).includes(normalisiereAnbieter(titel)) ||
        normalisiereAnbieter(titel).includes(normalisiereAnbieter(n))
    );
    if (schon) continue;
    gesehen.add(titel);
    sonderprodukte.push({ name: titel, quelle: 'Produktinformation', auszug: String(f.name) });
  }

  if (!optionen.length && !sonderprodukte.length) return null;

  return {
    name: String(blatt.name),
    gruppe: String(blatt.gruppe ?? ''),
    schluessel: normalisiereAnbieter(blatt.name),
    stand: String(blatt.geerntet ?? ''),
    geaendert: String(blatt.geaendert ?? ''),
    optionen,
    sonderprodukte
  };
}

// ── Zuordnung Angebot → Bankenblatt ─────────────────────────────────────────

// Europace kürzt Institutsnamen ab („Spk Rosenheim Bad Aibling", „VoBa
// Göppingen", „Raiba München Süd", „SSK München") — vor dem Vergleich
// ausschreiben, damit sie auf die Langnamen der Bankenblätter treffen.
const ABKUERZUNGEN = {
  spk: 'sparkasse',
  ssk: 'stadtsparkasse',
  voba: 'volksbank',
  vb: 'volksbank',
  vvb: 'volksbank',
  raiba: 'raiffeisenbank',
  rb: 'raiffeisenbank',
  vrb: 'vr',
  vbrb: 'volksbank raiffeisenbank',
  rvb: 'raiffeisen volksbank',
  hlb: ''
};

// Varianten-/Kanalzusätze, mit denen Europace einen Anbieter mehrfach führt
// („MHB Active", „MHB Relax", „DZ HYP AG Comfort", „Förde Sparkasse
// Vermittlungsangebot") — sie unterscheiden keine Bank.
const VARIANTEN_WOERTER = new Set([
  'active',
  'relax',
  'comfort',
  'digital',
  'plattform',
  'vermittlungsangebot',
  'vermittlerprodukt',
  'verbundkombinatorik',
  'marktgebiet',
  'mg',
  'meine',
  'ihre'
]);

// Wörter, die allein keine Bank identifizieren — sie zählen beim Abgleich nicht.
const GENERISCH = new Set([
  'sparkasse',
  'volksbank',
  'raiffeisenbank',
  'raiffeisen',
  'vr',
  'genobank',
  'psd',
  'sparda',
  'ksk',
  'kreissparkasse',
  'stadtsparkasse',
  'und',
  'der',
  'die',
  'im',
  'am',
  'an',
  'zu',
  'in',
  'unicredit',
  'zuvor',
  'vormals',
  'ehemals'
]);

/** Normalisierter, ausgeschriebener Vergleichsschlüssel als Wortliste. */
export function anbieterWoerter(name) {
  return normalisiereAnbieter(name)
    .split(' ')
    .flatMap((t) => (t in ABKUERZUNGEN ? ABKUERZUNGEN[t].split(' ') : [t]))
    .filter(Boolean);
}

// Institutsfamilie — „Volksbank Kraichgau" darf nie auf „Sparkasse Kraichgau"
// fallen, nur weil der Ortsname gleich ist.
const FAMILIE = [
  ['spk', new Set(['sparkasse', 'kreissparkasse', 'stadtsparkasse', 'ksk', 'haspa'])],
  [
    'vr',
    new Set([
      'volksbank',
      'raiffeisenbank',
      'raiffeisen',
      'vr',
      'genobank',
      'genossenschaftsbank',
      'gestalterbank'
    ])
  ],
  ['sparda', new Set(['sparda'])],
  ['psd', new Set(['psd'])]
];
const familie = (woerter) =>
  FAMILIE.find(([, menge]) => woerter.some((w) => menge.has(w)))?.[0] ?? '';

/** Unterscheidende Wörter: ohne Gattungs-/Variantenwörter und Einzelbuchstaben („a.M."). */
const unterscheidend = (woerter) =>
  woerter.filter((t) => t.length > 1 && !GENERISCH.has(t) && !VARIANTEN_WOERTER.has(t));

/**
 * Bankenblatt zum Produktanbieter eines Angebots finden.
 *
 * Stufen: (1) ausgeschriebener Name identisch; (2) ALLE unterscheidenden
 * Wörter des Angebotsnamens stecken im Blattnamen — z. B. „HypoVereinsbank"
 * ⊂ „HypoVereinsbank - UniCredit Bank GmbH", „MHB Active" ⊂ „MHB - Münchener
 * Hypothekenbank". Nur ein EINDEUTIGER bester Treffer zählt. Bewusst NICHT
 * umgekehrt (Blatt ⊂ Angebot): „VoBa Niedersachsen-Mitte" darf nicht auf
 * „VR-Bank Mitte" fallen. Die Institutsfamilie muss gleich sein — eine
 * Volksbank fällt nie auf eine Sparkasse gleichen Ortsnamens. Lieber kein
 * Treffer als ein falscher: ohne Treffer bleibt der Block einfach leer.
 *
 * @param {Array} katalog  Einträge aus produktOptionenKatalog.json (banken)
 * @param {string} anbieterName
 */
export function findeBankblatt(katalog, anbieterName) {
  const liste = Array.isArray(katalog) ? katalog : [];
  const woerter = anbieterWoerter(anbieterName);
  if (!woerter.length) return null;

  // Leerzeichenunabhängig: „Spk Köln Bonn" = „Sparkasse KölnBonn".
  const schluessel = woerter.join('');
  const exakt = liste.filter((e) => anbieterWoerter(e.name).join('') === schluessel);
  if (exakt.length === 1) return exakt[0];

  const eigene = unterscheidend(woerter);
  if (!eigene.length) return null;
  const eigeneFamilie = familie(woerter);

  let beste = [];
  let besteWertung = -Infinity;
  for (const e of liste) {
    const blattWoerter = anbieterWoerter(e.name);
    if (familie(blattWoerter) !== eigeneFamilie) continue;
    const fremd = unterscheidend(blattWoerter);
    if (!eigene.every((t) => fremd.includes(t))) continue;
    // Weniger Überhang im Blattnamen = genauerer Treffer.
    const wertung = -(fremd.length - eigene.length);
    if (wertung > besteWertung) {
      beste = [e];
      besteWertung = wertung;
    } else if (wertung === besteWertung) {
      beste.push(e);
    }
  }

  return beste.length === 1 ? beste[0] : null;
}

/**
 * Anzeige-Bündel für ein Angebot: Optionen gruppiert + Sonderprodukte.
 * Leere Gruppen fallen weg; null, wenn kein Blatt zugeordnet werden kann.
 */
export function produktOptionenFuerAnbieter(katalog, anbieterName) {
  const blatt = findeBankblatt(katalog, anbieterName);
  if (!blatt) return null;

  const gruppen = Object.entries(OPTIONS_GRUPPEN)
    .map(([key, titel]) => ({
      key,
      titel,
      optionen: blatt.optionen.filter((o) => o.gruppe === key)
    }))
    .filter((g) => g.optionen.length);

  return {
    bank: blatt.name,
    stand: blatt.stand,
    geaendert: blatt.geaendert,
    gruppen,
    sonderprodukte: blatt.sonderprodukte
  };
}

/** Freitext für die Kurzanzeige kürzen (Volltext bleibt im Tooltip/„mehr"). */
export function kurztext(text, max = 180) {
  const t = glatt(text);

  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}
