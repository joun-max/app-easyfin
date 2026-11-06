// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Hinweisfeld unter JEDER Optimierungsstrategie.
//
// Auftrag Martin 30.08.2026: „unter jeder optimierungsstrategie muss ein
// chatfeld sein, oder hinweisfeld das die broker beschreiben können, sodass
// bibi anhand dieser informationen die Kombinationsidee entweder vertieft oder
// eine neue ableitende daraus erstellen kann."
//
// Der Berater beschreibt sein Fallwissen, wählt „Vertiefen" oder „Neue Idee
// ableiten" — Bibi antwortet mit Umsetzung, Bank-Kandidaten, Risiken, nächsten
// Schritten und Prüfpunkten; im Ableiten-Modus zusätzlich mit einer neuen
// Kombinationsidee als eigene Karte.
//
// Der Hinweis wird am Vorgang gespeichert (api/antragsturbo/strategie-dialog)
// und geht bei jeder weiteren Frage als Verlauf mit — auch dann, wenn Bibi
// gerade nicht antworten kann.
//
// Belegbasis (S7, Martin 25.09.2026): Bibi argumentiert mit dem Bankwissen der
// Fallbanken zu den `dialogKriterien` der Strategie — mit `bankId` (Dialog aus
// der Variantenzeile) nur mit dem dieser einen Bank. Die Serverantwort trägt
// `bankBasisDetail` (Belege je Bank), das Feld zeigt es als Fußnote.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';

import Box from '@mui/material/Box';

import * as quelle from './datenquelle';
import { C, HINWEIS } from './texte';

/**
 * `bankBasisDetail` als Kurzzeile „DKB 12 · ING 9". Die Route darf eine Liste
 * ({bankName|name|bank, anzahl|belege|n}), eine Map {Bank: Anzahl}, eine
 * Liste von Texten oder schon einen fertigen Text liefern.
 */
export function basisDetailText(detail) {
  if (!detail) return '';
  if (typeof detail === 'string') return detail.trim();
  const paare = Array.isArray(detail)
    ? detail.map((e) => {
        if (typeof e === 'string') return [e, ''];
        const name = e?.bankName ?? e?.name ?? e?.bank ?? e?.bankId ?? '';
        const n = e?.anzahl ?? e?.belege ?? e?.n ?? e?.count ?? '';

        return [String(name), Array.isArray(n) ? n.length : n];
      })
    : Object.entries(detail).map(([name, n]) => [name, Array.isArray(n) ? n.length : n]);

  return paare
    .filter(([name]) => name)
    .map(([name, n]) => (n === '' || n === null || n === undefined ? name : `${name} ${n}`))
    .join(' · ');
}

/** Aufzählung als Liste — leere Blöcke werden gar nicht erst gerendert. */
function Liste({ titel, punkte }) {
  if (!Array.isArray(punkte) || punkte.length === 0) return null;

  return (
    <Box sx={{ mt: 0.75 }}>
      <Box sx={{ fontWeight: 800, color: C.g700, fontSize: 14 }}>{titel}</Box>
      <Box component="ul" sx={{ margin: '2px 0 0', paddingLeft: '18px' }}>
        {punkte.map((p, i) => (
          <Box component="li" key={`${titel}-${i}`} sx={{ fontSize: 14, lineHeight: 1.5 }}>
            {p}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/** Eine Bibi-Antwort im Dialog. */
function AntwortBlock({ schritt, onNeueIdee }) {
  const a = schritt?.antwort;
  if (!a) {
    return schritt?.verworfen ? (
      <Box
        sx={{
          mt: 0.5,
          fontSize: 14,
          color: '#6D4C00',
          background: 'var(--ef-ton-gelb)',
          border: '1px solid #FFE082',
          borderRadius: '7px',
          padding: '8px 10px',
          lineHeight: 1.5
        }}>
        {`⚠️ ${schritt.verworfen}`}
      </Box>
    ) : null;
  }

  return (
    <Box
      sx={{
        mt: 0.5,
        fontSize: 14,
        color: C.g700,
        background: 'var(--ef-ton-lila)',
        border: '1px solid #D1C4E9',
        borderRadius: '7px',
        padding: '9px 11px',
        lineHeight: 1.5
      }}>
      <Box sx={{ fontWeight: 800, color: '#4527A0', fontSize: 14 }}>
        {a.modus === 'ableiten' ? '🤖 Bibi — abgeleitete Idee' : '🤖 Bibi — Vertiefung'}
      </Box>
      <Box sx={{ mt: 0.4 }}>{a.kurzfassung}</Box>

      <Liste titel="Konkret in diesem Fall" punkte={a.konkretisierung} />
      <Liste titel="Nächste Schritte" punkte={a.naechsteSchritte} />
      <Liste titel="Was dagegen spricht" punkte={a.risiken} />
      <Liste titel="Vor Nutzung verifizieren" punkte={a.verifikationspunkte} />

      {a.bankKandidatenTyp ? (
        <Box sx={{ mt: 0.75, fontSize: 14 }}>
          <b>Bank-Kandidaten:</b> {a.bankKandidatenTyp}
        </Box>
      ) : null}

      {a.neueStrategie ? (
        <Box
          sx={{
            mt: 1,
            background: C.white,
            border: `1px solid ${C.g200}`,
            borderRadius: '7px',
            padding: '9px 11px'
          }}>
          <Box sx={{ fontWeight: 800, color: C.g900, fontSize: 14 }}>{a.neueStrategie.name}</Box>
          <Box sx={{ fontSize: 14, color: C.g500, margin: '2px 0 6px' }}>
            {`${a.neueStrategie.kategorie} · Konfidenz ${a.neueStrategie.confidence} · aus Ihrem Hinweis abgeleitet`}
          </Box>
          <Box sx={{ fontSize: 14, lineHeight: 1.5 }}>{a.neueStrategie.infobox}</Box>
          {a.neueStrategie.effektBeschreibung ? (
            <Box sx={{ fontSize: 14, lineHeight: 1.5, mt: 0.5 }}>
              <b>Effekt:</b> {a.neueStrategie.effektBeschreibung}
            </Box>
          ) : null}
          {a.neueStrategie.feldWirkung ? (
            <Box sx={{ fontSize: 14, lineHeight: 1.5, mt: 0.5 }}>
              <b>Feldwirkung:</b> {a.neueStrategie.feldWirkung}
            </Box>
          ) : null}
          {onNeueIdee ? (
            <Box
              component="button"
              type="button"
              onClick={() => onNeueIdee(a.neueStrategie)}
              sx={{
                mt: 1,
                border: '1px solid #BBDEFB',
                background: 'var(--ef-ton-blau)',
                color: '#0D47A1',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                borderRadius: '7px',
                padding: '4px 11px',
                fontFamily: 'inherit'
              }}>
              Als eigene Karte im Panel zeigen
            </Box>
          ) : null}
        </Box>
      ) : null}

      {a.hinweisUnvollstaendig ? (
        <Box sx={{ mt: 0.75, fontSize: 14, color: '#6D4C00' }}>{a.hinweisUnvollstaendig}</Box>
      ) : null}

      {a.stuetztSichAuf?.length ? (
        <Box sx={{ mt: 0.75, fontSize: 13.5, color: C.g500 }}>
          {`Belege: ${a.stuetztSichAuf.join(' · ')}${schritt.modell ? ` · Modell ${schritt.modell}` : ''}`}
        </Box>
      ) : null}

      {/* Belegbasis je Bank, falls der Server sie am Schritt mitspeichert (S7). */}
      {schritt?.bankBasisDetail ? (
        <Box sx={{ mt: 0.25, fontSize: 13.5, color: C.g500 }}>
          {HINWEIS.dialogBasisDetail(basisDetailText(schritt.bankBasisDetail))}
        </Box>
      ) : null}
    </Box>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.strategie  Die Karte, unter der das Feld steht
 * @param {string}   [p.caseId]   Ohne Vorgang bleibt das Feld gesperrt
 * @param {Array}    [p.verlauf]  Bereits gespeicherte Schritte (aus dem Panel)
 * @param {Function} [p.onVerlauf](strategieId, verlauf) — Panel hält den Stand
 * @param {Function} [p.onNeueIdee](strategie) — abgeleitete Idee ins Panel
 * @param {string}   [p.bankId]   optional — Dialog bankbezogen (Belegbasis nur diese Bank)
 * @param {string}   [p.bankName] Anzeigename zu `bankId` (Hinweis über der Eingabe)
 * @param {boolean}  [p.startOffen] Feld beim Einblenden gleich aufgeklappt zeigen
 */
export default function StrategieDialogFeld({
  strategie,
  caseId,
  verlauf = [],
  onVerlauf,
  onNeueIdee,
  bankId = '',
  bankName = '',
  startOffen = false
}) {
  const [offen, setOffen] = useState(Boolean(startOffen));
  const [text, setText] = useState('');
  const [busy, setBusy] = useState('');
  const [fehler, setFehler] = useState('');
  const [lokal, setLokal] = useState(verlauf);
  // Belege je Bank aus der letzten Serverantwort (bankBasisDetail).
  const [basisDetail, setBasisDetail] = useState('');
  const eingabe = useRef(null);

  useEffect(() => {
    setLokal(verlauf);
  }, [verlauf]);

  // Beim Aufklappen direkt in die Eingabe springen — das Feld ist eine
  // Schreibfläche, kein Lesebereich.
  useEffect(() => {
    if (offen && eingabe.current) eingabe.current.focus();
  }, [offen]);

  const senden = async (modus) => {
    const hinweis = text.trim();
    if (hinweis.length < 10) {
      setFehler('Bitte den Fall kurz beschreiben — mindestens ein vollständiger Satz.');

      return;
    }
    setBusy(modus);
    setFehler('');
    try {
      const d = await quelle.strategieDialogSenden({
        caseId,
        strategie,
        hinweis,
        modus,
        ...(bankId ? { bankId } : {})
      });
      const neu = Array.isArray(d?.verlauf) ? d.verlauf : [...lokal, d?.schritt].filter(Boolean);
      setLokal(neu);
      setBasisDetail(basisDetailText(d?.bankBasisDetail ?? d?.schritt?.bankBasisDetail));
      onVerlauf?.(strategie.id, neu);
      setText('');
      if (!d?.ok && d?.grund) setFehler(d.grund);
    } catch (f) {
      setFehler(f?.message || 'Bibi ist gerade nicht erreichbar.');
    } finally {
      setBusy('');
    }
  };

  const anzahl = lokal.length;

  return (
    <Box sx={{ mt: 1.25, borderTop: `1px dashed ${C.g200}`, paddingTop: 1 }}>
      <Box
        component="button"
        type="button"
        onClick={() => setOffen((o) => !o)}
        title={HINWEIS.dialogTitel}
        sx={{
          border: 'none',
          background: 'transparent',
          color: '#4527A0',
          fontWeight: 700,
          fontSize: 14,
          cursor: 'pointer',
          padding: 0,
          fontFamily: 'inherit',
          textAlign: 'left'
        }}>
        {offen
          ? '💬 Fallwissen & Bibi-Dialog ausblenden ▲'
          : `💬 Fallwissen beschreiben — Bibi vertieft die Idee${anzahl ? ` (${anzahl})` : ''} ▼`}
      </Box>

      {offen ? (
        <Box sx={{ mt: 0.75 }}>
          {lokal.map((s, i) => (
            <Box key={`${s.am || i}`} sx={{ mb: 1 }}>
              <Box
                sx={{
                  fontSize: 14,
                  color: C.g700,
                  background: C.g50,
                  border: `1px solid ${C.g200}`,
                  borderRadius: '7px',
                  padding: '8px 10px',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap'
                }}>
                <Box sx={{ fontWeight: 800, fontSize: 14, color: C.g500, mb: 0.25 }}>
                  {`🧑‍💼 Berater${s.von ? ` · ${s.von}` : ''}${
                    s.am ? ` · ${new Date(s.am).toLocaleString('de-DE')}` : ''
                  }${s.modus === 'ableiten' ? ' · Ableitung erbeten' : ''}`}
                </Box>
                {s.hinweis}
              </Box>
              <AntwortBlock schritt={s} onNeueIdee={onNeueIdee} />
            </Box>
          ))}

          {/* Belegbasis (S7): woraus Bibi argumentieren darf. */}
          <Box
            title={HINWEIS.dialogBelegbasisTitel}
            sx={{ fontSize: 14, fontWeight: 700, color: '#4527A0', mb: 0.5 }}>
            {`📚 ${HINWEIS.dialogBelegbasis(bankId ? bankName || bankId : '')}`}
          </Box>

          <Box
            component="textarea"
            ref={eingabe}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={4000}
            placeholder={HINWEIS.dialogPlatzhalter}
            disabled={!caseId || Boolean(busy)}
            sx={{
              width: '100%',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              fontSize: 14,
              lineHeight: 1.5,
              color: C.g900,
              border: `1px solid ${C.g200}`,
              borderRadius: '7px',
              padding: '8px 10px',
              resize: 'vertical',
              background: caseId ? C.white : C.g50
            }}
          />

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mt: 0.75 }}>
            <Box
              component="button"
              type="button"
              onClick={() => senden('vertiefen')}
              disabled={!caseId || Boolean(busy)}
              title={HINWEIS.dialogVertiefenTitel}
              sx={{
                border: '1px solid #D1C4E9',
                background: 'var(--ef-ton-lila)',
                color: '#4527A0',
                fontWeight: 700,
                fontSize: 14,
                cursor: busy ? 'default' : 'pointer',
                opacity: busy ? 0.6 : 1,
                borderRadius: '7px',
                padding: '5px 12px',
                fontFamily: 'inherit'
              }}>
              {busy === 'vertiefen' ? '🤖 Bibi denkt nach…' : '🤖 Idee vertiefen'}
            </Box>
            <Box
              component="button"
              type="button"
              onClick={() => senden('ableiten')}
              disabled={!caseId || Boolean(busy)}
              title={HINWEIS.dialogAbleitenTitel}
              sx={{
                border: '1px solid #BBDEFB',
                background: 'var(--ef-ton-blau)',
                color: '#0D47A1',
                fontWeight: 700,
                fontSize: 14,
                cursor: busy ? 'default' : 'pointer',
                opacity: busy ? 0.6 : 1,
                borderRadius: '7px',
                padding: '5px 12px',
                fontFamily: 'inherit'
              }}>
              {busy === 'ableiten' ? '🤖 Bibi leitet ab…' : '✨ Neue Idee daraus ableiten'}
            </Box>
            <Box sx={{ fontSize: 13.5, color: C.g500 }}>
              {caseId ? `${text.trim().length}/4000` : 'Erst einen Vorgang wählen.'}
            </Box>
          </Box>

          {fehler ? (
            <Box
              sx={{
                mt: 0.75,
                fontSize: 14,
                color: '#6D4C00',
                background: 'var(--ef-ton-gelb)',
                border: '1px solid #FFE082',
                borderRadius: '7px',
                padding: '7px 9px'
              }}>
              {fehler}
            </Box>
          ) : null}

          {basisDetail && !lokal[lokal.length - 1]?.bankBasisDetail ? (
            <Box sx={{ mt: 0.75, fontSize: 13.5, color: C.g500, lineHeight: 1.45 }}>
              {HINWEIS.dialogBasisDetail(basisDetail)}
            </Box>
          ) : null}

          <Box sx={{ mt: 0.75, fontSize: 13.5, color: C.g500, lineHeight: 1.45 }}>
            {HINWEIS.dialogFuss}
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}
