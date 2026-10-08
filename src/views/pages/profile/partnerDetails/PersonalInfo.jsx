import { Box, Chip, Grid, Skeleton, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import React from 'react';
import DefaultProfile from '@/images/default/defaultProfile.png';
import moment from '@/utils/momentWithLocale';
import { Icon } from '@iconify/react';
import { formatAddress, formatPhoneNumber } from '@/utils/hepler';
import ErrorBoundary from '@/services/ErrorBoundary';
import Qualification from './Qualification';
import SteuerInformation from './SteuerInformation';
import Translations from '@/layouts/components/Translations';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import ProOverview from './ProDetails/ProOverview';

const PersonalInfo = ({ user, role, loading }) => {
  const getRole = () => {
    switch (role?.role) {
      case UserRoleEnum.MAKLER:
        return <Translations text="ACTIVELIST.OVERVIEW.COMPANY.FINANCIAL_BROKER" />;
      case UserRoleEnum.MANAGEMENT:
        return 'Management';
      case UserRoleEnum.OWNER:
        return 'Owner';
      case UserRoleEnum.TIPGIVER:
        return 'TipGiver';
      default:
        return 'Finanzmakler';
    }
  };

  return (
    <>
      <Typography as="h4" variant="h4" mb={5}>
        <Translations text="OVERVIEW" />
      </Typography>
      <Box sx={{ border: '1px solid #cfcfcf', borderRadius: '4px', marginBottom: '1.5rem' }}>
        <Stack direction="row" alignItems={'center'} padding={8} flexWrap="wrap" gap={5}>
          <Box
            display={'flex'}
            justifyContent="center"
            alignItems="center"
            sx={{
              borderRadius: '50%',
              overflow: 'hidden',
              width: 95,
              height: 95,
              flexShrink: 0,
              border: '1px solid #cfcfcf',
              position: 'relative'
            }}>
            {loading ? (
              <Skeleton variant="circular" width={95} height={95} animation="wave" />
            ) : (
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
                fill={1}
                style={{ objectFit: 'cover' }}
                loading="lazy"
              />
            )}
          </Box>
          <Box>
            {loading ? (
              <>
                <Skeleton variant="text" animation="wave" width={'150px'} />
              </>
            ) : (
              <Stack direction={'row'} gap={3}>
                <Typography as="p" variant="h5" textTransform="capitalize">
                  {user?.gender ? (user?.gender === 'FRAU' ? 'Frau ' : 'Herr ') : ''}
                  {user?.firstName} {user?.lastName}
                </Typography>
                <Box>
                  <Chip label={getRole()} size="small" color="info" />
                </Box>
              </Stack>
            )}

            <Stack direction="row" gap={2} alignItems={'start'} justifyContent="start" mt={3}>
              <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24">
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}>
                  <path
                    strokeDasharray={64}
                    strokeDashoffset={64}
                    d="M4 5h16c0.55 0 1 0.45 1 1v12c0 0.55 -0.45 1 -1 1h-16c-0.55 0 -1 -0.45 -1 -1v-12c0 -0.55 0.45 -1 1 -1Z">
                    <animate
                      fill="freeze"
                      attributeName="stroke-dashoffset"
                      dur="0.6s"
                      values="64;0"></animate>
                  </path>
                  <path strokeDasharray={24} strokeDashoffset={24} d="M3 6.5l9 5.5l9 -5.5">
                    <animate
                      fill="freeze"
                      attributeName="stroke-dashoffset"
                      begin="0.6s"
                      dur="0.2s"
                      values="24;0"></animate>
                  </path>
                </g>
              </svg>
              <Box>
                <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                  {loading ? (
                    <>
                      <Skeleton variant="text" animation="wave" width="150px" />
                    </>
                  ) : (
                    <>{user?.email || 'N/A'}</>
                  )}
                </Typography>
              </Box>
            </Stack>
            {user?.secondaryEmail && (
              <Stack direction="row" gap={2} alignItems={'start'} justifyContent="start" mt={3}>
                <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24">
                  <g
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}>
                    <path
                      strokeDasharray={64}
                      strokeDashoffset={64}
                      d="M4 5h16c0.55 0 1 0.45 1 1v12c0 0.55 -0.45 1 -1 1h-16c-0.55 0 -1 -0.45 -1 -1v-12c0 -0.55 0.45 -1 1 -1Z">
                      <animate
                        fill="freeze"
                        attributeName="stroke-dashoffset"
                        dur="0.6s"
                        values="64;0"></animate>
                    </path>
                    <path strokeDasharray={24} strokeDashoffset={24} d="M3 6.5l9 5.5l9 -5.5">
                      <animate
                        fill="freeze"
                        attributeName="stroke-dashoffset"
                        begin="0.6s"
                        dur="0.2s"
                        values="24;0"></animate>
                    </path>
                  </g>
                </svg>
                <Box>
                  <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                    {loading ? (
                      <>
                        <Skeleton variant="text" animation="wave" width="150px" />
                      </>
                    ) : (
                      <>{user?.secondaryEmail || 'N/A'}</>
                    )}
                  </Typography>
                </Box>
              </Stack>
            )}
            <Stack direction="row" gap={2} alignItems={'start'} justifyContent="start" mt={3}>
              <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 20 20">
                <path
                  fill="currentColor"
                  d="M19.367 18.102L18 14h-1.5l.833 4H2.667l.833-4H2L.632 18.102C.285 19.146.9 20 2 20h16c1.1 0 1.715-.854 1.367-1.898M15 5A5 5 0 1 0 5 5c0 4.775 5 10 5 10s5-5.225 5-10m-7.7.06A2.7 2.7 0 0 1 10 2.361a2.699 2.699 0 1 1 0 5.399a2.7 2.7 0 0 1-2.7-2.7"></path>
              </svg>
              <Box>
                <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                  {loading ? (
                    <>
                      <Skeleton variant="text" animation="wave" width="150px" />
                    </>
                  ) : (
                    <>
                      {user?.address
                        ? formatAddress({ ...user?.address, address1: user?.address?.building })
                        : 'N/A'}
                    </>
                  )}
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Stack>
        <Box sx={{ borderTop: '1px solid #cfcfcf' }}>
          <Grid container>
            <Grid
              item
              xs={12}
              sm={4}
              borderRight={{ xs: 'none', sm: '1px solid #cfcfcf' }}
              borderBottom={{ xs: '1px solid #cfcfcf', sm: 'none' }}>
              <Stack
                direction="row"
                gap={2}
                alignItems={'center'}
                justifyContent="center"
                padding={5}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 24 24"
                  style={{ marginTop: '-3px' }}>
                  <g fill="none" fillRule="evenodd">
                    <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                    <path
                      fill="currentColor"
                      d="M16 6a1 1 0 0 1 1 1v2h1a3 3 0 0 1 3 3v8a1 1 0 1 1 0 2H3a1 1 0 1 1 0-2v-8a3 3 0 0 1 3-3h1V7a1 1 0 0 1 2 0v2h2V7a1 1 0 1 1 2 0v2h2V7a1 1 0 0 1 1-1m1.707 9.707a2.414 2.414 0 0 1-3.414 0a.414.414 0 0 0-.586 0a2.414 2.414 0 0 1-3.414 0a.414.414 0 0 0-.586 0a2.414 2.414 0 0 1-3.414 0a.414.414 0 0 0-.586 0L5 16.414V20h14v-3.586l-.707-.707a.414.414 0 0 0-.586 0M18 11H6a1 1 0 0 0-.993.883L5 12v1.802a2.415 2.415 0 0 1 2.707.49a.414.414 0 0 0 .586 0a2.414 2.414 0 0 1 3.414 0a.414.414 0 0 0 .586 0a2.414 2.414 0 0 1 3.414 0a.414.414 0 0 0 .586 0a2.42 2.42 0 0 1 2.538-.56l.169.07V12a1 1 0 0 0-.883-.993zm-5.5-9c-.25.501-.125.863.064 1.17l.106.162l.055.078c.144.203.275.39.275.59a1 1 0 1 1-2 0c0-.552.5-1.5 1.5-2m-4 0c-.25.501-.125.863.064 1.17l.106.162l.055.078C8.869 3.613 9 3.8 9 4a1 1 0 0 1-2 0c0-.552.5-1.5 1.5-2m8 0c-.25.501-.125.863.064 1.17l.106.162l.055.078c.144.203.275.39.275.59a1 1 0 1 1-2 0c0-.552.5-1.5 1.5-2"></path>
                  </g>
                </svg>

                <Box>
                  <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                    {loading ? (
                      <>
                        <Skeleton variant="text" animation="wave" width="150px" />
                      </>
                    ) : (
                      <>{user?.dob ? moment(user?.dob).format('LL') : 'N/A'}</>
                    )}
                  </Typography>
                </Box>
              </Stack>
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
              borderRight={{ xs: 'none', sm: '1px solid #cfcfcf' }}
              borderBottom={{ xs: '1px solid #cfcfcf', sm: 'none' }}>
              <Stack
                direction="row"
                gap={2}
                alignItems={'center'}
                justifyContent="center"
                padding={5}>
                <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M5.733 2.043c1.217-1.21 3.221-.995 4.24.367l1.262 1.684c.83 1.108.756 2.656-.229 3.635l-.238.238a.65.65 0 0 0-.008.306c.063.408.404 1.272 1.832 2.692s2.298 1.76 2.712 1.824a.7.7 0 0 0 .315-.009l.408-.406c.876-.87 2.22-1.033 3.304-.444l1.91 1.04c1.637.888 2.05 3.112.71 4.445l-1.421 1.412c-.448.445-1.05.816-1.784.885c-1.81.169-6.027-.047-10.46-4.454c-4.137-4.114-4.931-7.702-5.032-9.47l.749-.042l-.749.042c-.05-.894.372-1.65.91-2.184zm3.04 1.266c-.507-.677-1.451-.731-1.983-.202l-1.57 1.56c-.33.328-.488.69-.468 1.036c.08 1.405.72 4.642 4.592 8.492c4.062 4.038 7.813 4.159 9.263 4.023c.296-.027.59-.181.865-.454l1.42-1.413c.578-.574.451-1.62-.367-2.064l-1.91-1.039c-.528-.286-1.146-.192-1.53.19l-.455.453l-.53-.532c.53.532.529.533.528.533l-.001.002l-.003.003l-.007.006l-.015.014a1 1 0 0 1-.136.106c-.08.053-.186.112-.319.161c-.27.101-.628.155-1.07.087c-.867-.133-2.016-.724-3.543-2.242c-1.526-1.518-2.122-2.66-2.256-3.526c-.069-.442-.014-.8.088-1.07a1.5 1.5 0 0 1 .238-.42l.032-.035l.014-.015l.006-.006l.003-.003l.002-.002l.53.53l-.53-.531l.288-.285c.428-.427.488-1.134.085-1.673z"
                    clipRule="evenodd"></path>
                </svg>
                <Box>
                  <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                    {loading ? (
                      <>
                        <Skeleton variant="text" animation="wave" width="150px" />
                      </>
                    ) : (
                      <>{user?.phoneNumber ? formatPhoneNumber(user?.phoneNumber) : 'N/A'}</>
                    )}
                  </Typography>
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Stack
                direction="row"
                gap={2}
                alignItems={'center'}
                justifyContent="center"
                padding={5}>
                <Icon icon="cil:fax" width="18" height="18" />
                <Box>
                  <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                    {loading ? (
                      <>
                        <Skeleton variant="text" animation="wave" width="150px" />
                      </>
                    ) : (
                      <>{user?.fax || 'N/A'}</>
                    )}
                  </Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {user?.['@type'] === 'MAKLER' && (
        <ErrorBoundary>
          <ProOverview user={user} loading={loading} />
          <Qualification user={user} loading={loading} />
          <SteuerInformation user={user} loading={loading} />
        </ErrorBoundary>
      )}
    </>
  );
};

export default PersonalInfo;
