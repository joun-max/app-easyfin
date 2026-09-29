// ** React Imports
import { useState, Fragment } from 'react';

// ** Next Import
import { useRouter } from 'next/router';

// ** MUI Imports
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';

// ** Icon Imports
import Icon from 'src/@core/components/icon';

// ** Context
import { useAuth } from 'src/hooks/useAuth';
import { accountName } from '@/utils/hepler';

import LocalServices from '@/services/LocalServices';
import Image from 'next/image';
import { UserRoleEnum } from '@/utils/userRoleEnum';

import Translations from '@/layouts/components/Translations';
import { authChannel } from '@/utils/authChannel';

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

const UserDropdown = (props) => {
  const { user } = useAuth();

  // ** Props
  const { settings, isFullscreen, toggleFullscreen } = props;
  const [isImageError, setIsImageError] = useState(false); // Track image error

  // ** States
  const [anchorEl, setAnchorEl] = useState(null);
  const [pendingRoute, setPendingRoute] = useState(null);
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
      setPendingRoute(url);
    }

    setAnchorEl(null);
  };

  const handleMenuExited = () => {
    if (!pendingRoute) return;

    const route = pendingRoute;

    setPendingRoute(null);

    router.push(route);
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
    handleDropdownClose();
    authChannel?.postMessage({
      type: 'AUTH_CHANGED'
    });
    logout();
  };

  const handleImageError = () => {
    setIsImageError(true); // Set error state to true when image fails
  };

  const accountType = (u) => {
    if (u?.roleData?.role === UserRoleEnum.MAKLER) {
      return <Translations text="ACTIVELIST.OVERVIEW.COMPANY.FINANCIAL_BROKER" />;
    }
    return u?.roleData?.role.toLowerCase() || 'N/A';
  };

  return (
    <Fragment>
      <Badge
        overlap="circular"
        onClick={handleDropdownOpen}
        sx={{ ml: 2, cursor: 'pointer' }}
        badgeContent={<BadgeContentSpan />}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}>
        <Box
          sx={{
            textTransform: 'uppercase',
            background: '#f7f7f7',
            width: '40px',
            height: '40px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: '50%'
          }}>
          {!isImageError ? (
            <>
              {
                <Image
                  style={{ borderRadius: '50%', padding: '2px', objectFit: 'contain' }}
                  src={user?.avatar?.url}
                  alt={user?.avatar?.name}
                  fill={1}
                  onError={handleImageError} // Trigger error handler
                />
              }
            </>
          ) : (
            <>{accountName()}</>
          )}
          {/* {LocalServices.getServices('user').avatar &&
        LocalServices.getServices('user').avatar.url ? (
          <Image
            src={LocalServices.getServices('user').avatar.url}
            alt={LocalServices.getServices('user').avatar.name}
            fill={1}
          />
        ) : (
          accoun4tName()
        )} */}
        </Box>
      </Badge>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleDropdownClose()}
        TransitionProps={{
          onExited: handleMenuExited
        }}
        ModalProps={{
          keepMounted: false
        }}
        sx={{ '& .MuiMenu-paper': { width: 320, mt: 4.5 } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: direction === 'ltr' ? 'right' : 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: direction === 'ltr' ? 'right' : 'left' }}>
        <Box sx={{ py: 1.75, px: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Badge
              overlap="circular"
              badgeContent={<BadgeContentSpan />}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}>
              <Box
                sx={{
                  textTransform: 'uppercase',
                  background: '#f7f7f7',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: '50%'
                }}>
                {accountName()}
              </Box>
            </Badge>
            <Box
              sx={{ display: 'flex', ml: 2.5, alignItems: 'flex-start', flexDirection: 'column' }}>
              <Typography sx={{ fontWeight: 500 }}>{user?.name}</Typography>
              <Typography variant="body2" textTransform={'capitalize'}>
                {accountType(user)}{' '}
                {user?.roleData?.profileId ? `(${user?.roleData?.profileId})` : ''}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Divider sx={{ my: (theme) => `${theme.spacing(2)} !important` }} />
        <MenuItemStyled
          sx={{ p: 0 }}
          onClick={() => {
            handleDropdownClose('/profile');
          }}>
          <Box sx={styles}>
            <Icon icon="tabler:user-check" />
            <Translations text="MENU.MY_PROFILE" />
          </Box>
        </MenuItemStyled>
        {user?.role === UserRoleEnum.OWNER && (
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              handleDropdownClose('/profile/company-details');
            }}>
            <Box sx={styles}>
              <Icon icon="ion:business-outline" />
              <Translations text="MENU.COMPANY_PROFILE" />
            </Box>
          </MenuItemStyled>
        )}

        {user?.role !== UserRoleEnum.MANAGEMENT && (
          <>
            <MenuItemStyled
              sx={{ p: 0 }}
              onClick={() => {
                handleDropdownClose('/partner/workflow');
              }}>
              <Box sx={styles}>
                <Icon icon="carbon:network-3" />
                <Translations text="MENU.WORKFLOW" />
              </Box>
            </MenuItemStyled>

            <MenuItemStyled
              sx={{ p: 0 }}
              onClick={() => {
                handleDropdownClose('/companies');
              }}>
              <Box sx={styles}>
                <Icon icon="codicon:organization" />
                <Translations text="COMMON.COMPANY" />
              </Box>
            </MenuItemStyled>

            <Divider sx={{ my: (theme) => `${theme.spacing(2)} !important` }} />

            <MenuItemStyled
              sx={{ p: 0 }}
              onClick={() => {
                handleDropdownClose('/settings');
              }}>
              <Box sx={styles}>
                <Icon icon="tabler:settings" />
                <Translations text="MENU.SETTINGS" />
              </Box>
            </MenuItemStyled>
          </>
        )}

        {user?.role === UserRoleEnum.MANAGEMENT && (
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              handleDropdownClose('/webhook');
            }}>
            <Box sx={styles}>
              <Icon icon="tabler:settings" />
              Webhook
            </Box>
          </MenuItemStyled>
        )}

        <MenuItemStyled
          sx={{ p: 0 }}
          onClick={() => {
            handleDropdownClose('/recommendation');
          }}>
          <Box sx={styles}>
            <Icon icon="carbon:recommend" />
            <Translations text="MENU.RECOMMENDED_EASYFIN" />
          </Box>
        </MenuItemStyled>

        {user?.role === UserRoleEnum.MANAGEMENT && (
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              handleDropdownClose('/activity');
            }}>
            <Box sx={styles}>
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 20 20">
                <path
                  fill="currentColor"
                  d="M3.25 6a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5M7 4.75A.75.75 0 0 1 7.75 4h9.5a.75.75 0 0 1 0 1.5h-9.5A.75.75 0 0 1 7 4.75M7.75 9a.75.75 0 0 0 0 1.5h9.5a.75.75 0 0 0 0-1.5zm4 5a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5zM4.5 9.75a1.25 1.25 0 1 1-2.5 0a1.25 1.25 0 0 1 2.5 0M7.25 16a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5"></path>
              </svg>
              <Translations text="COMMON.ACTIVITY" />
            </Box>
          </MenuItemStyled>
        )}
        {user?.role !== UserRoleEnum.MANAGEMENT && (
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              handleDropdownClose('/settings/activity');
            }}>
            <Box sx={styles}>
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 20 20">
                <path
                  fill="currentColor"
                  d="M3.25 6a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5M7 4.75A.75.75 0 0 1 7.75 4h9.5a.75.75 0 0 1 0 1.5h-9.5A.75.75 0 0 1 7 4.75M7.75 9a.75.75 0 0 0 0 1.5h9.5a.75.75 0 0 0 0-1.5zm4 5a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5zM4.5 9.75a1.25 1.25 0 1 1-2.5 0a1.25 1.25 0 0 1 2.5 0M7.25 16a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5"></path>
              </svg>
              <Translations text="COMMON.ACTIVITY" />
            </Box>
          </MenuItemStyled>
        )}

        <MenuItemStyled
          sx={{ p: 0 }}
          onClick={() => {
            toggleFullscreen();
            handleDropdownClose();
          }}>
          <Box sx={styles}>
            {!isFullscreen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M8 3v2H4v4H2V3zM2 21v-6h2v4h4v2zm20 0h-6v-2h4v-4h2zm0-12h-2V5h-4V3h6z"></path>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M18 7h4v2h-6V3h2zM8 9H2V7h4V3h2zm10 8v4h-2v-6h6v2zM8 15v6H6v-4H2v-2z"></path>
              </svg>
            )}
            {!isFullscreen ? 'Full screen' : 'Exist full screen'}
          </Box>
        </MenuItemStyled>
        <MenuItemStyled
          sx={{ p: 0 }}
          onClick={() => {
            handleDropdownClose('/ticket');
          }}>
          <Box sx={styles}>
            <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 512 512">
              <path d="M0 0h512v512H0z" fill="none" />
              <path
                fill="none"
                stroke="currentColor"
                stroke-miterlimit="10"
                stroke-width="32"
                d="M366.05 146a46.7 46.7 0 0 1-2.42-63.42a3.87 3.87 0 0 0-.22-5.26l-44.13-44.18a3.89 3.89 0 0 0-5.5 0l-70.34 70.34a23.6 23.6 0 0 0-5.71 9.24a23.66 23.66 0 0 1-14.95 15a23.7 23.7 0 0 0-9.25 5.71L33.14 313.78a3.89 3.89 0 0 0 0 5.5l44.13 44.13a3.87 3.87 0 0 0 5.26.22a46.69 46.69 0 0 1 65.84 65.84a3.87 3.87 0 0 0 .22 5.26l44.13 44.13a3.89 3.89 0 0 0 5.5 0l180.4-180.39a23.7 23.7 0 0 0 5.71-9.25a23.66 23.66 0 0 1 14.95-15a23.6 23.6 0 0 0 9.24-5.71l70.34-70.34a3.89 3.89 0 0 0 0-5.5l-44.13-44.13a3.87 3.87 0 0 0-5.26-.22a46.7 46.7 0 0 1-63.42-2.32Z"
              />
              <path
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-miterlimit="10"
                stroke-width="32"
                d="m250.5 140.44l-16.51-16.51m60.53 60.53l-11.01-11m55.03 55.03l-11-11.01m60.53 60.53l-16.51-16.51"
              />
            </svg>

            <Translations text="MENU.RAISE_TICKET" />
          </Box>
        </MenuItemStyled>

        <Divider sx={{ my: (theme) => `${theme.spacing(2)} !important` }} />

        <MenuItemStyled
          onClick={handleLogout}
          sx={{ py: 2, '& svg': { mr: 2, fontSize: '1.375rem' } }}>
          <Icon icon="tabler:logout" />
          <Translations text="COMMON.LOGOUT" />
        </MenuItemStyled>
      </Menu>
    </Fragment>
  );
};

export default UserDropdown;
