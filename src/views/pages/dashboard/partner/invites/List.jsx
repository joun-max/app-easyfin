import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Drawer,
  Stack,
  IconButton,
  Typography,
  Backdrop,
  Chip,
  CircularProgress,
  TextField
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { deleteInvitesApi, partnerInvitesApi, sendPartnerInviteApi } from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import { useFormik } from 'formik';
import * as yup from 'yup';

const List = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [reload, setReload] = useState(false);
  const [page, setPage] = useState(0);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);

  const newPartner = () => {
    setSideDrawer((prevState) => !prevState);
  };
  useEffect(() => {
    getInvitesListList();
  }, [reload]);

  const getInvitesListList = () => {
    setLoading(true);
    partnerInvitesApi(1)
      .then((res) => {
        if (res && res.success) {
          setTotalRow(res?.data?.invitedPartners?.totalDocs);
          setRows(res.data.invitedPartners.docs);
          setLoading(false);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setLoading(false);
      });
  };
  const fetchInvitesListList = (p) => {
    setLoading(true);
    partnerInvitesApi(p)
      .then((res) => {
        if (res && res.success) {
          setTotalRow(res?.data?.invitedPartners?.totalDocs);
          setRows((prevData) => [...prevData, ...res.data.invitedPartners.docs]);
          setLoading(false);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setLoading(false);
      });
  };

  const Schema = yup.object({
    partnerEmail: yup
      .string()
      .email('Invalid email')
      .required('Feild is required')
      .typeError('Invalid email')
  });

  const formik = useFormik({
    initialValues: { partnerEmail: '' },
    validationSchema: Schema,
    onSubmit: (values) => {
      console.log('valuesErors', values);

      sendInvite(values);
    }
  });

  const sendInvite = (data) => {
    const email = data.partnerEmail;

    sendPartnerInviteApi({ email })
      .then((res) => {
        if (res && res.success) {
          toast.success('Invite been sent successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
          formik.resetForm();
          setSideDrawer(false);
          setReload((prev) => !prev);
        } else if (res && res?.data?.error?.code === 'ALREADY_INVITED') {
          toast.error(res?.data?.error?.message, {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          toast.error('Send invite failed! Try again', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        toast.error('Send invite failed! Try again', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  const removeInvites = (r) => {
    const id = r.id;
    deleteInvitesApi(id)
      .then((res) => {
        if (res && res.success) {
          Swal.fire({
            title: 'Success',
            icon: 'success'
          });
        }
      })
      .catch(() => {
        Swal.fire({
          title: 'Error',
          icon: 'error'
        });
      });
  };

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      width: 70,
      renderCell: (index) => index.api.getRowIndex(index.row.id) + 1
    },
    {
      field: 'email',
      headerName: 'E-mail',
      width: 300
    },
    {
      field: 'active',
      headerName: 'Status',
      width: 150,
      renderCell: ({ row }) => {
        return (
          <>
            {row.accepted && <Chip label="Accepted" color="success" sx={{ borderRadius: '6px' }} />}
            {!row.accepted && <Chip label="Pending" color="warning" sx={{ borderRadius: '6px' }} />}
            {row.declined && <Chip label="Declined" color="error" sx={{ borderRadius: '6px' }} />}
          </>
        );
      }
    },
    {
      field: 'action',
      headerName: 'Action',
      width: 200,
      renderCell: ({ row }) => {
        return (
          <Stack direction="row" alignItems="center">
            {!row.accepted && (
              <IconButton onClick={() => removeInvites(row)}>
                <Icon icon="tabler:trash" color="#F00" />
              </IconButton>
            )}
          </Stack>
        );
      }
    }
  ];

  const handlePageChange = (params) => {
    setPage(params);
    if (params > lastpage) {
      setLastPage(params);
      fetchInvitesListList(params + 1);
    }
  };

  return (
    <>
      <Card>
        <CardHeader
          title="Invites"
          action={
            <Button variant="contained" onClick={newPartner} sx={{ textTransform: 'initial' }}>
              Invite new partner
            </Button>
          }
        />
        <CardContent>
          <DataGrid
            getRowId={(row) => row.id}
            autoHeight
            rowHeight={62}
            rows={rows}
            columns={columns}
            rowCount={totalRow}
            pagination
            onPageChange={handlePageChange}
            pageSize={10}
            disableSelectionOnClick
            loading={loading}
            rowsPerPageOptions={[]}
          />
        </CardContent>
      </Card>
      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newPartner}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography as="h6" variant="h6">
            Invite partner
          </Typography>
          <IconButton onClick={newPartner}>
            <Icon icon="carbon:close" width="24" />
          </IconButton>
        </Stack>

        <Box mt={'1.5rem'}>
          <form onSubmit={formik.handleSubmit}>
            <Typography as="label" variant="label1" mb={3}>
              Partner email
            </Typography>

            <TextField
              name="partnerEmail"
              type="email"
              fullWidth
              size="small"
              onChange={formik.handleChange}
              error={formik.touched.partnerEmail && Boolean(formik.errors.partnerEmail)}
              helperText={formik.touched.partnerEmail && formik.errors.partnerEmail}
            />
            <Box textAlign="right" mt={'2rem'}>
              <Button variant="contained" type="submit">
                Send <Icon icon="carbon:send-alt" style={{ marginLeft: '10px' }} />
              </Button>
            </Box>
          </form>
        </Box>
      </Drawer>
      {/* <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop> */}
      <ToastContainer />
    </>
  );
};

export default List;
