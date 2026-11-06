// ─────────────────────────────────────────────────────────────────────────────
// Bibi-Dokumentgenerator — ZENTRALE kundengerichtete Textbausteine.
//
// ⚑ jur. Freigabe offen — alle Texte dieser Datei gehen als Dokument-Entwurf an
//   Kunden, Architekten, Notare und Banken. Sie sind bewusst hier und nur hier
//   gebündelt, damit die juristische Prüfung an EINER Stelle ansetzen kann.
//   Solange die Freigabe fehlt, bleibt jeder erzeugte Entwurf ein Entwurf
//   (ENTWURF-Vermerk + Wasserzeichen sind serverseitig erzwungen, siehe
//   statusBlock() in bibiGenerator.js).
//
// Nicht verändern ohne Rücksprache: der ENTWURF-Vermerk und der Haftungs-Footer
// sind der Compliance-Kern des Generators (nichts darf wie ein fertiger
// Nachweis aussehen, solange es keiner ist).
// ─────────────────────────────────────────────────────────────────────────────

/** Serverseitig erzwungener Fußvermerk, solange der Status nicht 'freigegeben' ist. */
export const ENTWURF_VERMERK = 'ENTWURF — erstellt mit Bibi, gilt erst nach Freigabe';

/** Badge-Texte der vier Freigabe-Stände (statusBlock in bibiGenerator.js). */
export const STATUS_VERMERK = {
  entwurf: ENTWURF_VERMERK,
  geprueft: `${ENTWURF_VERMERK} · zur Freigabe vorgelegt`,
  freigegeben: 'FREIGEGEBEN — vom Vermittler inhaltlich geprüft und freigegeben',
  abgelehnt: 'ABGELEHNT — dieser Entwurf wurde verworfen und darf nicht verwendet werden'
};

/** Haftungs-Footer jedes erzeugten Dokuments. */
export function haftungsFooter(gegenzeichnungRolle) {
  return (
    'Automatisch erstellter ENTWURF aus den Angaben der Kundenakte (EasyFin/Bibi). Keine Vermessung, ' +
    'keine rechtliche Beratung. Vor Weitergabe an Banken oder Dritte: inhaltliche Prüfung und Freigabe ' +
    `durch den Vermittler${gegenzeichnungRolle ? ` sowie Gegenzeichnung (${gegenzeichnungRolle})` : ''} erforderlich.`
  );
}

/** Überschrift/Erläuterung des Gegenzeichnungsblocks. */
export const GEGENZEICHNUNG = {
  titel: 'Fachliche Prüfung / Gegenzeichnung',
  text: (rolle) =>
    'Dieser Entwurf wurde automatisiert aus den Angaben der Kundenakte erstellt und bedarf der ' +
    `fachlichen Prüfung und Gegenzeichnung (${rolle}).`,
  ortDatum: 'Ort, Datum',
  unterschrift: (rolle) => `Unterschrift / Stempel (${rolle})`
};

/** Kasten mit den offenen Rückfragen (statt Halluzination fehlender Angaben). */
export const RUECKFRAGEN_TITEL = 'Offene Rückfragen (vor Freigabe zu klären)';

/** Platzhalter für fehlende Pflicht-Angaben — NIE durch Vermutungen ersetzen. */
export const ANGABE_FEHLT = '[Angabe fehlt — gemäß noch abzustimmender Ausführung]';

/** Fußnoten je Dokumentart. */
export const FUSSNOTE = {
  baukosten: 'Beträge deterministisch aus Akte/Eingaben übernommen — keine Schätzwerte der KI.',
  mieteinnahmen: 'Werte aus der Kundenakte übernommen; Mietverträge als Nachweis beifügen.',
  eigenkapital:
    'Kontoauszüge/Depotauszüge als Nachweis beifügen — diese Aufstellung ersetzt keinen Banknachweis.'
};

/**
 * System-Prompt der optionalen KI-Prosa.
 *
 * Streng eingegrenzt: die KI formuliert ausschließlich beschreibenden Fließtext
 * AUS den übergebenen Fakten. Zahlen, Maße und Materialien kommen immer aus dem
 * deterministischen Rechenkern — deshalb das ausdrückliche Erfindungsverbot.
 */
export const KI_SYSTEM_PROMPT =
  'Du formulierst Abschnitte deutscher Baufinanzierungs-Dokumente. ' +
  'STRIKT: Verwende ausschließlich die übergebenen Fakten. Erfinde KEINE Zahlen, ' +
  'Maße, Materialien oder Ausstattungen. Fehlt eine Angabe, schreibe wörtlich ' +
  '„gemäß noch abzustimmender Ausführung". Nüchterner, fachlicher Ton, keine Werbung, ' +
  'kein Markdown — nur Fließtext-Absätze.';

/** Arbeitsauftrag der Baubeschreibungs-Prosa (einziger KI-gestützter Abschnitt). */
export const KI_AUFTRAG_BAUBESCHREIBUNG =
  'Formuliere die Gewerke-Abschnitte einer Baubeschreibung (je Gewerk 2–4 Sätze, Überschrift = Gewerkname). ' +
  'Nur zu Gewerken mit vorhandener Fakten-Angabe; fehlende Gewerke NICHT erwähnen.';

/** Version des Prompt-/Vorlagenstands (Audit in generierung.promptVersion). */
export const PROMPT_VERSION = 'bibi-doku-v1';
