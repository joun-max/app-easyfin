import Translations from '@/layouts/components/Translations';
import { duplicateCaseApi } from '@/services/api/private';
import ModalHeader from '@/views/components/molecules/ModalHeader';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormLabel,
  MenuItem,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

function DuplicateCase({ application, close, reload, serviceType }) {
  const { t } = useTranslation();
  const route = useRouter();
  const [newCase, setNewCase] = useState(null);
  const [loading, setLoading] = useState(false);
  const formik = useFormik({
    initialValues: {
      purpose: application?.purpose
    },
    onSubmit: (values) => {
      submitHandler(values);
    }
  });

  const submitHandler = async (data) => {
    setLoading(true);
    try {
      let res = await duplicateCaseApi(application?._id, {
        purpose: data?.purpose,
        type: serviceType
      });
      if (res && res.success) {
        
        setNewCase(res?.data);
        reload((prev) => !prev);
      } else {
        toast.error('Der Fall konnte nicht dupliziert werden');
      }
    } catch (error) {
      toast.error(error?.message || 'Fehler: Es ist ein Fehler aufgetreten');
    } finally {
      setLoading(false);
    }
  };

  const routeToNewCase = () => {
    if (newCase && newCase?.id && serviceType==="EASYBAUFI") {
      route.push(`/easybaufi/${newCase?.id}`);
    }
    if (newCase && newCase?.id && serviceType==="EASYCREDIT") {
      route.push(`/easykredit/${newCase?.id}`);
    }
  };

  return (
    <>
      <ModalHeader title={<Translations text="EASYBAUFI.DUPLICATE_ENTRY" />} close={close} />

      <Box>
        <Box mb={5}>
          <Typography mb={2}>
            CaseId:{' '}
            <Typography as="span" fontWeight={600}>
              {application?.caseId}
            </Typography>
          </Typography>
          <Typography>
            Applicant:{' '}
            <Typography as="span" fontWeight={600}>
              {application?.firstName} {application?.lastName}
            </Typography>
          </Typography>
        </Box>
        {newCase && newCase?.id && (
          <>
            <Alert variant="outlined" severity="success">
              <Translations text="EASYBAUFI.SUCCESSFULLY_DUPLICATED" />
            </Alert>

            <Stack
              mt={4}
              direction={'row'}
              alignItems={'center'}
              justifyContent={'space-between'}
              gap={2}>
              <Button variant="contained" onClick={routeToNewCase}>
                <Translations text="EASYBAUFI.OPEN_NEW_CASE" /> ({newCase?.caseId})
              </Button>
              <Button variant="outlined" color="error" onClick={close}>
                <Translations text="COMMON.CANCEL" />
              </Button>
            </Stack>
          </>
        )}
        {!newCase && (
          <form onSubmit={formik.handleSubmit}>
            <FormControl fullWidth mt={4}>
              <FormLabel className="form-label">
                <Translations text="COMMON.PURPOSE" />
              </FormLabel>
              {serviceType === 'EASYBAUFI' ? (
                <Select
                  name="purpose"
                  size="small"
                  value={formik.values.purpose}
                  onChange={formik.handleChange}>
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
              ) : (
                <Select
                  name="purpose"
                  size="small"
                  value={formik.values.purpose}
                  onChange={formik.handleChange}>
                  <MenuItem value="UMSCHULDUNG">
                    <Translations text="EASYCREDIT.PURPOSE_REFINANCING" />
                  </MenuItem>

                  <MenuItem value="FAHRZEUGKAUF" disabled>
                    <Translations text="EASYCREDIT.PURPOSE_VEHICLE_PURCHASE_DISABLED" />
                  </MenuItem>

                  <MenuItem value="MODERNISIEREN">
                    <Translations text="EASYCREDIT.PURPOSE_MODERNIZATION" />
                  </MenuItem>

                  <MenuItem value="FREIE_VERWENDUNG">
                    <Translations text="EASYCREDIT.PURPOSE_FREE_USE" />
                  </MenuItem>
                </Select>
              )}
            </FormControl>

            <Box mt={4}>
              <Stack
                direction={'row'}
                alignItems={'center'}
                justifyContent={'space-between'}
                gap={2}>
                <Button variant="contained" type="submit" disabled={loading}>
                  <Translations text="COMMON.SUBMIT" />{' '}
                  {loading && <CircularProgress size={15} sx={{ marginLeft: '10px' }} />}
                </Button>
                <Button variant="outlined" color="error" onClick={close}>
                  <Translations text="COMMON.CANCEL" />
                </Button>
              </Stack>
            </Box>
          </form>
        )}
      </Box>
    </>
  );
}

export default DuplicateCase;
