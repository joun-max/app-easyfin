// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — rechte Spalte: Verlauf, Fehlerzeile, Eingabezeile.
//
// Port der rechten Panel-Hälfte aus easyhypo/pages/bibi-avatar.jsx. Aufbau,
// Maße und Beschriftungen 1:1; Bedienelemente auf MUI umgestellt und Farben auf
// die Suite-Palette (#0177b3 / #016192) gezogen.
//
// Neu gegenüber dem Original: automatisches Scrollen ans Ende nach jeder
// Antwort — im Original musste man von Hand nachscrollen.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import { baueLabels, FARBEN, PFLICHT_HINWEIS } from './konstanten';

/**
 * Aufklappbare Quellen-Fußnote unter einer Bibi-Antwort.
 *
 * Zeigt genau die Wissenseinträge, die POST /api/bibi/chat als `quellen`
 * gemeldet hat (Feld je Eintrag: typ · Titel · Anbieter · Stand). Fehlt die
 * Liste — Altstand der Route oder Frage ohne Datenbanktreffer —, wird nichts
 * gezeigt; `wissenHinweis` erscheint dagegen IMMER, denn er unterscheidet „kein
 * Treffer" von „gar nicht gelesen" (fehlender easyhypo-Mandant).
 */
function QuellenFussnote({ quellen, banken, hinweis }) {
  const [offen, setOffen] = useState(false);
  const liste = Array.isArray(quellen) ? quellen : [];
  const bankListe = Array.isArray(banken) ? banken : [];

  if (!liste.length && !bankListe.length && !hinweis) return null;

  return (
    <Box sx={{ mt: -0.5, mb: 1.25, ml: 0.5, maxWidth: '85%' }}>
      {hinweis ? (
        <Typography sx={{ fontSize: 12.5, color: FARBEN.textLeise, mb: 0.5 }}>
          {`Wissensdatenbank: ${hinweis}`}
        </Typography>
      ) : null}

      {liste.length || bankListe.length ? (
        <>
          <Button
            type="button"
            size="small"
            onClick={() => setOffen((v) => !v)}
            startIcon={<Icon icon={offen ? 'mdi:chevron-down' : 'mdi:chevron-right'} width={15} />}
            sx={{
              p: 0,
              minWidth: 0,
              color: FARBEN.textLeise,
              fontSize: 12.5,
              textTransform: 'none',
              '&:hover': { background: 'transparent', color: FARBEN.text }
            }}
          >
            {`Quellen (${liste.length} Wissenseintrag${liste.length === 1 ? '' : 'e'}${
              bankListe.length
                ? `, ${bankListe.length} Bank${bankListe.length === 1 ? '' : 'en'}`
                : ''
            })`}
          </Button>

          <Collapse in={offen} unmountOnExit>
            <Box
              component="ul"
              sx={{
                m: '4px 0 0',
                pl: 2.25,
                listStyle: 'disc',
                fontSize: 12.5,
                lineHeight: 1.5,
                color: FARBEN.textLeise
              }}
            >
              {liste.map((q) => (
                <li key={q.id || q.schluessel || q.titel}>
                  {[
                    q.typ ? `[${q.typ}]` : '',
                    q.titel,
                    q.anbieter ? `· ${q.anbieter}` : '',
                    q.stand ? `· Stand ${q.stand}` : '',
                    q.mitDaten ? '· mit strukturierten Daten' : ''
                  ]
                    .filter(Boolean)
                    .join(' ')}
                </li>
              ))}
              {bankListe.map((name) => (
                <li key={`bank-${name}`}>{`[Anbieter-Kartei] ${name}`}</li>
              ))}
            </Box>
          </Collapse>
        </>
      ) : null}
    </Box>
  );
}

export default function GespraechsPanel({
  verlauf,
  eingabe,
  onEingabe,
  onAbsenden,
  onMikro,
  status,
  fehler,
  mikroMoeglich,
  stimmeAn
}) {
  const endeRef = useRef(null);

  // Wunschname des Vermittlers (Standard 'Bibi'). useBiberName ist ein geteiltes
  // Modul-Singleton — der zweite Aufruf im Bereich löst KEINEN weiteren Fetch aus.
  const { name: biberName } = useBiberName();
  const LABELS = baueLabels(biberName);

  // Nach jeder neuen Nachricht ans Ende scrollen (Ergänzung zum Original).
  useEffect(() => {
    endeRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [verlauf.length, status]);

  const beschaeftigt = status === 'denkt' || status === 'spricht';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
      {/* Verlauf */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2,
          borderRadius: '16px',
          background: FARBEN.flaecheDunkel,
          maxHeight: { xs: 320, md: 'calc(100vh - 220px)' },
          minHeight: 220
        }}
      >
        {verlauf.length === 0 ? (
          <Typography sx={{ opacity: 0.7, fontSize: 15 }}>
            {stimmeAn ? LABELS.leerMitStimme : LABELS.leerOhneStimme}
          </Typography>
        ) : null}

        {verlauf.map((m, i) => (
          <React.Fragment key={`${m.role}-${i}`}>
            <Typography
              sx={
                m.role === 'user'
                  ? {
                      m: '0 0 10px auto',
                      p: '9px 13px',
                      borderRadius: '14px 14px 4px 14px',
                      background: FARBEN.primaer,
                      maxWidth: '85%',
                      width: 'fit-content',
                      whiteSpace: 'pre-wrap',
                      fontSize: 15
                    }
                  : {
                      m: '0 0 10px 0',
                      p: '9px 13px',
                      borderRadius: '14px 14px 14px 4px',
                      background: FARBEN.blaseBibi,
                      maxWidth: '85%',
                      width: 'fit-content',
                      whiteSpace: 'pre-wrap',
                      fontSize: 15
                    }
              }
            >
              {m.content}
            </Typography>
            {m.role === 'assistant' && m.lernHinweis ? (
              // Lernstrecke: Bibi hat in der Vermittlernachricht eine
              // Bankinformation erkannt und in die Prüfliste gelegt. Eigener
              // Kasten, damit die Zusage „notiert, aber noch nicht gelernt"
              // nicht im Antworttext untergeht.
              <Typography
                sx={{
                  m: '0 0 10px 0',
                  p: '8px 12px',
                  borderRadius: '10px',
                  border: '1px dashed rgba(255,255,255,.35)',
                  maxWidth: '85%',
                  width: 'fit-content',
                  whiteSpace: 'pre-wrap',
                  fontSize: 14,
                  color: FARBEN.textLeise
                }}
              >
                {m.lernHinweis}
              </Typography>
            ) : null}
            {m.role === 'assistant' ? (
              <QuellenFussnote
                quellen={m.quellen}
                banken={m.wissenBanken}
                hinweis={m.wissenHinweis}
              />
            ) : null}
          </React.Fragment>
        ))}
        <div ref={endeRef} />
      </Box>

      {/* Pflichthinweis (rechtsnah, jur. Freigabe offen) */}
      <Typography sx={{ fontSize: 12.5, lineHeight: 1.4, color: FARBEN.textLeise }}>
        {PFLICHT_HINWEIS}
      </Typography>

      {/* Fehlerzeile — blockiert die Eingabe nicht */}
      {fehler ? (
        <Typography sx={{ m: 0, color: FARBEN.fehler, fontSize: 14 }}>{fehler}</Typography>
      ) : null}

      {/* Eingabezeile */}
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          onAbsenden(eingabe);
        }}
        sx={{ display: 'flex', gap: 1 }}
      >
        <Tooltip title={mikroMoeglich ? LABELS.mikroTitelAktiv : LABELS.mikroTitelOhne}>
          {/* span, damit der Tooltip auch am deaktivierten Button hängt */}
          <span>
            <IconButton
              type="button"
              onClick={onMikro}
              disabled={!mikroMoeglich || beschaeftigt}
              sx={{
                width: 46,
                height: 46,
                flex: '0 0 auto',
                borderRadius: '50%',
                color: '#fff',
                fontSize: 18,
                background: status === 'hoert' ? FARBEN.hoert : FARBEN.primaerDunkel,
                '&:hover': { background: status === 'hoert' ? FARBEN.hoert : FARBEN.primaer },
                '&.Mui-disabled': {
                  background: 'rgba(255,255,255,.15)',
                  color: 'rgba(255,255,255,.5)'
                }
              }}
            >
              {status === 'hoert' ? LABELS.mikroHoert : LABELS.mikroBereit}
            </IconButton>
          </span>
        </Tooltip>

        <InputBase
          value={eingabe}
          onChange={(e) => onEingabe(e.target.value)}
          placeholder={LABELS.eingabePlatzhalter}
          sx={{
            flex: 1,
            minWidth: 0,
            px: 1.75,
            height: 46,
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,.18)',
            background: 'rgba(0,0,0,.25)',
            color: FARBEN.text,
            fontSize: 15
          }}
        />

        <Button
          type="submit"
          disabled={!eingabe.trim() || status !== 'bereit'}
          startIcon={<Icon icon="mdi:send" />}
          sx={{
            px: 2.25,
            height: 46,
            borderRadius: '12px',
            background: FARBEN.primaer,
            color: '#fff',
            fontWeight: 600,
            '&:hover': { background: FARBEN.primaerDunkel },
            '&.Mui-disabled': { background: 'rgba(255,255,255,.15)', color: 'rgba(255,255,255,.5)' }
          }}
        >
          {LABELS.senden}
        </Button>
      </Box>
    </Box>
  );
}
