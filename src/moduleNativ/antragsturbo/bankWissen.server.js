// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Bank-Annahmeprofil laden und Vermittleraussagen schreiben (S7).
//
// Martin 25.09.2026: „Wissensdatenbank vollständig auf die Strategiekataloge
// anwenden … alle Annahmekriterien verstehen, hinterlegen und im Strategiekatalog
// auf die Fälle anwenden". Entscheidung (docs/specs/S7-strategie-bankwissen.md):
// kein Endpunkt je Bank, sondern EIN Profil als Daten + EIN Matcher
// (strategieBankMatch.js). Diese Datei ist die Datenseite davon:
//
//   ep2     Status + Banktext je EP2-Kriterium aus BibiBeobachtung, drei
//           Quellen mit fester Rangfolge je Kriterium (`quelleDetail`):
//             'manuell'        quelle 'manuell', fallReferenz 'strategie:<caseId>'
//                              — Vermittleraussage aus dem Strategie-Bankmatch.
//                              Wer die Bank am Telefon hatte, weiß es besser.
//             'annahmeprofil'  quelle 'manuell', fallReferenz 'annahmeprofil:…'
//                              — geprüfte Extraktion aus Bankdokumenten (Seed
//                              scripts/bibi/annahmeprofilSeed.ts, Zitat belegt).
//             'ep2'            quelle 'ep2', fallReferenz 'finkri' — Europace-
//                              Plattformpflege (Stand 05–07/2026).
//           Innerhalb einer Quelle gewinnt der jüngste Stand. Beobachtungen mit
//           parameter „Parameter: …" sind Regelparameter, keine Kriterien.
//   regeln  BankRegel regelKlasse 'annahme' (Schwellen/Ausschlüsse) — nur
//           eigener Mandant + globale Regeln, wie bankKontext.server.js.
//   qp      Qualitypool-/MYQ-Kriterienmatrix (BibiKriterium) — Freitext je Slug;
//           die Collection kann leer sein, dann bleibt qp {}.
//
// Mandantenschnitt: Bibi-Wissen ist firmenweit (organizationId null, siehe Kopf
// von src/server/bibiWissen.js). Gelesen wird „firmenweit ODER eigener Mandant"
// (dieselbe Sicht wie /api/bibi/kriterien) — Beobachtungen oder Banken, die ein
// FREMDER Mandant angelegt hat, beeinflussen die Bewertung nie.
//
// NIE ÜBERSCHREIBEN: schreibeBankAussage legt immer ein NEUES Dokument an. Der
// Verlauf (wer hat wann was über die Bank gesagt) bleibt so vollständig.
//
// NUR aus API-Routen bzw. *.server.js importieren (zieht mongoose).
// ─────────────────────────────────────────────────────────────────────────────
import { Types } from 'mongoose';

import { verbinde } from '@/server/suiteDb';
import BankRegelModell from '@/server/modelle/BankRegel';
import { BibiBeobachtungModell } from '@/server/modelle/BibiBeobachtung';
import BibiBankModell from '@/server/modelle/BibiBank';
import BibiKriteriumModell from '@/server/modelle/BibiKriterium';

import vokabular from '../../../docs/wissen/strategie-bank-vokabular.json';

import { normalisiereAnbieter } from './anbieterNorm';

/** Status, die ein Vermittler zu einem Kriterium melden darf. INFORMATION ist
 *  keine Aussage über Machbarkeit — dafür gibt es den Text der Bank. */
export const AUSSAGE_STATUS = ['MACHBAR', 'NICHT_MACHBAR', 'VORBEHALTLICH'];

/** fallReferenz-Präfix der Vermittleraussagen aus dem Strategie-Bankmatch. */
export const AUSSAGE_REFERENZ_PRAEFIX = 'strategie:';

/** fallReferenz-Präfix der geprüften Annahmeprofil-Extraktion (Seed). */
export const ANNAHMEPROFIL_REFERENZ_PRAEFIX = 'annahmeprofil:';

/** Status einer Annahmeprofil-Beobachtung — dort ist INFORMATION erlaubt (Banktext). */
const PROFIL_STATUS = ['MACHBAR', 'NICHT_MACHBAR', 'VORBEHALTLICH', 'INFORMATION'];

/** Rangfolge je Kriterium: höherer Rang sticht niedrigeren (siehe Kopf). */
const QUELLEN_RANG = { manuell: 3, annahmeprofil: 2, ep2: 1 };

/** Welche Wissensquelle eine Beobachtung ist — '' = gehört nicht ins Profil. */
function quelleDetailVon(beob) {
  const referenz = String(beob?.fallReferenz ?? '');
  if (beob?.quelle === 'ep2' && referenz === 'finkri') return 'ep2';
  if (beob?.quelle !== 'manuell') return '';
  if (referenz.startsWith(AUSSAGE_REFERENZ_PRAEFIX)) return 'manuell';
  if (referenz.startsWith(ANNAHMEPROFIL_REFERENZ_PRAEFIX)) return 'annahmeprofil';

  return '';
}

/** Deckel für den Aussagetext — eine Bankaussage, kein Protokoll. */
const MAX_AUSSAGE_ZEICHEN = 2000;

const BEREICH_PRO_KRITERIUM = new Map(
  (vokabular?.ep2Kriterien ?? []).map((k) => [String(k.name), String(k.bereich ?? '')])
);

/** Steht der Name wörtlich im EP2-Vokabular (69 Kriterien)? */
export function istEp2Kriterium(name) {
  return BEREICH_PRO_KRITERIUM.has(String(name ?? ''));
}

const REGEL_TYPEN = new Set((vokabular?.regelTypen ?? []).map(String));
const QP_SLUGS = new Set((vokabular?.qpKriterien ?? []).map((k) => String(k.slug)));

/**
 * Darf ein Vermittler dazu eine Aussage festhalten? EP2-Kriterium, Regeltyp
 * oder Qualitypool-Slug — alles, was im Strategiekatalog als Voraussetzung
 * vorkommt. Der Matcher liest Aussagen zu Regeltypen/Slugs unter demselben
 * Schlüssel (strategieBankMatch.js#ausdrueckliche).
 */
export function istVokabularKriterium(name) {
  const s = String(name ?? '');

  return istEp2Kriterium(s) || REGEL_TYPEN.has(s) || QP_SLUGS.has(s);
}

/** EP2-Bereich (Antragsteller | Immobilie | Prozesse | Vorhaben) eines Kriteriums. */
export function bereichVonKriterium(name) {
  return BEREICH_PRO_KRITERIUM.get(String(name ?? '')) ?? '';
}

function istId(wert) {
  const s = String(wert ?? '');

  return /^[0-9a-fA-F]{24}$/.test(s) && Types.ObjectId.isValid(s);
}

/** Sicht „firmenweit ODER eigener Mandant" (Spiegel von bankZugriff.server#mandantenSicht). */
function mandantenSicht(orgId) {
  return {
    $or: [
      { organizationId: { $exists: false } },
      { organizationId: null },
      ...(orgId ? [{ organizationId: orgId }] : [])
    ]
  };
}

// ── Text-Normalisierung ─────────────────────────────────────────────────────

const ENTITAETEN = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  auml: 'ä',
  ouml: 'ö',
  uuml: 'ü',
  Auml: 'Ä',
  Ouml: 'Ö',
  Uuml: 'Ü',
  szlig: 'ß',
  euro: '€',
  sect: '§',
  ndash: '–',
  mdash: '—',
  bdquo: '„',
  ldquo: '“',
  rdquo: '”',
  sbquo: '‚',
  lsquo: '‘',
  rsquo: '’',
  hellip: '…',
  bull: '•',
  deg: '°',
  shy: ''
};

/**
 * EP2-Hinweistexte kommen teils noch als HTML (Europace-Editor). Tags raus,
 * Entitäten in EINEM Durchgang dekodieren — sonst würde aus „&amp;lt;" ein „<".
 */
export function htmlZuText(html) {
  return String(html ?? '')
    .replace(/<\s*br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (treffer, name) => {
      if (name[0] === '#') {
        const code =
          name[1] === 'x' || name[1] === 'X'
            ? parseInt(name.slice(2), 16)
            : parseInt(name.slice(1), 10);

        return Number.isFinite(code) && code > 0 && code < 0x110000
          ? String.fromCodePoint(code)
          : treffer;
      }

      return Object.prototype.hasOwnProperty.call(ENTITAETEN, name) ? ENTITAETEN[name] : treffer;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

/** Stand als YYYY-MM-DD — EP2 liefert ISO-Zeitstempel, Altbestand teils „TT.MM.JJJJ". */
export function standIso(wert, rueckfall) {
  const s = String(wert ?? '').trim();
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const de = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (de) return `${de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}`;
  for (const kandidat of [s, rueckfall]) {
    if (!kandidat) continue;
    const d = new Date(kandidat);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }

  return '';
}

/** Treffer a jünger als b? Stand, dann Anlagezeitpunkt, dann _id (monoton steigend). */
function juenger(a, b) {
  if (!b) return true;
  if (a.eintrag.stand !== b.eintrag.stand) return a.eintrag.stand > b.eintrag.stand;
  if (a.zeit !== b.zeit) return a.zeit > b.zeit;

  return a.eintrag.beobachtungId > b.eintrag.beobachtungId;
}

function eintragAus(beob) {
  return {
    status: String(beob.wert ?? '')
      .trim()
      .toUpperCase(),
    text: htmlZuText(beob.hinweisText),
    stand: standIso(beob.datumIso, beob.createdAt),
    beobachtungId: String(beob._id),
    bereich: String(beob.bereich ?? '') || bereichVonKriterium(beob.parameter)
  };
}

/** Umfang eines Profils — für Anzeige („wie viel wissen wir über diese Bank"). */
export function profilStand(profil) {
  return {
    ep2Kriterien: Object.keys(profil?.ep2 ?? {}).length,
    regeln: (profil?.regeln ?? []).length,
    qp: Object.keys(profil?.qp ?? {}).length,
    stand: String(profil?.stand ?? '')
  };
}

/** Trägt das Profil überhaupt Bankwissen (sonst ist jede Bewertung „unbekannt")? */
export function profilHatWissen(profil) {
  const s = profilStand(profil);

  return s.ep2Kriterien + s.regeln + s.qp > 0;
}

// ── Laden ───────────────────────────────────────────────────────────────────

/**
 * Annahmeprofile je Bank.
 *
 * @param {Array<string|object>} bankIds  BibiBank-Ids (String oder ObjectId)
 * @param {string} orgId                  Mandant (mandantOderAntwort)
 * @returns {Promise<Record<string, {bankId:string, bankName:string, kategorie:string,
 *   ep2:Record<string,{status:string,text:string,stand:string,beobachtungId:string,bereich:string,
 *     quelleDetail:'manuell'|'annahmeprofil'|'ep2',ep2Status?:string,ep2Stand?:string}>,
 *   regeln:Array, qp:Record<string,string>, stand:string}>>}
 *   Nur Banken, die es gibt und die der Mandant sehen darf.
 */
export async function ladeBankWissen(bankIds, orgId) {
  const roh = Array.isArray(bankIds) ? bankIds : [bankIds];
  const ids = [...new Set(roh.map((id) => String(id ?? '').trim()).filter(istId))];
  if (!ids.length) return {};

  await verbinde();
  const oids = ids.map((id) => new Types.ObjectId(id));
  const sicht = mandantenSicht(orgId);

  const [banken, beobachtungen, regeln, qpDocs] = await Promise.all([
    BibiBankModell.find({ _id: { $in: oids }, ...sicht })
      .select('name kategorie')
      .lean(),
    BibiBeobachtungModell.find({
      bankId: { $in: oids },
      $and: [
        sicht,
        {
          $or: [
            { quelle: 'ep2', fallReferenz: 'finkri' },
            {
              quelle: 'manuell',
              fallReferenz: { $regex: `^${AUSSAGE_REFERENZ_PRAEFIX}` },
              wert: { $in: AUSSAGE_STATUS }
            },
            {
              quelle: 'manuell',
              fallReferenz: { $regex: `^${ANNAHMEPROFIL_REFERENZ_PRAEFIX}` },
              wert: { $in: PROFIL_STATUS }
            }
          ]
        }
      ]
    })
      .select('bankId quelle fallReferenz parameter bereich wert hinweisText datumIso createdAt')
      .lean(),
    // Muster ladeRegelnProBank (bankKontext.server.js): eigener Mandant +
    // globale Regeln, deterministisch sortiert (stabile Belegreihenfolge).
    BankRegelModell.find({
      aktiv: true,
      regelKlasse: 'annahme',
      bankId: { $in: oids },
      // Ohne orgId NUR globale Regeln — `{ organizationId: undefined }` würde
      // sonst zu einem leeren Filter und fremde Mandantenregeln einschließen.
      $or: orgId
        ? [{ organizationId: orgId }, { organizationId: null }]
        : [{ organizationId: null }]
    })
      .sort({ prioritaet: 1, kriterium: 1, feldPfad: 1, _id: 1 })
      .lean(),
    // QP-Matrix ist firmenweit und hängt an genau einer bankId (siehe
    // bibi/analysen/bankZugriff.server.js) — kein zusätzlicher orgId-Filter.
    BibiKriteriumModell.find({ bankId: { $in: oids }, quelle: 'qualitypool' })
      .select('bankId lineOfBusiness kriterien stand')
      .lean()
  ]);

  const profile = {};
  for (const b of banken) {
    const bankId = String(b._id);
    profile[bankId] = {
      bankId,
      bankName: String(b.name ?? ''),
      kategorie: String(b.kategorie ?? ''),
      ep2: {},
      regeln: [],
      qp: {},
      stand: ''
    };
  }

  // Je Bank × Kriterium × Quelle den jüngsten Stand, danach die Rangfolge
  // manuell > annahmeprofil > ep2 (Kopf).
  const besteJeQuelle = { manuell: new Map(), annahmeprofil: new Map(), ep2: new Map() };
  for (const beob of beobachtungen) {
    const bankId = String(beob.bankId);
    const kriterium = String(beob.parameter ?? '').trim();
    const quelleDetail = quelleDetailVon(beob);
    if (!profile[bankId] || !kriterium || !quelleDetail) continue;
    // Regelparameter der Extraktion („Parameter: max_beleihungsauslauf …")
    // sind keine EP2-Kriterien.
    if (kriterium.startsWith('Parameter: ')) continue;
    const eintrag = eintragAus(beob);
    if (!eintrag.status) continue;
    const ziel = besteJeQuelle[quelleDetail];
    const schluessel = `${bankId}|${kriterium}`;
    const treffer = {
      bankId,
      kriterium,
      eintrag: { ...eintrag, quelleDetail },
      zeit: new Date(beob.createdAt ?? 0).getTime() || 0
    };
    if (juenger(treffer, ziel.get(schluessel))) ziel.set(schluessel, treffer);
  }

  for (const quelleDetail of Object.keys(QUELLEN_RANG).sort(
    (a, b) => QUELLEN_RANG[a] - QUELLEN_RANG[b]
  )) {
    // Aufsteigend nach Rang schreiben — der höhere Rang überschreibt.
    for (const [schluessel, { bankId, kriterium, eintrag }] of besteJeQuelle[quelleDetail]) {
      // Der Europace-Status bleibt als ep2Status sichtbar, wenn eine
      // höherrangige Quelle ihn übersteuert — der Widerspruch ist Information.
      const ep2 = quelleDetail !== 'ep2' ? besteJeQuelle.ep2.get(schluessel)?.eintrag : undefined;
      profile[bankId].ep2[kriterium] = {
        ...eintrag,
        ...(ep2 ? { ep2Status: ep2.status, ep2Stand: ep2.stand } : {})
      };
    }
  }

  for (const r of regeln) {
    const p = profile[String(r.bankId)];
    if (p) p.regeln.push(r);
  }

  // Baufinanzierungs-Set bevorzugen; andere Line-of-Business nur als Rückfall.
  const qpDocProBank = new Map();
  for (const d of qpDocs) {
    const k = String(d.bankId);
    const alt = qpDocProBank.get(k);
    if (
      !alt ||
      (alt.lineOfBusiness !== 'baufinanzierung' && d.lineOfBusiness === 'baufinanzierung')
    ) {
      qpDocProBank.set(k, d);
    }
  }
  for (const [bankId, d] of qpDocProBank) {
    const p = profile[bankId];
    if (!p) continue;
    for (const k of Array.isArray(d.kriterien) ? d.kriterien : []) {
      const slug = String(k?.slug ?? '').trim();
      const wert = String(k?.wert ?? '').trim();
      if (slug && wert) p.qp[slug] = wert;
    }
  }

  for (const p of Object.values(profile)) {
    p.stand = Object.values(p.ep2).reduce((max, e) => (e.stand > max ? e.stand : max), '');
  }

  return profile;
}

/**
 * Bibi-Bank nach Name — erst normalisierter Treffer (anbieterNorm), dann
 * Teilstring. Gemeinsame Auflösung für Arena und Strategie-Bankmatch.
 */
export async function bankNachName(name) {
  const gesucht = String(name ?? '').trim();
  if (!gesucht) return null;
  await verbinde();
  const banken = await BibiBankModell.find({ status: 'aktiv' }).select('name kategorie').lean();
  const norm = normalisiereAnbieter(gesucht);
  const exakt = banken.find((b) => normalisiereAnbieter(b.name) === norm);
  if (exakt) return exakt;
  const teil = gesucht.toLowerCase();

  return banken.find((b) => String(b.name).toLowerCase().includes(teil)) ?? null;
}

/** Annahmeprofil einer Bank, per Name aufgelöst — null, wenn unbekannt/nicht sichtbar. */
export async function ladeBankWissenNachName(name, orgId) {
  const bank = await bankNachName(name);
  if (!bank?._id) return null;
  const profile = await ladeBankWissen([bank._id], orgId);

  return profile[String(bank._id)] ?? null;
}

// ── Schreiben ───────────────────────────────────────────────────────────────

/**
 * Eingaben einer Vermittleraussage prüfen.
 *
 * @returns {string} Fehlertext oder '' (gültig)
 */
export function pruefeBankAussage({ bankId, kriterium, status } = {}) {
  if (!istId(bankId)) return 'Ungültige Bank-ID.';
  if (!istVokabularKriterium(kriterium)) {
    return `Kriterium „${String(kriterium ?? '')}" steht nicht im Vokabular (EP2-Kriterium, Regeltyp oder Qualitypool-Slug).`;
  }
  if (!AUSSAGE_STATUS.includes(String(status ?? ''))) {
    return `Status muss einer von ${AUSSAGE_STATUS.join(', ')} sein.`;
  }

  return '';
}

/**
 * Vermittleraussage zu einem EP2-Kriterium einer Bank festhalten.
 *
 * Immer ein NEUES BibiBeobachtung-Dokument (quelle 'manuell', fallReferenz
 * 'strategie:<caseId>'), nie ein Update. Bewusst OHNE organizationId: das
 * Wissen über eine Bank gilt firmenweit (Kopf von src/server/bibiWissen.js).
 */
export async function schreibeBankAussage({ bankId, kriterium, status, text, caseId, mandant }) {
  const fehler = pruefeBankAussage({ bankId, kriterium, status });
  if (fehler) throw new Error(fehler);

  const jetzt = new Date();
  const hinweisText = String(text ?? '')
    // Steuerzeichen raus, Umbrüche bleiben.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ')
    .trim()
    .slice(0, MAX_AUSSAGE_ZEICHEN);
  const email = String(mandant?.email ?? mandant?.benutzerEmail ?? '').trim();

  await verbinde();
  const doc = await BibiBeobachtungModell.create({
    bankId: new Types.ObjectId(String(bankId)),
    quelle: 'manuell',
    fallReferenz: `${AUSSAGE_REFERENZ_PRAEFIX}${String(caseId ?? '').trim()}`,
    parameter: String(kriterium),
    bereich: bereichVonKriterium(kriterium),
    wert: String(status),
    // Wie der finkri-Seed: erfuellt nur bei eindeutigem Status.
    ...(status === 'MACHBAR' ? { erfuellt: true } : {}),
    ...(status === 'NICHT_MACHBAR' ? { erfuellt: false } : {}),
    hinweisText,
    datumIso: jetzt.toISOString().slice(0, 10),
    notiz: `Vermittleraussage ${email} ${jetzt.toISOString()}`
  });

  return {
    beobachtungId: String(doc._id),
    bankId: String(bankId),
    kriterium: String(kriterium),
    status: String(status),
    text: hinweisText,
    stand: jetzt.toISOString().slice(0, 10)
  };
}
