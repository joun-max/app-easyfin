import React, { useState } from 'react';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import { Icon } from '@iconify/react';
import Dcard from '@/views/components/Cards/Dcard';
import {
  Stack,
  Typography,
  Box,
  Grid,
  Chip,
  Button,
  LinearProgress,
  ToggleButton,
  ToggleButtonGroup,
  FormControl,
  MenuItem,
  ButtonGroup
} from '@mui/material';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import { countries, euCountry, serverDateFormat } from '@/utils/hepler';
import Translations from '@/layouts/components/Translations';

function Kontaktdaten(props) {
  const [showAdd, setShowAdd] = useState(false);
  const [alignment, setAlignment] = React.useState('Private');
  const [pGroup, setPGroup] = useState('email');
  const [gGroup, setGGroup] = useState('email');

  const handleChange = (event, newAlignment) => {
    setAlignment(newAlignment);
  };
  return (
    <CustomerLayout id={props.id}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
        <Box>
          <Typography as="h5" variant="h5">
            Kontaktdaten
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={() => setShowAdd((prevState) => !prevState)}>
            <Icon icon="ic:round-plus" width={25} /> Kontaktdaten hinzufügen
          </Button>
        </Box>
      </Stack>
      {showAdd && (
        <Box>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <ToggleButtonGroup
                fullWidth
                size="small"
                color="primary"
                value={alignment}
                exclusive
                onChange={handleChange}
                aria-label="Platform">
                <ToggleButton fullWidth value="Private" sx={{ textTransform: 'initial' }}>
                  Privatkunde
                </ToggleButton>
                <ToggleButton fullWidth value="guest" sx={{ textTransform: 'initial' }}>
                  Geschäftskunde
                </ToggleButton>
              </ToggleButtonGroup>
            </Grid>

            {alignment === 'Private' ? (
              <>
                <Grid item xs={12}>
                  <ButtonGroup aria-label="Basic button group" fullWidth>
                    <Button variant={pGroup === 'email' ? 'contained' : 'outlined'}>E-Mail</Button>
                    <Button variant={pGroup === 'mobil' ? 'contained' : 'outlined'}>Mobil</Button>
                    <Button variant={pGroup === 'telefon' ? 'contained' : 'outlined'}>
                      Telefon
                    </Button>
                    <Button variant={pGroup === 'fax' ? 'contained' : 'outlined'}>Fax</Button>
                    <Button variant={pGroup === 'website' ? 'contained' : 'outlined'}>
                      Website
                    </Button>
                  </ButtonGroup>
                </Grid>
                <Grid item xs={12}>
                    <Typography>E-mail</Typography>
                  <FormControl fullWidth>
                    <CsTextField />
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                    <Typography>Kommentar (optional)</Typography>
                  <FormControl fullWidth>
                    <CsTextField />
                  </FormControl>
                </Grid>
                <Grid item xs={12} textAlign="right">
                    <Button variant='contained'>Speichern</Button>
                </Grid>
              </>
            ) : (
              <>
                <Grid item xs={12}>
                  <ButtonGroup aria-label="Basic button group" fullWidth>
                    <Button variant={pGroup === 'email' ? 'contained' : 'outlined'}>E-Mail</Button>
                    <Button variant={pGroup === 'mobil' ? 'contained' : 'outlined'}>Mobil</Button>
                    <Button variant={pGroup === 'telefon' ? 'contained' : 'outlined'}>
                      Telefon
                    </Button>
                    <Button variant={pGroup === 'fax' ? 'contained' : 'outlined'}>Fax</Button>
                    <Button variant={pGroup === 'website' ? 'contained' : 'outlined'}>
                      Website
                    </Button>
                  </ButtonGroup>
                </Grid>
              </>
            )}
          </Grid>
        </Box>
      )}

      <Box sx={{ borderTop: '1px solid #ccc' }} mt={6}>
        <Grid container spacing={4} alignItems="center" p={4}>
          <Grid item xs={12} sm={6}>
            <Stack direction="row" alignItems="center" gap={3}>
              <Icon icon="tabler:phone" width={25} />
              <Typography variant="h6">+49 - 6108 - 995 87 53 </Typography>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={1}>
            <Icon icon="material-symbols-light:star" width={35} />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Chip label="Privat" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Stack direction="row" justifyContent="end">
              <Dcard text="Anrufen"></Dcard>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ borderTop: '1px solid #ccc' }}>
        <Grid container spacing={4} alignItems="center" p={4}>
          <Grid item xs={12} sm={6}>
            <Stack direction="row" alignItems="center" gap={3}>
              <Icon icon="tabler:phone" width={25} />
              <Typography variant="h6">+49 - 6108 - 995 87 53 </Typography>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={1}>
            <Icon icon="material-symbols-light:star" width={35} />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Chip label="Privat" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Stack direction="row" justifyContent="end">
              <Dcard text="Anrufen"></Dcard>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ borderTop: '1px solid #ccc' }}>
        <Grid container spacing={4} alignItems="center" p={4}>
          <Grid item xs={12} sm={6}>
            <Stack direction="row" alignItems="center" gap={3}>
              <Icon icon="tabler:phone" width={25} />
              <Typography variant="h6">+49 - 6108 - 995 87 53 </Typography>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={1}>
            <Icon icon="material-symbols-light:star" width={35} />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Chip label="Privat" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Stack direction="row" justifyContent="end">
              <Dcard text="Anrufen"></Dcard>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ borderTop: '1px solid #ccc' }}>
        <Grid container spacing={4} alignItems="center" p={4}>
          <Grid item xs={12} sm={6}>
            <Stack direction="row" alignItems="center" gap={3}>
              <Icon icon="tabler:phone" width={25} />
              <Typography variant="h6">+49 - 6108 - 995 87 53 </Typography>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={1}>
            <Icon icon="material-symbols-light:star" width={35} />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Chip label="Privat" />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Stack direction="row" justifyContent="end">
              <Dcard text="Anrufen"></Dcard>
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </CustomerLayout>
  );
}

export default Kontaktdaten;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
