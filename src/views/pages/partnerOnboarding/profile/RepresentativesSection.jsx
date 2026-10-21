import React from 'react';
import { Box, Button, Divider, Grid, IconButton, Stack } from '@mui/material';
import { Add, DeleteOutline } from '@mui/icons-material';
import { FormField, Section } from './PersonalDataSection';

const positions = [
  { value: 'Geschäftsführer', label: 'Geschäftsführer' },
  { value: 'Prokurist', label: 'Prokurist' },
  { value: 'Inhaber', label: 'Inhaber' },
  {
    value: 'Vertretungsberechtigter',
    label: 'Vertretungsberechtigter'
  }
];

const createRepresentative = () => ({
  id: crypto.randomUUID(),
  name: '',
  position: '',
  birthDate: '',
  email: '',
  mobile: ''
});

function RepresentativesSection({ representatives = [], onChange }) {
  const updateRepresentative = (index, field, value) => {
    const updated = representatives.map((person, i) =>
      i === index ? { ...person, [field]: value } : person
    );

    onChange(updated);
  };

  const addRepresentative = () => {
    onChange([...representatives, createRepresentative()]);
  };

  const removeRepresentative = (id) => {
    onChange(representatives.filter((person) => person.id !== id));
  };

  return (
    <Section title="Geschäftsführer / Vertretungsberechtigte">
      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 1 }}>
        <Button
          size="small"
          startIcon={<Add />}
          onClick={addRepresentative}
          sx={{ textTransform: 'none', fontSize: 12 }}>
          Person hinzufügen
        </Button>
      </Stack>

      {representatives.map((person, index) => (
        <Box key={person.id}>
          {index > 0 && <Divider sx={{ my: 2, borderStyle: 'dotted' }} />}

          <RepresentativeForm
            person={person}
            index={index}
            onChange={(field, value) => updateRepresentative(index, field, value)}
            onDelete={() => removeRepresentative(person.id)}
          />
        </Box>
      ))}
    </Section>
  );
}

function RepresentativeForm({ person, index, onChange, onDelete }) {
  const field = (name) => `representatives[${index}].${name}`;

  return (
    <Box>
      <Grid container spacing={3} alignItems="center">
        <Grid item xs={12} md={4}>
          <FormField
            label="Name"
            name={field('name')}
            value={person.name}
            onChange={(_, value) => onChange('name', value)}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <FormField
            label="Position / Funktion"
            name={field('position')}
            value={person.position}
            onChange={(_, value) => onChange('position', value)}
            options={positions}
          />
        </Grid>

        <Grid item xs={10} md={3}>
          <FormField
            label="Geburtsdatum"
            name={field('birthDate')}
            value={person.birthDate}
            onChange={(_, value) => onChange('birthDate', value)}
            type="date"
          />
        </Grid>

        <Grid item xs={2} md={1}>
          <IconButton size="small" color="default" aria-label="Person löschen" onClick={onDelete}>
            <DeleteOutline fontSize="small" />
          </IconButton>
        </Grid>

        <Grid item xs={12} md={5}>
          <FormField
            label="E-Mail (Konto-Einladung)"
            name={field('email')}
            value={person.email}
            onChange={(_, value) => onChange('email', value)}
            type="email"
            helperText="Ohne E-Mail keine Einladung"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <FormField
            label="Mobilnummer (SMS-Link)"
            name={field('mobile')}
            value={person.mobile}
            onChange={(_, value) => onChange('mobile', value)}
            type="tel"
          />
        </Grid>
      </Grid>
    </Box>
  );
}

export default RepresentativesSection;
