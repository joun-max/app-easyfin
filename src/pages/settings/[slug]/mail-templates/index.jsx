import Translations from '@/layouts/components/Translations';
import { getEmailTemplateApi, updateEmailTemplate } from '@/services/api/private/settings';
import { companyUserEnum } from '@/utils/LoanAppEnums';
import EmailTemplateSettings from '@/views/pages/settings/EmailTemplateSettings';
import {
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
// const templates = [
//   {
//     id: 1,
//     type: 'NOTER',
//     subject: 'Easyfin - Documents',
//     body: ``
//   },
//   {
//     id: 2,
//     type: 'MAKLER',
//     subject: 'Easyfin - Documents',
//     body: ``
//   },
//   {
//     id: 3,
//     type: 'LAWYER',
//     subject: 'Easyfin - Documents',
//     body: ``
//   },
//   {
//     id: 4,
//     type: 'ARCHITECT',
//     subject: 'Easyfin - Documents',
//     body: ``
//   },
//   {
//     id: 5,
//     type: `TAX_EDITOR`,
//     subject: 'Easyfin - Documents',
//     body: ``
//   }
// ];

function EmailTemplates() {
  const [activeTemplate, setActiveTemplate] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [templates, setTemplates] = useState([]);
  const router = useRouter();
  const handleEdit = (template) => {
    router.push(`/settings/company/mail-templates/${template?._id}`);
  };

  const getTemplates = async () => {
    setLoading(true);
    try {
      let res = await getEmailTemplateApi();
      if (res && res.success) {
        setTemplates(res?.data?.template);
      } else {
        toast.error('Failed to fetch email templates');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTemplates();
  }, []);

  if (loading) {
    return (
      <Stack
        direction={'column'}
        sx={{ height: '50vh' }}
        justifyContent={'center'}
        alignItems={'center'}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <>
      <Typography as="h6" variant="h6" mb={10}>
        Email templates
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <Translations text="COMMON.S_NO" />
              </TableCell>
              <TableCell>
                <Translations text="COMMON.EMAIL_TYPE" />
              </TableCell>
              <TableCell>
                <Translations text="COMMON.SUBJECT" />
              </TableCell>
              <TableCell>
                <Translations text="COMMON.ACTION" />
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {templates.map((template, index) => (
              <TableRow key={template._id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{companyUserEnum[template.type]}</TableCell>
                <TableCell>{template.subject}</TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => {
                      handleEdit(template);
                    }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24">
                      <path d="M0 0h24v24H0z" fill="none" />
                      <g
                        fill="none"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2">
                        <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
                        <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3" />
                      </g>
                    </svg>
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}

export default EmailTemplates;
