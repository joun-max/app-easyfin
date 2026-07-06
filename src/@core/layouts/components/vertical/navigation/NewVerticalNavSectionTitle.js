// ** MUI Imports
import { styled } from '@mui/material/styles';
import MuiListSubheader from '@mui/material/ListSubheader';
import { Box, Divider, Typography } from '@mui/material';

// ** Icon Imports
import Icon from 'src/@core/components/icon';

// ** Custom Components Imports
import Translations from 'src/layouts/components/Translations';
import CanViewNavSectionTitle from 'src/layouts/components/acl/CanViewNavSectionTitle';

// ** Styled Components
const ListSubheader = styled((props) => <MuiListSubheader component="li" {...props} />)(
  ({ theme }) => ({
    lineHeight: 1,
    display: 'flex',
    position: 'static',
    marginTop: theme.spacing(3.5),
    paddingTop: theme.spacing(1.5),
    backgroundColor: 'transparent',
    paddingBottom: theme.spacing(1.5),
    transition: 'padding-left .25s ease-in-out'
  })
);

const TypographyHeaderText = styled(Typography)({
  fontSize: '0.75rem',
  lineHeight: 'normal',
  letterSpacing: '0.21px',
  textTransform: 'uppercase'
});

const NewVerticalNavSectionTitle = (props) => {
  // ** Props
  const { item, navHover, settings, collapsedNavWidth, navigationBorderWidth } = props;

  // ** Vars
  const { mode, navCollapsed } = settings;

  return (
    <CanViewNavSectionTitle navTitle={item}>
      {navCollapsed && !navHover ? (
        // <Icon icon="tabler:separator" />
        <Divider />
      ) : (
        <MenuSectionTitle title={item?.sectionTitle} />
      )}
    </CanViewNavSectionTitle>
  );
};

export default NewVerticalNavSectionTitle;

const MenuSectionTitle = ({ title }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      pr: 2,
      pl: 4,
      pt: 1.25,
      pb: 0.5
    }}>
    <Typography
      component="span"
      sx={{
        fontSize: '9px',
        fontWeight: 800,
        color: '#9E9E9E',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        flexShrink: 0
      }}>
      {title}
    </Typography>

    <Box
      sx={{
        flex: '1 1 0%',
        height: '1px',
        bgcolor: 'grey.100'
      }}
    />
  </Box>
);
