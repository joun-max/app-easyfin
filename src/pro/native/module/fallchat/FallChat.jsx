// ─────────────────────────────────────────────────────────────────────────────
// Bibi-Fallchat — geführte, BANKSPEZIFISCHE Vervollständigung des Falls im Gespräch.
//
// Martin 06.09.2026: „bibi chat muss aufgehen und die noch notwendigen
// Rückfragen mit dem Vermittler durchgehen, dabei sind die zu befüllenden
// Felder blau markiert."
// Martin 14.09.2026:
//   • „Fragen nur bankspezifisch … immer ein Banklogo im Header" → Bank des
//     Falls aus /api/pro/fall-bank (Turbo-Variante) oder der Angebotsmerkung
//     (gemerkteAngebote → bankNamenAusAngeboten); ohne Bank KEINE Frage, der
//     Header zeigt den Platzhalter und den Weg zur Bankwahl.
//   • „Bibi muss aus unnötigen Fragen lernen" → Knopf „Unnötig" bzw. Freitext
//     („Unnötige Frage …") → /api/pro/fallchat schritt 'unnoetig' → Regel; die
//     Fragenliste lädt die Regeln (/api/pro/fallchat-regeln) und filtert.
//   • „Schreibrechte in der Pro-Ansicht … Felder blau markieren" → Werte gehen
//     per schreibePfad in applicantData (Autosave über formDirty), das gerade
//     gefragte Feld ist 'aktiv' markiert und wird in den Sichtbereich gescrollt.
//
// Ablauf: fragenFuer() (offeneFelder.js) → Bibi fragt zu JEDEM Feld (POST
// /api/pro/fallchat, 'frage') → Vermittler antwortet frei → Bibi normalisiert
// ('antwort') → Wert in die Pro-Akte, Feld BLAU mit Begründung als Hilfetext.
// Öffnet sich von selbst mit ?chat=1 (Aufklapper der Fallliste, Turbo-Varianten).
//
// S7 (Martin 25.09.2026, „die Chats zur Vervollständigung sind häufig nicht
// sinnvoll"): Im Bankcheck lädt der Chat zusätzlich GET /api/antragsturbo/
// strategie-bankmatch (datenquelle.strategieBankmatchLaden) und stellt die
// offenen WISSENSFRAGEN der Strategien dieser Bank (art 'wissen', kein Feld →
// keine blaue Markierung). Antwort = Auswahl (machbar / vorbehaltlich / nicht
// machbar) + optionaler Freitext → POST strategie-bankmatch (bankAussageSpeichern);
// die Aussage gilt danach für alle Strategien der Bank.
//
// KI-Ausfall (Befund 26.09.2026): Scheitert POST /api/pro/fallchat ('frage'),
// gab der Chat den Frage-Schlüssel frei und `laden` als Effekt-Abhängigkeit
// löste dieselbe Anfrage in einer Schleife aus. Jetzt: Feldfragen bekommen
// GENAU EINEN Wiederholungsversuch (kiFehlschlag), danach stellt Bibi die Frage
// aus dem Katalog (katalogFrage: Label + Grund) und zeigt den Fehler einmal als
// Hinweis; Wissensfragen fallen wie bisher sofort auf den Katalog zurück.
//
// Bankkatalog (Martin 01.10.2026, Screenshot LBS NordWest: „bibi soll im fall
// natürlich fragen anhand des lbs katalogs zur LBS an uns stellen, vielleicht
// zum schluss abschließend fragen die er noch lernen will"): strategie-bankmatch
// liefert jetzt auch den Kriterienkatalog der Bank (bankKatalog). Daraus stellt
// Bibi FALLFRAGEN (art 'fall', bankKatalogFragen.js) — ohne KI, Ja/Nein —, nennt
// vorab, was die Akte schon belegt (Befunde), und stellt die WISSENSFRAGEN erst
// zum Schluss, angekündigt als „was ich über <Bank> noch lernen möchte". Die
// Befunde (Ausschluss / Vorbehalt / Hinweis) gehen mit dem Abschluss an
// fallchat-status.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { Icon } from '@iconify/react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

import { useAuth } from '@/hooks/useAuth';
import {
  bankAussageSpeichern,
  strategieBankmatchLaden
} from '@/moduleNativ/antragsturbo/datenquelle';
import { suiteAbruf } from '@/moduleNativ/dashboard/suiteAbruf';
import { liesPfad, schreibePfad } from '../../feldWerkzeuge';
import { scrolleZuFeld, useMarkierung } from '../../markierung';
import { bankNamenAusAngeboten, nachforderungen } from '../angebote/angebotsAnforderungen';
import useAngebotsScoring from '../angebote/useAngebotsScoring';
import {
  befundZeile,
  befundZusammenfassung,
  fallAntwortAusText,
  fallAntwortText,
  fallBefund,
  istKatalogFrage,
  katalogAuswertung
} from './bankKatalogFragen';
import { fallProfil } from './fallProfil';
import { istUnnoetigMarkierung } from './frageRegeln';
import {
  WISSEN_STATUS,
  frageSchluessel,
  fragenFuer,
  istWissensfrage,
  katalogFrage,
  kiFehlschlag,
  wissenBestaetigung
} from './offeneFelder';

const ZWECK_LABEL = {
  KAUF: 'Kauf',
  NEUBAU: 'Neubau',
  ANSCHLUSSFINANZIERUNG: 'Anschlussfinanzierung',
  MODERNISIERUNG_UMBAU_ANBAU: 'Modernisierung',
  KAPITALBESCHAFFUNG: 'Kapitalbeschaffung'
};

/** Mongo-ObjectId (nur solche Bank-IDs kennt strategie-bankmatch). */
const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** Umfeldwerte eines Feldes (Geschwister im selben Objekt) — Kontext für Bibis Vorschlag. */
function umfeld(daten, pfad) {
  if (!pfad) return null; // Wissensfrage: kein Feld, kein Umfeld
  const eltern = pfad.split('.').slice(0, -1).join('.');
  const obj = liesPfad(daten, eltern);
  if (!obj || typeof obj !== 'object') return null;
  const flach = {};
  for (const [k, v] of Object.entries(obj)) if (v !== null && typeof v !== 'object') flach[k] = v;

  return Object.keys(flach).length ? flach : null;
}

/** Logo-URL über die Bibi-Auflösungskette (Marken-SVG → Favicon → Initialen). */
function logoUrlFuer(bank) {
  if (!bank) return '';
  if (bank.logoUrl) return bank.logoUrl;
  if (bank.bankId) return `/api/bibi/banken/logo?bankId=${encodeURIComponent(bank.bankId)}`;
  if (bank.bankName) return `/api/bibi/banken/logo?name=${encodeURIComponent(bank.bankName)}`;

  return '';
}

export default function FallChat({
  fallId,
  fallnummer = '',
  bankName = '',
  gemerkteAngebote = [],
  turboAnpassungen: turboAnpassungenProp = []
}) {
  const router = useRouter();
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const { markiere, entferne } = useMarkierung();
  const autoOffen = String(router?.query?.chat ?? '') === '1';
  const [offen, setOffen] = useState(autoOffen);
  const [nachrichten, setNachrichten] = useState([]); // { rolle: 'bibi'|'vermittler', text }
  const [eingabe, setEingabe] = useState('');
  const [laden, setLaden] = useState(false);
  const [fehler, setFehler] = useState('');
  const [index, setIndex] = useState(0);
  const [uebersprungen, setUebersprungen] = useState(() => new Set());
  const [erledigt, setErledigt] = useState(() => new Set());
  const [regeln, setRegeln] = useState([]);
  const [fallBank, setFallBank] = useState(null); // Bank der Turbo-Variante (Server)
  const [turboAnpassungen, setTurboAnpassungen] = useState(turboAnpassungenProp);
  const [bankLaedt, setBankLaedt] = useState(true);
  // Strategie-Wissensfragen der Bank (S7): offeneFragen aus strategie-bankmatch,
  // `schluessel` = für welchen Fall/welche Bank sie geladen wurden.
  // `katalog` = Kriterienkatalog der Bank (bankKatalog) → Fallfragen/Befunde.
  const [wissen, setWissen] = useState({ schluessel: '', fragen: [], bankId: '', katalog: [] });
  const [befunde, setBefunde] = useState([]); // Befunde aus beantworteten Katalogfragen
  const angekuendigt = useRef({ akte: '', lernen: '' }); // Befunde/Lernblock je Bank einmal
  const gefragt = useRef(''); // pfad, zu dem die aktuelle Frage gestellt wurde
  // KI-Fehlversuche zur zuletzt gescheiterten Frage (kiFehlschlag) — höchstens
  // ein Wiederholungsversuch je Feldfrage, dann Katalogfrage.
  const kiStand = useRef({ schluessel: '', fehlversuche: 0 });
  const gescrollt = useRef(''); // pfad, zu dem zuletzt gescrollt wurde (nicht bei jedem Tastendruck)
  const listeRef = useRef(null);

  // ── Bank des Falls: Turbo-Variante (Server) → Angebotsmerkung (Browser) ───
  useEffect(() => {
    if (!fallId) return undefined;
    let abgebrochen = false;
    setBankLaedt(true);
    suiteAbruf(`/api/pro/fall-bank?fallId=${encodeURIComponent(String(fallId))}`)
      .then((d) => {
        if (abgebrochen) return;
        setFallBank(d?.bank ?? null);
        if (Array.isArray(d?.turboAnpassungen) && d.turboAnpassungen.length) {
          setTurboAnpassungen(d.turboAnpassungen);
        }
      })
      .catch(() => {
        if (!abgebrochen) setFallBank(null);
      })
      .finally(() => {
        if (!abgebrochen) setBankLaedt(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [fallId]);

  const gemerkteBanken = useMemo(() => bankNamenAusAngeboten(gemerkteAngebote), [gemerkteAngebote]);
  const bank = useMemo(() => {
    if (fallBank?.bankName) return fallBank;
    const name = bankName || gemerkteBanken[0] || '';

    return name ? { bankId: '', bankName: name, quelle: 'gemerkt' } : null;
  }, [fallBank, bankName, gemerkteBanken]);
  const weitereBanken = useMemo(
    () =>
      gemerkteBanken.filter((n) => n.toLowerCase() !== String(bank?.bankName ?? '').toLowerCase()),
    [gemerkteBanken, bank]
  );

  // ── Strategie-Wissensfragen der Bank (S7) — nur im Bankcheck ────────────
  // Der Schlüssel entsteht synchron im Render: solange er nicht zum geladenen
  // Stand passt, gilt „lädt" — so fragt Bibi nicht schon Pflichtfelder, bevor
  // die (vorne einsortierten) Wissensfragen da sind.
  const wissenBankId = OBJECT_ID.test(String(bank?.bankId ?? '')) ? String(bank.bankId) : '';
  const wissenBankName = String(bank?.bankName ?? '');
  const wissenSchluessel =
    fallId && !bankLaedt && wissenBankName ? `${fallId}|${wissenBankId}|${wissenBankName}` : '';
  const wissenLaedt = Boolean(wissenSchluessel) && wissen.schluessel !== wissenSchluessel;
  useEffect(() => {
    if (!wissenSchluessel) return undefined;
    let abgebrochen = false;
    strategieBankmatchLaden(String(fallId), wissenBankId, wissenBankId ? '' : wissenBankName)
      .then((d) => {
        if (abgebrochen) return;
        setWissen({
          schluessel: wissenSchluessel,
          fragen: Array.isArray(d?.data?.offeneFragen) ? d.data.offeneFragen : [],
          bankId: String(d?.data?.bank?.bankId ?? wissenBankId ?? ''),
          katalog: Array.isArray(d?.data?.bankKatalog) ? d.data.bankKatalog : []
        });
      })
      .catch(() => {
        // Bank ohne Bibi-Profil/Route nicht erreichbar: Bankcheck läuft ohne Wissensfragen.
        if (!abgebrochen) {
          setWissen({ schluessel: wissenSchluessel, fragen: [], bankId: '', katalog: [] });
        }
      });

    return () => {
      abgebrochen = true;
    };
  }, [wissenSchluessel, fallId, wissenBankId, wissenBankName]);

  // ── Annahmescoring der Bank → Nachforderungen (bankspezifische Fragen) ────
  const scoringListe = useMemo(
    () => (bank?.bankName ? [{ bankName: bank.bankName }] : []),
    [bank?.bankName]
  );
  const { scoring } = useAngebotsScoring(applicantData, scoringListe);
  const bankNachforderungen = useMemo(() => nachforderungen(scoring), [scoring]);

  // ── Gelernte Ausschlüsse des Mandanten ────────────────────────────────────
  useEffect(() => {
    let abgebrochen = false;
    suiteAbruf('/api/pro/fallchat-regeln')
      .then((d) => {
        if (!abgebrochen && Array.isArray(d?.regeln)) setRegeln(d.regeln);
      })
      .catch(() => {});

    return () => {
      abgebrochen = true;
    };
  }, []);

  // Katalog × Akte → Fallfragen, Befunde aus der Akte, Lernfragen (01.10.2026).
  const wissenAktuell = wissen.schluessel === wissenSchluessel;
  const katalog = useMemo(
    () =>
      katalogAuswertung(applicantData, wissenAktuell ? wissen.katalog : [], bank?.bankName ?? ''),
    [applicantData, wissenAktuell, wissen.katalog, bank?.bankName]
  );

  // Offene Felder — immer frisch aus den aktuellen Daten; erledigte/übersprungene
  // fallen heraus. OHNE Bank ist die Liste leer (fragenFuer).
  const felder = useMemo(() => {
    const alle = fragenFuer(applicantData, {
      bank,
      nachforderungen: bankNachforderungen,
      turboAnpassungen,
      regeln,
      strategieFragen: wissenAktuell ? wissen.fragen : [],
      katalogFragen: katalog.fragen,
      lernfragen: katalog.lernfragen
    });

    return alle.filter((f) => {
      const k = frageSchluessel(f);

      return !erledigt.has(k) && !uebersprungen.has(k);
    });
  }, [
    applicantData,
    bank,
    bankNachforderungen,
    turboAnpassungen,
    regeln,
    wissen,
    wissenAktuell,
    katalog,
    erledigt,
    uebersprungen
  ]);
  const aktuell = felder[Math.min(index, Math.max(felder.length - 1, 0))] ?? null;
  const aktuellIstWissen = istWissensfrage(aktuell);
  const aktuellIstKatalog = istKatalogFrage(aktuell);
  const anzahlWissen = felder.filter(istWissensfrage).length;
  const anzahlKatalog = felder.filter(istKatalogFrage).length;
  // Alle Befunde: aus der Akte (ohne Frage) + aus beantworteten Katalogfragen.
  const alleBefunde = useMemo(() => [...katalog.befunde, ...befunde], [katalog.befunde, befunde]);

  // Alle offenen Felder blau markieren, das aktuelle kräftiger; dorthin scrollen.
  // Wissensfragen haben kein Feld — keine Markierung.
  useEffect(() => {
    if (!offen) return;
    for (const f of felder) {
      if (!f.pfad) continue;
      markiere(
        f.pfad,
        aktuell?.pfad === f.pfad ? 'aktiv' : 'offen',
        f.grund || `Bibi fragt für ${f.bank}: ${f.label}`
      );
    }
    if (aktuell?.pfad && gescrollt.current !== aktuell.pfad) {
      gescrollt.current = aktuell.pfad;
      scrolleZuFeld(aktuell.pfad);
    }
  }, [offen, felder, aktuell?.pfad, markiere]);

  const profil = useMemo(() => fallProfil(applicantData), [applicantData]);

  const kontext = useMemo(
    () => ({
      fallnummer,
      name: [
        liesPfad(
          applicantData,
          'households.0.applicants.firstApplicant.personData.person.firstName'
        ),
        liesPfad(applicantData, 'households.0.applicants.firstApplicant.personData.person.lastName')
      ]
        .filter(Boolean)
        .join(' '),
      zweck: ZWECK_LABEL[liesPfad(applicantData, 'financeRequirement.finPurpose.@type')] ?? '',
      bank,
      bankName: bank?.bankName ?? '',
      profil,
      nachforderungen: bankNachforderungen.map((n) => n.label),
      offen: felder.length
    }),
    [applicantData, fallnummer, bank, profil, bankNachforderungen, felder.length]
  );

  const anhaengen = (rolle, text) => setNachrichten((alt) => [...alt, { rolle, text }]);

  const frageStellen = useCallback(
    async (feld) => {
      if (!feld) return;
      const schluessel = frageSchluessel(feld);
      if (gefragt.current === schluessel) return;
      gefragt.current = schluessel;
      const bankKey = String(feld.bank ?? '');
      // Was die Akte zum Bankkatalog schon belegt — einmal je Bank, vor der ersten Frage.
      if (bankKey && katalog.befunde.length && angekuendigt.current.akte !== bankKey) {
        angekuendigt.current.akte = bankKey;
        anhaengen(
          'bibi',
          `Abgleich mit dem Katalog von ${bankKey} — aus der Akte sehe ich schon:\n${katalog.befunde
            .map((b) => befundZeile(bankKey, b))
            .join('\n')}`
        );
      }
      // Katalog-Fallfrage: steht fertig im Katalog, keine KI nötig (Ja/Nein).
      if (istKatalogFrage(feld)) {
        anhaengen('bibi', `${feld.frage}\n${feld.grund}`);

        return;
      }
      // Lernfragen kommen zum Schluss — einmal ankündigen, damit sie niemand als Fallfrage liest.
      if (istWissensfrage(feld) && angekuendigt.current.lernen !== bankKey) {
        angekuendigt.current.lernen = bankKey;
        const n = felder.filter(istWissensfrage).length;
        anhaengen(
          'bibi',
          `Die Fragen zum Fall sind durch. Zum Schluss noch ${n === 1 ? 'eine Frage' : `${n} Fragen`}, die ich über ${bankKey || 'die Bank'} lernen möchte — dazu steht nichts im Katalog. Ihre Antwort gilt danach für alle Fälle bei ${bankKey || 'der Bank'}; „Überspringen" ist völlig in Ordnung.`
        );
      }
      setLaden(true);
      setFehler('');
      try {
        const d = await suiteAbruf('/api/pro/fallchat', {
          method: 'POST',
          body: {
            schritt: 'frage',
            feld,
            kontext: { ...kontext, bekannt: umfeld(applicantData, feld.pfad) },
            verlauf: nachrichten.slice(-8)
          }
        });
        kiStand.current = { schluessel: '', fehlversuche: 0 }; // KI antwortet wieder
        if (istWissensfrage(feld)) {
          // Bankwissen: Auswahl statt Feldwert, kein Vorschlag (die Bank hat keine Aussage).
          anhaengen('bibi', katalogFrage(feld, d));
        } else {
          const text = `${d?.frage ?? `Bitte geben Sie „${feld.label}" an.`}${d?.vorschlag ? ` Vorschlag: ${d.vorschlag}` : ''}${d?.hinweis ? `\n${d.hinweis}` : ''}`;
          anhaengen('bibi', text);
          if (d?.vorschlag) setEingabe(String(d.vorschlag));
        }
      } catch (e) {
        // gefragt.current bleibt auf dem Feld: Sonst löst setLaden(false) den
        // Auto-Frage-Effekt sofort neu aus → Endlosschleife aus Fehler und
        // „Bibi denkt …" (so geflackert im Grundcheck ohne Bank, 18.09.2026).
        // Wissensfragen stehen im Katalog und werden ohne KI gestellt; Feldfragen
        // bekommen die schlichte Katalogfrage, der Fehlertext bleibt sichtbar.
        if (istWissensfrage(feld)) {
          // Frage steht im Katalog — ohne KI gestellt, statt den Bankcheck anzuhalten.
          anhaengen('bibi', katalogFrage(feld));
        } else {
          // Feldfrage: genau EIN zweiter Versuch — der Schlüssel wird freigegeben,
          // der Frage-Effekt ruft erneut, sobald `laden` fällt. Scheitert auch der,
          // bleibt `gefragt` gesetzt (sonst fragte der Effekt in einer Schleife),
          // die Frage kommt aus dem Katalog und der Fehler steht einmal als Hinweis.
          kiStand.current = kiFehlschlag(kiStand.current, schluessel);
          if (kiStand.current.wiederholen) {
            gefragt.current = '';
          } else {
            anhaengen('bibi', katalogFrage(feld));
            setFehler(
              `${e?.message ?? 'Bibi ist gerade nicht erreichbar.'} — Frage ohne KI aus dem Katalog gestellt.`
            );
          }
        }
      }
      setLaden(false);
    },
    [applicantData, kontext, nachrichten, katalog.befunde, felder]
  );

  // Nächste Frage automatisch, wenn der Chat offen ist und ein Feld anliegt.
  useEffect(() => {
    if (!offen || laden || bankLaedt || wissenLaedt) return;
    // Ohne Bank läuft der Bibi-GRUNDCHECK (bankneutrale Pflichtangaben).
    if (!aktuell) {
      if (nachrichten.length && gefragt.current !== '__fertig__') {
        gefragt.current = '__fertig__';
        // Zähler inkl. Wissensfragen (Schlüssel `wissen:<kriterium>`).
        const erledigtListe = [...erledigt];
        const fragen = {
          felder: erledigtListe.filter((k) => !/^(wissen|katalog):/.test(k)).length,
          katalog: erledigtListe.filter((k) => k.startsWith('katalog:')).length,
          wissen: erledigtListe.filter((k) => k.startsWith('wissen:')).length,
          uebersprungen: uebersprungen.size
        };
        const zusammenfassung = bank ? befundZusammenfassung(bank.bankName, alleBefunde) : '';
        anhaengen(
          'bibi',
          bank
            ? `Bankcheck ${bank.bankName} abgeschlossen${fragen.wissen ? ` — ${fragen.wissen} Bankwissen-Frage${fragen.wissen === 1 ? '' : 'n'} gelernt` : ''}.\n${zusammenfassung || `Laut Katalog von ${bank.bankName} spricht nichts gegen den Fall.`}\nBitte die blau markierten Felder prüfen und den Fall speichern.`
            : 'Grundcheck abgeschlossen — „Varianten planen" ist jetzt frei. Bitte die blau markierten Felder prüfen und den Fall speichern.'
        );
        // Abschluss in der TurboAkte vermerken — Antragsarena (Arena-Check) und
        // die Ablauf-Führung im Modul warten darauf (Martin 12.09.2026: Arena
        // erst nach dem Vollständigkeitschat).
        suiteAbruf('/api/antragsturbo/fallchat-status', {
          method: 'POST',
          body: {
            caseId: fallId,
            stufe: bank ? 'bank' : 'grund',
            bankName: bank?.bankName ?? '',
            fragen,
            ...(bank ? { befunde: alleBefunde } : {})
          }
        }).catch(() => {});
      }

      return;
    }
    frageStellen(aktuell);
  }, [
    offen,
    aktuell,
    laden,
    bankLaedt,
    wissenLaedt,
    bank,
    frageStellen,
    nachrichten.length,
    erledigt,
    uebersprungen,
    fallId,
    alleBefunde
  ]);

  useEffect(() => {
    listeRef.current?.scrollTo?.({ top: listeRef.current.scrollHeight });
  }, [nachrichten.length]);

  /** Gelernte Regel übernehmen: Feld raus, Markierung weg, Bestätigung anzeigen. */
  const regelUebernehmen = (d, feld) => {
    if (d?.regel)
      setRegeln((alt) => [d.regel, ...alt.filter((r) => String(r._id) !== String(d.regel._id))]);
    if (feld.pfad) entferne(feld.pfad);
    setErledigt((alt) => new Set([...alt, frageSchluessel(feld)]));
    anhaengen('bibi', d?.text || 'Verstanden — diese Frage stelle ich nicht mehr.');
    gefragt.current = '';
  };

  /**
   * Antwort auf eine WISSENSFRAGE: Auswahl (status) und/oder Freitext. Ohne
   * Auswahl normalisiert Bibi den Freitext (unklar → Rückfrage). Gespeichert
   * wird die Bankaussage über POST /api/antragsturbo/strategie-bankmatch.
   */
  const wissenAntworten = async ({ status = '', text = '' } = {}) => {
    const feld = aktuell;
    if (!istWissensfrage(feld) || laden || !bank) return;
    const freitext = String(text ?? '').trim();
    if (!status && !freitext) return;
    const option = (feld.optionen ?? []).find((o) => o.wert === status);
    anhaengen(
      'vermittler',
      option ? `${option.label}${freitext ? ` — ${freitext}` : ''}` : freitext
    );
    setEingabe('');
    setLaden(true);
    setFehler('');
    try {
      let st = status;
      let bedingung = freitext;
      if (!WISSEN_STATUS.includes(st)) {
        const d = await suiteAbruf('/api/pro/fallchat', {
          method: 'POST',
          body: {
            schritt: 'antwort',
            feld,
            antwort: freitext,
            daten: applicantData,
            kontext,
            verlauf: nachrichten.slice(-8)
          }
        });
        if (d?.gelernt) {
          regelUebernehmen(d, feld);

          return;
        }
        if (d?.unklar || !WISSEN_STATUS.includes(d?.wert)) {
          anhaengen(
            'bibi',
            d?.rueckfrage ||
              `Das konnte ich nicht sicher zuordnen — ist „${feld.label}" bei ${bank.bankName} machbar, vorbehaltlich oder nicht machbar?`
          );

          return;
        }
        st = d.wert;
        bedingung = String(d?.bedingung ?? '').trim();
      }
      const bankId = wissen.bankId || wissenBankId;
      if (!bankId) {
        throw new Error(
          `${bank.bankName} ist in Bibis Bankliste nicht eindeutig zugeordnet — Aussage nicht gespeichert.`
        );
      }
      let r;
      try {
        r = await bankAussageSpeichern(fallId, bankId, {
          kriterium: feld.kriterium,
          status: st,
          text: freitext
        });
      } catch (e) {
        // 400 = Kriterium nicht im EP2-Vokabular o. ä. — nicht blockieren, weiter.
        if (e?.status === 400) {
          setUebersprungen((alt) => new Set([...alt, frageSchluessel(feld)]));
          anhaengen('bibi', `Nicht vermerkt: ${e.message} Ich gehe zur nächsten Frage.`);
          gefragt.current = '';

          return;
        }
        throw e;
      }
      setWissen((alt) => ({
        ...alt,
        ...(Array.isArray(r?.data?.offeneFragen) ? { fragen: r.data.offeneFragen } : {}),
        ...(Array.isArray(r?.data?.bankKatalog) ? { katalog: r.data.bankKatalog } : {})
      }));
      setErledigt((alt) => new Set([...alt, frageSchluessel(feld)]));
      anhaengen('bibi', wissenBestaetigung(bank.bankName, feld.kriterium, st, bedingung));
      gefragt.current = '';
    } catch (e) {
      setFehler(e?.message ?? 'Bankaussage konnte nicht gespeichert werden.');
    } finally {
      setLaden(false);
    }
  };

  /**
   * Antwort auf eine KATALOG-FALLFRAGE: Ja/Nein per Knopf oder Freitext
   * (deterministisch, ohne KI). Ja → Befund mit Banktext; Freitext mit
   * „unnötig" → Lernregel wie bei Feldfragen.
   */
  const fallAntworten = async ({ wert = '', text = '' } = {}) => {
    const feld = aktuell;
    if (!istKatalogFrage(feld) || laden) return;
    const freitext = String(text ?? '').trim();
    const antwort = wert || fallAntwortAusText(freitext);
    if (!antwort) {
      if (istUnnoetigMarkierung(freitext)) {
        await unnoetig();

        return;
      }
      anhaengen('vermittler', freitext);
      setEingabe('');
      anhaengen('bibi', `Bitte kurz mit Ja oder Nein antworten — ${feld.frage}`);

      return;
    }
    // Freitext „Ja, seit März" → Notiz „seit März"; beim Knopf ist der ganze Text Notiz.
    const notiz = wert ? freitext : freitext.replace(/^\S+[\s,:;—-]*/, '');
    const option = (feld.optionen ?? []).find((o) => o.wert === antwort);
    anhaengen('vermittler', `${option?.label ?? antwort}${notiz ? ` — ${notiz}` : ''}`);
    setEingabe('');
    const befund = fallBefund(feld, antwort, notiz);
    if (befund) {
      setBefunde((alt) => [...alt.filter((b) => b.kriterium !== befund.kriterium), befund]);
    }
    setErledigt((alt) => new Set([...alt, frageSchluessel(feld)]));
    anhaengen('bibi', fallAntwortText(bank?.bankName ?? '', feld, antwort, notiz));
    gefragt.current = '';
  };

  const antworten = async () => {
    const text = eingabe.trim();
    if (!text || !aktuell || laden) return;
    if (istWissensfrage(aktuell)) {
      await wissenAntworten({ text });

      return;
    }
    if (istKatalogFrage(aktuell)) {
      await fallAntworten({ text });

      return;
    }
    anhaengen('vermittler', text);
    setEingabe('');
    setLaden(true);
    setFehler('');
    try {
      const d = await suiteAbruf('/api/pro/fallchat', {
        method: 'POST',
        body: {
          schritt: 'antwort',
          feld: aktuell,
          antwort: text,
          daten: applicantData,
          kontext: { ...kontext, bekannt: umfeld(applicantData, aktuell.pfad) },
          verlauf: nachrichten.slice(-8)
        }
      });
      if (d?.gelernt) {
        regelUebernehmen(d, aktuell);
      } else if (d?.unklar || d?.wert === null || d?.wert === undefined || d?.wert === '') {
        anhaengen(
          'bibi',
          d?.rueckfrage ||
            'Das konnte ich nicht sicher zuordnen — können Sie es anders formulieren?'
        );
      } else {
        const pfad = aktuell.pfad;
        // Schreiben in die Pro-Akte: derselbe Weg wie eine Handeingabe
        // (ProAkteNativ.aendere) — Autosave der Fallseite übernimmt.
        setApplicantData((prev) => schreibePfad(prev, pfad, d.wert));
        setFormDirty(true);
        markiere(
          pfad,
          'gesetzt',
          d?.begruendung || `Im Bibi-Fallchat für ${aktuell.bank} gesetzt.`
        );
        setErledigt((alt) => new Set([...alt, pfad]));
        anhaengen(
          'bibi',
          `✓ ${aktuell.label}: ${d?.anzeige ?? String(d.wert)}${d?.begruendung ? ` — ${d.begruendung}` : ''}`
        );
        gefragt.current = '';
      }
    } catch (e) {
      setFehler(e?.message ?? 'Antwort konnte nicht verarbeitet werden.');
    }
    setLaden(false);
  };

  /** Knopf „Unnötig": Bibi lernt die Regel ohne KI-Aufruf. */
  const unnoetig = async () => {
    if (!aktuell || laden) return;
    const feld = aktuell;
    anhaengen('vermittler', `(„${feld.label}" als unnötige Frage markiert)`);
    setLaden(true);
    setFehler('');
    try {
      const d = await suiteAbruf('/api/pro/fallchat', {
        method: 'POST',
        body: {
          schritt: 'unnoetig',
          feld,
          antwort: eingabe.trim(),
          daten: applicantData,
          kontext: { fallnummer }
        }
      });
      setEingabe('');
      regelUebernehmen(d, feld);
    } catch (e) {
      setFehler(e?.message ?? 'Regel konnte nicht gelernt werden.');
    }
    setLaden(false);
  };

  const ueberspringen = () => {
    if (!aktuell) return;
    setUebersprungen((alt) => new Set([...alt, frageSchluessel(aktuell)]));
    anhaengen('vermittler', `(„${aktuell.label}" übersprungen)`);
    gefragt.current = '';
  };

  const zuruecksetzen = () => {
    for (const p of uebersprungen) if (!/^(wissen|katalog):/.test(p)) entferne(p);
    setUebersprungen(new Set());
    setIndex(0);
    gefragt.current = '';
  };

  const logo = logoUrlFuer(bank);
  const kopfTitel = bank?.bankName
    ? `Bibi-Fallchat · ${bank.bankName}`
    : 'Bibi-Fallchat · keine Bank gewählt';

  return (
    <Box
      sx={{
        mb: 3,
        border: '2px solid #42a5f5',
        borderRadius: '8px',
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        sx={{ px: 2, py: 1.25, cursor: 'pointer', bgcolor: 'rgba(66,165,245,0.08)' }}
        onClick={() => setOffen((o) => !o)}
      >
        {/* Banklogo IMMER im Header (Martin 14.09.2026) — ohne Bank der Platzhalter. */}
        <Tooltip
          title={
            bank?.bankName
              ? `${bank.bankName}${bank.quelle === 'variante' ? ' (Turbo-Bankvariante)' : ' (aus der Angebotsmerkung)'}`
              : 'Noch keine Bank am Fall — Angebot merken oder Turbo-Variante öffnen'
          }
          arrow
        >
          <Avatar
            variant="rounded"
            src={logo || undefined}
            alt={bank?.bankName || 'Keine Bank'}
            imgProps={{ style: { objectFit: 'contain' } }}
            sx={{
              width: 34,
              height: 34,
              bgcolor: bank ? '#fff' : 'rgba(0,0,0,0.08)',
              border: '1px solid rgba(0,0,0,0.12)',
              fontSize: 14,
              color: 'text.secondary'
            }}
          >
            {bankLaedt ? (
              <CircularProgress size={14} />
            ) : (
              <Icon icon="tabler:building-bank" width={18} />
            )}
          </Avatar>
        </Tooltip>
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography fontWeight={700} fontSize={13.5} noWrap>
            {kopfTitel}
          </Typography>
          {weitereBanken.length ? (
            <Typography fontSize={12.5} color="text.secondary" noWrap>
              {`weitere gemerkte Banken: ${weitereBanken.join(', ')}`}
            </Typography>
          ) : null}
        </Stack>
        <Chip
          size="small"
          label={
            !bank
              ? 'Grundcheck'
              : felder.length
                ? `${felder.length} offene Frage${felder.length === 1 ? '' : 'n'}${anzahlKatalog ? ` · ${anzahlKatalog} Katalog` : ''}${anzahlWissen ? ` · ${anzahlWissen} zum Lernen` : ''}`
                : 'vollständig'
          }
          color={felder.length ? 'primary' : 'success'}
          variant="outlined"
        />
        <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={18} />
      </Stack>
      <Collapse in={offen}>
        <Box ref={listeRef} sx={{ maxHeight: 340, overflowY: 'auto', px: 2, py: 1.5 }}>
          {!bank && !bankLaedt ? (
            <Typography fontSize={14} color="text.secondary">
              {
                'Grundcheck: Ich frage die bankneutralen Pflichtangaben ab — danach ist „Varianten planen" in der Antragsarena frei. Den Bankcheck (Sonderangaben einer Bank) starte ich, sobald Sie eine Turbo-Bankvariante öffnen oder ein Angebot merken.'
              }
            </Typography>
          ) : null}
          {bank && !nachrichten.length && !laden ? (
            <Typography fontSize={14} color="text.secondary">
              {`Ich prüfe den Fall gegen den Katalog von ${bank.bankName}${anzahlKatalog ? ` (${anzahlKatalog} Frage${anzahlKatalog === 1 ? '' : 'n'} zum Fall)` : ''} und gehe danach die offenen Angaben durch — das gerade gefragte Feld ist in der Akte kräftig blau markiert, die übrigen offenen hellblau. Antworten schreibe ich direkt in die Akte.${anzahlWissen ? ` Zum Schluss stelle ich ${anzahlWissen} Frage${anzahlWissen === 1 ? '' : 'n'}, die ich über ${bank.bankName} noch lernen möchte.` : ''}`}
            </Typography>
          ) : null}
          {nachrichten.map((n, i) => (
            <Box
              key={`n${i}`}
              sx={{
                display: 'flex',
                justifyContent: n.rolle === 'bibi' ? 'flex-start' : 'flex-end',
                mb: 1
              }}
            >
              <Box
                sx={{
                  maxWidth: '90%',
                  px: 1.5,
                  py: 1,
                  borderRadius: '10px',
                  fontSize: 14,
                  whiteSpace: 'pre-wrap',
                  bgcolor: n.rolle === 'bibi' ? 'rgba(66,165,245,0.12)' : 'rgba(0,0,0,0.05)'
                }}
              >
                {n.text}
              </Box>
            </Box>
          ))}
          {laden ? (
            <Stack direction="row" alignItems="center" gap={1} sx={{ py: 0.5 }}>
              <CircularProgress size={14} />
              <Typography fontSize={13.5} color="text.secondary">
                Bibi denkt …
              </Typography>
            </Stack>
          ) : null}
          {fehler ? (
            <Typography fontSize={13.5} color="error.main" sx={{ mt: 0.5 }}>
              {fehler}
            </Typography>
          ) : null}
        </Box>
        <Stack
          direction="row"
          gap={1}
          sx={{ px: 2, pb: 1.5 }}
          alignItems="flex-end"
          flexWrap="wrap"
        >
          {aktuellIstKatalog ? (
            <Stack direction="row" gap={0.75} flexWrap="wrap" sx={{ flex: '1 1 100%' }}>
              {(aktuell.optionen ?? []).map((o) => (
                <Button
                  key={o.wert}
                  size="small"
                  variant="outlined"
                  color={
                    o.wert === 'NEIN'
                      ? 'success'
                      : aktuell.bankStatus === 'NICHT_MACHBAR'
                        ? 'error'
                        : 'warning'
                  }
                  disabled={laden}
                  onClick={() => fallAntworten({ wert: o.wert, text: eingabe })}
                >
                  {o.label}
                </Button>
              ))}
            </Stack>
          ) : null}
          {aktuellIstWissen ? (
            <Stack direction="row" gap={0.75} flexWrap="wrap" sx={{ flex: '1 1 100%' }}>
              {(aktuell.optionen ?? []).map((o) => (
                <Button
                  key={o.wert}
                  size="small"
                  variant="outlined"
                  color={
                    o.wert === 'MACHBAR'
                      ? 'success'
                      : o.wert === 'NICHT_MACHBAR'
                        ? 'error'
                        : 'warning'
                  }
                  disabled={laden}
                  onClick={() => wissenAntworten({ status: o.wert, text: eingabe })}
                >
                  {o.label}
                </Button>
              ))}
            </Stack>
          ) : null}
          <TextField
            size="small"
            fullWidth
            multiline
            maxRows={3}
            placeholder={
              aktuellIstKatalog
                ? 'Ja / Nein — gern mit Erläuterung …'
                : aktuellIstWissen
                  ? `Bedingungen zu „${aktuell.label}" (optional) — oder frei antworten …`
                  : aktuell
                    ? `Antwort zu „${aktuell.label}" …`
                    : bank
                      ? 'Keine offenen Angaben.'
                      : 'Grundcheck vollständig — keine offenen Pflichtangaben.'
            }
            value={eingabe}
            disabled={!aktuell || laden}
            onChange={(e) => setEingabe(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                antworten();
              }
            }}
            sx={{ flex: '1 1 100%' }}
          />
          <Button
            size="small"
            variant="contained"
            disabled={!aktuell || laden || !eingabe.trim()}
            onClick={antworten}
          >
            Senden
          </Button>
          <Button size="small" variant="text" disabled={!aktuell || laden} onClick={ueberspringen}>
            Überspringen
          </Button>
          <Tooltip
            title={
              aktuellIstWissen
                ? 'Bibi lernt: diese Bankwissen-Frage in Ihrem Betrieb nicht mehr stellen (bei keiner Bank)'
                : aktuellIstKatalog
                  ? 'Bibi lernt: diese Katalogfrage in Ihrem Betrieb nicht mehr stellen (bei keiner Bank)'
                  : 'Bibi lernt: diese Frage in Ihrem Betrieb nicht mehr stellen (für diese Beschäftigungsart)'
            }
            arrow
          >
            <span>
              <Button
                size="small"
                variant="text"
                color="warning"
                disabled={!aktuell || laden}
                onClick={unnoetig}
                startIcon={<Icon icon="tabler:mood-confuzed" width={16} />}
              >
                Unnötig
              </Button>
            </span>
          </Tooltip>
          {uebersprungen.size ? (
            <Button size="small" variant="text" onClick={zuruecksetzen}>
              Übersprungene ({uebersprungen.size})
            </Button>
          ) : null}
        </Stack>
      </Collapse>
    </Box>
  );
}
