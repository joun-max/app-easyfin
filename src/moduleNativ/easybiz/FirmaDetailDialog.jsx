// ─────────────────────────────────────────────────────────────────────────────
// EasyBiz — Detail-Fenster zum Handelsregister-Snapshot.
//
// Portiert aus window.openFirmaDetailFenster() im HTML-Embed (dort ein
// handgebautes Overlay, hier ein MUI-Dialog). „🔄 Aktualisieren" holt den Satz
// über die gespeicherte companyId neu (1 Credit) und persistiert ihn.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Box, Button, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { firmaDetail } from './datenquelle';
import { anschrift, gruendungKurz, registerStatus, vertreterZeilen } from './firmaHelfer';
import { FARBE } from './konstanten';
import { zeitpunktDe } from './rechnen';
import { InfoZeile } from './bausteine';

export default function FirmaDetailDialog({ offen, onClose, register, onAktualisiert, onFehler }) {
  const [laedt, setLaedt] = useState(false);
  const d = register || {};
  const a = anschrift(d);
  const st = registerStatus(d);
  const vert = vertreterZeilen(d);

  async function aktualisieren() {
    if (!d.companyId) {
      onFehler?.('Keine OpenRegister-ID gespeichert');

      return;
    }
    setLaedt(true);
    try {
      const j = await firmaDetail(d.companyId);
      if (j?.gefunden) {
        onAktualisiert?.({
          ...j,
          companyId: j.companyId || d.companyId,
          abgefragtAm: new Date().toISOString(),
          // Bereits erstellte KI-Auswertung nicht verwerfen
          auswertung: d.auswertung
        });
      } else {
        onFehler?.('Aktualisierung fehlgeschlagen');
      }
    } catch {
      onFehler?.('openregister.de nicht erreichbar');
    } finally {
      setLaedt(false);
    }
  }

  return (
    <Dialog open={!!offen} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          background: FARBE.primaer,
          color: '#fff',
          py: 1.75
        }}
      >
        <Box component="span" sx={{ fontSize: 20 }}>
          🏢
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700 }}>{d.name || '–'}</Typography>
          <Typography sx={{ fontSize: 12.5, opacity: 0.8 }}>
            Handelsregister · openregister.de
          </Typography>
        </Box>
        <Box
          component="span"
          sx={{
            fontSize: 12.5,
            fontWeight: 700,
            px: 1.25,
            py: 0.4,
            borderRadius: 5,
            background: st.aktiv ? '#16a34a' : '#dc2626'
          }}
        >
          {st.txt}
        </Box>
        <Button onClick={onClose} sx={{ color: '#fff', minWidth: 32 }} aria-label="Schließen">
          <Icon icon="mdi:close" />
        </Button>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <InfoZeile k="Firma" v={<strong>{d.name || '–'}</strong>} />
        <InfoZeile k="Rechtsform" v={d.rechtsform} />
        <InfoZeile k="Handelsregister-Nummer" v={d.hrNummer} mono />
        <InfoZeile k="Registergericht" v={d.registerGericht} />
        <InfoZeile k="Anschrift / Sitz" v={a.voll || a.sitz} />
        <InfoZeile k="Stammkapital" v={d.kapital} />
        <InfoZeile k="Gegründet" v={gruendungKurz(d)} />
        <InfoZeile k="Unternehmensgegenstand" v={d.gegenstand} />
        <InfoZeile
          k="Vertretungsberechtigte"
          v={
            vert.length ? (
              <Box>
                {vert.map((v) => (
                  <Box key={v}>{v}</Box>
                ))}
              </Box>
            ) : null
          }
        />
        <InfoZeile k="OpenRegister-ID" v={d.companyId} mono />
        <InfoZeile k="Abgefragt am" v={d.abgefragtAm ? zeitpunktDe(d.abgefragtAm) : null} />

        <Box sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            size="small"
            disabled={laedt}
            onClick={aktualisieren}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {laedt ? 'Wird aktualisiert…' : '🔄 Aktualisieren'}
          </Button>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
            Quelle: openregister.de
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Button size="small" onClick={onClose} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Schließen
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
