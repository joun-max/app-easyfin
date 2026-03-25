import {
  Grid,
  Typography,
  Box,
  Stack,
  IconButton,
  FormLabel,
  Divider,
  Select,
  FormControl,
  MenuItem
} from '@mui/material';
import React from 'react';
import IncomeAddList from './FinancialSituation/Income';
import ExpenseAddList from './FinancialSituation/expense';
import { EuroField } from '@/views/components/atom/Fields';
import DatePickerField from '@/views/components/atom/DatePickerField';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import LiabilitiesAddList from './FinancialSituation/Liabilities';
import Ratenkredit from './FinancialSituation/liabilities/Ratenkredit';
import DispositionKredit from './FinancialSituation/liabilities/Dispositionskredit';
import Kreditkarte from './FinancialSituation/liabilities/Kreditkarte';
import PrivatesLeasing from './FinancialSituation/liabilities/PrivatesLeasing';
import Sonstige from './FinancialSituation/liabilities/Sonstige';
import { childrenBelongTo } from '@/utils/LoanAppEnums';
import { getIn } from 'formik';
import SecondaryActivityIncome from './FinancialSituation/income/SecondaryActivityIncome';
import PermanentAdditionalPension from './FinancialSituation/income/PermanentAdditionalPension';
import SpousalMaintenance from './FinancialSituation/income/SpousalMaintenance';
import OtherIncome from './FinancialSituation/income/OtherIncome';
import HomeSavingsContracts from './FinancialSituation/assets/HomeSavingsContracts';
import LifeInsurance from './FinancialSituation/assets/LifeInsurances';
import RentExpenses from './FinancialSituation/expences/RentExpenses';
import MaintenanceObligations from './FinancialSituation/expences/MaintenanceObligations';
import PrivateHealthInsurances from './FinancialSituation/expences/PrivateHealthInsurances';
import OtherExpenses from './FinancialSituation/expences/OtherExpenses';
import Translations from '@/layouts/components/Translations';
function FinancialSituation({ formik }) {
  const addItemIncome = (item) => {
    const initialState = item?.initialState || {};

    const currentIncome = formik.values?.household?.income?.[item?.name] || [];

    currentIncome.unshift(initialState);

    formik.setFieldValue(`household.income.${item?.name}`, currentIncome);
  };
  const addItemExpence = (item) => {
    const initialState = item?.initialState || {};

    const currentIncome = formik.values?.household?.expenses?.[item?.name] || [];

    currentIncome.unshift(initialState);

    formik.setFieldValue(`household.expenses.${item?.name}`, currentIncome);
  };
  const addItemLiabiliy = (item) => {
    const initialState = item?.initialState || {};

    const currentIncome = formik.values?.household?.liabilities?.[item?.name] || [];

    currentIncome.unshift(initialState);

    formik.setFieldValue(`household.liabilities.${item?.name}`, currentIncome);
  };
  const addItemAssets = (item) => {
    const initialState = item?.initialState || {};

    const currentIncome = formik.values?.household?.assets?.[item?.name] || [];

    currentIncome.unshift(initialState);

    formik.setFieldValue(`household.assets.${item?.name}`, currentIncome);
  };

  const removeItem = (name, index) => {
    const currentValue = getIn(formik.values, name);

    if (currentValue && Array.isArray(currentValue) && currentValue.length > 0) {
      currentValue.splice(index, 1);

      formik.setFieldValue(name, currentValue);
    }
  };

  return (
    <>
      <Grid container spacing={3} mt={5}>
        <Grid item xs={12} sm={6}>
          <Box sx={{ background: '#f5f5f5', p: 3, borderRadius: 1, height: '100%' }}>
            <Typography variant="h6" mb={4}>
              <Translations text="EASYCREDIT.ASSETS" />
            </Typography>
            <IncomeAddList handleClick={addItemIncome} />
          </Box>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Box sx={{ background: '#f5f5f5', p: 3, borderRadius: 1 }}>
            <Typography variant="h6" mb={4}>
              <Translations text="EASYCREDIT.INCOME" />
            </Typography>
            <ExpenseAddList handleExpenceClick={addItemExpence} handleAssetClick={addItemAssets} />
          </Box>
        </Grid>
      </Grid>
      <Grid container spacing={3} mt={1}>
        <Grid item xs={12} sm={6}>
          <Box
            sx={{
              background: '#f5f5f5',
              p: 3,
              borderRadius: 1,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
            {formik.values?.household?.income?.secondaryActivityIncome &&
              Array.isArray(formik.values?.household?.income?.secondaryActivityIncome) &&
              formik.values?.household?.income?.secondaryActivityIncome.map((item, i) => {
                return (
                  <SecondaryActivityIncome
                    formik={formik}
                    item={item}
                    i={i}
                    handleDelete={() => removeItem('household.income.secondaryActivityIncome', i)}
                  />
                );
              })}

            {/* Unbefristete Zusatzrente */}
            {formik.values?.household?.income?.permanentAdditionalPensions &&
              Array.isArray(formik.values?.household?.income?.permanentAdditionalPensions) &&
              formik.values?.household?.income?.permanentAdditionalPensions.map((item, i) => {
                return (
                  <PermanentAdditionalPension
                    formik={formik}
                    item={item}
                    i={i}
                    handleDelete={() =>
                      removeItem('household.income.permanentAdditionalPensions', i)
                    }
                  />
                );
              })}

            {/* Ehegattenunterhalt */}
            {formik.values?.household?.income?.spousalMaintenance &&
              Array.isArray(formik.values?.household?.income?.spousalMaintenance) &&
              formik.values?.household?.income?.spousalMaintenance.map((item, i) => {
                return (
                  <SpousalMaintenance
                    formik={formik}
                    item={item}
                    i={i}
                    handleDelete={() => removeItem('household.income.spousalMaintenance', i)}
                  />
                );
              })}
            {console.log(formik.values?.household?.income)}
            {/* Sonstige Einnahmen */}
            {formik.values?.household?.income?.otherIncome &&
              Array.isArray(formik.values?.household?.income?.otherIncome) &&
              formik.values?.household?.income?.otherIncome.map((item, i) => {
                return (
                  <OtherIncome
                    formik={formik}
                    item={item}
                    i={i}
                    handleDelete={() => removeItem('household.income.otherIncome', i)}
                  />
                );
              })}
          </Box>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Box sx={{ background: '#f5f5f5', p: 3, borderRadius: 1 }}>
            <Box
              sx={{
                background: '#f5f5f5',
                p: 3,
                borderRadius: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}>
              {formik.values?.household?.assets?.homeSavingsContracts &&
                Array.isArray(formik.values?.household?.assets?.homeSavingsContracts) &&
                formik.values?.household?.assets?.homeSavingsContracts.map((item, i) => {
                  return (
                    <HomeSavingsContracts
                      formik={formik}
                      item={item}
                      i={i}
                      handleDelete={() => removeItem('household.assets.homeSavingsContracts', i)}
                    />
                  );
                })}

              {formik.values?.household?.assets?.lifeInsurances &&
                Array.isArray(formik.values?.household?.assets?.lifeInsurances) &&
                formik.values?.household?.assets?.lifeInsurances.map((item, i) => {
                  return (
                    <LifeInsurance
                      formik={formik}
                      item={item}
                      i={i}
                      handleDelete={() => removeItem('household.assets.lifeInsurances', i)}
                    />
                  );
                })}

              {formik.values?.household?.expenses?.rentExpenses &&
                Array.isArray(formik.values?.household?.expenses?.rentExpenses) &&
                formik.values?.household?.expenses?.rentExpenses.map((item, i) => {
                  return (
                    <RentExpenses
                      formik={formik}
                      item={item}
                      i={i}
                      handleDelete={() => removeItem('household.expenses.rentExpenses', i)}
                    />
                  );
                })}

              {formik.values?.household?.expenses?.maintenanceObligations &&
                Array.isArray(formik.values?.household?.expenses?.maintenanceObligations) &&
                formik.values?.household?.expenses?.maintenanceObligations.map((item, i) => {
                  return (
                    <MaintenanceObligations
                      formik={formik}
                      item={item}
                      i={i}
                      handleDelete={() =>
                        removeItem('household.expenses.MaintenanceObligations', i)
                      }
                    />
                  );
                })}

              {formik.values?.household?.expenses?.privateHealthInsurances &&
                Array.isArray(formik.values?.household?.expenses?.privateHealthInsurances) &&
                formik.values?.household?.expenses?.privateHealthInsurances.map((item, i) => {
                  return (
                    <PrivateHealthInsurances
                      formik={formik}
                      item={item}
                      i={i}
                      handleDelete={() =>
                        removeItem('household.expenses.privateHealthInsurances', i)
                      }
                    />
                  );
                })}

              {formik.values?.household?.expenses?.otherExpenses &&
                Array.isArray(formik.values?.household?.expenses?.otherExpenses) &&
                formik.values?.household?.expenses?.otherExpenses.map((item, i) => {
                  return (
                    <OtherExpenses
                      formik={formik}
                      item={item}
                      i={i}
                      handleDelete={() => removeItem('household.expenses.otherExpenses', i)}
                    />
                  );
                })}
            </Box>
          </Box>
        </Grid>
      </Grid>
      <Box mt={4} sx={{ background: '#f5f5f5', p: 3 }}>
        <Typography variant="h6">
          <Translations text="EASYCREDIT.LIABILITIES" />
        </Typography>
        <LiabilitiesAddList handleClick={addItemLiabiliy} />

        {formik.values?.household?.liabilities?.installmentLoans &&
          Array.isArray(formik.values?.household?.liabilities?.installmentLoans) &&
          formik.values?.household?.liabilities?.installmentLoans.map((item, i) => {
            return (
              <Ratenkredit
                formik={formik}
                item={item}
                i={i}
                handleDelete={() => removeItem('household.liabilities.installmentLoans', i)}
              />
            );
          })}

        <Box my={1}></Box>

        {formik.values?.household?.liabilities?.overdrafts &&
          Array.isArray(formik.values?.household?.liabilities?.overdrafts) &&
          formik.values?.household?.liabilities?.overdrafts.map((item, i) => {
            return (
              <DispositionKredit
                formik={formik}
                item={item}
                i={i}
                handleDelete={() => removeItem('household.liabilities.overdrafts', i)}
              />
            );
          })}

        <Box my={1}></Box>

        {formik.values?.household?.liabilities?.creditCards &&
          Array.isArray(formik.values?.household?.liabilities?.creditCards) &&
          formik.values?.household?.liabilities?.creditCards.map((item, i) => {
            return (
              <Kreditkarte
                formik={formik}
                item={item}
                i={i}
                handleDelete={() => removeItem('household.liabilities.creditCards', i)}
              />
            );
          })}

        <Box my={1}></Box>
        {formik.values?.household?.liabilities?.leasings &&
          Array.isArray(formik.values?.household?.liabilities?.leasings) &&
          formik.values?.household?.liabilities?.leasings.map((item, i) => {
            return (
              <PrivatesLeasing
                formik={formik}
                item={item}
                i={i}
                handleDelete={() => removeItem('household.liabilities.leasings', i)}
              />
            );
          })}

        <Box my={1}></Box>
        {formik.values?.household?.liabilities?.otherLiabilities &&
          Array.isArray(formik.values?.household?.liabilities?.otherLiabilities) &&
          formik.values?.household?.liabilities?.otherLiabilities.map((item, i) => {
            return (
              <Sonstige
                formik={formik}
                item={item}
                i={i}
                handleDelete={() => removeItem('household.liabilities.otherLiabilities', i)}
              />
            );
          })}
      </Box>
    </>
  );
}

export default FinancialSituation;

const HeaderTitle = ({ title, handleDelete }) => {
  return (
    <Stack direction="row" justifyContent={'space-between'} alignItems={'center'}>
      <Typography variant="label2">{title}</Typography>
      <IconButton size="small" onClick={handleDelete}>
        <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="#f00"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
        </svg>
      </IconButton>
    </Stack>
  );
};
