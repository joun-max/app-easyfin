import { CustomerGetAddresses, DeleteAddress } from '@/services/api/private/Customer';
import { formatAddress, formatAddress2 } from '@/utils/hepler';
import AddNewAddress from '@/views/components/forms/AddNewAddress';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import Documnet from '@/views/pages/customers/Documnet';
import Translations from '@/layouts/components/Translations';

import { Icon } from '@iconify/react';
import {
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stack,
  Typography,
  Box,
  Drawer,
  IconButton
} from '@mui/material';
import e from 'cors';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import AlertDialog from '@/views/components/AlertDialog';
import Image from 'next/image';

function Adressen(props) {
  const [sideDrawer, setSideDrawer] = useState(false);
  const [reload, setReload] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [editAddess, setEditAddress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleteAlert, setDeleteAlert] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [mainAddress, setMainAddress] = useState({});
  const [customerNotFound, setCustomerNotFound] = useState(false);

  const openDeleteAlert = (contact) => {
    setAddressToDelete(contact);
    setDeleteAlert(true);
  };
  const closeDeleteAlert = (contact) => {
    setAddressToDelete(null);
    setDeleteAlert(false);
  };
  const handleClose = () => {
    setSideDrawer(false);
    setEditAddress(null);
    setReload((prev) => !prev);
  };
  const handleOpen = () => {
    setSideDrawer(true);
  };

  useEffect(() => {
    if (props.id) {
      getAddresses();
    }
  }, [reload]);

  const getAddresses = async () => {
    setLoading(true);
    try {
      let res = await CustomerGetAddresses(props.id);
      if (res && res.success) {
        setLoading(false);

        let mainAdd = res.data.addresses && res.data.addresses.find((item) => item.isMain);

        setMainAddress(mainAdd);
        setAddresses(res.data.addresses);
      } else {
        if (profile.status === 409) {
          setCustomerNotFound(true);
        }
        setLoading(false);

        toast.error('Failed to fetch addresses');
      }
    } catch (error) {
      setLoading(false);

      toast.error(error);
    }
  };

  const EditAddress = (address) => {
    setEditAddress(address);
    handleOpen();
  };
  const removeAddress = async () => {
    setLoading(true);
    try {
      let res = await DeleteAddress(props.id, addressToDelete._id);
      if (res && res.success) {
        setLoading(false);
        closeDeleteAlert();
        setAddresses((prev) => prev.filter((add) => addressToDelete._id !== add._id));
      } else {
        toast.error('Failed to delete address');
      }
    } catch (error) {
      setLoading(false);

      toast.error(error);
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
    <>
      <CustomerLayout id={props.id}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography as="h5" variant="h5">
            <Translations text="CUSTOMERS.ADDRESSES.TITLE" />
          </Typography>
          <Button variant="contained" onClick={handleOpen}>
            <Icon icon="ic:round-plus" width={25} />{' '}
            <Translations text="CUSTOMERS.ADDRESSES.ADD_ADDRESS" />
          </Button>
        </Stack>

        <Box mt={6} sx={(theme) => ({ border: '1px solid #ccc', borderRadius: '4px' })}>
          <Box p={4}>
            <Stack direction="row" alignItems="center" gap={3}>
              <Box>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1.9em"
                  height="1.9em"
                  viewBox="0 0 32 32">
                  <g fill="none">
                    <path
                      fill="#f3c07b"
                      fillRule="evenodd"
                      d="M10 8.834V3.523A.528.528 0 0 0 9.467 3H6.543A.53.53 0 0 0 6 3.523v8.646l-1 .833v16h22v-15L16.07 3.772z"
                      clipRule="evenodd"></path>
                    <path
                      fill="#8c5543"
                      d="M15.92 27.003H8.08c-.04 0-.08-.04-.08-.08v-10.53c0-.75.61-1.36 1.36-1.36h5.29c.75 0 1.36.61 1.36 1.36v10.53c-.01.04-.05.08-.09.08"></path>
                    <path fill="#402a32" d="M14.5 21.002a.5.5 0 1 0 0-1a.5.5 0 0 0 0 1"></path>
                    <path
                      fill="#d3d3d3"
                      d="M15.96 28.002H8c-.55 0-1-.45-1-1s.45-1 1-1h7.96c.55 0 1 .45 1 1s-.45 1-1 1"></path>
                    <path
                      fill="#00f397"
                      d="M30 29.002H2v-.09c0-1.06.85-1.91 1.91-1.91h24.18c1.05 0 1.91.85 1.91 1.91z"></path>
                    <path
                      fill="#f8312f"
                      d="m16.88 2.353l12.76 12.57c.48.47.48 1.23 0 1.69c-.47.47-1.24.47-1.72 0l-11.9-11.72l-11.94 11.76c-.47.47-1.24.47-1.72 0s-.48-1.23 0-1.7l12.8-12.6c.47-.47 1.24-.47 1.72 0"></path>
                    <path
                      fill="#83cbff"
                      d="M23.14 21.002h-4.28c-.48 0-.86-.38-.86-.86v-4.28c0-.47.38-.86.86-.86h4.28c.47 0 .86.38.86.86v4.28c0 .48-.38.86-.86.86"></path>
                  </g>
                </svg>
              </Box>
              <Box>
                <Typography as="p" variant="body1">
                  {' '}
                  <Translations text="CUSTOMERS.ADDRESSES.PRIMARY_RESIDENCE" />
                </Typography>
              </Box>
            </Stack>

            <Typography mb={8}>{formatAddress2(mainAddress)}</Typography>

            <Button variant="outlined" onClick={handleOpen}>
              <Translations text="CUSTOMERS.ADDRESSES.EDIT" />
            </Button>
          </Box>
          {addresses &&
            addresses.length > 0 &&
            addresses.map((address, index) => (
              <Box p={4} borderTop="1px solid #ccc" key={`${address['type']?.charAt(0)}_${index}`}>
                <Stack direction="row" alignItems="center" gap={4}>
                  <Box>
                    <Typography
                      as="p"
                      sx={(theme) => ({
                        background: theme.palette.primary.main,
                        color: '#fff',
                        height: '25px',
                        width: '25px',
                        textAlign: 'center',
                        borderRadius: '4px'
                      })}>
                      {address['type'] && address['type']?.charAt(0)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body1">{formatAddress2(address)}</Typography>
                  </Box>
                  <Box marginLeft="auto">
                    <Button
                      variant="outlined"
                      onClick={() => {
                        EditAddress(address);
                      }}>
                      <Translations text="CUSTOMERS.ADDRESSES.CHANGE" />
                    </Button>
                  </Box>
                  <IconButton onClick={() => openDeleteAlert(address)}>
                    <Icon icon="tabler:trash" style={{ color: '#f00' }} />
                  </IconButton>
                </Stack>
              </Box>
            ))}
        </Box>

        {/* Address add/edit component */}
        <Drawer
          anchor="right"
          open={sideDrawer}
          onClose={handleClose}
          sx={{
            '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
          }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
            <Typography variant="h6" fontWeight={600}>
              {editAddess && 'Adresse bearbeiten'}
              {!editAddess && 'Neue Adresse hinzufügen'}
            </Typography>
            <IconButton size="small" onClick={handleClose}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="1.5em"
                viewBox="0 0 32 32">
                <path
                  fill="currentColor"
                  d="M17.414 16L24 9.414L22.586 8L16 14.586L9.414 8L8 9.414L14.586 16L8 22.586L9.414 24L16 17.414L22.586 24L24 22.586z"></path>
              </svg>
            </IconButton>
          </Stack>
          <AddNewAddress id={props.id} close={handleClose} editAddress={editAddess} />
        </Drawer>
        <AlertDialog
          save={removeAddress}
          open={deleteAlert}
          close={closeDeleteAlert}
          title={<Translations text="CUSTOMERS.ADDRESSES.DELETE_CONFIRM_TITLE" />}
          content={<Translations text="CUSTOMERS.ADDRESSES.DELETE_CONFIRM_CONTENT" />}
        />
      </CustomerLayout>
      <ToastContainer position="bottom-left" autoClose={5000} />
      {/* <Documnet/> */}
    </>
  );
}

export default Adressen;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
