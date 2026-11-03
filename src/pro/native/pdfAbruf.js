// ─────────────────────────────────────────────────────────────────────────────
// PDF aus einer eigenen /api/*-Route holen und im Browser öffnen/speichern.
//
// suiteAbruf() liest JSON — für Binärantworten braucht es denselben Kopf
// (Bearer aus dem Browserspeicher + Sitzungs-Cookie), aber einen Blob. Ein
// 401 wird einmal über die Sitzung erneuert (Muster suiteAbruf: der Access-
// Token lebt Minuten, die Sitzung Tage) und der Aufruf wiederholt.
// ─────────────────────────────────────────────────────────────────────────────
import { toast } from 'react-toastify';

import configs from '@/configs/config';

import { ablageMeldung, easyDocsStatus } from './druck/gutachtenPdf';

function token() {
  try {
    const roh = window.localStorage.getItem('accessToken');

    return roh && roh !== 'undefined' && roh !== 'null' ? roh.replace(/^"+|"+$/g, '') : '';
  } catch {
    return '';
  }
}

async function erneuern() {
  try {
    const antwort = await fetch(`${configs.api}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const d = await antwort.json().catch(() => null);
    const frisch = d?.data?.accessToken ?? d?.accessToken ?? d?.data?.tokens?.accessToken ?? '';
    if (frisch) window.localStorage.setItem('accessToken', frisch);

    return Boolean(frisch);
  } catch {
    return false;
  }
}

/**
 * PDF per POST holen.
 *
 * @param {string} pfad   eigene Route, z. B. /api/pro/pruefungen/votum-pdf
 * @param {object} body
 * @returns {Promise<{blob:Blob, dateiname:string, unterschrift:string, logo:string,
 *                    easyDocs:{abgelegt:boolean, fach:string, grund:string}|null}>}
 *   easyDocs  Ablage in der Akte (Kopf `X-EasyDocs`, gutachtenPdf.js) — null,
 *             wenn die Route keine Fall-Id kannte und nichts abgelegt hat
 */
export async function pdfHolen(pfad, body, schonErneuert = false) {
  const t = token();
  const antwort = await fetch(pfad, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/pdf, application/json',
      'Content-Type': 'application/json',
      ...(t ? { Authorization: `Bearer ${t}` } : {})
    },
    body: JSON.stringify(body ?? {})
  });
  if (antwort.status === 401 && !schonErneuert && (await erneuern())) {
    return pdfHolen(pfad, body, true);
  }
  if (!antwort.ok) {
    const d = await antwort.json().catch(() => null);
    throw new Error(d?.error || d?.detail || `PDF fehlgeschlagen (HTTP ${antwort.status})`);
  }
  const blob = await antwort.blob();
  const cd = antwort.headers.get('content-disposition') || '';
  const m = /filename="?([^";]+)"?/.exec(cd);

  const easyDocsKopf = antwort.headers.get('x-easydocs');

  return {
    blob,
    dateiname: m ? m[1] : 'Gutachten.pdf',
    unterschrift: antwort.headers.get('x-unterschrift') || '',
    logo: antwort.headers.get('x-logo') || '',
    easyDocs: easyDocsKopf ? easyDocsStatus(easyDocsKopf) : null
  };
}

/**
 * PDF holen und in neuem Tab öffnen; Rückgabe = Kopfzeilen (Unterschrift/Logo/
 * Ablage-Stand). Die EasyDocs-Ablage wird per toast gemeldet (abgelegt → grün,
 * fehlgeschlagen → gelb) — derselbe Text wie bei Netto-/Renten-/Erlaubnis-
 * Gutachten (druck/gutachtenPdf.js#ablageMeldung).
 */
export async function pdfOeffnen(pfad, body) {
  const erg = await pdfHolen(pfad, body);
  if (erg.easyDocs) {
    const meldung = ablageMeldung(erg);
    if (erg.easyDocs.abgelegt) toast.success(meldung);
    else toast.warn(meldung);
  }
  const url = URL.createObjectURL(erg.blob);
  const fenster = window.open(url, '_blank');
  if (!fenster) {
    // Popup geblockt → als Download anstoßen.
    const a = document.createElement('a');
    a.href = url;
    a.download = erg.dateiname;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);

  return erg;
}

export default pdfOeffnen;
