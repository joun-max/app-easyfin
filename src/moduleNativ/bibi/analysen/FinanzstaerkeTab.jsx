// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Bank-Reiter „Finanzstärke".
//
// Port von BankFinanz() + BankBilanz() (Override) aus
// easyhypo/public/bibi-modul.html. Zwei gestapelte Blöcke in EINEM Reiter:
//
//   OBEN   Jahresabschluss-Analyse aus der Datenbank (BibiBilanz):
//          Kennzahlen-Matrix Zeilen = Kennzahl, Spalten = Geschäftsjahr,
//          plus PDF-Upload (S3) und die Kurzanalysen je Jahr.
//   UNTEN  Manuelle, typgerechte Einschätzung mit Ampel (BibiFinanzstaerke).
//
// Beide Bestände sind fachlich getrennt: oben stehen gemessene Zahlen aus dem
// Jahresabschluss, unten die redaktionelle Bewertung. Das Original hielt den
// unteren Block im localStorage — hier liegt er in der Datenbank.
//
// ⚑ Der Pflicht-Caveat unter der Einschätzung (CAVEAT_TEXT) ist nicht
//   dekorativ: rückwärtsgerichtete Kennzahlen sind keine Aussage über die
//   heutige Einzelfallpolitik und keine Anlage-/Bonitätsberatung.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { HinweisBox, InfoRaster, Karte, TabRahmen } from './Bausteine';
import * as daten from './datenquelle';
import FinanzstaerkeModal from './FinanzstaerkeModal';
import {
  AMPEL_CFG,
  BILANZ_KENNZAHLEN,
  MARKE,
  MARKE_DUNKEL,
  anzeigeWert,
  kennzahlenFuerTyp,
  trendPfeil,
  typFuerBank
} from './konfiguration';
import { CAVEAT_TEXT, CAVEAT_TITEL, T } from './texte';

/** Vorschlag für das Geschäftsjahr: das abgelaufene Jahr. */
function vorjahr() {
  return String(new Date().getFullYear() - 1);
}

/** Kleiner Dialog für das Geschäftsjahr (im Original ein window.prompt). */
function JahrDialog({ offen, dateiname, onAbbrechen, onBestaetigen }) {
  const [jahr, setJahr] = React.useState(vorjahr());
  React.useEffect(() => {
    if (offen) setJahr(vorjahr());
  }, [offen]);

  return (
    <Dialog open={Boolean(offen)} onClose={onAbbrechen} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontSize: '14px', fontWeight: 600 }}>{T.finanzJahrFrage}</DialogTitle>
      <DialogContent>
        {dateiname ? (
          <Typography sx={{ fontSize: '11.5px', color: '#9aa3b0', marginBottom: '10px' }}>
            {dateiname}
          </Typography>
        ) : null}
        <TextField
          size="small"
          fullWidth
          autoFocus
          label="Geschäftsjahr"
          value={jahr}
          onChange={(e) => setJahr(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
        />
      </DialogContent>
      <DialogActions sx={{ padding: '8px 24px 16px' }}>
        <Button onClick={onAbbrechen} sx={{ textTransform: 'none', color: '#5a6a7a' }}>
          Abbrechen
        </Button>
        <Button
          variant="contained"
          disabled={jahr.length !== 4}
          onClick={() => onBestaetigen(Number(jahr))}
          sx={{
            textTransform: 'none',
            background: MARKE,
            '&:hover': { background: MARKE_DUNKEL }
          }}
        >
          Hochladen
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** Manueller Block: typgerechte Einschätzung mit Ampel. */
function ManuelleEinschaetzung({ bank, finanz, darfBearbeiten, onBearbeiten }) {
  const ampel = AMPEL_CFG[finanz?.ampel] || AMPEL_CFG.na;

  if (!finanz) {
    return (
      <Box sx={{ textAlign: 'center', padding: '50px 20px', color: '#9aa3b0' }}>
        <Box sx={{ fontSize: '2.5rem', marginBottom: '8px' }}>📊</Box>
        <Typography
          sx={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: 'var(--ef-text-leise)' }}
        >
          {T.manuellLeerTitel}
        </Typography>
        <Typography sx={{ fontSize: '11.5px', marginBottom: '14px' }}>
          {T.manuellLeerZusatz}
          {bank?.name}
          {T.manuellLeerZusatz2}
        </Typography>
        {darfBearbeiten ? (
          <Button
            variant="contained"
            size="small"
            startIcon={<Icon icon="tabler:plus" width={15} />}
            onClick={onBearbeiten}
            sx={{
              textTransform: 'none',
              background: MARKE,
              '&:hover': { background: MARKE_DUNKEL }
            }}
          >
            {T.manuellErfassen}
          </Button>
        ) : null}
      </Box>
    );
  }

  const typ = finanz.typ || typFuerBank(bank);
  const kennzahlen = kennzahlenFuerTyp(finanz, typ).filter((k) => anzeigeWert(k.val).trim() !== '');

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        flexWrap="wrap"
        spacing={1.5}
        sx={{ marginBottom: '13px' }}
      >
        <Stack direction="row" alignItems="center" spacing={1.2}>
          <Box
            component="span"
            sx={{
              display: 'inline-block',
              padding: '4px 11px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 700,
              background: ampel.bg,
              color: ampel.fg
            }}
          >
            {ampel.label}
          </Box>
          <Typography sx={{ fontSize: '11.5px', color: 'var(--ef-text-leise)' }}>
            {`${typ} · Geschäftsjahr ${finanz.jahr || '—'}`}
          </Typography>
        </Stack>
        {darfBearbeiten ? (
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="tabler:edit" width={14} />}
            onClick={onBearbeiten}
            sx={{ textTransform: 'none', fontSize: '11.5px', color: MARKE, borderColor: MARKE }}
          >
            {T.manuellBearbeiten}
          </Button>
        ) : null}
      </Stack>

      {kennzahlen.length ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(3,1fr)' },
            gap: '10px',
            marginBottom: '13px'
          }}
        >
          {kennzahlen.map((k, i) => (
            <Karte key={i} sx={{ padding: '12px' }}>
              <Typography
                sx={{
                  fontSize: '10px',
                  color: '#9aa3b0',

                  letterSpacing: '.04em',
                  fontWeight: 700,
                  marginBottom: '3px'
                }}
              >
                {k.label}
              </Typography>
              <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#1a2332' }}>
                {anzeigeWert(k.val)}
                {k.trend ? (
                  <Box
                    component="span"
                    sx={{ fontSize: '13px', color: '#16a34a', marginLeft: '5px' }}
                  >
                    {trendPfeil(k.trend)}
                  </Box>
                ) : null}
              </Typography>
            </Karte>
          ))}
        </Box>
      ) : (
        <Typography
          sx={{ fontSize: '11.5px', color: '#9aa3b0', fontStyle: 'italic', marginBottom: '13px' }}
        >
          {T.manuellKeineKennzahlen}
        </Typography>
      )}

      {anzeigeWert(finanz.auswertung) ? (
        <HinweisBox
          titel={T.manuellBegruendung}
          bg={ampel.bg}
          border={ampel.bg}
          fg={ampel.fg}
          sx={{ marginBottom: '13px' }}
        >
          <Typography sx={{ fontSize: '12px', color: 'var(--ef-tinte)', lineHeight: 1.6 }}>
            {anzeigeWert(finanz.auswertung)}
          </Typography>
        </HinweisBox>
      ) : null}

      <InfoRaster
        spalten={2}
        eintraege={[
          { label: 'Quelle', val: finanz.quelle },
          { label: 'Stand / Analysedatum', val: finanz.stand }
        ]}
      />

      <Box
        sx={{
          marginTop: '13px',
          padding: '10px 12px',
          background: 'var(--ef-ton-orange)',
          border: '0.5px solid #fed7aa',
          borderRadius: '8px'
        }}
      >
        <Typography
          sx={{
            fontSize: '10px',
            fontWeight: 700,
            color: 'var(--ef-ton-text-gelb)',

            letterSpacing: '.04em',
            marginBottom: '4px'
          }}
        >
          {CAVEAT_TITEL}
        </Typography>
        <Typography sx={{ fontSize: '11px', color: '#7c2d12', lineHeight: 1.55 }}>
          {CAVEAT_TEXT}
        </Typography>
      </Box>
    </Box>
  );
}

/**
 * @param {{bank: object, darfBearbeiten?: boolean}} props
 *   bank            Bibi-Bank (_id ist der Schlüssel in die Datenbank)
 *   darfBearbeiten  Schreibrechte (Original: `user` — nur eingeloggt)
 */
export default function FinanzstaerkeTab({ bank, darfBearbeiten = true }) {
  const bankId = bank ? String(bank._id ?? bank.id ?? '') : '';
  const synchronisiert = /^[0-9a-fA-F]{24}$/.test(bankId);

  const [bilanzen, setBilanzen] = React.useState(null);
  const [finanz, setFinanz] = React.useState(null);
  const [meldung, setMeldung] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [modalOffen, setModalOffen] = React.useState(false);
  const [wartendeDatei, setWartendeDatei] = React.useState(null);
  const dateiRef = React.useRef(null);

  // Bilanzanalyse-Lauf (additiv, 30.07.2026). `laufBusy` sperrt beide Knöpfe,
  // `laufBefund` hält das Ergebnis der Vorschau bzw. des echten Laufs.
  const [laufBusy, setLaufBusy] = React.useState('');
  const [laufBefund, setLaufBefund] = React.useState(null);

  const laden = React.useCallback(() => {
    if (!synchronisiert) {
      setBilanzen([]);

      return;
    }
    daten
      .bilanzenLaden(bankId)
      .then(setBilanzen)
      .catch(() => setBilanzen([]));
    daten
      .finanzstaerkeLaden(bankId)
      .then(setFinanz)
      .catch(() => setFinanz(null));
  }, [bankId, synchronisiert]);

  React.useEffect(() => {
    laden();
  }, [laden]);

  /** Datei wählen → Jahr abfragen → Base64 → Upload. */
  function dateiGewaehlt(ev) {
    const datei = ev.target.files?.[0];
    ev.target.value = '';
    if (!datei || !synchronisiert) return;
    setMeldung('');
    setWartendeDatei(datei);
  }

  function hochladen(jahr) {
    const datei = wartendeDatei;
    setWartendeDatei(null);
    if (!datei) return;

    setBusy(true);
    const leser = new FileReader();
    leser.onerror = () => {
      setBusy(false);
      setMeldung('Fehler: Datei konnte nicht gelesen werden.');
    };
    leser.onload = () => {
      const b64 = String(leser.result).split(',')[1];
      daten
        .bilanzHochladen({ bankId, jahr, dateiname: datei.name, contentBase64: b64 })
        .then(() => {
          setBusy(false);
          setMeldung(T.finanzHochgeladen);
          laden();
        })
        .catch((e) => {
          setBusy(false);
          setMeldung(`Fehler: ${e.message}`);
        });
    };
    leser.readAsDataURL(datei);
  }

  /**
   * Bilanzanalyse für DIESE Bank anstoßen.
   *
   * Zwei Stufen, bewusst getrennt:
   *   'vorschau'  trocken:true  — zählt nur, welche Jahrgänge analysierbar wären
   *                              (kein KI-Aufruf, kein Schreibvorgang).
   *   'echt'      trocken:false — analysiert bis zu `deckel` Jahrgänge und
   *                              schreibt kennzahlen/analyseText/status.
   * Der echte Lauf verlangt eine Bestätigung: er kostet KI-Aufrufe und verändert
   * die Analysefelder des Datensatzes.
   */
  async function bilanzLauf(art) {
    if (!synchronisiert) return;
    if (art === 'echt') {
      const ok = window.confirm(
        'Die offenen Jahresabschlüsse dieser Bank werden per KI ausgewertet. ' +
          'Dabei werden Kennzahlen, Kurzanalyse und Status am Datensatz gesetzt ' +
          '(Rohfelder wie PDF-Ablage und Quell-URL bleiben unberührt). Fortfahren?'
      );
      if (!ok) return;
    }

    setLaufBusy(art);
    setLaufBefund(null);
    setMeldung('');
    try {
      const ergebnis = await daten.bilanzLaufStarten({
        bankId,
        trocken: art !== 'echt',
        deckel: 10
      });
      setLaufBefund(ergebnis);
      if (art === 'echt') laden();
    } catch (e) {
      setMeldung(`Fehler: ${e.message}`);
    } finally {
      setLaufBusy('');
    }
  }

  async function finanzSpeichern(werte) {
    const gespeichert = await daten.finanzstaerkeSpeichern(bankId, werte);
    setFinanz(gespeichert);
  }

  const jahre = bilanzen ?? [];

  return (
    <TabRahmen>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        spacing={1.5}
        sx={{ marginBottom: '12px' }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: '14px' }}>{T.finanzTitel}</Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <input
            ref={dateiRef}
            type="file"
            accept="application/pdf"
            style={{ display: 'none' }}
            onChange={dateiGewaehlt}
          />
          {/* Bilanzanalyse-Lauf (additiv): erst Vorschau, dann echter Lauf. */}
          <Button
            variant="outlined"
            size="small"
            disabled={Boolean(laufBusy) || !synchronisiert}
            onClick={() => bilanzLauf('vorschau')}
            startIcon={<Icon icon="tabler:list-search" width={14} />}
            sx={{ textTransform: 'none', fontSize: '12px', color: MARKE, borderColor: MARKE }}
          >
            {laufBusy === 'vorschau' ? 'Prüfe …' : 'Analyse prüfen (Vorschau)'}
          </Button>
          <Button
            variant="outlined"
            size="small"
            disabled={Boolean(laufBusy) || !synchronisiert || !darfBearbeiten}
            onClick={() => bilanzLauf('echt')}
            startIcon={<Icon icon="tabler:sparkles" width={14} />}
            sx={{
              textTransform: 'none',
              fontSize: '12px',
              color: MARKE_DUNKEL,
              borderColor: MARKE_DUNKEL
            }}
          >
            {laufBusy === 'echt' ? 'Analysiere …' : 'Analyse starten'}
          </Button>
          <Button
            variant="contained"
            size="small"
            disabled={busy || !synchronisiert || !darfBearbeiten}
            onClick={() => dateiRef.current?.click()}
            sx={{
              textTransform: 'none',
              fontSize: '12px',
              background: '#1b6b45',
              '&:hover': { background: '#155235' }
            }}
          >
            {busy ? T.finanzUploadLaeuft : T.finanzUpload}
          </Button>
        </Stack>
      </Stack>

      {/* Befund des Bilanzanalyse-Laufs */}
      {laufBefund ? (
        <Box
          sx={{
            background: 'var(--ef-ton-blau)',
            border: `0.5px solid ${laufBefund.trocken ? '#e1e5ea' : '#bbf7d0'}`,
            borderRadius: '8px',
            padding: '10px 12px',
            marginBottom: '12px'
          }}
        >
          <Typography sx={{ fontSize: '11.5px', fontWeight: 700, marginBottom: '4px' }}>
            {laufBefund.trocken
              ? `Vorschau (Umfang „${laufBefund.umfang ?? 'luecken'}"): ${laufBefund.gefunden ?? 0} Jahrgang/Jahrgänge mit Lücken, davon ${laufBefund.analysierbar ?? 0} analysierbar (PDF in der Ablage)`
              : `Lauf beendet: ${laufBefund.analysiert ?? 0} analysiert, ${laufBefund.gespeichert ?? 0} gespeichert, ${laufBefund.wissen?.neu ?? 0} Wissenseintrag/-einträge`}
          </Typography>
          {(laufBefund.dokumente ?? []).slice(0, 8).map((d) => (
            <Typography key={d.id} sx={{ fontSize: '11px', color: '#5a6a7a', lineHeight: 1.5 }}>
              {`· ${d.jahr}: ${d.ergebnis ?? (d.wuerdeAnalysiert ? 'analysierbar' : 'ohne Ablage')}${
                d.ampel ? ` · Ampel ${d.ampel}` : ''
              }${d.fehlt?.length ? ` · fehlt: ${d.fehlt.join(', ')}` : ''}${
                d.ergaenzt?.length ? ` · ergänzt: ${d.ergaenzt.join(', ')}` : ''
              }${d.behalten?.length ? ` · unverändert behalten: ${d.behalten.join(', ')}` : ''}${
                d.textBehalten ? ' · bestehende Analyse behalten' : ''
              }${d.grund ? ` — ${d.grund}` : ''}`}
            </Typography>
          ))}
          {(laufBefund.hinweise ?? []).map((h, i) => (
            <Typography key={`h${i}`} sx={{ fontSize: '11px', color: 'var(--ef-ton-text-gelb)', lineHeight: 1.5 }}>
              {`⚑ ${h}`}
            </Typography>
          ))}
        </Box>
      ) : null}

      {!synchronisiert ? (
        <Typography sx={{ fontSize: '11.5px', color: '#9aa3b0', marginBottom: '10px' }}>
          {T.finanzKeinApiId}
        </Typography>
      ) : null}

      {meldung ? (
        <Typography
          sx={{
            fontSize: '11.5px',
            color: meldung.startsWith('Fehler') ? '#dc2626' : '#16a34a',
            marginBottom: '10px'
          }}
        >
          {meldung}
        </Typography>
      ) : null}

      {jahre.length > 0 ? (
        <Box sx={{ overflowX: 'auto', marginBottom: '18px' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: '12px', minWidth: 480 }}>
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '6px 10px',
                    borderBottom: '1px solid #e1e5ea',
                    color: '#5a6a7a'
                  }}
                >
                  Kennzahl
                </th>
                {jahre.map((r) => (
                  <th
                    key={r._id}
                    style={{
                      textAlign: 'right',
                      padding: '6px 10px',
                      borderBottom: '1px solid #e1e5ea'
                    }}
                  >
                    {r.jahr}
                    <div
                      style={{
                        fontSize: '9px',
                        fontWeight: 400,
                        color: r.status === 'analysiert' ? '#16a34a' : '#d97706'
                      }}
                    >
                      {r.status}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BILANZ_KENNZAHLEN.map(([schluessel, label, format]) => (
                <tr key={schluessel}>
                  <td
                    style={{
                      padding: '5px 10px',
                      color: '#5a6a7a',
                      borderBottom: '0.5px solid #f0f2f5'
                    }}
                  >
                    {label}
                  </td>
                  {jahre.map((r) => (
                    <td
                      key={r._id}
                      style={{
                        padding: '5px 10px',
                        textAlign: 'right',
                        borderBottom: '0.5px solid #f0f2f5',
                        fontVariantNumeric: 'tabular-nums'
                      }}
                    >
                      {format((r.kennzahlen ?? {})[schluessel])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      ) : bilanzen ? (
        <Typography sx={{ fontSize: '12px', color: '#9aa3b0', marginBottom: '18px' }}>
          {T.finanzKeineJahre}
        </Typography>
      ) : null}

      {jahre
        .filter((r) => r.analyseText)
        .map((r) => (
          <Box
            key={`a${r._id}`}
            sx={{
              background: 'var(--ef-ton-blau)',
              border: '0.5px solid #e1e5ea',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '10px',
              fontSize: '12px',
              whiteSpace: 'pre-wrap'
            }}
          >
            <b>{`Analyse ${r.jahr}: `}</b>
            {r.analyseText}
          </Box>
        ))}

      <ManuelleEinschaetzung
        bank={bank}
        finanz={finanz}
        darfBearbeiten={darfBearbeiten && synchronisiert}
        onBearbeiten={() => setModalOffen(true)}
      />

      <FinanzstaerkeModal
        offen={modalOffen}
        bank={bank}
        vorhanden={finanz}
        standardTyp={typFuerBank(bank)}
        onClose={() => setModalOffen(false)}
        onSpeichern={finanzSpeichern}
      />

      <JahrDialog
        offen={Boolean(wartendeDatei)}
        dateiname={wartendeDatei?.name}
        onAbbrechen={() => setWartendeDatei(null)}
        onBestaetigen={hochladen}
      />
    </TabRahmen>
  );
}
