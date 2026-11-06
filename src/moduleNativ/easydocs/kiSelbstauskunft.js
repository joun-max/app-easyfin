// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — KI-Auslesung: extrahierte Dokumentfelder in die Selbstauskunft
// des verbundenen Falls (und den Kundendatensatz) übernehmen.
//
// MARTINS AUFTRAG (wörtlich, 06.08.2026): „füge in Easydocs einen KI
// auslesebutton für die Dokumente im Dokumenteneditor hinzu, sodass man
// entweder einzeln die dokumente auslesen kann oder alle auf einmal und damit
// die selbstauskunft ausgefüllt wird der mit dem easydocs verbunden ist. wie
// auch die damit verbundenen Kunden"
//
// REINE DATEI OHNE I/O — wird vom Browser (KiAuslesenButton) UND vom
// Assertionslauf (scripts/easydocsKiAusleseAssertions.mjs) importiert.
//
// DAUERREGEL „Akten maximal vollständig befüllen": es werden AUSSCHLIESSLICH
// LEERE Felder gefüllt, nie überschrieben, nichts geraten. Enum-Felder
// (Staatsangehörigkeit, Familienstand, Beschäftigungsart), deren Katalogwerte
// die KI nicht sicher treffen kann, werden BEWUSST NICHT in die Akte
// geschrieben — sie landen nur im Audit (uebersprungen), Handarbeit bleibt.
// ─────────────────────────────────────────────────────────────────────────────

/** Extraktionsfeld → Pfad relativ zum Antragsteller in der Selbstauskunft. */
export const FELD_ZIELE = {
  vorname: 'personData.person.firstName',
  nachname: 'personData.person.lastName',
  geburtsdatum: 'personData.dob',
  geburtsort: 'personData.birthPlace',
  strasse: 'livingSituation.address.street',
  hausnummer: 'livingSituation.address.houseNo',
  plz: 'livingSituation.address.plz',
  ort: 'livingSituation.address.ort',
  wohnhaftSeit: 'livingSituation.residenseSince',
  email: 'contactInfo.email',
  telefonVorwahl: 'contactInfo.telephone.phonePrefix',
  telefonNummer: 'contactInfo.telephone.phoneNumber',
  steuerId: 'financialData.taxId',
  beruf: 'financialData.occupation.profession',
  arbeitgeber: 'financialData.occupation.employer.name',
  nettoEinkommenMonat: 'financialData.monthlyIncome',
  ausweisNummer: 'additionalInfo.identificationData.idNumber',
  ausweisAusstellungsdatum: 'additionalInfo.identificationData.issueDate',
  ausweisAusstellungsbehoerde: 'additionalInfo.identificationData.issueAuthority'
};

/**
 * Enum-Felder, die die KI zwar liefert, die aber NICHT automatisch in die Akte
 * gehen (Katalogwerte/@type-Formate — falscher Wert wäre schlimmer als keiner).
 * Aufenthaltstitel-Art/-Befristung gehören in den Pro-Aufenthaltsblock
 * (Katalog + eigene Datenhaltung) — sie bleiben Handarbeit, stehen aber im Audit.
 */
export const NUR_AUDIT_FELDER = [
  'staatsangehoerigkeit',
  'familienstand',
  'beschaeftigungsart',
  'aufenthaltstitelArt',
  'aufenthaltstitelGueltigBis'
];

/** '' / null / undefined gelten als leer; 0 nur beim Einkommen. */
export function istLeer(wert, feld) {
  if (wert === undefined || wert === null) return true;
  if (typeof wert === 'string' && wert.trim() === '') return true;
  if (feld === 'nettoEinkommenMonat' && wert === 0) return true;

  return false;
}

export function liesPfad(objekt, pfad) {
  return String(pfad)
    .split('.')
    .reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), objekt);
}

/**
 * Sind Dokumentwert und Aktenwert fachlich gleich? Normalisiert Datumsformen
 * (31.01.1990 ≡ 1990-01-31 ≡ ISO-Timestamp), Zahlen und Groß-/Kleinschreibung —
 * nur ECHTE Abweichungen sollen als Eingabefehler gemeldet werden.
 */
export function wertGleich(a, b) {
  if (a === b) return true;
  const alsDatum = (w) => {
    const s = String(w ?? '').trim();
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;

    return null;
  };
  const da = alsDatum(a);
  const db = alsDatum(b);
  if (da && db) return da === db;
  const na = Number(String(a).replace(',', '.'));
  const nb = Number(String(b).replace(',', '.'));
  if (
    !Number.isNaN(na) &&
    !Number.isNaN(nb) &&
    String(a).trim() !== '' &&
    String(b).trim() !== ''
  ) {
    return na === nb;
  }

  return (
    String(a ?? '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ') ===
    String(b ?? '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ')
  );
}

/** Schreibt einen Pfad immutabel (numerisches Segment ⇒ Array-Ebene). */
export function setzePfad(objekt, pfad, wert) {
  const teile = String(pfad).split('.');
  const [kopf, ...rest] = teile;
  const index = /^\d+$/.test(kopf) ? Number(kopf) : null;

  if (index !== null) {
    const arr = Array.isArray(objekt) ? [...objekt] : [];
    while (arr.length <= index) arr.push(undefined);
    arr[index] = rest.length ? setzePfad(arr[index] ?? {}, rest.join('.'), wert) : wert;

    return arr;
  }

  const basis = objekt && typeof objekt === 'object' && !Array.isArray(objekt) ? { ...objekt } : {};
  basis[kopf] = rest.length ? setzePfad(basis[kopf] ?? {}, rest.join('.'), wert) : wert;

  return basis;
}

/**
 * Übernahmeplan für EIN Dokument-Extraktionsergebnis.
 *
 * @param {{households?: object[]}} anwendung   Antragsdaten (applicantData)
 * @param {Record<string, any>} felder          KI-Extraktion (nur belegte Werte)
 * @param {'firstApplicant'|'secondApplicant'} applicant Ziel-AT (aus der Slot-Sektion)
 * @returns {{households: object[], uebernommen: Array, uebersprungen: Array, abweichungen: Array}}
 */
export function planeUebernahme(anwendung, felder, applicant = 'firstApplicant') {
  let households = Array.isArray(anwendung?.households) ? anwendung.households : [];
  if (!households.length) households = [{}];
  const uebernommen = [];
  const uebersprungen = [];
  // Belegte Felder, deren Aktenwert vom Dokument abweicht (Martin 30.08.2026:
  // „…bzw. eingabefehler in Easybaufi korrigiert werden") — sie werden NIE
  // still überschrieben, sondern dem Vermittler zur Übernahme angeboten.
  const abweichungen = [];
  const at = applicant === 'secondApplicant' ? 'secondApplicant' : 'firstApplicant';
  const basis = `0.applicants.${at}`;

  Object.entries(felder ?? {}).forEach(([feld, wert]) => {
    if (istLeer(wert, feld)) return;

    if (NUR_AUDIT_FELDER.includes(feld)) {
      uebersprungen.push({ feld, wert, grund: 'Katalogfeld — nur manuell übernehmbar' });

      return;
    }

    const relativ = FELD_ZIELE[feld];
    if (!relativ) {
      uebersprungen.push({ feld, wert, grund: 'kein Selbstauskunft-Ziel definiert' });

      return;
    }

    // Einkommen NUR, wenn keine Beschäftigungsart gesetzt ist: monthlyIncome
    // wird je nach occupation.@type als JAHRESWERT gelesen (NETTO_JAHRESBASIS)
    // — ein Monatswert aus der Gehaltsabrechnung wäre dann um Faktor 12 falsch.
    if (feld === 'nettoEinkommenMonat') {
      const art = liesPfad(households, `${basis}.financialData.occupation.@type`);
      if (art) {
        uebersprungen.push({
          feld,
          wert,
          grund: 'Beschäftigungsart gesetzt — Monats-/Jahresbasis nicht entscheidbar'
        });

        return;
      }
    }

    const pfad = `${basis}.${relativ}`;
    const bestand = liesPfad(households, pfad);
    if (!istLeer(bestand, feld)) {
      if (!wertGleich(bestand, wert)) {
        abweichungen.push({
          feld,
          pfad: `households.${pfad}`,
          bisher: bestand,
          neu: wert,
          applicant: at
        });
      }
      uebersprungen.push({
        feld,
        wert,
        grund: `bereits gefüllt (${String(bestand).slice(0, 40)})`
      });

      return;
    }

    households = setzePfad(households, pfad, wert);
    uebernommen.push({ feld, wert, pfad: `households.${pfad}`, applicant: at });
  });

  return { households, uebernommen, uebersprungen, abweichungen };
}

/** Extraktionsfeld → übliche Feldnamen im Kundendatensatz (details-Objekt). */
const KUNDE_KANDIDATEN = {
  vorname: ['firstName', 'first_name', 'vorname'],
  nachname: ['lastName', 'last_name', 'nachname'],
  email: ['email', 'eMail'],
  telefonNummer: ['phone', 'phoneNumber', 'telefon', 'mobile'],
  geburtsdatum: ['dob', 'dateOfBirth', 'geburtsdatum'],
  geburtsort: ['birthPlace', 'placeOfBirth', 'geburtsort']
};

/**
 * Patch für den verbundenen Kundendatensatz — SELBSTBESCHREIBEND: es werden nur
 * Schlüssel gefüllt, die im gelesenen Kundenobjekt bereits EXISTIEREN und leer
 * sind. Passt die Struktur nicht (anderes Backend-Schema), entsteht ein leerer
 * Patch und es wird schlicht nichts geschrieben — nie geraten.
 */
export function kundenPatch(kunde, felder) {
  const patch = {};
  if (!kunde || typeof kunde !== 'object') return patch;

  Object.entries(KUNDE_KANDIDATEN).forEach(([feld, kandidaten]) => {
    const wert = felder?.[feld];
    if (istLeer(wert, feld)) return;
    const ziel = kandidaten.find((k) => Object.prototype.hasOwnProperty.call(kunde, k));
    if (!ziel) return;
    if (!istLeer(kunde[ziel], feld)) return;
    patch[ziel] = wert;
  });

  return patch;
}
