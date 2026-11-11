import { setSingleCustomer } from '@/redux/slices/customerSlice';
import React, { useState, useEffect } from 'react';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import { Icon } from '@iconify/react';
import Dcard from '@/views/components/Cards/Dcard';
import Translations from '@/layouts/components/Translations';
import NoRecord from '@/images/NoRecord.jpg';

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
  ButtonGroup,
  IconButton
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { CsTextField } from '@/@core/components/styledComponents';
import { CustomerGetContacts, DeleteContact, EditContacts } from '@/services/api/private/Customer';
import Email from './Email';
import Mobile from './Mobile';
import Telephone from './Telephone';
import Fax from './Fax';
import Website from './Website';
import Link from 'next/link';
import AlertDialog from '@/views/components/AlertDialog';
import { formatPhoneNumber } from '@/utils/hepler';
import Image from 'next/image';

function Kontaktdaten(props) {
  const [showAdd, setShowAdd] = useState(false);
  const [alignment, setAlignment] = React.useState('PRIVATE');
  const [pGroup, setPGroup] = useState('email');
  const [contacts, setContacts] = useState([]);
  const [reload, setReload] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const customer = useSelector((state) => state.customer.customer);
  const [deleteAlert, setDeleteAlert] = useState(false);
  const [contactToDelete, setContactToDelete] = useState(null);
  const [customerNotFound, setCustomerNotFound] = useState(false);

  const openDeleteAlert = (contact) => {
    setContactToDelete(contact);
    setDeleteAlert(true);
  };
  const closeDeleteAlert = (contact) => {
    setContactToDelete(null);
    setDeleteAlert(false);
  };

  const getContacts = async () => {
    try {
      let profile = await CustomerGetContacts(props.id);
      if (profile && profile.success) {
        // dispatch(setSingleCustomer(profile.data.profile));
        setContacts(profile.data.contacts);
      } else {
        if (profile.status === 409) {
          setCustomerNotFound(true);
        }
      }
    } catch (error) {
      toast.error(error);
    }
  };

  useEffect(() => {
    if (props.id) {
      getContacts();
    }
  }, [dispatch, reload]);

  const handleChange = (event, newAlignment) => {
    setAlignment(newAlignment);
  };

  const iconSwitch = (type) => {
    switch (type) {
      case 'EMAIL':
        return <Icon icon="carbon:email" width={25} style={{ flexShrink: 0 }} />;
      case 'MOBILE':
        return <Icon icon="ant-design:mobile-outlined" width={25} style={{ flexShrink: 0 }} />;
      case 'TELEPHONE':
        return <Icon icon="tabler:phone" width={25} style={{ flexShrink: 0 }} />;
      case 'FAX':
        return (
          <Icon icon="material-symbols-light:fax-outline" width={25} style={{ flexShrink: 0 }} />
        );
      case 'WEBSITE':
        return <Icon icon="fluent-mdl2:website" width={25} style={{ flexShrink: 0 }} />;
      default:
        break;
    }
  };
  const actionSwitch = (type, value) => {
    switch (type) {
      case 'EMAIL':
        return (
          <Link href={`mailto:${value}`}>
            <Button variant="outlined" sx={{ minWidth: '120px' }}>
              E-mail
            </Button>
          </Link>
        );
      case 'MOBILE':
        return (
          <Link href={`tel:${value}`}>
            <Button variant="outlined" sx={{ minWidth: '120px' }}>
              Anrufen
            </Button>
          </Link>
        );
      case 'TELEPHONE':
        return (
          <Link href={`tel:${value}`}>
            <Button variant="outlined" sx={{ minWidth: '120px' }}>
              Anrufen
            </Button>
          </Link>
        );
      case 'FAX':
        return (
          <Link href={`tel:${value}`}>
            <Button variant="outlined" sx={{ minWidth: '120px' }}>
              Anrufen
            </Button>
          </Link>
        );
      case 'WEBSITE':
        return (
          <Link href={value}>
            <Button variant="outlined" sx={{ minWidth: '120px' }}>
              Öffnen{' '}
            </Button>
          </Link>
        );
      default:
        break;
    }
  };

  const valueSwitch = (type, value) => {
    switch (type) {
      case 'EMAIL':
        return (
          <Typography variant="h6" sx={{ wordBreak: 'break-all' }}>
            {' '}
            {value}
          </Typography>
        );
      case 'MOBILE':
        return (
          <Typography variant="h6" sx={{ wordBreak: 'break-all' }}>
            {' '}
            {formatPhoneNumber(value)}
          </Typography>
        );
      case 'TELEPHONE':
        return (
          <Typography variant="h6" sx={{ wordBreak: 'break-all' }}>
            {' '}
            {formatPhoneNumber(value)}
          </Typography>
        );
      case 'FAX':
        return (
          <Typography variant="h6" sx={{ wordBreak: 'break-all' }}>
            {' '}
            {value}
          </Typography>
        );
      case 'WEBSITE':
        return (
          <Typography variant="h6" sx={{ wordBreak: 'break-all' }}>
            {' '}
            {value}
          </Typography>
        );
      default:
        break;
    }
  };

  const handleToggleChange = (type) => {
    setPGroup(type);
  };

  const componentSwitch = (type) => {
    switch (type) {
      case 'email':
        return <Email id={props.id} type={alignment} reload={setReload} />;
      case 'mobil':
        return <Mobile id={props.id} type={alignment} reload={setReload} />;
      case 'telefon':
        return <Telephone id={props.id} type={alignment} reload={setReload} />;
      case 'fax':
        return <Fax id={props.id} type={alignment} reload={setReload} />;
      case 'website':
        return <Website id={props.id} type={alignment} reload={setReload} />;

      default:
        return <Email id={props.id} type={alignment} reload={setReload} />;
    }
  };

  const removeContact = async () => {
    setLoading(true);

    try {
      let res = await DeleteContact(props.id, contactToDelete._id);
      if (res && res.success) {
        setLoading(false);
        closeDeleteAlert();
        setContacts((prev) => prev.filter((add) => contactToDelete._id !== add._id));
      } else {
        toast.error('Failed to delete contact');
      }
    } catch (error) {
      setLoading(false);

      toast.error(error);
    }
  };

  const handleStar = async (contact, value) => {
    let sentData = {
      ...contact,
      stared: value
    };
    setContacts((prev) =>
      prev.filter((item) => {
        if (item._id === contact._id) {
          item.stared = value;
        }
        return item;
      })
    );
    try {
      let res = await EditContacts(props.id, contact._id, sentData);
    } catch (error) {
      console.log(error);
    }
  };

  if (customerNotFound) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center"
        gap={4}>
        <Box>
          <Image src={NoRecord} alt="no-record" width="200" height="200" />
        </Box>
        <Typography variant="h6">
          <Translations text="CUSTOMERS.CUSTOMER_NOT_FOUND" />
        </Typography>
      </Stack>
    );
  }

  return (
    <CustomerLayout id={props.id}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
        <Box>
          <Typography as="h5" variant="h5">
            <Translations text="CUSTOMERS.CONTACT_DATA.TITLE" />
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={() => setShowAdd((prevState) => !prevState)}>
            <Icon icon="ic:round-plus" width={25} />{' '}
            <Translations text="CUSTOMERS.CONTACT_DATA.ADD_CONTACT_DATA" />
          </Button>
        </Box>
      </Stack>
      {showAdd && (
        <Box>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              {/* <ToggleButtonGroup
                fullWidth
                size="small"
                color="primary"
                value={alignment}
                exclusive
                onChange={handleChange}
                aria-label="Platform">
                <4jnhon fullWidth value="PRIVATE" sx={{ textTransform: 'initial' }}>
                  Privatkunde
                </ToggleButton>
                <ToggleButton fullWidth value="BUSINESS" sx={{ textTransform: 'initial' }}>
                  Geschäftskunde
                </ToggleButton>
              </ToggleButtonGroup> */}
            </Grid>

            <>
              <Grid item xs={12}>
                <ButtonGroup aria-label="Basic button group" fullWidth>
                  <Button
                    onClick={() => handleToggleChange('email')}
                    variant={pGroup === 'email' ? 'contained' : 'outlined'}>
                    <Translations text="CUSTOMERS.CONTACT_DATA.EMAIL" />
                  </Button>
                  <Button
                    onClick={() => handleToggleChange('mobil')}
                    variant={pGroup === 'mobil' ? 'contained' : 'outlined'}>
                    <Translations text="CUSTOMERS.CONTACT_DATA.MOBILE" />
                  </Button>
                  <Button
                    onClick={() => handleToggleChange('telefon')}
                    variant={pGroup === 'telefon' ? 'contained' : 'outlined'}>
                    <Translations text="CUSTOMERS.CONTACT_DATA.PHONE" />
                  </Button>
                  <Button
                    onClick={() => handleToggleChange('fax')}
                    variant={pGroup === 'fax' ? 'contained' : 'outlined'}>
                    <Translations text="CUSTOMERS.CONTACT_DATA.FAX" />
                  </Button>
                  <Button
                    onClick={() => handleToggleChange('website')}
                    variant={pGroup === 'website' ? 'contained' : 'outlined'}>
                    <Translations text="CUSTOMERS.CONTACT_DATA.WEBSITE" />
                  </Button>
                </ButtonGroup>
              </Grid>
              <Grid item xs={12}>
                {componentSwitch(pGroup)}
              </Grid>
            </>
          </Grid>
        </Box>
      )}

      {contacts && contacts.length > 0 && (
        <>
          {contacts.map((contact, index) => {
            return (
              <Box sx={{ borderTop: '1px solid #ccc' }} mt={3} key={`${contact?.value}_${index}`}>
                <Grid container spacing={4} alignItems="center" p={2}>
                  <Grid item xs={12} sm={6}>
                    <Stack direction="row" alignItems="center" gap={3}>
                      {iconSwitch(contact?.['@type'])}
                      {valueSwitch(contact?.['@type'], contact?.value)}
                    </Stack>
                  </Grid>
                  <Grid item xs={12} sm={1}>
                    {contact?.stared ? (
                      <Icon
                        icon="tabler:star-filled"
                        width={25}
                        onClick={() => handleStar(contact, false)}
                      />
                    ) : (
                      <Icon
                        icon="tabler:star"
                        width={25}
                        onClick={() => handleStar(contact, true)}
                      />
                    )}
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    {contact?.type === 'PRIVATE' ? (
                      <Chip label={<Translations text="CUSTOMERS.CONTACT_DATA.PRIVATE" />} />
                    ) : (
                      <Chip label={<Translations text="CUSTOMERS.CONTACT_DATA.BUSINESS" />} />
                    )}
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Stack direction="row" justifyContent="end">
                      <Box>{actionSwitch(contact?.['@type'], contact?.value)}</Box>
                      <Box>
                        <IconButton onClick={() => openDeleteAlert(contact)}>
                          <Icon icon="tabler:trash" style={{ color: '#f00' }} />
                        </IconButton>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>
              </Box>
            );
          })}
        </>
      )}
      <AlertDialog
        save={removeContact}
        open={deleteAlert}
        close={closeDeleteAlert}
        title={<Translations text="CUSTOMERS.CONTACT_DATA.DELETE_CONFIRM_TITLE" />}
        content={<Translations text="CUSTOMERS.CONTACT_DATA.DELETE_CONFIRM_CONTENT" />}
      />
      <ToastContainer position="bottom-left" autoClose={5000} />
    </CustomerLayout>
  );
}

export default Kontaktdaten;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
