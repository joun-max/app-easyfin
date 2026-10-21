import React from 'react';
import { Grid, Stack, Typography } from '@mui/material';
import { InfoOutlined } from '@mui/icons-material';
import { FormField, Section } from './PersonalDataSection';

function TaxBankSection({ formik }) {
  const updateField = (name, value) => {
    formik.setFieldValue(name, value);
  };

  const values = formik.values;

  return (
    <Section title="Steuer & Bank">
      <Typography fontSize={14} color="text.secondary" sx={{ mb: 1 }}>
        Grundlage der Provisionsabrechnung: ohne Steuerangaben und Bankverbindung kann eine Periode
        nicht ausgezahlt werden.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <FormField
            label="Steuer-Identifikationsnummer"
            name="taxId"
            value={values?.taxId}
            onChange={updateField}
            onBlur={() => formik.setFieldTouched('taxId', true)}
            onboardingTarget="taxIdentificationNo"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <FormField
            label="Steuernummer"
            name="taxNumber"
            value={values?.taxNumber}
            onChange={updateField}
            helperText="optional"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <FormField
            label="USt-IdNr."
            name="vatId"
            value={values?.vatId}
            onChange={updateField}
            helperText="optional"
          />
        </Grid>

        <Grid item xs={12} md={7}>
          <FormField
            label="IBAN"
            name="iban"
            value={values?.iban}
            onChange={updateField}
            onBlur={() => formik.setFieldTouched('iban', true)}
            onboardingTarget="iban"
          />
        </Grid>

        <Grid item xs={12} md={5}>
          <FormField
            label="Kontoinhaber"
            name="accountHolder"
            value={values?.accountHolder}
            onChange={updateField}
          />
        </Grid>
      </Grid>

      <Stack direction="row" spacing={0.5} alignItems="flex-start" sx={{ mt: 1.25 }}>
        <InfoOutlined
          sx={{
            fontSize: 13,
            color: '#9ca3af',
            mt: 0.2
          }}
        />

        <Typography fontSize={10} color="text.disabled" sx={{ lineHeight: 1.5 }}>
          Die IBAN wird nur auf ihre Form geprüft (Länderkürzel, Prüfziffernstellen, Länge). Eine
          Prüfsummenrechnung findet nicht statt – ein Zahlendreher fällt hier nicht auf.
        </Typography>
      </Stack>
    </Section>
  );
}

export default TaxBankSection;
