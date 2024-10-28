import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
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
import { partnerActiveApi, sendPartnerInviteApi, switchUser } from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';

const AllPartners = () => {
  const { setUser, setImpersonated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [activeRow, setActiveRow] = useState(null);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [page, setPage] = useState(0);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const router = useRouter();
  useEffect(() => {
    getActiveList(0);
  }, []);

  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };
  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };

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

  const switchAccount = async (roleId, userId) => {
    setLoading(true);
    try {
      let res = await switchUser(roleId, userId);
      if (res && res.success) {
        let ownerData = localStorage.getItem('userData');
        let ownerToken = localStorage.getItem('accessToken');
        localStorage.setItem('userParentData', ownerData);
        localStorage.setItem('userParentToken', ownerToken);
        localStorage.setItem('userData', JSON.stringify(res.data.user));

        localStorage.setItem('accessToken', JSON.stringify(res.data.accessToken));
        setImpersonated(true);
        setUser({
          ...res.data.user,
          accessToken: res.data.accessToken,
          role: 'admin'
        });
        router.push('/dashboard');
        setTimeout(() => {
          router.reload();
        }, 1500);
      } else {
        setLoading(false);
        toast.error('Failed to switch account');
      }
    } catch (error) {
      console.log(error);
      setLoading(false);

      toast.error('Failed to switch account');
    }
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
              <Link href={`/partner/${row.id}/active/show`} style={{ display: 'block' }}>
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    setActiveRow(row);
                    // setExportSideBar(true);
                    handleActionClose(row.id, e);
                  }}>
                  <Typography>
                    {' '}
                    <Icon icon="tabler:eye" style={{ marginRight: '5px' }} width="22" /> Ansehen
                  </Typography>
                </MenuItem>
              </Link>
              <MenuItem
                sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                onClick={(e) => {
                  setActiveRow(row);
                  switchAccount(row.id, row.userId);
                  handleActionClose(row.id, e);
                }}>
                <Typography>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1.2em"
                    height="1.2em"
                    viewBox="0 0 36 36"
                    style={{ marginRight: '5px' }}>
                    <path
                      fill="currentColor"
                      d="M5.71 14h15.21v-2H5.71l3.71-3.73A1 1 0 1 0 8 6.86L1.89 13L8 19.14a1 1 0 1 0 1.42-1.4Z"
                      className="clr-i-outline clr-i-outline-path-1"></path>
                    <path
                      fill="currentColor"
                      d="M23 12h3v2h-3z"
                      className="clr-i-outline clr-i-outline-path-2"></path>
                    <path
                      fill="currentColor"
                      d="M28 12h2v2h-2z"
                      className="clr-i-outline clr-i-outline-path-3"></path>
                    <path
                      fill="currentColor"
                      d="M27.92 17.86a1 1 0 0 0-1.42 1.41L30.21 23H15v2h15.21l-3.71 3.74a1 1 0 1 0 1.42 1.4L34 24Z"
                      className="clr-i-outline clr-i-outline-path-4"></path>
                    <path
                      fill="currentColor"
                      d="M10 23h3v2h-3z"
                      className="clr-i-outline clr-i-outline-path-5"></path>
                    <path
                      fill="currentColor"
                      d="M6 23h2v2H6z"
                      className="clr-i-outline clr-i-outline-path-6"></path>
                    <path fill="none" d="M0 0h36v36H0z"></path>
                  </svg>
                  Switch account
                </Typography>
              </MenuItem>
            </Menu>
          </>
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
