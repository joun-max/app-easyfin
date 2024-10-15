import React, { useEffect } from 'react';
import * as yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import {
  Button,
  FormControl,
  FormHelperText,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography
} from '@mui/material';

const Banks = ({ editBank, editIndex, update, saveNew, data }) => {
  const initialValue = {
    providerName: '',
    expectations: '',
    currentProvision: '',
    currentProvisionProof: null
  };

  const schema = yup.object().shape({
    providerName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    expectations: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    currentProvision: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
    // currentProvisionProof: yup
    //   .mixed()
    //   .test('required', <Translations text="ERRORS.PROVIDE_FILE" />, (file) => {
    //     if (file) return true;
    //     return false;
    //   })
  });

  const formik = useFormik({
    initialValues: initialValue,
    validationSchema: schema,
    validate: (values) => {
      const errors = {};
      // Custom validation for bank name
      const checkVal = data.find((item) => item.providerName === values.providerName);

      if (checkVal && (editIndex === null || editIndex < 0)) {
        errors.providerName = 'Bank existiert bereits';
      }
      return errors;
    },
    onSubmit: (values) => {
      if (editBank || editBank === 0) {
        update(values, editIndex);
      } else {
        saveNew(values);
      }
    }
  });

  useEffect(() => {
    if (editBank || editBank === 0) {
      formik.setFieldValue('providerName', editBank?.providerName);
      formik.setFieldValue('expectations', editBank?.expectations);
      formik.setFieldValue('currentProvision', editBank?.currentProvision);
      formik.setFieldValue(
        'currentProvisionProof',
        editBank?.currentProvisionProof && Object.keys(editBank?.currentProvisionProof).length > 0
          ? editBank?.currentProvisionProof
          : null
      );
    }
  }, []);

  const bankHandler = (e) => {
    debugger;
    let val = e.target.value;
    let checkVal = data && data?.find((item) => item.providerName === val);

    if (checkVal) {
      formik.setFieldValue('providerName', val);
      formik.setFieldError('providerName', 'Banky already exists');
    } else {
      formik.setFieldValue('providerName', val);
      formik.setFieldError('providerName', '');
    }
    formik.setFieldTouched('providerName', true);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      {console.log(formik.errors)}
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Bank
          </Typography>
          <FormControl
            fullWidth
            size="small"
            error={formik.touched?.providerName && Boolean(formik.errors?.providerName)}>
            <Select
              name="providerName"
              value={formik.values?.providerName}
              onChange={formik.handleChange}>
              <MenuItem value="DSL Bank">DSL Bank</MenuItem>
              <MenuItem value="ING">ING</MenuItem>
              <MenuItem value="Commerzbank">Commerzbank</MenuItem>
              <MenuItem value="Allianz">Allianz</MenuItem>
              <MenuItem value="DKB">DKB</MenuItem>
              <MenuItem value="MHB">MHB</MenuItem>
              <MenuItem value="Wustenrot">Wüstenrot</MenuItem>
              <MenuItem value="BHW">BHW</MenuItem>
              <MenuItem value="SignalIduna">SignalIduna</MenuItem>
              <MenuItem value="BKM">BKM</MenuItem>
              <MenuItem value="Alte leipziger">Alte leipziger</MenuItem>
              <MenuItem value="BBBank">BBBank</MenuItem>
              <MenuItem value="Deutsche Bank">Deutsche Bank</MenuItem>
              <MenuItem value="Qlick">Qlick</MenuItem>
              <MenuItem value="BNP Paribas">BNP Paribas</MenuItem>
            </Select>
            {formik.touched?.providerName && Boolean(formik.errors?.providerName) && (
              <FormHelperText error> {formik.errors?.providerName}</FormHelperText>
            )}
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Wunsch in %
          </Typography>
          <FormControl fullWidth size="small">
            <TextField
              size="small"
              name="expectations"
              value={formik.values?.expectations}
              onChange={formik.handleChange}
              error={formik.touched?.expectations && Boolean(formik.errors?.expectations)}
              helperText={formik.touched?.expectations && formik.errors?.expectations}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Ist-Situation in %
          </Typography>
          <FormControl fullWidth size="small">
            <TextField
              size="small"
              name="currentProvision"
              value={formik.values?.currentProvision}
              onChange={formik.handleChange}
              error={formik.touched?.currentProvision && Boolean(formik.errors?.currentProvision)}
              helperText={formik.touched?.currentProvision && formik.errors?.currentProvision}
            />
          </FormControl>
        </Grid>
        {/* <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Provision document
          </Typography>
          <FormControl fullWidth size="small"></FormControl>
        </Grid> */}
        <Grid item xs={12} textAlign="right">
          <Button variant="contained" type="submit">
            <Translations text="COMMON.SUBMIT" />
          </Button>
        </Grid>
      </Grid>
    </form>
  );
};

export default Banks;
