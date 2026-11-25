/**
 * ── Detailmerge-Dialog der Kundenzusammenlegung ──────────────────────────────
 *
 * Beschluss Martin 09.09.2026: „Die Hauptdaten werden in einer Tabelle
 * nebeneinander dargestellt und die tiefere Datentiefe, falls sie gemerged
 * wird, muss per KI entschieden werden."
 *
 *   · Kopf: führende Akte ↔ Dublette, Empfehlung der Regelkette (App-Konto >
 *     ältere Kundennummer > mehr Fälle), Knopf „Führende Akte tauschen".
 *   · Hauptdaten (Mensch): Feld | führende Akte | Dublette | Ergebnis — bei
 *     Konflikt wählt der Berater A oder B, sonst zeigt die Zeile die Regel
 *     (gleich / ergänzt aus B / bleibt).
 *   · Sensibel (nur Mensch): Steuer-ID, IBAN, BIC — Konflikte wie Hauptdaten,
 *     die KI bekommt sie nie zu sehen.
 *   · Datentiefe (KI): „Mit KI vervollständigen" holt je Konflikt eine Wahl
 *     mit Begründung (POST /api/kunden/detailmerge/ki); der Berater bestätigt
 *     oder überstimmt sie per Klick.
 *   · Listen: werden vereinigt, nur als Zahl gezeigt („2 + 1 neu aus B").
 *   · „Zusammenlegen" sendet die Feldwahl an POST /api/kunden/zusammenfuehren
 *     (modus 'dialog'); Rückgängig später über das Protokoll.
 *
 * Daten kommen aus GET /api/kunden/detailmerge/vorschau (kein Schreiben).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography
} from '@mui/material';

import { fehlerText, suiteFetch } from './suiteFetch';

const STATUS_TEXT = {
  gleich: 'gleich',
  'nur-a': 'bleibt',
  'nur-b': 'ergänzt aus B',
  leer: '—',
  konflikt: 'Konflikt'
};

const datum = (d) => {
  if (!d) return '—';
  const t = new Date(d);

  return Number.isNaN(t.getTime()) ? String(d) : t.toLocaleDateString('de-DE');
};

/** Aktenkopf: Anzeige, Nummer, Fälle, App-Konto, zuletzt geändert. */
function AktenKopf({ titel, akte, farbe }) {
  if (!akte) return null;

  return (
    <Box sx={{ flex: 1, minWidth: 220, p: 1.5, borderRadius: 1, bgcolor: farbe }}>
      <Typography variant="caption" color="text.secondary">
        {titel}
      </Typography>
      <Typography variant="label1" as="p">
        {akte.anzeige} {akte.nummer ? `(${akte.nummer})` : ''}
      </Typography>
      <Stack direction="row" gap={0.5} flexWrap="wrap" mt={0.5}>
        <Chip size="small" variant="outlined" label={`${akte.faelle ?? 0} Fälle`} />
        {akte.appKonto && <Chip size="small" color="info" label="App-Konto" />}
        <Chip size="small" variant="outlined" label={`geändert ${datum(akte.aktualisiert)}`} />
      </Stack>
    </Box>
  );
}

/** Ergebnis-Zelle: Regeltext, A/B-Wahl bei Konflikt, KI-Chip mit Begründung. */
function ErgebnisZelle({ feld, wahl, onWahl, gesperrt }) {
  if (feld.blockiert) {
    return <Chip size="small" color="error" label="Merge gesperrt" />;
  }
  if (feld.status !== 'konflikt') {
    return (
      <Typography variant="body2" color="text.secondary">
        {STATUS_TEXT[feld.status]}
      </Typography>
    );
  }
  const aktuell = wahl?.wahl === 'wert' ? wahl.basis : (wahl?.wahl ?? null);
  const kiWert = wahl?.wahl === 'wert' ? wahl.wert : null;

  return (
    <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
      <ToggleButtonGroup
        size="small"
        exclusive
        value={aktuell}
        disabled={gesperrt}
        onChange={(_, neu) => neu && onWahl(feld.pfad, { wahl: neu, quelle: 'mensch' })}
      >
        <ToggleButton value="a" sx={{ textTransform: 'none', px: 1.5 }}>
          A
        </ToggleButton>
        <ToggleButton value="b" sx={{ textTransform: 'none', px: 1.5 }}>
          B
        </ToggleButton>
      </ToggleButtonGroup>
      {wahl?.quelle === 'ki' && (
        <Tooltip title={wahl.begruendung || 'KI-Entscheid'}>
          <Chip
            size="small"
            color="secondary"
            icon={<Icon icon="mdi:robot-outline" />}
            label={kiWert ? `KI: „${kiWert}“` : 'KI'}
          />
        </Tooltip>
      )}
      {!wahl && feld.entscheidet === 'ki' && (
        <Chip size="small" variant="outlined" color="warning" label="KI-Entscheid nötig" />
      )}
      {!wahl && feld.entscheidet === 'mensch' && (
        <Chip size="small" variant="outlined" color="warning" label="bitte wählen" />
      )}
    </Stack>
  );
}

function FeldTabelle({ titel, hinweis, felder, wahl, onWahl, gesperrt, leereAusblenden = true }) {
  const sichtbar = felder.filter((f) => !leereAusblenden || f.status !== 'leer');
  const leere = felder.length - sichtbar.length;
  if (!felder.length) return null;

  return (
    <Box mb={2.5}>
      <Stack direction="row" alignItems="baseline" gap={1.5} mb={0.5}>
        <Typography variant="label1" as="p">
          {titel}
        </Typography>
        {hinweis && (
          <Typography variant="caption" color="text.secondary">
            {hinweis}
          </Typography>
        )}
      </Stack>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: '18%' }}>Feld</TableCell>
            <TableCell sx={{ width: '27%' }}>A · führende Akte</TableCell>
            <TableCell sx={{ width: '27%' }}>B · Dublette</TableCell>
            <TableCell>Ergebnis</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sichtbar.map((f) => {
            const konflikt = f.status === 'konflikt';

            return (
              <TableRow
                key={f.pfad}
                sx={{
                  bgcolor: f.blockiert
                    ? 'rgba(211,47,47,0.08)'
                    : konflikt
                      ? 'rgba(237,108,2,0.07)'
                      : f.status === 'nur-b'
                        ? 'rgba(2,136,209,0.06)'
                        : 'transparent'
                }}
              >
                <TableCell>
                  <Typography variant="body2">{f.label}</Typography>
                  {f.unbekannt && (
                    <Typography variant="caption" color="text.disabled">
                      neues Feld
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                    {f.a.anzeige || <span style={{ opacity: 0.4 }}>—</span>}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                    {f.b.anzeige || <span style={{ opacity: 0.4 }}>—</span>}
                  </Typography>
                </TableCell>
                <TableCell>
                  <ErgebnisZelle feld={f} wahl={wahl[f.pfad]} onWahl={onWahl} gesperrt={gesperrt} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {leere > 0 && (
        <Typography variant="caption" color="text.disabled">
          {leere} in beiden Akten leere Felder ausgeblendet.
        </Typography>
      )}
    </Box>
  );
}

/**
 * @param {{ offen: boolean, fuehrendId: string, dubletteId: string, kundeId?: string,
 *   onClose: () => void, onFertig: (ergebnis: object) => void }} props
 *   kundeId: im Kundenkontext bleibt der geöffnete Kunde führend (kein Tausch-Vorschlag).
 */
export default function DetailmergeDialog({
  offen,
  fuehrendId,
  dubletteId,
  kundeId,
  onClose,
  onFertig
}) {
  const [ids, setIds] = useState({ fuehrendId, dubletteId });
  const [laden, setLaden] = useState(false);
  const [fehler, setFehler] = useState('');
  const [vorschau, setVorschau] = useState(null);
  const [wahl, setWahl] = useState({});
  const [kiLaeuft, setKiLaeuft] = useState(false);
  const [kiInfo, setKiInfo] = useState('');
  const [mergeLaeuft, setMergeLaeuft] = useState(false);

  useEffect(() => {
    if (offen) {
      setIds({ fuehrendId, dubletteId });
      setWahl({});
      setKiInfo('');
      setFehler('');
    }
  }, [offen, fuehrendId, dubletteId]);

  const lade = useCallback(async () => {
    if (!offen || !ids.fuehrendId || !ids.dubletteId) return;
    setLaden(true);
    setFehler('');
    const r = await suiteFetch(
      `/api/kunden/detailmerge/vorschau?fuehrendId=${encodeURIComponent(ids.fuehrendId)}&dubletteId=${encodeURIComponent(ids.dubletteId)}`
    );
    if (!r.ok) {
      setFehler(fehlerText(r));
      setVorschau(null);
    } else {
      setVorschau(r.daten);
    }
    setLaden(false);
  }, [offen, ids]);

  useEffect(() => {
    lade();
  }, [lade]);

  const tauschen = () => {
    setIds((alt) => ({ fuehrendId: alt.dubletteId, dubletteId: alt.fuehrendId }));
    setWahl({});
    setKiInfo('');
  };

  const setzeWahl = (pfad, eintrag) => setWahl((alt) => ({ ...alt, [pfad]: eintrag }));

  const felder = vorschau?.vergleich?.felder ?? [];
  const gruppen = useMemo(
    () => ({
      haupt: felder.filter((f) => f.klasse === 'haupt'),
      sensibel: felder.filter((f) => f.klasse === 'sensibel'),
      tiefe: felder.filter((f) => f.klasse === 'tiefe')
    }),
    [felder]
  );
  const blockiert = vorschau?.vergleich?.blockiert ?? [];
  const offeneKonflikte = felder.filter(
    (f) => f.status === 'konflikt' && !f.blockiert && !wahl[f.pfad]
  );
  const tiefeKonflikte = gruppen.tiefe.filter((f) => f.status === 'konflikt');
  const empfehlungAnders =
    vorschau?.empfehlung && !kundeId && vorschau.empfehlung.fuehrendId !== ids.fuehrendId;

  const kiVervollstaendigen = async () => {
    setKiLaeuft(true);
    setKiInfo('');
    const r = await suiteFetch('/api/kunden/detailmerge/ki', {
      method: 'POST',
      body: { fuehrendId: ids.fuehrendId, dubletteId: ids.dubletteId }
    });
    if (!r.ok) {
      setKiInfo(`KI nicht verfügbar: ${fehlerText(r)}`);
    } else {
      const vorschlaege = r.daten?.vorschlaege ?? {};
      setWahl((alt) => ({ ...alt, ...vorschlaege }));
      const n = Object.keys(vorschlaege).length;
      const verworfen = r.daten?.verworfen ?? [];
      const fehlend = r.daten?.fehlend ?? [];
      setKiInfo(
        `${n} KI-Entscheid${n === 1 ? '' : 'e'}${r.daten?.modell ? ` (${r.daten.modell})` : ''}` +
          (fehlend.length ? ` · ohne Antwort: ${fehlend.length}` : '') +
          (verworfen.length ? ` · ${verworfen.length} Normalisierung(en) verworfen (Wache)` : '') +
          (r.daten?.hinweis ? ` · ${r.daten.hinweis}` : '')
      );
    }
    setKiLaeuft(false);
  };

  const zusammenlegen = async () => {
    setMergeLaeuft(true);
    setFehler('');
    const r = await suiteFetch('/api/kunden/zusammenfuehren', {
      method: 'POST',
      body: {
        fuehrendId: ids.fuehrendId,
        dubletteId: ids.dubletteId,
        modus: 'dialog',
        feldwahl: wahl
      }
    });
    setMergeLaeuft(false);
    if (!r.ok || r.daten?.success !== true) {
      setFehler(fehlerText(r));

      return;
    }
    onFertig({ ...r.daten, fuehrend: vorschau.fuehrend, dublette: vorschau.dublette });
  };

  return (
    <Dialog open={offen} onClose={mergeLaeuft ? undefined : onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
          <span>Detailmerge</span>
          {vorschau && !kundeId && (
            <Button
              size="small"
              variant="outlined"
              onClick={tauschen}
              disabled={laden || mergeLaeuft}
              startIcon={<Icon icon="mdi:swap-horizontal" />}
              sx={{ textTransform: 'none' }}
            >
              Führende Akte tauschen
            </Button>
          )}
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        {laden && (
          <Stack alignItems="center" py={5}>
            <CircularProgress size={28} />
          </Stack>
        )}
        {!laden && fehler && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {fehler}
          </Alert>
        )}
        {!laden && vorschau && (
          <>
            <Stack direction="row" gap={2} flexWrap="wrap" mb={1.5}>
              <AktenKopf
                titel="A · führende Akte (bleibt)"
                akte={vorschau.fuehrend}
                farbe="rgba(46,125,50,0.08)"
              />
              <AktenKopf
                titel="B · Dublette (geht auf)"
                akte={vorschau.dublette}
                farbe="rgba(158,158,158,0.12)"
              />
            </Stack>
            {vorschau.fuehrendAufgeloestZu && (
              <Alert severity="info" sx={{ mb: 1.5 }}>
                Die angefragte führende Akte ist bereits aufgegangen — gezeigt wird ihre lebende
                Endakte.
              </Alert>
            )}
            <Alert severity={empfehlungAnders ? 'warning' : 'success'} icon={false} sx={{ mb: 2 }}>
              <strong>Empfehlung:</strong>{' '}
              {empfehlungAnders
                ? `Akte B als führende Akte — ${vorschau.empfehlung.grund} Mit „Führende Akte tauschen" übernehmen.`
                : `Führende Akte passt — ${vorschau.empfehlung.grund}`}
            </Alert>
            {blockiert.length > 0 && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {blockiert.map((b) => b.grund).join(' ')}
              </Alert>
            )}

            <FeldTabelle
              titel="Hauptdaten"
              hinweis="entscheidet der Berater"
              felder={gruppen.haupt}
              wahl={wahl}
              onWahl={setzeWahl}
              gesperrt={mergeLaeuft}
              leereAusblenden={false}
            />
            <FeldTabelle
              titel="Sensibel"
              hinweis="nur der Berater, nie die KI"
              felder={gruppen.sensibel}
              wahl={wahl}
              onWahl={setzeWahl}
              gesperrt={mergeLaeuft}
            />
            <Box mb={0.5}>
              <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
                <Button
                  size="small"
                  variant="contained"
                  color="secondary"
                  onClick={kiVervollstaendigen}
                  disabled={kiLaeuft || mergeLaeuft || !tiefeKonflikte.length}
                  startIcon={
                    kiLaeuft ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <Icon icon="mdi:robot-outline" />
                    )
                  }
                  sx={{ textTransform: 'none' }}
                >
                  Mit KI vervollständigen
                  {tiefeKonflikte.length ? ` (${tiefeKonflikte.length})` : ''}
                </Button>
                {kiInfo && (
                  <Typography variant="caption" color="text.secondary">
                    {kiInfo}
                  </Typography>
                )}
                {!tiefeKonflikte.length && (
                  <Typography variant="caption" color="text.secondary">
                    Keine Konflikte in der Datentiefe.
                  </Typography>
                )}
              </Stack>
            </Box>
            <FeldTabelle
              titel="Datentiefe"
              hinweis="entscheidet die KI — der Berater kann überstimmen"
              felder={gruppen.tiefe}
              wahl={wahl}
              onWahl={setzeWahl}
              gesperrt={mergeLaeuft}
            />

            {(vorschau.vergleich?.listen ?? []).length > 0 && (
              <Box mb={1}>
                <Typography variant="label1" as="p" mb={0.5}>
                  Listen{' '}
                  <Typography variant="caption" color="text.secondary" as="span">
                    werden vereinigt, nichts geht verloren
                  </Typography>
                </Typography>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  {vorschau.vergleich.listen.map((l) => (
                    <Chip
                      key={l.pfad}
                      size="small"
                      variant="outlined"
                      color={l.neuAusB ? 'info' : 'default'}
                      label={`${l.label}: ${l.anzahlA}${l.neuAusB ? ` + ${l.neuAusB} neu aus B` : ''} → ${l.ergebnis}`}
                    />
                  ))}
                </Stack>
              </Box>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Typography variant="caption" color="text.secondary" sx={{ flex: 1, pl: 1 }}>
          {offeneKonflikte.length
            ? `${offeneKonflikte.length} Konflikt${offeneKonflikte.length === 1 ? '' : 'e'} ohne Entscheidung`
            : vorschau && !blockiert.length
              ? 'Alle Konflikte entschieden — Verweise wandern, Dublette wird archiviert, Rückgängig über das Protokoll.'
              : ''}
        </Typography>
        <Button size="small" onClick={onClose} disabled={mergeLaeuft}>
          Abbrechen
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={zusammenlegen}
          disabled={
            laden || mergeLaeuft || !vorschau || blockiert.length > 0 || offeneKonflikte.length > 0
          }
          startIcon={
            mergeLaeuft ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon icon="mdi:account-multiple-check" />
            )
          }
          sx={{ textTransform: 'none' }}
        >
          Zusammenlegen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
