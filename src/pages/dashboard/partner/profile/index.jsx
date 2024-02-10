import React, { useState, useEffect } from 'react';
import {
  Backdrop,
  Box,
  Stack,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Container,
  Drawer,
  Grid,
  Tooltip,
  Typography,
  Button,
  Divider
} from '@mui/material';
import { Icon } from '@iconify/react';

import moment from 'moment';
import toast from 'react-hot-toast';
import BasicForm from '@/views/components/forms/profile/BasicForm';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';

function Profile() {
  const [loading, setLoading] = useState(false);
  const [formEdit, setFormEdit] = useState(null);
  const [showSideBar, setShowSideBar] = useState(false);
  const [data, setData] = useState({});
  const router = useRouter();

  const toggleSideBar = () => {
    setShowSideBar((prevState) => !prevState);
    if (!showSideBar) {
      setFormEdit(null);
    }
  };

  const getEditForm = () => {
    switch (formEdit) {
      case 'basicInfo':
        return (
          <BasicForm
            partnerOnboarding={data}
            setPartnerOnboarding={setData}
            toggleSideBar={toggleSideBar}
          />
        );

      default:
        return 'Nothing to edit';
    }
  };

  return (
    <Container>
      <>
        {/* {!loading && Object.keys(data).length > 0 && ( */}
        <Box position="relative">
          <Card sx={{ background: 'transparent', boxShadow: 'unset' }}>
            <CardHeader title={`Profile`} />
          </Card>

          <Card>
            <CardHeader
              sx={{ padding: '20px 25px' }}
              title={<Translations text="APPLICANT_FORM.BASIC_INFORMATION" />}
              action={
                <Button
                  variant="text"
                  onClick={() => {
                    toggleSideBar();
                    setFormEdit('basicInfo');
                  }}>
                  <Icon icon="ion:pencil" />
                  <span style={{ marginLeft: '6px' }}>Edit</span>
                </Button>
              }
            />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.FIRST_NAME" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.firstName}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.LAST_NAME" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.lastName}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.EMAIL" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.email}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.PHONE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.phoneNumber}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        Fax
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.fax}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.PHONE" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.dob}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography as="h6" variant="body2" mb={2}>
                    Address
                  </Typography>
                  <Divider sx={{ borderColor: '#000' }} />
                  <Stack gap={3} mt={2}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.ADDRESS.HOUSE_NO" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.building}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.ADDRESS.STREET" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.street}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.ADDRESS.CITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.city}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.ADDRESS.LOCATION" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.state}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'100px'}>
                        <Translations text="COMMON.ADDRESS.NATIONALITY" />
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.address?.country}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* <Card sx={{ marginTop: '2rem' }}>
            <CardHeader sx={{ padding: '20px 25px' }} title="Makler information" />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Name der Zulassungsbehörde für 34c
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.approvalAuth34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Adresse der Zulassungsbehörde für 34c
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.addRegAuth34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Steuernummer
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.taxId34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Umsatzsteuer-lD
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.vatId}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34i
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.licenceNo34i}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34d
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.licenceNo34d}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        IHK 34d
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.ihk34d}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'140px'}>
                        Lizenznummer 34f
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.licenceNo34f}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card> */}

          {/* <Card sx={{ marginTop: '2rem' }}>
            <CardHeader sx={{ padding: '20px 25px' }} title="steuerinformation" />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Unternehmensform
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.approvalAcompany_formuth34c}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        IBAN
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.IBAN}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Recommendation From
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.referred_from}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'270px'}>
                        Beteiligungen: von und an Versicherungsunternehmen über 10%
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.holding_over_10p}
                      </Typography>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card> */}

          {/* <Card sx={{ marginTop: '2rem' }}>
            <CardHeader sx={{ padding: '20px 25px' }} title="Document" />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={12}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Gibt es Eintragungen im polizeilichen Führungszeugnis?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.haveGoodCreditScore}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Gibt es Eintragungen im Gewerbezentralregister?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.haveCriminalRecord}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Lebst du in geordneten Vermögensverhältnissen und hast eine positive
                        Schufaauskunft?
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Typography as="p" fontWeight={500}>
                        {data?.haveTradeRegistered}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Schufa report
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data?.creditScoreDoc?.id && (
                          <Tooltip title={data?.creditScoreDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data?.creditScoreDoc?.downloadUrl ?? '/'} target="_blank">
                                {data?.creditScoreDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Polizeiliches Führungszeugnis
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data?.criminalRecordDoc?.id && (
                          <Tooltip title={data?.criminalRecordDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data?.criminalRecordDoc?.downloadUrl ?? '/'}
                                target="_blank">
                                {data?.criminalRecordDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Rechnung/Quittung
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data?.tradeRegisterDoc?.id && (
                          <Tooltip title={data?.tradeRegisterDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link
                                href={data?.tradeRegisterDoc?.downloadUrl ?? '/'}
                                target="_blank">
                                {data?.tradeRegisterDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Personalausweis
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data?.photoIdDoc?.id && (
                          <Tooltip title={data?.photoIdDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data?.photoIdDoc?.downloadUrl ?? '/'} target="_blank">
                                {data?.photoIdDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Personalausweis
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data?.photoIdDoc?.id && (
                          <Tooltip title={data?.photoIdDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data?.photoIdDoc?.downloadUrl ?? '/'} target="_blank">
                                {data?.photoIdDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'60%'}>
                        Vermögensschadenhaftpflichtversicherung
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data?.insuranceDoc?.id && (
                          <Tooltip title={data?.insuranceDoc?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data?.insuranceDoc?.downloadUrl ?? '/'} target="_blank">
                                {data?.insuranceDoc?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card> */}

          {/* <Card sx={{ marginTop: '2rem', marginBottom: '4rem' }}>
            <CardHeader sx={{ padding: '20px 25px' }} title="Organization" />
            <CardContent>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Stack gap={3}>
                    <Stack direction="row" alignItems={'center'} gap={4}>
                      <Typography as="p" fontWeight={600} flexBasis={'130px'}>
                        Profile picture
                      </Typography>
                      <Typography as="p" fontWeight={600}>
                        :
                      </Typography>
                      <Box>
                        {data?.partnerPicture?.id && (
                          <Tooltip title={data?.partnerPicture?.name}>
                            <Typography
                              as="span"
                              sx={{
                                maxWidth: '150px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              <Link href={data?.partnerPicture?.downloadUrl ?? '/'} target="_blank">
                                {data?.partnerPicture?.name}
                                <Icon icon="tabler:download" />
                              </Link>
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>
                    {data?.haveCompany && (
                      <>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organization name
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.orgName}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Website
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.orgWebsite}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Email
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.email}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Phone
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.phone}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Address
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.address}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organization chamber number
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.orgComNumber}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Managing director
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.manDirector}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Broker registration number
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.brokerRegNumber}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Organisation chamber of commerce
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.orgChCommerce}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Privacy policy link
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.policylink}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Terms & condition link
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Typography as="p" fontWeight={500}>
                            {data?.organization?.tnclink}
                          </Typography>
                        </Stack>
                        <Stack direction="row" alignItems={'center'} gap={4}>
                          <Typography as="p" fontWeight={600} flexBasis={'240px'}>
                            Büroaußenaufnahme
                          </Typography>
                          <Typography as="p" fontWeight={600}>
                            :
                          </Typography>
                          <Box>
                            {data?.buildingImage?.id && (
                              <Tooltip title={data?.buildingImage?.name}>
                                <Typography
                                  as="span"
                                  sx={{
                                    maxWidth: '150px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}>
                                  <Link
                                    href={data?.buildingImage?.downloadUrl ?? '/'}
                                    target="_blank">
                                    {data?.buildingImage?.name}
                                    <Icon icon="tabler:download" />
                                  </Link>
                                </Typography>
                              </Tooltip>
                            )}
                          </Box>
                        </Stack>
                      </>
                    )}
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card> */}
        </Box>
        {/* )} */}
      </>

      <Drawer
        open={showSideBar}
        anchor="right"
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 480 },
            padding: '1rem 1rem 2rem 1rem'
          }
        }}>
        {getEditForm()}
      </Drawer>
      <Backdrop open={loading} sx={{ zIndex: '99999999' }}>
        <CircularProgress />
      </Backdrop>
    </Container>
  );
}

export default Profile;
