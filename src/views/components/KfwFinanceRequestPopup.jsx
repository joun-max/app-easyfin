import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { RepaymentRequestEnum } from '@/utils/LoanAppEnums';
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

function KfwFinanceRequestPopup({ formik, close, duration, rate }) {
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
      <Grid container spacing={4}>
        <Grid item xs={6}>
          <Typography as="p" variant="label2">
            <Translations text="PLAN_OBJECT_DATA.KFW.DURATION" />
          </Typography>
          <RadioGroup
            name="duration"
            onChange={(e) => {
              if (e.target.value !== 'other') {
                formik.setFieldValue('program.termInyears', e.target.value);
              }
            }}>
            <Stack>
              {duration.includes(10) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="10"
                      sx={{ padding: '2px' }}
                    />
                    10 years
                  </Typography>
                </Box>
              )}
              {duration.includes(20) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="20"
                      sx={{ padding: '2px' }}
                    />
                    20 years
                  </Typography>
                </Box>
              )}

              {duration.includes(25) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="25"
                      sx={{ padding: '2px' }}
                    />
                    25 years
                  </Typography>
                </Box>
              )}

              {duration.includes(30) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="30"
                      sx={{ padding: '2px' }}
                    />
                    30 years
                  </Typography>
                </Box>
              )}

              {duration.includes(35) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="35"
                      sx={{ padding: '2px' }}
                    />
                    35 years
                  </Typography>
                </Box>
              )}

              <Box>
                <Stack direction="row" gap={2}>
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="other"
                      sx={{ padding: '2px' }}
                      checked={formik.values?.programs?.termInyears > 35}
                    />

                    <Typography as="label" variant="label1">
                      Other
                    </Typography>
                  </Box>
                  <Box>
                    <CsTextFieldSM
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      sx={{ width: '110px' }}
                      name="programs.termInyears"
                      onChange={(e) => formik.setFieldValue('program.termInyears', e.target.value)}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">Years</InputAdornment>
                      }}
                    />
                  </Box>
                </Stack>
              </Box>
            </Stack>
          </RadioGroup>
        </Grid>
        <Grid item xs={6}>
          <Typography as="p" variant="label2">
            <Translations text="PLAN_OBJECT_DATA.KFW.REPAYMENT_FREE_STARTUP" />
          </Typography>
          <RadioGroup
            name="repayment-year"
            value={formik.values?.program?.repaymentFreeStartupYears}
            onChange={(e) =>
              formik.setFieldValue('program.repaymentFreeStartupYears', e.target.value)
            }>
            <Stack>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio
                    disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                    value="1"
                    sx={{ padding: '2px' }}
                  />
                  1 years
                </Typography>
              </Box>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio
                    disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                    value="2"
                    sx={{ padding: '2px' }}
                  />
                  2 years
                </Typography>
              </Box>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio
                    disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                    value="3"
                    sx={{ padding: '2px' }}
                  />
                  3 years
                </Typography>
              </Box>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio
                    disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                    value="4"
                    sx={{ padding: '2px' }}
                  />
                  4 years
                </Typography>
              </Box>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio
                    disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                    value="5"
                    sx={{ padding: '2px' }}
                  />
                  5 years
                </Typography>
              </Box>
            </Stack>
          </RadioGroup>
        </Grid>
        <Grid item xs={6}>
          <Typography as="p" variant="label2">
            <Translations text="PLAN_OBJECT_DATA.KFW.FIXED_INTEREST_RATE" />
          </Typography>
          <RadioGroup
            name="fixed-interest-rate"
            value={formik.values?.program?.fixedInterestInyears}
            onChange={(e) => formik.setFieldValue('program.fixedInterestInyears', e.target.value)}>
            <Stack>
              {rate.includes(5) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="5"
                      sx={{ padding: '2px' }}
                    />
                    5 years
                  </Typography>
                </Box>
              )}
              {rate.includes(10) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="10"
                      sx={{ padding: '2px' }}
                    />
                    10 years
                  </Typography>
                </Box>
              )}
              {rate.includes(20) && (
                <Box>
                  <Typography as="label" variant="label1">
                    <Radio
                      disabled={formik.values?.kfwFinally === 'ENDFAELLIG_EIGENES_ANGEBOT'}
                      value="20"
                      sx={{ padding: '2px' }}
                    />
                    20 years
                  </Typography>
                </Box>
              )}
            </Stack>
          </RadioGroup>
        </Grid>
        <Grid item xs={6}>
          <Typography as="p" variant="label2">
            <Translations text="PLAN_OBJECT_DATA.KFW.FINAL_DUE" />
          </Typography>
          <RadioGroup
            name="finalDue"
            onChange={(e) => formik.setFieldValue('kfwFinally', e.target.value)}>
            <Stack>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio value="NEIN" sx={{ padding: '2px' }} />
                  No
                </Typography>
              </Box>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio value="ENDFAELLIG_BERECHNET" sx={{ padding: '2px' }} />
                  Calculated
                </Typography>
              </Box>
              <Box>
                <Typography as="label" variant="label1">
                  <Radio value="ENDFAELLIG_EIGENES_ANGEBOT" sx={{ padding: '2px' }} />
                  Own offer
                </Typography>
              </Box>
            </Stack>
          </RadioGroup>
        </Grid>
      </Grid>
    </Box>
  );
}

export default KfwFinanceRequestPopup;
