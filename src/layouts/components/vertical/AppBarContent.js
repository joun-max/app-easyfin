import LeadForm from '@/views/components/forms/LeadForm';
import { CsTextField } from '@/@core/components/styledComponents';

import { Grid, Button, FormControl, Drawer, Stack, Box, Typography, IconButton } from "@mui/material"

import LanguageDropdown from 'src/@core/layouts/components/shared-components/LanguageDropdown';

// ** Components
import ModeToggler from 'src/@core/layouts/components/shared-components/ModeToggler';
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import Link from 'next/link';

const AppBarContent = (props) => {
  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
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
            
                <FormControl fullWidth sx={{minWidth:"400px"}}>

                  <CsTextField placeholder='Suchen' />
                </FormControl>
              </Box>
              <Box marginLeft={"1.5rem"}>
                <Link href="/dashboard/customers/new"><Button variant="contained" size="small" sx={{height:"40px", fontWeight: 600, fontSize: "18px" }}><Icon icon="tabler:plus" width={25} /> Neuer Kunde</Button></Link>
              
          </Box>
          {/* <ModeToggler settings={settings} saveSettings={saveSettings} /> */}
        <Box className="actions-right" sx={{ display: 'flex', alignItems: 'center',marginLeft:"auto" }}>
          <LanguageDropdown settings={settings} saveSettings={saveSettings} />
          <UserDropdown settings={settings} />
        </Box>
      </Box>

      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newApplicantForm}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom="1rem">
          <Box>
            <Typography as="p" variant="body2">
              <Translations text="APPLICANT_FORM.BASIC_INFORMATION" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={newApplicantForm}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        <LeadForm close={newApplicantForm} reload={setReload} />
      </Drawer>
    </>
  );
};

export default AppBarContent;
