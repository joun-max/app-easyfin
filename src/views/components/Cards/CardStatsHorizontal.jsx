// ** MUI Imports
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

// ** Custom Component Import
import Icon from 'src/@core/components/icon';
import CustomAvatar from 'src/@core/components/mui/avatar';

const CardStatsHorizontal = (props) => {
  // ** Props
  const { icon, stats, title } = props.data;

  return (
    <Card>
      <CardContent
        sx={{
          gap: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem !important'
        }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <Typography as="h6" variant="h4" mb={2}>
            {stats}
          </Typography>
          <Typography as="p" variant="body2">
            {title}
          </Typography>
        </Box>
        <CustomAvatar skin="light" color="primary" sx={{ width: 35, height: 35 }}>
          <Icon icon={icon} fontSize={20} />
        </CustomAvatar>
      </CardContent>
    </Card>
  );
};

export default CardStatsHorizontal;
