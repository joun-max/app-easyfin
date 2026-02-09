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
              Einnahmen
            </Typography>
            <IncomeAddList handleClick={addItemIncome} />
          </Box>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Box sx={{ background: '#f5f5f5', p: 3, borderRadius: 1 }}>
            <Typography variant="h6" mb={4}>
              Ausgaben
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
                const baseName = `household.income.secondaryActivityIncome.${i}`;
                const amountName = `${baseName}.monthlyAmount`;
                const dateFiled = `${baseName}.activityStartDate`;
                const belongToField = `${baseName}.belongsToApplicant`;
                return (
                  <Box key={`secondaryActivityIncome_${i}`}>
                    <HeaderTitle
                      title="Einkünfte aus Nebentätigkeit"
                      handleDelete={() => removeItem('household.income.secondaryActivityIncome', i)}
                    />
                    <Stack direction={'row'} gap={2} flexWrap={'wrap'}>
                      <Box>
                        <FormControl fullWidth>
                          <FormLabel className="form-label">Betrag</FormLabel>
                          <EuroField
                            placeholder="monatlich"
                            name={amountName}
                            value={getIn(formik.values, amountName)}
                            setFieldValue={formik.setFieldValue}
                          />
                        </FormControl>
                      </Box>
                      <Box>
                        <FormControl>
                          <FormLabel className="form-label">Beginn der Tätigkeit</FormLabel>
                          <Box>
                            <DatePickerField
                              name={dateFiled}
                              value={getIn(formik.values, dateFiled)}
                              setFieldValue={formik.setFieldValue}
                              placeholder="TT.MM.JJJJ"
                              formik={formik}
                            />
                          </Box>
                        </FormControl>
                      </Box>

                      <Box sx={{ marginLeft: { xs: 'unset', sm: 'auto' } }}>
                        <FormControl>
                          <FormLabel className="form-label" sx={{ textAlign: 'left !important' }}>
                            Antragsteller
                          </FormLabel>
                          <MuiToggleButton
                            value={getIn(formik.values, belongToField)}
                            onChange={(e) => formik.setFieldValue(belongToField, e)}
                            options={[
                              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                              { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                            ]}
                          />
                        </FormControl>
                      </Box>
                    </Stack>
                  </Box>
                );
              })}

            {/* Unbefristete Zusatzrente */}
            {formik.values?.household?.income?.permanentAdditionalPensions &&
              Array.isArray(formik.values?.household?.income?.permanentAdditionalPensions) &&
              formik.values?.household?.income?.permanentAdditionalPensions.map((item, i) => {
                const baseName = `household.income.permanentAdditionalPensions.${i}`;
                const amountName = `${baseName}.monthlyAmount`;
                const belongToField = `${baseName}.belongsToApplicant`;
                return (
                  <Box key={`permanentAdditionalPensions_${i}`}>
                    <HeaderTitle
                      title="Unbefristete Zusatzrente"
                      handleDelete={() =>
                        removeItem('household.income.permanentAdditionalPensions', i)
                      }
                    />
                    <Stack direction={'row'} gap={2}>
                      <Box>
                        <FormLabel className="form-label">Betrag</FormLabel>
                        <EuroField
                          placeholder="monatlich"
                          name={amountName}
                          value={getIn(formik.values, amountName)}
                          setFieldValue={formik.setFieldValue}
                        />
                      </Box>

                      <Box ml="auto">
                        <FormLabel className="form-label" as="p">
                          Antragsteller
                        </FormLabel>
                        <MuiToggleButton
                          value={getIn(formik.values, belongToField)}
                          onChange={(e) => formik.setFieldValue(belongToField, e)}
                          options={[
                            { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                            { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                            { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                          ]}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}

            {/* Ehegattenunterhalt */}
            {formik.values?.household?.income?.spousalMaintenance &&
              Array.isArray(formik.values?.household?.income?.spousalMaintenance) &&
              formik.values?.household?.income?.spousalMaintenance.map((item, i) => {
                const baseName = `household.income.spousalMaintenance.${i}`;
                const amountName = `${baseName}.monthlyAmount`;
                const belongToField = `${baseName}.belongsToApplicant`;
                return (
                  <Box key={`spousalMaintenance_${i}`}>
                    <HeaderTitle
                      title="Ehegattenunterhalt"
                      handleDelete={() => removeItem('household.income.spousalMaintenance', i)}
                    />
                    <Stack direction={'row'} gap={2}>
                      <Box>
                        <FormLabel className="form-label">Betrag</FormLabel>
                        <EuroField
                          placeholder="monatlich"
                          name={amountName}
                          value={getIn(formik.values, amountName)}
                          setFieldValue={formik.setFieldValue}
                        />
                      </Box>

                      <Box ml="auto">
                        <FormLabel className="form-label" as="p">
                          Antragsteller
                        </FormLabel>
                        <MuiToggleButton
                          value={getIn(formik.values, belongToField)}
                          onChange={(e) => formik.setFieldValue(belongToField, e)}
                          options={[
                            { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                            { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                            { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                          ]}
                        />
                      </Box>
                    </Stack>
                  </Box>
                );
              })}

            {/* Sonstige Einnahmen */}
            {formik.values?.household?.income?.OtherIncomeSchema &&
              Array.isArray(formik.values?.household?.income?.OtherIncomeSchema) &&
              formik.values?.household?.income?.OtherIncomeSchema.map((item, i) => {
                const baseName = `household.income.OtherIncomeSchema.${i}`;
                const amountName = `${baseName}.monthlyAmount`;
                const belongToField = `${baseName}.belongsToApplicant`;
                return (
                  <Box key={`otherIncome_${i}`}>
                    <HeaderTitle
                      title="Sonstige Einnahmen"
                      handleDelete={() => removeItem('household.income.OtherIncomeSchema', i)}
                    />
                    <Stack direction={'row'} gap={2}>
                      <Box>
                        <FormLabel className="form-label">Betrag</FormLabel>
                        <EuroField
                          placeholder="monatlich"
                          name={amountName}
                          value={getIn(formik.values, amountName)}
                          setFieldValue={formik.setFieldValue}
                        />
                      </Box>

                      <Box ml="auto">
                        <FormLabel className="form-label" as="p">
                          Antragsteller
                        </FormLabel>
                        <MuiToggleButton
                          value={getIn(formik.values, belongToField)}
                          onChange={(e) => formik.setFieldValue(belongToField, e)}
                          options={[
                            { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                            { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                            { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                          ]}
                        />
                      </Box>
                    </Stack>
                  </Box>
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
                  const baseName = `household.assets.homeSavingsContracts.${i}`;
                  const amountName = `${baseName}.monthlySavingsContribution`;
                  const belongToField = `${baseName}.belongsToApplicant`;
                  return (
                    <Box key={`homeSavingsContracts_${i}`}>
                      <HeaderTitle
                        title="Bausparvertrag"
                        handleDelete={() => removeItem('household.assets.homeSavingsContracts', i)}
                      />
                      <Stack direction={'row'} gap={2}>
                        <Box>
                          <FormLabel className="form-label">Sparbeitrag</FormLabel>
                          <EuroField
                            placeholder="monatlich"
                            name={amountName}
                            value={getIn(formik.values, amountName)}
                            setFieldValue={formik.setFieldValue}
                          />
                        </Box>

                        <Box sx={{ marginLeft: 'auto' }}>
                          <FormLabel
                            className="form-label"
                            as="p"
                            sx={{ textAlign: 'left !important' }}>
                            Antragsteller
                          </FormLabel>
                          <MuiToggleButton
                            value={getIn(formik.values, belongToField)}
                            onChange={(e) => formik.setFieldValue(belongToField, e)}
                            options={[
                              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                              { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                            ]}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}

              {formik.values?.household?.assets?.lifeInsurances &&
                Array.isArray(formik.values?.household?.assets?.lifeInsurances) &&
                formik.values?.household?.assets?.lifeInsurances.map((item, i) => {
                  const baseName = `household.assets.lifeInsurances.${i}`;
                  const amountName = `${baseName}.monthlyPremium`;
                  const belongToField = `${baseName}.belongsToApplicant`;
                  return (
                    <Box key={`lifeInsurances_${i}`}>
                      <HeaderTitle
                        title="Lebens- oder Rentenversicherung"
                        handleDelete={() => removeItem('household.assets.lifeInsurances', i)}
                      />
                      <Stack direction={'row'} gap={2}>
                        <Box>
                          <FormLabel className="form-label">Prämie</FormLabel>
                          <EuroField
                            placeholder="monatlich"
                            name={amountName}
                            value={getIn(formik.values, amountName)}
                            setFieldValue={formik.setFieldValue}
                          />
                        </Box>

                        <Box sx={{ marginLeft: 'auto' }}>
                          <FormLabel
                            className="form-label"
                            as="p"
                            sx={{ textAlign: 'left !important' }}>
                            Antragsteller
                          </FormLabel>
                          <MuiToggleButton
                            value={getIn(formik.values, belongToField)}
                            onChange={(e) => formik.setFieldValue(belongToField, e)}
                            options={[
                              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                              { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                            ]}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}

              {formik.values?.household?.expenses?.rentExpenses &&
                Array.isArray(formik.values?.household?.expenses?.rentExpenses) &&
                formik.values?.household?.expenses?.rentExpenses.map((item, i) => {
                  const baseName = `household.expenses.rentExpenses.${i}`;
                  const amountName = `${baseName}.monthlyAmount`;
                  const belongToField = `${baseName}.belongsToApplicant`;
                  return (
                    <Box key={`rentExpenses_${i}`}>
                      <HeaderTitle
                        title="Mietausgaben (warm)"
                        handleDelete={() => removeItem('household.expense.rentExpenses', i)}
                      />
                      <Stack direction={'row'} gap={2}>
                        <Box>
                          <FormLabel className="form-label">Betrag</FormLabel>
                          <EuroField
                            placeholder="monatlich"
                            name={amountName}
                            value={getIn(formik.values, amountName)}
                            setFieldValue={formik.setFieldValue}
                          />
                        </Box>

                        <Box sx={{ marginLeft: 'auto' }}>
                          <FormLabel
                            className="form-label"
                            as="p"
                            sx={{ textAlign: 'left !important' }}>
                            Antragsteller
                          </FormLabel>
                          <MuiToggleButton
                            value={getIn(formik.values, belongToField)}
                            onChange={(e) => formik.setFieldValue(belongToField, e)}
                            options={[
                              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                              { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                            ]}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}

              {formik.values?.household?.expenses?.maintenanceObligations &&
                Array.isArray(formik.values?.household?.expenses?.maintenanceObligations) &&
                formik.values?.household?.expenses?.maintenanceObligations.map((item, i) => {
                  const baseName = `household.expenses.maintenanceObligations.${i}`;
                  const amountName = `${baseName}.monthlyAmount`;
                  const belongToField = `${baseName}.belongsToApplicant`;
                  return (
                    <Box key={`maintenanceObligations_${i}`}>
                      <HeaderTitle
                        title="Unterhaltsverpflichtung"
                        handleDelete={() =>
                          removeItem('household.expense.maintenanceObligations', i)
                        }
                      />
                      <Stack direction={'row'} gap={2}>
                        <Box>
                          <FormLabel className="form-label">Betrag</FormLabel>
                          <EuroField
                            placeholder="monatlich"
                            name={amountName}
                            value={getIn(formik.values, amountName)}
                            setFieldValue={formik.setFieldValue}
                          />
                        </Box>

                        <Box sx={{ marginLeft: 'auto' }}>
                          <FormLabel
                            className="form-label"
                            as="p"
                            sx={{ textAlign: 'left !important' }}>
                            Antragsteller
                          </FormLabel>
                          <MuiToggleButton
                            value={getIn(formik.values, belongToField)}
                            onChange={(e) => formik.setFieldValue(belongToField, e)}
                            options={[
                              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' }
                            ]}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}

              {formik.values?.household?.expenses?.privateHealthInsurances &&
                Array.isArray(formik.values?.household?.expenses?.privateHealthInsurances) &&
                formik.values?.household?.expenses?.privateHealthInsurances.map((item, i) => {
                  const baseName = `household.expenses.privateHealthInsurances.${i}`;
                  const amountName = `${baseName}.monthlyAmount`;
                  const belongToField = `${baseName}.belongsToApplicant`;
                  return (
                    <Box key={`privateHealthInsurances_${i}`}>
                      <HeaderTitle
                        title="Private Krankenversicherung"
                        handleDelete={() =>
                          removeItem('household.expense.privateHealthInsurances', i)
                        }
                      />
                      <Stack direction={'row'} gap={2}>
                        <Box>
                          <FormLabel className="form-label">Betrag</FormLabel>
                          <EuroField
                            placeholder="monatlich"
                            name={amountName}
                            value={getIn(formik.values, amountName)}
                            setFieldValue={formik.setFieldValue}
                          />
                        </Box>

                        <Box sx={{ marginLeft: 'auto' }}>
                          <FormLabel
                            className="form-label"
                            as="p"
                            sx={{ textAlign: 'left !important' }}>
                            Antragsteller
                          </FormLabel>
                          <MuiToggleButton
                            value={getIn(formik.values, belongToField)}
                            onChange={(e) => formik.setFieldValue(belongToField, e)}
                            options={[
                              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' }
                            ]}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}

              {formik.values?.household?.expenses?.otherExpenses &&
                Array.isArray(formik.values?.household?.expenses?.otherExpenses) &&
                formik.values?.household?.expenses?.otherExpenses.map((item, i) => {
                  const baseName = `household.expenses.otherExpenses.${i}`;
                  const amountName = `${baseName}.monthlyAmount`;
                  const belongToField = `${baseName}.belongsToApplicant`;
                  return (
                    <Box key={`otherExpenses_${i}`}>
                      <HeaderTitle
                        title="Sonstige Ausgaben"
                        handleDelete={() => removeItem('household.expense.otherExpenses', i)}
                      />
                      <Stack direction={'row'} gap={2}>
                        <Box>
                          <FormLabel className="form-label">Betrag</FormLabel>
                          <EuroField
                            placeholder="monatlich"
                            name={amountName}
                            value={getIn(formik.values, amountName)}
                            setFieldValue={formik.setFieldValue}
                          />
                        </Box>

                        <Box sx={{ marginLeft: 'auto' }}>
                          <FormLabel
                            className="form-label"
                            as="p"
                            sx={{ textAlign: 'left !important' }}>
                            Antragsteller
                          </FormLabel>
                          <MuiToggleButton
                            value={getIn(formik.values, belongToField)}
                            onChange={(e) => formik.setFieldValue(belongToField, e)}
                            options={[
                              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' }
                            ]}
                          />
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}
            </Box>
          </Box>
        </Grid>
      </Grid>
      <Box mt={4} sx={{ background: '#f5f5f5', p: 3 }}>
        <Typography variant="h6">Verbindlichkeiten</Typography>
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
