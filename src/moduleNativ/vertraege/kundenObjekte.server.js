// ─────────────────────────────────────────────────────────────────────────────
// KUNDENOBJEKTE — Aggregator-Logik der Bestandsobjekt-Zentrale (reine Logik).
//
// Auftrag Martin 11.08.2026 (HANDOVER-bestandsobjekte-plakette.md, Teil 1–3):
// „importiere aus allen verbundenen Cases zwischen Kunde und Case … die
// Bestandsobjekte in die Kundenbestandsobjektübersicht und ordne alle Cases in
// denen im hauptreiter Immobilie ein Bestandsobjekt welches bereits in einem
// anderen Case als Bestandsobjekt geführt wurde eine immobilienplakette zu …
// alle objekte die keine bestandsobjekte sind in den bauficases sind Projekte."
//
// DATENQUELLE (bewusste Entscheidung, dokumentiert): Die „verbundenen Cases"
// sind die EasyFin-Fälle des Kunden — GET /customers/:id/loan-applications →
// GET /loan-applications/:id/show (applicantData). Nur dort existiert der im
// Handover genannte Pfad existingImmobilienCapture, und nur diese Fälle trägt
// die Fallansicht (/easybaufi/:id), in der die Plakette erscheinen soll. Der
// easyhypo-Bestand (KundeBruecke → Antragsteller → Immobilie typ 'bestand')
// bleibt unangetastet die Quelle des bestehenden Reiter-Unterteils
// (/api/vertraege/bestandsobjekte).
//
// Regeln (Annahmen A1–A4 des Handovers):
//   A1  Objektidentität = Adress-Slug (objektSchluessel aus
//       projektGruppierung.js: stark Straße+Nr+Ort, schwach Straße+Nr+PLZ).
//       OHNE Straße keine Identität → Eintrag wird übersprungen, nie geraten.
//   —   Bestandsobjekt in irgendeinem Fall ⇒ das KundenObjekt ist 'bestand';
//       ein Finanzierungsobjekt an derselben Adresse hängt sich als weitere
//       Quelle an (gleiche Plakette). Finanzierungsobjekt OHNE Bestands-
//       Treffer ⇒ art 'projekt' — es sei denn, sein Fall ist abgeschlossen
//       (ABSCHLUSS_STAGES, Ergänzung 17.08.2026: „wenn abgeschlossen muss das
//       projekt im kunden zum Bestandsobjekt werden").
//   A3  Plakette = mandantenweit fortlaufende Nummer, Präfix OBJ- (Vergabe im
//       API-Handler über den Zähler; hier nur die Formatierung). Bei Re-Import
//       bleibt die Plakette stehen (vereinigeMitBestand fasst plaketteNr NIE an).
//   A4  Grundbuch-Gegencheck = Namensabgleich Abt. I; bei Nichtübereinstimmung
//       bleibt der Status 'offen' (keine Auto-Ablehnung).
//
// Importfrei (kein React, kein Netz, keine DB) — wird von
// scripts/kundenObjekteAssertions.mjs direkt als ESM geladen; deshalb nur
// relative Importe mit .js-Endung.
// ─────────────────────────────────────────────────────────────────────────────

import { kennung } from './dokumentZuordnung.js';
import {
  adressZeile,
  fallAdresse,
  liesPfad,
  objektSchluessel
} from '../../views/pages/customers/projekte/projektGruppierung.js';

/** Klassik-Pfad der Bestandsimmobilien (identisch zu objektWertLauf.js). */
export const PFAD_BESTAND =
  'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';

/**
 * ── Abschluss macht aus dem Projekt ein Bestandsobjekt ───────────────────────
 *
 * Martins Auftrag (verbatim, 17.08.2026): „wenn abgeschlossen muss das projekt
 * im kunden zum Bestandsobjekt werden".
 *
 * Bis dahin war `art` rein strukturell: 'bestand' nur, wenn das Objekt in
 * IRGENDEINEM Fall unter existingImmobilien geführt wurde. Ein
 * Finanzierungsobjekt blieb damit für immer 'projekt' — auch nach Auszahlung.
 * Die Stage lag je Quelle bereits vor (quellen[].stage), wurde aber nirgends
 * ausgewertet. Genau diese Auswertung ist die Regel hier.
 *
 * WARUM NUR ERFOLGREICHER_ABSCHLUSS (abgestimmt 17.08.2026):
 * Erst mit der Auszahlung/Valutierung gehört das Objekt wirklich zum Bestand
 * des Kunden. UNTERSCHRIEBENER_VERTRAG bedeutet einen unterschriebenen
 * Darlehensvertrag, nicht Eigentum — platzt der Kauf danach, stünde ein
 * Bestandsobjekt in der Akte, das dem Kunden nie gehört hat. Ein späterer
 * Wechsel ist außerdem folgenlos, ein zu früher nicht: 'bestand' ist eine
 * Einbahnstraße (vereinigeMitBestand nimmt es nie zurück).
 *
 * Der Wert stammt aus dem Backend-Enum und wird NIE umbenannt
 * (src/utils/stageKatalog.js — Registry mit aktiv:true). Bewusst als lokale
 * Liste und nicht als Import: diese Datei läuft auch ohne Next-Bundler direkt
 * in Node (scripts/kundenObjekteAssertions.mjs).
 */
export const ABSCHLUSS_STAGES = ['ERFOLGREICHER_ABSCHLUSS'];

/** Gilt der Fall als abgeschlossen — sein Objekt also als Bestand? */
export function istAbschlussStage(stage) {
  return ABSCHLUSS_STAGES.includes(
    String(stage ?? '')
      .trim()
      .toUpperCase()
  );
}

/** Plaketten-Nummernkreis: Präfix + 6-stellig (A3). */
export const PLAKETTE_PRAEFIX = 'OBJ-';

export function plaketteText(nr) {
  const n = Number(nr);
  if (!Number.isFinite(n) || n <= 0) return '';

  return `${PLAKETTE_PRAEFIX}${String(Math.round(n)).padStart(6, '0')}`;
}

/** Zahl aus tolerantem Rohwert; 0 wenn nicht lesbar (Muster objektWertLauf). */
export function zahl(wert) {
  if (typeof wert === 'number') return Number.isFinite(wert) ? wert : 0;
  const n = Number(
    String(wert ?? '')
      .replace(/[^\d.,-]/g, '')
      .replace(/\.(?=\d{3}\b)/g, '')
      .replace(',', '.')
  );

  return Number.isFinite(n) ? n : 0;
}

/**
 * Darlehensliste eines Bestandsobjekt-Eintrags normalisieren
 * (loanListCapture.loanList — Feldnamen an Fall 100026 verifiziert).
 * Martins Auftrag 12.08.2026: „darlehensangaben Sicherheiten Grundschulden
 * fehlen in der ansicht".
 */
export function darlehenVon(eintrag) {
  const liste = liesPfad(eintrag, 'loanListCapture.loanList');
  if (!Array.isArray(liste)) return [];

  return liste.map((d) => ({
    quelle: 'klassik',
    art: String(d?.['@type'] ?? '').trim(),
    geber: String(liesPfad(d, 'lender.productProvider') ?? liesPfad(d, 'lender.name') ?? '').trim(),
    darlehensbetrag: zahl(d?.loanAmount) || null,
    grundschuld: zahl(d?.mortgage) || null,
    rateMonat: zahl(d?.monthlyRate) || null,
    sollzins: zahl(d?.targetInterest) || null,
    zinsbindungBis: String(d?.interestRateFixedUntil ?? '').trim(),
    laufzeitEnde: String(d?.endOfTerm ?? '').trim(),
    restschuld: zahl(liesPfad(d, 'residualDebt.current')) || null,
    kontonummer: String(d?.loanAccountNumber ?? '').trim(),
    /** Sicherungsart, z. B. BUCH_GRUNDSCHULD. */
    sicherungsart: String(d?.primaryDebtType ?? '').trim()
  }));
}

/**
 * Darlehen aus der PRO-Erfassung (`proAnalyse.immoDarlehen`), gefiltert auf ein
 * Objekt.
 *
 * Martins Befund 21.08.2026: „die Versicherungsverträge und
 * Bestandskreditvertragsansicht steht immer noch nicht in der
 * Bestandsobjektansicht" — die Kacheln meldeten „Keine Darlehen im Fall
 * erfasst", während die Vermögensbilanz desselben Falls 38 Immobiliendarlehen
 * führte. Ursache: `darlehenVon()` las NUR den Klassik-Pfad
 * (`loanListCapture.loanList` am Bestandseintrag). Die Pro-Akte pflegt die
 * Darlehen aber unter `proAnalyse.immoDarlehen`, verknüpft über `immoId`.
 *
 * OBJEKTSCHLÜSSEL: Bestandsobjekte heißen dort `ep2-<index>` — dieselbe
 * Konvention wie `vereinigeBestandsObjekte()` in proAnalyseRechnen.js, die
 * auch die Bilanz nutzt. Der Index ist die Position in
 * `existingImmobilienCapture.existingImmobilien`.
 */
export function proDarlehenVon(fall, immoId) {
  const liste = liesPfad(fall, 'proAnalyse.immoDarlehen');
  if (!Array.isArray(liste) || !immoId) return [];

  return liste
    .filter((d) => String(d?.immoId ?? '') === String(immoId))
    .map((d) => ({
      quelle: 'pro',
      art: String(d?.art ?? '').trim(),
      geber: String(d?.glaeubiger ?? d?.geber ?? '').trim(),
      darlehensbetrag: zahl(d?.darlehensbetrag) || null,
      grundschuld: zahl(d?.grundschuld) || null,
      rateMonat: zahl(d?.rate) || null,
      sollzins: zahl(d?.sollzins) || null,
      zinsbindungBis: String(d?.zinsbindung ?? d?.bindEnd ?? '').trim(),
      laufzeitEnde: String(d?.laufzeitEnde ?? '').trim(),
      restschuld: zahl(d?.restschuldAktuell) || null,
      kontonummer: String(d?.kontonummer ?? '').trim(),
      sicherungsart: String(d?.grundschuldart ?? '').trim()
    }));
}

/**
 * Klassik- und Pro-Darlehen eines Objekts vereinen. Doppelt erfasste Darlehen
 * (derselbe Gläubiger, derselbe Betrag) zählen EINMAL — sonst stünde ein
 * Darlehen, das in beiden Welten gepflegt ist, zweimal auf der Kachel.
 */
export function darlehenVereint(eintrag, fall, immoId) {
  const klassik = darlehenVon(eintrag);
  const schluessel = (d) =>
    `${String(d?.geber ?? '').toLowerCase()}|${zahl(d?.darlehensbetrag) || zahl(d?.restschuld)}`;
  const bekannt = new Set(klassik.map(schluessel));

  return [...klassik, ...proDarlehenVon(fall, immoId).filter((d) => !bekannt.has(schluessel(d)))];
}

/** Nutzung (typeOfUse) eines Bestandsobjekts: VERMIETET + Kaltmiete/Monat. */
export function nutzungVon(immo) {
  const reside = liesPfad(immo, 'typ.building.use.reside');
  const typ = String(liesPfad(reside, 'typeOfUse.@type') ?? '').trim();
  const miete = zahl(liesPfad(reside, 'typeOfUse.rentalIncomeNetColdMonthly')) || null;

  return typ || miete ? { typ, mieteMonat: miete } : null;
}

/** Grundbuchangaben (landRegInfoCapture), sofern welche erfasst sind. */
export function grundbuchVon(immo) {
  const g = liesPfad(immo, 'landRegInfoCapture');
  if (!g || typeof g !== 'object') return null;
  if (String(g['@type'] ?? '').startsWith('KEINE')) return null;

  return g;
}

/** EP2-Adressobjekt tolerant normalisieren (street/houseNo wie strasse/hausnr). */
function adresseVon(a = {}) {
  return {
    strasse: String(a.street ?? a.strasse ?? '').trim(),
    hausnr: String(a.houseNo ?? a.hausnr ?? a.building ?? '').trim(),
    plz: String(a.plz ?? a.zipCode ?? '').trim(),
    ort: String(a.ort ?? a.city ?? '').trim()
  };
}

/**
 * Alle Objektvorkommen EINES Falls (applicantData) einsammeln.
 *
 * Zwei Rollen:
 *   'bestand'             — households.0…existingImmobilien[i] (mit dem
 *                           index-parallelen Pro-Wert proAnalyse.objektZusatz[i]
 *                           .marktwert, der Klassik übersteuert — Leseregel
 *                           proAnalyseRechnen.js Z. 402)
 *   'finanzierungsobjekt' — financeObject.immobilie (Adresse) + Marktwert aus
 *                           financeRequirement.finPurpose.marketValueFinancingObject.
 *                           Der Kaufpreis wird bewusst NICHT als Marktwert
 *                           gelesen (Begründung objektWertLauf.js sammleObjekte).
 *
 * @param {object} fall  Antwort von GET /loan-applications/:id/show
 * @param {{fallId?:string, caseId?:string, stage?:string, name?:string,
 *          fallSort?:string}} meta
 * @returns {object[]} Einträge { rolle, immoRef, adresse, stammdaten, …meta }
 */
export function sammleFallObjekte(fall, meta = {}) {
  const raus = [];

  // ── Finanzierungsobjekt ─────────────────────────────────────────────────
  const vAdresse = fallAdresse(fall);
  const vImmo = liesPfad(fall, 'financeObject.immobilie') ?? {};
  if (vAdresse.strasse) {
    raus.push({
      rolle: 'finanzierungsobjekt',
      immoRef: 'finanzierungsobjekt',
      adresse: vAdresse,
      stammdaten: {
        // Objektart/Fläche: die echte Vollakte trägt beides unter `typ`
        // (typ.@type, typ.building.use.reside.totalArea — DB-verifiziert
        // 12.08.2026); die flachen Formen bleiben als Fallback.
        objektart: String(
          liesPfad(vImmo, 'typ.@type') ?? vImmo?.['@type'] ?? vImmo?.type ?? ''
        ).trim(),
        baujahr: zahl(liesPfad(vImmo, 'typ.building.constructionYear')) || null,
        flaeche:
          zahl(liesPfad(vImmo, 'typ.building.livingSpace')) ||
          zahl(liesPfad(vImmo, 'typ.building.use.reside.totalArea')) ||
          null,
        marktwert:
          zahl(liesPfad(fall, 'financeRequirement.finPurpose.marketValueFinancingObject')) || null,
        kaufpreis: zahl(vImmo?.purchasePrice) || null
      },
      ...meta
    });
  }

  // ── Bestandsimmobilien ──────────────────────────────────────────────────
  const bestand = liesPfad(fall, PFAD_BESTAND);
  const zusatz = liesPfad(fall, 'proAnalyse.objektZusatz');
  if (Array.isArray(bestand)) {
    bestand.forEach((eintrag, i) => {
      const immo = eintrag?.immobilie ?? {};
      const adresse = adresseVon(immo?.address ?? {});
      if (!adresse.strasse) return; // ohne Straße keine Objektidentität (A1)
      const z = (Array.isArray(zusatz) ? zusatz[i] : zusatz?.[i]) ?? {};
      const klassik = zahl(eintrag?.marketValue ?? immo?.marketValue);
      const pro = zahl(z?.marktwert);
      raus.push({
        rolle: 'bestand',
        immoRef: `bestand.${i}`,
        adresse,
        stammdaten: {
          objektart: String(
            liesPfad(immo, 'typ.@type') ?? immo?.['@type'] ?? immo?.type ?? ''
          ).trim(),
          baujahr: zahl(liesPfad(immo, 'typ.building.constructionYear')) || null,
          flaeche:
            zahl(liesPfad(immo, 'typ.building.livingSpace')) ||
            zahl(liesPfad(immo, 'typ.building.use.reside.totalArea')) ||
            null,
          marktwert: (pro > 0 ? pro : klassik) || null,
          kaufpreis: zahl(immo?.purchasePrice) || null
        },
        // Kurz-Exposé-Zusätze (Martin 12.08.2026): Darlehen, Nutzung/Miete,
        // Sicherheiten-Verwendung (use: ALS_ZUSATZSICHERHEIT …), Grundbuch.
        // Klassik-Darlehen am Eintrag PLUS die Pro-Darlehen desselben Objekts
        // (proAnalyse.immoDarlehen, immoId `ep2-<i>`) — Befund 21.08.2026.
        darlehen: darlehenVereint(eintrag, fall, `ep2-${i}`),
        nutzung: nutzungVon(immo),
        sicherungsNutzung: String(eintrag?.use ?? '').trim(),
        grundbuchInfo: grundbuchVon(immo),
        ...meta
      });
    });
  }

  return raus;
}

/** Dedup-Schlüssel einer Quelle (Re-Import darf keine Dublette anhängen). */
export function quellenSchluessel(q) {
  return `${q?.caseId ?? ''}|${q?.rolle ?? ''}|${q?.immoRef ?? ''}`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Kunde↔Fall-Matching (Klicktest-Befund 12.08.2026: „0 Fälle gelesen")

   Die Relation GET /customers/:id/loan-applications ist bei Bestandskunden
   häufig leer — die Fälle wurden eigenständig angelegt und tragen keine
   Verknüpfung zum Kundendatensatz. Zusatzweg deshalb: Fall-Suche über die
   short-list (q = Nachname) und Verifikation der Kandidaten gegen die
   Antragsteller der Vollakte. Ein Kandidat zählt NUR bei positivem Abgleich —
   profileId (stärkstes Signal, Route-Id der Kundenakte = Profil-Id, Muster
   OutletHeader.jsx) oder Vor- UND Nachname. Nachname allein reicht nie
   (Klicktest: „Shanaz Mirani" ist ein anderer Kunde als „Omid Mirani").
   ═══════════════════════════════════════════════════════════════════════════ */

/** Antragsteller-Personalien aller Haushalte (households[].applicants.*). */
export function fallAntragsteller(fall) {
  const raus = [];
  const haushalte = Array.isArray(fall?.households) ? fall.households : [];
  for (const h of haushalte) {
    for (const slot of ['firstApplicant', 'secondApplicant']) {
      const at = h?.applicants?.[slot];
      if (!at || typeof at !== 'object') continue;
      // Feldform der EasyBaufi-Vollakte: `personData.person.{firstName,lastName}`
      // — an der Datenbank verifiziert (12.08.2026: 2.219 von 2.242 Fällen
      // tragen die person-Verschachtelung, eine flache personData-Form gibt es
      // im Bestand NICHT; `personalData` nur in der Ratenkredit-Strecke).
      // Der ursprüngliche Lesezugriff (personalData, dann personData flach)
      // ließ jeden Namensabgleich leerlaufen: alle short-list-Kandidaten
      // wurden verworfen → „0 Fälle gelesen" (Martins Mirani-Befund).
      const pd = at.personData ?? at.personalData ?? {};
      const p = pd.person ?? pd;
      raus.push({
        profileId: String(at.profileId ?? p.profileId ?? ''),
        vorname: String(p.firstName ?? '').trim(),
        nachname: String(p.lastName ?? '').trim()
      });
    }
  }

  return raus;
}

/**
 * Gehört der Fall zu diesem Kunden?
 *
 * Vornamen-Regel: exakt (kennung-normalisiert) oder Präfix in eine Richtung —
 * „Hans" trifft „Hans Peter", aber „Omid" trifft nie „Fereshteh". Fehlt der
 * Vorname auf EINER Seite, entscheidet der Nachname (konservativ genug, weil
 * die short-list-Suche schon auf den Nachnamen eingeschränkt hat).
 */
export function fallGehoertZuKunde(
  fall,
  { externeKundeId = '', vorname = '', nachname = '' } = {}
) {
  const ats = fallAntragsteller(fall);
  const id = String(externeKundeId ?? '').trim();
  if (id && ats.some((a) => a.profileId && a.profileId === id)) return true;

  const zielNach = kennung(nachname);
  if (!zielNach) return false;
  const zielVor = kennung(vorname);

  return ats.some((a) => {
    if (kennung(a.nachname) !== zielNach) return false;
    const vor = kennung(a.vorname);
    if (!zielVor || !vor) return true;

    return vor === zielVor || vor.startsWith(zielVor) || zielVor.startsWith(vor);
  });
}

/**
 * Einträge aller Fälle eines Kunden zu KundenObjekten zusammenfassen.
 *
 * Dedup über den starken Slug; der schwache (PLZ statt Ort) greift nur, wenn
 * kein starker Treffer existiert (Muster fasseObjekteZusammen in
 * objektWertLauf.js). Jüngster Fall (fallSort desc) liefert die Basis-
 * Stammdaten, ältere füllen nur Lücken.
 *
 * art-Regel: EIN Bestandsvorkommen macht das Objekt zum 'bestand' — auch wenn
 * es anderswo Finanzierungsobjekt ist (genau dann teilen sich die Fälle die
 * Plakette). Seit 17.08.2026 zweiter Weg: ein ABGESCHLOSSENER Fall
 * (istAbschlussStage) macht auch sein Finanzierungsobjekt zum 'bestand' —
 * „wenn abgeschlossen muss das projekt im kunden zum Bestandsobjekt werden".
 * Nur-Finanzierungsobjekte laufender Fälle bleiben 'projekt'.
 *
 * @returns {{objekte: object[], uebersprungen: object[]}}
 */
export function baueKundenObjekte(eintraege) {
  const sortiert = [...(eintraege ?? [])].sort((x, y) =>
    String(y?.fallSort ?? '').localeCompare(String(x?.fallSort ?? ''))
  );

  const objekte = [];
  const uebersprungen = [];

  for (const e of sortiert) {
    const k = objektSchluessel(e?.adresse ?? {});
    if (!k.stark) {
      uebersprungen.push({ ...e, grund: 'ohne-strasse' });
      continue;
    }

    const quelle = {
      caseId: String(e.caseId ?? ''),
      fallId: String(e.fallId ?? ''),
      rolle: e.rolle,
      immoRef: e.immoRef,
      stage: String(e.stage ?? ''),
      name: String(e.name ?? '')
    };

    let treffer = objekte.find(
      (o) => o.adressSlug === k.stark || (k.schwach && o.adressSlugSchwach === k.schwach)
    );

    if (!treffer) {
      treffer = {
        adressSlug: k.stark,
        adressSlugSchwach: k.schwach,
        anschrift: { ...(e.adresse ?? {}) },
        adressText: adressZeile(e.adresse ?? {}),
        art: 'projekt',
        quellen: [],
        stammdaten: { ...(e.stammdaten ?? {}) },
        darlehen: [...(e.darlehen ?? [])],
        nutzung: e.nutzung ?? null,
        sicherungsNutzung: e.sicherungsNutzung ?? '',
        grundbuchInfo: e.grundbuchInfo ?? null
      };
      objekte.push(treffer);
    } else {
      // Lücken der Basis (jüngster Fall) aus älteren Vorkommen füllen — nie
      // überschreiben.
      for (const feld of ['objektart', 'baujahr', 'flaeche', 'marktwert', 'kaufpreis']) {
        const alt = treffer.stammdaten?.[feld];
        const neu = e.stammdaten?.[feld];
        if ((alt === null || alt === undefined || alt === '') && neu) {
          treffer.stammdaten[feld] = neu;
        }
      }
      for (const feld of ['strasse', 'hausnr', 'plz', 'ort']) {
        if (!treffer.anschrift[feld] && e.adresse?.[feld]) {
          treffer.anschrift[feld] = e.adresse[feld];
          treffer.adressText = adressZeile(treffer.anschrift);
        }
      }
      // Kurz-Exposé-Zusätze: der jüngste Fall (Basis) gewinnt — ältere
      // Vorkommen füllen nur Lücken, nie überschreiben.
      if (!treffer.darlehen?.length && e.darlehen?.length) treffer.darlehen = [...e.darlehen];
      if (!treffer.nutzung && e.nutzung) treffer.nutzung = e.nutzung;
      if (!treffer.sicherungsNutzung && e.sicherungsNutzung) {
        treffer.sicherungsNutzung = e.sicherungsNutzung;
      }
      if (!treffer.grundbuchInfo && e.grundbuchInfo) treffer.grundbuchInfo = e.grundbuchInfo;
    }

    // 'bestand' auf zwei Wegen: strukturell (der Fall führt es unter
    // existingImmobilien) ODER weil der Fall abgeschlossen ist — dann ist auch
    // das Finanzierungsobjekt jetzt Bestand des Kunden (Martin 17.08.2026).
    if (e.rolle === 'bestand' || istAbschlussStage(e.stage)) treffer.art = 'bestand';
    if (!treffer.quellen.some((q) => quellenSchluessel(q) === quellenSchluessel(quelle))) {
      treffer.quellen.push(quelle);
    }
  }

  return { objekte, uebersprungen };
}

/**
 * Import-Merge: neu aggregiertes Objekt in den GESPEICHERTEN Stand einarbeiten.
 *
 * Unantastbar: plaketteNr (Plaketten-Stabilität bei Re-Import),
 * besitzBestaetigt, easyImmoExposeId — die trägt der Bestand, nicht der Lauf.
 * art: 'bestand' ist ein Einbahnweg — war ein Objekt je Bestand, macht ein
 * Lauf, der gerade nur das Finanzierungsobjekt sieht, daraus kein Projekt.
 * quellen: Vereinigung, entdoppelt über quellenSchluessel (Re-Import ist
 * idempotent). Stammdaten: der frische Lauf ist der aktuelle Fallstand und
 * gewinnt, wo er belegt ist; Lücken behalten den alten Wert.
 *
 * @param {object|null} bestehend  gespeichertes KundenObjekt (lean) oder null
 * @param {object}      neu        Eintrag aus baueKundenObjekte()
 * @returns {object} zu speichernde Felder
 */
export function vereinigeMitBestand(bestehend, neu) {
  if (!bestehend) {
    return {
      adressSlug: neu.adressSlug,
      adressSlugSchwach: neu.adressSlugSchwach ?? '',
      anschrift: { ...(neu.anschrift ?? {}) },
      art: neu.art,
      quellen: [...(neu.quellen ?? [])],
      stammdaten: { ...(neu.stammdaten ?? {}) },
      darlehen: [...(neu.darlehen ?? [])],
      nutzung: neu.nutzung ?? null,
      sicherungsNutzung: neu.sicherungsNutzung ?? '',
      grundbuchInfo: neu.grundbuchInfo ?? null
    };
  }

  const quellen = [...(bestehend.quellen ?? [])];
  for (const q of neu.quellen ?? []) {
    if (!quellen.some((v) => quellenSchluessel(v) === quellenSchluessel(q))) quellen.push(q);
  }

  const stammdaten = { ...(bestehend.stammdaten ?? {}) };
  for (const [feld, wert] of Object.entries(neu.stammdaten ?? {})) {
    if (wert !== null && wert !== undefined && wert !== '') stammdaten[feld] = wert;
  }

  const anschrift = { ...(bestehend.anschrift ?? {}) };
  for (const feld of ['strasse', 'hausnr', 'plz', 'ort']) {
    if (!anschrift[feld] && neu.anschrift?.[feld]) anschrift[feld] = neu.anschrift[feld];
  }

  return {
    adressSlug: bestehend.adressSlug,
    adressSlugSchwach: bestehend.adressSlugSchwach || neu.adressSlugSchwach || '',
    anschrift,
    art: bestehend.art === 'bestand' ? 'bestand' : neu.art,
    quellen,
    stammdaten,
    // Frischer Lauf = aktueller Fallstand: belegt gewinnt, leer behält Bestand.
    darlehen: neu.darlehen?.length ? [...neu.darlehen] : [...(bestehend.darlehen ?? [])],
    nutzung: neu.nutzung ?? bestehend.nutzung ?? null,
    sicherungsNutzung: neu.sicherungsNutzung || bestehend.sicherungsNutzung || '',
    grundbuchInfo: neu.grundbuchInfo ?? bestehend.grundbuchInfo ?? null
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Teil 5 (Vorgriff, reine Logik): Policen-Zuordnung je Sparte
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Objektbezogene Sparten der Doppeldarstellung (Auftragswortlaut: „die
 * Wohngebäudepolicen und haus und Grundbesitzerhaftpflicht sowie Hausrat und
 * Glasversicherung"). Keys aus dem Sparten-Katalog sparten.js (NIE umbenennen).
 */
export const POLICEN_SPARTEN = [
  { key: 'wohngebaeude', label: 'Wohngebäude' },
  { key: 'haus-grundstueckshaftpflicht', label: 'Haus- & Grundbesitzerhaftpflicht' },
  { key: 'hausrat', label: 'Hausrat' },
  { key: 'glasbruch', label: 'Glas' },
  /**
   * Objektbezogene FINANZIERUNGEN (Martin 21.08.2026: „die Vertragsansicht
   * zusortiert zu den Bestandsobjekten fehlt") — dieselbe Adresszuordnung wie
   * bei den Policen. Die Anschrift steht in der Detailmaske unter
   * `objektbezug` (seit 21.08. Feld der Baufinanzierungs-Maske) bzw. bei
   * Altbeständen im allgemeinen Objektfeld des Vertrags.
   */
  { key: 'baufinanzierung', label: 'Baufinanzierung' },
  { key: 'anschlussfinanzierung', label: 'Anschlussfinanzierung' },
  { key: 'forward-darlehen', label: 'Forward-Darlehen' },
  { key: 'modernisierungskredit', label: 'Modernisierungskredit' },
  { key: 'bauspardarlehen', label: 'Bauspardarlehen' }
];

const POLICEN_KEYS = new Set(POLICEN_SPARTEN.map((s) => s.key));

/**
 * Risikoanschrift EINES Vertrags — Martins Befund 21.08.2026 („die
 * versicherungen und Verträge sind den Objekten noch nicht zugeordnet").
 *
 * Ursache: policenZuordnen las `vertrag.risikoAnschrift`, ein Feld, das das
 * Vertrag-Schema NICHT führt. Die Risikoadresse liegt in der spartenabhängigen
 * Detailmaske unter `details` (spartenDetails/), und zwar mit je Sparte
 * anderen Schlüsseln:
 *   · hausrat                     → risikoStrasse / risikoPlz / risikoOrt
 *   · wohngebaeude                → strasse („Straße und Hausnummer") / plz / ort
 *   · glasbruch                   → strasse / plz / ort   (Abschnitt „Risikoort")
 *   · haus-grundstueckshaftpflicht→ strasse / plz / ort   (Abschnitt „Risikoort")
 * Statt je Sparte zu verzweigen werden die Kandidaten der Reihe nach probiert —
 * neue Masken mit denselben Schlüsselnamen greifen damit automatisch mit.
 * `risikoAnschrift` bleibt als erster Kandidat stehen: Importe (AMEISE) dürfen
 * die Adresse weiterhin als Objekt am Vertrag liefern.
 *
 * Die Hausnummer steckt bei mehreren Masken IM Straßenfeld — objektSchluessel
 * fügt Straße und Hausnummer ohnehin zusammen, das passt ohne Sonderweg.
 */
/**
 * Freitext-Anschrift („Hauptstraße 12, 63110 Rodgau") in Felder zerlegen.
 * Bewusst konservativ: ohne erkennbare Straße kommt nichts zurück, geraten
 * wird nicht. Hausnummer bleibt im Straßenfeld — objektSchluessel fügt beides
 * ohnehin zusammen.
 */
function adresseAusText(roh) {
  const t = String(roh ?? '').trim();
  if (!t) return null;
  const teile = t.split(',').map((s) => s.trim());
  const strasse = teile[0] ?? '';
  if (!strasse || !/[a-zA-ZäöüÄÖÜß]/.test(strasse)) return null;
  const rest = teile[1] ?? '';
  const plz = (rest.match(/\b\d{5}\b/) ?? [''])[0];
  const ort = rest.replace(/\b\d{5}\b/, '').trim();

  return { strasse, hausnr: '', plz, ort };
}

export function policenAnschrift(vertrag = {}) {
  const d = vertrag?.details ?? {};
  const kandidaten = [
    vertrag?.risikoAnschrift,
    { strasse: d.risikoStrasse, hausnr: d.risikoHausnr, plz: d.risikoPlz, ort: d.risikoOrt },
    { strasse: d.strasse, hausnr: d.hausnr, plz: d.plz, ort: d.ort },
    // Finanzierungen: das besicherte Objekt steht als EIN Textfeld
    // (`details.objektbezug`, seit 21.08.2026) bzw. am Vertrag als `objekt`.
    adresseAusText(d.objektbezug),
    adresseAusText(vertrag?.objekt)
  ];

  for (const k of kandidaten) {
    const a = adresseVon(k ?? {});
    if (a.strasse) return a;
  }

  return adresseVon({});
}

/* ── Weicher Risiko-Abgleich (AMEISE-Freitext, 26.08.2026) ───────────────────
 *
 * Die blau-direkt-Verträge tragen die Risikoadresse NUR als Freitext
 * (`details.risikoText`, AMEISE-Feld `Risiko`) — in wilden Formaten:
 *   „Brentanostraße 6"                              (ohne PLZ/Ort)
 *   „Mönchwörtstraße 116"                           (Tippfehler: Objekt heißt
 *                                                    „Mönchwörthstrasse")
 *   „Wertheimer Str 2F, 68529 Mannheim"             (PLZ-Zahlendreher)
 *   „Ludwigshafen am Rhein, Faberstraße 51,67063"   (Ort zuerst)
 *   „MA JY 2017", „Komfort", „SF 1 Haftpflicht"     (KEINE Adresse: Kennzeichen
 *                                                    und Tarifnamen)
 * Exakte Slugs greifen da fast nie. Deshalb ein bewusst konservativer,
 * toleranter Abgleich: Hausnummer IMMER exakt (Mirani besitzt 116 UND 118 in
 * derselben Straße!), Straßenkern exakt oder mit Editierdistanz 1 ab acht
 * Zeichen, Treffer nur bei Eindeutigkeit — nie raten.
 */

/** Straßenname → Vergleichskern: klein, Umlaute, nur a-z, str-Endung vereinheitlicht. */
function strassenKern(roh) {
  return String(roh ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z]/g, '')
    .replace(/(strasse|str)$/, 'str');
}

/**
 * Freitext → {kern, hausnr, plz} oder null. Verlangt einen Straßenteil mit
 * Hausnummer — Kennzeichen („MA JY 2017"), Tarifnamen und Straßen ohne Nummer
 * („Am Aubuckel") liefern null: ohne Nummer wäre jede Zuordnung geraten.
 */
export function risikoKern(text) {
  const t = String(text ?? '').trim();
  if (!t || t === '0') return null;
  const plz = (t.match(/(?<!\d)\d{5}(?!\d)/) ?? [''])[0];
  // Erste Buchstabenfolge (ohne Komma) mit direkt folgender 1–4-stelliger
  // Zahl (+ optionaler Buchstabe, „2F") — die Zeichenklasse ohne Komma
  // erzwingt segmentweises Matchen („Ort, Straße 51,PLZ" trifft die Straße).
  const m = t.match(/([A-Za-zÄÖÜäöüß.\-\s]{4,}?)\s*(?<!\d)(\d{1,4}[a-zA-Z]?)(?!\d)/);
  if (!m) return null;
  const kern = strassenKern(m[1]);
  if (kern.length < 6) return null;

  return { kern, hausnr: m[2].toLowerCase(), plz };
}

/** Editierdistanz, gekappt bei 2 (mehr braucht der Abgleich nie). */
export function editierDistanz(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const m = a.length;
  const n = b.length;
  let vorher = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    const zeile = [i];
    for (let j = 1; j <= n; j += 1) {
      zeile[j] = Math.min(
        vorher[j] + 1,
        zeile[j - 1] + 1,
        vorher[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    vorher = zeile;
  }

  return Math.min(vorher[n], 3);
}

/**
 * Objekt zum Risiko-Freitext eines Vertrags — oder null.
 * Regeln: Hausnummer exakt; Straßenkern exakt (schlägt dann auch einen
 * PLZ-Zahlendreher) ODER Distanz 1 ab Kernlänge 8, dann müssen vorhandene
 * PLZ übereinstimmen; bei mehreren Kandidaten nichts (nie raten).
 */
export function risikoTreffer(vertrag, objekte) {
  const r = risikoKern(vertrag?.details?.risikoText);
  if (!r) return null;
  const kandidaten = [];
  for (const o of objekte ?? []) {
    const a = o?.anschrift ?? {};
    const ok = risikoKern(`${a.strasse ?? ''} ${a.hausnr ?? ''}, ${a.plz ?? ''} ${a.ort ?? ''}`);
    if (!ok || ok.hausnr !== r.hausnr) continue;
    const d = editierDistanz(ok.kern, r.kern);
    if (d === 0) kandidaten.push({ o, d });
    else if (d === 1 && ok.kern.length >= 8 && (!r.plz || !ok.plz || r.plz === ok.plz)) {
      kandidaten.push({ o, d });
    }
  }
  const exakt = kandidaten.filter((k) => k.d === 0);
  if (exakt.length === 1) return exakt[0].o;
  if (exakt.length === 0 && kandidaten.length === 1) return kandidaten[0].o;

  return null;
}

/**
 * Verträge der objektbezogenen Sparten den KundenObjekten zuordnen —
 * Risikoanschrift → Adress-Slug; greift der nicht (blau-Bestand ohne
 * strukturierte Adresse), fällt die Zuordnung auf den weichen
 * Risiko-Freitext-Abgleich zurück. Der Vertrag bleibt zusätzlich in der
 * Gesamtübersicht (genau die geforderte DOPPELdarstellung, keine Umhängung).
 *
 * @param {Array<{_id?:any, sparte?:string, risikoAnschrift?:object}>} vertraege
 * @param {Array<{adressSlug:string, adressSlugSchwach?:string}>} objekte
 * @returns {{jeObjekt: Map<string, object[]>, ohneObjekt: object[]}}
 */
export function policenZuordnen(vertraege, objekte) {
  const jeObjekt = new Map();
  const ohneObjekt = [];

  for (const v of vertraege ?? []) {
    if (!POLICEN_KEYS.has(String(v?.sparte ?? ''))) continue;
    const k = objektSchluessel(policenAnschrift(v));
    let treffer = k.stark
      ? (objekte ?? []).find(
          (o) => o.adressSlug === k.stark || (k.schwach && o.adressSlugSchwach === k.schwach)
        )
      : null;
    if (!treffer) treffer = risikoTreffer(v, objekte);
    if (!treffer) {
      ohneObjekt.push(v);
      continue;
    }
    if (!jeObjekt.has(treffer.adressSlug)) jeObjekt.set(treffer.adressSlug, []);
    jeObjekt.get(treffer.adressSlug).push(v);
  }

  return { jeObjekt, ohneObjekt };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Teil 6 (Vorgriff, reine Logik): Besitz-Bestätigung + Grundbuch-Namensabgleich
   ═══════════════════════════════════════════════════════════════════════════ */

export const BESTAETIGUNG_STATUS = ['offen', 'broker', 'grundbuch'];

/** Rang: eine stärkere Bestätigung wird nie durch eine schwächere ersetzt. */
const BESTAETIGUNG_RANG = { offen: 0, broker: 1, grundbuch: 2 };

/**
 * Statuswechsel der Besitz-Bestätigung.
 *
 * Erlaubt sind nur Aufwertungen (offen→broker, offen→grundbuch,
 * broker→grundbuch). Rückstufungen lehnt die Logik ab — eine erteilte
 * Bestätigung verschwindet nicht durch einen späteren Lauf oder Fehlklick
 * (Rücknahme bewusst nur manuell in der DB, Muster KundeBruecke).
 *
 * @param {{status?:string}|null} aktuell
 * @param {{status:string, durch?:string, am?:string, dokumentId?:string}} neu
 * @returns {{ok:true, besitzBestaetigt:object}|{ok:false, grund:string}}
 */
export function bestaetigungSetzen(aktuell, neu) {
  const ziel = String(neu?.status ?? '');
  if (!BESTAETIGUNG_STATUS.includes(ziel)) {
    return { ok: false, grund: `Unbekannter Status „${ziel}"` };
  }
  const von = String(aktuell?.status ?? 'offen');
  if (BESTAETIGUNG_RANG[ziel] < (BESTAETIGUNG_RANG[von] ?? 0)) {
    return {
      ok: false,
      grund: `Rückstufung ${von} → ${ziel} ist gesperrt (Bestätigungen sind additiv)`
    };
  }

  return {
    ok: true,
    besitzBestaetigt: {
      status: ziel,
      am: String(neu?.am ?? ''),
      durch: String(neu?.durch ?? ''),
      dokumentId: String(neu?.dokumentId ?? '')
    }
  };
}

/**
 * Grundbuch-Gegencheck (A4): Namensabgleich Abt. I (Eigentümer) gegen die
 * Kundennamen. Ein Treffer verlangt den NACHNAMEN im Text und — wenn ein
 * Vorname übergeben wurde — auch diesen (konservativ; „Müller" allein soll
 * bei „Erika Müller" im Grundbuch nicht Thomas Müller bestätigen).
 * Bei Nichtübereinstimmung bleibt der Status 'offen' — KEINE Auto-Ablehnung;
 * Formulierungen mit Außenwirkung erst nach jur. Freigabe.
 *
 * @param {string} abt1Text  ausgelesener Text der Abteilung I
 * @param {Array<{vorname?:string, nachname?:string}|string>} namen
 * @returns {{passt:boolean, treffer:string[], geprueft:number}}
 */
export function grundbuchNamenMatch(abt1Text, namen) {
  const heuhaufen = kennung(abt1Text);
  const treffer = [];
  let geprueft = 0;

  for (const n of namen ?? []) {
    const vor = kennung(typeof n === 'string' ? '' : (n?.vorname ?? ''));
    const nach = kennung(typeof n === 'string' ? n : (n?.nachname ?? ''));
    if (nach.length < 3) continue; // zu kurz, kollisionsträchtig
    geprueft += 1;
    if (!heuhaufen.includes(nach)) continue;
    if (vor && !heuhaufen.includes(vor)) continue;
    treffer.push(typeof n === 'string' ? n : [n?.vorname, n?.nachname].filter(Boolean).join(' '));
  }

  return { passt: treffer.length > 0, treffer, geprueft };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Eigentümerwechsel (Martin 21.08.2026): „ändere ich den Eigentümer eines
   objektes muss es aus dem Bestand des Mandanten verschwinden und in dem
   anderen ausgewählten Kunden erscheinen, es muss aber als Projekt des Kunden
   bei dem es zunächst erschien stehen"
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Wirksame Objektart je Betrachter-Akte. Das Dokument bleibt in der Akte
 * verankert, in der es importiert wurde (kundeId) — verschoben wird nur die
 * DARSTELLUNG: trägt das Objekt einen fremden Eigentümer, führt dessen Akte
 * es als Bestandsobjekt und die Ursprungsakte nur noch als Projekt.
 *
 * @param {{kundeId?:string, eigentuemer?:{kundeId?:string}|null, art?:string}} doc
 * @param {string} betrachterKundeId  Kunden-Id der gerade angezeigten Akte
 * @returns {{art:string, lage:''|'abgegeben'|'uebernommen'}}
 *   lage 'abgegeben'   = Ursprungsakte, Eigentum liegt bei einem anderen Kunden
 *   lage 'uebernommen' = Eigentümer-Akte, Objekt stammt aus fremder Akte
 */
export function eigentuemerLage(doc, betrachterKundeId) {
  const gespeichert = doc?.art === 'bestand' ? 'bestand' : 'projekt';
  const inhaber = String(doc?.kundeId ?? '').trim();
  const eigner = String(doc?.eigentuemer?.kundeId ?? '').trim();
  const betrachter = String(betrachterKundeId ?? '').trim();

  // Kein Eigentümer oder Eigentümer = Akteninhaber → nichts zu verschieben.
  if (!eigner || eigner === inhaber || !betrachter) return { art: gespeichert, lage: '' };
  if (betrachter === inhaber) return { art: 'projekt', lage: 'abgegeben' };
  if (betrachter === eigner) return { art: 'bestand', lage: 'uebernommen' };

  return { art: gespeichert, lage: '' };
}
