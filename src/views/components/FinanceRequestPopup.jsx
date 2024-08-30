import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { RepaymentRequestEnum } from '@/utils/LoanAppEnums ';
import { Icon } from '@iconify/react';
import {
  Grid,
  Typography,
  Box,
  FormControl,
  Radio,
  Stack,
  InputAdornment,
  RadioGroup,
  Divider,
  IconButton
} from '@mui/material';
import React from 'react';

function FinanceRequestPopup({ formik, close }) {
  return (
    <Box
      sx={{
        border: '1px solid #cbcbcb',
        borderRadius: 1,
        boxShadow: 5,
        width: '420px',
        p: 4,
        bgcolor: 'background.paper',
        position: 'relative'
      }}>
      <Box
        sx={{
          position: 'absolute',
          top: '-15px',
          right: '-15px',
          background: '#dc3545',
          borderRadius: '50%'
        }}>
        <IconButton size="small" sx={{ padding: '3px' }} onClick={close}>
          <Icon icon="carbon:close" width="20" color="#fff" />
        </IconButton>
      </Box>
      <RadioGroup
        name="annuityDetails-repaymentRequest"
        value={
          formik.values?.annuityDetails?.repaymentRequest?.['@type'] ===
          RepaymentRequestEnum.VOLLTILGER
            ? 'Volltilger'
            : formik.values?.annuityDetails?.repaymentRequest?.['@type'] ===
                RepaymentRequestEnum.RATE
              ? 'Rate'
              : formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent
        }
        onChange={(e) => {
          if (e.target.value === 'Volltilger') {
            formik.setFieldValue(
              "annuityDetails.repaymentRequest['@type']",
              RepaymentRequestEnum.VOLLTILGER
            );
            formik.setFieldValue(
              'annuityDetails.repaymentRequest.RepaymentRateInPercent',
              undefined
            );
            formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
          } else if (e.target.value === 'Rate') {
            formik.setFieldValue(
              "annuityDetails.repaymentRequest['@type']",
              RepaymentRequestEnum.RATE
            );
          } else {
            // formik.setFieldValue(
            //   'annuityDetails?.repaymentRequest?.RepaymentRateInPercent',
            //   e.target.value
            // );

            formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
            formik.setFieldValue(
              "annuityDetails.repaymentRequest['@type']",
              RepaymentRequestEnum.TILGUNG_IN_PROZENT
            );
          }
        }}>
        <Grid container spacing={4}>
          <Grid item xs={6}>
            <Typography as="p" variant="label2">
              <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.INITIAL_REPAYMENTS" />
            </Typography>
            <FormControl>
              <Stack>
                <Box>
                  <Typography as="label" variant="label1" htmlFor="1-perc">
                    <Radio
                      sx={{ padding: '4px' }}
                      size="small"
                      value="1"
                      id="1-perc"
                      checked={
                        formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent == 1
                      }
                      onChange={(e) => {
                        formik.setFieldValue(
                          'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                          e.target.value
                        );
                      }}
                    />
                    1 %
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" htmlFor="2-perc">
                    <Radio
                      sx={{ padding: '4px' }}
                      size="small"
                      value="2"
                      id="2-perc"
                      checked={
                        formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent == 2
                      }
                      onChange={(e) => {
                        formik.setFieldValue(
                          'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                          e.target.value
                        );
                      }}
                    />
                    2 %
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" htmlFor="3-perc">
                    <Radio
                      sx={{ padding: '4px' }}
                      size="small"
                      value="3"
                      id="3-perc"
                      checked={
                        formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent == 3
                      }
                      onChange={(e) => {
                        formik.setFieldValue(
                          'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                          e.target.value
                        );
                      }}
                    />
                    3 %
                  </Typography>
                </Box>
                <Box>
                  <Stack direction="row" alignItems="center" gap={4}>
                    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                      <Radio
                        sx={{ padding: '4px' }}
                        size="small"
                        name="annuityDetails.repaymentRequest.RepaymentRateInPercent"
                        checked={
                          formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent >
                          3
                        }
                        value="other"
                        id="andere-perc"
                      />
                      <Typography as="label" variant="label1" htmlFor="andere-perc">
                        <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.OTHER" />
                      </Typography>
                    </Box>
                    <Box>
                      <CsTextFieldSM
                        sx={{ width: '100px' }}
                        value={
                          formik.values?.annuityDetails?.repaymentRequest?.RepaymentRateInPercent >
                          3
                            ? formik.values?.annuityDetails?.repaymentRequest
                                ?.RepaymentRateInPercent
                            : ''
                        }
                        onChange={(e) => {
                          formik.setFieldValue(
                            'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                            e.target.value
                          );
                          formik.setFieldValue('annuityDetails.repaymentRequest.rate', '');
                        }}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">%</InputAdornment>
                        }}
                      />
                    </Box>
                  </Stack>
                </Box>
              </Stack>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <Typography as="p" variant="label2">
              <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.ALTERNATIVE" />
            </Typography>
            <Stack>
              <Box>
                <Stack direction="row" alignItems="center" gap={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                    <Radio
                      sx={{ padding: '4px' }}
                      size="small"
                      id="Volltilger-perc"
                      value="Volltilger"
                    />
                    <Typography as="label" variant="label1" htmlFor="Volltilger-perc">
                      <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.FULL_PAYMENT" />
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box>
                <Stack direction="row" alignItems="center" gap={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                    <Radio
                      sx={{ padding: '4px' }}
                      size="small"
                      id="rate-perc"
                      value="Rate"
                      name="annuityDetails.repaymentRequest.RepaymentRateInPercent"
                      checked={formik.values?.annuityDetails?.repaymentRequest?.rate ? true : false}
                    />
                    <Typography as="label" variant="label1" htmlFor="rate-perc">
                      Rate
                    </Typography>
                  </Box>
                  <Box>
                    <CsTextFieldSM
                      sx={{ width: '100px' }}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">%</InputAdornment>
                      }}
                      name="annuityDetails.repaymentRequest.rate"
                      value={formik.values?.annuityDetails?.repaymentRequest?.rate}
                      onChange={(e) => {
                        formik.setFieldValue(
                          'annuityDetails.repaymentRequest.rate',
                          e.target.value
                        );
                        formik.setFieldValue(
                          'annuityDetails.repaymentRequest.RepaymentRateInPercent',
                          undefined
                        );
                      }}
                    />
                  </Box>
                </Stack>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </RadioGroup>
      <Grid container sx={{ marginTop: '1rem' }} spacing={4}>
        <Grid item xs={12}>
          <Divider sx={{ borderColor: '#000' }} />
        </Grid>
        <Grid item xs={6}>
          <Typography as="p" variant="label2" mb={2}>
            <Translations text="PLAN_OBJECT_DATA.FINANCE_REQUEST.START_OF_REPAYMENT" />
          </Typography>
          <CsTextFieldSM
            type="date"
            sx={{ width: '150px' }}
            name="annuityDetails.repaymentRequest.repaymentStart"
            value={formik.values?.annuityDetails?.repaymentRequest?.repaymentStart}
            onChange={(e) => {
              formik.setFieldValue(
                'annuityDetails.repaymentRequest.repaymentStart',
                e.target.value
              );
            }}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

export default FinanceRequestPopup;
