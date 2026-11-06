import React from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import { useAuth } from '@/hooks/useAuth';
import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { euroDe } from '@/utils/zahlFormat';
import { liesPfad, schreibePfad } from '../../../../pro/native/feldWerkzeuge';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';
import GesetzesAuszug from './GesetzesAuszug';
import MietkaufBlock from './MietkaufBlock';
import {
  BEFREIUNG,
  GRUENDE,
  GRUENDE_MIT_BEFREIUNG,
  NORMEN,
  PFAD_GREST_BEFREIUNG,
  PFAD_KAUFPREIS_ABWEICHUNG,
  befreiungsFelder,
  ermittleRegelSatz,
  grestEuro,
  grundLabel,
  grundNachWert,
  kaufpreisAbweichung,
  normZuGrund,
  pruefeBefreiung,
  zeigeGrestAbfrage
} from './kaufpreisBesonderheit';

/**
 * Eine Zeile im Grund-Auswahlmenü: Bezeichnung plus Erklär-Symbol. Der Hover
 * zeigt, worum es geht UND welche steuerliche Auswirkung der Fall hat — den
 * vollen Gesetzestext gibt es darunter im Hinweisfeld zum Ausklappen.
 */
function GrundOption({ grund }) {
  return (
    <Stack direction="row" alignItems="center" gap={1} sx={{ width: '100%' }}>
      <Box sx={{ flex: 1, whiteSpace: 'normal' }}>{grund.label}</Box>
      <Tooltip
        arrow
        placement="right"
        title={
          <Box sx={{ maxWidth: 340 }}>
            <Typography as="p" sx={{ fontSize: '12.5px', color: 'inherit', mb: 0.75 }}>
              {grund.hinweis}
            </Typography>
            <Typography as="p" sx={{ fontSize: '12.5px', color: 'inherit', fontWeight: 600 }}>
              {grund.steuer}
            </Typography>
            {normZuGrund(grund.wert) && (
              <Typography as="p" sx={{ fontSize: '11.5px', color: 'inherit', mt: 0.75 }}>
                Rechtsgrundlage: {normZuGrund(grund.wert).kurz} — Volltext im Hinweisfeld unter der
                Auswahl.
              </Typography>
            )}
          </Box>
        }>
        <Box
          component="span"
          sx={{ display: 'inline-flex', color: 'text.secondary' }}
          onClick={(e) => e.stopPropagation()}>
          <Icon icon="mingcute:information-line" width="1rem" height="1rem" />
        </Box>
      </Tooltip>
    </Stack>
  );
}

/**
 * Hinweisfeld unter der Grund-Auswahl: Erklärung, darunter IMMER die
 * steuerliche Auswirkung, darunter der ausklappbare Gesetzestext
 * (GesetzesAuszug.jsx — geteilt mit dem Mietkauf-Prüfpunkt).
 */
function GrundHinweis({ grundWert }) {
  const grund = grundNachWert(grundWert);
  if (!grund) return null;

  return (
    <Alert severity="info" sx={{ mt: 2, fontSize: '12.5px' }}>
      <Typography as="p" sx={{ fontSize: '12.5px', mb: 0.75 }}>
        {grund.hinweis}
      </Typography>
      <Typography as="p" sx={{ fontSize: '12.5px', fontWeight: 600 }}>
        {grund.steuer}
      </Typography>
      <GesetzesAuszug norm={normZuGrund(grundWert)} />
    </Alert>
  );
}

/**
 * Familienverkauf & Kaufpreis-Besonderheiten im Finanzbedarf.
 *
 * Sitzt in allen Kosten-Formularen (Kauf, Bauträger, Neubau) direkt unter der
 * Grunderwerbsteuer-Zeile und schreibt in dieselben EP2-Felder wie die
 * Handeingabe — es entsteht KEIN zweiter Datenpfad:
 *
 *   finPurpose.incidentalCosts.realEstateTransferTax.{worth,unit}
 *   finPurpose.otherCosts.settledCosts
 *   <kaufpreisPfad>  (Kauf/Bauträger: finPurpose.purchasePrice,
 *                     Neubau: finPurpose.propertyCosts.landPurchasePrice)
 *
 * Die Begründung selbst ist kein EP2-Feld und liegt als Suite-Zusatz in
 * proAnalyse.finanzbedarf.* — analog zu den übrigen Pro-Zusatzangaben.
 *
 * @param {object}  props.formik        Formik-Instanz aus Vorhaban.jsx
 * @param {string}  props.kaufpreisPfad Pfad des Kaufpreisfeldes im Formular
 * @param {boolean} props.proAnsicht    true = EasyBaufi Pro (Wertansatz-Automatismus)
 */
function FamilienverkaufBlock({ formik, kaufpreisPfad = 'finPurpose.purchasePrice', proAnsicht }) {
  const { applicantData, setApplicantData, setFormDirty, financialNeedsCalculation, importData } =
    useAuth();

  const [befreiungOffen, setBefreiungOffen] = React.useState(false);
  const [wertansatzOffen, setWertansatzOffen] = React.useState(false);
  const [mietkaufOffen, setMietkaufOffen] = React.useState(false);
  const [abfrageVersteckt, setAbfrageVersteckt] = React.useState(false);

  const kaufpreis = liesPfad(formik.values, kaufpreisPfad);
  const transferTax = formik.values?.finPurpose?.incidentalCosts?.realEstateTransferTax;
  const plz = applicantData?.financeObject?.immobilie?.address?.plz;
  const regelSatz = ermittleRegelSatz({ transferTax, plz });

  const gespeicherteBefreiung = liesPfad(applicantData, PFAD_GREST_BEFREIUNG);
  const gespeicherteAbweichung = liesPfad(applicantData, PFAD_KAUFPREIS_ABWEICHUNG);

  const importFinPurpose = importData?.financeRequirement?.finPurpose;
  const abfrageNoetig =
    !abfrageVersteckt &&
    zeigeGrestAbfrage({
      kaufpreis,
      transferTax,
      importTransferTax: importFinPurpose?.incidentalCosts?.realEstateTransferTax,
      importVorhanden: Boolean(importFinPurpose),
      besonderheit: gespeicherteBefreiung
    });

  /* ── Schreibweg: erst alle Felder auf einmal, dann neu rechnen ───────────
     formik.setFieldValue arbeitet asynchron — ein direkt danach aufgerufenes
     financialNeedsCalculation(formik) läse noch die alten Werte. Deshalb wird
     der neue Wertebaum lokal gebaut und beides damit versorgt.

     ZUSÄTZLICH wird SOFORT in die Akte (applicantData) geschrieben — nicht
     erst beim Formik-Submit. Ohne das lebten die Übernahmen nur im Formular:
     wer direkt danach die Ansicht wechselte (Klassisch↔Pro unmountet das
     Formular), verlor sie, und der Direkt-Autosave sicherte den alten
     Aktenstand („funktioniert immer noch nicht", Martin 18.08.). Der spätere
     Formik-Submit liefert per feldDiff dieselben Werte — idempotent. */
  const anwenden = (aenderungen) => {
    let naechste = formik.values;
    aenderungen.forEach(([pfad, wert]) => {
      naechste = schreibePfad(naechste, pfad, wert);
    });
    formik.setValues(naechste);
    setApplicantData((prev) => {
      let fr = prev?.financeRequirement ?? {};
      aenderungen.forEach(([pfad, wert]) => {
        fr = schreibePfad(fr, pfad, wert);
      });
      return { ...prev, financeRequirement: fr };
    });
    financialNeedsCalculation({ values: naechste });
    setFormDirty(true);
  };

  const merkeInAkte = (pfad, wert) => {
    setApplicantData((prev) => schreibePfad(prev, pfad, wert));
  };

  /* ── Dialog 1: Grunderwerbsteuer-Befreiung (Klassik UND Pro) ───────────── */

  const [befreiung, setBefreiung] = React.useState(BEFREIUNG.VOLL);
  const [befreiterAnteil, setBefreiterAnteil] = React.useState('');
  const [befreiungsGrund, setBefreiungsGrund] = React.useState('FAMILIENVERKAUF');
  const [befreiungFreitext, setBefreiungFreitext] = React.useState('');
  const [befreiungFehler, setBefreiungFehler] = React.useState(null);

  const oeffneBefreiung = (grundVorschlag = 'FAMILIENVERKAUF') => {
    const grund = grundNachWert(grundVorschlag);
    setBefreiungsGrund(grundVorschlag);
    setBefreiung(grund?.grestBefreiung ?? BEFREIUNG.VOLL);
    setBefreiterAnteil(gespeicherteBefreiung?.befreiterAnteil ?? '');
    setBefreiungFreitext(gespeicherteBefreiung?.grundFreitext ?? '');
    setBefreiungFehler(null);
    setBefreiungOffen(true);
  };

  const speichereBefreiung = () => {
    const fehler = pruefeBefreiung({ befreiung, befreiterAnteil });
    if (fehler) return setBefreiungFehler(fehler);
    if (grundNachWert(befreiungsGrund)?.freitext && !befreiungFreitext.trim()) {
      return setBefreiungFehler('Bitte den Grund im Freitextfeld beschreiben.');
    }

    const felder = befreiungsFelder({ befreiung, befreiterAnteil, regelSatz });
    anwenden([
      ['finPurpose.incidentalCosts.realEstateTransferTax.worth', felder.worth],
      ['finPurpose.incidentalCosts.realEstateTransferTax.unit', felder.unit]
    ]);
    merkeInAkte(PFAD_GREST_BEFREIUNG, {
      befreiung,
      befreiterAnteil: befreiung === BEFREIUNG.TEIL ? Number(befreiterAnteil) : 0,
      regelSatz,
      angewandterSatz: felder.angewandterSatz,
      grund: befreiungsGrund,
      grundFreitext: befreiungFreitext.trim() || undefined,
      gesetztAm: new Date().toISOString()
    });
    setBefreiungOffen(false);
    setAbfrageVersteckt(true);
  };

  /* ── Dialog 2: Kaufpreis nach Wertansatz (nur EasyBaufi Pro) ───────────── */

  const [wertansatz, setWertansatz] = React.useState('');
  const [protokoll, setProtokoll] = React.useState('');
  const [abweichGrund, setAbweichGrund] = React.useState('FAMILIENVERKAUF');
  const [abweichFreitext, setAbweichFreitext] = React.useState('');
  const [abweichFehler, setAbweichFehler] = React.useState(null);

  const oeffneWertansatz = () => {
    setWertansatz(gespeicherteAbweichung?.wertansatz ?? kaufpreis ?? '');
    setProtokoll(gespeicherteAbweichung?.protokollierterKaufpreis ?? '');
    setAbweichGrund(gespeicherteAbweichung?.grund ?? 'FAMILIENVERKAUF');
    setAbweichFreitext(gespeicherteAbweichung?.grundFreitext ?? '');
    setAbweichFehler(null);
    setWertansatzOffen(true);
  };

  const vorschau = kaufpreisAbweichung({
    wertansatz,
    protokollierterKaufpreis: protokoll,
    beglicheneKostenIst: formik.values?.finPurpose?.otherCosts?.settledCosts,
    fruehereDifferenz: gespeicherteAbweichung?.differenz
  });

  const speichereWertansatz = () => {
    if (vorschau.fehler) return setAbweichFehler(vorschau.fehler);
    if (grundNachWert(abweichGrund)?.freitext && !abweichFreitext.trim()) {
      return setAbweichFehler('Bitte den Grund im Freitextfeld beschreiben.');
    }
    anwenden([
      [kaufpreisPfad, vorschau.kaufpreisNeu],
      ['finPurpose.otherCosts.settledCosts', vorschau.beglicheneKostenNeu]
    ]);
    merkeInAkte(PFAD_KAUFPREIS_ABWEICHUNG, {
      wertansatz: Number(wertansatz),
      protokollierterKaufpreis: Number(protokoll),
      differenz: vorschau.differenz,
      grund: abweichGrund,
      grundFreitext: abweichFreitext.trim() || undefined,
      gesetztAm: new Date().toISOString()
    });
    setWertansatzOffen(false);
  };

  /* ── „Grunderwerbsteuer fällt regulär an" — Abfrage sauber schließen ───── */

  const grestRegulaer = () => {
    const felder = befreiungsFelder({ befreiung: BEFREIUNG.KEINE, regelSatz });
    anwenden([
      ['finPurpose.incidentalCosts.realEstateTransferTax.worth', felder.worth],
      ['finPurpose.incidentalCosts.realEstateTransferTax.unit', felder.unit]
    ]);
    merkeInAkte(PFAD_GREST_BEFREIUNG, {
      befreiung: BEFREIUNG.KEINE,
      befreiterAnteil: 0,
      regelSatz,
      angewandterSatz: felder.angewandterSatz,
      grund: null,
      gesetztAm: new Date().toISOString()
    });
    setAbfrageVersteckt(true);
  };

  const aktuelleGrest = grestEuro({ transferTax, kaufpreis });
  const grundListe = proAnsicht ? GRUENDE : GRUENDE_MIT_BEFREIUNG;

  return (
    <Box>
      {/* ── Einmalige Rückfrage, wenn keine Grunderwerbsteuer im Vorgang steht ── */}
      {abfrageNoetig && (
        <Alert severity="warning" icon={<Icon icon="tabler:alert-triangle" />} sx={{ mb: 2 }}>
          <AlertTitle sx={{ fontSize: '14px', fontWeight: 600 }}>
            Keine Grunderwerbsteuer im Vorgang
          </AlertTitle>
          <Typography as="p" sx={{ fontSize: '13px', mb: 1 }}>
            {importFinPurpose
              ? 'Aus dem Europace-Vorgang wurde keine Grunderwerbsteuer übernommen.'
              : 'Für diesen Vorgang ist keine Grunderwerbsteuer erfasst.'}{' '}
            Bitte einmalig festhalten, worin die Besonderheit besteht — sonst rechnet der
            Finanzbedarf mit einem Kapitalbedarf, den es so nicht gibt.
          </Typography>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button size="small" variant="contained" onClick={() => oeffneBefreiung()}>
              Familienverkauf
            </Button>
            {proAnsicht && (
              <Button size="small" variant="outlined" onClick={oeffneWertansatz}>
                Kaufpreis nach Wertansatz
              </Button>
            )}
            {proAnsicht && (
              <Button size="small" variant="outlined" onClick={() => setMietkaufOffen(true)}>
                Mietkauf
              </Button>
            )}
            <Button size="small" variant="text" onClick={grestRegulaer}>
              Fällt regulär an ({regelSatz} %)
            </Button>
          </Stack>
        </Alert>
      )}

      {/* ── Aktionsleiste ─────────────────────────────────────────────────── */}
      <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon icon="tabler:users-group" width={16} height={16} />}
          onClick={() => oeffneBefreiung()}>
          Familienverkauf
        </Button>
        {proAnsicht && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="tabler:scale" width={16} height={16} />}
            onClick={oeffneWertansatz}>
            Kaufpreis nach Wertansatz
          </Button>
        )}
        {proAnsicht && (
          /* Optionaler Prüfpunkt neben dem Familienverkauf (Martin 17.08.):
             Mietkauf-Kategorien inkl. Anteilsmietkauf — rendert Button, Chip
             und Dialog; schreibt über anwenden/merkeInAkte auf demselben Weg. */
          <MietkaufBlock
            formik={formik}
            kaufpreisPfad={kaufpreisPfad}
            regelSatz={regelSatz}
            anwenden={anwenden}
            merkeInAkte={merkeInAkte}
            offen={mietkaufOffen}
            setOffen={setMietkaufOffen}
          />
        )}

        {gespeicherteBefreiung?.befreiung === BEFREIUNG.VOLL && (
          <Chip
            size="small"
            color="success"
            variant="outlined"
            label={`Grunderwerbsteuer entfällt — ${grundLabel(
              gespeicherteBefreiung.grund,
              gespeicherteBefreiung.grundFreitext
            )}`}
          />
        )}
        {gespeicherteBefreiung?.befreiung === BEFREIUNG.TEIL && (
          <Chip
            size="small"
            color="info"
            variant="outlined"
            label={`Grunderwerbsteuer anteilig befreit: ${gespeicherteBefreiung.befreiterAnteil} % → ${gespeicherteBefreiung.angewandterSatz} % statt ${gespeicherteBefreiung.regelSatz} %`}
          />
        )}
        {gespeicherteAbweichung?.differenz > 0 && (
          <Chip
            size="small"
            color="info"
            variant="outlined"
            label={`Wertansatz: ${euroDe(gespeicherteAbweichung.differenz)} als bereits beglichen — ${grundLabel(
              gespeicherteAbweichung.grund,
              gespeicherteAbweichung.grundFreitext
            )}`}
          />
        )}
      </Stack>

      {/* ── Dialog: Grunderwerbsteuer-Befreiung ───────────────────────────── */}
      <Dialog
        open={befreiungOffen}
        onClose={() => setBefreiungOffen(false)}
        maxWidth="sm"
        fullWidth>
        <DialogTitle sx={{ fontSize: '17px' }}>Familienverkauf — Grunderwerbsteuer</DialogTitle>
        <DialogContent dividers>
          <Typography as="p" sx={{ fontSize: '13px', mb: 2 }}>
            Entfällt die Grunderwerbsteuer vollständig oder nur für einen Teil des Kaufpreises?
            Anteilig ist sie z. B., wenn die Eltern an Kind <em>und</em> Schwiegerkind verkaufen und
            nur der Anteil des eigenen Kindes befreit ist.
          </Typography>

          <FormControl sx={{ mb: 2 }}>
            <RadioGroup value={befreiung} onChange={(e) => setBefreiung(e.target.value)}>
              <FormControlLabel
                value={BEFREIUNG.VOLL}
                control={<Radio size="small" />}
                label="Vollständig — es fällt keine Grunderwerbsteuer an (0 €)"
              />
              <FormControlLabel
                value={BEFREIUNG.TEIL}
                control={<Radio size="small" />}
                label="Nur anteilig — ein Teil des Kaufpreises bleibt steuerpflichtig"
              />
            </RadioGroup>
          </FormControl>

          <Grid container spacing={2}>
            {befreiung === BEFREIUNG.TEIL && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="label4" mb={1} display="block">
                  Befreiter Anteil am Kaufpreis
                </Typography>
                <ZahlFeldSM
                  einheit="%"
                  dezimalstellen={2}
                  value={befreiterAnteil}
                  onValueChange={(z) => setBefreiterAnteil(z)}
                />
              </Grid>
            )}
            <Grid item xs={12} sm={befreiung === BEFREIUNG.TEIL ? 6 : 12}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Grund
              </Typography>
              <CsSelectSM
                className="border_0"
                fullWidth
                value={befreiungsGrund}
                renderValue={(w) => grundNachWert(w)?.label ?? ''}
                onChange={(e) => {
                  const wert = e.target.value;
                  setBefreiungsGrund(wert);
                  const vorschlag = grundNachWert(wert)?.grestBefreiung;
                  if (vorschlag && vorschlag !== BEFREIUNG.KEINE) setBefreiung(vorschlag);
                }}>
                {grundListe.map((g) => (
                  <MenuItem key={g.wert} value={g.wert} sx={{ whiteSpace: 'normal' }}>
                    <GrundOption grund={g} />
                  </MenuItem>
                ))}
              </CsSelectSM>
            </Grid>
            {grundNachWert(befreiungsGrund)?.freitext && (
              <Grid item xs={12}>
                <CsTextFieldSM
                  fullWidth
                  className="c_input border_0"
                  placeholder="Grund beschreiben"
                  value={befreiungFreitext}
                  onChange={(e) => setBefreiungFreitext(e.target.value)}
                />
              </Grid>
            )}
          </Grid>

          <GrundHinweis grundWert={befreiungsGrund} />

          <Box
            sx={{ mt: 2, p: 1.5, borderRadius: 1, backgroundColor: '#F3F4F6', fontSize: '13px' }}>
            <Typography as="p" sx={{ fontSize: '13px' }}>
              Regulärer Satz {regelSatz} %{plz ? ` (PLZ ${plz})` : ''} · bisher{' '}
              {euroDe(aktuelleGrest)} · neu{' '}
              <strong>
                {euroDe(
                  befreiung === BEFREIUNG.VOLL
                    ? 0
                    : (Number(kaufpreis) || 0) *
                        (befreiungsFelder({ befreiung, befreiterAnteil, regelSatz })
                          .angewandterSatz /
                          100)
                )}
              </strong>
            </Typography>
            <GesetzesAuszug norm={NORMEN.GREST_SATZ} />
          </Box>

          {befreiungFehler && (
            <Alert severity="error" sx={{ mt: 2, fontSize: '12.5px' }}>
              {befreiungFehler}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBefreiungOffen(false)}>Abbrechen</Button>
          <Button variant="contained" onClick={speichereBefreiung}>
            In Grunderwerbsteuer übernehmen
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Dialog: Kaufpreis nach Wertansatz (nur Pro) ────────────────────── */}
      <Dialog
        open={wertansatzOffen}
        onClose={() => setWertansatzOffen(false)}
        maxWidth="sm"
        fullWidth>
        <DialogTitle sx={{ fontSize: '17px' }}>Kaufpreis nach Wertansatz erfassen</DialogTitle>
        <DialogContent dividers>
          <Typography as="p" sx={{ fontSize: '13px', mb: 2 }}>
            Der Kaufpreis wird mit dem Wertansatz (Gutachten, easyValue, Bankwert) erfasst; die
            Differenz zum notariell protokollierten Preis wird als{' '}
            <em>davon bereits beglichene Kosten</em> ausgewiesen. Der Kapitalbedarf bleibt damit
            korrekt, obwohl im Vorgang der höhere Wert steht.
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Wertansatz (erfasster Kaufpreis)
              </Typography>
              <ZahlFeldSM value={wertansatz} onValueChange={(z) => setWertansatz(z)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Protokollierter Kaufpreis (notariell)
              </Typography>
              <ZahlFeldSM value={protokoll} onValueChange={(z) => setProtokoll(z)} />
            </Grid>
            <Grid item xs={12}>
              <Typography as="label" variant="label4" mb={1} display="block">
                Grund der abweichenden Erfassung
              </Typography>
              <CsSelectSM
                className="border_0"
                fullWidth
                value={abweichGrund}
                renderValue={(w) => grundNachWert(w)?.label ?? ''}
                onChange={(e) => setAbweichGrund(e.target.value)}>
                {GRUENDE.map((g) => (
                  <MenuItem key={g.wert} value={g.wert} sx={{ whiteSpace: 'normal' }}>
                    <GrundOption grund={g} />
                  </MenuItem>
                ))}
              </CsSelectSM>
            </Grid>
            {grundNachWert(abweichGrund)?.freitext && (
              <Grid item xs={12}>
                <CsTextFieldSM
                  fullWidth
                  className="c_input border_0"
                  placeholder="Grund beschreiben"
                  value={abweichFreitext}
                  onChange={(e) => setAbweichFreitext(e.target.value)}
                />
              </Grid>
            )}
          </Grid>

          <GrundHinweis grundWert={abweichGrund} />

          <Box
            sx={{ mt: 2, p: 1.5, borderRadius: 1, backgroundColor: '#F3F4F6', fontSize: '13px' }}>
            {vorschau.fehler ? (
              <Typography as="p" sx={{ fontSize: '13px' }}>
                {vorschau.fehler}
              </Typography>
            ) : (
              <Typography as="p" sx={{ fontSize: '13px' }}>
                Kaufpreis <strong>{euroDe(vorschau.kaufpreisNeu)}</strong> · Differenz{' '}
                <strong>{euroDe(vorschau.differenz)}</strong> → bereits beglichene Kosten{' '}
                <strong>{euroDe(vorschau.beglicheneKostenNeu)}</strong>
              </Typography>
            )}
          </Box>

          {abweichFehler && (
            <Alert severity="error" sx={{ mt: 2, fontSize: '12.5px' }}>
              {abweichFehler}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWertansatzOffen(false)}>Abbrechen</Button>
          <Button
            variant="contained"
            disabled={Boolean(vorschau.fehler)}
            onClick={speichereWertansatz}>
            Übernehmen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default FamilienverkaufBlock;
