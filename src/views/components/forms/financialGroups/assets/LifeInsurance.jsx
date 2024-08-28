import {
  Box,
  Button,
  Grid,
  Typography,
  TextField,
  Stack,
  IconButton,
  RadioGroup,
  FormControlLabel,
  Radio,
  InputAdornment,
  FormControl
} from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';

function LifeInsurance({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const [moreData, setMoreData] = React.useState({
    0: false,
    1: false,
    2: false
  });
  const initialState = {
    lifeOrPensionInsurance: [
      {
        repuchaseValue: '',
        premiumMonthly: '',
        detailsIfAdditionalSafety: {
          typeOfInsurance: '',
          insuranceCompany: '',
          contractNumber: '',
          rate: '',
          contractDate: '',
          endOfContract: '',
          sumInsured: '',
          administrateFeesAnnual: ''
        }
      }
    ]
  };
  const Schema = yup.object({
    lifeOrPensionInsurance: yup.array().of(
      yup.object().shape({
        repuchaseValue: yup.number().required('Field is required'),
        premiumMonthly: yup
          .number()
          .required('Field is required')
          .typeError('Only numbers are allowed')
      })
    )
  });
  const formik = useFormik({
    initialValues:
      applicantData.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance?.length >
      0
        ? {
            lifeOrPensionInsurance:
              applicantData.households?.['0']?.financialSituation?.assets?.lifeOrPensionInsurance
          }
        : initialState,
    validationSchema: Schema,
    onSubmit: (values) => {
      setFormDirty(!!formik.dirty);

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            assets: {
              ...household?.financialSituation?.assets,
              lifeOrPensionInsurance: values.lifeOrPensionInsurance
            }
          }
        }))
      }));
      closeSideBar();
    }
  });

  const addAnother = () => {
    formik.setTouched({});
    formik.setErrors({});

    let index = formik.values.lifeOrPensionInsurance.length;

    formik.setFieldValue(`lifeOrPensionInsurance[${index}]`, {
      repuchaseValue: '',
      premiumMonthly: ''
    });
  };

  const removeinsurance = (index) => {
    let rwv = formik.values.lifeOrPensionInsurance.filter((item, i) => i !== index);

    formik.setFieldValue(`lifeOrPensionInsurance`, rwv);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        {formik.values.lifeOrPensionInsurance?.map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="p" variant="body2">
                      <Translations text="HOUSEHOLD.FORM_FIELDS.INSURANCE" />
                      {index + 1}
                    </Typography>
                    {formik.values.lifeOrPensionInsurance.length > 1 && (
                      <IconButton onClick={() => removeinsurance(index)}>
                        <Icon icon="carbon:trash-can" width={15} />
                      </IconButton>
                    )}
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.REDEMPTION_VALUE" />
                  </Typography>
                  <TextField
                    fullWidth
                    autoFocus
                    size="small"
                    type="number"
                    className="w-100 c_input"
                    name={`lifeOrPensionInsurance[${index}].repuchaseValue`}
                    value={formik.values.lifeOrPensionInsurance[index]?.repuchaseValue}
                    onChange={formik.handleChange}
                    error={
                      formik.touched.lifeOrPensionInsurance &&
                      Boolean(formik.errors.lifeOrPensionInsurance?.[index]?.repuchaseValue)
                    }
                    helperText={
                      formik.touched.lifeOrPensionInsurance &&
                      formik.errors.lifeOrPensionInsurance?.[index]?.repuchaseValue
                    }
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="HOUSEHOLD.FORM_FIELDS.BONUS" />
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    className="w-100 c_input"
                    name={`lifeOrPensionInsurance[${index}].premiumMonthly`}
                    value={formik.values.lifeOrPensionInsurance[index]?.premiumMonthly}
                    onChange={formik.handleChange}
                    error={
                      formik.touched.lifeOrPensionInsurance &&
                      Boolean(formik.errors.lifeOrPensionInsurance?.[index]?.premiumMonthly)
                    }
                    helperText={
                      formik.touched.lifeOrPensionInsurance &&
                      formik.errors.lifeOrPensionInsurance?.[index]?.premiumMonthly
                    }
                  />
                </Grid>
                <Grid xs={12} item>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    color="primary.main"
                    onClick={() => setMoreData((prev) => ({ ...prev, [index]: !prev[index] }))}>
                    <Typography as="label" variant="label1" mb={1} color="primary.main">
                      <Translations text="HOUSEHOLD.ASSETS.DETAILS_ERFRASSEN" />
                    </Typography>
                    <Box>
                      <Icon
                        icon="vaadin:angle-down"
                        width="1.5em"
                        height="1.5em"
                        style={moreData[index] ? { transform: 'rotate(180deg)' } : {}}
                      />
                    </Box>
                  </Stack>
                </Grid>
                {moreData[index] && (
                  <>
                    <Grid item xs={12}>
                      <Typography as="p" mb={3}>
                        Diese Angaben sind nur bei Verwendung als Zusatzsicherheit notwendig.
                      </Typography>
                      <Typography as="p" variant="label1">
                        Art der Versicherung
                      </Typography>
                      <FormControl>
                        <RadioGroup
                          aria-labelledby="demo-radio-buttons-group-label"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.typeOfInsurance`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.typeOfInsurance
                          }
                          onChange={formik.handleChange}>
                          <FormControlLabel
                            sx={{ fontSize: '14px' }}
                            value="KAPITALBILDENDE_LEBENSVERSICHERUNG"
                            control={<Radio />}
                            label="Kapitalbildende Lebensversicherung"
                          />
                          <FormControlLabel
                            sx={{ fontSize: '14px' }}
                            value="FONDSGEBUNDENE_LEBENSVERSICHERUNG"
                            control={<Radio />}
                            label="Fondsgebundene Lebensversicherung"
                          />
                          <FormControlLabel
                            sx={{ fontSize: '14px' }}
                            value="KAPITALBILDENDE_RENTENVERSICHERUNG"
                            control={<Radio />}
                            label="Kapitalbildende Rentenversicherung"
                          />
                          <FormControlLabel
                            sx={{ fontSize: '14px' }}
                            value="FONDSGEBUNDENE_RENTENVERSICHERUNG"
                            control={<Radio />}
                            label="Fondsgebundene Rentenversicherung"
                          />
                          <FormControlLabel
                            sx={{ fontSize: '14px' }}
                            value="RISIKO_LEBENSVERSICHERUNG"
                            control={<Radio />}
                            label="Risikolebensversicherung"
                          />
                        </RadioGroup>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography as="p" variant="label1" mb={1}>
                        Versicherungsgesellschaft
                      </Typography>
                      <FormControl fullWidth>
                        <TextField
                          size="small"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.insuranceCompany`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.insuranceCompany
                          }
                          onChange={formik.handleChange}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography as="p" variant="label1" mb={1}>
                        Versicherungssumme
                      </Typography>
                      <FormControl fullWidth>
                        <TextField
                          size="small"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.sumInsured`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.sumInsured
                          }
                          onChange={formik.handleChange}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography as="p" variant="label1" mb={1}>
                        Tarif
                      </Typography>
                      <FormControl fullWidth>
                        <TextField
                          size="small"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.rate`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.rate
                          }
                          onChange={formik.handleChange}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography as="p" variant="label1" mb={1}>
                        Versicherungsnummer
                      </Typography>
                      <FormControl fullWidth>
                        <TextField
                          size="small"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.contractNumber`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.contractNumber
                          }
                          onChange={formik.handleChange}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography as="p" variant="label1" mb={1}>
                        Vertragsbeginn
                      </Typography>
                      <FormControl fullWidth>
                        <TextField
                          size="small"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.contractDate`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.contractDate
                          }
                          onChange={formik.handleChange}
                          type="date"
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography as="p" variant="label1" mb={1}>
                        Vertragsende
                      </Typography>
                      <FormControl fullWidth>
                        <TextField
                          size="small"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.endOfContract`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.endOfContract
                          }
                          onChange={formik.handleChange}
                          type="date"
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography as="p" variant="label1" mb={1}>
                        Verwaltungskosten
                      </Typography>
                      <FormControl fullWidth>
                        <TextField
                          size="small"
                          name={`lifeOrPensionInsurance[${index}].detailsIfAdditionalSafety.administrateFeesAnnual`}
                          value={
                            formik.values.lifeOrPensionInsurance[index]?.detailsIfAdditionalSafety
                              ?.administrateFeesAnnual
                          }
                          onChange={formik.handleChange}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </FormControl>
                    </Grid>
                  </>
                )}
              </Grid>
            </Grid>
          );
        })}

        <Grid item xs={12}>
          {formik.values.lifeOrPensionInsurance.length < 3 && (
            <Button
              size="small"
              variant="text"
              sx={{ textTransform: 'initial' }}
              onClick={addAnother}>
              <Icon icon="carbon:add-large" style={{ marginRight: '8px' }} />
              <Translations text="HOUSEHOLD.FORM_FIELDS.ADD_ANOTHER_INSURANCE" />
            </Button>
          )}
        </Grid>
        <Grid item xs={12}>
          <Box textAlign="right" mt={4}>
            <Button variant="contained" type="submit">
              <Translations text="COMMON.SAVE" />
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
}

export default LifeInsurance;
