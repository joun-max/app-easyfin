import { CsTextFieldSM } from '@/@core/components/styledComponents';
import {
  Grid,
  Box,
  Typography,
  InputAdornment,
  Divider,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';

function Nutzung({ destroy }) {
  const [isCommercial, setIsCommercial] = useState('no');

  const handleIsCommercial = (e) => {
    setIsCommercial(e.target.value);
  };

  const initialState = {
    reside: {
      totalArea: '',
      typeOfUse: {
        '@type': ''
      }
    },
    businessCapture: {
      '@type': ''
    }
  };

  const formik = useFormik({
    initialValues: initialState,
    //   validationSchema: Schema,
    onSubmit: (values) => {
      console.log('values', values);
    }
  });
  useEffect(() => {
    if (destroy) formik.resetForm();
  }, [destroy]);

  return (
    <>
      <Grid item xs={12} sm={3}>
        <Typography as="label" variant="label1" mb={1}>
          Total living space
        </Typography>
        <Box position="relative">
          <CsTextFieldSM
            fullWidth
            type="text"
            className="w_100 c_input border_0"
            name="reside.totalArea"
            value={formik.values.reside?.totalArea}
            onChange={formik.handleChange}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  m<sup>2</sup>
                </InputAdornment>
              )
            }}
          />
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Typography as="label" variant="label1" mt={1}>
          How is the living space used?
        </Typography>
        <FormControl fullWidth>
          <RadioGroup
            row
            name="reside.typeOfUse['@type']"
            value={formik.values.reside?.typeOfUse?.['@type']}
            onChange={formik.handleChange}
            aria-labelledby="demo-row-radio-buttons-group-label">
            <FormControlLabel value="TypeOfUseSelf" control={<Radio />} label="self used" />
            <FormControlLabel value="TypeOfUseRented" control={<Radio />} label="Rented" />
            <FormControlLabel value="TypeOfUsePartlyRented" control={<Radio />} label="Both" />
          </RadioGroup>
        </FormControl>
      </Grid>
      {['TypeOfUseRented', 'TypeOfUsePartlyRented'].includes(
        formik.values.reside?.typeOfUse?.['@type']
      ) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Rental income
          </Typography>
          <Box position="relative">
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="reside.typeOfUse.rentalIncomeNetColdMonthly"
              value={formik.values.reside?.typeOfUse?.rentalIncomeNetColdMonthly}
              onChange={formik.handleChange}
              InputProps={{
                endAdornment: <InputAdornment position="end">€</InputAdornment>
              }}
            />
          </Box>
        </Grid>
      )}
      <Grid item xs={12} sm={6}>
        {['TypeOfUsePartlyRented'].includes(formik.values.reside?.typeOfUse?.['@type']) && (
          <>
            <Typography as="label" variant="label1" mb={1}>
              Rented living space
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="reside.typeOfUse.rentedSpace"
                value={formik.values.reside?.typeOfUse?.rentedSpace}
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      m<sup>2</sup>
                    </InputAdornment>
                  )
                }}
              />
            </Box>
          </>
        )}
      </Grid>
      <Grid item xs={12}>
        <Divider sx={{ borderColor: '#222', borderWidth: '2px' }} />
      </Grid>
      <Grid item xs={12}>
        <Typography as="label" variant="label1" mt={1}>
          Commercial space available
        </Typography>
        <FormControl fullWidth>
          <RadioGroup
            row
            onChange={(e) => handleIsCommercial(e)}
            value={isCommercial}
            aria-labelledby="demo-row-radio-buttons-group-label">
            <FormControlLabel value={'yes'} control={<Radio />} label="Yes" />
            <FormControlLabel value={'no'} control={<Radio />} label="No" />
          </RadioGroup>
        </FormControl>
      </Grid>
      {isCommercial === 'yes' && (
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1" mb={1}>
            Enter commercial area
          </Typography>
          <Box position="relative">
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="commmercialArea"
              value={formik.values.commmercialArea}
              onChange={formik.handleChange}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    m<sup>2</sup>
                  </InputAdornment>
                )
              }}
            />
          </Box>
        </Grid>
      )}
      {isCommercial === 'yes' && (
        <Grid item xs={12}>
          <Typography as="label" variant="label1" mt={1}>
            How is the Commercial area used?
          </Typography>
          <FormControl fullWidth>
            <RadioGroup
              row
              onChange={formik.handleChange}
              value={formik.values.businessCapture?.['@type']}
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="businessCapture['@type']">
              <FormControlLabel value="TypeOfUseSelf" control={<Radio />} label="self used" />
              <FormControlLabel value="TypeOfUseRented" control={<Radio />} label="Rented" />
              <FormControlLabel value="TypeOfUsePartlyRented" control={<Radio />} label="Both" />
            </RadioGroup>
          </FormControl>
        </Grid>
      )}
      {['TypeOfUseRented', 'TypeOfUsePartlyRented'].includes(
        formik.values.businessCapture?.['@type']
      ) &&
        isCommercial === 'yes' && (
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1" mb={1}>
              Rental income
            </Typography>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="CommmercialrentalIncome"
                value={formik.values.CommmercialrentalIncome}
                onChange={formik.handleChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">€</InputAdornment>
                }}
              />
              <span className="input-props"></span>
            </Box>
          </Grid>
        )}
      <Grid item xs={12} sm={6}>
        {['TypeOfUsePartlyRented'].includes(formik.values.businessCapture?.['@type']) &&
          isCommercial === 'yes' && (
            <>
              <Typography as="label" variant="label1" mb={1}>
                Rented living space
              </Typography>
              <Box position="relative">
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="w_100 c_input border_0"
                  name="rentedCommercialSpace"
                  value={formik.values.rentedCommercialSpace}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        m<sup>2</sup>
                      </InputAdornment>
                    )
                  }}
                />
              </Box>
            </>
          )}
      </Grid>
    </>
  );
}

export default Nutzung;
