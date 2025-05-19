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
  FormControlLabel
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { newMerge, serverDateFormat } from '@/utils/hepler';
import { BuildingFurnishingEnum, IdCardTypeEnum, industriesMHBEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';
import Bank1 from '@/images/bank1.svg';
import Bank2 from '@/images/bank2.svg';
import Bank3 from '@/images/bank3.svg';
import Bank4 from '@/images/bank4.svg';
import Image from 'next/image';
import { Icon } from '@iconify/react';

const Modernization = ({ submitForms, setSubmitForms }) => {
  const [expanded, setExpanded] = React.useState('');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo = applicantData?.financeObject?.immobilie?.additionalInformation?.modernization;
  const innerObject = {
    grade: '',
    year: ''
  };
  const initalState = {
    bathrooms: undefined,
    roofRenewal: undefined,
    window: undefined,
    heating: undefined,
    interiorFittings: undefined,
    coreRenovation: undefined,
    roomLayout: undefined,
    piping: undefined,
    thermalInsulation: undefined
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
            ...prevState?.financeObject?.immobilie?.additionalInformation,
            modernization: {
              ...prevState?.financeObject?.immobilie?.additionalInformation?.modernization,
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
      {console.log('lojp', formik.values)}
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
            <Image src={Bank2} width={20} height={20} alt="bank_two" />
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
          <Typography as="p" variant="label3" mb={4}>
            Effektivzinsbeeinflussende Kosten Möchtest du Anpassungen nach PAngV vornehmen?
          </Typography>
          <form onSubmit={formik.handleSubmit} style={{ background: '#f4f2f2', padding: '4px' }}>
            <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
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

export default Modernization;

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
              type="number"
              name={`${name}.year`}
              value={formik.values?.[name]?.year}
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
