// ─────────────────────────────────────────────────────────────────────────────
// Dokumente aus der EasyDocs-Akte in einem Rechner anbieten.
//
// Martin 01.10.2026: „wenn in der Easydocs akte die Dokumente (einkommens-
// nachweise) hochgeladen sind, dann müssen diese auch in dem Nettoeinkommens-
// kalkulator sichtbar sein. das gilt auch für das matching aller anderen
// Rechner in der proakte."
//
// EIN Baustein für alle Rechner: Hook `useAkteDokumente` listet die passenden
// Fächer (presetIds) des Antragstellers, `AkteDokumente` zeigt sie mit
// „übernehmen". Die Bytes holt /api/pro/akte/dokument-inhalt; was damit
// passiert (Lohnzettel-Auslese, Rentencheck …), entscheidet der Rechner über
// `onDateien(dateien, fach)` — keine zweite Analyse-Logik hier.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';

import { EF_BLAU } from '../AbschnittKarte';

function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

function kopf() {
  const token = suiteToken();

  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Fächer der Akte zu den presetIds (und ggf. dem Antragsteller) laden.
 * `alle` (Rückfragenliste): auch leere Fächer — die Nachforderungen ohne Datei.
 */
export async function akteFaecherLaden({ fallId, presetIds = [], applicant = '', alle = false }) {
  if (!fallId) return [];
  const q = new URLSearchParams({ caseId: String(fallId) });
  if (presetIds.length) q.set('presets', presetIds.join(','));
  if (alle) q.set('alle', '1');
  const r = await fetch(`/api/pro/akte/dokumente?${q}`, {
    credentials: 'include',
    headers: kopf()
  });
  if (!r.ok) {
    const d = await r.json().catch(() => ({}));
    throw new Error(d?.error || `HTTP ${r.status}`);
  }
  const d = await r.json();
  const faecher = Array.isArray(d?.faecher) ? d.faecher : [];

  // Antragsteller-Fächer nur des gewünschten AT; Objekt-/Vorhaben-Fächer immer.
  return applicant
    ? faecher.filter(
        (f) => f.gruppeTyp !== 'antragsteller' || !f.applicant || f.applicant === applicant
      )
    : faecher;
}

/** Dateien eines Fachs (base64) laden. */
export async function akteFachInhalt(fallId, slotId) {
  const r = await fetch('/api/pro/akte/dokument-inhalt', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...kopf() },
    body: JSON.stringify({ caseId: String(fallId), slotId })
  });
  if (!r.ok) {
    const d = await r.json().catch(() => ({}));
    throw new Error(d?.error || `HTTP ${r.status}`);
  }
  const d = await r.json();

  return Array.isArray(d?.dateien) ? d.dateien : [];
}

/** Datei aus einem Rechner in die Akte legen (Preset-Fach, sonst Eingangskorb). */
export async function inAkteAblegen({ fallId, presetId, applicant = '', name, mediaType, base64 }) {
  const r = await fetch('/api/pro/akte/dokument-ablegen', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...kopf() },
    body: JSON.stringify({ caseId: String(fallId), presetId, applicant, name, mediaType, base64 })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, grund: d?.error || d?.grund || `HTTP ${r.status}` };

  return d;
}

/**
 * @param {{ fallId:string, presetIds:string[], applicant?:'firstApplicant'|'secondApplicant'|'' }} p
 */
export function useAkteDokumente({ fallId, presetIds, applicant = '' }) {
  const [faecher, setFaecher] = useState([]);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState('');
  const schluessel = (presetIds ?? []).join(',');

  const laden = useCallback(async () => {
    if (!fallId) {
      setFaecher([]);

      return;
    }
    setLaedt(true);
    setFehler('');
    try {
      setFaecher(
        await akteFaecherLaden({
          fallId,
          presetIds: schluessel.split(',').filter(Boolean),
          applicant
        })
      );
    } catch (e) {
      setFehler(e.message);
      setFaecher([]);
    } finally {
      setLaedt(false);
    }
  }, [fallId, schluessel, applicant]);

  useEffect(() => {
    laden();
  }, [laden]);

  return { faecher, laedt, fehler, neuLaden: laden };
}

/**
 * Leiste „Aus der EasyDocs-Akte" — zeigt die Fächer, „übernehmen" lädt die
 * Dateien und ruft `onDateien(dateien, fach)`.
 *
 * @param {{ fallId:string, presetIds:string[], applicant?:string,
 *           onDateien:(dateien:Array<{name,mediaType,base64}>, fach:object)=>Promise<void>|void,
 *           titel?:string, leerText?:string, busy?:boolean }} p
 */
export default function AkteDokumente({
  fallId,
  presetIds,
  applicant = '',
  onDateien,
  titel = 'Aus der EasyDocs-Akte',
  leerText = 'In der Akte liegen noch keine passenden Dokumente.',
  busy = false
}) {
  const { faecher, laedt, fehler, neuLaden } = useAkteDokumente({ fallId, presetIds, applicant });
  const [aktiv, setAktiv] = useState('');
  const [meldung, setMeldung] = useState('');

  async function uebernehmen(fach) {
    setAktiv(fach.slotId);
    setMeldung('');
    try {
      const dateien = await akteFachInhalt(fallId, fach.slotId);
      if (!dateien.length) throw new Error('Keine ladbaren Seiten im Fach.');
      await onDateien(dateien, fach);
      setMeldung(`${fach.name || fach.presetName}: ${dateien.length} Datei(en) übernommen.`);
    } catch (e) {
      setMeldung(`Übernahme fehlgeschlagen: ${e.message}`);
    } finally {
      setAktiv('');
    }
  }

  if (!fallId) return null;

  return (
    <Box
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '6px',
        bgcolor: 'var(--ef-flaeche)',
        p: 1.5,
        mb: 1.5
      }}
      data-testid="akte-dokumente">
      <Stack direction="row" alignItems="center" gap={1} mb={faecher.length ? 1 : 0}>
        <Icon icon="tabler:folder-open" width={18} color={EF_BLAU} />
        <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
          {titel}
        </Typography>
        {laedt ? <CircularProgress size={14} /> : null}
        <Box flex={1} />
        <Button
          size="small"
          variant="text"
          onClick={neuLaden}
          disabled={laedt}
          sx={{ textTransform: 'none', fontSize: 13 }}
          startIcon={<Icon icon="tabler:refresh" width={15} />}>
          Aktualisieren
        </Button>
      </Stack>
      {fehler ? (
        <Typography fontSize={13} color="var(--ef-ton-text-rot)">
          Akte nicht lesbar: {fehler}
        </Typography>
      ) : null}
      {!laedt && !fehler && !faecher.length ? (
        <Typography fontSize={13} color="var(--ef-text-leise)">
          {leerText}
        </Typography>
      ) : null}
      <Stack gap={0.75}>
        {faecher.map((f) => (
          <Stack
            key={f.slotId}
            direction="row"
            alignItems="center"
            gap={1}
            sx={{
              bgcolor: 'var(--ef-karte)',
              border: '1px solid var(--ef-rahmen)',
              borderRadius: '6px',
              px: 1.25,
              py: 0.75
            }}>
            <Icon icon="tabler:file-text" width={18} color={EF_BLAU} />
            <Box minWidth={0} flex={1}>
              <Typography fontSize={14} fontWeight={600} color="var(--ef-tinte)" noWrap>
                {f.name || f.presetName}
              </Typography>
              <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" noWrap>
                {[f.gruppeName, f.presetName, `${f.seiten} Seite${f.seiten === 1 ? '' : 'n'}`]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            </Box>
            <Button
              size="small"
              variant="outlined"
              disabled={!!aktiv || busy}
              onClick={() => uebernehmen(f)}
              sx={{ textTransform: 'none', fontSize: 13, whiteSpace: 'nowrap' }}
              startIcon={
                aktiv === f.slotId ? (
                  <CircularProgress size={13} />
                ) : (
                  <Icon icon="tabler:download" width={15} />
                )
              }>
              Übernehmen
            </Button>
          </Stack>
        ))}
      </Stack>
      {meldung ? (
        <Typography fontSize={13} color="var(--ef-text-leise)" mt={1}>
          {meldung}
        </Typography>
      ) : null}
    </Box>
  );
}
