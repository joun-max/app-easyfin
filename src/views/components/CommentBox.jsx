import { Icon } from '@iconify/react';
import { Box, IconButton } from '@mui/material';
import React from 'react';

function CommentBox({ statusState, section, keyItem, handleCommentAdd }) {
  return (
    <>
      {statusState?.[section]?.items.find((i) => i.key === keyItem && i.isVerified === false) && (
        <Box>
          <IconButton
            className="comments"
            onClick={(e) => {
              handleCommentAdd(e, section, keyItem);
            }}
            size="small">
            <Icon icon="material-symbols-light:comment-outline" width={25} />
          </IconButton>
        </Box>
      )}
    </>
  );
}

export default CommentBox;
