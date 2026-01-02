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
  Typography
} from '@mui/material';

import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
// import { toast } from 'react-hot-toast';

import LeadForm from '@/views/components/forms/LeadForm';
import { customersListApi } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { setCustomer } from '@/redux/slices/customerSlice';

const List = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [totalRow, setTotalRow] = useState(0);
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [page, setPage] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // useEffect(() => {
  //   console.log(page, lastpage);
  //   if (page > lastpage) fetchCustomers();
  // }, [page, reload, lastpage]);

  useEffect(() => {
    getCustomers();
  }, [reload]);

  const getCustomers = async () => {
    //mock.restore()
    setLoading(true);
    try {
      customersListApi(1)
        .then((res) => {
          if (res && res.success) {
            setRows(res.data.customers.docs);
            setTotalRow(res?.data?.customers?.totalDocs);
            setLoading(false);
          } else {
            setLoading(false);

            toast.error('Failed to fetch customers', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch(() => {
          setLoading(false);
        });
    } catch (error) {
      setLoading(false);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const fetchCustomers = async (p) => {
    //mock.restore()
    setLoading(true);
    try {
      customersListApi(p)
        .then((res) => {
          if (res && res.success) {
            setRows((prevData) => [...prevData, ...res.data.customers.docs]);
            useDispatch(setCustomer(res.data.customers.docs));
            setTotalRow(res?.data?.customers?.totalDocs);
            setLoading(false);
          } else {
            setLoading(false);

            toast.error('Failed to fetch customers', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch(() => {
          setLoading(false);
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
      field: '_id',
      headerName: 'S.No',
      disableColumnMenu: true,
      sortable: false,
      width: 70,
      renderCell: (index) => index.api.getRowIndex(index.row._id) + 1
    },
    {
      field: 'firstName',
      headerName: <Translations text="COMMON.FIRST_NAME" />,
      disableColumnMenu: true,
      sortable: false,
      width: 250,
      renderCell: ({ row }) => {
        return <>{row?.profileId?.firstName}</>;
      }
    },
    {
      field: 'lastName',
      headerName: <Translations text="COMMON.LAST_NAME" />,
      disableColumnMenu: true,
      sortable: false,
      width: 300,
      renderCell: ({ row }) => {
        return <>{row?.profileId?.lastName}</>;
      }
    },
    {
      field: 'action',
      headerName: <Translations text="COMMON.ACTION" />,
      disableColumnMenu: true,
      sortable: false,
      width: 200,
      renderCell: ({ row }) => {
        return (
          <Stack direction="row" alignItems="center">
            <Link href={`/customers/${row?.profileId?._id}/overview`}>
              <IconButton>
                <Icon icon="tabler:eye" />
              </IconButton>
            </Link>
          </Stack>
        );
      }
    }
  ];

  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };

  const handlePageChange = (params) => {
    setPage(params);

    if (params > lastpage) {
      setLastPage(params);
      fetchCustomers(params + 1);
    }
  };

  return (
    <>
      <Card>
        <CardHeader
          title={<Translations text="MENU.CUSTOMERS" />}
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
          <DataGrid
            getRowId={(row) => row._id}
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
            localeText={{
              noRowsLabel: <Translations text="COMMON.NO_ROWS" />,
              MuiTablePagination: {
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
              }
            }}
          />
        </CardContent>
      </Card>

      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newApplicantForm}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom="1rem">
          <Box>
            <Typography as="p" variant="body2">
              <Translations text="APPLICANT_FORM.BASIC_INFORMATION" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={newApplicantForm}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        <LeadForm close={newApplicantForm} reload={setReload} />
      </Drawer>
    </>
  );
};

export default List;
