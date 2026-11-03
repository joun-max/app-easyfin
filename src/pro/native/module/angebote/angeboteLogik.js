// ─────────────────────────────────────────────────────────────────────────────
// Pro-Angebote — reine Logik (kein React, kein Fetch).
//
// Auftrag Martin 31.07.2026 (gilt NUR für die Pro-Akte, der Klassik-Dialog
// ApplicationOffers/Offers.jsx bleibt unangetastet):
//   · Angebote direkt nach Auswahl der EP2-Poolingpartner laden (kein Fenster),
//   · Sortierung nach Produktanbieter und allen übrigen Spalten,
//   · EasyFin-Direktangebote ohne EP2 (Blankodarlehen optional; Sparkassen mit
//     Direkteinreichung für gewerbliche Darlehen, konkret Sparkasse Vorderpfalz),
//   · zu jedem REGIONALEN EP2-Angebot ein Parallelangebot „Einreichung ohne
//     EP2" (per Mail an Sachbearbeiter/Handelsvertreter), abschaltbar über
//     einen Schalter oben (wie die Beratungsansicht),
//   · Produktanbieter-Logos mit Fallback.
//
// Zeilenform: EP2-Ergebniszeilen (sollZins, effektivZins, rateMonatlich,
// beleihung[0].auslauf, darlehensSumme, annahmeFrist, produktAnbieter{name,
// _links.logo.href}, pool{label, caseId}) — Direktangebote bekommen dieselben
// Feldnamen plus `quelle: 'easyfin'`, damit EINE Tabelle beide zeigen kann.
// ─────────────────────────────────────────────────────────────────────────────
import { DARLEHENSGEBER_KONTAKTE } from '@/moduleNativ/bibi/lib/darlehensgeberKontakte';
import { domainFuerName, logoDateiFuerName } from '@/moduleNativ/bibi/lib/logoDomains';
import { blankoAngebotsZeilen } from '@/moduleNativ/easymod/blankoAngebote';

/** Kredithaus24.com-Palette (kredithaus24/src/styles/scss/_variables.scss).
 *  Flaechen/Text laufen ueber die --ef-Tokens, damit die Angebotsstrecke den
 *  Dunkelmodus mitmacht; Markenfarben (primaer/sekundaer) bleiben fix. */
export const KH24 = {
  primaer: '#0188cc',
  sekundaer: '#ff733b',
  dunkel: 'var(--ef-tinte)',
  flaeche: 'var(--ef-flaeche)',
  rahmen: 'var(--ef-rahmen)'
};

/**
 * Deutsche Zahlenschreibweise — genau die Form, die das Angebots-Detailmodal
 * über deNum()/sollNum() wieder einliest ("320.000,00" → 320000).
 * Ohne diese Formatierung zerlegt deNum() einen JS-Dezimalpunkt als
 * Tausenderpunkt (320000.5 → 3200005).
 */
export function deZahl(wert, stellen = 2) {
  const n = Number(wert);
  if (wert === null || wert === undefined || wert === '' || !Number.isFinite(n)) return '';

  return n.toLocaleString('de-DE', {
    minimumFractionDigits: stellen,
    maximumFractionDigits: stellen
  });
}

/** ISO-Datum → deutsches Datum, '—' wenn nicht lesbar. */
export function deDatum(iso) {
  const t = Date.parse(iso ?? '');
  return Number.isFinite(t) ? new Date(t).toLocaleDateString('de-DE') : '—';
}

/** Sortierbare Spalten der Pro-Angebotstabelle. */
export const SPALTEN = [
  { key: 'anbieter', label: 'Produktanbieter' },
  // Martin 24.08.2026: „die stages bitte in grafisch untereinander, ggf. in
  // einer eigenen spalte" — die Chips klebten am Anbieternamen und brachen
  // die Zeilenhoehen. Sortierung: Gegengezeichnet vor Befuerwortet vor
  // Abgewiesen vor leer (sortierWert unten).
  // ohneSort: die Flagge entsteht erst beim Rendern aus den Ereignis-
  // Signalen — sortierWert() kennt sie nicht. flaggenRang() liegt fuer eine
  // spaetere sortierbare Fassung bereit.
  { key: 'status', label: 'Status', ohneSort: true },
  { key: 'sollZins', label: 'Soll / Effektiv' },
  { key: 'rateMonatlich', label: 'Rate monatlich' },
  { key: 'beleihungsAuslauf', label: 'Beleihungs-Auslauf' },
  { key: 'darlehensSumme', label: 'Darlehens-Summe' },
  // Martin 21.08.2026: „zinsbindung als spalte fehlt" — wie in EP2 („15 J.",
  // bei gemischten Darlehen „5–10 J.").
  { key: 'zinsBindung', label: 'Zinsbindung' },
  // Nur in der Berateransicht (provisionState) sichtbar — gleiche Quelle wie
  // die Klassik-Spalte (Offers.jsx): provisionKundenbetreuerRelativ aus EP2.
  { key: 'provision', label: 'Provision', nurBerater: true },
  { key: 'annahmeFrist', label: 'Annahmefrist' },
  { key: 'quelle', label: 'Weg' }
];

/** Wert-Zugriff je Sortierschlüssel — eine Stelle, eine Wahrheit. */
/** Rang einer Statusflagge fuer die Spaltensortierung (kleiner = weiter oben). */
export function flaggenRang(flagge) {
  const art = flagge?.art ?? '';
  if (art === 'gegengezeichnet') return 0;
  if (art === 'angenommen') return 1;
  if (art === 'befuerwortet') return 2;
  if (art === 'abgewiesen') return 3;

  return 4;
}

export function sortierWert(zeile, key) {
  switch (key) {
    case 'anbieter':
      return String(zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? '').toLowerCase();
    case 'sollZins':
      return Number(zeile?.sollZins) || Number.MAX_SAFE_INTEGER;
    case 'rateMonatlich':
      return Number(zeile?.rateMonatlich) || Number.MAX_SAFE_INTEGER;
    case 'beleihungsAuslauf':
      return Number(zeile?.beleihung?.['0']?.auslauf ?? zeile?.beleihungsAuslauf) || 0;
    case 'darlehensSumme':
      return Number(zeile?.darlehensSumme) || 0;
    case 'zinsBindung': {
      const jahre = (Array.isArray(zeile?.darlehen) ? zeile.darlehen : [])
        .map((d) => Number(d?.zinsBindung?.jahre))
        .filter(Number.isFinite);
      return jahre.length ? Math.min(...jahre) : Number.MAX_SAFE_INTEGER;
    }
    case 'provision':
      return Number(zeile?.provisionKundenbetreuerRelativ) || 0;
    case 'annahmeFrist': {
      const t = Date.parse(zeile?.annahmeFrist ?? '');
      return Number.isFinite(t) ? t : Number.MAX_SAFE_INTEGER;
    }
    case 'quelle':
      return zeile?.quelle === 'easyfin' ? 1 : 0;
    default:
      return 0;
  }
}

/**
 * Angebote sortieren — Zahlen numerisch, Anbieter alphabetisch, stabile Kopie.
 *
 * @param {object[]} zeilen
 * @param {string} orderBy Schlüssel aus SPALTEN
 * @param {'asc'|'desc'} order
 */
export function sortiereAngebote(zeilen, orderBy, order = 'asc') {
  const liste = Array.isArray(zeilen) ? [...zeilen] : [];
  const richtung = order === 'desc' ? -1 : 1;

  return liste.sort((a, b) => {
    const va = sortierWert(a, orderBy);
    const vb = sortierWert(b, orderBy);
    if (typeof va === 'string' || typeof vb === 'string') {
      return richtung * String(va).localeCompare(String(vb), 'de');
    }
    return richtung * (va - vb);
  });
}

/**
 * EP2-Antwort (offers[].ergebnisliste[]) in flache Tabellenzeilen gießen.
 * Muster aus Offers.jsx (combinedOffers), aber ohne Zufalls-Ids: der Schlüssel
 * ist deterministisch (ergebnislisteId + laufender Index), damit React-Keys
 * über Re-Renders stabil bleiben.
 */
/**
 * Ergebnissatz auf die flache Angebotsform bringen.
 *
 * Martins Befund (20.08.2026, Fall 102367/WS4U1F, Status „Erfolgreicher
 * Abschluss"): Der Reiter „Angebote neu generieren" zeigte Zeilen, aber
 * durchgehend „—" und Anbieter „?". Ursache: Bei ABGESCHLOSSENEN Vorgängen
 * rechnet EP2 nicht neu, sondern liefert die GEMERKTEN Angebote —
 * `{ elektronischeUnterlagenEinreichung, gemerktesAngebot: { …alle
 * Konditionen… }, _links }`. Live nachgestellt: Anbieter (Sparkasse Siegen),
 * sollZins 4.01, darlehensSumme 595.000 stehen vollständig UNTER
 * `gemerktesAngebot`; die Liste las sie flach und fand nichts.
 *
 * Frische Ermittlungen liefern die Felder weiterhin flach — dann greift der
 * Rückfall und der Satz bleibt unverändert.
 */
export function entfalteAngebotssatz(satz) {
  const kern = satz?.gemerktesAngebot ?? satz?.angebot ?? null;

  if (!kern || typeof kern !== 'object') return { ...satz };

  return {
    ...kern,
    gemerkt: Boolean(satz?.gemerktesAngebot),
    elektronischeUnterlagenEinreichung:
      satz?.elektronischeUnterlagenEinreichung ?? kern?.elektronischeUnterlagenEinreichung,
    _links: kern?._links ?? satz?._links
  };
}

export function flacheAngebote(offers) {
  const liste = Array.isArray(offers) ? offers : [];

  return liste.flatMap((offer) =>
    (Array.isArray(offer?.ergebnisliste) ? offer.ergebnisliste : []).map((roh, i) => ({
      ...entfalteAngebotssatz(roh),
      pool: offer?.pool,
      ergebnislisteId: offer?.ergebnislisteId,
      offerNumber: i,
      zeilenKey: `${offer?.ergebnislisteId ?? 'ep2'}-${i}`,
      quelle: 'ep2'
    }))
  );
}

/**
 * Regional-Heuristik: Institute, deren Vertrieb über die Region läuft und bei
 * denen eine Direkteinreichung am EP2-Pooling vorbei fachlich üblich ist.
 */
const REGIONAL_MUSTER =
  /(volksbank|raiffeisen|sparkasse|sparda|psd|vr[\s-]?bank|spar-?\s?und\s?darlehnskasse|vereinigte\s?volksbank|kreissparkasse|stadtsparkasse)/i;

export function istRegional(anbieterName) {
  return REGIONAL_MUSTER.test(String(anbieterName ?? ''));
}

/** Logo-URL mit Fallback: EP2-Logo → Bibi-Logo-Endpunkt (logoDomains). */
export function logoUrl(zeile) {
  const ep2 = zeile?.produktAnbieter?._links?.logo?.href;
  if (ep2) return ep2;

  const name = zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? '';
  if (!name) return '';

  // Eigener Endpunkt cached/proxied und kennt die kuratierten Quellen;
  // domainFuerName/logoDateiFuerName entscheiden nur, OB es einen Versuch wert
  // ist. Die Route liegt unter /api/bibi/banken/logo — ein /api/bibi/logo gibt
  // es in dieser App nicht (lief bis 06.08.2026 ins Leere, daher fehlten hier
  // sämtliche Anbieterlogos).
  const bekannt = domainFuerName(name) || logoDateiFuerName(name);

  return bekannt ? `/api/bibi/banken/logo?name=${encodeURIComponent(name)}` : '';
}

/**
 * Bibi-Wissenseinträge (typ 'kontakt', z. B. aus der EP2-Antragssenke) auf die
 * Kontaktform der Einreichung bringen. Nur Einträge mit Bank UND E-Mail — die
 * Direkteinreichung ist ein Mailweg, ein Kontakt ohne Adresse hilft ihr nicht.
 *
 * @param {Array} eintraege  Sätze aus GET /api/bibi/wissen?typ=kontakt
 * @returns {Array<{bank:string,name:string,email:string,telefon:string}>}
 */
export function gelernteKontakteAusWissen(eintraege) {
  return (Array.isArray(eintraege) ? eintraege : [])
    .map((e) => ({
      bank: String(e?.daten?.bank ?? e?.anbieter ?? '').trim(),
      name: String(e?.daten?.name ?? '').trim(),
      email: String(e?.daten?.email ?? '')
        .trim()
        .toLowerCase(),
      telefon: String(e?.daten?.telefon ?? '').trim()
    }))
    .filter((k) => k.bank && k.name && k.email);
}

/**
 * Passende Ansprechpartner einer Bank für die Ohne-EP2-Einreichung —
 * konservative Namenssuche im kuratierten Katalog (KEIN normalisiereAnbieter
 * aus ep2Match, Substring-Falle), ergänzt um GELERNTE Bibi-Kontakte
 * (Martin 21.08.2026: die aus EP2-Anträgen gelernten Kreditsachbearbeiter
 * sollen in der Kontaktauswahl auftauchen). Gelernte matchen über
 * bankNamenSchluessel, werden per E-Mail dedupliziert und tragen
 * `gelernt: true`; gibt es NUR gelernte, entsteht der Eintrag trotzdem —
 * damit bekommen auch Institute ohne Katalogeintrag einen Direktweg.
 *
 * @returns {{bank:string, kontakte:Array<{name:string,email:string,gelernt?:boolean}>}|null}
 */
export function bankKontakte(anbieterName, gelernteKontakte = null) {
  const gesucht = String(anbieterName ?? '')
    .toLowerCase()
    .trim();
  if (!gesucht) return null;

  // 1. exakter Name, 2. Katalogname ist Präfix des EP2-Namens oder umgekehrt.
  const exakt = DARLEHENSGEBER_KONTAKTE.find((d) => d.bank.toLowerCase() === gesucht);
  const treffer =
    exakt ||
    DARLEHENSGEBER_KONTAKTE.find((d) => {
      const kat = d.bank.toLowerCase();
      return kat.length >= 8 && (gesucht.startsWith(kat) || kat.startsWith(gesucht));
    });

  const statisch = treffer?.kontakte?.length ? treffer.kontakte : [];

  const schluessel = bankNamenSchluessel(anbieterName);
  const bekannteMails = new Set(statisch.map((k) => String(k.email ?? '').toLowerCase()));
  const gelernt = (Array.isArray(gelernteKontakte) ? gelernteKontakte : [])
    .filter((k) => k?.email && bankNamenSchluessel(k.bank) === schluessel)
    .filter((k) => !bekannteMails.has(k.email))
    .map((k) => ({ name: k.name, email: k.email, gelernt: true }));

  const kontakte = [...statisch, ...gelernt];

  if (!kontakte.length) return null;

  return { bank: treffer?.bank ?? String(anbieterName).trim(), kontakte };
}

/**
 * Zwilling „Einreichung ohne EP2" zu einem regionalen EP2-Angebot.
 * Konditionen werden ÜBERNOMMEN (es ist dasselbe Produkt, nur ein anderer
 * Einreichungsweg) — gekennzeichnet über quelle/weg, nie als eigenes Pricing.
 *
 * @returns {object|null} null, wenn nicht regional oder kein Kontakt hinterlegt
 */
export function ohneEp2Zwilling(zeile, gelernteKontakte = null) {
  const name = zeile?.produktAnbieter?.name ?? '';
  if (!istRegional(name)) return null;

  const kontakte = bankKontakte(name, gelernteKontakte);
  if (!kontakte) return null;

  return {
    ...zeile,
    zeilenKey: `${zeile.zeilenKey}-direkt`,
    quelle: 'easyfin',
    weg: 'direkt-mail',
    // Benennung nach Martin 06.08.2026: der Weg läuft über den
    // Handelsvertreter des Instituts, nicht „ohne EP2".
    wegLabel: 'Direkteinreichung über Handelsvertreter des Instituts',
    einreichKontakte: kontakte,
    // Direktweg hat keine EP2-Annahmefrist — bewusst leer statt geerbt.
    annahmeFrist: ''
  };
}

/**
 * EasyFin-Direktangebote, die es auch OHNE EP2-Ergebnis gibt.
 *
 * @param {{blankoAn?:boolean, gewerblich?:boolean, darlehensSumme?:number}} p
 *   blankoAn    — Schalter „Blankodarlehen als optionales Angebot"
 *   gewerblich  — Vorhaben ist gewerblich → Sparkassen-Direkteinreichung
 * @returns {object[]} Zeilen in Tabellenform (quelle 'easyfin')
 */
export function direktAngebote({
  blankoAn = true,
  gewerblich = false,
  darlehensSumme = 0,
  blankoTarife = []
} = {}) {
  const zeilen = [];

  if (blankoAn) {
    // Martin 06.08.2026: „das Blankodarlehensangebot soll direkt hier in dieser
    // Form erscheinen. nicht verlinken auf den Blankorechner." — und: „alle
    // tarife einzeln anbieten".
    //
    // Bis dahin stand hier EINE Zeile ohne Zahlen plus ein Knopf, der in den
    // EasyMod-Blankorechner absprang. Jetzt rechnet jeder gepflegte
    // EasyMod-Direkttarif seine eigene Zeile — gleiche Spalten wie EP2.
    // Ungepflegte Tarife (Sollzins 0) fallen dabei raus, statt eine
    // 0-%-Kondition in die Liste zu schreiben (siehe tarifIstRechenbar).
    //
    // Die Einreich-Kontakte werden ERST HIER angehängt: bankKontakte() gehört
    // der Pro-Seite, das EasyMod-Modul darf sie nicht kennen (sonst Ringimport).
    // Ohne hinterlegten Kontakt bleibt das Feld leer — die Zeile zeigt dann
    // keinen Einreichen-Knopf, statt einen ins Leere laufenden anzubieten.
    zeilen.push(
      ...blankoAngebotsZeilen(blankoTarife, { darlehensSumme }).map((zeile) => {
        const kontakte = bankKontakte(zeile.anbieterName);

        return kontakte ? { ...zeile, einreichKontakte: kontakte } : zeile;
      })
    );
  }

  if (gewerblich) {
    const kontakte = bankKontakte('Sparkasse Vorderpfalz');
    zeilen.push({
      zeilenKey: 'easyfin-spk-vorderpfalz',
      quelle: 'easyfin',
      weg: 'direkt-mail',
      wegLabel: 'Direkteinreichung gewerbliches Darlehen',
      produktAnbieter: { name: 'Sparkasse Vorderpfalz' },
      anbieterName: 'Sparkasse Vorderpfalz',
      sollZins: null,
      effektivZins: null,
      rateMonatlich: null,
      darlehensSumme: Number(darlehensSumme) || null,
      annahmeFrist: '',
      einreichKontakte: kontakte || { bank: 'Sparkasse Vorderpfalz', kontakte: [] },
      hinweis: 'Direkteinreichung Kredithaus24 ↔ Sparkasse Vorderpfalz (gewerbliche Darlehen).'
    });
  }

  return zeilen;
}

/**
 * Gesamtliste bauen: EP2-Zeilen + optional Ohne-EP2-Zwillinge + Direktangebote.
 *
 * @param {object[]} ep2Zeilen  aus flacheAngebote()
 * @param {{ohneEp2An?:boolean, blankoAn?:boolean, gewerblich?:boolean,
 *          darlehensSumme?:number, blankoTarife?:object[]}} schalter
 *   blankoTarife — EasyMod-Tarife aus ladeTarife(); je rechenbarem Direkttarif
 *   entsteht eine eigene, gerechnete Angebotszeile.
 */
export function gesamtListe(ep2Zeilen, schalter = {}) {
  const basis = Array.isArray(ep2Zeilen) ? [...ep2Zeilen] : [];

  const zwillinge = schalter.ohneEp2An
    ? basis.map((z) => ohneEp2Zwilling(z, schalter.gelernteKontakte)).filter(Boolean)
    : [];

  return [...basis, ...zwillinge, ...direktAngebote(schalter)];
}

/**
 * Tabellenzeile → Angebotsform des Detailmodals (dokumente-abschluss/
 * AngebotDetailModal + offerDetail).
 *
 * Warum eine Abbildung statt einer Modal-Anpassung: das Modal wird auch vom
 * Abschlusspanel bedient und rechnet dort über offerDetail(o, hh) mit o.sum /
 * o.soll / o.eff / o.ba in DEUTSCHER Schreibweise. Die Pro-Liste führt
 * stattdessen darlehensSumme / sollZins / effektivZins / beleihung[0].auslauf
 * als Zahlen. Umgeformt wird deshalb hier, das Modal bleibt unverändert.
 *
 * @returns {object|null} null, wenn die Zeile kein Pricing trägt — offerDetail
 *   fällt sonst auf seine Demo-Annahmen zurück (232.000 €, 0 % Zins) und würde
 *   für Blanko-/Direktzeilen einen frei erfundenen Tilgungsplan zeigen.
 */
export function zeileAlsAngebot(zeile) {
  if (!zeile) return null;

  const soll = Number(zeile.sollZins);
  const summe = Number(zeile.darlehensSumme);
  if (!Number.isFinite(soll) || soll <= 0) return null;
  if (!Number.isFinite(summe) || summe <= 0) return null;

  const direkt = zeile.quelle === 'easyfin';

  return {
    id: zeile.zeilenKey,
    // Die Pro-Liste reicht keinen ep2Detail-Lader durch; mit live=true bliebe
    // LiveOderBerechnet dauerhaft im Ladezustand hängen.
    live: false,
    bank: zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? '—',
    pool: zeile?.pool?.label ?? (direkt ? (zeile.wegLabel ?? 'ohne EP2') : 'EP2'),
    poolId: String(zeile?.pool?.caseId ?? ''),
    typ: zeile?.produktTyp || 'Annuitätendarlehen',
    soll: deZahl(soll),
    eff: deZahl(zeile.effektivZins),
    rate: deZahl(zeile.rateMonatlich),
    sum: deZahl(summe),
    ba: deZahl(zeile?.beleihung?.['0']?.auslauf ?? zeile?.beleihungsAuslauf),
    zinsbindung: zeile?.zinsBindung?.jahre ? `${zeile.zinsBindung.jahre} Jahre` : '',
    anpassungsStatus: zeile?.anpassungsStatus ?? null,
    quelle: zeile.quelle
  };
}

/**
 * Mail-Entwurf für die Direkteinreichung an einen Bank-Sachbearbeiter oder
 * Handelsvertreter. NUR Entwurf (mailto/Zwischenablage) — kein Autoversand,
 * Wortlaut steht unter jur. Freigabevorbehalt.
 */
export function einreichungsMail({ zeile, kontakt, fallNummer = '', vermittler = {} }) {
  const bank = zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? '';
  const betreff = `Finanzierungsanfrage${fallNummer ? ` ${fallNummer}` : ''} — Direkteinreichung ${bank}`;

  const text = [
    `Sehr geehrte Damen und Herren${kontakt?.name ? `, ${kontakt.name}` : ''},`,
    '',
    'anbei erhalten Sie eine Finanzierungsanfrage zur direkten Prüfung außerhalb der Plattform-Einreichung.',
    zeile?.darlehensSumme
      ? `Darlehenswunsch: ${Number(zeile.darlehensSumme).toLocaleString('de-DE')} €`
      : '',
    zeile?.sollZins ? `Referenzkondition (Plattform): ${zeile.sollZins} % Sollzins` : '',
    '',
    'Die vollständigen Unterlagen (Selbstauskunft, Einkommensnachweise, Objektunterlagen)',
    'stellen wir Ihnen auf Zuruf zusammen oder übermitteln sie direkt.',
    '',
    'Mit freundlichen Grüßen',
    vermittler?.name || 'Martin Petter',
    vermittler?.firma || 'Kredithaus24',
    vermittler?.telefon || '',
    vermittler?.email || ''
  ]
    .filter((z) => z !== '')
    .join('\n');

  return { an: kontakt?.email ?? '', betreff, text };
}

/** Eine ausgewählte Zeile als Textblock der Kundenübersicht. */
function versandZeile(zeile, nr) {
  const name = zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? 'Angebot';
  const kondition = zeile?.sollZins
    ? `${deZahl(zeile.sollZins)} % Sollzins / ${deZahl(zeile.effektivZins)} % Effektivzins p. a.`
    : 'Kondition auf Anfrage (individuelle Prüfung)';
  const frist = zeile?.annahmeFrist ? `Angebot gültig bis: ${deDatum(zeile.annahmeFrist)}` : '';

  return [
    `${nr}. ${name}`,
    `   ${kondition}`,
    zeile?.rateMonatlich ? `   Monatliche Rate: ${deZahl(zeile.rateMonatlich)} €` : '',
    zeile?.darlehensSumme ? `   Darlehenssumme: ${deZahl(zeile.darlehensSumme)} €` : '',
    frist ? `   ${frist}` : ''
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Mail-Entwurf mit den AUSGEWÄHLTEN Angeboten an den Kunden.
 *
 * Bewusst ein anderer Empfängerkreis als einreichungsMail(): dort geht der
 * Entwurf an die Bank bzw. deren Handelsvertreter, hier an den Antragsteller.
 * Gleiches Sicherheitsmuster wie dort — NUR Entwurf (mailto/Zwischenablage),
 * kein Autoversand. Der Wortlaut steht unter juristischem Freigabevorbehalt:
 * die vorvertraglichen Pflichtangaben (ESIS) liefert erst das verbindliche
 * Bankangebot, deshalb ist die Übersicht ausdrücklich unverbindlich.
 *
 * @param {{zeilen:object[], kunde?:{name?:string,email?:string},
 *          fallNummer?:string, vermittler?:object}} p
 */
export function angebotsVersandMail({ zeilen = [], kunde = {}, fallNummer = '', vermittler = {} }) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const betreff = `Ihre Finanzierungsangebote${fallNummer ? ` — Vorgang ${fallNummer}` : ''}`;

  const text = [
    `Guten Tag${kunde?.name ? ` ${kunde.name}` : ''},`,
    '',
    liste.length === 1
      ? 'anbei erhalten Sie das für Sie ausgewählte Finanzierungsangebot im Überblick:'
      : `anbei erhalten Sie ${liste.length} für Sie ausgewählte Finanzierungsangebote im Überblick:`,
    '',
    ...liste.map((z, i) => versandZeile(z, i + 1)),
    '',
    'Die Angaben sind eine unverbindliche Übersicht auf Basis der uns vorliegenden Daten.',
    'Die vorvertraglichen Pflichtangaben (Europäisches Standardisiertes Merkblatt, ESIS)',
    'erhalten Sie mit dem verbindlichen Angebot des jeweiligen Instituts.',
    '',
    'Gerne gehen wir die Angebote gemeinsam durch — melden Sie sich jederzeit.',
    '',
    'Mit freundlichen Grüßen',
    vermittler?.name || 'Martin Petter',
    vermittler?.firma || 'Kredithaus24',
    vermittler?.telefon || '',
    vermittler?.email || ''
  ]
    .filter((z) => z !== '')
    .join('\n');

  return { an: kunde?.email ?? '', betreff, text };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Gegenzeichnung + EP2-Detailbausteine (Martin 20.08.2026)

   „dieser vorgang war bereits bewilligt, bitte gebe in den angeboten an
   welches angebot die Bank und der Kunde gegengezeichnet hat, und baue in den
   angeboten die detailansicht für alle angebote ein, ähnlich wie in Europace2"

   Datenlage (live am Vorgang WS4U1F belegt):
   · Die Anträge-API ist für unseren Client NICHT freigeschaltet
     (baufinanzierung:antrag:lesen → invalid_scope). Die Wahrheit über die
     Gegenzeichnung liegt im EREIGNISSTROM, den die App bereits lädt:
       ANGEBOT_ANGENOMMEN        „Angebot angenommen (Spk Siegen)"
       STATUSAENDERUNG_ANTRAG    „Neuer Status für Antrag WS4U1F/1/1:
                                  Produktanbieter hat unterschrieben. …"
                                 „… Antragsteller hat unterschrieben"
   · Die Ereignisse nennen den ANBIETER, aber keine Angebotsnummer. Deshalb
     wird eine ZEILE nur dann als gegengezeichnet markiert, wenn der Anbieter
     eindeutig auf GENAU EIN Angebot der Liste passt — sonst trägt das Banner
     die Fakten und keine Zeile bekommt ein falsches Häkchen (fünf
     Siegen-Angebote im Mirani-Fall; raten wäre schlimmer als weglassen).
   ═══════════════════════════════════════════════════════════════════════════ */

/** Bankname für den Abgleich normalisieren („Spk Siegen" ≡ „Sparkasse Siegen"). */
export function bankNamenSchluessel(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\bspk\.?\b/g, 'sparkasse')
    .replace(/\bkr?spk\.?\b/g, 'kreissparkasse')
    .replace(/\bstadtspk\.?\b/g, 'stadtsparkasse')
    .replace(/\bvb\b/g, 'volksbank')
    .replace(/\b(eg|ag|kg)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * EP2-Statuskonstante → Anzeigetext des Statusmodells („UNTERSCHRIEBEN" →
 * „unterschrieben", „NICHT_ANGENOMMEN" → „nicht angenommen"). '' bei leer —
 * es wird nie ein Status erfunden.
 */
export function apiStatusText(wert) {
  const roh = String(wert ?? '').trim();

  if (!roh) return '';

  return roh
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/zurueckgestellt/g, 'zurückgestellt');
}

/**
 * bearbeitungsFortschritt der Anträge-Daten als Anzeigetext — z. B.
 * „PROVISON_AN_KUNDENBETREUER_VOLLSTAENDIG_AUSGEZAHLT" (Tippfehler ist
 * Original-EP2) → „Provision an Kundenbetreuer vollständig ausgezahlt".
 * Unbekannte Konstanten werden generisch lesbar gemacht, nie gedeutet.
 */
export function fortschrittText(wert) {
  const roh = String(wert ?? '').trim();

  if (!roh) return '';

  const woerter = roh
    .toLowerCase()
    .replace(/^provison/, 'provision')
    .replace(/vollstaendig/g, 'vollständig')
    .replace(/bestaetigt/g, 'bestätigt')
    .replace(/_/g, ' ')
    .replace(/kundenbetreuer/g, 'Kundenbetreuer')
    .replace(/produktanbieter/g, 'Produktanbieter')
    .replace(/antragsteller/g, 'Antragsteller');

  return woerter.charAt(0).toUpperCase() + woerter.slice(1);
}

/**
 * Unterschrifts-/Annahme-Signale aus dem EP2-Ereignisstrom eines Vorgangs.
 *
 * @param {Array} ereignisse  rohe Logs (Felder: aktivitaet, meldung, zeitpunkt)
 * @returns {{annahme:{anbieterName:string, zeitpunkt:string}|null,
 *            bankUnterschrift:string|null, kundeUnterschrift:string|null,
 *            antragsNummer:string, weitere:string[]}}
 */
export function antragsSignale(ereignisse) {
  const liste = Array.isArray(ereignisse) ? ereignisse : [];
  const raus = {
    annahme: null,
    bankUnterschrift: null,
    kundeUnterschrift: null,
    antragsNummer: '',
    weitere: [],
    // Antragsstatus beider Seiten (EP2-Modell, jüngster gewinnt).
    bank: null,
    kunde: null,
    // Anfrage-Status JE ANBIETER (STATUSAENDERUNG_ANFRAGE: „Der Status der
    // Anfrage an Spk Karlsruhe wurde geändert auf "abgewiesen …"") — der
    // jüngste Status je Bank gewinnt. Schlüssel: bankNamenSchluessel().
    anfragen: {}
  };

  liste.forEach((e) => {
    const meldung = String(e?.meldung ?? '');
    const zeit = String(e?.zeitpunkt ?? '');

    if (e?.aktivitaet === 'ANGEBOT_ANGENOMMEN') {
      const anbieter = /\(([^)]+)\)\s*$/.exec(meldung)?.[1] ?? '';
      // Bei mehreren Annahmen zählt die JÜNGSTE (Storno + Neuannahme).
      if (!raus.annahme || zeit > raus.annahme.zeitpunkt) {
        raus.annahme = { anbieterName: anbieter.trim(), zeitpunkt: zeit };
      }

      return;
    }

    if (e?.aktivitaet === 'STATUSAENDERUNG_ANTRAG') {
      const nummer =
        String(e?.antragsNummer ?? '') || (/Antrag\s+(\S+?):/.exec(meldung)?.[1] ?? '');
      if (nummer) raus.antragsNummer = raus.antragsNummer || nummer;

      // Das EP2-Statusmodell des ANTRAGS (Martin 21.08.2026, EP2-Dialog):
      //   Produktanbieter hat: nicht bearbeitet | unterschrieben | abgelehnt |
      //                        zurückgestellt
      //   Antragsteller hat:   beantragt | unterschrieben | nicht angenommen |
      //                        widerrufen
      // Der JÜNGSTE Status je Seite gewinnt (zurückgestellt 19.03. wurde am
      // 26.03. von unterschrieben abgelöst).
      //
      // Rohe EP2-Ereignisse tragen den Status STRUKTURIERT
      // (`antragsStatus: { antragsteller, produktAnbieter, … }`, live belegt
      // an WS4U1F 21.08.2026) — der wird bevorzugt; das Meldungs-Regex bleibt
      // Rückfall für normalisierte/ältere Datenstände ohne diese Felder.
      const bankStatus =
        apiStatusText(e?.antragsStatus?.produktAnbieter) ||
        /Produktanbieter hat ([^\n.,"]+)/i.exec(meldung)?.[1]?.trim();
      const kundeStatus =
        apiStatusText(e?.antragsStatus?.antragsteller) ||
        /Antragsteller hat ([^\n.,"]+)/i.exec(meldung)?.[1]?.trim();

      // Kein else-if: ein strukturiertes Ereignis kann BEIDE Seiten tragen.
      if (bankStatus) {
        if (!raus.bank || zeit > raus.bank.zeitpunkt) {
          raus.bank = { status: bankStatus.toLowerCase(), zeitpunkt: zeit };
        }
        if (/^unterschrieben/i.test(bankStatus)) {
          if (!raus.bankUnterschrift || zeit > raus.bankUnterschrift) raus.bankUnterschrift = zeit;
        }
      }
      if (kundeStatus) {
        if (!raus.kunde || zeit > raus.kunde.zeitpunkt) {
          raus.kunde = { status: kundeStatus.toLowerCase(), zeitpunkt: zeit };
        }
        if (/^unterschrieben/i.test(kundeStatus)) {
          if (!raus.kundeUnterschrift || zeit > raus.kundeUnterschrift)
            raus.kundeUnterschrift = zeit;
        }
      }
      if (!bankStatus && !kundeStatus) {
        const status = /:\s*([^\n.]+)/.exec(meldung)?.[1]?.trim();
        if (status) raus.weitere.push(status);
      }

      return;
    }

    if (e?.aktivitaet === 'STATUSAENDERUNG_ANFRAGE') {
      // „Der Status der Anfrage an <Bank> wurde geändert auf "<Status>", mit
      // Kommentar "…"" — Bankname und Status wörtlich aus der Meldung.
      const m = /Anfrage an (.+?) wurde geändert auf\s*[„"]([^"“”]+)[„"]/.exec(meldung);

      if (m) {
        const schluessel = bankNamenSchluessel(m[1]);
        const bisher = raus.anfragen[schluessel];

        if (!bisher || zeit > bisher.zeitpunkt) {
          raus.anfragen[schluessel] = {
            anbieterName: m[1].trim(),
            status: m[2].trim(),
            zeitpunkt: zeit
          };
        }
      }
    }
  });

  return raus;
}

/**
 * Die Antrags-Wahrheit der EP2-Vorgangs-API in die Ereignis-Signale mischen
 * (Martin 21.08.2026: „…die logik die extraktion von EP2 optimieren").
 *
 * `/api/ep2/antraege/{caseId}` liefert je Antrag u. a. `angebotNummer`
 * (angebot.nummerAmVorgang ↔ laufendeNummer der Angebotszeilen — die exakte
 * Brücke, die der Ereignisstrom nicht kennt), den strukturierten `status`
 * beider Seiten und den `kreditSachbearbeiter`. Die API ist die AKTUELLE
 * Wahrheit und überschreibt die aus Meldungen geparsten Status; die
 * Ereignis-Zeitpunkte bleiben erhalten, wenn ihr Status mit der API
 * übereinstimmt (die API nennt keine Unterschrifts-Zeitpunkte).
 *
 * Ohne API-Antrag (Route nicht erreichbar, Altfall) kommt das unveränderte
 * Signale-Objekt zurück — der Ereignis-Weg bleibt vollständiger Rückfall.
 *
 * @param {object} signale     antragsSignale(...)
 * @param {Array}  apiAntraege Anträge aus /api/ep2/antraege/{caseId}
 * @returns {object} neues Signale-Objekt (+ angebotNummer, fortschritt,
 *                   sachbearbeiter, apiQuelle)
 */
export function mischeApiAntraege(signale, apiAntraege) {
  const s = { ...(signale ?? {}) };
  const liste = (Array.isArray(apiAntraege) ? apiAntraege : []).filter(
    (a) => a && (a.antragsNummer || a.angebotNummer != null)
  );

  if (!liste.length) return s;

  // Bei mehreren Anträgen (mehrere Vorgänge am Fall) zählt der jüngste
  // angenommene; ohne Annahme-Zeitpunkt der letzte der Liste.
  const antrag = [...liste].sort((a, b) =>
    String(a?.zeitpunktDerAnnahme ?? '').localeCompare(String(b?.zeitpunktDerAnnahme ?? ''))
  )[liste.length - 1];

  const bankStatus = apiStatusText(antrag.status?.produktAnbieter);
  const kundeStatus = apiStatusText(antrag.status?.antragsteller);

  if (antrag.antragsNummer) s.antragsNummer = antrag.antragsNummer;
  if (antrag.anbieterName || antrag.zeitpunktDerAnnahme) {
    s.annahme = {
      anbieterName: antrag.anbieterName || s.annahme?.anbieterName || '',
      zeitpunkt: antrag.zeitpunktDerAnnahme || s.annahme?.zeitpunkt || ''
    };
  }
  if (bankStatus) {
    s.bank = {
      status: bankStatus,
      zeitpunkt: s.bank?.status === bankStatus ? s.bank.zeitpunkt : ''
    };
    s.bankUnterschrift = /^unterschrieben/.test(bankStatus)
      ? s.bankUnterschrift || s.bank.zeitpunkt || antrag.zeitpunktDerAnnahme || ''
      : null;
  }
  if (kundeStatus) {
    s.kunde = {
      status: kundeStatus,
      zeitpunkt: s.kunde?.status === kundeStatus ? s.kunde.zeitpunkt : ''
    };
    s.kundeUnterschrift = /^unterschrieben/.test(kundeStatus)
      ? s.kundeUnterschrift || s.kunde.zeitpunkt || antrag.zeitpunktDerAnnahme || ''
      : null;
  }

  s.angebotNummer = antrag.angebotNummer ?? null;
  s.fortschritt = fortschrittText(antrag.status?.bearbeitungsFortschritt);
  s.sachbearbeiter = antrag.kreditSachbearbeiter ?? null;
  s.apiQuelle = true;

  return s;
}

/**
 * Status-Flagge EINER Angebotszeile (Martin 21.08.2026: „wir müssen aber die
 * angebote die … abgelehnt oder angenommen wurden erkennen und flaggen").
 *
 * Quelle sind die ANBIETER-bezogenen Signale des Ereignisstroms — EP2 nennt
 * nie die Angebotsnummer, deshalb gilt die Flagge für ALLE Zeilen des
 * Anbieters (das Banner nennt Antrag und Daten):
 *   'gegengezeichnet'  Annahme-Anbieter UND beide Unterschriften liegen vor
 *   'angenommen'       Annahme-Anbieter, Unterschriften (noch) nicht beide
 *   'befuerwortet'     Anfrage-Status enthält „befürwortet"
 *   'abgewiesen'       Anfrage-Status enthält „abgewiesen"/„abgelehnt"
 *   null               kein Signal zu diesem Anbieter
 */
export function zeilenFlagge(zeile, signale, eindeutigerKey = null) {
  if (zeile?.quelle && zeile.quelle !== 'ep2') return null;

  const s = signale ?? {};
  const schluessel = bankNamenSchluessel(zeile?.produktAnbieter?.name ?? zeile?.anbieterName);

  if (!schluessel) return null;

  if (s.annahme && bankNamenSchluessel(s.annahme.anbieterName) === schluessel) {
    // GEGENGEZEICHNET kann nur EIN Angebot sein (Martin 21.08.2026) — die
    // grüne Flagge bekommt ausschließlich die eindeutig zugeordnete Zeile.
    // Alle übrigen Angebote des Annahme-Anbieters sind Alternativen und
    // tragen KEINE Antrags-Flagge; die Antragszeile über der Tabelle nennt
    // den Antrag mit beiden Status.
    if (eindeutigerKey && zeile?.zeilenKey === eindeutigerKey) {
      const voll = Boolean(s.bankUnterschrift && s.kundeUnterschrift);

      return {
        art: voll ? 'gegengezeichnet' : 'angenommen',
        label: voll ? 'Gegengezeichnet' : 'Angenommen',
        farbe: '#2e7d32',
        titel: `${s.annahme.anbieterName}: Angebot angenommen ${deDatum(s.annahme.zeitpunkt)}${
          s.antragsNummer ? ` (Antrag ${s.antragsNummer})` : ''
        }${voll ? ' — von Bank und Kunde unterschrieben' : ''}`
      };
    }

    return null;
  }

  const anfrage = s.anfragen?.[schluessel];

  if (anfrage) {
    const status = anfrage.status.toLowerCase();

    if (status.includes('befürwortet') || status.includes('befuerwortet')) {
      return {
        art: 'befuerwortet',
        label: 'Befürwortet',
        farbe: '#b26a00',
        titel: `${anfrage.anbieterName}: Anfrage befürwortet ${deDatum(anfrage.zeitpunkt)}`
      };
    }
    if (status.includes('abgewiesen') || status.includes('abgelehnt')) {
      return {
        art: 'abgewiesen',
        label: 'Abgewiesen',
        farbe: '#b3261e',
        titel: `${anfrage.anbieterName}: ${anfrage.status} (${deDatum(anfrage.zeitpunkt)})`
      };
    }

    return {
      art: 'anfrage',
      label: anfrage.status.slice(0, 24),
      farbe: '#5a6a7a',
      titel: `${anfrage.anbieterName}: ${anfrage.status} (${deDatum(anfrage.zeitpunkt)})`
    };
  }

  return null;
}

/**
 * Gegenzeichnungs-Anzeige für die Angebotsliste.
 *
 * @param {Array} zeilen    flache EP2-Zeilen (flacheAngebote)
 * @param {object} signale  antragsSignale(...)
 * @returns {{banner:object|null, zeilenKey:string|null, mehrdeutig:boolean}}
 */
export function gegenzeichnung(zeilen, signale) {
  const s = signale ?? {};

  if (!s.annahme && !s.bankUnterschrift && !s.kundeUnterschrift) {
    return { banner: null, zeilenKey: null, mehrdeutig: false };
  }

  const banner = {
    anbieterName: s.annahme?.anbieterName ?? '',
    antragsNummer: s.antragsNummer ?? '',
    annahmeAm: s.annahme?.zeitpunkt ?? null,
    bankAm: s.bankUnterschrift ?? null,
    kundeAm: s.kundeUnterschrift ?? null,
    vollGegengezeichnet: Boolean(s.bankUnterschrift && s.kundeUnterschrift)
  };

  let zeilenKey = null;
  let mehrdeutig = false;

  // EXAKTE Zuordnung zuerst: die Vorgangs-API nennt die Angebotsnummer des
  // Antrags (angebot.nummerAmVorgang ↔ laufendeNummer der Zeilen). Nur wenn
  // sie fehlt, greift der Namensweg mit seiner Eindeutigkeits-Regel.
  const nummer = Number(s.angebotNummer);

  if (Number.isFinite(nummer)) {
    const treffer = (Array.isArray(zeilen) ? zeilen : []).find(
      (z) => z?.quelle === 'ep2' && Number(z?.laufendeNummer) === nummer
    );

    if (treffer) return { banner, zeilenKey: treffer.zeilenKey, mehrdeutig: false };
  }

  if (banner.anbieterName) {
    const gesucht = bankNamenSchluessel(banner.anbieterName);
    const treffer = (Array.isArray(zeilen) ? zeilen : []).filter(
      (z) =>
        z?.quelle === 'ep2' &&
        gesucht &&
        bankNamenSchluessel(z?.produktAnbieter?.name ?? z?.anbieterName) === gesucht
    );

    if (treffer.length === 1) zeilenKey = treffer[0].zeilenKey;
    else if (treffer.length > 1) mehrdeutig = true;
  }

  return { banner, zeilenKey, mehrdeutig };
}

/**
 * Zinsbindung einer Zeile als Spaltentext (EP2-Optik): „10 J.", bei
 * gemischten Darlehen „5–10 J.", ohne Angabe '—'.
 */
export function zinsBindungText(zeile) {
  const jahre = [
    ...new Set(
      (Array.isArray(zeile?.darlehen) ? zeile.darlehen : [])
        .map((d) => Number(d?.zinsBindung?.jahre))
        .filter((n) => Number.isFinite(n) && n > 0)
    )
  ].sort((a, b) => a - b);

  if (!jahre.length) return '—';
  if (jahre.length === 1) return `${jahre[0]} J.`;

  return `${jahre[0]}–${jahre[jahre.length - 1]} J.`;
}

/** Farbe je Antragsstatus (EP2-Modell beider Seiten). */
function statusFarbe(status) {
  const s = String(status ?? '').toLowerCase();

  if (s.startsWith('unterschrieben')) return '#2e7d32';
  if (s.startsWith('zurückgestellt') || s.startsWith('zurueckgestellt') || s === 'beantragt') {
    return '#b26a00';
  }
  if (s.startsWith('abgelehnt') || s.startsWith('widerrufen') || s.startsWith('nicht angenommen')) {
    return '#b3261e';
  }

  return '#5a6a7a';
}

/**
 * Der EINE Antrag des Vorgangs als Übersichtszeile (Martin 21.08.2026: „es
 * kann aber nur 1 gegengezeichnet sein" + das EP2-Statusmodell). Gerendert
 * als hervorgehobene Zeile ÜBER den Angeboten — die Angebotsliste enthält den
 * Antrag selbst meist nicht (EP2 liefert dort nur die gemerkten Alternativen).
 *
 * @returns {null | {antragsNummer, anbieterName, angenommenAm,
 *   bank:{status, zeitpunkt, farbe}|null, kunde:{status, zeitpunkt, farbe}|null,
 *   vollGegengezeichnet:boolean}}
 */
export function antragsUebersicht(signale) {
  const s = signale ?? {};

  if (!s.annahme && !s.bank && !s.kunde) return null;

  const bank = s.bank
    ? { ...s.bank, farbe: statusFarbe(s.bank.status) }
    : s.bankUnterschrift
      ? {
          status: 'unterschrieben',
          zeitpunkt: s.bankUnterschrift,
          farbe: statusFarbe('unterschrieben')
        }
      : null;
  const kunde = s.kunde
    ? { ...s.kunde, farbe: statusFarbe(s.kunde.status) }
    : s.kundeUnterschrift
      ? {
          status: 'unterschrieben',
          zeitpunkt: s.kundeUnterschrift,
          farbe: statusFarbe('unterschrieben')
        }
      : null;

  return {
    antragsNummer: s.antragsNummer ?? '',
    anbieterName: s.annahme?.anbieterName ?? '',
    angenommenAm: s.annahme?.zeitpunkt ?? null,
    bank,
    kunde,
    vollGegengezeichnet: Boolean(
      bank?.status?.startsWith('unterschrieben') && kunde?.status?.startsWith('unterschrieben')
    ),
    // Aftersales-Zusätze der Vorgangs-API (leer, wenn nur Ereignisse trugen).
    fortschritt: s.fortschritt ?? '',
    sachbearbeiter: s.sachbearbeiter ?? null,
    angebotNummer: Number.isFinite(Number(s.angebotNummer)) ? Number(s.angebotNummer) : null
  };
}

/**
 * EP2-ähnliche Detailbausteine eines Angebots (Vorbild: die Aufklappzeile in
 * Europace2 — je Baustein Titel + Kennzahlenpaare). Nur belegte Werte; es
 * wird nichts erfunden. Feldnamen live belegt am Angebot Nr. 17 (WS4U1F).
 */
export function angebotsBausteine(zeile) {
  const bausteine = [];
  const eurWert = (n) => (Number.isFinite(Number(n)) ? `${deZahl(n)} €` : '');
  const pzWert = (n) => (Number.isFinite(Number(n)) ? `${deZahl(n)} %` : '');
  const paar = (label, wert) => (wert ? { label, wert } : null);

  (Array.isArray(zeile?.darlehen) ? zeile.darlehen : []).forEach((d) => {
    const typLabel =
      {
        ANNUITAETEN_DARLEHEN: 'Annuitätendarlehen',
        BAUSPAR_DARLEHEN: 'Bauspardarlehen',
        PRIVATDARLEHEN: 'Privatdarlehen',
        KFW_DARLEHEN: 'KfW-Darlehen',
        FORWARD_DARLEHEN: 'Forward-Darlehen'
      }[d?.typ] ?? (d?.typ ? String(d.typ).replace(/_/g, ' ') : 'Darlehen');
    const tilgungsart =
      d?.tilgung?.tilgungsart === 'TILGUNGS_AUSGESETZT'
        ? `${pzWert(d?.tilgung?.anfaenglicheTilgung) || '0,00 %'} (ausgesetzt)`
        : pzWert(d?.tilgung?.anfaenglicheTilgung);

    bausteine.push({
      art: 'darlehen',
      titel: typLabel,
      anbieter: d?.produktAnbieter?.name ?? '',
      zeilen: [
        paar(
          'Soll / Effektiv',
          d?.sollZins != null ? `${deZahl(d.sollZins)} % / ${deZahl(d.effektivZins)} %` : ''
        ),
        paar('Monatliche Rate', eurWert(d?.rateMonatlich)),
        paar('Darlehensbetrag', eurWert(d?.darlehensBetrag)),
        paar('Auszahlungsbetrag', eurWert(d?.auszahlungsBetrag)),
        paar(
          'Zinsbindung',
          d?.zinsBindung?.jahre
            ? `${d.zinsBindung.jahre} Jahre${
                d?.zinsBindung?.endetAm ? ` (bis ${deDatum(d.zinsBindung.endetAm)})` : ''
              }`
            : ''
        ),
        paar('Anf. Tilgung', tilgungsart),
        paar('Sondertilgung p. a.', pzWert(d?.tilgung?.sonderTilgungJaehrlich)),
        paar(
          'BZ-frei',
          d?.bereitstellung?.bereitstellungsZinsfreieZeitInMonaten
            ? `${d.bereitstellung.bereitstellungsZinsfreieZeitInMonaten} Monate`
            : ''
        ),
        paar('Bereitstellungszins', pzWert(d?.bereitstellung?.bereitstellungsZins)),
        paar(
          'Restschuld nach Zinsbindung',
          eurWert(d?.zinsBindung?.restschuldNachZinsBindungsEnde)
        ),
        paar(
          'Gesamtlaufzeit',
          d?.gesamtlaufzeitInMonaten ? `${Math.round(d.gesamtlaufzeitInMonaten / 12)} Jahre` : ''
        ),
        paar('Provision', pzWert(d?.provisionKundenbetreuerRelativ))
      ].filter(Boolean)
    });
  });

  (Array.isArray(zeile?.bausparAngebote) ? zeile.bausparAngebote : []).forEach((b) => {
    bausteine.push({
      art: 'bauspar',
      titel: 'Bausparvertrag (neuer Vertrag)',
      anbieter: b?.bausparkasse?.name ?? '',
      zeilen: [
        paar('Tarif', b?.tarif),
        paar('Sparbeitrag mtl.', eurWert(b?.sparBeitragMonatlich)),
        paar('Tilgungsbeitrag mtl.', eurWert(b?.tilgungsBeitragMonatlich)),
        paar('Bausparsumme', eurWert(b?.bausparSumme)),
        paar('Bauspardarlehen', eurWert(b?.bausparDarlehenSumme)),
        paar('Guthaben bei Zuteilung', eurWert(b?.guthabenBeiZuteilung)),
        paar('Voraussichtliche Zuteilung', b?.zuteilungsDatum ? deDatum(b.zuteilungsDatum) : ''),
        paar('Sollzins nach Zuteilung', pzWert(b?.sollZinsNachZuteilung)),
        paar('Abschlussgebühr', eurWert(b?.abschlussGebuehr)),
        paar(
          'Laufzeit',
          b?.gesamtLaufzeitInJahren
            ? `${b.gesamtLaufzeitInJahren} Jahre (${b?.sparPhaseInJahren ?? '—'} Sparen / ${
                b?.tilgungsPhaseInJahren ?? '—'
              } Tilgen)`
            : ''
        ),
        paar('Provision', eurWert(b?.provisionAbsolut))
      ].filter(Boolean)
    });
  });

  return bausteine;
}
