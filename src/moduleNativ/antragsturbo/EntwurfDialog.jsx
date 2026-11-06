// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Vorschau-/Bearbeiten-Dialog eines Bibi-Dokumententwurfs.
//
// Ohne Sichtprüfung keine Freigabe: hier wird der erzeugte Entwurf angezeigt
// (Druck-HTML im gesperrten iframe), kann vor der Freigabe angepasst werden und
// von hier aus den Freigabe-Weg gehen — „Zur Freigabe" → „Freigeben" bzw.
// „Ablehnen" (Statusmaschine: entwurfStatus.js).
//
// ⚑ Der ENTWURF-Vermerk im Dokument wird SERVERSEITIG erzwungen (jedes Speichern
//   und jeder Abruf setzen den Status-Block neu) — die Oberfläche kann ihn nicht
//   entfernen, auch nicht durch Bearbeiten des Textes.
// ⚑ KEIN Auto-Versand: der Dialog verschickt nichts. Versand von Anforderungen/
//   Erinnerungen bleibt ein eigener Klick über das EasyConnect-Postfach.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';

import { FlachKnopf, Knopf } from './Bausteine';
import { STATUS_FARBE, STATUS_LABEL, normStatus, textBearbeitbar } from './entwurfStatus';
import { C, HINWEIS } from './texte';

/** Status-Chip eines Entwurfs (gleiche Optik wie die Zeilen-Badges). */
export function StatusChip({ status, klein }) {
  const s = normStatus(status);
  const [farbe, grund] = STATUS_FARBE[s];

  return (
    <Box
      component="span"
      sx={{
        fontSize: klein ? 10 : 10.5,
        fontWeight: 800,
        color: farbe,
        background: grund,
        padding: klein ? '1px 8px' : '2px 9px',
        borderRadius: '99px',
        whiteSpace: 'nowrap'
      }}
    >
      {STATUS_LABEL[s]}
    </Box>
  );
}

export default function EntwurfDialog({
  offen,
  entwurf,
  html,
  laedt,
  busy,
  bedarf,
  onSchliessen,
  onSpeichern,
  onStatus
}) {
  const [bearbeiten, setBearbeiten] = useState(false);
  const [text, setText] = useState('');
  const [gegenName, setGegenName] = useState('');
  const [grund, setGrund] = useState('');

  /* Bei jedem Öffnen/Nachladen den Puffer auf den Serverstand setzen. */
  useEffect(() => {
    setText(String(html ?? ''));
    setBearbeiten(false);
    setGegenName('');
    setGrund('');
  }, [html, entwurf?._id]);

  if (!offen) return null;

  const status = normStatus(entwurf?.freigabeStatus);
  const aenderbar = textBearbeitbar(status);
  const gegenzeichnungOffen =
    entwurf?.gegenzeichnung?.erforderlich === true &&
    entwurf?.gegenzeichnung?.status !== 'erledigt';
  const rolle = entwurf?.gegenzeichnung?.rolle || bedarf?.gegenzeichnungRolle || '';
  const rueckfragen = entwurf?.rueckfragen ?? [];
  const geaendert = bearbeiten && text !== String(html ?? '');

  function inNeuemTab() {
    // Bewusst der SERVERSTAND (bereits bereinigt + mit erzwungenem Vermerk),
    // nicht der lokale Bearbeitungspuffer. PDF entsteht im Druckdialog.
    const blob = new Blob([String(html ?? '')], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="lg" fullWidth>
      <Box sx={{ padding: '16px 18px', background: C.g50 }}>
        {/* Kopf */}
        <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', flexWrap: 'wrap', mb: 1.25 }}>
          <Box component="h2" sx={{ fontSize: 15, fontWeight: 800, color: C.g900, m: 0 }}>
            {entwurf?.name || 'Bibi-Entwurf'}
          </Box>
          <StatusChip status={status} />
          {entwurf?.kiProsaGenutzt ? (
            <Box component="span" sx={{ fontSize: 12, fontWeight: 800, color: '#4A148C' }}>
              KI-PROSA
            </Box>
          ) : (
            <Box component="span" sx={{ fontSize: 12, fontWeight: 800, color: C.g500 }}>
              DETERMINISTISCH
            </Box>
          )}
          <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 0.75 }}>
            <FlachKnopf onClick={inNeuemTab} title={HINWEIS.entwurfDruck}>
              In neuem Tab öffnen / drucken
            </FlachKnopf>
            <FlachKnopf onClick={onSchliessen}>Schließen</FlachKnopf>
          </Box>
        </Box>

        {/* Rückfragen des Generators */}
        {rueckfragen.length ? (
          <Box
            sx={{
              border: '1px solid #FFE082',
              background: 'var(--ef-ton-gelb)',
              borderRadius: '8px',
              padding: '8px 12px',
              mb: 1.25,
              fontSize: 12.5,
              color: '#6D4C00'
            }}
          >
            <Box sx={{ fontWeight: 800, mb: 0.5 }}>
              {`Offene Rückfragen (${rueckfragen.length}) — vor Freigabe klären:`}
            </Box>
            <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
              {rueckfragen.map((r, i) => (
                <li key={`${i}-${String(r).slice(0, 24)}`}>{String(r)}</li>
              ))}
            </Box>
          </Box>
        ) : null}

        {/* Vorschau bzw. Editor */}
        {laedt ? (
          <Box sx={{ color: C.g500, padding: '40px', textAlign: 'center' }}>Lädt Entwurf…</Box>
        ) : bearbeiten ? (
          <Box
            component="textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            sx={{
              width: '100%',
              minHeight: 420,
              boxSizing: 'border-box',
              border: `1px solid ${C.g300}`,
              borderRadius: '8px',
              padding: '10px 12px',
              fontFamily: 'inherit',
              fontSize: 12.5,
              lineHeight: 1.5,
              background: C.white,
              color: C.g900
            }}
          />
        ) : (
          <Box
            component="iframe"
            title="Entwurfs-Vorschau"
            srcDoc={String(html ?? '')}
            sandbox=""
            sx={{
              width: '100%',
              height: 460,
              border: `1px solid ${C.g300}`,
              borderRadius: '8px',
              background: C.white
            }}
          />
        )}

        {/* Gegenzeichnung / Begründung */}
        {aenderbar ? (
          <Box
            sx={{ display: 'flex', gap: 0.75, mt: 1.25, flexWrap: 'wrap', alignItems: 'center' }}
          >
            {gegenzeichnungOffen ? (
              <Box
                component="input"
                placeholder={`Gegenzeichnung (${rolle}) — Name der prüfenden Person`}
                value={gegenName}
                onChange={(e) => setGegenName(e.target.value)}
                sx={{
                  height: 30,
                  width: 340,
                  border: `1px solid ${C.g300}`,
                  borderRadius: '7px',
                  padding: '0 10px',
                  fontSize: 13.5,
                  fontFamily: 'inherit'
                }}
              />
            ) : null}
            <Box
              component="input"
              placeholder="Notiz/Begründung (optional, wird protokolliert)"
              value={grund}
              onChange={(e) => setGrund(e.target.value)}
              sx={{
                height: 30,
                flex: 1,
                minWidth: 220,
                border: `1px solid ${C.g300}`,
                borderRadius: '7px',
                padding: '0 10px',
                fontSize: 13.5,
                fontFamily: 'inherit'
              }}
            />
          </Box>
        ) : null}

        {/* Aktionen */}
        <Box sx={{ display: 'flex', gap: 0.75, mt: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {aenderbar ? (
            <FlachKnopf onClick={() => setBearbeiten((x) => !x)} title={HINWEIS.entwurfBearbeiten}>
              {bearbeiten ? 'Vorschau anzeigen' : 'Text bearbeiten'}
            </FlachKnopf>
          ) : null}
          {aenderbar && bearbeiten ? (
            <Knopf
              klein
              farbe="#455A64"
              disabled={busy || !geaendert}
              onClick={() => onSpeichern(text)}
            >
              {busy ? 'Speichert…' : 'Änderungen speichern'}
            </Knopf>
          ) : null}
          <Box sx={{ flex: 1 }} />
          {status === 'entwurf' ? (
            <Knopf
              klein
              farbe="#1976D2"
              disabled={busy}
              onClick={() => onStatus('geprueft', { begruendung: grund })}
            >
              Zur Freigabe vorlegen
            </Knopf>
          ) : null}
          {aenderbar ? (
            <>
              <Knopf
                klein
                farbe="#2E7D32"
                disabled={busy || (gegenzeichnungOffen && !gegenName.trim())}
                title={
                  gegenzeichnungOffen && !gegenName.trim()
                    ? `Gegenzeichnung (${rolle}) — Name der prüfenden Person angeben.`
                    : undefined
                }
                onClick={() =>
                  onStatus('freigegeben', {
                    gegenzeichnungDurch: gegenName.trim(),
                    begruendung: grund
                  })
                }
              >
                {busy ? 'Arbeitet…' : 'Freigeben (zählt als Nachweis)'}
              </Knopf>
              <Knopf
                klein
                farbe="#C62828"
                disabled={busy}
                onClick={() => onStatus('abgelehnt', { begruendung: grund })}
              >
                Ablehnen
              </Knopf>
            </>
          ) : null}
        </Box>

        <Box sx={{ fontSize: 12, color: C.g500, mt: 1.25 }}>{HINWEIS.dokumentFuss}</Box>
      </Box>
    </Dialog>
  );
}
