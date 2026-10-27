// ─────────────────────────────────────────────────────────────────────────────
// Firmen-Antragsteller (juristische Person) einer AT-Spalte — Nativ-Port von
// atArtChange('firma') / openFirmaCheck / firmaWaehlen / firmaBeziehungVorschlag /
// firmaBeziehungManuell / firmaBeziehungAtSet und dem UI-Block
// „👥 Weitere Beteiligte der Firma" (easybaufi-workflow.html Z. 3320–3344,
// 11270–11430).
//
// Ablauf wie im Original:
//   Firmenname → „Firmen-Check" (Handelsregister) → Treffer bestätigen →
//   Firmenfelder + Vertreterliste werden befüllt → Beziehung der erfassten
//   Person zur Firma wird aus den Vertretungsdaten ABGELEITET (überschreibbar).
//
// Herkunftsvermerk: eine echte Nutzerauswahl setzt beziehungQuelle='manuell'
// und wird von einem späteren Firmen-Check NIE überschrieben (Original:
// dataset.quelle + Guard __beziehungAutofill).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { BLAU, Badge, Karte } from './bausteine';
import BeteiligtenBlock from './BeteiligtenBlock';
import { holeFirmaDetail, sucheFirma } from './registerDienst';
import {
  FIRMA_BEZIEHUNG_OPTS,
  PFAD_FIRMA,
  RECHTSFORM_OPTS,
  beziehungVorschlag,
  firmaAngaben,
  setzeFirmaAngaben
} from './beteiligtenModell';
import { atAnzeigeName, atSlotBasis } from './haushaltsModell';
import { liesPfad } from '../../feldWerkzeuge';
import {
  BEZIEHUNG_MANUELL_HINT,
  BEZIEHUNG_STD_HINT,
  HR_BESTAETIGEN,
  HR_KEIN_TREFFER,
  HR_NAME_FEHLT,
  HR_NICHT_ERREICHBAR,
  HR_QUELLENVERMERK
} from './texte';

const ART_OPTS = [
  { wert: 'privat', label: 'Privatperson' },
  { wert: 'firma', label: 'Juristische Person / Firma' }
];

/** AT-Auswahl „welcher Antragsteller übt die Funktion aus?" (Original Z. 3320). */
function atOptionen(daten) {
  return [1, 2, 3, 4].map((n) => {
    const basis = atSlotBasis(daten, n);
    const name = basis ? atAnzeigeName(daten, basis, '') : '';

    return { wert: `at${n}`, label: `AT${n}${name ? ` · ${name}` : ''}`, aktiv: !!basis };
  });
}

export default function FirmenAntragsteller({ daten, aendere, spalte, melde }) {
  const f = firmaAngaben(daten, spalte) ?? {};
  const [treffer, setTreffer] = React.useState([]);
  const [status, setStatus] = React.useState(''); // '' | 'laedt' | 'leer' | 'fehler'
  const [ladeDetail, setLadeDetail] = React.useState(false);

  const setzeFeld = (patch) => aendere(PFAD_FIRMA, setzeFirmaAngaben(daten, spalte, patch));

  const vorname = liesPfad(daten, `${spalte}.personData.person.firstName`) ?? '';
  const nachname = liesPfad(daten, `${spalte}.personData.person.lastName`) ?? '';

  // firmaBeziehungVorschlag: läuft bei jedem Register-/Namenswechsel, aber nie
  // gegen eine manuell gesetzte Auswahl (Original Z. 11351).
  React.useEffect(() => {
    if (f.art !== 'firma') return;
    if (f.beziehung && f.beziehungQuelle === 'manuell') return;
    const v = beziehungVorschlag(f.register, vorname, nachname);
    if (!v) return;
    if (v.wert === (f.beziehung ?? '') && v.hinweis === (f.beziehungHinweis ?? '')) return;
    setzeFeld({ beziehung: v.wert, beziehungHinweis: v.hinweis, beziehungQuelle: 'firmencheck' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.art, f.register, f.beziehung, f.beziehungQuelle, vorname, nachname]);

  /** openFirmaCheck (Original Z. 11270). */
  const firmenCheck = async () => {
    const name = String(f.firma ?? '').trim();
    if (!name) {
      melde?.(HR_NAME_FEHLT, 'warn');

      return;
    }
    setStatus('laedt');
    setTreffer([]);
    try {
      const gefunden = await sucheFirma(name, 8);
      if (!gefunden.length) {
        setStatus('leer');

        return;
      }
      setTreffer(gefunden);
      setStatus('');
    } catch {
      setStatus('fehler');
    }
  };

  /** firmaWaehlen (Original Z. 11292). */
  const waehle = async (t) => {
    setLadeDetail(true);
    try {
      const detail = await holeFirmaDetail(t);
      setzeFeld({
        firma: detail.name ?? f.firma ?? '',
        rechtsform: detail.rechtsform ?? f.rechtsform ?? '',
        handelsregister: detail.hrNummer ?? f.handelsregister ?? '',
        vertreterName: (detail.vertreter ?? []).map((v) => v.name).join(', '),
        register: detail,
        // Ableitung darf jetzt wieder greifen (sofern nicht manuell gesetzt).
        beziehungQuelle: f.beziehungQuelle === 'manuell' ? 'manuell' : 'firmencheck'
      });
      setTreffer([]);
      setStatus('');
      melde?.(`✓ ${detail.name} bestätigt & gespeichert`, 'ok');
    } finally {
      setLadeDetail(false);
    }
  };

  const klein = { size: 'small', fullWidth: true };
  const istFirma = f.art === 'firma';

  return (
    <Box mt={2}>
      <TextField
        select
        label="Art des Antragstellers"
        value={f.art ?? 'privat'}
        size="small"
        sx={{ minWidth: 260 }}
        onChange={(e) => setzeFeld({ art: e.target.value })}
      >
        {ART_OPTS.map((o) => (
          <MenuItem key={o.wert} value={o.wert}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>

      {!istFirma ? null : (
        <Karte sx={{ mt: 2, borderColor: '#bfdbfe' }}>
          <Typography fontSize={14} fontWeight={800} color={BLAU} mb={1.5}>
            🏢 Juristische Person — Firmenangaben
          </Typography>

          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Firmenname"
                value={f.firma ?? ''}
                {...klein}
                onChange={(e) => setzeFeld({ firma: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack direction="row" gap={1} alignItems="center" height="100%">
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ textTransform: 'none' }}
                  startIcon={
                    status === 'laedt' ? (
                      <CircularProgress size={14} />
                    ) : (
                      <Icon icon="tabler:building-bank" />
                    )
                  }
                  onClick={firmenCheck}
                  disabled={status === 'laedt'}
                >
                  Firmen-Check (Handelsregister)
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                label="Rechtsform"
                value={f.rechtsform ?? ''}
                {...klein}
                onChange={(e) => setzeFeld({ rechtsform: e.target.value })}
              >
                <MenuItem value="">
                  <em>—</em>
                </MenuItem>
                {RECHTSFORM_OPTS.map((o) => (
                  <MenuItem key={o} value={o}>
                    {o}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Handelsregister-Nr."
                value={f.handelsregister ?? ''}
                {...klein}
                onChange={(e) => setzeFeld({ handelsregister: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Vertretungsberechtigte"
                value={f.vertreterName ?? ''}
                {...klein}
                onChange={(e) => setzeFeld({ vertreterName: e.target.value })}
              />
            </Grid>
          </Grid>

          {/* Trefferliste des Firmen-Checks */}
          {status === 'leer' ? (
            <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={1}>
              {HR_KEIN_TREFFER(String(f.firma ?? ''))}
            </Typography>
          ) : null}
          {status === 'fehler' ? (
            <Typography fontSize={12.5} color="var(--ef-ton-text-gelb)" mt={1}>
              {HR_NICHT_ERREICHBAR}
            </Typography>
          ) : null}
          {treffer.length ? (
            <Box
              mt={1.5}
              p={1.5}
              bgcolor="var(--ef-flaeche)"
              border="1px solid var(--ef-rahmen)"
              borderRadius="8px"
            >
              <Typography fontSize={12.5} fontWeight={700} color="text.secondary" mb={1}>
                {HR_BESTAETIGEN(treffer.length)}
              </Typography>
              <Grid container spacing={1}>
                {treffer.map((t, i) => (
                  <Grid item xs={12} sm={6} md={4} key={t.companyId ?? i}>
                    <Button
                      fullWidth
                      variant="outlined"
                      disabled={ladeDetail}
                      sx={{ textTransform: 'none', justifyContent: 'flex-start', p: 1 }}
                      onClick={() => waehle(t)}
                    >
                      <Box textAlign="left">
                        <Typography fontSize={14} fontWeight={700}>
                          {t.name}
                        </Typography>
                        <Typography fontSize={12.5} color="text.secondary">
                          {[
                            t.ort,
                            t.hrNummer,
                            t.rechtsform ? String(t.rechtsform).toUpperCase() : ''
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </Typography>
                      </Box>
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Box>
          ) : null}

          {/* Bestätigter Registerauszug */}
          {f.register?.gefunden ? (
            <Box
              mt={1.5}
              p="8px 12px"
              bgcolor="var(--ef-ton-gruen)"
              border="1px solid #86efac"
              borderRadius="6px"
            >
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                <Typography fontSize={13.5} fontWeight={700} color="var(--ef-ton-text-gruen)">
                  ✅ {f.register.name}
                </Typography>
                {f.register.hrNummer ? (
                  <Typography fontSize={12.5} color="text.secondary" fontFamily="inherit">
                    {f.register.hrNummer}
                  </Typography>
                ) : null}
                {f.register.sitz ? (
                  <Typography fontSize={12.5} color="text.secondary">
                    {f.register.sitz}
                  </Typography>
                ) : null}
                {f.register.aktiv === false ? (
                  <Badge text="nicht aktiv" bg="var(--ef-ton-rot)" farbe="var(--ef-ton-text-rot)" />
                ) : null}
              </Stack>
              {(f.register.vertreter ?? []).length ? (
                <Typography fontSize={12.5} color="text.secondary" mt={0.5}>
                  Vertretung:{' '}
                  {f.register.vertreter
                    .map((v) => `${v.name}${v.rolle ? ` (${v.rolle})` : ''}`)
                    .join(' · ')}
                </Typography>
              ) : null}
              <Typography fontSize={12} color="var(--ef-text-sehr-leise)" mt={0.5}>
                {HR_QUELLENVERMERK}
                {f.register.abgefragtAm
                  ? ` — ${new Date(f.register.abgefragtAm).toLocaleString('de-DE')}`
                  : ''}
              </Typography>
            </Box>
          ) : null}

          {/* Beziehung Person ⇄ Firma: Funktion + Funktionsträger */}
          <Grid container spacing={1.5} mt={0.5}>
            <Grid item xs={12} sm={7}>
              <TextField
                select
                label="Beziehung zur Firma (Funktion)"
                value={f.beziehung ?? ''}
                {...klein}
                onChange={(e) =>
                  setzeFeld({
                    beziehung: e.target.value,
                    beziehungQuelle: 'manuell',
                    beziehungHinweis: e.target.value ? BEZIEHUNG_MANUELL_HINT : BEZIEHUNG_STD_HINT
                  })
                }
              >
                <MenuItem value="">
                  <em>—</em>
                </MenuItem>
                {FIRMA_BEZIEHUNG_OPTS.map((o) => (
                  <MenuItem key={o} value={o}>
                    {o}
                  </MenuItem>
                ))}
              </TextField>
              <Typography fontSize={12} color="text.secondary" mt={0.5}>
                {f.beziehungHinweis || BEZIEHUNG_STD_HINT}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={5}>
              <TextField
                select
                label="Ausgeübt durch (Antragsteller)"
                value={f.beziehungAt ?? ''}
                {...klein}
                onChange={(e) => setzeFeld({ beziehungAt: e.target.value })}
              >
                <MenuItem value="">
                  <em>—</em>
                </MenuItem>
                {atOptionen(daten).map((o) => (
                  <MenuItem key={o.wert} value={o.wert} disabled={!o.aktiv}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          <BeteiligtenBlock daten={daten} aendere={aendere} spalte={spalte} melde={melde} />
        </Karte>
      )}
    </Box>
  );
}
