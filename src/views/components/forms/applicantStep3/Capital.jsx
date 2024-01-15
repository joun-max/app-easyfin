import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { Stack, Box, Typography } from '@mui/material';
import React from 'react';

function Capital({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Capital to be raised</Box>
        <Box>Capital to be raised: 0 €</Box>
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
                Yes
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="CapitalToBeRaised"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                No
              </label>
            </Stack>
          </Box>
          <Box flexBasis={'15%'}>
            {formik.values.CapitalToBeRaised === 'yes' && (
              <>
                <Typography as="label" variant="label1" mb={1}>
                  Amount
                </Typography>
                <Box position="relative">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="w_100 c_input border_0"
                    name="finPurpose.capitalTobeRaised.amount"
                    value={formik.values?.finPurpose?.capitalTobeRaised?.amount}
                    onChange={formik.handleChange}
                  />
                  <span className="input-props">€</span>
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
