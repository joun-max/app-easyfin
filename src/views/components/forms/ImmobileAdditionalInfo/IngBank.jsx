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
      (item) => item['@type'] === 'ZUSATZANGABEN_IMMOBILIE_ING'
    );
  const innerObject = {
    grade: '',
    year: ''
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
          badWc: {
            modernized: undefined,
            modernizeDegree: undefined
          },
          floorWallStairs: {
            modernized: undefined,
            modernizeDegree: undefined
          },
          dach: {
            modernized: undefined,
            modernizeDegree: undefined
          },
          window: {
            modernized: undefined,
            modernizeDegree: undefined
          },
          CentralHeating: {
            modernized: undefined,
            modernizeDegree: undefined
          },
          nuclearRemediation: {
            yearOfModernization: undefined,
            nuclearRemediation: undefined
          },
          roomLayout: {
            modernized: undefined,
            modernizeDegree: undefined
          },
          electricityWasteWaterRadiator: {
            modernized: undefined,
            modernizeDegree: undefined
          },
          thermalInsulation: {
            modernized: undefined,
            modernizeDegree: undefined
          }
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
      formik.setFieldValue(name, innerObject);
    } else {
      formik.setFieldValue(name, undefined);
    }
  };

  const handleSubmit = (values) => {
    setApplicantData((prevState) => ({
      ...prevState,
      financeObject: {
        ...prevState.financeObject,
        immobilie: {
          ...prevState.financeObject?.immobilie,
          additionalInformation: {
            ...prevState?.immobilie?.additionalInformation,
            modernization: {
              ...prevState?.immobilie?.additionalInformation?.modernization,
              ...values
            }
          }
        }
      }
    }));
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
                      name="collateralObject.build.elevatorAvailable"
                      value={formik.values?.collateralObject?.build?.elevatorAvailable}
                      onChange={formik.handleChange}>
                      <FormControlLabel value={true} control={<Radio />} label="Ja" />
                      <FormControlLabel value={false} control={<Radio />} label="Nein" />
                    </RadioGroup>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
            <Box>
              <Typography as="p" variant="label2">
                Eigentumswohnung
              </Typography>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={4}>
                  <Typography as="p" variant="label4">
                    Geschoss
                  </Typography>
                  <FormControl size=''>
                    {/* <CsSelectSM */}
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
            <Grid container spacing={4}>
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="coreRenovation"
                label="Kernsanierung"
                formik={formik}
              />
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="roofRenewal"
                label="Dacherneuerung"
                formik={formik}
              />
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="window"
                label="Verbesserung der Fenster"
                formik={formik}
              />
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="piping"
                label="Verbesserung der Rohrleitungen"
                formik={formik}
              />
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="roomLayout"
                label="Wesentliche Grundrissänderung"
                formik={formik}
              />
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="heating"
                label="Modernisierung der Heizung"
                formik={formik}
              />
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="thermalInsulation"
                label="Außenwanddämmung"
                formik={formik}
              />
              <FormComponent
                checkboxHandler={checkboxHandler}
                name="bathrooms"
                label="Modernisierung der Bäder"
                formik={formik}
              />

              <FormComponent
                checkboxHandler={checkboxHandler}
                name="interiorFittings"
                label="Interior design"
                formik={formik}
              />
            </Grid>
          </form>
        </AccordionDetails>
      </Accordion>
    </>
  );
};

export default IngBank;

const FormComponent = ({ checkboxHandler, formik, label, name }) => {
  return (
    <>
      <Grid item xs={12} sm={4}>
        <FormGroup>
          <FormControlLabel
            control={
              <Checkbox
                name={name}
                checked={formik.values[name] !== undefined}
                onChange={(e) => checkboxHandler(name, e.target.checked)}
              />
            }
            label={label}
          />
        </FormGroup>
      </Grid>
      <Grid item xs={12} sm={3}>
        {formik.values[name] && (
          <FormControl>
            <Typography as="p" variant="label4">
              Jahr
            </Typography>
            <CsTextFieldSM
              name={`${name}.year`}
              value={formik.values?.[name]?.year}
              onChange={formik.handleChange}
            />
          </FormControl>
        )}
      </Grid>
      <Grid item xs={12} sm={3}>
        {formik.values[name] && (
          <FormControl>
            <Typography as="p" variant="label4">
              Grad
            </Typography>
            <CsSelectSM
              name={`${name}.grade`}
              value={formik.values?.[name]?.grade}
              onChange={formik.handleChange}>
              <MenuItem>
                <Translations text="COMMON.SELECT" />
              </MenuItem>
              <MenuItem value="EINFACH">einfach</MenuItem>
              <MenuItem value="MITTEL">mittel</MenuItem>
              <MenuItem value="UEBERWIEGEND">überwiegend</MenuItem>
              <MenuItem value="UMFASSEND">umfassend</MenuItem>
            </CsSelectSM>
          </FormControl>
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
