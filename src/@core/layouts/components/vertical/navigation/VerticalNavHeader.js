// ** Next Import
import Link from 'next/link';

// ** MUI Imports
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import { styled, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Beaber from '@/images/icon.png';
import Logo from '@/images/logo.svg';
import Image from 'next/image';
// ** Custom Icon Import
import Icon from 'src/@core/components/icon';

// ** Configs
import themeConfig from 'src/configs/themeConfig';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { Skeleton } from '@mui/material';

// ** Styled Components
const MenuHeaderWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingRight: theme.spacing(4.5),
  transition: 'padding .25s ease-in-out',
  minHeight: theme.mixins.toolbar.minHeight
}));

const HeaderTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  lineHeight: '24px',
  fontSize: '1.375rem !important',
  color: theme.palette.text.primary,
  transition: 'opacity .25s ease-in-out, margin .25s ease-in-out'
}));

const LinkStyled = styled(Link)({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none'
});

const VerticalNavHeader = (props) => {
  // ** Props
  const {
    hidden,
    navHover,
    settings,
    saveSettings,
    collapsedNavWidth,
    toggleNavVisibility,
    navigationBorderWidth,
    menuLockedIcon: userMenuLockedIcon,
    navMenuBranding: userNavMenuBranding,
    menuUnlockedIcon: userMenuUnlockedIcon
  } = props;

  // ** Hooks & Vars
  const theme = useTheme();
  const { mode, navCollapsed } = settings;
  const menuCollapsedStyles = navCollapsed && !navHover ? { opacity: 0 } : { opacity: 1 };
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const menuHeaderPaddingLeft = () => {
    if (navCollapsed && !navHover) {
      if (userNavMenuBranding) {
        return 0;
      } else {
        return (collapsedNavWidth - navigationBorderWidth - 50) / 8;
      }
    } else {
      return 4.5;
    }
  };

  const conditionalColors = () => {
    if (mode === 'semi-dark') {
      return {
        '& .MuiTypography-root, & .MuiIconButton-root': {
          color: `rgba(${theme.palette.customColors.dark}, 0.87)`
        }
      };
    } else {
      return {
        '& .MuiTypography-root, & .MuiIconButton-root': {
          color: 'text.primary'
        }
      };
    }
  };
  const MenuLockedIcon = () =>
    userMenuLockedIcon || <Icon icon="line-md:arrow-close-left" width="1.2rem" height="1.2rem" />;
  const MenuUnlockedIcon = () =>
    userMenuUnlockedIcon || (
      <Icon icon="line-md:arrow-close-right" width="1.2rem" height="1.2rem" />
    );

  return (
    <MenuHeaderWrapper
      className="nav-header"
      sx={{ pl: menuHeaderPaddingLeft(), ...conditionalColors() }}>
      {userNavMenuBranding ? (
        userNavMenuBranding(props)
      ) : (
        <div style={{ position: 'relative', marginTop: '5px' }}>
          <LinkStyled href="/">
            {loading && (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
                height={60}
                sx={{ position: '', top: 0, left: 0 }}
              />
            )}
            {navCollapsed && !navHover ? (
              <Image
                src={user?.companyDetails?.Icon?.url ? user?.companyDetails?.Icon?.url : Beaber}
                width={50}
                height={50}
                alt="logo"
                onLoadingComplete={() => setLoading(false)}
                style={{
                  objectFit: 'contain',
                  opacity: loading ? 0 : 1,
                  transition: 'opacity 0.3s ease-in-out',
                  width: '90%',
                  height: 'auto',
                  maxHeight: '100px'
                }}
              />
            ) : (
              <Image
                unoptimized
                src={user?.companyDetails?.logo?.url ? user?.companyDetails?.logo?.url : Logo}
                width={50}
                height={50}
                alt="logo"
                onLoadingComplete={() => setLoading(false)}
                style={{
                  objectFit: 'contain',
                  opacity: loading ? 0 : 1,
                  transition: 'opacity 0.3s ease-in-out',
                  width: '90%',
                  height: 'auto',
                  maxHeight: '100px'
                }}
              />
            )}

            {/* <HeaderTitle
            variant="h6"
            sx={{ ...menuCollapsedStyles, ...(navCollapsed && !navHover ? {} : { ml: 2.5 }) }}>
            {themeConfig.templateName}
          </HeaderTitle> */}
          </LinkStyled>
        </div>
      )}

      {hidden ? (
        <IconButton
          disableRipple
          disableFocusRipple
          onClick={toggleNavVisibility}
          sx={{
            p: 0,
            backgroundColor: 'transparent !important',
            color: `${
              mode === 'semi-dark'
                ? `rbga(${theme.palette.customColors.dark}, 0.6)`
                : theme.palette.text.secondary
            } !important`
          }}>
          <Icon icon="tabler:x" fontSize="1.25rem" />
        </IconButton>
      ) : userMenuLockedIcon === null && userMenuUnlockedIcon === null ? null : (
        <IconButton
          disableRipple
          disableFocusRipple
          onClick={() => saveSettings({ ...settings, navCollapsed: !navCollapsed })}
          sx={{
            p: 0,
            backgroundColor: 'transparent !important',
            '& svg': {
              fontSize: '1.25rem',
              ...menuCollapsedStyles,
              ...(navCollapsed && !navHover ? { display: 'none' } : { display: 'blocks' }),
              transition: 'opacity .25s ease-in-out'
            }
          }}>
          {navCollapsed ? MenuUnlockedIcon() : MenuLockedIcon()}
        </IconButton>
      )}
    </MenuHeaderWrapper>
  );
};

export default VerticalNavHeader;
