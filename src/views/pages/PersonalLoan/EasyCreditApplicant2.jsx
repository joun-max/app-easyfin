import React from 'react'
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import {
  Paper,
  Stack,
  Typography,
  Box,
  Grid,
  Button,
  FormControl,
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material';

function EasyCreditApplicant2() {
  return (
    <>
      <Typography variant="h6" mb={4}>
        Antragsteller
      </Typography>
      <Typography mb={3}>Gibt es einen zweiten Antragsteller?</Typography>
      <Stack direction={'row'} gap={4}>
        <Box>
          <Button
            variant="contained"
            size="small"
            onClick={() => formik.setFieldValue('isSecondApplicant', true)}>
            Antragsteller 2 erfassen
          </Button>
        </Box>
        <Box>
          <Button variant="text" size="small">
            Kein zweiter Antragsteller vorhanden
          </Button>
        </Box>
      </Stack>
    </>
  );
}

export default EasyCreditApplicant2