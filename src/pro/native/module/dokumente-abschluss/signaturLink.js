// ─────────────────────────────────────────────────────────────────────────────
// Persönlicher Kundenlink zur mobilen Unterschriftslösung — Nativ-Port von
// __buildSignaturLink (easybaufi-workflow.html 22056–22071).
//
// Parametersatz bleibt identisch (doc/name/at2/case/ep2/via), damit die
// bestehende Kundenstrecke ihn unverändert lesen kann. Zielroute in der Suite:
// /signatur (Portierung von signatur.html steht noch aus — siehe offene
// Punkte); bis dahin baut der Builder denselben Pfad, der Link ist aber nur
// nutzbar, sobald die Route existiert. Tokenisierte Links aus /api/pro/
// dokumente-abschluss/sign-create ersetzen diesen Klartext-Link.
// ─────────────────────────────────────────────────────────────────────────────
import { atName, hatAt } from './selbstauskunftDaten';

export const SIGNATUR_ROUTE = '/signatur';

export function buildSignaturLink({ daten, dokument, caseId, ep2Nr, via, origin }) {
  const at1 = 'households.0.applicants.firstApplicant';
  const at2 = 'households.0.applicants.secondApplicant';
  const name1 = atName(daten, at1);
  const name2 = hatAt(daten, at2) ? atName(daten, at2) : '';

  const p = new URLSearchParams();
  p.set('doc', dokument || 'Dokument');
  if (name1) p.set('name', name1);
  if (name2 && dokument === 'Selbstauskunft') p.set('at2', name2);
  if (caseId) p.set('case', String(caseId));
  if (ep2Nr && ep2Nr !== '–') p.set('ep2', String(ep2Nr));
  if (via) p.set('via', via);

  const basis = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${basis}${SIGNATUR_ROUTE}?${p.toString()}`;
}

/** Kontaktvorbelegung aus AT1 (Original: #at1-email / #at1-telefon). */
export function at1Kontakt(daten) {
  const at1 = 'households.0.applicants.firstApplicant';
  const g = (rest) => {
    const v = rest.split('.').reduce((a, k) => (a == null ? undefined : a[k]), daten);
    return v == null ? '' : String(v);
  };
  const tel = [
    g(`${at1}.contactInfo.telephone.phonePrefix`),
    g(`${at1}.contactInfo.telephone.phoneNumber`)
  ]
    .filter(Boolean)
    .join(' ')
    .trim();
  return { email: g(`${at1}.contactInfo.email`), telefon: tel };
}

export const MOBIL_MUSTER = /^[+\d\s/-]{7,}$/;
export const MAIL_MUSTER = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
