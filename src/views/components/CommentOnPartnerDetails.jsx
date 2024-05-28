import { CsTextArea } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { Box, Button, Checkbox, FormControl, FormControlLabel, FormGroup, Typography } from '@mui/material';
import React from 'react';

function CommentOnPartnerDetails({details, partnerId, activeSection}) {

  return (
    <>
      <form>
        {/* <Typography as="label">Add comment</Typography> */}

            <Box  mb={2}>
             
              <FormControl fullWidth>
                <CsTextArea placeholder='Comment' multiline rows={5}/>
              </FormControl>
            </Box>
         
        <Box>
            <Button variant="contained"><Translations text='COMMON.SAVE'/></Button>
        </Box>
      </form>
    </>
  );
}

export default CommentOnPartnerDetails;
