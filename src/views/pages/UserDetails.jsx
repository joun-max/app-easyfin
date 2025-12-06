import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import moment from '@/utils/momentWithLocale';

import { CompanyStatusApi, ShowCompanyApi } from '@/services/api/private';
import { Backdrop, CircularProgress } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import Swal from 'sweetalert2';

function Details({ id }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({});

  useEffect(() => {
    getDetails();
  }, [id]);

  const getDetails = () => {
    setLoading(true);
    ShowCompanyApi(id)
      .then((res) => {
        setLoading(false);
        if (res && res.success) {
          setData({ ...res.data.company });
        } else {
          toast.error('Data fetch failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        setLoading(false);
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  const CompanyStatus = (status) => {
    setLoading(true);
    if (status === 'DECLINE') {
      Swal.fire({
        title: 'Are you sure, you want to decline this company request?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
      }).then((result) => {
        if (result.isConfirmed) {
          CompanyStatusApi(id, { status: 'DECLINE' })
            .then((res) => {
              if (res && res.success) {
                Swal.fire({
                  title: 'Company Declined',
                  text: 'You have successfully declined the company request',
                  icon: 'success'
                });
              }
            })
            .catch(() => {
              setLoading(false);
              toast.error('Somthing went wrong!');
            });
        }
      });
    } else {
      Swal.fire({
        title: 'Are you sure, you want to approve this company request?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
      }).then((result) => {
        if (result.isConfirmed) {
          CompanyStatusApi(id, { status: 'APPROVE' })
            .then((res) => {
              if (res && res.success) {
                Swal.fire({
                  title: 'Company Approved',
                  text: 'You have successfully approved the company',
                  icon: 'success'
                });
              }
            })
            .catch((err) => {
              setLoading(false);
            });
        }
      });
    }
  };

  return (
    <>
      <Card
        sx={{
          marginBottom: '1px',
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0
        }}>
        <CardHeader title="My profile" />
      </Card>
      <Card id="basicInfo" sx={{ marginBottom: '1px', borderRadius: 0 }}>
        <CardHeader
          title="Basic Information"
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
          }></CardHeader>
        <CardContent>
          <Grid container spacing={2} justifyContent="center" alignItems="center">
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                First name :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.firstName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Last name :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.lastName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Date of birth :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {moment(partnerOnboarding.dob).format('DD - MMM - YYYY')}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Phone Number :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.phoneNumber}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Fax :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.fax}
              </Typography>
            </Grid>
            <Grid item xs={12} mt={2}>
              Address
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Flat no. / Building :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.address?.building}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Street :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.address?.street}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                City :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.address?.city}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                State :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.address?.state}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Country :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.address?.country}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Zipcode :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.address?.zipCode}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card id="Makler Information" sx={{ marginBottom: '1px', borderRadius: 0 }}>
        <CardHeader
          title="Makler Information"
          action={
            <Button
              variant="text"
              onClick={() => {
                toggleSideBar();
                setFormEdit('agentInfo');
              }}>
              <Icon icon="ion:pencil" />
              <span style={{ marginLeft: '6px' }}>Edit</span>
            </Button>
          }></CardHeader>
        <CardContent>
          <Grid container spacing={2} justifyContent="space-between" alignItems="center">
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Lizenznummer 34c :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.licenceNo34c}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                zuständiges Gewerbeamt 34c :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.ihk34c}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Steuernummer 34c :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.taxId34c}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Umsatzsteuer-lD 34c :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.vatId}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Lizenznummer 34d :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.licenceNo34d}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                IHK 34d :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.ihk34d}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Lizenznummer 34f :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.licenceNo34f}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Lizenznummer 34i :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.licenceNo34i}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card id="Steuerinformation" sx={{ marginBottom: '1px', borderRadius: 0 }}>
        <CardHeader
          title="Steuerinformation"
          action={
            <Button
              variant="text"
              onClick={() => {
                toggleSideBar();
                setFormEdit('taxInfo');
              }}>
              <Icon icon="ion:pencil" />
              <span style={{ marginLeft: '6px' }}>Edit</span>
            </Button>
          }></CardHeader>
        <CardContent>
          <Grid container spacing={2} justifyContent="space-between" alignItems="center">
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Steuer ID :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.taxId}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Unternehmensform :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.company_form}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                IBAN :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.iban}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Recommendation From :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.referred_from}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Beteiligungen: von und an Versicherungsunternehmen über 10% :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.holding_over_10p}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card id="documents" sx={{ marginBottom: '1px', borderRadius: 0 }}>
        <CardHeader title="Documents"></CardHeader>
        <CardContent>
          <Grid container spacing={2} justifyContent="space-between" alignItems="center">
            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Gibt es Eintragungen im polizeilichen Führungszeugnis? :
              </Typography>{' '}
              {partnerOnboarding.haveCriminalRecord ? ' Ja' : ' Nein'}
            </Grid>
            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Falls du das Gewerbezentralregister noch nicht erhalten hast, bitte lade uns deine
                Rechnung/Quittung zur Beantragung hoch? :
              </Typography>
              {partnerOnboarding.haveTradeRegistered ? ' Ja' : ' Nein'}
            </Grid>
            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Lebst du in geordneten Vermögensverhältnissen und hast eine positive Schufaauskunft?
                :
              </Typography>
              {partnerOnboarding.haveGoodCreditScore ? ' Ja' : ' Nein'}
            </Grid>

            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Schufaauskunft document :
              </Typography>{' '}
              {partnerOnboarding.creditScoreDoc?.id && (
                <Tooltip title={partnerOnboarding.creditScoreDoc?.name}>
                  <Typography
                    as="span"
                    sx={{
                      maxWidth: '150px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                    <Link
                      href={partnerOnboarding.creditScoreDoc?.downloadUrl ?? '/'}
                      target="_blank"
                      rel="noopener noreferrer">
                      {partnerOnboarding.creditScoreDoc?.name} <Icon icon="tabler:download" />
                    </Link>
                  </Typography>
                </Tooltip>
              )}
            </Grid>
            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Polizeiliches Führungszeugnis :
              </Typography>{' '}
              {partnerOnboarding.companyLogo?.id && (
                <Tooltip title={partnerOnboarding.companyLogo?.name}>
                  <Typography
                    as="span"
                    sx={{
                      maxWidth: '150px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                    <Link href={partnerOnboarding.companyLogo?.downloadUrl ?? '/'} target="_blank">
                      {partnerOnboarding.companyLogo?.name} <Icon icon="tabler:download" />
                    </Link>
                  </Typography>
                </Tooltip>
              )}
            </Grid>
            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Rechnung/Quittung Beantragung :
              </Typography>{' '}
              {partnerOnboarding.tradeRegisterDoc?.id && (
                <Tooltip title={partnerOnboarding.tradeRegisterDoc?.name}>
                  <Typography
                    as="span"
                    sx={{
                      maxWidth: '150px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                    <Link
                      href={partnerOnboarding.tradeRegisterDoc?.downloadUrl ?? '/'}
                      target="_blank"
                      rel="noopener noreferrer">
                      {partnerOnboarding.tradeRegisterDoc?.name} <Icon icon="tabler:download" />
                    </Link>
                  </Typography>
                </Tooltip>
              )}
            </Grid>
            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Personalausweis :
              </Typography>{' '}
              {partnerOnboarding.photoIdDoc?.id && (
                <Tooltip title={partnerOnboarding.photoIdDoc?.name}>
                  <Typography
                    as="span"
                    sx={{
                      maxWidth: '150px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                    <Link
                      href={partnerOnboarding.photoIdDoc?.downloadUrl ?? '/'}
                      target="_blank"
                      rel="noopener noreferrer">
                      {partnerOnboarding.photoIdDoc?.name} <Icon icon="tabler:download" />
                    </Link>
                  </Typography>
                </Tooltip>
              )}
            </Grid>
            <Grid item xs={12}>
              <Typography as="span" fontWeight={600}>
                Vermögensschadenhaftpflichtversicherung :
              </Typography>{' '}
              {partnerOnboarding.insuranceDoc?.id && (
                <Tooltip title={partnerOnboarding.insuranceDoc?.name}>
                  <Typography
                    as="span"
                    sx={{
                      maxWidth: '150px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                    <Link
                      href={partnerOnboarding.insuranceDoc?.downloadUrl ?? '/'}
                      target="_blank"
                      rel="noopener noreferrer">
                      {partnerOnboarding.insuranceDoc?.name} <Icon icon="tabler:download" />
                    </Link>
                  </Typography>
                </Tooltip>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card
        id="legals"
        sx={{
          marginBottom: '1px',
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0
        }}>
        <CardHeader
          title="Legal"
          action={
            <Button
              variant="text"
              onClick={() => {
                toggleSideBar();
                setFormEdit('legal');
              }}>
              <Icon icon="ion:pencil" />
              <span style={{ marginLeft: '6px' }}>Edit</span>
            </Button>
          }></CardHeader>
        <CardContent>
          <Grid container spacing={2} justifyContent="space-between" alignItems="center">
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Impressum URL:
              </Typography>{' '}
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.impressumLink}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Impressum :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.impressum}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Box mt={4}>
        <Button variant="contained" size="large" width="30%">
          Save
        </Button>
      </Box>
    </>
  );
}

export default Details;
