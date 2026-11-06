import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { Stack, Box, Typography } from '@mui/material';
import React from 'react';
import { euroDe } from '@/utils/zahlFormat';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';

function FinancingCost({ formik }) {
  const { calculationResults, financialNeedsCalculation, getPrice } = useAuth();

  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography as="p">
            <Translations text="EASYBAUFI.FINANCING_COSTS" />
          </Typography>
        </Box>
        <Box>
          <Typography as="p">
            <Translations text="EASYBAUFI.CONSULTING_FEE" />: {euroDe(formik.values.agentFee)}
          </Typography>
        </Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
          <Box>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="EASYBAUFI.CONSULTING_FEE" />
            </Typography>
            <Box position="relative">
              <ZahlFeldSM
                name="agentFee"
                value={formik.values.agentFee}
                onValueChange={(zahl) => formik.setFieldValue('agentFee', zahl)}
                onBlur={() => financialNeedsCalculation(formik)}
              />
            </Box>
          </Box>
        </Stack>
      </Box>
    </>
  );
}

export default FinancingCost;
