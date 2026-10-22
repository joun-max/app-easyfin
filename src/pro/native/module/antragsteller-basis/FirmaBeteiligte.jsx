// ─────────────────────────────────────────────────────────────────────────────
// „Weitere Beteiligte der Firma" — natürliche Personen hinter der juristischen
// Person, mit Selbstauskunfts-Erweiterung auf die AT-Slots.
// Original: easybaufi-workflow.html
//   • firmaBeteiligteState/-Add/-Remove/-Set ....... Z. 11437–11467
//   • firmaBeteiligterSyncHauptperson() ............ Z. 11452–11461
//   • firmaBeteiligterFreierATSlot() ............... Z. 11475–11485
//   • firmaBeteiligterHaushaltAbfrage()/-Wahl() .... Z. 11487–11510
//   • firmaBeteiligterSAErweitern() ................ Z. 11511–11541
//   • firmaBeteiligterZuAT() ....................... Z. 11543–11551
//   • firmaBeteiligteAlsAT() ....................... Z. 11558–11608
//   • renderFirmaBeteiligte() ...................... Z. 11609ff
// EP2-Haushaltsregel (genau 2 ATs = 1 Haushalt) wird strikt eingehalten.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import { belegteBeteiligtenSlots, freierAtSlot, atHatName, slotBasis } from './atSlots';
import { BETEILIGTE_HAUSHALT_HINWEIS, FIRMA_BEZIEHUNG_OPTS } from './firmaDaten';
import { BETEILIGTER_VORLAGE } from './felderBasis';

const BLAU = '#0177b3';

export default function FirmaBeteiligte({
  slot,
  basis,
  proPfad,
  daten,
  aendere,
  onSpringeZuAt,
  setBeziehungAutofill,
  // ADDITIV: Die Übernahme „Beteiligte/r → Antragsteller" rechnet mit der
  // AT1–AT4-Slot-Algebra von HAUSHALT 1 (slotBasis/freierAtSlot). In der
  // Spalte eines Zusatzhaushalts würde sie stillschweigend in Haushalt 1
  // schreiben — deshalb ist sie dort abgeschaltet und wird als solche
  // ausgewiesen. Die Beteiligten-ERFASSUNG selbst läuft voll (proPfad ist
  // haushaltsscharf).
  haushaltIndex = 0
}) {
  const [meldung, setMeldung] = React.useState(null);
  const [haushaltFrage, setHaushaltFrage] = React.useState(null); // Index oder null

  /** AT-Slot-Übernahme ist Haushalt-1-Logik (bewusste Abgrenzung). */
  const atUebernahmeMoeglich = (Number(haushaltIndex) || 0) === 0;
  const AT_UEBERNAHME_HINWEIS =
    'Die Übernahme „Beteiligte/r → eigener Antragsteller" wird über Haushalt 1 geführt ' +
    '(AT1–AT4). Hier im Zusatzhaushalt werden die Beteiligten erfasst; für einen eigenen ' +
    'Antragsteller den zweiten Platz dieses Haushalts befüllen oder einen weiteren ' +
    'Haushalt anlegen.';

  const listePfad = `${proPfad}.firma.beteiligte`;
  const roh = liesPfad(daten, listePfad);
  const liste = Array.isArray(roh) ? roh : [];

  const schreibeListe = (neu) => aendere(listePfad, neu);

  // firmaBeteiligterAdd(): der ERSTE Beteiligte übernimmt die bereits erfassten
  // Spaltendaten als Hauptperson.
  const hinzufuegen = () => {
    const neu = { ...BETEILIGTER_VORLAGE, id: `bet-${Date.now()}` };
    if (!liste.length) {
      neu.vorname = liesPfad(daten, `${basis}.personData.person.firstName`) ?? '';
      neu.nachname = liesPfad(daten, `${basis}.personData.person.lastName`) ?? '';
      neu.geburtsdatum = String(liesPfad(daten, `${basis}.personData.dob`) ?? '').slice(0, 10);
      neu.rolle = liesPfad(daten, `${proPfad}.firma.beziehung`) ?? '';
    }
    schreibeListe([...liste, neu]);
  };

  const entfernen = (index) => {
    const b = liste[index];
    schreibeListe(liste.filter((_e, i) => i !== index));
    if (b?.atSlot && atHatName(daten, b.atSlot)) {
      setMeldung({
        art: 'warning',
        text: `Hinweis: Antragsteller AT${b.atSlot} bleibt bestehen — bei Bedarf über „Entfernen" in der AT-Spalte löschen.`
      });
    }
  };

  // firmaBeteiligterSet() + firmaBeteiligterSyncHauptperson()
  const setzen = (index, key, wert) => {
    const neu = liste.map((b, i) => (i === index ? { ...b, [key]: wert } : b));
    schreibeListe(neu);
    if (index === 0 && !liste[0]?.atSlot) {
      if (key === 'vorname') aendere(`${basis}.personData.person.firstName`, wert);
      if (key === 'nachname') aendere(`${basis}.personData.person.lastName`, wert);
      if (key === 'geburtsdatum') aendere(`${basis}.personData.dob`, wert);
      if (key === 'rolle') {
        // Guard __beziehungAutofill: programmatische Ableitung darf die Auswahl
        // NICHT als „manuell" markieren.
        setBeziehungAutofill?.(true);
        aendere(`${proPfad}.firma.beziehung`, wert);
        aendere(`${proPfad}.firma.beziehungQuelle`, 'firmencheck');
        setBeziehungAutofill?.(false);
      }
    }
  };

  // Legt einen vollwertigen Antragsteller aus einem Beteiligten an.
  const legeAtAn = (n, b) => {
    aendere(`${slotBasis(n)}.personData.person.firstName`, b.vorname || '');
    aendere(`${slotBasis(n)}.personData.person.lastName`, b.nachname || '');
    if (b.geburtsdatum) aendere(`${slotBasis(n)}.personData.dob`, b.geburtsdatum);
    if (b.netto !== '' && b.netto != null) {
      aendere(`${slotBasis(n)}.financialData.monthlyIncome`, Number(b.netto) || 0);
    }
    // __atVoll[n] = true → AT3/AT4 laufen immer mit der vollen Feldtiefe.
    aendere(`proAnalyse.antragsteller.at${n}.voll`, true);
  };

  // firmaBeteiligterSAErweitern(): Reihenfolge der Prüfungen wie im Original.
  const saErweitern = (index) => {
    const b = liste[index];
    if (!b) return;
    if (!atUebernahmeMoeglich) {
      setMeldung({ art: 'info', text: AT_UEBERNAHME_HINWEIS });

      return;
    }
    if (index === 0 && !b.atSlot) {
      setMeldung({
        art: 'info',
        text: 'Beteiligte/r 1 ist die Hauptperson (AT1) — die Daten laufen direkt in die Antragsteller-Felder dieser Spalte.'
      });

      return;
    }
    if (b.atSlot && atHatName(daten, b.atSlot)) {
      onSpringeZuAt?.(b.atSlot);

      return;
    }
    if (!String(b.vorname || '').trim() && !String(b.nachname || '').trim()) {
      setMeldung({ art: 'warning', text: 'Bitte zuerst Vor-/Nachname des Beteiligten erfassen' });

      return;
    }
    if (!b.haushalt) {
      setHaushaltFrage(index);

      return;
    }

    let haushalt = b.haushalt;
    let n = freierAtSlot(daten, haushalt, belegteBeteiligtenSlots(daten));
    if (!n && haushalt === 'at1') {
      setMeldung({
        art: 'warning',
        text: 'Haushalt 1 ist voll (EP2: genau 2 Antragsteller je Haushalt) — Beteiligte/r wird als eigener Haushalt geführt'
      });
      haushalt = 'eigen';
      n = freierAtSlot(daten, 'eigen', belegteBeteiligtenSlots(daten));
    }
    if (!n) {
      setMeldung({
        art: 'warning',
        text: 'Kein freier Antragsteller-Platz — AT3/AT4 sind belegt.'
      });

      return;
    }

    legeAtAn(n, b);
    schreibeListe(liste.map((x, i) => (i === index ? { ...x, atSlot: n, haushalt } : x)));
    setMeldung({
      art: 'success',
      text:
        `✓ Komplette Selbstauskunft als Antragsteller AT${n} angelegt` +
        (haushalt === 'at1'
          ? ' (Haushalt 1 · gemeinsame Haushaltsführung mit AT1)'
          : ' (eigener Haushalt — EP2: genau 2 ATs je Haushalt)')
    });
    onSpringeZuAt?.(n);
  };

  const haushaltWahl = (wahl) => {
    const index = haushaltFrage;
    setHaushaltFrage(null);
    if (index == null) return;
    const neu = liste.map((b, i) => (i === index ? { ...b, haushalt: wahl } : b));
    schreibeListe(neu);
    // Fortsetzen mit dem frisch gesetzten Haushalt (lokale Kopie verwenden).
    const b = neu[index];
    window.setTimeout(() => {
      const nurLesen = { ...b };
      // saErweitern liest aus `liste`; damit der frische Haushalt greift, wird
      // die Übernahme hier direkt ausgeführt.
      let haushalt = nurLesen.haushalt;
      let n = freierAtSlot(daten, haushalt, belegteBeteiligtenSlots(daten));
      if (!n && haushalt === 'at1') {
        haushalt = 'eigen';
        n = freierAtSlot(daten, 'eigen', belegteBeteiligtenSlots(daten));
      }
      if (!n) {
        setMeldung({
          art: 'warning',
          text: 'Kein freier Antragsteller-Platz — AT3/AT4 sind belegt.'
        });

        return;
      }
      legeAtAn(n, nurLesen);
      schreibeListe(neu.map((x, i) => (i === index ? { ...x, atSlot: n, haushalt } : x)));
      setMeldung({
        art: 'success',
        text:
          `✓ Komplette Selbstauskunft als Antragsteller AT${n} angelegt` +
          (haushalt === 'at1'
            ? ' (Haushalt 1 · gemeinsame Haushaltsführung mit AT1)'
            : ' (eigener Haushalt — EP2: genau 2 ATs je Haushalt)')
      });
      onSpringeZuAt?.(n);
    }, 0);
  };

  // firmaBeteiligteAlsAT(): Massenübernahme nach Beteiligungsanteil.
  const alleAlsAt = () => {
    if (!atUebernahmeMoeglich) {
      setMeldung({ art: 'info', text: AT_UEBERNAHME_HINWEIS });

      return;
    }
    if (!liste.length) {
      setMeldung({ art: 'warning', text: 'Keine Beteiligten erfasst' });

      return;
    }
    const warnungen = [];
    if (liste.length > 4) {
      warnungen.push(
        `${liste.length} Beteiligte erfasst — es können höchstens 4 Antragsteller (AT1–AT4) geführt werden.`
      );
    }
    const summe = liste.reduce((s, b) => s + (Number(b.anteil) || 0), 0);
    if (summe > 100.01) {
      warnungen.push(`Summe der Beteiligungsanteile ${summe.toFixed(2)} % — bitte prüfen.`);
    }

    const sortiert = liste
      .map((b, i) => ({ b, i }))
      .sort((a, c) => (Number(c.b.anteil) || 0) - (Number(a.b.anteil) || 0));

    const neu = [...liste];
    const ohnePlatz = [];
    const belegt = belegteBeteiligtenSlots(daten);

    sortiert.forEach((eintrag, rang) => {
      const { b, i } = eintrag;
      if (rang === 0) {
        // Rang 1 = Hauptperson der Firmen-Spalte (kein eigener Slot).
        aendere(`${basis}.personData.person.firstName`, b.vorname || '');
        aendere(`${basis}.personData.person.lastName`, b.nachname || '');
        if (b.geburtsdatum) aendere(`${basis}.personData.dob`, b.geburtsdatum);
        if (b.rolle) {
          setBeziehungAutofill?.(true);
          aendere(`${proPfad}.firma.beziehung`, b.rolle);
          setBeziehungAutofill?.(false);
        }
        neu[i] = { ...b, atSlot: null };

        return;
      }
      if (b.atSlot) return;
      // Ohne Angabe konservativ „eigen" (kein gemeinsamer Haushalt unterstellen).
      const haushalt = b.haushalt || 'eigen';
      const n = freierAtSlot(daten, haushalt, belegt);
      if (!n) {
        ohnePlatz.push(`${b.vorname || ''} ${b.nachname || ''}`.trim() || `Beteiligte/r ${i + 1}`);

        return;
      }
      belegt.push(n);
      legeAtAn(n, b);
      neu[i] = { ...b, atSlot: n, haushalt };
    });

    schreibeListe(neu);
    if (ohnePlatz.length) warnungen.push(`Ohne AT-Platz: ${ohnePlatz.join(', ')}`);
    setMeldung({
      art: warnungen.length ? 'warning' : 'success',
      text: warnungen.length
        ? warnungen.join(' · ')
        : '✓ Beteiligte nach Beteiligungsanteil als Antragsteller übernommen'
    });
  };

  return (
    <Box mt={1.5} pt={1.25} sx={{ borderTop: '1px dashed #bfdbfe' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} mb={1}>
        <Typography
          fontSize={12.5}
          fontWeight={700}
          color={BLAU}

          letterSpacing=".05em"
        >
          Weitere Beteiligte der Firma
        </Typography>
        <Button
          size="small"
          variant="contained"
          sx={{ background: BLAU, textTransform: 'none' }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={hinzufuegen}
        >
          Beteiligten hinzufügen
        </Button>
      </Stack>

      {meldung ? (
        <Alert
          severity={meldung.art}
          sx={{ mb: 1.5, fontSize: 13.5 }}
          onClose={() => setMeldung(null)}
        >
          {meldung.text}
        </Alert>
      ) : null}

      {!liste.length ? (
        <Typography fontSize={13.5} color="text.secondary">
          Noch keine Beteiligten erfasst — Geschäftsführung, Gesellschafter und Bürgen hier
          ergänzen.
        </Typography>
      ) : (
        liste.map((b, i) => (
          <Box
            key={b.id ?? i}
            border={1}
            borderColor="#bfdbfe"
            borderRadius={1}
            p={1.75}
            mb={1.25}
            sx={{ background: 'var(--ef-karte)' }}
          >
            <Stack direction="row" alignItems="center" gap={1} mb={1}>
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                {i === 0 ? 'Beteiligte/r 1 · Hauptperson dieser Spalte' : `Beteiligte/r ${i + 1}`}
                {b.atSlot ? ` · verknüpft mit AT${b.atSlot}` : ''}
              </Typography>
              <Box flex={1} />
              {b.atSlot ? (
                <Tooltip title={`Zur Selbstauskunft AT${b.atSlot} springen`}>
                  <IconButton size="small" onClick={() => onSpringeZuAt?.(b.atSlot)}>
                    <Icon icon="tabler:arrow-right-circle" width={17} />
                  </IconButton>
                </Tooltip>
              ) : null}
              <Tooltip title="Beteiligten entfernen">
                <IconButton size="small" onClick={() => entfernen(i)}>
                  <Icon icon="tabler:trash" width={16} />
                </IconButton>
              </Tooltip>
            </Stack>

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  size="small"
                  fullWidth
                  label="Rolle"
                  value={b.rolle ?? ''}
                  onChange={(e) => setzen(i, 'rolle', e.target.value)}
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
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  size="small"
                  fullWidth
                  label="Vorname"
                  value={b.vorname ?? ''}
                  onChange={(e) => setzen(i, 'vorname', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  size="small"
                  fullWidth
                  label="Nachname"
                  value={b.nachname ?? ''}
                  onChange={(e) => setzen(i, 'nachname', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  size="small"
                  fullWidth
                  type="date"
                  label="Geburtsdatum"
                  InputLabelProps={{ shrink: true }}
                  value={String(b.geburtsdatum ?? '').slice(0, 10)}
                  onChange={(e) => setzen(i, 'geburtsdatum', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={3} md={2}>
                <TextField
                  size="small"
                  fullWidth
                  type="number"
                  label="Anteil %"
                  value={b.anteil ?? ''}
                  onChange={(e) => setzen(i, 'anteil', e.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={3} md={2}>
                <TextField
                  size="small"
                  fullWidth
                  type="number"
                  label="Netto mtl. (€)"
                  value={b.netto ?? ''}
                  onChange={(e) => setzen(i, 'netto', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={!!b.wb}
                        onChange={(e) => setzen(i, 'wb', e.target.checked)}
                      />
                    }
                    label={
                      <Typography fontSize={13.5}>
                        Wirtschaftlich Berechtigte/r (&gt; 25 %)
                      </Typography>
                    }
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={!!b.buergschaft}
                        onChange={(e) => setzen(i, 'buergschaft', e.target.checked)}
                      />
                    }
                    label={<Typography fontSize={13.5}>Bürgschaft</Typography>}
                  />
                </Stack>
              </Grid>
              {atUebernahmeMoeglich ? (
                <Grid item xs={12} md={4}>
                  <Button
                    size="small"
                    variant="outlined"
                    fullWidth
                    sx={{ textTransform: 'none' }}
                    startIcon={<Icon icon="tabler:user-plus" />}
                    onClick={() => saErweitern(i)}
                  >
                    {b.atSlot ? `Zur Selbstauskunft AT${b.atSlot}` : 'Selbstauskunft erweitern'}
                  </Button>
                </Grid>
              ) : null}
            </Grid>
          </Box>
        ))
      )}

      {atUebernahmeMoeglich ? (
        <>
          <Button
            size="small"
            variant="contained"
            sx={{ mt: 1, background: 'var(--ef-ton-text-gruen)', textTransform: 'none' }}
            startIcon={<Icon icon="tabler:arrow-big-up-line" />}
            onClick={alleAlsAt}
          >
            Als Antragsteller AT1–AT4 übernehmen (nach Beteiligungsanteil)
          </Button>
          <Typography fontSize={12} color="text.secondary" mt={0.5}>
            {BETEILIGTE_HAUSHALT_HINWEIS}
          </Typography>
        </>
      ) : (
        <Typography fontSize={12} color="text.secondary" mt={1}>
          {AT_UEBERNAHME_HINWEIS}
        </Typography>
      )}

      <Dialog
        open={haushaltFrage != null}
        onClose={() => setHaushaltFrage(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography fontSize={14} fontWeight={800}>
            Haushaltsführung von{' '}
            {`${liste[haushaltFrage]?.vorname ?? ''} ${liste[haushaltFrage]?.nachname ?? ''}`.trim() ||
              'Beteiligte/r'}
          </Typography>
          <Typography fontSize={12.5} color="text.secondary">
            EP2-Regel: genau 2 Antragsteller bilden einen Haushalt
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack gap={1} mt={1}>
            <Button
              variant="outlined"
              sx={{ textTransform: 'none', textAlign: 'left', display: 'block', p: 1.5 }}
              onClick={() => haushaltWahl('at1')}
            >
              <Typography fontSize={14} fontWeight={700}>
                Lebt mit AT1 in einem Haushalt
              </Typography>
              <Typography fontSize={12.5} color="text.secondary">
                Gemeinsame Haushaltsführung → wird AT2 im Haushalt von AT1
              </Typography>
            </Button>
            <Button
              variant="outlined"
              sx={{ textTransform: 'none', textAlign: 'left', display: 'block', p: 1.5 }}
              onClick={() => haushaltWahl('eigen')}
            >
              <Typography fontSize={14} fontWeight={700}>
                Eigener Haushalt
              </Typography>
              <Typography fontSize={12.5} color="text.secondary">
                Getrennte Lebenshaltung → wird AT3/AT4 mit separatem Haushalt
              </Typography>
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
