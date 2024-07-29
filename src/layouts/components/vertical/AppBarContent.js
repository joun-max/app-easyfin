import { CsTextField } from '@/@core/components/styledComponents';
import { Button, FormControl, Box, Typography, IconButton } from '@mui/material';
import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown';

// ** Components
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown';
import { Icon } from '@iconify/react';
import Link from 'next/link';

const AppBarContent = (props) => {
  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props;

  return (
    <>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: ''
        }}>
        <Box className="actions-left" sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
          {hidden ? (
            <IconButton color="inherit" sx={{ ml: -2.75 }} onClick={toggleNavVisibility}>
              <Icon fontSize="1.5rem" icon="tabler:menu-2" />
            </IconButton>
          ) : null}
        </Box>
        <Box>
          <FormControl fullWidth sx={{ minWidth: '400px' }}>
            <CsTextField placeholder="Suchen" />
          </FormControl>
        </Box>
        <Box marginLeft={'1.5rem'}>
          <Link href="/dashboard/customers/new">
            <Button
              variant="contained"
              size="small"
              sx={{ height: '40px', fontWeight: 600, fontSize: '18px' }}>
              <Icon icon="tabler:plus" width={25} /> Neuer Kunde
            </Button>
          </Link>
        </Box>

        <Box
          className="actions-right"
          sx={{ display: 'flex', alignItems: 'center', marginLeft: 'auto' }}>
          <LanguageDropdown settings={settings} saveSettings={saveSettings} />
          <UserDropdown settings={settings} />
        </Box>
      </Box>
    </>
  );
};

export default AppBarContent;
