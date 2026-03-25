import { Fragment, useState,useEffect } from "react";

import { CsTextField, CsSelect, CsFormLabel } from '@/@core/components/styledComponents';
import {
  Grid,
  FormGroup,
  Typography,
  Button,
  FormControlLabel,
  Checkbox,
  Box,
  Stack,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  FormControl
} from "@mui/material";
import { useAuth } from "@/hooks/useAuth";
import * as yup from "yup";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { errorTransaltion } from "@/utils/hepler";
import FormError from "@/views/components/FormError";
// import { setLocale } from 'yup';

const Step4 = ({ steps, activeStep, handleBack, handleNext,submitForm,
  setSubmitForm, }) => {
  const { partnerOnboarding, setPartnerOnboarding } = useAuth();

 

  const schema = yup.object().shape({
    iban: yup.string().required(<Translations text='ERRORS.FEILD_REQUIRED' />),
  });

  const {
    control,
    setError,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitSuccessful, isSubmitting },
  } = useForm({
    defaultValues:partnerOnboarding,
    mode: "onBlur",
    // resolver: yupResolver(schema),
  });

  const submit = (data) => {
    setPartnerOnboarding({...partnerOnboarding,...data})
    handleNext()
  };

  useEffect(() => {
    if (isSubmitSuccessful) {
      reset({}, { keepValues: true });
    }
  }, [isSubmitSuccessful, reset]);

  useEffect(() => {
    if (isDirty && !isSubmitting) {
      setSubmitForm(true);
    }
  }, [isDirty]);
  return (
    <Fragment>

      <form onSubmit={handleSubmit(submit)}  style={{padding:"1rem"}}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: "text.primary" }}
            >
              {steps[activeStep].title}
            </Typography>
            <Typography variant="caption" component="p">
              {steps[activeStep].subtitle}
            </Typography>
          </Grid>


          <Grid item xs={12} sm={12} md={6}>
            <FormGroup>
              <CsFormLabel className="required">IBAN </CsFormLabel>
              <Controller
                name="iban"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsTextField
                    type="text"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
            </FormGroup>
            <FormError errors={errors} name="iban"/>
          </Grid>

          <Grid item xs={12} sm={12} md={6}>
            <FormGroup>
              <CsFormLabel>Recommendation From </CsFormLabel>
              <Controller
                name="referred_from"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsTextField
                    type="text"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
            </FormGroup>
          </Grid>

          <Grid
            item
            xs={12}
            sx={{ display: "flex", justifyContent: "space-between" }}
          >
            <Button
              size="large"
              variant="outlined"
              color="secondary"
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>
            <Button size="large" variant="contained" type="submit">
              {activeStep === steps.length - 1 ? "Submit" : " Save & Next"}
            </Button>
          </Grid>
        </Grid>
      </form>
    </Fragment>
  );
};

export default Step4;
