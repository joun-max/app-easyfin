import React from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ProfileForm from '@/views/components/forms/profile/ProfileForm';
import { Typography, Box, TextField, FormControl, Button } from '@mui/material';
import Translations from '@/layouts/components/Translations';

function Qualification({ profileData }) {
  return (
    <>
      <AccordianComp id="panel2" header="Qualifikation">
        <Box mb={4}>
          <Typography as="p" variant="h6" fontWeight={600}>
            §34d Versicherungsvermittlung
          </Typography>
          <Typography>
            Bitte bestätige deine Gewerbeerlaubnis nach §34d Gewerbeordnung mit deiner
            Registrierungsnummer
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            Registrierungsnummer
          </Typography>
          <FormControl>
            <TextField size="small" />
          </FormControl>
        </Box>
        <Box mb={4}>
          <Typography as="p" variant="h6" fontWeight={600}>
            §34i Immobiliendarlehensvermittlung
          </Typography>
          <Typography>
            Bitte bestätige deine Gewerbeerlaubnis nach §34i Gewerbeordnung mit deiner
            Registrierungsnummer
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            Registrierungsnummer
          </Typography>
          <FormControl>
            <TextField size="small" />
          </FormControl>
        </Box>
        <Box mb={4}>
          <Typography as="p" variant="h6" fontWeight={600}>
            §34c Immobiliendarlehensvermittlung
          </Typography>
          <Typography>
            Bitte bestätige deine Gewerbeerlaubnis nach §34c Gewerbeordnung mit deiner
            Registrierungsnummer
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            Registrierungsnummer
          </Typography>
          <FormControl>
            <TextField size="small" />
          </FormControl>
          <Typography mt={3}> Aufsichtsbehörde</Typography>
          <FormControl fullWidth>
            <TextField size="small" />
          </FormControl>
        </Box>
        <Box mb={4}>
          <Typography as="p" variant="h6" fontWeight={600}>
            §34f Immobiliendarlehensvermittlung
          </Typography>
          <Typography>
            Bitte bestätige deine Gewerbeerlaubnis nach §34f Gewerbeordnung mit deiner
            Registrierungsnummer
          </Typography>
          <Typography as="label" mt={3} display="block" mb={1}>
            Registrierungsnummer
          </Typography>
          <FormControl>
            <TextField size="small" />
          </FormControl>
        </Box>
        <Box textAlign="right">
          <Button variant="contained">
            <Translations text="COMMON.SUBMIT" />
          </Button>
        </Box>
      </AccordianComp>
    </>
  );
}

export default Qualification;
