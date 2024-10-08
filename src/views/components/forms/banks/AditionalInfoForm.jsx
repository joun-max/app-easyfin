import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { FormControl, Grid, MenuItem, Typography } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { newMerge, serverDateFormat } from '@/utils/hepler';
import { IdCardTypeEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';

const AditionalInfoForm = ({ submitForms, setSubmitForms, name }) => {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo =
    importData?.households?.['0']?.applicants[name]?.additionalInfo?.identificationData;
  const initalState = {
    idType: {
      '@type': '',
      typ: ''
    },
    idNumber: '',
    issueDate: '',
    issueAuthority: ''
  };

  const formik = useFormik({
    initialValues: applicantData?.households?.['0']?.applicants[name]?.additionalInfo
      ?.identificationData
      ? applicantData?.households?.['0']?.applicants[name]?.additionalInfo?.identificationData
      : initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = (values) => {
    setApplicantData((prevState) => {
      const newHouseholds = [...prevState.households];
      const household = newHouseholds[0];
      const applicants = household.applicants;

      applicants[name] = {
        ...applicants[name],
        additionalInfo: {
          ...applicants[name]?.additionalInfo,
          identificationData: values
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
        {console.log('BANKING', formik.values)}
        Antragsteller: {getFullName()}
      </Typography>
      <form onSubmit={formik.handleSubmit} style={{ background: '#f4f2f2', padding: '4px' }}>
        <Grid container columnSpacing={4} rowSpacing={2} flexWrap="wrap">
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="idType['@type']"
              label={'Ausweisart'}
              serverData={formik.values.idType?.['@type']}
              thirdPartyData={AddInfo?.idType?.['@type']}>
              <FormControl fullWidth style={{ width: '100%', maxWidth: '100%' }}>
                <CsSelectSM
                  fullWidth
                  value={formik.values.idType?.['@type']}
                  name="idType['@type']"
                  onChange={formik.handleChange}>
                  <MenuItem value="">Wähle bitte ...</MenuItem>
                  <MenuItem value={IdCardTypeEnum.PERSONALAUSWEIS}>Personalausweis</MenuItem>
                  <MenuItem value={IdCardTypeEnum.REISEPASS}>Reisepass</MenuItem>
                  <MenuItem value={IdCardTypeEnum.ANDERE_AUSWEISART}>anderer Ausweis</MenuItem>
                </CsSelectSM>
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="idNumber"
              label={'Ausweisnummer'}
              serverData={formik.values.idNumber}
              thirdPartyData={AddInfo?.idNumber}>
              <FormControl>
                <CsTextFieldSM
                  value={formik.values.idNumber}
                  name="idNumber"
                  onChange={formik.handleChange}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              action={switchValueAction}
              name="issueDate"
              label={'Ausstellungsdatum'}
              serverData={formik.values?.issueDate}
              thirdPartyData={AddInfo?.issueDate}>
              <FormControl fullWidth>
                <CsTextFieldSM
                  fullWidth
                  type="date"
                  value={serverDateFormat(formik.values.issueDate)}
                  name="issueDate"
                  onChange={formik.handleChange}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FieldWithTooltip
              isDifference={formik.values.isDifferent || formik.values.iNew ? true : false}
              action={switchValueAction}
              name="issueAuthority"
              label={' Ausstellende Behörde'}
              serverData={formik.values?.issueAuthority}
              thirdPartyData={AddInfo?.issueAuthority}>
              <FormControl>
                <CsTextFieldSM
                  value={formik.values.issueAuthority}
                  name="issueAuthority"
                  onChange={formik.handleChange}
                />
              </FormControl>
            </FieldWithTooltip>
          </Grid>
          {formik.values.idType?.['@type'] === IdCardTypeEnum.ANDERE_AUSWEISART && (
            <Grid item xs={12} sm={3}>
              <FieldWithTooltip
                action={switchValueAction}
                name="idType.typ"
                label={' anderer Ausweis'}
                serverData={formik.values?.idType.typ}
                thirdPartyData={AddInfo?.idType.typ}>
                <FormControl>
                  <CsTextFieldSM
                    value={formik.values.idType.typ}
                    name="idType.typ"
                    onChange={formik.handleChange}
                  />
                </FormControl>
              </FieldWithTooltip>
            </Grid>
          )}
        </Grid>
      </form>
    </>
  );
};

export default AditionalInfoForm;
