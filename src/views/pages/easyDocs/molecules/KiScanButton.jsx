import { Icon } from '@iconify/react';
import { Box, CircularProgress, Stack, Tooltip, Typography } from '@mui/material';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

import { deleteSlotDocumentPage, uploadSlotDocumentApi } from '@/services/api';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { setFetchLoading } from '@/redux/slices/documentSlice';
import { useAuth } from '@/hooks/useAuth';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * EasyDocs — „KI-Scan": Fotoseiten des gewählten Dokuments wie einen
 * perfekten Scan aufbereiten.
 *
 * MARTINS AUFTRAG (30.08.2026, verbatim): „baue hier ein KI Grafik
 * optimierung ein über google AI studio oder CHatgpt openrouter damit die
 * Dokumente optimiert werden. Es muss immer wie ein perfekter Scan aussehen"
 *
 * ABLAUF je Fotoseite (sequenziell, Muster KiAuslesenButton):
 *   1. POST /api/easydocs/scan-optimieren  → optimiertes Bild (Gemini,
 *      inhaltstreu: nur freistellen/entzerren/ausleuchten)
 *   2. signedUrl → S3-Upload → uploadSlotDocumentApi (neue Seite am Slot)
 *   3. ERST bei Erfolg: deleteSlotDocumentPage(Original-Seite)
 * Die Reihenfolge bleibt erhalten, weil jede optimierte Seite ans Ende
 * rückt und ihr Original direkt danach verschwindet. Das Original-S3-Objekt
 * bleibt liegen — nur der Seiteneintrag wird ersetzt.
 *
 * PDF-Seiten werden übersprungen (sind bereits Scans); ohne einzige
 * Fotoseite meldet der Knopf das ehrlich statt still nichts zu tun.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// Markenblau als Token: hell #0177b3, im Dunkelmodus hell genug (01.10.2026).
const BLAU = 'var(--ef-marke)';

function dateiAusBase64(base64, mimeType, name) {
  const bytes = atob(base64);
  const puffer = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) puffer[i] = bytes.charCodeAt(i);

  return new File([puffer], name, { type: mimeType });
}

function KiScanButton({ activeCustomerSlotItem }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const auth = useAuth();
  const fallId = router?.query?.id;
  const pageDocuments = useSelector((state) => state.document.pageDocuments);
  const [laufend, setLaufend] = useState(false);
  const [stand, setStand] = useState('');

  const optimieren = async () => {
    const slot = activeCustomerSlotItem?.documentSlot;
    if (!slot?.id) {
      toast.info('Bitte zuerst ein Dokument in der Unterlagenliste auswählen.');

      return;
    }
    if (laufend || !fallId) return;

    // Seiten des geöffneten Dokuments aus dem Store — mit Seiten-ID (fürs
    // Ersetzen) und Media-URL (Quelle der Optimierung).
    const seiten = (Array.isArray(pageDocuments) ? pageDocuments : [])
      .map((p) => ({
        id: String(p?._id ?? p?.id ?? ''),
        url: String(p?.mediaId?.url ?? p?.doc?.mediaId?.url ?? ''),
        name: String(p?.mediaId?.name ?? p?.doc?.mediaId?.name ?? 'Seite'),
        typ: String(p?.mediaId?.fileType ?? p?.doc?.mediaId?.fileType ?? '')
      }))
      .filter((s) => s.id && /^https?:\/\//.test(s.url));

    if (!seiten.length) {
      toast.info('Das gewählte Fach enthält noch keine Seiten.');

      return;
    }

    const fotoSeiten = seiten.filter((s) => !/pdf/i.test(s.typ) && !/\.pdf($|[?#])/i.test(s.url));
    if (!fotoSeiten.length) {
      toast.info('Dieses Dokument besteht nur aus PDF-Seiten — dort gibt es nichts zu optimieren.');

      return;
    }

    setLaufend(true);
    let ersetzt = 0;
    const probleme = [];
    try {
      for (let i = 0; i < fotoSeiten.length; i += 1) {
        const s = fotoSeiten[i];
        setStand(`${i + 1}/${fotoSeiten.length}`);
        try {
          // eslint-disable-next-line no-await-in-loop
          const antwort = await fetch('/api/easydocs/scan-optimieren', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fallId,
              name: `${slot?.name ?? ''} ${s.name}`.trim(),
              seiteUrl: s.url
            })
          });
          // eslint-disable-next-line no-await-in-loop
          const inhalt = await antwort.json().catch(() => null);
          if (!antwort.ok) throw new Error(inhalt?.error || `HTTP ${antwort.status}`);

          const { mimeType, bildBase64 } = inhalt?.data ?? {};
          if (!bildBase64) throw new Error('Kein Bild erhalten');

          const endung = /png/i.test(mimeType) ? 'png' : /webp/i.test(mimeType) ? 'webp' : 'jpg';
          const scanName = `${s.name.replace(/\.[a-z0-9]+$/i, '')}-scan.${endung}`;
          const datei = dateiAusBase64(bildBase64, mimeType || 'image/png', scanName);

          const key = `media/${auth?.user?.roleData?.companyId}/cases/${fallId}/document/${Date.now()}-kiscan.${endung}`;
          // eslint-disable-next-line no-await-in-loop
          const urlAntwort = await generateSignedUrl({
            key,
            contentType: datei.type,
            type: 'BANK_DOCUMENT'
          });
          if (!urlAntwort?.success || !urlAntwort?.data?.signedUrl) {
            throw new Error('Signierte Upload-URL nicht erhalten');
          }
          // eslint-disable-next-line no-await-in-loop
          const hochgeladen = await uploadViaSignedUrl({
            file: datei,
            contentType: datei.type,
            url: urlAntwort.data.signedUrl
          });
          if (!hochgeladen || hochgeladen.status !== 200)
            throw new Error('S3-Upload fehlgeschlagen');

          // eslint-disable-next-line no-await-in-loop
          const angehaengt = await uploadSlotDocumentApi(slot?.caseId, slot?.id, {
            name: scanName,
            path: key,
            fileSize: datei.size,
            fileType: datei.type
          });
          if (!angehaengt?.data?.success) throw new Error('Seite konnte nicht angelegt werden');

          // Original-Seite ERST entfernen, wenn der Scan sicher am Slot hängt.
          // eslint-disable-next-line no-await-in-loop
          const geloescht = await deleteSlotDocumentPage(s.id);
          if (!geloescht?.data?.success) {
            probleme.push(`${s.name}: Scan angehängt, Original liegt zusätzlich noch da`);
          }
          ersetzt += 1;
        } catch (f) {
          probleme.push(`${s.name}: ${f?.message || 'Optimierung fehlgeschlagen'}`);
        }
      }

      if (ersetzt) {
        dispatch(setFetchLoading(true));
        toast.success(
          `KI-Scan fertig: ${ersetzt} Seite${ersetzt === 1 ? '' : 'n'} wie ein Scan aufbereitet.`
        );
      }
      probleme.slice(0, 4).forEach((p) => toast.warn(p, { autoClose: 10000 }));
    } finally {
      setLaufend(false);
      setStand('');
    }
  };

  return laufend ? (
    <Stack direction="row" alignItems="center" gap={0.75}>
      <CircularProgress size={16} />
      <Typography
        sx={{ fontSize: 12.5, color: 'var(--ef-text-leise)' }}>{`KI scannt ${stand}`}</Typography>
    </Stack>
  ) : (
    <Tooltip title="Fotoseiten des gewählten Dokuments per KI wie einen perfekten Scan aufbereiten (freistellen, entzerren, ausleuchten) — Inhalte werden nicht verändert">
      <Box
        onClick={optimieren}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.875,
          px: 1.75,
          py: 1,
          borderRadius: '8px',
          border: '1px solid var(--ef-rahmen-stark)',
          color: BLAU,
          fontSize: 13,
          fontWeight: 700,
          cursor: 'pointer',
          '&:hover': { bgcolor: 'var(--ef-ton-blau)', borderColor: BLAU }
        }}>
        <Icon icon="tabler:scan" width={16} />
        KI-Scan
      </Box>
    </Tooltip>
  );
}

export default KiScanButton;
