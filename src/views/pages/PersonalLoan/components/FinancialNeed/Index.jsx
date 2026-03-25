import { EuroField } from '@/views/components/atom/Fields';
import {
  Box,
  FormControl,
  FormLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import React from 'react';
import Request from './Request';
import Translations from '@/layouts/components/Translations';
function FinancialNeed({ formik }) {
  return (
    <>
      <Box
        sx={{
          backgroundColor: '#f5f5f5',
          p: 2
        }}>
        <Box>
          <Stack spacing={1.5}>
            <Typography fontWeight={600} variant="h6">
              <Translations text="EASYCREDIT.FINANCING_PURPOSE_TITLE" />
            </Typography>

            <Typography variant="body1">
              <Translations text="EASYCREDIT.FINANCING_PURPOSE_QUESTION" />
            </Typography>

            <FormControl sx={{ maxWidth: '300px' }}>
              <Select
                size="small"
                name="financingRequirement.financingPurpose"
                value={formik.values?.financingRequirement?.financingPurpose}
                onChange={formik.handleChange}>
                <MenuItem value="UMSCHULDUNG">
                  <Translations text="EASYCREDIT.PURPOSE_REFINANCING" />
                </MenuItem>

                <MenuItem value="FAHRZEUGKAUF" disabled>
                  <Translations text="EASYCREDIT.PURPOSE_VEHICLE_PURCHASE_DISABLED" />
                </MenuItem>

                <MenuItem value="MODERNISIEREN">
                  <Translations text="EASYCREDIT.PURPOSE_MODERNIZATION" />
                </MenuItem>

                <MenuItem value="FREIE_VERWENDUNG">
                  <Translations text="EASYCREDIT.PURPOSE_FREE_USE" />
                </MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>

        {/* <Box sx={{ mt: 3 }}>
          <Typography variant="h6" mb={3}>
            Sonstiger Finanzbedarf
          </Typography>

          <Stack direction={'row'} gap={2} flexWrap={'wrap'}>
            <FormControl>
              <FormLabel className="form-label">Benötigter Betrag</FormLabel>
              <EuroField
                // name={monthlyRate}
                // value={getIn(formik.values, monthlyRate)}
                // setFieldValue={formik.setFieldValue}
              />
            </FormControl>
            <FormControl>
              <FormLabel className="form-label">Verwendung</FormLabel>
              <TextField size="small" />
            </FormControl>
          </Stack>
        </Box> */}
      </Box>
      <Request formik={formik} />
    </>
  );
}

export default FinancialNeed;
