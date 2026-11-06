// ─────────────────────────────────────────────────────────────────────────────
// Kundenbeziehungen — reines Regelwerk (kein Netz, keine Datenbank, kein React).
//
// Auftrag Martin 30.09.2026 (Kundenakte Franc Shtrepi, Abschnitt „Beziehung"):
// „Beziehungen müssen pflegbar sein auch für die juristischen Personen in der
// Beziehungsansicht." Alle Firmenbeziehungen zeigten als Namen nur „—".
//
// Ursachen (Ist-Kartierung 30.09.2026, Backend-Image v1.0.60):
//   • Die Overview-Route lädt für den Beziehungsnamen nur firstName/lastName —
//     Firmen (data.@type BUSINESS, Name in data.company) kommen leer an. Und
//     selbst mit @type nähme sie `profile.data.company`, also den Namen der
//     EIGENEN Akte statt den des Partners.
//   • Die Suite suchte den Live-Namen über `k.id` (Rollen-Id) statt über die
//     Profil-Id, der Abgleich traf nie.
//   • Die Suite bot ~55 Beziehungsarten an, das Backend (Core-Enum
//     RelationshipEnum) speichert nur 22 — alles andere scheiterte beim
//     Speichern an der Schema-Prüfung.
//   • Die Dublettenprüfung des Backends vergleicht ObjectId === String und
//     greift deshalb nie.
//
// Datenmodell des Backends (unverändert, hier nur gelesen):
//   POST /customers/:profilId/add-relation { customer: <ROLLEN-Id des
//   Partners>, relationshipType, value } speichert EINSEITIG an der Akte
//   :profilId → { _id, relatedCustomerId: <PROFIL-Id>, relationshipType, value }.
//   Lesart: „<Partner> ist für <diese Akte>: <Typ>" (Franc → Global Building:
//   ARBEITGEBER; Global Building → Franc: GESCHAEFTSFUEHRER). Ändern kennt das
//   Backend nicht — Typwechsel = neu anlegen + alte löschen (typAendern).
// ─────────────────────────────────────────────────────────────────────────────

import { passtAufAlleTokens, sortiereNachRelevanz } from '../../utils/sucheRelevanz.js';

/**
 * Spiegel des Core-Enums (easyfin-core-src/src/enums/customerEnum.ts,
 * RelationshipEnum; das Schema nimmt `keys(RelationshipEnum)`). NUR diese
 * Schlüssel speichert das Backend — die Assertions prüfen den Spiegel gegen
 * die Core-Quelle, sobald sie lokal liegt.
 */
export const BACKEND_TYPEN = Object.freeze([
  'SISTER',
  'LEBENSPARTNER',
  'FATHER',
  'MOTHER',
  'DAUGHTER',
  'SON',
  'BROTHER',
  'HUSBAND',
  'WIFE',
  'BUSINESS_PARTNER',
  'FRIEND',
  'REFERRED_BY',
  'INHABER',
  'GESCHAEFTSFUEHRER',
  'GESCHAEFTSFUEHRER_GESELLSCHAFTER',
  'GESELLSCHAFTER',
  'PROKURIST',
  'MITARBEITER',
  'ANSPRECHPARTNER',
  'ARBEITGEBER',
  'ARBEITNEHMER',
  'SONSTIGES'
]);

export const PERSON = 'GENERAL';
export const FIRMA = 'BUSINESS';
export const SONSTIGES = 'SONSTIGES';

export const istBackendTyp = (typ) => BACKEND_TYPEN.includes(String(typ ?? ''));

/**
 * Id robust als String (ObjectId, { _id }, { $oid } oder String). Bewusst NICHT
 * über `.id`: am bson-ObjectId ist das der 12-Byte-Puffer, kein Hex-String.
 */
export function idVon(wert) {
  if (wert === null || wert === undefined) return '';
  if (typeof wert === 'object') {
    if (typeof wert.toHexString === 'function') return wert.toHexString();
    if (wert.$oid !== undefined) return idVon(wert.$oid);
    if (wert._id !== undefined && wert._id !== wert) return idVon(wert._id);

    return '';
  }

  return String(wert).trim();
}

/** Aktentyp aus Profil, Listenzeile oder data → 'BUSINESS' | 'GENERAL' | null. */
export function aktenTyp(quelle) {
  const d = quelle?.data ?? quelle?.profileId?.data ?? quelle ?? {};
  const typ = d?.['@type'];
  if (typ === FIRMA) return FIRMA;
  if (typ === PERSON) return PERSON;

  return null;
}

// ── Beziehungsarten je Konstellation ─────────────────────────────────────────
//
// Schlüssel: `<Typ dieser Akte>><Typ des Partners>`. Angeboten wird nur, was
// (1) das Backend speichert und (2) in der Lesart „Partner ist für diese Akte:
// Typ" fachlich passt. Organ-Rollen (Geschäftsführer, Gesellschafter …)
// beschreiben die PERSON aus Sicht der FIRMA — sie werden in der Firmenakte
// erfasst und erscheinen in der Personenakte als Gegenrichtung/Verweis.

const G_FAMILIE = 'COMMON.RELATION_GROUP.FAMILIE';
const G_FIRMA = 'COMMON.RELATION_GROUP.FIRMA_BERUF';
const G_SONSTIGE = 'COMMON.RELATION_GROUP.SONSTIGE';

export const KONSTELLATIONEN = Object.freeze({
  // Person ↔ Person
  'GENERAL>GENERAL': [
    {
      titelKey: G_FAMILIE,
      schluessel: [
        'HUSBAND',
        'WIFE',
        'LEBENSPARTNER',
        'SON',
        'DAUGHTER',
        'FATHER',
        'MOTHER',
        'BROTHER',
        'SISTER'
      ]
    },
    { titelKey: G_FIRMA, schluessel: ['ARBEITGEBER', 'ARBEITNEHMER', 'BUSINESS_PARTNER'] },
    { titelKey: G_SONSTIGE, schluessel: ['FRIEND', 'REFERRED_BY', SONSTIGES] }
  ],
  // Personenakte, Partner ist eine Firma: „Firma ist für die Person …"
  'GENERAL>BUSINESS': [
    { titelKey: G_FIRMA, schluessel: ['ARBEITGEBER', 'BUSINESS_PARTNER'] },
    { titelKey: G_SONSTIGE, schluessel: ['REFERRED_BY', SONSTIGES] }
  ],
  // Firmenakte, Partner ist eine Person: „Person ist für die Firma …"
  'BUSINESS>GENERAL': [
    {
      titelKey: G_FIRMA,
      schluessel: [
        'INHABER',
        'GESCHAEFTSFUEHRER',
        'GESCHAEFTSFUEHRER_GESELLSCHAFTER',
        'GESELLSCHAFTER',
        'PROKURIST',
        'MITARBEITER',
        'ANSPRECHPARTNER',
        'ARBEITNEHMER',
        'BUSINESS_PARTNER'
      ]
    },
    { titelKey: G_SONSTIGE, schluessel: ['REFERRED_BY', SONSTIGES] }
  ],
  // Firma ↔ Firma: z. B. Holding ist GESELLSCHAFTER der Tochter.
  'BUSINESS>BUSINESS': [
    { titelKey: G_FIRMA, schluessel: ['GESELLSCHAFTER', 'BUSINESS_PARTNER'] },
    { titelKey: G_SONSTIGE, schluessel: ['REFERRED_BY', SONSTIGES] }
  ]
});

/**
 * Gruppierte Beziehungsarten für die Konstellation. Ist der Partnertyp (noch)
 * unbekannt, gilt die Vereinigung beider Partner-Konstellationen der Akte —
 * gruppenweise zusammengeführt, ohne Doppelungen.
 */
export function beziehungsGruppen(eigenerTyp, partnerTyp) {
  const eigen = eigenerTyp === FIRMA ? FIRMA : PERSON;
  if (partnerTyp === FIRMA || partnerTyp === PERSON) {
    return KONSTELLATIONEN[`${eigen}>${partnerTyp}`].map((g) => ({
      titelKey: g.titelKey,
      schluessel: [...g.schluessel]
    }));
  }
  const gruppen = [];
  for (const quelle of [
    KONSTELLATIONEN[`${eigen}>${PERSON}`],
    KONSTELLATIONEN[`${eigen}>${FIRMA}`]
  ]) {
    for (const g of quelle) {
      let ziel = gruppen.find((x) => x.titelKey === g.titelKey);
      if (!ziel) {
        ziel = { titelKey: g.titelKey, schluessel: [] };
        gruppen.push(ziel);
      }
      for (const s of g.schluessel) if (!ziel.schluessel.includes(s)) ziel.schluessel.push(s);
    }
  }
  // „Sonstiges" (Freitext) immer ans Ende der letzten Gruppe.
  const letzte = gruppen[gruppen.length - 1];
  if (letzte?.schluessel.includes(SONSTIGES)) {
    letzte.schluessel = [...letzte.schluessel.filter((s) => s !== SONSTIGES), SONSTIGES];
  }

  return gruppen;
}

/** Flache Liste der erlaubten Arten (Reihenfolge der Gruppen). */
export const erlaubteTypen = (eigenerTyp, partnerTyp) =>
  beziehungsGruppen(eigenerTyp, partnerTyp).flatMap((g) => g.schluessel);

/** Darf diese Art für die Konstellation gespeichert werden? */
export const istErlaubt = (typ, eigenerTyp, partnerTyp) =>
  istBackendTyp(typ) && erlaubteTypen(eigenerTyp, partnerTyp).includes(typ);

/**
 * Bearbeiten einer Altbeziehung, deren Art nicht (mehr) zur Konstellation
 * passt (z. B. früher in der Firmenakte angebotenes ARBEITGEBER): die aktuelle
 * Art bleibt als eigene Gruppe wählbar, solange das Backend sie kennt.
 */
export function gruppenMitAktuellem(gruppen, aktuellerTyp) {
  const typ = String(aktuellerTyp ?? '');
  if (!istBackendTyp(typ) || gruppen.some((g) => g.schluessel.includes(typ))) return gruppen;

  return [{ titelKey: 'CUSTOMERS.RELATIONS.AKTUELLE_ART', schluessel: [typ] }, ...gruppen];
}

// ── Beschriftung ─────────────────────────────────────────────────────────────

/** i18next-kompatibel: fehlt die Übersetzung, liefert t den Schlüssel zurück. */
function uebersetze(t, schluessel, werte, rueckfall) {
  if (typeof t === 'function') {
    const text = t(schluessel, werte);
    if (text && text !== schluessel) return String(text);
  }

  return rueckfall;
}

/** Anzeige der Beziehungsart; bei SONSTIGES der Freitext. */
export function typLabel(t, beziehung) {
  const typ = String(beziehung?.relationshipType ?? beziehung?.typ ?? '').trim();
  const wert = String(beziehung?.value ?? beziehung?.wert ?? '').trim();
  if (typ === SONSTIGES && wert) return wert;
  if (!typ) return wert;

  return uebersetze(t, `COMMON.RELATION.${typ}`, undefined, typ);
}

const formNorm = (s) =>
  ` ${String(s ?? '')
    .toLowerCase()
    .replace(/[.,&+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;

/**
 * Firmenname mit Rechtsform — die Rechtsform wird nur angehängt, wenn sie
 * nicht schon im Namen steht („Global Building GmbH" + GmbH bleibt einfach;
 * „Muster GmbH & Co. KG" + „GmbH & Co KG" ebenso). „Sonstiges" ist keine
 * Rechtsform und wird nie angehängt.
 */
export function firmenName(data) {
  const firma = String(data?.company ?? '').trim();
  const form = String(data?.legalForm ?? '').trim();
  if (!firma) return '';
  if (!form || /^sonstiges$/i.test(form)) return firma;

  return formNorm(firma).includes(formNorm(form)) ? firma : `${firma} ${form}`;
}

export const personName = (data) =>
  [data?.firstName, data?.lastName]
    .map((s) => String(s ?? '').trim())
    .filter(Boolean)
    .join(' ');

/** Name eines Profils (bzw. seines data-Objekts) passend zum Aktentyp. */
export function profilName(profil) {
  const d = profil?.data ?? profil ?? {};
  const typ = aktenTyp(d);
  if (typ === FIRMA) return firmenName(d);
  if (typ === PERSON) return personName(d);

  return personName(d) || firmenName(d);
}

/** „Kunde 12345 (Name fehlt)" — nie mehr „—". */
export function nameFehlt(t, kundennummer) {
  const nr = String(kundennummer ?? '').trim();

  return nr
    ? uebersetze(t, 'CUSTOMERS.RELATIONS.NAME_FEHLT', { nr }, `Kunde ${nr} (Name fehlt)`)
    : uebersetze(t, 'CUSTOMERS.RELATIONS.NAME_FEHLT_OHNE_NR', undefined, 'Kunde (Name fehlt)');
}

/**
 * Anzeigename eines Beziehungspartners.
 *
 * Reihenfolge: aufgelöster Partner (Profil-Daten) → Name aus der Kundenliste
 * (Abgleich über die PROFIL-Id, nicht die Rollen-Id) → relatedCustomerName des
 * Backends (nur für Personen verlässlich, s. Kopf) → „Kunde <Nr> (Name fehlt)".
 *
 * Nachnamen-Erbe (Martin 18.08.2026, „beim Kind fehlt der Nachname"): ein
 * einteiliger PERSONEN-Name erbt den Nachnamen der geöffneten Personenakte.
 * Für Firmen nie („Siemens Shtrepi").
 */
export function partnerAnzeige(
  t,
  { partner = null, listenName = '', backendName = '', eigeneData = {} } = {}
) {
  const typ = partner?.typ ?? null;
  const eigeneFirma = String(eigeneData?.company ?? '').trim();
  const backend = String(backendName ?? '').trim();
  const backendVerlaesslich =
    Boolean(backend) && typ !== FIRMA && !(eigeneFirma && backend === eigeneFirma);

  let name = String(partner?.name ?? '').trim();
  let quelle = name ? 'partner' : '';
  if (!name && String(listenName ?? '').trim()) {
    name = String(listenName).trim();
    quelle = 'liste';
  }
  if (!name && backendVerlaesslich) {
    name = backend;
    quelle = 'backend';
  }

  const hauptNachname =
    aktenTyp(eigeneData) === FIRMA ? '' : String(eigeneData?.lastName ?? '').trim();
  const istPerson = typ === PERSON || (typ === null && quelle === 'backend');
  if (name && istPerson && hauptNachname && !name.includes(' ')) {
    name = `${name} ${hauptNachname}`;
  }

  if (!name) {
    return { text: nameFehlt(t, partner?.kundennummer), fehlt: true, typ };
  }

  return { text: name, fehlt: false, typ };
}

// ── Partner-Tabelle (Profil-Id → Partnerdaten) ──────────────────────────────

/** Eine Beziehung normalisiert (Ids als String). */
export const normBeziehung = (b) => ({
  _id: idVon(b?._id),
  relatedCustomerId: idVon(b?.relatedCustomerId),
  relationshipType: String(b?.relationshipType ?? ''),
  value: b?.value ?? undefined
});

/** Beziehungen eines Profils normalisiert; unvollständige (ohne Partner/Art) fallen weg. */
export function normBeziehungen(liste) {
  return (Array.isArray(liste) ? liste : [])
    .map(normBeziehung)
    .filter((b) => b.relatedCustomerId && b.relationshipType);
}

function partnerAusProfil(profil, { rolleId = '', kundennummer } = {}) {
  const d = profil?.data ?? {};
  const typ = aktenTyp(d);

  return {
    profilId: idVon(profil?._id),
    rolleId: idVon(rolleId) || idVon(profil?.userRoleId),
    typ,
    name: profilName(d),
    rechtsform: typ === FIRMA ? String(d?.legalForm ?? '').trim() : '',
    kundennummer: String(kundennummer ?? profil?.profileId ?? '').trim() || null,
    email: String(profil?.email ?? '').trim(),
    beziehungen: normBeziehungen(d?.relationships)
  };
}

/** Eintrag aus GET /customers/:id/relatedCustomers ({ _id: Rollen-Id, profileId: { _id, email, data } }). */
export const partnerAusRelated = (eintrag) =>
  partnerAusProfil(eintrag?.profileId ?? {}, { rolleId: eintrag?._id, kundennummer: null });

/** Antwort `data.profile` aus GET /customers/overview/:id. */
export const partnerAusOverview = (profil) => partnerAusProfil(profil ?? {});

/**
 * Serverseite der Suite-Route /api/kunden/beziehungen-partner: Rohprofil aus
 * user_profile → Partnereintrag. Von den Beziehungen des Partners werden NUR
 * die mitgegeben, die auf die angefragte Akte zeigen (keine fremden
 * Beziehungen nach außen).
 */
export function partnerAusRohprofil(profil, { rolleId = '', fuerProfilId = '' } = {}) {
  const p = partnerAusProfil(profil ?? {}, { rolleId });
  const ziel = idVon(fuerProfilId);

  return {
    profilId: p.profilId,
    rolleId: p.rolleId,
    typ: p.typ,
    name: p.name,
    rechtsform: p.rechtsform,
    kundennummer: p.kundennummer,
    beziehungen: p.beziehungen.filter((b) => b.relatedCustomerId === ziel)
  };
}

/** Eintrag der Suite-Route /api/kunden/beziehungen-partner (schon normalisiert). */
export function partnerAusRoute(p) {
  return {
    profilId: idVon(p?.profilId),
    rolleId: idVon(p?.rolleId),
    typ: p?.typ === FIRMA || p?.typ === PERSON ? p.typ : null,
    name: String(p?.name ?? '').trim(),
    rechtsform: String(p?.rechtsform ?? '').trim(),
    kundennummer: String(p?.kundennummer ?? '').trim() || null,
    email: '',
    beziehungen: normBeziehungen(p?.beziehungen)
  };
}

/** Zwei Datensätze desselben Partners zusammenführen (nicht-leere Werte gewinnen). */
export function partnerVereinen(a, b) {
  if (!a) return b ?? null;
  if (!b) return a;
  const beziehungen = [...(a.beziehungen ?? [])];
  for (const x of b.beziehungen ?? []) {
    if (
      !beziehungen.some(
        (y) =>
          (x._id && y._id === x._id) ||
          (y.relatedCustomerId === x.relatedCustomerId &&
            y.relationshipType === x.relationshipType &&
            String(y.value ?? '') === String(x.value ?? ''))
      )
    ) {
      beziehungen.push(x);
    }
  }

  return {
    profilId: a.profilId || b.profilId,
    rolleId: a.rolleId || b.rolleId,
    typ: a.typ ?? b.typ ?? null,
    name: a.name || b.name,
    rechtsform: a.rechtsform || b.rechtsform,
    kundennummer: a.kundennummer || b.kundennummer || null,
    email: a.email || b.email || '',
    beziehungen
  };
}

/** Liste von Partnerdatensätzen → Tabelle { [profilId]: partner } (mehrere Rollen je Profil werden vereint). */
export function partnerTabelle(...listen) {
  const tabelle = {};
  for (const liste of listen) {
    for (const p of Array.isArray(liste) ? liste : []) {
      if (!p?.profilId) continue;
      tabelle[p.profilId] = partnerVereinen(tabelle[p.profilId], p);
    }
  }

  return tabelle;
}

/**
 * Welche Partner muss die Akte einzeln (GET /customers/overview/:id)
 * nachladen? NUR die ohne Namen. Eine fehlende Kundennummer allein löst
 * nichts aus: relatedCustomers liefert nie eine (Backend lädt nur
 * 'data email _id'), und ohne Suite-Route wäre sonst JEDER Partner ein
 * eigener Overview-Aufruf (N+1, Review 30.09.2026). Die Zeile steht dann
 * ohne Nr. da.
 */
export function partnerOhneNamen(beziehungen, tabelle, eigeneProfilId, max = 10) {
  const eigene = idVon(eigeneProfilId);

  return [
    ...new Set(
      (Array.isArray(beziehungen) ? beziehungen : [])
        .map((b) => idVon(b?.relatedCustomerId))
        .filter(Boolean)
    )
  ]
    .filter((id) => id !== eigene && !String(tabelle?.[id]?.name ?? '').trim())
    .slice(0, Math.max(0, max));
}

// ── Ansicht: ausgehende Beziehungen + Verweise aus anderen Akten ─────────────

/**
 * Baut die Zeilen der Beziehungsansicht.
 *
 *   ausgehend  – an DIESER Akte gespeichert (bearbeit-/löschbar); je Zeile die
 *                Gegenrichtung(en), falls der Partner zurückzeigt.
 *   eingehend  – nur beim Partner gespeichert (zeigt auf diese Akte, diese
 *                Akte aber nicht auf ihn): lesend, „erfasst bei <Name>".
 */
export function beziehungsAnsicht({
  t,
  eigeneProfilId,
  eigeneData = {},
  beziehungen = [],
  partner = {},
  kundenListe = []
}) {
  const ich = idVon(eigeneProfilId);
  const listeNachProfil = new Map(
    (Array.isArray(kundenListe) ? kundenListe : []).map((k) => [idVon(k?.profileId), k])
  );
  // Auch unvollständige Altzeilen (ohne Partner-Id) bleiben sichtbar, damit sie
  // gelöscht werden können — nur Zeilen ohne eigene Relation-Id fallen weg.
  const eigene = (Array.isArray(beziehungen) ? beziehungen : [])
    .map((b) => ({
      ...normBeziehung(b),
      relatedCustomerName: String(b?.relatedCustomerName ?? '')
    }))
    .filter((b) => b._id);
  const ausgehendeIds = new Set(eigene.map((b) => b.relatedCustomerId).filter(Boolean));

  const zurueck = (p) => (p?.beziehungen ?? []).filter((b) => b.relatedCustomerId === ich);

  const ausgehend = eigene.map((b) => {
    const p = partner[b.relatedCustomerId] ?? null;
    const liste = listeNachProfil.get(b.relatedCustomerId);
    const anzeige = partnerAnzeige(t, {
      partner: p,
      listenName: liste?.name,
      backendName: b.relatedCustomerName,
      eigeneData
    });

    return {
      relationId: b._id,
      partnerProfilId: b.relatedCustomerId,
      relationshipType: b.relationshipType,
      value: b.value,
      label: typLabel(t, b),
      name: anzeige.text,
      nameFehlt: anzeige.fehlt,
      partnerTyp: p?.typ ?? null,
      kundennummer: p?.kundennummer ?? null,
      rolleId: p?.rolleId || idVon(liste?.id) || '',
      gegenrichtung: zurueck(p).map((g) => ({ ...g, label: typLabel(t, g) }))
    };
  });

  const eingehend = [];
  for (const p of Object.values(partner)) {
    if (!p?.profilId || p.profilId === ich || ausgehendeIds.has(p.profilId)) continue;
    const verweise = zurueck(p);
    if (!verweise.length) continue;
    const liste = listeNachProfil.get(p.profilId);
    const anzeige = partnerAnzeige(t, { partner: p, listenName: liste?.name, eigeneData });
    for (const v of verweise) {
      eingehend.push({
        relationId: v._id,
        partnerProfilId: p.profilId,
        relationshipType: v.relationshipType,
        value: v.value,
        label: typLabel(t, v),
        name: anzeige.text,
        nameFehlt: anzeige.fehlt,
        partnerTyp: p.typ ?? null,
        kundennummer: p.kundennummer ?? null,
        rolleId: p.rolleId || idVon(liste?.id) || ''
      });
    }
  }
  eingehend.sort((a, b) => a.name.localeCompare(b.name, 'de'));

  return { ausgehend, eingehend };
}

// ── Dublettenschutz ──────────────────────────────────────────────────────────

const wertNorm = (w) =>
  String(w ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

/**
 * Clientseitige Dublettenprüfung (die des Backends greift nie, s. Kopf).
 *
 *   FEHLT        – kein Partner gewählt
 *   SELBST       – Partner ist die eigene Akte
 *   DUBLETTE     – gleicher Partner + gleiche Art (bei SONSTIGES: gleicher Freitext)
 *   ANDERER_TYP  – zum Partner besteht schon eine andere Art → nur mit Rückfrage
 *   OK
 *
 * `ausser`: Relation, die gerade bearbeitet wird (zählt nicht mit).
 */
export function pruefeDublette(
  beziehungen,
  { eigeneProfilId, partnerProfilId, typ, wert, ausser } = {}
) {
  const pid = idVon(partnerProfilId);
  if (!pid) return { status: 'FEHLT', vorhandene: [] };
  if (eigeneProfilId && pid === idVon(eigeneProfilId)) return { status: 'SELBST', vorhandene: [] };
  const ohne = idVon(ausser);
  const zumPartner = normBeziehungen(beziehungen).filter(
    (b) => b.relatedCustomerId === pid && (!ohne || b._id !== ohne)
  );
  const gleich = zumPartner.find(
    (b) => b.relationshipType === typ && (typ !== SONSTIGES || wertNorm(b.value) === wertNorm(wert))
  );
  if (gleich) return { status: 'DUBLETTE', vorhanden: gleich, vorhandene: zumPartner };
  if (zumPartner.length) return { status: 'ANDERER_TYP', vorhandene: zumPartner };

  return { status: 'OK', vorhandene: [] };
}

/**
 * Vollständige Eingabeprüfung vor dem Speichern → { ok, fehler?, frage? }.
 * fehler/frage sind Übersetzungsschlüssel (CUSTOMERS.RELATIONS.*).
 */
export function pruefeEingabe({
  eigeneProfilId,
  eigenerTyp,
  partner,
  typ,
  wert,
  beziehungen,
  ausser,
  aktuellerTyp
}) {
  if (!partner?.profilId) return { ok: false, fehler: 'FEHLER_PARTNER' };
  if (!typ) return { ok: false, fehler: 'FEHLER_TYP_FEHLT' };
  const erlaubt =
    istErlaubt(typ, eigenerTyp, partner.typ ?? null) ||
    (aktuellerTyp && typ === aktuellerTyp && istBackendTyp(typ));
  if (!erlaubt) return { ok: false, fehler: 'FEHLER_TYP_UNGUELTIG' };
  if (typ === SONSTIGES && !String(wert ?? '').trim())
    return { ok: false, fehler: 'FEHLER_FREITEXT' };
  const d = pruefeDublette(beziehungen, {
    eigeneProfilId,
    partnerProfilId: partner.profilId,
    typ,
    wert,
    ausser
  });
  if (d.status === 'SELBST') return { ok: false, fehler: 'FEHLER_SELBST' };
  if (d.status === 'DUBLETTE') return { ok: false, fehler: 'FEHLER_DUBLETTE', dublette: d };
  if (d.status === 'ANDERER_TYP') return { ok: true, frage: 'FRAGE_ANDERER_TYP', dublette: d };

  return { ok: true };
}

// ── Auswahlliste im Beziehungsdialog ─────────────────────────────────────────

/**
 * Kundenauswahl aus drei Quellen, je Profil zusammengeführt:
 *   alle     – GET /customers/all ({ id: Rollen-Id, profileId, name, email });
 *              lässt Kunden OHNE E-Mail weg und kennt den Typ nicht.
 *   firmen   – POST /customers/list mit filters.type=BUSINESS (auch ohne
 *              E-Mail, mit Rechtsform + Kundennummer).
 *   treffer  – POST /customers/list mit q (Namens-/Nummernsuche, beide Typen).
 * `firmenVollstaendig`: die Firmenliste kam vollständig an → ein Eintrag aus
 * `alle`, der dort fehlt, ist eine Person.
 */
export function kundenOptionen({
  alle = [],
  firmen = [],
  treffer = [],
  firmenVollstaendig = false,
  eigeneProfilId,
  beziehungen = [],
  t
} = {}) {
  const ich = idVon(eigeneProfilId);
  const karte = new Map();
  const nimm = (o) => {
    if (!o.profilId || o.profilId === ich) return;
    const alt = karte.get(o.profilId);
    karte.set(
      o.profilId,
      alt
        ? {
            ...alt,
            rolleId: alt.rolleId || o.rolleId,
            typ: alt.typ ?? o.typ ?? null,
            // Getypte Quellen (Firmenliste, Suche) kommen zuerst und tragen
            // den vollständigen Namen inkl. Rechtsform.
            name: alt.name || o.name,
            rechtsform: alt.rechtsform || o.rechtsform,
            kundennummer: alt.kundennummer || o.kundennummer,
            email: alt.email || o.email,
            beziehungen: alt.beziehungen?.length ? alt.beziehungen : o.beziehungen
          }
        : o
    );
  };
  const ausZeile = (z) => {
    const d = z?.profileId?.data ?? {};
    const typ = aktenTyp(d);

    return {
      profilId: idVon(z?.userProfileId),
      rolleId: idVon(z?._id),
      typ,
      name: profilName(d),
      rechtsform: typ === FIRMA ? String(d?.legalForm ?? '').trim() : '',
      kundennummer: String(z?.customerId ?? '').trim() || null,
      email: String(z?.email ?? '').trim(),
      beziehungen: normBeziehungen(d?.relationships)
    };
  };
  for (const z of Array.isArray(firmen) ? firmen : []) nimm(ausZeile(z));
  for (const z of Array.isArray(treffer) ? treffer : []) nimm(ausZeile(z));
  for (const k of Array.isArray(alle) ? alle : []) {
    const profilId = idVon(k?.profileId);
    nimm({
      profilId,
      rolleId: idVon(k?.id ?? k?._id),
      typ: firmenVollstaendig && !karte.has(profilId) ? PERSON : null,
      name: String(k?.name ?? '').trim(),
      rechtsform: '',
      kundennummer: null,
      email: String(k?.email ?? '').trim(),
      beziehungen: []
    });
  }

  const eigene = normBeziehungen(beziehungen);

  return [...karte.values()]
    .map((o) => {
      const verknuepft = eigene.filter((b) => b.relatedCustomerId === o.profilId);

      return {
        ...o,
        name: o.name || nameFehlt(t, o.kundennummer),
        verknuepft: verknuepft.map((b) => typLabel(t, b))
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

/** Suchfelder einer Option: Name, Rechtsform, Kundennummer, E-Mail. */
export const optionSuchfelder = (o) => [
  o?.name,
  o?.rechtsform,
  [o?.name, o?.rechtsform].filter(Boolean).join(' '),
  String(o?.kundennummer ?? ''),
  o?.email
];

/** Lokaler Filter der Auswahl (Mehrwort, Umlaute, Relevanz) — findet Firmen per Firmenname. */
export function filtereOptionen(optionen, eingabe, max = 50) {
  const q = String(eingabe ?? '').trim();
  if (!q) return optionen.slice(0, max);
  const treffer = optionen.filter((o) => passtAufAlleTokens(optionSuchfelder(o), q));

  return sortiereNachRelevanz(treffer, optionSuchfelder, q).slice(0, max);
}

// ── Backend-Fehler und Typwechsel ────────────────────────────────────────────

/**
 * Fehler einer API-Antwort. Die Wrapper in services/api liefern bei Fehlern
 * entweder `err.response` ({ status, data: { error } }) oder den axios-Fehler
 * selbst ({ response: { … } }).
 */
export function apiFehler(res) {
  const e = res?.data?.error ?? res?.response?.data?.error ?? res?.error ?? null;
  const code = String(e?.code ?? e?.errorCode ?? '').trim();
  const status = Number(res?.status ?? res?.response?.status ?? 0) || null;
  const roh = String(
    e?.message ?? (typeof res?.message === 'string' ? res.message : '') ?? ''
  ).trim();
  let schluessel = '';
  if (code === 'RELATIONSHIP_EXISTS') schluessel = 'GRUND_EXISTIERT';
  else if (code === 'RELATED_CUSTOMER_NOT_FOUND') schluessel = 'GRUND_PARTNER_FEHLT';
  else if (code === 'MISSING_PARAMS') schluessel = 'GRUND_UNVOLLSTAENDIG';
  else if (/not a valid enum value/i.test(roh)) schluessel = 'GRUND_ART_UNBEKANNT';

  return { code, status, text: roh || (status ? `HTTP ${status}` : ''), schluessel };
}

/** Lesbarer deutscher Fehlergrund. */
export function fehlerGrund(t, res) {
  const f = apiFehler(res);
  if (f.schluessel) {
    return uebersetze(t, `CUSTOMERS.RELATIONS.${f.schluessel}`, undefined, f.text || f.schluessel);
  }

  return (
    f.text || uebersetze(t, 'CUSTOMERS.RELATIONS.GRUND_UNBEKANNT', undefined, 'unbekannter Fehler')
  );
}

/**
 * Beziehungsart ändern — das Backend hat keine Änderungs-Route, deshalb:
 *   1. neue Beziehung anlegen; scheitert das, bleibt alles unverändert.
 *   2. alte löschen; scheitert das, ist die neue da und die alte auch →
 *      Ergebnis `DOPPELT` (Oberfläche lädt neu und weist darauf hin).
 * Greift eine (künftig reparierte) Backend-Dublettenprüfung beim Anlegen
 * (RELATIONSHIP_EXISTS, gleicher Partner), wird umgekehrt vorgegangen: alt
 * löschen, neu anlegen, bei Fehlschlag die alte wiederherstellen.
 *
 * anlegen(typ, wert) / entfernen(relationId) → API-Antwort ({ success }).
 * Ergebnis: { status: 'OK' | 'UNVERAENDERT' | 'DOPPELT' | 'FEHLER' | 'WIEDERHERGESTELLT' | 'VERLOREN', antwort? }
 */
export async function typAendern({ anlegen, entfernen, alt, neu }) {
  const gleich =
    alt?.relationshipType === neu?.relationshipType &&
    (neu?.relationshipType !== SONSTIGES || wertNorm(alt?.value) === wertNorm(neu?.value));
  if (gleich) return { status: 'UNVERAENDERT' };

  const wertFuer = (b) =>
    b?.relationshipType === SONSTIGES ? String(b?.value ?? '').trim() : undefined;
  const erst = await anlegen(neu.relationshipType, wertFuer(neu));
  if (erst?.success) {
    const weg = await entfernen(alt._id);
    if (weg?.success) return { status: 'OK' };

    return { status: 'DOPPELT', antwort: weg };
  }
  if (apiFehler(erst).code !== 'RELATIONSHIP_EXISTS') return { status: 'FEHLER', antwort: erst };

  const weg = await entfernen(alt._id);
  if (!weg?.success) return { status: 'FEHLER', antwort: weg };
  const zweit = await anlegen(neu.relationshipType, wertFuer(neu));
  if (zweit?.success) return { status: 'OK' };
  const zurueck = await anlegen(alt.relationshipType, wertFuer(alt));

  return { status: zurueck?.success ? 'WIEDERHERGESTELLT' : 'VERLOREN', antwort: zweit };
}
