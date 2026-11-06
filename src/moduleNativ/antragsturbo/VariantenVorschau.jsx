// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Automatisierungsvorschau EINES Varianten-Vorgangs.
//
// Martin 30.08.2026: „den button Felder im Workflow dann in der Liste
// öffnungsfähig machen in dem jeweiligen easybaufi pro Automatisierungsvorschau
// je nach bankangebot."
//
// Gezeigt wird der eigene Pro-Vorgang DIESER Bank: was die Automatik an den
// EP2-Feldern ändern würde (alt → neu, mit Regel/Quelle/Begründung), was sie
// bewusst NICHT geändert hat (Prüf-Flags nicht-faktentreuer Regeln) und wie die
// Bank den Fall nach ihren Annahme-Kriterien bewertet.
//
// LESEND. Nichts auf dieser Seite schreibt in EP2 oder in die Fachdaten — die
// Übernahme einer Anpassung bleibt ein eigener, ausdrücklicher Schritt.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/compat/router';

import Box from '@mui/material/Box';

import { fmtWert, Knopf, Panel } from './Bausteine';
import * as quelle from './datenquelle';
import { empfohlenerEinreichungsweg } from './einreichungsweg';
import { C } from './texte';
import ModulKopf from '../gemeinsam/ModulKopf';

const AMPEL_STIL = {
  rot: { farbe: '#B71C1C', flaeche: '#FFEBEE', rahmen: '#FFCDD2', text: 'K.O. — Bank gesperrt' },
  gelb: { farbe: '#6D4C00', flaeche: '#FFF8E1', rahmen: '#FFE082', text: 'Mit Auflagen machbar' },
  gruen: { farbe: '#1B5E20', flaeche: '#E8F5E9', rahmen: '#A5D6A7', text: 'Machbar' }
};

/** Kleine Kennzahl-Kachel. */
function Kennzahl({ titel, wert, ton }) {
  return (
    <Box
      sx={{
        background: ton?.flaeche ?? C.white,
        border: `1px solid ${ton?.rahmen ?? C.g200}`,
        borderRadius: '8px',
        padding: '10px 12px',
        minWidth: 130
      }}
    >
      <Box
        sx={{ fontSize: 12, color: C.g500, letterSpacing: '0.05em' }}
      >
        {titel}
      </Box>
      <Box sx={{ fontSize: 17, fontWeight: 800, color: ton?.farbe ?? C.g900, mt: 0.25 }}>
        {wert}
      </Box>
    </Box>
  );
}

/** Eine Feldanpassung: alt → neu mit Herkunft. */
function AenderungsZeile({ a }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1.25,
        alignItems: 'baseline',
        padding: '9px 12px',
        background: C.white,
        border: `1px solid ${C.g200}`,
        borderLeft: `4px solid ${a.faktentreu === false ? '#FBC02D' : '#1976D2'}`,
        borderRadius: '7px',
        mb: 0.75,
        fontSize: 12
      }}
    >
      <Box component="code" sx={{ fontWeight: 700, color: C.g900 }}>
        {a.feld}
      </Box>
      <Box component="span" sx={{ color: C.g600 }}>
        {`${fmtWert(a.alt)} → `}
        <b style={{ color: '#1976D2' }}>{fmtWert(a.neu)}</b>
      </Box>
      {a.regelId != null ? (
        <Box component="span" sx={{ fontSize: 12.5, color: C.g500 }}>
          {`Regel ${String(a.regelId)}`}
        </Box>
      ) : null}
      {a.quelle ? (
        <Box component="span" sx={{ fontSize: 12.5, color: C.g500 }}>
          {`Quelle: ${a.quelle}`}
        </Box>
      ) : null}
      {a.begruendung ? (
        <Box component="span" sx={{ flexBasis: '100%', color: C.g600 }}>
          {a.begruendung}
        </Box>
      ) : null}
    </Box>
  );
}

export default function VariantenVorschau({ vorgangId }) {
  const router = useRouter();
  const [daten, setDaten] = useState(null);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');

  const laden = useCallback(async () => {
    if (!vorgangId) return;
    setLaedt(true);
    setFehler('');
    try {
      setDaten(await quelle.variantenVorschauLaden(vorgangId));
    } catch (e) {
      setDaten(null);
      setFehler(e?.message || 'Vorschau konnte nicht geladen werden.');
    } finally {
      setLaedt(false);
    }
  }, [vorgangId]);

  useEffect(() => {
    laden();
  }, [laden]);

  const tv = daten?.vorgang?.turboVariante;
  const machbarkeit = daten?.machbarkeit;
  const ton = AMPEL_STIL[machbarkeit?.ampel] ?? null;
  const aenderungen = daten?.aenderungen ?? [];
  const flags = daten?.pruefFlags ?? [];
  const at = daten?.fachdaten?.antragsteller ?? [];
  const immos = daten?.fachdaten?.immobilien ?? [];

  return (
    <Box sx={{ background: C.g50, padding: '22px', boxSizing: 'border-box', minHeight: '100%' }}>
      <ModulKopf
        modul="antragsturbo"
        icon="tabler:rocket"
        titel={
          tv?.bankName ? `Automatisierungsvorschau — ${tv.bankName}` : 'Automatisierungsvorschau'
        }
        untertitel={
          daten?.vorgang
            ? `${daten.vorgang.vorgangsnummer} · eigener Pro-Vorgang dieser Bankvariante`
            : 'Varianten-Vorgang der Antragsarena'
        }
      />

      <Box sx={{ display: 'flex', gap: 1.25, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Knopf farbe="#455A64" onClick={() => router?.push?.('/pro/antragsturbo')}>
          ← Zurück zur Antragsarena
        </Knopf>
        {daten?.quellVorgang ? (
          <Box
            component="a"
            onClick={() =>
              router?.push?.(`/pro/antragsturbo?caseId=${daten.vorgang.turboVariante.quellCaseId}`)
            }
            sx={{ color: '#1976D2', cursor: 'pointer', fontWeight: 600, fontSize: 14 }}
          >
            {`Quellvorgang ${daten.quellVorgang.vorgangsnummer} öffnen →`}
          </Box>
        ) : null}
      </Box>

      {fehler ? (
        <Box
          sx={{
            background: '#FFEBEE',
            border: '1px solid #EF9A9A',
            borderRadius: '8px',
            padding: '9px 14px',
            mb: 1.75,
            fontSize: 14,
            color: '#B71C1C'
          }}
        >
          {fehler}
        </Box>
      ) : null}

      {daten?.hinweis ? (
        <Box
          sx={{
            background: 'var(--ef-ton-gelb)',
            border: '1px solid #FFE082',
            borderLeft: '4px solid #FBC02D',
            borderRadius: '8px',
            padding: '9px 14px',
            mb: 1.75,
            fontSize: 14,
            color: '#6D4C00'
          }}
        >
          {daten.hinweis}
        </Box>
      ) : null}

      {laedt && !daten ? (
        <Box sx={{ color: C.g500, padding: '30px' }}>Lädt…</Box>
      ) : !daten ? null : (
        <>
          {/* Kennzahlen */}
          <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap', mb: 2.25 }}>
            <Kennzahl titel="Bank" wert={tv?.bankName || '—'} />
            {/* Empfohlene Plakette (Martin 06.09.2026) — gleiche Regel wie Turbo-Tabelle und Fallliste. */}
            <Kennzahl
              titel="Einreichung"
              wert={
                tv?.bankName
                  ? empfohlenerEinreichungsweg({
                      bankName: tv.bankName,
                      kategorie: tv.bankKategorie
                    }).label
                  : '—'
              }
            />
            <Kennzahl
              titel="Machbarkeit"
              wert={
                machbarkeit ? (machbarkeit.koGesperrt ? 'K.O.' : machbarkeit.machbarkeitScore) : '—'
              }
              ton={ton}
            />
            <Kennzahl titel="Anpassungen" wert={aenderungen.length} />
            <Kennzahl titel="Prüf-Flags" wert={flags.length} />
            <Kennzahl
              titel="Kriterien-Abdeckung"
              wert={machbarkeit?.abdeckung ? `${machbarkeit.abdeckung.prozent} %` : '—'}
            />
            <Kennzahl titel="Varianten-Status" wert={daten.status} />
          </Box>

          {/* Vorgangs-Steckbrief */}
          <Panel sx={{ mb: 2.25 }}>
            <Box sx={{ fontSize: 14, fontWeight: 800, color: C.g900, mb: 1 }}>
              Pro-Vorgang dieser Variante
            </Box>
            <Box sx={{ fontSize: 13.5, color: C.g700, lineHeight: 1.7 }}>
              <div>
                <b>Vorgang:</b> {daten.vorgang.vorgangsnummer} · {daten.vorgang.name}
              </div>
              <div>
                <b>Zweck / Stage:</b> {daten.vorgang.zweck || '—'} · {daten.vorgang.stage || '—'}
              </div>
              <div>
                <b>Antragsteller:</b>{' '}
                {at.length
                  ? at.map((a) => [a.vorname, a.nachname].filter(Boolean).join(' ')).join(' & ')
                  : '—'}
              </div>
              <div>
                <b>Objekte:</b>{' '}
                {immos.length
                  ? immos
                      .map(
                        (im) => `${im.typ ?? 'objekt'}: ${im.ort ?? im.strasse ?? 'ohne Adresse'}`
                      )
                      .join(' · ')
                  : '—'}
              </div>
              <div style={{ color: C.g500, fontSize: 12.5, marginTop: 6 }}>
                Dieser Vorgang erscheint bewusst NUR in der Antragsarena — das EasyBaufi-Hauptmodul
                listet ihn nicht.
              </div>
            </Box>
          </Panel>

          {/* Feldanpassungen */}
          <Panel sx={{ mb: 2.25 }}>
            <Box sx={{ fontSize: 14, fontWeight: 800, color: C.g900, mb: 1 }}>
              {`Was die Automatik für ${tv?.bankName || 'diese Bank'} anpasst (${aenderungen.length})`}
            </Box>
            {aenderungen.length === 0 ? (
              <Box sx={{ fontSize: 13.5, color: C.g500 }}>
                Keine bankspezifische Anpassung — der Basis-Body geht unverändert an diese Bank.
              </Box>
            ) : (
              aenderungen.map((a, i) => <AenderungsZeile key={`${a.feld}-${i}`} a={a} />)
            )}
          </Panel>

          {/* Prüf-Flags */}
          {flags.length > 0 ? (
            <Panel sx={{ mb: 2.25 }}>
              <Box sx={{ fontSize: 14, fontWeight: 800, color: C.g900, mb: 1 }}>
                {`Bewusst NICHT angewandt — Prüf-Flags (${flags.length})`}
              </Box>
              <Box sx={{ fontSize: 12.5, color: C.g500, mb: 1 }}>
                Diese Regeln sind nicht faktentreu und werden deshalb niemals still angewandt. Sie
                sind ausschließlich nach dokumentierter, fallbezogener Rücksprache mit der Bank
                zulässig.
              </Box>
              {flags.map((f, i) => (
                <Box
                  key={`flag-${i}`}
                  sx={{
                    padding: '8px 12px',
                    background: 'var(--ef-ton-gelb)',
                    border: '1px solid #FFE082',
                    borderLeft: '4px solid #FBC02D',
                    borderRadius: '7px',
                    mb: 0.75,
                    fontSize: 13.5,
                    color: '#6D4C00'
                  }}
                >
                  <b>{f.kriterium}</b>
                  {` — ${f.hinweisText ?? ''}`}
                  {f.feldPfad ? (
                    <>
                      {' · '}
                      <Box component="code">{f.feldPfad}</Box>
                    </>
                  ) : null}
                </Box>
              ))}
            </Panel>
          ) : null}

          {/* Annahme-Kriterien der Bank */}
          {machbarkeit?.trefferliste?.length ? (
            <Panel sx={{ mb: 2.25 }}>
              <Box sx={{ fontSize: 14, fontWeight: 800, color: C.g900, mb: 1 }}>
                {`Annahme-Kriterien dieser Bank (${machbarkeit.trefferliste.length})`}
              </Box>
              {machbarkeit.trefferliste.map((t, i) => (
                <Box
                  key={`${t.kriterium}-${i}`}
                  sx={{
                    display: 'flex',
                    gap: 1,
                    alignItems: 'baseline',
                    padding: '6px 0',
                    borderBottom: `1px solid ${C.g100}`,
                    fontSize: 12
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      fontSize: 12,
                      fontWeight: 800,
                      padding: '1px 7px',
                      borderRadius: '99px',
                      flexShrink: 0,
                      color:
                        t.status === 'verletzt'
                          ? '#B71C1C'
                          : t.status === 'erfuellt'
                            ? '#1B5E20'
                            : C.g600,
                      background:
                        t.status === 'verletzt'
                          ? '#FFEBEE'
                          : t.status === 'erfuellt'
                            ? '#E8F5E9'
                            : C.g50
                    }}
                  >
                    {t.status}
                  </Box>
                  <Box sx={{ flex: 1, color: C.g700 }}>
                    <b>{t.kriterium}</b>
                    {t.begruendung ? (
                      <Box component="span" sx={{ color: C.g500 }}>{` — ${t.begruendung}`}</Box>
                    ) : null}
                  </Box>
                </Box>
              ))}
            </Panel>
          ) : null}

          {/* Fehlende Angaben — die Arbeitsliste dieser Bank */}
          {machbarkeit?.fehlendeDatenpunkte?.length ? (
            <Panel>
              <Box sx={{ fontSize: 14, fontWeight: 800, color: C.g900, mb: 1 }}>
                {`Für diese Bank noch nachzutragen (${machbarkeit.fehlendeDatenpunkte.length})`}
              </Box>
              {machbarkeit.fehlendeDatenpunkte.map((d, i) => (
                <Box key={`${d.feldPfad}-${i}`} sx={{ fontSize: 13.5, color: C.g700, mb: 0.5 }}>
                  {`• ${d.label}`}
                </Box>
              ))}
            </Panel>
          ) : null}
        </>
      )}
    </Box>
  );
}
