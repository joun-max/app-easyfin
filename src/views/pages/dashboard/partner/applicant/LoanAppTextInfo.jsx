import Translations from '@/layouts/components/Translations';
import { saveLoanApplicationApi } from '@/services/api/private';
import LocalServices from '@/services/LocalServices';
import { colorCode } from '@/utils/hepler';
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import BasicTextEditor from '@/views/components/molecules/BasicTextEditor';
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
  Button,
  CircularProgress
} from '@mui/material';
import Link from 'next/link';
import { convertToRaw } from 'draft-js';
import draftToHtml from 'draftjs-to-html';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

function LoanAppTextInfo({ loanAppId, data }) {
  const [saveLoading, setSaveLoading] = useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const [content, setContent] = useState(null);
  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  useEffect(() => {
    setContent(data);
  }, [data]);

  const saveNote = async () => {
    if (!content) return;
    if (!content || typeof content.getCurrentContent !== 'function') {
      return;
    }
    const html = draftToHtml(convertToRaw(content.getCurrentContent()));

    try {
      setSaveLoading(true);
      let res = await saveLoanApplicationApi(loanAppId, { note: html });
      if (res && res.success) {
        setSaveLoading(false);
      } else {
        toast.error('Failed to save note');
      }
    } catch (error) {
      toast.error(JSON.stringify(error));
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div style={{ marginBlock: '1rem' }}>
      <Accordion expanded={expanded === 'panel1'} onChange={handleChange('panel1')}>
        <AccordionSummary
          sx={{
            background: '#1a83cb',
            color: '#fff'
          }}
          expandIcon={<Icon icon="tabler:chevron-down" width={22} color="#fff" />}
          aria-controls="panel1bh-content"
          id="panel1bh-header">
          <Typography
            component="span"
            variant="label2"
            sx={{ width: '33%', flexShrink: 0, color: '#fff' }}>
            <Translations text="COMMON.NOTE" />
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          {expanded && (
            <Box paddingBlock={'1rem'}>
              <BasicTextEditor value={content} onChange={setContent} />
            </Box>
          )}

          <Box>
            <Button variant="contained" size="small" onClick={saveNote} disabled={saveLoading}>
              <Translations text="COMMON.SAVE" />
              {saveLoading && (
                <CircularProgress size={15} sx={{ color: '#fff', marginLeft: '8px' }} />
              )}
            </Button>
          </Box>
        </AccordionDetails>
      </Accordion>
    </div>
  );
}

export default LoanAppTextInfo;
