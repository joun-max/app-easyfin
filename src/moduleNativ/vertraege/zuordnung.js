/**
 * ═════════════════════════════════════════════════════════════════════════════
 *  Signal-Offenlegung für die Einzelzuordnung eines Bestandskandidaten
 * ═════════════════════════════════════════════════════════════════════════════
 *
 * WOZU. Martins Auftrag (verbatim, 30.07.2026): „wieso steht hier etwas von
 * easyhypo, die daten ziehen wir doch direkt aus blaudirekt in easyfin bitte
 * direkt die verträge aus blau hier dem kunden zusortieren". Zugeordnet wird je
 * Kandidat mit einem Klick — bei Match-Güte „unsicher" aber erst, nachdem
 * OFFENGELEGT wurde, worauf die Übereinstimmung beruht und was abweicht. Der
 * Rechenkern des Abgleichs (src/server/blaudirekt/kundenMatch.js) verlangt für
 * einen Treffer Namensgleichheit + mindestens zwei Signale; alles darunter ist
 * „unsicher" und braucht eine menschliche Entscheidung.
 *
 * REINE FUNKTIONEN, keine React-Abhängigkeit — deshalb in
 * scripts/vertraegeAssertions.mjs ohne Browser prüfbar.
 */

/** Lesbare Signalnamen (Schlüssel wie in kundenMatch.js → SIGNAL_LABEL). */
export const SIGNAL_TEXT = {
  name: 'Name',
  firma: 'Firmenname',
  geburtsdatum: 'Geburtsdatum',
  adresse: 'Adresse (PLZ + Straße)',
  email: 'E-Mail'
};

/** ISO- oder Zeitstempel-Datum als deutsches Datum; unklare Werte bleiben, wie sie sind. */
export function datumAnzeige(wert) {
  const s = String(wert ?? '').trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);

  return iso ? `${iso[3]}.${iso[2]}.${iso[1]}` : s;
}

/** Anzeigename des Suite-Kunden aus den Profilsignalen. */
export function suiteAnzeige(profil = {}) {
  return (
    [profil.vorname, profil.nachname].filter(Boolean).join(' ').trim() ||
    String(profil.firma ?? '').trim()
  );
}

/**
 * Offenlegung für den Bestätigungsdialog eines unsicheren Kandidaten.
 *
 * @param {{signale?: string[], anzeige?: string, geburtsdatum?: string,
 *   nummer?: string, begruendung?: string}} kandidat  Vorschlag aus GET /api/vertraege/bruecke
 * @param {{vorname?, nachname?, firma?, geburtsdatum?, plz?, email?}} profil Suite-Kundenprofil
 * @returns {{kopf: string, abweichungen: string[], text: string}}
 */
export function unsicherHinweis(kandidat = {}, profil = {}) {
  const signale = Array.isArray(kandidat.signale) ? kandidat.signale.filter(Boolean) : [];
  const erfuellt = signale.map((s) => SIGNAL_TEXT[s] ?? s).join(' + ');
  const kopf = erfuellt
    ? `Übereinstimmung nur über ${erfuellt}`
    : 'Keine übereinstimmenden Signale';

  const abweichungen = [];

  // Name — das Pflichtsignal. Fehlt es, ist das der wichtigste Hinweis.
  if (!signale.includes('name') && !signale.includes('firma')) {
    const suite = suiteAnzeige(profil);
    const bestand = String(kandidat.anzeige ?? '').trim();
    if (suite && bestand) abweichungen.push(`Namen weichen ab: ${suite} vs. ${bestand}`);
    else abweichungen.push('Name ist nicht auf beiden Seiten hinterlegt');
  }

  // Geburtsdatum — abweichend wäre im Abgleich ein harter Ausschluss gewesen,
  // hier kann also nur „fehlt" oder „nicht geprüft" der Grund sein.
  if (!signale.includes('geburtsdatum')) {
    const suite = datumAnzeige(profil.geburtsdatum);
    const bestand = datumAnzeige(kandidat.geburtsdatum);
    if (suite && bestand) abweichungen.push(`Geburtsdaten weichen ab: ${suite} vs. ${bestand}`);
    else abweichungen.push('Geburtsdatum ist nicht auf beiden Seiten hinterlegt');
  }

  if (!signale.includes('adresse')) abweichungen.push('Adresse stimmt nicht überein');
  if (!signale.includes('email')) abweichungen.push('keine gemeinsame E-Mail-Adresse');

  return {
    kopf,
    abweichungen,
    text: abweichungen.length ? `${kopf} — ${abweichungen.join('; ')}.` : `${kopf}.`
  };
}

export default unsicherHinweis;
