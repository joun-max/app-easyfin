// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Kundenstamm: Mandantenfilter + Stammdaten-Patch (reine Logik).
//
// Kein Mongo, kein Netz, kein React — importiert von datenzugriff.server.js
// (Server) und NeuVorgangModal.jsx (Browser); scripts/easybizOrgZugriffAssertions.mjs
// lädt die Datei mit nacktem `node`.
//
// F1 (Analyse 30.09.2026, easybiz-plan.json → plattformFix): Kunden, die über
// POST /api/vertraege entstanden sind, liegen in der ZWEIT-Org des Nutzers
// (Org des blaudirekt-Bestands — z. B. Global Building, DE Energiehaus).
// listeKunden/antragstellerAusKunde filterten nur auf die primäre Org → 404
// bei antragsteller-aus-kunde. Kunden werden deshalb über ALLE eigenen Orgs
// der geprüften Sitzung gelesen (Muster /api/vertraege/bruecke.js); die Liste
// kommt AUSSCHLIESSLICH aus der Sitzung, nie aus Query oder Body. Vorgänge
// entstehen in der Org des Kunden (ohne Kunden: primäre Org).
//
// Review 30.09.2026 — zwei Grenzen zusätzlich zur Org:
//  • BESITZER: Untervermittler (MAKLER/TIPGIVER) ankern in der Org des
//    Obervermittlers (kontoAnker.server.js). Die Trennung „eigener Bestand vs.
//    Agenturbestand" leistet deshalb nicht die Org, sondern ownerUserId plus
//    das Recht `kunden.agentur` (rechteRegeln.siehtAgenturBestand). Ohne das
//    Recht sieht/ändert/übernimmt die Sitzung nur Kunden mit
//    ownerUserId = eigener Nutzer — außer in Orgs, in denen sie selbst
//    Org-Admin (firma_admin) ist. kundenZugriffFilter baut genau das.
//  • ORG DES VORGANGS: ein Kunde wird nur in einen Vorgang DERSELBEN Org
//    übernommen (pruefeUebernahmeOrg). Seit Martins Entscheidung 30.09.2026
//    entsteht der Vorgang deshalb in der Org des Kunden (waehleVorgangOrg,
//    vorgangZugriffFilter unten); ein leerer eigener Vorgang zieht dorthin um
//    (darfVorgangUmziehen). Eine Kopie über Orgs gibt es weiterhin nicht.
//
// F2: PATCH kunden/<id> ergänzt Geschäftskunden-Stammdaten über eine
// Positivliste (Felder aus server/modelle/Kunde.js) und schreibt NUR bisher
// leere Felder — außer ?ueberschreiben=1, dann jedes übergebene Feld der
// Positivliste. Leere Eingaben werden nie geschrieben (auch nicht beim
// Überschreiben): ein leerer Wert trägt keine Information und löschte sonst
// gepflegte Daten.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Alle eigenen Organisationen der Sitzung (primär zuerst). Fail-closed: ohne
 * Org eine leere Liste — `$in: []` trifft nichts.
 */
export function eigeneOrgOids(sitz) {
  if (Array.isArray(sitz?.orgOids) && sitz.orgOids.length) return [...sitz.orgOids];

  return sitz?.orgOid ? [sitz.orgOid] : [];
}

/** Org-Grenze des Kundenstamms (Kunde.orgId) — Basis von kundenZugriffFilter. */
export function kundenOrgFilter(sitz) {
  return { orgId: { $in: eigeneOrgOids(sitz) } };
}

/** Mitgliedsrollen (roles.key), die in IHRER Org den ganzen Kundenstamm sehen. */
export const ORG_ADMIN_ROLLEN = ['firma_admin', 'masteradmin'];

/**
 * Eigene Orgs, in denen die Sitzung den GESAMTEN Kundenstamm sieht.
 *
 *  • Recht `kunden.agentur` (Rollenstandard Inhaber/GL/Mitarbeiter, entziehbar)
 *    → alle eigenen Orgs der Sitzung.
 *  • sonst nur Orgs, in denen die eigene Mitgliedsrolle ein Org-Admin ist.
 *    Eine Mitarbeiter-Mitgliedschaft genügt bewusst NICHT — sonst hebelte sie
 *    einen gepflegten Entzug von `kunden.agentur` aus.
 * Nie mehr als eigeneOrgOids(sitz); Reihenfolge wie dort.
 *
 * @param {object} sitz
 * @param {{agenturRecht?:boolean, mitgliedschaften?:Array<{orgId:any, rolle:string}>}} [p]
 */
export function agenturOrgOids(sitz, { agenturRecht = false, mitgliedschaften = [] } = {}) {
  const eigene = eigeneOrgOids(sitz);
  if (agenturRecht === true) return eigene;

  const adminOrgs = new Set(
    (Array.isArray(mitgliedschaften) ? mitgliedschaften : [])
      .filter((m) => ORG_ADMIN_ROLLEN.includes(String(m?.rolle ?? '')))
      .map((m) => String(m?.orgId ?? ''))
  );

  return eigene.filter((o) => adminOrgs.has(String(o)));
}

/**
 * Mongo-Filter für JEDEN Zugriff auf den Kundenstamm (Liste, Übernahme,
 * PATCH): Agentur-Orgs vollständig, übrige eigene Orgs nur mit
 * ownerUserId = Sitzungsnutzer. Fail-closed ohne Org bzw. ohne Nutzer.
 *
 * @param {object} sitz
 * @param {{agenturOrgOids?:any[]}} [sicht]  Ergebnis von kundenSicht() (Server)
 */
export function kundenZugriffFilter(sitz, sicht = {}) {
  const eigene = eigeneOrgOids(sitz);
  const agentur = new Set((sicht?.agenturOrgOids ?? []).map(String));
  const volle = eigene.filter((o) => agentur.has(String(o)));
  const nurEigene = eigene.filter((o) => !agentur.has(String(o)));

  if (!nurEigene.length) return kundenOrgFilter(sitz);

  const oder = [];
  if (volle.length) oder.push({ orgId: { $in: volle } });
  if (sitz?.userOid) oder.push({ orgId: { $in: nurEigene }, ownerUserId: sitz.userOid });
  if (!oder.length) return { orgId: { $in: [] } };

  return oder.length === 1 ? oder[0] : { $or: oder };
}

// ── Vorgänge in der Organisation des Kunden (Martin 30.09.2026) ─────────────
//
// Entscheidung Martin: „EasyBiz-Vorgänge werden in der ORGANISATION DES
// KUNDEN geführt (nicht in der primären Org des Nutzers), keine Kopie über
// Orgs." Vorgänge dürfen deshalb in JEDER eigenen Org der Sitzung liegen.
// Sichtbarkeit GENAU wie beim Kundenstamm (kundenZugriffFilter) — auch in der
// primären Org (Review 30.09.2026): Untervermittler (MAKLER/TIPGIVER) ankern
// OHNE Mitgliedschaft in der Org des Obervermittlers, das ist ihre primäre
// Org. Dort ganz nur mit `kunden.agentur` bzw. als Org-Admin, sonst nur eigene
// Vorgänge (ownerUserId = Sitzungsnutzer). Alte Vorgänge ohne ownerUserId
// sehen damit nur Agentur und Admin. Regel 18.08.2026: „untervermittler
// broker haben aber keinen zugriff auf die Bestandskunden des
// Obervermittlers". Die Org-Liste kommt ausschließlich aus der Sitzung.

/**
 * Mongo-Filter für JEDEN Zugriff auf Vorgänge (Case.organizationId/ownerUserId).
 * Fail-closed: ohne Org `$in: []`.
 *
 * @param {object} sitz
 * @param {{agenturOrgOids?:any[]}} [sicht]  Ergebnis von kundenSicht() (Server)
 */
export function vorgangZugriffFilter(sitz, sicht = {}) {
  const eigene = eigeneOrgOids(sitz);
  if (!eigene.length) return { organizationId: { $in: [] } };

  const agentur = new Set((sicht?.agenturOrgOids ?? []).map(String));
  const voll = eigene.filter((o) => agentur.has(String(o)));
  const nurEigene = eigene.filter((o) => !agentur.has(String(o)));

  const oder = [];
  if (voll.length) oder.push({ organizationId: { $in: voll } });
  if (nurEigene.length && sitz?.userOid) {
    oder.push({ organizationId: { $in: nurEigene }, ownerUserId: sitz.userOid });
  }
  if (!oder.length) return { organizationId: { $in: [] } };

  return oder.length === 1 ? oder[0] : { $or: oder };
}

/**
 * Org, in der ein Vorgang für diesen Kunden entsteht: die Org des Kunden,
 * sofern sie eine eigene Org der Sitzung ist (sonst null → nicht anlegen).
 * Ohne Kunden die primäre Org (Anlage ohne Kundenbezug wie bisher).
 */
export function waehleVorgangOrg(sitz, kunde) {
  if (!kunde) return sitz?.orgOid ?? eigeneOrgOids(sitz)[0] ?? null;
  const ziel = String(kunde?.orgId ?? '');
  if (!ziel) return null;

  return eigeneOrgOids(sitz).find((o) => String(o) === ziel) ?? null;
}

/** Hat der Arbeitsstand-Topf Inhalt (mehr als den Speicherzeitpunkt)? */
function hatInhalt(topf) {
  if (!topf || typeof topf !== 'object') return false;

  return Object.keys(topf).some((k) => k !== 'gespeichertAm');
}

/**
 * Darf ein Vorgang in die Org des Kunden UMZIEHEN statt 409? Nur ein leerer,
 * eigener Vorgang: kein Antragsteller, kein EasyBiz-/EasyMod-Arbeitsstand,
 * ownerUserId = Sitzungsnutzer. Dann gibt es nichts, was über Orgs kopiert
 * würde — der Vorgang wechselt nur den Ort (Vorserie-Schritte GB/DE „C → A").
 */
export function darfVorgangUmziehen(vorgang, { antragstellerAnzahl = 0, sitz } = {}) {
  if (!vorgang || Number(antragstellerAnzahl) > 0) return false;
  if (!sitz?.userOid || String(vorgang.ownerUserId ?? '') !== String(sitz.userOid)) return false;
  const ws = vorgang.workflowState ?? {};

  return !hatInhalt(ws.easybiz) && !hatInhalt(ws.easymod);
}

/** Meldung, wenn ein Kunde aus einer anderen Org in einen Vorgang soll. */
export const FEHLER_ANDERE_ORG =
  'Der Kunde liegt in einer anderen Organisation als der Vorgang. Vorgang in der ' +
  'Organisation des Kunden anlegen — eine Kopie über Organisationsgrenzen gibt es nicht.';

/**
 * Darf der Kunde in einen Vorgang der Org `vorgangOrgOid` übernommen werden?
 * → null (ja) oder { status: 409, error } (Kunde liegt in einer anderen Org).
 */
export function pruefeUebernahmeOrg(kunde, vorgangOrgOid) {
  const kundeOrg = String(kunde?.orgId ?? '');
  if (kundeOrg && kundeOrg === String(vorgangOrgOid ?? '')) return null;

  return { status: 409, error: FEHLER_ANDERE_ORG };
}

/** Textfelder, die PATCH kunden/<id> setzen darf (Kunde.js, Geschäftskunde). */
export const KUNDE_PATCH_TEXTFELDER = [
  'anrede',
  'nachname',
  'firmenname',
  'rechtsform',
  'hrNummer',
  'gruendungsdatum',
  'steuernummer',
  'ustId',
  'webseite',
  'branche',
  'notizen'
];

/** Vollständige Positivliste (Reihenfolge = Antwortreihenfolge). */
export const KUNDE_PATCH_FELDER = [
  ...KUNDE_PATCH_TEXTFELDER,
  'mitarbeiterAnzahl',
  'adressen',
  'kontakte'
];

const ADRESS_FELDER = ['art', 'adresszusatz', 'strasse', 'nr', 'plz', 'ort', 'land'];
const KONTAKT_TYPEN = ['email', 'mobil', 'telefon', 'fax', 'website'];

const text = (w) => (typeof w === 'string' || typeof w === 'number' ? String(w).trim() : '');

/**
 * Mitarbeiterzahl für Kunde.mitarbeiterAnzahl (Schema: Number).
 * Nimmt Zahlen, Ziffern-Texte („12", „1.200") und die Stufen der Anlagemaske
 * (konstanten.MITARBEITER_STUFEN: „1–5", „6–10", …, „100+") — dort zählt die
 * UNTERGRENZE (belegte Mindestgröße, „100+" → 100). Alles andere → undefined
 * (Feld bleibt leer statt einer Mongoose-Validierung, die die Anlage kippt).
 */
export function mitarbeiterZahl(roh) {
  if (typeof roh === 'number')
    return Number.isFinite(roh) && roh >= 0 ? Math.round(roh) : undefined;
  const t = text(roh);
  if (!t) return undefined;
  const treffer = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:\s*(?:[–—-]\s*\d+|\+))?$/.exec(t);
  if (!treffer) return undefined;
  const n = Number(treffer[1].replace(/\./g, ''));

  return Number.isFinite(n) ? n : undefined;
}

/** Adressliste auf die Schemafelder zuschneiden; Einträge ohne Inhalt fallen weg. */
function adressenAus(roh) {
  if (!Array.isArray(roh)) return undefined;
  const liste = roh
    .filter((a) => a && typeof a === 'object' && !Array.isArray(a))
    .map((a) => Object.fromEntries(ADRESS_FELDER.map((k) => [k, text(a[k])]).filter(([, v]) => v)))
    .filter((a) => ['strasse', 'nr', 'plz', 'ort', 'adresszusatz'].some((k) => a[k]));

  return liste;
}

/** Kontaktliste auf die Schemafelder zuschneiden; ungültige Einträge fallen weg. */
function kontakteAus(roh) {
  if (!Array.isArray(roh)) return undefined;

  return roh
    .filter((k) => k && typeof k === 'object' && KONTAKT_TYPEN.includes(k.typ) && text(k.wert))
    .map((k) => ({
      typ: k.typ,
      wert: text(k.wert),
      ...(text(k.label) ? { label: text(k.label) } : {}),
      ...(typeof k.favorit === 'boolean' ? { favorit: k.favorit } : {})
    }));
}

/** Eingabewert eines Feldes normalisieren; undefined = unbrauchbar. */
function normalisiere(feld, roh) {
  if (feld === 'mitarbeiterAnzahl') return mitarbeiterZahl(roh);
  if (feld === 'adressen') return adressenAus(roh);
  if (feld === 'kontakte') return kontakteAus(roh);
  if (typeof roh === 'string' || typeof roh === 'number') return text(roh);

  return undefined;
}

/** Ist der Wert „leer" (Text leer, Liste leer, Zahl fehlt)? */
export function istLeer(wert) {
  if (wert === undefined || wert === null) return true;
  if (typeof wert === 'string') return wert.trim() === '';
  if (Array.isArray(wert)) return wert.length === 0;
  if (typeof wert === 'number') return !Number.isFinite(wert);

  return false;
}

/**
 * Patch für PATCH kunden/<id> planen.
 *
 * @param {object} bestand   aktueller Kunde (lean)
 * @param {object} eingabe   Request-Body
 * @param {{ueberschreiben?: boolean}} [optionen]
 * @returns {{
 *   set: object,              // $set-Nutzlast (nur Positivliste)
 *   geschrieben: string[],    // Felder in set
 *   uebersprungen: string[],  // Feld belegt (ohne ueberschreiben) oder Eingabe leer
 *   abgelehnt: string[],      // nicht in der Positivliste bzw. Wert unbrauchbar
 *   erkannt: number           // Anzahl Felder der Positivliste in der Eingabe
 * }}
 */
export function planeKundenPatch(bestand, eingabe, { ueberschreiben = false } = {}) {
  const koerper = eingabe && typeof eingabe === 'object' && !Array.isArray(eingabe) ? eingabe : {};
  const set = {};
  const uebersprungen = [];
  const abgelehnt = Object.keys(koerper).filter((k) => !KUNDE_PATCH_FELDER.includes(k));
  let erkannt = 0;

  for (const feld of KUNDE_PATCH_FELDER) {
    if (!Object.prototype.hasOwnProperty.call(koerper, feld)) continue;
    erkannt += 1;
    const wert = normalisiere(feld, koerper[feld]);
    if (wert === undefined) {
      // Eingabe vorhanden, aber nicht verwertbar (z. B. Objekt statt Text).
      if (!istLeer(koerper[feld])) abgelehnt.push(feld);
      else uebersprungen.push(feld);
      continue;
    }
    if (istLeer(wert)) {
      uebersprungen.push(feld);
      continue;
    }
    if (!ueberschreiben && !istLeer(bestand?.[feld])) {
      uebersprungen.push(feld);
      continue;
    }
    set[feld] = wert;
  }

  return { set, geschrieben: Object.keys(set), uebersprungen, abgelehnt, erkannt };
}

/** Query-Schalter ?ueberschreiben=1|true. */
export function ueberschreibenGewuenscht(query) {
  const roh = Array.isArray(query?.ueberschreiben)
    ? query.ueberschreiben[0]
    : query?.ueberschreiben;

  return roh === '1' || roh === 'true';
}
