// ─────────────────────────────────────────────────────────────────────────────
// kindErfassung — reine Logik der Kind-Erfassung in der Pro-Akte
// (Dialog „Kind erfassen / Kind bearbeiten", ChildSideBar + ChildrenForm).
//
// Martin 30.09.2026 (verbatim): „Unterhaltseinkommen oder Unterhaltsverpflichtung
// fehlt außerdem Kindernamen vor und Nachname, auch wenn in klassik nur ein
// namensfeld ist, müssen wir es in pro aufteilen".
//
// FELDPARITÄT (bindend):
//   · Das EP2/Klassik-Kinderfeld `name` (households.0.childCapture.children[i])
//     bleibt EIN Feld und führend für den Export. In Pro wird es beim Speichern
//     als „Vorname Nachname" gesetzt.
//   · Vor- und Nachname liegen zusätzlich in der Pro-Zusatzquelle der Kinder
//     (proAnalyse.einkommen.kinderZusatz[i].vorname / .nachname, index-parallel
//     zur Kinderliste — KINDER_ZUSATZ in bilanzDatenquelle.js).
//   · Unterhaltseinkommen bleibt auf den Klassik-Feldern `ismaintenance`
//     ('true'/'false') + `maintenance` (Betrag) — Pfad unverändert.
//   · Unterhaltsverpflichtung (Antragsteller zahlt für das Kind) wird als
//     verknüpfter Eintrag in proAnalyse.ausgaben.unterhaltsverpflichtungen
//     geführt (Art kindesunterhalt, Empfänger = Kindname + Geburtsdatum,
//     Verknüpfung über `kindId`). Die Liste selbst (Darstellung, Befristung,
//     Lebensphasen) gehört dem Block „Unterhaltsverpflichtungen" — hier wird
//     NUR der eine verknüpfte Datensatz angelegt/aktualisiert/entfernt, ohne
//     Dubletten und ohne fremde Felder (titel, bis …) anzufassen.
//
// Die Formularfelder vorname/nachname/unterhaltArt/unterhaltBetrag sind reine
// UI-Felder: `kindAusFormular` entfernt sie, bevor das Kind in childCapture
// landet (sonst stünden Pro-Felder im EP2-Datensatz).
//
// Keine React-, keine Alias-Importe: abgesichert über
// npm run test:kinderfassung (scripts/kindErfassungAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────

/** Pfade (identisch zu KINDER_ZUSATZ bzw. bilanzDatenquelle/AusgabenSpalte). */
export const KIND_ZUSATZ_PFAD = 'proAnalyse.einkommen.kinderZusatz';
export const UNTERHALT_PFAD = 'proAnalyse.ausgaben.unterhaltsverpflichtungen';

/** Auswahlwerte „Unterhalt" im Formular. */
export const UNTERHALT_ART = {
  kein: 'kein',
  einkommen: 'einkommen',
  verpflichtung: 'verpflichtung'
};

/** UI-Felder des Formulars, die NIE in den EP2-Kinddatensatz gehören. */
export const FORMULAR_ZUSATZFELDER = ['vorname', 'nachname', 'unterhaltArt', 'unterhaltBetrag'];

const istAn = (v) => v === true || v === 'true';
const text = (v) =>
  String(v ?? '')
    .replace(/\s+/g, ' ')
    .trim();
const zahlOderLeer = (v) => {
  if (v === '' || v === null || v === undefined || v === false) return '';
  const n = Number(String(v).replace(',', '.'));

  return Number.isFinite(n) ? n : '';
};

/**
 * Klassik-Namen in Vor- und Nachname teilen (Vorschlag fürs Formular).
 * Regel: letztes Wort = Nachname, Rest = Vorname. Zusätzlich:
 *   · „Nachname, Vorname" (Komma-Schreibweise, so stand es im alten
 *     Platzhalter „z. B. Mustermann, Lina") → vor dem Komma = Nachname.
 *   · Ein einzelnes Wort gilt als Vorname (bei Kindern wird häufig nur der
 *     Rufname erfasst) — Nachname bleibt leer.
 */
export function nameTeilen(name) {
  const roh = text(name);
  if (!roh) return { vorname: '', nachname: '' };
  if (roh.includes(',')) {
    const [nach, ...vor] = roh.split(',');

    return { vorname: text(vor.join(' ')), nachname: text(nach) };
  }
  const teile = roh.split(' ');
  if (teile.length === 1) return { vorname: teile[0], nachname: '' };

  return { vorname: teile.slice(0, -1).join(' '), nachname: teile[teile.length - 1] };
}

/** „Vorname Nachname" für das Klassik-Namensfeld. */
export function nameZusammensetzen(vorname, nachname) {
  return text(`${text(vorname)} ${text(nachname)}`);
}

/**
 * Vor-/Nachname fürs Formular: gespeicherte Pro-Werte nur, wenn sie noch zum
 * (führenden) Klassik-Namen passen — wurde der Name in der Klassik geändert
 * oder ist die Zusatzliste verrutscht, gilt der Vorschlag aus dem Klassik-Namen.
 */
export function namensVorschlag(kind, zusatzEintrag) {
  const z = zusatzEintrag ?? {};
  const gespeichert = nameZusammensetzen(z.vorname, z.nachname);
  if (gespeichert && gespeichert === text(kind?.name)) {
    return { vorname: text(z.vorname), nachname: text(z.nachname) };
  }

  return nameTeilen(kind?.name);
}

/** Geburtsdatum TT.MM.JJJJ (ISO oder Date-String), sonst ''. */
export function gebDe(wert) {
  const s = String(wert ?? '');
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  const d = new Date(s);
  if (!s || Number.isNaN(d.getTime())) return '';

  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Empfänger-Text des verknüpften Unterhaltseintrags: „Name (geb. TT.MM.JJJJ)". */
export function empfaengerText(name, geburtsdatum) {
  const n = text(name) || 'Kind';
  const g = gebDe(geburtsdatum);

  return g ? `${n} (geb. ${g})` : n;
}

/** Der mit einem Kind verknüpfte Unterhaltseintrag (oder null). */
export function verknuepfteVerpflichtung(verpflichtungen, kindId) {
  if (!kindId) return null;

  return (
    (Array.isArray(verpflichtungen) ? verpflichtungen : []).find((v) => v && v.kindId === kindId) ??
    null
  );
}

/**
 * Unterhalt-Auswahl fürs Formular aus dem Bestand ableiten:
 * verknüpfte Verpflichtung → 'verpflichtung'; Klassik-Unterhaltseinkommen →
 * 'einkommen'; sonst 'kein'. Betrag aus der jeweiligen Quelle.
 */
export function unterhaltVorschlag(kind, verpflichtung) {
  if (verpflichtung) {
    return {
      unterhaltArt: UNTERHALT_ART.verpflichtung,
      unterhaltBetrag: zahlOderLeer(verpflichtung.betrag)
    };
  }
  if (istAn(kind?.ismaintenance) || Number(kind?.maintenance) > 0) {
    // Rohwert weiterreichen (Zahl oder String wie bisher im Formular) — der
    // Datentyp des Klassik-Feldes ändert sich durch bloßes Öffnen nicht.
    const roh = kind?.maintenance;

    return {
      unterhaltArt: UNTERHALT_ART.einkommen,
      unterhaltBetrag: roh === false || roh === null || roh === undefined ? '' : roh
    };
  }

  return { unterhaltArt: UNTERHALT_ART.kein, unterhaltBetrag: '' };
}

/**
 * Formular-Startwerte. `pro` = Pro-Akte (Vor-/Nachname getrennt, Auswahl
 * Unterhaltsverpflichtung möglich).
 */
export function formularStartwerte({ kind, zusatzEintrag, verpflichtungen, pro }) {
  const basis = { ...(kind ?? {}) };
  const verpflichtung = pro
    ? verknuepfteVerpflichtung(verpflichtungen, zusatzEintrag?.kindId)
    : null;

  return {
    ...basis,
    ...(pro ? namensVorschlag(basis, zusatzEintrag) : {}),
    ...unterhaltVorschlag(basis, verpflichtung)
  };
}

/**
 * Formularwerte → Klassik-Kinddatensatz (EP2-Feldumfang). Setzt `name`
 * (Pro: „Vorname Nachname") und die Unterhaltseinkommen-Felder, entfernt die
 * UI-Felder.
 *   · 'einkommen'  → ismaintenance 'true', maintenance = eingegebener Betrag
 *                    (Rohwert wie bisher aus dem Formular).
 *   · sonst        → KEIN Unterhaltseinkommen. War vorher eines gesetzt, gilt
 *                    die alte Abwähl-Konvention (ismaintenance 'false',
 *                    maintenance false); war nie etwas gesetzt, bleiben die
 *                    Felder so, wie sie waren (kein neues 'false' im Datensatz —
 *                    Selbstauskunft/EP2 sehen unveränderte Kinder unverändert).
 * Bei 'verpflichtung' liegt der Betrag im verknüpften Ausgaben-Eintrag, NICHT
 * im Kind (sonst würde eine Zahlung als Einnahme exportiert).
 */
export function kindAusFormular(werte, { pro } = {}) {
  const w = { ...(werte ?? {}) };
  const art = w.unterhaltArt ?? UNTERHALT_ART.kein;
  const kind = Object.fromEntries(
    Object.entries(w).filter(([k]) => !FORMULAR_ZUSATZFELDER.includes(k))
  );
  kind.name = pro ? nameZusammensetzen(w.vorname, w.nachname) : text(w.name);
  if (art === UNTERHALT_ART.einkommen) {
    const roh = w.unterhaltBetrag;
    kind.ismaintenance = 'true';
    kind.maintenance = roh === null || roh === undefined ? '' : roh;
  } else if (istAn(w.ismaintenance) || Number(w.maintenance) > 0) {
    kind.ismaintenance = 'false';
    kind.maintenance = false;
  }

  return kind;
}

/**
 * Pro-Zusatzliste mit neuen Werten für EIN Kind — alle übrigen Felder
 * (kindergeld, wohnhaft, erwartet, termin, vorname, nachname, kindId …) aller
 * Kinder bleiben erhalten; fehlende Positionen bis `index` werden mit {}
 * aufgefüllt (index-parallel zur Kinderliste).
 */
export function zusatzMitEintrag(zusatz, index, teil) {
  const liste = (Array.isArray(zusatz) ? zusatz : []).map((z) => ({ ...(z ?? {}) }));
  while (liste.length <= index) liste.push({});
  liste[index] = { ...liste[index], ...teil };

  return liste;
}

/**
 * Kindergeld-/Haushaltsschalter der Kinderzeile schreiben (ersetzt die bisher
 * doppelt vorhandene setzeZusatz-Logik in ChildrenBlock und KindergeldBlock).
 * Grundwerte je Kind aus kinderVollListe (kindergeld/wohnhaft/erwartet/termin),
 * ALLE weiteren Zusatzfelder (vorname, nachname, kindId …) bleiben erhalten —
 * vorher gingen sie beim Umschalten verloren.
 */
export function zusatzSchalter(zusatz, kinderVoll, index, teil) {
  const roh = Array.isArray(zusatz) ? zusatz : [];

  return (Array.isArray(kinderVoll) ? kinderVoll : []).map((k, i) => {
    const basis = {
      ...(roh[i] ?? {}),
      kindergeld: k.kindergeld,
      wohnhaft: k.wohnhaft,
      erwartet: k.erwartet,
      termin: k.termin
    };

    return i === index ? { ...basis, ...teil } : basis;
  });
}

/** Unterhaltsliste ohne den Eintrag eines Kindes. */
function ohneKind(verpflichtungen, kindId) {
  return (Array.isArray(verpflichtungen) ? verpflichtungen : []).filter(
    (v) => !(kindId && v && v.kindId === kindId)
  );
}

/**
 * Unterhaltsliste nach dem Speichern eines Kindes:
 *   · 'verpflichtung' → verknüpften Eintrag anlegen bzw. aktualisieren
 *     (art, empfaenger, betrag); fremde Felder des Eintrags bleiben.
 *   · sonst → verknüpften Eintrag (falls vorhanden) entfernen.
 * Einträge ohne `kindId` (manuell im Block „Unterhaltsverpflichtungen"
 * erfasst) werden nie angefasst.
 */
export function verpflichtungenNachSpeichern(
  verpflichtungen,
  { kindId, art, betrag, name, geburtsdatum }
) {
  const liste = Array.isArray(verpflichtungen) ? verpflichtungen : [];
  if (art !== UNTERHALT_ART.verpflichtung) return ohneKind(liste, kindId);
  const vorhanden = verknuepfteVerpflichtung(liste, kindId);
  const eintrag = {
    ...(vorhanden ?? { id: `kindesunterhalt-${kindId}`, kindId }),
    art: 'kindesunterhalt',
    empfaenger: empfaengerText(name, geburtsdatum),
    betrag: zahlOderLeer(betrag)
  };
  if (!vorhanden) return [...liste, eintrag];

  return liste.map((v) => (v && v.kindId === kindId ? eintrag : v));
}

/**
 * Speichern eines Kindes in der Pro-Akte — liefert alles, was zu schreiben ist.
 *
 * @param werte          Formularwerte (inkl. vorname/nachname/unterhaltArt/unterhaltBetrag)
 * @param index          Position des Kindes (Neuanlage: Länge der Kinderliste)
 * @param kinder         aktuelle Klassik-Kinderliste
 * @param zusatz         aktuelle Pro-Zusatzliste (roh)
 * @param verpflichtungen aktuelle Liste proAnalyse.ausgaben.unterhaltsverpflichtungen
 * @param neueId         Id-Erzeuger (Test: deterministisch)
 * @returns {{ kind, zusatz, verpflichtungen, verpflichtungenGeaendert }}
 */
export function kindSpeichernPro({ werte, index, kinder, zusatz, verpflichtungen, neueId }) {
  const kind = kindAusFormular(werte, { pro: true });
  const bisher = (Array.isArray(kinder) ? kinder : [])[index] ?? {};
  const zRoh = (Array.isArray(zusatz) ? zusatz : [])[index] ?? {};
  const kindId =
    zRoh.kindId ||
    (bisher?._id ? String(bisher._id) : '') ||
    (typeof neueId === 'function' ? neueId() : `kind-${Date.now().toString(36)}-${index}`);
  const vorname = text(werte?.vorname);
  const nachname = text(werte?.nachname);
  const neuerZusatz = zusatzMitEintrag(zusatz, index, { vorname, nachname, kindId });
  const vorherListe = Array.isArray(verpflichtungen) ? verpflichtungen : [];
  const neueListe = verpflichtungenNachSpeichern(vorherListe, {
    kindId,
    art: werte?.unterhaltArt,
    betrag: werte?.unterhaltBetrag,
    name: kind.name,
    geburtsdatum: kind.dateOfBirth ?? bisher?.dateOfBirth
  });

  return {
    kind,
    zusatz: neuerZusatz,
    verpflichtungen: neueListe,
    verpflichtungenGeaendert: JSON.stringify(neueListe) !== JSON.stringify(vorherListe)
  };
}

/**
 * Kind löschen (Pro): Zusatzliste rückt nach (index-parallel!), der
 * verknüpfte Unterhaltseintrag entfällt.
 */
export function kindEntfernenPro({ index, zusatz, verpflichtungen }) {
  const liste = Array.isArray(zusatz) ? zusatz : [];
  const kindId = liste[index]?.kindId;
  const vorherListe = Array.isArray(verpflichtungen) ? verpflichtungen : [];
  const neueListe = ohneKind(vorherListe, kindId);

  return {
    zusatz: liste.filter((_, i) => i !== index),
    verpflichtungen: neueListe,
    verpflichtungenGeaendert: neueListe.length !== vorherListe.length
  };
}

/** „Keine Kinder" (Pro): Zusatzliste leeren, alle Kind-verknüpften Einträge entfernen. */
export function alleKinderEntfernenPro({ verpflichtungen }) {
  const vorherListe = Array.isArray(verpflichtungen) ? verpflichtungen : [];
  const neueListe = vorherListe.filter((v) => !(v && v.kindId));

  return {
    zusatz: [],
    verpflichtungen: neueListe,
    verpflichtungenGeaendert: neueListe.length !== vorherListe.length
  };
}
