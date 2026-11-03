// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz ← fynbiz — Import in die Datenbank (NUR aus der API-Route benutzen).
//
// Zwei Betriebsarten, beide mandanten-skopiert über sitzung.server.js:
//   • pruefeBestand()          Dry-Run: welche Sätze gibt es schon? Kein Schreiben.
//   • importiereUnternehmen()  je Satz: Kunde (Geschäftskunde) → Vorgang
//                              (modul 'biz') → Antragsteller Position 1 →
//                              firmaRegister-Snapshot mit quelle 'fynbiz'.
//                              Ist ein Ansprechpartner dabei, kommt er als
//                              Privatkunde auf Position 2.
//
// Fehler EINZELNER Sätze brechen den Lauf nicht ab — jede Zeile bekommt ihr
// eigenes Ergebnis, damit ein Tippfehler in Zeile 7 die Zeilen 8–200 nicht
// verhindert. Es gibt bewusst KEINE Transaktion: die easyhypo-Mongo läuft nicht
// zwingend als Replica-Set, und ein halb angelegter Vorgang ist reparierbar.
// ─────────────────────────────────────────────────────────────────────────────
import CaseModell from '@/server/modelle/Case';
import KundeModell from '@/server/modelle/Kunde';

import {
  antragstellerAusKunde,
  legeKundenAn,
  legeVorgangAn,
  speichereFirmaRegister
} from './datenzugriff.server';
import {
  adresseKurz,
  beziehungAusPosition,
  dublettenSchluessel,
  landKlartext,
  namensSchluessel
} from './fynbizImport';
import { kundenSichtFilter, vorgangSichtFilter } from './kundenSicht.server';

/** Obergrenze je Aufruf — schützt Route und Datenbank vor Riesen-Uploads. */
export const MAX_SAETZE = 300;

const s = (w) => String(w ?? '').trim();

/**
 * Bestehende EasyBiz-Vorgänge des Mandanten als Dublettenschlüssel — über
 * alle eigenen Orgs mit dem Zugriffsfilter der Vorgänge (30.09.2026: Vorgänge
 * liegen in der Org des Kunden). Neuanlagen des Imports bleiben einheitlich
 * in der primären Org (neue Kunden entstehen dort).
 * Verglichen wird über den Namensschlüssel (Rechtsform-frei) plus PLZ aus der
 * Vorgangsadresse — dieselbe Bildung wie im Browser (fynbizImport.js).
 */
async function bestandsSchluessel(sitz) {
  const faelle = await CaseModell.find({ $and: [{ modul: 'biz' }, await vorgangSichtFilter(sitz)] })
    .select('_id name adresse vorgangsnummer firmaRegister.name')
    .lean()
    .exec();

  const index = new Map();
  for (const f of faelle) {
    const name = f.firmaRegister?.name || f.name || '';
    if (!name) continue;
    const plz = (/\b(\d{5})\b/.exec(f.adresse || '') ?? [])[1] ?? '';
    const eintrag = { id: String(f._id), name, vorgangsnummer: f.vorgangsnummer };
    // Zwei Schlüssel: mit PLZ (genauer Treffer) und ohne (Namensgleichheit als Hinweis).
    index.set(`${namensSchluessel(name)}|${plz}`, eintrag);
    if (!index.has(`${namensSchluessel(name)}|`)) index.set(`${namensSchluessel(name)}|`, eintrag);
  }

  return index;
}

/**
 * Dry-Run: markiert je Satz, ob es dazu schon einen Vorgang gibt.
 *
 * @returns {{treffer: Array<{index:number, vorhanden:object|null, genau:boolean}>,
 *            bestand:number}}
 */
export async function pruefeBestand(unternehmen, sitz) {
  const index = await bestandsSchluessel(sitz);
  const treffer = (unternehmen ?? []).map((u, i) => {
    const genau = index.get(dublettenSchluessel(u));
    const nurName = index.get(`${namensSchluessel(u?.firmenname)}|`);

    return { index: i, vorhanden: genau ?? nurName ?? null, genau: !!genau };
  });

  return { treffer, bestand: index.size };
}

/** Unternehmenssatz → Kundendatensatz (Geschäftskunde) der Suite. */
function kundeAusUnternehmen(u) {
  const kontakte = [];
  if (s(u.email)) kontakte.push({ typ: 'email', wert: s(u.email), label: 'Geschäftlich' });
  if (s(u.telefon)) kontakte.push({ typ: 'telefon', wert: s(u.telefon), label: 'Geschäftlich' });
  if (s(u.webseite)) kontakte.push({ typ: 'website', wert: s(u.webseite), label: 'Geschäftlich' });

  const adressen =
    s(u.strasse) || s(u.ort)
      ? [
          {
            art: 'Geschäftlich',
            strasse: s(u.strasse),
            nr: s(u.hausnummer),
            plz: s(u.plz),
            ort: s(u.ort),
            land: landKlartext(u.land)
          }
        ]
      : [];

  return {
    kundentyp: 'geschaeftskunde',
    anrede: 'Firma',
    nachname: s(u.firmenname),
    firmenname: s(u.firmenname),
    rechtsform: s(u.rechtsform),
    hrNummer: s(u.hrNummer),
    ustId: s(u.ustId),
    webseite: s(u.webseite),
    branche: s(u.branche),
    gruendungsdatum: s(u.gruendungsdatum),
    mitarbeiterAnzahl: s(u.mitarbeiter) || undefined,
    kontakte,
    adressen
  };
}

/** Ansprechpartner → Privatkunde (nur wenn Nachname oder E-Mail vorliegen). */
function kundeAusAnsprechpartner(ap, u) {
  const kontakte = [];
  if (s(ap.email)) kontakte.push({ typ: 'email', wert: s(ap.email), label: 'Privat' });
  if (s(ap.telefon)) kontakte.push({ typ: 'telefon', wert: s(ap.telefon), label: 'Privat' });

  // Privatanschrift nur übernehmen, wenn sie im Export stand — es wird KEINE
  // Adresse erfunden (die Firmenanschrift ist nicht die Wohnanschrift).
  const adressen = s(ap.strasse)
    ? [
        {
          art: 'Hauptwohnsitz',
          strasse: s(ap.strasse),
          nr: s(ap.hausnummer),
          plz: s(ap.plz),
          ort: s(ap.ort),
          land: landKlartext(u?.land)
        }
      ]
    : [];

  return {
    kundentyp: 'privatkunde',
    anrede: s(ap.anrede),
    vorname: s(ap.vorname),
    nachname: s(ap.nachname) || s(ap.email),
    geburtsdatum: s(ap.geburtsdatum),
    geburtsort: s(ap.geburtsort),
    beruf: s(ap.position),
    arbeitgeber: s(u?.firmenname),
    branche: s(u?.branche),
    beziehungGeschaeftstaetigkeit: beziehungAusPosition(ap.position),
    kontakte,
    adressen
  };
}

/**
 * Snapshot für Case.firmaRegister — gleiche Feldnamen wie der openregister-Satz
 * (FirmaDetailDialog/Firmenwert lesen daraus), aber mit `quelle: 'fynbiz'`
 * gekennzeichnet: es ist KEIN Handelsregisterauszug, sondern ein Importstand.
 */
function registerAusImport(u, dateiname) {
  const ortZeile = [s(u.plz), s(u.ort)].filter(Boolean).join(' ');

  return {
    name: s(u.firmenname),
    rechtsform: s(u.rechtsform),
    hrNummer: s(u.hrNummer),
    strasse: [s(u.strasse), s(u.hausnummer)].filter(Boolean).join(' '),
    plzOrt: ortZeile,
    sitz: ortZeile,
    gruendung: s(u.gruendungsdatum),
    gegenstand: s(u.branche),
    quelle: 'fynbiz',
    quelleDatei: s(dateiname),
    fynbiz: {
      fremdId: s(u.fremdId),
      status: s(u.status),
      produkt: s(u.produkt),
      betrag: Number.isFinite(u.betrag) ? u.betrag : null,
      laufzeit: u.laufzeit ?? null,
      zwecke: Array.isArray(u.zwecke) ? u.zwecke : [],
      sektor: s(u.sektor),
      notiz: s(u.notiz)
    },
    abgefragtAm: new Date().toISOString()
  };
}

/**
 * Import ausführen.
 *
 * @param {Array}  unternehmen  Sätze aus leseUnternehmen() (Feld `unternehmen`)
 * @param {object} sitz         Sitzung (Mandant)
 * @param {{dateiname?:string, mitAnsprechpartner?:boolean}} opt
 * @returns {{angelegt:number, uebersprungen:number, fehlerhaft:number, zeilen:Array}}
 */
export async function importiereUnternehmen(unternehmen, sitz, opt = {}) {
  const liste = (unternehmen ?? []).slice(0, MAX_SAETZE);
  const { mitAnsprechpartner = true, dateiname = '' } = opt;
  const zeilen = [];

  for (let i = 0; i < liste.length; i++) {
    const u = liste[i] ?? {};
    const name = s(u.firmenname);
    if (!name) {
      zeilen.push({ index: i, firmenname: '', status: 'fehler', meldung: 'Firmenname fehlt' });
      continue;
    }

    try {
      const kundeRes = await legeKundenAn(kundeAusUnternehmen(u), sitz);
      if (kundeRes.status !== 201) {
        zeilen.push({
          index: i,
          firmenname: name,
          status: 'fehler',
          meldung: kundeRes.daten?.error || `Kundenanlage fehlgeschlagen (${kundeRes.status})`
        });
        continue;
      }
      const kunde = kundeRes.daten;

      const vorgangRes = await legeVorgangAn(
        { name, bearbeiter: kunde.vermittler || sitz.name || '', adresse: adresseKurz(u) },
        sitz
      );
      if (vorgangRes.status !== 201) {
        zeilen.push({
          index: i,
          firmenname: name,
          status: 'fehler',
          meldung: vorgangRes.daten?.error || `Vorgang nicht angelegt (${vorgangRes.status})`
        });
        continue;
      }
      const vorgang = vorgangRes.daten;
      const caseId = String(vorgang._id);

      // Firma auf Position 1 (wie in der manuellen Anlage bei Geschäftskunden).
      await antragstellerAusKunde(caseId, { kundeId: String(kunde._id), position: 1 }, sitz).catch(
        () => null
      );

      // Ansprechpartner auf Position 2 — nur mit echten Personendaten.
      if (mitAnsprechpartner && u.ansprechpartner) {
        const apRes = await legeKundenAn(kundeAusAnsprechpartner(u.ansprechpartner, u), sitz).catch(
          () => null
        );
        if (apRes?.status === 201) {
          await antragstellerAusKunde(
            caseId,
            { kundeId: String(apRes.daten._id), position: 2 },
            sitz
          ).catch(() => null);
        }
      }

      await speichereFirmaRegister(caseId, registerAusImport(u, dateiname), sitz).catch(() => null);

      zeilen.push({
        index: i,
        firmenname: name,
        status: 'angelegt',
        caseId,
        vorgangsnummer: vorgang.vorgangsnummer
      });
    } catch (fehler) {
      zeilen.push({
        index: i,
        firmenname: name,
        status: 'fehler',
        meldung: fehler?.message || 'Unbekannter Fehler'
      });
    }
  }

  return {
    angelegt: zeilen.filter((z) => z.status === 'angelegt').length,
    uebersprungen: Math.max(0, (unternehmen?.length ?? 0) - liste.length),
    fehlerhaft: zeilen.filter((z) => z.status === 'fehler').length,
    zeilen
  };
}

/** Zusatzinfo für den Dialog: wie viele Geschäftskunden führt der Mandant? */
export async function zaehleGeschaeftskunden(sitz) {
  return KundeModell.countDocuments({
    $and: [{ kundentyp: 'geschaeftskunde' }, await kundenSichtFilter(sitz)]
  }).exec();
}
