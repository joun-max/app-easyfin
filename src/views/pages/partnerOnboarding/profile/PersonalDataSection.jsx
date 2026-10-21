import {
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  Box
} from '@mui/material';

export const FormField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  type = 'text',
  required = false,
  options,
  helperText,
  disabled = false,
  error,
  onboardingTarget
}) => (
  <TextField
    fullWidth
    size="small"
    label={label}
    name={name}
    type={type}
    value={value ?? ''}
    required={required}
    disabled={disabled}
    helperText={error || helperText}
    error={Boolean(error)}
    select={Boolean(options)}
    onChange={(event) => onChange(name, event.target.value)}
    onBlur={onBlur}
    data-onboarding-target={onboardingTarget}
    InputLabelProps={{
      shrink: type === 'date' ? true : undefined
    }}
    slotProps={{
      inputLabel: {
        shrink: type === 'date' ? true : undefined
      }
    }}

    sx={
      onboardingTarget
        ? {
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#FFFCF2',
              borderRadius: '4px',

              '& fieldset': {
                borderColor: '#EAAA00',
                borderWidth: '1.5px'
              },

              '&:hover fieldset': {
                borderColor: '#D99A00'
              },

              '&.Mui-focused fieldset': {
                borderColor: '#EAAA00',
                borderWidth: '2px'
              }
            },

            '& .MuiInputLabel-root': {
              color: '#A96B00'
            },

            '& .MuiInputLabel-root.Mui-focused': {
              color: '#A96B00'
            },

            '& .MuiInputBase-input': {
              color: '#222222'
            },

            '& .MuiSelect-icon': {
              color: '#888888'
            }
          }
        : {}
    }>
    {options?.map((option) => (
      <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
        {option.label}
      </MenuItem>
    ))}
  </TextField>
);

export const Section = ({ title, children }) => {
  return (
    <Paper
      elevation={1}
      sx={{
        p: 3,
        borderRadius: 1,
        bgcolor: '#fff'
      }}>
      <Typography fontSize={16} fontWeight={600} sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
};

function PersonalDataSection({ formik }) {
  const updateField = (name, value) => {
    formik.setFieldValue(name, value);
  };

  const setValue = (name, value) => {
    updateField(name, value);
  };

  const legalForms = [
    { value: '', label: '— nicht erfasst —' },

    { value: 'heading_natural', label: 'Natürliche Person', disabled: true },
    { value: 'natuerlich', label: 'Natürliche Person' },
    { value: 'einzelunternehmen', label: 'Einzelunternehmen (e.K.)' },

    { value: 'heading_capital', label: 'Kapitalgesellschaften', disabled: true },
    { value: 'gmbh', label: 'GmbH' },
    { value: 'ug', label: 'UG (haftungsbeschränkt)' },
    { value: 'ag', label: 'AG' },
    { value: 'se', label: 'SE (Societas Europaea)' },

    { value: 'heading_partnership', label: 'Personengesellschaften', disabled: true },
    { value: 'gbr', label: 'GbR' },
    { value: 'ohg', label: 'OHG' },
    { value: 'kg', label: 'KG' },
    { value: 'partg', label: 'PartG (Partnerschaftsgesellschaft)' },
    { value: 'partg_mbb', label: 'PartG mbB' },

    { value: 'heading_mixed', label: 'Mischformen', disabled: true },
    { value: 'gmbh_co_kg', label: 'GmbH & Co. KG' },
    { value: 'ug_co_kg', label: 'UG & Co. KG' },
    { value: 'ag_co_kg', label: 'AG & Co. KG' },
    { value: 'gmbh_co_ohg', label: 'GmbH & Co. OHG' }
  ];

  const documentTypes = [
    { value: '', label: '— nicht erfasst —' },
    { value: 'Personalausweis', label: 'Personalausweis' },
    { value: 'Reisepass', label: 'Reisepass' }
  ];

  const contractTypes = [
    { value: '', label: '— nicht erfasst —' },
    {
      value: 'handelsmakler_93',
      label: 'Handelsmaklervertrag (§ 93 HGB)'
    },
    {
      value: 'vertriebspartner_84',
      label: 'Vertriebspartnervertrag (§§ 84 ff. HGB)'
    }
  ];

  const copyOfficeAddress = (targetPrefix, checked, checkboxName) => {
    formik.setFieldValue(checkboxName, checked);

    if (!checked) return;

    ['Street', 'HouseNumber', 'Zip', 'City', 'Country'].forEach((field) => {
      formik.setFieldValue(`${targetPrefix}${field}`, formik.values[`office${field}`]);
    });
  };

  return (
    <Section title="Persönliche Daten & Kontakt">
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <FormField
            label="Name / Firma"
            name="name"
            value={formik.values?.name}
            onChange={updateField}
            onBlur={() => formik.setFieldTouched('name', true)}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <FormField
            label="Rechtsform"
            name="legalForm"
            value={formik.values?.legalForm}
            onChange={updateField}
            options={legalForms}
            onboardingTarget="legalForm"
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <FormField
            label="Geburtsdatum"
            name="birthDate"
            value={formik.values?.birthDate}
            onChange={updateField}
            type="date"
            onboardingTarget="birthDate"
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <FormField
            label="Telefon"
            name="phone"
            value={formik.values?.phone}
            onChange={updateField}
            type="tel"
            onboardingTarget="phone"
          />
        </Grid>
      </Grid>
      <AddressSection
        title="Office address (sender on documents)"
        prefix="office"
        form={formik.values}
        onChange={updateField}
        onboardingTarget="officeAddress"
      />

      <AddressSection
        title="Business address (place of business as per business registration)"
        prefix="business"
        form={formik.values}
        onChange={updateField}
        sameAsOffice={formik.values.sameBusinessAddress}
        onSameAsOfficeChange={(checked) =>
          copyOfficeAddress('business', checked, 'sameBusinessAddress')
        }
        onboardingTarget="BusinessAddress"
      />

      <AddressSection
        title="Private address"
        prefix="private"
        form={formik.values}
        onChange={updateField}
        sameAsOffice={formik.values.samePrivateAddress}
        onSameAsOfficeChange={(checked) =>
          copyOfficeAddress('private', checked, 'samePrivateAddress')
        }
        onboardingTarget="PrivateAddress"
      />

      <Grid container spacing={1} sx={{ mt: 0.25 }}>
        <Grid item xs={12} md={6}>
          <FormField
            label="Ausweisart"
            name="documentType"
            value={formik.values?.documentType}
            onChange={updateField}
            options={documentTypes}
            onboardingTarget={'taxIdendocumentTypetificationNo'}
            helperText="Reisepass erzwingt zusätzlich eine Meldebescheinigung"
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <FormField
            label="Vertragstyp"
            name="contractType"
            value={formik.values?.contractType}
            onChange={updateField}
            options={contractTypes}
            onboardingTarget={'contractType'}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <FormField
            label="Angelegt am"
            name="createdAt"
            value={formik.values?.createdAt}
            onChange={updateField}
            type="date"
          />
        </Grid>
      </Grid>
    </Section>
  );
}

function AddressSection({
  title,
  prefix,
  form,
  onChange,
  required = false,
  sameAsOffice = false,
  onSameAsOfficeChange,
  onboardingTarget
}) {
  const addressFields = [
    { name: 'Street', label: 'Street', xs: 12, md: 8 },
    { name: 'HouseNumber', label: 'House number', xs: 12, md: 4 },
    { name: 'Zip', label: 'Postcode', xs: 12, md: 4 },
    { name: 'City', label: 'Location', xs: 12, md: 4 },
    { name: 'Country', label: 'Country', xs: 12, md: 4 }
  ];

  return (
    <Box sx={{ my: 2.5 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1
        }}>
        <Typography variant="body2" fontWeight={600}>
          {title}
        </Typography>

        {prefix !== 'office' && (
          <FormControlLabel
            sx={{ mr: 0 }}
            control={
              <Checkbox
                size="small"
                checked={sameAsOffice}
                onChange={(event) => onSameAsOfficeChange(event.target.checked)}
              />
            }
            label="like office address"
          />
        )}
      </Box>

      {/* Show fields for office always; other addresses only when unchecked */}
      {(prefix === 'office' || !sameAsOffice) && (
        <Grid container spacing={1.5}>
          {addressFields.map((field) => {
            const name = `${prefix}${field.name}`;

            return (
              <Grid item xs={field.xs} md={field.md} key={name}>
                <TextField
                  fullWidth
                  size="small"
                  name={name}
                  label={field.label}
                  required={required}
                  value={form?.[name] ?? ''}
                  onChange={(event) => onChange(name, event.target.value)}
                  data-onboarding-target={onboardingTarget}
                  sx={
                    onboardingTarget && prefix === 'office'
                      ? {
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: '#FFFCF2',
                            borderRadius: '4px',

                            '& fieldset': {
                              borderColor: '#EAAA00',
                              borderWidth: '1.5px'
                            },

                            '&:hover fieldset': {
                              borderColor: '#D99A00'
                            },

                            '&.Mui-focused fieldset': {
                              borderColor: '#EAAA00',
                              borderWidth: '2px'
                            }
                          },

                          '& .MuiInputLabel-root': {
                            color: '#A96B00'
                          },

                          '& .MuiInputLabel-root.Mui-focused': {
                            color: '#A96B00'
                          },

                          '& .MuiInputBase-input': {
                            color: '#222222'
                          },

                          '& .MuiSelect-icon': {
                            color: '#888888'
                          }
                        }
                      : {}
                  }
                />
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
}

export default PersonalDataSection;
