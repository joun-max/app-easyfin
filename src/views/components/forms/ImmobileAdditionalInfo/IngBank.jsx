import { CsSelectSM, CsTextAreaSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { styled } from '@mui/material/styles';
import {
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
  Typography,
  Box,
  TextField,
  FormGroup,
  Checkbox,
  FormControlLabel,
  RadioGroup,
  Radio
} from '@mui/material';
import get from 'lodash/get';
import React, { useState, useEffect } from 'react';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { newMerge, serverDateFormat } from '@/utils/hepler';
import {
  BuildingFurnishingEnum,
  floorOptionsENUM,
  IdCardTypeEnum,
  ImmobilientypEnum,
  industriesMHBEnum
} from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';
import Bank1 from '@/images/providers/img.svg';
import Image from 'next/image';
import { Icon } from '@iconify/react';

const IngBank = ({ submitForms, setSubmitForms }) => {
  const [expanded, setExpanded] = React.useState('');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo =
    applicantData?.financeObject?.immobilie?.additionalInformation
      ?.additionalInformationProProductProvider &&
    applicantData?.financeObject?.immobilie?.additionalInformation?.additionalInformationProProductProvider.find(
      (item) => item?.['@type'] === 'ZUSATZANGABEN_IMMOBILIE_ING'
    );
  const innerObject = {
    modernized: true,
    modernizeDegree: ''
  };

  const textobject = {
    yearOfModernization: '',
    nuclearRemediation: true
  };

  const initalState = {
    '@type': 'ZUSATZANGABEN_IMMOBILIE_ING',
    collateralObject: {
      '@type':
        applicantData?.financeObject?.immobilie?.typ?.['@type'] ===
        ImmobilientypEnum.EIGENTUMSWOHNUNG
          ? 'ING_EIGENTUMSWOHNUNG'
          : applicantData?.financeObject?.immobilie?.typ?.['@type'] ===
              ImmobilientypEnum.BAUGRUNDSTUECK
            ? 'ING_GRUNDSTUECK'
            : 'ING_HAUS',
      build: {
        developmentFinancing: undefined,
        elevatorAvailable: undefined,
        equipment: undefined,
        basementExtension: undefined,
        shortExtension: undefined,
        modernization: {
          badWc: undefined,
          floorWallStairs: undefined,
          dach: undefined,
          window: undefined,
          CentralHeating: undefined,
          nuclearRemediation: undefined,
          roomLayout: undefined,
          electricityWasteWaterRadiator: undefined,
          thermalInsulation: undefined
        }
      },
      floor: undefined
    }
  };

  const formik = useFormik({
    initialValues: AddInfo ? AddInfo : initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const checkboxHandler = (name, checkValue) => {
    if (name && checkValue) {
      if (name === 'collateralObject.build.modernization.nuclearRemediation') {
        formik.setFieldValue(name, textobject);
      } else {
        formik.setFieldValue(name, innerObject);
      }
    } else {
      formik.setFieldValue(name, undefined);
    }
  };

  const handleSubmit = (values) => {
    console.log(values);
    setApplicantData((prevState) => {
      const existingProviders =
        prevState.financeObject?.immobilie?.additionalInformation
          ?.additionalInformationProProductProvider || [];

      return {
        ...prevState,
        financeObject: {
          ...prevState.financeObject,
          immobilie: {
            ...prevState.financeObject?.immobilie,
            additionalInformation: {
              ...(prevState.financeObject?.immobilie?.additionalInformation || {}),
              additionalInformationProProductProvider: [...existingProviders, values]
            }
          }
        }
      };
    });
  };

  useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    formik.submitForm();
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <>
      {console.log('AddInfo', AddInfo)}
      <Accordion expanded={expanded === 'panel1'} onChange={handleChange('panel1')}>
        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
          <Box
            sx={{
              marginLeft: '8px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 2
            }}>
            <Image src={Bank1} width={20} height={20} alt="bank_one" />
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
          <form onSubmit={formik.handleSubmit}>
            <Typography as="p" variant="label3" mb={4}>
              Basisangaben
            </Typography>
            <Box style={{ background: '#f4f2f2', padding: '14px' }}>
              <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
                {['NEUBAU'].includes(applicantData?.financeRequirement?.finPurpose?.['@type']) && (
                  <>
                    <Grid item xs={12} sm={3}>
                      <Typography as="p" variant="label3">
                        Aufbaufinanzierung
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={9}>
                      <FormControl>
                        <FormControlLabel
                          control={
                            <Checkbox
                              size="small"
                              sx={{ padding: '1px 8px', alignItems: 'start' }}
                              name="collateralObject.build.developmentFinancing"
                              value={formik.values?.collateralObject?.build?.developmentFinancing}
                              onChange={(e) =>
                                formik.setFieldValue(
                                  'collateralObject.build.developmentFinancing',
                                  e.target.checked === true
                                )
                              }
                            />
                          }
                          label="  Das Grundstück wurde von der ING vorab finanziert und die Finanzierung dient
                        zur Errichtung eines Gebäudes."
                        />
                      </FormControl>
                    </Grid>
                  </>
                )}
                <Grid item xs={12} sm={3}>
                  <Typography as="p" variant="label3">
                    Ausstattung
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={9}>
                  <FormControl>
                    <RadioGroup
                      aria-labelledby="demo-radio-buttons-group-label"
                      name="collateralObject.build.equipment"
                      value={formik.values?.collateralObject?.build?.equipment}
                      onChange={formik.handleChange}>
                      <FormControlLabel value="STANDARD" control={<Radio />} label="Standard" />
                      <FormControlLabel value="GEHOBEN" control={<Radio />} label="Gehoben" />
                      <FormControlLabel
                        value="UEBERDURCHSCHNITT"
                        control={<Radio />}
                        label="überdurchschnittlich"
                      />
                    </RadioGroup>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={3}>
                  <Typography as="p" variant="label3">
                    Aufzug
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={9}>
                  <FormControl>
                    <Typography as="p" variant="label4" mb={1}>
                      Aufzug vorhanden?
                    </Typography>
                    <RadioGroup
                      row
                      name="collateralObject.build.developmentFinancing"
                      value={formik.values?.collateralObject?.build?.developmentFinancing}
                      onChange={formik.handleChange}>
                      <FormControlLabel value={true} control={<Radio />} label="Ja" />
                      <FormControlLabel value={false} control={<Radio />} label="Nein" />
                    </RadioGroup>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
            {applicantData?.financeObject?.immobilie?.typ?.['@type'] ===
              ImmobilientypEnum.EIGENTUMSWOHNUNG && (
              <Box>
                <Typography as="p" variant="label2" mt={3} mb={1}>
                  Eigentumswohnung
                </Typography>
                <Box style={{ background: '#f4f2f2', padding: '14px' }}>
                  <Grid container spacing={4}>
                    <Grid item xs={12} sm={4}>
                      <Typography as="p" variant="label4">
                        Geschoss
                      </Typography>
                      <FormControl size="">
                        <CsSelectSM
                          name="collateralObject.floor"
                          value={formik.values?.collateralObject?.floor}
                          onChange={formik.handleChange}>
                          {Object.keys(floorOptionsENUM).map((item) => {
                            return <MenuItem value={item}>{floorOptionsENUM[item]}</MenuItem>;
                          })}
                        </CsSelectSM>
                      </FormControl>
                    </Grid>
                  </Grid>
                </Box>
              </Box>
            )}
            {[
              'KAUF',
              'MODERNISIERUNG_UMBAU_ANBAU',
              'ANSCHLUSSFINANZIERUNG',
              'KAPITALBESCHAFFUNG'
            ].includes(applicantData?.financeRequirement?.finPurpose?.['@type']) && (
              <Box>
                <Typography as="" variant="label2" mt={3} mb={1}>
                  Umfang der bereits durchgeführten oder anstehenden Modernisierungen
                </Typography>
                <Box style={{ background: '#f4f2f2', padding: '14px' }}>
                  <Grid container spacing={4}>
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.nuclearRemediation"
                      label="Kernsanierung"
                      formik={formik}
                      type={'text'}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.floorWallStairs"
                      label="Bodenbeläge, Wandbekleidung oder Treppenhaus"
                      formik={formik}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.badWc"
                      label="Bäder und WCs, Fliesen oder Sanitärobjekte"
                      formik={formik}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.CentralHeating"
                      label="Heizung (Brenner, ggf. Kessel)"
                      formik={formik}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.electricityWasteWaterRadiator"
                      label="Strom, (Ab-) Wasser, Heizungsleitung oder Heizkörper"
                      formik={formik}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.window"
                      label="Fenster (Rahmen oder Isolierung)"
                      formik={formik}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.thermalInsulation"
                      label="FWärmedämmung"
                      formik={formik}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.dach"
                      label="Dach (Eindeckung oder Wärmedämmung)"
                      formik={formik}
                    />
                    <FormComponent
                      checkboxHandler={checkboxHandler}
                      name="collateralObject.build.modernization.roomLayout"
                      label="Raumaufteilung (Grundriss, Zimmergrößen)"
                      formik={formik}
                    />
                  </Grid>
                </Box>
              </Box>
            )}
          </form>
        </AccordionDetails>
      </Accordion>
    </>
  );
};

export default IngBank;

const FormComponent = ({ checkboxHandler, formik, label, name, type }) => {
  return (
    <>
      <Grid item xs={12} sm={7}>
        <FormGroup>
          <FormControlLabel
            sx={{ fontSize: '12px' }}
            control={
              <Checkbox
                size="small"
                name={name}
                checked={get(formik.values, name) !== undefined}
                onChange={(e) => checkboxHandler(name, e.target.checked)}
              />
            }
            label={label}
          />
        </FormGroup>
      </Grid>

      <Grid item xs={12} sm={5}>
        {type !== 'text' ? (
          <>
            {get(formik.values, name) && (
              <FormControl>
                <Typography as="p" variant="label4">
                  Grad
                </Typography>
                <CsSelectSM
                  name={`${name}.modernizeDegree`}
                  value={get(formik.values, name)?.modernizeDegree}
                  onChange={formik.handleChange}>
                  <MenuItem>
                    <Translations text="COMMON.SELECT" />
                  </MenuItem>
                  <MenuItem value="TEILWEISE">teilweise</MenuItem>
                  <MenuItem value="KOMPLETT">komplett</MenuItem>
                </CsSelectSM>
              </FormControl>
            )}
          </>
        ) : (
          <>
            {get(formik.values, name) && (
              <FormControl>
                <Typography as="p" variant="label4">
                  Kernsanierung im Jahr:
                </Typography>
                <CsTextFieldSM
                  name={`${name}.yearOfModernization`}
                  value={get(formik.values, name)?.yearOfModernization}
                  onChange={(e) => {
                    const inputValue = e.target.value;
                    // Allow only up to 4 digits
                    if (inputValue.length <= 4) {
                      formik.handleChange(e);
                    }
                  }}
                  inputProps={{
                    min: 1000,
                    max: 9999,
                    maxLength: 4 // Might not restrict on type="number" in all browsers
                  }}
                />
              </FormControl>
            )}
          </>
        )}
      </Grid>
    </>
  );
};

const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  '&:not(:last-child)': {
    borderBottom: 0
  },
  '&::before': {
    display: 'none'
  }
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<Icon icon="ph:plus-bold" width="1.2em" height="1.2em" />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, .05)' : 'rgba(0, 0, 0, .03)',
  flexDirection: 'row-reverse',
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(90deg)'
  },
  '& .MuiAccordionSummary-content': {
    marginLeft: theme.spacing(1)
  }
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: '1px solid rgba(0, 0, 0, .125)'
}));
