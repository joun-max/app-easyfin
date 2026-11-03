// ─────────────────────────────────────────────────────────────────────────────
// Einreichungspaket an die Bank — reine Logik (kein React, kein Fetch, kein I/O).
//
// Auftrag Martin 06.08.2026: „der Antragseinreichungsweg bei der Bank muss dann
// viel vollständiger werden … mit dem Mailentwurf und allen Dokumenten im
// Anhang, der Selbstauskunft, der VVI, dem Darlehensangebot als PDF und den
// Bonitäts sowie Objektunterlagen aus der Vollständigen Easydocsdatei, darüber
// hinaus sollte ein link mit dabei sein zu einem BankEasydocs indem der Banker
// dann einfach alle dokumente herunterladen kann".
//
// Bisher erzeugte einreichungsMail() (angeboteLogik.js:264) NUR Betreff und
// Fliesstext mit dem Satz „stellen wir Ihnen auf Zuruf zusammen" — also genau
// das, was jetzt entfällt. Diese Datei liefert die Bausteine dafür:
//   · welche Unterlage ist Bonität, welche Objekt (aus dem EP2-Katalog, nicht
//     aus einer erfundenen Liste),
//   · welche Anlagen passen in die Mail, welche bleiben dem Portal vorbehalten,
//   · Betreff und Text MIT Anlagenverzeichnis und Bank-EasyDocs-Link.
//
// ══ KEIN AUTOVERSAND ═════════════════════════════════════════════════════════
// Es entsteht ein ENTWURF. Der Wortlaut ist Kundenkommunikation und steht unter
// juristischem Freigabevorbehalt — dieselbe Bedingung wie in
// api/pro/auszahlungssupport/mail-entwurf.js:9-18.
// ─────────────────────────────────────────────────────────────────────────────
import { categories } from '@/data/catalog';
import { SEKTIONEN } from '@/moduleNativ/easydocs/checklisteMerge';

/**
 * EasyDocs-Sektion → Gruppe im Anschreiben.
 *
 * Die Sektionen sind NICHT hier erfunden: sie kommen aus
 * easydocs/checklisteMerge.js:41 (`SEKTIONEN`) und dessen
 * KATALOG_TYP_ZU_SEKTION. Martins Wortpaar „Bonitäts- und Objektunterlagen"
 * bildet sich darauf ab — die gewerblichen Unterlagen (`business`) sind
 * fachlich Bonität (Jahresabschluss, BWA, Bankenspiegel).
 * `vorhaben` ist WEDER das eine noch das andere (DVV/VVI, Finanzierungs-
 * vorschlag, Zahlungsplan) und bekommt deshalb eine eigene Gruppe, statt
 * stillschweigend in eine der beiden zu rutschen.
 */
export const SEKTION_ZU_GRUPPE = {
  antragsteller: 'bonitaet',
  business: 'bonitaet',
  immobilien: 'objekt',
  vorhaben: 'vorhaben'
};

/** Anzeigenamen der Gruppen — eine Stelle für Mailtext, Portal und Oberfläche. */
export const GRUPPEN_LABEL = {
  erzeugt: 'Von EasyFin erzeugte Dokumente',
  bonitaet: 'Bonitätsunterlagen',
  objekt: 'Objektunterlagen',
  vorhaben: 'Vorgangsunterlagen',
  sonstige: 'Nicht zugeordnete Unterlagen'
};

/** Reihenfolge in Anlagenverzeichnis, Portal und Anhangsauswahl. */
export const GRUPPEN_REIHENFOLGE = ['erzeugt', 'bonitaet', 'objekt', 'vorhaben', 'sonstige'];

/**
 * Die drei serverseitig erzeugten Dokumente. `key` wandert bis in die
 * Portalliste durch, `pflicht` steuert, dass sie IMMER am Anhang hängen —
 * unabhängig vom Grössenbudget (sie sind der Kern der Einreichung).
 */
export const ERZEUGTE_ANLAGEN = [
  {
    key: 'selbstauskunft',
    label: 'Selbstauskunft (Vollversion)',
    datei: 'Selbstauskunft',
    pflicht: true
  },
  {
    key: 'vvi',
    label: 'DVV / VVI — Vorvertragliche Informationen (§ 491a BGB)',
    datei: 'DVV-VVI',
    pflicht: true
  },
  {
    key: 'darlehensangebot',
    label: 'Darlehensangebot',
    datei: 'Darlehensangebot',
    pflicht: true
  }
];

/**
 * Grössendeckel für die Mail. Banken lehnen grosse Anhänge ab (Strato/Exchange
 * liegen üblich bei 20–30 MB inkl. base64-Aufschlag von rund einem Drittel).
 * 15 MB roh bleiben darunter — alles Weitere hängt am Portal, dafür ist es da.
 */
export const ANHANG_BUDGET_BYTES = 15 * 1024 * 1024;

/** Zweiter Deckel: sehr viele Kleinstdateien machen die Mail unbrauchbar. */
export const ANHANG_MAX_ANZAHL = 25;

/** Gültigkeit eines Bank-EasyDocs-Links in Tagen. */
export const PORTAL_GUELTIG_TAGE = 30;

/* ═══════════════════════════════════════════════════════════════════════════
   Klassifikation der EasyDocs-Unterlagen
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Katalogtyp → EasyDocs-Sektion. Gleiche Abbildung wie
 * easydocs/checklisteMerge.js:74 (KATALOG_TYP_ZU_SEKTION) — inklusive des
 * Tippfehlers 'immobile', der im Katalog so steht.
 */
const TYP_ZU_SEKTION = {
  antragsteller: 'antragsteller',
  immobile: 'immobilien',
  vorhaben: 'vorhaben',
  business: 'business'
};

/**
 * Sechs Preset-Ids stehen im Katalog in ZWEI Typen. Ohne feste Regel entschiede
 * die Reihenfolge des Aufbaus — also wird sie hier begründet festgelegt.
 */
const AMBIG_SEKTION = {
  // „Kontoauszug, Finanzstatus, Eigenkapital" — Eigenkapitalnachweis.
  Kontoauszug: 'antragsteller',
  // Bestehendes Immobiliendarlehen: zählt in der Kapitaldienstrechnung.
  Darlehensantrag: 'antragsteller',
  // Privatdarlehen: ebenfalls Verbindlichkeit des Antragstellers.
  Nachrangdarlehen: 'antragsteller',
  // Mietvertrag hängt am Objekt (Mietertrag der besicherten Immobilie).
  Mietvertrag: 'immobilien',
  // Grunderwerbsteuer entsteht aus dem Erwerbsvorgang des Objekts.
  Grunderwerbsteuer: 'immobilien',
  // Zustimmungserklärung ist ohne Kontext nicht entscheidbar → Vorgang.
  Zustimmungserklaerung: 'vorhaben'
};

/**
 * Dokumente, die die Suite SELBST anlegt, tragen nicht die Katalog-Ids, sondern
 * eigene Kleinbuchstaben-Typen und Klartext-Kategorien. Quellen (abgelesen, nicht
 * geraten):
 *   · api/pro/dokumente-abschluss/easydocs-eintrag.js:41-49 → 'sze' | 'grundbuch'
 *   · pro/.../auszahlungssupport/auszahlungKatalog.js:78-146 → DOKUMENT_SLOTS
 * Ohne diese Zuordnung landete der halbe Systembestand in 'sonstige'.
 */
const EIGENE_TYPEN = {
  sze: 'immobilien', // Sicherungszweckerklärung sichert die Grundschuld am Objekt
  grundbuch: 'immobilien',
  kaufvertrag: 'immobilien',
  wohngebaeudeversicherung: 'immobilien',
  eintragungsbekanntmachung: 'immobilien',
  darlehensvertrag: 'vorhaben', // Vertrag ZU dieser Finanzierung
  ablehnungsschreiben: 'vorhaben'
};

/** Klartext-Kategorien derselben Schreiber (KundeDocument.kategorie). */
const EIGENE_KATEGORIEN = {
  sicherungszweckerklärung: 'immobilien',
  grundbuch: 'immobilien',
  kaufvertrag: 'immobilien',
  wohngebäudeversicherung: 'immobilien',
  eintragungsbekanntmachung: 'immobilien',
  darlehensvertrag: 'vorhaben',
  ablehnungsschreiben: 'vorhaben',
  // KundeDocument.kategorie steht per Schema-Default auf 'Signatur'
  // (server/modelle/KundeDocument.js) — signierte Vorgangsdokumente.
  signatur: 'vorhaben'
};

/** presetId → Sektion, presetName (klein) → Sektion. Einmal aufgebaut. */
const KATALOG_INDEX = (() => {
  const nachId = new Map();
  const nachName = new Map();

  for (const kategorie of Array.isArray(categories) ? categories : []) {
    const sektion = TYP_ZU_SEKTION[kategorie?.type];
    if (!sektion) continue;

    for (const preset of kategorie?.presets ?? []) {
      const id = String(preset?.id ?? '');
      if (id && !nachId.has(id)) nachId.set(id, sektion);

      const name = String(preset?.name ?? '')
        .toLowerCase()
        .trim();
      if (name && !nachName.has(name)) nachName.set(name, sektion);
    }
  }

  for (const [id, sektion] of Object.entries(AMBIG_SEKTION)) {
    if (nachId.has(id)) nachId.set(id, sektion);
  }

  return { nachId, nachName };
})();

/**
 * Sektion zu einer Katalog-Preset-Id (`KundeDocument.dokumentTyp`).
 *
 * @param {string} dokumentTyp
 * @returns {string} Sektion aus SEKTIONEN oder '' wenn unbekannt
 */
export function katalogSektion(dokumentTyp) {
  const id = String(dokumentTyp ?? '').trim();
  if (!id) return '';
  if (KATALOG_INDEX.nachId.has(id)) return KATALOG_INDEX.nachId.get(id);

  return EIGENE_TYPEN[id.toLowerCase()] ?? '';
}

/**
 * Sektion über den Kategorienamen (`KundeDocument.kategorie`) — Rückfallebene
 * für Dokumente ohne gesetztes `dokumentTyp`. Die gibt es reichlich:
 * api/pro/dokumente-abschluss/easydocs-eintrag.js:43 schreibt `kategorie`
 * ('Sicherungszweckerklärung', 'Grundbuch'), nicht die Katalog-Id.
 *
 * @param {string} kategorie
 * @returns {string}
 */
export function sektionAusKategorie(kategorie) {
  const name = String(kategorie ?? '')
    .toLowerCase()
    .trim();
  if (!name) return '';
  if (EIGENE_KATEGORIEN[name]) return EIGENE_KATEGORIEN[name];
  if (KATALOG_INDEX.nachName.has(name)) return KATALOG_INDEX.nachName.get(name);

  // Katalognamen führen mehrere Begriffe („Kontoauszug, Finanzstatus,
  // Eigenkapital"). Ein Treffer auf einen dieser Bestandteile zählt; ein
  // beliebiger Teilstring NICHT — sonst sammelte „Vertrag" alles ein.
  for (const [katalogName, sektion] of KATALOG_INDEX.nachName) {
    if (katalogName.split(/\s*,\s*/).some((teil) => teil.length >= 6 && teil.trim() === name)) {
      return sektion;
    }
  }

  return '';
}

/**
 * Ein EasyDocs-Dokument einordnen. Es wird NICHTS geraten: lässt sich weder
 * über `dokumentTyp` noch über `kategorie` eine Sektion belegen, landet das
 * Dokument in 'sonstige' und bleibt dort sichtbar — verschwinden darf keines.
 *
 * @param {{dokumentTyp?:string, kategorie?:string}} doc
 * @returns {{gruppe:string, sektion:string, herkunft:'dokumentTyp'|'kategorie'|'unbekannt'}}
 */
export function klassifiziereUnterlage(doc) {
  const ausTyp = katalogSektion(doc?.dokumentTyp);
  if (ausTyp) {
    return {
      gruppe: SEKTION_ZU_GRUPPE[ausTyp] ?? 'sonstige',
      sektion: ausTyp,
      herkunft: 'dokumentTyp'
    };
  }

  const ausKategorie = sektionAusKategorie(doc?.kategorie);
  if (ausKategorie) {
    return {
      gruppe: SEKTION_ZU_GRUPPE[ausKategorie] ?? 'sonstige',
      sektion: ausKategorie,
      herkunft: 'kategorie'
    };
  }

  return { gruppe: 'sonstige', sektion: '', herkunft: 'unbekannt' };
}

/**
 * EasyDocs-Dokumente in Einreichungs-Einträge überführen.
 *
 * Dokumente OHNE Datei (kein s3Key) fliegen raus: sie sind Analysevermerke, kein
 * Anhang (easydocs-eintrag.js:15-17 „Die ORIGINALDATEI wird hier NICHT
 * abgelegt"). Sie werden zurückgemeldet, nicht verschwiegen.
 *
 * @param {object[]} dokumente KundeDocument-Sätze
 * @returns {{eintraege:object[], ohneDatei:object[]}}
 */
export function unterlagenEintraege(dokumente) {
  const eintraege = [];
  const ohneDatei = [];

  for (const doc of Array.isArray(dokumente) ? dokumente : []) {
    const { gruppe, sektion, herkunft } = klassifiziereUnterlage(doc);
    const eintrag = {
      quelle: 'easydocs',
      gruppe,
      sektion,
      herkunft,
      name: String(doc?.name ?? '').trim() || 'Unbenanntes Dokument',
      kategorie: String(doc?.kategorie ?? ''),
      dokumentTyp: String(doc?.dokumentTyp ?? ''),
      s3Key: String(doc?.s3Key ?? ''),
      mimeType: String(doc?.mimeType ?? 'application/pdf'),
      groesse: Number(doc?.dateiGroesse) || 0,
      kundeDocumentId: doc?._id ? String(doc._id) : ''
    };

    if (eintrag.s3Key) eintraege.push(eintrag);
    else ohneDatei.push(eintrag);
  }

  return { eintraege, ohneDatei };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Anhangsauswahl
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Verteilt die Anlagen auf Mailanhang und Portal.
 *
 * Regeln (bewusst schlicht und vorhersagbar):
 *   1. Pflichtanlagen (die drei erzeugten PDFs) hängen IMMER an.
 *   2. Danach in Gruppenreihenfolge; wer nicht mehr ins Budget passt, wird
 *      ÜBERSPRUNGEN — der Lauf bricht nicht ab. Eine einzelne 12-MB-Bauzeichnung
 *      soll nicht alle nachfolgenden Kleindokumente aus der Mail drängen.
 *   3. Alles bleibt im Portal erreichbar; `nurPortal` benennt mit Grund, was
 *      nicht anhängt — stillschweigend gekürzt wird nichts.
 *
 * @param {object[]} anlagen alle Einträge (erzeugte + EasyDocs)
 * @param {{budgetBytes?:number, maxAnzahl?:number}} [grenzen]
 * @returns {{anhaenge:object[], nurPortal:object[], summeBytes:number}}
 */
export function waehleAnhaenge(anlagen, grenzen = {}) {
  const budget = Number(grenzen.budgetBytes) || ANHANG_BUDGET_BYTES;
  const maxAnzahl = Number(grenzen.maxAnzahl) || ANHANG_MAX_ANZAHL;

  const liste = (Array.isArray(anlagen) ? anlagen : [])
    .slice()
    .sort(
      (a, b) =>
        GRUPPEN_REIHENFOLGE.indexOf(a?.gruppe ?? 'sonstige') -
        GRUPPEN_REIHENFOLGE.indexOf(b?.gruppe ?? 'sonstige')
    );

  const anhaenge = [];
  const nurPortal = [];
  let summeBytes = 0;

  for (const anlage of liste) {
    const groesse = Number(anlage?.groesse) || 0;

    if (anlage?.pflicht) {
      anhaenge.push(anlage);
      summeBytes += groesse;
      continue;
    }
    if (anhaenge.length >= maxAnzahl) {
      nurPortal.push({ ...anlage, grund: 'Anzahl der Anhänge begrenzt' });
      continue;
    }
    if (summeBytes + groesse > budget) {
      nurPortal.push({ ...anlage, grund: 'Grösse der Mail begrenzt' });
      continue;
    }

    anhaenge.push(anlage);
    summeBytes += groesse;
  }

  return { anhaenge, nurPortal, summeBytes };
}

/** Anlagen nach Gruppe bündeln — für Anlagenverzeichnis und Portalansicht. */
export function nachGruppen(anlagen) {
  const liste = Array.isArray(anlagen) ? anlagen : [];

  return GRUPPEN_REIHENFOLGE.map((gruppe) => ({
    gruppe,
    label: GRUPPEN_LABEL[gruppe],
    anlagen: liste.filter((a) => (a?.gruppe ?? 'sonstige') === gruppe)
  })).filter((g) => g.anlagen.length > 0);
}

/* ═══════════════════════════════════════════════════════════════════════════
   Dateinamen
   ═══════════════════════════════════════════════════════════════════════════ */

const ENDUNG_JE_TYP = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/tiff': 'tif'
};

const UMLAUTE = { ä: 'ae', Ä: 'Ae', ö: 'oe', Ö: 'Oe', ü: 'ue', Ü: 'Ue', ß: 'ss' };

/**
 * Anhangs-/Downloadname: lesbar, ohne Sonderzeichen, mit passender Endung.
 * Mailclients stolpern über Umlaute in Headern, der Windows-Explorer über
 * Doppelvergaben im ZIP — deshalb optional eine laufende Nummer.
 *
 * @param {{name?:string, mimeType?:string, s3Key?:string}} anlage
 * @param {number} [nummer]
 * @returns {string}
 */
export function anlagenDateiname(anlage, nummer) {
  const roh = String(anlage?.name ?? 'Dokument');
  const ausKey = String(anlage?.s3Key ?? '').match(/\.([A-Za-z0-9]{1,5})$/);
  const endung =
    ENDUNG_JE_TYP[String(anlage?.mimeType ?? '')] ?? (ausKey ? ausKey[1].toLowerCase() : 'pdf');

  const basis = roh
    .replace(/\.[A-Za-z0-9]{1,5}$/, '')
    .replace(/[äÄöÖüÜß]/g, (z) => UMLAUTE[z])
    .replace(/[^A-Za-z0-9 _-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
    .replace(/\s/g, '_');

  const nr = Number.isFinite(nummer) ? `${String(nummer).padStart(2, '0')}_` : '';

  return `${nr}${basis || 'Dokument'}.${endung}`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Betreff und Text
   ═══════════════════════════════════════════════════════════════════════════ */

const eur = (n) => `${Number(n).toLocaleString('de-DE')} €`;
const pz = (n) => `${Number(n).toLocaleString('de-DE')} %`;

/** Betreff — Bank, Antragsteller und Vorgang, damit die Bank sofort zuordnet. */
export function einreichungsBetreff({ bank = '', fallNummer = '', antragsteller = '' } = {}) {
  const teile = ['Finanzierungsantrag'];
  if (antragsteller) teile.push(antragsteller);
  if (fallNummer) teile.push(`Vorgang ${fallNummer}`);
  const kopf = teile.join(' — ');

  return bank ? `${kopf} — Einreichung ${bank}` : kopf;
}

/** Datum deutsch, tolerant gegenüber ISO-String und Date. */
function datumDe(wert) {
  const t = wert instanceof Date ? wert.getTime() : Date.parse(String(wert ?? ''));

  return Number.isFinite(t) ? new Date(t).toLocaleDateString('de-DE') : '';
}

/**
 * Anrede.
 *
 * Der Katalog (darlehensgeberKontakte) führt Namen teils MIT Anrede („Frau
 * Schmitt"), teils ohne („M. Schmitt"). Nur wenn die Anrede im Namen steht,
 * lässt sie sich korrekt beugen — sonst bleibt es bei der neutralen Formel.
 * Bewusst KEINE Ableitung aus dem Vornamen: eine falsche Anrede in einer
 * Bankmail ist schlimmer als eine unpersönliche.
 */
export function anrede(name) {
  const n = String(name ?? '').trim();
  if (/^Frau\s+\S/.test(n)) return `Sehr geehrte ${n},`;
  if (/^Herr\s+\S/.test(n)) return `Sehr geehrter ${n},`;

  return 'Sehr geehrte Damen und Herren,';
}

/**
 * Vollständiger Entwurfstext an den Sachbearbeiter/Handelsvertreter.
 *
 * Ersetzt inhaltlich den Satz „Die vollständigen Unterlagen … stellen wir Ihnen
 * auf Zuruf zusammen" (angeboteLogik.js:277-278): die Unterlagen liegen jetzt
 * bei bzw. im Portal.
 *
 * @param {object} p
 * @param {object} [p.zeile]        Angebotszeile (Konditionen, Anbieter)
 * @param {{name?:string,email?:string}} [p.kontakt]
 * @param {string} [p.fallNummer]
 * @param {object} [p.vermittler]
 * @param {object} [p.eckdaten]     vorgangsDaten() aus selbstauskunftDaten.js
 * @param {object[]} [p.anhaenge]
 * @param {object[]} [p.nurPortal]
 * @param {{url?:string, gueltigBis?:string}} [p.portal]
 * @returns {string}
 */
export function einreichungsText({
  zeile = {},
  kontakt = null,
  fallNummer = '',
  vermittler = {},
  eckdaten = null,
  anhaenge = [],
  nurPortal = [],
  portal = null
} = {}) {
  const zeilen = [];

  zeilen.push(anrede(kontakt?.name));
  zeilen.push('');
  zeilen.push(
    'anbei erhalten Sie einen Finanzierungsantrag zur Prüfung und Kreditentscheidung. ' +
      'Sämtliche Unterlagen sind dieser Nachricht beigefügt bzw. über den unten stehenden ' +
      'Downloadlink abrufbar.'
  );
  zeilen.push('');

  // ── Eckdaten: nur, was belegt ist. Nichts wird geraten. ────────────────────
  const eck = [];
  if (eckdaten?.at1?.name) {
    eck.push(
      `  Antragsteller: ${[eckdaten.at1.name, eckdaten?.at2?.name].filter(Boolean).join(' und ')}`
    );
  }
  if (fallNummer) eck.push(`  Vorgangsnummer: ${fallNummer}`);
  if (eckdaten?.objekt?.adresse) eck.push(`  Objekt: ${eckdaten.objekt.adresse}`);
  if (eckdaten?.objekt?.kaufpreis) eck.push(`  Kaufpreis: ${eur(eckdaten.objekt.kaufpreis)}`);

  const darlehen = Number(zeile?.darlehensSumme) || Number(eckdaten?.finanz?.darlehensbetrag) || 0;
  if (darlehen) eck.push(`  Darlehenswunsch: ${eur(darlehen)}`);

  if (eckdaten?.finanz?.eigenkapital) {
    eck.push(
      `  Eigenkapital: ${eur(eckdaten.finanz.eigenkapital)}` +
        (eckdaten.finanz.ekQuote ? ` (EK-Quote ${pz(eckdaten.finanz.ekQuote)})` : '')
    );
  }
  if (eckdaten?.objekt?.beleihungsauslauf) {
    eck.push(`  Beleihungsauslauf: ${pz(eckdaten.objekt.beleihungsauslauf)}`);
  }
  if (zeile?.sollZins) {
    eck.push(
      `  Referenzkondition: ${pz(zeile.sollZins)} Sollzins` +
        (zeile?.effektivZins ? ` / ${pz(zeile.effektivZins)} effektiv` : '')
    );
  }
  if (eck.length) {
    zeilen.push('Eckdaten des Vorhabens:');
    zeilen.push(...eck);
    zeilen.push('');
  }

  // ── Anlagenverzeichnis, nach Gruppen ──────────────────────────────────────
  const gruppen = nachGruppen(anhaenge);
  if (gruppen.length) {
    zeilen.push(`Anlagen (${anhaenge.length}):`);
    for (const g of gruppen) {
      zeilen.push(`  ${g.label}:`);
      g.anlagen.forEach((a) => zeilen.push(`    - ${a.label ?? a.name}`));
    }
    zeilen.push('');
  }

  // ── Bank-EasyDocs ─────────────────────────────────────────────────────────
  if (portal?.url) {
    zeilen.push('Vollständige Unterlagen zum Download (Bank-EasyDocs):');
    zeilen.push(`  ${portal.url}`);
    if (nurPortal.length) {
      zeilen.push(
        nurPortal.length === 1
          ? '  Dort liegt zusätzlich eine weitere Unterlage, die für den Mailversand zu ' +
              'umfangreich ist.'
          : `  Dort liegen zusätzlich ${nurPortal.length} weitere Unterlagen, die für den ` +
              'Mailversand zu umfangreich sind.'
      );
    }
    zeilen.push('  Über „Alle Unterlagen herunterladen" erhalten Sie sämtliche Dokumente als ZIP.');
    const bis = datumDe(portal.gueltigBis);
    if (bis) zeilen.push(`  Der Link ist bis zum ${bis} gültig.`);
    zeilen.push('');
  }

  zeilen.push('Für Rückfragen stehen wir Ihnen gern zur Verfügung.');
  zeilen.push('');
  zeilen.push('Mit freundlichen Grüßen');
  zeilen.push(vermittler?.name || 'Martin Petter');
  zeilen.push(vermittler?.firma || 'Kredithaus24');
  if (vermittler?.telefon) zeilen.push(vermittler.telefon);
  if (vermittler?.email) zeilen.push(vermittler.email);

  return zeilen.join('\n');
}

/**
 * Gesamtaufruf: Empfänger, Betreff und Text in EINEM Objekt — gleiche
 * Rückgabeform wie einreichungsMail() (angeboteLogik.js:289), damit die
 * Oberfläche beide Wege gleich behandeln kann.
 */
export function einreichungsEntwurf(p) {
  const zeile = p?.zeile ?? {};

  return {
    an: p?.kontakt?.email ?? '',
    betreff: einreichungsBetreff({
      bank: zeile?.produktAnbieter?.name ?? zeile?.anbieterName ?? '',
      fallNummer: p?.fallNummer ?? '',
      antragsteller: p?.eckdaten?.at1?.name ?? ''
    }),
    text: einreichungsText(p)
  };
}

/** Sektionen des EasyDocs-Moduls durchreichen — spart Doppelimporte. */
export { SEKTIONEN };
