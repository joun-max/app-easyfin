import Translations from '@/layouts/components/Translations';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Grid,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import React from 'react';
import NotFound from '@/images/NoRecord.jpg';
import Image from 'next/image';
import DefaultLogo from '@/images/default/defaultLogo.svg';
import { Icon } from '@iconify/react';
import { formatPhoneNumber } from '@/utils/hepler';
import Link from 'next/link';
import { InfoCard } from './components';
import DefaultImage from '@/images/default/buildingimage.svg';

const Company = ({ user, loading }) => {
  const organization = user?.organization || {};

  if (loading) {
    return (
      <Stack
        direction="column"
        alignItems="center"
        justifyContent="center"
        mt={5}
        minHeight={'40vh'}>
        <CircularProgress />
      </Stack>
    );
  }

  if (user?.haveCompany) {
    return (
      <>
        <Typography as="h4" variant="h4" mb={5}>
          <Translations text="COMMON.COMPANY" />
        </Typography>

        <Box sx={{ border: '1px solid #cfcfcf', borderRadius: '4px', marginBottom: '1.5rem' }}>
          <Stack direction="row" alignItems={'center'} spacing={5} padding={8}>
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
                border: '1px solid #cfcfcf'
              }}>
              {loading ? (
                <Skeleton variant="circular" width={95} height={95} animation="wave" />
              ) : (
                <Image
                  src={
                    organization?.companyLogo?.viewUrl &&
                    ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                      organization?.companyLogo?.fileType
                    )
                      ? organization?.companyLogo?.viewUrl
                      : DefaultLogo
                  }
                  alt="Description"
                  width={95}
                  height={95}
                  style={{ borderRadius: '50%', objectFit: 'contain' }}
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
                <Typography as="p" variant="h5" textTransform="capitalize">
                  {organization?.orgName ? organization?.orgName : 'N/A'}
                </Typography>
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
                  {loading ? (
                    <>
                      <Skeleton variant="text" animation="wave" width={'150px'} />
                    </>
                  ) : (
                    <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                      {organization?.email || 'N/A'}
                    </Typography>
                  )}
                </Box>
              </Stack>
              <Stack direction="row" gap={2} alignItems={'start'} justifyContent="start" mt={3}>
                <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 20 20">
                  <path
                    fill="currentColor"
                    d="M19.367 18.102L18 14h-1.5l.833 4H2.667l.833-4H2L.632 18.102C.285 19.146.9 20 2 20h16c1.1 0 1.715-.854 1.367-1.898M15 5A5 5 0 1 0 5 5c0 4.775 5 10 5 10s5-5.225 5-10m-7.7.06A2.7 2.7 0 0 1 10 2.361a2.699 2.699 0 1 1 0 5.399a2.7 2.7 0 0 1-2.7-2.7"></path>
                </svg>
                <Box>
                  {loading ? (
                    <>
                      <Skeleton variant="text" animation="wave" width={'150px'} />
                    </>
                  ) : (
                    <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                      {organization?.address ? organization?.address : 'N/A'}
                    </Typography>
                  )}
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
                    viewBox="0 0 24 24">
                    <g fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M14 7a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1zm3 2h-2v6h2z"
                        clipRule="evenodd"></path>
                      <path d="M6 7a1 1 0 0 0 0 2h4a1 1 0 1 0 0-2zm0 4a1 1 0 1 0 0 2h4a1 1 0 1 0 0-2zm-1 5a1 1 0 0 1 1-1h4a1 1 0 1 1 0 2H6a1 1 0 0 1-1-1"></path>
                      <path
                        fillRule="evenodd"
                        d="M4 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3zm16 2H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1"
                        clipRule="evenodd"></path>
                    </g>
                  </svg>

                  <Box>
                    {loading ? (
                      <>
                        <Skeleton variant="text" animation="wave" width={'150px'} />
                      </>
                    ) : (
                      <Typography as="p" variant="label1" color="rgb(87, 87, 87)" fontWeight={400}>
                        {organization?.orgWebsite ? organization?.orgWebsite : 'N/A'}
                      </Typography>
                    )}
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
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      fillRule="evenodd"
                      d="M5.733 2.043c1.217-1.21 3.221-.995 4.24.367l1.262 1.684c.83 1.108.756 2.656-.229 3.635l-.238.238a.65.65 0 0 0-.008.306c.063.408.404 1.272 1.832 2.692s2.298 1.76 2.712 1.824a.7.7 0 0 0 .315-.009l.408-.406c.876-.87 2.22-1.033 3.304-.444l1.91 1.04c1.637.888 2.05 3.112.71 4.445l-1.421 1.412c-.448.445-1.05.816-1.784.885c-1.81.169-6.027-.047-10.46-4.454c-4.137-4.114-4.931-7.702-5.032-9.47l.749-.042l-.749.042c-.05-.894.372-1.65.91-2.184zm3.04 1.266c-.507-.677-1.451-.731-1.983-.202l-1.57 1.56c-.33.328-.488.69-.468 1.036c.08 1.405.72 4.642 4.592 8.492c4.062 4.038 7.813 4.159 9.263 4.023c.296-.027.59-.181.865-.454l1.42-1.413c.578-.574.451-1.62-.367-2.064l-1.91-1.039c-.528-.286-1.146-.192-1.53.19l-.455.453l-.53-.532c.53.532.529.533.528.533l-.001.002l-.003.003l-.007.006l-.015.014a1 1 0 0 1-.136.106c-.08.053-.186.112-.319.161c-.27.101-.628.155-1.07.087c-.867-.133-2.016-.724-3.543-2.242c-1.526-1.518-2.122-2.66-2.256-3.526c-.069-.442-.014-.8.088-1.07a1.5 1.5 0 0 1 .238-.42l.032-.035l.014-.015l.006-.006l.003-.003l.002-.002l.53.53l-.53-.531l.288-.285c.428-.427.488-1.134.085-1.673z"
                      clipRule="evenodd"></path>
                  </svg>
                  <Box>
                    {loading ? (
                      <>
                        <Skeleton variant="text" animation="wave" width={'150px'} />
                      </>
                    ) : (
                      <Link href={`tel:${organization?.phone}`}>
                        <Typography
                          as="p"
                          variant="label1"
                          color="rgb(87, 87, 87)"
                          fontWeight={400}>
                          {organization?.phone ? formatPhoneNumber(organization?.phone) : 'N/A'}
                        </Typography>
                      </Link>
                    )}
                  </Box>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={4}>
                {loading ? (
                  <>
                    <Skeleton variant="text" animation="wave" width={'150px'} />
                  </>
                ) : (
                  <>
                    {user?.impressumLink ? (
                      <Link
                        href={user?.impressumLink}
                        className="hover-link"
                        style={{ display: 'block' }}>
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
                            viewBox="0 0 24 24">
                            <path
                              fill="none"
                              stroke="currentColor"
                              strokeDasharray={28}
                              strokeDashoffset={28}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 6l2 -2c1 -1 3 -1 4 0l1 1c1 1 1 3 0 4l-5 5c-1 1 -3 1 -4 0M11 18l-2 2c-1 1 -3 1 -4 0l-1 -1c-1 -1 -1 -3 0 -4l5 -5c1 -1 3 -1 4 0">
                              <animate
                                fill="freeze"
                                attributeName="stroke-dashoffset"
                                dur="0.6s"
                                values="28;0"></animate>
                            </path>
                          </svg>
                          <Box>
                            <Typography
                              as="p"
                              variant="label1"
                              color="rgb(87, 87, 87)"
                              fontWeight={400}>
                              {'Impressum Link'}
                            </Typography>
                          </Box>
                        </Stack>
                      </Link>
                    ) : (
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
                          viewBox="0 0 24 24">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeDasharray={28}
                            strokeDashoffset={28}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 6l2 -2c1 -1 3 -1 4 0l1 1c1 1 1 3 0 4l-5 5c-1 1 -3 1 -4 0M11 18l-2 2c-1 1 -3 1 -4 0l-1 -1c-1 -1 -1 -3 0 -4l5 -5c1 -1 3 -1 4 0">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              dur="0.6s"
                              values="28;0"></animate>
                          </path>
                        </svg>
                        <Box>
                          <Typography
                            as="p"
                            variant="label1"
                            color="rgb(87, 87, 87)"
                            fontWeight={400}>
                            Impressum Link nicht vorhanden
                          </Typography>
                        </Box>
                      </Stack>
                    )}
                  </>
                )}
              </Grid>
            </Grid>
          </Box>
        </Box>

        <Typography as="p" variant="h6" mb={2}>
          Rechtliche Einzelheiten
        </Typography>
        <Box sx={{ marginBottom: '1.5rem' }}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <InfoCard
                loading={loading}
                title="Geschäftsführender Direktor"
                value={organization?.manDirector || 'N/A'}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InfoCard
                loading={loading}
                title="Registrierungsnummer des Maklers"
                value={organization?.brokerRegNumber || 'N/A'}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InfoCard
                loading={loading}
                title="Organisation Industrie- und Handelskammer"
                value={organization?.orgChCommerce || 'N/A'}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InfoCard
                loading={loading}
                title="Link zur Datenschutzrichtlinie"
                value={organization?.policylink || 'N/A'}
                link={true}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InfoCard
                loading={loading}
                title="Link zu den Allgemeinen Geschäftsbedingungen"
                value={organization?.tnclink || 'N/A'}
                link={true}
              />
            </Grid>
            <Grid item xs={12}>
              <Card sx={{ maxWidth: 345, border: '1px solid #cfcfcf' }}>
                <CardMedia
                  component="img"
                  alt="green iguana"
                  height="140"
                  image={
                    organization?.buildingImage?.viewUrl &&
                    ['image/webp', 'image/png', 'image/jpg', 'image/jpeg'].includes(
                      organization?.buildingImage?.fileType
                    )
                      ? organization?.buildingImage.viewUrl
                      : '/data/buildingimage.svg'
                  }
                />
                <CardContent>
                  <Typography gutterBottom variant="h5" component="div">
                    üroaußenaufnahme
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Falls du ein eigenes Büro hast, lade uns bitte ein Außenbild deines Büro hoch.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </>
    );
  }

  return (
    <Stack direction={'column'} justifyContent={'center'} alignItems={'center'} gap={5}>
      <Box>
        <Image src={NotFound} width={250} height={250} alt="No-record" />
      </Box>
      <Box>
        <Typography as="p" variant="body2">
          {' '}
          <Translations text="COMMON.NO" /> <Translations text="COMMON.COMPANY" />
        </Typography>
      </Box>
    </Stack>
  );
};

export default Company;
