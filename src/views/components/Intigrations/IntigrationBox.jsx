import { Box, Button, Chip, Divider, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

const IntigrationBox = ({
  intigrationImage,
  active,
  intigrationTitle,
  intigrationContent,
  link
}) => {
  return (
    <Box
      sx={{
        boxShadow: 8,
        display: 'flex',
        flexDirection: 'column',
        height: '350px'
      }}>
      <Stack direction="row" alignItems="center" gap={5} sx={{ padding: '18px 25px 8px 25px' }}>
        <Box>
          <Image
            src={intigrationImage}
            width={100}
            height={100}
            alt="intigration image"
            style={{ width: '100%', height: 'auto' }}
          />
        </Box>
        <Box marginLeft={'auto'}>
          <Link href={link ? link : '#'}>
            <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 16 16">
              <path
                fill="currentColor"
                d="M15 1.31a.5.5 0 0 0-.461-.309h-4a.5.5 0 0 0 0 1h2.79l-7.15 7.15a.5.5 0 0 0 .707.707l7.15-7.15v2.79a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-.038-.188z"></path>
              <path
                fill="currentColor"
                d="M3.5 3A2.5 2.5 0 0 0 1 5.5v7A2.5 2.5 0 0 0 3.5 15h7a2.5 2.5 0 0 0 2.5-2.5v-5a.5.5 0 0 0-1 0v5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 2 12.5v-7A1.5 1.5 0 0 1 3.5 4h5a.5.5 0 0 0 0-1z"></path>
            </svg>
          </Link>
        </Box>
      </Stack>
      <Box sx={{ padding: '18px 25px' }}>
        <Typography as="h6" variant="h6" mb={3}>
          {intigrationTitle}
        </Typography>
        <Typography as="p">{intigrationContent}</Typography>
      </Box>

      <Box sx={{ padding: '18px 25px', borderTop: '1px solid #d5d5d5', marginTop: 'auto' }}>
        <Stack direction="row" alignItems="center">
          <Box>
            <Link href={link ? link : '#'}>
              <Button variant="outlined" size="small">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={19}
                  height={19}
                  style={{ marginRight: '8px' }}
                  viewBox="0 0 20 20">
                  <path
                    fill="currentColor"
                    d="M4 4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h5v-4.5a1.5 1.5 0 0 1 2.56-1.06l5 5q.171.17.276.378A2 2 0 0 0 18 13V6a2 2 0 0 0-2-2zm6.854 6.147A.5.5 0 0 0 10 10.5v7a.5.5 0 0 0 .91.287l1.571-2.245l2.943.452a.5.5 0 0 0 .43-.848zM11 15.914v-4.207l3.066 3.067l-1.74-.268a.5.5 0 0 0-.486.207z"></path>
                </svg>
                Connect
              </Button>
            </Link>
          </Box>
          <Box ml="auto">
            <Chip
              color={active ? 'success' : 'warning'}
              label={active ? 'Active' : 'In-active'}
              size="small"
              sx={{ borderRadius: '5px' }}
            />
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};

export default IntigrationBox;
