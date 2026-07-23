import React, { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  MenuItem,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Translations from '@/layouts/components/Translations';

import ModalHeader from '@/views/components/molecules/ModalHeader';
import { updateTicketStatus } from '@/services/api/private/ticket';

const STATUS_OPTIONS = ['Open', 'Pending', 'Solved', 'Closed'];

function StatusForm({ id, ticket, close, reload }) {
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      status: ticket?.status === 'New' ? '' : ticket?.status || ''
    },
    validationSchema: Yup.object({
      status: Yup.string().required('Status is required')
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);

        const res = await updateTicketStatus(id, {
          status: values.status
        });

        if (res && res.success) {
          reload?.();
          close();
        } else {
          toast.error('Failed to update status');
        }
      } finally {
        setLoading(false);
      }
    }
  });

  return (
    <>
      <ModalHeader title={<Translations text="TICKET.UPDATE_STATUS" />} close={close} />

      <Box component="form" onSubmit={formik.handleSubmit} p={3}>
        <FormControl
          fullWidth
          size="small"
          error={formik.touched.status && Boolean(formik.errors.status)}>
          <Typography className="form-label" mb={1}>
            Status
          </Typography>

          <Select
            name="status"
            value={formik.values.status}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            displayEmpty>
            {STATUS_OPTIONS.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>

          {formik.touched.status && formik.errors.status && (
            <Typography color="error" variant="caption" mt={0.5}>
              {formik.errors.status}
            </Typography>
          )}
        </FormControl>

        <Stack direction="row" justifyContent="space-between" spacing={2} mt={4}>
          <Button type="submit" variant="contained" loading={loading}>
            <Translations text="TICKET.UPDATE_STATUS" />
            {loading && <CircularProgress size={15} sx={{ color: '#fff', marginLeft: '8px' }} />}
          </Button>
          <Button variant="outlined" onClick={close} disabled={loading}>
            <Translations text="COMMON.CANCEL" />
          </Button>
        </Stack>
      </Box>
    </>
  );
}

export default StatusForm;
