// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — §34i / §34c Lizenz-Check: reine Entscheidungslogik.
//
// 1:1 portiert aus runLC() in easyhypo-cowork/public/easybiz-modul.html.
// Die Ergebniskaskade, die Ampelregeln, alle Begründungs- und Hinweistexte sowie
// der Textbaustein für das Übergabeschreiben sind WÖRTLICH übernommen
// (rechtsnaher Text — juristische Freigabe steht aus).
//
// Bewusst ohne DOM/React: dieselbe Funktion ist damit testbar und wird von
// LizenzCheck.jsx nur noch gerendert.
// ─────────────────────────────────────────────────────────────────────────────
import { LC_SIGNATUR, LC_ZWECK } from './konstanten';
import { betragAusLcFeld, datumDe } from './rechnen';

export const STATUS_LABEL = {
  verbraucher: 'Verbraucher (§13 BGB)',
  gemischt: 'Gemischt (mind. 1 Verbraucher)',
  unternehmer: 'Unternehmer (§14 BGB)',
  unklar: 'Unklar'
};

export const AMPEL_SYMBOL = { g: '✅', y: '⚠️', r: '❌', neutral: '⚖️' };

/** Startwerte des Formulars — identisch zu den `selected`-Vorgaben im Original. */
export const LC_START = {
  dn: 'jur',
  override: 'auto',
  l1: '',
  rolle: '',
  dd: '',
  zush: '',
  zweck: 'gewerbe',
  grund: 'nein',
  besi: 'nein',
  objart: '',
  ueberw: '',
  betrag: '',
  exist: 'nein',
  ehe: 'nein',
  eheV: ''
};

/**
 * Führt den Lizenz-Check aus.
 *
 * @param {object} f    Formularstand (siehe LC_START)
 * @param {string} kundenname Fallname für den Textbaustein
 * @returns {{ampel:string|null, lizenz:string|null, titel:string, untertitel:string,
 *            begruendung:string, hinweise:Array<{t:string,m:string}>,
 *            fehlend:string[], textbaustein:string, autoStatus:string|null,
 *            effektiverStatus:string, autoPille:string}}
 */
export function lizenzCheck(f, kundenname) {
  const dn = f.dn || '';
  const ov = f.override || 'auto';
  const l1 = f.l1 || '';
  const rolle = f.rolle || '';
  const zush = f.zush || '';
  const zweck = f.zweck || '';
  const grund = f.grund || '';
  const besi = f.besi || '';
  const objart = f.objart || '';
  const ueberw = f.ueberw || '';
  const betrag = betragAusLcFeld(f.betrag);
  const exist = f.exist || 'nein';
  const ehe = f.ehe || 'nein';
  const eheV = f.eheV || '';

  const fehlend = [];
  const hinweise = [];

  // ── Auto-Status ───────────────────────────────────────────────────────────
  let autoSt = null;
  let autoPille = '';
  if (dn === 'jur') {
    autoSt = 'unternehmer';
    autoPille = '✓ Auto aus Rechtsform: Juristische Person (GmbH)';
  } else if (dn === 'nat' || dn === 'pg') {
    if (dn === 'nat') autoPille = '✓ Auto: Natürliche Person (Privatkunde)';
    if (!l1) {
      fehlend.push('Einfluss-Check Level 1');
    } else if (l1 === 'nein') {
      autoSt = 'verbraucher';
    } else if (l1 === 'unklar') {
      autoSt = 'unklar';
      hinweise.push({
        t: 'w',
        m: 'Unternehmensbezug unklar – prüfen ob Anstellung, GF-Funktion oder Familienverhältnisse zur Firma bestehen.'
      });
    } else if (l1 === 'ja') {
      if (!rolle) fehlend.push('Rolle / Einfluss (Level 2)');
      if (['C', 'D', 'E', 'F'].includes(rolle)) {
        autoSt = zush === 'nein' ? 'gemischt' : zush === 'ja' ? 'unternehmer' : 'unklar';
        if (!zush) fehlend.push('Zusammenhang mit Unternehmen');
      } else if (rolle === 'A') {
        autoSt = zush === 'ja' ? 'gemischt' : 'verbraucher';
      } else if (rolle === 'B') {
        autoSt = zush === 'ja' ? 'gemischt' : 'verbraucher';
        hinweise.push({
          t: 'w',
          m: 'Minderheitsgesellschafter mit Mitarbeit – Einordnung als Verbraucher möglich, aber Einzelfallprüfung erforderlich.'
        });
      }
      if (!rolle) autoSt = null;
    }
    if (dn === 'pg') {
      hinweise.push({
        t: 'i',
        m: 'Personengesellschaft: Einordnung abhängig von Zweck und Gesellschaftern. GbR kann Verbraucher oder Unternehmer sein (BGH XI ZR 456/07).'
      });
    }
  } else if (!dn) {
    fehlend.push('Darlehensnehmer-Typ');
  }

  const effSt = ov !== 'auto' ? ov : autoSt || 'unklar';
  const hasVerb = ['verbraucher', 'gemischt'].includes(effSt);
  const isUnt = effSt === 'unternehmer';

  // ── Pflichtfelder ─────────────────────────────────────────────────────────
  if (!zweck) fehlend.push('Mittelverwendung / Zweck');
  if (!grund) fehlend.push('Erwerb/Erhaltung Grundstück?');
  if (!besi) fehlend.push('Dingliche Besicherung?');
  if (besi === 'ja' && !objart) fehlend.push('Art des Sicherungsobjekts');
  if (besi === 'ja' && objart === 'gemischt' && !ueberw) fehlend.push('Überwiegt Wohnen?');

  // ── Zusatzhinweise ────────────────────────────────────────────────────────
  if (exist === 'ja' && betrag <= 75000 && hasVerb) {
    hinweise.push({
      t: 'w',
      m: 'Existenzgründer-Ausnahme (§491 Abs.2 Nr.3 BGB): Darlehen bis 75.000 € zur Aufnahme gewerblicher Tätigkeit können aus Verbraucherdarlehensrecht herausfallen.'
    });
  }
  if (ehe === 'ja' && eheV === 'nein') {
    hinweise.push({
      t: 'w',
      m: 'Ehepartner ohne wirtschaftlichen Vorteil haftet mit → Bank-Compliance prüfen (Risikohinweis §138 BGB).'
    });
  }
  if (['gewerbe', 'anteile'].includes(zweck) && hasVerb) {
    hinweise.push({
      t: 'w',
      m: 'Verbraucher mit gewerblichem Zweck: Prüfen ob Darlehen überwiegend gewerblichem Zweck dient → ggf. §14 BGB anwendbar.'
    });
  }

  // ── Ableitungen ───────────────────────────────────────────────────────────
  const immo = grund === 'ja';
  const isWohn = objart === 'wohn' || (objart === 'gemischt' && ueberw === 'ja');
  const dBesi = besi === 'ja';
  const para34i = hasVerb && immo && dBesi && isWohn;

  // ── Ergebniskaskade (Reihenfolge ist tragend) ─────────────────────────────
  let ampel;
  let lizenz;
  let titel;
  let untertitel;
  let begruendung;

  if (fehlend.length > 0) {
    ampel = 'r';
    lizenz = null;
    titel = 'Angaben fehlen';
    untertitel = 'Pflichtfelder bitte ausfüllen';
    begruendung = `Es fehlen ${fehlend.length} Pflichtangabe(n) für eine belastbare Einschätzung.`;
  } else if (effSt === 'unklar') {
    ampel = 'r';
    lizenz = null;
    titel = 'Unklar – Prüfung erforderlich';
    untertitel = 'Status konnte nicht eindeutig ermittelt werden';
    begruendung = 'Der Status (Verbraucher vs. Unternehmer) ist unklar. Bitte juristisch klären.';
  } else if (isUnt) {
    ampel = hinweise.length ? 'y' : 'g';
    lizenz = '§34c';
    titel = '§34c GewO – Darlehensvermittlung';
    untertitel = 'Alle Darlehensnehmer sind Unternehmer (§14 BGB)';
    begruendung =
      'Sämtliche Darlehensnehmer sind als Unternehmer i.S.d. §14 BGB einzuordnen. Das Verbraucherdarlehensrecht findet keine Anwendung. Für die Vermittlung ist eine Erlaubnis nach §34c GewO erforderlich. §34i ist nicht einschlägig, da kein Verbraucher beteiligt ist.';
  } else if (para34i) {
    ampel = hinweise.length ? 'y' : 'g';
    lizenz = '§34i';
    titel = '§34i GewO – Immobiliardarlehensvermittlung';
    untertitel = 'Verbraucher + Wohnimmobilie + dingliche Besicherung';
    begruendung =
      'Alle Tatbestandsmerkmale des §34i GewO sind erfüllt: (1) Mind. ein Verbraucher (§13 BGB) als Darlehensnehmer, (2) Erwerb/Erhaltung von Eigentum an Grundstück/Gebäude (§491 Abs.3 BGB), (3) Dingliche Besicherung an einer überwiegend zu Wohnzwecken genutzten Immobilie. Erlaubnis nach §34i GewO ist zwingend erforderlich.';
  } else if (hasVerb && !immo) {
    ampel = hinweise.length ? 'y' : 'g';
    lizenz = '§34c';
    titel = '§34c GewO – Darlehensvermittlung';
    untertitel = 'Verbraucher, kein Immobiliarbezug';
    begruendung =
      'Mind. ein Verbraucher ist beteiligt, jedoch liegt kein Immobiliarbezug i.S.d. §491 Abs.3 BGB vor. §34i ist daher nicht anwendbar. Die Vermittlung fällt unter §34c GewO.';
  } else if (hasVerb && immo && dBesi && !isWohn) {
    ampel = hinweise.length ? 'y' : 'g';
    lizenz = '§34c';
    titel = '§34c GewO – Darlehensvermittlung';
    untertitel = 'Gewerbeimmobilie als Sicherheit';
    begruendung =
      'Trotz Verbraucher + Immobiliarbezug + dinglicher Besicherung greift §34i nicht, da das Sicherungsobjekt keine überwiegend zu Wohnzwecken genutzte Immobilie ist. §34c GewO ist einschlägig.';
  } else if (hasVerb && immo && !dBesi) {
    ampel = 'y';
    lizenz = '§34c';
    titel = '§34c GewO – prüfen';
    untertitel = 'Immobiliarbezug, aber keine dingliche Besicherung';
    begruendung =
      '§34i greift nicht (keine dingliche Besicherung). Die Vermittlung fällt unter §34c GewO. Hinweis: Sollte nachträglich eine Grundschuld bestellt werden, ist §34i erneut zu prüfen.';
    hinweise.push({
      t: 'w',
      m: 'Prüfen ob im Laufe der Transaktion eine dingliche Besicherung vereinbart wird.'
    });
  } else {
    ampel = 'r';
    lizenz = null;
    titel = 'Einschätzung nicht möglich';
    untertitel = 'Bitte alle Felder ausfüllen';
    begruendung = 'Bitte alle Pflichtfelder befüllen.';
  }

  // ── Textbaustein Übergabeschreiben ────────────────────────────────────────
  const zweckLabel = LC_ZWECK.find((z) => z.wert === zweck)?.label || '–';
  const textbaustein = lizenz
    ? `Sehr geehrte Damen und Herren,\n\nim Rahmen des Finanzierungsvorhabens für\n\n  ${kundenname || '[Kunde]'}\n\nteilen wir Ihnen mit, dass die Vermittlung dieses Darlehens nach unserer\nEinschätzung unter ${lizenz} GewO fällt.\n\nBegründung:\n${begruendung}\n\nStatus der Darlehensnehmer: ${STATUS_LABEL[effSt] || effSt}\nMittelverwendung: ${zweckLabel}\nDingliche Besicherung: ${besi === 'ja' ? 'Ja' : 'Nein'}\n\nDiese Einschätzung vom ${datumDe()} ersetzt keine Rechtsberatung.\n\nMit freundlichen Grüßen\n${LC_SIGNATUR}`
    : '';

  return {
    ampel,
    lizenz,
    titel,
    untertitel,
    begruendung,
    hinweise,
    fehlend,
    textbaustein,
    autoStatus: autoSt,
    effektiverStatus: effSt,
    autoPille
  };
}

/** Kopfzeilen-Text der Lizenz-Plakette (Original: hdr-lz-txt). */
export function badgeText(ergebnis) {
  if (!ergebnis?.ampel) return '–';
  if (ergebnis.lizenz) return `${ergebnis.lizenz} GewO`;

  return ergebnis.ampel === 'r' ? 'Prüfung nötig' : 'Unklar';
}
