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
        {formik.values.parkingSpace.map((p, i) => {
          return (
            <>
              <Stack direction="row" gap={'3rem'} key={i} m={3}>
                <Box flexBasis={'20%'}>
                  <Typography as="p" variant="body1">
                    Parking space
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" mb={1}>
                    Rented?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`parkingSpace[${i}].rented`}
                      value={p.rented || 'no'}>
                      <FormControlLabel
                        value="yes"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="Yes"
                      />
                      <FormControlLabel
                        value="no"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="No"
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p.rented === 'yes' && (
                    <>
                      <Typography as="label" variant="label1" mb={1}>
                        Amount
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`parkingSpace[${i}].amount`}
                        value={p.amount}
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
                    Carport
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" mb={1}>
                    Rented?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`carport[${i}].rented`}
                      value={p.rented || 'no'}>
                      <FormControlLabel
                        value="yes"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="Yes"
                      />
                      <FormControlLabel
                        value="no"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="No"
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p.rented === 'yes' && (
                    <>
                      <Typography as="label" variant="label1" mb={1}>
                        Amount
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`carport[${i}].amount`}
                        value={p.amount}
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
                    Garage
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" mb={1}>
                    Rented?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`garage[${i}].rented`}
                      value={p.rented || 'no'}>
                      <FormControlLabel
                        value="yes"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="Yes"
                      />
                      <FormControlLabel
                        value="no"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="No"
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p.rented === 'yes' && (
                    <>
                      <Typography as="label" variant="label1" mb={1}>
                        Amount
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`garage[${i}].amount`}
                        value={p.amount}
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
                    Double garage
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" mb={1}>
                    Rented?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`doubleGarage[${i}].rented`}
                      value={p.rented || 'no'}>
                      <FormControlLabel
                        value="yes"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="Yes"
                      />
                      <FormControlLabel
                        value="no"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="No"
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p.rented === 'yes' && (
                    <>
                      <Typography as="label" variant="label1" mb={1}>
                        Amount
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`doubleGarage[${i}].amount`}
                        value={p.amount}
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
                    Basement garage
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" mb={1}>
                    Rented?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`basementGarage[${i}].rented`}
                      value={p.rented || 'no'}>
                      <FormControlLabel
                        value="yes"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="Yes"
                      />
                      <FormControlLabel
                        value="no"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="No"
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p.rented === 'yes' && (
                    <>
                      <Typography as="label" variant="label1" mb={1}>
                        Amount
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`basementGarage[${i}].amount`}
                        value={p.amount}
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
                    Underground Parking Space
                  </Typography>
                </Box>
                <Box>
                  <Typography as="label" variant="label1" mb={1}>
                    Rented?
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      row
                      onChange={formik.handleChange}
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`undergroundParkingSpace[${i}].rented`}
                      value={p.rented || 'no'}>
                      <FormControlLabel
                        value="yes"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="Yes"
                      />
                      <FormControlLabel
                        value="no"
                        control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                        label="No"
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>
                <Box>
                  {p.rented === 'yes' && (
                    <>
                      <Typography as="label" variant="label1" mb={1}>
                        Amount
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        name={`undergroundParkingSpace[${i}].amount`}
                        value={p.amount}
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
