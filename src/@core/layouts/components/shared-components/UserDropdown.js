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
import LocalServices from '@/services/LocalServices';
import Image from 'next/image';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import { FormControl, Select, Stack } from '@mui/material';
import CloseBtn from '@/views/components/atom/CloseBtn';
import { approveCompany, getCompanies } from '@/services/api/private';
import ApproveCompany from '@/views/pages/ApproveCompany';
import { ToastContainer } from 'react-toastify';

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
  const route = useRouter();
  // ** Props
  const { settings, isFullscreen, toggleFullscreen } = props;
  const [isImageError, setIsImageError] = useState(false); // Track image error
  const [openAP, setOpenAP] = useState(false);
  const [companySelected, setCompanySelected] = useState(null);
  const handleOpen = () => setOpenAP(true);
  const handleClose = () => setOpenAP(false);
  // ** States
  const [anchorEl, setAnchorEl] = useState(null);

  // ** Hooks
  const router = useRouter();
  const { logout } = useAuth();

  // ** Vars
  const { direction } = settings;

  const sendApprovalCompany = async () => {
    if (!setCompanySelected) return false;

    let res = await approveCompany({ userId: companySelected });
    if (res && res.success) {
      toast.success('CompanyApproved');
    } else {
      toast.error('Failed to approve compnay');
    }
  };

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

  const handleImageError = () => {
    setIsImageError(true); // Set error state to true when image fails
  };

  const accountType = (u) => {
    if (u?.roleData?.role === UserRoleEnum.PARTNER) {
      return 'Finanzmakler';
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
                  src={LocalServices.getServices('user')?.avatar?.url}
                  alt={LocalServices.getServices('user')?.avatar?.name}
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
                {accountType(user)}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Divider sx={{ my: (theme) => `${theme.spacing(2)} !important` }} />
        <Link href="/profile" style={{ display: 'block' }}>
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              handleDropdownClose();
              router.push('/profile');
            }}>
            <Box sx={styles}>
              <Icon icon="tabler:user-check" />
              My Profile
            </Box>
          </MenuItemStyled>
        </Link>
        {user?.role === UserRoleEnum.OWNER && (
          <Link href="/profile/company-details" style={{ display: 'block' }}>
            <MenuItemStyled
              sx={{ p: 0 }}
              onClick={() => {
                handleDropdownClose();
                router.push('/profile/company-details');
              }}>
              <Box sx={styles}>
                <Icon icon="ion:business-outline" />
                Unternehmen
              </Box>
            </MenuItemStyled>
          </Link>
        )}
        <Link href="/partner/workflow" style={{ display: 'block' }}>
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              router.push('/partner/workflow');
              handleDropdownClose();
            }}>
            <Box sx={styles}>
              <Icon icon="carbon:network-3" />
              Workflow
            </Box>
          </MenuItemStyled>
        </Link>
        <Link href="/companies" style={{ display: 'block' }}>
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              router.push('/companies');
              handleDropdownClose();
            }}>
            <Box sx={styles}>
              <Icon icon="codicon:organization" />
              Companies
            </Box>
          </MenuItemStyled>
        </Link>
        <Divider sx={{ my: (theme) => `${theme.spacing(2)} !important` }} />
        <Link href="/settings" style={{ display: 'block' }}>
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              router.push('/settings');
              handleDropdownClose();
            }}>
            <Box sx={styles}>
              <Icon icon="tabler:settings" />
              Settings
            </Box>
          </MenuItemStyled>
        </Link>
        <Link href="/recommendation" style={{ display: 'block' }}>
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              router.push('/recommendation');
              handleDropdownClose();
            }}>
            <Box sx={styles}>
              <Icon icon="carbon:recommend" />
              Recommend Easyfin to others
            </Box>
          </MenuItemStyled>
        </Link>
        <Link href="/settings/activity" style={{ display: 'block' }}>
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              handleDropdownClose();
            }}>
            <Box sx={styles}>
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 20 20">
                <path
                  fill="currentColor"
                  d="M3.25 6a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5M7 4.75A.75.75 0 0 1 7.75 4h9.5a.75.75 0 0 1 0 1.5h-9.5A.75.75 0 0 1 7 4.75M7.75 9a.75.75 0 0 0 0 1.5h9.5a.75.75 0 0 0 0-1.5zm4 5a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5zM4.5 9.75a1.25 1.25 0 1 1-2.5 0a1.25 1.25 0 0 1 2.5 0M7.25 16a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5"></path>
              </svg>
              Activities
            </Box>
          </MenuItemStyled>
        </Link>
        {router.query.ap && (
          <MenuItemStyled
            sx={{ p: 0 }}
            onClick={() => {
              handleOpen();
              handleDropdownClose();
            }}>
            <Box sx={styles}>
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 20 20">
                <path
                  fill="currentColor"
                  d="M3.25 6a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5M7 4.75A.75.75 0 0 1 7.75 4h9.5a.75.75 0 0 1 0 1.5h-9.5A.75.75 0 0 1 7 4.75M7.75 9a.75.75 0 0 0 0 1.5h9.5a.75.75 0 0 0 0-1.5zm4 5a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5zM4.5 9.75a1.25 1.25 0 1 1-2.5 0a1.25 1.25 0 0 1 2.5 0M7.25 16a1.25 1.25 0 1 0 0-2.5a1.25 1.25 0 0 0 0 2.5"></path>
              </svg>
              ApproveCompany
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
        {LocalServices.getServices('user')?.roleData?.role === 'OWNER' && (
          <Link href="/partner/new" style={{ display: 'block' }}>
            <MenuItemStyled
              sx={{ p: 0 }}
              onClick={() => {
                handleDropdownClose();
              }}>
              <Box sx={styles}>
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M21.71 8.71c1.25-1.25.68-2.71 0-3.42l-3-3c-1.26-1.25-2.71-.68-3.42 0L13.59 4H11C9.1 4 8 5 7.44 6.15L3 10.59v4l-.71.7c-1.25 1.26-.68 2.71 0 3.42l3 3c.54.54 1.12.74 1.67.74c.71 0 1.36-.35 1.75-.74l2.7-2.71H15c1.7 0 2.56-1.06 2.87-2.1c1.13-.3 1.75-1.16 2-2C21.42 14.5 22 13.03 22 12V9h-.59zM20 12c0 .45-.19 1-1 1h-1v1c0 .45-.19 1-1 1h-1v1c0 .45-.19 1-1 1h-4.41l-3.28 3.28c-.31.29-.49.12-.6.01l-2.99-2.98c-.29-.31-.12-.49-.01-.6L5 15.41v-4l2-2V11c0 1.21.8 3 3 3s3-1.79 3-3h7zm.29-4.71L18.59 9H11v2c0 .45-.19 1-1 1s-1-.55-1-1V8c0-.46.17-2 2-2h3.41l2.28-2.28c.31-.29.49-.12.6-.01l2.99 2.98c.29.31.12.49.01.6"></path>
                </svg>
                Add partner
              </Box>
            </MenuItemStyled>
          </Link>
        )}

        <Divider sx={{ my: (theme) => `${theme.spacing(2)} !important` }} />

        <MenuItemStyled
          onClick={handleLogout}
          sx={{ py: 2, '& svg': { mr: 2, fontSize: '1.375rem' } }}>
          <Icon icon="tabler:logout" />
          Logout
        </MenuItemStyled>
      </Menu>
      <MuiDrawer open={openAP} onClose={handleClose}>
        <Stack direction="row" alignItems={'center'} justifyContent={'space-between'}>
          <Box>
            <Typography as="p" variant="label1">
              Approve Company
            </Typography>
          </Box>
          <Box>
            <CloseBtn close={handleClose} />
          </Box>
        </Stack>

        <Box my={5}>
          <ApproveCompany close={handleClose} />
        </Box>
      </MuiDrawer>
    </Fragment>
  );
};

export default UserDropdown;
