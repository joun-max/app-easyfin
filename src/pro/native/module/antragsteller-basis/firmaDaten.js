// ─────────────────────────────────────────────────────────────────────────────
// Firmen-Antragsteller (juristische Person) — Stammdaten, Rollen-Mapping und
// Beziehungsableitung aus dem Handelsregister-Check.
// Original: easybaufi-workflow.html
//   • Firmenblock ......................... Z. 3287–3345
//   • FIRMA_BEZIEHUNG_OPTS ................ Z. 11420
//   • mapRolleZuBeziehung() ............... Z. 11315–11330
//   • firmaBeziehungVorschlag() ........... Z. 11346–11404
//   • atRechtsformChange() ................ Z. 17344–17350
// Die Ableitung RÄT NICHT: bei Mehrdeutigkeit oder fehlendem Namenstreffer
// bleibt die Auswahl leer und der Hinweis macht die Unsicherheit sichtbar.
// ─────────────────────────────────────────────────────────────────────────────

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

export const BEZIEHUNG_STD_HINT =
  'Stellung der hier erfassten Person (Hauptansprechpartner) zur Firma — aus dem ' +
  'Firmen-Check abgeleitet, manuell änderbar.';

export const BEZIEHUNG_MANUELL_HINT = '✎ manuell gesetzt';

// Onboarding-Text „Warum brauchen wir die Personen hinter der Firma?" —
// wörtlich aus dem Original (rechtsnah, jur. Freigabe offen).
export const FIRMA_ONBOARDING = {
  titel: 'Warum brauchen wir die Personen hinter der Firma als Antragsteller?',
  einleitung:
    'Eine GmbH/UG/AG ist zwar die Darlehensnehmerin, kann den Kredit aber nicht „wie ein Mensch" ' +
    'allein tragen. Die Bank bewertet die natürlichen Personen dahinter — aus drei Gründen:',
  punkte: [
    'Bonität & Haftung: Banken verlangen i. d. R. eine persönliche Bürgschaft der Gesellschafter-Geschäftsführer; deren Einkommen/Vermögen zählt.',
    'Geldwäschegesetz (GwG): wirtschaftlich Berechtigte (> 25 % Anteil) müssen identifiziert werden (KYC).',
    'Vertretungsmacht: wer darf die Gesellschaft rechtsverbindlich verpflichten (Geschäftsführer/Prokurist).'
  ],
  schluss:
    'Deshalb: Firma als Antragsteller erfassen, die handelnden/haftenden Personen als Beteiligte ' +
    'mit Selbstauskunft ergänzen.'
};

export const BETEILIGTE_HAUSHALT_HINWEIS =
  'Größter Anteil = AT1 (Hauptperson dieser Firmen-Spalte). EP2-Haushaltsregel: AT2 nur bei ' +
  'gemeinsamer Haushaltsführung mit AT1 (genau 2 Antragsteller je Haushalt) — alle übrigen ' +
  'Beteiligten laufen als AT3/AT4 mit je eigenem Haushalt; die Gesamtbetrachtung konsolidiert ' +
  'über alle Haushalte.';

// Rechtsformen des Selbstständigen-Blocks; `hrPflicht` steuert die Zeile
// HRB/HRA-Nummer + Amtsgericht (atRechtsformChange: ug, gmbh, gmbhco, ag, kg).
export const RECHTSFORM_OPTIONEN = [
  { wert: 'frei', label: 'Freiberufler/in', hrPflicht: false },
  { wert: 'einzel', label: 'Einzelunternehmen', hrPflicht: false },
  { wert: 'gbr', label: 'GbR', hrPflicht: false },
  { wert: 'ug', label: 'UG (haftungsbeschränkt)', hrPflicht: true },
  { wert: 'gmbh', label: 'GmbH', hrPflicht: true },
  { wert: 'gmbhco', label: 'GmbH & Co. KG', hrPflicht: true },
  { wert: 'ag', label: 'AG', hrPflicht: true },
  { wert: 'kg', label: 'KG', hrPflicht: true }
];

export const RECHTSFORM_MIT_HR = ['ug', 'gmbh', 'gmbhco', 'ag', 'kg'];

export function braucthHandelsregister(rechtsform) {
  return RECHTSFORM_MIT_HR.includes(String(rechtsform || ''));
}

// Substring-Prüfungen exakt in der Reihenfolge des Originals: die kombinierte
// GF-+-Gesellschafter-Prüfung steht VOR der reinen GF-Prüfung.
export function mapRolleZuBeziehung(rolle) {
  const r = (rolle == null ? '' : String(rolle)).toLowerCase();
  if (!r) return '';
  if (r.indexOf('prokur') !== -1) return 'Prokurist/in';
  if (r.indexOf('aufsichtsrat') !== -1) return 'Aufsichtsrat';
  if (r.indexOf('vorstand') !== -1) return 'Vorstand';
  if (r.indexOf('gesch') !== -1 && r.indexOf('gesellschaft') !== -1) {
    return 'Geschäftsführende/r Gesellschafter/in';
  }
  if (r.indexOf('gesch') !== -1) return 'Geschäftsführer/in';
  if (
    r.indexOf('komplement') !== -1 ||
    r.indexOf('persönlich haftend') !== -1 ||
    r.indexOf('phg') !== -1
  ) {
    return 'Komplementär/in';
  }
  if (r.indexOf('kommanditist') !== -1) return 'Kommanditist/in';
  if (
    r.indexOf('inhaber') !== -1 ||
    r.indexOf('einzelkaufmann') !== -1 ||
    r.indexOf('einzelunternehmer') !== -1
  ) {
    return 'Inhaber/in (Einzelunternehmen)';
  }
  if (r.indexOf('gesellschaft') !== -1) return 'Gesellschafter/in';
  if (r.indexOf('bevollmäch') !== -1 || r.indexOf('vertretungsberechtigt') !== -1) {
    return 'Bevollmächtigte/r';
  }

  return '';
}

function tokens(name) {
  return String(name || '')
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
}

/**
 * Leitet die Beziehung der erfassten Person zur Firma aus den Vertretungsdaten
 * des Firmen-Checks ab. Reine Funktion — der aufrufende React-Block entscheidet,
 * ob er das Ergebnis übernimmt (Guard: manuell gesetzte Auswahl bleibt stehen).
 *
 * @returns {{ wert: string, hinweis: string, quelle: 'firmencheck' }|null}
 *          null = keine Aussage möglich (kein Register/kein Vertreter).
 */
export function beziehungVorschlag({ vertreter, vorname, nachname }) {
  const liste = Array.isArray(vertreter) ? vertreter : [];
  if (!liste.length) return null;

  const nachnameRaw = String(nachname || '').trim();
  const nachnameKlein = nachnameRaw.toLowerCase();
  const vornameKlein = String(vorname || '')
    .trim()
    .toLowerCase();

  const abgeleitet = (rolle) =>
    '↪ aus Firmen-Check abgeleitet' + (rolle ? ` (${rolle})` : '') + ' · überschreibbar';

  if (nachnameKlein) {
    let treffer = liste.filter((v) => v && v.name && tokens(v.name).indexOf(nachnameKlein) !== -1);
    if (treffer.length > 1 && vornameKlein) {
      const enger = treffer.filter((v) => tokens(v.name).indexOf(vornameKlein) !== -1);
      if (enger.length === 1) treffer = enger;
    }

    if (treffer.length === 1) {
      const bz = mapRolleZuBeziehung(treffer[0].rolle);
      if (bz) return { wert: bz, hinweis: abgeleitet(treffer[0].rolle), quelle: 'firmencheck' };

      return {
        wert: '',
        hinweis: `Rolle „${treffer[0].rolle || '–'}" nicht eindeutig zuordenbar — bitte Beziehung manuell wählen.`,
        quelle: 'firmencheck'
      };
    }

    if (treffer.length > 1) {
      const menge = new Set();
      treffer.forEach((m) => {
        const b = mapRolleZuBeziehung(m.rolle);
        if (b) menge.add(b);
      });
      if (menge.size === 1) {
        return { wert: [...menge][0], hinweis: abgeleitet(null), quelle: 'firmencheck' };
      }

      return {
        wert: '',
        hinweis: `⚠ Mehrere Vertreter mit Namen „${nachnameRaw}" — bitte Beziehung manuell bestätigen.`,
        quelle: 'firmencheck'
      };
    }

    return {
      wert: '',
      hinweis: `⚠ Kein Vertretungsberechtigter „${nachnameRaw}" im Handelsregister — bitte Beziehung manuell wählen.`,
      quelle: 'firmencheck'
    };
  }

  // Noch kein Nachname erfasst → nur bei GENAU EINEM Vertreter ableiten.
  if (liste.length === 1) {
    const b1 = mapRolleZuBeziehung(liste[0].rolle);

    return {
      wert: b1 || '',
      hinweis: b1 ? abgeleitet(liste[0].rolle) : BEZIEHUNG_STD_HINT,
      quelle: 'firmencheck'
    };
  }

  return {
    wert: '',
    hinweis:
      'Mehrere Vertretungsberechtigte — bitte Person erfassen, die Beziehung wird dann abgeleitet (oder manuell wählen).',
    quelle: 'firmencheck'
  };
}
