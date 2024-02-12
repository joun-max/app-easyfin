import { Stack, Box } from '@mui/material';
import React from 'react';

function LoanFinanceObject({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Loan of the financing object</Box>
        <Box>Remaining debts to be paid off: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
          <Box flexBasis="20%"></Box>
          <Box flexBasis={'10%'}>
            <label className="f15w400 label_block">Rate(monthly)</label>
          </Box>
          <Box flexBasis={'20%'}>
            <label className="f15w400 label_block">Lender</label>
          </Box>
          <Box flexBasis={'20%'}>
            <label className="f15w400 label_block">Interest rate fixed until detach</label>
            <Stack direction="row" alignItems="center" gap={3}>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="insterestRateFixed"
                  value="yes"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                Yes
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="insterestRateFixed"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: '5px' }}
                />{' '}
                No
              </label>
            </Stack>
          </Box>
          <Box></Box>
        </Stack>
      </Box>
    </>
  );
}

export default LoanFinanceObject;
