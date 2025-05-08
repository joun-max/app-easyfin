import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { FormControl, Grid, MenuItem, Typography } from '@mui/material';
import React from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { newMerge, serverDateFormat } from '@/utils/hepler';
import { IdCardTypeEnum, industriesMHBEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';

const MhbSector = ({ submitForms, setSubmitForms, name }) => {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo = importData?.households?.['0']?.applicants[name]?.additionalInfo?.industry;
  const initalState = {
    industry: ''
  };

  const formik = useFormik({
    initialValues: applicantData?.households?.['0']?.applicants[name]?.additionalInfo?.industry
      ? { industry: applicantData?.households?.['0']?.applicants[name]?.additionalInfo?.industry }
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
          industry: values.industry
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
          <Grid item xs={12} sm={6}>
            <FieldWithTooltip
              action={switchValueAction}
              name="industry"
              label={'Branche'}
              serverData={formik.values.industry}
              thirdPartyData={AddInfo?.iindustry}>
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
            </FieldWithTooltip>
          </Grid>
        </Grid>
      </form>
    </>
  );
};

export default MhbSector;
