import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { Button, CircularProgress, Stack, Box, Typography } from '@mui/material';
import React from 'react';

function FixedFooter({ cancel, save, saving, caseId, integration }) {
  const { formDirty } = useAuth();
  return (
    <Stack
      direction="row"
      justifyContent=""
      textAlign="right"
      alignItems="center"
      gap={'1rem'}
      sx={{
        position: 'sticky',
        width: '100%',
        bottom: 0,
        right: 0,
        padding: '10px',
        zIndex: '999',
        background: '#fff',
        marginTop: '2rem'
      }}>
      {formDirty && (
        <Button
          variant="text"
          size="small"
          onClick={cancel}
          sx={{ marginRight: '1rem', textTransform: 'initial' }}>
          <Translations text="RESTORE" />
        </Button>
      )}
      {formDirty && (
        <Typography as="p" sx={{ marginRight: '1rem' }}>
          <Translations text="FEW_DATA_CHANGED" />
        </Typography>
      )}
      <Box
        sx={{
          marginLeft: 'auto',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center'
        }}>
        {saving && (
          <Box
            sx={{
              marginLeft: 'auto',
              marginRight: '10px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '3px'
            }}>
            <CircularProgress size="13px" />
            <Typography as="p" sx={{ fontSize: '13px', lineHeight: '13px' }}>
              Saving...
            </Typography>
          </Box>
        )}

        <Button
          variant="contained"
          onClick={() => save(true)}
          sx={{ marginLeft: 'auto' }}
          disabled={saving}>
          <Translations text="COMMON.SAVE" /> {caseId && integration && '& Export'}
        </Button>
      </Box>
    </Stack>
  );
}

export default FixedFooter;
