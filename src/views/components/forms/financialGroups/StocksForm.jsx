import { Box, Button, Grid, Typography,TextField } from "@mui/material";
import React from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { useAuth } from "@/hooks/useAuth";


function StocksForm({closeSideBar}) {
  const { applicantData, setApplicantData } = useAuth();

  const initialState = {
    marketValue: "",
    dividends: "",
  };
  const Schema = yup.object({
    marketValue: yup.number().required("Field is required").typeError('Only numbers are allowed'),
    dividends: yup.number().typeError('Only numbers are allowed')

  })
  const formik = useFormik({
    initialValues: applicantData.finance?.securitiesStocks ? applicantData.finance?.securitiesStocks : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      setApplicantData({
        ...applicantData,
        finance: {
          ...applicantData.finance,
          ["securitiesStocks"]: { ...values },
        },
      });
      closeSideBar()
    },
  });
  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <label className="f15w400 label_block">Market value</label>
          <TextField
                        fullWidth
                        size='small'
            type="number"
            className="w-100 c_input"
            name="marketValue"
            value={formik.values.marketValue}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">{formik.touched.marketValue && formik.errors.marketValue}</Typography>
        </Grid>
        <Grid item xs={12}>
          <label className="f15w400 label_block">Dividends</label>
          <TextField
                        fullWidth
                        size='small'
            type="number"
            className="w-100 c_input"
            name="dividends"
            value={formik.values.dividends}
            onChange={formik.handleChange}
          />
            <Typography as="p" fontSize="13px" color="error.main">{formik.touched.dividends && formik.errors.dividends}</Typography>
        </Grid>
        <Grid item xs={12}>
          <Box textAlign="right" mt={4}>
            <Button variant="contained" type="submit">
              Save
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
}

export default StocksForm;
