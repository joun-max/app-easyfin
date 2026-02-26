import { childrenBelongTo } from '@/utils/LoanAppEnums';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import { Box, FormControl, FormLabel, Stack, TextField, Typography } from '@mui/material';
import { getIn } from 'formik';
import IBAN from 'iban';
import React, { useEffect } from 'react';
import Translations from '@/layouts/components/Translations';
function Bank({ formik }) {
  useEffect(() => {
    if (formik.values?.isSecondApplicant === false) {
      formik.setFieldValue(
        'household.bankAccount.belongsToApplicant',
        childrenBelongTo?.FIRST_APPLICANT?.value
      );
    }
  }, [formik.values?.isSecondApplicant]);
  return (
    <Box sx={{ background: '#f5f5f5', p: 3, my: 3 }}>
      <Typography as="h6" variant="h6" mb={4}>
        <Translations text="EASYCREDIT.BANK_DETAILS" />
      </Typography>
      <Stack direction={'row'} gap={2}>
        <Box>
          <FormControl>
            <FormLabel className="form-label">
              <Translations text="EASYCREDIT.BANK_DETAILS" />
            </FormLabel>
            <TextField
              size="small"
              name="household.bankAccount.iban"
              value={formik.values?.household?.bankAccount?.iban}
              onChange={formik.handleChange}
              onBlur={(e) => {
                debugger;
                let val = e.target.value.replace(/\s+/g, '');

                if (IBAN.isValid(val) === false) {
                  formik.setFieldError(`household.bankAccount.iban`, 'Ungültige IBAN');
                  formik.setFieldTouched(`household.bankAccount.iban`, true, false);
                }
              }}
              error={Boolean(
                getIn(formik.touched, `household.bankAccount.iban`) &&
                  getIn(formik.errors, `household.bankAccount.iban`)
              )}
              helperText={
                getIn(formik.touched, `household.bankAccount.iban`) &&
                getIn(formik.errors, `household.bankAccount.iban`)
              }
            />
          </FormControl>
        </Box>
        <Box>
          <FormControl>
            <FormLabel className="form-label">
              <Translations text="EASYCREDIT.BIC" />
            </FormLabel>
            <TextField
              size="small"
              name="household.bankAccount.bic"
              value={formik.values?.household?.bankAccount?.bic}
              onChange={formik.handleChange}
            />
          </FormControl>
        </Box>
        <Box ml="auto">
          {formik.values?.isSecondApplicant && (
            <FormControl>
              <FormLabel>
                <Translations text="EASYCREDIT.EMPLOYEE" />
              </FormLabel>
              <MuiToggleButton
                value={formik.values?.household?.bankAccount?.belongsToApplicant}
                onChange={(e) =>
                  formik.setFieldValue('household.bankAccount.belongsToApplicant', e)
                }
                options={[
                  { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                  { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                  { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                ]}
              />
            </FormControl>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

export default Bank;
