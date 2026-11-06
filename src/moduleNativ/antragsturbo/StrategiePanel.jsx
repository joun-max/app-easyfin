// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Panel „Optimierungs-Strategien (Bibi)".
//
// Karten je passender Strategie + optionale Musterfall-Ansicht mit dem
// kompletten Ideen-Katalog (nach Kategorie gruppiert, matchende grün markiert).
//
// Stand 30.08.2026 (Martin):
//  · „alles größere Schriftart" — die Karten liefen auf 9,5–13 px, jetzt
//    durchgehend 13–16 px; die Rasterspalten wachsen mit (380 px).
//  · „was soll eq bedeuten?" — Auslöser stehen in Klartext
//    (texte.js#ausloeserKlartext) statt als Rohform `zweck eq Kauf`.
//  · „das Feld Freigabe muss anklickbar sein, sodass man direkt in bibi
//    abspringt aber auch wieder zurückkommt" — das Freigabe-Kennzeichen ist ein
//    Knopf nach /pro/bibi mit Prüfauftrag und Rückweg (`zurueck`).
//  · „unter jeder optimierungsstrategie muss ein chatfeld sein" —
//    StrategieDialogFeld unter jeder Karte.
//
// Stand 25.09.2026 (S7 Strategie × Bankwissen) — Prop-Vertrag `bankBewertungen`
// (OPTIONAL; ohne Prop bleibt jede Karte unverändert):
//
//   bankBewertungen = {
//     [strategieId]: [
//       { bankId: '…', bankName: 'DKB', bankBewertung: { ergebnis, pflicht, belege, offeneFragen } },
//       …                                   // ein Eintrag je Fallbank
//     ]
//   }
//
//   ergebnis ∈ 'passt' | 'passtNicht' | 'unbekannt' | 'ohneVoraussetzung'
//   (strategieBankMatch.js#BEWERTUNG). Statt der Liste ist auch eine Map
//   { [bankId]: { bankName, bankBewertung } } erlaubt; `ergebnis` darf flach am
//   Eintrag stehen. Die Karte zeigt unter dem Titel
//   „Bankwissen: 3 passen (…) · 2 offen (…) · 1 ausgeschlossen (…)".
//
//   Befüllen (Modul.jsx, sobald freigegeben): je Fallbank
//   quelle.strategieBankmatchLaden(caseId, bankId) → `.data` sammeln und mit
//   bankBewertungenSammeln([data, …]) in die Map überführen.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';

import Box from '@mui/material/Box';

import { Panel } from './Bausteine';
import StrategieDialogFeld from './StrategieDialogFeld';
import * as quelle from './datenquelle';
import { ausloeserKlartext, C, HINWEIS } from './texte';

/**
 * Antworten von GET /api/antragsturbo/strategie-bankmatch (je Fallbank das
 * `data`-Objekt) → Prop `bankBewertungen` (strategieId → Einträge je Bank).
 */
export function bankBewertungenSammeln(bankmatchListe) {
  const map = {};
  for (const d of bankmatchListe ?? []) {
    if (!d) continue;
    const bankId = String(d.bank?.bankId ?? d.bank?._id ?? '');
    const bankName = String(d.bank?.name ?? '');
    for (const gruppe of ['passend', 'unbekannt', 'ausgeschlossen', 'ohneVoraussetzung']) {
      for (const s of d[gruppe] ?? []) {
        if (!s?.id || !s.bankBewertung) continue;
        (map[s.id] ??= []).push({ bankId, bankName, bankBewertung: s.bankBewertung });
      }
    }
  }

  return map;
}

/** Einträge einer Strategie (Liste oder Map) → {passt, offen, ausgeschlossen} mit Banknamen. */
export function bankwissenZaehlen(eintraege) {
  const liste = Array.isArray(eintraege)
    ? eintraege
    : eintraege && typeof eintraege === 'object'
      ? Object.entries(eintraege).map(([bankId, e]) => ({ bankId, ...e }))
      : [];
  const raus = { passt: [], offen: [], ausgeschlossen: [] };
  for (const e of liste) {
    const ergebnis = e?.bankBewertung?.ergebnis ?? e?.ergebnis ?? '';
    const name = String(e?.bankName ?? e?.name ?? e?.bankId ?? '').trim() || '?';
    if (ergebnis === 'passt') raus.passt.push(name);
    else if (ergebnis === 'unbekannt') raus.offen.push(name);
    else if (ergebnis === 'passtNicht') raus.ausgeschlossen.push(name);
  }

  return raus;
}

/** Banknamen kurz: höchstens vier, Rest als „+n". */
function namenKurz(namen) {
  return namen.length > 4
    ? `${namen.slice(0, 4).join(', ')} +${namen.length - 4}`
    : namen.join(', ');
}

/** Zeile „Bankwissen: 3 passen · 2 offen · 1 ausgeschlossen" unter dem Kartentitel. */
function BankwissenZeile({ eintraege }) {
  const z = bankwissenZaehlen(eintraege);
  const segmente = [
    ['passt', z.passt, HINWEIS.bankwissenKarte.passen(z.passt.length), '#1B5E20'],
    ['offen', z.offen, HINWEIS.bankwissenKarte.offen, '#6D4C00'],
    ['ausgeschlossen', z.ausgeschlossen, HINWEIS.bankwissenKarte.ausgeschlossen, C.g500]
  ].filter(([, namen]) => namen.length > 0);
  if (!segmente.length) return null;

  return (
    <Box
      title={HINWEIS.bankwissenKarteTitel}
      sx={{ fontSize: 14, color: C.g600, marginTop: '3px', lineHeight: 1.5 }}>
      <Box component="span" sx={{ fontWeight: 800, color: C.g700 }}>
        {`${HINWEIS.bankwissenKarte.titel} `}
      </Box>
      {segmente.map(([key, namen, label, farbe], i) => (
        <Box component="span" key={key}>
          {i > 0 ? ' · ' : ''}
          <Box component="span" sx={{ fontWeight: 700, color: farbe }}>
            {`${namen.length} ${label}`}
          </Box>
          <Box component="span" title={namen.join(', ')} sx={{ color: C.g500 }}>
            {` (${namenKurz(namen)})`}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/**
 * Sprungziel „in Bibi klären" — mit Prüfauftrag und Rückweg an genau diese
 * Stelle. Bibi zeigt daraus eine Rückkehrleiste (moduleNativ/bibi/Modul.jsx).
 */
export function bibiPruefLink(v) {
  const auftrag = [
    v?.name,
    v?.verifyInBibi ? `Prüfpunkte: ${v.verifyInBibi}` : '',
    v?.bankKandidatenTyp ? `Bank-Kandidaten: ${v.bankKandidatenTyp}` : ''
  ]
    .filter(Boolean)
    .join(' — ');
  const zurueck =
    typeof window === 'undefined'
      ? '/antragsturbo'
      : `${window.location.pathname}${window.location.search}`;
  const p = new URLSearchParams({ bereich: 'banken', auftrag, zurueck });

  return `/pro/bibi?${p.toString()}`;
}

/** Eine Optimierungs-Strategie als Karte inkl. Infobox, Details und Dialogfeld. */
export function StrategieCard({
  v,
  zeigeMatch = false,
  caseId,
  verlauf,
  onVerlauf,
  onNeueIdee,
  // Anwendungs-Erfassung (Martin 30.08.2026): der Klick, ohne den später
  // niemand sagen kann, welche der 79 Strategien überhaupt genutzt wird.
  ereignis,
  ereignisBusy = false,
  onEreignis,
  // S7: Bewertung dieser Strategie je Fallbank (Eintrag aus `bankBewertungen`).
  bankwissen
}) {
  const [auf, setAuf] = useState(false);

  const freigabeText = v.autoAnlageEffektiv
    ? 'Auto-Anlage'
    : v.nurMitBankfreigabe
      ? 'Nur mit Bank-Freigabe'
      : 'Freigabe';

  return (
    <Box
      sx={{
        border: `1px solid ${zeigeMatch && v.matcht ? '#A5D6A7' : C.g200}`,
        borderRadius: '9px',
        padding: '13px 15px',
        background: C.white,
        opacity: zeigeMatch && !v.matcht ? 0.75 : 1
      }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <Box sx={{ fontWeight: 800, color: C.g900, fontSize: 15.5, flex: 1, minWidth: 200 }}>
          {v.name}
        </Box>
        {zeigeMatch ? (
          <Box
            component="span"
            sx={{
              fontSize: 13.5,
              fontWeight: 800,
              padding: '2px 9px',
              borderRadius: '99px',
              whiteSpace: 'nowrap',
              color: v.matcht ? '#1B5E20' : C.g500,
              background: v.matcht ? '#E8F5E9' : C.g50,
              border: v.matcht ? '1px solid #A5D6A7' : `1px solid ${C.g200}`
            }}>
            {v.matcht ? '✓ matcht diesen Fall' : 'kein Match'}
          </Box>
        ) : null}
        {/* Freigabe-Kennzeichen = Absprung nach Bibi (Martin 30.08.2026). Der
            Rückweg steckt als `zurueck` in der URL — Bibi blendet dafür oben
            eine Rückkehrleiste ein. */}
        <Box
          component="a"
          href={bibiPruefLink(v)}
          title={HINWEIS.freigabeSprungTitel}
          sx={{
            fontSize: 13.5,
            fontWeight: 800,
            padding: '2px 9px',
            borderRadius: '99px',
            whiteSpace: 'nowrap',
            textDecoration: 'none',
            cursor: 'pointer',
            color: v.autoAnlageEffektiv ? '#fff' : v.nurMitBankfreigabe ? '#B71C1C' : '#6D4C00',
            background: v.autoAnlageEffektiv
              ? '#2E7D32'
              : v.nurMitBankfreigabe
                ? '#FFEBEE'
                : '#FFF8E1',
            border: v.autoAnlageEffektiv
              ? 'none'
              : v.nurMitBankfreigabe
                ? '1px solid #FFCDD2'
                : '1px solid #FFE082',
            '&:hover': { filter: 'brightness(0.96)' }
          }}>
          {`${freigabeText} ↗`}
        </Box>
      </Box>
      {bankwissen ? <BankwissenZeile eintraege={bankwissen} /> : null}
      <Box sx={{ fontSize: 14, color: C.g500, margin: '3px 0 9px' }}>
        {`${v.kategorie} · Konfidenz ${v.confidence}`}
      </Box>
      <Box
        sx={{
          fontSize: 13.5,
          color: '#0D47A1',
          background: 'var(--ef-ton-blau)',
          border: '1px solid #BBDEFB',
          borderRadius: '7px',
          padding: '10px 12px',
          lineHeight: 1.5
        }}>
        <b>ℹ️ Warum möglich:</b> {v.infobox}
      </Box>
      <Box
        component="button"
        type="button"
        onClick={() => setAuf((a) => !a)}
        sx={{
          mt: 1,
          border: 'none',
          background: 'transparent',
          color: '#1976D2',
          fontWeight: 600,
          fontSize: 14,
          cursor: 'pointer',
          padding: 0,
          fontFamily: 'inherit'
        }}>
        {auf ? 'Details ausblenden ▲' : 'Details anzeigen ▼'}
      </Box>
      {auf ? (
        <Box
          sx={{
            mt: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.75,
            fontSize: 13.5,
            color: C.g700,
            lineHeight: 1.5
          }}>
          {zeigeMatch && Array.isArray(v.anwendbarWenn) && v.anwendbarWenn.length > 0 ? (
            <Box>
              <b>Gilt, wenn:</b> {ausloeserKlartext(v.anwendbarWenn)}
            </Box>
          ) : null}
          {v.effektBeschreibung ? (
            <Box>
              <b>Effekt:</b> {v.effektBeschreibung}
            </Box>
          ) : null}
          {v.feldWirkung ? (
            <Box>
              <b>Feldwirkung:</b> {v.feldWirkung}
            </Box>
          ) : null}
          {v.bankKandidatenTyp ? (
            <Box>
              <b>Bank-Kandidaten:</b> {v.bankKandidatenTyp}
            </Box>
          ) : null}
          {v.kalkHinweis ? (
            <Box>
              <b>Kalkulation:</b> {v.kalkHinweis}
            </Box>
          ) : null}
          {v.provisionHinweis ? (
            <Box>
              <b>Provision:</b> {v.provisionHinweis}
            </Box>
          ) : null}
          {v.verifyInBibi ? (
            <Box
              sx={{
                color: '#6D4C00',
                background: 'var(--ef-ton-gelb)',
                border: '1px solid #FFE082',
                borderRadius: '6px',
                padding: '8px 10px'
              }}>
              {`⚠️ In Bibi verifizieren: ${v.verifyInBibi}`}
            </Box>
          ) : null}
        </Box>
      ) : null}

      {/* ── Anwendungs-Erfassung ──────────────────────────────────────────
          Pro Fall matchen 8 bis 25 Strategien gleichzeitig. Erst dieser
          bewusste Klick trennt „wurde angezeigt" von „wurde genutzt" — ohne
          ihn wäre jede spätere Auswertung um Faktor 10 bis 20 überzählt.
          Ohne Vorgang gibt es nichts zu erfassen, dann bleibt die Zeile weg. */}
      {caseId && onEreignis ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
            mt: 1,
            paddingTop: 1,
            borderTop: `1px solid ${C.g100}`
          }}>
          {ereignis?.aktion === 'angewandt' ? (
            <>
              <Box
                component="span"
                sx={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: '#1B5E20',
                  background: 'var(--ef-ton-gruen)',
                  border: '1px solid #A5D6A7',
                  borderRadius: '99px',
                  padding: '1px 8px'
                }}>
                ✓ in diesem Fall angewandt
              </Box>
              <Box
                component="button"
                type="button"
                disabled={ereignisBusy}
                onClick={() => onEreignis(v, 'verworfen')}
                sx={{
                  border: 'none',
                  background: 'transparent',
                  color: C.g500,
                  fontSize: 12.5,
                  cursor: ereignisBusy ? 'default' : 'pointer',
                  fontFamily: 'inherit',
                  textDecoration: 'underline'
                }}>
                zurücknehmen
              </Box>
            </>
          ) : (
            <>
              <Box
                component="button"
                type="button"
                disabled={ereignisBusy}
                onClick={() => onEreignis(v, 'angewandt')}
                title={HINWEIS.ereignisAngewandt}
                sx={{
                  border: '1px solid #A5D6A7',
                  background: 'var(--ef-ton-gruen)',
                  color: '#1B5E20',
                  borderRadius: '6px',
                  padding: '3px 10px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: ereignisBusy ? 'default' : 'pointer',
                  opacity: ereignisBusy ? 0.6 : 1,
                  fontFamily: 'inherit'
                }}>
                {ereignisBusy ? 'Speichert…' : 'Für diesen Fall anwenden'}
              </Box>
              <Box
                component="button"
                type="button"
                disabled={ereignisBusy}
                onClick={() => onEreignis(v, 'abgelehnt')}
                title={HINWEIS.ereignisAbgelehnt}
                sx={{
                  border: `1px solid ${C.g300}`,
                  background: C.white,
                  color: C.g600,
                  borderRadius: '6px',
                  padding: '3px 10px',
                  fontSize: 12.5,
                  cursor: ereignisBusy ? 'default' : 'pointer',
                  fontFamily: 'inherit'
                }}>
                passt nicht
              </Box>
            </>
          )}
          {ereignis?.aktion === 'abgelehnt' ? (
            <Box component="span" sx={{ fontSize: 12.5, color: C.g500 }}>
              {`als unpassend vermerkt${ereignis.grund ? `: ${ereignis.grund}` : ''}`}
            </Box>
          ) : null}
        </Box>
      ) : null}

      {/* Hinweisfeld je Strategie — Beraterwissen rein, Bibi-Vertiefung raus. */}
      <StrategieDialogFeld
        strategie={v}
        caseId={caseId}
        verlauf={verlauf}
        onVerlauf={onVerlauf}
        onNeueIdee={onNeueIdee}
      />
    </Box>
  );
}

export default function StrategiePanel({
  strategien,
  // Vorgang, an dem die Beraterhinweise hängen (Strategie-Dialog).
  caseId,
  // Anwendungs-Erfassung: strategieId → letztes Ereignis dieses Falls.
  ereignisse = {},
  ereignisBusy = '',
  onEreignis,
  // KI-Auslese (Martin 30.08.2026): Vorschläge, die Kimi K3 über OpenRouter
  // aus den Annahmebedingungen der eigenen Datenbank selbst erkannt hat.
  kiErgebnis,
  kiBusy = false,
  onKiAuslese,
  // Modellauswahl (Martin 06.09.2026): Liste {id,label}, gewählte Id
  // ('alle' = Mehrfach-Lauf) und Setter — Zustand hält Modul.jsx.
  kiModelle = [],
  kiModell = '',
  onKiModell,
  // S7 (optional): strategieId → Bewertung je Fallbank — Vertrag im Dateikopf.
  bankBewertungen
}) {
  const [katalogAuf, setKatalogAuf] = useState(false);
  const [verworfenAuf, setVerworfenAuf] = useState(false);
  // Gespeicherte Beraterdialoge je Strategie-Id (vom Server) …
  const [dialoge, setDialoge] = useState({});
  // … und die Ideen, die Bibi aus einem Hinweis abgeleitet hat.
  const [abgeleitet, setAbgeleitet] = useState([]);

  useEffect(() => {
    let abgebrochen = false;
    if (!caseId) {
      setDialoge({});
      setAbgeleitet([]);

      return () => {};
    }
    quelle
      .strategieDialogLaden(caseId)
      .then((d) => {
        if (!abgebrochen) setDialoge(d?.dialog ?? {});
      })
      .catch(() => {
        // Kein Dialog lesbar ist kein Grund, das Panel zu blockieren — die
        // Karten bleiben nutzbar, das Feld startet leer.
        if (!abgebrochen) setDialoge({});
      });

    return () => {
      abgebrochen = true;
    };
  }, [caseId]);

  const verlaufMerken = useCallback((strategieId, verlauf) => {
    setDialoge((d) => ({ ...d, [strategieId]: verlauf }));
  }, []);

  const ideeUebernehmen = useCallback((neu) => {
    setAbgeleitet((liste) => (liste.some((e) => e.id === neu.id) ? liste : [...liste, neu]));
  }, []);

  if (!strategien?.vorschlaege) return null;

  const kategorien = [...new Set((strategien.katalog ?? []).map((e) => e.kategorie))];
  const kartenProps = {
    caseId,
    onVerlauf: verlaufMerken,
    onNeueIdee: ideeUebernehmen,
    // Anwendungs-Erfassung — je Karte das letzte Ereignis dieses Falls.
    onEreignis
  };
  const raster = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
    gap: 1.75
  };

  return (
    <Panel
      titel="Optimierungs-Strategien (Bibi)"
      kopfRechts={
        <>
          <Box component="span" sx={{ fontSize: 13.5, color: C.g500 }}>
            {`${strategien.zaehler.gesamt} von ${strategien.zaehler.katalogGesamt ?? '–'} Ideen passen zu diesem Fall — je Karte „anwenden" oder „passt nicht" wählen`}
          </Box>
          {(strategien.katalog?.length ?? 0) > 0 ? (
            <Box
              component="button"
              type="button"
              onClick={() => setKatalogAuf((a) => !a)}
              sx={{
                marginLeft: 'auto',
                border: '1px solid #BBDEFB',
                background: 'var(--ef-ton-blau)',
                color: '#0D47A1',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                borderRadius: '7px',
                padding: '4px 12px',
                whiteSpace: 'nowrap',
                fontFamily: 'inherit'
              }}>
              {katalogAuf
                ? 'Musterfall-Ansicht ausblenden ▲'
                : `Musterfall-Ansicht: alle ${strategien.katalog.length} Ideen durchlesen ▼`}
            </Box>
          ) : null}
          {onKiAuslese && onKiModell ? (
            <Box
              component="select"
              value={kiModell}
              onChange={(e) => onKiModell(e.target.value)}
              disabled={kiBusy}
              title={HINWEIS.kiModellTitel}
              aria-label="KI-Modell für die Strategie-Auslese"
              sx={{
                marginLeft: (strategien.katalog?.length ?? 0) > 0 ? '8px' : 'auto',
                border: '1px solid #D1C4E9',
                background: '#fff',
                color: '#4527A0',
                fontWeight: 600,
                fontSize: 14,
                borderRadius: '7px',
                padding: '4px 8px',
                fontFamily: 'inherit',
                maxWidth: 230
              }}>
              {kiModelle.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
              <option value="alle">Mehrfach-Lauf: alle Modelle</option>
            </Box>
          ) : null}
          {onKiAuslese ? (
            <Box
              component="button"
              type="button"
              onClick={onKiAuslese}
              disabled={kiBusy}
              title={HINWEIS.kiAusleseTitel}
              sx={{
                marginLeft: (strategien.katalog?.length ?? 0) > 0 ? '8px' : 'auto',
                border: '1px solid #D1C4E9',
                background: 'var(--ef-ton-lila)',
                color: '#4527A0',
                fontWeight: 700,
                fontSize: 14,
                cursor: kiBusy ? 'default' : 'pointer',
                opacity: kiBusy ? 0.6 : 1,
                borderRadius: '7px',
                padding: '4px 12px',
                whiteSpace: 'nowrap',
                fontFamily: 'inherit'
              }}>
              {kiBusy ? '🤖 KI liest Annahmebedingungen…' : '🤖 KI-Strategien erkennen'}
            </Box>
          ) : null}
        </>
      }
      sx={{ mb: 2.25 }}>
      {strategien.vorschlaege.length === 0 ? (
        <Box sx={{ fontSize: 14, color: C.g500 }}>{HINWEIS.strategienLeer}</Box>
      ) : (
        <Box sx={raster}>
          {strategien.vorschlaege.map((v) => (
            <StrategieCard
              key={v.id}
              v={v}
              verlauf={dialoge[v.id] ?? []}
              bankwissen={bankBewertungen?.[v.id]}
              ereignis={ereignisse[v.id]}
              ereignisBusy={ereignisBusy === v.id}
              {...kartenProps}
            />
          ))}
        </Box>
      )}

      {/* ── Aus Beraterhinweisen abgeleitete Ideen ────────────────────────
          Entstehen im Dialogfeld einer Karte („Neue Idee daraus ableiten")
          und werden hier als eigene Karten gezeigt. Sie sind NICHT im
          Katalog — was übernommen werden soll, pflegt der Berater dort ein. */}
      {abgeleitet.length > 0 ? (
        <Box sx={{ mt: 1.75, borderTop: `1px dashed ${C.g200}`, paddingTop: 1.5 }}>
          <Box sx={{ fontSize: 13.5, fontWeight: 800, color: '#0D47A1', mb: 1.25 }}>
            {`✨ Aus Ihren Hinweisen abgeleitet (${abgeleitet.length}) — Entwürfe, nicht im Katalog gespeichert`}
          </Box>
          <Box sx={raster}>
            {abgeleitet.map((v) => (
              <StrategieCard
                key={`abgeleitet-${v.id}`}
                v={v}
                verlauf={dialoge[v.id] ?? []}
                bankwissen={bankBewertungen?.[v.id]}
                {...kartenProps}
              />
            ))}
          </Box>
        </Box>
      ) : null}

      {/* ── KI-Auslese ────────────────────────────────────────────────────
          Vorschläge, die das Modell aus den Annahmebedingungen der eigenen
          Datenbank abgeleitet hat. Sie sind bewusst als KI gekennzeichnet und
          NIE auto-anlagefähig — das Gate sitzt serverseitig in
          kiStrategieGenerator.js#pruefeKiAntwort. */}
      {kiErgebnis ? (
        <Box sx={{ mt: 1.75, borderTop: `1px dashed ${C.g200}`, paddingTop: 1.5 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 1,
              flexWrap: 'wrap',
              mb: 1.25
            }}>
            <Box sx={{ fontSize: 13.5, fontWeight: 800, color: '#4527A0' }}>
              {`🤖 KI-Auslese (${kiErgebnis.vorschlaege?.length ?? 0} Vorschlag/Vorschläge)`}
            </Box>
            <Box sx={{ fontSize: 14, color: C.g500 }}>
              {`Modell ${kiErgebnis.modell ?? '—'} · Grundlage: ${kiErgebnis.regelBasis ?? 0} Annahmebedingung(en)` +
                `${kiErgebnis.bankBasis ? ` aus ${kiErgebnis.bankBasis} Bankprofil(en)` : ''}`}
            </Box>
            {(kiErgebnis.laeufe?.length ?? 0) > 1 ? (
              <Box sx={{ fontSize: 13.5, color: C.g500, width: '100%' }}>
                {kiErgebnis.laeufe
                  .map(
                    (l) =>
                      `${l.modell}: ${l.fehler ? `Fehler (${l.fehler})` : `${l.anzahl} Vorschlag/Vorschläge`}` +
                      `${l.dauerMs ? ` · ${Math.round(l.dauerMs / 1000)} s` : ''}`
                  )
                  .join(' · ')}
                {' — Konsens (Anzahl Modelle je Vorschlag) steht an jedem Vorschlag.'}
              </Box>
            ) : null}
          </Box>

          {kiErgebnis.hinweis ? (
            <Box
              sx={{
                fontSize: 14,
                color: '#6D4C00',
                background: 'var(--ef-ton-gelb)',
                border: '1px solid #FFE082',
                borderRadius: '7px',
                padding: '8px 11px',
                mb: 1.25
              }}>
              {kiErgebnis.hinweis}
            </Box>
          ) : null}

          {(kiErgebnis.vorschlaege?.length ?? 0) > 0 ? (
            <Box sx={raster}>
              {kiErgebnis.vorschlaege.map((v) => (
                <StrategieCard
                  key={`ki-${v.id}`}
                  v={v}
                  verlauf={dialoge[v.id] ?? []}
                  bankwissen={bankBewertungen?.[v.id]}
                  {...kartenProps}
                />
              ))}
            </Box>
          ) : null}

          {/* Ehrlichkeit vor Schönheit: was die Prüfung aussortiert hat, bleibt
              einsehbar — sonst sieht die KI besser aus, als sie war. */}
          {(kiErgebnis.verworfen?.length ?? 0) > 0 ? (
            <Box sx={{ mt: 1.25 }}>
              <Box
                component="button"
                type="button"
                onClick={() => setVerworfenAuf((a) => !a)}
                sx={{
                  border: 'none',
                  background: 'transparent',
                  color: C.g600,
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: 'pointer',
                  padding: 0,
                  fontFamily: 'inherit'
                }}>
                {verworfenAuf
                  ? 'Verworfene Vorschläge ausblenden ▲'
                  : `${kiErgebnis.verworfen.length} Vorschlag/Vorschläge verworfen — Gründe zeigen ▼`}
              </Box>
              {verworfenAuf ? (
                <Box sx={{ mt: 0.75 }}>
                  {kiErgebnis.verworfen.map((w, i) => (
                    <Box
                      key={`${w.id || 'ohne-id'}-${i}`}
                      sx={{ fontSize: 14, color: C.g600, mb: 0.4 }}>
                      {`• ${w.name || w.id || 'ohne Namen'} — ${w.grund}`}
                    </Box>
                  ))}
                </Box>
              ) : null}
            </Box>
          ) : null}
        </Box>
      ) : null}

      {katalogAuf && kategorien.length > 0 ? (
        <Box sx={{ mt: 1.75, borderTop: `1px dashed ${C.g200}`, paddingTop: 1.5 }}>
          <Box sx={{ fontSize: 14, color: C.g500, mb: 1.25 }}>{HINWEIS.katalogKopf}</Box>
          {kategorien.map((kat) => {
            const eintraege = strategien.katalog.filter((e) => e.kategorie === kat);
            const treffer = eintraege.filter((e) => e.matcht).length;

            return (
              <Box key={kat} sx={{ mb: 2 }}>
                <Box sx={{ fontSize: 13.5, fontWeight: 800, color: C.g700, margin: '0 0 8px' }}>
                  {`${kat} · ${eintraege.length} Idee(n) · ${treffer} matchen diesen Fall`}
                </Box>
                <Box sx={raster}>
                  {eintraege.map((e) => (
                    <StrategieCard
                      key={e.id}
                      v={e}
                      zeigeMatch
                      verlauf={dialoge[e.id] ?? []}
                      bankwissen={bankBewertungen?.[e.id]}
                      {...kartenProps}
                    />
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>
      ) : null}
    </Panel>
  );
}
