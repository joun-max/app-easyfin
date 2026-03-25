import { childrenBelongTo } from '@/utils/LoanAppEnums';
import DatePickerField from '@/views/components/atom/DatePickerField';
import { AreaField, EuroField } from '@/views/components/atom/Fields';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import Translations from '@/layouts/components/Translations';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  Link,
  MenuItem,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
  IconButton,
  Radio
} from '@mui/material';
import React, { useEffect } from 'react';
import { getIn } from 'formik';

const initialValues = {
  designation: '',
  belongsToApplicant: '',
  propertyType: '',
  coldRentMonthly: '',
  warmRentMonthly: '',
  monthlyAdditionalCosts: '',
  usageType: '',
  rentedLivingArea: '',
  value: '',
  livingArea: '',
  loans: []
};

const loanInitialValue = {
  monthlyRate: '',
  remainingDebt: '',
  interestFixedUntil: '' //Date field
};

function Immobile({ formik }) {
  const addNewProperty = () => {
    const currentIncome = formik.values?.household?.immobile || [];

    currentIncome.unshift(initialValues);

    formik.setFieldValue(`household.immobile`, currentIncome);
  };

  const removeAllProperty = () => {
    formik.setFieldValue(`household.immobile`, []);
  };

  const removeProperty = (index) => {
    const currentIncome = formik.values?.household?.immobile || [];

    currentIncome.splice(index, 1);

    formik.setFieldValue(`household.immobile`, currentIncome);
  };

  const addLoanAgainstProperty = (propertyIndex) => {
    const path = `household.immobile.${propertyIndex}.loans`;

    const currentLoans = getIn(formik.values, path) || [];

    const updatedLoans = [...currentLoans, loanInitialValue];

    formik.setFieldValue(path, updatedLoans);
  };

  const removePropertyLoan = (propertyIndex, loanIndex) => {
    const path = `household.immobile.${propertyIndex}.loans`;

    const currentLoans = getIn(formik.values, path) || [];

    const updatedLoans = currentLoans.filter((_, index) => index !== loanIndex);

    formik.setFieldValue(path, updatedLoans);
  };

  const removeAllLoans = (propertyIndex) => {
    formik.setFieldValue(`household.immobile.${propertyIndex}.loans`, []);
  };

  return (
    <Box>
      <Box
        sx={{
          backgroundColor: '#e9e9e9',
          p: 2,
          borderRadius: 0.5
        }}>
        <Stack spacing={1.5}>
          <Typography fontWeight={600} variant="h6">
            <Translations text="EASYCREDIT.REAL_ESTATE_ASSETS" />
          </Typography>

          <Typography variant="body1">
            <Translations text="EASYCREDIT.HAS_REAL_ESTATE" />
          </Typography>

          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="contained" size="small" onClick={addNewProperty}>
              <Translations text="EASYCREDIT.ADD_REAL_ESTATE" />
            </Button>

            <Link
              component="button"
              underline="none"
              sx={{
                fontSize: 14,
                color: 'primary.main'
              }}
              onClick={removeAllProperty}>
              <Translations text="EASYCREDIT.NO_REAL_ESTATE" />
            </Link>
          </Stack>
        </Stack>
      </Box>

      <Box mt={3}>
        {formik.values?.household?.immobile &&
          Array.isArray(formik.values?.household?.immobile) &&
          formik.values?.household?.immobile.map((item, i) => {
            return (
              <Box key={`property_${i}`}>
                <Property deleteProperty={() => removeProperty(i)} i={i} formik={formik} />
                <Box
                  sx={{
                    backgroundColor: '#e9e9e9',
                    p: 2,
                    borderRadius: 0.5
                  }}>
                  <Stack spacing={1.5}>
                    <Typography fontWeight={600} variant="h6">
                      <Translations text="EASYCREDIT.LOANS" />
                    </Typography>

                    <Typography variant="body1">
                      {' '}
                      <Translations text="EASYCREDIT.HAS_PROPERTY_LOANS" />
                    </Typography>

                    <Stack direction="row" spacing={2} alignItems="center">
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => addLoanAgainstProperty(i)}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={20}
                          height={20}
                          viewBox="0 0 24 24"
                          style={{ marginRight: '10px' }}>
                          <path
                            fill="currentColor"
                            d="M18 12.998h-5v5a1 1 0 0 1-2 0v-5H6a1 1 0 0 1 0-2h5v-5a1 1 0 0 1 2 0v5h5a1 1 0 0 1 0 2"></path>
                        </svg>
                        <Translations text="EASYCREDIT.ADD_LOAN" />
                      </Button>

                      <Link
                        component="button"
                        underline="none"
                        sx={{
                          fontSize: 14,
                          color: 'primary.main'
                        }}
                        onClick={() => removeAllLoans(i)}>
                        <Translations text="EASYCREDIT.NO_LOANS" />
                      </Link>
                    </Stack>
                  </Stack>
                </Box>
                {item?.loans &&
                  item?.loans.map((loan, loanIndex) => {
                    return (
                      <Loan
                        formik={formik}
                        i={loanIndex}
                        pi={i}
                        deleteLoan={() => removePropertyLoan(i, loanIndex)}
                      />
                    );
                  })}
              </Box>
            );
          })}
      </Box>
    </Box>
  );
}

export default Immobile;

const Property = ({ deleteProperty, formik, i }) => {
  const baseName = `household.immobile.${i}`;
  const designation = `${baseName}.designation`;
  const belongsToApplicant = `${baseName}.belongsToApplicant`;
  const propertyType = `${baseName}.propertyType`;
  const coldRentMonthly = `${baseName}.coldRentMonthly`;
  const warmRentMonthly = `${baseName}.warmRentMonthly`;
  const monthlyAdditionalCosts = `${baseName}.monthlyAdditionalCosts`;
  const usageType = `${baseName}.usageType`;
  const rentedLivingArea = `${baseName}.rentedLivingArea`;
  const value = `${baseName}.value`;
  const livingArea = `${baseName}.livingArea`;
  useEffect(() => {
    if (formik.values?.isSecondApplicant === false) {
      formik.setFieldValue(belongsToApplicant, childrenBelongTo?.FIRST_APPLICANT?.value);
    }
  }, [formik.values?.isSecondApplicant]);

  return (
    <Stack direction={'column'} gap={3} sx={{ background: '#f5f5f5', p: 3, mb: 3 }}>
      <Box>
        <Stack direction={'row'} justifyContent={'space-between'}>
          <Box>
            <Typography variant="label1">
              <Translations text="EASYCREDIT.PROPERTY" />
            </Typography>
          </Box>
          <Box>
            <IconButton size="small" onClick={deleteProperty}>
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
          </Box>
        </Stack>
      </Box>
      <Box>
        <Stack direction="row" gap={2}>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                {' '}
                <Translations text="EASYCREDIT.PROPERTY_TYPE" />
              </FormLabel>
              <Select
                size="small"
                name={propertyType}
                value={getIn(formik.values, propertyType)}
                onChange={formik.handleChange}>
                <MenuItem value="EIGENTUMSWOHNUNG">
                  <Translations text="EASYCREDIT.PROPERTY_TYPE_CONDO" />
                </MenuItem>

                <MenuItem value="EINFAMILIENHAUS">
                  <Translations text="EASYCREDIT.PROPERTY_TYPE_SINGLE_FAMILY" />
                </MenuItem>

                <MenuItem value="MEHRFAMILIENHAUS">
                  <Translations text="EASYCREDIT.PROPERTY_TYPE_MULTI_FAMILY" />
                </MenuItem>

                <MenuItem value="BUEROGEBAEUDE">
                  <Translations text="EASYCREDIT.PROPERTY_TYPE_OFFICE" />
                </MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                <Translations text="EASYCREDIT.PROPERTY_DESIGNATION" />
              </FormLabel>
              <TextField
                size="small"
                name={designation}
                value={getIn(formik.values, designation)}
                onChange={formik.handleChange}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                <Translations text="EASYCREDIT.PROPERTY_VALUE" />
              </FormLabel>
              <EuroField
                name={value}
                value={getIn(formik.values, value)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box sx={{ marginLeft: 'auto' }}>
            {formik.values?.isSecondApplicant !== false && (
              <FormControl>
                <FormLabel className="form-label">
                  {' '}
                  <Translations text="EASYCREDIT.APPLICANT" />
                </FormLabel>
                <MuiToggleButton
                  value={getIn(formik.values, belongsToApplicant)}
                  onChange={(e) => formik.setFieldValue(belongsToApplicant, e)}
                  options={[
                    { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                    { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                    {
                      value: childrenBelongTo?.BOTH?.value,
                      label: <Translations text="EASYCREDIT.BOTH" />
                    }
                  ]}
                />
              </FormControl>
            )}
          </Box>
        </Stack>
      </Box>
      <Box>
        <Stack direction="row" gap={2}>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                <Translations text="EASYCREDIT.ADDITIONAL_COSTS" />
              </FormLabel>
              <EuroField
                name={monthlyAdditionalCosts}
                value={getIn(formik.values, monthlyAdditionalCosts)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                {' '}
                <Translations text="EASYCREDIT.TOTAL_LIVING_AREA" />
              </FormLabel>
              <AreaField
                name={livingArea}
                value={getIn(formik.values, livingArea)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                {' '}
                <Translations text="EASYCREDIT.PROPERTY_USAGE" />
              </FormLabel>
              <RadioGroup
                row
                aria-labelledby="demo-radio-buttons-group-label"
                defaultValue="female"
                name={usageType}
                value={getIn(formik.values, usageType)}
                onChange={formik.handleChange}>
                <FormControlLabel
                  value="EIGENGENUTZT"
                  control={<Radio />}
                  label={<Translations text="EASYCREDIT.USAGE_SELF" />}
                />
                <FormControlLabel
                  value="VERMIETET"
                  control={<Radio />}
                  label={<Translations text="EASYCREDIT.USAGE_RENTED" />}
                />
                <FormControlLabel
                  value="EIGENGENUTZT_UND_VERMIETET"
                  control={<Radio />}
                  label={<Translations text="EASYCREDIT.USAGE_BOTH" />}
                />
              </RadioGroup>
            </FormControl>
          </Box>
          {(getIn(formik.values, usageType) === 'VERMIETET' ||
            getIn(formik.values, usageType) === 'EIGENGENUTZT_UND_VERMIETET') && (
            <>
              <Box ml={'auto'}>
                <FormControl>
                  <FormLabel className="form-label">
                    <Translations text="EASYCREDIT.COLD_RENT_INCOME" />
                  </FormLabel>
                  <EuroField
                    name={coldRentMonthly}
                    value={getIn(formik.values, coldRentMonthly)}
                    setFieldValue={formik.setFieldValue}
                  />
                </FormControl>
              </Box>
              <Box>
                <FormControl>
                  <Tooltip title={<Translations text="EASYCREDIT.RENT_TOOLTIP" />}>
                    <FormLabel className="form-label">
                      {' '}
                      <Translations text="EASYCREDIT.TOTAL_RENT_INCOME" />{' '}
                    </FormLabel>
                  </Tooltip>
                  <EuroField
                    name={warmRentMonthly}
                    value={getIn(formik.values, warmRentMonthly)}
                    setFieldValue={formik.setFieldValue}
                  />
                </FormControl>
              </Box>
            </>
          )}
          {getIn(formik.values, usageType) === 'EIGENGENUTZT_UND_VERMIETET' && (
            <Box>
              <FormControl>
                <FormLabel className="form-label">
                  {' '}
                  <Translations text="EASYCREDIT.RENTED_LIVING_AREA" />
                </FormLabel>
                <AreaField
                  name={rentedLivingArea}
                  value={getIn(formik.values, rentedLivingArea)}
                  setFieldValue={formik.setFieldValue}
                />
              </FormControl>
            </Box>
          )}
        </Stack>
      </Box>
    </Stack>
  );
};

const Loan = ({ formik, i, pi, deleteLoan }) => {
  const baseName = `household.immobile.${pi}.loans.${i}`;
  const designation = `${baseName}.designation`;
  const monthlyRate = `${baseName}.monthlyRate`;
  const remainingDebt = `${baseName}.remainingDebt`;
  const interestFixedUntil = `${baseName}.interestFixedUntil`;
  return (
    <Stack direction={'column'} gap={3} sx={{ background: '#f5f5f5', p: 3, mb: 3 }}>
      <Box>
        <Stack direction={'row'} justifyContent={'space-between'}>
          <Box>
            <Typography variant="label1">
              <Translations text="EASYCREDIT.LOAN" /> {i + 1}
            </Typography>
          </Box>
          <Box>
            <IconButton size="small" onClick={deleteLoan}>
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
          </Box>
        </Stack>
      </Box>
      <Box>
        <Stack direction={'row'} gap={2}>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                {' '}
                <Translations text="EASYCREDIT.INSTALLMENT" />
              </FormLabel>
              <EuroField
                name={monthlyRate}
                value={getIn(formik.values, monthlyRate)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                <Translations text="EASYCREDIT.REMAINING_DEBT" />
              </FormLabel>
              <EuroField
                name={remainingDebt}
                value={getIn(formik.values, remainingDebt)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                <Translations text="EASYCREDIT.FIXED_INTEREST_UNTIL" />
              </FormLabel>
              <DatePickerField
                name={interestFixedUntil}
                value={getIn(formik.values, interestFixedUntil)}
                setFieldValue={formik.setFieldValue}
                placeholder="TT.MM.JJJJ"
                formik={formik}
              />
            </FormControl>
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
};
