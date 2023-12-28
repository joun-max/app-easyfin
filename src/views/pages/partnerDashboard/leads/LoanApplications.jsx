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
  Typography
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

const LoanApplications = ({ customers }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState([]);

  const handleActionClick = (id, event) => {
    let anch = anchorEl;
    anch[id] = event.target;
    setAnchorEl(anch);
  };
  const handleActionClose = (id) => {
    setAnchorEl((prev) => prev.map((item) => item !== id));
  };

  useEffect(() => {
    getApplications();
  }, [reload]);

  const getApplications = async () => {
    console.log('CALLED');
    //mock.restore()
    setLoading(true);
    try {
      loanApplicationApi()
        .then((res) => {
          if (res && res.success) {
            setRows(res?.data?.applications?.docs);
            setLoading(false);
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

  const exportToEuropace = (id) => {
    setLoading(true);
    exportToEuropaceApi(id)
      .then((res) => {
        if (res && res.success) {
          setLoading(false);
          toast.success('Data successfully exported to europace', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          setLoading(false);
          toast.error('Failed to export application data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        setLoading(false);
        toast.error('Somthing went wrong', {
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
    {
      field: 'name',
      headerName: 'Name',
      width: 200
    },
    { field: 'email', headerName: 'Email', width: 350 },
    { field: 'phoneNumber', headerName: 'Phone', width: 200 },
    {
      field: 'action',
      headerName: 'Action',
      width: 200,
      renderCell: ({ row }) => {
        return (
          <Stack direction="row" alignItems="center">
            <Link href={`/dashboard/partner/loan-application/${row.id}`}>
              <IconButton>
                <Icon icon="tabler:eye" />
              </IconButton>
            </Link>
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
                  exportToEuropace(row.id);
                  handleActionClose(row.id, e);
                }}>
                Export to europace
              </MenuItem>
            </Menu>
          </Stack>
        );
      }
    }
  ];

  const newApplicantForm = () => {
    console.log('CLOSE');
    setSideDrawer((prevState) => !prevState);
  };

  return (
    <>
      <Card>
        <CardHeader
          title="Applications"
          action={
            <Button
              variant="contained"
              onClick={newApplicantForm}
              sx={{ textTransform: 'initial' }}>
              <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} /> Add new
            </Button>
          }
        />
        <CardContent>
          <AllLeadHeader />
          <DataGrid
            getRowId={(row) => row.id}
            autoHeight
            rowHeight={62}
            rows={rows}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 10
                }
              }
            }}
            pageSizeOptions={[10, 20, 30, 40, 80]}
            pageSize={10}
            disableSelectionOnClick
            rowsPerPageOptions={[10, 20, 30, 40, 80]}
          />
        </CardContent>
      </Card>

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
              Create loan application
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
      <ToastContainer />
    </>
  );
};

export default LoanApplications;
