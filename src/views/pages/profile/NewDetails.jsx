import { Box, Grid, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import React from 'react';
import DefaultProfile from '@/images/default/defaultProfile.png';
import moment from '@/utils/momentWithLocale';

const NewDetails = ({ user }) => {
  return (
    <>
      {console.log('USER', user)}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={3}></Grid>
        <Grid item xs={12} sm={9}>
          <Box sx={{ border: '1px solid #ccc', borderRadius: '4px' }}>
            <Stack direction="row" alignItems={'center'} spacing={5} padding={8}>
              <Box
                display={'flex'}
                justifyContent="center"
                alignItems="center"
                sx={{
                  borderRadius: '50%',
                  overflow: 'hidden',
                  width: 80,
                  height: 80,
                  border: '1px solid #ccc'
                }}>
                <Image
                  src={
                    user?.partnerPicture?.viewUrl &&
                    ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                      user?.partnerPicture?.fileType
                    )
                      ? user?.partnerPicture?.viewUrl
                      : DefaultProfile
                  }
                  alt="Description"
                  width={80}
                  height={80}
                  style={{ borderRadius: '50%', objectFit: 'contain' }}
                  loading="lazy"
                />
              </Box>
              <Box>
                <Typography as="p" variant="h5">
                  {user?.firstName} {user?.lastName}
                </Typography>
                <Typography as="p" variant="label3" fontWeight={400}>
                  {user?.email}
                </Typography>
              </Box>
            </Stack>
            <Box sx={{ borderTop: '1px solid #ccc', padding: 2 }}>
              <Stack direction="row" justifyContent={'space-between'} alignItems="center">
                <Box>
                  <Stack direction="row" gap={3}>
                    <Box>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={18}
                        height={18}
                        viewBox="0 0 1024 1024">
                        <path
                          fill="currentColor"
                          d="m960 95.888l-256.224.001V32.113c0-17.68-14.32-32-32-32s-32 14.32-32 32v63.76h-256v-63.76c0-17.68-14.32-32-32-32s-32 14.32-32 32v63.76H64c-35.344 0-64 28.656-64 64v800c0 35.343 28.656 64 64 64h896c35.344 0 64-28.657 64-64v-800c0-35.329-28.656-63.985-64-63.985m0 863.985H64v-800h255.776v32.24c0 17.679 14.32 32 32 32s32-14.321 32-32v-32.224h256v32.24c0 17.68 14.32 32 32 32s32-14.32 32-32v-32.24H960zM736 511.888h64c17.664 0 32-14.336 32-32v-64c0-17.664-14.336-32-32-32h-64c-17.664 0-32 14.336-32 32v64c0 17.664 14.336 32 32 32m0 255.984h64c17.664 0 32-14.32 32-32v-64c0-17.664-14.336-32-32-32h-64c-17.664 0-32 14.336-32 32v64c0 17.696 14.336 32 32 32m-192-128h-64c-17.664 0-32 14.336-32 32v64c0 17.68 14.336 32 32 32h64c17.664 0 32-14.32 32-32v-64c0-17.648-14.336-32-32-32m0-255.984h-64c-17.664 0-32 14.336-32 32v64c0 17.664 14.336 32 32 32h64c17.664 0 32-14.336 32-32v-64c0-17.68-14.336-32-32-32m-256 0h-64c-17.664 0-32 14.336-32 32v64c0 17.664 14.336 32 32 32h64c17.664 0 32-14.336 32-32v-64c0-17.68-14.336-32-32-32m0 255.984h-64c-17.664 0-32 14.336-32 32v64c0 17.68 14.336 32 32 32h64c17.664 0 32-14.32 32-32v-64c0-17.648-14.336-32-32-32"></path>
                      </svg>
                    </Box>
                    <Box>
                      <Typography as="p" variant="label3" fontWeight={400}>
                        {user?.dob ? moment(user?.dob).format('LL') : '-'}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
                <Box></Box>
                <Box></Box>
              </Stack>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </>
  );
};

export default NewDetails;
