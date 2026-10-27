// ─────────────────────────────────────────────────────────────────────────────
// „👥 Weitere Beteiligte der Firma" — Nativ-Port von renderFirmaBeteiligte,
// firmaBeteiligterAdd/Remove/Set, firmaBeteiligterSAErweitern,
// firmaBeteiligterHaushaltAbfrage/-Wahl, firmaBeteiligterZuAT und
// firmaBeteiligteAlsAT (easybaufi-workflow.html Z. 11432–11660).
//
// Fachlich tragend:
//  • EP2-Haushaltsregel — genau 2 Antragsteller bilden EINEN Haushalt:
//    AT2 ist der gemeinsamen Haushaltsführung mit AT1 vorbehalten, alle
//    übrigen Beteiligten laufen als AT3/AT4 mit je eigenem Haushalt.
//  • Beteiligte/r 1 ist die Hauptperson (= AT1 dieser Firmen-Spalte); ihre
//    Stammdaten werden live in die Antragsteller-Felder gespiegelt.
//  • Löschen eines Beteiligten löscht NIEMALS den verknüpften Antragsteller
//    (keine Kaskade) — es wird nur gewarnt.
//  • Die regulatorischen Flags „Wirtschaftlich Berechtigte/r (> 25 %)" (GwG)
//    und „Persönliche Bürgschaft vorgesehen" hängen am Beteiligten.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { BLAU, Badge } from './bausteine';
import {
  FIRMA_BEZIEHUNG_OPTS,
  bereinigeSlots,
  beteiligteVon,
  beteiligterName,
  neuerBeteiligter,
  planeBeteiligteAlsAT,
  planeSAErweitern,
  setzeBeteiligte,
  PFAD_BETEILIGTE
} from './beteiligtenModell';
import { atSlotBasis, atSlotBelegt, stelleAtSlotBereit } from './haushaltsModell';
import {
  AT_ENTFERNT_HINWEIS,
  BETEILIGTE_ERLAEUTERUNG,
  EP2_HAUSHALT1_VOLL,
  EP2_HAUSHALTSREGEL,
  HAUPTPERSON_HINWEIS,
  HAUSHALT_VOLL_WARNUNG,
  HAUSHALT_WAHL_AT1_TEXT,
  HAUSHALT_WAHL_AT1_TITEL,
  HAUSHALT_WAHL_EIGEN_TEXT,
  HAUSHALT_WAHL_EIGEN_TITEL,
  KEINE_BETEILIGTEN,
  KEIN_AT_PLATZ,
  NAME_FEHLT,
  OHNE_HAUSHALTSANGABE,
  ZU_VIELE_BETEILIGTE,
  anteileUeber100,
  beteiligterEntferntHinweis,
  ohnePlatzWarnung
} from './texte';

const HAUSHALT_OPTS = [
  { wert: '', label: '— bitte wählen —' },
  { wert: 'at1', label: 'Lebt mit AT1 in einem Haushalt (gemeinsame Haushaltsführung) → AT2' },
  { wert: 'eigen', label: 'Eigener Haushalt (getrennte Lebenshaltung) → AT3/AT4' }
];

/** Sprung zur AT-Spalte + kurze Hervorhebung (Original: 1,6 s box-shadow). */
function springeZuSpalte(basis) {
  if (typeof document === 'undefined' || !basis) return false;
  const el = document.getElementById(`at-spalte-${basis}`);
  if (!el) return false;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.style.transition = 'box-shadow .3s';
  el.style.boxShadow = '0 0 0 3px rgba(1,119,179,.65)';
  window.setTimeout(() => {
    el.style.boxShadow = '';
  }, 1600);

  return true;
}

export default function BeteiligtenBlock({ daten, aendere, spalte, melde }) {
  const [frage, setFrage] = React.useState(null); // { index }
  const personenRoh = beteiligteVon(daten, spalte);
  const personen = bereinigeSlots(daten, personenRoh);

  const schreibe = (liste) => aendere(PFAD_BETEILIGTE, setzeBeteiligte(daten, spalte, liste));

  /** firmaBeteiligterSyncHauptperson (Original Z. 11452). */
  const spiegleHauptperson = (key, val) => {
    if (key === 'vorname') aendere(`${spalte}.personData.person.firstName`, val);
    else if (key === 'nachname') aendere(`${spalte}.personData.person.lastName`, val);
    else if (key === 'geburtsdatum') aendere(`${spalte}.personData.dob`, val);
  };

  /** firmaBeteiligterSet (Original Z. 11462). */
  const setze = (index, key, val) => {
    const liste = personen.map((b, i) => (i === index ? { ...b, [key]: val } : b));
    schreibe(liste);
    if (index === 0 && !personen[0]?.atSlot) spiegleHauptperson(key, val);
  };

  /** firmaBeteiligterAdd (Original Z. 11438). */
  const hinzufuegen = () => {
    // Erste Person = Hauptperson: bereits erfasste Spaltendaten übernehmen,
    // damit Karte und Antragsteller-Felder synchron starten.
    const vorbelegung = personen.length
      ? {}
      : {
          vorname: leseSpalte(daten, spalte, 'firstName'),
          nachname: leseSpalte(daten, spalte, 'lastName'),
          geburtsdatum: String(leseSpalte(daten, spalte, 'dob') ?? '').slice(0, 10),
          rolle: leseBeziehung(daten, spalte)
        };
    schreibe([...personen, neuerBeteiligter(vorbelegung)]);
  };

  /** firmaBeteiligterRemove (Original Z. 11450) — bewusst KEINE Kaskade. */
  const entfernen = (index) => {
    const b = personen[index];
    schreibe(personen.filter((_e, i) => i !== index));
    if (b?.atSlot && atSlotBelegt(daten, b.atSlot))
      melde?.(beteiligterEntferntHinweis(b.atSlot), 'warn');
  };

  /** firmaBeteiligterZuAT (Original Z. 11543). */
  const zumAT = (index) => {
    const b = personen[index];
    if (!b?.atSlot) return;
    if (!atSlotBelegt(daten, b.atSlot)) {
      schreibe(personen.map((x, i) => (i === index ? { ...x, atSlot: null } : x)));
      melde?.(AT_ENTFERNT_HINWEIS, 'warn');

      return;
    }
    if (!springeZuSpalte(atSlotBasis(daten, b.atSlot)))
      melde?.(`Antragsteller AT${b.atSlot} ist in der Akte angelegt.`, 'ok');
  };

  /** firmaBeteiligterSAErweitern (Original Z. 11511) — Guard-Kaskade. */
  const saErweitern = (index) => {
    const plan = planeSAErweitern(daten, personen, index);
    if (plan.aktion === 'hinweis_hauptperson') return melde?.(HAUPTPERSON_HINWEIS);
    if (plan.aktion === 'springen') return zumAT(index);
    if (plan.aktion === 'name_fehlt') return melde?.(NAME_FEHLT, 'warn');
    if (plan.aktion === 'haushalt_fragen') return setFrage({ index });
    if (plan.aktion === 'kein_platz') return melde?.(KEIN_AT_PLATZ, 'warn');
    if (plan.aktion !== 'anlegen') return undefined;

    if (plan.umgestellt) melde?.(HAUSHALT_VOLL_WARNUNG, 'warn');
    const b = personen[index];
    const bereit = stelleAtSlotBereit(daten, plan.slot);
    if (bereit.households) aendere('households', bereit.households);
    const basis = bereit.basis;
    if (!basis) return melde?.(KEIN_AT_PLATZ, 'warn');

    // Stammdaten in die neue Selbstauskunft übernehmen (Original: setTimeout 180 ms;
    // in React genügt der reguläre Re-Render, die Pfade stehen fest).
    if (b.vorname) aendere(`${basis}.personData.person.firstName`, b.vorname);
    if (b.nachname) aendere(`${basis}.personData.person.lastName`, b.nachname);
    if (b.geburtsdatum) aendere(`${basis}.personData.dob`, b.geburtsdatum);
    if (b.netto) aendere(`${basis}.financialData.monthlyIncome`, Number(b.netto) || 0);

    schreibe(
      personen.map((x, i) =>
        i === index ? { ...x, atSlot: plan.slot, haushalt: plan.haushalt } : x
      )
    );
    melde?.(
      `✓ Komplette Selbstauskunft als Antragsteller AT${plan.slot} angelegt` +
        (plan.haushalt === 'at1'
          ? ' (Haushalt 1 · gemeinsame Haushaltsführung mit AT1)'
          : ' (eigener Haushalt — EP2: genau 2 ATs je Haushalt)'),
      'ok'
    );
    window.setTimeout(() => springeZuSpalte(basis), 250);

    return undefined;
  };

  /** Wie saErweitern, aber auf einer explizit übergebenen Liste (nach Modalwahl). */
  const saErweiternMit = (liste, index) => {
    const plan = planeSAErweitern(daten, liste, index);
    if (plan.aktion !== 'anlegen') {
      if (plan.aktion === 'kein_platz') melde?.(KEIN_AT_PLATZ, 'warn');

      return;
    }
    if (plan.umgestellt) melde?.(HAUSHALT_VOLL_WARNUNG, 'warn');
    const b = liste[index];
    const bereit = stelleAtSlotBereit(daten, plan.slot);
    if (bereit.households) aendere('households', bereit.households);
    const basis = bereit.basis;
    if (!basis) return;
    if (b.vorname) aendere(`${basis}.personData.person.firstName`, b.vorname);
    if (b.nachname) aendere(`${basis}.personData.person.lastName`, b.nachname);
    if (b.geburtsdatum) aendere(`${basis}.personData.dob`, b.geburtsdatum);
    if (b.netto) aendere(`${basis}.financialData.monthlyIncome`, Number(b.netto) || 0);
    aendere(
      PFAD_BETEILIGTE,
      setzeBeteiligte(
        daten,
        spalte,
        liste.map((x, i) =>
          i === index ? { ...x, atSlot: plan.slot, haushalt: plan.haushalt } : x
        )
      )
    );
    melde?.(`✓ Komplette Selbstauskunft als Antragsteller AT${plan.slot} angelegt`, 'ok');
    window.setTimeout(() => springeZuSpalte(basis), 250);
  };

  /**
   * firmaBeteiligterHaushaltWahl (Original Z. 11505): Modal schließen, Wahl
   * schreiben, Übernahme mit der frisch gesetzten Wahl fortsetzen — die
   * Abfrage ist nur eine Unterbrechung des Übernahme-Flusses.
   */
  const haushaltWahl = (index, wahl) => {
    setFrage(null);
    const liste = personen.map((b, i) => (i === index ? { ...b, haushalt: wahl } : b));
    schreibe(liste);
    saErweiternMit(liste, index);
  };

  /** firmaBeteiligteAlsAT (Original Z. 11558) — Massenübernahme nach Anteil. */
  const alsAntragsteller = () => {
    if (!personen.length) return melde?.(KEINE_BETEILIGTEN, 'warn');
    const plan = planeBeteiligteAlsAT(daten, personen);
    if (!plan.ok) return undefined;

    plan.warnungen.forEach((w) => {
      if (w === 'ZU_VIELE') melde?.(ZU_VIELE_BETEILIGTE, 'warn');
      else if (w === 'HAUSHALT1_VOLL') melde?.(EP2_HAUSHALT1_VOLL, 'warn');
      else if (w === 'OHNE_ANGABE') melde?.(OHNE_HAUSHALTSANGABE, 'warn');
      else if (w?.typ === 'SUMME') melde?.(anteileUeber100(w.summe), 'warn');
      else if (w?.typ === 'OHNE_PLATZ') melde?.(ohnePlatzWarnung(w.namen), 'warn');
    });

    // Rang 1 = Hauptperson dieser Firmen-Spalte
    const h = plan.hauptperson;
    if (h.vorname) aendere(`${spalte}.personData.person.firstName`, h.vorname);
    if (h.nachname) aendere(`${spalte}.personData.person.lastName`, h.nachname);
    if (h.geburtsdatum) aendere(`${spalte}.personData.dob`, h.geburtsdatum);
    if (h.netto) aendere(`${spalte}.financialData.monthlyIncome`, Number(h.netto) || 0);

    // Ab Rang 2: Trägerhaushalte anlegen und Stammdaten setzen.
    let arbeitsDaten = daten;
    const neueListe = [h];
    plan.zuordnung.forEach((z) => {
      if (!z.slot) {
        neueListe.push(z.beteiligter);

        return;
      }
      const bereit = stelleAtSlotBereit(arbeitsDaten, z.slot);
      if (bereit.households) {
        aendere('households', bereit.households);
        arbeitsDaten = { ...arbeitsDaten, households: bereit.households };
      }
      const basis = bereit.basis;
      if (!basis) {
        neueListe.push({ ...z.beteiligter, atSlot: null });

        return;
      }
      const b = z.beteiligter;
      if (b.vorname) aendere(`${basis}.personData.person.firstName`, b.vorname);
      if (b.nachname) aendere(`${basis}.personData.person.lastName`, b.nachname);
      if (b.geburtsdatum) aendere(`${basis}.personData.dob`, b.geburtsdatum);
      if (b.netto) aendere(`${basis}.financialData.monthlyIncome`, Number(b.netto) || 0);
      neueListe.push(b);
    });
    schreibe(neueListe);

    const eigene = plan.zuordnung.filter((z) => z.slot >= 3).map((z) => `AT${z.slot}`);
    melde?.(
      `✓ ${plan.zuordnung.filter((z) => z.slot).length + 1} Beteiligte als Antragsteller übernommen — Haushalt 1: AT1` +
        (plan.at2Vergeben ? ' + AT2' : '') +
        (eigene.length ? ` · eigene Haushalte: ${eigene.join(', ')}` : ''),
      'ok'
    );

    return undefined;
  };

  const klein = { size: 'small', fullWidth: true };

  return (
    <Box mt={2}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1}>
        <Typography fontSize={14} fontWeight={800} color={BLAU}>
          👥 Weitere Beteiligte der Firma
        </Typography>
        <Button
          size="small"
          sx={{ textTransform: 'none' }}
          startIcon={<Icon icon="tabler:plus" />}
          onClick={hinzufuegen}
        >
          Beteiligten hinzufügen
        </Button>
      </Stack>

      {personen.length === 0 ? (
        <Typography fontSize={12.5} color="var(--ef-text-sehr-leise)" pb={0.5}>
          Noch keine weiteren Beteiligten erfasst.
        </Typography>
      ) : null}

      {personen.map((b, i) => {
        const hauptperson = i === 0 && !b.atSlot;

        return (
          <Box
            key={`bet-${i}`}
            bgcolor="var(--ef-karte)"
            border="1px solid #bfdbfe"
            borderRadius="6px"
            p="10px 12px"
            mb={1}
          >
            <Stack direction="row" alignItems="center" mb={1}>
              <Typography fontSize={12.5} fontWeight={700} color="text.secondary">
                Beteiligte/r {i + 1}
              </Typography>
              <Button
                size="small"
                color="inherit"
                sx={{ ml: 'auto', textTransform: 'none', fontSize: 12.5, color: 'text.secondary' }}
                onClick={() => entfernen(i)}
              >
                ✕ entfernen
              </Button>
            </Stack>

            <Grid container spacing={1.5}>
              <Grid item xs={12}>
                <TextField
                  select
                  label="Rolle / Beziehung zur Firma"
                  value={b.rolle ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'rolle', e.target.value)}
                >
                  <MenuItem value="">
                    <em>— Rolle wählen —</em>
                  </MenuItem>
                  {FIRMA_BEZIEHUNG_OPTS.map((o) => (
                    <MenuItem key={o} value={o}>
                      {o}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Vorname"
                  value={b.vorname ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'vorname', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nachname"
                  value={b.nachname ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'nachname', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Geburtsdatum"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={String(b.geburtsdatum ?? '').slice(0, 10)}
                  {...klein}
                  onChange={(e) => setze(i, 'geburtsdatum', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Anteil %"
                  type="number"
                  value={b.anteil ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'anteil', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Netto / Monat"
                  type="number"
                  value={b.netto ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'netto', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Vermögen"
                  type="number"
                  value={b.vermoegen ?? ''}
                  {...klein}
                  onChange={(e) => setze(i, 'vermoegen', e.target.value)}
                />
              </Grid>
              {hauptperson ? null : (
                <Grid item xs={12}>
                  <TextField
                    select
                    label="Haushaltsführung (EP2: max. 2 Antragsteller je Haushalt)"
                    value={b.haushalt ?? ''}
                    {...klein}
                    onChange={(e) => setze(i, 'haushalt', e.target.value)}
                  >
                    {HAUSHALT_OPTS.map((o) => (
                      <MenuItem key={o.wert} value={o.wert}>
                        {o.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              )}
            </Grid>

            <Stack direction="row" flexWrap="wrap" gap={2} mt={0.5}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={!!b.wb}
                    onChange={(e) => setze(i, 'wb', e.target.checked)}
                  />
                }
                label={
                  <Typography fontSize={12.5}>Wirtschaftlich Berechtigte/r (&gt; 25 %)</Typography>
                }
              />
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={!!b.buergschaft}
                    onChange={(e) => setze(i, 'buergschaft', e.target.checked)}
                  />
                }
                label={<Typography fontSize={12.5}>Persönliche Bürgschaft vorgesehen</Typography>}
              />
            </Stack>

            {hauptperson ? (
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mt={1}>
                <Badge text="★ AT1 · Hauptperson dieser Firmen-Spalte" />
                <Typography fontSize={12} color="text.secondary">
                  Name, Geburtsdatum &amp; Rolle werden automatisch in die Antragsteller-Felder
                  übernommen
                </Typography>
              </Stack>
            ) : b.atSlot ? (
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mt={1}>
                <Badge
                  text={`✓ Selbstauskunft als AT${b.atSlot} angelegt`}
                  bg="#e1f5ee"
                  farbe="var(--ef-ton-text-gruen)"
                />
                <Button
                  size="small"
                  variant="contained"
                  sx={{ textTransform: 'none' }}
                  onClick={() => zumAT(i)}
                >
                  ↓ Zu AT{b.atSlot} springen
                </Button>
              </Stack>
            ) : (
              <Button
                size="small"
                variant="outlined"
                sx={{ mt: 1, textTransform: 'none', color: 'var(--ef-ton-text-gruen)', borderColor: 'var(--ef-ton-text-gruen)' }}
                onClick={() => saErweitern(i)}
              >
                ▸ Selbstauskunft erweitern — komplette Selbstauskunft als eigener Antragsteller
              </Button>
            )}
          </Box>
        );
      })}

      {personen.length ? (
        <Button
          size="small"
          variant="outlined"
          sx={{ mt: 1, textTransform: 'none' }}
          startIcon={<Icon icon="tabler:arrow-big-up-line" />}
          onClick={alsAntragsteller}
        >
          Als Antragsteller AT1–AT4 übernehmen (nach Beteiligungsanteil)
        </Button>
      ) : null}
      <Typography fontSize={12.5} color="text.secondary" mt={1}>
        {BETEILIGTE_ERLAEUTERUNG}
      </Typography>

      {/* firmaBeteiligterHaushaltAbfrage (Original Z. 11487) */}
      <Dialog open={!!frage} onClose={() => setFrage(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography fontSize={14} fontWeight={800}>
            Haushaltsführung von {frage ? beteiligterName(personen[frage.index], frage.index) : ''}
          </Typography>
          <Typography fontSize={12.5} color="text.secondary">
            {EP2_HAUSHALTSREGEL}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 2 }}>
          <Button
            variant="outlined"
            sx={{ textTransform: 'none', textAlign: 'left', display: 'block', p: 1.5 }}
            onClick={() => haushaltWahl(frage.index, 'at1')}
          >
            <Typography fontSize={14} fontWeight={700}>
              {HAUSHALT_WAHL_AT1_TITEL}
            </Typography>
            <Typography fontSize={12.5} color="text.secondary">
              {HAUSHALT_WAHL_AT1_TEXT}
            </Typography>
          </Button>
          <Button
            variant="outlined"
            sx={{ textTransform: 'none', textAlign: 'left', display: 'block', p: 1.5 }}
            onClick={() => haushaltWahl(frage.index, 'eigen')}
          >
            <Typography fontSize={14} fontWeight={700}>
              {HAUSHALT_WAHL_EIGEN_TITEL}
            </Typography>
            <Typography fontSize={12.5} color="text.secondary">
              {HAUSHALT_WAHL_EIGEN_TEXT}
            </Typography>
          </Button>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

// ── kleine Lesehelfer (vermeiden einen Import-Zyklus zum Feldkatalog) ───────
function leseSpalte(daten, spalte, feld) {
  const pfad = feld === 'dob' ? `${spalte}.personData.dob` : `${spalte}.personData.person.${feld}`;

  return pfad.split('.').reduce((a, t) => (a == null ? undefined : a[t]), daten) ?? '';
}

function leseBeziehung(daten, spalte) {
  const liste = daten?.proAnalyse?.firmaAngaben;

  return (Array.isArray(liste) ? liste : []).find((e) => e?.spalte === spalte)?.beziehung ?? '';
}
