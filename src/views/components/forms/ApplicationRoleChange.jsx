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
  Stack,
  Switch,
  Typography
} from '@mui/material';
import LocalServices from '@/services/LocalServices';
import Translations from '@/layouts/components/Translations';
import { assignRoleToApplication, reAssignAgent } from '@/services/api/private';
import { AntSwitch } from '@/@core/components/styledComponents';
import PartnerListAutocomplete from '../molecules/PartnerListAutocomplete';

const ApplicationRoleChange = ({
  application,
  close,
  reload,
  partners,
  role,
  title = 'Tipgiver'
}) => {
  const [loading, setLoading] = useState(false);
  const initialValue = {
    advisoryid: '',
    sendEmail: true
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
      let sendData = {
        roleId: values?.advisoryid,
        authorityRole: role
      };
      let res = await assignRoleToApplication(application, sendData);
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
      <PartnerListAutocomplete formik={formik} label={title} name="advisoryid" />
      {/* <FormControl
        size="small"
        fullWidth
        error={formik.touched.advisoryid && Boolean(formik.errors.advisoryid)}>
        <Typography as="p">{title}</Typography>
        <Select
          native
          size="small"
          name="advisoryid"
          value={formik.values.advisoryid}
          onChange={formik.handleChange}>
          <option value={''}>Wählen Sie</option>
          <option value={LocalServices.getServices('user').id}>
            {LocalServices.getServices('user').name}
          </option>
          {partners &&
            partners.map((partner) => {
              return (
                <option value={partner.id} key={partner?.id}>
                  {partner.name}
                </option>
              );
            })}
        </Select>
        <FormHelperText error>
          {formik.touched.advisoryid && formik.errors.advisoryid}
        </FormHelperText>
      </FormControl> */}
      {/* <Box mt={4}>
        <Stack direction="row" sx={{ alignItems: 'center' }}>
          <Switch
            inputProps={{ 'aria-label': 'ant design' }}
            name="sendEmail"
            checked={formik.values?.sendEmail}
            onChange={(e) => {
              formik.setFieldValue('sendEmail', e.target.checked);
            }}
          />{' '}
          <Typography as="p" variant="label4">
            E-Mail an Berater senden
          </Typography>
        </Stack>
      </Box> */}
      <Box
        // textAlign="right"
        mt={5}
        sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center' }}>
        <Box></Box>
        <Button variant="contained" disabled={loading} type="submit">
          <Translations text="COMMON.SAVE" />{' '}
          {loading && <CircularProgress size={20} sx={{ marginLeft: '5px' }} />}
        </Button>
      </Box>
    </form>
  );
};

export default ApplicationRoleChange;
