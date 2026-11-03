// ─────────────────────────────────────────────────────────────────────────────
// Dashboard · Bestandssignale aus Kundenstamm und Verträgen.
//
// REINE FUNKTIONEN, KEIN I/O (gleiches Muster wie kachelKatalog.js): die
// Dokumente werden von der aufrufenden Schicht geladen und hier nur bewertet.
// `jetzt` wird IMMER injiziert — kein verstecktes new Date(), damit die
// Assertions ohne Zeitreise-Tricks auskommen.
//
// Die drei Signale speisen die Bestands-Kacheln des Bretts:
//
//   geburtstage()          Kunde.geburtsdatum   → Anlass
//   vertragsAblaeufe()     Vertrag.ablauf       → Frist bis Kündigung/Ablauf
//   beitragsAenderungen()  Vertrag / VertragEvent
//
// ⚑ ZWEI KUNDENWELTEN (Martin 25.08.2026: „geburtstage der Kunden werden nicht
//   angezeigt und gematcht"). Der easyhypo-Kundenstamm (`kundes`) trägt kaum
//   Geburtsdaten (Bestandsprüfung: 8 von 271 in Martins Org) — die gepflegten
//   Daten liegen in den Suite-Kundenprofilen der EasyFin-Plattform
//   (easyfinappdb.user_profile, 2.278 mit Geburtsdatum). Deshalb bringt
//   suiteProfilAlsKunde() diese Profile auf die Kunde-Form und
//   vereineKundenQuellen() legt beide Welten dedupliziert zusammen; geladen
//   wird in dashboardDaten.server.js (ladeBestandsQuellen).
//
// ⚑ `akteId` = ABSPRUNG IN DIE KUNDENAKTE (Martin 26.08.2026:
//   „geburtstagsansicht, muss per link direkt auf den kunden Führen"). Jedes
//   Signal trägt sie mit, damit die UI keinen zweiten Lesepfad braucht. Es ist
//   die `userProfileId` der Suite — die EINZIGE Id, die /customers/<id>/overview
//   öffnet. Suite-Profile bringen sie selbst mit (= ihre _id); für Sätze aus
//   dem easyhypo-Stamm löst ladeBestandsQuellen() sie über die KundeBruecke
//   auf. Bleibt sie LEER, wird sie leer gelassen: eine Zeile ohne Akte ist
//   ehrlicher als ein Link, der auf eine fremde oder tote Id zeigt.
//
// ⚑ `vermittler` = BETREUENDER VERMITTLER (Martin 29.09.2026: „es sollte immer
//   der Betreuende Vermittler dieses Kunden in der Liste mit angezeigt
//   werden"). Jedes Signal reicht den Anzeigenamen durch, den die ladende
//   Schicht an Kunde bzw. Vertrag hängt (Kunde.ownerUserId → Suite-Nutzer,
//   Vertrag.ownerUserId). Fehlt er, bleibt er '' — nie eine Kennung, nie
//   geraten. Additiv: Zahlen und Sortierung der Signale ändern sich nicht.
//
// ⚑ KEIN ERTRAG. Alle drei liefern bewusst KEIN `ertrag`-Feld: die Courtage-
//   Liste für Versicherungen ist bei Martin angefragt (Stand 06.08.26). Die
//   Kacheln zeigen bis dahin „Ertrag folgt". Siehe Kopf von kachelKatalog.js.
//
// ⚑ OFFENE DATENLAGE BEITRAGSÄNDERUNG. VertragEvent (siehe
//   src/server/modelle/VertragEvent.js) führt nur `typ`, `titel` und
//   `detail` als Freitext — es gibt KEIN strukturiertes alt/neu-Wertepaar.
//   Deshalb arbeitet beitragsAenderungen() zweistufig:
//     1. STRUKTURIERT (bevorzugt): Vertrag.beitragVorher +
//        Vertrag.beitragGeaendertAm. Diese Felder existieren im Schema noch
//        NICHT; sie müssen beim Gesellschafts-/blau-direkt-Sync gesetzt werden.
//     2. TEXT-FALLBACK: aus `detail` eines Ereignisses mit typ='geaendert'
//        werden zwei Beträge gelesen (erster = alt, zweiter = neu).
//   Was sich weder strukturiert noch aus dem Text lesen lässt, wird NICHT
//   geraten, sondern in `unklar` gezählt — die UI kann das ausweisen, statt
//   eine erfundene Änderung anzuzeigen.
// ─────────────────────────────────────────────────────────────────────────────

const TAG_MS = 24 * 60 * 60 * 1000;

/** Standard-Vorlauf der Signale in Tagen. */
export const VORLAUF_GEBURTSTAGE = 14;

/**
 * Vorlauf der Ablauf-Kachel: 180 Tage.
 *
 * Der Wert MUSS größer sein als die Kündigungsfrist, sonst ist die Frist bei
 * jedem angezeigten Vertrag bereits verstrichen und die Kachel meldet nur noch
 * Verpasstes. Bei 90 Tagen Vorlauf und drei Monaten Frist wäre `fristTage`
 * rechnerisch immer negativ — deshalb ein halbes Jahr.
 */
export const VORLAUF_ABLAUF = 180;
export const RUECKBLICK_BEITRAG = 90;

/**
 * Kündigungsfrist in Monaten, wenn am Vertrag nichts anderes steht.
 *
 * Drei Monate ist die verbreitete Frist der Sachsparten; sie ist NICHT
 * allgemeingültig (Kranken- und Lebensverträge weichen ab). Der Wert ist
 * deshalb überschreibbar — je Aufruf und je Vertrag über
 * `kuendigungsfristMonate`.
 */
export const KUENDIGUNGSFRIST_MONATE = 3;

/**
 * Datum aus String oder Date; ungültige Eingaben → null (nie NaN weiterreichen).
 *
 * TAG-ZUERST VOR new Date(): Die Geburtsdaten der Suite-Profile liegen in
 * deutscher Schreibweise vor (24.07.1985, 19-04-1980, 05/01/1989 — Befund
 * 25.08.2026 in easyfinappdb.user_profile). new Date() läse davon die
 * Punkt/Bindestrich-Formen als ungültig und die Slash-Form STILL FALSCH als
 * US-Datum (05/01 = 1. Mai statt 5. Januar). Deshalb wird ein
 * Tag-Monat-Jahr-Muster zuerst versucht; nur wenn der Tag/Monat dabei nicht
 * aufgeht (etwa 25/12/… aus einer echten US-Quelle), fällt die Eingabe auf
 * new Date() zurück. ISO-Formen (JJJJ-MM-TT…) matchen das Muster nie.
 */
function alsDatum(wert) {
  if (!wert) return null;
  if (wert instanceof Date) return Number.isNaN(wert.getTime()) ? null : wert;

  const text = String(wert).trim();
  const dmj = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (dmj) {
    const tag = Number(dmj[1]);
    const monat = Number(dmj[2]);
    const d = new Date(Number(dmj[3]), monat - 1, tag);
    // Rollt das Datum (32.01. → 01.02.), war die Tag-zuerst-Lesart falsch.
    if (d.getMonth() === monat - 1 && d.getDate() === tag) return d;
  }

  const d = new Date(text);

  return Number.isNaN(d.getTime()) ? null : d;
}

/** Ganze Tage von `jetzt` bis `ziel`; negativ heißt: liegt zurück. */
export function tageBis(ziel, jetzt) {
  const d = alsDatum(ziel);
  if (!d) return null;
  const von = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate()).getTime();
  const bis = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  return Math.round((bis - von) / TAG_MS);
}

/** Anzeigename eines Kunden; ohne Namen bleibt der Platzhalter lesbar. */
function kundenName(k) {
  const n = `${k?.firstName ?? k?.vorname ?? ''} ${k?.lastName ?? k?.nachname ?? ''}`.trim();

  return n || String(k?.name ?? '').trim() || 'Ohne Namen';
}

/**
 * Nächster Geburtstag ab `jetzt` (heute zählt mit) und das Alter, das dann
 * erreicht wird. Der 29.02. rollt in Nicht-Schaltjahren auf den 01.03. — das
 * macht `new Date(jahr, 1, 29)` von selbst, und ein Geburtstag darf nicht
 * einfach ausfallen.
 *
 * @returns {{datum:Date, alter:number}|null}
 */
export function naechsterGeburtstag(geburtsdatum, jetzt) {
  const g = alsDatum(geburtsdatum);
  if (!g) return null;

  const heute = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
  let datum = new Date(jetzt.getFullYear(), g.getMonth(), g.getDate());
  if (datum.getTime() < heute.getTime()) {
    datum = new Date(jetzt.getFullYear() + 1, g.getMonth(), g.getDate());
  }

  return { datum, alter: datum.getFullYear() - g.getFullYear() };
}

/** Runder Geburtstag: durch 10 teilbar, ab 30 (ein 10. ist kein Beratungsanlass). */
export function istRund(alter) {
  return Number.isFinite(alter) && alter >= 30 && alter % 10 === 0;
}

/**
 * Plausibles Kunden-Alter für die Geburtstags-Kachel.
 *
 * Untergrenze 14: In den Suite-Profilen steht bei einigen Datensätzen der
 * ANLAGEZEITPUNKT als Geburtsdatum (dob = 2024-09-08T09:10:47Z, Befund
 * 25.08.2026) — solcher Datenmüll ergäbe „Wird 2"-Einträge. Echte
 * Kinder-Geburtstage (Familienmitglieder aus dem AMEISE-Import) fallen damit
 * bewusst mit raus: die Kachel ist ein Beratungsanlass, kein Familienkalender.
 * Obergrenze 110: älter ist niemand — das sind Tippfehler im Jahr.
 */
export const GEBURTSTAG_ALTER_MIN = 14;
export const GEBURTSTAG_ALTER_MAX = 110;

/**
 * Anstehende Geburtstage.
 *
 * Runde Geburtstage bekommen `sev: 'medium'`, alle anderen `'low'` — damit die
 * Kachel ihre Dringlichkeit aus denselben Stufen zieht wie die Baufi-Chancen
 * (hoechsteDringlichkeit() in kachelKatalog.js).
 *
 * @param {Array<object>} kunden
 * @param {Date} jetzt
 * @param {number} [vorlaufTage]
 * @returns {Array<object>} nach Datum aufsteigend
 */
export function geburtstage(kunden, jetzt, vorlaufTage = VORLAUF_GEBURTSTAGE) {
  const raus = [];
  for (const k of Array.isArray(kunden) ? kunden : []) {
    const treffer = naechsterGeburtstag(k?.geburtsdatum ?? k?.dateOfBirth, jetzt);
    if (!treffer) continue;
    // Unplausibles Alter = Datenmüll (dob als Anlagezeitpunkt, Jahres-Tippfehler).
    if (treffer.alter < GEBURTSTAG_ALTER_MIN || treffer.alter > GEBURTSTAG_ALTER_MAX) continue;
    const tage = tageBis(treffer.datum, jetzt);
    if (tage === null || tage < 0 || tage > vorlaufTage) continue;

    const rund = istRund(treffer.alter);
    raus.push({
      art: 'geburtstag',
      kundeId: String(k?._id ?? k?.id ?? ''),
      akteId: String(k?.akteId ?? ''),
      kunde: kundenName(k),
      titel: rund ? `Wird ${treffer.alter} — runder Geburtstag` : `Wird ${treffer.alter}`,
      hinweis: tage === 0 ? 'heute' : tage === 1 ? 'morgen' : `in ${tage} Tagen`,
      alter: treffer.alter,
      rund,
      tage,
      sev: rund ? 'medium' : 'low',
      vermittler: String(k?.vermittler ?? '')
    });
  }

  return raus.sort((a, b) => a.tage - b.tage);
}

/**
 * Suite-Kundenprofil (easyfinappdb.user_profile) auf die Kunde-Form bringen.
 *
 * Die Profile führen ihre Angaben doppelt: top-level UND in `data` (der
 * jüngere Stand der Plattform-API liegt in `data`, ältere Sätze haben nur
 * top-level — Befund 25.08.2026: dob top-level 176×, data.dob 2.642×).
 * `data` gewinnt deshalb beim Geburtsdatum, beim Namen füllt es Lücken.
 *
 * @param {object} p user_profile-Dokument (lean)
 * @returns {{_id:string, vorname:string, nachname:string, name:string,
 *            geburtsdatum:string, vermittler:string, quelle:'suite'}}
 */
export function suiteProfilAlsKunde(p) {
  const d = p?.data && typeof p.data === 'object' ? p.data : {};
  const vorname = String(p?.firstName ?? d.firstName ?? '').trim();
  const nachname = String(p?.lastName ?? d.lastName ?? '').trim();

  return {
    _id: String(p?._id ?? ''),
    // Die user_profile-Id IST die `userProfileId` der Route /customers/<id>/…
    // (siehe KundeBruecke.js) — deshalb trägt das Profil seine Akten-Id selbst.
    akteId: String(p?._id ?? ''),
    vorname,
    nachname,
    name: `${vorname} ${nachname}`.trim() || String(d.fullName ?? '').trim(),
    geburtsdatum: String(d.dob ?? p?.dob ?? '').trim(),
    // Betreuender Vermittler, falls die ladende Schicht ihn schon aufgelöst
    // ans Profil gehängt hat — Plattform-Profile ohne Zuordnung bleiben ''.
    vermittler: String(p?.vermittler ?? ''),
    quelle: 'suite'
  };
}

/**
 * Mehrere Kundenquellen zusammenlegen, dieselbe Person nur einmal.
 *
 * Dieselbe Person existiert oft in beiden Welten (Suite-Profil UND
 * easyhypo-`kundes` über die KundeBruecke) — und in der Suite zusätzlich als
 * Dublette. Ohne Deduplizierung stünde ein Geburtstag doppelt auf der Kachel.
 * Schlüssel ist Name + taggenaues Geburtsdatum (dieselbe Logik, mit der auch
 * kundenMatch.js Personen zusammenführt); wer keinen Namen ODER kein lesbares
 * Datum hat, wird nie dedupliziert — zwei unbekannte Sätze zusammenzulegen
 * wäre geraten. Die ERSTE Quelle gewinnt: Aufrufer geben die Suite-Profile
 * zuerst, weil deren Akte die ist, die der Berater öffnet.
 *
 * @param {...Array<object>} listen Kundenlisten in Vorrang-Reihenfolge
 * @returns {Array<object>}
 */
export function vereineKundenQuellen(...listen) {
  const raus = [];
  const gesehen = new Set();
  for (const liste of listen) {
    for (const k of Array.isArray(liste) ? liste : []) {
      const datum = alsDatum(k?.geburtsdatum ?? k?.dateOfBirth);
      const name = `${k?.firstName ?? k?.vorname ?? ''} ${k?.lastName ?? k?.nachname ?? ''}`
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();
      if (name && datum) {
        const schluessel = `${name}|${datum.getFullYear()}-${datum.getMonth()}-${datum.getDate()}`;
        if (gesehen.has(schluessel)) continue;
        gesehen.add(schluessel);
      }
      raus.push(k);
    }
  }

  return raus;
}

/** Monate vom Ablauf zurückgerechnet — Basis der Kündigungsfrist. */
function fristDatum(ablauf, monate) {
  const d = alsDatum(ablauf);
  if (!d) return null;

  return new Date(d.getFullYear(), d.getMonth() - monate, d.getDate());
}

/**
 * Verträge, die im Vorlauffenster ablaufen.
 *
 * `fristTage` sagt, wie lange die Kündigung noch möglich ist. Ist die Frist
 * bereits verstrichen (negativ), bleibt der Vertrag in der Liste — er läuft ja
 * trotzdem ab —, wird aber nicht mehr als dringend geführt.
 *
 * @param {Array<object>} vertraege
 * @param {Date} jetzt
 * @param {{vorlaufTage?:number, fristMonate?:number}} [opt]
 * @returns {Array<object>} nach Ablauf aufsteigend
 */
export function vertragsAblaeufe(vertraege, jetzt, opt = {}) {
  const vorlaufTage = opt.vorlaufTage ?? VORLAUF_ABLAUF;
  const fristMonate = opt.fristMonate ?? KUENDIGUNGSFRIST_MONATE;

  const raus = [];
  for (const v of Array.isArray(vertraege) ? vertraege : []) {
    // Stornierte Verträge laufen nicht „ab" — sie sind bereits beendet.
    if (String(v?.status ?? '') === 'storniert') continue;
    const tage = tageBis(v?.ablauf, jetzt);
    if (tage === null || tage < 0 || tage > vorlaufTage) continue;

    const monate = Number.isFinite(Number(v?.kuendigungsfristMonate))
      ? Number(v.kuendigungsfristMonate)
      : fristMonate;
    const frist = fristDatum(v?.ablauf, monate);
    const fristTage = frist ? tageBis(frist, jetzt) : null;
    const fristLaeuft = fristTage !== null && fristTage >= 0;

    raus.push({
      art: 'vertragsablauf',
      vertragId: String(v?._id ?? v?.id ?? ''),
      kundeId: String(v?.kundeId ?? ''),
      akteId: String(v?.akteId ?? ''),
      kunde: String(v?.kundeName ?? '').trim() || 'Ohne Namen',
      titel: `${String(v?.sparte ?? v?.produkt ?? 'Vertrag')} läuft in ${tage} Tagen ab`,
      hinweis: fristLaeuft
        ? `Kündigungsfrist endet in ${fristTage} Tagen`
        : 'Kündigungsfrist verstrichen',
      gesellschaft: String(v?.gesellschaft ?? ''),
      beitrag: Number.isFinite(Number(v?.beitrag)) ? Number(v.beitrag) : null,
      tage,
      fristTage,
      // Dringend nur, solange die Kündigung überhaupt noch möglich ist.
      sev: fristLaeuft && fristTage <= 14 ? 'urgent' : fristLaeuft ? 'high' : 'low',
      vermittler: String(v?.vermittler ?? '')
    });
  }

  return raus.sort((a, b) => a.tage - b.tage);
}

/**
 * Zwei Geldbeträge aus einem Freitext lesen (deutsche Schreibweise).
 *
 * Nur für den Text-Fallback der Beitragsänderung gedacht: „Beitrag von
 * 612,00 € auf 724,00 € erhöht" → [612, 724]. Findet der Text weniger als zwei
 * Beträge, gibt es KEIN Ergebnis — geraten wird nicht.
 *
 * @param {string} text
 * @returns {[number, number]|null}
 */
export function betraegeAusText(text) {
  const treffer = String(text ?? '').match(/\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:,\d{1,2})?/g);
  if (!treffer || treffer.length < 2) return null;

  const zahlen = treffer
    .slice(0, 2)
    .map((t) => Number(t.replace(/\./g, '').replace(',', '.')))
    .filter((n) => Number.isFinite(n));

  return zahlen.length === 2 ? [zahlen[0], zahlen[1]] : null;
}

/**
 * Beitragsänderungen im Rückblickfenster — zweistufig, siehe Dateikopf.
 *
 * @param {{vertraege?:Array<object>, events?:Array<object>}} quellen
 * @param {Date} jetzt
 * @param {number} [rueckblickTage]
 * @returns {{liste:Array<object>, unklar:number}}
 */
export function beitragsAenderungen(quellen = {}, jetzt, rueckblickTage = RUECKBLICK_BEITRAG) {
  const liste = [];
  const erfasst = new Set();
  let unklar = 0;

  const eintrag = (id, kunde, alt, neu, tage, herkunft, akteId = '', vermittler = '') => {
    const differenz = neu - alt;
    // Eine Änderung um 0 ist keine — sie entsteht nur durch Rundung im Text.
    if (!differenz) return;
    const prozent = alt > 0 ? (differenz / alt) * 100 : null;
    const gestiegen = differenz > 0;
    const gerundet = prozent === null ? null : Math.round(Math.abs(prozent) * 10) / 10;
    liste.push({
      art: 'beitragsaenderung',
      vertragId: String(id),
      akteId: String(akteId ?? ''),
      kunde,
      titel: `${gestiegen ? 'Beitrag steigt' : 'Beitrag sinkt'} um ${gerundet === null ? '—' : `${gerundet} %`}`,
      hinweis: `${alt} € → ${neu} €`,
      alt,
      neu,
      differenz,
      prozent,
      gestiegen,
      herkunft,
      tage,
      // Deutliche Erhöhungen sind der eigentliche Gesprächsanlass.
      sev: gestiegen && prozent !== null && prozent >= 10 ? 'high' : 'medium',
      vermittler: String(vermittler ?? '')
    });
  };

  // 1. Strukturiert am Vertrag — bevorzugt, weil eindeutig.
  for (const v of Array.isArray(quellen.vertraege) ? quellen.vertraege : []) {
    const alt = Number(v?.beitragVorher);
    const neu = Number(v?.beitrag);
    const tage = tageBis(v?.beitragGeaendertAm, jetzt);
    if (!Number.isFinite(alt) || !Number.isFinite(neu) || tage === null) continue;
    if (tage > 0 || tage < -rueckblickTage) continue;
    const id = String(v?._id ?? v?.id ?? '');
    erfasst.add(id);
    eintrag(
      id,
      String(v?.kundeName ?? '').trim() || 'Ohne Namen',
      alt,
      neu,
      tage,
      'vertrag',
      v?.akteId,
      v?.vermittler
    );
  }

  // 2. Text-Fallback aus dem Ereignisverlauf.
  for (const e of Array.isArray(quellen.events) ? quellen.events : []) {
    if (String(e?.typ ?? '') !== 'geaendert') continue;
    const tage = tageBis(e?.createdAt, jetzt);
    if (tage === null || tage > 0 || tage < -rueckblickTage) continue;

    const id = String(e?.vertragId ?? '');
    if (erfasst.has(id)) continue;

    const text = `${e?.titel ?? ''} ${e?.detail ?? ''}`;
    // Ohne Beitrags-Stichwort ist das Ereignis eine beliebige Änderung
    // (Adresse, Status, …) und gehört nicht in dieses Signal.
    if (!/beitrag|prämie|praemie/i.test(text)) continue;

    const paar = betraegeAusText(text);
    if (!paar) {
      unklar += 1;
      continue;
    }
    erfasst.add(id);
    eintrag(
      id,
      String(e?.kundeName ?? '').trim() || 'Ohne Namen',
      paar[0],
      paar[1],
      tage,
      'ereignis',
      e?.akteId,
      e?.vermittler
    );
  }

  return {
    liste: liste.sort((a, b) => b.tage - a.tage),
    unklar
  };
}

/**
 * Alle drei Signale in der Form, die verdichteKacheln() erwartet.
 *
 * @param {{kunden?:Array, vertraege?:Array, events?:Array}} quellen
 * @param {Date} jetzt
 * @param {object} [opt] Fenster-Überschreibungen
 * @returns {{geburtstage:Array, vertragsablaeufe:Array,
 *            beitragsaenderungen:Array, beitragUnklar:number}}
 */
export function bestandsSignale(quellen = {}, jetzt, opt = {}) {
  const beitrag = beitragsAenderungen(quellen, jetzt, opt.rueckblickTage);

  return {
    geburtstage: geburtstage(quellen.kunden, jetzt, opt.vorlaufGeburtstage),
    vertragsablaeufe: vertragsAblaeufe(quellen.vertraege, jetzt, {
      vorlaufTage: opt.vorlaufAblauf,
      fristMonate: opt.fristMonate
    }),
    beitragsaenderungen: beitrag.liste,
    beitragUnklar: beitrag.unklar
  };
}
