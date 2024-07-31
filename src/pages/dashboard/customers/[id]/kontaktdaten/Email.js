import { Box, Grid, Typography, FormControl, Button } from '@mui/material';
import { toast } from 'react-toastify';
import { CsTextField } from '@/@core/components/styledComponents';
import React, { useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';

function Email() {
  const [loading, setLoading] = useState(false);
  const initialValue = {
    email: '',
    comment: ''
  };

  const validator = Yup.object({
    email: Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });

  const formik = useFormik({
    initialValues: initialValue,
    validationSchema: validator,
    onSubmit: (values) => {
      console.log(values);
    }
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography>E-mail</Typography>
          <FormControl fullWidth>
            <CsTextField
              onChange={formik.handleChange}
              value={formik.values.email}
              name="email"
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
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
            Speichern
          </Button>
        </Grid>
      </Grid>
    </form>
  );
}

export default Email;
