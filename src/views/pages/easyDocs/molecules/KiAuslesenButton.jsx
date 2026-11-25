import { Icon } from '@iconify/react';
import { Box, CircularProgress, Stack, Tooltip, Typography } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

import {
  ersteSeiteAusListe,
  ersteSeiteVomSlot,
  sammleDokumente,
  seitenNachladen,
  seitenVomSlot,
  useKiAuslese
} from './useKiAuslese';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * EasyDocs — KI-Auslesebuttons im Dokumenteneditor.
 *
 * MARTINS AUFTRAG (wörtlich, 06.08.2026): „füge in Easydocs einen KI
 * auslesebutton für die Dokumente im Dokumenteneditor hinzu, sodass man
 * entweder einzeln die dokumente auslesen kann oder alle auf einmal und damit
 * die selbstauskunft ausgefüllt wird der mit dem easydocs verbunden ist. wie
 * auch die damit verbundenen Kunden"
 *
 * Der eigentliche Lauf (Auslesen → Ampel/Abhaken → Nachforderung → Übernahme)
 * steckt seit 01.10.2026 im Hook useKiAuslese, weil „Automatisch zuordnen"
 * im Eingangskorb denselben Lauf anstößt (Kette Zuordnen → Auslesen →
 * Abhaken). Hier bleibt nur: welche Dokumente (gewähltes Fach / alle).
 *
 * AT-ZUORDNUNG: Sektionstyp 'antragsteller' + applicant der Slot-Gruppe;
 * Dokumente anderer Sektionen (Immobilie/Vorhaben) gehen an AT1, außer die KI
 * meldet aus dem Dokument selbst eindeutig AT2.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// Markenblau als Token: hell #0177b3, im Dunkelmodus hell genug (01.10.2026).
const BLAU = 'var(--ef-marke)';

function KiAuslesenButton({ activeCustomerSlotItem, customerDocumentList }) {
  const router = useRouter();
  const fallId = router?.query?.id;
  const pageDocuments = useSelector((state) => state.document.pageDocuments);
  const { auslesen, laufend, stand, dialoge } = useKiAuslese(fallId);

  const einzeln = async () => {
    const slot = activeCustomerSlotItem;
    if (!slot) {
      toast.info('Bitte zuerst ein Dokument in der Unterlagenliste auswählen.');

      return;
    }
    // Aktiver Slot: Seiten stehen (nach dem Öffnen) auch im Redux-Store —
    // der ist aktueller als die Listen-Kopie.
    const ausStore = (Array.isArray(pageDocuments) ? pageDocuments : [])
      .map((p) => p?.mediaId?.url ?? p?.doc?.mediaId?.url)
      .filter((u) => typeof u === 'string' && /^https?:\/\//.test(u));
    let seiten = ausStore.length ? ausStore : seitenVomSlot(slot);
    let referenz = ersteSeiteVomSlot(slot);
    if (!seiten.length && (slot?.id || slot?.documentSlot?.id)) {
      // Liste trägt nur Seiten-Ids — URLs per Einzelabruf holen.
      const nachgeladen = await seitenNachladen(slot?.id ?? slot?.documentSlot?.id, fallId);
      seiten = nachgeladen
        .map((p) => p?.mediaId?.url ?? p?.doc?.mediaId?.url ?? p?.url)
        .filter((u) => typeof u === 'string' && /^https?:\/\//.test(u));
      referenz = ersteSeiteAusListe(nachgeladen);
    }
    if (!seiten.length) {
      toast.info('Das gewählte Fach enthält noch keine Seiten.');

      return;
    }

    const gruppe = (Array.isArray(customerDocumentList) ? customerDocumentList : []).find((g) =>
      (g?.documentSlots ?? []).some((s) => s?.id === slot?.id)
    );
    const applicant =
      gruppe?.type === 'antragsteller' && gruppe?.applicant === 'secondApplicant'
        ? 'secondApplicant'
        : 'firstApplicant';

    auslesen([
      {
        name: slot?.name ?? slot?.preset?.name ?? 'Dokument',
        seiten,
        applicant,
        slotId: slot?.id ?? '',
        ...referenz
      }
    ]);
  };

  const alle = async () => auslesen(await sammleDokumente(customerDocumentList, fallId));

  return (
    <Stack direction="row" alignItems="center" gap={1}>
      {laufend ? (
        <Stack direction="row" alignItems="center" gap={0.75}>
          <CircularProgress size={16} />
          <Typography
            sx={{
              fontSize: 12.5,
              color: 'var(--ef-text-leise)'
            }}>{`KI liest ${stand}`}</Typography>
        </Stack>
      ) : (
        <>
          <Tooltip title="Gewähltes Dokument per KI auslesen und leere Selbstauskunft-Felder füllen">
            <Box
              onClick={einzeln}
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
              <Icon icon="tabler:sparkles" width={16} />
              KI auslesen
            </Box>
          </Tooltip>
          <Tooltip title="Alle Dokumente mit Seiten nacheinander auslesen — füllt nur leere Felder, überschreibt nie">
            <Box
              onClick={alle}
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
              <Icon icon="tabler:wand" width={16} />
              Alle auslesen
            </Box>
          </Tooltip>
        </>
      )}
      {dialoge}
    </Stack>
  );
}

export default KiAuslesenButton;
