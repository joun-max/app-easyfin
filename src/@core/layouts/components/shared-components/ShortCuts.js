// ** React Imports
import { useState, Fragment } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** MUI Imports
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';

// ** Icon Imports
import Icon from 'src/@core/components/icon';

// ** Context
import { useAuth } from 'src/hooks/useAuth';
import { accountName } from '@/utils/hepler';
import Link from 'next/link';
import { Grid, Stack } from '@mui/material';

// ** Styled Components
const BadgeContentSpan = styled('span')(({ theme }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: theme.palette.success.main,
  boxShadow: `0 0 0 2px ${theme.palette.background.paper}`
}));

const MenuItemStyled = styled(MenuItem)(({ theme }) => ({
  '&:hover .MuiBox-root, &:hover .MuiBox-root svg': {
    color: theme.palette.primary.main
  }
}));

const ShortCuts = (props) => {
  const { user } = useAuth();
  const route = useRouter();
  // ** Props
  const { settings } = props;

  // ** States
  const [anchorEl, setAnchorEl] = useState(null);

  // ** Hooks
  const router = useRouter();
  const { logout } = useAuth();

  // ** Vars
  const { direction } = settings;

  const handleDropdownOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleDropdownClose = (url) => {
    if (url) {
      router.push(url);
    }
    setAnchorEl(null);
  };

  const styles = {
    px: 4,
    py: 1.75,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    color: 'text.primary',
    textDecoration: 'none',
    '& svg': {
      mr: 2.5,
      color: 'text.primary'
    }
  };

  const handleLogout = () => {
    logout();
    handleDropdownClose();
  };

  return (
    <Fragment>
      <Badge
        overlap="circular"
        onClick={handleDropdownOpen}
        sx={{ ml: 2, cursor: 'pointer' }}
        // badgeContent={<BadgeContentSpan />}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}>
        <svg xmlns="http://www.w3.org/2000/svg" width="1.5em" height="1.5em" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M4.308 10.5q-.343 0-.576-.232T3.5 9.692V4.308q0-.343.232-.576t.576-.232h5.384q.344 0 .576.232t.232.576v5.384q0 .344-.232.576t-.576.232zm.192-6v5zm9.808 6q-.343 0-.576-.232t-.232-.576V4.308q0-.343.232-.576t.576-.232h5.384q.344 0 .576.232t.232.576v5.384q0 .344-.232.576t-.576.232zm.192-6v5zm-10.192 16q-.343 0-.576-.232t-.232-.576v-5.384q0-.344.232-.576t.576-.232h5.384q.344 0 .576.232t.232.576v5.384q0 .343-.232.576t-.576.232zm.192-6v5zm12.5 6q-.213 0-.357-.144T16.5 20v-2.5h-2.525q-.194 0-.334-.144t-.141-.357t.144-.356T14 16.5h2.5v-2.525q0-.194.144-.334t.357-.141t.356.144t.143.356v2.5h2.525q.194 0 .335.144q.14.144.14.357t-.144.356T20 17.5h-2.5v2.525q0 .194-.144.335q-.144.14-.357.14M14.5 4.5v5h5v-5zm-10 0v5h5v-5zm0 10v5h5v-5z"></path>
        </svg>
      </Badge>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleDropdownClose()}
        sx={{ '& .MuiMenu-paper': { width: 320, mt: 4.5 } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: direction === 'ltr' ? 'right' : 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: direction === 'ltr' ? 'right' : 'left' }}>
        <Grid container justifyContent="center" alignItems={'center'} textAlign={'center'}>
          <Grid item xs={6}>
            <Link href="#" style={{ padding: '10px' }}>
              <Stack direction="column" gap={2} justifyContent={'center'} alignItems={'center'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.2em"
                    height="1.2em"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M19 4h-2V3a1 1 0 0 0-2 0v1H9V3a1 1 0 0 0-2 0v1H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3m1 15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7h16Zm0-9H4V7a1 1 0 0 1 1-1h2v1a1 1 0 0 0 2 0V6h6v1a1 1 0 0 0 2 0V6h2a1 1 0 0 1 1 1Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Calenders
                  </Typography>
                  <Typography as="p" variant="label4">
                    Appointments
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link href="#" style={{ padding: '10px' }}>
              <Stack direction="column" gap={2} justifyContent={'center'} alignItems={'center'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.2em"
                    height="1.2em"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M19 4h-2V3a1 1 0 0 0-2 0v1H9V3a1 1 0 0 0-2 0v1H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3m1 15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7h16Zm0-9H4V7a1 1 0 0 1 1-1h2v1a1 1 0 0 0 2 0V6h6v1a1 1 0 0 0 2 0V6h2a1 1 0 0 1 1 1Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Calenders
                  </Typography>
                  <Typography as="p" variant="label4">
                    Appointments
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link href="#" style={{ padding: '10px' }}>
              <Stack direction="column" gap={2} justifyContent={'center'} alignItems={'center'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.2em"
                    height="1.2em"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M19 4h-2V3a1 1 0 0 0-2 0v1H9V3a1 1 0 0 0-2 0v1H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3m1 15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7h16Zm0-9H4V7a1 1 0 0 1 1-1h2v1a1 1 0 0 0 2 0V6h6v1a1 1 0 0 0 2 0V6h2a1 1 0 0 1 1 1Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Calenders
                  </Typography>
                  <Typography as="p" variant="label4">
                    Appointments
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link href="#" style={{ padding: '10px' }}>
              <Stack direction="column" gap={2} justifyContent={'center'} alignItems={'center'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.2em"
                    height="1.2em"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M19 4h-2V3a1 1 0 0 0-2 0v1H9V3a1 1 0 0 0-2 0v1H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3m1 15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7h16Zm0-9H4V7a1 1 0 0 1 1-1h2v1a1 1 0 0 0 2 0V6h6v1a1 1 0 0 0 2 0V6h2a1 1 0 0 1 1 1Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Calenders
                  </Typography>
                  <Typography as="p" variant="label4">
                    Appointments
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link href="#" style={{ padding: '10px' }}>
              <Stack direction="column" gap={2} justifyContent={'center'} alignItems={'center'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.2em"
                    height="1.2em"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M19 4h-2V3a1 1 0 0 0-2 0v1H9V3a1 1 0 0 0-2 0v1H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3m1 15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7h16Zm0-9H4V7a1 1 0 0 1 1-1h2v1a1 1 0 0 0 2 0V6h6v1a1 1 0 0 0 2 0V6h2a1 1 0 0 1 1 1Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Calenders
                  </Typography>
                  <Typography as="p" variant="label4">
                    Appointments
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link href="#" style={{ padding: '10px' }}>
              <Stack direction="column" gap={2} justifyContent={'center'} alignItems={'center'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.2em"
                    height="1.2em"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M19 4h-2V3a1 1 0 0 0-2 0v1H9V3a1 1 0 0 0-2 0v1H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3m1 15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7h16Zm0-9H4V7a1 1 0 0 1 1-1h2v1a1 1 0 0 0 2 0V6h6v1a1 1 0 0 0 2 0V6h2a1 1 0 0 1 1 1Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Calenders
                  </Typography>
                  <Typography as="p" variant="label4">
                    Appointments
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
        </Grid>
      </Menu>
    </Fragment>
  );
};

export default ShortCuts;
