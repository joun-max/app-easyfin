import { CsTextArea } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { Box, Button, Checkbox, FormControl, FormControlLabel, FormGroup, Typography } from '@mui/material';
import React from 'react';

function CommentOnPartnerDetails({details, partnerId, activeSection}) {
  const keyValues = {
    basicInfo: [
      { label: <Translations text="COMMON.PHONE" />, value: 'phone' },
      { label: 'Fax', value: 'fax' },
      { label: <Translations text="COMMON.DOB" />, value: 'dob' },
      { label: <Translations text="COMMON.ADDRESS.STREET" />, value: 'street' },
      { label: <Translations text="COMMON.ADDRESS.CITY" />, value: 'city' },
      { label: <Translations text="COMMON.ADDRESS.STATE" />, value: 'state' },
      { label: <Translations text="COMMON.ADDRESS.NATIONALITY" />, value: 'country' },
      { label: <Translations text="COMMON.ADDRESS.ZIP" />, value: 'zipCode' }
    ],
    maklerInfo:[],
    taxInfo:[]
  };
  return (
    <>
      <form>
        <Typography as="label">Select keys to add comments</Typography>
        {keyValues[activeSection].map((item, index) => {
          return (
            <Box key={item.value} mb={2}>
              <FormGroup>
                <FormControlLabel control={<Checkbox  />} label={item.label} />
              </FormGroup>
              <FormControl fullWidth>
                <CsTextArea placeholder='Comment' multiline/>
              </FormControl>
            </Box>
          );
        })}
        <Box>
            <Button variant="contained"><Translations text='COMMON.SAVE'/></Button>
        </Box>
      </form>
    </>
  );
}

export default CommentOnPartnerDetails;
