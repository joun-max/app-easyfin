// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — Reiter „Regulierung".
//
// Nachbau von RegulierungTab() aus easyhypo/public/bibi-modul.html.
// Vollbild-Liste des redaktionell gepflegten Katalogs rechtlicher
// Rahmenbedingungen (EZB · BaFin · Bundesbank · EU · Gesetzgeber …) mit
// Auswirkung auf Kreditentscheidungen.
//
// Kein Login nötig, keine Schreibfunktion, kein Export — reine Lesansicht auf
// statische Daten (siehe ./regulierung.js).
//
// Aufbau von oben:
//   (a) Titel + Untertitel mit Katalogstand
//   (b) 4 Kennzahlkarten
//   (c) Filterzeile: Suchfeld + Kategorie / Status / Betrifft
//   (d) Behörden-Pillen mit Trefferzahlen
//   (e) Akkordeon-Liste (genau EIN Eintrag gleichzeitig offen)
//   (f) Disclaimer-Fußzeile (rechtsnah → ./texte.js)
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

import {
  FilterPille,
  HinweisBox,
  Karte,
  KennzahlKarte,
  LeerHinweis,
  Pille,
  SeitenRahmen
} from './Bausteine';
import {
  MARKE,
  REG_BEHOERDE_CFG,
  REG_BEHOERDE_FALLBACK,
  REG_BETRIFFT_LABEL,
  REG_STATUS_CFG,
  regDatum
} from './konfiguration';
import {
  anzahlJeBehoerde,
  behoerden as behoerdenAus,
  filtern,
  katalogLaden,
  kategorien as kategorienAus,
  kennzahlen,
  normtexteLaden
} from './regulierung';
import { NORM_WEGGEFALLEN, T, normtextFehlt, normtextLizenz, regulierungDisclaimer } from './texte';

const LEER = { stand: '', taxonomie: [], eintraege: [] };

/** Ein aufgelöster Normtext-Block (deutsche Norm, EU-Verweis oder Fehlanzeige). */
function NormBlock({ referenz, normtexte }) {
  const norm = normtexte.map[referenz];

  if (norm) {
    return (
      <Box
        sx={{
          background: 'var(--ef-ton-blau)',
          border: '0.5px solid var(--ef-rahmen)',
          borderLeft: '3px solid #64748b',
          borderRadius: '0 6px 6px 0',
          padding: '9px 12px',
          marginBottom: '6px'
        }}
      >
        <Typography sx={{ fontWeight: 700, fontSize: '12px', marginBottom: '4px' }}>
          {`${norm.gesetz} ${norm.enbez}${norm.titel ? ` — ${norm.titel}` : ''}`}
        </Typography>
        {(norm.absaetze ?? []).length === 0 ? (
          <Typography sx={{ fontSize: '11.5px', color: '#9aa3b0' }}>{NORM_WEGGEFALLEN}</Typography>
        ) : null}
        {(norm.absaetze ?? []).map((absatz, i) => (
          <Typography
            key={i}
            sx={{
              fontSize: '11.5px',
              color: 'var(--ef-text-leise)',
              lineHeight: 1.6,
              marginBottom: '4px',
              whiteSpace: 'pre-wrap'
            }}
          >
            {absatz}
          </Typography>
        ))}
        <Typography sx={{ fontSize: '10px', color: '#9aa3b0', marginTop: '4px' }}>
          {normtextLizenz(norm.gesetzStand)}
          <Box
            component="a"
            href={norm.einzelnormUrl}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: '#2563eb' }}
          >
            gesetze-im-internet.de ↗
          </Box>
        </Typography>
      </Box>
    );
  }

  const eu = normtexte.eu[referenz];
  if (eu) {
    return (
      <Box
        sx={{
          background: 'var(--ef-ton-blau)',
          border: '0.5px solid var(--ef-rahmen)',
          borderRadius: '6px',
          padding: '8px 12px',
          marginBottom: '6px',
          fontSize: '11.5px',
          color: 'var(--ef-text-leise)'
        }}
      >
        <b>{eu.titel || referenz}</b>
        {` — ${eu.hinweis || 'Volltext über offizielle Quelle'} `}
        <Box
          component="a"
          href={eu.quelleUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ color: '#2563eb' }}
        >
          Quelle ↗
        </Box>
      </Box>
    );
  }

  return (
    <Typography sx={{ fontSize: '11px', color: '#9aa3b0', marginBottom: '4px' }}>
      {normtextFehlt(referenz)}
    </Typography>
  );
}

export default function RegulierungTab() {
  const [katalog, setKatalog] = React.useState(LEER);
  const [suche, setSuche] = React.useState('');
  const [fBehoerde, setFBehoerde] = React.useState('');
  const [fKategorie, setFKategorie] = React.useState('');
  const [fStatus, setFStatus] = React.useState('');
  const [fBetrifft, setFBetrifft] = React.useState('');
  const [offen, setOffen] = React.useState(null);
  const [normtexte, setNormtexte] = React.useState(null);
  const [zeigeVolltext, setZeigeVolltext] = React.useState({});

  // Der Katalog ist rund 155 kB groß und gehört nicht ins Startbundle →
  // erst beim Rendern dieses Reiters nachladen.
  React.useEffect(() => {
    let aktiv = true;
    katalogLaden().then((k) => {
      if (aktiv) setKatalog(k);
    });

    return () => {
      aktiv = false;
    };
  }, []);

  const eintraege = katalog.eintraege;
  const kategorien = React.useMemo(() => kategorienAus(katalog), [katalog]);
  const behoerden = React.useMemo(() => behoerdenAus(katalog), [katalog]);
  const zahlen = React.useMemo(() => kennzahlen(eintraege), [eintraege]);
  const gefiltert = React.useMemo(
    () =>
      filtern(eintraege, {
        suche,
        behoerde: fBehoerde,
        kategorie: fKategorie,
        status: fStatus,
        betrifft: fBetrifft
      }),
    [eintraege, suche, fBehoerde, fKategorie, fStatus, fBetrifft]
  );

  /** Normtexte erst beim ersten Klick auf „§ Volltext anzeigen" holen (lazy). */
  const volltextUmschalten = (id) => {
    if (!normtexte) normtexteLaden().then(setNormtexte);
    setZeigeVolltext((vorher) => ({ ...vorher, [id]: !vorher[id] }));
  };

  const feld = { size: 'small', sx: { minWidth: 170, background: 'var(--ef-karte)' } };

  return (
    <SeitenRahmen>
      <Box sx={{ marginBottom: '16px' }}>
        <Typography component="h1" sx={{ fontSize: '19px', fontWeight: 600, marginBottom: '3px' }}>
          {T.regTitel}
        </Typography>
        <Typography sx={{ fontSize: '12px', color: '#5a6a7a' }}>
          {T.regUnter}
          {regDatum(katalog.stand) || '–'}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2,1fr)', md: 'repeat(4,1fr)' },
          gap: '9px',
          marginBottom: '16px'
        }}
      >
        <KennzahlKarte label="Einträge gesamt" wert={zahlen.gesamt} />
        <KennzahlKarte label="In Kraft" wert={zahlen.inKraft} ton="#16a34a" />
        <KennzahlKarte label="Kommend / Entwurf" wert={zahlen.kommend} ton="var(--ef-ton-text-gelb)" />
        <KennzahlKarte label="Quellbehörden" wert={zahlen.quellbehoerden} />
      </Box>

      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        flexWrap="wrap"
        alignItems="center"
        sx={{ marginBottom: '10px' }}
      >
        <TextField
          size="small"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder={T.regSuchePlatzhalter}
          sx={{ flex: 1, minWidth: 200, maxWidth: 280, background: 'var(--ef-karte)' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon icon="tabler:search" width={16} color="#9aa3b0" />
              </InputAdornment>
            )
          }}
        />
        <TextField
          select
          value={fKategorie}
          onChange={(e) => setFKategorie(e.target.value)}
          {...feld}
        >
          <MenuItem value="">Alle Kategorien</MenuItem>
          {kategorien.map((k) => (
            <MenuItem key={k} value={k}>
              {k}
            </MenuItem>
          ))}
        </TextField>
        <TextField select value={fStatus} onChange={(e) => setFStatus(e.target.value)} {...feld}>
          <MenuItem value="">Jeder Status</MenuItem>
          {Object.keys(REG_STATUS_CFG).map((s) => (
            <MenuItem key={s} value={s}>
              {REG_STATUS_CFG[s].label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          value={fBetrifft}
          onChange={(e) => setFBetrifft(e.target.value)}
          {...feld}
        >
          <MenuItem value="">Baufi + Ratenkredit</MenuItem>
          <MenuItem value="baufi">Nur Baufi</MenuItem>
          <MenuItem value="ratenkredit">Nur Ratenkredit</MenuItem>
          <MenuItem value="gewerbe">Gewerbe</MenuItem>
        </TextField>
      </Stack>

      <Stack direction="row" spacing={0.6} useFlexGap flexWrap="wrap" sx={{ marginBottom: '14px' }}>
        <FilterPille
          label="Alle Behörden"
          aktiv={fBehoerde === ''}
          onClick={() => setFBehoerde('')}
        />
        {behoerden.map((b) => {
          const cfg = REG_BEHOERDE_CFG[b] || REG_BEHOERDE_FALLBACK;

          return (
            <FilterPille
              key={b}
              label={`${b} (${anzahlJeBehoerde(eintraege, b)})`}
              aktiv={fBehoerde === b}
              onClick={() => setFBehoerde(fBehoerde === b ? '' : b)}
              bg={cfg.bg}
              fg={cfg.fg}
            />
          );
        })}
      </Stack>

      {gefiltert.length === 0 ? (
        <LeerHinweis>{eintraege.length === 0 ? T.regKatalogFehlt : T.regKeineTreffer}</LeerHinweis>
      ) : null}

      {gefiltert.map((e) => {
        const bCfg = REG_BEHOERDE_CFG[e.behoerde] || REG_BEHOERDE_FALLBACK;
        const sCfg = REG_STATUS_CFG[e.status] || { label: e.status, bg: '#f3f4f6', fg: '#4b5563' };
        const auf = offen === e.id;

        return (
          <Karte key={e.id} sx={{ marginBottom: '8px', overflow: 'hidden' }}>
            <Box
              onClick={() => setOffen(auf ? null : e.id)}
              sx={{
                padding: '12px 14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px'
              }}
            >
              <Box
                sx={{
                  color: '#9aa3b0',
                  marginTop: '2px',
                  transform: auf ? 'rotate(90deg)' : 'none',
                  transition: 'transform .15s',
                  display: 'flex'
                }}
              >
                <Icon icon="tabler:chevron-right" width={13} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{ fontSize: '13px', fontWeight: 600, color: '#1a2332', marginBottom: '5px' }}
                >
                  {e.titel}
                </Typography>
                <Stack direction="row" spacing={0.6} useFlexGap flexWrap="wrap" alignItems="center">
                  <Pille label={e.behoerde} bg={bCfg.bg} fg={bCfg.fg} />
                  <Pille label={sCfg.label} bg={sCfg.bg} fg={sCfg.fg} />
                  {e.kategorie ? <Pille label={e.kategorie} /> : null}
                  {(e.betrifft ?? []).map((b) => (
                    <Pille key={b} label={REG_BETRIFFT_LABEL[b] || b} bg="#fef9e6" fg="var(--ef-ton-text-gelb)" />
                  ))}
                  {e.verifiziert === false ? (
                    <Pille
                      label="Quelle unbestätigt"
                      bg="#fff7ed"
                      fg="var(--ef-ton-text-orange)"
                      titel={e.korrekturNotiz || undefined}
                    />
                  ) : null}
                  {e.gueltigAb ? (
                    <Typography sx={{ fontSize: '11px', color: '#9aa3b0' }}>
                      {`gültig ab ${regDatum(e.gueltigAb)}`}
                    </Typography>
                  ) : null}
                </Stack>
              </Box>
            </Box>

            {auf ? (
              <Box sx={{ padding: '0 14px 14px 37px' }}>
                {e.rechtsgrundlage ? (
                  <Typography sx={{ fontSize: '11.5px', color: '#5a6a7a', marginBottom: '8px' }}>
                    <b>Rechtsgrundlage: </b>
                    {e.rechtsgrundlage}
                    {e.typ ? ` · ${e.typ}` : ''}
                  </Typography>
                ) : null}

                <Typography
                  sx={{
                    fontSize: '12.5px',
                    color: 'var(--ef-text-leise)',
                    lineHeight: 1.55,
                    marginBottom: '10px'
                  }}
                >
                  {e.zusammenfassung}
                </Typography>

                <HinweisBox
                  titel={T.regAuswirkung}
                  bg="#fffbeb"
                  border="#fde68a"
                  fg="var(--ef-ton-text-gelb)"
                  sx={{ marginBottom: '8px' }}
                >
                  <Typography sx={{ fontSize: '12.5px', color: 'var(--ef-ton-text-gelb)', lineHeight: 1.5 }}>
                    {e.auswirkungKreditentscheidung}
                  </Typography>
                </HinweisBox>

                {e.praxisTipp ? (
                  <HinweisBox
                    titel={T.regPraxis}
                    bg="#f0fdf4"
                    border="#bbf7d0"
                    fg="var(--ef-ton-text-gruen)"
                    sx={{ marginBottom: '10px' }}
                  >
                    <Typography sx={{ fontSize: '12.5px', color: 'var(--ef-ton-text-gruen)', lineHeight: 1.5 }}>
                      {e.praxisTipp}
                    </Typography>
                  </HinweisBox>
                ) : null}

                <Stack direction="row" spacing={1.2} useFlexGap flexWrap="wrap" alignItems="center">
                  {e.quelleUrl ? (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Icon icon="tabler:external-link" width={14} />}
                      sx={{
                        textTransform: 'none',
                        fontSize: '11.5px',
                        color: MARKE,
                        borderColor: MARKE
                      }}
                      onClick={() => window.open(e.quelleUrl, '_blank', 'noopener')}
                    >
                      {T.regQuelle}
                    </Button>
                  ) : null}
                  {(e.normRefs ?? []).length > 0 ? (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Icon icon="tabler:book" width={14} />}
                      sx={{
                        textTransform: 'none',
                        fontSize: '11.5px',
                        color: MARKE,
                        borderColor: MARKE
                      }}
                      onClick={() => volltextUmschalten(e.id)}
                    >
                      {zeigeVolltext[e.id]
                        ? T.regVolltextAus
                        : `§ Volltext anzeigen (${(e.normRefs ?? []).length})`}
                    </Button>
                  ) : null}
                  <Typography sx={{ fontSize: '11px', color: '#9aa3b0' }}>
                    {e.letzteAenderung ? `Letzte Änderung: ${regDatum(e.letzteAenderung)} · ` : ''}
                    {`Recherche-Stand: ${regDatum(e.stand || katalog.stand)}`}
                  </Typography>
                </Stack>

                {zeigeVolltext[e.id] ? (
                  <Box sx={{ marginTop: '10px' }}>
                    {!normtexte ? (
                      <Typography sx={{ fontSize: '11.5px', color: '#9aa3b0' }}>
                        {T.regNormLaedt}
                      </Typography>
                    ) : (
                      (e.normRefs ?? []).map((ref) => (
                        <NormBlock key={ref} referenz={ref} normtexte={normtexte} />
                      ))
                    )}
                  </Box>
                ) : null}
              </Box>
            ) : null}
          </Karte>
        );
      })}

      <Typography
        sx={{ fontSize: '11px', color: '#9aa3b0', margin: '18px 0 6px', lineHeight: 1.5 }}
      >
        {regulierungDisclaimer(regDatum(katalog.stand))}
      </Typography>
    </SeitenRahmen>
  );
}
