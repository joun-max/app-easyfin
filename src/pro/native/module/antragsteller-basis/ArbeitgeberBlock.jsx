// ─────────────────────────────────────────────────────────────────────────────
// Arbeitgeber-Angaben eines Arbeitnehmers/Beamten in der Pro-Akte
// (Block „Beschäftigung & Einkommen" der Antragstellerspalte).
//
// Martin 30.09.2026 (Go): Arbeitgeber, „Arbeitgeber in Deutschland",
// „beschäftigt seit" + Abgleich. Der Abgleich sucht ZUERST im eigenen Bestand
// (EasyBiz-Geschäftskunden + easyRegister-Firmendatenbank, ohne Live-Abruf);
// openregister.de nur auf ausdrücklichen Klick (kostenpflichtig).
// Übernahme: Name, ggf. „in Deutschland", Registersatz unter
// proAnalyse…arbeitgeberRegister; Dauerregel „jede Firma eines Kunden gehört
// in EasyBiz" → Arbeitgeber wird als Geschäftskunde sichergestellt
// (Fehler blockieren die Übernahme nicht).
// Reine Logik: ./arbeitgeber.js (getestet: scripts/arbeitgeberAbgleichAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import { feldAttribute, markierungStil, useMarkierung } from '../../markierung';
import {
  ARBEITGEBER_PFADE,
  REGISTER_TEILPFAD,
  arbeitgeberUebernahme,
  beschaeftigtSeitLesen,
  easybizReferenzAus,
  registersatzNachNamensAenderung,
  trefferZusammenfuehren
} from './arbeitgeber';

const BLAU = '#0177b3';
const BLAU_DUNKEL = '#016192';

const QUELLE_LABEL = {
  easybiz: 'EasyBiz-Kunde',
  'easyregister-cache': 'Firmendatenbank',
  's3-artefakt': 'Firmendatenbank',
  easyregister: 'Firmendatenbank',
  'openregister.de': 'openregister.de'
};

function trefferZeile(t) {
  return [
    t.herkunft === 'easybiz'
      ? `EasyBiz-Kunde${t.customerId ? ` ${t.customerId}` : ''}`
      : QUELLE_LABEL[t.registerQuelle] || 'Register',
    t.hrNummer,
    t.rechtsform,
    t.ort,
    t.aktiv === false ? 'inaktiv' : ''
  ]
    .filter(Boolean)
    .join(' · ');
}

function TrefferListe({ treffer, onWahl, gesperrt }) {
  return (
    <Box
      mt={1}
      sx={{
        border: '1px solid var(--ef-rahmen)',
        borderRadius: '6px',
        background: 'var(--ef-karte)',
        overflow: 'hidden'
      }}
    >
      {treffer.slice(0, 8).map((t, i) => (
        <Box
          key={`${t.herkunft}-${t.kundeId || t.companyId || i}`}
          component="button"
          type="button"
          disabled={gesperrt}
          onClick={() => onWahl(t)}
          sx={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            px: 1.5,
            py: 1,
            border: 0,
            borderTop: i ? '1px solid var(--ef-rahmen)' : 0,
            background: 'transparent',
            color: 'var(--ef-tinte)',
            font: 'inherit',
            cursor: gesperrt ? 'default' : 'pointer',
            '&:hover': { background: gesperrt ? 'transparent' : 'var(--ef-ton-blau)' }
          }}
        >
          <Typography fontSize={14} fontWeight={600}>
            {t.name}
          </Typography>
          <Typography fontSize={12.5} color="var(--ef-text-leise)">
            {trefferZeile(t)}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default function ArbeitgeberBlock({ basis, proPfad, daten, aendere }) {
  const { markiert } = useMarkierung();
  const p = (rest) => `${basis}.${rest}`;
  const namePfad = p(ARBEITGEBER_PFADE.name);
  const inDePfad = p(ARBEITGEBER_PFADE.inDeutschland);
  const seitPfad = p(ARBEITGEBER_PFADE.seit);
  const registerPfad = `${proPfad}.${REGISTER_TEILPFAD}`;

  const name = String(liesPfad(daten, namePfad) ?? '');
  const inDe = liesPfad(daten, inDePfad);
  const seit = beschaeftigtSeitLesen(daten, basis);
  const registersatz = liesPfad(daten, registerPfad);

  const [entwurf, setEntwurf] = React.useState(name);
  React.useEffect(() => setEntwurf(name), [name]);

  const [treffer, setTreffer] = React.useState(null);
  const [liveTreffer, setLiveTreffer] = React.useState(null);
  const [laedt, setLaedt] = React.useState('');
  const [fehler, setFehler] = React.useState('');
  const [meldung, setMeldung] = React.useState(null);

  const markSx = (pfad) => markierungStil(markiert.get(pfad));
  const hilfe = (pfad) => markiert.get(pfad)?.begruendung || undefined;

  const nameSetzen = (neu) => {
    const wert = String(neu ?? '').trim();
    if (wert === name) return;
    aendere(namePfad, wert || undefined);
    if (registersatz) {
      const bleibt = registersatzNachNamensAenderung(registersatz, wert);
      if (!bleibt) aendere(registerPfad, undefined);
    }
  };

  const suchbegriff = () => String(entwurf || '').trim();

  const abgleichen = async () => {
    const q = suchbegriff();
    if (!q) {
      setFehler('Bitte zuerst den Arbeitgeber eingeben.');

      return;
    }
    setLaedt('eigene');
    setFehler('');
    setMeldung(null);
    setLiveTreffer(null);
    try {
      const { firmenSuche } = await import('./dienste');
      setTreffer(trefferZusammenfuehren(await firmenSuche(q, 8, 'eigene')));
    } catch (e) {
      setTreffer(null);
      setFehler(e?.message || 'Abgleich im eigenen Bestand fehlgeschlagen.');
    } finally {
      setLaedt('');
    }
  };

  // Kostenpflichtig — ausschließlich auf ausdrücklichen Klick.
  const openregisterAbfragen = async () => {
    const q = suchbegriff();
    if (!q) return;
    setLaedt('openregister');
    setFehler('');
    try {
      const { firmenSuche } = await import('./dienste');
      setLiveTreffer(trefferZusammenfuehren(await firmenSuche(q, 8, 'openregister')));
    } catch (e) {
      setLiveTreffer(null);
      setFehler(e?.message || 'openregister.de-Abfrage fehlgeschlagen.');
    } finally {
      setLaedt('');
    }
  };

  const uebernehmen = async (t) => {
    setLaedt('uebernahme');
    setFehler('');
    let easybiz = null;
    if (t.herkunft !== 'easybiz') {
      try {
        const { arbeitgeberInEasyBiz } = await import('./dienste');
        easybiz = easybizReferenzAus(await arbeitgeberInEasyBiz(t));
      } catch (e) {
        easybiz = easybizReferenzAus(null, e);
      }
    }
    arbeitgeberUebernahme(t, { basis, proPfad, easybiz }).forEach(([pfad, wert]) =>
      aendere(pfad, wert)
    );
    const ref = easybiz ?? { status: 'verknuepft', customerId: t.customerId };
    setMeldung(
      ref.status === 'angelegt'
        ? { ton: 'gruen', text: `In EasyBiz als Geschäftskunde angelegt (${ref.customerId}).` }
        : ref.status === 'verknuepft'
          ? {
              ton: 'gruen',
              text: `Mit EasyBiz-Kunde${ref.customerId ? ` ${ref.customerId}` : ''} verknüpft.`
            }
          : ref.status === 'mehrdeutig'
            ? {
                ton: 'gelb',
                text: 'Mehrere passende EasyBiz-Kunden — bitte in EasyBiz zuordnen. Arbeitgeber wurde übernommen.'
              }
            : {
                ton: 'gelb',
                text: `EasyBiz-Anlage nicht möglich (${ref.hinweis || 'unbekannter Fehler'}). Arbeitgeber wurde übernommen.`
              }
    );
    setTreffer(null);
    setLiveTreffer(null);
    setLaedt('');
  };

  const offen = Array.isArray(treffer);

  return (
    <Box
      mb={2}
      px={1.75}
      py={1.75}
      border={1}
      borderColor="divider"
      sx={{ background: 'var(--ef-flaeche)', borderRadius: '6px' }}
    >
      <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)" mb={1.25}>
        Arbeitgeber
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} alignItems="flex-start">
            <TextField
              size="small"
              fullWidth
              label="Arbeitgeber"
              value={entwurf}
              sx={markSx(namePfad)}
              helperText={hilfe(namePfad)}
              {...feldAttribute(namePfad)}
              onChange={(e) => setEntwurf(e.target.value)}
              onBlur={() => nameSetzen(entwurf)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  nameSetzen(entwurf);
                  abgleichen();
                }
              }}
            />
            <Button
              size="small"
              variant="contained"
              disableElevation
              disabled={Boolean(laedt)}
              onClick={abgleichen}
              startIcon={
                <Icon
                  icon={laedt === 'eigene' ? 'line-md:loading-loop' : 'tabler:building-search'}
                  width={16}
                />
              }
              sx={{
                textTransform: 'none',
                whiteSpace: 'nowrap',
                height: 40,
                px: 2,
                fontSize: 14,
                fontWeight: 600,
                bgcolor: BLAU,
                '&:hover': { bgcolor: BLAU_DUNKEL }
              }}
            >
              Abgleichen
            </Button>
          </Stack>

          {registersatz?.name && !offen ? (
            <Stack direction="row" gap={1} alignItems="center" mt={0.75} flexWrap="wrap">
              <Typography fontSize={12.5} color="var(--ef-text-leise)">
                Verknüpft:{' '}
                {[
                  registersatz.easybiz?.customerId
                    ? `EasyBiz-Kunde ${registersatz.easybiz.customerId}`
                    : registersatz.easybiz?.status === 'mehrdeutig'
                      ? 'EasyBiz-Zuordnung offen'
                      : registersatz.easybiz?.status === 'fehler'
                        ? 'nicht in EasyBiz'
                        : '',
                  registersatz.hrNummer,
                  QUELLE_LABEL[registersatz.quelle] || ''
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
              <Button
                size="small"
                variant="text"
                sx={{ textTransform: 'none', fontSize: 12.5, minWidth: 0, p: 0, color: BLAU }}
                onClick={() => aendere(registerPfad, undefined)}
              >
                Verknüpfung lösen
              </Button>
            </Stack>
          ) : null}

          {fehler ? (
            <Typography fontSize={12.5} color="var(--ef-ton-text-rot)" mt={0.75}>
              {fehler}
            </Typography>
          ) : null}
          {meldung ? (
            <Typography
              fontSize={12.5}
              mt={0.75}
              color={
                meldung.ton === 'gruen' ? 'var(--ef-ton-text-gruen)' : 'var(--ef-ton-text-gelb)'
              }
            >
              {meldung.text}
            </Typography>
          ) : null}

          {offen ? (
            <Box
              mt={1.25}
              p={1.5}
              sx={{
                border: '1px solid var(--ef-rahmen)',
                borderRadius: '6px',
                background: 'var(--ef-ton-blau)'
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography fontSize={13.5} fontWeight={600} color="var(--ef-tinte)">
                  Eigener Bestand (EasyBiz und Firmendatenbank)
                </Typography>
                <Button
                  size="small"
                  variant="text"
                  sx={{ textTransform: 'none', fontSize: 13.5, minWidth: 0, color: BLAU }}
                  onClick={() => {
                    setTreffer(null);
                    setLiveTreffer(null);
                  }}
                >
                  Schließen
                </Button>
              </Stack>
              {treffer.length ? (
                <TrefferListe
                  treffer={treffer}
                  onWahl={uebernehmen}
                  gesperrt={laedt === 'uebernahme'}
                />
              ) : (
                <Typography fontSize={13.5} color="var(--ef-text-leise)" mt={0.75}>
                  Kein Treffer im eigenen Bestand.
                </Typography>
              )}

              <Box mt={1.5}>
                {Array.isArray(liveTreffer) ? (
                  <>
                    <Typography fontSize={13.5} fontWeight={600} color="var(--ef-tinte)">
                      openregister.de
                    </Typography>
                    {liveTreffer.length ? (
                      <TrefferListe
                        treffer={liveTreffer}
                        onWahl={uebernehmen}
                        gesperrt={laedt === 'uebernahme'}
                      />
                    ) : (
                      <Typography fontSize={13.5} color="var(--ef-text-leise)" mt={0.75}>
                        Kein Treffer bei openregister.de — Arbeitgeber bitte manuell erfassen.
                      </Typography>
                    )}
                  </>
                ) : (
                  <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={Boolean(laedt)}
                      onClick={openregisterAbfragen}
                      startIcon={
                        <Icon
                          icon={
                            laedt === 'openregister'
                              ? 'line-md:loading-loop'
                              : 'tabler:world-search'
                          }
                          width={16}
                        />
                      }
                      sx={{
                        textTransform: 'none',
                        fontSize: 13.5,
                        color: BLAU,
                        borderColor: BLAU,
                        background: 'var(--ef-karte)'
                      }}
                    >
                      per OpenRegister abfragen
                    </Button>
                    <Typography fontSize={12.5} color="var(--ef-text-leise)">
                      Kostenpflichtige Live-Abfrage bei openregister.de — nur nutzen, wenn der
                      eigene Bestand nichts liefert.
                    </Typography>
                  </Stack>
                )}
              </Box>
            </Box>
          ) : null}
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            select
            size="small"
            fullWidth
            label="Arbeitgeber in Deutschland"
            value={
              inDe === true || inDe === 'true'
                ? 'ja'
                : inDe === false || inDe === 'false'
                  ? 'nein'
                  : ''
            }
            sx={markSx(inDePfad)}
            helperText={hilfe(inDePfad)}
            {...feldAttribute(inDePfad)}
            onChange={(e) =>
              aendere(inDePfad, e.target.value === '' ? undefined : e.target.value === 'ja')
            }
          >
            <MenuItem value="">
              <em>—</em>
            </MenuItem>
            <MenuItem value="ja">Ja</MenuItem>
            <MenuItem value="nein">Nein</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Beschäftigt seit"
            InputLabelProps={{ shrink: true }}
            value={seit.wert}
            sx={markSx(seitPfad)}
            {...feldAttribute(seitPfad)}
            helperText={
              hilfe(seitPfad) || (seit.ausKlassik ? 'aus Klassik-Erfassung übernommen' : undefined)
            }
            FormHelperTextProps={{ sx: { fontSize: 12.5, mx: 0 } }}
            onChange={(e) => {
              // In BEIDE Pfade schreiben (Martin 01.10.2026): Pro/Bankformulare
              // lesen employedSince, die Klassik-Maske zeigt employmentSince.
              const wert = e.target.value || undefined;
              aendere(seitPfad, wert);
              aendere(p(ARBEITGEBER_PFADE.seitKlassik), wert);
            }}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
