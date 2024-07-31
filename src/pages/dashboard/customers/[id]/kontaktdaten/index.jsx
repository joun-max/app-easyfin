import { setSingleCustomer } from '@/redux/slices/customerSlice';
import React, { useState, useEffect } from 'react';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import { Icon } from '@iconify/react';
import Dcard from '@/views/components/Cards/Dcard';
import {
  Stack,
  Typography,
  Box,
  Grid,
  Chip,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  FormControl,
  ButtonGroup
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { CsTextField } from '@/@core/components/styledComponents';
import { CustomerGetContacts } from '@/services/api/private/Customer';
import Email from './Email';

function Kontaktdaten(props) {
  const [showAdd, setShowAdd] = useState(false);
  const [alignment, setAlignment] = React.useState('Private');
  const [pGroup, setPGroup] = useState('email');
  const [gGroup, setGGroup] = useState('email');
  const [contacts, setContacts] = useState([]);

  const dispatch = useDispatch();
  const customer = useSelector((state) => state.customer.customer);

  const getContacts = async () => {
    try {
      let profile = await CustomerGetContacts(props.id);
      if (profile && profile.success) {
        console.log(profile);
        // dispatch(setSingleCustomer(profile.data.profile));
        setContacts(profile.data.contacts);
      }
    } catch (error) {
      toast.error(error);
    }
  };

  useEffect(() => {
    if (props.id) {
      getContacts();
    }
  }, [dispatch]);

  const handleChange = (event, newAlignment) => {
    setAlignment(newAlignment);
  };

  const iconSwitch = (type) => {
    switch (type) {
      case 'EMAIL':
        return <Icon icon="carbon:email" width={25} />;
      case 'MOBILE':
        return <Icon icon="cbi:apple-iphone" width={25} />;
      case 'TELEPHONE':
        return <Icon icon="tabler:phone" width={25} />;
      case 'FAX':
        return <Icon icon="material-symbols-light:fax-outline" width={25} />;
      case 'WEBSITE':
        return <Icon icon="fluent-mdl2:website" width={25} />;
      default:
        break;
    }
  };

  return (
    <CustomerLayout id={props.id}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
        <Box>
          <Typography as="h5" variant="h5">
            Kontaktdaten
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={() => setShowAdd((prevState) => !prevState)}>
            <Icon icon="ic:round-plus" width={25} /> Kontaktdaten hinzufügen
          </Button>
        </Box>
      </Stack>
      {showAdd && (
        <Box>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <ToggleButtonGroup
                fullWidth
                size="small"
                color="primary"
                value={alignment}
                exclusive
                onChange={handleChange}
                aria-label="Platform">
                <ToggleButton fullWidth value="Private" sx={{ textTransform: 'initial' }}>
                  Privatkunde
                </ToggleButton>
                <ToggleButton fullWidth value="guest" sx={{ textTransform: 'initial' }}>
                  Geschäftskunde
                </ToggleButton>
              </ToggleButtonGroup>
            </Grid>

            {alignment === 'Private' ? (
              <>
                <Grid item xs={12}>
                  <ButtonGroup aria-label="Basic button group" fullWidth>
                    <Button variant={pGroup === 'email' ? 'contained' : 'outlined'}>E-Mail</Button>
                    <Button variant={pGroup === 'mobil' ? 'contained' : 'outlined'}>Mobil</Button>
                    <Button variant={pGroup === 'telefon' ? 'contained' : 'outlined'}>
                      Telefon
                    </Button>
                    <Button variant={pGroup === 'fax' ? 'contained' : 'outlined'}>Fax</Button>
                    <Button variant={pGroup === 'website' ? 'contained' : 'outlined'}>
                      Website
                    </Button>
                  </ButtonGroup>
                </Grid>
                <Grid item xs={12}>
                  <Email />
                </Grid>
              </>
            ) : (
              <>
                <Grid item xs={12}>
                  <ButtonGroup aria-label="Basic button group" fullWidth>
                    <Button variant={pGroup === 'email' ? 'contained' : 'outlined'}>E-Mail</Button>
                    <Button variant={pGroup === 'mobil' ? 'contained' : 'outlined'}>Mobil</Button>
                    <Button variant={pGroup === 'telefon' ? 'contained' : 'outlined'}>
                      Telefon
                    </Button>
                    <Button variant={pGroup === 'fax' ? 'contained' : 'outlined'}>Fax</Button>
                    <Button variant={pGroup === 'website' ? 'contained' : 'outlined'}>
                      Website
                    </Button>
                  </ButtonGroup>
                </Grid>
              </>
            )}
          </Grid>
        </Box>
      )}

      {contacts && contacts.length > 0 && (
        <>
          {contacts.map((contact, index) => {
            return (
              <Box sx={{ borderTop: '1px solid #ccc' }} mt={6}>
                {console.log('CONTACT', contact)}
                <Grid container spacing={4} alignItems="center" p={4}>
                  <Grid item xs={12} sm={6}>
                    <Stack direction="row" alignItems="center" gap={3}>
                      {iconSwitch(contact['@type'])}
                      <Typography variant="h6"> {contact.value}</Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} sm={1}>
                    {contact?.stared ? (
                      <Icon icon="tabler:star-filled" width={25} />
                    ) : (
                      <Icon icon="tabler:star" width={25} />
                    )}
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    {contact?.type === 'PRIVATE' ? (
                      <Chip label="Privat" />
                    ) : (
                      <Chip label="Geschäfts" />
                    )}
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Stack direction="row" justifyContent="end">
                      <Dcard text="Anrufen"></Dcard>
                    </Stack>
                  </Grid>
                </Grid>
              </Box>
            );
          })}
        </>
      )}
    </CustomerLayout>
  );
}

export default Kontaktdaten;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
