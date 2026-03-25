import { childrenBelongTo } from '@/utils/LoanAppEnums';
import BaseSwitch from '@/views/components/atom/BaseSwitch';
import DatePickerField from '@/views/components/atom/DatePickerField';
import { EuroField, PercentField } from '@/views/components/atom/Fields';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import {
  Box,
  FormControl,
  FormLabel,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { getIn } from 'formik';
import React, { useEffect } from 'react';

function PrivatesLeasing({ formik, item, i, handleDelete }) {
  const baseName = `household.liabilities.leasings.${i}`;
  const monthlyRate = `${baseName}.monthlyRate`;
  const creditor = `${baseName}.creditor`;
  const finalPayment = `${baseName}.finalPayment`;
  const lastPaymentDate = `${baseName}.lastPaymentDate`;
  const belongToField = `${baseName}.belongsToApplicant`;
  useEffect(() => {
    if (formik.values?.isSecondApplicant === false) {
      formik.setFieldValue(belongToField, childrenBelongTo?.FIRST_APPLICANT?.value);
    }
  }, [formik.values?.isSecondApplicant]);
  return (
    <Box
      sx={{
        borderRadius: 1,
        border: ' extraction aside',
        backgroundColor: '#fff'
      }}>
      {/* HEADER */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5, borderBottom: '1px solid #e0e0e0' }}>
        <Stack flex={1} direction="row" spacing={1} gap={5} alignItems="center">
          <Box>
            <Typography fontWeight={600}>Privates Leasing</Typography>
          </Box>

          <Box sx={{ marginLeft: 'auto !important' }}>
            <IconButton size="small" onClick={handleDelete}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={20}
                height={20}
                viewBox="0 0 24 24"
                onClick={handleDelete}>
                <path
                  fill="none"
                  stroke="#f00"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
              </svg>
            </IconButton>
          </Box>
        </Stack>
      </Stack>
      <Stack direction={'column'} gap={3} p={2}>
        <Box>
          <Stack direction={'row'} gap={2} flexWrap={'wrap'}>
            <Box>
              <FormLabel className="form-label" as="p">
                Gläubiger
              </FormLabel>
              <TextField
                size="small"
                name={creditor}
                value={getIn(formik.values, creditor)}
                onChange={formik.handleChange}
              />
            </Box>
            <Box>
              <FormLabel className="form-label" as="p">
                Rate
              </FormLabel>
              <EuroField
                size="small"
                placeholder="monatlich"
                name={monthlyRate}
                value={getIn(formik.values, monthlyRate)}
                setFieldValue={formik.setFieldValue}
              />
            </Box>
            <Box>
              <FormLabel className="form-label" as="p">
                Schlussrate
              </FormLabel>
              <EuroField
                size="small"
                name={finalPayment}
                value={getIn(formik.values, finalPayment)}
                setFieldValue={formik.setFieldValue}
              />
            </Box>
            <Box>
              <FormLabel className="form-label" as="p">
                Datum letzte Rate
              </FormLabel>
              <DatePickerField
                name={lastPaymentDate}
                value={getIn(formik.values, lastPaymentDate)}
                setFieldValue={formik.setFieldValue}
                placeholder="TT.MM.JJJJ"
                formik={formik}
              />
            </Box>

            {formik.values?.isSecondApplicant === false && (
              <Box sx={{ ml: 'auto' }}>
                <FormLabel className="form-label" as="p">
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
              </Box>
            )}
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}

export default PrivatesLeasing;
