import Translations from '@/layouts/components/Translations';
import {
  IconButton,
  InputAdornment,
  Stack,
  Typography,
  FormControl,
  Grid,
  Button,
  Select,
  Box
} from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import { CsTextField } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { BridgeFinancingIntendedUseName, FinancingModulesEnum } from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';

function BridgeFianacing({ close, editKey = undefined, amount, fmodule, provision }) {
  const { applicantData, setApplicantData, calculationResults, setCaculationResults } = useAuth();

  const initialState = {
    '@type': 'ZWISCHENFINANZIERUNG',
    referenceId: '',
    loanAmount: '',
    maximumRunningTimeinMonths: '',
    IntendedUse: '',
    detailsUse: '',
    provision: ''
  };

  React.useEffect(() => {
    formik.setFieldValue(
      'loanAmount',
      formik?.values?.loanAmount ? formik?.values?.loanAmount : Math.abs(amount)
    );
  }, [amount]);
  const formik = useFormik({
    initialValues:
      editKey === 0 || editKey !== undefined
        ? applicantData?.financeRequirement?.financingModules?.[editKey]
        : initialState,
    onSubmit: (values) => {
      if (editKey !== undefined || editKey === 0) {
        let moduli = applicantData?.financeRequirement?.financingModules;
        moduli[editKey] = {
          ...moduli?.[editKey],
          ...values
        };
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            financingModules: moduli
          }
        }));

        close();
      } else {
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            financingModules: [
              ...prevState.financeRequirement.financingModules,
              {
                ...values
              }
            ]
          }
        }));

        close();
      }
    }
  });
  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };
  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography as="p" variant="h5">
          <Translations text="PLAN_OBJECT_DATA.FINANCING_MODULE_OPTIONS.BRIDGE_FINANCE" />
        </Typography>
        <IconButton onClick={close} size="small">
          <Icon icon="carbon:close" width="24" />
        </IconButton>
      </Stack>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={4} mt={3}>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="loanAmount"
                label={<Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.LOAN_AMOUNT" />}
                serverData={formik.values?.loanAmount}
                thirdPartyData={fmodule?.thirdPartyData?.loanAmount}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">€</InputAdornment>
                  }}
                  name="loanAmount"
                  value={formik.values?.loanAmount}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="IntendedUse"
                label={'Verwendungszweck'}
                serverData={formik.values?.IntendedUse}
                thirdPartyData={fmodule?.thirdPartyData?.IntendedUse}>
                <Select
                  native
                  size="small"
                  value={formik.values?.IntendedUse}
                  onChange={formik.handleChange}
                  name={'IntendedUse'}>
                  <option value="">
                    <Translations text="COMMON.SELECT" />
                  </option>
                  {Object.keys(BridgeFinancingIntendedUseName).map((item) => {
                    return (
                      <option value={item} key={item}>
                        {BridgeFinancingIntendedUseName[item]}
                      </option>
                    );
                  })}
                </Select>
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="maximumRunningTimeinMonths"
                label={'Maximale Laufzeit'}
                serverData={formik.values?.maximumRunningTimeinMonths}
                thirdPartyData={fmodule?.thirdPartyData?.maximumRunningTimeinMonths}>
                <CsTextField
                  fullWidth
                  type="number"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">Monate</InputAdornment>
                  }}
                  name="maximumRunningTimeinMonths"
                  value={formik.values?.maximumRunningTimeinMonths}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="detailsUse"
                label={'Details zur Verwendung'}
                serverData={formik.values?.detailsUse}
                thirdPartyData={fmodule?.thirdPartyData?.detailsUse}>
                <CsTextField
                  multiline
                  fullWidth
                  type="number"
                  name="detailsUse"
                  value={formik.values?.detailsUse}
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          {console.log('provision', provision)}
          {provision && (
            <Grid item xs={12}>
              <FormControl sx={{ minWidth: '300px' }}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="provision"
                  label={'Provision'}
                  serverData={formik.values?.provision}
                  thirdPartyData={fmodule?.thirdPartyData?.provision}>
                  <CsTextField
                    fullWidth
                    type="number"
                    InputProps={{
                      endAdornment: <InputAdornment position="end">%</InputAdornment>
                    }}
                    name="provision"
                    value={formik.values?.provision}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </FormControl>
            </Grid>
          )}
          <Grid item xs={12}>
            <Box
              sx={{
                position: 'sticky',
                bottom: 0,
                right: 0,
                textAlign: 'right',
                marginTop: '1rem'
              }}>
              <Button variant="contained" type="submit">
                <Translations text="COMMON.SAVE" />
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </>
  );
}

export default BridgeFianacing;
