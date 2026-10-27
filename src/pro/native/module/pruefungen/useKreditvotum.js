// ─────────────────────────────────────────────────────────────────────────────
// useKreditvotum — EIN Beschaffungsweg für das Kreditvotum je Angebot, genutzt
// vom SeitenPanel (rechte Spalte) UND vom Prüfungen-Reiter.
//
// Martin 01.10.2026: Das Votum ist je Angebot auswählbar — angepasst an die
// Annahmebedingungen der Bank, die EP2-Angebotsdaten und den Gesamtfall. Das
// Votum-Feld fragt zuerst, für welchen Vorschlag das Votum entstehen soll.
//
// Ablage in der Akte (Autosave-Pipeline der Fallseite):
//   proAnalyse.kreditvoten          Liste, ein Votum je Angebotsschlüssel
//   proAnalyse.kreditvotum          zuletzt erzeugtes Votum (Pillen/Fortschritt
//                                   lesen weiter diesen Pfad — unverändert)
//
// Abruf über suiteAbruf (Bearer + Sitzungs-Cookie, 401 → Erneuerung → einmal
// wiederholen) — das nackte fetch() war die Ursache von „Sitzung ungültig oder
// abgelaufen" im Votum-Feld (SeitenPanel.jsx:270, PruefungenTab.jsx:196).
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useState } from 'react';

import { suiteAbruf } from '@/moduleNativ/dashboard/suiteAbruf';
import { angeboteZurAuswahl } from '@/server/pruefungen/angebotVotum';

import { liesPfad } from '../../feldWerkzeuge';

export const PFAD_VOTUM = 'proAnalyse.kreditvotum';
export const PFAD_VOTEN = 'proAnalyse.kreditvoten';

/** Schlüssel der bankneutralen Auswahl (kein Angebot). */
export const OHNE_ANGEBOT = '__bankneutral__';

/**
 * @param {object} p
 * @param {object} p.daten          applicantData
 * @param {(pfad:string, wert:any)=>void} p.aendere
 * @param {string} p.fallId         Plattform-Id des Falls
 * @param {Array}  [p.angebote]     Ergebnisliste/Merkliste (ep2Angebote)
 * @param {Array}  [p.gemerkte]     Merkliste (savedOffers), falls getrennt
 */
export default function useKreditvotum({ daten, aendere, fallId, angebote = [], gemerkte = [] }) {
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState(null);

  const auswahl = useMemo(() => angeboteZurAuswahl(angebote, gemerkte), [angebote, gemerkte]);

  const voten = useMemo(() => {
    const l = liesPfad(daten, PFAD_VOTEN);

    return Array.isArray(l) ? l.filter((v) => v && typeof v === 'object') : [];
  }, [daten]);
  const letztes = liesPfad(daten, PFAD_VOTUM) ?? null;

  // Vorauswahl: zuletzt votiertes Angebot, sonst erstes gemerktes, sonst erstes.
  const [gewaehlt, setGewaehlt] = useState(() => {
    const zuletzt = letztes?.angebot?.schluessel;
    if (zuletzt && auswahl.some((a) => a.schluessel === zuletzt)) return zuletzt;
    if (letztes && !letztes.angebot) return OHNE_ANGEBOT;

    return auswahl.find((a) => a.gemerkt)?.schluessel ?? auswahl[0]?.schluessel ?? '';
  });

  // Angebote kommen asynchron (Ermittlung/Merkliste laden nach der Akte):
  // ohne Auswahl das erste gemerkte bzw. erste Angebot vorbelegen, sobald es da ist.
  useEffect(() => {
    if (gewaehlt || !auswahl.length) return;
    setGewaehlt(auswahl.find((a) => a.gemerkt)?.schluessel ?? auswahl[0].schluessel);
  }, [auswahl, gewaehlt]);

  const schluesselVon = (v) => v?.angebot?.schluessel ?? OHNE_ANGEBOT;

  const votumZurAuswahl = useMemo(() => {
    if (!gewaehlt) return null;
    const passend = voten.find((v) => schluesselVon(v) === gewaehlt);
    if (passend) return passend;
    // Altbestand (Votum V2 ohne Angebotsbezug) weiter zeigen, bis neu erzeugt.
    if (letztes && schluesselVon(letztes) === gewaehlt) return letztes;

    return null;
  }, [voten, letztes, gewaehlt]);

  const erstellen = useCallback(
    async ({ anmerkungen = [], mitKi = true } = {}) => {
      if (!fallId) {
        setFehler('Kein Vorgang geladen — das Kreditvotum braucht einen gespeicherten Fall.');

        return null;
      }
      if (!gewaehlt) {
        setFehler('Bitte zuerst das Angebot wählen, für das das Votum entstehen soll.');

        return null;
      }
      setLaedt(true);
      setFehler(null);
      try {
        const eintrag = auswahl.find((a) => a.schluessel === gewaehlt);
        const d = await suiteAbruf('/api/pro/kreditvotum', {
          method: 'POST',
          body: {
            fallId,
            angebot: gewaehlt === OHNE_ANGEBOT ? undefined : eintrag?.roh,
            anmerkungen,
            mitKi
          }
        });
        if (!d?.votum) throw new Error(d?.error || 'Votum fehlgeschlagen');
        const votum = { ...d.votum, erstelltAm: d.votum.erstelltAm ?? new Date().toISOString() };
        const key = schluesselVon(votum);
        const neueListe = [...voten.filter((v) => schluesselVon(v) !== key), votum];
        aendere(PFAD_VOTEN, neueListe);
        aendere(PFAD_VOTUM, votum);

        return votum;
      } catch (e) {
        setFehler(e?.message || 'Kreditvotum konnte nicht erstellt werden.');

        return null;
      } finally {
        setLaedt(false);
      }
    },
    [fallId, gewaehlt, auswahl, voten, aendere]
  );

  return {
    auswahl,
    gewaehlt,
    setGewaehlt,
    votum: votumZurAuswahl,
    voten,
    laedt,
    fehler,
    erstellen
  };
}
