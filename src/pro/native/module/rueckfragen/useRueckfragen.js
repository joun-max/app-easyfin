// ─────────────────────────────────────────────────────────────────────────────
// Zustand der Rückfragenliste in der Pro-Akte (SeitenPanel-Karte).
//
// Bei jedem Öffnen frisch rechnen (rueckfragenAusAkte über die aktuellen
// Falldaten + EasyDocs-Fächer), mit dem gespeicherten Stand mergen
// (proAnalyse.rueckfragen: erledigt bleibt erledigt), Änderungen über das
// übliche `aendere(pfad, wert)` der Akte schreiben — gespeichert wird mit dem
// Fall (formDirty), wie Kreditvoten.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useState } from 'react';

import { akteFaecherLaden } from '../../druck/AkteDokumente';
import { ablageMeldung, gutachtenPdfLaden } from '../../druck/gutachtenPdf';
import { liesPfad } from '../../feldWerkzeuge';
import { at1Kontakt } from '../dokumente-abschluss/signaturLink';
import {
  RUECKFRAGEN_PFAD,
  rueckfragenAusAkte,
  rueckfragenStand,
  rueckfragenZusammenfuehren,
  verlaufEintrag
} from './rueckfragenRechnen';

const heuteDe = () =>
  new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

function suiteKopf() {
  try {
    const roh = window.localStorage.getItem('accessToken');
    const token = roh && roh !== 'undefined' && roh !== 'null' ? JSON.parse(roh) : '';

    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

/**
 * @param {{ daten:object, aendere:(pfad:string, wert:any)=>void, fallId:string,
 *           fallNummer?:string }} p
 */
export default function useRueckfragen({ daten, aendere, fallId, fallNummer = '' }) {
  const [faecher, setFaecher] = useState([]);
  const [faecherFehler, setFaecherFehler] = useState('');
  const [laedtFaecher, setLaedtFaecher] = useState(false);
  const [beschaeftigt, setBeschaeftigt] = useState('');
  const [meldung, setMeldung] = useState(null); // { ton:'ok'|'warnung'|'fehler', text }

  const faecherLaden = useCallback(async () => {
    if (!fallId) return;
    setLaedtFaecher(true);
    setFaecherFehler('');
    try {
      setFaecher(await akteFaecherLaden({ fallId, alle: true }));
    } catch (e) {
      setFaecherFehler(`EasyDocs-Abgleich nicht möglich: ${e.message}`);
      setFaecher([]);
    } finally {
      setLaedtFaecher(false);
    }
  }, [fallId]);

  useEffect(() => {
    faecherLaden();
  }, [faecherLaden]);

  const gespeichert = liesPfad(daten, RUECKFRAGEN_PFAD) ?? null;

  const berechnet = useMemo(() => {
    try {
      return rueckfragenAusAkte(daten ?? {}, { faecher });
    } catch (e) {
      return { punkte: [], zusammenfassung: { gesamt: 0 }, fehler: e.message };
    }
  }, [daten, faecher]);

  const merge = useMemo(
    () => rueckfragenZusammenfuehren(berechnet.punkte, gespeichert),
    [berechnet, gespeichert]
  );
  const verlauf = Array.isArray(gespeichert?.verlauf) ? gespeichert.verlauf : [];

  const schreibe = useCallback(
    (punkte, neuerVerlauf) => {
      aendere(RUECKFRAGEN_PFAD, rueckfragenStand(punkte, neuerVerlauf));
    },
    [aendere]
  );

  const setzeStatus = useCallback(
    (id, erledigt) => {
      const punkte = merge.punkte.map((p) =>
        p.id === id
          ? {
              ...p,
              status: erledigt ? 'erledigt' : 'offen',
              erledigtAm: erledigt ? new Date().toISOString() : '',
              erledigtDurch: erledigt ? 'berater' : undefined
            }
          : p
      );
      const punkt = merge.punkte.find((p) => p.id === id);
      schreibe(
        punkte,
        verlaufEintrag(verlauf, {
          id,
          aktion: erledigt ? 'erledigt' : 'wieder geöffnet',
          text: punkt?.titel ?? id
        })
      );
    },
    [merge.punkte, schreibe, verlauf]
  );

  const setzeKommentar = useCallback(
    (id, kommentar) => {
      const punkte = merge.punkte.map((p) => (p.id === id ? { ...p, kommentar } : p));
      schreibe(punkte, verlauf);
    },
    [merge.punkte, schreibe, verlauf]
  );

  const empfaenger = useMemo(() => {
    const k = at1Kontakt(daten ?? {});

    return { email: String(k.email ?? '').trim(), name: berechnet.zusammenfassung?.at1Name ?? '' };
  }, [daten, berechnet]);

  const body = useCallback(
    () => ({
      caseId: fallId ?? '',
      fallNummer: fallNummer || String(daten?.applicationNumber ?? ''),
      name: berechnet.zusammenfassung?.at1Name ?? '',
      stand: heuteDe(),
      punkte: merge.punkte,
      zusammenfassung: berechnet.zusammenfassung
    }),
    [fallId, fallNummer, daten, berechnet, merge.punkte]
  );

  const pdfErzeugen = useCallback(async () => {
    setBeschaeftigt('pdf');
    setMeldung(null);
    try {
      // Stand festschreiben, damit Akte und PDF dasselbe zeigen.
      schreibe(
        merge.punkte,
        verlaufEintrag(verlauf, { id: '', aktion: 'pdf', text: 'Rückfragenliste als PDF erzeugt' })
      );
      const erg = await gutachtenPdfLaden(
        '/api/pro/gutachten/rueckfragen',
        body(),
        'Rueckfragenliste.pdf'
      );
      setMeldung({ ton: erg?.easyDocs?.abgelegt ? 'ok' : 'warnung', text: ablageMeldung(erg) });
    } catch (e) {
      setMeldung({ ton: 'fehler', text: e.message });
    } finally {
      setBeschaeftigt('');
    }
  }, [body, merge.punkte, schreibe, verlauf]);

  const anKundenSenden = useCallback(async () => {
    if (!empfaenger.email) return;
    setBeschaeftigt('senden');
    setMeldung(null);
    try {
      const r = await fetch('/api/pro/rueckfragen/senden', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...suiteKopf() },
        body: JSON.stringify({ ...body(), empfaenger })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d?.error || `HTTP ${r.status}`);
      schreibe(
        merge.punkte,
        verlaufEintrag(verlauf, {
          id: '',
          aktion: 'versand',
          text: `Rückfragenliste an ${empfaenger.email} gesendet`
        })
      );
      setMeldung({
        ton: d?.data?.easyDocs?.ok ? 'ok' : 'warnung',
        text: `Gesendet an ${d?.data?.an ?? empfaenger.email}${
          d?.data?.easyDocs?.ok
            ? ' — Kopie in EasyDocs abgelegt.'
            : ` — Ablage in EasyDocs: ${d?.data?.easyDocs?.grund ?? 'offen'}.`
        }`
      });
    } catch (e) {
      setMeldung({ ton: 'fehler', text: e.message });
    } finally {
      setBeschaeftigt('');
    }
  }, [body, empfaenger, merge.punkte, schreibe, verlauf]);

  return {
    punkte: merge.punkte,
    offen: merge.offen,
    erledigt: merge.erledigt,
    verlauf,
    zusammenfassung: berechnet.zusammenfassung,
    rechenFehler: berechnet.fehler ?? '',
    faecher,
    faecherFehler,
    laedtFaecher,
    faecherLaden,
    stand: gespeichert?.stand ?? '',
    empfaenger,
    beschaeftigt,
    meldung,
    setzeStatus,
    setzeKommentar,
    pdfErzeugen,
    anKundenSenden
  };
}
