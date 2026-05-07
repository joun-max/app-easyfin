import React from 'react';
import { Box, Card, Grid, Skeleton, Stack } from '@mui/material';

export default function OverViewSkeleton() {
  return (
    <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" mb={4}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Skeleton variant="rectangular" width={24} height={24} />
          <Skeleton variant="text" width={120} height={24} />
        </Stack>

        <Skeleton variant="text" width={60} height={24} />
      </Stack>

      {/* Content */}
      <Grid container spacing={3}>
        {/* LEFT SIDE */}
        <Grid item xs={12} md={6}>
          <Stack gap={2}>
            <Skeleton variant="text" width={100} height={28} />

            <Skeleton variant="text" width={80} />
            <Skeleton variant="text" width="90%" />
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="60%" />

            {/* Chips / Tags */}
            <Stack direction="row" gap={3} mt={2}>
              <Skeleton variant="rounded" width={140} height={36} />
              <Skeleton variant="rounded" width={80} height={36} />
            </Stack>
          </Stack>
        </Grid>

        {/* RIGHT SIDE */}
        <Grid item xs={12} md={6}>
          <Stack gap={4}>
            <Box>
              <Skeleton variant="text" width={100} />
              <Skeleton variant="text" width={120} />
            </Box>

            <Box>
              <Skeleton variant="text" width={140} />
              <Skeleton variant="text" width={100} />
            </Box>

            <Box>
              <Skeleton variant="text" width={100} />
              <Skeleton variant="text" width={80} />
            </Box>

            <Box>
              <Skeleton variant="text" width={100} />
              <Skeleton variant="text" width={120} />
            </Box>
          </Stack>
        </Grid>
      </Grid>

      {/* Bottom Section */}
      <Box mt={3}>
        <Stack direction="row" justifyContent="space-between" mb={2}>
          <Skeleton variant="text" width={100} />
          <Skeleton variant="rounded" width={80} height={36} />
        </Stack>

        {/* Progress Bar */}
        <Box display="flex" alignItems="center" gap={3}>
          <Skeleton variant="rectangular" width={24} height={24} />
          <Skeleton variant="text" width={20} />
          <Skeleton variant="rounded" width="60%" height={10} />
        </Box>
      </Box>
    </Card>
  );
}
