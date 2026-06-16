import React from 'react';
import styles from '@/styles/components/AdditionalRoles.module.css';
import Translations from '@/layouts/components/Translations';
import { companyUserEnum } from '@/utils/LoanAppEnums';
import CloseBtn from '@/views/components/atom/CloseBtn';
import {
  CircularProgress,
  FormControl,
  FormHelperText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import ErrorBoundary from '@/services/ErrorBoundary';

function FormField({ label, placeholder, name, value, onChange, error, errorMessage, ...props }) {
  return (
    <FormControl className={styles.field}>
      <Typography as="label" className={'form-label'}>
        {label}
      </Typography>
      <TextField
        fullWidth
        size="small"
        placeholder={placeholder}
        value={value}
        name={name}
        onChange={onChange}
        error={error}
        helperText={errorMessage}
        sx={{
          '& .MuiInputBase-input': {
            fontSize: '12px'
          }
        }}
        {...props}
      />
    </FormControl>
  );
}

function CompanyUserForm({ formik, close, saveLoading, from }) {
  return (
    <ErrorBoundary>
      <form onSubmit={formik.handleSubmit} style={{ height: '100%' }}>
        <div className={from !== 'settings' ? `${styles.form_card}` : `${styles.form_side}`}>
          <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
            <div
              className={styles.cardTitle}
              style={from === 'settings' ? { fontSize: '16px' } : {}}>
              <Translations text="EASY_DOCS.COMPANY_USER.ADD_NEW_PARTICIPANTS" />
            </div>
            {from === 'settings' && (
              <div>
                <CloseBtn close={close} />
              </div>
            )}
          </Stack>

          {/* Form */}
          <div style={{ flexGrow: 1 }}>
            <div className={styles.grid}>
              {/* <div className={styles.fullWidth}> */}
              <FormField
                label="First name"
                placeholder="Max"
                name="firstName"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                error={formik.touched.firstName && Boolean(formik.errors.firstName)}
                errorMessage={formik.touched.firstName && formik.errors.firstName}
              />
              <FormField
                label="Last name"
                placeholder="Mustermann"
                name="lastName"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                error={formik.touched.lastName && Boolean(formik.errors.lastName)}
                errorMessage={formik.touched.lastName && formik.errors.lastName}
              />
              {/* </div> */}

              <FormControl
                className={styles.field}
                fullWidth
                error={formik.touched.role && Boolean(formik.errors.role)}>
                <Typography as="label" className={'form-label'}>
                  <Translations text="EASY_DOCS.COMPANY_USER.FUNTION_ROLE" />
                </Typography>

                <Select
                  fullWidth
                  size="small"
                  placeholder={'z.B. Gutachter'}
                  name="role"
                  value={formik.values.role}
                  onChange={formik.handleChange}
                  sx={{ fontSize: '12px' }}>
                  {/* <option value={''}>
                    <Translations text="COMMON.SELECT" />
                  </option> */}
                  {Object.keys(companyUserEnum).map((item) => {
                    return (
                      <MenuItem key={item} value={item} sx={{ fontSize: '12px' }}>
                        {companyUserEnum[item]}
                      </MenuItem>
                    );
                  })}
                </Select>

                {formik.touched.role && Boolean(formik.errors.role) && (
                  <FormHelperText error>{formik.errors.role}</FormHelperText>
                )}
              </FormControl>

              <FormField
                label={<Translations text="COMMON.EMAIL" />}
                placeholder="kontakt@buero.de"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                error={formik.touched.email && Boolean(formik.errors.email)}
                errorMessage={formik.touched.email && formik.errors.email}
              />

              <FormField
                label={<Translations text="COMMON.PHONE" />}
                placeholder="+49 621 …"
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                errorMessage={formik.touched.phone && formik.errors.phone}
              />

              <FormField
                label={<Translations text="EASY_DOCS.COMPANY_USER.SHORT_CODE" />}
                placeholder="MM"
                maxLength={3}
                name="shortCode"
                value={formik.values.shortCode}
                onChange={formik.handleChange}
                error={formik.touched.shortCode && Boolean(formik.errors.shortCode)}
                errorMessage={formik.touched.shortCode && formik.errors.shortCode}
              />
            </div>
          </div>

          {/* Card Footer */}
          <div className={styles.actions}>
            {console.log(formik.errors)}
            <button className={styles.secondaryBtn} onClick={close}>
              <Translations text="COMMON.CANCEL" />
            </button>

            <button type="submit" className={styles.primaryBtn} disabled={saveLoading}>
              <Translations text="COMMON.ADD" />{' '}
              {saveLoading && (
                <CircularProgress size={14} sx={{ color: '#fff', marginLeft: '4px' }} />
              )}
            </button>
          </div>
        </div>
      </form>
    </ErrorBoundary>
  );
}

export default CompanyUserForm;
