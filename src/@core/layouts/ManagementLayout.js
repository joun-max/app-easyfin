// ** MUI Imports
import Fab from '@mui/material/Fab';
import AppBar from '@mui/material/AppBar';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiToolbar from '@mui/material/Toolbar';
import EasyFinLogo from '@/images/easyFin_logo.png';
// ** Icon Imports
import Icon from 'src/@core/components/icon';

// ** Theme Config Import
import themeConfig from 'src/configs/themeConfig';

// ** Components
import Customizer from 'src/@core/components/customizer';
import Footer from './components/shared-components/footer';
import Navigation from './components/horizontal/navigation';
import ScrollToTop from 'src/@core/components/scroll-to-top';
import styles from '@/styles/components/managementNav.module.css';
// ** Util Import
import { hexToRGBA } from '../utils/hex-to-rgba';
import { Link, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import AppBarContent from '@/layouts/components/horizontal/AppBarContent';
import ErrorBoundary from '@/services/ErrorBoundary';
import { usePathname } from 'next/navigation';
import Translations from '@/layouts/components/Translations';

const HorizontalLayoutWrapper = styled('div')({
  height: '100%',
  display: 'flex',
  ...(themeConfig.horizontalMenuAnimation && { overflow: 'clip' })
});

const MainContentWrapper = styled(Box)({
  flexGrow: 1,
  minWidth: 0,
  display: 'flex',
  minHeight: '100vh',
  flexDirection: 'column'
});

const Toolbar = styled(MuiToolbar)(({ theme }) => ({
  width: '100%',
  padding: `${theme.spacing(0, 6)} !important`,
  [theme.breakpoints.down('sm')]: {
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(4)
  },
  [theme.breakpoints.down('xs')]: {
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(2)
  }
}));

const ContentWrapper = styled('main')(({ theme }) => ({
  flexGrow: 1,
  width: '100%',
  padding: theme.spacing(6),
  transition: 'padding .25s ease-in-out',
  [theme.breakpoints.down('sm')]: {
    paddingLeft: theme.spacing(4),
    paddingRight: theme.spacing(4)
  }
}));

const LinkStyled = styled(Link)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
  marginRight: theme.spacing(8)
}));

const ManagementLayout = (props) => {
  // ** Props
  const {
    hidden,
    children,
    settings,
    scrollToTop,
    footerProps,
    saveSettings,
    contentHeightFixed,
    horizontalLayoutProps
  } = props;

  // ** Vars
  const { skin, appBar, navHidden, appBarBlur, contentWidth } = settings;
  const appBarProps = horizontalLayoutProps?.appBar?.componentProps;
  const userNavMenuContent = horizontalLayoutProps?.navMenu?.content;
  let userAppBarStyle = {};
  if (appBarProps && appBarProps.sx) {
    userAppBarStyle = appBarProps.sx;
  }
  const userAppBarProps = Object.assign({}, appBarProps);
  delete userAppBarProps.sx;

  const pathname = usePathname();

  const navItems = [
    {
      label: 'Dashboard',
      href: '/dashboard'
    },
    {
      label: <Translations text="MENU.SETTINGS" />,
      href: '/webhook'
    }
  ];

  return (
    <HorizontalLayoutWrapper className="layout-wrapper">
      <MainContentWrapper
        className="layout-content-wrapper"
        sx={{ ...(contentHeightFixed && { maxHeight: '100vh' }), xIndex: '1090 !important' }}>
        {/* Navbar (or AppBar) and Navigation Menu Wrapper */}
        <AppBar
          color="default"
          elevation={skin === 'bordered' ? 0 : 4}
          className="layout-navbar-and-nav-container"
          position={appBar === 'fixed' ? 'sticky' : 'static'}
          sx={{
            alignItems: 'center',
            color: 'text.primary',
            justifyContent: 'center',
            ...(appBar === 'static' && { zIndex: 8 }),
            ...(appBar === 'sticky' && { zIndex: 8 }),
            transition: 'border-bottom 0.2s ease-in-out',
            ...(appBarBlur && { backdropFilter: 'blur(6px)' }),
            backgroundColor: (theme) =>
              hexToRGBA(theme.palette.background.paper, appBarBlur ? 0.95 : 1),
            ...(skin === 'bordered' && {
              borderBottom: (theme) => `1px solid ${theme.palette.divider}`
            }),
            ...userAppBarStyle,
            zIndex: 8 // Ensure it is above the navigation menu
          }}
          {...userAppBarProps}>
          {/* Navbar / AppBar */}
          <Box
            className="layout-navbar"
            sx={{
              width: '100%',
              ...(navHidden
                ? {}
                : { borderBottom: (theme) => `1px solid ${theme.palette.divider}` })
            }}>
            <Toolbar
              className="navbar-content-container"
              sx={{
                mx: 'auto',
                ...(contentWidth === 'boxed' && {
                  '@media (min-width:1440px)': { maxWidth: 1440 }
                }),
                minHeight: (theme) => `${theme.mixins.toolbar.minHeight - 1}px !important`
              }}>
              <Stack direction="row" alignItems="center" gap={2} sx={{ width: '100%' }}>
                <Box flex={1}>
                  <Stack direction={'row'} alignItems={'center'} gap={4}>
                    {' '}
                    <Box padding={'8px 0'}>
                      <LinkStyled href="/dashboard">
                        <Image
                          src={EasyFinLogo}
                          width={300}
                          height={60}
                          alt="logo"
                          className="horizontal-nav-logo"
                        />
                      </LinkStyled>
                    </Box>
                    <Stack direction="row" alignItems="center" className={styles.navContainer}>
                      {navItems.map((item) => {
                        const isActive = pathname === item.href;

                        return (
                          <Box key={item.href} className={styles.navItemWrapper}>
                            <Link
                              href={item.href}
                              className={`${styles.navLink} ${
                                isActive ? styles.activeNavLink : ''
                              }`}>
                              <Typography variant="body2" className={styles.navText}>
                                {item.label}
                              </Typography>
                            </Link>
                          </Box>
                        );
                      })}
                    </Stack>
                  </Stack>
                </Box>
                <Box ml="auto">
                  <ErrorBoundary>
                    <AppBarContent settings={props.settings} />
                  </ErrorBoundary>
                </Box>
              </Stack>
            </Toolbar>
          </Box>
        </AppBar>
        {/* Content */}
        <ContentWrapper className="layout-page-content">
          <ContentWrapper
            sx={{
              ...(contentHeightFixed && { display: 'flex', overflow: 'hidden' }),
              ...(contentWidth === 'boxed' && {
                mx: 'auto',
                '@media (min-width:1440px)': { maxWidth: 1440 },
                '@media (min-width:1200px)': { maxWidth: '100%' }
              })
            }}>
            {children}
          </ContentWrapper>
        </ContentWrapper>

        {/* Footer */}
        <Footer {...props} footerStyles={footerProps?.sx} footerContent={footerProps?.content} />
        {/* Customizer */}
        {themeConfig.disableCustomizer || hidden ? null : <Customizer />}
        {/* Scroll to top button */}
        {scrollToTop ? (
          scrollToTop(props)
        ) : (
          <ScrollToTop className="mui-fixed">
            <Fab color="primary" size="small" aria-label="scroll back to top">
              <Icon icon="tabler:arrow-up" />
            </Fab>
          </ScrollToTop>
        )}
      </MainContentWrapper>
    </HorizontalLayoutWrapper>
  );
};

export default ManagementLayout;
