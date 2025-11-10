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
import { reAssignAgent } from '@/services/api/private';

const ReAssignAgent = ({ application, close, reload, partners }) => {
  const [loading, setLoading] = useState(false);
  const initialValue = {
    advisoryid: ''
  };

  const schema = yup.object().shape({
    advisoryid: yup.string().required('Field is required')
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
      let res = await reAssignAgent(application.id, values);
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

  const getAdvisorName = () => {
    let match = partners.find((partner) => partner.id === formik.values.advisoryid);

    if (match) {
      return match.name;
    }
    if (formik.values.advisoryid === LocalServices.getServices('user').id) {
      return LocalServices.getServices('user').name;
    }
    return '';
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <FormControl
        size="small"
        fullWidth
        error={formik.touched.advisoryid && Boolean(formik.errors.advisoryid)}>
        <Typography as="p">Berater</Typography>
        <Select
          size="small"
          name="advisoryid"
          value={formik.values.advisoryid}
          onChange={formik.handleChange}>
          <MenuItem value={''}>Wählen Sie</MenuItem>
          <MenuItem value={LocalServices.getServices('user').id}>
            {LocalServices.getServices('user').name}
          </MenuItem>
          {partners &&
            partners.map((partner) => {
              return (
                <MenuItem value={partner.id} key={partner?.id}>
                  {partner.name}
                </MenuItem>
              );
            })}
        </Select>
        <FormHelperText error>
          {formik.touched.advisoryid && formik.errors.advisoryid}
        </FormHelperText>
      </FormControl>
      <Box
        textAlign="right"
        mt={8}
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography as="p" variant="label2">
          Current Berater {application?.advisorFirstName} {application?.advisorLastName}
        </Typography>
        <Button variant="contained" disabled={loading} type="submit">
          <Translations text="COMMON.SAVE" />{' '}
          {loading && <CircularProgress size={20} sx={{ marginLeft: '5px' }} />}
        </Button>
      </Box>
    </form>
  );
};

export default ReAssignAgent;
