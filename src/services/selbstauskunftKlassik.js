// ─────────────────────────────────────────────────────────────────────────────
// Selbstauskunft KLASSIK — Bausteine (Antragsteller, Haushalt, Finanzierungs-
// objekt, Vorhaben, Bankverbindung) für die EINE vollständige Selbstauskunft.
//
// Geschichte: Die „Neue Selbstauskunft" im Fall-Menü zeigte zuerst auf den
// geschlossenen Backend-Endpunkt GET {api}/customers/:id/generate-pdf, dann
// (29.07.2026) auf eine Suite-eigene Klassik-Fassung in dieser Datei. Seit
// 01.10.2026 (Martin: „das muss für alle Klassik selbstauskunftsdrücke
// erfolgen") erzeugen ALLE Einstiege — Klassik-Fallmenü, Pro-Aktionsmenü,
// Pro-Abschluss, Leads-Liste, Partner-Ansicht — dasselbe vollständige Dokument
// über src/pro/nativ/module/dokumente-abschluss/selbstauskunftVoll.js. Diese
// Datei liefert dafür nur noch die Klassik-Bausteine (Gliederung und
// Beschriftungen der Klassik-Fallakte: Applicant1/Applicant2, ChildrenBlock,
// Erfahrung, Immobile/Vorhaben, BankDetails).
//
// DATENQUELLE ist ausschließlich applicantData (EP2-Struktur) — es wird nichts
// geraten und nichts nachgeladen. Leere Felder erscheinen als „–".
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../pro/native/feldWerkzeuge';
import { SA_KEIN_ZWEITER_AT } from '../pro/native/module/haushalte-beteiligte/texte';

// ── Absenderblock ────────────────────────────────────────────────────────────
// Die Pro-Selbstauskunft führt KEINEN Absenderblock (nur die §-34i-Fußzeile).
// Die Anschrift ist deshalb aus den bestehenden Kredithaus24-Anschreiben
// übernommen (src/moduleNativ/bibi/daten/anschreiben-blankodarlehen.json:
// firma/plzOrt/E-Mail). Steht bewusst NUR hier, damit eine spätere Korrektur
// oder juristische Freigabe an einer Stelle greift.
export const KH24_ABSENDER = {
  name: 'Martin Petter',
  firma: 'Kredithaus24',
  strasseZusatz: 'Einzelunternehmen Martin Petter',
  plzOrt: '63110 Rodgau',
  email: 'martin.petter@kredithaus24.com'
};

const AT1 = 'households.0.applicants.firstApplicant';
const AT2 = 'households.0.applicants.secondApplicant';
const FIN = 'households.0.financialSituation';

// ── Formatierung ─────────────────────────────────────────────────────────────

/** HTML-Escape; leere Werte werden zum Gedankenstrich. */
export function esc(v) {
  const s = v === null || v === undefined || String(v).trim() === '' ? '–' : String(v);
  return s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

/** Reiner Text-Getter: liefert '' statt '–', damit sich Werte verketten lassen. */
const g = (daten, pfad) => {
  const v = liesPfad(daten, pfad);
  return v === null || v === undefined ? '' : String(v);
};

/** Zahl als Euro-Betrag; 0/leer bleibt '–'. */
export function eur(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '–';
  return `${n.toLocaleString('de-DE', { maximumFractionDigits: 2 })} €`;
}

/** Zahl mit Einheit (m², %, …); 0/leer bleibt '–'. */
function zahl(v, einheit = '') {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '–';
  return `${n.toLocaleString('de-DE', { maximumFractionDigits: 2 })}${einheit ? ' ' + einheit : ''}`;
}

/** ISO-Datum → TT.MM.JJJJ. */
export function datum(v) {
  const s = String(v ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return v ? String(v) : '–';
  const [j, m, t] = s.split('-');
  return `${t}.${m}.${j}`;
}

/** Boolean-Felder der Erfassung (true/'true'/1) als Ja/Nein. */
export function jaNein(v) {
  if (v === undefined || v === null || v === '') return '–';
  const w = String(v).toLowerCase();
  if (w === 'true' || w === '1' || w === 'ja' || w === 'yes') return 'Ja';
  if (w === 'false' || w === '0' || w === 'nein' || w === 'no') return 'Nein';
  return String(v);
}

/** Nebenkosten stehen als { worth, unit: 'PROZENT'|'EURO' } in der Akte. */
function nebenkosten(daten, pfad) {
  const wert = liesPfad(daten, `${pfad}.worth`);
  const einheit = liesPfad(daten, `${pfad}.unit`);
  if (wert === undefined || wert === null || wert === '') return '–';
  return einheit === 'PROZENT' ? zahl(wert, '%') : eur(wert);
}

// ── Deutsche Beschriftungen der EP2-Enums ────────────────────────────────────
// Wortlaut aus public/locales/de.json übernommen. Bewusst als reine Maps statt
// über utils/LoanAppEnums.js: die dortigen *Name-Maps enthalten JSX
// (<Translations …>) und sind außerhalb von React nicht verwendbar.

const ANREDE = { HERR: 'Herr', FRAU: 'Frau', DIVERSE: 'Divers' };

const FAMILIENSTAND = {
  VERHEIRATET: 'Verheiratet',
  LEDIG: 'Ledig',
  GETRENNT_LEBEND: 'Getrennt lebend',
  GESCHIEDEN: 'Geschieden',
  LEBENSPARTNERSCHAFT: 'Eingetragene Lebenspartnerschaft',
  VERWITWET: 'Verwitwet'
};

const BESCHAEFTIGUNG = {
  ANGESTELLTER: 'Angestellter',
  ARBEITER: 'Arbeiter',
  ARBEITSLOSER: 'Arbeitsloser',
  BEAMTER: 'Beamter',
  FREIBERUFLER: 'Freiberufler',
  HAUSHALTENDE_PERSON: 'Hausfrau / Hausmann',
  RENTNER: 'Rentner',
  SELBSTSTAENDIGER: 'Selbständiger'
};

/** Bei diesen Beschäftigungsarten ist das erfasste Netto ein JAHRESwert. */
const NETTO_JAHRESBASIS = ['SELBSTSTAENDIGER', 'FREIBERUFLER'];

const BESCHAEFTIGUNGSSTATUS = { UNBEFRISTET: 'Unbefristet', BEFRISTET: 'Befristet' };

const AUSWEISART = {
  PERSONALAUSWEIS: 'Personalausweis',
  REISEPASS: 'Reisepass',
  ANDERE_AUSWEISART: 'Andere Ausweisart'
};

const AUFENTHALTSTITEL = {
  VISUM: 'Visum',
  AUFENTHALTSERLAUBNIS: 'Aufenthaltserlaubnis',
  NIEDERLASSUNGSERLAUBNIS: 'Niederlassungserlaubnis',
  DAUERAUFENTHALT_EU: 'Erlaubnis zum Daueraufenthalt-EU'
};

const ARBEITSERLAUBNIS = {
  ARBEITSERLAUBNIS_VORHANDEN: 'Arbeitserlaubnis vorhanden',
  KEINE_ARBEITSERLAUBNIS: 'Keine Arbeitserlaubnis'
};

const IMMOBILIENTYP = {
  BAUGRUNDSTUECK: 'Grundstück',
  EIGENTUMSWOHNUNG: 'Eigentumswohnung',
  DOPPELHAUSHAELFTE: 'Doppelhaushälfte',
  EINFAMILIENHAUS: 'Einfamilienhaus',
  ZWEIFAMILIENHAUS: 'Zweifamilienhaus',
  MEHRFAMILIENHAUS: 'Mehrfamilienhaus',
  REIHENHAUS: 'Reihenhaus',
  IMMOBILIE_OHNE_TYP: 'Immobilie ohne Typ'
};

const GRUNDSTUECKSTYP = {
  UNBEBAUTES_WOHNGRUNDSTUECK: 'Unbebautes Wohngrundstück',
  UNBEBAUTES_MISCHGRUNDSTUECK: 'Unbebautes gemischt genutztes Grundstück',
  UNBEBAUTES_GEWERBEGRUNDSTUECK: 'Unbebautes Gewerbegrundstück',
  LANDWIRTSCHAFTLICHES_GRUNDSTUECK: 'Agrarland',
  SONSTIGES_GRUNDSTUECK: 'Andere Art von Grundstück'
};

const NUTZUNGSART = {
  EIGENGENUTZT: 'Eigengenutzt',
  VERMIETET: 'Vermietet',
  TEILVERMIETET: 'Teilvermietet'
};

const BAUWEISE = {
  MASSIV: 'Massiv',
  HOLZ: 'Holz',
  GLAS_STAHL: 'Glas und Stahl',
  FACHWERK_MIT_ZIEGELN: 'Fachwerkbau mit Ziegelsteinen',
  FACHWERK_MIT_STROH_LEHM: 'Fachwerkbau mit Stroh und Lehm'
};

const FINANZIERUNGSZWECK = {
  NEUBAU: 'Neubau',
  KAUF: 'Kauf',
  KAUF_NEUBAU_VOM_BAUTRAEGER: 'Kauf Neubau vom Bauträger',
  MODERNISIERUNG_UMBAU_ANBAU: 'Modernisierung / Umbau / Anbau',
  ANSCHLUSSFINANZIERUNG: 'Anschlussfinanzierung',
  KAPITALBESCHAFFUNG: 'Kapitalbeschaffung'
};

const FINANZIERUNGSBAUSTEIN = {
  ANNUITAETEN_DARLEHEN: 'Annuitätendarlehen',
  ANNUITAETENDARLEHEN: 'Annuitätendarlehen',
  FORWARD_DARLEHEN: 'Forwarddarlehen',
  FORWARDDARLEHEN: 'Forwarddarlehen',
  PRIVATDARLEHEN: 'Privatdarlehen',
  ZWISCHENFINANZIERUNG: 'Zwischenfinanzierung',
  VARIABLES_DARLEHEN: 'Variables Darlehen',
  BAUSPAR_DARLEHEN: 'Bauspardarlehen',
  BAUSPARDARLEHEN: 'Bauspardarlehen',
  KFW_DARLEHEN: 'KfW-Darlehen'
};

/** Enum-Schlüssel → deutsche Beschriftung; Unbekanntes bleibt im Original. */
function label(map, wert) {
  if (wert === undefined || wert === null || wert === '') return '';
  return map[String(wert)] ?? String(wert);
}

// ── HTML-Bausteine ───────────────────────────────────────────────────────────

/** Zweispaltige Feldtabelle aus [Label, Wert]-Paaren. */
export function kv(zeilen) {
  const gefiltert = zeilen.filter(Boolean);
  if (!gefiltert.length) return '';
  return `<table class="kv">${gefiltert
    .map(([l, w]) => `<tr><th>${esc(l)}</th><td>${esc(w)}</td></tr>`)
    .join('')}</table>`;
}

/** Listentabelle; liefert '' wenn keine Zeilen vorhanden sind. */
export function liste(kopf, zeilen, klasse = '') {
  if (!zeilen.length) return '';
  return `<table class="liste ${klasse}"><thead><tr>${kopf
    .map((h) => `<th>${esc(h)}</th>`)
    .join('')}</tr></thead><tbody>${zeilen.join('')}</tbody></table>`;
}

/**
 * Sektion mit blauem Balkenkopf.
 * `immer: true` hält die Sektion auch ohne Inhalt im Dokument (dann mit dem
 * Hinweis „Keine Angaben erfasst") — so bleibt die Klassik-Gliederung für die
 * Bank vollständig; rein optionale Blöcke entfallen dagegen ganz.
 */
export function sektion(nr, titel, inhalt, optionen = {}) {
  const hatInhalt = !!(inhalt && String(inhalt).trim());
  if (!hatInhalt && !optionen.immer) return '';
  return `<section class="sek">
    <h2><span class="nr">${nr}</span>${esc(titel)}</h2>
    ${hatInhalt ? inhalt : '<p class="leer">Keine Angaben erfasst.</p>'}
  </section>`;
}

/** Unterüberschrift innerhalb einer Sektion. */
export const h3 = (t) => `<h3>${esc(t)}</h3>`;

// ── Antragsteller ────────────────────────────────────────────────────────────

/** Vor- und Nachname eines Antragstellers (leer, wenn nicht erfasst). */
export function atName(daten, basis) {
  return [
    g(daten, `${basis}.personData.person.firstName`),
    g(daten, `${basis}.personData.person.lastName`)
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
}

/** Ein AT gilt als vorhanden, sobald Name, Netto oder Beruf gefüllt sind. */
export function hatAt(daten, basis) {
  return !!(
    atName(daten, basis) ||
    g(daten, `${basis}.financialData.monthlyIncome`) ||
    g(daten, `${basis}.financialData.occupation.profession`)
  );
}

/**
 * Netto-Anzeige. Bei Selbständigen/Freiberuflern ist der erfasste Wert ein
 * JAHRESnetto — er wird als solcher gekennzeichnet und zusätzlich auf den
 * Monat umgerechnet (÷ 12), damit die Bank die Haushaltsrechnung nachvollzieht.
 */
function nettoAnzeige(daten, basis) {
  const roh = Number(liesPfad(daten, `${basis}.financialData.monthlyIncome`)) || 0;
  if (!roh) return '–';
  const art = g(daten, `${basis}.financialData.occupation.@type`);
  if (NETTO_JAHRESBASIS.includes(art)) {
    return `${eur(roh)} p. a.  (≈ ${eur(Math.round(roh / 12))} mtl.)`;
  }
  return `${eur(roh)} mtl.`;
}

/** Anschrift „Straße Nr., PLZ Ort". */
function anschrift(daten, basis) {
  return [
    [g(daten, `${basis}.street`), g(daten, `${basis}.houseNo`)].filter(Boolean).join(' '),
    [g(daten, `${basis}.plz`), g(daten, `${basis}.ort`)].filter(Boolean).join(' ')
  ]
    .filter(Boolean)
    .join(', ');
}

/** Vollständige Antragsteller-Spalte (Person, Anschrift, Kontakt, Job, Ausweis). */
export function atSpalte(daten, basis, titel) {
  if (!hatAt(daten, basis)) {
    return `<div class="at"><h4>${esc(titel)}</h4><p class="leer">${esc(SA_KEIN_ZWEITER_AT)}</p></div>`;
  }

  const art = g(daten, `${basis}.financialData.occupation.@type`);
  const selbstaendig = art === 'SELBSTSTAENDIGER' || art === 'FREIBERUFLER';
  const titelZusatz = [
    liesPfad(daten, `${basis}.personData.person.title.prof`) ? 'Prof.' : '',
    liesPfad(daten, `${basis}.personData.person.title.dr`) ? 'Dr.' : ''
  ]
    .filter(Boolean)
    .join(' ');

  const person = kv([
    ['Anrede', label(ANREDE, g(daten, `${basis}.personData.person.gender`))],
    titelZusatz ? ['Titel', titelZusatz] : null,
    ['Vorname', g(daten, `${basis}.personData.person.firstName`)],
    ['Nachname', g(daten, `${basis}.personData.person.lastName`)],
    ['Geburtsdatum', datum(g(daten, `${basis}.personData.dob`))],
    ['Geburtsort', g(daten, `${basis}.personData.birthPlace`)],
    ['Staatsangehörigkeit', g(daten, `${basis}.personData.nationality`)],
    ['Familienstand', label(FAMILIENSTAND, g(daten, `${basis}.personData.maritalStatus.@type`))],
    liesPfad(daten, `${basis}.personData.maritalStatus.separateGoodAgreed`) !== undefined
      ? [
          'Gütertrennung vereinbart',
          jaNein(liesPfad(daten, `${basis}.personData.maritalStatus.separateGoodAgreed`))
        ]
      : null,
    ['Steuer-ID', g(daten, `${basis}.financialData.taxId`)],
    ['Sozialversicherungsnummer', g(daten, `${basis}.financialData.otherInfo.socialSecurityNumber`)]
  ]);

  const kontakt = kv([
    [
      'Telefon',
      [
        g(daten, `${basis}.contactInfo.telephone.phonePrefix`),
        g(daten, `${basis}.contactInfo.telephone.phoneNumber`)
      ]
        .filter(Boolean)
        .join(' ')
    ],
    ['E-Mail', g(daten, `${basis}.contactInfo.email`)],
    ['Weitere Kontaktmöglichkeit', g(daten, `${basis}.contactInfo.additionalInfo`)]
  ]);

  const wohnen = kv([
    ['Anschrift', anschrift(daten, `${basis}.livingSituation.address`)],
    ['Wohnhaft seit', datum(g(daten, `${basis}.livingSituation.residenseSince`))],
    anschrift(daten, `${basis}.livingSituation.previousAddress`)
      ? ['Voranschrift', anschrift(daten, `${basis}.livingSituation.previousAddress`)]
      : null
  ]);

  // Aufenthalt nur bei erfassten Nicht-EU-Angaben (sonst leere Zeilen im PDF).
  const nichtEu = liesPfad(daten, `${basis}.personData.notEUCitizen`);
  const aufenthalt = nichtEu
    ? kv([
        ['In Deutschland seit', datum(g(daten, `${basis}.personData.notEUCitizen.inGermanySince`))],
        [
          'Aufenthaltstitel',
          label(
            AUFENTHALTSTITEL,
            g(daten, `${basis}.personData.notEUCitizen.residencePermit.@type`)
          )
        ],
        [
          'Befristet bis',
          datum(g(daten, `${basis}.personData.notEUCitizen.residencePermit.limitedTo`))
        ],
        [
          'Arbeitserlaubnis',
          label(
            ARBEITSERLAUBNIS,
            g(daten, `${basis}.personData.notEUCitizen.residencePermit.workPermit.@type`)
          )
        ],
        [
          'Arbeitserlaubnis befristet bis',
          datum(g(daten, `${basis}.personData.notEUCitizen.residencePermit.workPermit.limitedTo`))
        ]
      ])
    : '';

  const beschaeftigung = kv([
    ['Art der Beschäftigung', label(BESCHAEFTIGUNG, art)],
    ['Beruf', g(daten, `${basis}.financialData.occupation.profession`)],
    ['Einkommen Netto', nettoAnzeige(daten, basis)],
    selbstaendig
      ? ['Tätig als', g(daten, `${basis}.financialData.occupation.independentActivity.jobTitle`)]
      : null,
    selbstaendig
      ? [
          'Selbständig seit',
          datum(g(daten, `${basis}.financialData.occupation.independentActivity.workingSince`))
        ]
      : null,
    selbstaendig
      ? ['Firma', g(daten, `${basis}.financialData.occupation.independentActivity.company`)]
      : null,
    !selbstaendig
      ? ['Arbeitgeber', g(daten, `${basis}.financialData.occupation.employmentType.employer.name`)]
      : null,
    !selbstaendig
      ? [
          'Arbeitgeber in Deutschland',
          jaNein(
            liesPfad(daten, `${basis}.financialData.occupation.employmentType.employer.inGermany`)
          )
        ]
      : null,
    !selbstaendig
      ? [
          'Beschäftigt seit',
          datum(g(daten, `${basis}.financialData.occupation.employmentType.employmentSince`))
        ]
      : null,
    !selbstaendig
      ? [
          'Probezeit',
          jaNein(
            liesPfad(daten, `${basis}.financialData.occupation.employmentType.probationaryPeriod`)
          )
        ]
      : null,
    !selbstaendig
      ? [
          'Beschäftigungsstatus',
          label(
            BESCHAEFTIGUNGSSTATUS,
            g(daten, `${basis}.financialData.occupation.employmentStatus`)
          )
        ]
      : null,
    !selbstaendig
      ? [
          'Gehälter pro Jahr',
          g(daten, `${basis}.financialData.occupation.employmentType.noOfSalriesPerYear`)
        ]
      : null,
    [
      'Einkommen Vorjahr (brutto p. a.)',
      eur(liesPfad(daten, `${basis}.financialData.otherInfo.prevGrossAnnualIncome`))
    ],
    [
      'Einkommen akt. Jahr (brutto p. a.)',
      eur(liesPfad(daten, `${basis}.financialData.otherInfo.grossAnnualIncomeExpected`))
    ]
  ]);

  // Situation nach Renteneintritt — nur wenn erfasst.
  const rente = liesPfad(daten, `${basis}.financialData.occupation.situationAfterRetirement`);
  const renteBlock = rente
    ? h3('Situation nach Renteneintritt') +
      kv([
        [
          'Rentenbeginn',
          datum(
            g(daten, `${basis}.financialData.occupation.situationAfterRetirement.retirementDate`)
          )
        ],
        [
          'Gesetzliche Rente / Pension',
          eur(
            liesPfad(
              daten,
              `${basis}.financialData.occupation.situationAfterRetirement.statutoryPensionMonthly`
            )
          )
        ],
        [
          'Private Rente',
          eur(
            liesPfad(
              daten,
              `${basis}.financialData.occupation.situationAfterRetirement.privatePensionMonthly`
            )
          )
        ],
        [
          'Sonstiges Einkommen',
          eur(
            liesPfad(
              daten,
              `${basis}.financialData.occupation.situationAfterRetirement.otherIncomeMonthly`
            )
          )
        ]
      ])
    : '';

  const legitimation = kv([
    [
      'Ausweisart',
      label(AUSWEISART, g(daten, `${basis}.additionalInfo.identificationData.idType.@type`))
    ],
    ['Ausweisnummer', g(daten, `${basis}.additionalInfo.identificationData.idNumber`)],
    ['Ausgestellt am', datum(g(daten, `${basis}.additionalInfo.identificationData.issueDate`))],
    ['Ausstellende Behörde', g(daten, `${basis}.additionalInfo.identificationData.issueAuthority`)]
  ]);

  return `<div class="at">
    <h4>${esc(titel)}${atName(daten, basis) ? ` — ${esc(atName(daten, basis))}` : ''}</h4>
    ${h3('Person')}${person}
    ${h3('Anschrift')}${wohnen}
    ${aufenthalt ? h3('Aufenthalt & Arbeitserlaubnis') + aufenthalt : ''}
    ${h3('Kontakt')}${kontakt}
    ${h3('Beschäftigung & Einkommen')}${beschaeftigung}
    ${renteBlock}
    ${h3('Legitimation')}${legitimation}
  </div>`;
}

// ── Haushalt: Kinder + Erfahrung ─────────────────────────────────────────────

export function haushaltBlock(daten) {
  const kinder = liesPfad(daten, 'households.0.childCapture.children');
  const kinderZeilen = Array.isArray(kinder)
    ? kinder.map(
        (k, i) =>
          `<tr><td>${esc(k?.name || `Kind ${i + 1}`)}</td><td>${esc(datum(k?.dateOfBirth))}</td><td>${esc(
            jaNein(k?.childBenefit)
          )}</td><td>${esc(k?.ismaintenance ? eur(k?.maintenance) : '–')}</td></tr>`
      )
    : [];

  const erfahrung = liesPfad(daten, 'households.0.expRealEstateFin');

  return (
    kv([
      ['Kinder im Haushalt', kinderZeilen.length ? String(kinderZeilen.length) : 'Keine'],
      [
        'Hat einer der Antragsteller bereits eine Immobilie finanziert?',
        erfahrung === undefined || erfahrung === null || erfahrung === '' ? '–' : jaNein(erfahrung)
      ]
    ]) +
    (kinderZeilen.length
      ? h3('Kinder') +
        liste(['Name', 'Geburtsdatum', 'Kindergeld', 'Unterhaltseinkommen'], kinderZeilen)
      : '')
  );
}

// ── Finanzielle Verhältnisse (FinancialGroups-Pfade) ─────────────────────────

export function vermoegenBlock(daten) {
  const a = (k) => liesPfad(daten, `${FIN}.assets.${k}`);
  const z = [];

  const bank = a('totalBankAndSavingsBalance');
  if (bank)
    z.push(
      `<tr><td>Bank- und Sparkontostand</td><td class="n">${esc(eur(bank.creditBalance))}</td><td>Zinseinkommen p. a.: ${esc(
        eur(bank.intIncomeYearly)
      )}</td></tr>`
    );

  const depot = a('totalPortfolioAssets');
  if (depot)
    z.push(
      `<tr><td>Wertpapiere / Aktien</td><td class="n">${esc(eur(depot.depositValue))}</td><td>–</td></tr>`
    );

  (Array.isArray(a('buildingSavingContracts')) ? a('buildingSavingContracts') : []).forEach(
    (b, i) => {
      z.push(
        `<tr><td>Bausparvertrag ${i + 1}</td><td class="n">${esc(eur(b?.savedAmount))}</td><td>Sparbeitrag: ${esc(
          eur(b?.contributionMonthly)
        )} / Monat</td></tr>`
      );
    }
  );

  (Array.isArray(a('lifeOrPensionInsurance')) ? a('lifeOrPensionInsurance') : []).forEach(
    (l, i) => {
      z.push(
        `<tr><td>Lebens-/Rentenversicherung ${i + 1}</td><td class="n">${esc(
          eur(l?.repuchaseValue)
        )}</td><td>Beitrag: ${esc(eur(l?.premiumMonthly))} / Monat</td></tr>`
      );
    }
  );

  const sp = a('totalSavingsPlans');
  if (sp)
    z.push(
      `<tr><td>Sparpläne</td><td class="n">${esc(eur(sp.currentValue))}</td><td>Beitrag: ${esc(
        eur(sp.amountMonthly)
      )} / Monat</td></tr>`
    );

  const sonst = a('totalOtherAssets');
  if (sonst)
    z.push(
      `<tr><td>Andere Vermögenswerte</td><td class="n">${esc(eur(sonst.currentValue))}</td><td>–</td></tr>`
    );

  return liste(['Position', 'Wert', 'Anmerkung'], z);
}

export function einnahmenBlock(daten) {
  const i = (k) => liesPfad(daten, `${FIN}.incomes.${k}`);
  const z = [];

  (Array.isArray(i('incomeFromSidelineActivities'))
    ? i('incomeFromSidelineActivities')
    : []
  ).forEach((n, idx) => {
    z.push(
      `<tr><td>Einkommen aus Nebenbeschäftigung ${idx + 1}</td><td class="n">${esc(
        eur(n?.amountMonthly)
      )}</td><td>Beginn: ${esc(datum(n?.startOfActivity))}</td></tr>`
    );
  });

  const rente = i('totalUnlimitedSupplementaryPensionsMonthly');
  if (rente)
    z.push(
      `<tr><td>Dauerhafte Zusatzrente</td><td class="n">${esc(eur(rente.amount))}</td><td>–</td></tr>`
    );

  const unterhalt = i('totalSpousalSupport');
  if (unterhalt)
    z.push(
      `<tr><td>Ehegattenunterhalt</td><td class="n">${esc(eur(unterhalt))}</td><td>–</td></tr>`
    );

  const variabel = i('totalVariableIncomeMonthly');
  if (variabel)
    z.push(
      `<tr><td>Variables Einkommen</td><td class="n">${esc(eur(variabel))}</td><td>–</td></tr>`
    );

  const andere = i('totalOtherIncomeMonthly');
  if (andere)
    z.push(
      `<tr><td>Andere Einnahmen</td><td class="n">${esc(eur(andere.amount))}</td><td>–</td></tr>`
    );

  return liste(['Position', 'Betrag / Monat', 'Anmerkung'], z);
}

export function ausgabenBlock(daten) {
  const e = (k) => liesPfad(daten, `${FIN}.expenses.${k}`);
  const z = [];

  const miete = e('totalRentalExpenses');
  if (miete)
    z.push(
      `<tr><td>Mietausgaben</td><td class="n">${esc(
        eur(miete.amountMonthly)
      )}</td><td>Entfällt mit Finanzierung: ${esc(jaNein(miete.withFinancing))}</td></tr>`
    );

  const unterhalt = e('maintenanceObligationsMonthly');
  (Array.isArray(unterhalt) ? unterhalt : []).forEach((u, idx) => {
    z.push(
      `<tr><td>Unterhaltsverpflichtung ${idx + 1}</td><td class="n">${esc(eur(u))}</td><td>–</td></tr>`
    );
  });

  const pkv = e('totalPrivateHealthInsurancesMonthly');
  if (pkv)
    z.push(
      `<tr><td>Private Krankenversicherung</td><td class="n">${esc(eur(pkv))}</td><td>–</td></tr>`
    );

  const andere = e('totalOtherExpensesMonthly');
  if (andere)
    z.push(
      `<tr><td>Andere Ausgaben</td><td class="n">${esc(eur(andere.amount))}</td><td>–</td></tr>`
    );

  const vers = e('totalOtherInsuranceExpensesMonthly');
  if (vers)
    z.push(
      `<tr><td>Andere Versicherungsausgaben</td><td class="n">${esc(eur(vers.amount))}</td><td>–</td></tr>`
    );

  return liste(['Position', 'Betrag / Monat', 'Anmerkung'], z);
}

export function verbindlichkeitenBlock(daten) {
  const l = (k) => liesPfad(daten, `${FIN}.liabilities.${k}`);
  const zeile = (art, v) =>
    `<tr><td>${esc(art)}</td><td>${esc(v?.creditor)}</td><td class="n">${esc(
      eur(v?.residualDebt)
    )}</td><td class="n">${esc(eur(v?.rateMonthly))}</td><td>${esc(datum(v?.endOfTerm))}</td></tr>`;

  const z = [];
  (Array.isArray(l('installmentLoans')) ? l('installmentLoans') : []).forEach((v) =>
    z.push(zeile('Ratenkredit / Leasing', v))
  );
  (Array.isArray(l('personalLoan')) ? l('personalLoan') : []).forEach((v) =>
    z.push(zeile('Privatkredit', v))
  );
  const sonst = l('otherLiabilities');
  if (sonst) z.push(zeile('Andere Verbindlichkeiten', sonst));

  return liste(['Art', 'Gläubiger', 'Restschuld', 'Rate / Monat', 'Laufzeitende'], z);
}

// ── Bestandsimmobilien ───────────────────────────────────────────────────────

/** Darlehenstabelle zu einem Objekt (loanListCapture.loanList). */
function darlehensTabelle(loanList) {
  const zeilen = (Array.isArray(loanList) ? loanList : []).map(
    (d) =>
      `<tr><td>${esc(d?.lender?.name || d?.lender)}</td><td class="n">${esc(
        eur(d?.loanAmount)
      )}</td><td class="n">${esc(eur(d?.residualDebt?.current))}</td><td class="n">${esc(
        eur(d?.monthlyRate)
      )}</td><td class="n">${esc(d?.targetInterest ? zahl(d.targetInterest, '%') : '–')}</td><td>${esc(
        datum(d?.interestRateFixedUntil)
      )}</td><td>${esc(datum(d?.endOfTerm))}</td></tr>`
  );
  return liste(
    [
      'Darlehensgeber',
      'Darlehensbetrag',
      'Aktuelle Restschuld',
      'Rate / Monat',
      'Sollzins',
      'Zinsbindung bis',
      'Laufzeitende'
    ],
    zeilen,
    'klein'
  );
}

export function bestandsImmobilienBlock(daten) {
  const objekte = liesPfad(daten, `${FIN}.existingImmobilienCapture.existingImmobilien`);
  if (!Array.isArray(objekte) || !objekte.length) return '';

  return objekte
    .map((o, i) => {
      const adresse =
        [
          [o?.immobilie?.address?.street, o?.immobilie?.address?.houseNo].filter(Boolean).join(' '),
          [o?.immobilie?.address?.plz, o?.immobilie?.address?.ort].filter(Boolean).join(' ')
        ]
          .filter(Boolean)
          .join(', ') || '';
      const reside = o?.immobilie?.typ?.building?.use?.reside;

      return `<div class="objekt">
        ${h3(`Objekt ${i + 1}${adresse ? ` — ${adresse}` : ''}`)}
        ${kv([
          ['Anschrift', adresse],
          ['Marktwert', eur(o?.marketValue)],
          ['Gesamtwohnfläche', zahl(reside?.totalArea, 'm²')],
          ['Nutzung', label(NUTZUNGSART, reside?.typeOfUse?.['@type'])],
          ['Mieteinnahmen (netto kalt)', eur(reside?.typeOfUse?.rentalIncomeNetColdMonthly)],
          ['Vermietete Wohnfläche', zahl(reside?.typeOfUse?.rentedSpace, 'm²')]
        ])}
        ${darlehensTabelle(o?.loanListCapture?.loanList)}
      </div>`;
    })
    .join('');
}

// ── Finanzierungsobjekt + Vorhaben ───────────────────────────────────────────

export function finanzierungsObjektBlock(daten) {
  const O = 'financeObject.immobilie';
  const typ = g(daten, `${O}.typ.@type`);
  const grundstueck = typ === 'BAUGRUNDSTUECK';
  const reside = liesPfad(daten, `${O}.typ.building.use.reside`);
  const business = liesPfad(daten, `${O}.typ.building.use.businessCapture.business`);

  const stamm = kv([
    ['Anschrift', anschrift(daten, `${O}.address`)],
    ['Art der Immobilie', label(IMMOBILIENTYP, typ)],
    grundstueck
      ? ['Immobilientyp', label(GRUNDSTUECKSTYP, g(daten, `${O}.typ.propertyType`))]
      : null,
    ['Grundstücksgröße', zahl(liesPfad(daten, `${O}.typ.plotSize`), 'm²')],
    ['Baujahr', g(daten, `${O}.typ.building.constructionYear`)],
    ['Bauweise', label(BAUWEISE, g(daten, `${O}.typ.building.constructionMethod`))],
    ['Anzahl der Vollgeschosse', g(daten, `${O}.typ.building.numberOfFloors`)],
    ['Denkmalgeschützt', jaNein(liesPfad(daten, `${O}.typ.building.monumnetProtection`))],
    ['Haustyp', g(daten, `${O}.typ.houseType`)],
    ['Fertighaus', jaNein(liesPfad(daten, `${O}.typ.prefabHouse`))],
    ['Einliegerwohnung vorhanden', jaNein(liesPfad(daten, `${O}.typ.grannyFlatPresent`))],
    ['Wohneinheiten in der Immobilie', g(daten, `${O}.typ.noOfResiUnitsInProperty`)],
    ['Gewerbeeinheiten im Objekt', g(daten, `${O}.typ.noOfCommUnitsInProperty`)],
    ['Bezeichnung / Nr. der Wohneinheit', g(daten, `${O}.typ.designationResiUnit`)],
    liesPfad(daten, `${O}.typ.coOwnershipShare.portion`)
      ? [
          'Miteigentumsanteil',
          `${g(daten, `${O}.typ.coOwnershipShare.portion`)} / ${g(daten, `${O}.typ.coOwnershipShare.total`)}`
        ]
      : null,
    ['Keller', g(daten, `${O}.typ.usableSpace.basement`)],
    ['Dachgeschoss', g(daten, `${O}.typ.usableSpace.topFloor`)]
  ]);

  const nutzung = reside
    ? h3('Nutzung') +
      kv([
        ['Gesamtwohnfläche', zahl(reside?.totalArea, 'm²')],
        ['Wie wird die Wohnfläche genutzt?', label(NUTZUNGSART, reside?.typeOfUse?.['@type'])],
        ['Mieteinnahmen (netto kalt)', eur(reside?.typeOfUse?.rentalIncomeNetColdMonthly)],
        ['Vermietbare Wohnfläche', zahl(reside?.typeOfUse?.rentedSpace, 'm²')],
        business ? ['Gesamte Gewerbefläche', zahl(business?.totalArea, 'm²')] : null,
        business
          ? ['Nutzung der Gewerbefläche', label(NUTZUNGSART, business?.typeOfUse?.['@type'])]
          : null,
        business
          ? ['Mieteinnahmen Gewerbe', eur(business?.typeOfUse?.rentalIncomeNetColdMonthly)]
          : null
      ])
    : '';

  // Bestehende Darlehen AM Finanzierungsobjekt (Anschlussfinanzierung/Abt. III).
  const objektDarlehen = liesPfad(daten, 'financeObject.loanListCapture.loanList');
  const darlehen =
    Array.isArray(objektDarlehen) && objektDarlehen.length
      ? h3('Bestehende Darlehen am Finanzierungsobjekt') + darlehensTabelle(objektDarlehen)
      : '';

  return stamm + nutzung + darlehen;
}

export function vorhabenBlock(daten) {
  const F = 'financeRequirement.finPurpose';
  const zweck = g(daten, `${F}.@type`);

  const kosten = kv([
    ['Finanzierungszweck', label(FINANZIERUNGSZWECK, zweck)],
    ['Kaufpreis', eur(liesPfad(daten, `${F}.purchasePrice`))],
    ['Grundstückskaufpreis', eur(liesPfad(daten, `${F}.propertyCosts.landPurchasePrice`))],
    ['Erschließungskosten', eur(liesPfad(daten, `${F}.propertyCosts.developmentCosts`))],
    [
      'Herstellungskosten (inkl. Eigenleistung)',
      eur(liesPfad(daten, `${F}.productionCostsIncludingOwnServices`))
    ],
    ['Außenanlagen', eur(liesPfad(daten, `${F}.outdoorFacilities`))],
    ['Zusätzliche Baukosten', eur(liesPfad(daten, `${F}.incidentalConstructionCosts`))],
    [
      'Modernisierungskosten (inkl. Eigenleistung)',
      eur(liesPfad(daten, `${F}.modernizationCostsCapture.modernizationCostsIncludingOwnServices`))
    ],
    ['Renovierungskosten', eur(liesPfad(daten, `${F}.modernizationCostsCapture.renovationCosts`))],
    ['Möbelkosten', eur(liesPfad(daten, `${F}.otherCosts.furnitureCosts`))],
    ['Sonstige Kosten', eur(liesPfad(daten, `${F}.otherCosts.otherCosts.amount`))],
    ['Davon bereits beglichene Kosten', eur(liesPfad(daten, `${F}.otherCosts.settledCosts`))],
    ['Anzahl der Teilzahlungen', g(daten, `${F}.numberPartialPayments`)]
  ]);

  const nk = kv([
    ['Grunderwerbsteuer', nebenkosten(daten, `${F}.incidentalCosts.realEstateTransferTax`)],
    ['Notarkosten', nebenkosten(daten, `${F}.incidentalCosts.notaryFee`)],
    ['Maklergebühr', nebenkosten(daten, `${F}.incidentalCosts.brokerageFee`)]
  ]);

  const wunsch = kv([
    ['Wertangabe Finanzierungsobjekt', eur(liesPfad(daten, `${F}.marketValueFinancingObject`))],
    ['Aufzubringendes Kapital', eur(liesPfad(daten, `${F}.capitalTobeRaised.amount`))]
  ]);

  const module = liesPfad(daten, 'financeRequirement.financingModules');
  const modulZeilen = (Array.isArray(module) ? module : []).map(
    (m) =>
      `<tr><td>${esc(label(FINANZIERUNGSBAUSTEIN, m?.['@type']))}</td><td class="n">${esc(
        eur(m?.loanAmount)
      )}</td><td class="n">${esc(m?.termInMonths ? `${m.termInMonths} Monate` : '–')}</td></tr>`
  );

  return (
    h3('Vorhaben & Kosten') +
    kosten +
    h3('Erwerbsnebenkosten') +
    nk +
    h3('Finanzierungswunsch') +
    wunsch +
    (modulZeilen.length
      ? h3('Finanzierungsbausteine') +
        liste(['Baustein', 'Darlehensbetrag', 'Laufzeit'], modulZeilen)
      : '')
  );
}

// ── Bankverbindung ───────────────────────────────────────────────────────────

export function bankBlock(daten) {
  const bd = liesPfad(daten, 'bankDetails');
  if (!bd) return '';

  // customerReferIds sind referenceIds der Antragsteller → in Namen auflösen.
  const inhaber = (Array.isArray(bd.customerReferIds) ? bd.customerReferIds : [])
    .map((ref) => {
      if (ref && ref === g(daten, `${AT1}.referenceId`)) return atName(daten, AT1);
      if (ref && ref === g(daten, `${AT2}.referenceId`)) return atName(daten, AT2);
      return '';
    })
    .filter(Boolean)
    .join(', ');

  return kv([
    ['Kontoinhaber', inhaber],
    ['IBAN', bd.iban],
    ['BIC', bd.bic],
    ['Kreditinstitut', bd.bankName]
  ]);
}

// ── Dokument ─────────────────────────────────────────────────────────────────
// Seit 01.10.2026 gibt es EINE Selbstauskunft für Klassik- und Pro-Einstiege
// (Martin: „das muss für alle Klassik selbstauskunftsdrücke erfolgen"):
// src/pro/nativ/module/dokumente-abschluss/selbstauskunftVoll.js baut das
// vollständige Dokument und nutzt die Bausteine dieser Datei (Antragsteller,
// Haushalt, Finanzierungsobjekt, Vorhaben, Bankverbindung). Die frühere eigene
// Dokument- und Druckfunktion (selbstauskunftKlassikHtml /
// druckeSelbstauskunftKlassik) ist entfallen — keine zweite Variante.
