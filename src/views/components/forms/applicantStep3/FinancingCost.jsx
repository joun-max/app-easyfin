import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { Stack, Box, Typography, InputAdornment } from '@mui/material';
import React from 'react';
import { FormatNumber } from '@/utils/Formator';

function FinancingCost({ formik }) {
  const { calculationResults, financialNeedsCalculation, getPrice } = useAuth();

  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.CONSULTING_FEE" />
          </Typography>
        </Box>
        <Box>
          <Typography as="p">
            <Translations text="PLAN_OBJECT_DATA.FINANCE.CONSULTING_FEE" />:{' '}
            {FormatNumber(formik.values.agentFee)} €
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
          <Box>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="PLAN_OBJECT_DATA.FINANCE.CONSULTING_FEE" />
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="agentFee"
                value={formik.values.agentFee}
                onChange={formik.handleChange}
                onBlur={() => financialNeedsCalculation(formik)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
            </Box>
          </Box>
        </Stack>
      </Box>
    </>
  );
}

export default FinancingCost;
