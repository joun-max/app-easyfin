// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz / EasyMod — FALLÜBERNAHME aus den anderen Modulen (Datenzugriff).
//
// Auftrag Martin, 30.08.2026 (wörtlich): „in easymod fehlt die übernahme der
// Fälle aus den anderen modulen, man kann nur neu anlegen" · „bei easybiz
// dasselbe".
//
// Vorher gab es genau EINEN Querweg: das ⇄-Symbol in der letzten Spalte der
// Fallliste, das einen biz-Vorgang nach mod (und umgekehrt) kopierte — nackt,
// ohne Antragsteller, und nur zwischen diesen beiden Modulen. Aus EasyBaufi
// oder EasyKredit kam nichts herüber, obwohl dort die Fälle mit den fertig
// erfassten Personen liegen. Genau die will der Berater weiterreichen, wenn aus
// einer Baufinanzierung eine Modernisierung oder eine Kapitalbeschaffung wird.
//
// WAS DIESE DATEI TUT
//   1. `listeFremdVorgaenge` liest die Fälle ALLER Module des Mandanten
//      (baufi · kredit · biz · mod) für die Auswahlliste — read-only.
//   2. `uebernehmeVorgang` legt daraus einen neuen Vorgang im Zielmodul an und
//      nimmt mit, was der Zielakte sonst fehlen würde:
//         • Kopf         Name, Adresse, Bearbeiter
//         • Antragsteller Position 1 und 2 als echte Kopien (bei EasyKredit-
//                        Quellen aus dem flachen `kreditDaten`-Bag gebaut)
//         • Objekt       Immobilie des Quellfalls (nur Ziel 'mod')
//         • Herkunft     workflowState.uebernahme — Rückverweis auf den
//                        Quellfall, gleichzeitig der Dublettenschlüssel
//
// WAS SIE NICHT TUT: den Quellfall anfassen. Die Übernahme ist eine Kopie, kein
// Umzug — der Baufi-Vorgang läuft unverändert weiter. Ebenso wenig kopiert sie
// Darlehen, Dokumente oder Verbindlichkeiten: die hängen an der Fachlogik des
// Quellmoduls und wären im Zielmodul bestenfalls Ballast.
//
// Die Abbildungsregeln (Feldzuordnung, Namensfindung, Herkunftspfad) stehen in
// ./fallUebernahme — rein und ohne Mongo, damit sie ohne Datenbank prüfbar sind
// (scripts/fallUebernahmeAssertions.mjs).
//
// Mandanten-Scoping ist Pflicht (Orgs aus sitzung.server.js) — auch beim
// LESEN der Fremdmodule, sonst wäre die Auswahlliste ein Datenleck über
// Mandantengrenzen hinweg. Seit 30.09.2026 (Martin: Vorgänge in der Org des
// Kunden) über vorgangZugriffFilter: alle eigenen Orgs, dort Besitzer/Agentur.
// Der neue Vorgang entsteht in der Org des QUELLFALLS — Personendaten
// wechseln so nie die Org; die Dublettenprüfung läuft in derselben Org.
// ─────────────────────────────────────────────────────────────────────────────
import AntragstellerModell from '@/server/modelle/Antragsteller';
import CaseModell from '@/server/modelle/Case';
import ImmobilieModell from '@/server/modelle/Immobilie';

import {
  HERKUNFT_PFAD,
  MODUL_LABEL,
  QUELL_MODULE,
  ZIEL_MODULE,
  ZWECK_JE_ZIEL,
  antragstellerAusKreditDaten,
  antragstellerKopie,
  fallName,
  uebernahmeAdresse,
  workflowStateFuerUebernahme
} from './fallUebernahme';
import { vorgangSichtFilter } from './kundenSicht.server';
import { regexAus } from './sitzung.server';

/** Query-Wert → erster Eintrag (Next liefert bei Mehrfachparametern ein Array). */
function ersterWert(v) {
  return Array.isArray(v) ? v[0] : v;
}

function zahl(roh, standard, min, max) {
  const n = Number(ersterWert(roh));
  if (!Number.isFinite(n)) return standard;

  return Math.min(max, Math.max(min, Math.trunc(n)));
}

// ===== 1. Auswahlliste ======================================================

/**
 * GET fremd-faelle — Fälle aller Module des Mandanten für die Übernahme.
 *
 * Query: q, modul (Positivliste QUELL_MODULE), zielModul, limit.
 * Antwort: { data: [{ _id, vorgangsnummer, name, anzeigeName, modul,
 *                     modulLabel, zweck, stage, adresse, bearbeiter,
 *                     updatedAt, antragsteller[], bereitsUebernommen }] }
 *
 * `bereitsUebernommen` ist gesetzt, sobald im Zielmodul schon ein Vorgang mit
 * diesem Quellfall in der Herkunft steht — der Dialog zeigt dann „öffnen"
 * statt „übernehmen", statt die Dublette erst beim Anlegen zu melden.
 */
export async function listeFremdVorgaenge(query, sitz) {
  const q = typeof ersterWert(query.q) === 'string' ? String(ersterWert(query.q)).trim() : '';
  const modul = String(ersterWert(query.modul) ?? '');
  const zielModul = String(ersterWert(query.zielModul) ?? '');
  const limit = zahl(query.limit, 50, 1, 200);

  const basis = {
    hidden: { $ne: true },
    archived: { $ne: true },
    // Antragsturbo-Varianten sind technische Klone eines Pro-Vorgangs und
    // gehören in keine Auswahlliste (siehe Case.turboVariante).
    turboVariante: { $exists: false }
  };
  if (QUELL_MODULE.includes(modul)) {
    basis.modul = modul;
  } else {
    // Ohne Modulfilter alle Quellmodule — aber nie das Zielmodul selbst:
    // mod → mod wäre eine Dublette ohne Gewinn. Die Gegenrichtung
    // (biz → mod) bleibt erlaubt, sie war schon der Sinn des ⇄-Symbols.
    basis.modul = {
      $in: ZIEL_MODULE.includes(zielModul)
        ? QUELL_MODULE.filter((m) => m !== zielModul)
        : QUELL_MODULE
    };
  }
  if (q) {
    const rx = regexAus(q);
    basis.$or = [{ vorgangsnummer: rx }, { name: rx }, { adresse: rx }, { bearbeiter: rx }];
  }
  const zugriff = await vorgangSichtFilter(sitz);
  const filter = { $and: [zugriff, basis] };

  const roh = await CaseModell.find(filter)
    .select(
      'vorgangsnummer name modul zweck stage adresse bearbeiter updatedAt kreditDaten firmaRegister'
    )
    .sort('-updatedAt')
    .limit(limit)
    .lean()
    .exec();

  const ids = roh.map((c) => c._id);
  const ast = ids.length
    ? await AntragstellerModell.find({ caseId: { $in: ids } })
        .select('caseId position vorname nachname firma email telefon')
        .sort({ position: 1 })
        .lean()
        .exec()
    : [];
  const jeCase = new Map();
  for (const a of ast) {
    const k = String(a.caseId);
    if (!jeCase.has(k)) jeCase.set(k, []);
    jeCase.get(k).push(a);
  }

  // Schon übernommene Quellfälle markieren (ein Treffer je Quelle genügt).
  let schonDa = new Set();
  if (ZIEL_MODULE.includes(zielModul) && ids.length) {
    const treffer = await CaseModell.find({
      $and: [
        zugriff,
        { modul: zielModul, [`${HERKUNFT_PFAD}.quellCaseId`]: { $in: ids.map(String) } }
      ]
    })
      .select(HERKUNFT_PFAD)
      .lean()
      .exec();
    schonDa = new Set(
      treffer
        .map((t) => t.workflowState?.uebernahme?.quellCaseId)
        .filter(Boolean)
        .map(String)
    );
  }

  return {
    data: roh.map((c) => {
      const roheAt = jeCase.get(String(c._id)) ?? [];

      return {
        _id: c._id,
        vorgangsnummer: c.vorgangsnummer,
        name: c.name ?? '',
        anzeigeName: fallName(c, roheAt),
        modul: c.modul ?? 'baufi',
        modulLabel: MODUL_LABEL[c.modul ?? 'baufi'] ?? c.modul ?? '',
        zweck: c.zweck ?? '',
        stage: c.stage ?? '',
        adresse: c.adresse ?? '',
        bearbeiter: c.bearbeiter ?? '',
        updatedAt: c.updatedAt,
        antragsteller: roheAt.map((a) => ({
          name: `${a.vorname ?? ''} ${a.nachname ?? ''}`.trim() || a.firma || '',
          email: a.email,
          telefon: a.telefon
        })),
        bereitsUebernommen: schonDa.has(String(c._id))
      };
    })
  };
}

// ===== 2. Übernahme =========================================================

/**
 * POST uebernahme — Quellfall als neuen Vorgang im Zielmodul anlegen.
 *
 * Body: { quelleId, zielModul: 'biz' | 'mod' }
 * Antwort: { caseId, vorgangsnummer, dublette?, herkunft, uebernommen: {…} }
 *
 * Doppelte Übernahmen werden NICHT angelegt: liegt im Zielmodul bereits ein
 * Vorgang mit diesem Quellfall in der Herkunft, kommt dessen Id zurück
 * (`dublette: true`). Der Berater landet dann in der vorhandenen Akte statt in
 * einer zweiten Kopie — ein zweiter Klick auf denselben Fall ist eher ein
 * Versehen als ein Wunsch.
 */
export async function uebernehmeVorgang(body, sitz) {
  const quelleId = String(body?.quelleId ?? '').trim();
  const zielModul = String(body?.zielModul ?? '').trim();

  if (!quelleId) return { status: 400, daten: { error: 'quelleId fehlt' } };
  if (!ZIEL_MODULE.includes(zielModul)) {
    return { status: 400, daten: { error: `zielModul muss ${ZIEL_MODULE.join(' oder ')} sein` } };
  }

  const quelle = await CaseModell.findOne({
    $and: [{ _id: quelleId, modul: { $in: QUELL_MODULE } }, await vorgangSichtFilter(sitz)]
  })
    .lean()
    .exec();
  if (!quelle) return { status: 404, daten: { error: 'Quellvorgang nicht gefunden' } };
  if ((quelle.modul ?? 'baufi') === zielModul) {
    return {
      status: 400,
      daten: { error: `Der Vorgang ist bereits ein ${MODUL_LABEL[zielModul]}-Vorgang.` }
    };
  }

  // Der neue Vorgang entsteht in der Org des Quellfalls (keine Kopie über Orgs).
  const zielOrg = quelle.organizationId ?? sitz.orgOid;

  // Schon einmal übernommen? Dann in die vorhandene Akte zurückgeben.
  const vorhanden = await CaseModell.findOne({
    organizationId: zielOrg,
    modul: zielModul,
    [`${HERKUNFT_PFAD}.quellCaseId`]: String(quelle._id)
  })
    .select('vorgangsnummer')
    .lean()
    .exec();
  if (vorhanden) {
    return {
      status: 200,
      daten: {
        caseId: String(vorhanden._id),
        vorgangsnummer: vorhanden.vorgangsnummer,
        dublette: true
      }
    };
  }

  const gefundene = await AntragstellerModell.find({ caseId: quelle._id })
    .sort({ position: 1 })
    .lean()
    .exec();
  // EasyKredit führt keine Antragsteller-Dokumente — dort wird Position 1 aus
  // dem flachen kreditDaten-Bag gebaut, damit die Zielakte nicht leer ankommt.
  const ausKredit =
    !gefundene.length && quelle.kreditDaten && Object.keys(quelle.kreditDaten).length
      ? antragstellerAusKreditDaten(quelle.kreditDaten)
      : null;
  const quellAntragsteller = gefundene.length ? gefundene : ausKredit ? [ausKredit] : [];

  // 'bestand' vor 'wunsch': die Modernisierung meint das vorhandene Objekt.
  const immobilie = await ImmobilieModell.findOne({ caseId: quelle._id })
    .sort({ typ: 1 })
    .lean()
    .exec()
    .catch(() => null);

  const name = fallName(quelle, quellAntragsteller) || 'Übernommener Vorgang';
  const herkunft = {
    quellCaseId: String(quelle._id),
    quellVorgangsnummer: quelle.vorgangsnummer ?? '',
    quellModul: quelle.modul ?? 'baufi',
    quellModulLabel: MODUL_LABEL[quelle.modul ?? 'baufi'] ?? '',
    zielModul,
    uebernommenAm: new Date().toISOString()
  };

  const basis = {
    name,
    zweck: ZWECK_JE_ZIEL[zielModul],
    stage: 'beratung',
    bearbeiter: quelle.bearbeiter ?? '',
    adresse: uebernahmeAdresse(quelle, immobilie),
    modul: zielModul,
    organizationId: zielOrg,
    ownerUserId: sitz.userOid,
    workflowState: workflowStateFuerUebernahme({
      zielModul,
      herkunft,
      antragsteller: quellAntragsteller,
      immobilie
    }),
    ...(zielModul === 'biz' && quelle.firmaRegister ? { firmaRegister: quelle.firmaRegister } : {})
  };

  // Vorgangsnummer würfeln wie legeVorgangAn (100000–999999, 5 Versuche).
  let erzeugt = null;
  for (let versuch = 0; ; versuch++) {
    const vorgangsnummer = String(100000 + Math.floor(Math.random() * 900000));
    try {
      // eslint-disable-next-line no-await-in-loop
      erzeugt = await CaseModell.create({ ...basis, vorgangsnummer });
      break;
    } catch (e) {
      if (e?.code !== 11000 || versuch >= 4) {
        if (e?.code === 11000) {
          return { status: 409, daten: { error: 'Vorgangsnummer bereits vergeben' } };
        }
        throw e;
      }
    }
  }

  // Antragsteller kopieren. Ein Fehler hier darf die Übernahme nicht verlieren:
  // der Vorgang steht dann, die Personen lassen sich in der Akte nachtragen.
  let kopiert = 0;
  try {
    const kopien = quellAntragsteller
      .filter((a) => [1, 2].includes(Number(a.position)))
      .map((a) => antragstellerKopie(a, erzeugt._id));
    if (kopien.length) {
      await AntragstellerModell.insertMany(kopien, { ordered: false });
      kopiert = kopien.length;
    }
  } catch (e) {
    console.error('[easybiz/uebernahme] Antragsteller-Kopie fehlgeschlagen:', e?.message || e);
  }

  return {
    status: 201,
    daten: {
      caseId: String(erzeugt._id),
      vorgangsnummer: erzeugt.vorgangsnummer,
      name,
      herkunft,
      uebernommen: {
        antragsteller: kopiert,
        objekt: Boolean(immobilie && zielModul === 'mod'),
        firmaRegister: Boolean(basis.firmaRegister)
      }
    }
  };
}
