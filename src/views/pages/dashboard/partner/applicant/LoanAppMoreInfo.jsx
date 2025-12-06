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
  Skeleton
} from '@mui/material';
import Link from 'next/link';
import React, { useState } from 'react';

function LoanAppMoreInfo({ loanAppId, data }) {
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
          <Typography
            component="span"
            variant="label2"
            sx={{ width: '33%', flexShrink: 0, color: '#fff' }}>
            <Translations text="OVERVIEW" />
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box paddingBlock={'1rem'}>
            <TableContainer>
              <Table size="small">
                <TableRow>
                  <TableCell as="th" sx={{ paddingLeft: '0 !important' }}>
                    <Typography as="p" variant="label2">
                      Case Id
                    </Typography>
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell as="th" sx={{ paddingLeft: '0 !important' }}>
                    <Typography as="p" variant="label2">
                      <Translations text="APPLICANT_FORM.ADVISOR" />
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {data?.advisorId?._id === LocalServices.getServices('user')?.roleId ? (
                      <Link
                        href={`/profile`}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ '&:hover': { textDecoration: 'underline' } }}>
                        <Typography as="p" variant="label2" color="primary">
                          {data?.advisor || <Skeleton animation height={15} width={90} />}
                        </Typography>
                      </Link>
                    ) : (
                      <Link
                        href={`/partner/${data?.advisorId?._id}/details`}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ '&:hover': { textDecoration: 'underline' } }}>
                        <Typography as="p" variant="label2" color="primary">
                          {data?.advisor || <Skeleton animation height={15} width={90} />}
                        </Typography>
                      </Link>
                    )}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell as="th" sx={{ paddingLeft: '0 !important' }}>
                    <Typography as="p" variant="label2">
                      Stage
                    </Typography>
                  </TableCell>
                  <TableCell>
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
                        <Skeleton animation height={15} width={90} />
                      )}
                    </Typography>
                  </TableCell>
                </TableRow>
              </Table>
            </TableContainer>
          </Box>
        </AccordionDetails>
      </Accordion>
    </div>
  );
}

export default LoanAppMoreInfo;
