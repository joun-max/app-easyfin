// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Component Import
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

const CardStatsHorizontal = props => {
  // ** Props
  const {icon, stats, title } = props.data

  return (
    <Card >{console.log(icon,stats)}
      <CardContent sx={{ gap: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <Typography as="h6" variant='h4' mb={3}>{stats}</Typography>
          <Typography as="p" variant='body2'>{title}</Typography>
        </Box>
        <CustomAvatar skin='light' color="primary" sx={{ width: 42, height: 42 }}>
          <Icon icon={icon} fontSize={24} />
        </CustomAvatar>
      </CardContent>
    </Card>
  )
}

export default CardStatsHorizontal
