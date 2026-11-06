// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Panel „Dokumenten-Recheck & Feld-Ableitung (Bibi)".
//
// Bibi deckt offene Felder aus Berechnung (Renteneintritt, DRV-Näherung) bzw.
// bankspezifischen Rentenformeln — Übernahme NUR nach Bestätigung.
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react';

import Box from '@mui/material/Box';

import { Knopf, Panel } from './Bausteine';
import { ABLEIT_QUELLE_META, C, HINWEIS, RENTEN_FORMEL_LABELS } from './texte';

/** Eine Ableitungs-Zeile: Quelle-Badge, Wert, Konfidenz, Herkunft, Bank-Werte. */
function AbleitungZeile({ a, gewaehlt, onSelect, wert, onWert }) {
  const [q, qc, qbg] = ABLEIT_QUELLE_META[a.quelle] || [a.quelle, '#455A64', '#ECEFF1'];
  const istRente = a.zielFeld === 'gesetzlicheRente';
  const anzeigeWert = wert !== undefined ? wert : a.wert;

  return (
    <Box sx={{ border: `1px solid ${C.g200}`, borderRadius: '8px', padding: '8px 10px' }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="checkbox" checked={gewaehlt} onChange={(e) => onSelect(e.target.checked)} />
        <Box
          component="span"
          sx={{
            fontSize: 12,
            fontWeight: 800,
            color: qc,
            background: qbg,
            padding: '1px 7px',
            borderRadius: '99px',
            flexShrink: 0
          }}
        >
          {q}
        </Box>
        <Box component="span" sx={{ fontSize: 14, fontWeight: 700, color: C.g900 }}>
          {a.label}
        </Box>
        {istRente ? (
          <Box
            component="input"
            type="number"
            value={anzeigeWert ?? ''}
            onChange={(e) => onWert(e.target.value)}
            placeholder="€/Monat"
            sx={{
              width: 110,
              height: 26,
              fontSize: 13.5,
              border: `1px solid ${C.g300}`,
              borderRadius: '6px',
              padding: '0 8px',
              fontFamily: 'inherit'
            }}
          />
        ) : (
          <Box component="span" sx={{ fontSize: 14, color: '#2E7D32', fontWeight: 700 }}>
            {`${String(a.wert ?? '—')}${a.einheit ? ` ${a.einheit}` : ''}`}
          </Box>
        )}
        <Box component="span" sx={{ fontSize: 12, color: C.g500 }}>
          {`Konfidenz ${Math.round((a.konfidenz ?? 0) * 100)} % · ${a.herkunft}`}
        </Box>
      </Box>
      {a.formelText ? (
        <Box sx={{ fontSize: 12, color: C.g600, mt: 0.5 }}>{a.formelText}</Box>
      ) : null}
      {(a.annahmen ?? []).length > 0 ? (
        <Box
          sx={{ fontSize: 12, color: C.g500, mt: 0.25 }}
        >{`Annahmen: ${a.annahmen.join(' · ')}`}</Box>
      ) : null}
      {(a.bankSpezifisch ?? []).length > 0 ? (
        <Box sx={{ mt: 0.75, display: 'flex', flexDirection: 'column', gap: 0.4 }}>
          {a.bankSpezifisch.map((b, i) => (
            <Box
              key={`${b.bankId || b.bankName}-${i}`}
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                fontSize: 12.5,
                color: C.g700,
                flexWrap: 'wrap'
              }}
            >
              <Box
                component="span"
                sx={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: '#0D47A1',
                  background: 'var(--ef-ton-blau)',
                  padding: '1px 7px',
                  borderRadius: '99px'
                }}
              >
                {b.bankName}
              </Box>
              <Box component="span">
                {b.wert !== undefined ? `${b.wert.toLocaleString('de-DE')} €/Monat` : '—'}
              </Box>
              <Box component="span" sx={{ color: C.g500 }}>
                {`${b.formelText}${b.stand ? ` (Stand ${b.stand})` : ''}`}
              </Box>
              {b.wert !== undefined && istRente ? (
                <Box
                  component="button"
                  type="button"
                  onClick={() => onWert(String(b.wert))}
                  sx={{
                    padding: '1px 8px',
                    border: `1px solid ${C.g300}`,
                    borderRadius: '6px',
                    background: C.white,
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#0D47A1',
                    cursor: 'pointer',
                    fontFamily: 'inherit'
                  }}
                >
                  für diese Bankanfrage verwenden
                </Box>
              ) : null}
            </Box>
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

/** Rentenformel je Bank pflegen (schreibt BankRegel »Rentenbetrachtung«). */
function RentenFormelEditor({ banken, formeln, busy, onSpeichern }) {
  const [bankId, setBankId] = useState('');
  const [typ, setTyp] = useState('prozentVomBrutto');
  const [prozent, setProzent] = useState('45');
  const bestehend = formeln.find((f) => f.bankId === bankId);
  const brauchtProzent = typ === 'prozentVomBrutto' || typ === 'prozentVomNetto';

  return (
    <Box sx={{ mt: 1 }}>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box
          component="select"
          value={bankId}
          onChange={(e) => {
            const id = e.target.value;
            setBankId(id);
            const f = formeln.find((x) => x.bankId === id);
            if (f) {
              setTyp(f.formel.typ);
              if (f.formel.prozent) setProzent(String(f.formel.prozent));
            }
          }}
          sx={{
            height: 28,
            fontSize: 12.5,
            border: `1px solid ${C.g300}`,
            borderRadius: '6px',
            maxWidth: 220,
            fontFamily: 'inherit'
          }}
        >
          <option value="">Bank wählen…</option>
          {banken.map((b) => (
            <option key={b.id} value={b.id}>
              {`${b.name}${formeln.some((f) => f.bankId === b.id) ? ' ✓' : ''}`}
            </option>
          ))}
        </Box>
        <Box
          component="select"
          value={typ}
          onChange={(e) => setTyp(e.target.value)}
          sx={{
            height: 28,
            fontSize: 12.5,
            border: `1px solid ${C.g300}`,
            borderRadius: '6px',
            fontFamily: 'inherit'
          }}
        >
          {Object.entries(RENTEN_FORMEL_LABELS).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </Box>
        {brauchtProzent ? (
          <Box
            component="input"
            type="number"
            value={prozent}
            onChange={(e) => setProzent(e.target.value)}
            min="1"
            max="100"
            sx={{
              width: 70,
              height: 26,
              fontSize: 12.5,
              border: `1px solid ${C.g300}`,
              borderRadius: '6px',
              padding: '0 8px',
              fontFamily: 'inherit'
            }}
          />
        ) : null}
        <Knopf
          klein
          farbe="#7B1FA2"
          disabled={busy || !bankId}
          onClick={() => onSpeichern({ bankId, typ, prozent, regelId: bestehend?.regelId })}
        >
          {bestehend ? 'Formel aktualisieren' : 'Formel anlegen'}
        </Knopf>
      </Box>
      {formeln.length > 0 ? (
        <Box sx={{ mt: 0.75, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          {formeln.map((f) => (
            <Box key={f.regelId || f.bankId} sx={{ fontSize: 12.5, color: C.g600 }}>
              {`• ${f.bankName}: ${RENTEN_FORMEL_LABELS[f.formel.typ] || f.formel.typ}` +
                `${f.formel.prozent ? ` (${f.formel.prozent} %)` : ''}${f.stand ? ` — Stand ${f.stand}` : ''}`}
            </Box>
          ))}
        </Box>
      ) : null}
      <Box sx={{ fontSize: 12, color: C.g500, mt: 0.5 }}>{HINWEIS.rentenFormelFuss}</Box>
    </Box>
  );
}

export default function AbleitungPanel({
  erg,
  banken,
  formeln,
  sel,
  setSel,
  werte,
  setWerte,
  busy,
  analyseBusy,
  onUebernehmen,
  onAnalysieren,
  onFormelSpeichern
}) {
  const [editorAuf, setEditorAuf] = useState(false);
  const gewaehlt = erg.ableitungen.filter((a) => sel[a.feld]);

  return (
    <Panel
      titel="Dokumenten-Recheck & Feld-Ableitung (Bibi)"
      kopfRechts={
        <>
          <Box component="span" sx={{ fontSize: 13.5, color: C.g500 }}>
            {`${erg.zaehler.dokument} aus Dokumenten (OCR) · ${erg.zaehler.berechnung} errechnet · ` +
              `${erg.zaehler.abgedeckt} offene Pflichtangabe(n) abdeckbar`}
          </Box>
          <Box sx={{ marginLeft: 'auto' }}>
            <Knopf
              klein
              farbe="#2E7D32"
              disabled={busy || gewaehlt.length === 0}
              onClick={onUebernehmen}
            >
              {busy ? 'Übernehme…' : `Ausgewählte übernehmen (${gewaehlt.length})`}
            </Knopf>
          </Box>
        </>
      }
      sx={{ mb: 2.25 }}
    >
      {erg.ableitungen.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mb: 1.25 }}>
          {erg.ableitungen.map((a) => (
            <AbleitungZeile
              key={a.feld}
              a={a}
              gewaehlt={!!sel[a.feld]}
              onSelect={(on) => setSel((s) => ({ ...s, [a.feld]: on }))}
              wert={werte[a.feld]}
              onWert={(w) => setWerte((s) => ({ ...s, [a.feld]: w }))}
            />
          ))}
        </Box>
      ) : null}

      {erg.rechecks.length > 0 ? (
        <Box sx={{ mb: 1.25 }}>
          <Box sx={{ fontSize: 12.5, fontWeight: 700, color: C.g700, mb: 0.75 }}>
            Noch nicht analysierte Dokumente — Recheck kann weitere Felder decken:
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {erg.rechecks.map((rc) => (
              <Box
                key={rc.docId}
                sx={{
                  display: 'flex',
                  gap: 1,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  border: `1px solid ${C.g200}`,
                  borderRadius: '8px',
                  padding: '6px 10px'
                }}
              >
                <Box component="span" sx={{ fontSize: 13.5, fontWeight: 700, color: C.g900 }}>
                  {rc.name}
                </Box>
                {rc.analyseStatus === 'fehler' ? (
                  <Box
                    component="span"
                    sx={{
                      fontSize: 12,
                      fontWeight: 800,
                      color: '#B71C1C',
                      background: 'var(--ef-ton-rot)',
                      padding: '1px 7px',
                      borderRadius: '99px'
                    }}
                  >
                    letzte Analyse fehlgeschlagen
                  </Box>
                ) : null}
                <Box component="span" sx={{ fontSize: 12.5, color: C.g500 }}>
                  {rc.potenzielleFelder.length > 0
                    ? `könnte u. a. decken: ${rc.potenzielleFelder.slice(0, 3).join(', ')}` +
                      `${rc.potenzielleFelder.length > 3 ? ` +${rc.potenzielleFelder.length - 3}` : ''}`
                    : 'Typ/Felder erst nach Analyse bekannt'}
                </Box>
                <Box sx={{ marginLeft: 'auto' }}>
                  <Knopf
                    klein
                    farbe="#1976D2"
                    disabled={!!analyseBusy}
                    onClick={() => onAnalysieren(rc.docId)}
                  >
                    {analyseBusy === rc.docId ? 'Analysiert…' : 'Jetzt analysieren (OCR)'}
                  </Knopf>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}

      <Box sx={{ borderTop: `1px solid ${C.g200}`, paddingTop: 1 }}>
        <Box
          component="button"
          type="button"
          onClick={() => setEditorAuf((x) => !x)}
          sx={{
            padding: '3px 10px',
            border: `1px solid ${C.g300}`,
            borderRadius: '6px',
            background: C.white,
            fontSize: 12.5,
            fontWeight: 700,
            color: C.g700,
            cursor: 'pointer',
            fontFamily: 'inherit'
          }}
        >
          {`${editorAuf ? '▾' : '▸'} Bank-Rentenformeln pflegen (${formeln.length} gepflegt)`}
        </Box>
        {editorAuf ? (
          <RentenFormelEditor
            banken={banken}
            formeln={formeln}
            busy={busy}
            onSpeichern={onFormelSpeichern}
          />
        ) : null}
      </Box>

      <Box sx={{ fontSize: 12, color: C.g500, mt: 1 }}>{HINWEIS.ableitungFuss}</Box>
    </Panel>
  );
}
