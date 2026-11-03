// ─────────────────────────────────────────────────────────────────────────────
// Bibi — „Darlehensdaten anfragen": kunden-/bankgerichtete Texte + Auswahl-Logik.
//
// Herkunft: easyhypo public/easybaufi-workflow.html (openDarlehensdatenAnfrage,
// ddaBankChange, druckeEinwilligungserklaerung, sendeDarlehensAnfrage) — die
// Kontaktdaten selbst liegen in darlehensgeberKontakte.js.
//
// ⚑ ALLE Texte hier sind WÖRTLICH übernommen (rechtsnah bzw. kundengerichtet).
//   Juristische Freigabe steht aus — nicht umformulieren, nur zentral pflegen.
//   Offener Punkt: die Einwilligungserklärung nennt „Baufi-Service GmbH" als
//   Vermittler; operativ ist Kredithaus24 ein Einzelunternehmen — vor Einsatz
//   mit der IHK-/Impressums-Entität abgleichen.
// ─────────────────────────────────────────────────────────────────────────────

/** Kopfzeile des Dialogs. */
export const ANFRAGE_TITEL = 'Darlehensdaten anfragen';
export const ANFRAGE_UNTERTITEL =
  'Bestandsdaten (Restschuld, Zinsbindung, Rate) direkt beim Darlehensgeber anfordern';

/** Bestätigung über die vorliegende Einwilligung (Pflichthinweis im Dialog). */
export const EINWILLIGUNG_BESTAETIGUNG =
  'Durch einen Klick auf „Anfrage senden" bestätigen Sie, dass Ihnen eine unterschriebene Einwilligungserklärung vorliegt.';

/** Platzhalter des Hinweisfelds an den Produktanbieter. */
export const HINWEIS_PLATZHALTER =
  'Optionale Hinweise zum Finanzierungswunsch, wie Rate, Zinsbindung, Tilgung oder Provision';

/** Warnhinweis bei Darlehensgebern ohne EP2-Unterstützung. */
export const HINWEIS_NICHT_UNTERSTUETZT =
  'Dieser Darlehensgeber wird über Europace noch nicht unterstützt — Bestandsdaten bitte manuell beim Kunden bzw. Institut erfragen.';

/** Toast-Text beim Sendeversuch an einen nicht unterstützten Darlehensgeber. */
export const TOAST_NICHT_UNTERSTUETZT =
  'Dieser Darlehensgeber wird über Europace noch nicht unterstützt — Bestandsdaten manuell erfragen';

/**
 * Fehlende E-Mail beim gewählten Kontakt.
 * `biberName` = Wunschname des Vermittlers (useBiberName); ohne Angabe 'Bibi'.
 */
export function toastKeineEmail(kontaktName, biberName = 'Bibi') {
  return `Für „${kontaktName}" ist noch keine E-Mail hinterlegt — bitte in ${biberName} ergänzen`;
}

/** Direktabruf-Bestätigung (z. B. ING). */
export function toastDirektabruf(bankName) {
  return `${bankName}-Direktabruf vorgemerkt (max. 3 Versuche in 28 Tagen) — Schnittstellen-Anbindung folgt`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Betreff der Bestandsdaten-Anfrage (unkodiert — der Aufrufer kodiert für mailto:).
 * @param {{kunde?: string, caseId?: string}} p
 * @returns {string}
 */
export function anfrageBetreff({ kunde = '', caseId = '' } = {}) {
  return `Anfrage Darlehensbestandsdaten — ${kunde}${caseId ? ` (Vorgang ${caseId})` : ''}`;
}

/**
 * Mailtext der Bestandsdaten-Anfrage — Wortlaut unverändert aus dem Original.
 * @param {{kunde?: string, extraInfo?: {feld: string, wert: string}[], hinweis?: string}} p
 * @returns {string}
 */
export function anfrageBody({ kunde = '', extraInfo = [], hinweis = '' } = {}) {
  const extras = extraInfo.filter((x) => x && x.wert);

  return (
    `Sehr geehrte Damen und Herren,\n\n` +
    `für unseren gemeinsamen Kunden ${kunde} bitten wir um Mitteilung der aktuellen Darlehensbestandsdaten ` +
    `(Restschuld, Sollzins, Zinsbindungsende, Rate, Sondertilgungsrechte, bestellte Sicherheiten).` +
    `${extras.length ? `\n\n${extras.map((x) => `${x.feld}: ${x.wert}`).join('\n')}` : ''}\n\n` +
    `Eine unterschriebene Einwilligungserklärung des Kunden liegt vor` +
    `${hinweis ? `\n\nHinweis zum Finanzierungswunsch: ${hinweis}` : ''}\n\n` +
    `Mit freundlichen Grüßen\nKredithaus24 — Baufi-Service GmbH`
  );
}

/**
 * Fertige mailto:-URL für den E-Mail-Entwurf.
 * @param {{email: string, kunde?: string, caseId?: string, extraInfo?: object[], hinweis?: string}} p
 * @returns {string}
 */
export function anfrageMailto({ email, kunde = '', caseId = '', extraInfo = [], hinweis = '' }) {
  const betreff = encodeURIComponent(anfrageBetreff({ kunde, caseId }));
  const body = encodeURIComponent(anfrageBody({ kunde, extraInfo, hinweis }));

  return `mailto:${email}?subject=${betreff}&body=${body}`;
}

/**
 * Druckfertige Einwilligungserklärung (vollständiges HTML-Dokument für ein
 * neues Fenster). Fließtext WÖRTLICH aus dem Original — jur. Freigabe offen.
 * @param {{bank?: string, kunde?: string, geburtsdatum?: string, datum?: string}} p
 * @returns {string}
 */
export function einwilligungHtml({ bank, kunde, geburtsdatum, datum } = {}) {
  const bankName = bank || 'dem Darlehensgeber';
  const kundeName = kunde || '____________________';
  const geb = geburtsdatum || '____________________';
  const heute = datum || new Date().toLocaleDateString('de-DE');

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Einwilligungserklärung</title>
  <style>@page{size:A4;margin:22mm 20mm} body{font-family:'Helvetica Neue',Arial,sans-serif;font-size:11pt;color:#222;line-height:1.65}
  h1{font-size:14pt;color:#016192;border-bottom:2px solid #0177b3;padding-bottom:3mm} .sig{display:flex;gap:14mm;margin-top:22mm}
  .sig div{flex:1;border-top:1px solid #333;padding-top:2mm;font-size:9pt;color:#666} .hint{margin-top:14mm;font-size:8.5pt;color:#888}
  .np{text-align:right}@media print{.np{display:none}}</style></head><body>
  <div class="np"><button onclick="window.print()" style="padding:8px 18px;background:#0177b3;color:#fff;border:none;border-radius:6px;font-weight:700;cursor:pointer">Drucken</button></div>
  <h1>Einwilligungserklärung — Anfrage von Darlehensbestandsdaten</h1>
  <p>Hiermit willige ich, <strong>${escapeHtml(kundeName)}</strong>, geboren am <strong>${escapeHtml(geb)}</strong>, ein, dass die <strong>${escapeHtml(bankName)}</strong> dem Vermittler <strong>Kredithaus24 (Baufi-Service GmbH, Vermittler nach § 34i GewO)</strong> Auskünfte zu meinen dort bestehenden Darlehen erteilt — insbesondere zu Restschuld, Sollzins, Zinsbindungsende, Rate, Sondertilgungsrechten und bestellten Sicherheiten — und entbinde sie zu diesem Zweck vom Bankgeheimnis.</p>
  <p>Die Einwilligung dient der Vorbereitung einer Anschluss- bzw. Umfinanzierung und kann jederzeit mit Wirkung für die Zukunft widerrufen werden (Art. 6 Abs. 1 lit. a, Art. 7 Abs. 3 DSGVO). Sie gilt längstens für 6 Monate ab Unterschrift.</p>
  <div class="sig"><div>Ort, Datum</div><div>Unterschrift Darlehensnehmer/in</div></div>
  <div class="hint">Erstellt mit EasyFin · Kredithaus24 am ${escapeHtml(heute)}. Entwurf auf Basis banküblicher Praxis — rechtliche Endprüfung vor Serieneinsatz empfohlen.</div>
  </body></html>`;
}
