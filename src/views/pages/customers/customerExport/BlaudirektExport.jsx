import React, { useState, useEffect } from 'react';
import { blauDirektAccountList, BlauDirektExport } from '@/services/api/private/Intigrations';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  MenuItem,
  Select,
  Skeleton,
  Typography
} from '@mui/material';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';

function BlaudirektExport({ customerId }) {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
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
      setActionLoading(true);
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
      setActionLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <FormControl fullWidth>
          <Typography as="label" className="form-label">
            Integrations
          </Typography>
          {loading ? (
            <Skeleton variant="rectangular" width="100%" height={40} animation="wave" />
          ) : (
            <Select
              name="integration"
              value={formik.values.integration}
              onChange={formik.handleChange}
              size="small">
              {intigrationAccounts.map((account) => (
                <MenuItem key={account._id} value={account._id}>
                  {account.name}
                </MenuItem>
              ))}
            </Select>
          )}
          {formik.touched.integration && formik.errors.integration && (
            <Typography color="error" variant="label5">
              {formik.errors.integration}
            </Typography>
          )}
        </FormControl>

        <Box mt={5}>
          <Button
            variant="contained"
            size="small"
            type="submit"
            disabled={loading || actionLoading}>
            <Translations text="INTEGRATION.EXPORT" />{' '}
            {actionLoading && <CircularProgress size={15} />}
          </Button>
        </Box>
      </form>
    </>
  );
}

export default BlaudirektExport;
