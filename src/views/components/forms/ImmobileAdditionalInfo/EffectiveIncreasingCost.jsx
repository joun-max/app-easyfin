import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { styled } from '@mui/material/styles';
import {
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
  Typography,
  Box,
  TextField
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
import Bank5 from '@/images/providers/sicher.svg';
import Bank6 from '@/images/providers/wing.svg';
import Image from 'next/image';
import { Icon } from '@iconify/react';

const EffectiveIncreasingCost = ({ submitForms, setSubmitForms }) => {
  const [expanded, setExpanded] = React.useState('');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo =
    applicantData?.financeObject?.immobilie?.additionalInformation
      ?.effectiveinterestincreasingcosts;
  const initalState = {
    landRegistryEntryCostsOne: '',
    otherCosts: {
      amountOneTime: '',
      designation: ''
    },
    residentialBuildingInsurance: ''
  };

  const formik = useFormik({
    initialValues: AddInfo ? AddInfo : initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = (values) => {
    setApplicantData((prevState) => ({
      ...prevState,
      financeObject: {
        ...prevState.financeObject,
        immobilie: {
          ...prevState.financeObject?.immobilie,
          additionalInformation: {
            ...prevState.financeObject?.immobilie?.additionalInformation,
            effectiveinterestincreasingcosts: {
              ...prevState.financeObject?.immobilie?.additionalInformation
                ?.effectiveinterestincreasingcosts,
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
            <Image src={Bank2} width={20} height={20} alt="bank_two" />
            <Image src={Bank3} width={20} height={20} alt="bank_3" />
            <Image src={Bank4} width={20} height={20} alt="bank_4" />
            <Image src={Bank5} width={20} height={20} alt="bank_5" />
            <Image src={Bank6} width={20} height={20} alt="bank_6" />
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
          <Typography as="p" variant="label3" mb={4}>
            Effektivzinsbeeinflussende Kosten{' '}
            <Typography
              as="span"
              fontWeight={400}
              variant="label3"
              sx={{ display: 'inline !important' }}>
              Möchtest du Anpassungen nach PAngV vornehmen?
            </Typography>
          </Typography>
          <form onSubmit={formik.handleSubmit} style={{ background: '#f4f2f2', padding: '4px' }}>
            <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
              <Grid item xs={12} sm={3}>
                <Typography as="p" variant="label4">
                  Grundbucheintragungskosten
                </Typography>
                <FormControl fullWidth>
                  <CsTextFieldSM
                    type="number"
                    name="landRegistryEntryCostsOne"
                    value={formik.values?.landRegistryEntryCostsOne}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="p" variant="label4">
                  Wohngebäudeversicherung
                </Typography>

                <FormControl fullWidth>
                  <CsTextFieldSM
                    type="number"
                    name="residentialBuildingInsurance"
                    value={formik.values?.residentialBuildingInsurance}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="p" variant="label4">
                  Sonstige Kosten
                </Typography>

                <FormControl fullWidth>
                  <CsTextFieldSM
                    type="number"
                    name="otherCosts.amountOneTime"
                    value={formik.values?.otherCosts?.amountOneTime}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography as="p" variant="label4">
                  Erläuterung sonstige Kosten
                </Typography>

                <FormControl fullWidth>
                  <CsTextFieldSM
                    name="otherCosts.designation"
                    value={formik.values?.otherCosts?.designation}
                    onChange={formik.handleChange}
                  />
                </FormControl>
              </Grid>
            </Grid>
          </form>
        </AccordionDetails>
      </Accordion>
    </>
  );
};

export default EffectiveIncreasingCost;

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
