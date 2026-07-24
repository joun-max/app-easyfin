import { useAuth } from '@/hooks/useAuth';
import { Avatar, Box, Divider, IconButton, Stack, Typography, Skeleton } from '@mui/material';
import DefaultProfile from '@/images/default/defaultProfile.png';
import Image from 'next/image';
import { formatAddress, formatAddress2, formatPhoneNumber, salutation } from '@/utils/hepler';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import moment from '@/utils/momentWithLocale';
export default function ProfileHeader({ profileData, user, profileId, role, loading }) {
  const { user: profile } = useAuth();
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 2,
          padding: '1rem',
          flexWrap: 'wrap'
        }}>
        {/* Avatar */}
        <Box sx={{ position: 'relative', flexShrink: 0 }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              fontSize: 20,
              fontWeight: 800,
              border: '2px solid',
              borderColor: 'divider'
              // background: 'linear-gradient(135deg, #cce8fb, #1A83CB)'
            }}>
            <Image
              src={
                profileData?.partnerPicture?.viewUrl &&
                ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                  profileData?.partnerPicture?.fileType
                )
                  ? profileData?.partnerPicture?.viewUrl
                  : DefaultProfile
              }
              fill={1}
              size={150}
              alt={'Profile picture'}
              style={{ padding: '6px', objectFit: 'contain' }}
            />
          </Avatar>
        </Box>

        {/* User Details */}
        <Box
          sx={{
            flex: 1,
            minWidth: 220
          }}>
          <Typography
            sx={{
              fontSize: 19,
              fontWeight: 800,
              color: 'text.primary'
            }}>
            {profileData?.gender ? salutation(profileData?.gender) : ''} {user?.name}
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, fontSize: '14px' }}>
            <Typography as="span" textTransform={'capitalize'} color="inherit">
              {role ? role.toLowerCase() : ''}
            </Typography>{' '}
            {user?.companyDetails?.name ? `· ${user?.companyDetails?.name} ·` : ''} Partner-ID{' '}
            {profileData?.partnerId}
          </Typography>

          {/* {profileData?.phoneNumber && (
            <Stack direction={'row'} gap={2} mb={2} mt={2} alignItems={'center'}>
              <Box>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18px"
                  height="18px"
                  viewBox="0 0 24 24">
                  <path d="M0 0h24v24H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="m19.23 15.26l-2.54-.29a1.99 1.99 0 0 0-1.64.57l-1.84 1.84a15.05 15.05 0 0 1-6.59-6.59l1.85-1.85c.43-.43.64-1.03.57-1.64l-.29-2.52a2 2 0 0 0-1.99-1.77H5.03c-1.13 0-2.07.94-2 2.07c.53 8.54 7.36 15.36 15.89 15.89c1.13.07 2.07-.87 2.07-2v-1.73c.01-1.01-.75-1.86-1.76-1.98"
                  />
                </svg>
              </Box>
              <Link href={`tel:${profileData?.phoneNumber}`} hover="underline">
                <Typography variant="body2" color="primary" sx={{ mt: 0.25 }}>
                  {profileData?.phoneNumber ? formatPhoneNumber(profileData?.phoneNumber) : ''}
                </Typography>
              </Link>
            </Stack>
          )}

          {profileData?.fax && (
            <Stack direction={'row'} gap={2} mb={2} alignItems={'center'}>
              <Box>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18px"
                  height="18px"
                  viewBox="0 0 24 24">
                  <path d="M0 0h24v24H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M8 20V4h10v5h1q1.25 0 2.125.875T22 12v8zm-3.5 1q1.05 0 1.775-.725T7 18.5v-8q0-1.05-.725-1.775T4.5 8t-1.775.725T2 10.5v8q0 1.05.725 1.775T4.5 21M10 9h6V6h-6zm6.713 4.713Q17 13.425 17 13t-.288-.712T16 12t-.712.288T15 13t.288.713T16 14t.713-.288m3 0Q20 13.426 20 13t-.288-.712T19 12t-.712.288T18 13t.288.713T19 14t.713-.288m-3 3Q17 16.426 17 16t-.288-.712T16 15t-.712.288T15 16t.288.713T16 17t.713-.288m3 0Q20 16.426 20 16t-.288-.712T19 15t-.712.288T18 16t.288.713T19 17t.713-.288M10 17h4v-5h-4z"
                  />
                </svg>
              </Box>
              <Link href={`tel:${profileData?.fax}`} hover="underline">
                <Typography variant="body2" color="primary" sx={{ mt: 0.25 }}>
                  {profileData?.fax ? formatPhoneNumber(profileData?.fax) : ''}
                </Typography>
              </Link>
            </Stack>
          )}

          <Stack direction={'row'} gap={2} mb={2} alignItems={'center'}>
            <Box>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18px"
                height="18px"
                viewBox="0 0 36 36">
                <path d="M0 0h36v36H0z" fill="none" />
                <path
                  fill="currentColor"
                  d="M32.33 6a2 2 0 0 0-.41 0h-28a2 2 0 0 0-.53.08l14.45 14.39Z"
                  class="clr-i-solid clr-i-solid-path-1"
                />
                <path
                  fill="currentColor"
                  d="m33.81 7.39l-14.56 14.5a2 2 0 0 1-2.82 0L2 7.5a2 2 0 0 0-.07.5v20a2 2 0 0 0 2 2h28a2 2 0 0 0 2-2V8a2 2 0 0 0-.12-.61M5.3 28H3.91v-1.43l7.27-7.21l1.41 1.41Zm26.61 0h-1.4l-7.29-7.23l1.41-1.41l7.27 7.21Z"
                  class="clr-i-solid clr-i-solid-path-2"
                />
                <path fill="none" d="M0 0h36v36H0z" />
              </svg>
            </Box>
            <Link href={`mailto:${user?.email}`} hover="underline">
              <Typography variant="body2" color="primary" sx={{ mt: 0.25 }}>
                {user?.email}
              </Typography>
            </Link>
          </Stack>
          <Stack direction={'row'} gap={2} mb={2} alignItems={'center'}>
            <Box>
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <path
                  fill="currentColor"
                  d="M12 11.5A2.5 2.5 0 0 1 9.5 9A2.5 2.5 0 0 1 12 6.5A2.5 2.5 0 0 1 14.5 9a2.5 2.5 0 0 1-2.5 2.5M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7"
                />
              </svg>
            </Box>
            <Link href={`mailto:${user?.email}`} hover="underline">
              <Typography variant="body2" color="primary" sx={{ mt: 0.25 }}>
                {formatAddress2({
                  address1: profileData?.address?.building,
                  street: profileData?.address?.street,
                  city: profileData?.address?.city,
                  zipCode: profileData?.address?.zipCode,
                  country: profileData?.address?.country
                })}
              </Typography>
            </Link>
          </Stack> */}
        </Box>

        {/* Completion */}
        {profile?.roleData?.profileCompletion && profile?.roleData?.profileCompletion?.filled && (
          <Box
            sx={{
              textAlign: {
                xs: 'left',
                sm: 'right'
              },
              width: {
                xs: '100%',
                sm: 'auto'
              }
            }}>
            <Typography
              color="primary"
              sx={{
                fontSize: 34,
                fontWeight: 800,

                lineHeight: 1
              }}>
              {Math.floor(profile?.roleData?.profileCompletion?.percentage)}%
            </Typography>

            <Typography variant="caption" color="text.secondary">
              {profile?.roleData?.profileCompletion?.filled} /{' '}
              {profile?.roleData?.profileCompletion?.total} Profilangaben vollständig
            </Typography>
          </Box>
        )}
      </Box>
      <Divider />
      <Box
        sx={{
          borderTop: '0.5px solid',
          borderColor: 'divider',
          padding: '1rem',
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))'
          },
          gap: '18px 24px'
        }}>
        {/* Phone */}
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Icon icon="tabler:phone" style={{ fontSize: 17, color: 'var(--text-muted)' }} />
          {loading ? (
            <Skeleton variant="text" width={140} height={24} />
          ) : (
            <>
              {profileData?.phoneNumber ? (
                <Link href={`tel:${profileData?.phoneNumber}`} hover="underline">
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'var(--text-accent)',
                      '&:hover': { color: 'var(--kh-link-hover-color)' }
                    }}>
                    {formatPhoneNumber(profileData?.phoneNumber)}
                  </Typography>
                </Link>
              ) : (
                <Typography variant="body2" sx={{ color: 'var(--text-accent)' }}>
                  N/A
                </Typography>
              )}
            </>
          )}
        </Stack>
        {/* Office */}
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Icon icon="tabler:briefcase" style={{ fontSize: 17, color: 'var(--text-muted)' }} />
          {loading ? (
            <Skeleton variant="text" width={140} height={24} />
          ) : (
            <>
              {profileData?.fax ? (
                <Link href={`tel:${profileData?.fax}`} hover="underline">
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'var(--text-accent)',
                      '&:hover': { color: 'var(--kh-link-hover-color)' }
                    }}>
                    {formatPhoneNumber(profileData?.fax)}
                  </Typography>
                </Link>
              ) : (
                <Typography variant="body2" sx={{ color: 'var(--text-accent)' }}>
                  N/A
                </Typography>
              )}
            </>
          )}
        </Stack>
        {/* Email */}
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Icon icon="tabler:mail" style={{ fontSize: 17, color: 'var(--text-muted)' }} />
          {loading ? (
            <Skeleton variant="text" width={220} height={24} />
          ) : (
            <>
              {user?.email ? (
                <Link href={`mailto:${user?.email}`} hover="underline">
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'var(--text-accent)',
                      '&:hover': { color: 'var(--kh-link-hover-color)' }
                    }}>
                    {user?.email}
                  </Typography>
                </Link>
              ) : (
                <Typography variant="body2" sx={{ color: 'var(--text-accent)' }}>
                  N/A
                </Typography>
              )}
            </>
          )}
        </Stack>
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Icon icon="tabler:mail" style={{ fontSize: 17, color: 'var(--text-muted)' }} />
          {loading ? (
            <Skeleton variant="text" width={220} height={24} />
          ) : (
            <>
              {profileData?.secondaryEmail ? (
                <Link href={`mailto:${profileData?.secondaryEmail}`} hover="underline">
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'var(--text-accent)',
                      '&:hover': { color: 'var(--kh-link-hover-color)' }
                    }}>
                    {profileData?.secondaryEmail}
                  </Typography>
                </Link>
              ) : (
                <Typography variant="body2" sx={{ color: 'var(--text-accent)' }}>
                  N/A
                </Typography>
              )}
            </>
          )}
        </Stack>
        {/* Address */}
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Icon icon="tabler:map-pin" style={{ fontSize: 17, color: 'var(--text-muted)' }} />
          {loading ? (
            <Skeleton variant="text" width={260} height={24} />
          ) : (
            <Typography variant="body2" sx={{ color: 'var(--text-accent)' }}>
              {formatAddress2({
                address1: profileData?.address?.building,
                street: profileData?.address?.street,
                city: profileData?.address?.city,
                zipCode: profileData?.address?.zipCode,
                country: profileData?.address?.country
              })}
            </Typography>
          )}
        </Stack>

        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Icon icon="tabler:cake" style={{ fontSize: 17, color: 'var(--text-muted)' }} />
          {loading ? (
            <Skeleton variant="text" width={100} height={24} />
          ) : (
            <Typography variant="body2" sx={{ color: 'var(--text-accent)' }}>
              {profileData?.dob ? moment(profileData?.dob).format('DD.MM.YYYY') : 'N/A'}
            </Typography>
          )}
        </Stack>
      </Box>
    </>
  );
}
