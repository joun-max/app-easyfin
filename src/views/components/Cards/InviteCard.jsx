import { StyledBox } from '@/@core/components/styledComponents';
import {
  Stack,
  Typography,
  Box,
  Divider,
  Button,
  useTheme,
  CircularProgress,
  Backdrop
} from '@mui/material';
import Image from 'next/image';
import React, { useState } from 'react';
import Building from '@/images/icons/biBuildings.png';
import { toast } from 'react-toastify';
import { acceptInvite, rejectInvite } from '@/services/api/private';
import { useRouter } from 'next/router';

const InviteCard = ({ invite, reload }) => {
  const route = useRouter();
  const theme = useTheme();
  const [loading, setLoading] = useState(false);

  const [isImageError, setIsImageError] = React.useState(false); // Track image error
  const handleImageError = () => {
    setIsImageError(true); // Set error state to true when image fails
  };

  const accept = async (ikey) => {
    setLoading(true);
    try {
      let res = await acceptInvite({ inviteId: ikey });

      if (res && res.success) {
        setLoading(false);
        route.push('/companies/onboarding');
      } else {
        setLoading(false);

        toast.error('Failed to accept invite');
      }
    } catch (error) {
      setLoading(false);

      console.error(error);
      toast.error('Somting went wrong');
    }
  };

  const reject = async (ikey) => {
    setLoading(true);
    try {
      let res = await rejectInvite({ inviteId: ikey });

      if (res && res.success) {
        setLoading(false);
        reload((prev) => !prev);
      } else {
        setLoading(false);

        toast.error('Failed to reject invite');
      }
    } catch (error) {
      setLoading(false);

      console.error(error);
      toast.error('Somting went wrong');
    }
  };

  return (
    <StyledBox sx={{ position: 'relative' }}>
      {!invite.accepted && !invite.declined && (
        <Box sx={{ position: 'absolute', right: '10px', top: '10px' }}>
          <Typography
            as="p"
            variant="label2"
            sx={{
              background: theme.palette.info.main,
              color: theme.palette.common.black,
              borderRadius: '5px',
              padding: '5px 12px'
            }}>
            New
          </Typography>
        </Box>
      )}
      {invite.accepted && !invite.declined && (
        <Box sx={{ position: 'absolute', right: '10px', top: '10px' }}>
          <Typography
            color={'success'}
            as="p"
            variant="label2"
            sx={{
              background: theme.palette.success.main,
              color: theme.palette.common.white,
              borderRadius: '5px',
              padding: '5px 12px'
            }}>
            Accepted
          </Typography>
        </Box>
      )}
      {!invite.accepted && invite.declined && (
        <Box sx={{ position: 'absolute', right: '10px', top: '10px' }}>
          <Typography
            color={'error'}
            as="p"
            variant="label2"
            sx={{
              background: theme.palette.error.main,
              color: theme.palette.common.white,
              borderRadius: '5px',
              padding: '5px 12px'
            }}>
            Declined
          </Typography>
        </Box>
      )}

      <Box>
        <Stack direction="column" justifyContent={'center'} alignItems="center" gap={4}>
          <Box>
            <StyledBox className="rounded">
              {!isImageError ? (
                <>
                  {
                    <Image
                      src={invite?.organization?.orgId?.companyLogo?.url}
                      alt="Profile pic"
                      fill={1}
                      style={{ objectFit: 'contain' }}
                      onError={handleImageError} // Trigger error handler
                    />
                  }
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="4.0em"
                    height="4.0em"
                    viewBox="0 0 16 16">
                    <g fill="currentColor">
                      <path d="M14.763.075A.5.5 0 0 1 15 .5v15a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5V14h-1v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V10a.5.5 0 0 1 .342-.474L6 7.64V4.5a.5.5 0 0 1 .276-.447l8-4a.5.5 0 0 1 .487.022M6 8.694L1 10.36V15h5zM7 15h2v-1.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5V15h2V1.309l-7 3.5z"></path>
                      <path d="M2 11h1v1H2zm2 0h1v1H4zm-2 2h1v1H2zm2 0h1v1H4zm4-4h1v1H8zm2 0h1v1h-1zm-2 2h1v1H8zm2 0h1v1h-1zm2-2h1v1h-1zm0 2h1v1h-1zM8 7h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zM8 5h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zm0-2h1v1h-1z"></path>
                    </g>
                  </svg>
                </>
              )}
            </StyledBox>
          </Box>
          <Box>
            <Typography as="p" variant="body1" textTransform="capitalize">
              {invite?.invitedBy?.firstName ?? 'John'} {invite?.invitedBy?.lastName ?? 'Doe'}
            </Typography>
          </Box>
          <Box>
            <Typography as="p" variant="body2">
              Owner
            </Typography>
          </Box>
        </Stack>
      </Box>
      <Divider sx={{ margin: '10px 0', borderWidth: '1px', borderColor: '#bbb' }} />
      <Box mt={5}>
        {/* <Typography as="h6" variant="h5">
          Details
        </Typography>
        <Divider sx={{ margin: '10px 0', borderWidth: '1px', borderColor: '#bbb' }} /> */}

        <Box>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            <li
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'start',
                justifyContent: 'space-between',
                marginBottom: '5px'
              }}>
              <Box>
                <Typography as="p" mr={2} fontSize={'15px'}>
                  Org. Name
                </Typography>
              </Box>
              <Box
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textAlign: 'right'
                }}>
                <Typography as="span" fontWeight={600} fontSize={'15px'}>
                  {invite?.organization?.orgId?.orgName ?? '---'}
                </Typography>
              </Box>
            </li>
            <li
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'start',
                justifyContent: 'space-between',
                marginBottom: '5px'
              }}>
              <Box>
                <Typography as="p" mr={2} fontSize={'15px'}>
                  E-mail
                </Typography>
              </Box>
              <Box
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textAlign: 'right'
                }}>
                <Typography as="span" fontWeight={600} fontSize={'15px'}>
                  {invite?.organization?.orgId?.email ?? '---'}
                </Typography>
              </Box>
            </li>
            <li
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'start',
                justifyContent: 'space-between',
                marginBottom: '5px'
              }}>
              <Box>
                <Typography as="p" mr={2} fontSize={'15px'}>
                  Contact
                </Typography>
              </Box>
              <Box
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textAlign: 'right'
                }}>
                <Typography as="span" fontWeight={600} fontSize={'15px'}>
                  {invite?.organization?.orgId?.phone ?? '---'}
                </Typography>
              </Box>
            </li>
            <li
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'start',
                justifyContent: 'space-between',
                marginBottom: '5px'
              }}>
              <Box>
                <Typography as="p" mr={2} fontSize={'15px'}>
                  Address
                </Typography>
              </Box>
              <Box
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textAlign: 'right'
                }}>
                <Typography as="span" fontWeight={600} fontSize={'15px'}>
                  {invite?.organization?.orgId?.address ?? '---'}
                </Typography>
              </Box>
            </li>
          </ul>
        </Box>
        {!invite.accepted && !invite.declined && (
          <Stack direction="row" alignItems="center" justifyContent="center" gap={5} mt={5}>
            <Button variant="contained" size="small" onClick={() => accept(invite.inviteKey)}>
              Accept{' '}
            </Button>
            <Button
              variant="contained"
              size="small"
              color="error"
              onClick={() => reject(invite.inviteKey)}>
              Reject{' '}
            </Button>
          </Stack>
        )}
      </Box>
      <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop>
    </StyledBox>
  );
};

export default InviteCard;
