import { Avatar, Box, Divider, Paper, Skeleton } from '@mui/material';

const ActivityHistorySkeleton = ({ rows = 5 }) => {
  return (
    <Paper
      variant="outlined"
      sx={{
        overflow: 'hidden',
        borderRadius: 1
      }}>
      {/* Header */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '90px 70px 1fr',
          px: 2,
          py: 1,
          bgcolor: '#f7f7f7',
          borderBottom: 1,
          borderColor: 'divider'
        }}>
        <Skeleton width={55} height={24} />
        <Skeleton width={45} height={24} />
        <Skeleton width={150} height={24} />
      </Box>

      {Array.from({ length: rows }).map((_, index) => (
        <Box key={index}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '90px 70px 1fr',
              px: 2,
              py: 1.5,
              alignItems: 'flex-start'
            }}>
            {/* Date */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Skeleton variant="circular" width={18} height={18} />
              <Skeleton width={45} height={22} />
            </Box>

            {/* Avatar */}
            <Avatar sx={{ width: 28, height: 28 }}>
              <Skeleton variant="circular" width={28} height={28} />
            </Avatar>

            {/* Content */}
            <Box sx={{ width: '100%' }}>
              <Skeleton width="70%" height={22} />
              <Skeleton width="90%" height={18} />
              <Skeleton width="60%" height={18} />

              <Box sx={{ mt: 1 }}>
                <Skeleton width={220} height={18} />
                <Skeleton width={180} height={18} />
              </Box>
            </Box>
          </Box>

          {index !== rows - 1 && <Divider />}
        </Box>
      ))}
    </Paper>
  );
};

export default ActivityHistorySkeleton;
