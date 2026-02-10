import {
  Box,
  Stack,
  Typography,
  IconButton,
  TextField,
  Grid,
  Collapse,
  FormLabel,
  FormControl
} from '@mui/material';

import { EuroField } from '@/views/components/atom/Fields';

import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import { childrenBelongTo } from '@/utils/LoanAppEnums';
import { getIn } from 'formik';
import { useEffect } from 'react';
import HeaderTitle from '@/views/components/molecules/HeaderTitle';

function PrivateHealthInsurances({ formik, item, i, handleDelete }) {
  const baseName = `household.expenses.privateHealthInsurances.${i}`;
  const amountName = `${baseName}.monthlyAmount`;
  const belongToField = `${baseName}.belongsToApplicant`;
  useEffect(() => {
    if (formik.values?.isSecondApplicant === false) {
      formik.setFieldValue(belongToField, childrenBelongTo?.FIRST_APPLICANT?.value);
    }
  }, [formik.values?.isSecondApplicant]);
  return (
    <Box key={`privateHealthInsurances_${i}`}>
      <HeaderTitle title="Private Krankenversicherung" handleDelete={handleDelete} />
      <Stack direction={'row'} gap={2}>
        <Box>
          <FormLabel className="form-label">Betrag</FormLabel>
          <EuroField
            placeholder="monatlich"
            name={amountName}
            value={getIn(formik.values, amountName)}
            setFieldValue={formik.setFieldValue}
          />
        </Box>

        {formik.values?.isSecondApplicant && (
          <Box sx={{ marginLeft: 'auto' }}>
            <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
              Antragsteller
            </FormLabel>
            <MuiToggleButton
              value={getIn(formik.values, belongToField)}
              onChange={(e) => formik.setFieldValue(belongToField, e)}
              options={[
                { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' }
              ]}
            />
          </Box>
        )}
      </Stack>
    </Box>
  );
}

export default PrivateHealthInsurances;
