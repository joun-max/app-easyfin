// ─────────────────────────────────────────────────────────────────────────────
// useRentencheck — EIN Zustand für Karte (RentencheckPanel) und Fenster
// (RentencheckDialog): Dateien je Doktyp, Fallkontext, Prüfung, Ergebnis,
// Gutachten (Text + PDF). Nichts davon existiert doppelt in den Komponenten.
//
// Martin 01.10.2026: Dokumente direkt in der Akte hinterlegen (inkl. privater
// Renteninformationen), Rentengutachten als PDF im Briefbogen, Fenster wie
// beim Netto-Gutachten.
//
// Ablage des Ergebnisses: proAnalyse.pruefungen.rentencheck.<at> über die
// aendere-Prop (kompakt, ohne Dokumentinhalte); `gutachtenAm` wird gesetzt,
// sobald ein PDF erzeugt wurde.
//
// Akte-Funktionen (Ablage der Uploads, Akte-Leiste, PDF-Ablage) laufen nur mit
// `fallId` — fehlt sie, wird NICHTS aus `daten` geraten; `akteAktiv` ist dann
// false und die Komponenten blenden die Akte-Teile aus.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { liesPfad } from '../../feldWerkzeuge';
import { inAkteAblegen } from '../../druck/AkteDokumente';
import { ablageMeldung, gutachtenPdfLaden } from '../../druck/gutachtenPdf';
import { renteVereint } from '../einkommen-kalkulatoren/einkommenRechnen';
import { AT1_BASIS, AT2_BASIS, PR } from './votumPruefung';
import {
  RENTENCHECK_DISCLAIMER,
  RENTENCHECK_DOKTYPEN,
  RENTENCHECK_ERLAUBTE_TYPEN,
  RENTENCHECK_MAX_BYTES,
  RENTENCHECK_MAX_DOKUMENTE,
  baueGutachtenText,
  doktypFuerPreset,
  extraktionKurz
} from './rentencheck';

const doktyp = (key) => RENTENCHECK_DOKTYPEN.find((d) => d.key === key) ?? null;

/** Datei → { name, size, mime, base64 } oder Fehlertext. */
function dateiLesen(f) {
  return new Promise((aufloesen, ablehnen) => {
    const leser = new FileReader();
    leser.onload = (ev) => aufloesen(String(ev.target.result).split(',')[1] ?? '');
    leser.onerror = () => ablehnen(new Error('Datei konnte nicht gelesen werden.'));
    leser.readAsDataURL(f);
  });
}

/**
 * @param {{ daten:object, aendere:(pfad:string, wert:unknown)=>void, fallId?:string }} p
 */
export function useRentencheck({ daten, aendere, fallId }) {
  const [at, setAt] = useState('at1');
  // { <doktypKey>: [{ name, size, mime, base64, quelle:'upload'|'akte', ablage, ablageGrund }] }
  const [dateien, setDateien] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState('');
  const [hinweise, setHinweise] = useState([]);
  const [antwort, setAntwort] = useState(null);
  const [kopiert, setKopiert] = useState(false);
  const [pdfLaeuft, setPdfLaeuft] = useState(false);
  const [pdfFehler, setPdfFehler] = useState('');

  const akteAktiv = !!fallId;
  const atBasis = at === 'at2' ? AT2_BASIS : AT1_BASIS;
  const applicant = at === 'at2' ? 'secondApplicant' : 'firstApplicant';
  const speicherPfad = `${PR}.rentencheck.${at}`;

  // ── Fallkontext (nur Belegtes; nichts geraten) ───────────────────────────
  const kontext = useMemo(() => {
    const rente = renteVereint(daten, at);
    const kinder = liesPfad(daten, 'households.0.childCapture.children') ?? [];

    return {
      atLabel: at === 'at2' ? 'Antragsteller 2' : 'Antragsteller 1',
      geburtsdatum: String(liesPfad(daten, `${atBasis}.personData.dob`) ?? '').slice(0, 10) || null,
      rentenbeginn: String(rente.beginn ?? '').slice(0, 10) || null,
      renteGesetzlichMtl: rente.gesetzlich ?? null,
      kinderAnzahl: Array.isArray(kinder) ? kinder.length : 0
    };
  }, [daten, at, atBasis]);

  const person = useMemo(
    () => ({
      vorname: String(liesPfad(daten, `${atBasis}.personData.person.firstName`) ?? ''),
      nachname: String(liesPfad(daten, `${atBasis}.personData.person.lastName`) ?? '')
    }),
    [daten, atBasis]
  );
  const fallNummer = String(daten?.applicationNumber ?? '');

  const gespeichert = liesPfad(daten, speicherPfad) ?? null;
  const ergebnis = antwort?.ergebnis ?? null;
  const dateiListe = useMemo(
    () =>
      Object.entries(dateien).flatMap(([typ, liste]) =>
        (Array.isArray(liste) ? liste : []).map((d) => ({ ...d, typ }))
      ),
    [dateien]
  );
  const anzahlDateien = dateiListe.length;

  const hinweis = useCallback((text) => setHinweise((v) => [...v, text].slice(-8)), []);

  const wechselAt = useCallback((neu) => {
    if (!neu) return;
    setAt(neu);
    setDateien({});
    setAntwort(null);
    setFehler('');
    setHinweise([]);
    setPdfFehler('');
    setKopiert(false);
  }, []);

  /** Datei in den Zustand legen (eine Datei je Doktyp, außer `mehrere`). */
  const ablegenImZustand = useCallback((key, eintrag) => {
    setDateien((vorher) => {
      const dt = doktyp(key);
      const bisher = Array.isArray(vorher[key]) ? vorher[key] : [];

      return { ...vorher, [key]: dt?.mehrere ? [...bisher, eintrag] : [eintrag] };
    });
  }, []);

  const ablageStatusSetzen = useCallback((key, name, status, grund = '') => {
    setDateien((vorher) => ({
      ...vorher,
      [key]: (vorher[key] ?? []).map((d) =>
        d.name === name && d.quelle === 'upload' ? { ...d, ablage: status, ablageGrund: grund } : d
      )
    }));
  }, []);

  /**
   * Upload: prüfen, lesen, in den Zustand legen und parallel in die EasyDocs-
   * Akte ablegen (Preset je Doktyp). Ablagefehler sind nur ein Hinweis.
   * @param {string} key  Doktyp
   * @param {File|FileList|File[]} eingabe
   */
  const dateiLaden = useCallback(
    async (key, eingabe) => {
      setFehler('');
      const dt = doktyp(key);
      if (!dt) return;
      const liste = Array.from(eingabe instanceof File ? [eingabe] : (eingabe ?? [])).filter(
        Boolean
      );
      const auswahl = dt.mehrere ? liste : liste.slice(0, 1);
      // Eine Einzeldatei ersetzt ihren Vorgänger (zählt nicht doppelt); bei
      // `mehrere` zählt jede Datei des Stapels — Server prüft dasselbe Limit.
      let belegt = dt.mehrere ? anzahlDateien : anzahlDateien - (dateien[key]?.length ?? 0);
      for (const f of auswahl) {
        const mime = f.type === 'image/jpg' ? 'image/jpeg' : f.type;
        if (!RENTENCHECK_ERLAUBTE_TYPEN.includes(mime)) {
          setFehler(`${f.name}: nur PDF, JPG oder PNG erlaubt.`);
          continue;
        }
        if (f.size > RENTENCHECK_MAX_BYTES) {
          setFehler(`${f.name}: zu groß — maximal 8 MB je Dokument.`);
          continue;
        }
        if (belegt + 1 > RENTENCHECK_MAX_DOKUMENTE) {
          setFehler(`Maximal ${RENTENCHECK_MAX_DOKUMENTE} Dokumente je Prüfung.`);

          return;
        }
        belegt += 1;
        let base64 = '';
        try {
          base64 = await dateiLesen(f);
        } catch (e) {
          setFehler(e.message);
          continue;
        }
        ablegenImZustand(key, {
          name: f.name,
          size: f.size,
          mime,
          base64,
          quelle: 'upload',
          ablage: akteAktiv ? 'laeuft' : 'ohne',
          ablageGrund: ''
        });
        if (!akteAktiv) continue;
        // Ablage in der Akte — nie blockierend, Fehler nur als Hinweis.
        inAkteAblegen({
          fallId,
          presetId: dt.presetId,
          applicant,
          name: f.name,
          mediaType: mime,
          base64
        })
          .then((r) => {
            if (r?.ok) {
              ablageStatusSetzen(key, f.name, 'ok');
              hinweis(`${f.name} in der Akte abgelegt${r.fach ? ` (${r.fach})` : ''}.`);
            } else {
              ablageStatusSetzen(key, f.name, 'fehler', r?.grund ?? 'unbekannt');
              hinweis(`${f.name}: Ablage in der Akte nicht möglich — ${r?.grund ?? 'unbekannt'}.`);
            }
          })
          .catch((e) => {
            ablageStatusSetzen(key, f.name, 'fehler', e?.message ?? 'unbekannt');
            hinweis(`${f.name}: Ablage in der Akte nicht möglich — ${e?.message ?? 'unbekannt'}.`);
          });
      }
    },
    [
      akteAktiv,
      fallId,
      applicant,
      anzahlDateien,
      dateien,
      ablegenImZustand,
      ablageStatusSetzen,
      hinweis
    ]
  );

  /**
   * Übernahme aus der Akte-Leiste: Fach (presetId) → Doktyp; die Dateien
   * liegen bereits in der Akte, werden also nicht erneut abgelegt.
   * @param {Array<{name,mediaType,base64}>} akteDateien
   * @param {object} fach  { presetId, name, presetName }
   */
  const ausAkteUebernehmen = useCallback(
    (akteDateien, fach) => {
      const key = doktypFuerPreset(fach?.presetId);
      if (!key)
        throw new Error(
          `Fach „${fach?.presetName ?? fach?.presetId}" ist keinem Doktyp zugeordnet.`
        );
      setFehler('');
      let platz = RENTENCHECK_MAX_DOKUMENTE - anzahlDateien;
      for (const d of akteDateien ?? []) {
        if (platz <= 0) {
          setFehler(`Maximal ${RENTENCHECK_MAX_DOKUMENTE} Dokumente je Prüfung.`);
          break;
        }
        const mime = d.mediaType === 'image/jpg' ? 'image/jpeg' : String(d.mediaType ?? '');
        if (!RENTENCHECK_ERLAUBTE_TYPEN.includes(mime)) {
          hinweis(`${d.name}: Format ${mime || 'unbekannt'} nicht lesbar — übersprungen.`);
          continue;
        }
        ablegenImZustand(key, {
          name: d.name || fach?.name || 'Akte-Dokument',
          size: Math.round(String(d.base64 ?? '').length * 0.75),
          mime,
          base64: d.base64,
          quelle: 'akte',
          ablage: 'ok',
          ablageGrund: ''
        });
        platz -= 1;
      }
    },
    [anzahlDateien, ablegenImZustand, hinweis]
  );

  const entfernen = useCallback((key, index) => {
    setDateien((vorher) => {
      const liste = (vorher[key] ?? []).filter((_d, i) => i !== index);
      const neu = { ...vorher };
      if (liste.length) neu[key] = liste;
      else delete neu[key];

      return neu;
    });
  }, []);

  // ── Prüfung ──────────────────────────────────────────────────────────────
  const pruefen = useCallback(async () => {
    if (!anzahlDateien) return;
    setLaeuft(true);
    setFehler('');
    setAntwort(null);
    setKopiert(false);
    setPdfFehler('');
    try {
      const r = await fetch('/api/pro/pruefungen/rentencheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fallId: fallId ?? null,
          atSchluessel: at,
          kontext,
          dokumente: dateiListe.map((d) => ({
            name: d.name,
            typ: d.typ,
            mime: d.mime,
            base64: d.base64
          }))
        })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.fehler || j?.error || `HTTP ${r.status}`);
      setAntwort(j);

      // Ablage in der Akte — kompakt, ohne Dokumentinhalte.
      aendere(speicherPfad, {
        am: new Date().toISOString(),
        ampel: j.ergebnis?.ampel ?? null,
        befunde: j.ergebnis?.befunde ?? [],
        empfehlungen: j.ergebnis?.empfehlungen ?? [],
        gesamtversorgung: j.ergebnis?.gesamtversorgung ?? null,
        extraktionKurz: extraktionKurz(j.extraktion),
        dokumente: (j.dokumente ?? []).map((d) => d.name),
        gutachtenAm: null,
        hinweis: RENTENCHECK_DISCLAIMER
      });
    } catch (e) {
      setFehler(e?.message || 'Rentencheck fehlgeschlagen.');
    } finally {
      setLaeuft(false);
    }
  }, [anzahlDateien, fallId, at, kontext, dateiListe, aendere, speicherPfad]);

  // ── Gutachten: Text + PDF ────────────────────────────────────────────────
  const gutachtenText = useMemo(() => {
    if (!ergebnis) return '';

    return baueGutachtenText({
      ergebnis,
      extraktion: antwort?.extraktion,
      kontext,
      dokumente: antwort?.dokumente ?? []
    });
  }, [ergebnis, antwort, kontext]);

  const kopieren = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(gutachtenText);
      setKopiert(true);
    } catch {
      setFehler('Zwischenablage nicht verfügbar — Text bitte manuell markieren.');
    }
  }, [gutachtenText]);

  const gutachtenErstellen = useCallback(async () => {
    if (!ergebnis) return;
    setPdfLaeuft(true);
    setPdfFehler('');
    try {
      const r = await gutachtenPdfLaden(
        '/api/pro/gutachten/rente',
        {
          caseId: fallId ?? '',
          atSchluessel: at,
          ergebnis,
          extraktion: antwort?.extraktion ?? null,
          kontext,
          dokumente: (antwort?.dokumente ?? []).map((d) => ({ name: d.name, typ: d.typ })),
          fallNummer,
          person
        },
        'Rentengutachten.pdf'
      );
      toast(ablageMeldung(r));
      const bisher = liesPfad(daten, speicherPfad) ?? {};
      aendere(speicherPfad, { ...bisher, gutachtenAm: new Date().toISOString() });
    } catch (e) {
      setPdfFehler(e?.message || 'Das Gutachten konnte nicht erzeugt werden.');
    } finally {
      setPdfLaeuft(false);
    }
  }, [ergebnis, fallId, at, antwort, kontext, fallNummer, person, daten, aendere, speicherPfad]);

  return {
    at,
    wechselAt,
    applicant,
    akteAktiv,
    kontext,
    dateien,
    dateiListe,
    anzahlDateien,
    dateiLaden,
    ausAkteUebernehmen,
    entfernen,
    laeuft,
    fehler,
    hinweise,
    pruefen,
    antwort,
    ergebnis,
    gespeichert,
    gutachtenText,
    kopieren,
    kopiert,
    pdfLaeuft,
    pdfFehler,
    gutachtenErstellen
  };
}
