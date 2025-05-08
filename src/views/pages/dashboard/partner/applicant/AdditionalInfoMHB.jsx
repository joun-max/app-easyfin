import React from 'react';
import { styled } from '@mui/material/styles';

import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { Typography, Box, Grid } from '@mui/material';
import { Icon } from '@iconify/react';
import Bank1 from '@/images/bank1.svg';
import Bank2 from '@/images/bank2.svg';
import Bank3 from '@/images/bank3.svg';
import Bank4 from '@/images/bank4.svg';
import Bank5 from '@/images/providers/sltery.svg';
import Image from 'next/image';
import AditionalInfoForm from '@/views/components/forms/banks/AditionalInfoForm';
import { useAuth } from '@/hooks/useAuth';
import MhbSector from '@/views/components/forms/additionInfoHaushold/MhbSector';

const AdditionalInfoMHB = ({ submitForms, setSubmitForms }) => {
  const { applicantData } = useAuth();
  const [expanded, setExpanded] = React.useState('');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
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
          <Image src={Bank5} width={20} height={20} alt="bank_one" />
          <Image src={Bank2} width={20} height={20} alt="bank_one" />
          <Image src={Bank3} width={20} height={20} alt="bank_one" />
          <Image src={Bank4} width={20} height={20} alt="bank_one" />
                   <Image src={Bank1} width={20} height={20} alt="bank_one" />
         
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
        <Grid container spacing={4}>
          <Grid item xs={12} sm={6}>
            <MhbSector
              submitForms={submitForms}
              setSubmitForms={setSubmitForms}
              name="firstApplicant"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {applicantData?.households?.['0']?.applicants?.secondApplicant &&
              applicantData?.households?.['0']?.applicants?.secondApplicant?.id && (
                <MhbSector
                  submitForms={submitForms}
                  setSubmitForms={setSubmitForms}
                  name="secondApplicant"
                />
              )}
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
};

export default AdditionalInfoMHB;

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
