import Translations from '@/layouts/components/Translations';
import LocalServices from '@/services/LocalServices';
import { colorCode } from '@/utils/hepler';
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import { UserRoleEnum } from '@/utils/userRoleEnum';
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
  Typography,
  TableContainer,
  IconButton,
  Skeleton,
  Card
} from '@mui/material';
import Link from 'next/link';
import React, { useState } from 'react';
import ApplicationRoles from './ApplicationRoles';

function LoanAppMoreInfo({ loanAppId, data, setReload }) {
  const [expanded, setExpanded] = React.useState('panel1');
  const [copied, setCopied] = useState(false);
  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  const handleCopy = (val) => {
    if (val) {
      navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    }
  };
  return (
    <div style={{ marginBottom: '1rem' }}>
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
          <Typography
            component="span"
            variant="label2"
            sx={{ width: '33%', flexShrink: 0, color: '#fff' }}>
            <Translations text="OVERVIEW" />
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box paddingTop={'1rem'}>
            <Stack
              direction={'row'}
              alignItems={'center'}
              gap={2}
              flexWrap={'wrap'}
              py={2}
              px={2}
              component={Card}>
              <Box>
                <Typography as="p" variant="label2">
                  Case Id
                </Typography>
              </Box>
              <Box>
                <Typography>:</Typography>
              </Box>
              <Box>
                <Stack direction={'row'} alignItems={'center'} gap={2}>
                  <Typography as="p" variant="label3">
                    {data?.caseId || <Skeleton animation height={20} width={90} />}
                  </Typography>
                  {data?.caseId && (
                    <IconButton size="small" onClick={() => handleCopy(data?.caseId)}>
                      <Icon
                        icon={copied ? 'mdi:check' : 'mdi:content-copy'}
                        width="15"
                        height="15"
                      />
                    </IconButton>
                  )}
                </Stack>
              </Box>
            </Stack>
            <Stack
              direction={'row'}
              alignItems={'center'}
              gap={2}
              flexWrap={'wrap'}
              mt={2}
              py={2}
              px={2}
              component={Card}>
              <Box>
                <Typography as="p" variant="label2">
                  Stage
                </Typography>
              </Box>
              <Box>
                <Typography>:</Typography>
              </Box>
              <Box>
                <Typography
                  as="p"
                  variant="label3"
                  textTransform={'capitalize'}
                  sx={{
                    background: `rgba(${colorCode[data?.stage]},.1)`,
                    color: `rgb(${colorCode[data?.stage]})`,
                    padding: '6px 8px',
                    borderRadius: '8px',
                    width: 'min-content',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                  {data?.stage ? (
                    LoanAppStagesEnum[data?.stage]
                  ) : (
                    <>{LoanAppStagesEnum.BERATUNG_ANTRAGSTELLER}</>
                  )}
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Box mt={2}>
            <ApplicationRoles loanAppId={loanAppId} data={data} setReload={setReload} />
          </Box>
        </AccordionDetails>
      </Accordion>
    </div>
  );
}

export default LoanAppMoreInfo;
