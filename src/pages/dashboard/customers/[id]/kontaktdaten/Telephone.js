import { Box, Grid, Typography, FormControl, Button, CircularProgress } from '@mui/material';
import { toast } from 'react-toastify';
import { CsTextField } from '@/@core/components/styledComponents';
import React, { useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import { AddContacts } from '@/services/api/private/Customer';

function Telephone({ id, type, reload }) {
  const [loading, setLoading] = useState(false);
  const initialValue = {
    telephone: '',
    comment: ''
  };

  const validator = Yup.object({
    telephone: Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });

  const formik = useFormik({
    initialValues: initialValue,
    validationSchema: validator,
    onSubmit: (values) => {
      formHandler(values);
    }
  });

  const formHandler = async (values) => {
    try {
      setLoading(true);
      let res = await AddContacts(id, {
        '@type': 'TELEPHONE',
        value: values.telephone,
        type: type,
        stared: false
      });
      if (res && res.success) {
        toast.success('Successfully added');
        setLoading(false);
        formik.resetForm();
        reload((prev) => !prev);
      }
    } catch (error) {}
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography>Telefon</Typography>
          <FormControl fullWidth>
            <CsTextField
              onChange={formik.handleChange}
              value={formik.values.telephone}
              name="telephone"
              error={formik.touched.telephone && Boolean(formik.errors.telephone)}
              helperText={formik.touched.telephone && formik.errors.telephone}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Typography>Kommentar (optional)</Typography>
          <FormControl fullWidth>
            <CsTextField
              onChange={formik.handleChange}
              value={formik.values.comment}
              name="comment"
              error={formik.touched.comment && Boolean(formik.errors.comment)}
              helperText={formik.touched.comment && formik.errors.comment}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} textAlign="right">
          <Button variant="contained" type="submit">
            Speichern{' '}
            {loading && <CircularProgress size={15} sx={{ marginLeft: '8px', color: '#fff' }} />}
          </Button>
        </Grid>
      </Grid>
    </form>
  );
}

export default Telephone;
