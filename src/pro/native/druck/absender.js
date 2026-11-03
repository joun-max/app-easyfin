// ─────────────────────────────────────────────────────────────────────────────
// Absender + Firmenlogo des Vermittlers für den HTML-Druck (Browser).
//
// Quelle: GET /api/pro/druck/absender (server/vermittler/absender.server.js —
// Vermittlerprofil + Partnerprofil-Logo). Einmal je Sitzung geladen, dann
// aus dem Speicher: die Selbstauskunft soll nicht bei jedem Druck warten.
// Fehlt die Sitzung (Assertions, Vorschau ohne Login), kommt der Rückfall —
// kein Druck scheitert am Absender.
// ─────────────────────────────────────────────────────────────────────────────
import { KH24_ABSENDER } from '@/services/selbstauskunftKlassik';

let cache = null;
let laufend = null;

/** Rückfall, wenn kein Profil geladen werden kann (bisherige Konstante). */
export function absenderRueckfall() {
  return {
    absender: {
      firma: KH24_ABSENDER.firma,
      name: KH24_ABSENDER.name,
      strasse: '',
      plzOrt: KH24_ABSENDER.plzOrt,
      email: KH24_ABSENDER.email,
      telefon: '',
      website: '',
      registernummer: ''
    },
    logoDataUrl: ''
  };
}

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

/**
 * @returns {Promise<{absender:object, logoDataUrl:string}>}
 */
export async function ladeAbsender({ neu = false } = {}) {
  if (cache && !neu) return cache;
  if (laufend && !neu) return laufend;
  if (typeof window === 'undefined') return absenderRueckfall();

  laufend = (async () => {
    try {
      const token = suiteToken();
      const r = await fetch('/api/pro/druck/absender', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      const a = d?.absender ?? {};
      // Leeres Profil → Rückfall, aber ein vorhandenes Logo bleibt.
      const leer = !String(a.firma ?? '').trim() && !String(a.name ?? '').trim();
      cache = {
        absender: leer ? absenderRueckfall().absender : a,
        logoDataUrl: String(d?.logoDataUrl ?? '')
      };
    } catch {
      cache = absenderRueckfall();
    } finally {
      laufend = null;
    }

    return cache;
  })();

  return laufend;
}

/** Speicher leeren (Tests, Profilwechsel). */
export function absenderVergessen() {
  cache = null;
}
