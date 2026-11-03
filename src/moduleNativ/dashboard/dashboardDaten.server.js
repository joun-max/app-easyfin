// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · Datenbeschaffung für das Kachelbrett.
//
// NUR aus API-Routen importieren (zieht mongoose).
//
// ⚑ WARUM NICHT ladeCaseVoll() JE FALL. caseVoll.server.js lädt EINEN Vorgang
//   mit vier Zusatz-Queries. Für ein Dashboard über den gesamten Bestand wären
//   das bei 200 Vorgängen 800+ Abfragen — der Ladepfad des Startbildschirms
//   verträgt das nicht. Hier werden stattdessen alle Cases des Mandanten geholt
//   und die vier Kind-Collections in JE EINER Abfrage über `caseId: { $in }`
//   nachgezogen und im Speicher gruppiert: fünf Abfragen, unabhängig von der
//   Fallzahl. Die Struktur der Rückgabe ist identisch zu ladeCaseVoll() — die
//   Opportunity-Engine sieht keinen Unterschied.
//
// ⚑ DECKEL. `LIMIT_FAELLE` begrenzt die ausgewerteten Vorgänge. Wird er
//   erreicht, meldet die Rückgabe das über `gedeckelt` — eine stillschweigend
//   abgeschnittene Auswertung würde als „das ist der ganze Bestand" gelesen.
// ─────────────────────────────────────────────────────────────────────────────
import { suiteProfilAlsKunde, vereineKundenQuellen } from '@/moduleNativ/dashboard/bestandsSignale';
import { verbindeEasyfinApp } from '@/server/easyfinAppDb';
import { verbinde } from '@/server/suiteDb';
import AntragstellerModell from '@/server/modelle/Antragsteller';
import CaseModell from '@/server/modelle/Case';
import DarlehenModell from '@/server/modelle/Darlehen';
import ImmobilieModell from '@/server/modelle/Immobilie';
import KindModell from '@/server/modelle/Kind';
import KundeModell from '@/server/modelle/Kunde';
import KundeBrueckeModell from '@/server/modelle/KundeBruecke';
import VertragModell from '@/server/modelle/Vertrag';
import VertragEventModell from '@/server/modelle/VertragEvent';

/** So viele Vorgänge wertet ein Dashboard-Aufruf höchstens aus. */
export const LIMIT_FAELLE = 600;

/** Dokumente nach Schlüssel gruppieren (ObjectId → String, sonst greift kein Vergleich). */
function gruppiere(dokumente, schluessel = 'caseId') {
  const karte = new Map();
  for (const d of dokumente) {
    const k = String(d?.[schluessel] ?? '');
    if (!karte.has(k)) karte.set(k, []);
    karte.get(k).push(d);
  }

  return karte;
}

const HEX24 = /^[0-9a-f]{24}$/i;

/** Eigene biz/mod-Vorgänge des Kontos aus den übrigen Orgs der Sitzung dazunehmen. */
export function mitBizAusWeiterenOrgs(filter, orgId, konto, weitereOrgIds) {
  const userId = String(konto?.userId ?? '');
  const weitere = [
    ...new Set((Array.isArray(weitereOrgIds) ? weitereOrgIds : []).map(String))
  ].filter((o) => HEX24.test(o) && o !== String(orgId ?? ''));
  if (!HEX24.test(userId) || !weitere.length) return filter;

  return {
    $or: [
      filter,
      { organizationId: { $in: weitere }, ownerUserId: userId, modul: { $in: ['biz', 'mod'] } }
    ]
  };
}

/**
 * Alle Vorgänge des Mandanten als Voll-Aggregate — gebündelt geladen.
 *
 * `opt.konto` (Martin 13.08.2026, verbatim: „die Auswertung eines
 * Partneraccountes muss immer für den Account gelten in dem man sich
 * anmeldet") schränkt auf den ANGEMELDETEN Account ein: Fälle, deren
 * ownerUserId dem Konto gehört ODER deren bearbeiter Name/E-Mail des Kontos
 * trägt. Fälle ganz OHNE Zuordnung (kein Besitzer, kein Bearbeiter — z. B.
 * Alt-Importe) zählen bewusst bei JEDEM Account mit, statt nirgends
 * aufzutauchen.
 *
 * EASYBIZ IN DER ORG DES KUNDEN (Review 30.09.2026): EasyBiz-/EasyMod-
 * Vorgänge entstehen seit dem 30.09. in der Org des Kunden (oft eine
 * Zweit-Org). `opt.weitereOrgIds` (alle Orgs der geprüften Sitzung) nimmt
 * deshalb die EIGENEN biz/mod-Vorgänge des Kontos (ownerUserId) aus den
 * übrigen Orgs dazu — nie fremde, nie ohne Konto.
 *
 * @param {string} orgId
 * @param {{limit?:number, konto?:{userId?:string, name?:string, email?:string},
 *          weitereOrgIds?:string[]}} [opt]
 * @returns {Promise<{faelle:Array<object>, gesamt:number, gedeckelt:boolean}>}
 */
export async function ladeAlleCaseVoll(orgId, opt = {}) {
  await verbinde();
  const limit = opt.limit ?? LIMIT_FAELLE;

  const basis = { organizationId: orgId };
  const konto = opt.konto;
  const kontoNamen = [konto?.name, konto?.email].map((w) => String(w ?? '').trim()).filter(Boolean);
  const filterPrimaer =
    konto && (kontoNamen.length || /^[0-9a-f]{24}$/i.test(String(konto.userId ?? '')))
      ? {
          ...basis,
          $or: [
            ...(/^[0-9a-f]{24}$/i.test(String(konto.userId ?? ''))
              ? [{ ownerUserId: konto.userId }]
              : []),
            ...(kontoNamen.length ? [{ bearbeiter: { $in: kontoNamen } }] : []),
            {
              $and: [
                { $or: [{ ownerUserId: null }, { ownerUserId: { $exists: false } }] },
                {
                  $or: [
                    { bearbeiter: '' },
                    { bearbeiter: null },
                    { bearbeiter: { $exists: false } }
                  ]
                }
              ]
            }
          ]
        }
      : basis;
  const filter = mitBizAusWeiterenOrgs(filterPrimaer, orgId, konto, opt.weitereOrgIds);

  const [cases, gesamt] = await Promise.all([
    CaseModell.find(filter).sort({ updatedAt: -1, _id: -1 }).limit(limit).lean(),
    CaseModell.countDocuments(filter)
  ]);
  if (!cases.length) return { faelle: [], gesamt, gedeckelt: false };

  const ids = cases.map((c) => c._id);
  const [antragsteller, immobilien, darlehen, kinder] = await Promise.all([
    AntragstellerModell.find({ caseId: { $in: ids } })
      .sort({ position: 1, _id: 1 })
      .lean(),
    ImmobilieModell.find({ caseId: { $in: ids } })
      .sort({ _id: 1 })
      .lean(),
    DarlehenModell.find({ caseId: { $in: ids } })
      .sort({ _id: 1 })
      .lean(),
    KindModell.find({ caseId: { $in: ids } })
      .sort({ _id: 1 })
      .lean()
  ]);

  const jeAntragsteller = gruppiere(antragsteller);
  const jeImmobilie = gruppiere(immobilien);
  const jeDarlehen = gruppiere(darlehen);
  const jeKind = gruppiere(kinder);

  const faelle = cases.map((c) => {
    const k = String(c._id);

    return {
      ...c,
      antragsteller: jeAntragsteller.get(k) ?? [],
      immobilien: jeImmobilie.get(k) ?? [],
      darlehen: jeDarlehen.get(k) ?? [],
      kinder: jeKind.get(k) ?? []
    };
  });

  return { faelle, gesamt, gedeckelt: gesamt > cases.length };
}

/** Obergrenze der Suite-Kundenprofile je Dashboard-Aufruf (Notausstieg). */
const GRENZE_SUITE_PROFILE = 25_000;

/**
 * Rollen, die eine Firma FÜHREN — deren Kundenbestand gehört ins Dashboard.
 * Bewusst OHNE 'CUSTOMER': Ist der Angemeldete irgendwo selbst Kunde, dürfen
 * ihm die Kunden JENER Firma nicht erscheinen. Gleiche Liste wie die
 * Vertriebsrollen der Jahresauswertung (api/vermittler/provision).
 */
const FUEHRENDE_ROLLEN = ['OWNER', 'ADMIN', 'MANAGEMENT', 'MAKLER', 'TIPGIVER'];

/**
 * Suite-Kundenprofile des Angemeldeten aus der EasyFin-Plattform-DB.
 *
 * WARUM DIREKT AUS DER DB: `POST /customers/list` der EasyFin-API braucht
 * ~4,5 s je Aufruf (JOIN über company_user_roles, siehe
 * api/kunden/duplikate.js) — das verträgt der Ladepfad des Startbildschirms
 * nicht. Dieselben vier Sprünge als indizierte Direktabfragen (nur lesend,
 * Muster Jahresauswertung/Rechteverwaltung) kosten Millisekunden:
 *
 *   users(email) → company_user_roles(userId, führende Rolle) → companyId
 *   → company_user_roles(companyId, role CUSTOMER) → user_profile(userRoleId)
 *
 * Mandantentrennung: Es zählen nur Firmen, in denen der Angemeldete eine
 * FÜHRENDE Rolle trägt — exakt der Bestand, den ihm auch /customers/list
 * zeigt. Soft-Deletes (deletedAt, z. B. weggemergte Dubletten) bleiben draußen.
 *
 * @param {string} email verifizierte Sitzungs-E-Mail (aus der Token-Prüfung!)
 * @returns {Promise<Array<object>>} Profile in Kunde-Form (suiteProfilAlsKunde)
 */
async function suiteKundenProfile(email) {
  const mail = String(email ?? '')
    .toLowerCase()
    .trim();
  if (!mail.includes('@')) return [];

  const conn = await verbindeEasyfinApp();
  const db = conn.db;

  // E-Mail exakt, sonst case-tolerant (Alt-Konten mit Großschreibung).
  const maskiert = mail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nutzer =
    (await db.collection('users').findOne({ email: mail }, { projection: { _id: 1 } })) ??
    (await db
      .collection('users')
      .findOne({ email: { $regex: `^${maskiert}$`, $options: 'i' } }, { projection: { _id: 1 } }));
  if (!nutzer) return [];

  const eigene = await db
    .collection('company_user_roles')
    .find({ userId: nutzer._id, deletedAt: null, role: { $in: FUEHRENDE_ROLLEN } })
    .project({ companyId: 1 })
    .toArray();
  const companyIds = eigene.map((r) => r.companyId).filter(Boolean);
  if (!companyIds.length) return [];

  const kundenRollen = await db
    .collection('company_user_roles')
    .find({ companyId: { $in: companyIds }, role: 'CUSTOMER', deletedAt: null })
    .project({ _id: 1 })
    .limit(GRENZE_SUITE_PROFILE)
    .toArray();
  if (!kundenRollen.length) return [];

  const profile = await db
    .collection('user_profile')
    .find({ userRoleId: { $in: kundenRollen.map((r) => r._id) }, deletedAt: null })
    .project({
      firstName: 1,
      lastName: 1,
      dob: 1,
      'data.firstName': 1,
      'data.lastName': 1,
      'data.fullName': 1,
      'data.dob': 1
    })
    .limit(GRENZE_SUITE_PROFILE)
    .toArray();

  return profile.map(suiteProfilAlsKunde);
}

/**
 * Anzeigename eines Suite-Nutzers: „Vorname Nachname", sonst fullName, sonst
 * name, sonst '' — nie eine Kennung oder E-Mail (die Anker aus
 * kontoAnker.server.js tragen im Zweifel den E-Mail-Lokalteil als `name`;
 * der soll nicht als Vermittler auf einer Kachel stehen).
 */
function suiteNutzerName(nutzer) {
  const zusammen = [nutzer?.firstName, nutzer?.lastName]
    .map((t) => String(t ?? '').trim())
    .filter(Boolean)
    .join(' ');

  return zusammen || String(nutzer?.fullName ?? '').trim() || String(nutzer?.name ?? '').trim();
}

/**
 * Suite-Nutzer-Ids → Anzeigename, EINE Abfrage über die rohe Collection
 * `users` (Muster nutzerOrg in suiteDb.js: hier wird nur gelesen, der
 * User-Schema-Port wäre Ballast). Für den betreuenden Vermittler der
 * Bestandssignale (Martin 29.09.2026: „es sollte immer der Betreuende
 * Vermittler dieses Kunden in der Liste mit angezeigt werden").
 *
 * Weich: scheitert die Abfrage, bleibt die Map leer — die Signale laufen
 * dann ohne Namen, nicht ohne Kunden.
 *
 * @param {Array<*>} ids ownerUserId-Werte (ObjectId oder String), Duplikate erlaubt
 * @returns {Promise<Map<string,string>>} String(userId) → Name ('' bleibt draußen)
 */
export async function suiteNutzerNamen(ids) {
  const eindeutig = new Map();
  for (const id of Array.isArray(ids) ? ids : []) {
    const text = String(id ?? '').trim();
    if (text && !eindeutig.has(text)) eindeutig.set(text, id);
  }
  if (!eindeutig.size) return new Map();

  try {
    const conn = await verbinde();
    const nutzer = await conn.db
      .collection('users')
      .find(
        { _id: { $in: [...eindeutig.values()] } },
        { projection: { _id: 1, firstName: 1, lastName: 1, fullName: 1, name: 1 } }
      )
      .toArray();

    return new Map(
      nutzer
        .map((n) => [String(n?._id ?? ''), suiteNutzerName(n)])
        .filter(([id, name]) => id && name)
    );
  } catch (fehler) {
    console.error(
      '[dashboard] Suite-Nutzernamen nicht ladbar — Signale ohne Vermittler:',
      fehler?.message ?? fehler
    );

    return new Map();
  }
}

/**
 * Kundenstamm und Verträge für die Bestandssignale.
 *
 * `kunden` vereint BEIDE Kundenwelten (Martin 25.08.2026: „geburtstage der
 * Kunden werden nicht angezeigt und gematcht"): die Suite-Kundenprofile der
 * Plattform (dort liegen die gepflegten Geburtsdaten — 2.278 gegen 8 im
 * easyhypo-Stamm von Martins Org) plus den easyhypo-Kundenstamm, dedupliziert
 * über vereineKundenQuellen(). Scheitert die Plattform-DB (URI fehlt, nicht
 * erreichbar), läuft das Dashboard mit dem easyhypo-Stamm weiter — die Kachel
 * zeigt dann weniger, aber das Brett fällt nicht um.
 *
 * Die Verträge bekommen den Kundennamen angehängt (`kundeName`), weil
 * bestandsSignale.js ihn für die Anzeige braucht und ein zweiter Lesepfad in
 * der UI die Mandantentrennung aufweichen würde.
 *
 * Ereignisse werden nur im Rückblickfenster geladen — der Verlauf einer
 * Organisation wächst unbegrenzt, das Dashboard braucht davon die letzten
 * Monate.
 *
 * `vermittler` (29.09.2026): Anzeigename des Besitzers — am Kunden aus
 * Kunde.ownerUserId, am Vertrag aus dem eigenen Vertrag.ownerUserId, sonst
 * dem des Kunden; Ereignisse erben ihn vom Vertrag. Suite-Profile der
 * Plattform haben keinen Suite-Besitzer → ''. Nur der Name, nie die Id.
 *
 * @param {string} orgId
 * @param {{rueckblickTage?:number, email?:string}} [opt] email = verifizierte
 *        Sitzungs-E-Mail für die Suite-Kundenprofile (ohne sie nur easyhypo)
 * @returns {Promise<{kunden:Array, vertraege:Array, events:Array}>}
 */
export async function ladeBestandsQuellen(orgId, opt = {}) {
  await verbinde();
  const rueckblickTage = opt.rueckblickTage ?? 90;
  const seit = new Date(Date.now() - rueckblickTage * 24 * 60 * 60 * 1000);

  const [kunden, vertraege, suiteKunden, bruecken] = await Promise.all([
    // Schema-Felder heißen vorname/nachname/firmenname — die bis 25.08.2026
    // selektierten firstName/lastName existierten am Kunde-Schema nie, womit
    // JEDER Name leer blieb („Ohne Namen" auf allen Bestands-Kacheln).
    KundeModell.find({ orgId })
      .select('vorname nachname firmenname geburtsdatum ownerUserId')
      .lean(),
    VertragModell.find({ orgId })
      .select(
        'kundeId ownerUserId sparte produkt gesellschaft beitrag zahlweise status ablauf hauptfaelligkeit kuendigungsfristMonate beitragVorher beitragGeaendertAm'
      )
      .lean(),
    suiteKundenProfile(opt.email).catch((e) => {
      console.error(
        '[dashboard] Suite-Kundenprofile nicht ladbar — Geburtstage nur aus dem easyhypo-Stamm:',
        e?.message ?? e
      );

      return [];
    }),
    KundeBrueckeModell.find({ orgId }).select('kundeId externeKundeId').lean()
  ]);

  // Akten-Id je easyhypo-Kunde: der Absprung aus den Signalen geht auf
  // /customers/<userProfileId>/overview, und die easyhypo-ObjectId ist NICHT
  // dieselbe Id-Welt (siehe KundeBruecke.js). Wer keine Brücke hat, bekommt
  // keine — die Zeile bleibt dann ohne Link statt auf eine fremde Akte zu zeigen.
  const akten = new Map(
    bruecken
      .filter((b) => b?.kundeId && b?.externeKundeId)
      .map((b) => [String(b.kundeId), String(b.externeKundeId)])
  );

  const namen = new Map(
    kunden.map((k) => [
      String(k._id),
      `${k.vorname ?? ''} ${k.nachname ?? ''}`.trim() || String(k.firmenname ?? '').trim()
    ])
  );

  // Betreuender Vermittler: eine users-Abfrage für alle Besitzer von Kunden
  // und Verträgen, dann Name je Satz (Vertrag: eigener Besitzer vor dem des
  // Kunden). Fehlender Besitzer oder unbekannter Nutzer → ''.
  const nutzerNamen = await suiteNutzerNamen([
    ...kunden.map((k) => k.ownerUserId),
    ...vertraege.map((v) => v.ownerUserId)
  ]);
  const vermittlerVon = (ownerUserId) => nutzerNamen.get(String(ownerUserId ?? '')) ?? '';
  const vermittlerJeKunde = new Map(
    kunden.map((k) => [String(k._id), vermittlerVon(k.ownerUserId)])
  );

  const mitNamen = vertraege.map((v) => ({
    ...v,
    kundeName: namen.get(String(v.kundeId)) ?? '',
    akteId: akten.get(String(v.kundeId)) ?? '',
    vermittler: vermittlerVon(v.ownerUserId) || (vermittlerJeKunde.get(String(v.kundeId)) ?? '')
  }));

  // Ereignisse nur zu den geladenen Verträgen und nur aus dem Fenster.
  const vertragIds = vertraege.map((v) => v._id);
  const events = vertragIds.length
    ? await VertragEventModell.find({
        orgId,
        vertragId: { $in: vertragIds },
        typ: 'geaendert',
        createdAt: { $gte: seit }
      })
        .select('vertragId typ titel detail createdAt')
        .lean()
    : [];

  const jeVertrag = new Map(mitNamen.map((v) => [String(v._id), v]));

  return {
    // Suite-Profile zuerst: bei Personen, die in beiden Welten existieren,
    // gewinnt die Akte, die der Berater tatsächlich öffnet.
    kunden: vereineKundenQuellen(
      // Plattform-Profile: kein Suite-Besitzer bekannt → vermittler ''.
      suiteKunden.map((k) => ({ ...k, vermittler: '' })),
      kunden.map((k) => ({
        ...k,
        akteId: akten.get(String(k._id)) ?? '',
        vermittler: vermittlerJeKunde.get(String(k._id)) ?? ''
      }))
    ),
    vertraege: mitNamen,
    events: events.map((e) => ({
      ...e,
      kundeName: jeVertrag.get(String(e.vertragId))?.kundeName ?? '',
      akteId: jeVertrag.get(String(e.vertragId))?.akteId ?? '',
      vermittler: jeVertrag.get(String(e.vertragId))?.vermittler ?? ''
    }))
  };
}
