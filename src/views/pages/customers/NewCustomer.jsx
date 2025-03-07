import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import {
  Card,
  CardContent,
  CardHeader,
  FormControl,
  Grid,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Button,
  ButtonGroup
} from '@mui/material';
import React from 'react';
import { countries, euCountry, serverDateFormat } from '@/utils/hepler';
import GerneralCustomer from './GerneralCustomer';
import BusinesCustomer from './BusinesCustomer';

function NewCustomer() {
  const [alignment, setAlignment] = React.useState('Private');

  const handleChange = (event, newAlignment) => {
    setAlignment(newAlignment);
  };
  return (
    <Card>
      <CardHeader title="Neuer Kunde" />
      <CardContent>
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <ButtonGroup variant="contained" fullWidth aria-label="Basic button group">
              <Button
                variant={alignment === 'Private' ? 'contained' : 'outlined'}
                onClick={() => setAlignment('Private')}>
                {' '}
                Privatkunde
              </Button>
              <Button
                variant={alignment !== 'Private' ? 'contained' : 'outlined'}
                onClick={() => setAlignment('Guest')}>
                Geschäftskunde
              </Button>
            </ButtonGroup>
          </Grid>

          {alignment === 'Private' ? (
            <Grid item xs={12}>
              <GerneralCustomer />
            </Grid>
          ) : (
            <Grid item xs={12}>
              <BusinesCustomer/>
            </Grid>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
}

export default NewCustomer;
