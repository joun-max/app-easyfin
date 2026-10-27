// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen-Block „Originalbankvordrucke" — Teilpanel für die beschreibbaren
// Bankformulare aus dem Katalog (public/formulare/banken, /api/pro/bankformulare).
//
// Je Formular der gewählten Bank ein Knopf; die Lücken holt die Vorschau vom
// Server (gleiche Zuordnung wie die Erzeugung). Das Ergebnis bleibt
// beschreibbar — der Kunde ergänzt Lücken und unterschreibt.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBEN } from './rechtstexte';

const TYP = {
  selbstauskunft: { label: 'Selbstauskunft', icon: 'tabler:user-check' },
  'selbstauskunft-gewerblich': { label: 'Selbstauskunft geschäftlich', icon: 'tabler:briefcase' },
  mietaufstellung: { label: 'Mietaufstellung', icon: 'tabler:building-community' },
  vermoegensaufstellung: { label: 'Vermögensaufstellung', icon: 'tabler:pig-money' },
  bankenspiegel: { label: 'Bankenspiegel', icon: 'tabler:credit-card' },
  objektbogen: { label: 'Objektbogen', icon: 'tabler:home-search' },
  baubeschreibung: { label: 'Baubeschreibung', icon: 'tabler:building-cottage' },
  kaufabsicht: { label: 'Kaufabsichtserklärung', icon: 'tabler:file-certificate' }
};

export default function KatalogVordrucke({ daten, formulare }) {
  const [vorschau, setVorschau] = useState({});
  const [laedt, setLaedt] = useState('');
  const [fehler, setFehler] = useState(null);
  const [erzeugt, setErzeugt] = useState(null);

  useEffect(() => {
    let aktiv = true;
    setVorschau({});
    Promise.all(
      formulare.map((f) =>
        fetch('/api/pro/bankformulare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ daten, id: f.id, nurVorschau: true })
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((v) => [f.id, v])
          .catch(() => [f.id, null])
      )
    ).then((eintraege) => {
      if (aktiv) setVorschau(Object.fromEntries(eintraege));
    });

    return () => {
      aktiv = false;
    };
  }, [daten, formulare]);

  const erzeugen = async (formular) => {
    setLaedt(formular.id);
    setFehler(null);
    try {
      const antwort = await fetch('/api/pro/bankformulare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daten, id: formular.id })
      });
      if (!antwort.ok) {
        const d = await antwort.json().catch(() => null);
        throw new Error(d?.error || `${formular.titel} fehlgeschlagen (HTTP ${antwort.status})`);
      }
      const kopf = antwort.headers.get('Content-Disposition') || '';
      const name = /filename="([^"]+)"/.exec(kopf)?.[1] || `${formular.titel}.pdf`;
      const blob = await antwort.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setErzeugt(new Date().toLocaleTimeString('de-DE'));
    } catch (e) {
      setFehler(e?.message || `${formular.titel} konnte nicht erzeugt werden.`);
    } finally {
      setLaedt('');
    }
  };

  return (
    <Box>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        Die beschreibbaren Original-Formulare der Bank werden aus dem Baufi-Fall vorausgefüllt — aus
        derselben Quelle wie die Selbstauskunft. Je Objekt entsteht bei Mietaufstellungen ein
        eigenes Formular; reichen die Zeilen nicht, ein weiteres Blatt (Download dann als ZIP). Das
        Ergebnis bleibt beschreibbar.
      </Typography>

      {fehler && (
        <Alert severity="error" sx={{ fontSize: 12, mb: 2 }}>
          {fehler}
        </Alert>
      )}

      <Stack gap={1.25}>
        {formulare.map((f) => {
          const typ = TYP[f.typ] ?? { label: f.typ, icon: 'tabler:file-text' };
          const v = vorschau[f.id];

          return (
            <Box key={f.id} border={`1px solid ${FARBEN.g200}`} borderRadius="6px" p={1.25}>
              <Stack direction="row" alignItems="center" gap={1.25} flexWrap="wrap">
                <Button
                  variant="outlined"
                  size="small"
                  disabled={!!laedt || v?.dokumente === 0}
                  startIcon={
                    laedt === f.id ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <Icon icon={typ.icon} />
                    )
                  }
                  sx={{ textTransform: 'none', fontSize: 12 }}
                  onClick={() => erzeugen(f)}>
                  {typ.label}
                </Button>
                <Typography fontSize={12} color={FARBEN.g700}>
                  {f.titel}
                </Typography>
                {v && v.dokumente > 0 && (
                  <Typography fontSize={11} color={FARBEN.g500}>
                    {v.dokumente > 1 ? `${v.dokumente} Objekte · ` : ''}
                    {v.blaetter} {v.blaetter === 1 ? 'Blatt' : 'Blätter'}
                  </Typography>
                )}
              </Stack>
              {v?.luecken?.length > 0 && (
                <Typography fontSize={11} color={FARBEN.g500} mt={0.75}>
                  Bleibt leer (nicht erfasst): {v.luecken.slice(0, 12).join(' · ')}
                  {v.luecken.length > 12 ? ` · … (+${v.luecken.length - 12})` : ''}
                </Typography>
              )}
            </Box>
          );
        })}
      </Stack>

      {erzeugt && (
        <Typography fontSize={11.5} color={FARBEN.gruenD} mt={1}>
          Zuletzt erzeugt um {erzeugt} Uhr
        </Typography>
      )}
    </Box>
  );
}
