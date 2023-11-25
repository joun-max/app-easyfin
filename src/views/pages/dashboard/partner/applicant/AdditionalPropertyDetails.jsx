import React from 'react'
import { useFormik, FieldArray } from "formik";
import * as yup from "yup";
import { useAuth } from "@/hooks/useAuth";
import { Grid, Stack, Typography, Box, Divider } from "@mui/material";
import Basisangaben from "@/views/components/forms/applicantStep2/Basisangaben";
import Nutzung from "@/views/components/forms/applicantStep2/Nutzung";
import Additional from "@/views/components/forms/applicantStep2/Additional";

function AdditionalPropertyDetails() {
    const initialState = {
        
      };
      // const Schema = yup.object({
      //   amountSaved: yup.number().required("Field is required"),
      //   savingscontribution: yup.number().required("Field is required"),
    
      // })
      const formik = useFormik({
        initialValues: initialState,
        //   validationSchema: Schema,
        onSubmit: (values) => {
          console.log("values", values);
        },
      });
  return (
    <form>
         <Stack direction="row" gap={4}>
        <Box flexBasis={"50%"}>
          <Typography as="p" variant="body1" mb={3}>
            Basisangaben
          </Typography>
          <Grid
            container
            spacing={2}
            marginLeft={0}
            width="100%"
            className="bg_main applicant_form"
          >
            <Basisangaben formik={formik} />
          </Grid>
        </Box>
        <Box flexBasis={"50%"}>
          <Typography as="p" variant="body1" mb={3}>
            Nutzung
          </Typography>
          <Grid
            container
            spacing={2}
            marginLeft={0}
            width="100%"
            className="bg_main applicant_form"
          >
            <Nutzung formik={formik} />
          </Grid>

          <Typography as="p" variant="body1" mt={3} mb={3}>
            Additional information
          </Typography>
          <Grid
            container
            spacing={2}
            marginLeft={0}
            width="100%"
            className="bg_main applicant_form"
          >
            <Additional formik={formik} />
          </Grid>
        </Box>
      </Stack>
    </form>
  )
}

export default AdditionalPropertyDetails