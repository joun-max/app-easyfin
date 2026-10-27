// ─────────────────────────────────────────────────────────────────────────────
// EasyWohnbauförderung — 5-Schritt-Wizard, nativ (MUI).
//
// Nativer Nachbau von C:/dev/easyhypo-cowork/public/easywohnbaufoerderung.html
// (Standalone-React-18-Seite mit Babel-Standalone, im Original nur als iframe
// aus easybaufi-workflow.html geöffnet). Hier ohne iframe, ohne postMessage
// und ohne Query-Parameter: die Eingabemaske wird aus applicantData
// vorbefüllt (vorbefuellung.js), das Ergebnis landet über `aendere` unter
// proAnalyse.foerderpruefung.
//
// Schritte:  1 📋 Eingabemaske · 2 🏛 Tarifmaske · 3 ✅ Bedingungen
//            4 💼 Angebot      · 5 📝 Antrag
//
// Rechenkern:      foerderPruefung.js  (Formeln 1:1 aus der Vorlage)
// Programmdaten:   foerderprogramme.json (maschinell extrahiert, 19 Programme)
// Rechtsnahe Texte: foerderTexte.js — jur. Freigabe OFFEN
//
// ⚠ KEIN BEHÖRDENVERSAND: Schritt 5 dokumentiert den Antrag in der Akte. Es
// geht nichts an eine Bewilligungsbehörde; die Einreichung bleibt manuell
// über die verlinkten Formulare der Landesförderbank.
//
// Props: { daten, aendere }
// ─────────────────────────────────────────────────────────────────────────────
import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  Link,
  MenuItem,
  Paper,
  Stack,
  Step,
  StepButton,
  Stepper,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../../feldWerkzeuge';
import { FARBEN } from '../rechtstexte';
import {
  BUNDESLAENDER,
  PROGRAMME,
  REGIONEN,
  ableitungen,
  bedingungen,
  gewaehlteProgramme,
  kosten,
  plzZuBundesland,
  pruefeProgramm,
  unterlagenListe
} from './foerderPruefung';
import {
  CHECK_ERGEBNIS,
  DISCLAIMER_FOERDERUNG,
  EINWILLIGUNGEN,
  ERWERB,
  HINWEIS_KEIN_VERSAND,
  HINWEIS_KI_RECHERCHE,
  HINWEIS_UNGEBORENES,
  INTER_BL,
  PROZESS,
  START
} from './foerderTexte';
import { FOERDER_PFAD, eingabeAusAkte } from './vorbefuellung';

const BLAU = FARBEN.blau; // #0177b3 — Hausfarbe
const SCHRITTE = [
  { l: 'Eingabemaske', i: '📋' },
  { l: 'Tarifmaske', i: '🏛' },
  { l: 'Bedingungen', i: '✅' },
  { l: 'Angebot', i: '💼' },
  { l: 'Antrag', i: '📝' }
];
const ANTRAG_SCHRITTE = ['Persönl.', 'Bank', 'Unterlagen', 'Signatur', 'Fertig'];
const OBJEKTARTEN = ['Eigentumswohnung', 'Einfamilienhaus', 'Doppelhaushälfte', 'Reihenhaus'];
const KINDER_OPTIONEN = ['0', '1', '2', '3', '4', '5+'];
const BONITAETEN = [
  { w: 'sehr gut', l: 'Sehr gut' },
  { w: 'gut', l: 'Gut' },
  { w: 'ausreichend', l: 'Ausreichend' },
  { w: 'eingeschraenkt', l: 'Eingeschränkt' }
];

const eur = (n) => `${Math.round(Number(n) || 0).toLocaleString('de-DE')} €`;
const AMPEL = {
  ok: { i: '✓', f: FARBEN.gruenD, bg: FARBEN.gruenBg, b: FARBEN.gruenBrd },
  warn: { i: '!', f: FARBEN.gelb, bg: FARBEN.gelbBg, b: FARBEN.gelbBrd },
  info: { i: 'i', f: FARBEN.tealD, bg: FARBEN.tealL, b: FARBEN.tealBrd },
  fail: { i: '✕', f: FARBEN.rot, bg: FARBEN.rotBg, b: FARBEN.rotBrd }
};

/** Kleine beschriftete Karte — Ersatz für .card des Originals. */
function Karte({ titel, children, sx }) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 2, mb: 1.5, borderColor: FARBEN.border, borderRadius: 1, ...sx }}
    >
      {titel && (
        <Typography fontSize={14} fontWeight={700} mb={1.25}>
          {titel}
        </Typography>
      )}
      {children}
    </Paper>
  );
}

/** Statistikkachel der Angebots- und Tarifmaske. */
function Kachel({ label, wert, farbe = BLAU }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.25, borderColor: FARBEN.border, textAlign: 'center' }}>
      <Typography fontSize={16} fontWeight={800} color={farbe} lineHeight={1.2}>
        {wert}
      </Typography>
      <Typography fontSize={12} color={FARBEN.g600}>
        {label}
      </Typography>
    </Paper>
  );
}

/** Feld der linken Eingabemaske inkl. ⇄-Badge für aus der Akte übernommene Werte. */
function Feld({ label, wert, onChange, sync, select, kinder, ...rest }) {
  return (
    <TextField
      size="small"
      fullWidth
      select={select}
      label={
        sync ? (
          <Stack direction="row" gap={0.5} alignItems="center" component="span">
            <span>{label}</span>
            <span style={{ color: BLAU, fontWeight: 700 }}>⇄</span>
          </Stack>
        ) : (
          label
        )
      }
      value={wert ?? ''}
      onChange={(e) => onChange(e.target.value)}
      InputLabelProps={rest.type === 'date' ? { shrink: true } : undefined}
      sx={{ mb: 1.25, ...(sync ? { '& .MuiOutlinedInput-root': { bgcolor: 'var(--ef-ton-gelb)' } } : {}) }}
      {...rest}
    >
      {kinder}
    </TextField>
  );
}

export default function FoerderungsPruefung({ daten, aendere }) {
  const gespeichert = liesPfad(daten, FOERDER_PFAD) ?? null;

  const start = useMemo(() => eingabeAusAkte(daten), [daten]);
  const [eingabe, setEingabe] = useState(start.eingabe);
  const [uebernommen] = useState(start.uebernommen);
  const [schritt, setSchritt] = useState(0);
  const [auswahl, setAuswahl] = useState(gespeichert?.programme?.map((p) => p.id) ?? []);
  const [blFilter, setBlFilter] = useState('Alle');
  const [syncLaeuft, setSyncLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);

  // Antragstrecke
  const [antragSchritt, setAntragSchritt] = useState(0);
  const [antrag, setAntrag] = useState({
    steuerId: '',
    iban: '',
    dsgvo: false,
    proto: false,
    vollm: false,
    unterschrift: '',
    unterlagen: false
  });
  const [eingereicht, setEingereicht] = useState(!!gespeichert?.antrag?.nummer);

  // Förderamt-Suche
  const [amt, setAmt] = useState(gespeichert?.foerderamt ?? null);
  const [amtLaedt, setAmtLaedt] = useState(false);
  const [amtFehler, setAmtFehler] = useState(null);

  const a = useMemo(() => ableitungen(eingabe), [eingabe]);
  const k = useMemo(() => kosten(eingabe, auswahl), [eingabe, auswahl]);
  const cond = useMemo(() => bedingungen(eingabe, auswahl), [eingabe, auswahl]);
  const gewaehlt = useMemo(() => gewaehlteProgramme(auswahl), [auswahl]);
  const unterlagen = useMemo(() => unterlagenListe(eingabe), [eingabe]);

  const hatDaten = !!(eingabe.plz || eingabe.darlehensbetrag || eingabe.bundesland);
  const toast = (m) => {
    setMeldung(m);
    setTimeout(() => setMeldung(null), 4000);
  };

  const setzeFeld = (schluessel, wert) => {
    setEingabe((p) => {
      const n = { ...p, [schluessel]: wert };
      // PLZ → Bundesland automatisch (Belegenheitsprinzip, plzToBL des Originals)
      if (schluessel === 'plz' && String(wert).length === 5) {
        const bl = plzZuBundesland(wert);
        if (bl) n.bundesland = bl;
      }

      return n;
    });
  };

  const amtSuchen = useCallback(async () => {
    const plz = String(eingabe.plz ?? '').replace(/\D/g, '');
    if (plz.length !== 5) {
      toast('PLZ mit 5 Ziffern eingeben.');

      return;
    }
    setAmtLaedt(true);
    setAmtFehler(null);
    try {
      const antwort = await fetch('/api/pro/pruefungen/foerderamt', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plz, bundesland: eingabe.bundesland || '' })
      });
      const d = await antwort.json().catch(() => null);
      if (!antwort.ok) throw new Error(d?.error || `HTTP ${antwort.status}`);
      if (!d?.ergebnis) {
        setAmt(null);
        setAmtFehler(d?.grund || 'Keine Daten gefunden — bitte Wohnungsamt des Kreises fragen.');
      } else {
        setAmt(d.ergebnis);
      }
    } catch (e) {
      setAmtFehler(e?.message || 'Förderamt-Suche fehlgeschlagen.');
    } finally {
      setAmtLaedt(false);
    }
  }, [eingabe.plz, eingabe.bundesland]);

  /** Ergebnis in die Akte schreiben — proAnalyse.foerderpruefung. */
  const inAkteUebernehmen = (zusatz = {}) => {
    if (!auswahl.length) {
      toast('Bitte zuerst ein Förderprogramm wählen.');

      return false;
    }
    aendere(FOERDER_PFAD, {
      eingabe,
      bundesland: a.bundesland,
      erwerb: a.istErsterwerb ? 'erst' : 'zweit',
      gesamtFoerderung: k.gesamtFoerderung,
      anzahl: k.anzahl,
      durchschnittsZins: Math.round(k.durchschnittsZins * 100) / 100,
      rateFoerderung: Math.round(k.rateFoerderung),
      belastungsquote: Math.round(k.belastungsquote * 10) / 10,
      zwischenfinanzierungNoetig: !!a.zf.braucht,
      programme: gewaehlt.map((p) => ({
        id: p.id,
        name: p.name,
        full: p.full,
        bl: p.bl,
        inst: p.inst,
        betrag: pruefeProgramm(p, eingabe).maxBetrag,
        zins: p.zins
      })),
      bedingungen: cond.liste,
      allesOk: cond.allesOk,
      foerderamt: amt,
      hinweisPflicht: DISCLAIMER_FOERDERUNG,
      stand: new Date().toISOString(),
      ...zusatz
    });
    setSyncLaeuft(true);
    setTimeout(() => {
      setSyncLaeuft(false);
      toast('In die Akte übernommen — proAnalyse.foerderpruefung.');
    }, 900);

    return true;
  };

  const antragEinreichen = () => {
    if (!(antrag.dsgvo && antrag.proto && antrag.vollm && antrag.unterschrift.trim())) {
      toast('Alle Einwilligungen bestätigen und unterschreiben.');

      return;
    }
    const nummer = `SWF-${String(Date.now()).slice(-8)}`;
    if (
      inAkteUebernehmen({
        antrag: {
          nummer,
          steuerId: antrag.steuerId,
          iban: antrag.iban,
          unterschrift: antrag.unterschrift,
          einwilligungen: { dsgvo: true, beratungsprotokoll: true, vollmacht: true },
          unterlagenBestaetigt: antrag.unterlagen,
          erstelltAm: new Date().toISOString(),
          hinweis: HINWEIS_KEIN_VERSAND
        }
      })
    ) {
      setEingereicht(true);
      setAntragSchritt(4);
    }
  };

  const sichtbareProgramme =
    blFilter === 'Alle' ? PROGRAMME : PROGRAMME.filter((p) => p.bl === blFilter);

  // ══ Linke Eingabemaske ═══════════════════════════════════════════════════
  const istSync = (feld) => uebernommen.includes(feld);

  const seitenleiste = (
    <Paper
      variant="outlined"
      sx={{ p: 1.75, borderColor: FARBEN.border, position: 'sticky', top: 8 }}
    >
      <Stack direction="row" alignItems="center" gap={0.75} mb={1.5}>
        <Chip
          size="small"
          label="EasyFin"
          sx={{ fontSize: 12, height: 24, bgcolor: BLAU, color: 'var(--ef-karte)', fontWeight: 700 }}
        />
        <Typography fontSize={14} fontWeight={700}>
          Eingabemaske
        </Typography>
      </Stack>

      <Typography fontSize={12} fontWeight={700} color={FARBEN.g500} mb={0.75}>
        OBJEKT
      </Typography>
      <Feld
        label="Darlehensbetrag (€)"
        wert={eingabe.darlehensbetrag}
        sync={istSync('darlehensbetrag')}
        onChange={(v) => setzeFeld('darlehensbetrag', v)}
        placeholder="z. B. 350000"
      />
      <Feld
        label="Kaufpreis (€)"
        wert={eingabe.kaufpreis}
        sync={istSync('kaufpreis')}
        onChange={(v) => setzeFeld('kaufpreis', v)}
        placeholder="z. B. 420000"
      />
      <Feld
        label="Eigenkapital (€)"
        wert={eingabe.eigenkapital}
        sync={istSync('eigenkapital')}
        onChange={(v) => setzeFeld('eigenkapital', v)}
        placeholder="z. B. 50000"
      />
      <Feld
        label="PLZ → BL-Erkennung"
        wert={eingabe.plz}
        sync={istSync('plz')}
        onChange={(v) => setzeFeld('plz', String(v).replace(/\D/g, '').slice(0, 5))}
        placeholder="z. B. 80333…"
        inputProps={{ maxLength: 5 }}
      />
      {String(eingabe.plz).length === 5 && a.bundesland && (
        <Typography fontSize={12.5} color={FARBEN.gruenD} mt={-0.75} mb={1}>
          ✓ {a.bundesland} erkannt
        </Typography>
      )}
      <Feld
        select
        label="Bundesland"
        wert={eingabe.bundesland}
        sync={istSync('bundesland')}
        onChange={(v) => setzeFeld('bundesland', v)}
        kinder={[
          <MenuItem key="" value="">
            — Bitte wählen —
          </MenuItem>,
          ...BUNDESLAENDER.map((b) => (
            <MenuItem key={b} value={b}>
              {b}
            </MenuItem>
          ))
        ]}
      />
      <Feld
        select
        label="Objektart"
        wert={eingabe.objektart}
        sync={istSync('objektart')}
        onChange={(v) => setzeFeld('objektart', v)}
        kinder={OBJEKTARTEN.map((o) => (
          <MenuItem key={o} value={o}>
            {o}
          </MenuItem>
        ))}
      />
      <Feld
        select
        label="Nutzungsart"
        wert={eingabe.nutzungsart}
        onChange={(v) => setzeFeld('nutzungsart', v)}
        kinder={['Eigennutzung', 'Vermietung'].map((o) => (
          <MenuItem key={o} value={o}>
            {o}
          </MenuItem>
        ))}
      />

      <Divider sx={{ my: 1.25 }} />
      <Typography fontSize={12} fontWeight={700} color={FARBEN.g500} mb={0.75}>
        ANTRAGSTELLER
      </Typography>
      <Feld
        label="Name AS1"
        wert={eingabe.as1Name}
        sync={istSync('as1Name')}
        onChange={(v) => setzeFeld('as1Name', v)}
        placeholder="Vorname Nachname"
      />
      <Feld
        type="date"
        label="Geb. AS1"
        wert={eingabe.as1Geb}
        sync={istSync('as1Geb')}
        onChange={(v) => setzeFeld('as1Geb', v)}
      />
      <Feld
        label="Netto AS1 €/Mo"
        wert={eingabe.as1Netto}
        sync={istSync('as1Netto')}
        onChange={(v) => setzeFeld('as1Netto', v)}
        placeholder="z. B. 2800"
      />
      <Feld
        label="Name AS2"
        wert={eingabe.as2Name}
        sync={istSync('as2Name')}
        onChange={(v) => setzeFeld('as2Name', v)}
        placeholder="optional"
      />
      <Feld
        type="date"
        label="Geb. AS2"
        wert={eingabe.as2Geb}
        sync={istSync('as2Geb')}
        onChange={(v) => setzeFeld('as2Geb', v)}
      />
      <Feld
        label="Netto AS2 €/Mo"
        wert={eingabe.as2Netto}
        sync={istSync('as2Netto')}
        onChange={(v) => setzeFeld('as2Netto', v)}
        placeholder="optional"
      />
      <Feld
        select
        label="Kinder"
        wert={eingabe.kinder}
        sync={istSync('kinder')}
        onChange={(v) => setzeFeld('kinder', v)}
        kinder={KINDER_OPTIONEN.map((o) => (
          <MenuItem key={o} value={o}>
            {o}
          </MenuItem>
        ))}
      />

      <Divider sx={{ my: 1.25 }} />
      <Typography fontSize={12} fontWeight={700} color={FARBEN.g500} mb={0.75}>
        FINANZIERUNG
      </Typography>
      <Feld
        label="Marktzins %"
        wert={eingabe.zinssatz}
        onChange={(v) => setzeFeld('zinssatz', v)}
        placeholder="z. B. 3.45"
      />
      <Feld
        label="Laufzeit Jahre"
        wert={eingabe.laufzeit}
        onChange={(v) => setzeFeld('laufzeit', v)}
        placeholder="z. B. 25"
      />
      <Feld
        label="⭐ Tilgung Hauptdarlehen %"
        wert={eingabe.tilgungHaupt}
        onChange={(v) => setzeFeld('tilgungHaupt', v)}
        placeholder="z. B. 2.0"
        sx={{ mb: 1.25, '& .MuiOutlinedInput-root': { bgcolor: 'var(--ef-ton-orange)' } }}
      />
      {a.nettoMonat > 0 && (
        <Chip
          size="small"
          label={`Belastung ${k.belastungsquote.toFixed(1)} %`}
          sx={{
            fontSize: 12.5,
            fontWeight: 700,
            width: '100%',
            bgcolor:
              k.belastungsquote <= 35
                ? FARBEN.gruenBg
                : k.belastungsquote <= 40
                  ? FARBEN.gelbBg
                  : FARBEN.rotBg,
            color:
              k.belastungsquote <= 35
                ? FARBEN.gruenD
                : k.belastungsquote <= 40
                  ? FARBEN.gelb
                  : FARBEN.rot
          }}
        />
      )}
    </Paper>
  );

  // ══ Schritt 1 — Eingabemaske ═════════════════════════════════════════════
  const inhaltEingabe = (
    <>
      <Typography fontSize={14} fontWeight={700}>
        Einheitliche Eingabemaske
      </Typography>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        Bundeslandneutral · Alle förderrelevanten Parameter
      </Typography>

      {!hatDaten && (
        <Karte>
          <Box textAlign="center" py={1}>
            <Typography fontSize={30}>🏛</Typography>
            <Typography fontSize={15} fontWeight={800}>
              {START.titel}
            </Typography>
            <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
              {START.untertitel}
            </Typography>
          </Box>
          <Grid container spacing={1}>
            {START.kacheln.map((kachel) => (
              <Grid item xs={12} sm={6} md={4} key={kachel.t}>
                <Paper
                  variant="outlined"
                  sx={{ p: 1.25, borderColor: FARBEN.border, height: '100%' }}
                >
                  <Typography fontSize={17}>{kachel.i}</Typography>
                  <Typography fontSize={12.5}>{kachel.t}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Karte>
      )}

      <Karte titel="🏠 Ersterwerb vs. Zweiterwerb">
        <Alert severity="info" sx={{ fontSize: 12.5, mb: 1.25, py: 0.25 }}>
          {ERWERB.info}
        </Alert>
        <Grid container spacing={1}>
          {[
            { w: 'erst', ...ERWERB.erst },
            { w: 'zweit', ...ERWERB.zweit }
          ].map((o) => {
            const aktiv = eingabe.erwerb === o.w;

            return (
              <Grid item xs={12} sm={6} key={o.w}>
                <Paper
                  variant="outlined"
                  onClick={() => setzeFeld('erwerb', o.w)}
                  sx={{
                    p: 1.5,
                    cursor: 'pointer',
                    height: '100%',
                    borderColor: aktiv ? BLAU : FARBEN.border,
                    borderWidth: aktiv ? 2 : 1,
                    bgcolor: aktiv ? '#f0f9ff' : 'var(--ef-karte)'
                  }}
                >
                  <Typography fontSize={14} fontWeight={700}>
                    {o.icon} {o.label}
                  </Typography>
                  <Typography fontSize={12.5} color={FARBEN.g600}>
                    {o.desc}
                  </Typography>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
        {gewaehlt.length > 0 && (
          <Box mt={1.5}>
            <Typography fontSize={12.5} fontWeight={700} mb={0.5}>
              Auswirkung auf ausgewählte Programme
            </Typography>
            {gewaehlt.map((p) => {
              const pr = pruefeProgramm(p, eingabe);

              return (
                <Stack key={p.id} direction="row" justifyContent="space-between" fontSize={12.5}>
                  <Typography fontSize={12.5}>{p.full}</Typography>
                  <Typography
                    fontSize={12.5}
                    fontWeight={700}
                    color={pr.erwerbOk ? FARBEN.gruenD : FARBEN.rot}
                  >
                    {pr.erwerbOk ? eur(pr.maxBetrag) : '✕ Nicht förderfähig'}
                  </Typography>
                </Stack>
              );
            })}
          </Box>
        )}
      </Karte>

      {a.bundesland && (
        <Karte titel={`⚠️ Zwischenfinanzierung — ${a.bundesland}`}>
          <Alert
            severity={a.zf.braucht ? 'warning' : 'success'}
            sx={{ fontSize: 12.5, mb: 1, py: 0.25 }}
          >
            <strong>{a.zf.braucht ? 'ZF erforderlich!' : 'Keine ZF nötig'}</strong> — {a.zf.grund}
          </Alert>
          {a.zf.loesungen.map((l) => (
            <Stack key={l.label} direction="row" gap={1} mb={0.5}>
              <Typography fontSize={14}>{l.icon}</Typography>
              <Box>
                <Typography fontSize={12.5} fontWeight={700}>
                  {l.label}
                </Typography>
                <Typography fontSize={12.5} color={FARBEN.g600}>
                  {l.desc}
                </Typography>
              </Box>
            </Stack>
          ))}
        </Karte>
      )}

      <Karte titel="👨‍👩‍👧 Haushalt & Einkommen">
        <Grid container spacing={1.5}>
          <Grid item xs={12} md={4}>
            <TextField
              size="small"
              fullWidth
              label="Jahresbruttoeinkommen (€) *"
              placeholder="z. B. 52000"
              value={eingabe.bruttoJahr}
              onChange={(e) => setzeFeld('bruttoJahr', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              size="small"
              fullWidth
              label="Wohnfläche (m²) *"
              placeholder="z. B. 95"
              helperText="ETW ≤130, EFH ≤150"
              value={eingabe.wohnflaeche}
              onChange={(e) => setzeFeld('wohnflaeche', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              size="small"
              fullWidth
              select
              label="Kinder"
              value={eingabe.kinder}
              onChange={(e) => setzeFeld('kinder', e.target.value)}
            >
              {KINDER_OPTIONEN.map((o) => (
                <MenuItem key={o} value={o}>
                  {o}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              size="small"
              fullWidth
              select
              label="Bonität"
              value={eingabe.bonitaet}
              onChange={(e) => setzeFeld('bonitaet', e.target.value)}
            >
              {BONITAETEN.map((b) => (
                <MenuItem key={b.w} value={b.w}>
                  {b.l}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              size="small"
              fullWidth
              type="number"
              inputProps={{ step: 0.1 }}
              label="Maklerprovision (%)"
              value={eingabe.maklerprovision}
              onChange={(e) => setzeFeld('maklerprovision', e.target.value)}
            />
          </Grid>
        </Grid>

        <Alert
          severity="info"
          icon={false}
          sx={{ mt: 1.5, fontSize: 12.5, bgcolor: FARBEN.lilaBg }}
        >
          {HINWEIS_UNGEBORENES}
        </Alert>
        <FormControlLabel
          sx={{ mt: 0.5 }}
          control={
            <Checkbox
              size="small"
              checked={!!eingabe.ungeboren}
              onChange={(e) => setzeFeld('ungeboren', e.target.checked)}
            />
          }
          label={<Typography fontSize={13.5}>Schwangerschaft vorhanden</Typography>}
        />
        {eingabe.ungeboren && (
          <Box>
            <TextField
              size="small"
              type="number"
              label="Schwangerschaftsmonat"
              inputProps={{ min: 1, max: 9 }}
              value={eingabe.schwangerschaftsmonat}
              onChange={(e) => setzeFeld('schwangerschaftsmonat', e.target.value)}
              helperText={a.zaehltUngeborenes ? '✓ Wird angerechnet' : 'Erst ab 6. Monat gültig'}
              FormHelperTextProps={{
                sx: { color: a.zaehltUngeborenes ? FARBEN.gruenD : FARBEN.gelb }
              }}
            />
          </Box>
        )}
        <Box>
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={!!eingabe.schwerbehindert}
                onChange={(e) => setzeFeld('schwerbehindert', e.target.checked)}
              />
            }
            label={
              <Typography fontSize={13.5}>
                Schwerbehinderung GdB ≥ 50 (erhöht Einkommensgrenze)
              </Typography>
            }
          />
        </Box>
        <Box>
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={!!eingabe.erstfoerderung}
                onChange={(e) => setzeFeld('erstfoerderung', e.target.checked)}
              />
            }
            label={
              <Typography fontSize={13.5}>
                Erstförderung — keine frühere soziale Wohnbauförderung
              </Typography>
            }
          />
        </Box>
      </Karte>

      <Karte titel="🗺 Interbundesland-Förderung">
        {INTER_BL.map((z) => (
          <Stack key={z.t} direction="row" gap={1} mb={0.75}>
            <Typography fontSize={14}>{z.i}</Typography>
            <Box>
              <Typography fontSize={12.5} fontWeight={700}>
                {z.t}
              </Typography>
              <Typography fontSize={12.5} color={FARBEN.g600}>
                {z.d}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Karte>

      <Button variant="contained" sx={{ textTransform: 'none' }} onClick={() => setSchritt(1)}>
        Weiter zur Tarifmaske →
      </Button>
    </>
  );

  // ══ Schritt 2 — Tarifmaske ═══════════════════════════════════════════════
  const programmKarte = (p) => {
    const pr = pruefeProgramm(p, eingabe);
    const aktiv = auswahl.includes(p.id);
    const nurErst = !a.istErsterwerb && !p.erlaubt_zweit;
    const zfWarn = p.bl === a.bundesland && a.zf.braucht;

    return (
      <Paper
        key={p.id}
        variant="outlined"
        onClick={() =>
          setAuswahl((s) => (s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id]))
        }
        sx={{
          p: 1.5,
          mb: 1,
          cursor: 'pointer',
          borderColor: aktiv ? BLAU : FARBEN.border,
          borderWidth: aktiv ? 2 : 1,
          bgcolor: aktiv ? '#f0f9ff' : 'var(--ef-karte)',
          opacity: nurErst ? 0.65 : 1
        }}
      >
        <Stack direction="row" gap={0.75} alignItems="center" flexWrap="wrap" mb={0.5}>
          <Typography fontSize={14} fontWeight={700}>
            {p.full}
          </Typography>
          <Chip size="small" label={p.bl} sx={{ fontSize: 12, height: 24 }} />
          {p.bl === a.bundesland && <Typography fontSize={13.5}>📍</Typography>}
          {nurErst && (
            <Chip
              size="small"
              label="✕ Nur Erst"
              sx={{ fontSize: 12, height: 24, bgcolor: FARBEN.rotBg, color: FARBEN.rot }}
            />
          )}
          {zfWarn && (
            <Chip
              size="small"
              label="⚠️ ZF"
              sx={{ fontSize: 12, height: 24, bgcolor: FARBEN.gelbBg, color: FARBEN.gelb }}
            />
          )}
        </Stack>
        <Typography fontSize={12.5} color={FARBEN.g600}>
          📍 {p.inst}
        </Typography>
        <Typography fontSize={12.5} mb={0.5}>
          {p.desc}
        </Typography>
        <Typography fontSize={12} color={FARBEN.g500} mb={0.75}>
          {p.ek_typ === 'brutto_jahr'
            ? 'JBE'
            : p.ek_typ === 'anrechenbar_nrw'
              ? 'NRW-Anrechenbar'
              : 'Brutto–WK'}{' '}
          · Geb: {p.geb}%{nurErst ? ' · ⚠️ Nur Ersterwerb' : ''}
        </Typography>
        <Grid container spacing={0.75}>
          <Grid item xs={6} sm={2.4}>
            <Kachel
              label={a.istErsterwerb ? 'Ersterwerb' : 'Zweiterwerb'}
              wert={eur(pr.maxBetrag)}
            />
          </Grid>
          <Grid item xs={6} sm={2.4}>
            <Kachel label="Zins %" wert={p.zins.toFixed(2)} />
          </Grid>
          <Grid item xs={6} sm={2.4}>
            <Kachel label="Laufzeit J." wert={p.lt} />
          </Grid>
          <Grid item xs={6} sm={2.4}>
            <Kachel label="EK-Grenze €" wert={pr.grenze.toLocaleString('de-DE')} />
          </Grid>
          {pr.ekOk !== null && (
            <Grid item xs={6} sm={2.4}>
              <Kachel
                label="EK Einkommen"
                wert={pr.ekOk ? '✓' : '✕'}
                farbe={pr.ekOk ? FARBEN.gruenD : FARBEN.rot}
              />
            </Grid>
          )}
        </Grid>
      </Paper>
    );
  };

  const inhaltTarif = (
    <>
      <Typography fontSize={14} fontWeight={700}>
        Tarifmaske
      </Typography>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        Soziale Wohnbauförderung · {a.istErsterwerb ? 'Ersterwerb' : 'Zweiterwerb'} ·{' '}
        {PROGRAMME.length} Programme · nur Landesförderbanken
      </Typography>

      <Alert severity="info" sx={{ fontSize: 12.5, mb: 1, py: 0.25 }}>
        🏛 Keine KfW. Bundesland: {a.bundesland || '— noch nicht gesetzt'}.
      </Alert>
      {a.bundesland && a.zf.braucht && (
        <Alert severity="warning" sx={{ fontSize: 12.5, mb: 1, py: 0.25 }}>
          ⚠️ ZF in {a.bundesland}! Programme zahlen erst nach Eigentumsumschreibung.
        </Alert>
      )}

      <Karte titel="🗺 Bundesland-Filter">
        <Stack direction="row" gap={0.5} flexWrap="wrap">
          {['Alle', ...BUNDESLAENDER].map((b) => (
            <Chip
              key={b}
              size="small"
              label={b === 'Alle' ? '🇩🇪 Alle' : `${b === a.bundesland ? '📍 ' : ''}${b}`}
              onClick={() => setBlFilter(b)}
              sx={{
                fontSize: 12,
                cursor: 'pointer',
                bgcolor: blFilter === b ? BLAU : b === a.bundesland ? FARBEN.gruenBg : FARBEN.g100,
                color: blFilter === b ? '#fff' : b === a.bundesland ? FARBEN.gruenD : FARBEN.g700,
                fontWeight: blFilter === b || b === a.bundesland ? 700 : 400
              }}
            />
          ))}
        </Stack>
      </Karte>

      <Grid container spacing={1} mb={1.5}>
        <Grid item xs={6} md={3}>
          <Kachel label="Angezeigt" wert={sichtbareProgramme.length} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Kachel label="Ausgewählt" wert={auswahl.length} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Kachel label="Fördervolumen (€)" wert={eur(k.gesamtFoerderung)} farbe={FARBEN.gruenD} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Kachel label="Belastung (%)" wert={k.belastungsquote.toFixed(1)} />
        </Grid>
      </Grid>

      {blFilter === 'Alle'
        ? Object.entries(REGIONEN).map(([region, laender]) => {
            const ps = PROGRAMME.filter((p) => laender.includes(p.bl));
            if (!ps.length) return null;

            return (
              <Box key={region} mb={1}>
                <Typography fontSize={12.5} fontWeight={700} color={FARBEN.g500} mb={0.5}>
                  Region {region}
                </Typography>
                {ps.map(programmKarte)}
              </Box>
            );
          })
        : sichtbareProgramme.map(programmKarte)}

      <Stack direction="row" gap={1}>
        <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setSchritt(0)}>
          ← Zurück
        </Button>
        <Button variant="contained" sx={{ textTransform: 'none' }} onClick={() => setSchritt(2)}>
          Weiter zu den Bedingungen →
        </Button>
      </Stack>
    </>
  );

  // ══ Schritt 3 — Bedingungen ══════════════════════════════════════════════
  const inhaltBedingungen = (
    <>
      <Typography fontSize={14} fontWeight={700}>
        Bedingungsmaske
      </Typography>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        Tilgung · EK · Erwerbart · Zwischenfinanzierung · Inter-BL
      </Typography>

      <Karte titel="📋 Gesamtprüfung">
        {cond.liste.map((c, i) => {
          const amp = AMPEL[c.st] ?? AMPEL.info;

          return (
            <Stack
              key={`${c.l}-${i}`}
              direction="row"
              gap={1}
              alignItems="flex-start"
              sx={{ py: 0.6, borderBottom: `1px solid ${FARBEN.g100}` }}
            >
              <Box
                sx={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  bgcolor: amp.bg,
                  color: amp.f,
                  fontSize: 12.5,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {amp.i}
              </Box>
              <Box>
                <Typography fontSize={13.5} fontWeight={600}>
                  {c.l}
                </Typography>
                <Typography fontSize={12.5} color={FARBEN.g600}>
                  {c.s}
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Karte>

      {gewaehlt.length > 0 && (
        <Karte titel="💶 Programmprüfung">
          {gewaehlt.map((p) => {
            const pr = pruefeProgramm(p, eingabe);
            const zeichen = (v) => (v === null ? '–' : v ? '✓' : '✕');
            const farbe = (v) => (v === null ? FARBEN.g500 : v ? FARBEN.gruenD : FARBEN.rot);

            return (
              <Box key={p.id} sx={{ py: 0.75, borderBottom: `1px solid ${FARBEN.g100}` }}>
                <Stack direction="row" justifyContent="space-between" flexWrap="wrap">
                  <Typography fontSize={13.5} fontWeight={700}>
                    {p.full}
                  </Typography>
                  <Typography
                    fontSize={13.5}
                    fontWeight={700}
                    color={pr.erwerbOk ? BLAU : FARBEN.rot}
                  >
                    {pr.erwerbOk ? eur(pr.maxBetrag) : '✕ Nur Ersterwerb'}
                  </Typography>
                </Stack>
                <Stack direction="row" gap={1.5} flexWrap="wrap" mt={0.25}>
                  <Typography fontSize={12.5} color={farbe(pr.ekOk)}>
                    {zeichen(pr.ekOk)} EK: {Math.round(pr.anrechenbar).toLocaleString('de-DE')}–
                    {pr.grenze.toLocaleString('de-DE')} €
                  </Typography>
                  <Typography fontSize={12.5} color={farbe(pr.wflOk)}>
                    {zeichen(pr.wflOk)} WF: {a.wohnflaeche || '–'} m²
                  </Typography>
                  <Typography fontSize={12.5} color={farbe(pr.blOk)}>
                    {zeichen(pr.blOk)} BL
                  </Typography>
                  <Typography fontSize={12.5} color={farbe(pr.erwerbOk)}>
                    {zeichen(pr.erwerbOk)} {a.istErsterwerb ? 'Erst' : 'Zweit'}
                  </Typography>
                </Stack>
              </Box>
            );
          })}
        </Karte>
      )}

      <Alert severity={cond.allesOk ? 'success' : 'warning'} sx={{ fontSize: 13.5, mb: 1.5 }}>
        <strong>{cond.allesOk ? '✅ Pflichtkriterien erfüllt' : '⚠️ Klärungsbedarf'}</strong> —{' '}
        {cond.gruen}/{cond.liste.length} grün · {cond.ausschluss} Ausschluss
      </Alert>

      <Stack direction="row" gap={1}>
        <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setSchritt(1)}>
          ← Zurück
        </Button>
        <Button variant="contained" sx={{ textTransform: 'none' }} onClick={() => setSchritt(3)}>
          Weiter zum Angebot →
        </Button>
      </Stack>
    </>
  );

  // ══ Schritt 4 — Angebot ══════════════════════════════════════════════════
  const inhaltAngebot = (
    <>
      <Typography fontSize={14} fontWeight={700}>
        Angebotsmaske
      </Typography>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        {k.anzahl} Programme · Erst-/Zweiterwerb
      </Typography>

      <Paper sx={{ p: 2, mb: 1.5, bgcolor: BLAU, color: 'var(--ef-karte)', borderRadius: 1 }}>
        <Typography fontSize={12.5} sx={{ opacity: 0.85 }}>
          GESAMTFÖRDERVOLUMEN — {a.istErsterwerb ? 'ERSTERWERB' : 'ZWEITERWERB'}
        </Typography>
        <Typography fontSize={26} fontWeight={800}>
          {eur(k.gesamtFoerderung)}
        </Typography>
        <Typography fontSize={12.5}>
          {k.anzahl} Programm(e) · Ø {k.durchschnittsZins.toFixed(2)} %
        </Typography>
      </Paper>

      <Grid container spacing={1} mb={1.5}>
        <Grid item xs={6} md={3}>
          <Kachel label="Ø Förderzins" wert={`${k.durchschnittsZins.toFixed(2)} %`} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Kachel label="Ersparnis 25J." wert={eur(k.ersparnis)} farbe={FARBEN.gruenD} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Kachel label="Belastung" wert={`${k.belastungsquote.toFixed(1)} %`} />
        </Grid>
        <Grid item xs={6} md={3}>
          <Kachel label="Nebenkosten" wert={eur(k.nebenkosten)} />
        </Grid>
      </Grid>

      {gewaehlt.length === 0 && (
        <Alert severity="info" sx={{ fontSize: 13.5, mb: 1.5 }}>
          Noch kein Förderprogramm gewählt — zurück zur Tarifmaske.
        </Alert>
      )}

      {gewaehlt.map((p) => {
        const pr = pruefeProgramm(p, eingabe);
        const rate = (pr.maxBetrag * (p.zins / 100 + p.tilg / 100)) / 12;

        return (
          <Karte key={p.id} titel={p.full}>
            <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1}>
              <Chip size="small" label={p.inst} sx={{ fontSize: 12, height: 24 }} />
              <Chip
                size="small"
                label={`${a.istErsterwerb ? 'Erst' : 'Zweit'} · ${pr.foerdersatz}%`}
                sx={{ fontSize: 12, height: 24, bgcolor: 'var(--ef-ton-blau)', color: BLAU }}
              />
              {!pr.erwerbOk && (
                <Chip
                  size="small"
                  label="✕ Nur Ersterwerb!"
                  sx={{ fontSize: 12, height: 24, bgcolor: FARBEN.rotBg, color: FARBEN.rot }}
                />
              )}
              {p.bl === a.bundesland && a.zf.braucht && (
                <Chip
                  size="small"
                  label="⚠️ ZF"
                  sx={{ fontSize: 12, height: 24, bgcolor: FARBEN.gelbBg, color: FARBEN.gelb }}
                />
              )}
              {p.anf.map((x) => (
                <Chip
                  key={x}
                  size="small"
                  label={x}
                  variant="outlined"
                  sx={{ fontSize: 12, height: 24 }}
                />
              ))}
            </Stack>
            <Stack direction="row" justifyContent="space-between" mb={1}>
              <Typography fontSize={17} fontWeight={800} color={BLAU}>
                {eur(pr.maxBetrag)}
              </Typography>
              <Typography fontSize={12.5} color={FARBEN.g600}>
                Geb: {eur((pr.maxBetrag * p.geb) / 100)}
              </Typography>
            </Stack>
            <Grid container spacing={0.75} mb={1}>
              <Grid item xs={6} sm={3}>
                <Kachel label="Zins" wert={`${p.zins.toFixed(2)} %`} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel label="Laufzeit" wert={`${p.lt} J.`} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel label="Tilgung" wert={`${p.tilg.toFixed(1)} %`} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Kachel label="Rate/Monat" wert={eur(rate)} />
              </Grid>
            </Grid>
            {a.bank?.form && p.bl === a.bundesland && (
              <Button
                size="small"
                variant="outlined"
                component={Link}
                href={a.bank.form}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ textTransform: 'none', fontSize: 12.5 }}
                startIcon={<Icon icon="tabler:file-download" />}
              >
                {p.form_name}
              </Button>
            )}
          </Karte>
        );
      })}

      {a.kaufpreis > 0 && (
        <Karte titel="💸 Gesamtkosten" sx={{ bgcolor: FARBEN.gelbBg, borderColor: FARBEN.gelbBrd }}>
          {[
            ['Kaufpreis', a.kaufpreis],
            ['Notar & Grundbuch (~1,5%)', k.notar],
            [`GES ${a.bundesland || '—'} (${k.gesSatz}%)`, k.grunderwerbsteuer],
            ...(k.makler > 0 ? [[`Makler (${eingabe.maklerprovision}%)`, k.makler]] : []),
            ...(k.gebuehren > 0 ? [['Bearbeitungsgebühren', k.gebuehren]] : []),
            ...(k.zfKosten > 0 ? [['⚠️ ZF (geschätzt ~1%)', k.zfKosten]] : [])
          ].map(([l, v]) => (
            <Stack key={l} direction="row" justifyContent="space-between" fontSize={13.5}>
              <Typography fontSize={13.5}>{l}</Typography>
              <Typography fontSize={13.5}>{eur(v)}</Typography>
            </Stack>
          ))}
          <Divider sx={{ my: 0.75 }} />
          <Stack direction="row" justifyContent="space-between">
            <Typography fontSize={14} fontWeight={800}>
              Gesamtinvestition
            </Typography>
            <Typography fontSize={14} fontWeight={800}>
              {eur(k.gesamtinvestition)}
            </Typography>
          </Stack>
        </Karte>
      )}

      <Stack direction="row" gap={1} flexWrap="wrap">
        <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setSchritt(2)}>
          ← Zurück
        </Button>
        <Button
          size="small"
          variant="contained"
          color="success"
          sx={{ textTransform: 'none' }}
          onClick={() => inAkteUebernehmen()}
          startIcon={<Icon icon="tabler:check" />}
        >
          In Vorhaben übernehmen
        </Button>
        <Button variant="contained" sx={{ textTransform: 'none' }} onClick={() => setSchritt(4)}>
          Antrag →
        </Button>
      </Stack>
    </>
  );

  // ══ Schritt 5 — Antrag ═══════════════════════════════════════════════════
  const inhaltAntrag = (
    <>
      <Typography fontSize={14} fontWeight={700}>
        Antragsstrecke
      </Typography>
      <Typography fontSize={12.5} color={FARBEN.g600} mb={1.5}>
        Zweistufig: Wohnförderstelle → Landesförderbank
      </Typography>

      <Alert severity="warning" sx={{ fontSize: 12.5, mb: 1.5 }}>
        {HINWEIS_KEIN_VERSAND}
      </Alert>

      {a.bundesland && a.zf.braucht && (
        <Alert severity="warning" sx={{ fontSize: 12.5, mb: 1.5 }}>
          ⚠️ Vor Notartermin ZF in {a.bundesland} klären! —{' '}
          {a.zf.loesungen.map((l) => l.label).join(' | ')}
        </Alert>
      )}

      <Karte titel={PROZESS.titel}>
        <Alert severity="info" sx={{ fontSize: 12.5, mb: 1.25, py: 0.25 }}>
          {PROZESS.info}
        </Alert>
        <Grid container spacing={1} alignItems="stretch">
          <Grid item xs={12} md={5.5}>
            <Paper variant="outlined" sx={{ p: 1.5, height: '100%', borderColor: FARBEN.tealBrd }}>
              <Chip
                size="small"
                label={PROZESS.stufe1.badge}
                sx={{
                  fontSize: 12,
                  height: 18,
                  bgcolor: FARBEN.tealL,
                  color: FARBEN.tealD,
                  mb: 0.75
                }}
              />
              <Typography fontSize={14} fontWeight={700}>
                {PROZESS.stufe1.name}
              </Typography>
              <Typography fontSize={12.5} color={FARBEN.g600} mb={0.75}>
                {PROZESS.stufe1.desc}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                disabled={amtLaedt}
                onClick={amtSuchen}
                sx={{ textTransform: 'none', fontSize: 12.5, mb: 0.75 }}
                startIcon={
                  amtLaedt ? <CircularProgress size={13} /> : <Icon icon="tabler:world-search" />
                }
              >
                {amt ? 'Erneut suchen' : 'KI-Suche Wohnförderstelle'}
              </Button>
              {amtFehler && (
                <Alert severity="warning" sx={{ fontSize: 12.5, py: 0 }}>
                  {amtFehler}
                </Alert>
              )}
              {amt ? (
                <Box>
                  <Typography fontSize={12.5} fontWeight={700}>
                    🏛 {amt.name}
                  </Typography>
                  {amt.adresse && <Typography fontSize={12.5}>📍 {amt.adresse}</Typography>}
                  {amt.telefon && (
                    <Typography fontSize={12.5}>
                      📞 <Link href={`tel:${amt.telefon}`}>{amt.telefon}</Link>
                    </Typography>
                  )}
                  {amt.email && (
                    <Typography fontSize={12.5}>
                      ✉️ <Link href={`mailto:${amt.email}`}>{amt.email}</Link>
                    </Typography>
                  )}
                  {amt.oeffnungszeiten && (
                    <Typography fontSize={12.5}>🕐 {amt.oeffnungszeiten}</Typography>
                  )}
                  {amt.webseite && (
                    <Typography fontSize={12.5}>
                      🌐{' '}
                      <Link href={amt.webseite} target="_blank" rel="noopener noreferrer">
                        {String(amt.webseite).replace('https://', '')}
                      </Link>
                    </Typography>
                  )}
                  <Chip
                    size="small"
                    label="🤖 KI-recherchiert via Web Search"
                    sx={{
                      fontSize: 12,
                      height: 18,
                      mt: 0.5,
                      bgcolor: FARBEN.lilaBg,
                      color: FARBEN.lila
                    }}
                  />
                  <Typography fontSize={12} color={FARBEN.g500} mt={0.5}>
                    {HINWEIS_KI_RECHERCHE}
                  </Typography>
                </Box>
              ) : (
                !amtLaedt &&
                !amtFehler && (
                  <Typography fontSize={12.5} color={FARBEN.g500}>
                    {PROZESS.stufe1.leer}
                  </Typography>
                )
              )}
            </Paper>
          </Grid>
          <Grid
            item
            xs={12}
            md={1}
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Typography fontSize={20} color={FARBEN.g400}>
              →
            </Typography>
          </Grid>
          <Grid item xs={12} md={5.5}>
            <Paper variant="outlined" sx={{ p: 1.5, height: '100%', borderColor: FARBEN.lilaBrd }}>
              <Chip
                size="small"
                label={PROZESS.stufe2.badge}
                sx={{
                  fontSize: 12,
                  height: 18,
                  bgcolor: FARBEN.lilaBg,
                  color: FARBEN.lila,
                  mb: 0.75
                }}
              />
              <Typography fontSize={14} fontWeight={700}>
                🏦 {a.bank?.i || 'Landesförderbank'}
              </Typography>
              <Typography fontSize={12.5} color={FARBEN.g600} mb={0.75}>
                {PROZESS.stufe2.desc}
              </Typography>
              {a.bank && (
                <>
                  <Typography fontSize={12.5}>📍 {a.bank.a}</Typography>
                  <Typography fontSize={12.5}>
                    📞 <Link href={`tel:${a.bank.t}`}>{a.bank.t}</Link>
                  </Typography>
                  <Typography fontSize={12.5}>🕐 {a.bank.oz}</Typography>
                  {a.bank.has_check && a.bank.check_url && (
                    <Button
                      size="small"
                      variant="outlined"
                      component={Link}
                      href={a.bank.check_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ textTransform: 'none', fontSize: 12.5, mt: 0.75 }}
                    >
                      🖥 {a.bank.check_name || 'Online-Check'}
                    </Button>
                  )}
                </>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Karte>

      {eingereicht ? (
        <Karte>
          <Typography fontSize={15} fontWeight={800} color={FARBEN.gruenD}>
            🏛 Antrag dokumentiert
          </Typography>
          <Typography fontSize={14} mb={1}>
            Vorgangsnummer{' '}
            <strong>{liesPfad(daten, `${FOERDER_PFAD}.antrag.nummer`) || '—'}</strong>
          </Typography>
          <Typography fontSize={12.5} color={FARBEN.g600}>
            Stufe 1: {amt?.name || 'Wohnförderstelle Ihres Kreises'} → Stufe 2:{' '}
            {a.bank?.i || 'Landesförderbank'}
          </Typography>
          <Alert severity="warning" sx={{ fontSize: 12.5, mt: 1 }}>
            {HINWEIS_KEIN_VERSAND}
          </Alert>
          <Button
            size="small"
            sx={{ textTransform: 'none', mt: 1 }}
            onClick={() => {
              setEingereicht(false);
              setAntragSchritt(0);
            }}
          >
            Neuer Antrag
          </Button>
        </Karte>
      ) : (
        <>
          <Stepper activeStep={antragSchritt} alternativeLabel sx={{ mb: 1.5 }}>
            {ANTRAG_SCHRITTE.map((s) => (
              <Step key={s}>
                <StepButton disableRipple>{s}</StepButton>
              </Step>
            ))}
          </Stepper>

          {antragSchritt === 0 && (
            <Karte titel="👤 Persönliche Daten">
              <Grid container spacing={1.5}>
                {[
                  ['as1Name', 'Name AS1'],
                  ['as1Geb', 'Geb. AS1'],
                  ['as2Name', 'Name AS2'],
                  ['as2Geb', 'Geb. AS2']
                ].map(([sch, l]) => (
                  <Grid item xs={12} sm={6} key={sch}>
                    <TextField
                      size="small"
                      fullWidth
                      label={l}
                      value={eingabe[sch] || ''}
                      onChange={(e) => setzeFeld(sch, e.target.value)}
                      placeholder="Bitte eingeben"
                    />
                  </Grid>
                ))}
                <Grid item xs={12}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Steuer-ID *"
                    placeholder="12 345 678 901"
                    value={antrag.steuerId}
                    onChange={(e) => setAntrag((p) => ({ ...p, steuerId: e.target.value }))}
                  />
                </Grid>
              </Grid>
              <Alert severity="info" sx={{ fontSize: 12.5, mt: 1.25, py: 0.25 }}>
                Stufe 1: <strong>{amt?.name || 'Wohnförderstelle Ihres Kreises'}</strong>
              </Alert>
              <Button
                size="small"
                variant="contained"
                sx={{ textTransform: 'none', mt: 1 }}
                onClick={() =>
                  antrag.steuerId.replace(/\s/g, '').length >= 10
                    ? setAntragSchritt(1)
                    : toast('Steuer-ID eingeben')
                }
              >
                Weiter →
              </Button>
            </Karte>
          )}

          {antragSchritt === 1 && (
            <Karte titel="🏦 Bankverbindung">
              <TextField
                size="small"
                fullWidth
                label="IBAN *"
                placeholder="DE89…"
                value={antrag.iban}
                onChange={(e) => setAntrag((p) => ({ ...p, iban: e.target.value }))}
                sx={{ mb: 1.25 }}
              />
              <TextField
                size="small"
                fullWidth
                label="Institut"
                value={
                  antrag.iban.startsWith('DE') && antrag.iban.length > 12 ? 'Wird geprüft…' : ''
                }
                InputProps={{ readOnly: true }}
              />
              <Stack direction="row" gap={1} mt={1}>
                <Button
                  size="small"
                  sx={{ textTransform: 'none' }}
                  onClick={() => setAntragSchritt(0)}
                >
                  ← Zurück
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  sx={{ textTransform: 'none' }}
                  onClick={() =>
                    antrag.iban.replace(/\s/g, '').length >= 15
                      ? setAntragSchritt(2)
                      : toast('IBAN eingeben')
                  }
                >
                  Weiter →
                </Button>
              </Stack>
            </Karte>
          )}

          {antragSchritt === 2 && (
            <Karte titel="📎 Unterlagen-Checkliste">
              {unterlagen.map((u) => (
                <Typography key={u} fontSize={13.5} sx={{ py: 0.35 }}>
                  • {u}
                </Typography>
              ))}
              <FormControlLabel
                sx={{ mt: 1 }}
                control={
                  <Checkbox
                    size="small"
                    checked={antrag.unterlagen}
                    onChange={(e) => setAntrag((p) => ({ ...p, unterlagen: e.target.checked }))}
                  />
                }
                label={<Typography fontSize={13.5}>Alle Unterlagen vollständig</Typography>}
              />
              <Stack direction="row" gap={1}>
                <Button
                  size="small"
                  sx={{ textTransform: 'none' }}
                  onClick={() => setAntragSchritt(1)}
                >
                  ← Zurück
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  sx={{ textTransform: 'none' }}
                  onClick={() =>
                    antrag.unterlagen ? setAntragSchritt(3) : toast('Unterlagen bestätigen')
                  }
                >
                  Weiter →
                </Button>
              </Stack>
            </Karte>
          )}

          {antragSchritt === 3 && (
            <Karte titel="✍️ Signatur & Einreichung">
              <Typography fontSize={13.5} mb={0.25}>
                {eingabe.as1Name || 'AS1'}
                {eingabe.as2Name ? ` & ${eingabe.as2Name}` : ''} ·{' '}
                {a.istErsterwerb ? 'Ersterwerb' : 'Zweiterwerb'} · Fördervolumen{' '}
                <strong>{eur(k.gesamtFoerderung)}</strong>
              </Typography>
              {a.zf.braucht && a.bundesland && (
                <Typography fontSize={12.5} color={FARBEN.gelb}>
                  ⚠️ ZF in {a.bundesland} erforderlich
                </Typography>
              )}
              <Typography fontSize={12.5} color={FARBEN.g600} mb={1}>
                Stufe 1: {amt?.name || 'Wohnförderstelle Ihres Kreises'} → Stufe 2:{' '}
                {a.bank?.i || 'Landesförderbank'}
              </Typography>
              <Divider sx={{ mb: 1 }} />
              {EINWILLIGUNGEN.map((e) => (
                <Box key={e.k}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={!!antrag[e.k]}
                        onChange={(ev) => setAntrag((p) => ({ ...p, [e.k]: ev.target.checked }))}
                      />
                    }
                    label={<Typography fontSize={13.5}>{e.t}</Typography>}
                  />
                </Box>
              ))}
              <TextField
                size="small"
                fullWidth
                label="Digitale Unterschrift *"
                placeholder={eingabe.as1Name || 'Vorname Nachname'}
                value={antrag.unterschrift}
                onChange={(e) => setAntrag((p) => ({ ...p, unterschrift: e.target.value }))}
                sx={{ my: 1 }}
              />
              <Stack direction="row" gap={1}>
                <Button
                  size="small"
                  sx={{ textTransform: 'none' }}
                  onClick={() => setAntragSchritt(2)}
                >
                  ← Zurück
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  sx={{ textTransform: 'none' }}
                  onClick={antragEinreichen}
                >
                  🏛 Antrag dokumentieren
                </Button>
              </Stack>
            </Karte>
          )}
        </>
      )}

      <Button size="small" sx={{ textTransform: 'none', mt: 1 }} onClick={() => setSchritt(3)}>
        ← Zurück zum Angebot
      </Button>
    </>
  );

  const inhalte = [inhaltEingabe, inhaltTarif, inhaltBedingungen, inhaltAngebot, inhaltAntrag];

  return (
    <Box>
      {/* Kopf: Marke + Sync-Pille */}
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={1.5}>
        <Typography fontSize={14} fontWeight={800}>
          Easy<span style={{ color: FARBEN.lila }}>Wohnbauförderung</span>
        </Typography>
        <Chip
          size="small"
          label={START.badge}
          sx={{ fontSize: 12, height: 24, bgcolor: FARBEN.g100, color: FARBEN.g700 }}
        />
        <Box ml="auto" />
        <Chip
          size="small"
          icon={
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                ml: 1,
                bgcolor: syncLaeuft ? FARBEN.orange : FARBEN.gruenD
              }}
            />
          }
          label={syncLaeuft ? 'Synchronisiere…' : 'EasyFin Synchronisiert'}
          sx={{ fontSize: 12, fontWeight: 700, bgcolor: FARBEN.gruenBg, color: FARBEN.gruenD }}
        />
      </Stack>

      <Stepper nonLinear activeStep={schritt} alternativeLabel sx={{ mb: 2 }}>
        {SCHRITTE.map((s, i) => (
          <Step key={s.l} completed={i < schritt}>
            <StepButton onClick={() => setSchritt(i)}>
              <Typography fontSize={12.5}>
                {s.i} {s.l}
              </Typography>
            </StepButton>
          </Step>
        ))}
      </Stepper>

      {meldung && (
        <Alert severity="info" sx={{ fontSize: 13.5, mb: 1.5 }}>
          {meldung}
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} md={3.5}>
          {seitenleiste}
        </Grid>
        <Grid item xs={12} md={8.5}>
          {inhalte[schritt]}
        </Grid>
      </Grid>

      <Alert severity="warning" icon={false} sx={{ fontSize: 12.5, mt: 2 }}>
        ⚖ {DISCLAIMER_FOERDERUNG}
      </Alert>
      <Typography fontSize={12} color={FARBEN.g500} mt={0.5}>
        {CHECK_ERGEBNIS.naechsterSchritt}
      </Typography>
    </Box>
  );
}
