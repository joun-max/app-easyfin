// ** React Imports
import { useState, Fragment, useEffect } from 'react';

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
    padding: '10px',
    height: '150px',
    display: 'flex',
    justifyContent: 'center'
  };

  const BoxStyle = {
    width: '45px',
    background: '#ededed',
    height: '45px',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  };

  const handleLogout = () => {
    logout();
    handleDropdownClose();
  };

  useEffect(() => {
    handleDropdownClose();
  }, [router]);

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
        sx={{
          '& .MuiMenu-paper': { width: 350, mt: 4.5, padding: 0 },
          '& .MuiList-root': { padding: '0 !important' }
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: direction === 'ltr' ? 'right' : 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: direction === 'ltr' ? 'right' : 'left' }}>
        <Grid container justifyContent="center" alignItems={'center'} textAlign={'center'}>
          <Grid item xs={6}>
            <Link
              className="header-grid-menu"
              href="/customers/new"
              style={{ ...styles, borderRight: '1px solid #ccc', borderBottom: '1px solid #ccc' }}>
              <Stack direction="column" gap={3} justifyContent={'center'} alignItems={'center'}>
                <Box sx={BoxStyle}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.5rem"
                    height="1.5rem"
                    viewBox="0 0 640 512">
                    <path
                      fill="currentColor"
                      d="M144 0a80 80 0 1 1 0 160a80 80 0 1 1 0-160m368 0a80 80 0 1 1 0 160a80 80 0 1 1 0-160M0 298.7C0 239.8 47.8 192 106.7 192h42.7c15.9 0 31 3.5 44.6 9.7c-1.3 7.2-1.9 14.7-1.9 22.3c0 38.2 16.8 72.5 43.3 96H21.3C9.6 320 0 310.4 0 298.7M405.3 320h-.7c26.6-23.5 43.3-57.8 43.3-96c0-7.6-.7-15-1.9-22.3c13.6-6.3 28.7-9.7 44.6-9.7h42.7c58.9 0 106.7 47.8 106.7 106.7c0 11.8-9.6 21.3-21.3 21.3H405.4zM224 224a96 96 0 1 1 192 0a96 96 0 1 1-192 0m-96 261.3c0-73.6 59.7-133.3 133.3-133.3h117.3c73.7 0 133.4 59.7 133.4 133.3c0 14.7-11.9 26.7-26.7 26.7H154.6c-14.7 0-26.7-11.9-26.7-26.7z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Add customer
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link
              className="header-grid-menu"
              href="/easybaufi?add=application"
              style={{ ...styles, borderBottom: '1px solid #ccc' }}>
              <Stack direction="column" gap={3} justifyContent={'center'} alignItems={'center'}>
                <Box sx={BoxStyle}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.13rem"
                    height="1.5rem"
                    viewBox="0 0 384 512">
                    <path
                      fill="currentColor"
                      d="M336 64h-80c0-35.3-28.7-64-64-64s-64 28.7-64 64H48C21.5 64 0 85.5 0 112v352c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48M96 424c-13.3 0-24-10.7-24-24s10.7-24 24-24s24 10.7 24 24s-10.7 24-24 24m0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24s24 10.7 24 24s-10.7 24-24 24m0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24s24 10.7 24 24s-10.7 24-24 24m96-192c13.3 0 24 10.7 24 24s-10.7 24-24 24s-24-10.7-24-24s10.7-24 24-24m128 368c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Add loan application
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link
              className="header-grid-menu"
              href="/partner/invites?invite=partner"
              style={{ ...styles, borderBottom: '1px solid #ccc', borderRight: '1px solid #ccc' }}>
              <Stack direction="column" gap={3} justifyContent={'center'} alignItems={'center'}>
                <Box sx={BoxStyle}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.5rem"
                    height="1.5rem"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M19 17v2H7v-2s0-4 6-4s6 4 6 4m-3-9a3 3 0 1 0-3 3a3 3 0 0 0 3-3m3.2 5.06A5.6 5.6 0 0 1 21 17v2h3v-2s0-3.45-4.8-3.94M18 5a2.9 2.9 0 0 0-.89.14a5 5 0 0 1 0 5.72A2.9 2.9 0 0 0 18 11a3 3 0 0 0 0-6M8 10H5V7H3v3H0v2h3v3h2v-3h3Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Invite Partner
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link
              className="header-grid-menu"
              href="/partner/list"
              style={{ ...styles, borderBottom: '1px solid #ccc' }}>
              <Stack direction="column" gap={3} justifyContent={'center'} alignItems={'center'}>
                <Box sx={BoxStyle}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.5rem"
                    height="1.5rem"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M11 6h3l3.29-3.3a1 1 0 0 1 1.42 0l2.58 2.59a1 1 0 0 1 0 1.41L19 9h-8v2a1 1 0 0 1-1 1a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2m-6 5v4l-2.29 2.29a1 1 0 0 0 0 1.41l2.58 2.59a1 1 0 0 0 1.42 0L11 17h4a1 1 0 0 0 1-1v-1h1a1 1 0 0 0 1-1v-1h1a1 1 0 0 0 1-1v-1h-7v1a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9Z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Partners
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link
              className="header-grid-menu"
              href="/recommendation"
              style={{ ...styles, borderRight: '1px solid #ccc' }}>
              <Stack direction="column" gap={3} justifyContent={'center'} alignItems={'center'}>
                <Box sx={BoxStyle}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.5rem"
                    height="1.5rem"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      fillRule="evenodd"
                      d="M14.285 2.142a3 3 0 0 0-4.57 0l-.042.05a1 1 0 0 1-.842.348l-.065-.005a3 3 0 0 0-3.23 3.231l.004.065a1 1 0 0 1-.348.842l-.05.042a3 3 0 0 0 0 4.57l.05.042a1 1 0 0 1 .348.842l-.005.065A3 3 0 0 0 8 15.429V22a1 1 0 0 0 1.555.832L12 21.202l2.445 1.63A1 1 0 0 0 16 22v-6.57a3 3 0 0 0 2.465-3.196l-.005-.065a1 1 0 0 1 .348-.842l.05-.042a3 3 0 0 0 0-4.57l-.05-.042a1 1 0 0 1-.348-.842l.005-.065a3 3 0 0 0-3.231-3.23l-.065.004a1 1 0 0 1-.842-.348zM10 20.132V16.15a3 3 0 0 0 4 0v3.98l-1.445-.963a1 1 0 0 0-1.11 0zm4.707-11.425a1 1 0 0 0-1.414-1.414L11 9.586l-.293-.293a1 1 0 0 0-1.414 1.414l1 1a1 1 0 0 0 1.414 0z"
                      clipRule="evenodd"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    Recommend Easyfin
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Grid>
          <Grid item xs={6}>
            <Link className="header-grid-menu" href="#" style={styles}>
              <Stack direction="column" gap={3} justifyContent={'center'} alignItems={'center'}>
                <Box sx={BoxStyle}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.5rem"
                    height="1.5rem"
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M12 2C6.486 2 2 6.486 2 12v4.143C2 17.167 2.897 18 4 18h1a1 1 0 0 0 1-1v-5.143a1 1 0 0 0-1-1h-.908C4.648 6.987 7.978 4 12 4s7.352 2.987 7.908 6.857H19a1 1 0 0 0-1 1V18c0 1.103-.897 2-2 2h-2v-1h-4v3h6c2.206 0 4-1.794 4-4c1.103 0 2-.833 2-1.857V12c0-5.514-4.486-10-10-10"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography as="p" variant="label1" mb={1}>
                    24/7 Help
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
