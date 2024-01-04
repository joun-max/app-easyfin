import React from 'react';
import {
  Grid,
  Stack,
  Typography,
  Box,
  IconButton,
  Button,
  FormControl,
  Radio,
  RadioGroup,
  FormControlLabel,
  MenuItem,
  Autocomplete,
  TextField,
  Divider,
  InputAdornment
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useFormik, FieldArray } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import { ProductProvidersEnum } from '@/utils/LoanAppEnums ';
import { serverDateFormat } from '@/utils/hepler';

function Loans({ handleNoLoans }) {
  const { applicantData, setApplicantData } = useAuth();
  const initialState = {
    loanList: [
      {
        '@type': '',
        lender: {},
        mortgage: '',
        loanAmount: '',
        monthlyRate: '',
        targetInterest: '',
        interestRateFixedUntil: '',
        endOfTerm: '',
        residualDebt: {
          current: '',
          forTheReplacementDate: ''
        },
        loanAccountNumber: '',
        primaryDebtType: ''
      }
    ]
  };

  const formik = useFormik({
    initialValues: initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      console.log('values', values);
    }
  });

  const addToFieldArray = () => {
    console.log('clicked');
    let index = formik.values['loanList'].length;

    formik.setFieldValue(`loanList[${index}]`, {
      '@type': '',
      lender: {},
      mortgage: '',
      loanAmount: '',
      monthlyRate: '',
      targetInterest: '',
      interestRateFixedUntil: '',
      endOfTerm: '',
      residualDebt: {
        current: '',
        forTheReplacementDate: ''
      },
      loanAccountNumber: '',
      primaryDebtType: ''
    });
  };

  const removeLoan = (index) => {
    let rwv = formik.values['loanList'].filter((item, i) => i !== index);
    formik.setFieldValue(`loanList`, rwv);
  };

  const handleNoloans = () => {
    handleNoLoans();
  };

  return (
    <>
      <Stack direction="row" alignItems="center" gap={5}>
        <Box>
          <Stack
            direction="row"
            alignItems="center"
            gap={2}
            sx={{ cursor: 'pointer' }}
            onClick={() => addToFieldArray()}>
            <Box>
              <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
            </Box>
            <Box>
              <Typography as="p" color="primary.main" variant="body1">
                Capture another loan
              </Typography>
            </Box>
          </Stack>
        </Box>
        <Box>
          {/* <Stack
            direction="row"
            alignItems="center"
            gap={2}
            sx={{ cursor: 'pointer' }}
            // onClick={() => addToFieldArray("parkingSpace")}
          >
            <Box>
              <Icon icon="typcn:plus" className="plus_icon" width={15} height={15} />
            </Box>
            <Box>
              <Typography as="p" color="primary.main" variant="body1">
                Request loan details
              </Typography>
            </Box>
          </Stack> */}
        </Box>
        <Box marginLeft="auto">
          <Button variant="outlined" size="small" onClick={handleNoloans}>
            No loans available
          </Button>
        </Box>
      </Stack>
      <form style={{ marginTop: '0.5rem' }}>
        {console.log(formik.values.loanList)}
        {formik.values.loanList.map((loan, index) => {
          return (
            <Grid container spacing={2} key={index} mt={4}>
              <Grid item xs={12}>
                <Divider sx={{ my: 2, borderColor: '#000', borderWidth: '2px' }} />
              </Grid>
              <Grid item xs={12} sm={2}>
                <Typography as="label" variant="label1" mb={1}>
                  Loan type
                </Typography>
                <FormControl>
                  <CsSelectSM
                    name={`loanList[${index}]['@type']`}
                    value={loan['@type']}
                    onChange={formik.handleChange}>
                    <MenuItem value="">--select--</MenuItem>
                    <MenuItem value="Real Estate Loan">Real Estate Loan</MenuItem>
                    <MenuItem value="Building savings loan">Building savings loan</MenuItem>
                    <MenuItem value="Promotional loan">Promotional loan</MenuItem>
                    <MenuItem value="Personal Loan">Personal Loan</MenuItem>
                    <MenuItem value="Other">Other loans</MenuItem>
                  </CsSelectSM>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={9}>
                <Typography as="label" variant="label1" mb={1}>
                  Lender
                </Typography>
                <FormControl fullWidth>
                  <Autocomplete
                    size="small"
                    onChange={(event, newValue) => {
                      formik.setFieldValue(`loanList[${index}].lender`, {
                        '@type': newValue
                      });
                    }}
                    id="controllable-states-demo"
                    options={Object.keys(ProductProvidersEnum)}
                    sx={{ width: 300 }}
                    renderInput={(params) => (
                      <TextField
                        sx={{ background: '#fff' }}
                        name={`loanList[${index}].lender`}
                        {...params}
                        placeholder="Select bank"
                      />
                    )}
                  />
                </FormControl>
                {loan.lender['@type'] === 'other' && (
                  <FormControl fullWidth>
                    <Typography as="p" variant="label1">
                      Name
                    </Typography>
                    <CsTextFieldSM
                      name={`loanList[${index}].lender.name`}
                      value={loan.lender?.name}
                      onChange={formik.handleChange}
                    />
                  </FormControl>
                )}

                <Box mt={4}>
                  <Stack direction="row" alignItems="center" gap={3} flexWrap="wrap">
                    <Box flexBasis="15%">
                      <Typography as="label" variant="label1" mb={1}>
                        Mortgage
                      </Typography>
                      <Box position="relative">
                        <CsTextFieldSM
                          fullWidth
                          type="number"
                          className="w_100 c_input border_0"
                          name={`loanList[${index}].mortgage`}
                          value={loan.mortgage}
                          onChange={formik.handleChange}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </Box>
                    </Box>
                    <Box flexBasis="15%">
                      <Typography as="label" variant="label1" mb={1}>
                        Loan amount
                      </Typography>
                      <Box position="relative">
                        <CsTextFieldSM
                          fullWidth
                          type="number"
                          className="w_100 c_input border_0"
                          name={`loanList[${index}].loanAmount`}
                          value={loan.loanAmount}
                          onChange={formik.handleChange}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </Box>
                    </Box>
                    <Box flexBasis="15%">
                      <Typography as="label" variant="label1" mb={1}>
                        Rate
                      </Typography>
                      <Box position="relative">
                        <CsTextFieldSM
                          fullWidthtype="number"
                          className="w_100 c_input border_0"
                          name={`loanList[${index}].monthlyRate`}
                          value={loan.monthlyRate}
                          onChange={formik.handleChange}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </Box>
                    </Box>
                    <Box flexBasis="15%">
                      <Typography as="label" variant="label1" mb={1}>
                        Debit interest
                      </Typography>
                      <Box position="relative">
                        <CsTextFieldSM
                          fullWidth
                          type="number"
                          className="w_100 c_input border_0"
                          name={`loanList[${index}].targetInterest`}
                          value={loan.targetInterest}
                          onChange={formik.handleChange}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">€</InputAdornment>
                          }}
                        />
                      </Box>
                    </Box>
                    <Box flexBasis="15%">
                      <Typography as="label" variant="label1" mb={1}>
                        Interest rate fixed until
                      </Typography>

                      <CsTextFieldSM
                        fullWidth
                        type="date"
                        className="w_100 c_input border_0"
                        name={`loanList[${index}].interestRateFixedUntil`}
                        value={loan.interestRateFixedUntil}
                        onChange={formik.handleChange}
                      />
                    </Box>
                    <Box flexBasis="15%">
                      <Typography as="label" variant="label1" mb={1}>
                        End of term
                      </Typography>

                      <CsTextFieldSM
                        fullWidth
                        type="date"
                        className="w_100 c_input border_0"
                        name={`loanList[${index}].endOfTerm`}
                        value={loan.endOfTerm}
                        onChange={formik.handleChange}
                      />
                    </Box>
                    <Box flexBasis="15%">
                      <Typography as="label" variant="label1" mb={1}>
                        Current remaining det
                      </Typography>

                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`loanList[${index}].residualDebt.current`}
                        value={loan.residualDebt?.current}
                        onChange={formik.handleChange}
                      />
                    </Box>
                    <Box flexBasis="25%">
                      <Typography as="label" variant="label1" mb={1}>
                        Remaining debt at the redemption date
                      </Typography>

                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`loanList[${index}].residualDebt.forTheReplacementDate`}
                        value={loan.residualDebt?.forTheReplacementDate}
                        onChange={formik.handleChange}
                      />
                    </Box>
                    <Box>
                      <Typography as="label" variant="label1" mb={1}>
                        Loan account number/IBAN
                      </Typography>

                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="w_100 c_input border_0"
                        name={`loanList[${index}].loanAccountNumber`}
                        value={loan.loanAccountNumber}
                        onChange={formik.handleChange}
                      />
                    </Box>
                    <Box>
                      <Typography as="label" variant="label1" mb={1}>
                        Primary school type
                      </Typography>
                      <FormControl>
                        <RadioGroup
                          row
                          name={`loanList[${index}].primaryDebtType`}
                          value={loan.primaryDebtType}
                          onChange={formik.handleChange}
                          aria-labelledby="demo-row-radio-buttons-group-label">
                          <FormControlLabel
                            value="BRIEF_GRUNDSCHULD"
                            control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                            label="Letter mortgage"
                          />
                          <FormControlLabel
                            value="BUCH_GRUNDSCHULD"
                            control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                            label="Registered mortgage"
                          />
                        </RadioGroup>
                      </FormControl>
                    </Box>
                  </Stack>
                </Box>
              </Grid>
              <Grid item xs={12} sm={1} alignSelf="center" textAlign="right">
                <Box marginLeft="auto" alignSelf="center">
                  <IconButton sx={{ padding: 0 }} onClick={() => removeLoan(index)}>
                    <Icon icon="carbon:trash-can" width={25} height={25} />
                  </IconButton>
                </Box>
              </Grid>
            </Grid>
          );
        })}
      </form>
    </>
  );
}

export default Loans;
