import Translations from '@/layouts/components/Translations';
import {
  IconButton,
  InputAdornment,
  Stack,
  Typography,
  FormControl,
  Grid,
  Button,
  Box,
  Popper,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import {
  FinancingModulesEnum,
  KfwEnergyEfficiencyStandardEnum,
  KfwProgramEnum
} from '@/utils/LoanAppEnums ';
import KfwFinanceRequestPopup from '@/views/components/KfwFinanceRequestPopup';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';

// Program 261
function KfwEnergy({ close, editKey = undefined, amount, fmodule }) {
  const { applicantData, setApplicantData, calculationResults, setCaculationResults } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const handlePoper = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen((previousOpen) => !previousOpen);
  };

  const canBeOpen = open && Boolean(anchorEl);
  const id = canBeOpen ? 'transition-popper' : undefined;
  const initialState = {
    referenceId: '',
    loanAmount: '',
    kfwFinally: '',
    repaymentRequest: '',
    program: {
      '@type': KfwProgramEnum.KFW_PROGRAMM_261_SANIERUNG
    }
  };
  React.useEffect(() => {
    formik.setFieldValue('loanAmount', Math.abs(amount));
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
        // setCaculationResults((prev) => ({
        //   ...prev,
        //   financeAmount: Number(prev.financeAmount) + Number(values.loanAmount)
        // }));
        close();
      } else {
        setApplicantData((prevState) => ({
          ...prevState,
          financeRequirement: {
            ...prevState.financeRequirement,
            financingModules: [
              ...prevState.financeRequirement.financingModules,
              {
                '@type': FinancingModulesEnum.KFW_DARLEHEN,
                ...values
              }
            ]
          }
        }));
        // setCaculationResults((prev) => ({
        //   ...prev,
        //   financeAmount: Number(prev.financeAmount) + Number(values.loanAmount)
        // }));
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
        <Typography as="p" variant="h6">
          {/* program 261 */}
          <Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENT_PROGRAM" />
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
              <Typography as="label" variant="label1" mb={1}>
                <Translations text="PLAN_OBJECT_DATA.KFW.TERM_RATE_FIXATION" />
              </Typography>
              <Box
                onClick={handlePoper}
                sx={{
                  lineHeight: '1.4375em',
                  color: 'rgba(34, 34, 34, 1)',
                  padding: '14px',
                  width: '100%',
                  height: '40px',
                  fontSize: '14px',
                  borderRadius: '4px',
                  border: '1px solid rgba(34, 34, 34,.4)',
                  cursor: 'pointer'
                }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="start"
                  gap={4}
                  sx={{ marginTop: '-5px' }}>
                  <Box textAlign="right" alignSelf="flex-end" flex={1}>
                    <Typography as="p" textAlign="right">
                      {console.log('FORMIK>VALUES', formik.values)}
                      {formik.values?.program?.termInyears
                        ? formik.values?.program?.termInyears + 'LZ /'
                        : ''}
                      {formik.values?.program?.fixedInterestInyears
                        ? formik.values?.program?.fixedInterestInyears + 'ZB /'
                        : ''}
                      {formik.values?.program?.repaymentFreeStartupYears
                        ? formik.values?.program?.repaymentFreeStartupYears + 'TA'
                        : ''}
                    </Typography>
                  </Box>
                  <Box textAlign="right">
                    <Icon
                      icon="uil:angle-down"
                      width={20}
                      style={open ? { transform: 'rotate(180deg)' } : {}}
                    />
                  </Box>
                </Stack>
              </Box>

              <Popper
                id={id}
                open={open}
                anchorEl={anchorEl}
                sx={{ zIndex: 9999999 }}
                placement="bottom-start">
                <KfwFinanceRequestPopup
                  formik={formik}
                  close={handlePoper}
                  duration={[10, 20, 30]}
                  rate={[10]}
                />
              </Popper>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="program.kfwEnergyEfficiencyStandard"
                label={<Translations text="PLAN_OBJECT_DATA.KFW.ENERGY_EFFICIENCY_HOUSE" />}
                serverData={formik.values?.program?.kfwEnergyEfficiencyStandard}
                thirdPartyData={fmodule?.thirdPartyData?.program?.kfwEnergyEfficiencyStandard}>
                <CsSelect
                  name="program.kfwEnergyEfficiencyStandard"
                  value={formik.values?.program?.kfwEnergyEfficiencyStandard}
                  onChange={formik.handleChange}>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_40_EEK}>
                    Effizienzhaus 40 EEK
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_40}>
                    Effizienzhaus 40
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_55_EEK}>
                    Effizienzhaus 55 EEK
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_55}>
                    Effizienzhaus 55
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_70_EEK}>
                    Effizienzhaus 70 EEK
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_70}>
                    Effizienzhaus 70
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_85_EEK}>
                    Effizienzhaus 85 EEK
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_85}>
                    Effizienzhaus 85
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_DENKMAL_EEK}>
                    Effizienzhaus Denkmal EEK
                  </MenuItem>
                  <MenuItem value={KfwEnergyEfficiencyStandardEnum.STANDARD_DENKMAL}>
                    Effizienzhaus Denkmal
                  </MenuItem>
                </CsSelect>
              </FieldWithTooltip>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl sx={{ minWidth: '300px' }}>
              <FieldWithTooltip
                action={switchValueAction}
                name="program.kfwRenovationRoadmapAhead"
                label={''}
                serverData={formik.values?.program?.kfwRenovationRoadmapAhead}
                thirdPartyData={fmodule?.thirdPartyData?.program?.kfwRenovationRoadmapAhead}>
                <FormGroup>
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    control={
                      <Checkbox
                        name="program.kfwRenovationRoadmapAhead"
                        onChange={(e) =>
                          formik.setFieldValue(
                            'program.kfwRenovationRoadmapAhead',
                            e.target.checked
                          )
                        }
                        checked={formik.values?.program?.kfwRenovationRoadmapAhead}
                      />
                    }
                    label={<Translations text="PLAN_OBJECT_DATA.KFW.SERIAL_RENOVATION" />}
                  />
                </FormGroup>
              </FieldWithTooltip>
            </FormControl>
          </Grid>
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

export default KfwEnergy;
