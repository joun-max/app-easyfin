import { childrenBelongTo } from '@/utils/LoanAppEnums';
import DatePickerField from '@/views/components/atom/DatePickerField';
import { AreaField, EuroField } from '@/views/components/atom/Fields';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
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
            Immobilienvermögen
          </Typography>

          <Typography variant="body1">Sind eigene Immobilien vorhanden?</Typography>

          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="contained" size="small" onClick={addNewProperty}>
              Immobilie erfassen
            </Button>

            <Link
              component="button"
              underline="none"
              sx={{
                fontSize: 14,
                color: 'primary.main'
              }}
              onClick={removeAllProperty}>
              Keine Immobilien vorhanden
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
                      Darlehen
                    </Typography>

                    <Typography variant="body1">Existieren Immobilienfinanzierungen?</Typography>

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
                        Darlehen
                      </Button>

                      <Link
                        component="button"
                        underline="none"
                        sx={{
                          fontSize: 14,
                          color: 'primary.main'
                        }}
                        onClick={() => removeAllLoans(i)}>
                        Keine Darlehen vorhanden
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
            <Typography variant="label1">Immobile</Typography>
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
              <FormLabel className="form-label">Art der Immobilie</FormLabel>
              <Select
                size="small"
                name={propertyType}
                value={getIn(formik.values, propertyType)}
                onChange={formik.handleChange}>
                <MenuItem value="EIGENTUMSWOHNUNG">Eigentumswohnung</MenuItem>
                <MenuItem value="EINFAMILIENHAUS">Einfamilienhaus</MenuItem>
                <MenuItem value="MEHRFAMILIENHAUS">Mehrfamilienhaus</MenuItem>
                <MenuItem value="BUEROGEBAEUDE">Bürogebäude</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                Bezeichnung zur Identifikation (z.B. Straße)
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
              <FormLabel className="form-label">Wert der Immobilie</FormLabel>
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
                <FormLabel className="form-label">Antragsteller</FormLabel>
                <MuiToggleButton
                  value={getIn(formik.values, belongsToApplicant)}
                  onChange={(e) => formik.setFieldValue(belongsToApplicant, e)}
                  options={[
                    { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                    { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                    { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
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
              <FormLabel className="form-label">Nebenkosten</FormLabel>
              <EuroField
                name={monthlyAdditionalCosts}
                value={getIn(formik.values, monthlyAdditionalCosts)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Gesamte Wohnfläche</FormLabel>
              <AreaField
                name={livingArea}
                value={getIn(formik.values, livingArea)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Wie wird die Immobilie genutzt?</FormLabel>
              <RadioGroup
                row
                aria-labelledby="demo-radio-buttons-group-label"
                defaultValue="female"
                name={usageType}
                value={getIn(formik.values, usageType)}
                onChange={formik.handleChange}>
                <FormControlLabel value="EIGENGENUTZT" control={<Radio />} label=" Eigengenutzt " />
                <FormControlLabel value="VERMIETET" control={<Radio />} label=" Vermietet " />
                <FormControlLabel
                  value="EIGENGENUTZT_UND_VERMIETET"
                  control={<Radio />}
                  label="Beides"
                />
              </RadioGroup>
            </FormControl>
          </Box>
          {(getIn(formik.values, usageType) === 'VERMIETET' ||
            getIn(formik.values, usageType) === 'EIGENGENUTZT_UND_VERMIETET') && (
            <>
              <Box ml={'auto'}>
                <FormControl>
                  <FormLabel className="form-label">Mieteinnahmen (kalt)</FormLabel>
                  <EuroField
                    name={coldRentMonthly}
                    value={getIn(formik.values, coldRentMonthly)}
                    setFieldValue={formik.setFieldValue}
                  />
                </FormControl>
              </Box>
              <Box>
                <FormControl>
                  <Tooltip title="Bezeichnet die Mieteinnahmen laut Mietvertrag">
                    <FormLabel className="form-label">Gesamtmieteinnahmen </FormLabel>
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
                <FormLabel className="form-label">Vermietete Wohnfläche</FormLabel>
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
            <Typography variant="label1">Darlehen {i + 1}</Typography>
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
              <FormLabel className="form-label">Rate</FormLabel>
              <EuroField
                name={monthlyRate}
                value={getIn(formik.values, monthlyRate)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Restschuld</FormLabel>
              <EuroField
                name={remainingDebt}
                value={getIn(formik.values, remainingDebt)}
                setFieldValue={formik.setFieldValue}
              />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Zinsbindung bis</FormLabel>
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
