// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Bibi fragen (sprechendes Maskottchen + KI-Chat).
//
// Nativer Port von easyhypo/pages/bibi-avatar.jsx als Bereich des Bibi-Moduls.
// Der Integrations-Agent hängt diese Komponente als Tab „Bibi fragen" in die
// Bibi-ContextBar (Vorschlag: ganz vorn, vor „Wissen").
//
// Ablauf einer Frage:
//   Spracheingabe (Web Speech API) oder Text
//     → POST /api/bibi/chat   (Persona + Bibi-Wissen serverseitig)
//     → optional POST /api/bibi/speak (Vertonung + Viseme-Spur)
//     → Avatar bewegt Mund und Körper synchron zum Audio.
//
// Zustandsautomat: status ∈ 'bereit' | 'hoert' | 'denkt' | 'spricht'
//   Mikro-Klick      bereit → hoert
//   Stop/onend       hoert  → bereit
//   frage()                 → denkt
//   Vertonung ok     denkt  → spricht
//   audio onEnded    spricht→ bereit
//   jeder Fehler            → bereit
//
// Datenhaltung: KEINE. Der Verlauf lebt im React-State (verlauf) plus
// verlaufRef als Spiegel für die Sprach-Callbacks; ein Reload löscht ihn.
// Bewusst so übernommen — es wird kein Kunden-/Personenbezug persistiert.
// Ebenso die Kalibrierung: kein localStorage (Suite-Bauregel), sitzungslokal.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import BibiAvatar from './BibiAvatar';
import GespraechsPanel from './GespraechsPanel';
import { frageStellen, textVertonen } from './datenquelle';
import {
  baueLabels,
  baueStatusTexte,
  DEFAULT_CAL,
  FARBEN,
  FEHLER,
  STIMME_STANDARD_AN
} from './konstanten';

export default function AvatarBereich() {
  // Wunschname des Vermittlers (Standard 'Bibi') — steckt in Statuszeile,
  // Leertext des Verlaufs und der Bildbeschriftung des Avatars.
  const { name: biberName } = useBiberName();

  const [verlauf, setVerlauf] = useState([]);
  const [eingabe, setEingabe] = useState('');
  const [status, setStatus] = useState('bereit'); // bereit | hoert | denkt | spricht
  const [fehler, setFehler] = useState('');
  const [visemes, setVisemes] = useState([]);
  const [kalibrieren, setKalibrieren] = useState(false);
  const [mikroMoeglich, setMikroMoeglich] = useState(false);
  const [stimmeAn, setStimmeAn] = useState(STIMME_STANDARD_AN);
  const [cal, setCal] = useState(DEFAULT_CAL);

  const audioRef = useRef(null);
  const erkennerRef = useRef(null);
  const verlaufRef = useRef([]);
  const statusRef = useRef('bereit');
  const stimmeRef = useRef(STIMME_STANDARD_AN);

  useEffect(() => {
    verlaufRef.current = verlauf;
  }, [verlauf]);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  useEffect(() => {
    stimmeRef.current = stimmeAn;
  }, [stimmeAn]);

  /**
   * Eine Frage abschicken.
   *
   * Liest Verlauf/Status/Stimme über Refs, damit die einmal aufgebauten
   * Spracherkenner-Callbacks nicht auf einer veralteten Closure sitzen.
   */
  const frage = useCallback(async (text) => {
    const frageText = String(text ?? '').trim();
    if (!frageText || statusRef.current === 'denkt' || statusRef.current === 'spricht') return;

    setFehler('');
    setEingabe('');
    const naechster = [...verlaufRef.current, { role: 'user', content: frageText }];
    verlaufRef.current = naechster;
    setVerlauf(naechster);
    statusRef.current = 'denkt';
    setStatus('denkt');

    try {
      const antwort = await frageStellen(naechster, { stimme: stimmeRef.current });
      if (!antwort.ok) throw new Error(antwort.fehler || FEHLER.keineAntwort);

      // Quellen hängen AN DER NACHRICHT (nicht am Bereich): so bleibt beim
      // Weiterfragen sichtbar, worauf die jeweils frühere Antwort beruhte.
      // Sie gehen NICHT in den Verlauf zurück an die Route — messages wird dort
      // auf { role, content } gefiltert.
      const mitAntwort = [
        ...naechster,
        {
          role: 'assistant',
          content: antwort.text,
          quellen: antwort.quellen,
          wissenBanken: antwort.wissenBanken,
          wissenHinweis: antwort.wissenHinweis,
          lernHinweis: antwort.lernHinweis
        }
      ];
      verlaufRef.current = mitAntwort;
      setVerlauf(mitAntwort);

      // Ohne Sprachausgabe ist die Antwort hier fertig.
      if (!stimmeRef.current) {
        statusRef.current = 'bereit';
        setStatus('bereit');

        return;
      }

      const stimme = await textVertonen(antwort.text);
      if (!stimme.ok) {
        // Text steht schon da — ohne Stimme bleibt Bibi eben stumm.
        setFehler(stimme.fehler || FEHLER.keineStimme);
        statusRef.current = 'bereit';
        setStatus('bereit');

        return;
      }

      setVisemes(stimme.visemes);
      const audio = audioRef.current;
      if (!audio) {
        statusRef.current = 'bereit';
        setStatus('bereit');

        return;
      }
      audio.src = `data:${stimme.mime};base64,${stimme.audio}`;
      statusRef.current = 'spricht';
      setStatus('spricht');
      await audio.play();
    } catch (err) {
      console.error('[bibi/avatar]', err);
      setFehler(err?.message || FEHLER.allgemein);
      statusRef.current = 'bereit';
      setStatus('bereit');
    }
  }, []);

  // Spracherkennung vorbereiten (Chrome/Edge; sonst bleibt die Texteingabe).
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return undefined;
    const erkenner = new SR();
    erkenner.lang = 'de-DE';
    erkenner.continuous = false;
    erkenner.interimResults = true;

    erkenner.onresult = (e) => {
      const text = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join('');
      setEingabe(text);
      if (e.results[e.results.length - 1].isFinal) frage(text);
    };
    erkenner.onerror = (e) => {
      setStatus('bereit');
      statusRef.current = 'bereit';
      if (e.error !== 'aborted' && e.error !== 'no-speech') setFehler(FEHLER.mikrofon(e.error));
    };
    erkenner.onend = () =>
      setStatus((s) => {
        const neu = s === 'hoert' ? 'bereit' : s;
        statusRef.current = neu;

        return neu;
      });

    erkennerRef.current = erkenner;
    setMikroMoeglich(true);

    return () => erkenner.abort();
  }, [frage]);

  const mikro = () => {
    if (!erkennerRef.current || status === 'denkt' || status === 'spricht') return;
    if (status === 'hoert') {
      erkennerRef.current.stop();
      statusRef.current = 'bereit';
      setStatus('bereit');
    } else {
      setFehler('');
      setEingabe('');
      erkennerRef.current.start();
      statusRef.current = 'hoert';
      setStatus('hoert');
    }
  };

  const LABELS = baueLabels(biberName);
  const statusText = baueStatusTexte(biberName)[status];

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(320px, 1fr) minmax(320px, 460px)' },
          gap: 3,
          p: 3,
          minHeight: { xs: 'auto', md: '100vh' },
          background: FARBEN.buehneVerlauf,
          color: FARBEN.text,
          font: '15px/1.55 system-ui, -apple-system, Segoe UI, sans-serif',
          boxSizing: 'border-box'
        }}
      >
        {/* Bühne */}
        <Box
          sx={{
            position: 'relative',
            minHeight: 420,
            borderRadius: '18px',
            background: FARBEN.flaeche
          }}
        >
          <BibiAvatar
            audioRef={audioRef}
            visemes={visemes}
            speaking={status === 'spricht'}
            showCalibration={kalibrieren}
            cal={cal}
            onCal={setCal}
            onCalReset={() => setCal(DEFAULT_CAL)}
          />

          {/* Status-Pille */}
          <Box
            component="span"
            sx={{
              position: 'absolute',
              left: 16,
              bottom: 14,
              px: 1.5,
              py: 0.5,
              borderRadius: '999px',
              background: 'rgba(0,0,0,.35)',
              fontSize: 13
            }}
          >
            {statusText}
          </Box>

          {/* Kalibrier-Schalter */}
          <Button
            type="button"
            size="small"
            onClick={() => setKalibrieren((v) => !v)}
            sx={{
              position: 'absolute',
              left: 16,
              top: 14,
              px: 1.25,
              py: 0.5,
              minWidth: 0,
              borderRadius: '8px',
              border: `1px solid ${FARBEN.rand}`,
              background: 'transparent',
              color: '#cfe6e3',
              fontSize: 13.5,
              textTransform: 'none'
            }}
          >
            {kalibrieren ? LABELS.kalibrierenAus : LABELS.kalibrierenAn}
          </Button>

          {/* Sprachausgabe-Schalter */}
          <Button
            type="button"
            size="small"
            onClick={() => setStimmeAn((v) => !v)}
            startIcon={<Icon icon={stimmeAn ? 'mdi:volume-high' : 'mdi:volume-off'} />}
            sx={{
              position: 'absolute',
              right: 16,
              bottom: 14,
              px: 1.25,
              py: 0.5,
              minWidth: 0,
              borderRadius: '8px',
              border: `1px solid ${FARBEN.rand}`,
              background: 'transparent',
              color: '#cfe6e3',
              fontSize: 13.5,
              textTransform: 'none'
            }}
          >
            {stimmeAn ? LABELS.stimmeAn : LABELS.stimmeAus}
          </Button>
        </Box>

        {/* Gesprächspanel */}
        <GespraechsPanel
          verlauf={verlauf}
          eingabe={eingabe}
          onEingabe={setEingabe}
          onAbsenden={frage}
          onMikro={mikro}
          status={status}
          fehler={fehler}
          mikroMoeglich={mikroMoeglich}
          stimmeAn={stimmeAn}
        />
      </Box>

      {/*
        Ohne dieses Element bliebe der Avatar nach der Vertonung im Zustand
        'spricht' hängen — onEnded ist der einzige Rückweg auf 'bereit'.
      */}
      <audio
        ref={audioRef}
        onEnded={() => {
          statusRef.current = 'bereit';
          setStatus('bereit');
        }}
        hidden
      />
    </>
  );
}
