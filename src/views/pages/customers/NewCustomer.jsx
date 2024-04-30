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
  Button
} from '@mui/material';
import React from 'react';
import { countries, euCountry, serverDateFormat } from '@/utils/hepler';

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
          <Grid item xs={12} >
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
              <Grid item xs={12} sm={6}>
                <Typography as="label">Anrede:</Typography>

                <Grid container spacing={4}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <CsSelect>
                        <MenuItem value="herr">
                          <Translations text="COMMON.HERR" />
                        </MenuItem>
                        <MenuItem value="frau">
                          <Translations text="COMMON.FRAU" />
                        </MenuItem>
                        <MenuItem value="divers">
                          <Translations text="COMMON.DIVERS" />
                        </MenuItem>
                      </CsSelect>
                    </FormControl>{' '}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <CsTextField fullWidth placeholder="title" />
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="COMMON.FIRST_NAME" />:
                </Typography>
                <FormControl fullWidth>
                  <CsTextField name="firstName" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="COMMON.LAST_NAME" />:
                </Typography>
                <FormControl fullWidth>
                  <CsTextField name="lastName" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="COMMON.ADDRESS.STREET" />:
                </Typography>
                <FormControl fullWidth>
                  <CsTextField name="street" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={4}>
                    <Typography as="label">
                      <Translations text="COMMON.ADDRESS.ZIP" />
                    </Typography>
                    <FormControl fullWidth>
                      <CsTextField name="zip" placeholder="PLZ" />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    <Typography as="label">
                      <Translations text="COMMON.ADDRESS.CITY" />:
                    </Typography>
                    <FormControl fullWidth>
                      <CsTextField name="city" placeholder="Ort" />
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="COMMON.ADDRESS.NATIONALITY" />:
                </Typography>
                <FormControl fullWidth>
                  <CsSelect className="border_0 c_input" name="personData.nationality">
                    {countries.map((country) => {
                      return (
                        <MenuItem value={country.code} key={country.code}>
                          {country.label}
                        </MenuItem>
                      );
                    })}
                  </CsSelect>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="HOUSEHOLD.DOB" />:
                </Typography>
                <FormControl fullWidth>
                  <CsTextField type="date" name="dob" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">Vermittier</Typography>:
                <FormControl fullWidth>
                  <CsTextField type="text" name="dob" />
                </FormControl>
              </Grid>
              <Grid item xs={12} textAlign="right">
                <Button variant="contained">
                  <Translations text="COMMON.SAVE" />
                </Button>
              </Grid>
            </>
          ) : (
            <>
              <Grid item xs={12} sm={6}>
                <Typography as="label">Rechtsform:</Typography>
                <FormControl fullWidth>
                  <CsSelect></CsSelect>
                </FormControl>{' '}
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">Firma:</Typography>
                <FormControl fullWidth>
                  <CsTextField name="Firma" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">Ansprechpartner:</Typography>
                <FormControl fullWidth>
                  <CsTextField name="lastName" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="COMMON.ADDRESS.STREET" />:
                </Typography>
                <FormControl fullWidth>
                  <CsTextField name="street" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label" sx={{ display: 'inline' }}>
                  <Translations text="COMMON.ADDRESS.ZIP" sx={{ display: 'inline' }} />
                </Typography>
                <Typography sx={{ display: 'inline' }} mx={2}>
                  /
                </Typography>
                <Typography as="label" sx={{ display: 'inline' }}>
                  <Translations text="COMMON.ADDRESS.CITY" />:
                </Typography>
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                      <CsTextField name="zip" placeholder="PLZ" />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    <FormControl fullWidth>
                      <CsTextField name="city" placeholder="Ort" />
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="COMMON.ADDRESS.NATIONALITY" />:
                </Typography>
                <FormControl fullWidth>
                  <CsSelect className="border_0 c_input" name="personData.nationality">
                    {countries.map((country) => {
                      return (
                        <MenuItem value={country.code} key={country.code}>
                          {country.label}
                        </MenuItem>
                      );
                    })}
                  </CsSelect>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">
                  <Translations text="HOUSEHOLD.DOB" />:
                </Typography>
                <FormControl fullWidth>
                  <CsTextField type="date" name="dob" />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography as="label">Vermittier:</Typography>

                <FormControl fullWidth>
                  <CsTextField type="text" name="dob" />
                </FormControl>
              </Grid>
              <Grid item xs={12} textAlign="right">
                <Button variant="contained">
                  <Translations text="COMMON.SAVE" />
                </Button>
              </Grid>
            </>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
}

export default NewCustomer;
