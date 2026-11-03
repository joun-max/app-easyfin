// ─────────────────────────────────────────────────────────────────────────────
// useFirmenwertStand — EasyBiz-Firmenwert je Firmenbeteiligung der Pro-Akte.
//
// 1. Verknüpfung: Positionen mit Firma, aber ohne easybizFallId, werden über
//    GET /api/easybiz/daten/cases?q=<Suchbegriff>&modul=biz gesucht und lokal
//    über HR-Nummer bzw. Firmenname zugeordnet (firmenbilanzLogik). Nur ein
//    EINDEUTIGER Treffer wird als `easybizFallId` an die Position geschrieben —
//    über denselben aendere()-Weg wie jedes Feld (Autosave der Fallseite). Ein
//    gesetzter Wert wird nie überschrieben; mehrere Treffer setzen nichts.
// 2. Stand: je verknüpftem Vorgang GET /api/easybiz/daten/cases/<id> →
//    bizDaten.firmenwertStand.
//
// Cache auf Modulebene (Promise je Vorgang bzw. Suchbegriff): mehrere Renders,
// mehrere Bilanz-Instanzen (Haushalt/Zusatzhaushalte) und mehrere Positionen
// derselben Firma lösen je Schlüssel GENAU EINEN Request aus. Fehler werden
// nicht gecacht. „neu laden" verwirft gezielt den Eintrag eines Vorgangs.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { holeVorgaenge, holeVorgang } from '@/moduleNativ/easybiz/datenquelle';
import {
  findeEasybizVorgang,
  kandidatAusVorgang,
  positionsSchluessel,
  suchbegriffFuerFirma,
  verknuepfungNoetig,
  zielIndexFuerVerknuepfung
} from './firmenbilanzLogik';

const standCache = new Map(); // caseId → Promise<{ stand, name, vorgangsnummer }>
const suchCache = new Map(); // suchbegriff (klein) → Promise<kandidat[]>

const text = (w) => String(w ?? '').trim();

const kurz = (k) => ({ stand: k.stand, name: k.name, vorgangsnummer: k.vorgangsnummer });

function ladeStand(caseId, neu = false) {
  if (neu) standCache.delete(caseId);
  if (!standCache.has(caseId)) {
    const p = holeVorgang(caseId).then((v) => kurz(kandidatAusVorgang(v)));
    p.catch(() => standCache.delete(caseId));
    standCache.set(caseId, p);
  }

  return standCache.get(caseId);
}

function sucheKandidaten(begriff) {
  const schluessel = begriff.toLowerCase();
  if (!suchCache.has(schluessel)) {
    const p = holeVorgaenge({ q: begriff, modul: 'biz', limit: 50 }).then((liste) => {
      const kandidaten = (Array.isArray(liste) ? liste : []).map(kandidatAusVorgang);
      // Die Fallliste enthält den gespeicherten Stand bereits — vorhalten,
      // dann braucht die frisch verknüpfte Position keinen zweiten Abruf.
      kandidaten.forEach((k) => {
        if (k.caseId && !standCache.has(k.caseId)) {
          standCache.set(k.caseId, Promise.resolve(kurz(k)));
        }
      });

      return kandidaten;
    });
    p.catch(() => suchCache.delete(schluessel));
    suchCache.set(schluessel, p);
  }

  return suchCache.get(schluessel);
}

/**
 * @param {Array} beteiligungen   proAnalyse.beteiligungen
 * @param {object} opt
 * @param {string} opt.pfad       Array-Pfad der Beteiligungen (für aendere)
 * @param {Function} opt.aendere  aendere(pfad, wert) der Fallseite
 * @param {boolean} [opt.schreiben=true]  false = nur anzeigen (Kundenakte)
 * @returns {{ fuerPosition: (b, i) => object, neuLaden: (caseId) => void,
 *             verknuepfen: (b, i, caseId) => void }}
 */
export function useFirmenwertStand(beteiligungen, { pfad, aendere, schreiben = true } = {}) {
  const liste = React.useMemo(
    () => (Array.isArray(beteiligungen) ? beteiligungen : []),
    [beteiligungen]
  );
  const [staende, setStaende] = React.useState({});
  const [suche, setSuche] = React.useState({});
  const listeRef = React.useRef(liste);
  listeRef.current = liste;
  const aktiv = React.useRef(true);
  React.useEffect(() => {
    aktiv.current = true;

    return () => {
      aktiv.current = false;
    };
  }, []);

  // aendere() der Fallseite ist nicht memoisiert (neue Funktion je Render) —
  // über eine Ref gelesen, sonst liefe der Such-Effekt bei jedem Render erneut
  // (setSuche → Render → neuer Callback → Effekt → setSuche …).
  const schreibRef = React.useRef({ aendere, pfad, schreiben });
  schreibRef.current = { aendere, pfad, schreiben };

  const schreibeFallId = React.useCallback((schluessel, firma, caseId) => {
    const { aendere: schreibe, pfad: basis, schreiben: darf } = schreibRef.current;
    if (!darf || typeof schreibe !== 'function' || !basis) return;
    const index = zielIndexFuerVerknuepfung(listeRef.current, schluessel, firma);
    if (index < 0) return;
    schreibe(`${basis}.${index}.easybizFallId`, caseId);
  }, []);

  // ── 1. Verknüpfung suchen ────────────────────────────────────────────────
  const offen = liste
    .map((b, i) => ({ b, schluessel: positionsSchluessel(b, i) }))
    .filter(({ b }) => verknuepfungNoetig(b));
  const offenSignatur = JSON.stringify(
    offen.map(({ b, schluessel }) => [schluessel, text(b.firma), text(b.hrNr)])
  );

  React.useEffect(() => {
    const auftraege = JSON.parse(offenSignatur);
    auftraege.forEach(([schluessel, firma, hrNr]) => {
      const position = { firma, hrNr };
      const begriff = suchbegriffFuerFirma(firma);
      if (!begriff) return;
      sucheKandidaten(begriff)
        .then((kandidaten) => {
          if (!aktiv.current) return;
          const e = findeEasybizVorgang(position, kandidaten);
          setSuche((s) => ({ ...s, [schluessel]: { ...e, firma } }));
          if (e.status === 'eindeutig') schreibeFallId(schluessel, firma, e.caseId);
        })
        .catch((fehler) => {
          if (!aktiv.current) return;
          setSuche((s) => ({
            ...s,
            [schluessel]: { status: 'fehler', fehler: fehler?.message || 'Fehler', firma }
          }));
        });
    });
  }, [offenSignatur, schreibeFallId]);

  // ── 2. Stände der verknüpften Vorgänge ───────────────────────────────────
  const starte = React.useCallback((caseId, neu = false) => {
    setStaende((s) => (s[caseId] && !neu ? s : { ...s, [caseId]: { laedt: true } }));
    ladeStand(caseId, neu)
      .then((d) => {
        if (aktiv.current) setStaende((s) => ({ ...s, [caseId]: { laedt: false, ...d } }));
      })
      .catch((fehler) => {
        if (aktiv.current) {
          setStaende((s) => ({
            ...s,
            [caseId]: { laedt: false, fehler: fehler?.message || 'Fehler', status: fehler?.status }
          }));
        }
      });
  }, []);

  const caseSignatur = [...new Set(liste.map((b) => text(b?.easybizFallId)).filter(Boolean))]
    .sort()
    .join('|');
  React.useEffect(() => {
    if (!caseSignatur) return;
    caseSignatur.split('|').forEach((id) => starte(id));
  }, [caseSignatur, starte]);

  const fuerPosition = (b, index) => {
    const caseId = text(b?.easybizFallId);
    if (caseId) {
      return { caseId, verknuepfung: { status: 'verknuepft' }, ...(staende[caseId] ?? { laedt: true }) };
    }
    if (!text(b?.firma)) return { caseId: '', verknuepfung: { status: 'ohneFirma' } };
    const e = suche[positionsSchluessel(b, index)];

    return {
      caseId: '',
      // Ergebnis gilt nur für die Firma, mit der gesucht wurde.
      verknuepfung: e && e.firma === text(b.firma) ? e : { status: 'sucht' }
    };
  };

  const verknuepfen = (b, index, caseId) =>
    schreibeFallId(positionsSchluessel(b, index), text(b?.firma), caseId);

  return { fuerPosition, neuLaden: (caseId) => starte(caseId, true), verknuepfen };
}

export default useFirmenwertStand;
