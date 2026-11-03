// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · Kurzlinks — Pool-Katalog und Gruppierung.
//
// REINE FUNKTIONEN, KEIN I/O (Muster wie kachelKatalog.js): benutzbar aus der
// Kurzlink-Karte (KurzLinks.jsx), der Settings-Seite und den Assertions.
//
// Martins Auftrag 06.08. (verbatim): „bitte die kurzlinks SSO absprünge auch so
// designen, das das logo des jeweiligen Pools daneben zu ersehen ist, hat ein
// pool ein eigenes CRM (Marktplatz) dann soll dieser Marktplatz per SSO neben
// der EPSSO ersichtlich sein" — dazu „kannst du die kurzlinks neu designen".
//
// Ein POOL ist die Klammer (Europace, blau direkt, …). Darunter hängen zwei
// Arten von Absprüngen:
//   konten        die bestehenden SSO-Konten aus den Integrationen des
//                 Dashboards (EuropaceLogin, PC24SilentSignin, …) — deren
//                 Login-Logik bleibt unangetastet in MaklerDashboard.jsx
//   marktplaetze  die in den Einstellungen gepflegten Marktplatz-Absprünge
//                 (MarktplatzZugang) — AMEISE, Forum, …
//
// ⚑ NICHTS ERFINDEN: Pools ohne Konten UND ohne gepflegte Marktplätze
//   erscheinen nicht. Einträge mit verfahren 'offen' (SSO angefragt) erscheinen
//   AUSGEGRAUT — sichtbar, worauf gewartet wird, statt still zu fehlen.
// ─────────────────────────────────────────────────────────────────────────────
//
// EINZIGE Abhängigkeit: der AMEISE-Linkbau (ebenfalls rein, ohne I/O) — damit
// die AMEISE-Adresse nur an EINER Stelle im Code steht. Die .js-Endung ist
// Pflicht, weil scripts/dashboardKachelAssertions.mjs diese Datei direkt per
// Node lädt.
import { ameiseLoginLink } from '../vertraege/ameiseLink.js';

/**
 * Die bekannten Pools in Anzeige-Reihenfolge.
 *
 * `logo` ist der Schlüssel, unter dem die UI ihr Bild führt (Dateien in
 * src/images; die reine Logik importiert keine Bilder). Ohne Logo zeichnet die
 * UI eine Kürzel-Plakette in `farbe`.
 */
export const POOL_KATALOG = [
  { key: 'ep2', name: 'Europace', kuerzel: 'EP', farbe: '#b11f30', logo: 'europace' },
  { key: 'pc24', name: 'Procheck24', kuerzel: 'P24', farbe: '#f57c00', logo: 'pc24' },
  { key: 'fcpro', name: 'finanzcheckPRO', kuerzel: 'FC', farbe: '#0f9d58', logo: '' },
  { key: 'ehyp', name: 'Prohyp / eHyp', kuerzel: 'eH', farbe: '#005ca9', logo: 'prohyp' },
  { key: 'blaudirekt', name: 'blau direkt', kuerzel: 'bd', farbe: '#0a2d5e', logo: 'blaudirekt' },
  // farbe = echtes Markenpetrol aus der fynbiz-Bildmarke (13.08.2026), nicht
  // mehr das geratene Lila; das Bild selbst hängt in KurzLinks.jsx am Schlüssel.
  { key: 'fynbiz', name: 'fynbiz', kuerzel: 'fy', farbe: '#125d7a', logo: 'fynbiz' },
  { key: 'forum', name: 'Forum', kuerzel: 'FO', farbe: '#1b3a6b', logo: '' },
  { key: 'sonstige', name: 'Weitere Marktplätze', kuerzel: 'MP', farbe: '#647581', logo: '' }
];

/** Pool-Definition zu einem Schlüssel; unbekannte Schlüssel → undefined. */
export function poolDefinition(key) {
  return POOL_KATALOG.find((p) => p.key === String(key));
}

/**
 * Absprünge, die wir OHNE Pflege kennen, weil das Ziel im Code steht.
 *
 * Hintergrund (Martin 08.08.2026: „blaudirekt loginbutton funktioniert nicht"):
 * Der blau-direkt-Block zeigte „1 Marktplatz", die Zeile war aber ausgegraut und
 * ohne Wirkung — der gepflegte AMEISE-Eintrag trug Verfahren 'offen' bzw. keine
 * zielUrl, und marktplatzZielUrl() liefert dafür absichtlich '' (nichts raten).
 * Inzwischen IST das Ziel bekannt: die AMEISE meldet über ihren Session-Proxy
 * selbst an (ameiseLink.js). Der Absprung steht deshalb hier fest statt in der
 * Pflege — er kann gar nicht mehr „offen" sein.
 */
export const STANDARD_ABSPRUENGE = {
  blaudirekt: [
    {
      id: 'std-blaudirekt-ameise',
      poolKey: 'blaudirekt',
      poolName: '',
      name: 'AMEISE',
      verfahren: 'deeplink',
      url: ameiseLoginLink('/'),
      notiz: 'Meldet über den Session-Proxy der AMEISE an — bestehende Sitzung wird genutzt.'
    }
  ]
};

/**
 * Marktplätze, die NICHT als eigener Pool-Block erscheinen, sondern in den
 * Kontozeilen eines anderen Pools mitlaufen.
 *
 * Auftrag Martin 11.08. (verbatim): „der Forum Marktplatz soll in der EP2
 * easylogin ansicht neben Anmelden erscheinen." Fachlich ist Forum kein
 * eigenständiger Absprung, sondern das CRM ZUM Europace-Konto — der Knopf
 * gehört an die Kontozeile, nicht in einen zweiten Block darunter.
 *
 * Schlüssel = poolKey des Marktplatzes, Wert = poolKey, in dessen Kontozeilen
 * er gezeigt wird. Umgehängt wird in gruppierePools(); dort steht auch, warum
 * der Quell-Block dabei leer zurückbleibt (sonst stünde Forum doppelt).
 */
export const ZEILEN_MARKTPLAETZE = {
  forum: 'ep2'
};

/**
 * Marktplatz je EP2-UNTERVERMITTLERKONTO (Auftrag Martin 12.08.2026, verbatim:
 * „jeder Europace2 pool hat einen eigenen Marktplatz, wenn kein SSO möglich
 * ist ,dann ein deeplink zum login").
 *
 * `match` sind Namensbausteine des Kontolabels (kleingeschrieben). Verfahren:
 *   'deeplink'  Ziel VERIFIZIERT (Web-Recherche 12.08.) — führt zur
 *               Anmeldeseite des Pool-Portals; angemeldet wird dort selbst.
 *   'offen'     Es GIBT einen Marktplatz, aber die Login-Adresse ist nicht
 *               belegt — ausgegraut sichtbar (NICHTS ERFINDEN, siehe Kopf);
 *               URL in Einstellungen → Marktplätze pflegen oder von Martin
 *               bestätigen lassen, dann hier auf 'deeplink' heben.
 * Forum fehlt bewusst: dessen Absprung kommt gepflegt aus den Einstellungen
 * (ZEILEN_MARKTPLAETZE) und sticht die Standardliste an seiner Kontozeile.
 */
export const EP2_KONTO_MARKTPLAETZE = [
  {
    id: 'std-ep2-qp',
    match: ['qp', 'qualitypool'],
    name: 'Qualitypool-Portal',
    verfahren: 'offen',
    url: '',
    notiz: 'Login-Adresse nicht verifiziert — in Einstellungen → Marktplätze pflegen.'
  },
  {
    id: 'std-ep2-fondsfinanz',
    match: ['fondsfinanz', 'fonds finanz'],
    name: 'Fonds Finanz Login',
    verfahren: 'deeplink',
    url: 'https://www.fondsfinanz.de/login',
    notiz: 'Kein SSO — Deeplink zur Anmeldeseite des Maklerpools.'
  },
  {
    id: 'std-ep2-abakus',
    match: ['abakus'],
    name: 'abakus24 Partnerportal',
    verfahren: 'deeplink',
    url: 'https://www.abakus24-partner.com/',
    notiz: 'Kein SSO — Deeplink zum Partnerportal (Anmeldung dort).'
  },
  {
    id: 'std-ep2-starpool',
    match: ['starpool', 'concordia'],
    name: 'Starpool-Portal',
    verfahren: 'offen',
    url: '',
    notiz: 'Login-Adresse nicht verifiziert — in Einstellungen → Marktplätze pflegen.'
  }
];

/**
 * Marktplatz-Knöpfe EINER EP2-Kontozeile: gepflegte Zeilen-Marktplätze, deren
 * Name zum Kontolabel passt, stechen; sonst greift der Standard je Pool.
 * Kein Treffer → leere Zeile (nichts andichten). Vorher zeigte JEDE Zeile
 * dieselbe Liste — der Forum-Knopf stand damit auch bei QP & Co.
 *
 * @param {string} kontoLabel  z. B. 'QP', 'Fondsfinanz', 'Concordia / Starpool'
 * @param {Array<object>} gepflegteZeilen zeilenMarktplaetze des Pools (gruppierePools)
 * @returns {Array<object>} Einträge in MarktplatzZeilen-Form {id,name,verfahren,url,notiz}
 */
export function marktplaetzeFuerKonto(kontoLabel, gepflegteZeilen) {
  const label = namensSchluessel(kontoLabel);
  if (!label) return [];

  const gepflegte = (Array.isArray(gepflegteZeilen) ? gepflegteZeilen : []).filter((m) => {
    const name = namensSchluessel(m?.name);

    return name && (label.includes(name) || name.includes(label));
  });
  if (gepflegte.length) return gepflegte;

  return EP2_KONTO_MARKTPLAETZE.filter((s) => s.match.some((t) => label.includes(t)));
}

/** Vergleichsform eines Absprungnamens (AMEISE = Ameise = „ameise"). */
const namensSchluessel = (name) =>
  String(name ?? '')
    .trim()
    .toLowerCase();

/**
 * Gepflegte und fest bekannte Absprünge eines Pools zusammenführen.
 *
 * Vorrang hat die Pflege — ABER nur, solange sie ein klickbares Ziel hat. Ein
 * gepflegter Eintrag ohne URL („SSO offen") wird vom bekannten Absprung
 * ERSETZT: genau das war der tote blau-direkt-Knopf. Namen, die wir nicht
 * kennen, bleiben unangetastet.
 */
function mitStandard(poolKey, gepflegte) {
  const standard = STANDARD_ABSPRUENGE[poolKey] ?? [];
  if (!standard.length) return gepflegte;

  const ersetzt = gepflegte.map((m) => {
    if (m.url) return m;
    const treffer = standard.find((s) => namensSchluessel(s.name) === namensSchluessel(m.name));

    return treffer ? { ...treffer, id: m.id || treffer.id } : m;
  });

  const vorhanden = new Set(ersetzt.map((m) => namensSchluessel(m.name)));

  return [...ersetzt, ...standard.filter((s) => !vorhanden.has(namensSchluessel(s.name)))];
}

/**
 * Absprung-URL eines Marktplatz-Eintrags.
 *
 * '' bedeutet: kein klickbares Ziel — bei verfahren 'offen', fehlender oder
 * ungültiger URL. Es wird KEINE URL zusammengeraten; parameterName/-Wert werden
 * nur angehängt, wenn beide belegt sind (korrekt encodiert über die URL-API,
 * ? und & regelt die Plattform).
 *
 * @param {object} zugang MarktplatzZugang (lean)
 * @returns {string}
 */
export function marktplatzZielUrl(zugang) {
  if (!zugang || zugang.verfahren === 'offen') return '';
  const roh = String(zugang.zielUrl ?? '').trim();
  if (!roh) return '';

  try {
    const url = new URL(roh);
    // Nur echte Web-Ziele — ein javascript:-Eintrag aus einem Tippfehler darf
    // nie als klickbarer Kurzlink enden.
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    const name = String(zugang.parameterName ?? '').trim();
    const wert = String(zugang.parameterWert ?? '').trim();
    if (name && wert) url.searchParams.set(name, wert);

    return url.toString();
  } catch {
    return '';
  }
}

/**
 * Pool-Blöcke für die Kurzlink-Karte.
 *
 * @param {{integrationen?:object, marktplaetze?:Array<object>}} quellen
 *        integrationen  { ep2: [...], pc24: [...] } aus dem Dashboard-Zustand
 *        marktplaetze   MarktplatzZugang-Dokumente des Mandanten
 * @returns {Array<{key:string, name:string, kuerzel:string, farbe:string,
 *           logo:string, konten:Array, marktplaetze:Array<object>,
 *           zeilenMarktplaetze:Array<object>}>}
 *          nur Pools mit Inhalt, in Katalogreihenfolge
 *
 * marktplaetze        eigene Zeilen unter den Konten
 * zeilenMarktplaetze  Absprünge, die IN die Kontozeile gehören (ZEILEN_MARKTPLAETZE)
 */
export function gruppierePools(quellen = {}) {
  const integrationen = quellen.integrationen ?? {};
  const alle = Array.isArray(quellen.marktplaetze) ? quellen.marktplaetze : [];

  const sichtbar = alle
    .filter((m) => m && m.aktiv !== false)
    .slice()
    .sort(
      (a, b) =>
        (Number(a.reihenfolge) || 0) - (Number(b.reihenfolge) || 0) ||
        String(a.name ?? '').localeCompare(String(b.name ?? ''))
    )
    .map((m) => ({
      id: String(m._id ?? ''),
      poolKey: String(m.poolKey ?? 'sonstige'),
      poolName: String(m.poolName ?? '').trim(),
      name: String(m.name ?? '').trim(),
      verfahren: String(m.verfahren ?? 'offen'),
      url: marktplatzZielUrl(m),
      notiz: String(m.notiz ?? '')
    }));

  const bloecke = POOL_KATALOG.map((def) => {
    const gepflegte = sichtbar.filter((m) => m.poolKey === def.key);
    const konten = Array.isArray(integrationen[def.key]) ? integrationen[def.key] : [];

    // Fest bekannte Absprünge kommen NUR zu Pools dazu, die ohnehin sichtbar
    // sind (Konto oder gepflegter Marktplatz). Sonst bekäme ein Berater ohne
    // blau-direkt-Anbindung einen AMEISE-Kurzlink untergeschoben — genau das
    // verbietet „NICHTS ERFINDEN" oben.
    const eintraege =
      gepflegte.length || konten.length ? mitStandard(def.key, gepflegte) : gepflegte;

    // Bei 'sonstige' ersetzt der gepflegte poolName die Katalog-Überschrift,
    // sobald alle Einträge denselben tragen (ein Fremd-Pool mit eigenem Namen).
    const eigeneNamen = [...new Set(eintraege.map((m) => m.poolName).filter(Boolean))];
    const name = def.key === 'sonstige' && eigeneNamen.length === 1 ? eigeneNamen[0] : def.name;

    return { ...def, name, konten, marktplaetze: eintraege, zeilenMarktplaetze: [] };
  });

  // Zeilen-Marktplätze umhängen (Forum → EP2, siehe ZEILEN_MARKTPLAETZE).
  //
  // Umgehängt heißt VERSCHOBEN, nicht kopiert: Der Quell-Block gibt seine
  // Einträge komplett ab und fällt dadurch unten aus der Liste. Sonst stünde
  // Forum zweimal in der Karte — einmal als Knopf in der EP2-Kontozeile und
  // einmal als eigener Pool-Block „Forum" darunter.
  const nachSchluessel = new Map(bloecke.map((p) => [p.key, p]));

  Object.entries(ZEILEN_MARKTPLAETZE).forEach(([quellKey, zielKey]) => {
    const quelle = nachSchluessel.get(quellKey);
    const ziel = nachSchluessel.get(zielKey);
    if (!quelle || !quelle.marktplaetze.length) return;

    // Ohne Konto im Zielpool gibt es keine Kontozeile, in der der Absprung
    // stehen könnte. Dann bleibt er lieber in seinem eigenen Block sichtbar,
    // statt spurlos zu verschwinden („NICHTS ERFINDEN" gilt in beide
    // Richtungen: nichts dazudichten, aber auch nichts verschlucken).
    if (!ziel || !ziel.konten.length) return;

    ziel.zeilenMarktplaetze = [...ziel.zeilenMarktplaetze, ...quelle.marktplaetze];
    quelle.marktplaetze = [];
  });

  return bloecke.filter(
    (p) => p.konten.length > 0 || p.marktplaetze.length > 0 || p.zeilenMarktplaetze.length > 0
  );
}
