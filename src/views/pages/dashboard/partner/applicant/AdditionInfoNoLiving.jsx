import React from 'react';
import { styled } from '@mui/material/styles';

import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { Typography, Box, Grid, FormControl, InputAdornment } from '@mui/material';
import { Icon } from '@iconify/react';
import Bank1 from '@/images/bank1.svg';
import Bank2 from '@/images/bank2.svg';
import Bank3 from '@/images/bank3.svg';
import Bank4 from '@/images/bank4.svg';
import Image from 'next/image';
import AditionalInfoForm from '@/views/components/forms/banks/AditionalInfoForm';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { CsFormLabel, CsTextField, CsTextFieldSM } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';

const AdditionInfoNoLiving = ({ submitForms, setSubmitForms }) => {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const [expanded, setExpanded] = React.useState('');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  const formik = useFormik({
    initialValues: {
      noOfCars: applicantData?.households?.['0']?.additionInfo?.noOfCars || '',
      costOfLivingMonthly: applicantData?.households?.['0']?.additionInfo?.costOfLivingMonthly || ''
    },
    onSubmit: (values) => {
      handleChangeCar(values);
    }
  });

  const handleChangeCar = (value) => {
    setApplicantData((prevState) => ({
      ...prevState,
      households: prevState.households.map((household) => ({
        ...household,
        additionInfo: {
          ...household.additionInfo,
          noOfCars: parseInt(value?.noOfCars),
          costOfLivingMonthly: parseInt(value.costOfLivingMonthly)
        }
      }))
    }));
  };

  React.useEffect(() => {
    formik.setFieldValue(
      'noOfCars',
      applicantData?.households?.['0']?.additionInfo?.noOfCars || ''
    );
  }, [applicantData?.households?.['0']?.additionInfo?.noOfCars]);

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
  }, [submitForms]);

  const submit = () => {
    if (formik.isValid) {
      formik.submitForm();
    } else {
      setSubmitForms(false);
    }
  };

  return (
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
          <Image src={Bank2} width={20} height={20} alt="bank_one" />
          <Image src={Bank3} width={20} height={20} alt="bank_one" />
          <Image src={Bank4} width={20} height={20} alt="bank_one" />
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={12}>
              <Typography as="p" variant="label3" mb={4}>
                <Translations text="HOUSEHOLD.HOUSEHOLD" />
              </Typography>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="p" variant="label4" mb={1}>
                <Translations text="HOUSEHOLD.ADDITIONAL_INFORMATION.CARS" />
              </Typography>
              <FormControl>
                <CsTextFieldSM
                  type="number"
                  name="noOfCars"
                  sx={{ width: '100px', textAlign: 'right' }}
                  value={formik.values.noOfCars}
                  onChange={(e) => {
                    formik.handleChange(e);
                    setApplicantData((prevState) => ({
                      ...prevState,
                      households: prevState.households.map((household) => ({
                        ...household,
                        additionInfo: {
                          ...household.additionInfo,
                          noOfCars: parseInt(e.target.value)
                        }
                      }))
                    }));
                  }}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="p" variant="label4" mb={1}>
                <Translations text="HOUSEHOLD.ADDITIONAL_INFORMATION.COSTOFLIVING" />
              </Typography>
              <FormControl>
                <CsTextFieldSM
                  type="number"
                  name="costOfLivingMonthly"
                  sx={{ width: '100px', textAlign: 'right' }}
                  value={formik.values.costOfLivingMonthly}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                />
              </FormControl>
            </Grid>
          </Grid>
        </form>
      </AccordionDetails>
    </Accordion>
  );
};

export default AdditionInfoNoLiving;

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
