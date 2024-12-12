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
  TextField,
  MenuItem,
  Menu
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import {
  deleteInvitesApi,
  partnerInvitesApi,
  reSendPartnerInviteApi,
  sendPartnerInviteApi
} from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import { useFormik } from 'formik';
import * as yup from 'yup';

const List = () => {
  const [loading, setLoading] = useState(true);
  const [bloading, setBloading] = useState(false);
  const [rows, setRows] = useState([]);
  const [reload, setReload] = useState(false);
  const [page, setPage] = useState(0);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const [anchorEl, setAnchorEl] = React.useState({});

  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };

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
    setBloading(true);
    sendPartnerInviteApi({ email })
      .then((res) => {
        if (res && res.success) {
          toast.success('Invite been sent successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
          setBloading(false);
          formik.resetForm();
          setSideDrawer(false);
          setReload((prev) => !prev);
        } else if (res && res?.data?.error?.code === 'ALREADY_INVITED') {
          setBloading(false);

          toast.error(res?.data?.error?.message, {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          setBloading(false);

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
    setBloading(true);

    deleteInvitesApi(id)
      .then((res) => {
        if (res && res.success) {
          setBloading(false);

          toast.success('Invite deleted successfully');
          setReload((prev) => !prev);
        } else {
          setBloading(false);
          toast.error('Invite deleted failed');
        }
      })
      .catch(() => {
        setBloading(false);

        toast.error('Invite deleted failed');
      });
  };

  const reSendInvite = async (r) => {
    try {
      setBloading(true);

      let res = await reSendPartnerInviteApi(r.id);
      if (res && res.success) {
        setBloading(false);

        toast.success('Successfully re-sends invite');
        setReload((prev) => !prev);
      } else {
        setBloading(false);

        toast.error('Failed to re-send invite');
      }
    } catch (error) {
      setBloading(false);

      toast.error('Somthing went wrong');
      console.error(error);
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      disableColumnMenu: true,
      sortable: false,
      width: 80,
      renderCell: (index) => index.api.getRowIndex(index.row.id) + 1
    },
    {
      field: 'email',
      headerName: 'E-mail',
      disableColumnMenu: true,
      sortable: false,
      width: 300
    },
    {
      field: 'invitedBy',
      headerName: 'Invited by',
      disableColumnMenu: true,
      sortable: false,
      width: 300
    },
    {
      field: 'active',
      headerName: 'Status',
      disableColumnMenu: true,
      sortable: false,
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
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
            <IconButton id="basic-button" onClick={(e) => handleActionClick(row.id, e)}>
              <Icon icon="bi:three-dots-vertical" />
            </IconButton>

            <Menu
              id={`b-${row.id}`}
              anchorEl={anchorEl[row.id]}
              open={Boolean(anchorEl[row.id])}
              onClose={(e) => handleActionClose(row.id, e)}
              MenuListProps={{
                'aria-labelledby': 'basic-button'
              }}>
              <MenuItem
                onClick={(e) => {
                  removeInvites(row);
                  handleActionClose(row.id, e);
                }}>
                <Icon icon="tabler:trash" style={{ marginRight: '8px', color: '#f00' }} /> Delete
              </MenuItem>
              {!row.accepted && (
                <MenuItem
                  onClick={(e) => {
                    reSendInvite(row);
                    handleActionClose(row.id, e);
                  }}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    style={{ marginRight: '8px' }}>
                    <path
                      fill="currentColor"
                      d="M3 4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h10.5a6.5 6.5 0 0 1-.5-2H3V8l8 5l8-5v3a7 7 0 0 1 .5 0a6.5 6.5 0 0 1 1.5.18V6c0-1.1-.9-2-2-2zm0 2h16l-8 5zm16 6l-2.25 2.25L19 16.5V15a2.5 2.5 0 0 1 2.5 2.5c0 .4-.09.78-.26 1.12l1.09 1.09c.42-.63.67-1.39.67-2.21c0-2.21-1.79-4-4-4zm-3.33 3.29c-.42.63-.67 1.39-.67 2.21c0 2.21 1.79 4 4 4V23l2.25-2.25L19 18.5V20a2.5 2.5 0 0 1-2.5-2.5c0-.4.09-.78.26-1.12z"></path>
                  </svg>{' '}
                  Re-send
                </MenuItem>
              )}
            </Menu>
          </>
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
      <Stack direction="row" justifyContent="space-between" mb={5}>
        <Box>
          <Typography as="h3" variant="h5">
            Invites
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={newPartner} sx={{ textTransform: 'initial' }}>
            Invite new partner
          </Button>
        </Box>
      </Stack>
      <Card sx={{ padding: 0 }}>
        <CardContent sx={{ padding: 0 }}>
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
      <Backdrop open={bloading}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
};

export default List;
