import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import List from './List';
import { ToastContainer } from 'react-toastify';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import CloseBtn from '@/views/components/atom/CloseBtn';
import { allCustomerApi } from '@/services/api/private';
import { useAuth } from '@/hooks/useAuth';
import ErrorBoundary from '@/services/ErrorBoundary';

const NewLeads = () => {
  const [openProjectLead, setOpenProjectLead] = useState();
  const [loading, setLoading] = useState(true);
  const [allCustomers, setAllCustomers] = useState([]);
  const [newCustomer, setNewCustomerEmail] = useState('');
  const { customers, addAllCustomer } = useAuth();
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const handleClose = () => {
    setOpenProjectLead(false);
  };

  const getCustomers = () => {
    try {
      if (customers && Array.isArray(customers) && customers.length > 0) {
        setAllCustomers(customers);
        setLoading(false);
        return false;
      }
      allCustomerApi()
        .then((res) => {
          if (res && res.success) {
            setAllCustomers(res.data.customers || []);
            addAllCustomer(res.data.customers);
          } else {
            toast.error('Failed to fetch customers', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch(() => {});
    } catch (error) {
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCustomers();
  }, []);

  return (
    <>
      <Stack direction="row" justifyContent="start" gap={5} mb={5} flexWrap="wrap">
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="MENU.LEADS" />
          </Typography>
        </Box>

        <Box ml="auto">
          {/* <Button
            variant="contained"
            sx={{ textTransform: 'initial' }}
            disabled={loading}
            onClick={() => setOpenProjectLead(true)}>
            <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} /> New project lead
          </Button> */}
        </Box>
      </Stack>

      <ErrorBoundary>
        <Card>
          <List />
        </Card>
      </ErrorBoundary>

      <MuiDrawer open={openProjectLead}>
        <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'} mb={5}>
          <Typography as="h5" variant="h6">
            Project lead
          </Typography>
          <CloseBtn close={handleClose} />
        </Stack>

        <Box>
          <Box>
            {allCustomers && allCustomers.length > 0 && (
              <>
                <Typography as="label" variant="label3" mb={1}>
                  <Translations text="APPLICANT_FORM.CUSTOMERS" />
                </Typography>

                <FormControl size="small" fullWidth>
                  <Autocomplete
                    name="customer"
                    value={allCustomers.find((c) => c.id === selectedCustomer) || null}
                    onChange={(event, newValue) => {
                      setSelectedCustomer(newValue?.id || '');
                    }}
                    size="small"
                    disablePortal
                    id="allCustomers"
                    options={allCustomers}
                    getOptionLabel={(option) => option.name || ''}
                    renderOption={(props, option) => (
                      <Box component="li" {...props}>
                        <Typography as="p">{option.name}</Typography>
                        <Typography as="p" fontSize={'13px'} color={'text.secondary'} ml={1}>
                          ({option.email})
                        </Typography>
                      </Box>
                    )}
                    renderInput={(params) => <TextField {...params} name="customer" />}
                  />
                  {/* <FormHelperText className="form_error_absolute">
                    {formik.touched.customer && formik.errors.customer}
                  </FormHelperText> */}
                </FormControl>
              </>
            )}
          </Box>
        </Box>
      </MuiDrawer>

      <ToastContainer position="bottom-left" />
    </>
  );
};

export default NewLeads;
