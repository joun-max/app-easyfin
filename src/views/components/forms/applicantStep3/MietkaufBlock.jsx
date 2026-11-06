import React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { useAuth } from '@/hooks/useAuth';
import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { euroDe } from '@/utils/zahlFormat';
import { liesPfad } from '../../../../pro/native/feldWerkzeuge';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';
import GesetzesAuszug from './GesetzesAuszug';
import {
  MIETKAUF_ARTEN,
  MIETKAUF_NORMEN,
  PFAD_MIETKAUF,
  STEUERZEITPUNKT,
  mietkaufArtNachWert,
  mietkaufAuswirkung,
  mietkaufPlakette,
  mietkaufVertragsEntwurf,
  normZuMietkaufArt,
  offeneKritischePunkte,
  pruefpunkteFuerArt,
  VERTRAGS_VARIANTEN_FALLBACK,
  vertragMitVariante
} from './mietkauf';

/** Bearer des eingeloggten Suite-Nutzers (Muster: MeilensteinBand.jsx). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

/** Personenname aus einem EP2-Antragsteller (households.X.applicants.*). */
function atName(at) {
  const p = at?.personData?.person;
  return [p?.firstName, p?.lastName].filter(Boolean).join(' ').trim();
}

/** Anschrift eines Antragstellers (aktuelle Adresse). */
function atAnschrift(at) {
  const a = at?.personData?.currentAddress ?? at?.personData?.address;
  return [a?.street, a?.houseNumber, a?.plz ?? a?.postcode, a?.city ?? a?.ort]
    .filter(Boolean)
    .join(' ')
    .trim();
}

/**
 * Mietkauf-Prüfpunkt im Finanzbedarf — NUR EasyBaufi Pro, als optionaler
 * Nachbar des Familienverkauf-Buttons (Martin 17.08.2026).
 *
 * Der Block besitzt keinen eigenen Schreibweg: Dialogzustand lebt hier, die
 * Übernahme läuft über die von FamilienverkaufBlock durchgereichten
 * `anwenden` (EP2-Felder via Formik) und `merkeInAkte` (Suite-Zusatz in
 * proAnalyse.finanzbedarf.mietkauf) — dadurch bleiben Familienverkauf und
 * Mietkauf garantiert auf demselben Datenpfad.
 *
 * Übernommen wird:
 *   <kaufpreisPfad>                       voller Kaufpreis laut Vertrag
 *   finPurpose.otherCosts.settledCosts    bereits angerechnete Beträge
 *   realEstateTransferTax                 NUR wenn Steuer entrichtet (0 € fest)
 *                                         oder Anteilserwerb (reduzierter Satz)
 */
function MietkaufBlock({
  formik,
  kaufpreisPfad,
  regelSatz,
  anwenden,
  merkeInAkte,
  offen,
  setOffen
}) {
  const { applicantData } = useAuth();
  const gespeichert = liesPfad(applicantData, PFAD_MIETKAUF);

  const [art, setArt] = React.useState('KLASSISCH');
  const [kaufpreisGesamt, setKaufpreisGesamt] = React.useState('');
  const [angerechnet, setAngerechnet] = React.useState('');
  const [anteilErworben, setAnteilErworben] = React.useState('');
  const [grestEntrichtet, setGrestEntrichtet] = React.useState(false);
  const [punkte, setPunkte] = React.useState({});
  const [fehler, setFehler] = React.useState(null);
  // Zusatzangaben NUR für den Vertragsentwurf (keine EP2-Felder).
  const [monatsrate, setMonatsrate] = React.useState('');
  const [kaufpreisanteilRate, setKaufpreisanteilRate] = React.useState('');
  const [laufzeitMonate, setLaufzeitMonate] = React.useState('');
  const [verkaeuferName, setVerkaeuferName] = React.useState('');
  // Drei Gestaltungsvarianten (KI, Rückfall: Standard) nebeneinander.
  const [variantenOffen, setVariantenOffen] = React.useState(false);
  const [varianten, setVarianten] = React.useState([]);
  const [variantenQuelle, setVariantenQuelle] = React.useState('');
  const [variantenLaedt, setVariantenLaedt] = React.useState(false);
  const [gewaehlteVariante, setGewaehlteVariante] = React.useState(null);

  /* Varianten holen und den Auswahl-Dialog öffnen. Die KI-Route liefert bei
     jedem Problem (kein Schlüssel, Timeout) selbst die Standard-Varianten —
     hier bleibt nur der harte Netzfehler abzufangen. */
  const variantenOeffnen = async () => {
    setVariantenOffen(true);
    setGewaehlteVariante(null);
    setVariantenLaedt(true);
    try {
      const token = suiteToken();
      const antwort = await fetch('/api/pro/mietkauf/vertragsvorschlaege', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          art,
          kaufpreisGesamt,
          bereitsAngerechnet: angerechnet,
          anteilErworben,
          grestEntrichtet,
          monatsrate,
          kaufpreisanteilRate,
          laufzeitMonate
        })
      });
      const inhalt = await antwort.json().catch(() => null);
      const geliefert = inhalt?.data?.vorschlaege;
      if (Array.isArray(geliefert) && geliefert.length === 3) {
        setVarianten(geliefert);
        setVariantenQuelle(inhalt?.data?.quelle ?? 'standard');
      } else {
        setVarianten(VERTRAGS_VARIANTEN_FALLBACK);
        setVariantenQuelle('standard');
      }
    } catch {
      setVarianten(VERTRAGS_VARIANTEN_FALLBACK);
      setVariantenQuelle('standard');
    } finally {
      setVariantenLaedt(false);
    }
  };

  const definition = mietkaufArtNachWert(art);

  // Vorbefüllen bei JEDEM Öffnen — der Dialog wird auch von außen geöffnet
  // (Rückfrage-Alert der Grunderwerbsteuer ruft setOffen(true) direkt).
  React.useEffect(() => {
    if (!offen) return;
    setArt(gespeichert?.art ?? 'KLASSISCH');
    setKaufpreisGesamt(
      gespeichert?.kaufpreisGesamt ?? liesPfad(formik.values, kaufpreisPfad) ?? ''
    );
    setAngerechnet(gespeichert?.anrechnung ?? '');
    setAnteilErworben(gespeichert?.anteilErworben ?? '');
    setGrestEntrichtet(Boolean(gespeichert?.grestEntrichtet));
    setPunkte(gespeichert?.pruefpunkte ?? {});
    setMonatsrate(gespeichert?.vertrag?.monatsrate ?? '');
    setKaufpreisanteilRate(gespeichert?.vertrag?.kaufpreisanteilRate ?? '');
    setLaufzeitMonate(gespeichert?.vertrag?.laufzeitMonate ?? '');
    setVerkaeuferName(gespeichert?.vertrag?.verkaeuferName ?? '');
    setFehler(null);
    // Nur `offen` als Abhängigkeit: die übrigen Werte sind bewusst der Stand
    // zum Öffnungszeitpunkt (Prefill), kein Live-Sync.
  }, [offen]); // eslint-disable-line

  const vorschau = mietkaufAuswirkung({
    art,
    kaufpreisGesamt,
    bereitsAngerechnet: angerechnet,
    anteilErworben,
    grestEntrichtet,
    regelSatz,
    beglicheneKostenIst: formik.values?.finPurpose?.otherCosts?.settledCosts,
    fruehereAnrechnung: gespeichert?.anrechnung
  });

  const speichere = () => {
    if (vorschau.fehler) return setFehler(vorschau.fehler);

    const aenderungen = [
      [kaufpreisPfad, vorschau.kaufpreisNeu],
      ['finPurpose.otherCosts.settledCosts', vorschau.beglicheneKostenNeu]
    ];
    // Steuerfeld nur anfassen, wenn der Mietkauf es wirklich bestimmt — sonst
    // bleibt eine Handeingabe (oder der Familienverkauf) unangetastet.
    if (grestEntrichtet || definition?.anteilig) {
      aenderungen.push(
        ['finPurpose.incidentalCosts.realEstateTransferTax.worth', vorschau.steuerFeld.worth],
        ['finPurpose.incidentalCosts.realEstateTransferTax.unit', vorschau.steuerFeld.unit]
      );
    }
    anwenden(aenderungen);
    merkeInAkte(PFAD_MIETKAUF, {
      art,
      kaufpreisGesamt: Number(kaufpreisGesamt),
      anrechnung: vorschau.anrechnung,
      restkaufpreis: vorschau.restkaufpreis,
      anteilErworben: definition?.anteilig ? Number(anteilErworben) : undefined,
      grestEntrichtet,
      steuerzeitpunkt: vorschau.steuerzeitpunkt,
      angewandterSatz: vorschau.steuerFeld.angewandterSatz,
      pruefpunkte: punkte,
      vertrag: {
        monatsrate: monatsrate === '' ? undefined : Number(monatsrate),
        kaufpreisanteilRate: kaufpreisanteilRate === '' ? undefined : Number(kaufpreisanteilRate),
        laufzeitMonate: laufzeitMonate === '' ? undefined : Number(laufzeitMonate),
        verkaeuferName: verkaeuferName.trim() || undefined
      },
      gesetztAm: new Date().toISOString()
    });
    setOffen(false);
  };

  const plakette = mietkaufPlakette(gespeichert);
  const offenKritisch = gespeichert?.art
    ? offeneKritischePunkte(gespeichert.art, gespeichert.pruefpunkte).length
    : 0;

  /* ── Vertragsentwurf direkt aus den Beraterauswahlen (Martin 18.08.) ──────
     Öffnet ein Druckfenster mit dem strukturierten ENTWURF — Käufer und
     Objektadresse kommen aus der Akte, Lücken bleiben sichtbar als ______.
     Kein Versand, keine Ablage: Ausdruck/PDF-Druck ist Sache des Beraters.
     `variante` (optional) ist eine der drei Gestaltungsvarianten und wird als
     eigener §  „Besondere Vereinbarungen" angehängt — §§ 1–8 bleiben stabil. */
  const entwurfDrucken = (variante = null) => {
    const haushalt = applicantData?.households?.[0]?.applicants;
    const kaeufer = [haushalt?.firstApplicant, haushalt?.secondApplicant]
      .map((at) => ({ name: atName(at), anschrift: atAnschrift(at) }))
      .filter((k) => k.name);
    const adr = applicantData?.financeObject?.immobilie?.address;
    const objektAdresse = [adr?.street, adr?.houseNumber, adr?.plz, adr?.city ?? adr?.ort]
      .filter(Boolean)
      .join(' ');

    const basis = mietkaufVertragsEntwurf({
      art,
      kaufpreisGesamt,
      bereitsAngerechnet: angerechnet,
      anteilErworben,
      grestEntrichtet,
      monatsrate,
      kaufpreisanteilRate,
      laufzeitMonate,
      verkaeufer: { name: verkaeuferName },
      kaeufer,
      objektAdresse
    });
    if (basis.fehler) {
      setVariantenOffen(false);
      return setFehler(basis.fehler);
    }
    const entwurf = vertragMitVariante(basis, variante);

    const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fenster = window.open('', '_blank', 'width=900,height=1000');
    if (!fenster) return setFehler('Popup-Blocker aktiv — bitte Popups für EasyFin erlauben.');
    fenster.document.write(
      `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(entwurf.titel)}</title>
      <style>
        body{font:13px/1.55 Arial,sans-serif;color:#111;max-width:760px;margin:40px auto;padding:0 24px}
        h1{font-size:19px;margin-bottom:2px}
        .vermerk{border:2px solid #c62828;color:#c62828;font-weight:700;padding:8px 12px;margin:14px 0;font-size:12px}
        h2{font-size:14px;margin:18px 0 4px}
        p{margin:0 0 8px;text-align:justify}
        .schluss{margin-top:36px}
        @media print{.vermerk{border-color:#c62828}}
      </style></head><body>
      <h1>${esc(entwurf.titel)}</h1>
      <div class="vermerk">${esc(entwurf.vermerk)}</div>
      <p>${esc(entwurf.praeambel)}</p>
      ${entwurf.paragraphen
        .map((p) => `<h2>${esc(p.ueberschrift)}</h2><p>${esc(p.text)}</p>`)
        .join('')}
      <p class="schluss">${esc(entwurf.schluss)}</p>
      <script>window.print()</script></body></html>`
    );
    fenster.document.close();
  };

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        startIcon={<Icon icon="tabler:home-dollar" width={16} height={16} />}
        onClick={() => setOffen(true)}
      >
        Mietkauf
      </Button>
      {plakette && (
        <Chip
          size="small"
          color={offenKritisch > 0 ? 'warning' : 'info'}
          variant="outlined"
          label={`Mietkauf: ${plakette}`}
        />
      )}

      <Dialog open={offen} onClose={() => setOffen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontSize: '17px' }}>Mietkauf — Kategorie & Prüfpunkte</DialogTitle>
        <DialogContent dividers>
          <Typography as="p" sx={{ fontSize: '13px', mb: 2 }}>
            Beim Mietkauf steht im Vertrag der volle Kaufpreis, obwohl ein Teil über die Mietzeit
            bereits angerechnet ist. Kategorie wählen, Anrechnung erfassen — Kaufpreis, bereits
            beglichene Kosten und (je nach Variante) die Grunderwerbsteuer werden übernommen.
          </Typography>

          <Typography as="label" variant="label4" mb={1} display="block">
            Kategorie / Vertragsgestaltung
          </Typography>
          <CsSelectSM
            className="border_0"
            fullWidth
            value={art}
            renderValue={(w) => mietkaufArtNachWert(w)?.label ?? ''}
            onChange={(e) => setArt(e.target.value)}
          >
            {MIETKAUF_ARTEN.map((a) => (
              <MenuItem key={a.wert} value={a.wert} sx={{ whiteSpace: 'normal' }}>
                <Stack direction="row" alignItems="center" gap={1} sx={{ width: '100%' }}>
                  <Box sx={{ flex: 1, whiteSpace: 'normal' }}>{a.label}</Box>
                  <Tooltip
                    arrow
                    placement="right"
                    title={
                      <Box sx={{ maxWidth: 360 }}>
                        <Typography as="p" sx={{ fontSize: '12.5px', color: 'inherit', mb: 0.75 }}>
                          {a.hinweis}
                        </Typography>
                        <Typography
                          as="p"
                          sx={{ fontSize: '12.5px', color: 'inherit', fontWeight: 600 }}
                        >
                          {a.steuer}
                        </Typography>
                      </Box>
                    }
                  >
                    <Box
                      component="span"
                      sx={{ display: 'inline-flex', color: 'text.secondary' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Icon icon="mingcute:information-line" width="1rem" height="1rem" />
                    </Box>
                  </Tooltip>
                </Stack>
              </MenuItem>
            ))}
          </CsSelectSM>

          {definition && (
            <Alert severity="info" sx={{ mt: 2, fontSize: '12.5px' }}>
              <Typography as="p" sx={{ fontSize: '12.5px', mb: 0.75 }}>
                {definition.hinweis}
              </Typography>
              <Typography as="p" sx={{ fontSize: '12.5px', mb: 0.75 }}>
                <strong>Vertragsgestaltung:</strong> {definition.gestaltung}
              </Typography>
              <Typography as="p" sx={{ fontSize: '12.5px', fontWeight: 600, mb: 0.75 }}>
                {definition.steuer}
              </Typography>
              <Typography as="p" sx={{ fontSize: '12.5px' }}>
                <strong>Finanzierung:</strong> {definition.bank}
              </Typography>
              <GesetzesAuszug norm={normZuMietkaufArt(art)} />
            </Alert>
          )}

          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={definition?.anteilig ? 4 : 6}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Voller Kaufpreis laut Vertrag
              </Typography>
              <ZahlFeldSM value={kaufpreisGesamt} onValueChange={(z) => setKaufpreisGesamt(z)} />
            </Grid>
            <Grid item xs={12} sm={definition?.anteilig ? 4 : 6}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Bereits angerechnete Beträge (Kaufpreisraten, Optionsprämie)
              </Typography>
              <ZahlFeldSM value={angerechnet} onValueChange={(z) => setAngerechnet(z)} />
            </Grid>
            {definition?.anteilig && (
              <Grid item xs={12} sm={4}>
                <Typography as="label" variant="label4" mb={1} display="block">
                  In diesem Vorgang erworbener Anteil
                </Typography>
                <ZahlFeldSM
                  einheit="%"
                  value={anteilErworben}
                  onValueChange={(z) => setAnteilErworben(z)}
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={grestEntrichtet}
                    onChange={(e) => setGrestEntrichtet(e.target.checked)}
                  />
                }
                label={
                  <Typography as="span" sx={{ fontSize: '13px' }}>
                    Grunderwerbsteuer wurde bereits entrichtet (Unbedenklichkeitsbescheinigung liegt
                    vor)
                  </Typography>
                }
              />
              {definition?.steuerzeitpunkt === STEUERZEITPUNKT.VERTRAGSSCHLUSS &&
                !grestEntrichtet && (
                  <Typography as="p" sx={{ fontSize: '12px', opacity: 0.8 }}>
                    Bei dieser Kategorie entsteht die Steuer schon mit dem Kaufvertrag — meist ist
                    sie beim Vollzug längst gezahlt.
                  </Typography>
                )}
            </Grid>
          </Grid>

          {/* ── Prüfpunkte der gewählten Kategorie ─────────────────────────── */}
          <Typography as="label" variant="label4" display="block" sx={{ mt: 2, mb: 0.5 }}>
            Prüfpunkte
          </Typography>
          <Stack gap={0.25}>
            {pruefpunkteFuerArt(art).map((p) => (
              <Stack key={p.wert} direction="row" alignItems="flex-start" gap={0.5}>
                <FormControlLabel
                  sx={{ mr: 0.5 }}
                  control={
                    <Checkbox
                      size="small"
                      checked={Boolean(punkte[p.wert])}
                      onChange={(e) =>
                        setPunkte((prev) => ({ ...prev, [p.wert]: e.target.checked }))
                      }
                    />
                  }
                  label={
                    <Typography as="span" sx={{ fontSize: '13px' }}>
                      {p.label}{' '}
                      {p.kritisch && (
                        <Chip
                          size="small"
                          color="error"
                          variant="outlined"
                          label="Pflicht"
                          sx={{ height: 18, fontSize: '10.5px' }}
                        />
                      )}
                    </Typography>
                  }
                />
                <Tooltip
                  arrow
                  placement="right"
                  title={
                    <Box sx={{ maxWidth: 340 }}>
                      <Typography as="p" sx={{ fontSize: '12.5px', color: 'inherit' }}>
                        {p.hinweis}
                      </Typography>
                      {MIETKAUF_NORMEN[p.norm] && (
                        <Typography as="p" sx={{ fontSize: '11.5px', color: 'inherit', mt: 0.5 }}>
                          Rechtsgrundlage: {MIETKAUF_NORMEN[p.norm].kurz}
                        </Typography>
                      )}
                    </Box>
                  }
                >
                  <Box
                    component="span"
                    sx={{ display: 'inline-flex', color: 'text.secondary', mt: 1.1 }}
                  >
                    <Icon icon="mingcute:information-line" width="0.9rem" height="0.9rem" />
                  </Box>
                </Tooltip>
              </Stack>
            ))}
          </Stack>

          {/* ── Vertragsentwurf: Zusatzangaben (füllen die Lücken im Entwurf) ── */}
          <Typography as="label" variant="label4" display="block" sx={{ mt: 2, mb: 0.5 }}>
            Vertragsentwurf — Zusatzangaben (optional, offene Punkte erscheinen als ______)
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Monatsrate gesamt
              </Typography>
              <ZahlFeldSM value={monatsrate} onValueChange={(z) => setMonatsrate(z)} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="label4" mb={1} display="block">
                davon Kaufpreisrate
              </Typography>
              <ZahlFeldSM
                value={kaufpreisanteilRate}
                onValueChange={(z) => setKaufpreisanteilRate(z)}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Laufzeit (Monate)
              </Typography>
              <ZahlFeldSM
                einheit={null}
                dezimalstellen={0}
                value={laufzeitMonate}
                onValueChange={(z) => setLaufzeitMonate(z)}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Verkäufer (Name)
              </Typography>
              <CsTextFieldSM
                fullWidth
                className="c_input border_0"
                value={verkaeuferName}
                onChange={(e) => setVerkaeuferName(e.target.value)}
              />
            </Grid>
          </Grid>

          {/* ── Vorschau ───────────────────────────────────────────────────── */}
          <Box
            sx={{ mt: 2, p: 1.5, borderRadius: 1, backgroundColor: '#F3F4F6', fontSize: '13px' }}
          >
            {vorschau.fehler ? (
              <Typography as="p" sx={{ fontSize: '13px' }}>
                {vorschau.fehler}
              </Typography>
            ) : (
              <Typography as="p" sx={{ fontSize: '13px' }}>
                Kaufpreis <strong>{euroDe(vorschau.kaufpreisNeu)}</strong> · Anrechnung{' '}
                <strong>{euroDe(vorschau.anrechnung)}</strong> → bereits beglichene Kosten{' '}
                <strong>{euroDe(vorschau.beglicheneKostenNeu)}</strong> · Restkaufpreis{' '}
                <strong>{euroDe(vorschau.restkaufpreis)}</strong>
                {(grestEntrichtet || definition?.anteilig) && (
                  <>
                    {' '}
                    · Grunderwerbsteuer{' '}
                    <strong>
                      {vorschau.steuerFeld.unit === 'EURO'
                        ? euroDe(vorschau.steuerFeld.worth)
                        : `${vorschau.steuerFeld.worth} %`}
                    </strong>
                  </>
                )}
              </Typography>
            )}
          </Box>

          {fehler && (
            <Alert severity="error" sx={{ mt: 2, fontSize: '12.5px' }}>
              {fehler}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            sx={{ mr: 'auto' }}
            startIcon={<Icon icon="tabler:file-text" width={16} />}
            onClick={variantenOeffnen}
          >
            Vertragsentwurf erzeugen
          </Button>
          <Button onClick={() => setOffen(false)}>Abbrechen</Button>
          <Button variant="contained" disabled={Boolean(vorschau.fehler)} onClick={speichere}>
            Übernehmen
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Drei Gestaltungsvarianten nebeneinander (Martin 18.08.) ────────── */}
      <Dialog
        open={variantenOffen}
        onClose={() => setVariantenOffen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: '17px' }}>
          Vertragsentwurf — Gestaltung wählen
          {variantenQuelle && (
            <Chip
              size="small"
              variant="outlined"
              color={variantenQuelle === 'ki' ? 'info' : 'default'}
              label={variantenQuelle === 'ki' ? 'KI-Vorschläge' : 'Standard-Varianten'}
              sx={{ ml: 1.5, height: 20, fontSize: '10.5px' }}
            />
          )}
        </DialogTitle>
        <DialogContent dividers>
          <Typography as="p" sx={{ fontSize: '13px', mb: 2 }}>
            Drei Gestaltungslinien für die besonderen Vereinbarungen — die geprüften §§ 1–8 des
            Entwurfs bleiben in jeder Variante identisch. Karte anklicken, dann drucken. Alles
            ENTWURF, keine Rechtsberatung.
          </Typography>

          {variantenLaedt ? (
            <Stack direction="row" justifyContent="center" py={5}>
              <CircularProgress size={28} />
            </Stack>
          ) : (
            <Grid container spacing={2} alignItems="stretch">
              {varianten.map((v, i) => {
                const aktiv = gewaehlteVariante === i;
                return (
                  <Grid item xs={12} sm={4} key={v.titel ?? i}>
                    <Box
                      onClick={() => setGewaehlteVariante(i)}
                      sx={{
                        height: '100%',
                        p: 1.75,
                        borderRadius: 1.5,
                        cursor: 'pointer',
                        border: aktiv ? '2px solid' : '1px solid',
                        borderColor: aktiv ? 'primary.main' : 'divider',
                        backgroundColor: aktiv ? 'rgba(25,118,210,0.06)' : 'transparent'
                      }}
                    >
                      <Stack direction="row" alignItems="center" gap={1} mb={0.75}>
                        <Icon
                          icon={aktiv ? 'tabler:circle-check-filled' : 'tabler:circle'}
                          width={18}
                        />
                        <Typography sx={{ fontSize: '14px', fontWeight: 700 }}>
                          {v.titel}
                        </Typography>
                      </Stack>
                      <Typography as="p" sx={{ fontSize: '12.5px', mb: 1 }}>
                        {v.leitidee}
                      </Typography>
                      <Stack direction="row" gap={0.5} flexWrap="wrap" mb={1}>
                        {(v.schwerpunkte ?? []).map((s) => (
                          <Chip
                            key={s}
                            size="small"
                            variant="outlined"
                            label={s}
                            sx={{ height: 20, fontSize: '10.5px' }}
                          />
                        ))}
                      </Stack>
                      {(v.klauseln ?? []).map((k) => (
                        <Box key={k.ueberschrift} sx={{ mb: 0.75 }}>
                          <Typography sx={{ fontSize: '12px', fontWeight: 600 }}>
                            {k.ueberschrift}
                          </Typography>
                          <Typography sx={{ fontSize: '11.5px', color: 'text.secondary' }}>
                            {k.text}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button sx={{ mr: 'auto' }} onClick={() => entwurfDrucken(null)}>
            Ohne Variante drucken
          </Button>
          <Button onClick={() => setVariantenOffen(false)}>Abbrechen</Button>
          <Button
            variant="contained"
            disabled={variantenLaedt || gewaehlteVariante === null}
            startIcon={<Icon icon="tabler:printer" width={16} />}
            onClick={() => entwurfDrucken(varianten[gewaehlteVariante])}
          >
            Mit dieser Gestaltung drucken
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default MietkaufBlock;
