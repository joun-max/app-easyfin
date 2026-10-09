import React from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import { FieldArray } from 'formik';

import FormTextField from '../components/FormTextField';
import FormSelect from '../components/FormSelect';
import FormDateField from '../components/FormDateField';
import Translations from '@/layouts/components/Translations';

const RepresentativesSection = () => {
  const positionOptions = [
    {
      value: 'AGENTURMITARBEITER',
      label: <Translations text="PARTNER.AGENT_EMPLOYEE" />
    },
    {
      value: 'GESCHAEFTSFUEHRER',
      label: <Translations text="PARTNER.MANAGING_DIRECTOR" />
    },
    {
      value: 'VERTRETUNGSBERECHTIGTER',
      label: <Translations text="PARTNER.AUTHORIZED_REPRESENTATIVE" />
    }
  ];

  return (
    <Box sx={{ mt: 3 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3
        }}>
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 700
          }}>
          <Translations text="PARTNER.MANAGING_DIRECTOR" />
        </Typography>
      </Box>

      <FieldArray name="representatives">
        {({ push, remove, form }) => (
          <>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                mb: 2
              }}>
              <Button
                variant="text"
                startIcon={<AddIcon />}
                onClick={() =>
                  push({
                    name: '',
                    position: '',
                    birthDate: '',
                    email: '',
                    mobile: ''
                  })
                }
                sx={{
                  textTransform: 'none'
                }}>
                <Translations text="PARTNER.ADD_PERSON" />
              </Button>
            </Box>
            {form.values.representatives.map((person, index) => (
              <Box
                key={index}
                sx={{
                  borderBottom: '1px dashed #ddd',
                  pb: 3,
                  mb: 3
                }}>
                {/* First row */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      md: '1fr 1fr 1fr auto'
                    },
                    gap: 3,
                    alignItems: 'start'
                  }}>
                  <FormTextField
                    name={`representatives.${index}.name`}
                    label={<Translations text="PARTNER.NAME" />}
                    placeholder="Name"
                  />

                  <FormSelect
                    name={`representatives.${index}.position`}
                    label={<Translations text="PARTNER.POSITION" />}
                    options={positionOptions}
                  />

                  <FormDateField
                    name={`representatives.${index}.birthDate`}
                    label={<Translations text="PARTNER.BIRTH_DATE" />}
                  />

                  {index > 0 && (
                    <IconButton onClick={() => remove(index)} sx={{ mt: 0.5 }}>
                      <DeleteOutlineIcon />
                    </IconButton>
                  )}
                </Box>

                {/* Second row */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      md: '1fr 1fr'
                    },
                    gap: 3,
                    mt: 3
                  }}>
                  <FormTextField
                    name={`representatives.${index}.email`}
                    placeholder="E-Mail"
                    label={<Translations text="PARTNER.EMAIL_INVITATION" />}
                    helperText={<Translations text="PARTNER.EMAIL_HELP" />}
                  />

                  <FormTextField
                    name={`representatives.${index}.mobile`}
                    placeholder="Mobilnummer"
                    label={<Translations text="PARTNER.MOBILE_SMS" />}
                  />
                </Box>
              </Box>
            ))}
          </>
        )}
      </FieldArray>
    </Box>
  );
};

export default RepresentativesSection;
