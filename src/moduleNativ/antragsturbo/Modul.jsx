// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo (Antragsbeschleuniger) — nativ in der EasyFin-Suite.
//
// Nachbau von easyhypo-cowork/pages/antragsbeschleuniger.jsx mit React + MUI —
// kein iframe, keine Inline-Skripte, kein CDN.
//
// Ablauf: Vorgang wählen → Antragsreife + Wissensabgleich lesen → offene Felder
// ableiten/beschaffen → Varianten planen (Dry-run) → Pflicht-Freigabe →
// EP2-Anlage (TEST_MODUS, gegated).
//
// ⚑ SICHERHEIT: Das TEST_MODUS-Gate der EP2-Anlage ist unverändert übernommen.
// Standard ist read-only; EP2-Schreibaktionen laufen nur über den gegateten
// Serverpfad (src/pages/api/antragsturbo/anlegen.js). Es gibt keinen
// Auto-Submit — jede Aktion braucht einen expliziten Klick.
//
// ⚑ Juristische Freigabe der Kundentexte steht aus (texte.js).
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/compat/router';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import AbleitungPanel from './AbleitungPanel';
import { AblaufLeiste } from './AblaufLeiste';
import { ArenaPanel } from './ArenaPanel';
import { caseLabel, eingabeStil, FlachKnopf, Knopf, Panel } from './Bausteine';
import DokumentPanel from './DokumentPanel';
import EntwurfDialog from './EntwurfDialog';
import { ReifePanel } from './ReifePanel';
import StrategiePanel from './StrategiePanel';
import VariantenTabelle from './VariantenTabelle';
import ZuletztListe from './ZuletztListe';
import { StatusFluss, WissensKarte, ZeitplanTabelle } from './Uebersicht';
import * as quelle from './datenquelle';
import { KI_MODELL, KI_MODELL_AUSWAHL } from './kiStrategieGenerator';
// Plattform-API (Europace-Angebotsermittlung) — der Turbo zieht die Angebote
// vor JEDEM Planungslauf frisch (Martin 06.09.2026).
import { regenerateOffers } from '@/services/api/private';
import { ExportImportPools } from '@/services/api/private/Intigrations';
import { C, FARBE, HINWEIS, MODUL_TITEL, MODUL_UNTERTITEL } from './texte';
import ModulKopf from '../gemeinsam/ModulKopf';

export default function AntragsturboModul() {
  const router = useRouter();

  const [caseId, setCaseId] = useState('');
  const [cases, setCases] = useState([]);
  const [caseQ, setCaseQ] = useState('');
  // Das Suchfeld ist seit 30.08.2026 KONTROLLIERT und entprellt (300 ms).
  // Vorher lief die Suche nur bei Enter — mit der jetzt sichtbaren Trefferliste
  // daneben wirkt das kaputt („ich tippe, nichts passiert"). Enter bleibt als
  // Sofort-Auslöser erhalten.
  const [caseQEingabe, setCaseQEingabe] = useState('');
  const sucheRef = useRef(null);
  // Schnellwechsler: blendet dieselbe Liste ein, während ein Vorgang gewählt
  // ist — Martins „ebenfalls ersichtlich", ohne die Panels dauerhaft zu
  // verschieben.
  const [wechslerOffen, setWechslerOffen] = useState(false);

  const [reife, setReife] = useState(null);
  const [matrix, setMatrix] = useState(null);
  const [strategien, setStrategien] = useState(null);
  const [wissen, setWissen] = useState(null);
  const [doku, setDoku] = useState(null);
  const [anforderungen, setAnforderungen] = useState(null);
  const [ableitung, setAbleitung] = useState(null);

  const [planInfo, setPlanInfo] = useState(null);
  const [flags, setFlags] = useState({}); // variantId → pruefFlags[] (nur aus dem letzten Plan-Lauf)
  // Varianten-Vorgänge: je Bankvariante ein eigener EasyBaufi-Pro-Vorgang
  // (Martin 30.08.2026). Schlüssel ist die varianteId.
  const [vorgaenge, setVorgaenge] = useState({});
  const [vorgangBusy, setVorgangBusy] = useState('');
  // KI-Auslese der Optimierungsstrategien (Kimi K3 über OpenRouter).
  // Bewusst NICHT persistiert: die Vorschläge sind Lesestoff für den Berater,
  // kein Datenbestand — was er übernehmen will, pflegt er als Regel ein.
  const [kiErgebnis, setKiErgebnis] = useState(null);
  const [kiBusy, setKiBusy] = useState(false);
  // Modellauswahl der KI-Auslese ('alle' = Mehrfach-Lauf, Martin 06.09.2026).
  const [kiModell, setKiModell] = useState(KI_MODELL);
  // Alle OpenRouter-Modelle mit Handlungsempfehlung (Martin 06.09.2026) — live aus
  // Arena + OpenRouter-Katalog (/api/schluessel/ki-empfehlung?modelle=1). Bis die
  // Liste da ist, gilt die feste Kurzliste KI_MODELL_AUSWAHL; ist für die Org
  // ein Modell gewählt (Einstellungen → API-Schlüssel), wird es vorausgewählt.
  const [kiModelleDyn, setKiModelleDyn] = useState(null);
  useEffect(() => {
    let ab = false;
    quelle
      .kiModellListeLaden('antragsturbo-ki-strategien')
      .then((d) => {
        if (ab || !Array.isArray(d?.modelle) || !d.modelle.length) return;
        const kurz = { empfohlen: ' · Empfehlung', unbewertet: ' · unbewertet' };
        setKiModelleDyn(
          d.modelle
            .filter((m) => m.stufe !== 'ungeeignet')
            .map((m) => ({
              id: m.modellId,
              label: `${m.modellId}${m.arenaRang ? ` — Arena #${m.arenaRang}` : ''}${kurz[m.stufe] ?? ''}`,
              empfehlung: m.empfehlung
            }))
        );
        if (d.gewaehlt) setKiModell(d.gewaehlt);
      })
      .catch(() => {
        // Ohne Liste bleibt die Kurzliste — kein Fehlerbanner.
      });

    return () => {
      ab = true;
    };
  }, []);
  // Automatische Varianten-Planung je Vorgang genau einmal je Sitzung
  // (Martin 06.09.2026: „die Varianten-Fälle sollten … automatisch erscheinen").
  const autoPlanRef = useRef({});
  // Strategie-Nutzung: strategieId → letztes Ereignis dieses Falls.
  const [strategieEreignisse, setStrategieEreignisse] = useState({});
  const [ereignisBusy, setEreignisBusy] = useState('');
  const [sel, setSel] = useState({});
  const [offen, setOffen] = useState({});
  const [ableitSel, setAbleitSel] = useState({});
  const [ableitWerte, setAbleitWerte] = useState({});

  const [loading, setLoading] = useState(false);
  const [planBusy, setPlanBusy] = useState(false);
  const [freigabeBusy, setFreigabeBusy] = useState(false);
  const [anlegenBusy, setAnlegenBusy] = useState(false);
  const [wissenBusy, setWissenBusy] = useState(false);
  // Arena-Check (Antragsarena): Läufe kommen aus der Claude-Sitzung des
  // Vermittlers (MCP-Connector) — das Modul liest sie nur (Martin 12.09.2026).
  const [arena, setArena] = useState(null);
  const [arenaBusy, setArenaBusy] = useState(false);
  const [arenaOffen, setArenaOffen] = useState('');

  const arenaLaden = useCallback(async () => {
    if (!caseId) {
      setArena(null);

      return;
    }
    setArenaBusy(true);
    try {
      const d = await quelle.arenaLaden(caseId);
      setArena(d?.data ?? null);
      // Bankvariante geöffnet? Dann auf den Hauptfall umschalten — nur der hat
      // Europace-Export, Angebote und Turbo-Akte (Martin 15.09.2026).
      const v = d?.data?.variante;
      if (v?.quellFallId && v.quellFallId !== caseId) {
        setMeldung({
          typ: 'ok',
          text: `Vorgang ${v.vorgangsnummer || caseId} ist die Bankvariante ${
            v.bankName ? `„${v.bankName}" ` : ''
          }— die Antragsarena arbeitet auf dem Hauptfall.`
        });
        setCaseId(v.quellFallId);
        if (router?.replace) {
          router.replace(
            { pathname: router.pathname, query: { ...router.query, caseId: v.quellFallId } },
            undefined,
            { shallow: true }
          );
        }
      }
    } catch {
      setArena(null);
    } finally {
      setArenaBusy(false);
    }
  }, [caseId]);

  useEffect(() => {
    arenaLaden();
  }, [arenaLaden]);
  const [dokuBusy, setDokuBusy] = useState('');
  /* Entwurfs-Dialog: Metadaten + Serverstand des Druck-HTML. */
  const [dialog, setDialog] = useState(null); // { entwurf, bedarf, html, laedt }
  const [ableitBusy, setAbleitBusy] = useState(false);
  const [analyseBusy, setAnalyseBusy] = useState('');
  const [meldung, setMeldung] = useState(null); // { typ: 'ok'|'fehler', text }

  const fehler = (text) => setMeldung({ typ: 'fehler', text });
  const ok = (text) => setMeldung({ typ: 'ok', text });

  /* ?caseId= aus der URL übernehmen (z. B. Absprung aus dem Dashboard). */
  const deeplinkGeladen = useRef(false);
  useEffect(() => {
    const q = router?.query?.caseId;
    if (!q || deeplinkGeladen.current) return;
    deeplinkGeladen.current = true;
    setCaseId(String(q));
  }, [router?.query?.caseId]);

  /* Vorgangsliste für die Auswahl. */
  useEffect(() => {
    let ab = false;
    quelle
      .faelleLaden({ q: caseQ })
      .then((d) => {
        if (!ab) setCases(d?.data ?? []);
      })
      .catch(() => {
        if (!ab) setCases([]);
      });

    return () => {
      ab = true;
    };
  }, [caseQ]);

  /* Laufenden Debounce beim Verlassen des Moduls abräumen. */
  useEffect(() => () => clearTimeout(sucheRef.current), []);

  /** Sucheingabe: Feld sofort, Abfrage entprellt. */
  function suchen(wert) {
    setCaseQEingabe(wert);
    clearTimeout(sucheRef.current);
    sucheRef.current = setTimeout(() => setCaseQ(wert), 300);
  }

  function waehleCase(id) {
    setCaseId(id);
    if (router?.replace) {
      router.replace(
        { pathname: router.pathname, query: id ? { ...router.query, caseId: id } : {} },
        undefined,
        { shallow: true }
      );
    }
  }

  const ladeDaten = useCallback(async () => {
    if (!caseId) {
      setReife(null);
      setMatrix(null);
      setStrategien(null);
      setWissen(null);
      setDoku(null);
      setAnforderungen(null);
      setAbleitung(null);

      return;
    }
    setLoading(true);
    try {
      const [rr, rs, rst, rw, rd, ra, rfa, rvv, rse] = await Promise.allSettled([
        quelle.reifeLaden(caseId),
        quelle.statusLaden(caseId),
        quelle.strategienLaden(caseId),
        quelle.wissenLaden(caseId),
        quelle.dokumenteLaden(caseId),
        quelle.anforderungenLaden(caseId),
        quelle.ableitungLaden(caseId),
        quelle.variantenVorgaengeLaden(caseId),
        quelle.strategieEreignisseLaden(caseId)
      ]);
      const wert = (e) => (e.status === 'fulfilled' ? e.value : null);

      setReife(wert(rr)?.data ?? null);
      setMatrix(wert(rs)?.data ?? null);
      setStrategien(wert(rst)?.data ?? null);
      setWissen(wert(rw)?.report ?? null);
      setDoku(wert(rd) ?? null);
      setAnforderungen(wert(ra) ?? null);

      // varianteId → Vorgang, damit die Tabelle je Zeile sofort weiß, ob es
      // den eigenen Pro-Vorgang schon gibt.
      setVorgaenge(
        Object.fromEntries((wert(rvv)?.vorgaenge ?? []).map((vg) => [String(vg.varianteId), vg]))
      );

      // Je Strategie zählt das JÜNGSTE Ereignis — die Route liefert absteigend
      // sortiert, der erste Treffer je id gewinnt. Ein 'verworfen' hebt eine
      // frühere Anwendung damit sichtbar auf, ohne sie zu löschen.
      const jeStrategie = {};
      for (const e of wert(rse)?.ereignisse ?? []) {
        if (!jeStrategie[e.strategieId]) jeStrategie[e.strategieId] = e;
      }
      setStrategieEreignisse(jeStrategie);

      const ab = wert(rfa);
      setAbleitung(ab);
      // Default-Auswahl: nur sicher übernehmbare Ableitungen.
      setAbleitSel(
        Object.fromEntries(
          (ab?.data?.ableitungen ?? []).filter((a) => a.uebernehmbar).map((a) => [a.feld, true])
        )
      );
      setAbleitWerte({});

      if (rr.status !== 'fulfilled' || rs.status !== 'fulfilled') {
        fehler(
          rr.status === 'rejected'
            ? rr.reason?.message || 'Daten konnten nicht vollständig geladen werden.'
            : 'Daten konnten nicht vollständig geladen werden.'
        );
      }
    } catch (e) {
      fehler(e?.message || 'Verbindung zum Server fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  /* Bei Vorgangswechsel: Session-Zustand zurücksetzen und neu laden. */
  useEffect(() => {
    setPlanInfo(null);
    setFlags({});
    setSel({});
    setOffen({});
    setMeldung(null);
    setKiErgebnis(null);
    ladeDaten();
  }, [ladeDaten]);

  /* Varianten-Fälle automatisch ermitteln (Martin 06.09.2026): sobald der
     Vorgang geladen, die Antragsreife erreicht und noch keine Variante geplant
     ist, läuft der Dry-run von selbst — aus dem gesamten Bibi-Wissen
     (Annahme-Regeln) und den aktuellen Konditionen (EP2-/easyfin-/Prohyp-
     Angebote), Ranking serverseitig. Genau einmal je Vorgang und Sitzung;
     der Knopf „Varianten planen" bleibt für die Neu-Planung. */
  useEffect(() => {
    if (!caseId || loading || planBusy) return;
    if (!reife?.schwelleErreicht) return;
    if ((matrix?.varianten?.length ?? 0) > 0) return;
    if (autoPlanRef.current[caseId]) return;
    autoPlanRef.current[caseId] = true;
    planen();
    // planen() ist eine Modul-Funktion; die Auslöser sind die geladenen Daten.
  }, [caseId, loading, reife, matrix]);

  /* ── Aktionen ───────────────────────────────────────────────────────── */

  async function neuPruefen() {
    if (!caseId) return;
    setWissenBusy(true);
    setMeldung(null);
    try {
      const d = await quelle.wissenNeuBerechnen(caseId);
      setWissen(d.report);
      ok('Wissensabgleich neu berechnet.');
    } catch (e) {
      fehler(e?.message || 'Wissensabgleich fehlgeschlagen.');
    } finally {
      setWissenBusy(false);
    }
  }

  async function uebernehmeAbleitungen() {
    const zeilen = (ableitung?.data?.ableitungen ?? []).filter((a) => ableitSel[a.feld]);
    const uebernahmen = zeilen
      .map((a) => {
        const roh = ableitWerte[a.feld];
        let wert = a.wert;
        if (roh !== undefined) {
          // Human-in-the-loop: geschrieben wird exakt, was angezeigt ist — ein
          // geleertes Eingabefeld heißt „kein Wert" (Zeile wird übersprungen).
          wert =
            roh === ''
              ? undefined
              : typeof a.wert === 'number' || a.zielFeld === 'gesetzlicheRente'
                ? Number(roh)
                : roh;
        }

        return {
          zielCollection: a.zielCollection,
          zielDocId: a.zielDocId,
          zielFeld: a.zielFeld,
          wert
        };
      })
      .filter(
        (u) =>
          u.wert !== undefined &&
          u.wert !== '' &&
          !(typeof u.wert === 'number' && !Number.isFinite(u.wert))
      );

    if (!uebernahmen.length) {
      fehler('Keine übernehmbaren Werte ausgewählt.');

      return;
    }
    setAbleitBusy(true);
    setMeldung(null);
    try {
      const d = await quelle.ableitungenUebernehmen(caseId, uebernahmen);
      await ladeDaten();
      ok(
        `${d.uebernommen} Feld(er) übernommen` +
          `${d.uebersprungen?.length ? ` · ${d.uebersprungen.length} übersprungen (${d.uebersprungen[0].grund})` : ''}.`
      );
    } catch (e) {
      fehler(e?.message || 'Übernahme fehlgeschlagen.');
    } finally {
      setAbleitBusy(false);
    }
  }

  async function analysiereRecheckDokument(docId) {
    setAnalyseBusy(docId);
    setMeldung(null);
    try {
      await quelle.dokumentAnalysieren(caseId, docId);
      await ladeDaten();
      ok('Dokument analysiert — Feld-Ableitung aktualisiert.');
    } catch (e) {
      fehler(e?.message || 'Analyse fehlgeschlagen.');
    } finally {
      setAnalyseBusy('');
    }
  }

  async function speichereRentenFormel({ bankId, typ, prozent, regelId }) {
    if (
      (typ === 'prozentVomBrutto' || typ === 'prozentVomNetto') &&
      !(Number(prozent) > 0 && Number(prozent) <= 100)
    ) {
      fehler('Prozentwert zwischen 0 und 100 angeben.');

      return;
    }
    setAbleitBusy(true);
    setMeldung(null);
    try {
      await quelle.rentenFormelSpeichern({ bankId, typ, prozent, regelId });
      await ladeDaten();
      ok('Bank-Rentenformel gespeichert — fließt ab sofort in die Ableitung ein.');
    } catch (e) {
      fehler(
        e?.status === 403
          ? 'Keine Berechtigung — Rentenformeln pflegt die Compliance-Verwaltung.'
          : e?.message || 'Speichern fehlgeschlagen.'
      );
    } finally {
      setAbleitBusy(false);
    }
  }

  /**
   * Bibi-Entwurf erzeugen. Geführt wird über den Schlüssel der CHECKLISTEN-Zeile
   * (`bedarf.key`) — Baubeschreibung und Modernisierungsbeschreibung teilen
   * denselben Generator und müssen trotzdem getrennt bleiben.
   *
   * Nach dem Erzeugen öffnet sich direkt die Vorschau: eine Freigabe ohne
   * Sichtprüfung soll gar nicht erst bequem sein.
   */
  async function generiereDok(bedarf, optionen = {}) {
    setDokuBusy(bedarf.key);
    setMeldung(null);
    try {
      const d = await quelle.bibiEntwurfErstellen(caseId, {
        dokumentSoll: bedarf.key,
        generatorKey: bedarf.generatorKey,
        kiProsa: optionen.kiProsa === true
      });
      await ladeDaten();
      const teile = [`Entwurf „${d.dokument?.name}" in der Akte abgelegt`];
      if (d.rueckfragen?.length) teile.push(`${d.rueckfragen.length} offene Rückfrage(n)`);
      if (d.dokument?.ablage === 'mongo') teile.push('ohne Dateispeicher (nur Datenbank)');
      ok(`${teile.join(' · ')}. Freigabe/Gegenzeichnung erforderlich.`);
      if (d.dokument?._id) {
        await oeffneEntwurf({ ...d.dokument, rueckfragen: d.rueckfragen ?? [] }, bedarf);
      }
    } catch (e) {
      fehler(e?.message || 'Generierung fehlgeschlagen.');
    } finally {
      setDokuBusy('');
    }
  }

  /** Entwurf im Dialog öffnen (lädt das Druck-HTML vom Server nach). */
  async function oeffneEntwurf(entwurf, bedarf) {
    setDialog({ entwurf, bedarf, html: '', laedt: true });
    try {
      const d = await quelle.entwurfLaden(caseId, entwurf._id);
      setDialog({
        entwurf: { ...entwurf, ...(d.dokument ?? {}) },
        bedarf,
        html: d.html ?? '',
        laedt: false
      });
      if (!d.html && d.url) {
        setMeldung({ typ: 'fehler', text: d.hinweis || 'Entwurf nur als Datei verfügbar.' });
      }
    } catch (e) {
      setDialog(null);
      fehler(e?.message || 'Entwurf konnte nicht geladen werden.');
    }
  }

  /** Nachbearbeiteten Entwurfstext speichern (nur vor Freigabe/Ablehnung). */
  async function speichereEntwurfText(inhaltHtml) {
    if (!dialog?.entwurf?._id) return;
    setDokuBusy(String(dialog.entwurf._id));
    setMeldung(null);
    try {
      await quelle.entwurfTextSpeichern(caseId, dialog.entwurf._id, inhaltHtml);
      await oeffneEntwurf(dialog.entwurf, dialog.bedarf);
      await ladeDaten();
      ok('Entwurf gespeichert — ENTWURF-Vermerk bleibt bis zur Freigabe im Dokument.');
    } catch (e) {
      fehler(e?.message || 'Speichern fehlgeschlagen.');
    } finally {
      setDokuBusy('');
    }
  }

  /** Statuswechsel aus dem Dialog (Zur Freigabe / Freigeben / Ablehnen). */
  async function setzeEntwurfStatus(aktion, extra = {}) {
    if (!dialog?.entwurf?._id) return;
    setDokuBusy(String(dialog.entwurf._id));
    setMeldung(null);
    try {
      const d = await quelle.entwurfStatusSetzen(caseId, dialog.entwurf._id, aktion, extra);
      await ladeDaten();
      if (aktion === 'freigegeben' || aktion === 'abgelehnt') {
        setDialog(null);
        ok(
          aktion === 'freigegeben'
            ? 'Entwurf freigegeben — zählt jetzt als Nachweis.'
            : 'Entwurf abgelehnt — er zählt nicht als Nachweis und ist gesperrt.'
        );
      } else {
        setDialog((alt) =>
          alt
            ? { ...alt, entwurf: { ...alt.entwurf, freigabeStatus: d.dokument?.freigabeStatus } }
            : alt
        );
        ok('Entwurf zur Freigabe vorgelegt.');
      }
    } catch (e) {
      fehler(e?.message || 'Statuswechsel fehlgeschlagen.');
    } finally {
      setDokuBusy('');
    }
  }

  async function gebeDokFrei(entwurf, bedarf) {
    let gegenzeichnungDurch;
    if (entwurf.freigabeStatus !== 'freigegeben' && bedarf?.gegenzeichnungRolle) {
      gegenzeichnungDurch =
        window.prompt(
          `Gegenzeichnung (${bedarf.gegenzeichnungRolle}) — Name der prüfenden Person:`
        ) || '';
      if (!gegenzeichnungDurch.trim()) return;
    }
    setDokuBusy(String(entwurf._id));
    setMeldung(null);
    try {
      await quelle.entwurfFreigeben(caseId, entwurf._id, gegenzeichnungDurch);
      await ladeDaten();
      ok('Entwurf freigegeben — zählt jetzt als Nachweis.');
    } catch (e) {
      fehler(e?.message || 'Freigabe fehlgeschlagen.');
    } finally {
      setDokuBusy('');
    }
  }

  async function legeAnforderungAn(bedarf, rolle, name, email) {
    setDokuBusy(bedarf.key);
    setMeldung(null);
    try {
      const db = await quelle.anforderungAktion(caseId, {
        aktion: 'beteiligter-anlegen',
        rolle,
        name,
        email
      });
      await quelle.anforderungAktion(caseId, {
        aktion: 'anlegen',
        dokumentSoll: bedarf.key,
        label: bedarf.label,
        beteiligterId: db.beteiligter?._id
      });
      await ladeDaten();
      ok(`Anforderung „${bedarf.label}" angelegt — jetzt per „Senden" verschicken.`);
    } catch (e) {
      fehler(e?.message || 'Anforderung konnte nicht angelegt werden.');
    } finally {
      setDokuBusy('');
    }
  }

  async function sendeAnforderung(anforderungId, aktion) {
    setDokuBusy(anforderungId);
    setMeldung(null);
    try {
      const d = await quelle.anforderungAktion(caseId, { aktion, anforderungId });
      await ladeDaten();
      // Ehrlich: der tatsächliche Versand läuft (noch) in easyhypo.
      setMeldung({
        typ: d.versendet === false ? 'fehler' : 'ok',
        text:
          d.hinweis ||
          (aktion === 'erinnern'
            ? 'Erinnerung versendet.'
            : 'Anforderung mit Upload-Link versendet.')
      });
    } catch (e) {
      fehler(e?.message || 'Versand fehlgeschlagen.');
    } finally {
      setDokuBusy('');
    }
  }

  async function erzeugeUebergabe(varianteId) {
    setDokuBusy(varianteId);
    setMeldung(null);
    try {
      const d = await quelle.uebergabeErzeugen(caseId, varianteId);
      await ladeDaten();
      ok(d.hinweis || 'Kurz-Übergabetext erstellt (Copy-Button im Diff).');
    } catch (e) {
      fehler(e?.message || 'Übergabe-Erstellung fehlgeschlagen.');
    } finally {
      setDokuBusy('');
    }
  }

  /**
   * Strategie-Nutzung festhalten (Martin 30.08.2026).
   *
   * Der Klick, ohne den später niemand sagen kann, welche der 79 Strategien
   * überhaupt genutzt wird. Bei „passt nicht" wird nach dem Grund gefragt — das
   * ist das eigentliche Lernsignal: warum war ein rechnerischer Treffer
   * fachlich keiner. Abbruch der Rückfrage bricht die Erfassung ab.
   */
  async function erfasseStrategieEreignis(strategie, aktion) {
    if (!caseId || !strategie?.id) return;
    let grund = '';
    if (aktion === 'abgelehnt') {
      const eingabe = window.prompt(HINWEIS.ereignisGrundFrage);
      if (eingabe === null) return; // Abbruch = nichts erfassen
      grund = eingabe.trim();
    }
    setEreignisBusy(strategie.id);
    setMeldung(null);
    try {
      const d = await quelle.strategieEreignisSchreiben(caseId, strategie.id, aktion, { grund });
      setStrategieEreignisse((alt) => ({
        ...alt,
        [strategie.id]: {
          strategieId: strategie.id,
          aktion,
          grund,
          katalogVersion: d?.ereignis?.katalogVersion ?? ''
        }
      }));
      ok(
        aktion === 'angewandt'
          ? `„${strategie.name}" als angewandt vermerkt.`
          : aktion === 'abgelehnt'
            ? `„${strategie.name}" als unpassend vermerkt.`
            : `Vermerk zu „${strategie.name}" zurückgenommen.`
      );
    } catch (e) {
      fehler(e?.message || 'Vermerk konnte nicht gespeichert werden.');
    } finally {
      setEreignisBusy('');
    }
  }

  /**
   * KI-Auslese: Kimi K3 liest die Annahmebedingungen der eigenen Datenbank und
   * schlägt zusätzliche Optimierungsstrategien vor (Martin 30.08.2026).
   * Die Antwort wird serverseitig hart geprüft — nicht faktentreue oder nicht
   * belegte Vorschläge kommen hier gar nicht erst an.
   */
  async function erkenneKiStrategien() {
    if (!caseId) return;
    setKiBusy(true);
    setMeldung(null);
    try {
      const d = await quelle.kiStrategienErkennen(caseId, undefined, [kiModell || KI_MODELL]);
      setKiErgebnis(d);
      const anz = d.vorschlaege?.length ?? 0;
      const weg = d.verworfen?.length ?? 0;
      const modelle =
        (d.laeufe?.length ?? 0) > 1 ? ` · ${d.laeufe.length} Modelle zusammengeführt` : '';
      ok(
        anz
          ? `${anz} KI-Vorschlag/Vorschläge aus ${d.regelBasis} Annahmebedingung(en)` +
              `${weg ? ` · ${weg} verworfen (Compliance/Beleg)` : ''}${modelle}.`
          : d.hinweis || 'Kein zusätzlicher KI-Vorschlag gefunden.'
      );
    } catch (e) {
      setKiErgebnis(null);
      fehler(e?.status === 503 ? e.message : e?.message || 'KI-Auslese fehlgeschlagen.');
    } finally {
      setKiBusy(false);
    }
  }

  /**
   * Eigene EasyBaufi-Pro-Vorgänge für Bankvarianten anlegen.
   *
   * Martin 30.08.2026: „hier müssen jeweils eigene easybaufi pro vorgänge
   * erzeugt werden, in einer liste, diese sollen aber nicht im easybaufi
   * hauptmodul angezeigt werden". Die Route ist idempotent — ein zweiter Klick
   * legt nichts doppelt an, sondern meldet den bestehenden Vorgang zurück.
   *
   * @param {string[]} varianteIds leer = alle aktuell ausgewählten Varianten
   */
  async function legeVariantenVorgaengeAn(varianteIds) {
    const ids = varianteIds?.length ? varianteIds : Object.keys(sel).filter((k) => sel[k]);
    if (!ids.length) {
      fehler('Keine Variante ausgewählt.');

      return;
    }
    setVorgangBusy(ids.length === 1 ? ids[0] : 'sammel');
    setMeldung(null);
    try {
      const d = await quelle.variantenVorgaengeAnlegen(caseId, ids);
      await ladeDaten();
      const teile = [`${d.angelegt ?? 0} Pro-Vorgang/-Vorgänge angelegt`];
      if (d.uebersprungen?.length) teile.push(`${d.uebersprungen.length} bereits vorhanden`);
      ok(`${teile.join(' · ')}. ${d.hinweis ?? ''}`.trim());
    } catch (e) {
      fehler(e?.message || 'Varianten-Vorgänge konnten nicht angelegt werden.');
    } finally {
      setVorgangBusy('');
    }
  }

  /** Automatisierungsvorschau des Varianten-Vorgangs öffnen. */
  function oeffneVariantenVorgang(vorgangId) {
    // Seit 06.09.2026 sind Varianten echte Plattform-Fälle: die volle Pro-Akte
    // öffnet sich direkt; die Read-only-Vorschau bleibt unter /pro/antragsturbo/variante/[id].
    router?.push?.(`/easybaufi/${vorgangId}?ansicht=pro&chat=1`);
  }

  /**
   * Europace-Angebote des Falls frisch ermitteln (Plattform-API
   * /loan-applications/:id/offers/regenerate über alle Pools des Falls).
   * Martin 06.09.2026: „hast du dir die Angebote über die Angebote-API Europace2
   * dazu gezogen? Das muss immer gemacht werden bei jedem Durchlauf." Die
   * Plattform speichert das Ergebnis in `europace_offers`; der Planer liest es
   * von dort. Scheitert der Abruf, plant der Server auf dem letzten Stand — und
   * gibt 409, wenn es keinen gibt.
   */
  async function angeboteFrischZiehen() {
    try {
      const pools = await ExportImportPools(caseId);
      const poolIds = (pools?.data?.pools ?? []).map((p) => p?._id).filter(Boolean);
      if (!poolIds.length) return { ok: false, grund: 'Kein Europace-Pool am Fall hinterlegt.' };
      const erg = await regenerateOffers(caseId, { pools: poolIds });
      if (erg?.success) {
        // Anbieternamen aus der Antwort einsammeln (Europace-Struktur variiert:
        // produktAnbieter.name, anbieter, bankName) — das Backend speichert die
        // frische Ermittlung nicht, die Planung bekommt die Namen deshalb mit.
        const anbieter = new Set();
        const sammle = (k, tiefe) => {
          if (!k || typeof k !== 'object' || tiefe > 8) return;
          if (Array.isArray(k)) return k.forEach((x) => sammle(x, tiefe + 1));
          const name =
            k.produktAnbieter?.name ?? k.anbieter ?? k.bankName ?? k.darlehensgeber?.name;
          if (typeof name === 'string' && name.trim()) anbieter.add(name.trim());
          Object.values(k).forEach((x) => sammle(x, tiefe + 1));
        };
        sammle(erg.data, 0);

        return { ok: true, anzahl: (erg.data?.offers ?? []).length, anbieter: [...anbieter] };
      }

      return {
        ok: false,
        grund: erg?.data?.error?.message || 'Angebotsermittlung fehlgeschlagen.'
      };
    } catch (e) {
      return { ok: false, grund: e?.message || 'Angebotsermittlung nicht erreichbar.' };
    }
  }

  async function planen() {
    setPlanBusy(true);
    setMeldung(null);
    const angebote = await angeboteFrischZiehen();
    try {
      const d = await quelle.variantenPlanen(caseId, {
        angebotsAnbieter: angebote.anbieter ?? []
      });
      const f = {};
      for (const v of d.varianten ?? []) f[String(v._id)] = v.pruefFlags ?? [];
      await ladeDaten();
      setFlags(f);
      setPlanInfo(d);
      setSel({});
      setOffen({});
      const angeboteText = angebote.ok
        ? ` Angebote frisch ermittelt: ${angebote.anzahl}.`
        : ` Angebote NICHT frisch ermittelt (${angebote.grund}) — geplant auf dem letzten gespeicherten Stand.`;
      ok(
        (d.anzahl
          ? `${d.anzahl} Variante(n) als „geplant" gespeichert (Dry-run, Lauf ${d.laufId}).`
          : d.hinweis || 'Keine Varianten erzeugt.') + angeboteText
      );
    } catch (e) {
      // 409 = Server-Gate „Antragsreife nicht erreicht" liefert die Fehlliste mit.
      if (e?.status === 409 && e?.daten?.reife) setReife(e.daten.reife);
      if (e?.status === 409 && e?.daten?.ohneAngebote) {
        // Gate „keine Europace-Angebote": der Server hat Altvarianten aus
        // früheren Läufen entfernt — Tabelle nachladen, Hinweis mit Grund.
        await ladeDaten();
        fehler(
          `${e.message}${
            e.daten.bereinigt
              ? ` ${e.daten.bereinigt} veraltete Variante(n) aus früheren Läufen wurden entfernt.`
              : ''
          }${angebote.ok ? '' : ` (Frischabruf: ${angebote.grund})`}`
        );
      } else {
        fehler(e?.message || 'Varianten-Planung fehlgeschlagen.');
      }
    } finally {
      setPlanBusy(false);
    }
  }

  async function freigeben() {
    const ids = Object.keys(sel).filter((k) => sel[k]);
    if (!ids.length) return;
    setFreigabeBusy(true);
    setMeldung(null);
    try {
      const d = await quelle.variantenFreigeben(caseId, ids);
      await ladeDaten();
      setSel({});
      const blockiert = d.blockiert?.length
        ? ` ${d.blockiert.length} rote/K.O.-Variante(n) blockiert (Übersteuerung nur mit Begründung).`
        : '';
      setMeldung({
        typ: d.blockiert?.length ? 'fehler' : 'ok',
        text:
          `${d.freigegeben ?? 0} Variante(n) freigegeben.${blockiert} ` +
          'EP2-Anlage erfolgt erst über „In EP2 anlegen" (TEST_MODUS).'
      });
    } catch (e) {
      fehler(e?.message || 'Freigabe fehlgeschlagen.');
    } finally {
      setFreigabeBusy(false);
    }
  }

  async function anlegen() {
    setAnlegenBusy(true);
    setMeldung(null);
    try {
      const d = await quelle.inEp2Anlegen(caseId);
      await ladeDaten();
      const teile = [`${d.angelegt ?? 0} in EP2 (TEST_MODUS) angelegt`];
      if (d.uebersprungen?.length) teile.push(`${d.uebersprungen.length} übersprungen`);
      if (d.fehlerhaft?.length) teile.push(`${d.fehlerhaft.length} Fehler`);
      if (d.verbleibend) teile.push(`${d.verbleibend} verbleibend`);
      setMeldung({
        typ: d.angelegt ? 'ok' : 'fehler',
        text: `${teile.join(' · ')}. ${d.hinweis ?? 'Scharfes Absenden an Banken bleibt manuell/gegated.'}`
      });
    } catch (e) {
      fehler(e?.message || 'EP2-Anlage fehlgeschlagen.');
    } finally {
      setAnlegenBusy(false);
    }
  }

  /* ── Ableitungen fürs Rendern ───────────────────────────────────────── */
  const varianten = matrix?.varianten ?? [];
  const gewaehlt = Object.keys(sel).filter((k) => sel[k]);
  const freigegebenAnzahl = matrix?.zaehler?.freigegeben ?? 0;
  // Planen erst nach Antragsreife UND Bibi-Grundcheck (Martin 12.09.2026:
  // Logik zwischen Schritt 3 und 4). Solange die Arena-Daten laden, kein Gate.
  const grundcheckFehlt = Boolean(arena) && !arena?.fallchat?.grund?.abgeschlossenAm;
  const planGesperrt = planBusy || (reife && !reife.schwelleErreicht) || grundcheckFehlt;

  return (
    <Box sx={{ background: C.g50, padding: '22px', boxSizing: 'border-box', minHeight: '100%' }}>
      <ModulKopf
        modul="antragsturbo"
        icon="tabler:rocket"
        titel={MODUL_TITEL}
        untertitel={MODUL_UNTERTITEL}
        aktionen={
          /* Einstieg in den Strategie-Katalog — fallunabhängig (Martin
             30.08.2026: „direkt im Antragsturoheader"). Ist ein Vorgang
             gewählt, wandert er als ?caseId= mit: dann zeigt der Katalog
             zusätzlich die Match-Spalte und das Bibi-Hinweisfeld ist
             bedienbar. */
          /* MUI-Button, KEIN FlachKnopf: der Glasträger des Bands stylt
             ausschließlich `.MuiButton-root`/`.MuiIconButton-root`
             (ModulKopf.jsx). Ein Box-Button läuft an diesen Regeln vorbei und
             liegt ungestylt auf dem Motiv — genau der Befund „schlecht lesbar
             button oben rechts" vom 30.08.2026. */
          <Button
            size="small"
            startIcon={<Icon icon="tabler:bulb" width={16} />}
            title={HINWEIS.katalogKnopf}
            onClick={() =>
              router?.push?.(
                caseId
                  ? `/pro/antragsturbo/strategien?caseId=${caseId}`
                  : '/pro/antragsturbo/strategien'
              )
            }>
            Strategie-Katalog
          </Button>
        }
      />

      {/* Warnbanner (TEST_MODUS-Gate) seit 12.09.2026 auf Martins Wunsch nicht
          mehr im Modulkopf. Der Wortlaut bleibt in texte.js (WARNBANNER), das
          Gate selbst ist unverändert serverseitig aktiv. */}

      {/* Vorgangs-Auswahl */}
      <Box sx={{ display: 'flex', gap: 1.25, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box
          component="input"
          placeholder="Vorgang suchen: Name, Nummer, Adresse…"
          value={caseQEingabe}
          onChange={(e) => suchen(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              clearTimeout(sucheRef.current);
              setCaseQ(e.currentTarget.value);
            }
          }}
          sx={{ ...eingabeStil, width: 280 }}
        />
        <Box
          component="select"
          value={caseId}
          onChange={(e) => waehleCase(e.target.value)}
          sx={{ ...eingabeStil, maxWidth: 420 }}>
          <option value="">Vorgang wählen…</option>
          {caseId && !cases.some((c) => String(c._id) === caseId) ? (
            <option value={caseId}>{`Aktueller Vorgang (${caseId})`}</option>
          ) : null}
          {cases.map((c) => (
            <option key={c._id} value={c._id}>
              {`#${c.vorgangsnummer} · ${caseLabel(c)}`}
            </option>
          ))}
        </Box>
        {caseId ? (
          <Box
            component="a"
            onClick={() => router?.push?.(`/easybaufi/${caseId}`)}
            sx={{ color: '#1976D2', cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
            Vorgang öffnen →
          </Box>
        ) : null}
        {caseId ? (
          <FlachKnopf onClick={() => setWechslerOffen((o) => !o)} title={HINWEIS.listeWechseln}>
            {wechslerOffen ? 'Liste schließen ▲' : 'Zuletzt bearbeitete ▾'}
          </FlachKnopf>
        ) : null}
        <Box sx={{ flex: 1 }} />
        {/* ZWEITER Einstieg in den Strategie-Katalog. Der Knopf im Band wurde
            zweimal übersehen (Martin 30.08.2026: „strategiekatalog knopf finde
            ich nicht") — auf dem Motiv konkurriert er mit Wortmarke und Biber.
            Hier in der Arbeitszeile steht er dort, wo ohnehin hingesehen wird,
            und ist auch ohne gewählten Vorgang erreichbar. */}
        <Box
          component="a"
          onClick={() =>
            router?.push?.(
              caseId
                ? `/pro/antragsturbo/strategien?caseId=${caseId}`
                : '/pro/antragsturbo/strategien'
            )
          }
          title={HINWEIS.katalogKnopf}
          sx={{
            color: '#6D28D9',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: 14,
            whiteSpace: 'nowrap'
          }}>
          💡 Strategie-Katalog →
        </Box>
      </Box>

      {/* Meldungsband */}
      {meldung ? (
        <Box
          sx={{
            background: meldung.typ === 'ok' ? '#E8F5E9' : '#FFEBEE',
            border: `1px solid ${meldung.typ === 'ok' ? '#A5D6A7' : '#EF9A9A'}`,
            borderRadius: '8px',
            padding: '9px 14px',
            mb: 1.75,
            fontSize: 14,
            color: meldung.typ === 'ok' ? '#1B5E20' : '#B71C1C'
          }}>
          {meldung.text}
        </Box>
      ) : null}

      {/* Ablauf-Führung: Schritt für Schritt durch die Antragsoptimierung
          (Martin 12.09.2026). Liest nur Zustände, löst nichts aus. */}
      {caseId ? (
        <AblaufLeiste
          zustand={{
            caseId,
            reife,
            fallchat: arena?.fallchat ?? null,
            varianten: matrix?.varianten ?? [],
            zaehler: matrix?.zaehler ?? {},
            strategienAngewandt: Object.values(strategieEreignisse ?? {}).filter(
              (e) => e?.aktion === 'angewandt'
            ).length,
            arenaLaeufe: arena?.laeufe ?? []
          }}
        />
      ) : null}

      {/* Schnellwechsler bei gewähltem Vorgang — dieselbe Liste, eingeklappt,
          damit sie die Panels nicht dauerhaft nach unten schiebt. */}
      {caseId && wechslerOffen ? (
        <ZuletztListe
          faelle={cases}
          aktuelleId={caseId}
          suche={caseQ}
          max={caseQ ? 12 : 8}
          onWaehlen={(id) => {
            // NIE setCaseId — sonst fehlt der shallow URL-Sync aus waehleCase.
            waehleCase(id);
            setWechslerOffen(false);
          }}
          onSchliessen={() => setWechslerOffen(false)}
          sx={{ mb: 2.25 }}
        />
      ) : null}

      {!caseId ? (
        <ZuletztListe
          faelle={cases}
          suche={caseQ}
          max={caseQ ? 12 : 8}
          untertitel={caseQ ? '' : HINWEIS.keinVorgang}
          onWaehlen={(id) => waehleCase(id)}
        />
      ) : loading && !reife && !matrix ? (
        <Box sx={{ color: C.g500, padding: '30px' }}>Lädt…</Box>
      ) : (
        <>
          {/* 1. Antragsreife — direkt als Erstes (Martin 12.09.2026) */}
          <Box sx={{ mb: 2.25 }}>
            <ReifePanel reife={reife} />
          </Box>

          {/* 2. Wissensabgleich als Scorecard */}
          <Box sx={{ mb: 2.25 }}>
            <WissensKarte wissen={wissen} busy={wissenBusy} onNeuPruefen={neuPruefen} />
          </Box>

          {/* 3. Zeitplan als Tabelle */}
          <Box sx={{ mb: 2.25 }}>
            <ZeitplanTabelle zeitplan={wissen?.turboZeitplan} />
          </Box>

          {/* 4. Status-Fluss der Varianten */}
          <Box sx={{ mb: 2.25 }}>
            <StatusFluss matrix={matrix} />
          </Box>

          {/* Panel-Reihe C — Arena-Check (Antragsarena) */}
          <Box sx={{ mb: 2.25 }}>
            <ArenaPanel
              arena={arena}
              busy={arenaBusy}
              caseId={caseId}
              offen={arenaOffen}
              setOffen={setArenaOffen}
              onNeuLaden={arenaLaden}
            />
          </Box>

          {/* Dokumenten-Recheck & Feld-Ableitung */}
          {ableitung?.data &&
          (ableitung.data.ableitungen.length > 0 || ableitung.data.rechecks.length > 0) ? (
            <AbleitungPanel
              erg={ableitung.data}
              banken={ableitung.banken ?? []}
              formeln={ableitung.formeln ?? []}
              sel={ableitSel}
              setSel={setAbleitSel}
              werte={ableitWerte}
              setWerte={setAbleitWerte}
              busy={ableitBusy}
              analyseBusy={analyseBusy}
              onUebernehmen={uebernehmeAbleitungen}
              onAnalysieren={analysiereRecheckDokument}
              onFormelSpeichern={speichereRentenFormel}
            />
          ) : null}

          {/* Dokumentbeschaffung */}
          <DokumentPanel
            doku={doku}
            anforderungen={anforderungen}
            busy={dokuBusy}
            onGenerieren={generiereDok}
            onOeffnen={oeffneEntwurf}
            onFreigeben={gebeDokFrei}
            onAnfordern={legeAnforderungAn}
            onSenden={sendeAnforderung}
          />

          {/* Entwurfs-Vorschau/Freigabe — Sichtprüfung vor jeder Freigabe. */}
          <EntwurfDialog
            offen={Boolean(dialog)}
            entwurf={dialog?.entwurf}
            bedarf={dialog?.bedarf}
            html={dialog?.html}
            laedt={dialog?.laedt === true}
            busy={Boolean(dialog?.entwurf) && dokuBusy === String(dialog.entwurf._id)}
            onSchliessen={() => setDialog(null)}
            onSpeichern={speichereEntwurfText}
            onStatus={setzeEntwurfStatus}
          />

          {/* Optimierungs-Strategien */}
          <StrategiePanel
            strategien={strategien}
            caseId={caseId}
            ereignisse={strategieEreignisse}
            ereignisBusy={ereignisBusy}
            onEreignis={erfasseStrategieEreignis}
            kiErgebnis={kiErgebnis}
            kiBusy={kiBusy}
            onKiAuslese={erkenneKiStrategien}
            kiModelle={kiModelleDyn ?? KI_MODELL_AUSWAHL}
            kiModell={kiModell}
            onKiModell={setKiModell}
          />

          {/* Aktionsleiste */}
          <Box sx={{ display: 'flex', gap: 1.25, mb: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
            <Knopf
              farbe="#2196F3"
              disabled={planGesperrt}
              onClick={planen}
              title={
                reife && !reife.schwelleErreicht
                  ? HINWEIS.planGesperrt
                  : grundcheckFehlt
                    ? 'Erst den Bibi-Grundcheck in der Pro-Akte abschließen (Schritt 3).'
                    : undefined
              }>
              {planBusy ? 'Plane…' : 'Varianten planen (Dry-run)'}
            </Knopf>
            <Knopf
              farbe="#2E7D32"
              disabled={freigabeBusy || gewaehlt.length === 0}
              onClick={freigeben}>
              {freigabeBusy ? 'Gebe frei…' : `Ausgewählte freigeben (${gewaehlt.length})`}
            </Knopf>
            <Knopf
              farbe="#1565C0"
              disabled={anlegenBusy || freigegebenAnzahl === 0}
              onClick={anlegen}
              title={HINWEIS.anlegenTitel}>
              {anlegenBusy ? 'Lege an…' : `In EP2 anlegen (TEST · 10er) (${freigegebenAnzahl})`}
            </Knopf>
            {/* Martin 30.08.2026: der Workflow-Einstieg sitzt jetzt JE ZEILE in
                der Varianten-Tabelle (eigener Pro-Vorgang je Bank). Hier steht
                nur noch die Sammelaktion für die ausgewählten Varianten. */}
            <Knopf
              farbe="#6D28D9"
              disabled={vorgangBusy !== '' || gewaehlt.length === 0}
              onClick={() => legeVariantenVorgaengeAn(gewaehlt)}
              title={HINWEIS.vorgaengeAnlegenSammel}>
              {vorgangBusy === 'sammel'
                ? 'Legt an…'
                : `⚡ Pro-Vorgänge anlegen (${gewaehlt.length})`}
            </Knopf>
            <Box sx={{ flex: 1 }} />
            {planInfo ? (
              <Box component="span" sx={{ fontSize: 13.5, color: C.g500 }}>
                {`Letzter Lauf: ${planInfo.anzahl}/${planInfo.gesamtBanken} Bank(en)` +
                  `${planInfo.abgeschnitten ? ' · Deckel erreicht (abgeschnitten)' : ''}` +
                  `${planInfo.uebersprungen?.length ? ` · ${planInfo.uebersprungen.length} übersprungen` : ''}` +
                  `${planInfo.nichtAufgeloest?.length ? ` · nicht aufgelöst: ${planInfo.nichtAufgeloest.join(', ')}` : ''}`}
              </Box>
            ) : null}
          </Box>

          {/* Varianten-Tabelle */}
          <VariantenTabelle
            varianten={varianten}
            strategieVorschlaege={strategien?.vorschlaege ?? []}
            flags={flags}
            sel={sel}
            setSel={setSel}
            offen={offen}
            setOffen={setOffen}
            dokuBusy={dokuBusy}
            onUebergabe={erzeugeUebergabe}
            vorgangProVariante={vorgaenge}
            vorgangBusy={vorgangBusy}
            onVorgangAnlegen={(varianteId) => legeVariantenVorgaengeAn([varianteId])}
            onVorgangOeffnen={oeffneVariantenVorgang}
          />

          {varianten.length > 0 && Object.keys(flags).length === 0 ? (
            <Box sx={{ fontSize: 12.5, color: C.g500, mt: 1 }}>{HINWEIS.flagsNichtPersistiert}</Box>
          ) : null}

          {/* ── Varianten-Vorgänge ────────────────────────────────────────────
              Martin 30.08.2026: „in einer liste, diese sollen aber nicht im
              easybaufi hauptmodul angezeigt werden, sondern nur in dem
              Antragsturbomodul". Diese Liste ist der EINZIGE Ort, an dem die
              Vorgänge auftauchen — jede Fallliste filtert sie über
              `turboVariante` weg. Sie überlebt eine Neuplanung der Varianten,
              deshalb steht sie eigenständig unter der Tabelle. */}
          <Panel sx={{ mt: 2.25 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 1,
                mb: 1,
                flexWrap: 'wrap'
              }}>
              <Box sx={{ fontSize: 14, fontWeight: 800, color: C.g900 }}>
                {`Varianten-Vorgänge (${Object.keys(vorgaenge).length})`}
              </Box>
              <Box sx={{ fontSize: 12.5, color: C.g500 }}>
                eigene EasyBaufi-Pro-Vorgänge je Bank — nur hier sichtbar
              </Box>
            </Box>
            {Object.keys(vorgaenge).length === 0 ? (
              <Box sx={{ fontSize: 13.5, color: C.g500 }}>{HINWEIS.vorgaengeLeer}</Box>
            ) : (
              Object.values(vorgaenge)
                .slice()
                .sort((a, b) => String(a.bankName).localeCompare(String(b.bankName), 'de'))
                .map((vg) => (
                  <Box
                    key={vg._id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      flexWrap: 'wrap',
                      padding: '8px 0',
                      borderBottom: `1px solid ${C.g100}`,
                      fontSize: 12
                    }}>
                    <Box sx={{ fontWeight: 700, color: C.g900, minWidth: 160 }}>{vg.bankName}</Box>
                    <Box component="code" sx={{ color: C.g600 }}>
                      {vg.vorgangsnummer}
                    </Box>
                    <Box sx={{ color: C.g500 }}>
                      {vg.anpassungen
                        ? `${vg.anpassungen} Anpassung(en)`
                        : 'ohne bankspezifische Anpassung'}
                    </Box>
                    <Box sx={{ flex: 1 }} />
                    <Box
                      component="a"
                      onClick={() => oeffneVariantenVorgang(vg._id)}
                      sx={{
                        color: '#6D28D9',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: 12
                      }}>
                      ⚡ Felder im Workflow ausfüllen →
                    </Box>
                  </Box>
                ))
            )}
          </Panel>
        </>
      )}
    </Box>
  );
}

/** Modul-Farben für die spätere Nav-Verdrahtung (Suite-Primär). */
export const MODUL_FARBEN = FARBE;
