import React, { useEffect, useState, useRef } from 'react';
// ** MUI Imports
import { styled } from '@mui/material/styles';
import Link from 'next/link';
import Logo from '@/images/logo.svg';
import { useAuth } from '@/hooks/useAuth';
import { AppBar, Box, Button, Container, Menu, MenuItem, Toolbar, Typography } from '@mui/material';
// ** AppBar Imports
// import AppBar from 'src/@core/layouts/components/blank-layout-with-appBar'
import { Icon } from '@iconify/react';
import Image from 'next/image';
import Translations from '@/layouts/components/Translations';
import BlankLayout from '@/@core/layouts/BlankLayout';
import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import { StyledBox } from '@/@core/components/styledComponents';
import { useRouter } from 'next/router';
// Styled component for Blank Layout with AppBar component
const BlankLayoutWithAppBarWrapper = styled(Box)(({ theme }) => ({
  height: '100vh',

  // For V1 Blank layout pages
  '& .content-center': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing(5),
    minHeight: `calc(100vh - ${theme.spacing(theme.mixins.toolbar.minHeight / 4)})`
  },

  // For V2 Blank layout pages
  '& .content-right': {
    display: 'flex',
    overflowX: 'hidden',
    position: 'relative',
    minHeight: `calc(100vh - ${theme.spacing(theme.mixins.toolbar.minHeight / 4)})`
  }
}));

const BlankLayoutWithAppBar = (props) => {
  const [anchorElSupport, setAnchorElSupport] = React.useState(null);
  const auth = useAuth();
  const openSupport = Boolean(anchorElSupport);
  const { logout } = useAuth();
  const router = useRouter();
  const handleSupportClick = (event) => {
    setAnchorElSupport(event.currentTarget);
  };
  const handleSupportClose = () => {
    setAnchorElSupport(null);
  };
  // ** Props
  const { children } = props;

  return (
    <BlankLayoutWithAppBarWrapper>
      <AppBar
        position="static"
        sx={{
          backgroundColor: '#fff',
          boxShadow:
            '0px 2px 4px -1px rgba(0,0,0,0.1), 0px 0px 2px 0px rgba(0,0,0,0.1), 0px 0px 3px 0px rgba(0,0,0,.1)',
          padding: '5px 0 0 0'
        }}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: '15px' }}>
            <Box>
              <Link href="/dashboard">
                <Image
                  src={Logo}
                  width={300}
                  height={60}
                  alt="logo"
                  style={{ width: '100%', height: '70px' }}
                />
              </Link>
            </Box>
            <Box
              marginLeft="auto"
              justifyContent="end"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
              }}>
              {auth?.user?.roleId && (
                <Box
                  borderRight={'1px solid #bbb'}
                  sx={{ padding: { xs: '0 5px', sm: '0 10px', md: '0 15px' } }}>
                  <Link
                    href="/dashboard"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}>
                    <Icon
                      icon="ic:round-dashboard"
                      color="#1C84CA"
                      width={20}
                      style={{ marginRight: '8px' }}
                    />
                    <Typography as="span" sx={{ display: { xs: 'none', sm: 'block' } }}>
                      <Translations text="MENU.HOME" />
                    </Typography>
                  </Link>
                </Box>
              )}

              <Box
                borderRight={'1px solid #bbb'}
                sx={{ padding: { xs: '0 5px', sm: '0 10px', md: '0 15px' } }}>
                <Typography
                  as="p"
                  color="text.primary"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer'
                  }}
                  onClick={handleSupportClick}
                  aria-controls={openSupport ? 'basic-menu-support' : undefined}
                  aria-haspopup="true"
                  aria-expanded={openSupport ? 'true' : undefined}>
                  <Icon
                    icon="carbon:phone-filled"
                    color="#1C84CA"
                    width={20}
                    style={{ marginRight: '8px' }}
                  />
                  <Typography as="span" sx={{ display: { xs: 'none', sm: 'block' } }}>
                    <Translations text="Support" />
                  </Typography>
                </Typography>

                <Menu
                  id="basic-menu-support"
                  anchorEl={anchorElSupport}
                  open={openSupport}
                  onClose={handleSupportClose}
                  MenuListProps={{
                    'aria-labelledby': 'basic-button'
                  }}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right'
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right'
                  }}>
                  <MenuItem>0987-987-765</MenuItem>
                </Menu>
              </Box>
              <Box sx={{ padding: {} }}>
                <Button
                  variant="text"
                  onClick={logout}
                  sx={{ paddingLeft: '2px', paddingRight: '2px' }}>
                  Logout
                </Button>
              </Box>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Box
        className="app-content"
        sx={{
          overflowX: 'hidden',
          position: 'relative',
          minHeight: (theme) => `calc(100vh - ${theme.spacing(theme.mixins.toolbar.minHeight / 4)})`
        }}>
        {children}
      </Box>
    </BlankLayoutWithAppBarWrapper>
  );
};

BlankLayoutWithAppBar.authGuard = false;
BlankLayoutWithAppBar.guestGuard = true;

export default BlankLayoutWithAppBar;
