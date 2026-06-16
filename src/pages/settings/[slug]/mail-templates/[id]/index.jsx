import Translations from '@/layouts/components/Translations';
import {
  getEmailTemplateApi,
  getSingleMailTemplateApi,
  updateEmailTemplate
} from '@/services/api/private/settings';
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

const EditTemplate = () => {
  const [loading, setLoading] = React.useState(true);
  const [template, setTemplate] = useState(null);

  const router = useRouter();
  let { id } = router?.query;

  const initiaValueslState = {
    type: '',
    subject: '',
    body: '',
    _id: ''
  };

  const formik = useFormik({
    initialValues: initiaValueslState,
    validate: (values) => {
      const errors = {};
      if (!values.subject) {
        errors.subject = <Translations text="ERRORS.FEILD_REQUIRED" />;
      }
      if (!values.body) {
        errors.body = <Translations text="ERRORS.FEILD_REQUIRED" />;
      } else if (values.body.length > 5000) {
        errors.body = <Translations text="ERRORS.MAX_WORD_5000" />;
      }
      return errors;
    },
    onSubmit: (values) => {
      // Handle form submission here
      console.log('Form values:', values);
      handleSubmit(values);
    }
  });

  const handleSubmit = async (values) => {
    debugger;
    setLoading(true);
    try {
      const res = await updateEmailTemplate(values);
      if (res && res.success) {
      } else {
        toast.error('Failed to update template');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  let getTemplate = async () => {
    try {
      let res = await getSingleMailTemplateApi(id);
      if (res && res.success) {
        setTemplate(res?.data?.template);
        formik.setFieldValue('_id', res.data?.template?._id);
        formik.setFieldValue('type', res.data?.template?.type);
        formik.setFieldValue('subject', res.data?.template?.subject);
        formik.setFieldValue('body', res.data?.template?.body);
      } else {
        toast.error('Failed to fetch template');
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTemplate();
  }, []);

  if (loading) {
    return (
      <Stack direction={'column'} height={'50vh'} justifyContent={'center'} alignItems={'center'}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <Paper sx={{ p: 4 }}>
      <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
        <Typography as="h6" variant="h6" mb={4}>
          Edit Template - {companyUserEnum[template?.type]}
        </Typography>
        <Button variant="outlined" onClick={() => router.back()}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            style={{ marginRight: '8px' }}>
            <path d="M0 0h24v24H0z" fill="none" />
            <g
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2">
              <path stroke-dasharray="20" d="M21 12h-17.5">
                <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.3s" values="20;0" />
              </path>
              <path stroke-dasharray="12" stroke-dashoffset="12" d="M3 12l7 7M3 12l7 -7">
                <animate
                  fill="freeze"
                  attributeName="stroke-dashoffset"
                  begin="0.3s"
                  dur="0.2s"
                  to="0"
                />
              </path>
            </g>
          </svg>
          <Translations text="COMMON.BACK" />
        </Button>
      </Stack>
      <form onSubmit={formik.handleSubmit}>
        <EmailTemplateSettings formik={formik} template={template} />

        <Stack direction={'row'} justifyContent={'flex-start'} mt={4} gap={4}>
          <Button type="submit" variant="contained" disabled={loading}>
            <Translations text="COMMON.SAVE" /> {loading && <CircularProgress size={15} />}
          </Button>
          <Button variant="outlined" onClick={() => router.back()}>
            <Translations text="COMMON.CANCEL" />
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};

export default EditTemplate;
