// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — objektbezogene Dokumente automatisch an die Immobilie legen.
//
// MARTINS AUFTRAG (verbatim, 20.08.2026): „wenn du in easydocs Grundbuchauszüge
// sicherungszweckerklärungen erkennst, dann bitte füge sie automatisch in
// easybaufi pro in das jeweilige korrekte Immobilienfeld ein, wie auch in die
// Kundenakte"
//
// Läuft im Anschluss an die KI-Auslesung (KiAuslesenButton → /api/easydocs/
// ki-auslesen, dort liefert das Schema seit heute `immobilie` = die im Dokument
// benannte Objekt-/Pfandanschrift). Diese Datei ist die reine Logik dazu —
// ohne React, ohne Netz, geprüft in scripts/immoDokumenteAssertions.mjs.
//
// ── ZWEI ABLAGEN, EIN PLAN ──────────────────────────────────────────────────
//   Pro-Akte     proAnalyse.finanzierungsobjektZusatz.dokumente[] bzw.
//                proAnalyse.objektZusatz[<i>].dokumente[] — derselbe
//                Objekt-Anker, den Abt2Grundbuch.jsx und die Objekt-Zentrale
//                (immoRef 'finanzierungsobjekt'/'bestand.<i>') schon benutzen.
//                Gespeichert wird über die BESTEHENDE show→save-Pipeline des
//                Auslese-Buttons — kein zweiter Speicherweg.
//   Kundenakte   je Eintrag ein Satz für POST /api/vertraege/
//                kundenobjekt-unterlagen, der das KundenObjekt der
//                Objekt-Zentrale über den Adress-Slug findet (Annahme A1) und
//                unterlagen[] anhängt.
//
// ── ZUORDNUNGSREGEL (nichts raten) ──────────────────────────────────────────
// Kandidaten sind die Objekte des Falls (sammleFallObjekte: Finanzierungs-
// objekt + Bestandsimmobilien). Zugeordnet wird:
//   1. über die Adresse aus dem DOKUMENT (objektSchluessel stark ODER schwach),
//      wenn sie GENAU EIN Objekt trifft;
//   2. ohne Dokument-Adresse nur dann, wenn der Fall GENAU EIN Objekt hat —
//      dann ist „das jeweilige korrekte Immobilienfeld" eindeutig.
// Alles andere (Adresse trifft nichts oder mehrere, mehrere Objekte ohne
// Adresse) wird NICHT abgelegt, sondern als Hinweis benannt — ein falsch
// zugeordneter Grundbuchauszug wäre schlimmer als ein unzugeordneter.
// ─────────────────────────────────────────────────────────────────────────────

import { sammleFallObjekte } from '../vertraege/kundenObjekte.server.js';
import { objektSchluessel } from '../../views/pages/customers/projekte/projektGruppierung.js';

/** Anzeigenamen der automatisch abgelegten Typen. */
export const IMMO_DOKUMENT_TYPEN = {
  grundbuchauszug: 'Grundbuchauszug',
  sze: 'Sicherungszweckerklärung',
  /* Martin 24.08.2026: „immobiliendarlehensverträge müssen immer den richtigen
     bestandsobjekten zusortiert werden" und „jahreskontoauszüge auch den
     richtigen anschriften". Beide nennen das Objekt zuverlässig — der
     Darlehensvertrag als Investitionsort/Objektanschrift, der Jahreskontoauszug
     über das beliehene Objekt. Die Zuordnung bleibt wie gehabt streng: nur bei
     GENAU EINEM Adresstreffer, sonst bleibt das Dokument unzugeordnet. */
  darlehensvertrag: 'Immobiliendarlehensvertrag',
  jahreskontoauszug: 'Jahreskontoauszug'
};

/** Text tolerant lesen. */
function text(wert) {
  return String(wert ?? '').trim();
}

/**
 * Erkannten dokumentTyp der KI auf die zwei Auto-Ablage-Typen abbilden.
 * Tolerant gegen Schreibvarianten („Grundbuch-Auszug", „SZE", „Sicherungs-
 * zweckerklärung (weit)") — aber NUR diese zwei Typen; alles andere → null.
 *
 * @returns {'grundbuchauszug'|'sze'|null}
 */
export function immoDokumentTyp(dokumentTyp) {
  const norm = text(dokumentTyp)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z]/g, '');

  if (!norm) return null;
  if (norm.includes('grundbuch')) return 'grundbuchauszug';
  if (norm.includes('sicherungszweck') || norm === 'sze') return 'sze';
  // Jahreskontoauszug VOR dem Darlehensvertrag prüfen: er heißt oft
  // „Jahreskontoauszug Darlehen" und würde sonst als Vertrag gelten.
  if (norm.includes('jahreskonto') || norm.includes('jahresauszug')) return 'jahreskontoauszug';
  // Nur IMMOBILIEN-Darlehen: ein PKW- oder Konsumentenkredit hat kein
  // Bestandsobjekt und darf hier nie einsortiert werden.
  if (
    (norm.includes('darlehensvertrag') || norm.includes('darlehensurkunde')) &&
    !norm.includes('pkw') &&
    !norm.includes('auto') &&
    !norm.includes('konsum') &&
    !norm.includes('raten')
  ) {
    return 'darlehensvertrag';
  }

  return null;
}

/** KI-Adresse (immobilie aus ki-auslesen) auf die Slug-Feldnamen bringen. */
export function kiAdresse(immobilie) {
  return {
    strasse: text(immobilie?.strasse),
    hausnr: text(immobilie?.hausnummer ?? immobilie?.hausnr),
    plz: text(immobilie?.plz),
    ort: text(immobilie?.ort)
  };
}

/**
 * Zielobjekt bestimmen (Zuordnungsregel siehe Kopf).
 *
 * @param {Array} kandidaten  sammleFallObjekte(application)
 * @param {object|null} immobilie  KI-Objektangaben aus dem Dokument
 * @returns {{ziel:object|null, grund:string}}
 */
export function zielObjekt(kandidaten, immobilie) {
  const liste = Array.isArray(kandidaten) ? kandidaten : [];

  if (!liste.length) return { ziel: null, grund: 'Der Fall führt kein Objekt mit Anschrift.' };

  const adresse = kiAdresse(immobilie);
  const gesucht = objektSchluessel(adresse);

  if (gesucht.stark || gesucht.schwach) {
    const treffer = liste.filter((k) => {
      const s = objektSchluessel(k?.adresse ?? {});

      return (
        (gesucht.stark && s.stark && s.stark === gesucht.stark) ||
        (gesucht.schwach && s.schwach && s.schwach === gesucht.schwach)
      );
    });

    if (treffer.length === 1) return { ziel: treffer[0], grund: 'adresse' };
    if (treffer.length > 1) {
      return { ziel: null, grund: `Anschrift trifft ${treffer.length} Objekte des Falls.` };
    }

    return {
      ziel: null,
      grund: `Die Objektanschrift aus dem Dokument (${[adresse.strasse, adresse.hausnr]
        .filter(Boolean)
        .join(' ')}) gehört zu keinem Objekt dieses Falls.`
    };
  }

  if (liste.length === 1) return { ziel: liste[0], grund: 'einzelobjekt' };

  return {
    ziel: null,
    grund: 'Das Dokument nennt keine Objektanschrift und der Fall führt mehrere Objekte.'
  };
}

/** Ablage-Eintrag, wie er in Pro UND Kundenakte gespeichert wird. */
export function ablageEintrag(
  { typ, name, fallId, slotId, mediaUrl, mediaPath, immobilie },
  jetztIso
) {
  return {
    typ,
    name: text(name) || IMMO_DOKUMENT_TYPEN[typ] || 'Dokument',
    quelle: 'easydocs-ki',
    fallId: text(fallId),
    slotId: text(slotId),
    mediaUrl: text(mediaUrl),
    mediaPath: text(mediaPath),
    grundbuch: {
      amtsgericht: text(immobilie?.grundbuchAmtsgericht),
      blatt: text(immobilie?.grundbuchBlatt),
      gemarkung: text(immobilie?.gemarkung)
    },
    am: text(jetztIso)
  };
}

/** Dublettenschlüssel einer Ablage (derselbe Slot desselben Typs nur einmal). */
function ablageSchluessel(e) {
  return [text(e?.typ), text(e?.slotId) || text(e?.name).toLowerCase()].join('|');
}

/**
 * proAnalyse mit einem Dokument-Eintrag am richtigen Objekt-Anker — immutable,
 * idempotent, und die VORHANDENE Form von objektZusatz (Array oder Objekt mit
 * Zahlenschlüsseln, beides ist im Bestand) bleibt erhalten. Existiert noch
 * nichts, wird die Objekt-Form gewählt — ein Array bis Index n legte n leere
 * Plätze an.
 */
export function proMitDokument(proAnalyse, immoRef, eintrag) {
  const basis = proAnalyse && typeof proAnalyse === 'object' ? proAnalyse : {};
  const ref = text(immoRef);

  const anhaengen = (zusatz) => {
    const vorhanden = Array.isArray(zusatz?.dokumente) ? zusatz.dokumente : [];

    if (vorhanden.some((d) => ablageSchluessel(d) === ablageSchluessel(eintrag))) return zusatz;

    return { ...(zusatz ?? {}), dokumente: [...vorhanden, eintrag] };
  };

  if (ref === 'finanzierungsobjekt') {
    return {
      ...basis,
      finanzierungsobjektZusatz: anhaengen(basis.finanzierungsobjektZusatz)
    };
  }

  const index = /^bestand\.(\d+)$/.exec(ref)?.[1];

  if (index === undefined) return basis;

  const zusatz = basis.objektZusatz;

  if (Array.isArray(zusatz)) {
    const neu = [...zusatz];

    neu[Number(index)] = anhaengen(neu[Number(index)]);

    return { ...basis, objektZusatz: neu };
  }

  return {
    ...basis,
    objektZusatz: { ...(zusatz ?? {}), [index]: anhaengen(zusatz?.[index]) }
  };
}

/**
 * Gesamtplan eines Auslese-Laufs: erkannte Grundbuchauszüge/SZE den Objekten
 * zuordnen, Pro-Ablage aufbauen, Kundenakte-Sätze sammeln.
 *
 * @param {object} args
 * @param {object} args.application  Vollakte (show), liefert Objekte + proAnalyse
 * @param {Array}  args.ergebnisse   Auslese-Ergebnisse ({name, dokumentTyp,
 *                                   immobilie, slotId, mediaUrl, mediaPath})
 * @param {string} args.fallId
 * @param {string} [args.jetztIso]   injizierbar für Assertions
 * @returns {{proAnalyse:object, geaendert:boolean, kundenakte:Array,
 *            abgelegt:Array, hinweise:Array<string>}}
 */
export function planeImmoAblage({ application, ergebnisse, fallId, jetztIso }) {
  const kandidaten = sammleFallObjekte(application ?? {});
  const zeit = text(jetztIso) || new Date().toISOString();

  let proAnalyse =
    application?.proAnalyse && typeof application.proAnalyse === 'object'
      ? application.proAnalyse
      : {};
  const vorher = proAnalyse;
  const kundenakte = [];
  const abgelegt = [];
  const hinweise = [];

  (Array.isArray(ergebnisse) ? ergebnisse : []).forEach((e) => {
    const typ = immoDokumentTyp(e?.dokumentTyp);

    if (!typ) return;

    const label = IMMO_DOKUMENT_TYPEN[typ];
    const { ziel, grund } = zielObjekt(kandidaten, e?.immobilie);

    if (!ziel) {
      hinweise.push(`${label} „${text(e?.name) || 'unbenannt'}": ${grund}`);

      return;
    }

    const eintrag = ablageEintrag(
      {
        typ,
        name: e?.name,
        fallId,
        slotId: e?.slotId,
        mediaUrl: e?.mediaUrl,
        mediaPath: e?.mediaPath,
        immobilie: e?.immobilie
      },
      zeit
    );

    proAnalyse = proMitDokument(proAnalyse, ziel.immoRef, eintrag);
    kundenakte.push({ ...eintrag, immoRef: ziel.immoRef, adresse: ziel.adresse });
    abgelegt.push({ typ, name: eintrag.name, immoRef: ziel.immoRef });
  });

  return {
    proAnalyse,
    geaendert: proAnalyse !== vorher,
    kundenakte,
    abgelegt,
    hinweise
  };
}
