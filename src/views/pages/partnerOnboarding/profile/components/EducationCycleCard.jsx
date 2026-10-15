import { Box, Paper, Typography, Stack, Chip, Button, LinearProgress } from '@mui/material';

export default function EducationCycleCard({ records = [], onBookProof }) {
  const targetHours = 20;

  const completedHours = records.reduce((total, record) => total + Number(record.hours || 0), 0);

  const progress = Math.min((completedHours / targetHours) * 100, 100);

  return (
    <Paper elevation={1} sx={{ p: 1.5, mb: 1.5, borderRadius: 1 }}>
      <Typography fontSize={14} fontWeight={700}>
        § 34c No. 3b · Construction supervisor
      </Typography>

      <Typography fontSize={14} color="text.secondary">
        20 hours every 3 calendar years · Section 15 MaBV (Continuing Education)
      </Typography>

      <Box
        sx={{
          mt: 0.5,
          px: 1.25,
          py: 0.75,
          bgcolor: '#fffbec',
          borderLeft: '3px solid #e5ad00',
          borderRadius: 1
        }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={1}>
          <Typography fontSize={14} minWidth={95}>
            2026-2028
          </Typography>

          <Chip
            label="ongoing"
            size="small"
            sx={{
              height: 23,
              bgcolor: '#00b6c7',
              color: '#fff',
              fontSize: 11,
              fontWeight: 700
            }}
          />

          <Chip
            label={`${completedHours} / ${targetHours} h`}
            size="small"
            sx={{
              height: 23,
              bgcolor: '#ff9b40',
              color: '#fff',
              fontSize: 11,
              fontWeight: 700
            }}
          />

          <Box flex={1} width="100%">
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 5,
                borderRadius: 3,
                bgcolor: '#eee',
                '& .MuiLinearProgress-bar': {
                  bgcolor: '#ff9b40'
                }
              }}
            />
          </Box>

          <Button size="small" onClick={onBookProof} sx={{ textTransform: 'none', fontSize: 12 }}>
            Book proof
          </Button>
        </Stack>

        <Typography fontSize={14} color="text.disabled" sx={{ mt: 0.5 }}>
          {completedHours > 0
            ? `${completedHours} hours recorded for this cycle.`
            : 'No proof booked on this window.'}
        </Typography>
      </Box>
    </Paper>
  );
}
