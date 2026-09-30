import React from 'react';
import { Box, Typography, Chip, LinearProgress, Stack } from '@mui/material';
import { PersonOutline, DescriptionOutlined, AssignmentOutlined } from '@mui/icons-material';
import Translations from '@/layouts/components/Translations';


const ComplitionOverview = () => {
  const fulfilled = 9;
  const total = 24;
  const progress = (fulfilled / total) * 100;

  return (
    <Box
      sx={{
        width: '100%',
        borderBottom: '1px solid #eee',
        px: 2,
        py: 3,
        bgcolor: '#fff'
      }}>
      {/* Top row */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
        {/* Left content */}
        <Box>
          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 600,
              lineHeight: 1.3,
              color: '#222'
            }}>
            <Translations text="PARTNER.NAME" />
          </Typography>

          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.4 }}>
            <Typography
              sx={{
                fontSize: 13,
                color: '#555'
              }}>
              <Translations text="PARTNER.UG" />
            </Typography>

            <Typography sx={{ fontSize: 13, color: '#999' }}>·</Typography>

            <Typography sx={{ fontSize: 13, color: '#555' }}>
              <Translations text="PARTNER.CREATED_AT" />
            </Typography>
          </Stack>
        </Box>

        {/* Progress */}
        <Box
          sx={{
            width: 200,
            textAlign: 'right'
          }}>
          <Typography
            sx={{
              fontSize: 20,
              fontWeight: 700,
              color: '#ef4444',
              lineHeight: 1
            }}>
            {progress} %
          </Typography>

          <Typography
            sx={{
              fontSize: 13,
              color: '#555',
              mt: 0.5
            }}>
            {fulfilled} / {total} <Translations text="PARTNER.REQUIREMENTS_FULFILLED" />
          </Typography>

          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              mt: 0.35,
              height: 5,
              borderRadius: 5,
              bgcolor: '#eee',
              '& .MuiLinearProgress-bar': {
                bgcolor: '#ef5b63',
                borderRadius: 5
              }
            }}
          />
        </Box>
      </Box>

      {/* Chips */}
      <Stack
        direction="row"
        spacing={0.75}
        flexWrap="wrap"
        sx={{
          mt: 2,
          rowGap: 0.5
        }}>
        {/* Broker */}
        <Chip
          icon={<PersonOutline sx={{ fontSize: 16 }} />}
          label={<Translations text="PARTNER.BROKER" />}
          size="small"
          sx={{
            height: 26,
            color: '#1976d2',
            border: '1px solid #90caf9',
            bgcolor: '#fff',
            fontSize: 12,
            '& .MuiChip-icon': {
              color: '#1976d2'
            }
          }}
        />

        {/* Active */}
        <Chip
          label={<Translations text="PARTNER.ACTIVE" />}
          size="small"
          sx={{
            height: 26,
            color: '#fff',
            bgcolor: '#22c55e',
            fontSize: 12,
            fontWeight: 500
          }}
        />

        {/* Contract */}
        <Chip
          label={<Translations text="PARTNER.CONTRACT" />}
          size="small"
          sx={{
            height: 26,
            color: '#333',
            bgcolor: '#fff',
            border: '1px solid #999',
            fontSize: 12
          }}
        />

        {/* Permission */}
        <Chip
          label={<Translations text="PARTNER.NO_PERMISSION" />}
          size="small"
          sx={{
            height: 26,
            color: '#f97316',
            bgcolor: '#fff',
            border: '1px solid #fb923c',
            fontSize: 12
          }}
        />

        {/* Open requirements */}
        <Chip
          icon={<AssignmentOutlined sx={{ fontSize: 16 }} />}
          label={<Translations text="PARTNER.OPEN_MANDATORY_EVIDENCE" />}
          size="small"
          sx={{
            height: 26,
            color: '#f97316',
            bgcolor: '#fff',
            border: '1px solid #fb923c',
            fontSize: 12,
            '& .MuiChip-icon': {
              color: '#f97316'
            }
          }}
        />
      </Stack>
    </Box>
  );
};

export default ComplitionOverview;
