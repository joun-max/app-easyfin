// ─────────────────────────────────────────────────────────────────────────────
// Fall-Drop-Zone — reine Hilfslogik (ohne React, ohne '@/'-Importe, damit
// scripts/fallDropZoneAssertions.mjs sie direkt mit node prüfen kann).
//
// MARTINS AUFTRAG (30.09.2026): „Wenn ich Dokumente einfach per Drag and Drop
// in den Fall reinziehen will, muss das gehen, sodass sie direkt in dem
// zugehörigen EasyDocs-Fall hochgeladen und gespeichert werden." — Erweiterung
// am selben Tag: in ALLEN Fallansichten (EasyBaufi Klassik + Pro, EasyKredit,
// EasyBiz, EasyMod).
//
// Hier liegt nur, was sich ohne Browser entscheiden lässt:
//   • istDateiDrag       nur echte Datei-Drags (dataTransfer.types ∋ 'Files')
//   • pruefeDateien      Typ-/Größenprüfung exakt wie EasyDocs
//                        (DocumentPreview.jsx / DocSlots.jsx: jpg/jpeg/png/pdf,
//                        configs.maxFileSizeInKB = 25 MB)
//   • sauberDateiname    Anzeigename für die Registrierung
//   • ablageSchluessel   S3-Schlüssel wie Ep2ImportModal (Zeit + Zufall)
//   • dropZiel           Fall-Zuordnung je Modul → EasyDocs-Antrags-Id
//
// Der Speicherweg selbst (signierte Adresse → S3 → upload-doc-case) steht in
// eingangskorbUpload.js und ist derselbe wie im EasyDocs-Eingangskorb.
// ─────────────────────────────────────────────────────────────────────────────

/** MIME-Typen, die EasyDocs annimmt (DocumentPreview.jsx, DocSlots.jsx). */
export const ERLAUBTE_TYPEN = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

/** Endung → MIME, falls der Browser keinen Typ mitliefert (kommt bei Drags vor). */
export const ENDUNG_TYP = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png'
};

/**
 * Größenlimit wie EasyDocs: configs.maxFileSizeInKB = 25 * 1024 * 1024 (trotz
 * des Namens Bytes). Die Komponente reicht den Konfigurationswert durch; der
 * Standard hier ist nur für die reine Logik und die Assertions.
 */
export const MAX_BYTES_STANDARD = 25 * 1024 * 1024;

/** Kurzbezeichnung der erlaubten Typen für Meldungen. */
export const TYPEN_TEXT = 'PDF, JPG, JPEG, PNG';

/** Modul-Schlüssel → Anzeigename. */
export const MODUL_NAME = {
  baufi: 'EasyBaufi',
  kredit: 'EasyKredit',
  biz: 'EasyBiz',
  mod: 'EasyMod'
};

/**
 * Ist das ein Datei-Drag? Text-, Link- und Element-Drags (Kanban, Sortier-
 * listen, markierter Text) tragen kein 'Files' und bleiben unberührt.
 * `types` ist je nach Browser Array oder DOMStringList.
 */
export function istDateiDrag(dataTransfer) {
  const typen = dataTransfer?.types;

  if (!typen) return false;
  if (typeof typen.includes === 'function') return typen.includes('Files');
  if (typeof typen.contains === 'function') return typen.contains('Files');

  return Array.from(typen).includes('Files');
}

/** Endung (klein, ohne Punkt) oder ''. */
export function endungVon(name) {
  const treffer = /\.([a-z0-9]{1,8})$/i.exec(String(name ?? '').trim());

  return treffer ? treffer[1].toLowerCase() : '';
}

/** MIME-Typ einer Datei: Browserangabe, sonst aus der Endung, sonst ''. */
export function mimeTyp(datei) {
  const typ = String(datei?.type ?? '')
    .trim()
    .toLowerCase();

  if (typ) return typ;

  return ENDUNG_TYP[endungVon(datei?.name)] ?? '';
}

/** Bytes → „1,2 MB" / „830 KB". */
export function groesseText(bytes) {
  const zahl = Number(bytes) || 0;

  if (zahl >= 1024 * 1024) return `${(zahl / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;

  return `${Math.max(1, Math.round(zahl / 1024))} KB`;
}

/**
 * Anzeigename für die Registrierung: ohne Pfadanteile und Steuerzeichen,
 * Leerraum zusammengezogen, höchstens 180 Zeichen (Endung bleibt erhalten).
 */
export function sauberDateiname(name, max = 180) {
  let roh = String(name ?? '');

  roh = roh.split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  roh = roh.replace(/[\u0000-\u001f\u007f]/g, '');
  roh = roh.replace(/[<>:"|?*]/g, '_');
  roh = roh.replace(/\s+/g, ' ').trim();
  roh = roh.replace(/^\.+/, '').trim();

  if (!roh) return 'dokument';
  if (roh.length <= max) return roh;

  const endung = endungVon(roh);
  const anhang = endung ? `.${endung}` : '';

  return `${roh.slice(0, max - anhang.length).trimEnd()}${anhang}`;
}

/**
 * Dateien prüfen — gleiche Regeln wie EasyDocs, aber für MEHRERE Dateien und
 * mit Grund je abgelehnter Datei.
 *
 * @returns {{ gueltig: Array<{datei, name, typ, groesse}>, abgelehnt: Array<{name, grund}> }}
 */
export function pruefeDateien(dateien, { maxBytes = MAX_BYTES_STANDARD } = {}) {
  const gueltig = [];
  const abgelehnt = [];

  for (const datei of Array.from(dateien ?? [])) {
    const name = sauberDateiname(datei?.name);
    const typ = mimeTyp(datei);
    const groesse = Number(datei?.size) || 0;

    if (!ERLAUBTE_TYPEN.includes(typ)) {
      abgelehnt.push({ name, grund: `Dateityp nicht erlaubt (nur ${TYPEN_TEXT})` });
    } else if (groesse <= 0) {
      abgelehnt.push({ name, grund: 'Datei ist leer' });
    } else if (groesse > maxBytes) {
      abgelehnt.push({
        name,
        grund: `zu groß (${groesseText(groesse)}, erlaubt bis ${groesseText(maxBytes)})`
      });
    } else {
      gueltig.push({ datei, name, typ: typ === 'image/jpg' ? 'image/jpeg' : typ, groesse });
    }
  }

  return { gueltig, abgelehnt };
}

/**
 * S3-Schlüssel — wörtlich das Muster aus Ep2ImportModal/uebernehmen.js:
 * media/<firma>/cases/<fall>/document/<zeit>-<zufall>. Der Zufallsanteil
 * verhindert Kollisionen paralleler Uploads in derselben Millisekunde.
 */
export function ablageSchluessel(companyId, caseId, jetzt = Date.now(), zufall = Math.random()) {
  const rest = Number(zufall).toString(36).slice(2, 8) || '0';

  return `media/${companyId}/cases/${caseId}/document/${jetzt}-${rest}`;
}

/**
 * Fall-Zuordnung je Modul: an welcher EasyDocs-Antrags-Id hängt der
 * Eingangskorb dieses Falls?
 *
 *   baufi / kredit   Die Fallseite läuft auf der EasyFin-Antrags-Id — genau
 *                    der Id, an der /easydocs/<id> hängt (siehe
 *                    src/pages/easydocs/index.jsx „FALLQUELLE JE MODUL").
 *   biz / mod        Vorgang = easyhypo-Case ohne eigene Antrags-Id. EasyDocs
 *                    gibt es nur, wenn der Case mit einem EasyFin-Antrag
 *                    verknüpft ist (Case.easyfinVorgaenge[].loanApplicationId).
 *                    Ohne Verknüpfung: KEIN Ersatz-Speicher, sondern ein
 *                    klarer Grund — nichts wird vorgetäuscht.
 *
 * @returns {{ ok: true, caseId: string, fallNummer: string, modulName: string }
 *          | { ok: false, grund: string, modulName: string }}
 */
export function dropZiel({ modul, fallId, fallNummer, vorgang } = {}) {
  const modulName = MODUL_NAME[modul] ?? 'Fall';

  if (modul === 'baufi' || modul === 'kredit') {
    const id = String(fallId ?? '').trim();

    if (!id) return { ok: false, modulName, grund: 'Fall-Id fehlt — Seite neu laden.' };

    return { ok: true, modulName, caseId: id, fallNummer: String(fallNummer || id) };
  }

  if (modul === 'biz' || modul === 'mod') {
    const verknuepft = (Array.isArray(vorgang?.easyfinVorgaenge) ? vorgang.easyfinVorgaenge : [])
      .map((v) => ({
        id: String(v?.loanApplicationId ?? '').trim(),
        nummer: String(v?.vorgangsNummer ?? '').trim()
      }))
      .filter((v) => v.id);

    if (verknuepft.length) {
      return {
        ok: true,
        modulName,
        caseId: verknuepft[0].id,
        fallNummer: verknuepft[0].nummer || String(vorgang?.vorgangsnummer ?? verknuepft[0].id)
      };
    }

    return {
      ok: false,
      modulName,
      grund:
        `Dieser ${modulName}-Vorgang ist mit keinem EasyDocs-Fall verknüpft — ` +
        'Dokumente können hier noch nicht abgelegt werden.'
    };
  }

  return { ok: false, modulName, grund: 'Unbekanntes Modul — keine EasyDocs-Zuordnung.' };
}

/**
 * Innere Zonen haben Vorrang: hat ein Handler unterhalb der Fall-Zone das
 * Ereignis schon angenommen (preventDefault — das tut jede Datei-Dropzone,
 * sonst öffnete der Browser die Datei), lädt die Fall-Zone NICHT zusätzlich.
 */
export function innereZoneHatVorrang(ereignis) {
  return Boolean(ereignis?.defaultPrevented);
}

/** Zusammenfassung nach einem Lauf für die Meldung. */
export function laufBilanz(ergebnisse, fallNummer) {
  const liste = Array.isArray(ergebnisse) ? ergebnisse : [];
  const ok = liste.filter((e) => e?.ok).length;
  const fehl = liste.length - ok;
  const ziel = `EasyDocs-Eingangskorb Fall ${fallNummer}`;

  if (!liste.length) return { art: 'warn', text: 'Keine Datei hochgeladen.' };
  if (!fehl) {
    return {
      art: 'ok',
      text: ok === 1 ? `1 Dokument im ${ziel} abgelegt.` : `${ok} Dokumente im ${ziel} abgelegt.`
    };
  }
  if (!ok)
    return {
      art: 'fehler',
      text: `Upload fehlgeschlagen (${fehl} Datei${fehl === 1 ? '' : 'en'}).`
    };

  return { art: 'warn', text: `${ok} abgelegt, ${fehl} fehlgeschlagen — ${ziel}.` };
}
