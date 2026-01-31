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
              Verwendungszweck
            </Typography>

            <Typography variant="body1">Wofür soll das Darlehen verwendet werden?</Typography>

            <FormControl sx={{ maxWidth: '300px' }}>
              <Select
                size="small"
                name="financingRequirement.financingPurpose"
                value={formik.values?.financingRequirement?.financingPurpose}
                onChange={formik.handleChange}>
                <MenuItem value="UMSCHULDUNG">Umschuldung</MenuItem>
                <MenuItem value="FAHRZEUGKAUF" disabled>
                  Fahrzeugkauf (Beim Umschulden nicht möglich)
                </MenuItem>
                <MenuItem value="MODERNISIEREN">Modernisieren</MenuItem>
                <MenuItem value="FREIE_VERWENDUNG">Freie Verwendung</MenuItem>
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
