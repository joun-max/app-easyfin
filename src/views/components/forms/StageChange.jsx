import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  MenuItem,
  Select,
  Typography
} from '@mui/material';
import LocalServices from '@/services/LocalServices';
import Translations from '@/layouts/components/Translations';
import { loanApplicationStageApi, reAssignAgent } from '@/services/api/private';
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums';

const StageChange = ({ application, close, reload }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const initialValue = {
    stage: ''
  };

  const schema = yup.object().shape({
    stage: yup.string().required('Field is required')
  });

  const formik = useFormik({
    initialValues: initialValue,
    validationSchema: schema,
    onSubmit: (values) => {
      submitForm(values);
    }
  });

  const submitForm = async (values) => {
    let old_stage = application?.stage;
    if (old_stage === values?.stage) {
      setError('Application is on same stage as you have selected');
      return false;
    }
    setLoading(true);
    setError(null);
    try {
      let res = await loanApplicationStageApi({ id: application.id, stage: values.stage });
      if (res && res.success) {
        close();
        reload((prev) => !prev);
      } else {
        toast.error('Failed to update');
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <FormControl
        size="small"
        fullWidth
        error={formik.touched.stage && Boolean(formik.errors.stage)}>
        <Typography as="p">Stage</Typography>
        <Select
          size="small"
          name="stage"
          value={formik.values.stage || application.stage}
          onChange={formik.handleChange}>
          {LoanAppStagesEnum &&
            Object.keys(LoanAppStagesEnum).map((st) => {
              return (
                <MenuItem value={st} key={st} sx={{ textTransform: 'capitalize' }}>
                  {LoanAppStagesEnum[st]}
                </MenuItem>
              );
            })}
        </Select>
        <FormHelperText error>{formik.touched.stage && formik.errors.stage}</FormHelperText>
        {error && <FormHelperText error>{error}</FormHelperText>}
      </FormControl>
      <Box
        textAlign="right"
        mt={8}
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button variant="contained" disabled={loading} type="submit">
          <Translations text="COMMON.SAVE" />{' '}
          {loading && <CircularProgress size={20} sx={{ marginLeft: '5px' }} />}
        </Button>
      </Box>
    </form>
  );
};

export default StageChange;
