import { setSingleCustomer, setLoading } from '@/redux/slices/customerSlice';
import { CustomerOverview } from '@/services/api/private/Customer';
import ErrorBoundary from '@/services/ErrorBoundary';
import { formatPhoneNumber, groupByType } from '@/utils/hepler';
import Dcard from '@/views/components/Cards/Dcard';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import Documnet from '@/views/pages/customers/Documnet';

import { Icon } from '@iconify/react';
import { Stack, Typography, Box, Grid, Chip, Button, LinearProgress } from '@mui/material';
import Link from 'next/link';

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

function Overview(props) {
  const dispatch = useDispatch();
  const overview = useSelector((state) => state.customer.customer);
  const loading = useSelector((state) => state.customer.loading);
  const [contactsGroup, setContactsGroup] = useState([]);

  const getOverview = async () => {
    dispatch(setLoading(true));
    try {
      let profile = await CustomerOverview(props.id);
      if (profile && profile.success) {
        dispatch(setSingleCustomer(profile.data.profile));
        if (profile.data.profile.contacts) {
          let contactGroup = groupByType(profile.data.profile.contacts, '@type');
          if (contactGroup) {
            setContactsGroup(contactGroup);
          }
        }

        dispatch(setLoading(false));
      }
    } catch (error) {
      toast.error(error);
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    if (props.id) {
      getOverview();
    }
  }, [dispatch]);

  return (
    <>
      <CustomerLayout id={props.id}>
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <ErrorBoundary>
              <Dcard icon="tabler:phone">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  (overview?.data?.contacts.find((contact) => contact['@type'] === 'TELEPHONE') ||
                    overview?.data?.contacts.find((contact) => contact['@type'] === 'MOBILE')) && (
                    <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                      {overview?.data?.contacts &&
                        overview?.data?.contacts.length > 0 &&
                        overview?.data?.contacts &&
                        overview?.data?.contacts.find(
                          (contact) => contact['@type'] === 'TELEPHONE'
                        ) && (
                          <Box as="li" padding="5px 8px">
                            <Typography as="p">Telefon</Typography>
                          </Box>
                        )}

                      {overview?.data?.contacts && overview?.data?.contacts.length > 0 && (
                        <>
                          {overview?.data?.contacts &&
                            overview?.data?.contacts.map((contact, index) => {
                              if (contact['@type'] === 'TELEPHONE') {
                                return (
                                  <Box as="li" padding="5px 8px">
                                    <Link href={`tel:${contact.value}`}>
                                      <Typography
                                        as="span"
                                        variant="label1"
                                        sx={{ display: 'flex', alignItems: 'center' }}>
                                        {formatPhoneNumber(contact.value)}
                                        {contact?.stared && (
                                          <Icon icon="material-symbols-light:star" width={25} />
                                        )}
                                      </Typography>
                                    </Link>
                                  </Box>
                                );
                              }
                            })}
                        </>
                      )}

                      {overview?.data?.contacts &&
                        overview?.data?.contacts.length > 0 &&
                        overview?.data?.contacts &&
                        overview?.data?.contacts.find(
                          (contact) => contact['@type'] === 'MOBILE'
                        ) && (
                          <Box as="li" padding="5px 8px">
                            <Typography as="p">Mobil</Typography>
                          </Box>
                        )}

                      {overview?.data?.contacts && overview?.data?.contacts.length > 0 && (
                        <>
                          {overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'MOBILE') {
                              return (
                                <Box as="li" padding="5px 8px">
                                  <Link href={`tel:${contact.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {formatPhoneNumber(contact.value)}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                        </>
                      )}
                    </Box>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="mdi-light:email">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'EMAIL') && (
                    <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                      {overview?.data?.contacts && overview?.data?.contacts.length > 0 && (
                        <>
                          {overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'EMAIL') {
                              return (
                                <Box as="li" padding="5px 8px">
                                  <Link href={`mailto:${contact.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {contact.value}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                        </>
                      )}
                    </Box>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="fa6-solid:comment-sms">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'MOBILE') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'MOBILE') {
                              return (
                                <Box as="li" padding="5px 8px">
                                  <Link href={`tel:${contact.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {formatPhoneNumber(contact.value)}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="ic:baseline-whatsapp">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'MOBILE') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'MOBILE') {
                              return (
                                <Box as="li" padding="5px 8px">
                                  <Link href={`tel:${contact.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {formatPhoneNumber(contact.value)}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="icon-park-twotone:phone-one">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'FAX') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'FAX') {
                              return (
                                <Box as="li" padding="5px 8px">
                                  <Typography
                                    as="span"
                                    variant="label1"
                                    sx={{ display: 'flex', alignItems: 'center' }}>
                                    {formatPhoneNumber(contact.value)}
                                    {contact?.stared && (
                                      <Icon icon="material-symbols-light:star" width={25} />
                                    )}
                                  </Typography>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="ph:file-light">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'WEBSITE') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'WEBSITE') {
                              return (
                                <Box as="li" padding="5px 8px">
                                  <Typography
                                    as="span"
                                    variant="label1"
                                    sx={{ display: 'flex', alignItems: 'center' }}>
                                    {contact.value}
                                    {contact?.stared && (
                                      <Icon icon="material-symbols-light:star" width={25} />
                                    )}
                                  </Typography>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
          </Stack>
        </Box>
        <Typography as="h4" variant="h4" my={8}>
          Übersicht
        </Typography>
        <Box sx={{ border: '1px solid #ccc', borderRadius: '4px' }}>
          <ErrorBoundary>
            <Stack direction="row" p={3} sx={{ background: '#f5f5f5' }}>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
                <Icon icon="gg:profile" width={25} style={{ color: '#9ddf81' }} />
                <Typography variant="h6">
                  {overview?.data?.firstName ? overview?.data?.firstName : 'John'}
                  {overview?.data?.lastName ? overview.lastName : 'doe'}
                </Typography>
              </Box>
              <Box marginLeft="auto">
                <Typography>5973634364</Typography>
              </Box>
            </Stack>
          </ErrorBoundary>
          <Grid container padding="18px 25px" spacing={6}>
            <Grid item xs={12} sm={6}>
              <Typography variant="h5">
                <ErrorBoundary>
                  {overview?.data?.firstName ? overview?.data?.firstName : 'John'}{' '}
                  {overview?.data?.lastName ? overview.lastName : 'doe'}
                </ErrorBoundary>
              </Typography>
              <Typography my={6}>Hauptwohnsitz:</Typography>
              <Typography mb={2} variant="label1">
                Untermarkt 21
              </Typography>
              <Typography mb={2} variant="label1">
                65589 Hadamar
              </Typography>
              <Typography mb={8} variant="label1">
                Deutschland
              </Typography>

              <Stack direction="row" gap={'4rem'} alignItems="center">
                <Box
                  sx={{
                    display: 'flex',
                    border: '1px solid #eee',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    padding: '10px 18px',
                    gap: '10px'
                  }}>
                  <Icon icon="raphael:chat" width={25} />
                  <Typography>per Sie</Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    border: '1px solid #eee',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    padding: '10px 18px',
                    gap: '10px'
                  }}>
                  <Icon icon="majesticons:cake-line" width={25} />
                  <Typography>35</Typography>
                </Box>
              </Stack>
              <Typography mt={8}>Verträge:</Typography>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mt={3}
                sx={{
                  border: '1px solid #eee',
                  backgroundColor: '#f5f5f5',
                  borderRadius: '4px',
                  padding: '10px 18px',
                  gap: '5rem'
                }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Icon icon="bitcoin-icons:copy-filled" width={30} />
                  <Typography>3</Typography>
                </Box>
                <Box sx={{ width: '100%' }}>
                  <LinearProgress sx={{ height: '20px' }} variant="determinate" value={80} />
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box mb={6}>
                <Typography>Vermittler:</Typography>
                <Typography variant="h6">
                  2815DC - KH24 Service GmbH <Chip label="Betreuer" color="primary" />
                </Typography>
              </Box>
              <Box mb={6}>
                <Typography>Geburtsdatum::</Typography>
                <Typography variant="h6">11.04.1989</Typography>
              </Box>
              <Box mb={6}>
                <Typography>Beruf:</Typography>
                <Typography variant="h6">Versicherungsmakler</Typography>
              </Box>
              <Box mb={6}>
                <Typography>Staatsangehörigkeit:</Typography>
                <Typography variant="h6">Deutschland</Typography>
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                  <ErrorBoundary>
                    <Dcard text="Bearbeiten"></Dcard>
                  </ErrorBoundary>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Box>
          <Stack direction={'row'} alignItems="center" mt={8} justifyContent="space-between">
            <Typography variant="h5">Tag</Typography>
            <Button variant="contained">
              <Icon icon="ic:round-plus" width={25} /> Neues Tag hinzufügen
            </Button>
          </Stack>
          <Box
            mt={3}
            sx={{
              border: '1px solid #ccc',
              padding: '2.5rem 1rem',
              display: 'flex',
              borderRadius: '4px',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
            <Typography>Für diesen Kunden wurden noch keine Tags erstellt.</Typography>
          </Box>
        </Box>

        <Box>
          <Stack direction={'row'} alignItems="center" mt={8} justifyContent="space-between">
            <Typography variant="h5">Notizen</Typography>
            <Button variant="contained">
              <Icon icon="ic:round-plus" width={25} /> Notiz hinzufügen
            </Button>
          </Stack>
          <Box
            mt={3}
            sx={{
              border: '1px solid #ccc',
              padding: '1rem',
              display: 'flex',
              borderRadius: '4px',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
            <Typography>Für diesen Kunden wurden noch keine Notizen erstellt.</Typography>
          </Box>
        </Box>
      </CustomerLayout>

      {/* <Documnet /> */}
    </>
  );
}

export default Overview;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
