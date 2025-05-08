import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import {
  FormControl,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Typography
} from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { countries, getCountryName, newMerge, serverDateFormat } from '@/utils/hepler';
import {
  AdditionlInfoINGProffesianlGroupEnum,
  IdCardTypeEnum,
  industriesMHBEnum,
  OccupationEnum
} from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';

const Ing = ({ submitForms, setSubmitForms, name }) => {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo = importData?.households?.['0']?.applicants[name]?.additionalInfo?.industry;
  const initalState = {
    '@type': 'ZUSATZANGABEN_KUNDE_ING',
    professionGroup: 'PREVIOUS',
    industry: '',
    birthLand: '',
    privateHealthMonthlyExpense: '',
    otherNatinality: {
      '@type': '',
      otherNatinalities: []
    }
  };

  const formik = useFormik({
    initialValues: initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = (values) => {
    setApplicantData((prevState) => {
      const newHouseholds = [...prevState.households];
      const household = newHouseholds[0];
      const applicants = household.applicants;

      const previousArray =
        applicants[name]?.additionalInfo?.additional_informationProProduct_provider || [];

      applicants[name] = {
        ...applicants[name],
        additionalInfo: {
          ...applicants[name]?.additionalInfo,
          additional_informationProProduct_provider: [...previousArray, values]
        }
      };

      return {
        ...prevState,
        households: newHouseholds
      };
    });
  };

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
  }, [submitForms]);

  const submit = () => {
    if (formik.isValid) {
      formik.submitForm();
    } else {
      setSubmitForms(false);
    }
  };

  const getFullName = () => {
    const firstName =
      applicantData?.households?.['0']?.applicants?.[name]?.personData?.person?.firstName ?? '';
    const lastName =
      applicantData?.households?.['0']?.applicants?.[name]?.personData?.person?.lastName ?? '';

    const fullName = firstName + ' ' + lastName;
    return fullName;
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <>
      <Typography as="p" variant="label3" mb={4}>
        Antragsteller: {getFullName()}
      </Typography>
      <form onSubmit={formik.handleSubmit} style={{ background: '#f4f2f2', padding: '4px' }}>
        <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
          <Grid item xs={12} sm={4}>
            <Typography as="p" variant="label4" mb={2}>
              Bisher ausgewählt
            </Typography>
            <Typography as="p" variant="label3">
              {
                OccupationEnum[
                  applicantData?.households?.['0']?.applicants?.firstApplicant?.financialData
                    ?.occupation?.['@type']
                ]
              }
            </Typography>
          </Grid>
          <Grid item xs={12} sm={8}>
            <Typography as="p" variant="label4" mb={1}>
              Weitere Auswahlmöglichkeiten
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM size="small" native>
                <option value="PREVIOUS">Bisherige Auswahl übernehmen</option>
                {Object.keys(AdditionlInfoINGProffesianlGroupEnum).map((item) => {
                  return (
                    <option key={item} value={item}>
                      {AdditionlInfoINGProffesianlGroupEnum[item]}
                    </option>
                  );
                })}
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="p" variant="label4" mb={1}>
              Branche
            </Typography>
            <FormControl fullWidth style={{ width: '100%', maxWidth: '100%' }}>
              <CsSelectSM
                fullWidth
                value={formik.values.industry}
                name="industry"
                onChange={formik.handleChange}
                native>
                <option value="" disabled selected>
                  Wähle bitte ...
                </option>
                {Object.keys(industriesMHBEnum).map((item) => {
                  return (
                    <option key={item} value={item}>
                      {industriesMHBEnum[item]}
                    </option>
                  );
                })}
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}></Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="p" variant="label4" mb={1}>
              Geburtsland
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM size="small" native>
                {countries.map((item) => {
                  return (
                    <option key={item.code3} value={item.code}>
                      {item.label}
                    </option>
                  );
                })}
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}></Grid>

          {applicantData?.households?.['0']?.applicants?.firstApplicant?.personData
            ?.nationality && (
            <Grid item xs={12} sm={6}>
              <Typography as="p" variant="label4" mb={2}>
                Staatsangehoerigkeit
              </Typography>
              <Typography as="p" variant="label3">
                {getCountryName(
                  applicantData?.households?.['0']?.applicants?.firstApplicant?.personData
                    ?.nationality,
                  2
                )}
              </Typography>
            </Grid>
          )}
          <Grid item xs={12} sm={6}></Grid>
          <Grid item xs={12}>
            <Typography as="p" variant="label4" mb={1}>
              Sind weitere Staatsangehörigkeiten vorhanden?
            </Typography>
            <RadioGroup
              row
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="row-radio-buttons-group">
              <FormControlLabel
                value={'VORHANDENE_WEITERE_STAATSANGEHOERIGKEITEN'}
                control={<Radio />}
                label={<Translations text="COMMON.YES" />}
              />
              <FormControlLabel
                value={'KEINE_WEITERE_STAATSANGEHOERIGKEITEN'}
                control={<Radio />}
                label={<Translations text="COMMON.NO" />}
              />
            </RadioGroup>
          </Grid>
          <Grid item xs={12}>
            <Typography as="p" variant="label4" mb={1}>
              Wählen Sie bis zu maximal zwei weitere Staatsangehörigkeiten an
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth sx={{ marginBottom: '16px' }}>
              <CsSelectSM size="small" native mb={4}>
                {countries.map((item) => {
                  return (
                    <option key={item.code3} value={item.code}>
                      {item.label}
                    </option>
                  );
                })}
              </CsSelectSM>
            </FormControl>
            <FormControl fullWidth>
              <CsSelectSM size="small" native>
                {countries.map((item) => {
                  return (
                    <option key={item.code3} value={item.code}>
                      {item.label}
                    </option>
                  );
                })}
              </CsSelectSM>
            </FormControl>
          </Grid>
        </Grid>
      </form>
    </>
  );
};

export default Ing;
