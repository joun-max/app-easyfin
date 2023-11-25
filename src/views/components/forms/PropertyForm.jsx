import { Box, Button, Grid, Stack,Typography } from '@mui/material'
import React from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { useAuth } from "@/hooks/useAuth";

function PropertyForm({closeSideBar}) {
    const { applicantData, setApplicantData } = useAuth();

    const initialState = {
        street: "",
        no:"",
        zipCode:"",
        marketValue:"",
        livingSpace:"",
        propertyUses:"",
      };
      const Schema = yup.object({
        street: yup.string().required("Field is required"),
        no: yup.string().required("Field is required"),
        zipCode: yup.string().required("Field is required"),
        marketValue: yup.string().required("Field is required"),
    
      })
      const formik = useFormik({
        initialValues: applicantData.finance?.otherProperty
        ? applicantData.finance?.otherProperty
        : initialState,
        validationSchema: Schema,
        onSubmit: (values) => {
          setApplicantData({
            ...applicantData,
            finance: {
              ...applicantData.finance,
              ["otherProperty"]: { ...values },
            },
          });
          closeSideBar(false)
        },
      });


  return (
    <form onSubmit={formik.handleSubmit}>
    <Grid container spacing={2}>
        <Grid item xs={12}>
        <label className="f15w400 label_block">Street</label>
          <input
            type="text"
            className="w-100 c_input"
            name="street"
            value={formik.values.street}
            onChange={formik.handleChange}
          />
            <Typography as="p" fontSize="13px" color="error.main">{formik.touched.street && formik.errors.street}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
        <label className="f15w400 label_block">No.</label>
          <input
            type="text"
            className="w-100 c_input"
            name="no"
            value={formik.values.no}
            onChange={formik.handleChange}
          />
            <Typography as="p" fontSize="13px" color="error.main">{formik.touched.no && formik.errors.no}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
        <label className="f15w400 label_block">Zipcode</label>
          <input
            type="text"
            className="w-100 c_input"
            name="zipCode"
            value={formik.values.zipCode}
            onChange={formik.handleChange}
          />
            <Typography as="p" fontSize="13px" color="error.main">{formik.touched.zipCode && formik.errors.zipCode}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
        <label className="f15w400 label_block">Market value</label>
          <input
            type="text"
            className="w-100 c_input"
            name="marketValue"
            value={formik.values.marketValue}
            onChange={formik.handleChange}
          />
            <Typography as="p" fontSize="13px" color="error.main">{formik.touched.marketValue && formik.errors.marketValue}</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
        <label className="f15w400 label_block">Total living space</label>
        <Box position="relative">
          <input
            type="text"
            className="w-100 c_input"
            name="livingSpace"
            value={formik.values.livingSpace}
            onChange={formik.handleChange}
          /><span className="input-props" >m<sup>2</sup></span>
          </Box>
        </Grid>
        <Grid item xs={12} sm={12}>
        <label className="f15w400 label_block">How is the property used</label>
        <span>
          <input type="radio" value="selfUsed"  name="propertyUses" id="selfUsed"
            onChange={formik.handleChange}/>
          <label className="f15w400"  style={{ marginLeft: "5px" }} htmlFor="selfUsed">Self-used</label>
          </span>
          <span  style={{ marginLeft: "25px" }}>
          <input type="radio" value="Rented"  name="propertyUses" id="rented" onChange={formik.handleChange}/>
          <label className="f15w400"  style={{ marginLeft: "5px" }} htmlFor="rented">Rented</label>
          </span>
          <span  style={{ marginLeft: "25px" }}>
          <input type="radio" value="Both"  name="propertyUses" id="Both" 
            onChange={formik.handleChange}/>
          <label className="f15w400"  style={{ marginLeft: "5px" }} htmlFor="Both">Both</label>
          </span>
        </Grid>
        <Grid item xs={12}>
            <Box textAlign="right" mt={4}><Button variant='contained' type='submit'>Save</Button></Box>
        </Grid>
    </Grid>
    </form>
  )
}

export default PropertyForm