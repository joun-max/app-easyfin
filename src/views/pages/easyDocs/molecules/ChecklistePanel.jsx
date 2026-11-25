import { Icon } from '@iconify/react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  LinearProgress,
  Modal,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import {
  QUELLE_LABEL,
  SEKTIONEN,
  baueUnterlagenIndex,
  fortschritt,
  markiereStatus
} from '@/moduleNativ/easydocs/checklisteMerge';
import {
  bibiBankenLaden,
  checklisteLaden,
  interviewAuswerten,
  unterlagenZuordnen
} from '@/moduleNativ/easydocs/datenquelle';
import { SECTION_LABELS } from '@/moduleNativ/easydocs/interviewRegeln';
// Unscharfe Bankensuche (11.08.): „Spk Vorderpfalz" trifft die Sparkasse
// Vorderpfalz — gemeinsamer Helfer aller Kreditinstitutsauswahlfelder.
import { bankFilterOptions } from '@/moduleNativ/banken/bankenSuche';
import {
  baueSlotIndex,
  ergaenzeZuordnungen,
  herkunftEintraege,
  herkunftErgaenzen,
  herkunftGeaendert,
  planeZuege
} from '@/moduleNativ/easydocs/unterlagenSync';

import { setFetchLoading, setUnterlagenHerkunft } from '@/redux/slices/documentSlice';
import { createEp2DocumentSlot } from '@/services/api';
import { saveLoanApplicationApi, showLoanApplicationApi } from '@/services/api/private';

import OnboardingInterview from '../template/OnboardingInterview';
import {
  BLAU,
  SektionKopf,
  StatusChip,
  kaestchenStil,
  positionsKarte,
  positionsText,
  sektionRumpf
} from './easydocsStil';
import { baueOffenePunkte } from './CheckHinweiseSpalte';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * EasyDocs — Panel „Checkliste" (Bank-Auswahl + zusammengeführte Unterlagen).
 *
 * Drei Dinge an einer Stelle:
 *   1. BANK-AUSWAHL — die gespeicherten EP2-Angebote des Falls, dazu die
 *      gesamte Bibi-Produktanbieter-Kartei als Freitextsuche. Bei jedem Wechsel
 *      wird die Checkliste über /api/easydocs/checkliste neu zusammengeführt.
 *   2. ANREICHERUNG STATT ERSETZUNG — die Antwort der Route ist additiv, und
 *      der Zustand des Nutzers überlebt: abgehakte Positionen stehen in
 *      `proAnalyse.easydocsCheckliste.erledigt`, hochgeladene erkennt der
 *      Abgleich gegen die Unterlagenliste (Redux `document.documentList`).
 *      Eine Bank, die weniger verlangt, löscht nichts.
 *   3. INTERVIEW-FALLBACK — hat der Fall kein gespeichertes Angebot, gibt es
 *      keine Bank-Checkliste. Dann führt der Button „Interview starten" durch
 *      den Fragebogen; das Ergebnis erzeugt die Checkliste und wird am Fall
 *      gespeichert.
 *   4. UNTERLAGENLISTE NACHZIEHEN — sobald ein Angebot gewählt (oder gewechselt)
 *      ist, werden die Bank-Anforderungen gegen den Katalog gematcht und die
 *      fehlenden Positionen in die Unterlagenliste gezogen
 *      (POST /documents/ep2/update-document-slot, derselbe Weg wie Drag & Drop
 *      aus dem Katalog). Der Plan dazu kommt aus
 *      src/moduleNativ/easydocs/unterlagenSync.js und enthält AUSSCHLIESSLICH
 *      Anlegen-Aufträge — beim Angebotswechsel ergibt das automatisch die
 *      Delta-Menge, und es wird nie eine bereits gezogene Position entfernt.
 *      Wer die Unterlage angefordert hat, steht danach in
 *      `proAnalyse.easydocsUnterlagenHerkunft` und als Chip in der Zeile
 *      (HerkunftChip).
 *
 * MARTINS AUFTRAG (wörtlich): „in easydocs ist jetzt eine checkliste geladen
 * worden, aber die Unterlagenliste ist nicht mit den Katalogkategorien gematcht
 * worden. sobald ein Angebot in easydocs gewählt wurde müssen alle Dokumente die
 * von der Bank angefordert werden mit der Katalogliste abgeglichen werden, die
 * die gefordert wind müssen in die Unterlagenliste reingezogen werden. wäre ich
 * ein anderes angebot aus muss geprüft werden ob zusätzliche Unterlagen
 * angefordert werden müssen aus der Katalogübersicht und diese müssen dann
 * zusätzlich in die Unterlagenliste reingezogen werden."
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* EasyFin-Design (Martin 01.10.2026): gemeinsame Bausteine in easydocsStil.jsx,
   damit Checkliste und „Benötigte Unterlagen" gleich aussehen. Logik unverändert. */

/** Kennzahl im Abgleichkasten: Wert groß, Erklärung darunter. */
function Kennzahl({ wert, label, ton }) {
  const farbe =
    ton === 'amber'
      ? 'var(--ef-ton-text-orange)'
      : ton === 'blau'
        ? 'var(--ef-marke)'
        : 'var(--ef-tinte)';

  return (
    <Box
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '6px',
        px: '8px',
        py: '6px',
        bgcolor: ton === 'amber' ? 'var(--ef-ton-orange)' : 'var(--ef-karte)',
        minWidth: 0
      }}
    >
      <Typography sx={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2, color: farbe }}>
        {wert}
      </Typography>
      <Typography sx={{ fontSize: 12, lineHeight: 1.3, color: 'var(--ef-text-leise)' }}>
        {label}
      </Typography>
    </Box>
  );
}

// Bank-Wortlaute tragen teils lange Wiki-Links („…: https://europacewiki…").
// Der Link wird als kurzer Verweis gezeigt, statt die Zeile zu sprengen.
const URL_MUSTER = /(https?:\/\/[^\s]+)/g;

function PositionsTitel({ name }) {
  const teile = String(name ?? '').split(URL_MUSTER);

  return teile.map((teil, i) => {
    if (!/^https?:\/\//.test(teil)) {
      const text = teile[i + 1] ? teil.replace(/[\s:]+$/, '') : teil;

      return <React.Fragment key={i}>{text}</React.Fragment>;
    }
    let host = teil;
    try {
      host = new URL(teil).hostname.replace(/^www\./, '');
    } catch {
      // ungültige URL → Rohtext
    }

    return (
      <Box
        key={i}
        component="a"
        href={teil}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '2px',
          ml: '4px',
          color: 'var(--ef-marke)',
          fontSize: 12.5,
          textDecoration: 'none',
          whiteSpace: 'nowrap',
          '&:hover': { textDecoration: 'underline' }
        }}
      >
        <Icon icon="tabler:external-link" width={13} />
        {host}
      </Box>
    );
  });
}

const modalStil = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 'min(820px, 94vw)',
  maxHeight: '90vh',
  overflowY: 'auto',
  bgcolor: 'background.paper',
  borderRadius: '12px',
  boxShadow: 24
};

/**
 * Schreibt einen Teilbaum nach `applicantData.proAnalyse` — über die bestehende
 * Speicherpipeline des Falls (GET /show → Merge → PATCH /save). Read-Modify-Write,
 * damit die anderen proAnalyse-Zweige der Pro-Module erhalten bleiben.
 */
async function proAnalyseSchreiben(fallId, teil) {
  const aktuell = await showLoanApplicationApi(fallId);
  if (!aktuell?.success) {
    throw new Error(aktuell?.data?.error?.message || 'Vorgang konnte nicht gelesen werden');
  }
  const proAnalyse = { ...(aktuell?.data?.application?.proAnalyse ?? {}), ...teil };
  const gespeichert = await saveLoanApplicationApi(fallId, { proAnalyse });
  if (!gespeichert?.success) {
    throw new Error(gespeichert?.data?.error?.message || 'Speichern am Vorgang fehlgeschlagen');
  }

  return proAnalyse;
}

/* Hinweis-Zerlegung und Offene-Punkte-Anzeige leben seit dem Spaltenumbau
   (Martin 06.08.2026) in CheckHinweiseSpalte.jsx — hier bleibt nur der
   Zähler über baueOffenePunkte für die Auslöserzeile. */

function ChecklistePanel({
  fallId,
  activeOffer,
  onCheckDaten,
  checkSpalteOffen,
  setCheckSpalteOffen,
  // Eigene Spalte (11.08.): Zuklapp-Icon im Kopf; ohne Prop unverändert.
  onSpalteSchliessen
}) {
  const documentList = useSelector((state) => state.document.documentList);
  const dispatch = useDispatch();

  const [laden, setLaden] = useState(true);
  const [speichern, setSpeichern] = useState(false);
  const [fehler, setFehler] = useState('');
  const [daten, setDaten] = useState(null);
  const [bankWahl, setBankWahl] = useState('');
  const [bibiBanken, setBibiBanken] = useState([]);
  const [erledigt, setErledigt] = useState({});
  const [offen, setOffen] = useState(() => Object.fromEntries(SEKTIONEN.map((s) => [s, true])));
  const [interviewOffen, setInterviewOffen] = useState(false);
  // Herkunftsvermerk der Unterlagenliste. Lokal gehalten, weil ein zweiter Lauf
  // in derselben Sitzung sonst auf dem (dann veralteten) Serverstand aufsetzen
  // und eine schon vermerkte Bank verlieren würde.
  const [herkunft, setHerkunft] = useState({});
  const [ziehen, setZiehen] = useState(false);
  const [zugStand, setZugStand] = useState(null);
  // Je Fall+Angebot wird der automatische Abgleich genau einmal angestoßen.
  const gezogen = useRef(new Set());

  /* ── Laden ─────────────────────────────────────────────────────────────── */

  const laden_ = useCallback(
    async (bank) => {
      if (!fallId) return;
      setLaden(true);
      setFehler('');
      try {
        const antwort = await checklisteLaden(fallId, bank);
        setDaten(antwort);
        setErledigt(antwort?.erledigtManuell ?? {});
        const gespeicherteHerkunft = antwort?.unterlagenHerkunft ?? {};
        setHerkunft(gespeicherteHerkunft);
        // In den Store, damit die Zeilen der Unterlagenliste (HerkunftChip)
        // zeigen können, welches Angebot die Unterlage angefordert hat.
        dispatch(setUnterlagenHerkunft(gespeicherteHerkunft));
        if (!bank && antwort?.bank?.angebotId) setBankWahl(String(antwort.bank.angebotId));
      } catch (f) {
        setFehler(f?.message || 'Checkliste konnte nicht geladen werden');
        setDaten(null);
      } finally {
        setLaden(false);
      }
    },
    [fallId, dispatch]
  );

  useEffect(() => {
    laden_(activeOffer ? String(activeOffer) : '');
    // activeOffer folgt der Bankauswahl im Kopfbereich (OfferBox) — wechselt der
    // Berater dort das Angebot, wird hier automatisch neu zusammengeführt.
  }, [laden_, activeOffer]);

  useEffect(() => {
    let abgebrochen = false;
    bibiBankenLaden()
      .then((liste) => {
        if (!abgebrochen) setBibiBanken(liste);
      })
      .catch(() => {
        // Kartei ist Komfort, kein Muss: ohne sie bleibt die Auswahl auf die
        // Angebote des Falls beschränkt.
      });

    return () => {
      abgebrochen = true;
    };
  }, []);

  /* ── Bank-Anforderungen in die Unterlagenliste ziehen ──────────────────── */

  /**
   * Matcht die Anforderungsliste des gewählten Angebots gegen den Katalog und
   * legt die fehlenden Positionen in der Unterlagenliste an.
   *
   * STRENG ADDITIV: es entstehen nur Slots, es wird keiner entfernt oder
   * umbenannt. Beim Angebotswechsel liefert planeZuege() genau die Delta-Menge,
   * weil bereits vorhandene Positionen in `vorhanden` landen und nur noch den
   * Herkunftsvermerk der neuen Bank bekommen.
   */
  const unterlagenZiehen = useCallback(
    async (optionen = {}) => {
      debugger;
      // Gemerkte Bank-Checkliste (Bibi-Bankwissen, quelle 'bankregel') zieht
      // MIT: bei abgeschlossenen Vorgängen liefert EP2 oft kein Angebot mehr —
      // die gelernte Anforderungsliste der Bank existiert aber (Martin
      // 20.08.2026: „sobald eine checkliste einer bank existiert die gemerkt
      // ist, diese bitte auch in easybaufi importieren, sodass die checkliste
      // automatisch in easydocs ist"). planeZuege dedupliziert gegen die
      // Angebots-Positionen über den Schlüssel je Zielsektion.
      const gemerkte = (daten?.positionen ?? []).filter((p) =>
        (Array.isArray(p?.quellen) ? p.quellen : [p?.quelle]).includes('bankregel')
      );
      const rohe = [...(daten?.angebotsUnterlagen ?? []), ...gemerkte];
      const angebotId = daten?.bank?.angebotId ?? null;
      const bankName = daten?.bank?.name ?? '';

      if (!fallId || !rohe.length) {
        if (!optionen.automatisch) {
          toast.info(
            'Weder das EP2-Angebot noch das gemerkte Bankwissen liefern eine Unterlagenliste.'
          );
        }

        return;
      }

      setZiehen(true);
      const hinweise = [];
      try {
        // 1. Bank-Wortlaute ohne Katalogtreffer klären lassen (Katalog →
        //    gelerntes Bibi-Wissen → KI). Scheitert das, bleiben sie offen —
        //    geraten wird nichts.
        let positionen = rohe;
        // Zur Zuordnung geht alles, was KEINEN echten Katalogtreffer hat. Nicht
        // `!p.presetId` prüfen: bei Bankpositionen mit `code` steht dort der
        // Bank-Code (z. B. „Ausweis"), auch wenn der Katalog ihn nicht kennt —
        // solche Positionen erreichten die KI-Zuordnung sonst nie und blieben
        // mangels Katalogtyp ohne Zielsektion liegen.
        const ohneTreffer = rohe.filter((p) => !(p?.imKatalog === true || p?.katalogTyp));
        if (ohneTreffer.length) {
          try {
            const antwort = await unterlagenZuordnen(fallId, {
              angebotId,
              bankName,
              positionen: ohneTreffer.map((p) => ({ name: p.name, code: p.bankCode }))
            });
            positionen = ergaenzeZuordnungen(rohe, antwort?.zuordnungen);
            hinweise.push(...(antwort?.hinweise ?? []));
            (antwort?.offen ?? []).forEach((o) => {
              hinweise.push(`${o.name}: ${o.grund ?? 'keine eindeutige Katalogkategorie'}`);
            });
          } catch (f) {
            hinweise.push(`Katalogzuordnung nicht möglich: ${f?.message || f}`);
          }
        }

        // Wie viele Positionen erst über gelerntes Wissen bzw. die KI eine
        // Katalogkategorie bekommen haben — das ist der Unterschied zwischen
        // „liegt in der Bankliste" und „kann als Fach angelegt werden".
        const perZuordnung = positionen.filter(
          (p) => p?.zuordnungsart === 'ki' || p?.zuordnungsart === 'gelernt'
        ).length;

        const plan = planeZuege({ positionen, gruppen: documentList });

        // 2. Fehlende Slots anlegen — gleicher Endpunkt wie Drag & Drop.
        const angelegt = [];
        for (const auftrag of plan.auftraege) {
          // eslint-disable-next-line no-await-in-loop
          const antwort = await createEp2DocumentSlot(fallId, auftrag.nutzlast);
          if (antwort?.data?.success) angelegt.push(auftrag);
          else {
            hinweise.push(
              `${auftrag.name}: Slot nicht angelegt${
                antwort?.data?.error?.message ? ` (${antwort.data.error.message})` : ''
              }`
            );
          }
        }

        // 3. Herkunft additiv fortschreiben (neu gezogene UND schon vorhandene
        //    Positionen, damit die zweite Bank an einer Altposition sichtbar wird).
        const neueHerkunft = herkunftErgaenzen(
          herkunft,
          herkunftEintraege({
            auftraege: angelegt,
            vorhanden: plan.vorhanden,
            angebot: { angebotId, bankName }
          })
        );
        if (herkunftGeaendert(herkunft, neueHerkunft)) {
          setHerkunft(neueHerkunft);
          dispatch(setUnterlagenHerkunft(neueHerkunft));
          try {
            await proAnalyseSchreiben(fallId, { easydocsUnterlagenHerkunft: neueHerkunft });
          } catch (f) {
            hinweise.push(`Herkunft nicht gespeichert: ${f?.message || f}`);
          }
        }

        setZugStand({
          bankName,
          angebotId,
          gezogen: angelegt.length,
          perZuordnung,
          vorhanden: plan.vorhanden.length,
          ohneKatalog: plan.ohneKatalog,
          ohneGruppe: plan.ohneGruppe,
          hinweise,
          am: new Date().toISOString()
        });

        if (angelegt.length) {
          // Unterlagenliste neu laden (DocumentList hört auf loading.fetch).
          dispatch(setFetchLoading(true));
          toast.success(
            `${angelegt.length} Unterlage${angelegt.length === 1 ? '' : 'n'} aus dem Angebot ${
              bankName || 'der Bank'
            } in die Unterlagenliste gezogen`
          );
        } else if (!optionen.automatisch) {
          toast.info('Die Unterlagenliste enthält bereits alles, was dieses Angebot verlangt.');
        }
      } finally {
        setZiehen(false);
      }
    },
    [daten, documentList, fallId, herkunft, dispatch]
  );

  // Automatik: sobald ein Angebot gewählt/gewechselt wurde und die
  // Unterlagenliste geladen ist, wird je Fall+Angebot genau einmal abgeglichen.
  useEffect(() => {
    
    console.log('DATEN', daten);
    const angebotId = daten?.bank?.angebotId;
    // Gemerkte Bank-Checkliste zählt als eigener Auslöser: auch OHNE Angebot
    // (abgeschlossener Vorgang) wird gezogen, sobald Bibi-Bankwissen da ist.
    const gemerkteDa = (daten?.positionen ?? []).some((p) =>
      (Array.isArray(p?.quellen) ? p.quellen : [p?.quelle]).includes('bankregel')
    );
    unterlagenZiehen({ automatisch: true });
    console.log(
      'fallId',
      fallId,
      'ziehen',
      ziehen,
      'daten?.angebotsUnterlagen?.length',
      daten?.angebotsUnterlagen?.length,
      'gemerkteDa',
      gemerkteDa,
      'documentList',
      documentList
    );
    if (!fallId || ziehen) return;
    if (!daten?.angebotsUnterlagen?.length && !gemerkteDa) return;
    // Ohne geladene Sektionen gäbe es kein Ziel — dann später erneut versuchen.
    if (!Array.isArray(documentList) || !documentList.length) return;

    const marke = `${fallId}|${
      angebotId ?? `bibi:${daten?.bank?.bibiBankId ?? daten?.bank?.name ?? 'bank'}`
    }`;
    console.log('marke', marke, 'gezogen.current', gezogen.current);
    if (gezogen.current.has(marke)) return;
    gezogen.current.add(marke);
    unterlagenZiehen({ automatisch: true });
  }, [fallId, daten, documentList, ziehen, unterlagenZiehen]);


  /* ── Auswahloptionen der Bank ──────────────────────────────────────────── */

  const optionen = useMemo(() => {
    const ausAngeboten = (daten?.angebote ?? []).map((a) => ({
      wert: String(a.id),
      label: a.name || 'Angebot ohne Anbieternamen',
      zusatz: [a.poolLabel, a.poolCaseId].filter(Boolean).join(' · '),
      gruppe: 'Angebote dieses Falls'
    }));
    const namenImFall = new Set(ausAngeboten.map((a) => a.label.toLowerCase()));
    const ausKartei = bibiBanken
      .filter((b) => !namenImFall.has(String(b.name ?? '').toLowerCase()))
      .map((b) => ({
        wert: b.name,
        label: b.name,
        zusatz: b.kategorie || '',
        gruppe: 'Bibi-Produktanbieter (ohne Angebot im Fall)'
      }));

    return [...ausAngeboten, ...ausKartei];
  }, [daten?.angebote, bibiBanken]);

  const gewaehlt = useMemo(
    () => optionen.find((o) => o.wert === bankWahl) ?? null,
    [optionen, bankWahl]
  );

  /* ── Abgleich gegen die Unterlagenliste ────────────────────────────────── */

  const positionen = useMemo(() => {
    const index = baueUnterlagenIndex(documentList);

    return markiereStatus(daten?.positionen ?? [], index, erledigt);
  }, [daten?.positionen, documentList, erledigt]);

  // Index über ALLE Slots der Unterlagenliste (auch die leeren): zeigt an, welche
  // Checklistenposition schon als Fach in der Liste steht.
  const slotIndex = useMemo(() => baueSlotIndex(documentList), [documentList]);

  const stand = fortschritt(positionen);

  const nachSektion = useMemo(() => {
    const karte = Object.fromEntries(SEKTIONEN.map((s) => [s, []]));
    positionen.forEach((p) => karte[p.sektion]?.push(p));

    return karte;
  }, [positionen]);

  /* ── Aktionen ──────────────────────────────────────────────────────────── */

  const bankWechseln = (option) => {
    const wert = option?.wert ?? '';
    setBankWahl(wert);
    laden_(wert);
  };

  const hakenSetzen = async (position) => {
    if (position.belegt) return; // Beleg schlägt Haken — nicht wegklickbar.
    const neu = { ...erledigt, [position.schluessel]: !erledigt[position.schluessel] };
    if (!neu[position.schluessel]) delete neu[position.schluessel];
    setErledigt(neu);
    try {
      await proAnalyseSchreiben(fallId, {
        easydocsCheckliste: { erledigt: neu, stand: new Date().toISOString() }
      });
    } catch (f) {
      setErledigt(erledigt); // zurückrollen, damit die Anzeige nicht lügt
      toast.error(f?.message || 'Haken konnte nicht gespeichert werden');
    }
  };

  const interviewFertig = async (interviewStand) => {
    setSpeichern(true);
    try {
      const ergebnis = await interviewAuswerten(fallId, interviewStand);
      await proAnalyseSchreiben(fallId, {
        [ergebnis.speicherPfad.split('.').pop()]: ergebnis.speicherWert
      });
      (ergebnis.hinweise ?? []).forEach((h) => toast.info(h));

      // Die Checkliste in die UNTERLAGENLISTE übernehmen (Martin 20.08.2026:
      // „die dokumenteninterview wird nach abschluss nicht in die
      // Unterlagenliste angelegt … sie muss übernommen werden") — gleiche
      // Zieh-Mechanik wie beim Bank-Angebot; AT-Positionen gehen mangels
      // AT-Bezug der Interview-Regeln in JEDE Antragsteller-Sektion.
      const zugHinweise = [];
      let angelegtZahl = 0;
      try {
        const plan = planeZuege({
          positionen: ergebnis.positionen ?? [],
          gruppen: documentList,
          antragstellerAnAlle: true
        });

        for (const auftrag of plan.auftraege) {
          // eslint-disable-next-line no-await-in-loop
          const antwort = await createEp2DocumentSlot(fallId, auftrag.nutzlast);
          if (antwort?.data?.success) angelegtZahl += 1;
          else {
            zugHinweise.push(
              `${auftrag.name}: Fach nicht angelegt${
                antwort?.data?.error?.message ? ` (${antwort.data.error.message})` : ''
              }`
            );
          }
        }

        [...plan.ohneKatalog, ...plan.ohneGruppe].forEach((o) => {
          zugHinweise.push(`${o.name}: ${o.grund ?? 'nicht zuordenbar'}`);
        });

        if (angelegtZahl) dispatch(setFetchLoading(true));
      } catch (f) {
        zugHinweise.push(
          `Unterlagenliste: ${f?.message || 'Fächer konnten nicht angelegt werden'}`
        );
      }

      toast.success(
        `Checkliste aus Interview erstellt — ${ergebnis.anzahl} Positionen, ${angelegtZahl} ` +
          `${angelegtZahl === 1 ? 'Fach' : 'Fächer'} in der Unterlagenliste angelegt`
      );
      zugHinweise.forEach((h) => toast.info(h));
      setInterviewOffen(false);
      await laden_(bankWahl);
    } catch (f) {
      toast.error(f?.message || 'Interview konnte nicht übernommen werden');
    } finally {
      setSpeichern(false);
    }
  };

  /* ── Check-Hinweise an die optionale Spalte melden ─────────────────────── */

  // Die Details (Zug-Bilanz, offene Zuordnungen, Bankhinweise) zeigt die
  // Spalte „Check-Hinweise" zwischen „Benötigte Unterlagen" und
  // „Unterlagenliste" (Martin 06.08.2026). OutletBody hält die Sichtbarkeit;
  // hier bleibt nur eine Auslöserzeile mit Zähler.
  const offenePunkteZahl = useMemo(
    () =>
      baueOffenePunkte({
        hinweise: zugStand?.hinweise ?? [],
        ohneKatalog: zugStand?.ohneKatalog ?? [],
        ohneGruppe: zugStand?.ohneGruppe ?? []
      }).length,
    [zugStand]
  );
  const hinweisZahl = offenePunkteZahl + (daten?.hinweise?.length ?? 0);

  useEffect(() => {
    if (!onCheckDaten) return;
    onCheckDaten({
      bankName: daten?.bank?.name ?? '',
      zugStand,
      hinweise: daten?.hinweise ?? []
    });
  }, [onCheckDaten, daten, zugStand]);

  const spaltenToggle =
    setCheckSpalteOffen && hinweisZahl > 0 ? (
      <Stack
        direction="row"
        alignItems="center"
        gap={0.75}
        onClick={() => setCheckSpalteOffen(!checkSpalteOffen)}
        sx={{
          mt: 1.5,
          px: '8px',
          py: '6px',
          borderRadius: '6px',
          bgcolor: 'var(--ef-ton-orange)',
          color: 'var(--ef-ton-text-orange)',
          cursor: 'pointer',
          userSelect: 'none',
          '&:hover': { filter: 'brightness(0.97)' }
        }}
      >
        <Icon icon="tabler:alert-triangle" width={16} />
        <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: 'inherit', flex: 1 }}>
          {`Check-Hinweise (${hinweisZahl})`}
        </Typography>
        <Tooltip title={checkSpalteOffen ? 'Spalte ausblenden' : 'Als Spalte anzeigen'}>
          <Box component="span" sx={{ display: 'inline-flex' }}>
            <Icon
              icon={
                checkSpalteOffen
                  ? 'tabler:layout-sidebar-right-collapse'
                  : 'tabler:layout-sidebar-right-expand'
              }
              width={16}
            />
          </Box>
        </Tooltip>
      </Stack>
    ) : null;

  /* ── Darstellung ───────────────────────────────────────────────────────── */

  if (!fallId) return null;

  return (
    <Stack direction="column" sx={{ height: '100%' }}>
      <Box sx={{ p: 3, pb: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography as="p" variant="label3">
            Checkliste
          </Typography>
          <Stack direction="row" alignItems="center" gap={0.5}>
            {laden && <CircularProgress size={14} />}
            {/* Spalte zuklappen (Martin 11.08.) — Wiedereinblenden über das
                Icon im Kopf der Unterlagenliste (OutletBody). */}
            {onSpalteSchliessen && (
              <Tooltip title="Checkliste-Spalte ausblenden">
                <Box
                  component="span"
                  onClick={onSpalteSchliessen}
                  sx={{ cursor: 'pointer', display: 'inline-flex', color: 'var(--ef-text-leise)' }}
                >
                  <Icon icon="tabler:layout-sidebar-left-collapse" width={16} />
                </Box>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        <Autocomplete
          size="small"
          options={optionen}
          value={gewaehlt}
          groupBy={(o) => o.gruppe}
          filterOptions={bankFilterOptions((o) => `${o?.label ?? ''} ${o?.zusatz ?? ''}`)}
          getOptionLabel={(o) => o?.label ?? ''}
          isOptionEqualToValue={(o, v) => o.wert === v?.wert}
          onChange={(e, option) => bankWechseln(option)}
          noOptionsText="Keine Bank gefunden"
          renderOption={(props, option) => (
            <li {...props} key={option.wert}>
              <Box>
                <Typography sx={{ fontSize: 13.5 }}>{option.label}</Typography>
                {option.zusatz && (
                  <Typography sx={{ fontSize: 12, color: 'var(--ef-text-leise)' }}>
                    {option.zusatz}
                  </Typography>
                )}
              </Box>
            </li>
          )}
          renderInput={(params) => (
            <TextField {...params} label="Bank / Produktanbieter" placeholder="Suchen …" />
          )}
        />

        {daten && (
          <Box sx={{ mt: 2 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" mb="6px">
              <Typography sx={{ fontSize: 13, color: 'var(--ef-text-leise)' }}>
                Fortschritt
              </Typography>
              <Typography
                sx={{
                  fontSize: 13.5,
                  color: 'var(--ef-tinte)',
                  whiteSpace: 'nowrap',
                  fontVariantNumeric: 'tabular-nums'
                }}
              >
                <Box component="b" sx={{ fontWeight: 700 }}>
                  {stand.erledigt}
                </Box>
                {` von ${stand.gesamt} erledigt`}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={stand.gesamt ? (stand.erledigt / stand.gesamt) * 100 : 0}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: 'var(--ef-ton-blau)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  backgroundColor:
                    stand.gesamt && stand.erledigt === stand.gesamt ? '#15803d' : BLAU
                }
              }}
            />
          </Box>
        )}

        {/* Abgleich Angebot ⇄ Katalog ⇄ Unterlagenliste */}
        {daten?.bank?.angebotId && (
          <Box
            sx={{
              mt: 2,
              border: '1px solid var(--ef-rahmen)',
              borderRadius: '8px',
              overflow: 'hidden',
              bgcolor: 'var(--ef-karte)'
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              flexWrap="wrap"
              columnGap={1}
              rowGap={0.75}
              sx={{
                px: 1.5,
                py: 1,
                bgcolor: 'var(--ef-marke-ton)',
                borderBottom: '1px solid var(--ef-marke-rand)'
              }}
            >
              <Icon icon="tabler:transfer-in" width={17} color="var(--ef-marke)" />
              <Typography
                sx={{
                  flex: 1,
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: 'var(--ef-tinte)',
                  whiteSpace: 'nowrap'
                }}
              >
                Unterlagen aus dem Angebot
              </Typography>
              {ziehen ? (
                <CircularProgress size={16} />
              ) : (
                <Tooltip title="Bank-Anforderungen erneut gegen den Katalog abgleichen und fehlende Positionen nachziehen">
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => unterlagenZiehen({ automatisch: false })}
                    startIcon={<Icon icon="tabler:refresh" width={14} />}
                    sx={{
                      textTransform: 'none',
                      minWidth: 0,
                      fontSize: 12.5,
                      fontWeight: 600,
                      lineHeight: 1.4,
                      color: 'var(--ef-marke)',
                      borderColor: 'var(--ef-marke-rand)',
                      bgcolor: 'var(--ef-karte)',
                      px: '8px',
                      py: '2px',
                      '& .MuiButton-startIcon': { mr: '4px' },
                      '&:hover': { borderColor: 'var(--ef-marke)', bgcolor: 'var(--ef-karte)' }
                    }}
                  >
                    Nachziehen
                  </Button>
                </Tooltip>
              )}
            </Stack>

            <Box sx={{ p: 1.5 }}>
              {zugStand && (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
                    gap: 1
                  }}
                >
                  <Kennzahl wert={zugStand.gezogen} label="neu gezogen" ton="blau" />
                  <Kennzahl wert={zugStand.vorhanden} label="bereits vorhanden" />
                  {zugStand.perZuordnung > 0 && (
                    <Tooltip title="Bank-Wortlaute ohne direkten Katalogtreffer, die über gelerntes Bibi-Wissen oder die KI einer Katalogkategorie zugeordnet wurden (jede Preset-ID gegen den Katalog geprüft).">
                      <Box>
                        <Kennzahl wert={zugStand.perZuordnung} label="per KI/Wissen zugeordnet" />
                      </Box>
                    </Tooltip>
                  )}
                  {zugStand.ohneGruppe?.length > 0 && (
                    <Tooltip
                      title={`Ziel nicht bestimmbar — bitte aus dem Katalog ziehen: ${zugStand.ohneGruppe
                        .map((p) => `${p.name} (${p.grund})`)
                        .join(' · ')}`}
                    >
                      <Box>
                        <Kennzahl
                          wert={zugStand.ohneGruppe.length}
                          label="ohne Sektion"
                          ton="amber"
                        />
                      </Box>
                    </Tooltip>
                  )}
                  {zugStand.ohneKatalog?.length > 0 && (
                    <Tooltip
                      title={`Kein Katalogtreffer — bitte manuell zuordnen: ${zugStand.ohneKatalog
                        .map((p) => `${p.name}${p.grund ? ` (${p.grund})` : ''}`)
                        .join(' · ')}`}
                    >
                      <Box>
                        <Kennzahl
                          wert={zugStand.ohneKatalog.length}
                          label="ohne Katalogtreffer"
                          ton="amber"
                        />
                      </Box>
                    </Tooltip>
                  )}
                </Box>
              )}

              {spaltenToggle}

              <Typography
                sx={{
                  fontSize: 12,
                  lineHeight: 1.45,
                  color: 'var(--ef-text-sehr-leise)',
                  mt: zugStand || spaltenToggle ? 1.5 : 0
                }}
              >
                Es wird nur ergänzt: bereits gezogene Positionen bleiben auch dann stehen, wenn ein
                anderes Angebot sie nicht verlangt.
              </Typography>
            </Box>
          </Box>
        )}
      </Box>

      {fehler && (
        <Box sx={{ px: 3, pb: 2 }}>
          <Alert severity="error" sx={{ fontSize: 13.5 }}>
            {fehler}
          </Alert>
        </Box>
      )}

      {/* Interview-Fallback: kein gespeichertes Angebot am Fall */}
      {daten && !daten.hatAngebot && (
        <Box sx={{ px: 3, pb: 2 }}>
          <Alert severity="info" sx={{ fontSize: 13.5, alignItems: 'flex-start' }}>
            Für diesen Vorgang ist kein Bankangebot gespeichert — es gibt daher keine
            bankspezifische Anforderungsliste. Das Kurz-Interview erzeugt die Checkliste aus
            Vorgangstyp, Beschäftigung, Objekt und Sonderfällen.
          </Alert>
          <Button
            fullWidth
            variant="contained"
            onClick={() => setInterviewOffen(true)}
            sx={{ mt: 2, textTransform: 'none', background: BLAU, fontWeight: 700 }}
          >
            {daten.interviewVorhanden ? 'Interview wiederholen' : 'Interview starten'}
          </Button>
        </Box>
      )}

      {/* Bankhinweise stehen jetzt in der Spalte „Check-Hinweise". Ohne
          gewähltes Angebot fehlt der Abgleichkasten oben — dann braucht die
          Spalte hier einen eigenen Auslöser. */}
      {!daten?.bank?.angebotId && spaltenToggle && <Box sx={{ px: 3, pb: 2 }}>{spaltenToggle}</Box>}

      <Box
        sx={{
          borderTop: '1px solid var(--ef-rahmen)',
          overflowY: 'auto',
          flex: '1 1 0%',
          px: 2,
          py: 1.5
        }}
      >
        {SEKTIONEN.map((sektion) => {
          const items = nachSektion[sektion] ?? [];
          if (!items.length) return null;
          const erl = items.filter((i) => i.erledigt).length;

          return (
            <Box key={sektion} sx={{ mb: 1.5 }}>
              <SektionKopf
                titel={SECTION_LABELS[sektion]}
                zaehler={`${erl}/${items.length}`}
                offen={Boolean(offen[sektion])}
                onToggle={() => setOffen((prev) => ({ ...prev, [sektion]: !prev[sektion] }))}
              />
              <Collapse in={offen[sektion]}>
                <Stack
                  direction="column"
                  gap={0.75}
                  sx={sektionRumpf}
                >
                  {items.map((p) => (
                    <Stack
                      key={p.schluessel}
                      direction="row"
                      gap={1.25}
                      sx={positionsKarte(p.erledigt)}
                    >
                      <Box sx={{ pt: '1px' }}>
                        <Tooltip
                          title={
                            p.belegt
                              ? 'Beleg liegt in der Unterlagenliste'
                              : 'Manuell als erledigt markieren'
                          }
                        >
                          <span>
                            <Checkbox
                              size="small"
                              checked={Boolean(p.erledigt)}
                              disabled={p.belegt || p.erledigtQuelle}
                              onChange={() => hakenSetzen(p)}
                              sx={kaestchenStil}
                            />
                          </span>
                        </Tooltip>
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          sx={positionsText(p.erledigt)}
                        >
                          <PositionsTitel name={p.name} />
                        </Typography>
                        <Stack direction="row" gap={0.75} flexWrap="wrap" sx={{ mt: '6px' }}>
                          {p.pflicht && <StatusChip ton="amber" label="Pflicht" />}
                          <StatusChip label={QUELLE_LABEL[p.quelle] ?? p.quelle} />
                          {slotIndex.alle.has(p.schluessel) && (
                            <Tooltip title="Position steht als Fach in der Unterlagenliste.">
                              <span>
                                <StatusChip
                                  ton="blau"
                                  icon="tabler:folder-check"
                                  label="in Unterlagenliste"
                                />
                              </span>
                            </Tooltip>
                          )}
                          {!p.imKatalog && (
                            <Tooltip title="Bank-Wortlaut ohne Treffer im EasyDocs-Katalog — bitte manuell zuordnen.">
                              <span>
                                <StatusChip
                                  ton="rahmen"
                                  icon="tabler:file-unknown"
                                  label="nicht im Katalog"
                                />
                              </span>
                            </Tooltip>
                          )}
                        </Stack>
                        {p.hinweis && (
                          <Typography
                            sx={{
                              fontSize: 12,
                              lineHeight: 1.4,
                              color: 'var(--ef-text-leise)',
                              mt: '6px'
                            }}
                          >
                            {p.hinweis}
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                  ))}
                </Stack>
              </Collapse>
            </Box>
          );
        })}

        {!laden && daten && !positionen.length && (
          <Typography sx={{ fontSize: 13.5, color: 'var(--ef-text-leise)', p: 2 }}>
            Für diesen Vorgang ergibt sich noch keine Position. Sobald Vorgangstyp und Objektart im
            Antrag stehen oder das Interview durchlaufen ist, füllt sich die Liste.
          </Typography>
        )}
      </Box>

      <Modal open={interviewOffen} onClose={() => !speichern && setInterviewOffen(false)}>
        <Box sx={modalStil}>
          <OnboardingInterview
            startStand={daten?.interviewStand ?? null}
            speichern={speichern}
            onCancel={() => !speichern && setInterviewOffen(false)}
            onComplete={interviewFertig}
          />
        </Box>
      </Modal>
    </Stack>
  );
}

export default ChecklistePanel;
