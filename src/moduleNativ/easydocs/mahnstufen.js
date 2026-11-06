// ─────────────────────────────────────────────────────────────────────────────
// EasyDocs · Mahnstufen — nativer Nachbau der easyhypo-Erinnerungslogik
// (Auftrag Martin 11.08.2026: „analysiere diese logik zunächst einmal aus
// easyhypo, dort hatte ich es schon feinjustiert, überarbeite es aber einmal
// und baue es nativ nach").
//
// VORBILD (easyhypo-cowork): models/DokumentAnforderung.ts führt je Anforderung
// `erinnerungsStufe`, `letzteErinnerungAm` und `faelligkeitTage` (Default 3/7);
// pages/api/cases/[id]/dokument-anforderungen.ts rechnet die Fälligkeit
// ON-ACCESS (bewusst KEIN Cron), meldet fällige Erinnerungen nur — gesendet
// wird ausschließlich per expliziter Nutzer-Aktion; ist die Eskalation
// ausgeschöpft, ist der Vermittler dran statt des Kunden.
//
// ÜBERARBEITUNG gegenüber dem Vorbild (die drei dünnen Stellen):
//   1. BÜNDELUNG JE BETEILIGTEM statt je Anforderung — fünf offene Unterlagen
//      einer Person sind EIN Mahnstand, nicht fünf getrennte Zähler.
//   2. RUHEFRIST: nach jeder Aktion (Anforderung ODER Erinnerung) ist der
//      Empfänger einige Tage gesperrt — sonst könnte Stufe 2 einen Tag nach
//      Stufe 1 fällig werden, nur weil die Fristen das rechnerisch hergeben.
//   3. DREI STUFEN mit klarer Tonlage (Erinnerung → Nachfassen → letzte
//      Aufforderung) statt zwei; danach Eskalation an den Vermittler.
//
// KEINE eigene Datenspur: der Mahnstand wird vollständig aus dem
// Versandarchiv abgeleitet (jeder Eintrag trägt je Empfänger den
// `benachrichtigungsTyp`). Damit gibt es nichts zu migrieren und die
// Historie bleibt die einzige Wahrheit. Reine Funktionen, kein I/O.
//
// ⚠ Die MAILTEXTE der Stufen 2/3 sind Kundenkommunikation und hier bewusst
//   NICHT verdrahtet — die Stufe wird angezeigt und gezählt, der Versand
//   nutzt den bestehenden, unveränderten Erinnerungstext (juristische
//   Freigabe schärferer Formulierungen steht aus).
// ─────────────────────────────────────────────────────────────────────────────

/** Stufenplan: fällig n Tage nach der letzten Anforderung. */
export const MAHN_STUFEN = [
  { nr: 1, label: 'Erinnerung', nachTagen: 3 },
  { nr: 2, label: 'Nachfassen', nachTagen: 7 },
  { nr: 3, label: 'Letzte Aufforderung', nachTagen: 14 }
];

/** Mindestabstand zwischen zwei Aktionen an denselben Empfänger. */
export const RUHEFRIST_TAGE = 2;

const TAG_MS = 24 * 60 * 60 * 1000;

function zeitVon(eintrag) {
  const roh = eintrag?.createdAt ?? eintrag?.sentAt ?? eintrag?.date ?? null;
  const t = roh ? new Date(roh).getTime() : NaN;

  return Number.isFinite(t) ? t : null;
}

/**
 * Mahnstand je Beteiligtem aus dem Versandarchiv ableiten.
 *
 * @param {Array} historie  Einträge des Versandarchivs (Reihenfolge egal).
 *        Je Eintrag werden `data.participants[]` mit `email`, `name` und
 *        optional `benachrichtigungsTyp === 'erinnerung'` gelesen.
 * @param {number} [jetzt]  Zeitpunkt der Betrachtung (Tests!).
 * @returns {Map<string, object>} email(lowercase) → {
 *   email, name, anforderungAm, letzteAktionAm, erinnerungen,
 *   naechsteStufe (1..3 | null bei Eskalation), label,
 *   faellig, faelligSeitTagen, ruheBis, eskalation }
 */
export function mahnstandJeBeteiligtem(historie, jetzt = Date.now()) {
  const stand = new Map();

  const eintraege = (Array.isArray(historie) ? historie : [])
    .map((e) => ({ e, t: zeitVon(e) }))
    .filter((x) => x.t)
    .sort((a, b) => a.t - b.t);

  for (const { e, t } of eintraege) {
    const teilnehmer = e?.data?.participants ?? e?.participants ?? [];
    for (const p of Array.isArray(teilnehmer) ? teilnehmer : []) {
      const email = String(p?.email ?? '')
        .trim()
        .toLowerCase();
      if (!email) continue;
      const s = stand.get(email) ?? {
        email,
        name: p?.name ?? '',
        anforderungAm: null,
        letzteAktionAm: null,
        erinnerungen: 0
      };
      if (!s.name && p?.name) s.name = p.name;
      s.letzteAktionAm = Math.max(s.letzteAktionAm ?? 0, t);
      if (p?.benachrichtigungsTyp === 'erinnerung') {
        s.erinnerungen += 1;
      } else {
        // Neue ANFORDERUNG beginnt einen frischen Zyklus: Zähler zurück.
        s.anforderungAm = t;
        s.erinnerungen = 0;
      }
      stand.set(email, s);
    }
  }

  for (const s of stand.values()) {
    const eskalation = s.erinnerungen >= MAHN_STUFEN.length;
    const stufe = eskalation ? null : MAHN_STUFEN[s.erinnerungen];
    const basis = s.anforderungAm ?? s.letzteAktionAm;
    const faelligAb = stufe && basis ? basis + stufe.nachTagen * TAG_MS : null;
    const ruheBis = (s.letzteAktionAm ?? 0) + RUHEFRIST_TAGE * TAG_MS;
    const startAb = faelligAb ? Math.max(faelligAb, ruheBis) : null;
    s.naechsteStufe = stufe ? stufe.nr : null;
    s.label = stufe ? stufe.label : 'Eskalation an den Vermittler';
    s.eskalation = eskalation;
    s.ruheBis = ruheBis;
    s.faellig = Boolean(startAb && jetzt >= startAb);
    s.faelligSeitTagen = s.faellig ? Math.floor((jetzt - startAb) / TAG_MS) : 0;
  }

  return stand;
}

/** Kurztext für die Anzeige am Empfänger, z. B. „Stufe 2 (Nachfassen) · fällig". */
export function mahnHinweis(s) {
  if (!s) return '';
  if (s.eskalation) return 'Stufen ausgeschöpft — Vermittler übernimmt';
  if (s.faellig)
    return `Stufe ${s.naechsteStufe} (${s.label}) · fällig${
      s.faelligSeitTagen > 0 ? ` seit ${s.faelligSeitTagen} T` : ''
    }`;

  return `Stufe ${s.naechsteStufe} (${s.label}) · noch nicht fällig`;
}
