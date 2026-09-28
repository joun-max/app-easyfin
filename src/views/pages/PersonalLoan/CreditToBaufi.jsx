import Translations from '@/layouts/components/Translations';
import { exportEasyCreditToEasyBaufiApi } from '@/services/api/private';
import { financinfNeedEnumName } from '@/utils/LoanAppEnums';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  FormLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

function CreditToBaufi({ application, close }) {
  const [loading, setLoading] = useState(false);
  const [newCase, setNewCase] = useState(null);
  const route = useRouter();
  const formik = useFormik({
    initialValues: {
      purpose: 'KAUF',
      loanAmount: ''
    },
    onSubmit: (values) => {
      handleExport(values);
    }
  });

  const handleExport = async (values) => {
    setLoading(true);
    try {
      let res = await exportEasyCreditToEasyBaufiApi(application?._id, values);
      if (res && res.success) {
        setNewCase(res?.data);
      } else {
        if (res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Der Export des Falls ist fehlgeschlagen');
        }
      }
      
    } catch (error) {
      toast.error(error?.message || 'Fehler: Export fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const openNewCase = () => {
    if (newCase?._id) {
      route.push(`/easybaufi/${newCase?._id}`);
    }
  };

  return (
    <>
      <ModalHeader title={<Translations text="EXPORT_TO_EASYBAUFI" />} close={close} />
      <form onSubmit={formik.handleSubmit}>
        <Box mb={2}>
          <Typography as="p" fontWeight={600} fontSize={14}>
            {application?.firstName} {application?.lastName}{' '}
            <Typography as="span" fontWeight={400} fontSize={14}>
              {' '}
              <Translations text="TO_EASYBAUFI_DESC" />
            </Typography>
          </Typography>
        </Box>
        <Box>
          <FormControl
            size="small"
            fullWidth
            position="relative"
            sx={{ mb: 2 }}
            error={formik.touched.purpose && Boolean(formik.errors.purpose)}>
            <FormLabel className="form-label">
              <Translations text="LEADS.HAUSKAUF_DETAILS.PURPOSE" />
            </FormLabel>
            <Select
              defaultValue=""
              name="purpose"
              value={formik.values.purpose}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}>
              <MenuItem value="KAUF_NEUBAU_VOM_BAUTRAEGER">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_A_NEW_BUILDING_FROM_DEVELOPER" />
              </MenuItem>
              <MenuItem value="KAUF">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_AN_EXISTING_PROPERTY" />
              </MenuItem>
              <MenuItem value="NEUBAU">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.OWN_CONSTRUCTION_PROJECT" />
              </MenuItem>
              <MenuItem value="MODERNISIERUNG_UMBAU_ANBAU">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.MODERNIZATION" />
              </MenuItem>
              <MenuItem value="ANSCHLUSSFINANZIERUNG">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.REFINANCE" />
              </MenuItem>
              <MenuItem value="KAPITALBESCHAFFUNG">
                <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.CAPITAL_RAISING" />
              </MenuItem>
            </Select>

            <FormHelperText className="form_error_absolute">
              {formik.touched.purpose && formik.errors.purpose}
            </FormHelperText>
          </FormControl>
          <FormControl fullWidth sx={{ mb: 4 }}>
            <FormLabel className="form-label">Kreditbetrag</FormLabel>
            <TextField
              size="small"
              type="text"
              name="loanAmount"
              value={formik.values.loanAmount}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.loanAmount && Boolean(formik.errors.loanAmount)}
              helperText={formik.touched.loanAmount && formik.errors.loanAmount}
            />
            <FormHelperText>
              <Translations text="BAUFI_AMOUNT_INFO" />
            </FormHelperText>
          </FormControl>
        </Box>
        <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'} gap={2}>
          <Button variant="contained" type="submit" disabled={loading || newCase}>
            <Translations text="EASYBAUFI_MOVE_BTN" /> {loading && <CircularProgress size={15} />}
          </Button>
          <Button variant="outlined" color="error">
            <Translations text="COMMON.CANCEL" />
          </Button>
        </Stack>
      </form>

      {newCase && (
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          gap={2}
          mt={5}>
          <Alert severity="success" variant="outlined">
            <Translations text="EASYBAUFI_EXPORT_SUCCESS" />
          </Alert>
          <Box>
            <Button variant="contained" onClick={openNewCase}>
              <Translations text="OPEN_EASYBAUFI" />
            </Button>
          </Box>
        </Stack>
      )}
    </>
  );
}

export default CreditToBaufi;
