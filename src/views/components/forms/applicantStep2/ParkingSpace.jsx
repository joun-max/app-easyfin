import React from 'react';
import {
  Stack,
  Typography,
  Box,
  Divider,
  IconButton,
  FormControl,
  Radio,
  RadioGroup,
  FormControlLabel
} from '@mui/material';
import { Icon } from '@iconify/react';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { ParkingSpaceRentalRecordEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';

function ParkingSpace({ formik }) {
  const removeSpace = (key, index) => {
    let rwv = formik.values[key].filter((item, i) => i !== index);
    formik.setFieldValue(`${key}`, rwv);
  };

  return (
    <>
      <>
        {formik.values.parkingSpace.length > 0 && (
          <Divider
            sx={{
              borderColor: '#000',
              borderWidth: '1px',
              marginTop: '8px'
            }}
          />
        )}
        {console.log(formik.values)}
        {formik.values.parkingSpace.map((p, i) => {
          return (
            <>
              <Stack direction="row" gap={'3rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="p" variant="body1">
                    <Translations text="REAL_ESTATE.PARKING.PARKING_SPACES" />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.PARKING.RENTED" />?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`parkingSpace[${i}].rentCapture['@type']`}
                      value={p?.rentCapture?.['@type']}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.KEINE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p?.rentCapture?.['@type'] ===
                    ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG && (
                    <>
                      <Typography as="label" variant="label4" mb={1}>
                        <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`parkingSpace[${i}].rentCapture.rentMonthly`}
                        value={p?.rentCapture?.rentMonthly}
                        type="number"
                        onChange={formik.handleChange}
                        className="w_100 c_input border_0"
                      />
                    </>
                  )}
                </Box>
                <Box marginLeft="auto">
                  <IconButton onClick={() => removeSpace('parkingSpace', i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            </>
          );
        })}
      </>

      <>
        {formik.values.carport.length > 0 && (
          <Divider
            sx={{
              borderColor: '#000',
              borderWidth: '1px',
              marginTop: '8px'
            }}
          />
        )}
        {formik.values.carport.map((p, i) => {
          return (
            <>
              <Stack direction="row" gap={'3rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="p" variant="body1">
                    <Translations text="REAL_ESTATE.PARKING.CARPORT" />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.PARKING.RENTED" />?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`carport[${i}].rentCapture['@type']`}
                      value={p?.rentCapture?.['@type']}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.KEINE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p?.rentCapture?.['@type'] ===
                    ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG && (
                    <>
                      <Typography as="label" variant="label4" mb={1}>
                        <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`carport[${i}].rentCapture.rentMonthly`}
                        value={p?.rentCapture?.rentMonthly}
                        type="number"
                        onChange={formik.handleChange}
                        className="w_100 c_input border_0"
                      />
                    </>
                  )}
                </Box>
                <Box marginLeft="auto">
                  <IconButton onClick={() => removeSpace('carport', i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            </>
          );
        })}
      </>

      <>
        {formik.values.garage.length > 0 && (
          <Divider
            sx={{
              borderColor: '#000',
              borderWidth: '1px',
              marginTop: '8px'
            }}
          />
        )}
        {formik.values.garage.map((p, i) => {
          return (
            <>
              <Stack direction="row" gap={'3rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="p" variant="body1">
                    <Translations text="REAL_ESTATE.PARKING.GARAGE" />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.PARKING.RENTED" />?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`garage[${i}].rentCapture['@type']`}
                      value={p?.rentCapture?.['@type']}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.KEINE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p?.rentCapture?.['@type'] ===
                    ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG && (
                    <>
                      <Typography as="label" variant="label4" mb={1}>
                        <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`garage[${i}].rentCapture.rentMonthly`}
                        value={p?.rentCapture?.rentMonthly}
                        type="number"
                        onChange={formik.handleChange}
                        className="w_100 c_input border_0"
                      />
                    </>
                  )}
                </Box>
                <Box marginLeft="auto">
                  <IconButton onClick={() => removeSpace('garage', i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            </>
          );
        })}
      </>

      <>
        {formik.values.doubleGarage.length > 0 && (
          <Divider
            sx={{
              borderColor: '#000',
              borderWidth: '1px',
              marginTop: '8px'
            }}
          />
        )}
        {formik.values.doubleGarage.map((p, i) => {
          return (
            <>
              <Stack direction="row" gap={'3rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="p" variant="body1">
                    <Translations text="REAL_ESTATE.PARKING.DOUBLE_GARAGE" />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.PARKING.RENTED" />?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`doubleGarage[${i}].rentCapture['@type']`}
                      value={p?.rentCapture?.['@type']}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.KEINE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p?.rentCapture?.['@type'] ===
                    ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG && (
                    <>
                      <Typography as="label" variant="label4" mb={1}>
                        <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`doubleGarage[${i}].rentCapture.rentMonthly`}
                        value={p?.rentCapture?.rentMonthly}
                        type="number"
                        onChange={formik.handleChange}
                        className="w_100 c_input border_0"
                      />
                    </>
                  )}
                </Box>
                <Box marginLeft="auto">
                  <IconButton onClick={() => removeSpace('doubleGarage', i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            </>
          );
        })}
      </>

      <>
        {formik.values.basementGarage.length > 0 && (
          <Divider
            sx={{
              borderColor: '#000',
              borderWidth: '1px',
              marginTop: '8px'
            }}
          />
        )}
        {formik.values.basementGarage.map((p, i) => {
          return (
            <>
              <Stack direction="row" gap={'3rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="p" variant="body1">
                    <Translations text="REAL_ESTATE.PARKING.BASEMENT_GARAGE" />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.PARKING.RENTED" />?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`basementGarage[${i}].rentCapture['@type']`}
                      value={p?.rentCapture?.['@type']}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.KEINE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p?.rentCapture?.['@type'] ===
                    ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG && (
                    <>
                      <Typography as="label" variant="label4" mb={1}>
                        <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`basementGarage[${i}].rentCapture.rentMonthly`}
                        value={p?.rentCapture?.rentMonthly}
                        type="number"
                        onChange={formik.handleChange}
                        className="w_100 c_input border_0"
                      />
                    </>
                  )}
                </Box>
                <Box marginLeft="auto">
                  <IconButton onClick={() => removeSpace('basementGarage', i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            </>
          );
        })}
      </>

      <>
        {formik.values.undergroundParkingSpace.length > 0 && (
          <Divider
            sx={{
              borderColor: '#000',
              borderWidth: '1px',
              marginTop: '8px'
            }}
          />
        )}
        {formik.values.undergroundParkingSpace.map((p, i) => {
          return (
            <>
              <Stack direction="row" gap={'3rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="p" variant="body1">
                    <Translations text="REAL_ESTATE.PARKING.UNDERGROUND_PARKING_SPACE" />
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label4" mb={1}>
                    <Translations text="REAL_ESTATE.PARKING.RENTED" />?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`undergroundParkingSpace[${i}].rentCapture['@type']`}
                      value={p?.rentCapture?.['@type']}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value={ParkingSpaceRentalRecordEnum.KEINE_STELLPLATZ_VERMIETUNG}
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p?.rentCapture?.['@type'] ===
                    ParkingSpaceRentalRecordEnum.VORHANDENE_STELLPLATZ_VERMIETUNG && (
                    <>
                      <Typography as="label" variant="label4" mb={1}>
                        <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`undergroundParkingSpace[${i}].rentCapture.rentMonthly`}
                        value={p?.rentCapture?.rentMonthly}
                        type="number"
                        onChange={formik.handleChange}
                        className="w_100 c_input border_0"
                      />
                    </>
                  )}
                </Box>
                <Box marginLeft="auto">
                  <IconButton onClick={() => removeSpace('undergroundParkingSpace', i)}>
                    <Icon icon="carbon:trash-can" width={15} height={15} />
                  </IconButton>
                </Box>
              </Stack>
            </>
          );
        })}
      </>
    </>
  );
}

export default ParkingSpace;
