import { CsTextFieldSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { Stack, Box, Typography, InputAdornment } from '@mui/material';
import React from 'react';

function Capital({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.CAPITAL_TO_BE_RAISED" />
          </Typography>
        </Box>
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.CAPITAL_TO_BE_RAISED" />: 0 €
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
          <Box flexBasis="20%">
            <Stack direction="row" alignItems="center" gap={3}>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="CapitalToBeRaised"
                  value="yes"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                <Translations text="COMMON.YES" />
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="CapitalToBeRaised"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                <Translations text="COMMON.NO" />
              </label>
            </Stack>
          </Box>
          <Box flexBasis={'15%'}>
            {formik.values.CapitalToBeRaised === 'yes' && (
              <>
                <Typography as="label" variant="label1" mb={1}>
                  <Translations text="PLAN_OBJECT_DATA.FINANCE.AMOUNT" />
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="w_100 c_input border_0"
                    name="finPurpose.capitalTobeRaised.amount"
                    value={formik.values?.finPurpose?.capitalTobeRaised?.amount}
                    onChange={formik.handleChange}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </Box>
              </>
            )}
          </Box>
        </Stack>
      </Box>
    </>
  );
}

export default Capital;
