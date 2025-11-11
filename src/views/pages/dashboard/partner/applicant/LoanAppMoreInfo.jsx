import Translations from '@/layouts/components/Translations';
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import { Icon } from '@iconify/react';
import {
  Box,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Stack,
  Table,
  TableCell,
  TableRow,
  Typography
} from '@mui/material';
import React from 'react';

function LoanAppMoreInfo({ loanAppId, data }) {
  const [expanded, setExpanded] = React.useState('panel1');

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  return (
    <div style={{ marginBlock: '1rem' }}>
      <Accordion expanded={expanded === 'panel1'} onChange={handleChange('panel1')}>
        <AccordionSummary
          sx={{
            background: '#1a83cb',
            color: '#fff'
            // alignItems: 'start'
          }}
          expandIcon={
            <Icon
              icon="tabler:chevron-down"
              width={22}
              color="#fff"
              //   style={!accordian.household ? { rotate: '360deg' } : { rotate: '180deg' }}
            />
          }
          aria-controls="panel1bh-content"
          id="panel1bh-header">
          <Typography component="span" sx={{ width: '33%', flexShrink: 0, color: '#fff' }}>
            Grundlegende Informationen
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box paddingBlock={'1rem'}>
            <Stack direction="column" gap={3}>
              <Stack direction="row" gap={2}>
                <Box sx={{ flexShrink: 0 }}>
                  <Typography as="p" variant="label2">
                    Case Id :
                  </Typography>
                </Box>
                <Box>
                  <Typography as="p" variant="label3">
                    {data?.caseId || 'N/A'}
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" gap={2}>
                <Box sx={{ flexShrink: 0 }}>
                  <Typography as="p" variant="label2">
                    <Translations text="APPLICANT_FORM.ADVISOR" /> :
                  </Typography>
                </Box>
                <Box>
                  <Typography as="p" variant="label3">
                    {data?.advisor || 'N/A'}
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" gap={2}>
                <Box sx={{ flexShrink: 0 }}>
                  <Typography as="p" variant="label2">
                    Stage :
                  </Typography>
                </Box>
                <Box>
                  <Typography as="p" variant="label3">
                    {data?.stage ? LoanAppStagesEnum[data?.stage] : 'N/A'}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </Box>
        </AccordionDetails>
      </Accordion>
    </div>
  );
}

export default LoanAppMoreInfo;
