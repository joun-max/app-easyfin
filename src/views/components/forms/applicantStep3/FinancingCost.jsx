import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import { Stack, Box, Typography } from '@mui/material';
import React from 'react';

function FinancingCost({ formik }) {
  const { applicantData } = useAuth();
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Financing cost</Box>
        <Box>Consulting fee: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
          <Box>
            <Typography as="label" variant="label1" mb={1}>
              Consulting fee
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="consultingFee"
                value={formik.values.agentFee}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Box>
        </Stack>
      </Box>
    </>
  );
}

export default FinancingCost;
