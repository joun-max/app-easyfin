import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  Stack,
  IconButton,
  FormControl,
  MenuItem,
  InputAdornment,
  Select
} from '@mui/material';
import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import Translations from '@/layouts/components/Translations';
import WithToolTip from '../WithToolTip';
import { mergeAndShowDifferences } from '@/utils/hepler';

function buildingSavingContractsContractForm({ closeSideBar }) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const [forceRerender, setForceRender] = useState(0);
  const [moreData, setMoreData] = useState({
    0: false,
    1: false,
    2: false
  });
  const initialState = {
    buildingSavingContracts: [
      {
        savedAmount: '',
        contributionMonthly: '',
        savingsBank: '',
        rates: '',
        buildingSavingsSum: '',
        annualFee: '',
        contractNumber: '',
        startOfContract: '',
        allocationDate: ''
      }
    ]
  };

  const Schema = yup.object({
    buildingSavingContracts: yup.array().of(
      yup.object().shape({
        savedAmount: yup.number().required('Field is required').typeError('Only number accepted'),
        contributionMonthly: yup
          .number()
          .required('Field is required')
          .typeError('Only number accepted')
      })
    )
  });
  const formik = useFormik({
    initialValues:
      applicantData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts?.length >
      0
        ? {
            buildingSavingContracts:
              applicantData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts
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
              buildingSavingContracts: values.buildingSavingContracts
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

    let index = formik.values.buildingSavingContracts.length;

    formik.setFieldValue(`buildingSavingContracts[${index}]`, {
      savedAmount: '',
      contributionMonthly: ''
    });

    // Force re-render
    setForceRender((prev) => prev + 1);
  };

  const removeinsurance = (index) => {
    let rwv = formik.values.buildingSavingContracts.filter((item, i) => i !== index);

    formik.setFieldValue(`buildingSavingContracts`, rwv);
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        {mergeAndShowDifferences(
          formik.values.buildingSavingContracts,
          importData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts
        ).map((item, index) => {
          return (
            <Grid item xs={12} key={index} sx={{ background: '#f7f7f7' }} p={3} mb={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography as="label" variant="body2">
                      <Translations text="HOUSEHOLD.FORM_FIELDS.SAVINGS_CONTRIBUTION" />
                      {index + 1}
                    </Typography>
                    {mergeAndShowDifferences(
                      formik.values.buildingSavingContracts,
                      importData.households?.['0']?.financialSituation?.assets
                        ?.buildingSavingContracts
                    ).length > 1 && (
                      <IconButton onClick={() => removeinsurance(index)}>
                        <Icon icon="carbon:trash-can" width={15} />
                      </IconButton>
                    )}
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`buildingSavingContracts[${index}].savedAmount`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT_SAVED" />}
                    serverData={formik.values.buildingSavingContracts?.[index]?.savedAmount}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.assets
                        ?.buildingSavingContracts?.[index]?.savedAmount
                    }>
                    <TextField
                      fullWidth
                      autoFocus
                      size="small"
                      type="number"
                      className="w-100 c_input"
                      name={`buildingSavingContracts[${index}].savedAmount`}
                      value={formik.values.buildingSavingContracts?.[index]?.savedAmount}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.buildingSavingContracts &&
                        Boolean(formik.errors.buildingSavingContracts?.[index]?.savedAmount)
                      }
                      helperText={
                        formik.touched.buildingSavingContracts &&
                        formik.errors.buildingSavingContracts?.[index]?.savedAmount
                      }
                    />
                  </WithToolTip>
                </Grid>
                <Grid item xs={12}>
                  <WithToolTip
                    action={switchValueAction}
                    name={`buildingSavingContracts[${index}].contributionMonthly`}
                    label={<Translations text="HOUSEHOLD.FORM_FIELDS.SAVINGS_CONTRIBUTION" />}
                    serverData={formik.values.buildingSavingContracts?.[index]?.contributionMonthly}
                    thirdPartyData={
                      importData.households?.['0']?.financialSituation?.assets
                        ?.buildingSavingContracts?.[index]?.contributionMonthly
                    }>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      className="w-100 c_input"
                      name={`buildingSavingContracts[${index}].contributionMonthly`}
                      value={formik.values.buildingSavingContracts?.[index]?.contributionMonthly}
                      onChange={formik.handleChange}
                      error={
                        formik.touched.buildingSavingContracts &&
                        Boolean(formik.errors.buildingSavingContracts?.[index]?.contributionMonthly)
                      }
                      helperText={
                        formik.touched.buildingSavingContracts &&
                        formik.errors.buildingSavingContracts?.[index]?.contributionMonthly
                      }
                    />
                  </WithToolTip>

                  <Typography as="p" fontSize="13px" color="error.main">
                    {formik.touched.contributionMonthly && formik.errors.contributionMonthly}
                  </Typography>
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
                      <WithToolTip
                        action={switchValueAction}
                        name={`buildingSavingContracts[${index}].savingsBank`}
                        label={'Bausparkasse'}
                        serverData={formik.values.buildingSavingContracts?.[index]?.savingsBank}
                        thirdPartyData={
                          importData.households?.['0']?.financialSituation?.assets
                            ?.buildingSavingContracts?.[index]?.savingsBank
                        }>
                        <FormControl fullWidth size="small">
                          <Select
                            name={`buildingSavingContracts[${index}].savingsBank`}
                            value={formik.values.buildingSavingContracts?.[index]?.savingsBank}
                            onChange={formik.handleChange}>
                            <MenuItem value="">Wähle bitte ...</MenuItem>
                            <MenuItem value="AACHENER_BAUSPARKASSE">Aachener Bausparkasse</MenuItem>
                            <MenuItem value="ALTE_LEIPZIGER_BAUSPAR">
                              Alte Leipziger Bauspar
                            </MenuItem>
                            <MenuItem value="ALTE_LEIPZIGER_BAUSPAR_RATENKREDIT">
                              Alte Leipziger Bauspar Ratenkredit
                            </MenuItem>
                            <MenuItem value="BAUSPARKASSE_MAINZ">BKM</MenuItem>
                            <MenuItem value="BAUSPARKASSE_SCHWAEBISCH_HALL">
                              BSK Schwäbisch Hall
                            </MenuItem>
                            <MenuItem value="BHW">BHW Bausparkasse</MenuItem>
                            <MenuItem value="BSQ_BAUSPAR">BSQ Bauspar</MenuItem>
                            <MenuItem value="DEBEKA_BAUSPARKASSE">Debeka Bausparkasse</MenuItem>
                            <MenuItem value="DEUTSCHE_BANK_BAUSPAR">
                              BHW (für Deutsche Bank Wohndarlehen)
                            </MenuItem>
                            <MenuItem value="BADENIA">Badenia</MenuItem>
                            <MenuItem value="DEUTSCHER_RING">start:bausparkasse</MenuItem>
                            <MenuItem value="LBS_BAYERN">LBS Süd (Marktgebiet Bayern)</MenuItem>
                            <MenuItem value="LBS_NORD">LBS NordWest</MenuItem>
                            <MenuItem value="LBS_BREMEN">LBS Bremen</MenuItem>
                            <MenuItem value="LBS_HESSEN_THUERINGEN">LBS Hessen-Thüringen</MenuItem>
                            <MenuItem value="LBS_SCHLESWIG_HOLSTEIN_HAMBURG">LBS_NordOst</MenuItem>
                            <MenuItem value="LBS_RHEINLAND_PFALZ">LBS Rheinland-Pfalz</MenuItem>
                            <MenuItem value="LBS_WEST">LBS NordWest (MG West)</MenuItem>
                            <MenuItem value="LBS_OST">LBS NordOst (MG Ost)</MenuItem>
                            <MenuItem value="LBS_SAAR">LBS Saar</MenuItem>
                            <MenuItem value="LBS_SUEDWEST">LBS Süd (Marktgebiet Südwest)</MenuItem>
                            <MenuItem value="LBS_BADEN_WUERTTEMBERG">
                              LBS Baden-Württemberg
                            </MenuItem>
                            <MenuItem value="SIGNAL_IDUNA">Signal Iduna</MenuItem>
                            <MenuItem value="SIGNAL_IDUNA_BAUSPAR">Signal Iduna</MenuItem>
                            <MenuItem value="WUESTENROT">Bausparkasse Wüstenrot</MenuItem>
                          </Select>
                        </FormControl>
                      </WithToolTip>
                    </Grid>
                    <Grid item xs={6}>
                      <WithToolTip
                        action={switchValueAction}
                        name={`buildingSavingContracts[${index}].rates`}
                        label={'Tarif'}
                        serverData={formik.values.buildingSavingContracts?.[index]?.rates}
                        thirdPartyData={
                          importData.households?.['0']?.financialSituation?.assets
                            ?.buildingSavingContracts?.[index]?.rates
                        }>
                        <FormControl fullWidth>
                          <TextField
                            size="small"
                            name={`buildingSavingContracts[${index}].rates`}
                            value={formik.values.buildingSavingContracts?.[index]?.rates}
                            onChange={formik.handleChange}
                          />
                        </FormControl>
                      </WithToolTip>
                    </Grid>
                    <Grid item xs={6}>
                      <WithToolTip
                        action={switchValueAction}
                        name={`buildingSavingContracts[${index}].rates`}
                        label={'Bausparsumme'}
                        serverData={formik.values.buildingSavingContracts?.[index]?.rates}
                        thirdPartyData={
                          importData.households?.['0']?.financialSituation?.assets
                            ?.buildingSavingContracts?.[index]?.rates
                        }>
                        <FormControl fullWidth>
                          <TextField
                            size="small"
                            name={`buildingSavingContracts[${index}].buildingSavingsSum`}
                            InputProps={{
                              endAdornment: <InputAdornment position="end">€</InputAdornment>
                            }}
                            value={
                              formik.values.buildingSavingContracts?.[index]?.buildingSavingsSum
                            }
                            onChange={formik.handleChange}
                          />
                        </FormControl>
                      </WithToolTip>
                    </Grid>
                    <Grid item xs={6}>
                      <WithToolTip
                        action={switchValueAction}
                        name={`buildingSavingContracts[${index}].annualFee`}
                        label={'Jahresentgelt'}
                        serverData={formik.values.buildingSavingContracts?.[index]?.annualFee}
                        thirdPartyData={
                          importData.households?.['0']?.financialSituation?.assets
                            ?.buildingSavingContracts?.[index]?.annualFee
                        }>
                        <FormControl fullWidth>
                          <TextField
                            size="small"
                            name={`buildingSavingContracts[${index}].annualFee`}
                            InputProps={{
                              endAdornment: <InputAdornment position="end">€</InputAdornment>
                            }}
                            value={formik.values.buildingSavingContracts?.[index]?.annualFee}
                            onChange={formik.handleChange}
                          />
                        </FormControl>
                      </WithToolTip>
                    </Grid>
                    <Grid item xs={6}>
                      <WithToolTip
                        action={switchValueAction}
                        name={`buildingSavingContracts[${index}].contractNumber`}
                        label={'Vertragsnummer'}
                        serverData={formik.values.buildingSavingContracts?.[index]?.contractNumber}
                        thirdPartyData={
                          importData.households?.['0']?.financialSituation?.assets
                            ?.buildingSavingContracts?.[index]?.contractNumber
                        }>
                        <FormControl fullWidth>
                          <TextField
                            size="small"
                            name={`buildingSavingContracts[${index}].contractNumber`}
                            InputProps={{
                              endAdornment: <InputAdornment position="end">€</InputAdornment>
                            }}
                            value={formik.values.buildingSavingContracts?.[index]?.contractNumber}
                            onChange={formik.handleChange}
                          />
                        </FormControl>
                      </WithToolTip>
                    </Grid>

                    <Grid item xs={6}>
                      <WithToolTip
                        action={switchValueAction}
                        name={`buildingSavingContracts[${index}].startOfContract`}
                        label={'Vertragsbeginn'}
                        serverData={formik.values.buildingSavingContracts?.[index]?.startOfContract}
                        thirdPartyData={
                          importData.households?.['0']?.financialSituation?.assets
                            ?.buildingSavingContracts?.[index]?.startOfContract
                        }>
                        <FormControl fullWidth>
                          <TextField
                            size="small"
                            name={`buildingSavingContracts[${index}].startOfContract`}
                            type="date"
                            value={formik.values.buildingSavingContracts?.[index]?.startOfContract}
                            onChange={formik.handleChange}
                          />
                        </FormControl>
                      </WithToolTip>
                    </Grid>
                    <Grid item xs={6}>
                      <WithToolTip
                        action={switchValueAction}
                        name={`buildingSavingContracts[${index}].allocationDate`}
                        label={'Zuteilungsdatum'}
                        serverData={formik.values.buildingSavingContracts?.[index]?.allocationDate}
                        thirdPartyData={
                          importData.households?.['0']?.financialSituation?.assets
                            ?.buildingSavingContracts?.[index]?.allocationDate
                        }>
                        <FormControl fullWidth>
                          <TextField
                            size="small"
                            name={`buildingSavingContracts[${index}].allocationDate`}
                            type="date"
                            value={formik.values.buildingSavingContracts?.[index]?.allocationDate}
                            onChange={formik.handleChange}
                          />
                        </FormControl>
                      </WithToolTip>
                    </Grid>
                  </>
                )}
              </Grid>
            </Grid>
          );
        })}
        <Grid item xs={12}>
          {mergeAndShowDifferences(
            formik.values.buildingSavingContracts,
            importData.households?.['0']?.financialSituation?.assets?.buildingSavingContracts
          ).length < 3 && (
            <Button
              size="small"
              variant="text"
              sx={{ textTransform: 'initial' }}
              onClick={addAnother}>
              <Icon icon="carbon:add-large" style={{ marginRight: '8px' }} />
              <Translations text="HOUSEHOLD.FORM_FIELDS.ADD_ANOTHER_CONTRACT" />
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

export default buildingSavingContractsContractForm;
