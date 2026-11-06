// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — EP2-Dokumente hereinholen (Import-Gegenstück zum EP2-Upload).
//
// MARTINS AUFTRAG (18.08.2026, wörtlich): „es fehlt der Easydocs dokumente
// download button aus ep2 nicht nur export auch import".
//
// Bisher lief der Weg nur in eine Richtung: Ep2UploadModal schiebt sortierte
// EasyDocs-Unterlagen nach EP2 hoch (POST /documents/{id}/document/ep2-upload).
// Der Rückweg — was in EP2 am Vorgang hängt, hier hereinzuholen — fehlte in der
// Kopfleiste.
//
// Diese Datei ist die reine Logik dazu, ohne React und ohne Netz, damit sie in
// scripts/ep2ImportAssertions.mjs geprüft werden kann. Die Komponente ist
// src/views/pages/easyDocs/template/Ep2ImportModal.jsx.
//
// ── ZWEI IMPORTWEGE, BEWUSST IN DIESER REIHENFOLGE ──────────────────────────
//   1. 'medium' — das Backend hat das EP2-Dokument bereits als Medium in
//      unserem Speicher liegen (mediaId.path ist gesetzt). Dann wird nur der
//      vorhandene Objektschlüssel erneut registriert, exakt wie es
//      CustomerArchive.jsx beim Kopieren aus dem Kundenarchiv tut
//      ({ name, path, fileSize, fileType }). Es wird KEIN Byte bewegt — kein
//      Download, kein zweiter Upload, keine Dublette im Speicher.
//   2. 'blob'   — kein Pfad, aber eine abrufbare URL. Dann muss der Browser die
//      Datei laden und über den normalen Signed-URL-Weg neu ablegen. Teurer und
//      CORS-abhängig, deshalb nur als Rückfallebene.
//   'keiner'    — weder Pfad noch URL: das Dokument ist nicht holbar. Es steht
//      in der Liste, ist aber nicht auswählbar. Lieber sichtbar unbrauchbar als
//      still übersprungen.
//
// ── ES WIRD NICHTS GERATEN ──────────────────────────────────────────────────
// Fehlende Größe bleibt null (Anzeige „—"), fehlendes Datum bleibt null. Ein
// erfundener Wert stünde später unkorrigierbar in der Unterlagenliste.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Ein EP2-Dokument in die Form bringen, mit der Liste und Import arbeiten.
 *
 * Die Rohsätze kommen aus GET /api/easydocs/ep2-import/{caseId} — dem direkten
 * Spiegel der Europace-Unterlagen-API (src/server/ep2/unterlagen.js), seit die
 * Backend-Route get-case-documents nie deployt wurde. Die Europace-v1-Felder
 * heißen `filename`, `anzeigename`, `type`, `size`, `erstellungsdatum`,
 * `vorgangsNummer`; die Route ergänzt `url` (Proxy-Pfad, NICHT die
 * tokenpflichtige Europace-Adresse) und `zugang` (Label des EP2-Zugangs).
 * Die älteren Backend-Feldnamen (`contentType`, `mediaId`) bleiben als
 * Rückfälle stehen — falls Shivs Backend-Fassung doch noch kommt, liest diese
 * Normalisierung beide Welten.
 *
 * @param {object} roh  Satz aus der EP2-Dokumentenliste
 * @returns {object|null} normalisierter Satz oder null (kein verwertbarer Satz)
 */
export function normalisiereEp2Dokument(roh) {
  if (!roh || typeof roh !== 'object') return null;

  const medium = roh.mediaId && typeof roh.mediaId === 'object' ? roh.mediaId : null;

  const id = ersterWert([roh.id, roh._id, medium?.id, medium?._id]);

  if (!id) return null;

  const name =
    ersterWert([
      roh.filename,
      roh.fileName,
      roh.anzeigename,
      roh.name,
      medium?.name,
      roh.dokumentName
    ]) || 'Unbenanntes Dokument';

  const mediumId = ersterWert([medium?.id, medium?._id]);
  const pfad = ersterWert([medium?.path, medium?.key, roh.path, roh.key]);
  const url = ersterWert([medium?.url, roh.url, roh.downloadUrl]);

  const dok = {
    id: String(id),
    mediumId: mediumId ? String(mediumId) : null,
    name: String(name),
    typ: ersterWert([roh.contentType, roh.type, medium?.fileType, roh.fileType, roh.mimeType]),
    groesse: alsZahl(ersterWert([roh.size, medium?.fileSize, roh.fileSize])),
    datum: ersterWert([roh.erstellungsdatum, roh.createdAt, medium?.createdAt]),
    vorgangsnummer: ersterWert([roh.vorgangsNummer, roh.vorgangsnummer, roh.caseId]),
    zugang: ersterWert([roh.zugang]) || null,
    pfad: pfad ? String(pfad) : null,
    url: url ? String(url) : null,
    roh
  };

  dok.weg = importWeg(dok);

  return dok;
}

/**
 * Ganze Liste normalisieren; unbrauchbare Sätze fallen heraus.
 *
 * @param {Array} liste
 * @returns {Array<object>}
 */
export function normalisiereEp2Liste(liste) {
  if (!Array.isArray(liste)) return [];

  return liste.map(normalisiereEp2Dokument).filter(Boolean);
}

/**
 * Welcher Importweg steht für dieses Dokument offen?
 *
 * @param {object} dok  normalisiertes Dokument
 * @returns {'medium'|'blob'|'keiner'}
 */
export function importWeg(dok) {
  if (!dok) return 'keiner';
  if (dok.pfad) return 'medium';
  if (dok.url) return 'blob';

  return 'keiner';
}

/**
 * Nutzlast für die Registrierung eines bereits im Speicher liegenden Mediums.
 * Baugleich zu CustomerArchive.jsx (moveDocToEasyDocs) — dieselben vier Felder,
 * dieselbe Bedeutung.
 *
 * @param {object} dok  normalisiertes Dokument mit weg === 'medium'
 * @returns {object|null}
 */
export function uploadNutzlast(dok) {
  if (!dok || !dok.pfad) return null;

  return {
    name: dok.name,
    path: dok.pfad,
    fileSize: dok.groesse ?? 0,
    fileType: dok.typ || 'application/pdf'
  };
}

/**
 * Dateiname auf eine vergleichbare Form bringen: Kleinschreibung, Umlaute
 * aufgelöst, Trenn- und Leerzeichen vereinheitlicht. Die Endung bleibt stehen —
 * „Gehalt.pdf" und „Gehalt.jpg" sind zwei verschiedene Dokumente.
 *
 * @param {string} name
 * @returns {string}
 */
export function dateinameNormalisieren(name) {
  if (!name) return '';

  return String(name)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[_\-\s]+/g, ' ')
    .trim();
}

/**
 * Alle Dateinamen einsammeln, die in dieser Unterlagenliste schon liegen — über
 * alle Abschnitte, alle Positionen und alle Seiten hinweg.
 *
 * Die Struktur kommt aus dem Redux-Stand `document.documentList`:
 *   [{ type, documentSlots: [{ id, name, documentPages: [{ mediaId: { name } }] }] }]
 * Gelesen wird defensiv (mehrere mögliche Namensfelder je Seite), weil die
 * Seitensätze je nach Herkunft — Upload, Archivkopie, Portal — unterschiedlich
 * befüllt ankommen.
 *
 * @param {Array} documentList
 * @returns {Set<string>} normalisierte Dateinamen
 */
export function sammleVorhandeneDateinamen(documentList) {
  const namen = new Set();

  if (!Array.isArray(documentList)) return namen;

  documentList.forEach((gruppe) => {
    (gruppe?.documentSlots || []).forEach((slot) => {
      (slot?.documentPages || []).forEach((seite) => {
        const name = ersterWert([
          seite?.mediaId?.name,
          seite?.fileName,
          seite?.name,
          seite?.documentName
        ]);

        if (name) namen.add(dateinameNormalisieren(name));
      });
    });
  });

  return namen;
}

/**
 * Dokumente gegen die vorhandenen Dateinamen halten.
 *
 * Eine Dublette wird NICHT ausgefiltert — sie wird markiert. Ob ein
 * gleichnamiges Dokument wirklich dasselbe ist, entscheidet der Berater;
 * stilles Weglassen würde ein fehlendes Dokument verschleiern.
 *
 * @param {Array<object>} dokumente  normalisierte Dokumente
 * @param {Set<string>} vorhandene   aus sammleVorhandeneDateinamen()
 * @returns {Array<object>} dieselben Sätze mit zusätzlichem Feld `dublette`
 */
export function markiereDubletten(dokumente, vorhandene) {
  const bekannt = vorhandene instanceof Set ? vorhandene : new Set();

  return (dokumente || []).map((dok) => ({
    ...dok,
    dublette: bekannt.has(dateinameNormalisieren(dok?.name))
  }));
}

/**
 * Vorauswahl für die Liste: alles, was holbar und keine Dublette ist. Dubletten
 * bleiben abgewählt — wer sie doch will, hakt sie an.
 *
 * @param {Array<object>} dokumente  markierte Dokumente
 * @returns {Array<string>} IDs
 */
export function vorauswahl(dokumente) {
  return (dokumente || [])
    .filter((dok) => dok?.weg !== 'keiner' && !dok?.dublette)
    .map((dok) => dok.id);
}

/**
 * Sortierung der Liste: neueste zuerst, danach nach Namen. Sätze ohne Datum
 * rutschen ans Ende — sie sind zeitlich nicht einzuordnen und sollen die
 * datierten nicht auseinanderreißen.
 *
 * @param {Array<object>} dokumente
 * @returns {Array<object>} neue, sortierte Liste
 */
export function sortiereEp2Dokumente(dokumente) {
  return [...(dokumente || [])].sort((a, b) => {
    const za = zeitwert(a?.datum);
    const zb = zeitwert(b?.datum);

    if (za !== zb) return zb - za;

    return String(a?.name || '').localeCompare(String(b?.name || ''), 'de');
  });
}

/**
 * Dateigröße für die Anzeige. Ohne Wert bleibt es beim Gedankenstrich — „0 B"
 * wäre eine Aussage, die wir nicht haben.
 *
 * @param {number|string|null} bytes
 * @returns {string}
 */
export function formatiereGroesse(bytes) {
  const zahl = alsZahl(bytes);

  if (zahl === null) return '—';
  if (zahl < 1024) return `${zahl} B`;
  if (zahl < 1024 * 1024) return `${(zahl / 1024).toFixed(1)} KB`;

  return `${(zahl / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Zusammenfassung eines Importlaufs für die Rückmeldung an den Berater.
 *
 * @param {Array<{ok: boolean, name?: string, grund?: string}>} ergebnisse
 * @returns {{gesamt:number, uebernommen:number, fehlgeschlagen:number, meldung:string}}
 */
export function importBilanz(ergebnisse) {
  const liste = Array.isArray(ergebnisse) ? ergebnisse : [];
  const uebernommen = liste.filter((e) => e?.ok).length;
  const fehlgeschlagen = liste.length - uebernommen;

  let meldung;

  if (!liste.length) {
    meldung = 'Kein Dokument ausgewählt';
  } else if (!fehlgeschlagen) {
    meldung =
      uebernommen === 1
        ? '1 Dokument aus EP2 übernommen'
        : `${uebernommen} Dokumente aus EP2 übernommen`;
  } else if (!uebernommen) {
    meldung =
      fehlgeschlagen === 1
        ? 'Das Dokument konnte nicht übernommen werden'
        : `Keines der ${fehlgeschlagen} Dokumente konnte übernommen werden`;
  } else {
    meldung = `${uebernommen} von ${liste.length} Dokumenten übernommen, ${fehlgeschlagen} fehlgeschlagen`;
  }

  return { gesamt: liste.length, uebernommen, fehlgeschlagen, meldung };
}

/**
 * Auswahlfeld für das Importziel: der Eingangskorb plus jede Position der
 * Unterlagenliste. Der Eingangskorb steht bewusst oben und ist die
 * Voreinstellung — dort landen Uploads ohnehin, und die Zuordnung passiert
 * danach mit den gewohnten Mitteln (Ziehen, KI-Auslese).
 *
 * @param {Array} documentList  Redux-Stand document.documentList
 * @returns {Array<{id: string|null, label: string, gruppe: string}>}
 */
export function importZiele(documentList) {
  const ziele = [{ id: null, label: 'Eingangskorb (unsortiert)', gruppe: '' }];

  if (!Array.isArray(documentList)) return ziele;

  documentList.forEach((gruppe) => {
    const gruppenName = gruppenBezeichnung(gruppe);

    [...(gruppe?.documentSlots || [])]
      .filter(Boolean)
      .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      .forEach((slot) => {
        if (!slot?.id) return;

        ziele.push({
          id: String(slot.id),
          label: slot.name || 'Unbenannte Position',
          gruppe: gruppenName
        });
      });
  });

  return ziele;
}

/** Klartext der Unterlagenlisten-Abschnitte (wie in Ep2UploadModal). */
export function gruppenBezeichnung(gruppe) {
  switch (gruppe?.type) {
    case 'immobile':
      return 'Immobilien / Bestandsobjekt';
    case 'antragsteller':
      return gruppe?.name || 'Antragsteller';
    case 'vorhaben':
      return 'Vorhaben';
    default:
      return gruppe?.name || '';
  }
}

/* ── Kleinkram ────────────────────────────────────────────────────────────── */

/** Erster Eintrag, der nicht null, undefined oder leer ist. */
function ersterWert(werte) {
  for (const wert of werte || []) {
    if (wert !== null && wert !== undefined && wert !== '') return wert;
  }

  return null;
}

/** Zahl oder null — „0" ist eine Zahl, "" und Unsinn sind es nicht. */
function alsZahl(wert) {
  if (wert === null || wert === undefined || wert === '') return null;

  const zahl = Number(wert);

  return Number.isFinite(zahl) ? zahl : null;
}

/** Datum als Zeitwert; unlesbar oder fehlend ⇒ 0 (ans Ende der Sortierung). */
function zeitwert(datum) {
  if (!datum) return 0;

  const wert = new Date(datum).getTime();

  return Number.isFinite(wert) ? wert : 0;
}
