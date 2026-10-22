// ─────────────────────────────────────────────────────────────────────────────
// ChildrenForm — kompakte Kind-Erfassung (Martin 04.08.2026: „außerdem riesiges
// feld, dass kann ruhig schmaler sein wie in diese anlage bitte beim erfassen,
// ergebnispräsentation schmal").
//
// Vorbild: Prototyp-Dialog „Kind erfassen" in
// C:\dev\easyhypo-cowork\public\easybaufi-workflow.html (openKindModal,
// Z. 12174–12262): Grid 1fr/1fr für Name + Geburtsdatum, Checkbox-Zeilen statt
// Radio-Blöcken, Kindergeld-Vorschauzeile am Fuß.
//
// ── Überarbeitung 30.09.2026 (Martin: „das nochmal grafisch überarbeiten.
//    Unterhaltseinkommen oder Unterhaltsverpflichtung fehlt außerdem
//    Kindernamen vor und Nachname …") ─────────────────────────────────────────
// EasyFin-Design: Standard-TextField-Labels (normale Schreibung, ≥ 14 px),
// sauberes 2-Spalten-Raster, Kindergeld als gut klickbare Auswahlkarte mit
// integrierter Vorschau statt Mini-Kästchen im Grauraster, Hinweise ruhig.
// Pro-Akte (`pro`): Vorname + Nachname getrennt, Auswahl „Unterhalt" inkl.
// Unterhaltsverpflichtung. Die Werte vorname/nachname/unterhaltArt/
// unterhaltBetrag sind reine Formularfelder — ChildSideBar überführt sie über
// kindErfassung.js in die Klassik-Felder bzw. die Pro-Zusatzquellen.
//
// KLASSIK-FELDUMFANG UNVERÄNDERT: name, dateOfBirth, childBenefit, ismaintenance,
// maintenance, referenceId.
// WERTE-KONVENTION UNVERÄNDERT: childBenefit/ismaintenance sind die Strings
// 'true'/'false', referenceId trägt 'false' oder die referenceId des
// Antragstellers (Riester-Kinderzulage).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Typography,
  IconButton,
  Stack,
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Tooltip,
  TextField,
  Button
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { serverDateFormat } from '@/utils/hepler';
import Translations from '@/layouts/components/Translations';
import moment from '@/utils/momentWithLocale';
import { InfoTip } from '@/pro/native/InfoTip';
import { HinweisBox } from '@/pro/native/SectionMap';
import { UNTERHALT_ART, nameTeilen } from '@/pro/native/module/income-calculators/ChildRegistration';

// Erklärtexte wörtlich aus dem Prototyp-Dialog (identisch zu KindergeldBlock).
const INFO_KG =
  'Kindergeld steht zu: bis 18 Jahre. Bis 25 Jahre wenn in Ausbildung/Studium. Bei Behinderung unbegrenzt. KEINE separate Zahlung für Beamte – diese erhalten Familienzuschlag über Bezüge.';
const INFO_UNTERHALT =
  'Unterhaltseinkommen, das FÜR dieses Kind eingeht (z. B. vom anderen Elternteil). Eigene Unterhaltszahlungen gehören in die Ausgaben.';
const INFO_RIESTER =
  'Kinderzulage für Riester: 300 € pro Jahr für Kinder die ab 2008 geboren sind, 185 € für ältere Kinder. Nur wenn ein Elternteil einen förderfähigen Riestervertrag hat.';

/** 'true'/'false'-Strings der Suite ⇄ Checkbox-Zustand. */
const istAn = (v) => v === true || v === 'true';
const alsWert = (an) => (an ? 'true' : 'false');

/** Primärblau der Suite (FARBE.primaer). */
const BLAU = '#0177b3';

function ChildrenForm({ formik, kgVorschau, pro = false, onAbbrechen }) {
  const { applicantData } = useAuth();
  const werte = formik.values ?? {};

  const switchHandler = (key, value) => {
    formik.setFieldValue(key, value);
  };

  const at1Ref = applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId;
  const at2Ref = applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId;
  const kgAn = istAn(werte?.childBenefit);
  const unterhaltArt = werte?.unterhaltArt ?? UNTERHALT_ART.kein;
  /** Abweichung zum Importstand (Drittsystem) je Feld. */
  const abweichend = (feld) =>
    Boolean(werte?.isDifferent && werte?.[feld] !== werte?.thirdPartyData?.[feld]);

  // Namens-Abweichung in Pro: der Importname wird beim Übernehmen geteilt.
  const nameUebernehmen = (_key, wert) => {
    if (!pro) return switchHandler('name', wert);
    const { vorname, nachname } = nameTeilen(wert);
    switchHandler('vorname', vorname);
    switchHandler('nachname', nachname);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {/* Schmales Formular (Prototyp-Maß ~460 px) statt voller Spaltenbreite. */}
      <Box maxWidth={460}>
        <Grid container spacing={2}>
          {/* ── Name: in Pro getrennt, in Klassik EIN Feld (EP2-Parität) ── */}
          {pro ? (
            <>
              <Grid item xs={12} sm={6}>
                <DiffHinweis
                  aktiv={abweichend('name')}
                  daten={werte?.thirdPartyData?.name}
                  name="name"
                  action={nameUebernehmen}
                />
                <TextField
                  size="small"
                  fullWidth
                  label="Vorname"
                  name="vorname"
                  value={werte?.vorname ?? ''}
                  onChange={formik.handleChange}
                  error={formik.touched.vorname && Boolean(formik.errors.vorname)}
                  helperText={formik.touched.vorname && formik.errors.vorname}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  size="small"
                  fullWidth
                  label="Nachname"
                  name="nachname"
                  value={werte?.nachname ?? ''}
                  onChange={formik.handleChange}
                />
              </Grid>
            </>
          ) : (
            <Grid item xs={12}>
              <DiffHinweis
                aktiv={abweichend('name')}
                daten={werte?.thirdPartyData?.name}
                name="name"
                action={nameUebernehmen}
              />
              <TextField
                size="small"
                fullWidth
                type="text"
                label={<Translations text="HOUSEHOLD.NAME" />}
                name="name"
                value={werte?.name ?? ''}
                onChange={formik.handleChange}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />
            </Grid>
          )}

          {/* ── Geburtsdatum + Riester-Kinderzulage ─────────────────────── */}
          <Grid item xs={12} sm={6}>
            <DiffHinweis
              aktiv={abweichend('dateOfBirth')}
              daten={werte?.thirdPartyData?.dateOfBirth}
              name="dateOfBirth"
              action={switchHandler}
            />
            <TextField
              size="small"
              fullWidth
              type="date"
              label={<Translations text="HOUSEHOLD.DOB" />}
              InputLabelProps={{ shrink: true }}
              name="dateOfBirth"
              value={serverDateFormat(werte?.dateOfBirth)}
              onChange={formik.handleChange}
              inputProps={{
                max: moment().format('YYYY-MM-DD')
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <DiffHinweis
              aktiv={abweichend('referenceId')}
              daten={werte?.thirdPartyData?.referenceId}
              name="referenceId"
              action={switchHandler}
            />
            <TextField
              select
              size="small"
              fullWidth
              label={
                <Box component="span">
                  <Translations text="HOUSEHOLD.CHILD_ALLOWNACE" />
                  <InfoTip text={INFO_RIESTER} />
                </Box>
              }
              name="referenceId"
              value={werte?.referenceId || 'false'}
              onChange={formik.handleChange}>
              <MenuItem value="false">Keine</MenuItem>
              {at1Ref ? (
                <MenuItem value={at1Ref}>
                  <Translations text="APPLICANT1" />
                </MenuItem>
              ) : null}
              {at2Ref ? (
                <MenuItem value={at2Ref}>
                  <Translations text="APPLICANT2" />
                </MenuItem>
              ) : null}
            </TextField>
          </Grid>

          {/* ── Kindergeld: gut klickbare Auswahlkarte mit Vorschau ─────────
              Betrag aus dem Rechenkern (einkommenRechnen.KG_STANDARD /
              KG_BEAMTER — NICHT hartcodiert, kommt über kgVorschau). ──────── */}
          <Grid item xs={12}>
            <Box
              sx={{
                border: '1px solid',
                borderColor: abweichend('childBenefit')
                  ? '#FF9F43'
                  : kgAn
                    ? 'primary.main'
                    : 'var(--ef-rahmen)',
                borderRadius: '6px',
                backgroundColor: kgAn ? 'rgba(1, 119, 179, 0.04)' : 'var(--ef-karte)',
                px: 1.5,
                py: 0.75
              }}>
              <FormControlLabel
                sx={{ m: 0, width: '100%', alignItems: 'flex-start' }}
                control={
                  <Checkbox
                    name="childBenefit"
                    checked={kgAn}
                    onChange={(e) => switchHandler('childBenefit', alsWert(e.target.checked))}
                    sx={{ mt: '-2px' }}
                  />
                }
                label={
                  <Box pt={0.75}>
                    <Typography fontSize={15} fontWeight={600} color="var(--ef-tinte)">
                      <Translations text="HOUSEHOLD.CILD_BENIFIT" /> berechtigt
                      <InfoTip text={INFO_KG} />
                    </Typography>
                    {kgVorschau ? (
                      <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.25}>
                        {kgAn ? (
                          <>
                            Als <strong>{kgVorschau.rang}. Kind</strong> →{' '}
                            <strong style={{ color: BLAU }}>{kgVorschau.betrag} € / Monat</strong> (
                            {kgVorschau.typ})
                          </>
                        ) : (
                          'Ohne Kindergeld-Berechtigung wird kein Betrag angesetzt.'
                        )}
                      </Typography>
                    ) : null}
                  </Box>
                }
              />
            </Box>
            {kgVorschau?.hinweis ? (
              <HinweisBox ton="warnung" mt={1} mb={0}>
                {kgVorschau.hinweis}
              </HinweisBox>
            ) : null}
          </Grid>

          {/* ── Unterhalt: kein / Einkommen / (Pro) Verpflichtung ─────────── */}
          <Grid item xs={12}>
            <DiffHinweis
              aktiv={abweichend('maintenance')}
              daten={werte?.thirdPartyData?.maintenance}
              name="maintenance"
              action={(_key, wert) => {
                switchHandler('unterhaltArt', UNTERHALT_ART.einkommen);
                switchHandler('unterhaltBetrag', wert ?? '');
              }}
            />
            <TextField
              select
              size="small"
              fullWidth
              label={
                <Box component="span">
                  Unterhalt
                  <InfoTip text={INFO_UNTERHALT} />
                </Box>
              }
              name="unterhaltArt"
              value={unterhaltArt}
              onChange={(e) => {
                switchHandler('unterhaltArt', e.target.value);
                if (e.target.value === UNTERHALT_ART.kein) switchHandler('unterhaltBetrag', '');
              }}
              SelectProps={{
                renderValue: (w) =>
                  w === UNTERHALT_ART.einkommen
                    ? 'Unterhaltseinkommen'
                    : w === UNTERHALT_ART.verpflichtung
                      ? 'Unterhaltsverpflichtung'
                      : 'Kein Unterhalt'
              }}>
              <MenuItem value={UNTERHALT_ART.kein}>Kein Unterhalt</MenuItem>
              <MenuItem value={UNTERHALT_ART.einkommen} sx={{ whiteSpace: 'normal' }}>
                <Box>
                  <Typography fontSize={14} fontWeight={600}>
                    Unterhaltseinkommen
                  </Typography>
                  <Typography fontSize={13} color="var(--ef-text-leise)">
                    Kind lebt im Haushalt, Unterhalt wird empfangen
                  </Typography>
                </Box>
              </MenuItem>
              {pro ? (
                <MenuItem value={UNTERHALT_ART.verpflichtung} sx={{ whiteSpace: 'normal' }}>
                  <Box>
                    <Typography fontSize={14} fontWeight={600}>
                      Unterhaltsverpflichtung
                    </Typography>
                    <Typography fontSize={13} color="var(--ef-text-leise)">
                      Antragsteller zahlt Unterhalt
                    </Typography>
                  </Box>
                </MenuItem>
              ) : null}
            </TextField>
          </Grid>
          {unterhaltArt !== UNTERHALT_ART.kein ? (
            <Grid item xs={12} sm={6}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="Betrag / Monat"
                name="unterhaltBetrag"
                inputProps={{ min: 0 }}
                InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
                value={werte?.unterhaltBetrag ?? ''}
                onChange={formik.handleChange}
              />
            </Grid>
          ) : null}
          {unterhaltArt === UNTERHALT_ART.verpflichtung ? (
            <Grid item xs={12}>
              <HinweisBox ton="info" icon="tabler:scale" mb={0}>
                Wird als Kindesunterhalt unter „Unterhaltsverpflichtungen&ldquo; (Ausgaben der
                Vermögensbilanz) geführt — Empfänger: Name und Geburtsdatum des Kindes.
              </HinweisBox>
            </Grid>
          ) : null}
        </Grid>

        <Stack direction="row" justifyContent="flex-end" gap={1} mt={2.5}>
          {onAbbrechen ? (
            <Button onClick={onAbbrechen} sx={{ textTransform: 'none', fontSize: 14 }}>
              Abbrechen
            </Button>
          ) : null}
          <Button
            variant="contained"
            type="submit"
            startIcon={<Icon icon="tabler:device-floppy" width={18} />}
            sx={{ textTransform: 'none', fontSize: 14 }}>
            <Translations text="COMMON.SAVE" />
          </Button>
        </Stack>
      </Box>
    </form>
  );
}

export default ChildrenForm;

/**
 * Abweichung zum Importstand: rote Zeile über dem Feld mit Tooltip
 * „Unterschied: …" und Übernehmen-Schalter (Verhalten wie bisher WithToolTip,
 * das Feldlabel selbst sitzt jetzt im TextField).
 */
const DiffHinweis = ({ aktiv, action, daten, name }) => {
  const { applicantData } = useAuth();
  if (!aktiv) return null;

  const anzeige =
    name === 'referenceId'
      ? applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId === daten
        ? 'Antragsteller 1'
        : applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId === daten
          ? 'Antragsteller 2'
          : ''
      : daten;

  return (
    <Tooltip
      placement="top-start"
      title={
        <Stack direction="row" gap={2} alignItems="center">
          <Typography as="p" color="common.white" fontSize={14}>
            Unterschied: {String(anzeige ?? '')}
          </Typography>
          <IconButton size="small" onClick={() => action(name, daten)}>
            <Icon icon="icon-park-outline:switch" color="#fff" />
          </IconButton>
        </Stack>
      }
      arrow>
      <Stack direction="row" alignItems="center" gap={0.75} mb={0.75} sx={{ cursor: 'help' }}>
        <Icon icon="ic:sharp-info" color="#f00" />
        <Typography fontSize={14} color="#f00">
          Abweichung zum Importstand
        </Typography>
      </Stack>
    </Tooltip>
  );
};

// import React from 'react';
// import {
//   Typography,
//   IconButton,
//   Stack,
//   Box,
//   FormControl,
//   RadioGroup,
//   FormControlLabel,
//   Radio,
//   Tooltip,
//   TextField,
//   Button
// } from '@mui/material';
// // import { TextField } from '@/@core/components/styledComponents';
// import { Icon } from '@iconify/react';
// import { useAuth } from '@/hooks/useAuth';
// import { serverDateFormat } from '@/utils/hepler';
// import Translations from '@/layouts/components/Translations';
// import moment from '@/utils/momentWithLocale';

// function ChildrenForm({ formik }) {
//   const { applicantData, importData } = useAuth();
//   let item = {};

//   const setChildValue = () => {};

//   const switchHandler = (key, value) => {
//     formik.setFieldValue(key, value);
//   };
//   return (
//     <form onSubmit={formik.handleSubmit}>
//       <Box mb={4}>
//         <WithToolTip
//           label={<Translations text="HOUSEHOLD.NAME" />}
//           action={switchHandler}
//           data={formik.values?.thirdPartyData?.name}
//           isDifferent={
//             formik.values?.isDifferent &&
//             formik.values?.name !== formik.values?.thirdPartyData?.name
//           }
//           name="name"
//         />

//         <TextField
//           size="small"
//           fullWidth
//           type="text"
//           className={`border_0 c_input w-100 ${
//             item.isDifferent && item?.name !== item?.thirdPartyData?.name ? 'diffrence' : ''
//           }`}
//           name="name"
//           value={formik.values?.name}
//           onChange={formik.handleChange}
//           error={formik.touched.name && Boolean(formik.errors.name)}
//           helperText={formik.touched.name && formik.errors.name}
//         />
//       </Box>
//       <Box mb={4}>
//         <WithToolTip
//           label={<Translations text="HOUSEHOLD.DOB" />}
//           action={switchHandler}
//           data={formik.values?.thirdPartyData?.dateOfBirth}
//           isDifferent={
//             formik.values?.isDifferent &&
//             formik.values?.dateOfBirth !== formik.values?.thirdPartyData?.dateOfBirth
//           }
//           name="dateOfBirth"
//         />

//         <TextField
//           size="small"
//           fullWidth
//           type="date"
//           className={`border_0 c_input w-100 ${
//             item.isDifferent && item?.dateOfBirth !== item?.thirdPartyData?.dateOfBirth
//               ? 'diffrence'
//               : ''
//           }`}
//           name="dateOfBirth"
//           value={serverDateFormat(formik.values?.dateOfBirth)}
//           onChange={formik.handleChange}
//           inputProps={{
//             max: moment().format('YYYY-MM-DD')
//           }}
//         />
//       </Box>
//       <Box mb={4}>
//         <WithToolTip
//           label={<Translations text="HOUSEHOLD.CILD_BENIFIT" />}
//           action={switchHandler}
//           data={formik.values?.thirdPartyData?.childBenefit}
//           isDifferent={
//             formik.values?.isDifferent &&
//             formik.values?.childBenefit !== formik.values?.thirdPartyData?.childBenefit
//           }
//           name="childBenefit"
//         />

//         <FormControl fullWidth>
//           <RadioGroup
//             row
//             aria-labelledby="demo-row-radio-buttons-group-label"
//             name={`childBenefit`}
//             className={`${
//               item.isDifferent && item?.childBenefit !== item?.thirdPartyData?.childBenefit
//                 ? 'diffrence'
//                 : ''
//             }`}
//             value={formik.values?.childBenefit || false}
//             onChange={formik.handleChange}>
//             <FormControlLabel
//               sx={{ fontSize: '14px' }}
//               value={false}
//               control={<Radio />}
//               label={<Translations text="COMMON.NO_S" />}
//             />
//             <FormControlLabel
//               sx={{ fontSize: '14px' }}
//               value={true}
//               control={<Radio />}
//               label={<Translations text="COMMON.YES" />}
//             />
//           </RadioGroup>
//         </FormControl>
//       </Box>
//       <Box mb={4}>
//         <WithToolTip
//           label={<Translations text="HOUSEHOLD.MAINTENAINCE_INCOME" />}
//           action={switchHandler}
//           data={formik.values?.maintenance}
//           isDifferent={false}
//           name="ismaintenance"
//         />

//         <FormControl fullWidth>
//           <RadioGroup
//             row
//             aria-labelledby="demo-row-radio-buttons-group-label"
//             className={`${
//               item.isDifferent && item?.maintenance !== item?.thirdPartyData?.maintenance
//                 ? 'diffrence'
//                 : ''
//             }`}
//             name={`ismaintenance`}
//             value={formik.values?.ismaintenance || formik.values?.maintenance || false}
//             onChange={(e) => {
//               formik.handleChange(e);
//               formik.setFieldValue('maintenance', false);
//             }}>
//             <FormControlLabel
//               sx={{ fontSize: '14px' }}
//               // checked={formik.values.ismaintenance === false ? true : false}
//               value={false}
//               defaultChecked
//               control={<Radio />}
//               label={<Translations text="COMMON.NO_S" />}
//             />
//             <FormControlLabel
//               sx={{ fontSize: '14px' }}
//               checked={
//                 formik.values?.maintenance || formik.values?.ismaintenance === 'true' ? true : false
//               }
//               value={true}
//               control={<Radio />}
//               label={<Translations text="COMMON.YES" />}
//             />
//           </RadioGroup>
//         </FormControl>
//       </Box>

//       {(formik.values.ismaintenance === 'true' || formik.values?.maintenance) && (
//         <Box mb={4}>
//           <WithToolTip
//             label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />}
//             action={switchHandler}
//             data={formik.values?.thirdPartyData?.maintenance}
//             isDifferent={
//               formik.values?.isDifferent &&
//               formik.values?.maintenance !== formik.values?.thirdPartyData?.maintenance
//             }
//             name="maintenance"
//           />

//           <TextField
//             size="small"
//             fullWidth
//             type="number"
//             className={`border_0 c_input ${
//               item.isDifferent && item?.maintenance !== item?.thirdPartyData?.maintenance
//                 ? 'diffrence'
//                 : ''
//             }`}
//             name="maintenance"
//             value={formik.values?.maintenance}
//             onChange={formik.handleChange}
//           />
//         </Box>
//       )}
//       <Box mb={4}>
//         <WithToolTip
//           label={<Translations text="HOUSEHOLD.CHILD_ALLOWNACE" />}
//           action={switchHandler}
//           data={formik.values?.thirdPartyData?.referenceId}
//           isDifferent={
//             formik.values?.isDifferent &&
//             formik.values?.referenceId !== formik.values?.thirdPartyData?.referenceId
//           }
//           name="referenceId"
//         />

//         <FormControl fullWidth>
//           <RadioGroup
//             aria-labelledby="demo-row-radio-buttons-group-label"
//             className={` ${
//               item.isDifferent && item?.referenceId !== item?.thirdPartyData?.referenceId
//                 ? 'diffrence'
//                 : ''
//             }`}
//             name={`referenceId`}
//             value={formik.values?.referenceId || false}
//             onChange={formik.handleChange}>
//             <FormControlLabel
//               sx={{ fontSize: '14px' }}
//               value={false}
//               control={<Radio />}
//               label={<Translations text="COMMON.NO_S" />}
//             />
//             <FormControlLabel
//               sx={{ fontSize: '14px' }}
//               value={applicantData.households?.['0'].applicants?.firstApplicant?.referenceId}
//               control={<Radio />}
//               label={<Translations text="APPLICANT1" />}
//             />
//             {applicantData.households?.['0'].applicants?.secondApplicant?.referenceId && (
//               <FormControlLabel
//                 sx={{ fontSize: '14px' }}
//                 value={applicantData.households?.['0'].applicants?.secondApplicant?.referenceId}
//                 control={<Radio />}
//                 label={<Translations text="APPLICANT2" />}
//               />
//             )}
//           </RadioGroup>
//         </FormControl>
//       </Box>
//       <Box mt={5} textAlign="right">
//         <Button variant="contained" type="submit">
//           <Translations text="COMMON.SAVE" />
//         </Button>
//       </Box>
//     </form>
//   );
// }

// export default ChildrenForm;

// const WithToolTip = ({ action, data, name, isDifferent, label, index }) => {
//   const { applicantData, importData } = useAuth();
//   return (
//     <>
//       {isDifferent ? (
//         <Tooltip
//           placement="top-start"
//           title={
//             <Stack direction="row" gap={2} alignItems="center">
//               <Typography as="p" color="common.white" variant="label4">
//                 Unterschied:{' '}
//                 {name === 'referenceId'
//                   ? applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId ===
//                     data
//                     ? 'Antragsteller 1'
//                     : applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId ===
//                         data
//                       ? 'Antragsteller 2'
//                       : ''
//                   : data}
//               </Typography>
//               {name === 'ismaintenance' ? (
//                 <IconButton size="small" onClick={() => action(name, data)}>
//                   <Icon icon="icon-park-outline:switch" color="#fff" />
//                 </IconButton>
//               ) : (
//                 <IconButton size="small" onClick={() => action(name, data)}>
//                   <Icon icon="icon-park-outline:switch" color="#fff" />
//                 </IconButton>
//               )}
//             </Stack>
//           }
//           arrow>
//           <Stack direction="row" alignItems={'start'} gap={2}>
//             <Typography
//               as="label"
//               variant="label1"
//               mb={1}
//               style={{
//                 color: '#f00'
//               }}>
//               <Typography as="p" variant="label1" mb={2}>
//                 {label}
//               </Typography>
//             </Typography>
//             <Icon icon="ic:sharp-info" color="#f00" />
//           </Stack>
//         </Tooltip>
//       ) : (
//         <>
//           <Typography as="p" variant="label1" mb={2}>
//             {label}
//           </Typography>
//         </>
//       )}
//     </>
//   );
// };
