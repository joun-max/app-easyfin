// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — Schnell-Zuordnung: Eingangskorb-Dokumente in ihre Fächer.
//
// MARTINS AUFTRAG (20.08.2026): „dann immer alle importierten dokumente den
// kategorien zuordnen" — nach dem EP2-Import lagen 128 Dokumente unter „Nicht
// kategorisiert", und die Zuordnung war reine Handarbeit (Ziehen je Dokument).
//
// Die TYPBESTIMMUNG macht /api/easydocs/schnell-zuordnen (Bibi-Wissen → Haiku,
// Kostenmodell im Routen-Kopf). Diese Datei plant, WOHIN das Ergebnis führt —
// ohne React und ohne Netz, geprüft in scripts/schnellZuordnungAssertions.mjs:
//
//   zielFuerErgebnis()  presetId + applicant → vorhandener Slot ODER
//                       Anlege-Auftrag (createEp2DocumentSlot-Nutzlast,
//                       identisch zum Zug aus unterlagenSync.planeZuege)
//                       ODER „offen" mit benanntem Grund.
//
// ── NICHTS RATEN ────────────────────────────────────────────────────────────
// Bei ZWEI Antragsteller-Sektionen und applicant 'unbekannt' bleibt das
// Dokument liegen — anders als beim Interview-Zug (dort entstehen nur leere
// Fächer) würde hier ein DOKUMENT falsch einsortiert; das wäre in einer
// Kreditakte schlimmer als Handarbeit. Gleiches gilt für mehrere Objekt-
// Sektionen ohne Objektbezug — seit 21.08. liefert die Route dafür `objekt`
// (Adresse auf dem Dokument, wörtlich gegen die Sektionsnamen validiert),
// womit z. B. Bestandsdarlehen ihr Objekt finden (Martins Befund: „Darlehen
// wurde nicht den einzelnen objekten zusortiert").
// ─────────────────────────────────────────────────────────────────────────────

/** Text tolerant lesen. */
function text(wert) {
  return String(wert ?? '').trim();
}

/** Sektionen eines Katalogtyps in Listenreihenfolge (Muster unterlagenSync). */
function sektionenVomTyp(typ, gruppen) {
  return (Array.isArray(gruppen) ? gruppen : []).filter((g) => g && String(g.type ?? '') === typ);
}

/** Slot mit dieser preset.id in einer Gruppe (Feldformen defensiv). */
export function findeSlot(gruppe, presetId) {
  const gesucht = text(presetId);

  return (
    (gruppe?.documentSlots ?? []).find(
      (s) => text(s?.preset?.id ?? s?.presetId ?? s?.key) === gesucht
    ) ?? null
  );
}

/**
 * Ziel für ein Typbestimmungs-Ergebnis.
 *
 * @param {object} args
 * @param {string} args.presetId     Katalogtreffer der Route
 * @param {string} args.katalogName  Anzeigename des Presets
 * @param {string} args.katalogTyp   'antragsteller' | 'immobile' | 'vorhaben' | …
 * @param {string} args.applicant    'firstApplicant' | 'secondApplicant' | 'unbekannt'
 * @param {string} [args.objekt]     Sektionsname des erkannten Objekts oder 'unbekannt'
 * @param {Array}  args.gruppen      Unterlagenliste (Redux document.documentList)
 * @returns {{art:'slot', slotId:string, gruppeName:string}
 *         | {art:'anlegen', gruppeId:string, gruppeName:string,
 *            nutzlast:{categoryId:string, customerSlotGroupId:string,
 *                      preset:{id:string, name:string}}}
 *         | {art:'offen', grund:string}}
 */
export function zielFuerErgebnis({
  presetId,
  katalogName,
  katalogTyp,
  applicant,
  objekt,
  gruppen
}) {
  const preset = text(presetId);
  const typ = text(katalogTyp);

  if (!preset || !typ) return { art: 'offen', grund: 'kein sicherer Katalogtreffer' };

  const kandidaten = sektionenVomTyp(typ, gruppen);

  if (!kandidaten.length) {
    return { art: 'offen', grund: `Unterlagenliste hat keine Sektion vom Typ „${typ}"` };
  }

  let gruppe = null;

  if (kandidaten.length === 1) {
    gruppe = kandidaten[0];
  } else if (typ === 'antragsteller') {
    // firstApplicant = AT1 = erste Antragsteller-Sektion (Reihenfolge-Regel
    // wie unterlagenSync.findeZielGruppe; AT1 ist fachlich der Antragsteller
    // mit dem höheren Einkommen).
    const rang = applicant === 'firstApplicant' ? 0 : applicant === 'secondApplicant' ? 1 : -1;

    if (rang >= 0 && kandidaten[rang]) gruppe = kandidaten[rang];
  } else {
    // Mehrere Objekt-/Vorhaben-Sektionen: der von der Route gelieferte
    // Objektbezug (Adresse AUF dem Dokument, dort bereits wörtlich gegen die
    // mitgegebenen Namen validiert) muss GENAU eine Sektion treffen.
    const gesucht = text(objekt).toLowerCase();

    if (gesucht && gesucht !== 'unbekannt') {
      const treffer = kandidaten.filter((k) => text(k?.name).toLowerCase() === gesucht);

      if (treffer.length === 1) gruppe = treffer[0];
    }
  }

  if (!gruppe) {
    return {
      art: 'offen',
      grund:
        typ === 'antragsteller'
          ? 'Antragsteller nicht eindeutig — Dokument nennt keinen der Namen'
          : `mehrere Sektionen vom Typ „${typ}" — Objektbezug nicht bestimmbar`
    };
  }

  const slot = findeSlot(gruppe, preset);

  if (slot?.id) {
    return { art: 'slot', slotId: String(slot.id), gruppeName: text(gruppe.name) };
  }

  return {
    art: 'anlegen',
    gruppeId: String(gruppe.id ?? ''),
    gruppeName: text(gruppe.name),
    nutzlast: {
      categoryId: typ,
      customerSlotGroupId: String(gruppe.id ?? ''),
      preset: { id: preset, name: text(katalogName) || preset }
    }
  };
}

/**
 * Bilanz eines Zuordnungslaufs für die Rückmeldung.
 *
 * @param {Array<{status:'zugeordnet'|'offen'|'fehler', name:string, grund?:string}>} ergebnisse
 */
export function zuordnungsBilanz(ergebnisse) {
  const liste = Array.isArray(ergebnisse) ? ergebnisse : [];
  const zugeordnet = liste.filter((e) => e?.status === 'zugeordnet').length;
  const offen = liste.filter((e) => e?.status === 'offen').length;
  const fehler = liste.filter((e) => e?.status === 'fehler').length;

  let meldung;

  if (!liste.length) meldung = 'Kein Dokument im Eingangskorb';
  else if (zugeordnet === liste.length) {
    meldung = `${zugeordnet} Dokument${zugeordnet === 1 ? '' : 'e'} automatisch zugeordnet`;
  } else {
    meldung =
      `${zugeordnet} von ${liste.length} Dokumenten zugeordnet` +
      (offen ? `, ${offen} bleiben zur Handarbeit im Eingangskorb` : '') +
      (fehler ? `, ${fehler} mit Fehler` : '');
  }

  return { gesamt: liste.length, zugeordnet, offen, fehler, meldung };
}

/**
 * Kette Zuordnen → Auslesen → Abhaken (Martin 01.10.2026: „bau die Kette
 * ein"): aus der Ergebnisliste eines Zuordnungslaufs die frisch befüllten
 * Fächer herausziehen, die anschließend per KI ausgelesen werden sollen.
 * Je Fach EIN Eintrag (zwei Dokumente im selben Fach ⇒ ein Lauf), nur mit
 * bekannter Slot-Id; der Antragsteller folgt der Zuordnung, Unbekanntes geht
 * an AT1 (gleiche Regel wie „Alle auslesen" für Nicht-Antragsteller-Sektionen).
 *
 * @param {Array<{status:string, slotId?:string, katalogName?:string, name:string, applicant?:string}>} ergebnisse
 * @returns {Array<{slotId:string, name:string, applicant:'firstApplicant'|'secondApplicant'}>}
 */
export function faecherFuerAuslese(ergebnisse) {
  const liste = Array.isArray(ergebnisse) ? ergebnisse : [];
  const jeSlot = new Map();
  for (const e of liste) {
    const slotId = text(e?.slotId);
    if (e?.status !== 'zugeordnet' || !slotId || jeSlot.has(slotId)) continue;
    jeSlot.set(slotId, {
      slotId,
      name: text(e?.katalogName) || text(e?.name) || 'Dokument',
      applicant: e?.applicant === 'secondApplicant' ? 'secondApplicant' : 'firstApplicant'
    });
  }

  return [...jeSlot.values()];
}
