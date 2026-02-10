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
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import BaseSwitch from '@/views/components/atom/BaseSwitch';
import { EuroField, PercentField } from '@/views/components/atom/Fields';
import DatePickerField from '@/views/components/atom/DatePickerField';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import { childrenBelongTo } from '@/utils/LoanAppEnums';
import { getIn } from 'formik';
import { useEffect } from 'react';
import HeaderTitle from '@/views/components/molecules/HeaderTitle';

export default function SecondaryActivityIncome({ formik, item, i, handleDelete }) {
  const baseName = `household.income.secondaryActivityIncome.${i}`;
  const amountName = `${baseName}.monthlyAmount`;
  const dateFiled = `${baseName}.activityStartDate`;
  const belongToField = `${baseName}.belongsToApplicant`;

  useEffect(() => {
    if (formik.values?.isSecondApplicant === false) {
      formik.setFieldValue(belongToField, childrenBelongTo?.FIRST_APPLICANT?.value);
    }
  }, [formik.values?.isSecondApplicant]);

  return (
    <Box key={`secondaryActivityIncome_${i}`}>
      <HeaderTitle title="Einkünfte aus Nebentätigkeit" handleDelete={handleDelete} />
      <Stack direction={'row'} gap={2} flexWrap={'wrap'}>
        <Box>
          <FormControl fullWidth>
            <FormLabel className="form-label">Betrag</FormLabel>
            <EuroField
              placeholder="monatlich"
              name={amountName}
              value={getIn(formik.values, amountName)}
              setFieldValue={formik.setFieldValue}
            />
          </FormControl>
        </Box>
        <Box>
          <FormControl>
            <FormLabel className="form-label">Beginn der Tätigkeit</FormLabel>
            <Box>
              <DatePickerField
                name={dateFiled}
                value={getIn(formik.values, dateFiled)}
                setFieldValue={formik.setFieldValue}
                placeholder="TT.MM.JJJJ"
                formik={formik}
              />
            </Box>
          </FormControl>
        </Box>

        {formik.values?.isSecondApplicant && (
          <Box sx={{ marginLeft: { xs: 'unset', sm: 'auto' } }}>
            <FormControl>
              <FormLabel className="form-label" sx={{ textAlign: 'left !important' }}>
                Antragsteller
              </FormLabel>
              <MuiToggleButton
                value={getIn(formik.values, belongToField)}
                onChange={(e) => formik.setFieldValue(belongToField, e)}
                options={[
                  { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                  { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                  { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                ]}
              />
            </FormControl>
          </Box>
        )}
      </Stack>
    </Box>
  );
}
