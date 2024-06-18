import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Drawer,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { dateFormat } from '../../../../utils/hepler';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { partnerActiveApi, sendPartnerInviteApi } from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';

const AllPartners = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);

  const [sideDrawer, setSideDrawer] = useState(false);
  const [page, setPage] = useState(0);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);

  useEffect(() => {
    getActiveList(0);
  }, []);

  const getActiveList = (p) => {
    setLoading(true);
    partnerActiveApi(p + 1)
      .then((res) => {
        if (res && res.success) {
          setRows((prevData) => [...prevData, ...res.data.partners.docs]);
          setTotalRow(res?.data?.partners?.totalDocs);
          setLoading(false);
        } else {
          setLoading(false);

          toast.error('Failed to fetch data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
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
      // setApplicantData({
      //   ...applicantData,
      //   houseHold: {
      //     ...applicantData.houseHold,
      //     ["applicant1"]: { ...values },
      //   },
      // });
    }
  });

  const sendInvite = (data) => {
    const email = data.partnerEmail;

    sendPartnerInviteApi({ email })
      .then((res) => {
        console.log('RESPON', res);
        if (res && res.success) {
          toast.success('Invite been sent successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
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

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      width: 70,
      renderCell: (index) => index.api.getRowIndex(index.row.id) + 1
    },
    { field: 'name', headerName: 'Name', width: 200 },

    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'phoneNumber', headerName: 'Phone', width: 200 },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: ({ row }) => {
        return <>{dateFormat(row.updatedAt)}</>;
      }
    },
    {
      field: 'action',
      headerName: 'Action',
      width: 200,
      renderCell: ({ row }) => {
        return (
          <Stack direction="row" alignItems="center">
            <Link href={`/dashboard/partner/${row.id}/active/show`}>
              <IconButton>
                <Icon icon="tabler:eye" />
              </IconButton>
            </Link>
          </Stack>
        );
      }
    }
  ];

  const newPartner = (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }

    setSideDrawer((prevState) => !prevState);
  };

  const handlePageChange = (params) => {
    setPage(params);
    if (params > lastpage) {
      setLastPage(params);
      getActiveList(params);
    }
  };

  return (
    <>
      <Card>
        <CardHeader
          title="All Leads"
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
            rowsPerPageOptions={[10, 25, 50]}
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
      <ToastContainer />
    </>
  );
};

export default AllPartners;
