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
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums ';

const StageChange = ({ application, close, reload }) => {
  const [loading, setLoading] = useState(false);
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
    setLoading(true);
    try {
      let res = await loanApplicationStageApi({ id: application.id, stage: values.stage });
      if (res && res.success) {
        close();
        reload(true);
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
                <MenuItem value={st} sx={{ textTransform: 'capitalize' }}>
                  {st.split('_').join(' ').toLowerCase()}
                </MenuItem>
              );
            })}
        </Select>
        <FormHelperText error>{formik.touched.stage && formik.errors.stage}</FormHelperText>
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
