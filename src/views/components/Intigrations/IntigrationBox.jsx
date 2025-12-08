import { Box, Button, Chip, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

const IntigrationBox = ({
  loading = false,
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
        <Box sx={{ maxWidth: '250px' }}>
          <Image
            src={intigrationImage}
            width={200}
            height={200}
            alt="intigration image"
            style={{ width: '100%', height: 'auto' }}
          />
        </Box>
        <Box marginLeft={'auto'}>
          <Link href={link ? link : '#'} prefetch={false}>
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
                {loading ? (
                  <>
                    <CircularProgress size={18} />
                  </>
                ) : (
                  <>
                    {active ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={19}
                        height={19}
                        style={{ marginRight: '8px' }}
                        viewBox="0 0 2048 2048">
                        <path
                          fill="currentColor"
                          d="M1792 256v1792H256V256h512q0-53 20-99t55-82t81-55t100-20q53 0 99 20t82 55t55 81t20 100zM640 512h768V384h-256V256q0-27-10-50t-27-40t-41-28t-50-10q-27 0-50 10t-40 27t-28 41t-10 50v128H640zm1024-128h-128v256H512V384H384v1536h1280zM768 896h768v128H768zm0 384h768v128H768zm0 384h768v128H768zM512 896h128v128H512zm0 384h128v128H512zm0 384h128v128H512z"></path>
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={19}
                        height={19}
                        style={{ marginRight: '8px' }}
                        viewBox="0 0 24 24">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          d="M10 21c-2.5 2.5-5 2-7 0s-2.5-4.5 0-7l3-3l7 7zm4-18c2.5-2.5 5-2 7.001 0s2.499 4.5 0 7l-3 3L11 6zm-3 7l-2.5 2.5zm3 3l-2.5 2.5z"></path>
                      </svg>
                    )}

                    {active ? 'Ansicht' : 'Connect'}
                  </>
                )}
              </Button>
            </Link>
          </Box>
          <Box ml="auto">
            {!loading && (
              <Chip
                color={active ? 'success' : 'warning'}
                label={active ? 'Active' : 'In-active'}
                size="small"
                sx={{ borderRadius: '5px' }}
              />
            )}
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};

export default IntigrationBox;
