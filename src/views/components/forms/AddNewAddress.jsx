import { Button, FormControl, MenuItem, Stack, Typography } from '@mui/material'
import React from 'react'
import { countries } from '@/utils/hepler';
import { CsSelect, CsTextField } from '@/@core/components/styledComponents';

function AddNewAddress() {
  return (
    <form>
        <FormControl fullWidth sx={{marginBottom:"1rem"}}>
            <Typography as="label">Art</Typography>
            <CsSelect name="type" displayEmpty>
                <MenuItem value="Ferienhaus">Ferienhaus</MenuItem>
                <MenuItem value="Zweitwohnsitz">Zweitwohnsitz</MenuItem>
                <MenuItem value="Arbeitgeber">Arbeitgeber</MenuItem>
                <MenuItem value="Arbeitgeber">Arbeitgeber</MenuItem>
                <MenuItem value="Firma">Firma</MenuItem>
                <MenuItem value=""PraxisKanzlei>PraxisKanzlei</MenuItem>
                <MenuItem value="Kanzlei">Kanzlei</MenuItem>
                <MenuItem value="Büro">Büro</MenuItem>
                <MenuItem value="Lager">Lager</MenuItem>
                <MenuItem value="Niederlassung">Niederlassung</MenuItem>
                <MenuItem value="Garage">Garage</MenuItem>
                <MenuItem value="Filiale">Filiale</MenuItem>
                <MenuItem value="Sonstiges">Sonstiges</MenuItem>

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
        <Stack direction="row" justifyContent="end" gap={4} alignItems="center" mt={6}>
            <Button variant="contained">Speichern</Button>
        </Stack>
    </form>
  )
}

export default AddNewAddress