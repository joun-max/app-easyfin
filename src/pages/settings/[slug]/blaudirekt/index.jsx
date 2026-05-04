import React, { useState } from 'react';

import { useFormik } from 'formik';
import {
  Paper,
  Button,
  Stack,
  Typography,
  Box,
  TextField,
  FormControl,
  CircularProgress
} from '@mui/material';
import BlauDirect from '@/images/BD.png';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import Image from 'next/image';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { blaudirektAccountAdd, ValidateblaudirektJSON } from '@/services/api/private/Intigrations';
import { toast } from 'react-toastify';

function Index() {
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bloading, setBLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [activeIntegration, setActiveIntegration] = useState(null);
  const { user } = useAuth();
  const router = useRouter();

  return (
    <Box>
      <Stack direction={'row'} alignItems={'center'}>
        <Stack direction={'row'} alignItems={'center'} gap={3}>
          <Image
            src={BlauDirect}
            width={50}
            height={50}
            alt="icon"
            style={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '3px'
            }}
          />
          <Typography as="h5" variant="h5">
            Blau Direkt integration accounts
          </Typography>
        </Stack>

        <Box ml="auto">
          <Button variant="outlined" size="small" onClick={() => setAccountModal(true)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={15}
              height={15}
              viewBox="0 0 16 16"
              style={{ marginRight: '8px' }}>
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M8 1.75a.75.75 0 0 1 .75.75v4.75h4.75a.75.75 0 0 1 0 1.5H8.75v4.75a.75.75 0 0 1-1.5 0V8.75H2.5a.75.75 0 0 1 0-1.5h4.75V2.5A.75.75 0 0 1 8 1.75"
                clipRule="evenodd"></path>
            </svg>{' '}
            Add new account
          </Button>
        </Box>
      </Stack>

      <MuiDrawer open={accountModal} onClose={() => setAccountModal(false)}>
        <ModalHeader title={'Add blaudirekt'} close={() => setAccountModal(false)} />
        <BlauDirektForm close={() => setAccountModal(false)} />
      </MuiDrawer>
    </Box>
  );
}

export default Index;

const BlauDirektForm = ({ close }) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const formik = useFormik({
    initialValues: {
      name: '',
      json: ''
    },
    validate: (values) => {
      const errors = {};

      if (!values.name) {
        errors.name = 'Integration name is required';
      }

      if (!values.json) {
        errors.json = 'JSON is required';
      } else {
        try {
          JSON.parse(values.json);
        } catch (e) {
          errors.json = 'Invalid JSON format';
        }
      }

      return errors;
    },
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const parsedJSON = JSON.parse(values.json);
        let validate = validateBlauDirektPayload(parsedJSON);

        if (errors.length > 0) {
          setErrors(validate);
          return false;
        }

        const payload = {
          name: values.name,
          keys: {
            ...parsedJSON
          }
        };

        console.log('Final Payload:', payload);
        let validateRes = await ValidateblaudirektJSON(parsedJSON);

        if (validateRes && validateRes.success) {
        } else {
          toast.error('Validation failed. Please check your JSON and try again.');
          return false;
        }
        return false;
        let res = await blaudirektAccountAdd(payload);
        if (res && res.success) {
          close();
          toast.success('Account added successfully!');
        } else {
          toast.error('Failed to add account. Please check your JSON and try again.');
        }
      } catch (error) {
        toast.error('Failed to add account. Please check your JSON and try again.');
      } finally {
        setLoading(false);
      }
    }
  });

  return (
    <Box mt={5}>
      <form onSubmit={formik.handleSubmit}>
        {/* Integration Name */}
        <FormControl fullWidth margin="normal">
          <Typography as="p" className="form-label">
            integration name
          </Typography>
          <TextField
            size="small"
            fullWidth
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.errors.name}
          />
        </FormControl>
        {/* JSON Input */}
        <FormControl fullWidth margin="normal">
          <Typography as="p" className="form-label">
            service Account JSON
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={10}
            maxRows={20}
            label=""
            name="json"
            value={formik.values.json}
            onChange={formik.handleChange}
            error={formik.touched.json && Boolean(formik.errors.json)}
            helperText={formik.errors.json || 'Paste full JSON here'}
          />
        </FormControl>
        <Button fullWidth type="submit" variant="contained" sx={{ mt: 2 }} disabled={loading}>
          Submit {loading && <CircularProgress size={16} sx={{ ml: 1 }} />}
        </Button>
      </form>
    </Box>
  );
};

function validateBlauDirektPayload(body) {
  const requiredFields = [
    'issuer',
    'token_endpoint',
    'audience',
    'grant_type',
    'sub',
    'scope',
    'jwk',
    'client_id',
    'client_secret',
    'create_at',
    'expires_at',
    'broker',
    'client'
  ];
  const errors = [];

  // Top-level required
  requiredFields.forEach((field) => {
    if (body[field] === undefined || body[field] === null) {
      errors.push(`${field} is required`);
    }
  });

  // scope validation
  if (body.scope && !Array.isArray(body.scope)) {
    errors.push('scope must be an array');
  }

  // JWK validation
  const jwkFields = ['kid', 'kty', 'crv', 'd', 'x', 'y'];
  if (body.jwk) {
    jwkFields.forEach((f) => {
      if (!body.jwk[f]) {
        errors.push(`jwk.${f} is required`);
      }
    });
  }

  // Broker validation
  const brokerFields = ['id', 'parent_id', 'root_id', 'is_root'];
  if (body.broker) {
    brokerFields.forEach((f) => {
      if (body.broker[f] === undefined) {
        errors.push(`broker.${f} is required`);
      }
    });
  }

  // Client validation
  if (!body.client?.id) {
    errors.push('client.id is required');
  }

  // Date validation
  if (body.create_at && isNaN(Date.parse(body.create_at))) {
    errors.push('create_at must be valid date');
  }

  if (body.expires_at && isNaN(Date.parse(body.expires_at))) {
    errors.push('expires_at must be valid date');
  }

  return errors;
}
