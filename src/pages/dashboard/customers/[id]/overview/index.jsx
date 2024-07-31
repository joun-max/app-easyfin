import { setSingleCustomer } from '@/redux/slices/customerSlice';
import { CustomerOverview } from '@/services/api/private/Customer';
import Dcard from '@/views/components/Cards/Dcard';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import Documnet from '@/views/pages/customers/Documnet';

import { Icon } from '@iconify/react';
import { Stack, Typography, Box, Grid, Chip, Button, LinearProgress } from '@mui/material';
import Link from 'next/link';

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

function Overview(props) {
  const dispatch = useDispatch();
  const overview = useSelector((state) => state.customer.customer);

  const getOverview = async () => {
    try {
      let profile = await CustomerOverview(props.id);
      if (profile && profile.success) {
        dispatch(setSingleCustomer(profile.data.profile));
      }
    } catch (error) {
      toast.error(error);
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
            <Dcard icon="tabler:phone">
              <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                <Box as="li" padding="5px 8px">
                  <Typography as="p">Telefon</Typography>
                </Box>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 9876-546 789 <Icon icon="material-symbols-light:star" width={25} />
                    </Typography>
                  </Link>
                </Box>
                <Box as="li" padding="5px 8px">
                  <Typography as="p">Mobil</Typography>
                </Box>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 9876-546 789 <Icon icon="material-symbols-light:star" width={25} />
                    </Typography>
                  </Link>
                </Box>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 9876-546 789
                    </Typography>
                  </Link>
                </Box>
              </Box>
            </Dcard>
            <Dcard icon="mdi-light:email">
              <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      martin.petter@baufi-service.com{' '}
                      <Icon icon="material-symbols-light:star" width={25} />
                    </Typography>
                  </Link>
                </Box>

                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      martin.petter@kredithaus24.com
                    </Typography>
                  </Link>
                </Box>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      E-Mail zu diesem Kunden
                    </Typography>
                  </Link>
                </Box>
              </Box>
            </Dcard>
            <Dcard icon="fa6-solid:comment-sms">
              <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 176 - 609 003 27
                      <Icon icon="material-symbols-light:star" width={25} />
                    </Typography>
                  </Link>
                </Box>

                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 160 - 481 59 21
                    </Typography>
                  </Link>
                </Box>
              </Box>
            </Dcard>
            <Dcard icon="ic:baseline-whatsapp">
              <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 176 - 609 003 27
                      <Icon icon="material-symbols-light:star" width={25} />
                    </Typography>
                  </Link>
                </Box>

                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 160 - 481 59 21
                    </Typography>
                  </Link>
                </Box>
              </Box>
            </Dcard>
            <Dcard icon="icon-park-twotone:phone-one">
              <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 176 - 609 003 27
                      <Icon icon="material-symbols-light:star" width={25} />
                    </Typography>
                  </Link>
                </Box>

                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 160 - 481 59 21
                    </Typography>
                  </Link>
                </Box>
              </Box>
            </Dcard>
            <Dcard icon="ph:file-light">
              <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 176 - 609 003 27
                      <Icon icon="material-symbols-light:star" width={25} />
                    </Typography>
                  </Link>
                </Box>

                <Box as="li" padding="5px 8px">
                  <Link href="tel:9876543213">
                    <Typography
                      as="span"
                      variant="label1"
                      sx={{ display: 'flex', alignItems: 'center' }}>
                      +49 - 160 - 481 59 21
                    </Typography>
                  </Link>
                </Box>
              </Box>
            </Dcard>
          </Stack>
        </Box>
        <Typography as="h4" variant="h4" my={8}>
          Übersicht
        </Typography>
        <Box sx={{ border: '1px solid #ccc', borderRadius: '4px' }}>
          <Stack direction="row" p={3} sx={{ background: '#f5f5f5' }}>
            <Box sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
              <Icon icon="gg:profile" width={25} style={{ color: '#9ddf81' }} />
              <Typography variant="h6">
                {overview?.firstName ? overview?.firstName : 'John'}{' '}
                {overview?.lastName ? overview.lastName : 'doe'}
              </Typography>
            </Box>
            <Box marginLeft="auto">
              <Typography>5973634364</Typography>
            </Box>
          </Stack>
          <Grid container padding="18px 25px" spacing={6}>
            <Grid item xs={12} sm={6}>
              <Typography variant="h5">
                {overview?.firstName ? overview?.firstName : 'John'}{' '}
                {overview?.lastName ? overview.lastName : 'doe'}
              </Typography>
              <Typography my={6}>Hauptwohnsitz:</Typography>
              <Typography mb={2} variant="label1">
                von-Martels-Straße
              </Typography>
              <Typography mb={2} variant="label1">
                48683 Ahaus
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
                  <Dcard text="Bearbeiten"></Dcard>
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
