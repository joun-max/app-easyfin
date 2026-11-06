// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs — Rechteprüfungs-Dokumente aus Abteilung II des Grundbuchs.
//
// Martins Auftrag (verbatim, 04.08.): „die rechteerfassungslogik fehlt noch wie
// in easyhypo, hierzu muss dann auch die erweiterte Checkliste in Easydocs
// angezeigt werden nämlich die notwendigen dokumente für die rechteprüfung.
// Diese müssen im Katalog in easydocs hinzugefügt werden."
//
// Die Erfassung selbst liegt in Pro (Abt2Grundbuch.jsx → Datenpfad
// `proAnalyse.objektZusatz[i].abt2 = { rechte[], keineRechte, kommentar }`,
// Rechtsarten-Katalog `ABT2_RECHTE_TYPEN` in abt2Katalog.js, 24 Arten). Diese
// Datei ist die easyDocs-Seite: je erfasster Rechtsart die Prüf-Dokumente als
// Checklisten-Positionen, gematcht auf Presets aus src/data/catalog.js.
//
// ── EINE QUELLE (bewusste Abweichung von „importfrei") ──────────────────────
//
// Die fachliche Zuordnung Rechtsart → benötigte Unterlagen existiert BEREITS
// genau einmal: `ABT2_UNTERLAGEN` in
// src/pro/nativ/module/dokumente-abschluss/objektunterlagenKatalog.js
// (Wortlaut 1:1 aus ABT2_RECHTE_TYPEN[x].unterlagen des easyhypo-Prototyps,
// easybaufi-workflow.html 18204–18440). Von dort speisen sich schon der
// Objektunterlagen-Bestelldialog, `abt2Unterlagen()` und `benoetigteDokumente()`
// in abt2Katalog.js. Ein zweiter, hier abgeschriebener Satz derselben 78 Namen
// würde auseinanderlaufen — genau davor warnen die Kopfkommentare beider
// Dateien. Deshalb wird hier NICHT kopiert, sondern GELESEN und übersetzt.
//
// Beide importierten Dateien sind reine Datenmodule (kein JSX, kein I/O), damit
// bleibt diese Datei im Node-Assertionslauf ladbar
// (scripts/abt2ChecklisteAssertions.mjs).
//
// ── WAS HIER NEU IST: die Übersetzung ───────────────────────────────────────
//
// ABT2_UNTERLAGEN führt Prüf-Wortlaute („Löschungsbewilligung des Nießbrauchers
// (notariell)"), easyDocs braucht Katalog-Fächer. `WORTLAUT_ZU_KATALOG` ordnet
// jeden der 78 Wortlaute EINEM Katalognamen zu; der Original-Wortlaut bleibt als
// `hinweis` an der Position stehen und geht nicht verloren.
//
// Nicht jeder Eintrag ist ein Dokument: „Geburtsdatum des Berechtigten",
// „Anwesenheit der Nacherben beim Notartermin" oder „Abstimmung Ranggestaltung
// mit Notar" sind Angaben bzw. Prüfschritte des Beraters. Sie sind mit
// `katalog: null` als `angabe` markiert und werden NICHT zu Checklisten-
// Positionen — ein Upload-Fach dafür wäre nie zu befüllen. Sie bleiben in
// Pro sichtbar (Prüfschritte-Block in Abt2Grundbuch.jsx).
//
// ── PFLICHTSTUFE ────────────────────────────────────────────────────────────
//
// Aus dem Wortlaut abgeleitet, nicht geraten: „Ggf. …", „(falls …)", „(bei …)"
// und „(Alternative)" ⇒ 'situativ', alles andere ⇒ 'zwingend'. Die Stufe steht
// je Wortlaut ausgeschrieben in der Tabelle, damit sie prüfbar ist.
// ─────────────────────────────────────────────────────────────────────────────
import { ABT2_RECHTE_TYPEN } from '../../pro/nativ/module/bilanz-vollausbau/abt2Katalog.js';
import { ABT2_UNTERLAGEN } from '../../pro/nativ/module/dokumente-abschluss/objektunterlagenKatalog.js';

/** Quellenkennung dieser Ableitung (siehe QUELLE_PRIORITAET in checklisteMerge.js). */
export const QUELLE_RECHTEPRUEFUNG = 'rechtepruefung';

/** Zielsektion: Abt.-II-Rechte hängen am Objekt, nie am Antragsteller. */
export const SEKTION_RECHTEPRUEFUNG = 'immobilien';

/**
 * Prüf-Wortlaut aus ABT2_UNTERLAGEN → Katalogziel.
 *
 *   katalog: Preset-Name aus src/data/catalog.js (Kategorie `immobile`) —
 *            `null` bedeutet „Angabe/Prüfschritt, kein Upload-Fach".
 *   pflicht: 'zwingend' | 'situativ' (Ableitung siehe Kopf).
 *
 * Die Schlüssel sind die EXAKTEN Wortlaute. Kommt in Pro eine Unterlage hinzu,
 * schlägt scripts/abt2ChecklisteAssertions.mjs an, bis sie hier eingeordnet ist.
 */
export const WORTLAUT_ZU_KATALOG = {
  /* ── Grundbuch selbst (alle Varianten auf EIN Fach) ──────────────────── */
  'Aktueller Grundbuchauszug': { katalog: 'Grundbuchauszug', pflicht: 'zwingend' },
  'Aktueller Grundbuchauszug (< 4 Wochen)': { katalog: 'Grundbuchauszug', pflicht: 'zwingend' },
  'Aktueller Grundbuchauszug nach Löschung': { katalog: 'Grundbuchauszug', pflicht: 'zwingend' },
  'Ggf. aktueller Grundbuchauszug': { katalog: 'Grundbuchauszug', pflicht: 'situativ' },
  'Grundbuchauszug mit exaktem Wortlaut': { katalog: 'Grundbuchauszug', pflicht: 'zwingend' },
  'Grundbuchauszug mit Rangvorbehalt-Wortlaut': {
    katalog: 'Grundbuchauszug',
    pflicht: 'zwingend'
  },
  'Grundbuchauszug nach Löschung des Vermerks': {
    katalog: 'Grundbuchauszug',
    pflicht: 'zwingend'
  },
  'Löschung des ZV-Vermerks im Grundbuch': { katalog: 'Grundbuchauszug', pflicht: 'zwingend' },

  /* ── Lage/Fläche ────────────────────────────────────────────────────── */
  'Lageplan mit eingezeichnetem Wegeverlauf': {
    katalog: 'Flurkarte, Lageplan',
    pflicht: 'zwingend'
  },
  'Lageplan mit Leitungsführung': { katalog: 'Flurkarte, Lageplan', pflicht: 'zwingend' },
  'Lageplan mit betroffener Fläche': { katalog: 'Flurkarte, Lageplan', pflicht: 'zwingend' },
  'Lageplan mit betroffener Fläche (m²)': { katalog: 'Flurkarte, Lageplan', pflicht: 'zwingend' },
  // Berater-Angabe: die Fläche wird beschrieben, nicht belegt.
  'Beschreibung der betroffenen Fläche': { katalog: null, pflicht: 'zwingend' },
  'Wohnflächenangabe der betroffenen Räume': {
    katalog: 'Bauwerksberechnungen, Wohnfläche',
    pflicht: 'zwingend'
  },

  /* ── Dienstbarkeiten / Bewilligungen ────────────────────────────────── */
  'Leitungsrechtsvertrag (falls vorhanden)': {
    katalog: 'Dienstbarkeits-, Leitungsrechtsvertrag',
    pflicht: 'situativ'
  },
  'Ggf. Zustimmungserklärung des Berechtigten': {
    katalog: 'Zustimmungserklärung Berechtigter (Abt. II)',
    pflicht: 'situativ'
  },
  'Ggf. Genehmigung des Berechtigten für Vorhaben': {
    katalog: 'Zustimmungserklärung Berechtigter (Abt. II)',
    pflicht: 'situativ'
  },
  // Berater-Angaben zum Berechtigten (aus dem Grundbuchauszug zu erheben).
  'Identität & Kontakt des Berechtigten': { katalog: null, pflicht: 'zwingend' },
  'Liste der Berechtigten (z.B. Gemeinschaft)': { katalog: null, pflicht: 'zwingend' },

  /* ── Bebauungsbeschränkung ──────────────────────────────────────────── */
  'Baubeschreibung / Bauantrag zur Kollisionsprüfung': {
    katalog: 'Baubeschreibung',
    pflicht: 'zwingend'
  },

  /* ── Nießbrauch / Wohnrecht / Reallast / Altenteil ──────────────────── */
  'Löschungsbewilligung des Nießbrauchers (notariell)': {
    katalog: 'Löschungsbewilligung (Abt. II)',
    pflicht: 'zwingend'
  },
  'Löschungsbewilligung des Berechtigten (notariell)': {
    katalog: 'Löschungsbewilligung (Abt. II)',
    pflicht: 'zwingend'
  },
  'Löschungsbewilligung (falls angestrebt)': {
    katalog: 'Löschungsbewilligung (Abt. II)',
    pflicht: 'situativ'
  },
  'Notarielle Löschungsurkunde': { katalog: 'Löschungsbewilligung (Abt. II)', pflicht: 'zwingend' },
  'Notarielle Rangrücktrittserklärung (Alternative)': {
    katalog: 'Rangrücktrittserklärung',
    pflicht: 'situativ'
  },
  'Nachweis Lebenserwartung (Rentenbarwert-Berechnung)': {
    katalog: 'Rentenbarwert-Berechnung (Lebenserwartung)',
    pflicht: 'zwingend'
  },
  'Nachweis aktuelle Rentenhöhe': {
    katalog: 'Nachweis Rentenhöhe (Reallast, Altenteil)',
    pflicht: 'zwingend'
  },
  'Reallastvertrag / Übertragungsvertrag': {
    katalog: 'Reallast-, Übertragungsvertrag',
    pflicht: 'zwingend'
  },
  'Übergabevertrag (notariell, vollständig)': {
    katalog: 'Übergabevertrag Altenteil',
    pflicht: 'zwingend'
  },
  'Ggf. Versicherungsnachweis Pflegekomponente': {
    katalog: 'Versicherungsnachweis Pflegekomponente',
    pflicht: 'situativ'
  },
  'Ggf. Schenkungsvertrag zur Prüfung': { katalog: 'Schenkungsvertrag', pflicht: 'situativ' },
  // Berater-Angaben zur Barwert-Bewertung.
  'Geburtsdatum Berechtigte (für Bewertung)': { katalog: null, pflicht: 'zwingend' },
  'Geburtsdatum Berechtigter (Bewertung Barwert)': { katalog: null, pflicht: 'zwingend' },
  'Geburtsdatum des Berechtigten (für Bewertung)': { katalog: null, pflicht: 'zwingend' },
  'Aufgliederung der einzelnen Komponenten': { katalog: null, pflicht: 'zwingend' },

  /* ── Vorkaufsrechte ─────────────────────────────────────────────────── */
  'Verzichtserklärung des Berechtigten': {
    katalog: 'Verzichtserklärung Vorkaufsrecht',
    pflicht: 'zwingend'
  },
  'Nachweis über Nichtausübung des Vorkaufsrechts': {
    katalog: 'Verzichtserklärung Vorkaufsrecht',
    pflicht: 'zwingend'
  },
  'Negativzeugnis der Gemeinde (§ 28 BauGB)': {
    katalog: 'Negativzeugnis der Gemeinde (§ 28 BauGB)',
    pflicht: 'zwingend'
  },
  'Ausübungsverzicht-Schreiben der Gemeinde': {
    katalog: 'Negativzeugnis der Gemeinde (§ 28 BauGB)',
    pflicht: 'zwingend'
  },
  'Nachweis Fristablauf (2 Monate ab Mitteilung)': {
    katalog: 'Negativzeugnis der Gemeinde (§ 28 BauGB)',
    pflicht: 'zwingend'
  },

  /* ── Auflassungsvormerkung / Rangvorbehalt ──────────────────────────── */
  'Kaufvertrag (notariell beglaubigt)': {
    katalog: 'Notarieller Immobilien-Kaufvertrag',
    pflicht: 'zwingend'
  },
  'Nachweis Kaufpreiszahlung (bei Altbestand)': {
    katalog: 'Nachweis Kaufpreiszahlung',
    pflicht: 'situativ'
  },
  'Bestätigung der finanzierenden Bank zum Rang': {
    katalog: 'Stellungnahme der Bank zu Abt. II',
    pflicht: 'zwingend'
  },
  // Prüfschritt des Beraters mit dem Notar, kein Nachweis.
  'Abstimmung Ranggestaltung mit Notar': { katalog: null, pflicht: 'zwingend' },

  /* ── Erbrechtliche Vermerke ─────────────────────────────────────────── */
  Erbschein: { katalog: 'Erbschein, Testament', pflicht: 'zwingend' },
  'Erbschein / Testament': { katalog: 'Erbschein, Testament', pflicht: 'zwingend' },
  'Testamentsvollstreckerzeugnis des Nachlassgerichts': {
    katalog: 'Testamentsvollstreckerzeugnis',
    pflicht: 'zwingend'
  },
  'Zustimmung des Testamentsvollstreckers (notariell)': {
    katalog: 'Zustimmung Testamentsvollstrecker',
    pflicht: 'zwingend'
  },
  'Vollmacht / Genehmigungsurkunde': {
    katalog: 'Vollmacht, Genehmigungsurkunde',
    pflicht: 'zwingend'
  },
  'Zustimmung aller Nacherben (notariell beglaubigt)': {
    katalog: 'Zustimmung der Nacherben',
    pflicht: 'zwingend'
  },
  'Ggf. Gutachten Anwalt / Notar': {
    katalog: 'Rechtsgutachten Abt. II (Notar, Anwalt)',
    pflicht: 'situativ'
  },
  // Terminorganisation, kein Dokument.
  'Anwesenheit der Nacherben beim Notartermin': { katalog: null, pflicht: 'zwingend' },

  /* ── Insolvenz / Zwangsvollstreckung ────────────────────────────────── */
  'Nachweis Verfahrensstatus (Insolvenzgericht)': {
    katalog: 'Nachweise Insolvenzverfahren',
    pflicht: 'zwingend'
  },
  'Zustimmung Insolvenzverwalter (falls Verfahren läuft)': {
    katalog: 'Nachweise Insolvenzverfahren',
    pflicht: 'situativ'
  },
  'Aufhebungsbeschluss (falls Verfahren abgeschlossen)': {
    katalog: 'Nachweise Insolvenzverfahren',
    pflicht: 'situativ'
  },
  'Einstellungsbeschluss des Vollstreckungsgerichts': {
    katalog: 'Einstellungsbeschluss Vollstreckungsgericht',
    pflicht: 'zwingend'
  },
  'Einstellungsbeschluss des Gerichts': {
    katalog: 'Einstellungsbeschluss Vollstreckungsgericht',
    pflicht: 'zwingend'
  },
  'Nachweis Einigung mit Gläubiger': {
    katalog: 'Nachweis Einigung mit Gläubiger',
    pflicht: 'zwingend'
  },
  'Nachweis Einigung mit dem Gläubiger': {
    katalog: 'Nachweis Einigung mit Gläubiger',
    pflicht: 'zwingend'
  },

  /* ── Erbbaurecht ────────────────────────────────────────────────────── */
  'Erbbaurechtsvertrag (vollständig)': { katalog: 'Erbbaurechtsvertrag', pflicht: 'zwingend' },
  // Die Restlaufzeit steht im Erbbaurechtsvertrag — kein zweites Fach.
  'Nachweis Restlaufzeit': { katalog: 'Erbbaurechtsvertrag', pflicht: 'zwingend' },
  'Aktuelle Erbbauzinsabrechnung': { katalog: 'Erbbauzins-Nachweis', pflicht: 'zwingend' },
  'Nachweis Erbbaurechts-Versicherung': { katalog: 'Gebäudeversicherung', pflicht: 'zwingend' },

  /* ── Öffentlich-rechtliche Vermerke ─────────────────────────────────── */
  'Sanierungsgenehmigung der Gemeinde (§ 144 BauGB)': {
    katalog: 'Sanierungsgenehmigung (§ 144 BauGB)',
    pflicht: 'zwingend'
  },
  'Nachweis ob Sanierungsgebiet noch aktiv': {
    katalog: 'Sanierungsgenehmigung (§ 144 BauGB)',
    pflicht: 'zwingend'
  },
  'Ausgleichsbetragsbescheid der Gemeinde': {
    katalog: 'Ausgleichsbetragsbescheid der Gemeinde',
    pflicht: 'zwingend'
  },
  'Umlegungsplan (aktueller Stand)': { katalog: 'Umlegungsplan', pflicht: 'zwingend' },
  'Nachweis Verfahrensstatus bei der Behörde': { katalog: 'Umlegungsplan', pflicht: 'zwingend' },
  // Terminprognose der Behörde, kein Nachweis.
  'Voraussichtlicher Abschluss des Verfahrens': { katalog: null, pflicht: 'zwingend' },

  /* ── Baulast ────────────────────────────────────────────────────────── */
  'Auszug aus Baulastenverzeichnis (Bauamt)': {
    katalog: 'Baulastenverzeichnis',
    pflicht: 'zwingend'
  },
  'Baulastenerklärung im Wortlaut': { katalog: 'Baulastenverzeichnis', pflicht: 'zwingend' },
  'Aufhebungserklärung (falls möglich)': {
    katalog: 'Aufhebungserklärung Baulast',
    pflicht: 'situativ'
  },

  /* ── Realgemeinde ───────────────────────────────────────────────────── */
  'Satzung der Realgemeinde': {
    katalog: 'Satzung, Mitgliedsbescheinigung Realgemeinde',
    pflicht: 'zwingend'
  },
  Mitgliedsbescheinigung: {
    katalog: 'Satzung, Mitgliedsbescheinigung Realgemeinde',
    pflicht: 'zwingend'
  },
  'Übertragungsdokumentation beim Eigentumswechsel': {
    katalog: 'Satzung, Mitgliedsbescheinigung Realgemeinde',
    pflicht: 'zwingend'
  },
  'Ggf. Beitragsnachweise oder Auszahlungsnachweise': {
    katalog: 'Beitrags-, Auszahlungsnachweise Realgemeinde',
    pflicht: 'situativ'
  },

  /* ── Sonstiges ──────────────────────────────────────────────────────── */
  'Ggf. Rechtsgutachten Notar / Anwalt': {
    katalog: 'Rechtsgutachten Abt. II (Notar, Anwalt)',
    pflicht: 'situativ'
  },
  'Stellungnahme der Bank zur Finanzierbarkeit': {
    katalog: 'Stellungnahme der Bank zu Abt. II',
    pflicht: 'zwingend'
  }
};

/**
 * Rechtsart (typKey) → Dokumentbedarf.
 *
 * Abgeleitet aus ABT2_UNTERLAGEN, nicht abgeschrieben. Jede der 24 Rechtsarten
 * aus ABT2_RECHTE_TYPEN hat einen Eintrag; Rechtsarten ohne belegte Unterlagen
 * bekämen eine leere Liste (aktuell gibt es keine — alle 24 sind in
 * ABT2_UNTERLAGEN gepflegt).
 *
 * `name` ist der KATALOGNAME (Matchziel), `wortlaut` der Original-Prüftext.
 * Angaben/Prüfschritte (katalog: null) erscheinen mit `name: null` und werden
 * von rechteZuDokumenten() übersprungen.
 *
 * @type {Record<string, Array<{name: string|null, wortlaut: string,
 *                              pflicht: 'zwingend'|'situativ', hinweis: string}>>}
 */
export const ABT2_DOKUMENT_BEDARF = Object.fromEntries(
  ABT2_RECHTE_TYPEN.map((typ) => {
    const wortlaute = Array.isArray(ABT2_UNTERLAGEN[typ.key]) ? ABT2_UNTERLAGEN[typ.key] : [];

    return [
      typ.key,
      wortlaute.map((wortlaut) => {
        const ziel = WORTLAUT_ZU_KATALOG[wortlaut] ?? null;

        return {
          name: ziel?.katalog ?? null,
          wortlaut,
          pflicht: ziel?.pflicht ?? 'situativ',
          hinweis: `Abt. II ${typ.name}: ${wortlaut}`
        };
      })
    ];
  })
);

/**
 * Rückfall für Rechtsarten, die der Katalog (noch) nicht kennt — wörtlich
 * derselbe wie GENERISCHES_DOKUMENT in abt2Katalog.js (Z. 805): ohne bekannte
 * Rechtsart bleibt die Eintragungsbewilligung der einzige belegbare Nachweis.
 * Es wird nichts erfunden, nur nicht verschwiegen.
 */
export const GENERISCHES_DOKUMENT = 'Eintragungsbewilligung (Abt. II)';

/** Klartextname einer Rechtsart (für Hinweistexte); unbekannt ⇒ der Schlüssel. */
export function rechtsartName(typKey) {
  return ABT2_RECHTE_TYPEN.find((t) => t.key === typKey)?.name ?? String(typKey ?? '');
}

/**
 * Erfasste Abt.-II-Rechte → Checklisten-Rohpositionen.
 *
 * Gelesen wird `typKey` bzw. `typ` (Abt2Grundbuch.jsx schreibt `typ`, die
 * Kataloge lesen `typKey` — siehe src/server/meilensteine/erkenne.js). Wie
 * `abt2Unterlagen()` zählen nur Rechte, die noch am Objekt hängen: Status leer,
 * 'eingetragen' oder 'unbekannt'. Gelöschte Rechte brauchen keine Prüfung mehr.
 *
 * Dedupliziert über den Katalognamen: mehrere Rechte, die denselben Nachweis
 * verlangen, ergeben EINE Position; alle beitragenden Wortlaute stehen im
 * Hinweis, alle beitragenden Rechtsarten in `rechtsarten[]`. Pflicht ist
 * ODER-verknüpft — verlangt EIN Recht den Nachweis zwingend, ist er zwingend.
 *
 * `pflicht` ist bewusst ein Boolean: die Positionen gehen unverändert in
 * fuehreZusammen() (checklisteMerge.js liest `pflicht === true`). Die Stufe
 * bleibt zusätzlich in `pflichtStufe` erhalten.
 *
 * @param {Array<{typKey?:string, typ?:string, status?:string}>} rechteListe
 * @returns {Array<object>} Rohpositionen für fuehreZusammen()
 */
export function rechteZuDokumenten(rechteListe) {
  const karte = new Map();

  (Array.isArray(rechteListe) ? rechteListe : [])
    .filter((r) => {
      const status = String(r?.status ?? '').trim();

      return !status || status === 'eingetragen' || status === 'unbekannt';
    })
    .forEach((recht) => {
      const key = String(recht?.typKey ?? recht?.typ ?? '');
      if (!key) return;

      const bedarf = Array.isArray(ABT2_DOKUMENT_BEDARF[key])
        ? ABT2_DOKUMENT_BEDARF[key]
        : [
            {
              name: GENERISCHES_DOKUMENT,
              wortlaut: GENERISCHES_DOKUMENT,
              pflicht: 'zwingend',
              hinweis: `Abt. II (Rechtsart „${key}" nicht im Katalog): ${GENERISCHES_DOKUMENT}`
            }
          ];

      bedarf.forEach((eintrag) => {
        // Angabe/Prüfschritt ohne Upload-Fach — gehört nicht in die Checkliste.
        if (!eintrag.name) return;

        const vorhanden = karte.get(eintrag.name);
        if (!vorhanden) {
          karte.set(eintrag.name, {
            name: eintrag.name,
            sektion: SEKTION_RECHTEPRUEFUNG,
            quelle: QUELLE_RECHTEPRUEFUNG,
            pflicht: eintrag.pflicht === 'zwingend',
            pflichtStufe: eintrag.pflicht,
            hinweis: eintrag.hinweis,
            rechtsart: rechtsartName(key),
            rechtsarten: [rechtsartName(key)],
            wortlaute: [eintrag.wortlaut]
          });

          return;
        }

        const zwingend = vorhanden.pflicht || eintrag.pflicht === 'zwingend';
        const rechtsarten = [...new Set([...vorhanden.rechtsarten, rechtsartName(key)])];
        const wortlaute = [...new Set([...vorhanden.wortlaute, eintrag.wortlaut])];

        karte.set(eintrag.name, {
          ...vorhanden,
          pflicht: zwingend,
          pflichtStufe: zwingend ? 'zwingend' : 'situativ',
          rechtsart: rechtsarten.join(', '),
          rechtsarten,
          wortlaute,
          hinweis: `Abt. II ${rechtsarten.join(', ')}: ${wortlaute.join('; ')}`
        });
      });
    });

  return [...karte.values()];
}

/**
 * Alle Abt.-II-Rechte eines Falls (alle Objekte).
 * Datenpfad: `proAnalyse.objektZusatz[i].abt2.rechte[]` — identisch zu
 * abt2Rechte() in src/server/meilensteine/erkenne.js.
 */
export function abt2RechteAusFall(vorgang) {
  const zusatz = vorgang?.proAnalyse?.objektZusatz;
  if (!Array.isArray(zusatz)) return [];

  return zusatz.flatMap((o) => (Array.isArray(o?.abt2?.rechte) ? o.abt2.rechte : []));
}
