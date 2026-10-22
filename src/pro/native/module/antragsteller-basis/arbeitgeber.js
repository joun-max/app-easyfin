// ─────────────────────────────────────────────────────────────────────────────
// Arbeitgeber eines Antragstellers — reine Logik (kein React, kein Netz).
//
// Martin 30.09.2026 (Go): In der Pro-Akte fehlten Arbeitgeber, „Arbeitgeber in
// Deutschland" und „beschäftigt seit". Dazu ein Abgleich: zuerst der EIGENE
// Bestand (EasyBiz-Geschäftskunden des Mandanten + easyRegister-Firmendatenbank
// OHNE Live-Abruf), openregister.de nur auf ausdrücklichen Klick (kostenpflichtig).
//
// Dauerregel Martin 30.09.2026: Jede Firma eines Kunden — ausdrücklich auch die
// Arbeitgeber-GmbH — gehört in EasyBiz. Die Entscheidung „verknüpfen / anlegen
// / mehrdeutig" fällt hier (planeArbeitgeberEasyBiz), ausgeführt wird sie in
// src/pages/api/pro/antragsteller-basis/arbeitgeber-easybiz.js.
//
// PFADE (Klassik-kompatibel, Applicant1.jsx:1228/1254):
//   <basis>.financialData.occupation.employmentType.employer.name
//   <basis>.financialData.occupation.employmentType.employer.inGermany
//   <basis>.financialData.occupation.employmentType.employedSince   (geschrieben)
//   <basis>.financialData.occupation.employmentType.employmentSince (Klassik, nur gelesen)
//   <proBasis>.arbeitgeberRegister — Registersatz + EasyBiz-Referenz, Gegenstück
//     zu Antragsteller.arbeitgeberRegister (src/server/modelle/Antragsteller.js)
//
// Mit Endung importiert: die Assertions laufen als Node-ESM ohne Bundler.
// ─────────────────────────────────────────────────────────────────────────────
import { namensSchluessel } from '../../../../moduleNativ/easybiz/fynbizImport.js';
import { hrSchluessel } from '../../../../server/easybiz/firmenwertStand.js';

export const ARBEITGEBER_PFADE = {
  name: 'financialData.occupation.employmentType.employer.name',
  inDeutschland: 'financialData.occupation.employmentType.employer.inGermany',
  seit: 'financialData.occupation.employmentType.employedSince',
  // Klassik (Applicant1.jsx) schreibt „employmentSince" — nur LESEN.
  seitKlassik: 'financialData.occupation.employmentType.employmentSince'
};

/** Teilpfad unter proAnalyse.antragsteller.at<n> (analog `selbstaendig.*`). */
export const REGISTER_TEILPFAD = 'arbeitgeberRegister';

/** Herkunftsstufen, die ein deutsches Handelsregister bedeuten. */
const REGISTER_STUFEN = ['easyregister-cache', 's3-artefakt', 'easyregister', 'openregister.de'];

/** Legacy-Anker eines aus dem Register angelegten EasyBiz-Kunden (Kunde.legacyId). */
export const legacyArbeitgeber = (companyId) =>
  companyId ? `easyregister:${String(companyId)}` : '';

const text = (w) => String(w ?? '').trim();

function lies(objekt, pfad) {
  return String(pfad)
    .split('.')
    .reduce((akt, teil) => (akt == null ? undefined : akt[teil]), objekt);
}

/**
 * „beschäftigt seit" tolerant lesen: Pro schreibt employedSince, Klassik
 * employmentSince, Altbestände teils occupation.employedSince (Bankformulare).
 * → { wert: 'JJJJ-MM-TT' | '', ausKlassik: boolean }
 */
export function beschaeftigtSeitLesen(daten, basis) {
  const p = (rest) => `${basis}.${rest}`;
  const pro = text(lies(daten, p(ARBEITGEBER_PFADE.seit))).slice(0, 10);
  if (pro) return { wert: pro, ausKlassik: false };
  const klassik = text(
    lies(daten, p(ARBEITGEBER_PFADE.seitKlassik)) ??
      lies(daten, p('financialData.occupation.employedSince'))
  ).slice(0, 10);

  return { wert: klassik, ausKlassik: Boolean(klassik) };
}

// ── Quelle der Registersuche ────────────────────────────────────────────────

/**
 * `quelle`-Parameter der Route /api/pro/antragsteller-basis/openregister.
 *   fehlt/leer      → 'gestuft'      (Altverhalten: Mongo → S3 → openregister.de;
 *                                     FirmenBlock + Selbstständigen-Abgleich)
 *   'openregister'  → 'openregister' (Live-Abfrage, nur auf ausdrücklichen Klick)
 *   alles andere    → 'eigene'       (kein Kostenpfad — auch bei Tippfehlern)
 */
export function routeQuelle(roh) {
  const w = text(Array.isArray(roh) ? roh[0] : roh).toLowerCase();
  if (!w) return 'gestuft';

  return w === 'openregister' ? 'openregister' : 'eigene';
}

/** Query der Suche — ohne `quelle` BYTE-GLEICH zum Altaufruf der Dienste. */
export function sucheParameter(name, limit = 8, quelle) {
  const basis = `suche=${encodeURIComponent(name)}&limit=${limit}`;

  return quelle ? `${basis}&quelle=${encodeURIComponent(quelle)}` : basis;
}

/** Query des Detailabrufs — ohne `quelle` BYTE-GLEICH zum Altaufruf. */
export function detailParameter(companyId, optionen = {}) {
  const zusatz = optionen.beteiligungen ? '&beteiligungen=1' : '';
  const quelle = optionen.quelle ? `&quelle=${encodeURIComponent(optionen.quelle)}` : '';

  return `id=${encodeURIComponent(companyId)}${zusatz}${quelle}`;
}

// ── Treffer ─────────────────────────────────────────────────────────────────

/** EasyBiz-Geschäftskunde (Kunde, lean) → Trefferform der Registersuche. */
export function easybizKundeAlsTreffer(k) {
  const adresse = (k?.adressen ?? []).find((a) => a?.ort || a?.plz) ?? {};
  const legacy = text(k?.legacyId);

  return {
    herkunft: 'easybiz',
    kundeId: text(k?._id),
    customerId: text(k?.customerId),
    name: text(k?.firmenname || k?.nachname),
    hrNummer: text(k?.hrNummer) || null,
    rechtsform: text(k?.rechtsform) || null,
    ort: text(adresse.ort) || null,
    companyId: legacy.startsWith('easyregister:') ? legacy.slice('easyregister:'.length) : null
  };
}

/** Gleiche Firma? HR-Schlüssel (falls beidseitig vorhanden) UND Namensschlüssel. */
export function gleicheFirma(a, b) {
  const nA = namensSchluessel(a?.name ?? a?.firmenname ?? a?.nachname);
  const nB = namensSchluessel(b?.name ?? b?.firmenname ?? b?.nachname);
  if (!nA || nA !== nB) return false;
  const hA = hrSchluessel(a?.hrNummer);
  const hB = hrSchluessel(b?.hrNummer);

  return !(hA && hB && hA !== hB);
}

/**
 * Antwort der Route (quelle=eigene) → EINE Trefferliste: EasyBiz-Kunden zuerst,
 * danach Registertreffer. Ein Registertreffer, der schon EasyBiz-Kunde ist,
 * erscheint nicht doppelt — er reichert den EasyBiz-Treffer um companyId an.
 */
export function trefferZusammenfuehren(antwort) {
  const register = (Array.isArray(antwort?.treffer) ? antwort.treffer : []).map((t) => ({
    ...t,
    herkunft: 'register',
    registerQuelle: t?.registerQuelle || antwort?.quelle || 'easyregister'
  }));
  const easybiz = (Array.isArray(antwort?.easybiz) ? antwort.easybiz : []).map((e) => ({
    ...e,
    herkunft: 'easybiz'
  }));

  const rest = [];
  for (const r of register) {
    const kunde = easybiz.find(
      (e) => (e.companyId && r.companyId && e.companyId === r.companyId) || gleicheFirma(e, r)
    );
    if (!kunde) {
      rest.push(r);
      continue;
    }
    kunde.companyId = kunde.companyId || r.companyId || null;
    kunde.hrNummer = kunde.hrNummer || r.hrNummer || null;
    kunde.rechtsform = kunde.rechtsform || r.rechtsform || null;
    kunde.registerQuelle = r.registerQuelle;
  }

  return [...easybiz, ...rest];
}

/**
 * Liegt der Arbeitgeber eindeutig in Deutschland? Jeder Registertreffer stammt
 * aus dem deutschen Handelsregister (easyRegister/openregister.de) → true.
 * EasyBiz-Kunden nur mit deutscher Registernummer bzw. Register-Anker.
 * Sonst undefined (nicht ableitbar — der Vermittler entscheidet).
 */
export function inDeutschlandAusTreffer(t) {
  if (!t) return undefined;
  if (t.herkunft === 'register' || REGISTER_STUFEN.includes(t.registerQuelle)) return true;
  if (t.companyId) return true;
  if (/^(HR\s*[AB]|GNR|PR|VR)\s*[:.]?\s*\d/i.test(text(t.hrNummer))) return true;

  return undefined;
}

/**
 * Registersatz für proAnalyse…arbeitgeberRegister. Nur belegte Felder; die
 * EasyBiz-Referenz kommt aus dem Sicherstellen-Schritt (oder direkt aus dem
 * EasyBiz-Treffer).
 */
export function registersatzAusTreffer(t, { easybiz = null, jetzt = new Date() } = {}) {
  const satz = {
    name: text(t?.name),
    companyId: t?.companyId || undefined,
    hrNummer: text(t?.hrNummer) || undefined,
    rechtsform: text(t?.rechtsform) || undefined,
    ort: text(t?.ort) || undefined,
    aktiv: typeof t?.aktiv === 'boolean' ? t.aktiv : undefined,
    quelle: t?.herkunft === 'easybiz' && !t?.registerQuelle ? 'easybiz' : t?.registerQuelle,
    inDeutschland: inDeutschlandAusTreffer(t),
    uebernommenAm: new Date(jetzt).toISOString()
  };
  const ref =
    easybiz ??
    (t?.herkunft === 'easybiz' && t?.kundeId
      ? { status: 'verknuepft', kundeId: t.kundeId, customerId: t.customerId || undefined }
      : null);
  if (ref) satz.easybiz = Object.fromEntries(Object.entries(ref).filter(([, v]) => v != null));

  return Object.fromEntries(Object.entries(satz).filter(([, v]) => v !== undefined && v !== ''));
}

/**
 * Schreibliste der Übernahme: [[pfad, wert], …]. „beschäftigt seit" bleibt
 * unberührt (kein Registerwert).
 */
export function arbeitgeberUebernahme(t, { basis, proPfad, easybiz = null, jetzt } = {}) {
  const schreiben = [[`${basis}.${ARBEITGEBER_PFADE.name}`, text(t?.name)]];
  const inDe = inDeutschlandAusTreffer(t);
  if (inDe !== undefined) schreiben.push([`${basis}.${ARBEITGEBER_PFADE.inDeutschland}`, inDe]);
  schreiben.push([
    `${proPfad}.${REGISTER_TEILPFAD}`,
    registersatzAusTreffer(t, { easybiz, jetzt })
  ]);

  return schreiben;
}

/**
 * Manuelle Namensänderung: passt der Name nicht mehr zum verknüpften Satz,
 * wird die Verknüpfung gelöst (undefined) — sonst bliebe ein falscher
 * Registersatz am Antragsteller stehen.
 */
export function registersatzNachNamensAenderung(satz, neuerName) {
  if (!satz) return satz;
  const alt = namensSchluessel(satz.name);
  const neu = namensSchluessel(neuerName);

  return alt && alt === neu ? satz : undefined;
}

/** Antwort des Sicherstellen-Schritts → EasyBiz-Referenz für den Registersatz. */
export function easybizReferenzAus(antwort, fehler = null) {
  if (fehler) return { status: 'fehler', hinweis: text(fehler?.message || fehler).slice(0, 200) };
  const status = text(antwort?.status);
  if (status === 'mehrdeutig') {
    return { status: 'mehrdeutig', hinweis: text(antwort?.error) || undefined };
  }
  if (!antwort?.kundeId) return { status: 'fehler', hinweis: 'keine Kunden-ID erhalten' };

  return {
    status: status === 'angelegt' ? 'angelegt' : 'verknuepft',
    kundeId: text(antwort.kundeId),
    customerId: text(antwort.customerId) || undefined
  };
}

// ── EasyBiz-Sicherstellung (serverseitig ausgeführt) ────────────────────────

/**
 * Was tun mit dem Arbeitgeber in EasyBiz?
 *   1. Kunde mit legacyId easyregister:<companyId> → verknüpfen
 *   2. genau EIN gleicher Geschäftskunde (gleicheFirma) → verknüpfen
 *   3. mehrere → mehrdeutig (nichts anlegen)
 *   4. keiner → anlegen
 *
 * @param {Array} kandidaten Geschäftskunden (lean) aus der Sicht der Sitzung
 * @param {object} t Treffer { name, companyId, hrNummer, … }
 */
export function planeArbeitgeberEasyBiz(kandidaten, t) {
  const liste = Array.isArray(kandidaten) ? kandidaten : [];
  const legacy = legacyArbeitgeber(t?.companyId);
  const perAnker = legacy ? liste.find((k) => text(k?.legacyId) === legacy) : null;
  if (perAnker) return { aktion: 'verknuepfen', kunde: perAnker };

  const gleiche = liste.filter((k) => gleicheFirma(k, t));
  if (gleiche.length === 1) return { aktion: 'verknuepfen', kunde: gleiche[0] };
  if (gleiche.length > 1) return { aktion: 'mehrdeutig', kandidaten: gleiche };

  return { aktion: 'anlegen' };
}

/** Neuer EasyBiz-Geschäftskunde aus dem Arbeitgeber-Treffer (legeKundenAn-Body). */
export function kundeAusArbeitgeber(t) {
  const name = text(t?.name);

  return {
    kundentyp: 'geschaeftskunde',
    anrede: 'Firma',
    nachname: name,
    firmenname: name,
    rechtsform: text(t?.rechtsform),
    hrNummer: text(t?.hrNummer),
    adressen: [],
    notizen: 'Arbeitgeber eines Antragstellers (Pro-Akte, Arbeitgeber-Abgleich)',
    ...(t?.companyId ? { legacyId: legacyArbeitgeber(t.companyId) } : {})
  };
}
