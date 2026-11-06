// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Panel „Wissensabgleich" + Panel „Bibi-Turbo-Zeitplan".
//
// Der Wissensabgleich weist ehrlich aus, wenn eine Prüfquelle nicht verfügbar
// ist: Regulatorik und Votum zeigen dann „–" plus den Hinweistext aus dem
// Report (verfuegbar:false).
//
// 30.07.2026: Regulatorik-, Votum- und Bilanz-Prüfung laufen nativ in der Suite
// (src/server/pruefungen/*). Der Block zeigt deshalb echte Werte —
// Regulatorik-Ampel mit Befundzählern, Votum-Punkte und die neue Zeile
// „Bankbilanzen" (Bilanzabgleich/Finanzstärke je Bank des Falls). Der frühere
// gelbe „läuft weiterhin in easyhypo"-Kasten erscheint nur noch bei einem
// GESPEICHERTEN Altreport (verfuegbar:false) — dann mit dem Hinweis, „Neu
// prüfen" zu drücken.
// ─────────────────────────────────────────────────────────────────────────────
import Box from '@mui/material/Box';

import { AmpelBadge, fmtDauer, FlachKnopf, Panel } from './Bausteine';
import { C, HINWEIS, LANE_FARBE } from './texte';

/** Altreport-Zusatz: der gespeicherte Stand ist vor der Verdrahtung entstanden. */
const ALTREPORT_HINWEIS =
  'Dieser gespeicherte Stand ist vor der Verdrahtung der Prüf-Engines entstanden — ' +
  '„Neu prüfen" rechnet Regulatorik, Votum und Bilanzabgleich jetzt in der Suite.';

/** Farben der Bilanz-Ampel (na = keine Bilanzdaten). */
const BILANZ_FARBE = { gruen: '#2E7D32', gelb: '#B48A00', rot: '#C62828', na: C.g500 };

/** Turbo-Zeitplan: Schätzung mit/ohne Turbo + kritischer Pfad (SLA 3–4 h). */
export function TurboZeitplanBlock({ z }) {
  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'baseline', flexWrap: 'wrap', mb: 0.75 }}>
        <Box>
          <Box
            sx={{ fontSize: 20, fontWeight: 800, color: z.zielErreichbar ? '#2E7D32' : '#C62828' }}>
            {`${fmtDauer(z.mitTurboMinutenMin)} – ${fmtDauer(z.mitTurboMinutenMax)}`}
          </Box>
          <Box sx={{ fontSize: 12, color: C.g500 }}>mit Bibi-Antragsturbo</Box>
        </Box>
        <Box>
          <Box
            sx={{ fontSize: 14, fontWeight: 700, color: C.g500, textDecoration: 'line-through' }}>
            {`${fmtDauer(z.ohneTurboMinutenMin)} – ${fmtDauer(z.ohneTurboMinutenMax)}`}
          </Box>
          <Box sx={{ fontSize: 12, color: C.g500 }}>ohne Turbo (manuell)</Box>
        </Box>
        <Box
          component="span"
          sx={{
            fontSize: 12,
            fontWeight: 800,
            padding: '2px 10px',
            borderRadius: '99px',
            color: z.zielErreichbar ? '#1B5E20' : '#B71C1C',
            background: z.zielErreichbar ? '#E8F5E9' : '#FFEBEE'
          }}>
          {z.zielErreichbar ? '4-h-Ziel erreichbar' : '4-h-Ziel gefährdet'}
        </Box>
      </Box>
      {z.engpass && !z.zielErreichbar ? (
        <Box sx={{ fontSize: 12.5, color: '#B71C1C', mb: 0.75 }}>{`Engpass: ${z.engpass}`}</Box>
      ) : null}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.4,
          maxHeight: 150,
          overflow: 'auto'
        }}>
        {(z.schritte ?? []).map((s, i) => (
          <Box
            key={`${s.lane}-${i}`}
            sx={{
              fontSize: 12.5,
              color: C.g700,
              display: 'flex',
              gap: 0.75,
              alignItems: 'baseline'
            }}>
            <Box
              component="span"
              sx={{
                fontSize: 12,
                fontWeight: 800,
                color: '#fff',
                background: LANE_FARBE[s.lane] || '#455A64',
                padding: '1px 7px',
                borderRadius: '99px',
                flexShrink: 0
              }}>
              {s.lane}
            </Box>
            <Box component="span" sx={{ flex: 1 }}>
              {s.schritt}
            </Box>
            <Box component="span" sx={{ color: C.g500, flexShrink: 0 }}>
              {`${fmtDauer(s.dauerMinutenMin)}–${fmtDauer(s.dauerMinutenMax)}${s.parallel ? ' ∥' : ''}`}
            </Box>
          </Box>
        ))}
      </Box>
      <Box sx={{ fontSize: 12, color: C.g500, mt: 0.75 }}>
        {HINWEIS.zeitplanFuss(z.automatisierbarProzent)}
      </Box>
    </Box>
  );
}

/** Wissensabgleich (5 Quellen) — Ampel, Kennzahlen, offene Datenpunkte. */
export function WissensPanel({ wissen, busy, onNeuPruefen }) {
  const bilanz = wissen?.bilanzabgleich;

  return (
    <Panel
      titel="Wissensabgleich (BankRegeln · Kriterien · Regulatorik · Votum · Bilanzen)"
      kopfRechts={
        <>
          {wissen ? <AmpelBadge ampel={wissen.gesamtAmpel} /> : null}
          <FlachKnopf disabled={busy} onClick={onNeuPruefen} sx={{ marginLeft: 'auto' }}>
            {busy ? 'Prüft…' : 'Neu prüfen'}
          </FlachKnopf>
        </>
      }>
      {!wissen ? (
        <Box sx={{ fontSize: 14, color: C.g500 }}>{HINWEIS.wissenLeer}</Box>
      ) : (
        <>
          <Box
            sx={{
              display: 'flex',
              gap: 1.75,
              flexWrap: 'wrap',
              fontSize: 13.5,
              color: C.g700,
              mb: 1
            }}>
            <Box component="span">
              {'Reife '}
              <b>{`${wissen.reifeScore ?? 0}%`}</b>
            </Box>
            <Box component="span">
              {'Abdeckung Bankkriterien '}
              <b>{`${wissen.abdeckungDurchschnitt ?? 0}%`}</b>
            </Box>
            <Box component="span">
              {'Banken: '}
              <b style={{ color: '#2E7D32' }}>{`${wissen.zaehler?.gruen ?? 0} grün`}</b>
              {' · '}
              <b style={{ color: '#B48A00' }}>{`${wissen.zaehler?.gelb ?? 0} gelb`}</b>
              {' · '}
              <b style={{ color: '#C62828' }}>{`${wissen.zaehler?.rot ?? 0} rot`}</b>
              {` (${wissen.zaehler?.koGesperrt ?? 0} K.O.)`}
            </Box>
            <Box component="span" sx={{ display: 'inline-flex', gap: 0.5, alignItems: 'center' }}>
              {'Regulatorik '}
              <AmpelBadge ampel={wissen.regulatorik?.ampel} klein />
              {' · Votum '}
              <AmpelBadge ampel={wissen.votum?.ampel} klein />
              {` (${wissen.votum?.punkte ?? '–'} Pkt.)`}
            </Box>
            {bilanz ? (
              <Box component="span" sx={{ display: 'inline-flex', gap: 0.5, alignItems: 'center' }}>
                {'Bankbilanzen '}
                <AmpelBadge ampel={bilanz.ampel === 'na' ? undefined : bilanz.ampel} klein />
                <Box component="span">
                  <b
                    style={{ color: BILANZ_FARBE.gruen }}>{`${bilanz.zaehler?.gruen ?? 0} grün`}</b>
                  {' · '}
                  <b style={{ color: BILANZ_FARBE.gelb }}>{`${bilanz.zaehler?.gelb ?? 0} gelb`}</b>
                  {' · '}
                  <b style={{ color: BILANZ_FARBE.rot }}>{`${bilanz.zaehler?.rot ?? 0} rot`}</b>
                  {` (${bilanz.zaehler?.na ?? 0} ohne Bilanzdaten)`}
                </Box>
              </Box>
            ) : null}
          </Box>

          {/* Regulatorik-Detail: Befundzähler + Katalogstand (nur wenn geprüft). */}
          {wissen.regulatorik?.verfuegbar ? (
            <Box sx={{ fontSize: 12.5, color: C.g600, mb: 1 }}>
              {`Regulatorik-Befunde: ${wissen.regulatorik.erfuellt ?? 0} erfüllt · ` +
                `${wissen.regulatorik.verletzt ?? 0} verletzt · ` +
                `${wissen.regulatorik.manuell ?? 0} manuell zu prüfen` +
                (wissen.regulatorik.katalogStand
                  ? ` (Katalogstand ${wissen.regulatorik.katalogStand})`
                  : '')}
              {(wissen.regulatorik.blocker?.length ?? 0) > 0
                ? ` — Blocker: ${wissen.regulatorik.blocker.map((b) => b.titel).join('; ')}`
                : ''}
            </Box>
          ) : null}

          {/* Ehrlicher Hinweis, wenn eine Prüfquelle nicht verfügbar ist. */}
          {wissen.regulatorik?.verfuegbar === false || wissen.votum?.verfuegbar === false ? (
            <Box
              sx={{
                fontSize: 12.5,
                color: '#6D4C00',
                background: 'var(--ef-ton-gelb)',
                borderRadius: '6px',
                padding: '6px 10px',
                mb: 1
              }}>
              {[wissen.regulatorik?.hinweis, wissen.votum?.hinweis, ALTREPORT_HINWEIS]
                .filter(Boolean)
                .join(' ')}
            </Box>
          ) : null}

          {/* Bilanzabgleich ohne jede Datenlage — ehrlich benennen, nicht schätzen. */}
          {bilanz && bilanz.ampel === 'na' ? (
            <Box
              sx={{
                fontSize: 12.5,
                color: '#6D4C00',
                background: 'var(--ef-ton-gelb)',
                borderRadius: '6px',
                padding: '6px 10px',
                mb: 1
              }}>
              {bilanz.hinweis}
            </Box>
          ) : null}

          {(wissen.zaehler?.regelnGesamt ?? 0) === 0 ? (
            <Box
              sx={{
                fontSize: 12.5,
                color: '#6D4C00',
                background: 'var(--ef-ton-gelb)',
                borderRadius: '6px',
                padding: '6px 10px',
                mb: 1
              }}>
              {HINWEIS.keineRegeln}
            </Box>
          ) : null}

          {(wissen.offeneDatenpunkte?.length ?? 0) > 0 ? (
            <Box
              sx={{
                maxHeight: 120,
                overflow: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.4
              }}>
              {wissen.offeneDatenpunkte.slice(0, 8).map((p) => (
                <Box key={p.feldPfad} sx={{ fontSize: 12.5, color: C.g700 }}>
                  {`○ ${p.label} `}
                  <Box component="span" sx={{ color: C.g500 }}>
                    {`(${p.banken?.length ?? 0} Bank(en))`}
                  </Box>
                </Box>
              ))}
              {wissen.offeneDatenpunkte.length > 8 ? (
                <Box sx={{ fontSize: 12.5, color: C.g500 }}>
                  {`… +${wissen.offeneDatenpunkte.length - 8} weitere (siehe Prüfassistent)`}
                </Box>
              ) : null}
            </Box>
          ) : null}

          <Box sx={{ fontSize: 12, color: C.g500, mt: 1 }}>
            {`Stand: ${wissen.stand ? new Date(wissen.stand).toLocaleString('de-DE') : '–'}`}
          </Box>
        </>
      )}
    </Panel>
  );
}

/** Rechte Karte der Panel-Reihe B. */
export function ZeitplanPanel({ zeitplan }) {
  return (
    <Panel titel="Bibi-Turbo-Zeitplan · Ziel: Einreichung in 3–4 h">
      {!zeitplan ? (
        <Box sx={{ fontSize: 14, color: C.g500 }}>{HINWEIS.zeitplanLeer}</Box>
      ) : (
        <TurboZeitplanBlock z={zeitplan} />
      )}
    </Panel>
  );
}
