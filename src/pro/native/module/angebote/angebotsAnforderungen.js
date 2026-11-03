// ─────────────────────────────────────────────────────────────────────────────
// Angebots-Anforderungen — was die GEMERKTEN Banken vom Fall noch brauchen.
//
// Martin 30.08.2026, verbatim: „die vervollständigungsanalyse muss anhand der
// Angebotsmerkung funktionieren und dem Bibi annahmescoring sodass die
// angebotseingabe anpassung anhand des Bibi scorings funktioniert".
//
// WARUM: Die Vollständigkeitsanalyse hat bislang eine STATISCHE Feldliste
// abgehakt (vollstaendigkeitRechnen.js). Damit stand 100 % auch dann, wenn der
// gemerkten Bank noch drei K.O.-relevante Angaben fehlten — und umgekehrt
// mahnte sie Felder an, die für die gewählte Bank gar keine Rolle spielen.
// Ab hier zählt zusätzlich, was die konkret gemerkten Banken laut ihrem
// Bibi-Annahmescoring (BankRegel regelKlasse 'annahme' → bankMachbarkeit.js /
// kriterienMatrix.js) tatsächlich verlangen.
//
// Diese Datei ist REINE LOGIK: kein React, kein Fetch, kein mongoose, und
// bewusst alias-frei — damit `node` sie in den Assertions ohne @/-Resolver
// laden kann. Das Scoring selbst liefert die Route
// src/pages/api/pro/angebots-scoring.js.
// ─────────────────────────────────────────────────────────────────────────────

/** Ablage des zuletzt geholten Scorings in der Akte (Suite-Zusatz, kein EP2-Feld). */
export const PFAD_ANGEBOTS_SCORING = 'proAnalyse.angebotsScoring';

/** Ampel-Rang für die Sortierung: das Kritischste zuerst. */
const AMPEL_RANG = { rot: 0, gelb: 1, gruen: 2 };

/**
 * Bankname einer Angebotszeile — dieselbe Lesereihenfolge wie
 * moduleNativ/antragsturbo/bankKontext.server.js#anbieterNamenAusCase, damit
 * Merkliste und Antragsturbo dieselbe Bank meinen.
 */
export function bankNameAusAngebot(angebot) {
  const a = angebot ?? {};
  const darlehen = Array.isArray(a.darlehen) ? a.darlehen[0] : undefined;
  const bauspar = Array.isArray(a.bausparAngebote) ? a.bausparAngebote[0] : undefined;

  return String(
    darlehen?.produktAnbieter?.name ??
      a.produktAnbieter?.name ??
      bauspar?.bausparkasse?.name ??
      a.darlehensgeber?.name ??
      a.anbieter ??
      a.bank ??
      a.bankName ??
      a.institut ??
      a.gesellschaft ??
      ''
  ).trim();
}

/**
 * Bank-Namen aus der Angebotsmerkung — dedupliziert, Reihenfolge erhalten.
 * Namenlose Zeilen fallen raus (ohne Namen ist kein Scoring auflösbar).
 */
export function bankNamenAusAngeboten(gemerkteAngebote) {
  const liste = Array.isArray(gemerkteAngebote) ? gemerkteAngebote : [];
  const gesehen = new Set();
  const namen = [];
  for (const eintrag of liste) {
    const name = bankNameAusAngebot(eintrag);
    if (!name) continue;
    const schluessel = name.toLowerCase();
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    namen.push(name);
  }

  return namen;
}

/**
 * Fehlende Angaben EINER Bank als Klartext-Labels.
 *
 * Zwei Quellen, bewusst getrennt gehalten:
 *  · `koKriterien`      — verletzte K.O.-Regel: die Bank sagt heute NEIN.
 *    Das ist keine Lücke in den Daten, sondern ein Befund; er gehört trotzdem
 *    in die Liste, weil er die Angebotseingabe genauso stoppt.
 *  · `fehlendeDatenpunkte` — die Bank kann mangels Angabe nicht prüfen.
 */
export function fehlendeAngabenEinerBank(bank) {
  const b = bank ?? {};
  const ko = (b.koKriterien ?? []).map((k) => `K.O. ${k.kriterium}`);
  const daten = (b.fehlendeDatenpunkte ?? []).map(
    (d) => d.label || `${d.kriterium ?? 'Angabe'}: ${d.feldPfad ?? ''}`.trim()
  );

  return [...ko, ...daten];
}

/**
 * Erfüllungsgrad EINER Bank in Prozent.
 *
 * Bewusst NICHT der Machbarkeits-Score: der bestraft verletzte Regeln
 * („passt die Bank zum Fall?"), hier zählt die Vollständigkeit der Eingabe
 * („kann die Bank überhaupt prüfen?"). Grundlage ist deshalb die
 * Kriterien-Abdeckung — geprüfte Kriterien geteilt durch alle Kriterien —
 * gedeckelt auf 0, sobald ein K.O. gerissen ist: eine gesperrte Bank ist für
 * die Angebotseingabe zu 0 % brauchbar, egal wie voll der Datensatz ist.
 */
export function erfuellungBank(bank) {
  const b = bank ?? {};
  if (b.koGesperrt === true) return 0;
  const prozent = Number(b.abdeckung?.prozent);

  return Number.isFinite(prozent) ? Math.max(0, Math.min(100, Math.round(prozent))) : 0;
}

/**
 * Bereichs-Status „Bankanforderungen" für die Vollständigkeitsanalyse.
 *
 * Format identisch zu bereichStatus() in vollstaendigkeitRechnen.js
 * ({ prozent, fehlt[] }), damit der Bereich sich nahtlos in die bestehende
 * Anzeige einreiht.
 *
 * Ohne gemerkte Angebote gibt es KEINEN Bereich (null) — die Analyse soll
 * nicht wegen einer leeren Merkliste ins Rote laufen.
 *
 * @param {{banken?:Array, hinweis?:string}} scoring Antwort von /api/pro/angebots-scoring
 * @param {{maxFehlt?:number}} [opts] Kürzung der Klartext-Liste (Default 8)
 */
export function bankAnforderungenStatus(scoring, opts = {}) {
  const banken = Array.isArray(scoring?.banken) ? scoring.banken : [];
  if (banken.length === 0) return null;

  const maxFehlt = Number.isFinite(opts.maxFehlt) ? opts.maxFehlt : 8;
  const werte = banken.map(erfuellungBank);
  const prozent = Math.round(werte.reduce((s, w) => s + w, 0) / werte.length);

  // Klartext-Liste: je Bank die Lücken, mit Bankname davor — sonst weiß der
  // Berater nicht, WEM die Angabe fehlt.
  const fehltRoh = banken.flatMap((b) =>
    fehlendeAngabenEinerBank(b).map((text) => `${b.bankName || 'Bank'}: ${text}`)
  );
  const fehlt = fehltRoh.slice(0, maxFehlt);
  if (fehltRoh.length > maxFehlt) {
    fehlt.push(`… +${fehltRoh.length - maxFehlt} weitere Angabe(n)`);
  }

  return { prozent, fehlt, bankAnzahl: banken.length, luecken: fehltRoh.length };
}

/**
 * Detailzeilen je gemerkter Bank für die Anzeige — kritischste zuerst
 * (rot vor gelb vor grün, innerhalb der Ampel die niedrigste Erfüllung oben).
 */
export function bankZeilen(scoring) {
  const banken = Array.isArray(scoring?.banken) ? scoring.banken : [];

  return banken
    .map((b) => ({
      bankId: b.bankId ?? '',
      bankName: b.bankName || 'Unbekannte Bank',
      ampel: b.ampel || 'gelb',
      score: Number(b.machbarkeitScore) || 0,
      erfuellung: erfuellungBank(b),
      koGesperrt: b.koGesperrt === true,
      regelAnzahl: Number(b.regelAnzahl) || 0,
      fehlt: fehlendeAngabenEinerBank(b)
    }))
    .sort(
      (a, b) =>
        (AMPEL_RANG[a.ampel] ?? 3) - (AMPEL_RANG[b.ampel] ?? 3) ||
        a.erfuellung - b.erfuellung ||
        a.bankName.localeCompare(b.bankName, 'de')
    );
}

/**
 * Nachforderungsliste über ALLE gemerkten Banken: derselbe Feldpfad wird nur
 * EINMAL angemahnt, mit der Liste der Banken, die ihn brauchen. Das ist die
 * Arbeitsliste für die Angebotseingabe — ein Feld nachtragen bedient oft
 * mehrere Banken gleichzeitig, deshalb absteigend nach Bankanzahl sortiert.
 */
export function nachforderungen(scoring) {
  const banken = Array.isArray(scoring?.banken) ? scoring.banken : [];
  const proPfad = new Map();

  for (const b of banken) {
    for (const d of b.fehlendeDatenpunkte ?? []) {
      const pfad = String(d.feldPfad ?? '').trim();
      if (!pfad) continue;
      const treffer = proPfad.get(pfad);
      if (treffer) {
        if (!treffer.banken.includes(b.bankName)) treffer.banken.push(b.bankName);
        if (!treffer.kriterien.includes(d.kriterium)) treffer.kriterien.push(d.kriterium);
      } else {
        proPfad.set(pfad, {
          feldPfad: pfad,
          kriterien: [d.kriterium].filter(Boolean),
          banken: [b.bankName].filter(Boolean),
          label: d.label || `Angabe »${pfad}« fehlt für die Bankprüfung`
        });
      }
    }
  }

  return [...proPfad.values()].sort(
    (a, b) => b.banken.length - a.banken.length || a.feldPfad.localeCompare(b.feldPfad)
  );
}
