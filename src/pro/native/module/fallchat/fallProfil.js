// ─────────────────────────────────────────────────────────────────────────────
// Fallprofil für den Bibi-Fallchat — REIN, alias-frei.
//
// Martin 14.09.2026: „anscheinend hat bibi keinen Zugriff auf die Daten in der
// Selbstauskunft" — Bibi bekam je Frage nur die Geschwisterwerte des Feldes
// (z. B. employmentType.*), nicht die Beschäftigungsart eine Ebene höher, und
// fragte einen Freiberufler nach der Probezeit.
//
// Dieses Profil ist die kompakte Selbstauskunft des Falls, wie sie in der
// Pro-Akte steht: je Antragsteller Beschäftigung, Rechtsform, Beruf, Netto,
// Alter usw., dazu Objekt und Vorhaben. Es geht als Klartext in JEDEN Prompt
// (Frage und Antwort), damit Bibi weiß, wen sie vor sich hat. Werte werden nur
// gelesen, nie erfunden; leere Felder erscheinen als „—".
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge.js';
import { antragstellerBasen } from './offeneFelder.js';

const BESCHAEFTIGUNG_KLARTEXT = {
  ANGESTELLTER: 'Angestellte/r',
  ARBEITER: 'Arbeiter/in',
  BEAMTER: 'Beamte/r',
  SELBSTSTAENDIGER: 'Selbstständige/r',
  FREIBERUFLER: 'Freiberufler/in',
  RENTNER: 'Rentner/in',
  HAUSFRAU: 'Hausfrau/-mann',
  ARBEITSLOSER: 'arbeitslos',
  STUDENT: 'Student/in',
  AUSZUBILDENDER: 'Auszubildende/r',
  SOLDAT: 'Soldat/in',
  OEFFENTLICHER_DIENST: 'Öffentlicher Dienst',
  MINIJOB: 'Minijob',
  MIDIJOB: 'Midijob',
  ELTERNZEIT: 'Elternzeit'
};

const RECHTSFORM_KLARTEXT = {
  frei: 'Freiberufler/in',
  einzel: 'Einzelunternehmen',
  gbr: 'GbR',
  ug: 'UG (haftungsbeschränkt)',
  gmbh: 'GmbH',
  gmbhco: 'GmbH & Co. KG',
  ag: 'AG',
  kg: 'KG'
};

const SELBSTSTAENDIG = ['SELBSTSTAENDIGER', 'FREIBERUFLER'];

const wert = (v) => (v === undefined || v === null || String(v).trim() === '' ? '—' : String(v));

function alter(dob) {
  const d = new Date(String(dob ?? ''));
  if (Number.isNaN(d.getTime())) return '';
  const heute = new Date();
  let a = heute.getFullYear() - d.getFullYear();
  const m = heute.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && heute.getDate() < d.getDate())) a -= 1;

  return a > 0 && a < 130 ? `${a} J.` : '';
}

/** Pro-Zusatzpfad (Rechtsform, Selbstständig seit) zum AT-Slot. */
function proPfadFuer(basis) {
  const m = /^households\.(\d+)\.applicants\.(firstApplicant|secondApplicant)$/.exec(basis);
  if (!m) return '';
  const hh = Number(m[1]);
  const slot = m[2] === 'firstApplicant' ? 1 : 2;

  return hh === 0
    ? `proAnalyse.antragsteller.at${slot}`
    : `proAnalyse.antragsteller.hh${hh}.at${slot}`;
}

/** Profil eines Antragstellers als Objekt (für Tests) und Zeile (für den Prompt). */
export function antragstellerProfil(daten, basis, name) {
  const p = (rest) => liesPfad(daten, `${basis}.${rest}`);
  const beschaeftigungRoh = String(p('financialData.occupation.@type') ?? '').toUpperCase();
  const selbst = SELBSTSTAENDIG.includes(beschaeftigungRoh);
  const proPfad = proPfadFuer(basis);
  const rechtsformRoh = proPfad ? liesPfad(daten, `${proPfad}.selbstaendig.rechtsform`) : '';
  const netto = p('financialData.monthlyIncome');

  return {
    name,
    person: [p('personData.person.firstName'), p('personData.person.lastName')]
      .filter(Boolean)
      .join(' '),
    alter: alter(p('personData.dob')),
    beschaeftigung: beschaeftigungRoh
      ? (BESCHAEFTIGUNG_KLARTEXT[beschaeftigungRoh] ?? beschaeftigungRoh)
      : '',
    beschaeftigungRoh,
    selbststaendig: selbst,
    rechtsform: selbst
      ? (RECHTSFORM_KLARTEXT[String(rechtsformRoh ?? '')] ??
        (rechtsformRoh ? String(rechtsformRoh) : ''))
      : '',
    selbststaendigSeit: selbst && proPfad ? liesPfad(daten, `${proPfad}.selbstaendig.seit`) : '',
    beruf: p('financialData.occupation.profession'),
    branche: p('additionalInfo.industry'),
    netto: netto,
    nettoBasis: selbst ? 'p. a.' : 'mtl.',
    probezeit: p('financialData.occupation.employmentType.probationaryPeriod'),
    gehaelter: p('financialData.occupation.employmentType.noOfSalriesPerYear'),
    familienstand: p('personData.maritalStatus.@type'),
    staatsangehoerigkeit: p('personData.nationality'),
    pep: p('additionalInfo.pep')
  };
}

function profilZeile(a) {
  const teile = [
    `${a.name}${a.person ? ` (${a.person}${a.alter ? `, ${a.alter}` : ''})` : ''}`,
    `Beschäftigung: ${wert(a.beschaeftigung)}`
  ];
  if (a.selbststaendig) {
    teile.push(`Rechtsform: ${wert(a.rechtsform)}`);
    teile.push(`selbstständig seit: ${wert(a.selbststaendigSeit)}`);
  } else if (a.beschaeftigungRoh) {
    teile.push(`Probezeit: ${wert(a.probezeit)}`);
    teile.push(`Gehälter/Jahr: ${wert(a.gehaelter)}`);
  }
  teile.push(`Beruf: ${wert(a.beruf)}`);
  teile.push(`Branche: ${wert(a.branche)}`);
  teile.push(`Netto ${a.nettoBasis}: ${wert(a.netto)}`);
  teile.push(`Familienstand: ${wert(a.familienstand)}`);
  teile.push(`Staatsangehörigkeit: ${wert(a.staatsangehoerigkeit)}`);
  teile.push(`PEP: ${wert(a.pep)}`);

  return teile.join(' · ');
}

/**
 * Klartext-Profil des ganzen Falls für den Prompt.
 *
 * @param {object} daten applicantData
 * @returns {string}
 */
export function fallProfil(daten) {
  const zeilen = antragstellerBasen(daten).map(({ basis, name }) =>
    profilZeile(antragstellerProfil(daten, basis, name))
  );
  const objekt = [
    `Objektart: ${wert(liesPfad(daten, 'financeObject.immobilie.typ.@type'))}`,
    `Baujahr: ${wert(liesPfad(daten, 'financeObject.immobilie.typ.building.constructionYear'))}`,
    `PLZ/Ort: ${wert(liesPfad(daten, 'financeObject.immobilie.address.plz'))} ${wert(
      liesPfad(daten, 'financeObject.immobilie.address.ort')
    )}`,
    `Kaufpreis: ${wert(liesPfad(daten, 'financeRequirement.finPurpose.purchasePrice'))}`,
    `Marktwert: ${wert(liesPfad(daten, 'financeObject.immobilie.marketValue'))}`
  ].join(' · ');
  const vorhaben = `Zweck: ${wert(liesPfad(daten, 'financeRequirement.finPurpose.@type'))}`;

  return [...zeilen, `Objekt — ${objekt}`, `Vorhaben — ${vorhaben}`].join('\n');
}

export default fallProfil;
