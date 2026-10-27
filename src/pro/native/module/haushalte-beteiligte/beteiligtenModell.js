// ─────────────────────────────────────────────────────────────────────────────
// Beteiligte hinter dem Firmen-Antragsteller — DATENSCHICHT (reine Funktionen).
//
// Nativ-Port von __firmaBeteiligte / firmaBeziehungAt / FIRMA_BEZIEHUNG_OPTS /
// mapRolleZuBeziehung / firmaBeziehungVorschlag / firmaBeteiligterFreierATSlot /
// firmaBeteiligteAlsAT aus easybaufi-workflow.html (Z. 11315–11660).
//
// ── Persistenz (ersetzt die workflowState-WS_VARS der Bridge) ───────────────
// Das Original speichert __firmaBeteiligte/firmaBeziehungAt als lose window-
// Objekte im Case.workflowState. Nativ liegt alles in applicantData und läuft
// über das Autosave der Fallseite:
//
//   proAnalyse.firmaAngaben     [{ spalte, art, firma, rechtsform, handelsregister,
//                                  vertreterName, beziehung, beziehungQuelle,
//                                  beziehungAt, register }]
//   proAnalyse.firmaBeteiligte  [{ spalte, personen: [ …Beteiligte ] }]
//
// `spalte` ist der PFAD der Antragsteller-Spalte (z. B.
// 'households.0.applicants.firstApplicant') — als Array-Eintrag statt
// Objekt-Key, weil Punkte in Mongo-Feldnamen Probleme machen.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import {
  atAnzeigeName,
  atSlotBasis,
  atSlotBelegt,
  freierATSlot,
  P_ANALYSE
} from './haushaltsModell';
import {
  BEZIEHUNG_STD_HINT,
  BEZIEHUNG_MEHRERE_VERTRETER,
  beziehungAbgeleitetHint,
  beziehungKeinTreffer,
  beziehungMehrdeutig,
  beziehungRolleUnklar
} from './texte';

export const PFAD_BETEILIGTE = `${P_ANALYSE}.firmaBeteiligte`;
export const PFAD_FIRMA = `${P_ANALYSE}.firmaAngaben`;

/** FIRMA_BEZIEHUNG_OPTS (Original Z. 11420) — Reihenfolge wörtlich. */
export const FIRMA_BEZIEHUNG_OPTS = [
  'Inhaber/in (Einzelunternehmen)',
  'Geschäftsführer/in',
  'Geschäftsführende/r Gesellschafter/in',
  'Gesellschafter/in',
  'Vorstand',
  'Aufsichtsrat',
  'Prokurist/in',
  'Komplementär/in',
  'Kommanditist/in',
  'Bevollmächtigte/r',
  'Wirtschaftlich Berechtigte/r',
  'Mitarbeiter/in',
  'Steuerberater/in',
  'Bürge/Sicherungsgeber/in',
  'Sonstige Beziehung'
];

/** Rechtsformen des Firmen-Antragstellers (Erfassungs-Select). */
export const RECHTSFORM_OPTS = [
  'GmbH',
  'UG (haftungsbeschränkt)',
  'AG',
  'GmbH & Co. KG',
  'KG',
  'OHG',
  'GbR',
  'e.K. / Einzelunternehmen',
  'eG',
  'Sonstige'
];

/**
 * mapRolleZuBeziehung (Original Z. 11315) — Reihenfolge der Prüfungen ist
 * fachlich bindend: „Geschäftsführender Gesellschafter" muss VOR der reinen
 * GF-Prüfung greifen. Leerer Rückgabewert = keine sichere Zuordnung
 * (es wird bewusst nicht geraten).
 */
export function mapRolleZuBeziehung(rolle) {
  const r = (rolle == null ? '' : String(rolle)).toLowerCase();
  if (!r) return '';
  if (r.indexOf('prokur') !== -1) return 'Prokurist/in';
  if (r.indexOf('aufsichtsrat') !== -1) return 'Aufsichtsrat';
  if (r.indexOf('vorstand') !== -1) return 'Vorstand';
  if (r.indexOf('gesch') !== -1 && r.indexOf('gesellschaft') !== -1)
    return 'Geschäftsführende/r Gesellschafter/in';
  if (r.indexOf('gesch') !== -1) return 'Geschäftsführer/in';
  if (
    r.indexOf('komplement') !== -1 ||
    r.indexOf('persönlich haftend') !== -1 ||
    r.indexOf('phg') !== -1
  )
    return 'Komplementär/in';
  if (r.indexOf('kommanditist') !== -1) return 'Kommanditist/in';
  if (
    r.indexOf('inhaber') !== -1 ||
    r.indexOf('einzelkaufmann') !== -1 ||
    r.indexOf('einzelunternehmer') !== -1
  )
    return 'Inhaber/in (Einzelunternehmen)';
  if (r.indexOf('gesellschaft') !== -1) return 'Gesellschafter/in';
  if (r.indexOf('bevollmäch') !== -1 || r.indexOf('vertretungsberechtigt') !== -1)
    return 'Bevollmächtigte/r';

  return '';
}

const tokens = (name) =>
  String(name || '')
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);

/**
 * firmaBeziehungVorschlag (Original Z. 11346) — leitet die Stellung der Person
 * zur Firma aus den Vertretungsdaten ab. Matching WORTWEISE über den
 * Nachnamen (kein Teilstring: „Berg" ⊄ „Bergmann"), bei Mehrdeutigkeit
 * zusätzlich über den Vornamen.
 *
 * → { wert, hinweis } · wert==='' heißt: bewusst KEINE Zuordnung.
 * Der Aufrufer entscheidet, ob übernommen wird (manuell gesetzte Auswahl
 * wird nie überschrieben, siehe beziehungQuelle).
 */
export function beziehungVorschlag(register, vornameRoh, nachnameRoh) {
  const vertreter = Array.isArray(register?.vertreter) ? register.vertreter : [];
  if (!vertreter.length) return null;
  const nachnameRaw = String(nachnameRoh ?? '').trim();
  const nachname = nachnameRaw.toLowerCase();
  const vorname = String(vornameRoh ?? '')
    .trim()
    .toLowerCase();

  if (nachname) {
    let treffer = vertreter.filter((v) => v?.name && tokens(v.name).indexOf(nachname) !== -1);
    if (treffer.length > 1 && vorname) {
      const enger = treffer.filter((v) => tokens(v.name).indexOf(vorname) !== -1);
      if (enger.length === 1) treffer = enger;
    }
    if (treffer.length === 1) {
      const bz = mapRolleZuBeziehung(treffer[0].rolle);

      return bz
        ? { wert: bz, hinweis: beziehungAbgeleitetHint(treffer[0].rolle) }
        : { wert: '', hinweis: beziehungRolleUnklar(treffer[0].rolle) };
    }
    if (treffer.length > 1) {
      const menge = new Set();
      treffer.forEach((m) => {
        const b = mapRolleZuBeziehung(m.rolle);
        if (b) menge.add(b);
      });
      const keys = [...menge];

      return keys.length === 1
        ? { wert: keys[0], hinweis: beziehungAbgeleitetHint(null) }
        : { wert: '', hinweis: beziehungMehrdeutig(nachnameRaw) };
    }

    return { wert: '', hinweis: beziehungKeinTreffer(nachnameRaw) };
  }

  // Ohne Nachname nur bei genau EINEM Vertreter automatisch ableiten.
  if (vertreter.length === 1) {
    const b1 = mapRolleZuBeziehung(vertreter[0].rolle);

    return {
      wert: b1 || '',
      hinweis: b1 ? beziehungAbgeleitetHint(vertreter[0].rolle) : BEZIEHUNG_STD_HINT
    };
  }

  return { wert: '', hinweis: BEZIEHUNG_MEHRERE_VERTRETER };
}

// ── Registerzugriff (Firmenangaben je Spalte) ───────────────────────────────

export function firmaListe(daten) {
  const l = liesPfad(daten, PFAD_FIRMA);

  return Array.isArray(l) ? l : [];
}

export function firmaAngaben(daten, spalte) {
  return firmaListe(daten).find((e) => e?.spalte === spalte) ?? null;
}

/** Neues Array für proAnalyse.firmaAngaben mit gepatchtem Eintrag. */
export function setzeFirmaAngaben(daten, spalte, patch) {
  const liste = firmaListe(daten);
  const idx = liste.findIndex((e) => e?.spalte === spalte);
  if (idx < 0) return [...liste, { spalte, art: 'privat', ...patch }];

  return liste.map((e, i) => (i === idx ? { ...e, ...patch } : e));
}

export function istFirmenSpalte(daten, spalte) {
  return firmaAngaben(daten, spalte)?.art === 'firma';
}

// ── Registerzugriff (Beteiligte je Spalte) ──────────────────────────────────

export function beteiligtenRegister(daten) {
  const l = liesPfad(daten, PFAD_BETEILIGTE);

  return Array.isArray(l) ? l : [];
}

/** firmaBeteiligteState (Original Z. 11437) — Lazy-Getter, hier read-only. */
export function beteiligteVon(daten, spalte) {
  const e = beteiligtenRegister(daten).find((x) => x?.spalte === spalte);

  return Array.isArray(e?.personen) ? e.personen : [];
}

/** Neues Array für proAnalyse.firmaBeteiligte mit ersetzter Personenliste. */
export function setzeBeteiligte(daten, spalte, personen) {
  const liste = beteiligtenRegister(daten);
  const idx = liste.findIndex((e) => e?.spalte === spalte);
  if (idx < 0) return [...liste, { spalte, personen }];

  return liste.map((e, i) => (i === idx ? { ...e, personen } : e));
}

/** Alle über ALLE Spalten bereits vergebenen AT-Slots. */
export function belegteSlots(daten) {
  return beteiligtenRegister(daten)
    .flatMap((e) => (Array.isArray(e?.personen) ? e.personen : []))
    .map((p) => Number(p?.atSlot))
    .filter((n) => n >= 2 && n <= 4);
}

/** Voller Feldsatz eines Beteiligten (firmaBeteiligterAdd, Original Z. 11438). */
export function neuerBeteiligter(vorbelegung = {}) {
  return {
    rolle: '',
    vorname: '',
    nachname: '',
    geburtsdatum: '',
    anteil: '',
    wb: false,
    buergschaft: false,
    saOffen: false,
    beschaeftigung: '',
    netto: '',
    vermoegen: '',
    verbindlichkeiten: '',
    atSlot: null,
    haushalt: '',
    ...vorbelegung
  };
}

/** Verwaiste AT-Verknüpfungen bereinigen (AT zwischenzeitlich entfernt). */
export function bereinigeSlots(daten, personen) {
  let geaendert = false;
  const neu = personen.map((b) => {
    if (b?.atSlot && !atSlotBelegt(daten, b.atSlot)) {
      geaendert = true;

      return { ...b, atSlot: null };
    }

    return b;
  });

  return geaendert ? neu : personen;
}

export function beteiligterName(b, index) {
  return `${b?.vorname || ''} ${b?.nachname || ''}`.trim() || `Beteiligte/r ${index + 1}`;
}

/**
 * firmaBeteiligteAlsAT (Original Z. 11558) — Massenübernahme, REINE Planung.
 * Sortiert absteigend nach Anteil, kappt auf 4, vergibt Slots nach der
 * EP2-Haushaltsregel und liefert den Plan + alle Warnungen zurück.
 * Das Schreiben (Namen/Netto in die AT-Spalten) macht der Aufrufer.
 *
 * ACHTUNG (fachlich bewusst): hier gilt „größter Anteil = AT1" und damit NICHT
 * die Hausregel „AT1 = Antragsteller mit dem höheren Einkommen" — die
 * Gesellschafterstellung schlägt in der Firmen-Konstellation das Einkommen.
 */
export function planeBeteiligteAlsAT(daten, personen) {
  const warnungen = [];
  if (!personen.length) return { ok: false, warnungen, hauptperson: null, zuordnung: [] };

  const sortiert = [...personen].sort((x, y) => (Number(y.anteil) || 0) - (Number(x.anteil) || 0));
  if (sortiert.length > 4) warnungen.push('ZU_VIELE');
  const a = sortiert.slice(0, 4);
  const summe = a.reduce((s, b) => s + (Number(b.anteil) || 0), 0);
  if (summe > 100.01) warnungen.push({ typ: 'SUMME', summe });

  const hauptperson = { ...a[0], atSlot: null };
  const zuordnung = [];
  const eigenSlots = [3, 4].filter((n) => !atSlotBelegt(daten, n));
  let at2Frei = !atSlotBelegt(daten, 2);
  let ohneAngabe = 0;
  const ohnePlatz = [];

  for (let i = 1; i < a.length; i += 1) {
    const b = a[i];
    let hh = b.haushalt;
    if (!hh) {
      hh = 'eigen';
      ohneAngabe += 1;
    }
    let n = 0;
    if (hh === 'at1') {
      if (at2Frei) {
        n = 2;
        at2Frei = false;
      } else {
        warnungen.push('HAUSHALT1_VOLL');
        hh = 'eigen';
      }
    }
    if (!n && hh === 'eigen') n = eigenSlots.length ? eigenSlots.shift() : 0;
    if (!n) {
      ohnePlatz.push(beteiligterName(b, i));
      zuordnung.push({ beteiligter: { ...b, atSlot: null }, slot: 0, quelleIndex: i });
      continue;
    }
    zuordnung.push({ beteiligter: { ...b, atSlot: n, haushalt: hh }, slot: n, quelleIndex: i });
  }
  if (ohneAngabe) warnungen.push('OHNE_ANGABE');
  if (ohnePlatz.length) warnungen.push({ typ: 'OHNE_PLATZ', namen: ohnePlatz.join(', ') });

  return { ok: true, warnungen, hauptperson, zuordnung, at2Vergeben: !at2Frei };
}

/**
 * firmaBeteiligterSAErweitern (Original Z. 11511) — Guard-Kaskade in exakt
 * dieser Reihenfolge. Liefert die nächste Aktion, ohne etwas zu schreiben.
 */
export function planeSAErweitern(daten, personen, index) {
  const b = personen[index];
  if (!b) return { aktion: 'nichts' };
  if (index === 0 && !b.atSlot) return { aktion: 'hinweis_hauptperson' };
  if (b.atSlot && atSlotBelegt(daten, b.atSlot)) return { aktion: 'springen', slot: b.atSlot };
  if (!(String(b.vorname || '').trim() || String(b.nachname || '').trim()))
    return { aktion: 'name_fehlt' };
  if (!b.haushalt) return { aktion: 'haushalt_fragen' };

  const belegt = belegteSlots(daten);
  let slot = freierATSlot(daten, belegt, b.haushalt);
  let umgestellt = false;
  if (!slot && b.haushalt === 'at1') {
    umgestellt = true;
    slot = freierATSlot(daten, belegt, 'eigen');
  }
  if (!slot) return { aktion: 'kein_platz' };

  return { aktion: 'anlegen', slot, umgestellt, haushalt: umgestellt ? 'eigen' : b.haushalt };
}

/** Anzeigename der Zielspalte eines Slots (für Badges/Sprungziel). */
export function slotAnzeige(daten, slot) {
  const basis = atSlotBasis(daten, slot);

  return basis ? atAnzeigeName(daten, basis, `AT${slot}`) : `AT${slot}`;
}
