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
import React, { useEffect } from 'react';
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
    professionGroup: undefined,
    industry: undefined,
    birthLand: undefined,
    privateHealthMonthlyExpense: undefined,
    otherNatinality: {
      '@type': undefined,
      otherNatinalities: []
    }
  };

  const formik = useFormik({
    initialValues: initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  useEffect(() => {
    // debugger;
    if (
      applicantData?.households?.['0']?.applicants?.[name]?.additionalInfo
        ?.additional_informationProProduct_provider
    ) {
      const previousArray =
        applicantData?.households?.['0']?.applicants?.[name]?.additionalInfo
          ?.additional_informationProProduct_provider || [];

      const filteredArray = previousArray.find(
        (item) => item?.['@type'] === 'ZUSATZANGABEN_KUNDE_ING'
      );

      // const newValues = filteredArray.find((item) => item['@type'] === 'ZUSATZANGABEN_KUNDE_ING');
      if (filteredArray) {
        formik.setValues(filteredArray);
      }
    }
  }, []);

  const handleSubmit = (values) => {
    if (
      values.professionGroup === 'PREVIOUS' ||
      [
        'ARBEITSLOSER',
        'HAUSHALTENDE_PERSON',
        'ANGESTELLTER',
        'ARBEITER',
        'BEAMTER',
        'SELBSTSTAENDIGER',
        'FREIBERUFLER',
        'RENTNER'
      ].includes(values.professionGroup)
    ) {
      values.professionGroup =
        applicantData?.households?.['0']?.applicants?.[name]?.financialData?.occupation?.['@type'];
    }

    if (values.otherNatinality?.['@type'] === 'KEINE_WEITERE_STAATSANGEHOERIGKEITEN') {
      values.otherNatinality.otherNatinalities = undefined;
    }

    setApplicantData((prevState) => {
      const newHouseholds = [...prevState.households];
      const household = newHouseholds[0];
      const applicants = household.applicants;

      const previousArray =
        applicants[name]?.additionalInfo?.additional_informationProProduct_provider || [];

      // Remove existing items with @type: "ZUSATZANGABEN_KUNDE_ING"
      const filteredArray = previousArray.filter(
        (item) => item?.['@type'] !== 'ZUSATZANGABEN_KUNDE_ING'
      );

      applicants[name] = {
        ...applicants[name],
        additionalInfo: {
          ...applicants[name]?.additionalInfo,
          additional_informationProProduct_provider: [...filteredArray, values]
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
      {console.log(formik.values)}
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
              <CsSelectSM
                size="small"
                native
                name="professionGroup"
                onChange={(e) => {
                  if (e.target.value === 'PREVIOUS') {
                    formik.setFieldValue(
                      'professionGroup',
                      applicantData?.households?.['0']?.applicants?.firstApplicant?.financialData
                        ?.occupation?.['@type']
                    );
                  } else {
                    formik.setFieldValue('professionGroup', e.target.value);
                  }
                }}
                value={formik.values.professionGroup}>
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
            {console.log('formik.values', formik.values)}
            {(formik.values.professionGroup === 'PREVIOUS' ||
              !formik.values.professionGroup ||
              [
                'ARBEITSLOSER',
                'HAUSHALTENDE_PERSON',
                'ANGESTELLTER',
                'ARBEITER',
                'BEAMTER',
                'SELBSTSTAENDIGER',
                'FREIBERUFLER',
                'RENTNER'
              ].includes(formik.values?.professionGroup)) && (
              <>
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
              </>
            )}
          </Grid>

          <Grid item xs={12} sm={6}></Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="p" variant="label4" mb={1}>
              Geburtsland
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM
                size="small"
                native
                name="birthLand"
                onChange={formik.handleChange}
                value={formik.values.birthLand}>
                <option value="" disabled selected>
                  Wähle bitte ...
                </option>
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
              name="otherNatinality['@type']"
              onChange={formik.handleChange}
              value={formik.values.otherNatinality?.['@type']}>
              <FormControlLabel
                checked={
                  formik.values.otherNatinality?.['@type'] ===
                  'VORHANDENE_WEITERE_STAATSANGEHOERIGKEITEN'
                }
                value={'VORHANDENE_WEITERE_STAATSANGEHOERIGKEITEN'}
                control={<Radio />}
                label={<Translations text="COMMON.YES" />}
              />
              <FormControlLabel
                checked={
                  formik.values.otherNatinality?.['@type'] ===
                  'KEINE_WEITERE_STAATSANGEHOERIGKEITEN'
                }
                value={'KEINE_WEITERE_STAATSANGEHOERIGKEITEN'}
                control={<Radio />}
                label={<Translations text="COMMON.NO" />}
              />
            </RadioGroup>
          </Grid>
          {formik.values.otherNatinality?.['@type'] ===
            'VORHANDENE_WEITERE_STAATSANGEHOERIGKEITEN' && (
            <>
              <Grid item xs={12}>
                <Typography as="p" variant="label4" mb={1}>
                  Wählen Sie bis zu maximal zwei weitere Staatsangehörigkeiten an
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth sx={{ marginBottom: '16px' }}>
                  <CsSelectSM
                    size="small"
                    native
                    mb={4}
                    name="otherNatinality.otherNatinalities[0]"
                    value={formik.values.otherNatinality.otherNatinalities?.['0']}
                    onChange={formik.handleChange}>
                    <option value="" disabled selected>
                      Wähle bitte ...
                    </option>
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
                  <CsSelectSM
                    size="small"
                    native
                    name="otherNatinality.otherNatinalities[1]"
                    value={formik.values.otherNatinality.otherNatinalities?.['1']}
                    onChange={formik.handleChange}>
                    <option value="" disabled selected>
                      Wähle bitte ...
                    </option>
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
            </>
          )}
          {console.log(
            'applicantData?.',
            applicantData?.households?.['0']?.applicants?.financialSituation?.expenses
              ?.totalPrivateHealthInsurancesMonthly
          )}
          {applicantData?.households?.['0']?.financialSituation?.expenses
            ?.totalPrivateHealthInsurancesMonthly && (
            <>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4" mb={1}>
                  Ausgaben für Private Krankenversicherung
                </Typography>
                <Typography as="p" variant="label3" mb={1}>
                  {
                    applicantData?.households?.['0']?.financialSituation?.expenses
                      ?.totalPrivateHealthInsurancesMonthly
                  }
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="p" variant="label4" mb={1}>
                  {' '}
                  Davon für {getFullName()}
                </Typography>
                <FormControl fullWidth>
                  <CsTextFieldSM
                    name="privateHealthMonthlyExpense"
                    value={formik.values.privateHealthMonthlyExpense}
                    onChange={formik.handleChange}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}></Grid>
            </>
          )}
        </Grid>
      </form>
    </>
  );
};

export default Ing;
