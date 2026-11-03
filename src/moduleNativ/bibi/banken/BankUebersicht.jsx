// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — Untertab „Übersicht".
//
// Nativer Nachbau von BankOverview() (bibi-modul.html Z. 6467) inklusive der
// Partner-Erweiterung PartnerStammdaten() (Z. 7962) und PartnerStatusCard()
// (Z. 8001). Reihenfolge unverändert:
//   Block A/B+C/I → Block H → 4 Kennzahlkacheln → 2 Auszahlungskarten →
//   Vermittler-Notizen (max. 3, farbiger Linksbalken).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

import { Abschnitt, InfoRaster, Kachel, Pille } from './bausteine';
import { BEZ_STATUS, BEZ_STATUS_DEFAULT, FARBEN, PRIO_CFG, anzeige } from './konstanten';
import { TEXTE } from './texte';

/** Block A · Stammdaten & Identifikation + B/C + I (read-only). */
export function PartnerStammdaten({ profil }) {
  const b = profil || {};
  const hatQuelle = anzeige(b.quelle) || anzeige(b.verifiziert) || anzeige(b.stand);

  return (
    <>
      <Abschnitt
        titel="A · Stammdaten & Identifikation"
        farbe={FARBEN.primaer}
        hintergrund="var(--ef-ton-blau)"
        rahmen="var(--ef-rahmen)"
      >
        <InfoRaster
          eintraege={[
            { label: 'Rechtsform', wert: b.rechtsform },
            { label: 'Sitz / Hauptstelle', wert: b.sitz },
            { label: 'Filialen / Niederlassungen', wert: b.filialen },
            { label: 'Website', wert: b.website },
            { label: 'BLZ', wert: b.blz },
            { label: 'BIC', wert: b.bic },
            { label: 'BaFin-/Versicherer-ID', wert: b.bafinId },
            { label: 'Handelsregister (HRB)', wert: b.hrb },
            { label: 'Telefon (zentral)', wert: b.telZentral },
            { label: 'E-Mail (zentral)', wert: b.emailZentral },
            { label: 'Größenindikation', wert: b.groesse },
            { label: 'Externes Rating', wert: b.extRating }
          ]}
        />
      </Abschnitt>

      <Abschnitt
        titel="B · Gruppe / Verbund  ·  C · Geschäftsgebiet"
        farbe="#1976D2"
        hintergrund="var(--ef-ton-blau)"
        rahmen="var(--ef-rahmen)"
      >
        <InfoRaster
          eintraege={[
            { label: 'Gruppe / Verbund', wert: b.gruppe },
            { label: 'Verbund-/Konzernpartner', wert: b.verbundpartner },
            { label: 'Reichweite', wert: b.reichweite },
            { label: 'Geschäftsgebiet', wert: b.geschaeftsgebiet },
            { label: 'Beschränkungen', wert: b.beschraenkungen }
          ]}
        />
      </Abschnitt>

      {hatQuelle ? (
        <Abschnitt titel="I · Quelle & Datenqualität" farbe="#6b7280">
          <InfoRaster
            spalten={3}
            eintraege={[
              { label: 'Quelle', wert: b.quelle },
              { label: 'Verifiziert', wert: b.verifiziert },
              { label: 'Stand', wert: b.stand }
            ]}
          />
        </Abschnitt>
      ) : null}
    </>
  );
}

/** Block H · Beziehungsmanagement & Status (read-only). */
export function PartnerStatusKarte({ profil }) {
  const b = profil || {};
  const sc = BEZ_STATUS[b.bezStatus] || BEZ_STATUS_DEFAULT;
  const pc = PRIO_CFG[b.prioritaet];

  return (
    <Abschnitt
      titel="H · Beziehungsmanagement & Status"
      farbe="var(--ef-ton-text-lila)"
      hintergrund="var(--ef-ton-lila)"
      rahmen="var(--ef-rahmen)"
    >
      <Stack direction="row" spacing={1} mb={1.5} flexWrap="wrap" useFlexGap>
        <Pille label={sc.label} bg={sc.bg} fg={sc.fg} />
        {pc ? <Pille label={`Priorität: ${pc.label}`} bg={pc.bg} fg={pc.fg} /> : null}
      </Stack>
      <InfoRaster
        eintraege={[
          { label: 'Letzter Kontakt', wert: b.letzterKontakt },
          { label: 'Verantwortlich', wert: b.verantwortlich },
          { label: 'Nächster Schritt / To-do', wert: b.naechsterSchritt }
        ]}
      />
      {anzeige(b.historie) ? (
        <Box mt={1.25}>
          <Typography
            sx={{
              fontSize: '.6rem',

              letterSpacing: '.04em',
              color: FARBEN.textSehrLeise,
              fontWeight: 700,
              mb: 0.4
            }}
          >
            Historie / Notizen
          </Typography>
          <Typography sx={{ fontSize: '.76rem', color: 'var(--ef-tinte)', whiteSpace: 'pre-wrap' }}>
            {anzeige(b.historie)}
          </Typography>
        </Box>
      ) : null}
    </Abschnitt>
  );
}

export default function BankUebersicht({
  bank,
  produkte,
  kontakte,
  dokumente,
  notizen,
  onNotizAnlegen
}) {
  const kennzahlen = [
    {
      label: 'Produkte',
      wert: produkte.length,
      unterzeile: `${produkte.filter((p) => p.status === 'aktiv').length} aktiv`,
      farbe: '#16a34a'
    },
    {
      label: 'Kontakte',
      wert: kontakte.length,
      unterzeile: `${kontakte.filter((k) => k.hauptkontakt).length} Hauptkontakt`
    },
    { label: 'Bearbeitung', wert: bank.sla, unterzeile: 'Durchschnitt' },
    { label: 'Dokumente', wert: dokumente.length, unterzeile: 'Aktuell' }
  ];

  return (
    <>
      <PartnerStammdaten profil={bank.profil} />
      <PartnerStatusKarte profil={bank.profil} />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4,1fr)' },
          gap: 1.5,
          mb: 2
        }}
      >
        {kennzahlen.map((k) => (
          <Kachel key={k.label} {...k} />
        ))}
      </Box>

      <Box
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5, mb: 2 }}
      >
        <Paper variant="outlined" sx={{ p: 1.75, borderColor: FARBEN.rahmen }}>
          <Typography sx={{ fontSize: '.78rem', fontWeight: 600, mb: 1.25 }}>
            {TEXTE.auszahlungDarlehen}
          </Typography>
          <Typography sx={{ fontSize: '.75rem', color: 'var(--ef-text-leise)', lineHeight: 1.6 }}>
            {bank.auszahlungDarlehen || TEXTE.keineAngaben}
          </Typography>
        </Paper>

        <Paper variant="outlined" sx={{ p: 1.75, borderColor: FARBEN.rahmen }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.25}>
            <Typography sx={{ fontSize: '.78rem', fontWeight: 600 }}>
              {TEXTE.auszahlungProvision}
            </Typography>
            <Pille label={TEXTE.badgeEasybill} />
          </Stack>
          <Typography sx={{ fontSize: '.75rem', color: 'var(--ef-text-leise)', lineHeight: 1.6 }}>
            {bank.auszahlungProvision || TEXTE.keineAngaben}
          </Typography>
        </Paper>
      </Box>

      <Paper variant="outlined" sx={{ p: 1.75, borderColor: FARBEN.rahmen }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
          <Typography sx={{ fontSize: '.78rem', fontWeight: 600 }}>{TEXTE.notizenKarte}</Typography>
          <Button
            size="small"
            startIcon={<Icon icon="tabler:plus" width={15} />}
            sx={{ textTransform: 'none', color: FARBEN.primaer }}
            onClick={onNotizAnlegen}
          >
            Notiz
          </Button>
        </Stack>

        {notizen.length === 0 ? (
          <Typography
            sx={{ fontSize: '.75rem', color: FARBEN.textSehrLeise, py: 2.25, textAlign: 'center' }}
          >
            {TEXTE.notizenLeer}
          </Typography>
        ) : (
          <Stack spacing={1}>
            {notizen.slice(0, 3).map((n) => (
              <Box
                key={n.id}
                sx={{
                  px: 1.5,
                  py: 1.25,
                  bgcolor: FARBEN.flaeche,
                  borderRadius: 1,
                  borderLeft: `3px solid ${n.farbe || FARBEN.primaer}`
                }}
              >
                <Stack direction="row" alignItems="center" spacing={0.75} mb={0.4}>
                  <Typography sx={{ fontSize: '.74rem', fontWeight: 500 }}>{n.autor}</Typography>
                  <Typography sx={{ fontSize: '.66rem', color: FARBEN.textSehrLeise }}>
                    {String(n.createdAt || '').slice(0, 10)}
                    {n.tag ? ` · ${n.tag}` : ''}
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: '.75rem', color: FARBEN.text, lineHeight: 1.5 }}>
                  {n.text}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>
    </>
  );
}
