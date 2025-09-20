import { CsSelectSM } from '@/@core/components/styledComponents';
import { Box, Typography, FormControl, MenuItem, Stack } from '@mui/material';
import React, { useState } from 'react';
import { useFormik } from 'formik';

function EneryEfficiency() {
  const initialState = {
    idType: '',
    primaerEnergyCarriers: ''
  };

  const formik = useFormik({
    initialValues: initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      
    }
  });

  return (
    <form>
      <Box mt={2}>
        <Typography as="h4" variant="body2" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>Energy certificate</span>
        </Typography>
      </Box>
      <Box className="bg_main applicant_form" mt={2} p={3}>
        <Stack direction="row" gap={4}>
          <Box>
            <Typography as="label" variant="label1" mb={1}>
              Type of energy certificate
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                name="idType"
                value={formik.values.idType}
                onChange={formik.handleChange}>
                <MenuItem value="Not specified">Not specified</MenuItem>
                <MenuItem value="ENDENERGIEBEDARF">Final energy requirement</MenuItem>
                <MenuItem value="ENDENERGIEVERBRAUCH">Final energy consumption</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Box>

          <Box>
            <Typography as="label" variant="label1" mb={1}>
              Main energy source
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM
                className="w_100 border_0 c_input"
                name="primaerEnergyCarriers"
                value={formik.values.primaerEnergyCarriers}
                onChange={formik.handleChange}>
                <MenuItem value="">Not specified</MenuItem>
                <MenuItem value="OEL_GAS">oil or gas</MenuItem>
                <MenuItem value="PHOTOVOLTAIK_WINDKRAFT">Photovoltaics or wind power</MenuItem>
                <MenuItem value="WAERME_KAELTE">Thermal coal</MenuItem>
                <MenuItem value="STEINKOHLE">Hard coal</MenuItem>
                <MenuItem value="BRAUNKOHLE">Brown coal</MenuItem>
                <MenuItem value="NETZSTROM">Mains power</MenuItem>
                <MenuItem value="VERDRAENGUNGSSTROM">Displacement electricity (CHP)</MenuItem>
                <MenuItem value="HOLZ">Wood</MenuItem>
                <MenuItem value="ABFAELLE">Municipal waste</MenuItem>
                <MenuItem value="SONSTIGES">Miscellaneous</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Box>
        </Stack>
      </Box>
    </form>
  );
}

export default EneryEfficiency;
