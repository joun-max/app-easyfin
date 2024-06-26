import { CsTextArea } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';

function CommentOnPartnerDetails({ details, partnerId, activeSection, saveComment }) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState(false);
  useEffect(() => {
    setComment(details.comment);
  }, [activeSection]);

  const handleChange = (e) => {
    let comment = e.target.value;
    setError(false);
    setComment(comment);
  };

  const handleSave = () => {
    if (comment) {
      saveComment(activeSection, comment);
      setError(false);
    } else {
      setError(true);
    }
  };

  return (
    <>
      <form>
        {/* <Typography as="label">Add comment</Typography> */}

        <Box mb={2}>
          <FormControl fullWidth>
            <CsTextArea
              placeholder="Comment"
              multiline
              rows={5}
              error={error}
              value={comment}
              onChange={handleChange}
            />
          </FormControl>
          {error && (
            <Typography mt={1} sx={{ fontSize: '13px', color: '#f00' }}>
              Comment field is required
            </Typography>
          )}
        </Box>

        <Box>
          <Button variant="contained" onClick={handleSave}>
            <Translations text="COMMON.SAVE" />
          </Button>
        </Box>
      </form>
    </>
  );
}

export default CommentOnPartnerDetails;
