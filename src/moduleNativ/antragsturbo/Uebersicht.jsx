// ─────────────────────────────────────────────────────────────────────────────
// Antragsarena — Übersichtsbausteine (Martin 12.09.2026: „größer und klarer,
// deutlich weniger Text"):
//   StatusFluss      ersetzt die Status-Matrix — eine Pipeline statt neun Kacheln
//   ZeitplanTabelle  Bibi-Turbo-Zeitplan als Tabelle mit „Wer" und „Warum"
//   WissensKarte     Wissensabgleich als Scorecard: fünf Ampelkacheln + nächster Schritt
// Reine Darstellung; Zahlen kommen aus status.js, turboZeitplan.js, wissensabgleich.js.
// ─────────────────────────────────────────────────────────────────────────────
import Box from '@mui/material/Box';

import { AmpelBadge, FlachKnopf, Panel } from './Bausteine';
import { C, HINWEIS } from './texte';

const AMPEL = {
  gruen: { bg: '#E8F5E9', fg: '#1B5E20', rand: '#A5D6A7' },
  gelb: { bg: '#FFF8E1', fg: '#6D4C00', rand: '#FFD54F' },
  rot: { bg: '#FFEBEE', fg: '#B71C1C', rand: '#EF9A9A' },
  grau: { bg: 'var(--ef-karte)', fg: C.g600, rand: C.border }
};

/* ── Status-Fluss ──────────────────────────────────────────────────────── */

const FLUSS = [
  ['geplant', 'Geplant'],
  ['freigegeben', 'Freigegeben'],
  ['vorgang_erstellt', 'In EP2 angelegt'],
  ['uebermittelt', 'Übermittelt'],
  ['rueckmeldung', 'Rückmeldung'],
  ['zusage', 'Zusage']
];
const ABGANG = [
  ['absage', 'Absage'],
  ['fehler', 'Fehler'],
  ['verworfen', 'Verworfen']
];

/** Pipeline der Bankvarianten: links geplant, rechts Zusage. */
export function StatusFluss({ matrix }) {
  const z = matrix?.zaehler ?? {};
  const gesamt = matrix?.gesamt ?? 0;
  const abgaenge = ABGANG.filter(([k]) => (z[k] ?? 0) > 0);

  return (
    <Panel titel={`Wo stehen die Varianten · ${gesamt} Variante(n)`}>
      {!gesamt ? (
        <Box sx={{ fontSize: 14, color: C.g500 }}>
          {'Noch keine Varianten. Erst „Varianten planen".'}
        </Box>
      ) : (
        <>
          <Box sx={{ display: 'flex', alignItems: 'stretch', gap: 0, overflowX: 'auto' }}>
            {FLUSS.map(([k, label], i) => {
              const n = z[k] ?? 0;
              const aktiv = n > 0;

              return (
                <Box key={k} sx={{ display: 'flex', alignItems: 'center', flex: '1 1 0' }}>
                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 96,
                      textAlign: 'center',
                      background: aktiv ? '#E3F2FD' : 'var(--ef-karte)',
                      border: `2px solid ${aktiv ? '#42A5F5' : C.border}`,
                      borderRadius: '10px',
                      padding: '10px 6px'
                    }}>
                    <Box sx={{ fontSize: 26, fontWeight: 800, color: aktiv ? '#0D47A1' : C.g500 }}>
                      {n}
                    </Box>
                    <Box
                      sx={{ fontSize: 14, fontWeight: 700, color: aktiv ? '#0D47A1' : C.g600 }}>
                      {label}
                    </Box>
                  </Box>
                  {i < FLUSS.length - 1 ? (
                    <Box sx={{ px: 0.5, color: C.g300, fontSize: 18, fontWeight: 800 }}>›</Box>
                  ) : null}
                </Box>
              );
            })}
          </Box>
          {abgaenge.length ? (
            <Box sx={{ mt: 1.25, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {abgaenge.map(([k, label]) => (
                <Box
                  key={k}
                  sx={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: AMPEL.rot.fg,
                    background: AMPEL.rot.bg,
                    border: `1px solid ${AMPEL.rot.rand}`,
                    borderRadius: '99px',
                    padding: '3px 12px'
                  }}>
                  {`${z[k]} ${label}`}
                </Box>
              ))}
            </Box>
          ) : null}
        </>
      )}
    </Panel>
  );
}

/* ── Zeitplan-Tabelle ──────────────────────────────────────────────────── */

const WER = {
  bibi: ['Bibi', '#6A1B9A', '#F3E5F5'],
  vermittler: ['Vermittler', '#0D47A1', '#E3F2FD'],
  kunde: ['Kunde', '#E65100', '#FFF3E0'],
  beteiligte: ['Dritte', '#E65100', '#FFF3E0'],
  bank: ['Bank', '#1B5E20', '#E8F5E9']
};

function dauer(min, max) {
  const f = (m) => (m >= 90 ? `${Math.round((m / 60) * 10) / 10} h` : `${Math.round(m)} min`);

  return min === max ? f(min) : `${f(min)} – ${f(max)}`;
}

/** Warum dauert der Schritt so lange — aus Lane, Parallelität und Details. */
function warum(s) {
  const n = s.details?.length ?? 0;
  if (s.lane === 'kunde' || s.lane === 'beteiligte')
    return `Wartezeit auf Antwort${n ? ` — ${n} Angabe(n)/Unterlage(n) angefordert` : ''}. Turbo erinnert automatisch.`;
  if (s.lane === 'bank')
    return 'Bearbeitungszeit der Bank; Turbo reicht vollständig ein, das spart Rückfragen.';
  if (s.automatisierbar)
    return `Bibi erledigt das automatisch${n ? ` (${n} Punkt(e))` : ''}; Sie bestätigen nur.`;

  return 'Handarbeit des Vermittlers — je Punkt einige Minuten.';
}

/** Ohne Turbo: dieselbe Heuristik wie turboZeitplan.js, je Zeile. */
function ohneTurbo(s) {
  return s.parallel
    ? [Math.max(s.dauerMinutenMin * 4, 240), Math.max(s.dauerMinutenMax * 6, 480)]
    : [s.dauerMinutenMin * 4, s.dauerMinutenMax * 4];
}

const TH = {
  textAlign: 'left',
  fontSize: 13.5,
  fontWeight: 800,
  color: C.g600,
  borderBottom: `2px solid ${C.border}`,
  padding: '8px 10px',
  whiteSpace: 'nowrap'
};
const TD = {
  fontSize: 14,
  color: C.g900,
  padding: '10px 10px',
  borderBottom: `1px solid ${C.border}`,
  verticalAlign: 'top'
};

/** Bibi-Turbo-Zeitplan als Tabelle. */
export function ZeitplanTabelle({ zeitplan }) {
  const z = zeitplan;

  return (
    <Panel
      titel="Bibi-Turbo-Zeitplan · Ziel: Einreichung in 4 h"
      kopfRechts={
        z ? (
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <Box
              sx={{
                fontSize: 22,
                fontWeight: 800,
                color: z.zielErreichbar ? '#1B5E20' : '#B71C1C'
              }}>
              {dauer(z.mitTurboMinutenMin, z.mitTurboMinutenMax)}
            </Box>
            <Box sx={{ fontSize: 14, color: C.g500 }}>
              {`mit Turbo · ohne Turbo ${dauer(z.ohneTurboMinutenMin, z.ohneTurboMinutenMax)}`}
            </Box>
            <AmpelBadge ampel={z.zielErreichbar ? 'gruen' : 'gelb'} />
          </Box>
        ) : null
      }>
      {!z ? (
        <Box sx={{ fontSize: 14, color: C.g500 }}>{HINWEIS.zeitplanLeer}</Box>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['#', 'Schritt', 'Wer', 'Mit Turbo', 'Ohne Turbo', 'Warum so lange'].map((h) => (
                  <Box key={h} component="th" sx={TH}>
                    {h}
                  </Box>
                ))}
              </tr>
            </thead>
            <tbody>
              {(z.schritte ?? []).map((s, i) => {
                const [wer, fg, bg] = WER[s.lane] ?? [s.lane ?? '–', C.g700, C.g100];
                const [oMin, oMax] = ohneTurbo(s);
                const engpass = s.schritt === z.engpass;

                return (
                  <tr
                    key={`${s.schritt}-${i}`}
                    style={engpass ? { background: '#FFF8E1' } : undefined}>
                    <Box component="td" sx={{ ...TD, color: C.g500, fontWeight: 700 }}>
                      {i + 1}
                    </Box>
                    <Box component="td" sx={{ ...TD, fontWeight: 700 }}>
                      {s.schritt}
                      {s.parallel ? (
                        <Box
                          component="span"
                          sx={{ ml: 1, fontSize: 12.5, color: C.g500, fontWeight: 600 }}>
                          läuft parallel
                        </Box>
                      ) : null}
                      {engpass ? (
                        <Box
                          component="span"
                          sx={{ ml: 1, fontSize: 12.5, color: '#6D4C00', fontWeight: 800 }}>
                          Engpass
                        </Box>
                      ) : null}
                      {s.details?.length ? (
                        <Box sx={{ fontSize: 13.5, color: C.g600, fontWeight: 500, mt: 0.25 }}>
                          {s.details.join(' · ')}
                        </Box>
                      ) : null}
                    </Box>
                    <Box component="td" sx={TD}>
                      <Box
                        component="span"
                        sx={{
                          fontSize: 13.5,
                          fontWeight: 800,
                          color: fg,
                          background: bg,
                          borderRadius: '99px',
                          padding: '2px 10px',
                          whiteSpace: 'nowrap'
                        }}>
                        {wer}
                      </Box>
                    </Box>
                    <Box component="td" sx={{ ...TD, fontWeight: 800, whiteSpace: 'nowrap' }}>
                      {dauer(s.dauerMinutenMin, s.dauerMinutenMax)}
                    </Box>
                    <Box component="td" sx={{ ...TD, color: C.g500, whiteSpace: 'nowrap' }}>
                      {dauer(oMin, oMax)}
                    </Box>
                    <Box component="td" sx={{ ...TD, fontSize: 14, color: C.g700 }}>
                      {warum(s)}
                    </Box>
                  </tr>
                );
              })}
            </tbody>
          </Box>
          <Box sx={{ mt: 1, fontSize: 14, color: C.g500 }}>
            {`Parallele Schritte zählen einmal (längster), der Rest wird addiert · ${z.automatisierbarProzent} % der Schritte macht Bibi · Schätzung, keine Zusage.`}
          </Box>
        </Box>
      )}
    </Panel>
  );
}

/* ── Wissens-Scorecard ─────────────────────────────────────────────────── */

function Kachel({ ampel, titel, wert, text }) {
  const f = AMPEL[ampel] ?? AMPEL.grau;

  return (
    <Box
      sx={{
        flex: '1 1 200px',
        minWidth: 200,
        background: f.bg,
        border: `2px solid ${f.rand}`,
        borderRadius: '12px',
        padding: '12px 14px'
      }}>
      <Box sx={{ fontSize: 14, fontWeight: 700, color: f.fg }}>{titel}</Box>
      <Box sx={{ fontSize: 26, fontWeight: 800, color: f.fg, lineHeight: 1.15, my: 0.5 }}>
        {wert}
      </Box>
      <Box sx={{ fontSize: 14, color: f.fg }}>{text}</Box>
    </Box>
  );
}

/** Fünf Kacheln aus dem Wissensabgleich-Report, je mit Ampel und nächstem Schritt. */
export function wissensKacheln(w) {
  if (!w) return [];
  const z = w.zaehler ?? {};
  const banken = (z.gruen ?? 0) + (z.gelb ?? 0) + (z.rot ?? 0);
  const abdeckung = Math.round(w.abdeckungDurchschnitt ?? 0);
  const reg = w.regulatorik;
  const votum = w.votum;
  const bilanz = w.bilanzabgleich;

  return [
    {
      ampel:
        banken === 0 ? 'grau' : (z.rot ?? 0) > 0 ? 'rot' : (z.gelb ?? 0) > 0 ? 'gelb' : 'gruen',
      titel: 'Banken',
      wert: banken ? `${z.gruen ?? 0} grün · ${z.gelb ?? 0} gelb · ${z.rot ?? 0} rot` : '–',
      text: banken
        ? (z.koGesperrt ?? 0) > 0
          ? `${z.koGesperrt} Bank(en) durch K.-o.-Kriterium gesperrt — Variante verwerfen oder Daten ändern.`
          : 'Keine Sperre. Gelbe Banken haben offene Kriterien.'
        : 'Noch keine Bankvarianten — erst planen.'
    },
    {
      ampel: !(z.regelnGesamt ?? 0)
        ? 'grau'
        : abdeckung >= 70
          ? 'gruen'
          : abdeckung >= 40
            ? 'gelb'
            : 'rot',
      titel: 'Bankregeln geprüft',
      wert: `${abdeckung} %`,
      text: !(z.regelnGesamt ?? 0)
        ? 'Keine Annahme-Regeln gepflegt — unter Bibi → Bankregeln anlegen.'
        : (w.offeneDatenpunkte?.length ?? 0)
          ? `${w.offeneDatenpunkte.length} Datenpunkt(e) fehlen für die Prüfung — Bibi-Chat füllt sie.`
          : 'Alle Regeln konnten geprüft werden.'
    },
    {
      ampel: reg?.verfuegbar ? (reg.ampel ?? 'grau') : 'grau',
      titel: 'Regulatorik',
      wert: reg?.verfuegbar ? `${reg.erfuellt ?? 0} erfüllt · ${reg.verletzt ?? 0} verletzt` : '–',
      text: reg?.verfuegbar
        ? (reg.verletzt ?? 0) > 0
          ? `Blocker: ${(reg.blocker ?? []).slice(0, 2).join(', ')}`
          : (reg.manuell ?? 0) > 0
            ? `${reg.manuell} Punkt(e) manuell prüfen (Katalog ${reg.katalogStand ?? ''}).`
            : 'Nichts offen.'
        : 'Kein Regulatorik-Katalog verfügbar.'
    },
    {
      ampel: votum?.verfuegbar ? (votum.ampel ?? 'grau') : 'grau',
      titel: 'Bibi-Votum',
      wert: votum?.verfuegbar ? `${votum.punkte ?? 0} Pkt.` : '–',
      text: votum?.verfuegbar ? votum.hinweis || 'Votum ohne Hinweis.' : 'Noch kein Votum.'
    },
    {
      ampel:
        !bilanz || !bilanz.verfuegbar
          ? 'grau'
          : (bilanz.rot ?? 0) > 0
            ? 'rot'
            : (bilanz.gelb ?? 0) > 0
              ? 'gelb'
              : 'gruen',
      titel: 'Bankbilanzen',
      wert: bilanz?.verfuegbar
        ? `${bilanz.gruen ?? 0} grün · ${bilanz.gelb ?? 0} gelb · ${bilanz.rot ?? 0} rot`
        : '–',
      text: bilanz?.verfuegbar
        ? bilanz.hinweis || 'Finanzstärke der Banken geprüft.'
        : 'Keine Bilanzdaten zu den Banken des Vorgangs.'
    }
  ];
}

/** Wissensabgleich als Scorecard. */
export function WissensKarte({ wissen, busy, onNeuPruefen }) {
  const kacheln = wissensKacheln(wissen);

  return (
    <Panel
      titel="Wissensabgleich · was Bibi über die Banken weiß"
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
          <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
            {kacheln.map((k) => (
              <Kachel key={k.titel} {...k} />
            ))}
          </Box>
          {wissen.offeneDatenpunkte?.length ? (
            <Box sx={{ mt: 1.5, fontSize: 13.5, color: C.g700 }}>
              <Box component="span" sx={{ fontWeight: 800 }}>
                Fehlt für die Regelprüfung:{' '}
              </Box>
              {wissen.offeneDatenpunkte.slice(0, 6).join(' · ')}
              {wissen.offeneDatenpunkte.length > 6
                ? ` · +${wissen.offeneDatenpunkte.length - 6} weitere`
                : ''}
            </Box>
          ) : null}
          {wissen.stand ? (
            <Box sx={{ mt: 0.75, fontSize: 13.5, color: C.g500 }}>{`Stand: ${wissen.stand}`}</Box>
          ) : null}
        </>
      )}
    </Panel>
  );
}
