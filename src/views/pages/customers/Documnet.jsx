import { Card, Stack, Typography, Box, Button } from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import DocumentShow from '@/views/components/Cards/DocumentShow';

function Documnet() {
  return (
    <Card sx={{ marginTop: '2.5rem' }}>
      <Box sx={{ backgroundColor: '#eee', padding: '10px' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography as="h5" variant="h5">
            Kontakthistorie
          </Typography>
          <Button variant="contained">
            <Icon icon="mdi:tag" style={{ marginRight: '10px' }} /> Neues Tag hinzufügen{' '}
          </Button>
        </Stack>
      </Box>
      <Stack direction={'row'} mt={6} p={4} gap={6}>
        <Button variant="outlined">
          <Icon icon="ic:round-plus" width={25} style={{ marginRight: '10px' }} /> Historieneintrag
          hinterlegen
        </Button>
        <Button variant="outlined">
          <Icon icon="bytesize:upload" width={25} style={{ marginRight: '10px' }} />{' '}
          Historieneintrag hinterlegen
        </Button>
      </Stack>
      <Box mt={4} p={4}>
        <Typography variant="h5" mb={4}>
          Dokumente
        </Typography>
        <Box as="ul" m={0} p={0}>
          <Box
            as="li"
            sx={{
              display: 'flex',
              marginBottom: '5px',
              flexDirection: 'row',
              gap: '10px',
              alignItems: 'center'
            }}>
            <Icon width={25} icon="lets-icons:close-round-fill" />
            <Typography>Ausweiskopie nach GwG</Typography>
          </Box>
          <Box
            as="li"
            sx={{
              display: 'flex',
              marginBottom: '5px',
              flexDirection: 'row',
              gap: '10px',
              alignItems: 'center'
            }}>
            <Icon width={25} icon="lets-icons:close-round-fill" />
            <Typography>Fuehrerscheinkopie</Typography>
          </Box>
          <Box
            as="li"
            sx={{
              display: 'flex',
              marginBottom: '5px',
              flexDirection: 'row',
              gap: '10px',
              alignItems: 'center'
            }}>
            <Icon width={25} icon="lets-icons:check-fill" />
            <Typography>Maklervertrag (vom 11.11.2022)</Typography>
          </Box>
          <Box
            as="li"
            sx={{
              display: 'flex',
              marginBottom: '5px',
              flexDirection: 'row',
              gap: '10px',
              alignItems: 'center'
            }}>
            <Icon width={25} icon="lets-icons:check-fill" />
            <Typography>Maklervollmacht (vom 11.11.2022)</Typography>
          </Box>
        </Box>
      </Box>
      <Box mt={6}>
        <Box p={4}>
          <Typography as="h5" variant="h5" mb={6}>
            Gespeicherte Einträge
          </Typography>
          <DocumentShow title="Beitragsrückstand -Zahlungserinnerung" subTitile=" RS - 3317217200 - KS-Mitgliedschaft, Spezial Strafrechtsschutz " date="22.04.2024, 22:00 Uh" />


          <DocumentShow title="Beitragsrechnung" subTitile="RS - 3317217200 - KS-Mitgliedschaft, Spezial Strafrechtsschutz " date="19.04.2024, 22:00 Uhr" />


          <DocumentShow title="Vertragsänderung" subTitile="PKV - 186790441A00016 - Krankenversicherung " date="29.03.2024, 02:33 Uhr" />


          <DocumentShow title="Auskunft - Vertrag/Deckung" subTitile=" RS - 3317217200 - KS-Mitgliedschaft, Spezial Strafrechtsschutz" date=" 26.03.2024, 16:14 Uhr" />


          <DocumentShow title="Schaden - Schadenschließung" subTitile="RS - 3317217200 - KS-Mitgliedschaft, Spezial Strafrechtsschutz" date="23.03.2024, 09:16 Uhr" />


      
    
        </Box>
      </Box>
    </Card>
  );
}

export default Documnet;
