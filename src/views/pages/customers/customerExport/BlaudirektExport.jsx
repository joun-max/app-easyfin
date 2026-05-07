import React, { useState, useEffect } from 'react';
import { blauDirektAccountList, BlauDirektExport } from '@/services/api/private/Intigrations';
import { FormControl, MenuItem, Select, Skeleton, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';

function BlaudirektExport({ customerId }) {
  const [loading, setLoading] = useState(true);
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);

  const validateShema = yup.object().shape({
    integration: yup.string().required(<Translations text="ERRORS.REQUIRED_FIELD" />)
  });

  const formik = useFormik({
    initialValues: {
      integration: ''
    },
    validationSchema: validateShema,
    onSubmit: (values) => {
      exportCustomer(values?.integration);
    }
  });

  const getAccounts = async () => {
    try {
      setLoading(true);
      let resa = await blauDirektAccountList();
      if (resa && resa.success) {
        setIntigrationAccounts(resa.data?.integrations || []);
      } else {
        toast.error('Failed to fetch accounts');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAccounts();
  }, []);
  const exportCustomer = async (integrationId) => {
    try {
      setLoading(true);
      let res = await BlauDirektExport(integrationId, customerId);
      if (res && res.success) {
        toast.success('Successfully exported the customer data');
      } else {
        if (res && res.data?.error) {
          if (Array.isArray(res?.data?.error?.message)) {
            toast.error(res?.data?.error?.message.join(', '));
          } else {
            toast.error(res?.data?.error?.message);
          }
        } else {
          toast.error('Failed to export data');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form>
        <FormControl fullWidth>
          <Typography as="label" className="form-label">
            Integrations
          </Typography>
          {loading ? (
            <Skeleton variant="rectangular" width="100%" height={40} animation="wave" />
          ) : (
            <Select name="integration">
              {intigrationAccounts.map((account) => (
                <MenuItem key={account.id} value={account.id}>
                  {account.name}
                </MenuItem>
              ))}
            </Select>
          )}
        </FormControl>
      </form>
    </>
  );
}

export default BlaudirektExport;
