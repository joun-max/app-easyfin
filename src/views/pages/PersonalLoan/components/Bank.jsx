import { childrenBelongTo } from '@/utils/LoanAppEnums';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import { Box, FormControl, FormLabel, Stack, TextField, Typography } from '@mui/material';
import React from 'react';

function Bank() {
  return (
    <Box sx={{ background: '#f5f5f5', p: 3, my: 3 }}>
      <Typography as="h6" variant="h6" mb={4}>
        Kontoverbindung
      </Typography>
      <Stack direction={'row'} gap={2}>
        <Box>
          <FormControl>
            <FormLabel className="form-label">IBAN</FormLabel>
            <TextField size="small" />
          </FormControl>
        </Box>
        <Box>
          <FormControl>
            <FormLabel className="form-label">BIC</FormLabel>
            <TextField size="small" />
          </FormControl>
        </Box>
        <Box ml="auto">
          <FormControl>
            <FormLabel>Angstaler</FormLabel>
            <MuiToggleButton
              options={[
                { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
              ]}
            />
          </FormControl>
        </Box>
      </Stack>
    </Box>
  );
}

export default Bank;
