import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Select,
  Stack,
  Typography,
  useTheme
} from '@mui/material';
import AllLeadHeader from './AllLeadHeader';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { dateFormat } from '@/utils/hepler';
import CreateLoan from '@/views/components/forms/CreateLoan';
import { exportToEuropaceApi, loanApplicationApi } from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import ExportToEuropace from '@/views/components/forms/ExportToEuropace';

const LoanApplications = ({ customers }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [totalRow, setTotalRow] = useState(0);
  const [page, setPage] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const theme = useTheme();
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [activeRow, setActiveRow] = useState(null);
  const [exportSideBar, setExportSideBar] = useState(null);

  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };

  useEffect(() => {
    getApplications(0);
  }, [reload]);

  const getApplications = async (p) => {
    console.log('CALLED');
    //mock.restore()
    setLoading(true);
    try {
      loanApplicationApi(p + 1)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);

            setRows(res?.data?.applications?.docs);
            setTotalRow(res?.data?.applications?.totalDocs);
          }
        })
        .catch(() => {
          setLoading(false);

          toast.error('Failed to fetch applications', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      setLoading(false);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const fetchApplications = async (p) => {
    //mock.restore()
    setLoading(true);
    try {
      loanApplicationApi(p + 1)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);

            setRows((prevData) => [...prevData, ...res?.data?.applications?.docs]);
            setTotalRow(res?.data?.applications?.totalDocs);
          }
        })
        .catch(() => {
          setLoading(false);

          toast.error('Failed to fetch applications', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      setLoading(false);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      width: 80,
      disableColumnMenu: true,
      sortable: false,
      renderCell: (index) => index.api.getRowIndex(index.row.id) + 1
    },
    {
      field: 'firstName',
      headerName: <Translations text="COMMON.FIRST_NAME" />,
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.firstName) return '-';
        return row?.firstName;
      }
    },
    {
      field: 'lastName',
      headerName: <Translations text="COMMON.LAST_NAME" />,
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.lastName) return '-';
        return row?.lastName;
      }
    },
    {
      field: 'email',
      headerName: <Translations text="COMMON.EMAIL" />,
      width: 300,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.email) return '-';
        return row?.email;
      }
    },
    {
      field: 'phone',
      width: 200,
      headerName: <Translations text="COMMON.PHONE" />,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.phone) return '-';
        return row?.phone;
      }
    },
    {
      field: 'purpose',
      headerName: <Translations text="COMMON.PURPOSE" />,
      width: 280,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.purpose) return '-';
        return row?.purpose;
      }
    },
    {
      field: 'address.street',
      headerName: <Translations text="COMMON.ADDRESS.STREET" />,
      width: 100,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.address?.street) return '-';
        return row?.address?.street;
      }
    },
    {
      field: 'address.houseNo',
      headerName: <Translations text="COMMON.ADDRESS.HOUSE_NO" />,
      width: 140,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.address?.houseNo) return '-';
        return row?.address?.houseNo;
      }
    },
    {
      field: 'address.plz',
      headerName: <Translations text="COMMON.ADDRESS.ZIP" />,
      width: 100,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.address?.plz) return '-';
        return row?.address?.plz;
      }
    },
    {
      field: 'address.ort',
      headerName: <Translations text="COMMON.ADDRESS.CITY" />,
      width: 100,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.address?.ort) return '-';
        return row?.address?.ort;
      }
    },
    {
      field: 'createdAt',
      headerName: <Translations text="COMMON.CREATED_AT" />,
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.createdAt) return '-';
        return dateFormat(row?.createdAt);
      }
    },
    {
      field: 'action',
      headerName: <Translations text="COMMON.ACTION" />,
      width: 200,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
            <Stack direction="row" alignItems="center">
              <Link href={`/dashboard/partner/loan-application/${row.id}`}>
                <IconButton>
                  <Icon icon="tabler:eye" />
                </IconButton>
              </Link>
              <Box>
                <IconButton id="basic-button" onClick={(e) => handleActionClick(row.id, e)}>
                  <Icon icon="bi:three-dots-vertical" />
                </IconButton>{' '}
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
                      setActiveRow(row);
                      setExportSideBar(true);
                      handleActionClose(row.id, e);
                    }}>
                    Export to europace
                  </MenuItem>
                </Menu>
              </Box>
            </Stack>
          </>
        );
      }
    }
  ];

  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };
  const closeExportSideBAr = () => {
    setExportSideBar((prevState) => !prevState);
    setActiveRow(null);
  };

  const handlePageChange = (params) => {
    setLoading(true);
    setPage(params);
    if (params > lastpage) {
      setLastPage(params);
      fetchApplications(params);
    }
    setLoading(false);
  };

  return (
    <>
      <Card>
        <CardHeader
          title={<Translations text="MENU.LOAN_APPLICATION" />}
          action={
            <Button
              variant="contained"
              onClick={newApplicantForm}
              sx={{ textTransform: 'initial' }}>
              <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} />{' '}
              <Translations text="COMMON.ADD_NEW" />
            </Button>
          }
        />
        <CardContent>
          <AllLeadHeader />

          <DataGrid
            loading={loading}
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
            rowsPerPageOptions={[10, 20, 30, 40, 80]}
            sx={{
              '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': {
                height: '0.4em',
                width: '0.4em'
              },
              
            }}
          />
        </CardContent>
      </Card>

      {/* New application  */}
      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newApplicantForm}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 600 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom="1rem">
          <Box>
            <Typography as="p" variant="body2">
              <Translations text="COMMON.CREATE_LOAN_APPLICATION" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={newApplicantForm}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        <CreateLoan close={newApplicantForm} reload={setReload} customers={customers} />
      </Drawer>

      {/* Export to europase */}
      <Drawer
        anchor="right"
        open={exportSideBar}
        onClose={closeExportSideBAr}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 600 }, padding: '1rem 1rem 2rem 2rem' }
        }}>
        <ExportToEuropace application={activeRow} close={closeExportSideBAr} />
      </Drawer>
      <ToastContainer />
    </>
  );
};

export default LoanApplications;
