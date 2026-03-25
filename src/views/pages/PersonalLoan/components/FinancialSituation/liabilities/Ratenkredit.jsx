import {
  Box,
  Stack,
  Typography,
  IconButton,
  TextField,
  Grid,
  Collapse,
  FormLabel
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import BaseSwitch from '@/views/components/atom/BaseSwitch';
import { EuroField } from '@/views/components/atom/Fields';
import DatePickerField from '@/views/components/atom/DatePickerField';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import { childrenBelongTo } from '@/utils/LoanAppEnums';
import { getIn } from 'formik';
import { useEffect } from 'react';

export default function Ratenkredit({ formik, item, i, handleDelete }) {
  const baseName = `household.liabilities.installmentLoans.${i}`;
  const monthlyRate = `${baseName}.monthlyRate`;
  const finalPayment = `${baseName}.finalPayment`;
  const lastPaymentDate = `${baseName}.lastPaymentDate`;
  const remainingDebt = `${baseName}.remainingDebt`;
  const originalLoanAmount = `${baseName}.originalLoanAmount`;
  const firstPaymentDate = `${baseName}.firstPaymentDate`;
  const redeem = `${baseName}.redeem`;
  const iban = `${baseName}.iban`;
  const bic = `${baseName}.bic`;
  const bankName = `${baseName}.bankName`;
  const creditor = `${baseName}.creditor`;
  const belongToField = `${baseName}.belongsToApplicant`;
  useEffect(() => {
    if (formik.values?.isSecondApplicant === false) {
      formik.setFieldValue(belongToField, childrenBelongTo?.FIRST_APPLICANT?.value);
    }
  }, [formik.values?.isSecondApplicant]);
  return (
    <Box
      sx={{
        borderRadius: 1,
        border: ' extraction aside',
        backgroundColor: '#fff'
      }}>
      {/* HEADER */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5, borderBottom: '1px solid #e0e0e0' }}>
        <Stack flex={1} direction="row" spacing={1} gap={5} alignItems="center">
          <Box>
            <Typography fontWeight={600}>Ratenkredit</Typography>
          </Box>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <BaseSwitch
              name={redeem}
              value={getIn(formik.values, redeem)}
              setFieldValue={formik.setFieldValue}
            />
            <Typography variant="label4">Umschulden</Typography>
          </Stack>
          <Box sx={{ marginLeft: 'auto !important' }}>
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
          </Box>
        </Stack>
      </Stack>

      <Box sx={{ p: 2 }}>
        <Grid container spacing={1} alignItems={'center'} justifyContent={'space-between'}>
          <Grid item xs={12} sm={12} md={9}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={2}>
                <FormLabel className="form-label">Gläubiger</FormLabel>
                <TextField
                  label=""
                  size="small"
                  fullWidth
                  name={creditor}
                  value={getIn(formik.values, creditor)}
                  onChange={formik.handleChange}
                />
              </Grid>

              <Grid item xs={6} md={2}>
                <FormLabel className="form-label">Rate</FormLabel>
                <EuroField
                  placeholder="monatlich"
                  name={monthlyRate}
                  value={getIn(formik.values, monthlyRate)}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>

              <Grid item xs={6} md={2}>
                <FormLabel className="form-label">Schlussrate</FormLabel>
                <EuroField
                  name={finalPayment}
                  value={getIn(formik.values, finalPayment)}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>

              <Grid item xs={6} md={2}>
                <FormLabel className="form-label">Datum letzte Rate</FormLabel>
                <DatePickerField
                  name={lastPaymentDate}
                  value={getIn(formik.values, lastPaymentDate)}
                  setFieldValue={formik.setFieldValue}
                  placeholder="TT.MM.JJJJ"
                  formik={formik}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <FormLabel className="form-label">Aktuelle Restschuld</FormLabel>
                <EuroField
                  name={remainingDebt}
                  value={getIn(formik.values, remainingDebt)}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>
              {getIn(formik.values, redeem) && (
                <>
                  <Grid item xs={12} md={3}>
                    <FormLabel className="form-label">IBAN</FormLabel>
                    <TextField
                      label=""
                      size="small"
                      fullWidth
                      name={iban}
                      value={getIn(formik.values, iban)}
                      onChange={formik.handleChange}
                      //   InputProps={{
                      //     endAdornment: (
                      //       <IconButton size="small">
                      //         <DeleteIcon fontSize="small" />
                      //       </IconButton>
                      //     )
                      //   }}
                    />
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <FormLabel className="form-label">BIC</FormLabel>
                    <TextField
                      label=""
                      size="small"
                      fullWidth
                      name={bic}
                      value={getIn(formik.values, bic)}
                      onChange={formik.handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormLabel className="form-label">Ursprüngl. Kreditbetrag</FormLabel>
                    <EuroField
                      name={originalLoanAmount}
                      value={getIn(formik.values, originalLoanAmount)}
                      setFieldValue={formik.setFieldValue}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormLabel className="form-label">Datum erste Zahlung</FormLabel>
                    <DatePickerField
                      name={firstPaymentDate}
                      value={getIn(formik.values, firstPaymentDate)}
                      setFieldValue={formik.setFieldValue}
                      placeholder="TT.MM.JJJJ"
                      formik={formik}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </Grid>
          {formik.values?.isSecondApplicant === false && (
            <Grid item xs={12} sm={12} md={3}>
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
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
}
