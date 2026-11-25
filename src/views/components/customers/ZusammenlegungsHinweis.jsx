/**
 * Hinweis in der Kundenakte (Beschluss Martin 09.09.2026): Ist diese Akte
 * Ergebnis einer Zusammenlegung, steht das oben in der Übersicht — mit
 * Sprung ins Protokoll (Rückgängig). Still, wenn es nichts gibt oder die
 * Route nicht erreichbar ist (die Akte bleibt benutzbar).
 */
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Button, Card, Dialog, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';

import ZusammenlegungsProtokoll from './ZusammenlegungsProtokoll';
import { suiteFetch } from './suiteFetch';

export default function ZusammenlegungsHinweis({ kundeId }) {
  const [laeufe, setLaeufe] = useState([]);
  const [offen, setOffen] = useState(false);
  const [stand, setStand] = useState(0);

  useEffect(() => {
    if (!kundeId) return undefined;
    let abgebrochen = false;
    suiteFetch(
      `/api/kunden/detailmerge/protokoll?kundeId=${encodeURIComponent(kundeId)}&limit=20`
    ).then((r) => {
      if (abgebrochen || !r.ok) return;
      setLaeufe(
        (r.daten?.laeufe ?? []).filter((l) => !l.undoAngewendetAm && l.fuehrend.id === kundeId)
      );
    });

    return () => {
      abgebrochen = true;
    };
  }, [kundeId, stand]);

  if (!laeufe.length) return null;
  const letzter = laeufe[0];
  const t = new Date(letzter.zeitpunkt);

  return (
    <>
      <Card sx={{ p: 1.5, mb: 2, borderLeft: '4px solid #0177b3' }}>
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap">
          <Icon icon="mdi:account-multiple-check" width={22} />
          <Typography variant="body2" sx={{ flex: 1, minWidth: 240 }}>
            Diese Akte ist Ergebnis von {laeufe.length} Zusammenlegung
            {laeufe.length === 1 ? '' : 'en'}, zuletzt am{' '}
            {Number.isNaN(t.getTime()) ? '—' : t.toLocaleDateString('de-DE')} („
            {letzter.dublette.anzeige}“ ist darin aufgegangen
            {letzter.kiEntscheide
              ? `, ${letzter.kiEntscheide} KI-Entscheid${letzter.kiEntscheide === 1 ? '' : 'e'}`
              : ''}
            ).
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setOffen(true)}
            sx={{ textTransform: 'none' }}
          >
            Protokoll &amp; Rückgängig
          </Button>
        </Stack>
      </Card>
      <Dialog open={offen} onClose={() => setOffen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Zusammenlegungen dieser Akte</DialogTitle>
        <DialogContent>
          <ZusammenlegungsProtokoll kundeId={kundeId} onGeaendert={() => setStand((s) => s + 1)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
