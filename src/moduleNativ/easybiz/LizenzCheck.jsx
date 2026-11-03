// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — §34i / §34c Lizenz-Check (Oberfläche).
//
// Links das fünfstufige Formular, rechts das Ergebnispanel — genau wie im
// HTML-Embed. Die Entscheidungslogik steht komplett in lizenzLogik.js; hier
// wird nur gerendert. Im Original musste „Einschätzung erstellen" gedrückt
// werden, die Anzeige aktualisierte sich aber ohnehin bei jeder Änderung —
// nativ rechnet die Ansicht live mit, der Button bleibt als Bestätigung.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { Box, Button, Grid, MenuItem, TextField, Typography } from '@mui/material';
import { Hinweis, Karte, KLEIN, Pille } from './bausteine';
import {
  FARBE,
  LC_DARLEHENSNEHMER,
  LC_DD,
  LC_HINWEIS_FUSS,
  LC_JANEIN,
  LC_JANEIN_UNKLAR,
  LC_L1,
  LC_OBJEKTART,
  LC_OVERRIDE,
  LC_ROLLEN,
  LC_ZUSH,
  LC_ZWECK
} from './konstanten';
import { AMPEL_SYMBOL, LC_START, STATUS_LABEL, lizenzCheck } from './lizenzLogik';

export { LC_START };

/** Nummerierter Abschnittskopf (Original: .lc-section + .lc-num). */
function Abschnitt({ nr, children }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mt: 2,
        mb: 1,
        pb: 0.75,
        borderBottom: `1px solid ${FARBE.rahmen}`,
        fontSize: 14,
        fontWeight: 700
      }}
    >
      <Box
        sx={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          background: nr === '–' ? '#94a3b8' : FARBE.primaer,
          color: '#fff',
          fontSize: 12.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        {nr}
      </Box>
      {children}
    </Box>
  );
}

/** Auswahlkachel mit Titel und Erläuterung (Original: .radio-opt). */
function Wahl({ gewaehlt, label, beschreibung, onClick }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        font: 'inherit',
        cursor: 'pointer',
        p: 1.25,
        mb: 0.75,
        borderRadius: 1.5,
        border: `1.5px solid ${gewaehlt ? FARBE.primaer : FARBE.rahmen}`,
        background: gewaehlt ? FARBE.tealHell : 'var(--ef-karte)'
      }}
    >
      <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{label}</Typography>
      {beschreibung ? (
        <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.25 }}>
          {beschreibung}
        </Typography>
      ) : null}
    </Box>
  );
}

function Auswahl({ label, wert, onChange, optionen }) {
  return (
    <TextField
      {...KLEIN}
      select
      label={label}
      value={wert ?? ''}
      onChange={(e) => onChange(e.target.value)}
    >
      {optionen.map((o) => (
        <MenuItem key={String(o.wert)} value={o.wert}>
          {o.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

export default function LizenzCheck({ stand, onAendern, kundenname, onMeldung }) {
  const f = { ...LC_START, ...(stand ?? {}) };
  const [kopiert, setKopiert] = useState(false);
  const ergebnis = useMemo(() => lizenzCheck(f, kundenname), [f, kundenname]);

  const setze = (k, v) => onAendern({ ...f, [k]: v });

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(ergebnis.textbaustein);
      setKopiert(true);
      setTimeout(() => setKopiert(false), 2000);
    } catch {
      onMeldung?.('Kopieren nicht möglich', 'warn');
    }
  }

  const zeigeEinfluss = f.dn !== 'jur';
  const zeigeL2 = zeigeEinfluss && f.l1 === 'ja';
  const zeigeObjart = f.besi === 'ja';

  return (
    <Grid container spacing={2} alignItems="flex-start">
      {/* ── LINKS: Formular ─────────────────────────────────────────────── */}
      <Grid item xs={12} md={7}>
        <Karte
          titel="⚖️ §34i / §34c Lizenz-Check"
          unterTitel="Entscheidungshilfe – ersetzt keine Rechtsberatung"
        >
          <Abschnitt nr="1">Wer ist Darlehensnehmer / Vertragspartner?</Abschnitt>
          {LC_DARLEHENSNEHMER.map((o) => (
            <Wahl
              key={o.wert}
              gewaehlt={f.dn === o.wert}
              label={o.label}
              beschreibung={o.beschreibung}
              onClick={() => setze('dn', o.wert)}
            />
          ))}
          {ergebnis.autoPille ? (
            <Box sx={{ mt: 0.75 }}>
              <Pille>{ergebnis.autoPille}</Pille>
            </Box>
          ) : null}

          <Abschnitt nr="–">Status Override</Abschnitt>
          <Auswahl
            label="Status Override"
            wert={f.override}
            onChange={(v) => setze('override', v)}
            optionen={LC_OVERRIDE}
          />

          {zeigeEinfluss ? (
            <>
              <Abschnitt nr="2">Einfluss-Check – Unternehmensbezug</Abschnitt>
              <Typography
                sx={{ fontSize: 12.5, color: 'text.secondary', mb: 1.25, lineHeight: 1.5 }}
              >
                Auch bei Privatkunden: prüfen ob Anstellung, GF-Funktion, Beteiligung oder
                Familienverhältnisse zur Firma bestehen.
              </Typography>
              <Typography sx={{ fontSize: 12.5, fontWeight: 600, mb: 0.75 }}>
                Level 1: Unternehmensbezug vorhanden?
              </Typography>
              {LC_L1.map((o) => (
                <Wahl
                  key={o.wert}
                  gewaehlt={f.l1 === o.wert}
                  label={o.label}
                  beschreibung={o.beschreibung}
                  onClick={() => setze('l1', o.wert)}
                />
              ))}

              {zeigeL2 ? (
                <Box
                  sx={{
                    mt: 1.25,
                    p: 1.5,
                    borderRadius: 1.5,
                    background: FARBE.flaeche,
                    border: `1px solid ${FARBE.rahmen}`
                  }}
                >
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700, mb: 1 }}>
                    🔍 Level 2: Rolle / Einfluss im Unternehmen
                  </Typography>
                  <Grid container spacing={1}>
                    {LC_ROLLEN.map((r) => (
                      <Grid item xs={12} sm={6} key={r.wert}>
                        <Wahl
                          gewaehlt={f.rolle === r.wert}
                          label={r.label}
                          beschreibung={r.beschreibung}
                          onClick={() => setze('rolle', r.wert)}
                        />
                      </Grid>
                    ))}
                  </Grid>

                  {f.rolle === 'D' ? (
                    <Box sx={{ mt: 1 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 600, mb: 0.75 }}>
                        Art des beherrschenden Einflusses
                      </Typography>
                      {LC_DD.map((o) => (
                        <Wahl
                          key={o.wert}
                          gewaehlt={f.dd === o.wert}
                          label={o.label}
                          onClick={() => setze('dd', o.wert)}
                        />
                      ))}
                    </Box>
                  ) : null}

                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, mt: 1.25, mb: 0.75 }}>
                    Darlehen steht im Zusammenhang mit dem Unternehmen?
                  </Typography>
                  {LC_ZUSH.map((o) => (
                    <Wahl
                      key={o.wert}
                      gewaehlt={f.zush === o.wert}
                      label={o.label}
                      beschreibung={o.beschreibung}
                      onClick={() => setze('zush', o.wert)}
                    />
                  ))}
                </Box>
              ) : null}
            </>
          ) : null}

          <Abschnitt nr="3">Mittelverwendung / Zweck</Abschnitt>
          <Auswahl
            label="Mittelverwendung"
            wert={f.zweck}
            onChange={(v) => setze('zweck', v)}
            optionen={LC_ZWECK}
          />

          <Abschnitt nr="4">Immobiliarbezug</Abschnitt>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <Auswahl
                label="Erwerb/Erhaltung Eigentum Grundstück?"
                wert={f.grund}
                onChange={(v) => setze('grund', v)}
                optionen={LC_JANEIN_UNKLAR}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Auswahl
                label="Dingliche Besicherung?"
                wert={f.besi}
                onChange={(v) => setze('besi', v)}
                optionen={LC_JANEIN_UNKLAR}
              />
            </Grid>
          </Grid>
          {zeigeObjart ? (
            <Box
              sx={{
                mt: 1.25,
                p: 1.5,
                borderRadius: 1.5,
                background: FARBE.flaeche,
                border: `1px solid ${FARBE.rahmen}`
              }}
            >
              <Typography sx={{ fontSize: 13.5, fontWeight: 700, mb: 1 }}>
                🏠 Sicherungsobjekt
              </Typography>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <Auswahl
                    label="Objektart"
                    wert={f.objart}
                    onChange={(v) => setze('objart', v)}
                    optionen={LC_OBJEKTART}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Auswahl
                    label="Überwiegt Wohnen (>50%)?"
                    wert={f.ueberw}
                    onChange={(v) => setze('ueberw', v)}
                    optionen={LC_JANEIN}
                  />
                </Grid>
              </Grid>
            </Box>
          ) : null}

          <Abschnitt nr="5">Optionale Prüffelder</Abschnitt>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                {...KLEIN}
                label="Nettodarlehen (€)"
                value={f.betrag ?? ''}
                onChange={(e) => setze('betrag', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Auswahl
                label="Existenzgründung?"
                wert={f.exist}
                onChange={(v) => setze('exist', v)}
                optionen={[
                  { wert: 'nein', label: 'Nein' },
                  { wert: 'ja', label: 'Ja' },
                  { wert: 'unklar', label: 'Unklar' }
                ]}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Auswahl
                label="Ehepartner als Mitdarlehensnehmer?"
                wert={f.ehe}
                onChange={(v) => setze('ehe', v)}
                optionen={[
                  { wert: 'nein', label: 'Nein' },
                  { wert: 'ja', label: 'Ja' }
                ]}
              />
            </Grid>
            {f.ehe === 'ja' ? (
              <Grid item xs={12} sm={6}>
                <Auswahl
                  label="Ehepartner mit Unternehmensvorteil?"
                  wert={f.eheV}
                  onChange={(v) => setze('eheV', v)}
                  optionen={LC_JANEIN}
                />
              </Grid>
            ) : null}
          </Grid>

          <Button
            fullWidth
            variant="contained"
            onClick={() => onMeldung?.('Einschätzung aktualisiert', 'ok')}
            sx={{
              mt: 2,
              textTransform: 'none',
              fontWeight: 700,
              background: FARBE.primaer,
              '&:hover': { background: FARBE.dunkel }
            }}
          >
            ⚖️ Einschätzung erstellen / aktualisieren
          </Button>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 1, lineHeight: 1.6 }}>
            {LC_HINWEIS_FUSS}
          </Typography>
        </Karte>
      </Grid>

      {/* ── RECHTS: Ergebnis ────────────────────────────────────────────── */}
      <Grid item xs={12} md={5}>
        <Karte sx={{ position: { md: 'sticky' }, top: { md: 16 } }} bodySx={{ p: 0 }}>
          <Box
            sx={{
              textAlign: 'center',
              p: 2.5,
              borderBottom: `1px solid ${FARBE.rahmen}`,
              background: FARBE.flaeche
            }}
          >
            <Box
              sx={{
                width: 62,
                height: 62,
                borderRadius: '50%',
                fontSize: 28,
                mx: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background:
                  ergebnis.ampel === 'g'
                    ? FARBE.gruenHell
                    : ergebnis.ampel === 'y'
                      ? FARBE.gelbHell
                      : ergebnis.ampel === 'r'
                        ? FARBE.rotHell
                        : '#eef2f6',
                border: `2px solid ${
                  ergebnis.ampel === 'g'
                    ? FARBE.gruen
                    : ergebnis.ampel === 'y'
                      ? FARBE.gelb
                      : ergebnis.ampel === 'r'
                        ? FARBE.rot
                        : '#cbd5e1'
                }`
              }}
            >
              {AMPEL_SYMBOL[ergebnis.ampel || 'neutral']}
            </Box>
            <Typography sx={{ fontSize: 15, fontWeight: 800, mt: 1.25 }}>
              {ergebnis.titel}
            </Typography>
            <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mt: 0.25 }}>
              {ergebnis.untertitel}
            </Typography>
            <Box sx={{ mt: 1 }}>
              <Pille
                farbe={ergebnis.lizenz ? FARBE.dunkel : '#64748b'}
                hintergrund={ergebnis.lizenz ? FARBE.tealHell : '#eef2f6'}
              >
                {ergebnis.lizenz ? `${ergebnis.lizenz} GewO` : 'Unbestimmt'}
              </Pille>
            </Box>
          </Box>

          <Box sx={{ p: 2 }}>
            <Typography
              sx={{ fontSize: 12.5, fontWeight: 800, mb: 0.75 }}
            >
              Begründung
            </Typography>
            <Typography sx={{ fontSize: 14, lineHeight: 1.6, mb: 2 }}>
              {ergebnis.begruendung}
            </Typography>

            {ergebnis.hinweise.length ? (
              <>
                <Typography
                  sx={{ fontSize: 12.5, fontWeight: 800, mb: 0.75 }}
                >
                  Hinweise
                </Typography>
                {ergebnis.hinweise.map((h, i) => (
                  <Hinweis key={i} art={h.t}>
                    {h.m}
                  </Hinweis>
                ))}
                <Box sx={{ mb: 1.5 }} />
              </>
            ) : null}

            {ergebnis.fehlend.length ? (
              <>
                <Typography
                  sx={{ fontSize: 12.5, fontWeight: 800, mb: 0.75 }}
                >
                  Fehlende Angaben
                </Typography>
                <Box component="ul" sx={{ pl: 2.5, m: 0, mb: 2 }}>
                  {ergebnis.fehlend.map((m) => (
                    <Box component="li" key={m} sx={{ fontSize: 14, color: FARBE.rotDunkel }}>
                      {m}
                    </Box>
                  ))}
                </Box>
              </>
            ) : null}

            {ergebnis.textbaustein ? (
              <>
                <Typography
                  sx={{ fontSize: 12.5, fontWeight: 800, mb: 0.75 }}
                >
                  Textbaustein Übergabeschreiben
                </Typography>
                <Box
                  sx={{
                    whiteSpace: 'pre-wrap',
                    fontSize: 12.5,
                    fontFamily: 'inherit',
                    background: FARBE.flaeche,
                    border: `1px solid ${FARBE.rahmen}`,
                    borderRadius: 1.5,
                    p: 1.5,
                    maxHeight: 260,
                    overflow: 'auto'
                  }}
                >
                  {ergebnis.textbaustein}
                </Box>
                <Button
                  size="small"
                  onClick={kopieren}
                  sx={{ mt: 1, textTransform: 'none', fontWeight: 600 }}
                >
                  {kopiert ? '✅ Kopiert!' : '📋 Text kopieren'}
                </Button>
              </>
            ) : null}

            <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 1.5 }}>
              Auto-Status: <strong>{STATUS_LABEL[ergebnis.autoStatus] || '–'}</strong>
            </Typography>
          </Box>
        </Karte>
      </Grid>
    </Grid>
  );
}
