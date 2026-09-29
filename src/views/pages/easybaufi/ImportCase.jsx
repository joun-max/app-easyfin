import EuropaseImport from '@/views/components/Intigrations/europace/import';
import React, { useState } from 'react';
import {
  Box,
  Button,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import ProhypImport from '@/views/components/Intigrations/prohyp/import';

function ImportCase({ close, integrations, reload, setReload }) {
  const [integration, setIntegration] = useState('ep2');

  const handleIntegrationChange = (_, value) => {
    if (value !== null) {
      setIntegration(value);
    }
  };

  return (
    <>
      <ToggleButtonGroup
        value={integration}
        exclusive
        onChange={handleIntegrationChange}
        sx={{
          mb: 4,
          '& .MuiToggleButton-root': {
            textTransform: 'none',
            fontSize: 13,
            px: 2,
            py: 1,
            borderColor: '#d5d5d5',
            color: '#777'
          },
          '& .Mui-selected': {
            backgroundColor: '#f0f0f0 !important',
            color: '#333 !important'
          }
        }}>
        <ToggleButton value="ep2">Europace2</ToggleButton>

        <ToggleButton value="prohyp">Prohyp / eHyp</ToggleButton>
      </ToggleButtonGroup>

      {integration === 'ep2' && (
        <EuropaseImport
          close={close}
          integrations={integrations}
          reload={reload}
          setReload={setReload}
        />
      )}
      {integration === 'prohyp' && (
        <ProhypImport close={close} reload={reload} setReload={setReload} />
      )}
    </>
  );
}

export default ImportCase;
