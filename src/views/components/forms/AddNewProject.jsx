import { Button, FormControl, InputAdornment, MenuItem, Stack, Typography } from '@mui/material'
import React from 'react'
import { countries } from '@/utils/hepler';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';

function AddNewProject() {
  return (
    <form>
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">Art der Immobilie</Typography>
            <CsSelect name="type" displayEmpty>
            <MenuItem value="DOPPELHAUSHAELFTE">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.SEMI_DETACHED_HOUSE" />
              </MenuItem>
              <MenuItem value="EIGENTUMSWOHNUNG">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.CONDOMINIUM" />
              </MenuItem>
              <MenuItem value="EINFAMILIENHAUS">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.DETACHED_HOUSE" />
              </MenuItem>
              <MenuItem value="IMMOBILIE_OHNE_TYP">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.PROPERTY_WITHOUT_TYPE" />
              </MenuItem>
              <MenuItem value="MEHRFAMILIENHAUS">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.APARTMENT_BUILDING" />
              </MenuItem>
              <MenuItem value="REIHENHAUS">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TOWN_HOUSE" />
              </MenuItem>
              <MenuItem value="ZWEIFAMILIENHAUS">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TWO_FAMILY_HOUSE" />
              </MenuItem>
              <MenuItem value="BAUGRUNDSTUECK">
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.BUILDING_GROUND" />
              </MenuItem>

            </CsSelect>
        </FormControl>
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">Adresszusatz</Typography>
            <CsTextField name="address"/>
        </FormControl>
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">Straße</Typography>
            <CsTextField name="street"/>
        </FormControl>
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">Ort</Typography>
            <CsTextField name="city"/>
        </FormControl>
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">PLZ</Typography>
            <CsTextField name="zipCode"/>
        </FormControl>
      
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">Land</Typography>
            <CsSelect displayEmpty name="country">
            {countries.map((country) => {
                      return (
                        <MenuItem value={country.code} key={country.code}>
                          {country.label}
                        </MenuItem>
                      );
                    })}
            </CsSelect>
        </FormControl>
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">Grundstücksgröße</Typography>
            <CsTextField name="propertySize" InputProps={{
            endAdornment: <InputAdornment position="start">m<sup>2</sup></InputAdornment>,
          }}/>
        </FormControl>
        <Stack direction="row" justifyContent="end" gap={4} alignItems="center" mt={6}>
            <Button variant="contained">Speichern</Button>
        </Stack>
    </form>
  )
}

export default AddNewProject