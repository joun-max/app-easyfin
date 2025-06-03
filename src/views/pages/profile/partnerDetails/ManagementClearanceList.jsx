import Translations from '@/layouts/components/Translations';
import { listClearance } from '@/services/api/private';
import { Icon } from '@iconify/react';
import { Typography, Box, IconButton, Tooltip, Stack, Button } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import moment from '@/utils/momentWithLocale';
import { dateFormat } from '@/utils/hepler';
import Link from 'next/link';

const ManagementClearanceList = () => {
  const router = useRouter();
  const { id } = router?.query;
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeRow, setActiveRow] = useState(null);

  const handleBack = () => {
    setActiveRow(null);
  };

  const getList = async (roleId) => {
    try {
      let res = await listClearance(roleId);
      if (res && res.success) {
        setList(res?.data);
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Failed to fetch data');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) getList(id);
  }, [id]);

  return (
    <>
      <Stack direction={'row'} alignItems={'center'} mb={8}>
        <Typography as="h4" variant="h4">
          Clearance
        </Typography>
        {activeRow && (
          <Box ml="auto">
            <Button variant="outlined" color="secondary" onClick={handleBack}>
              <Icon
                icon="si:arrow-left-duotone"
                width="25"
                height="25"
                style={{ marginRight: '10px' }}
              />
              <Translations text="COMMON.BACK" />
            </Button>
          </Box>
        )}
        <Box></Box>
      </Stack>

      <Box mt={10}>
        {!activeRow && <TableList list={list} loading={loading} setActiveRow={setActiveRow} />}
        {activeRow && <ShowDetails activeRow={activeRow} />}
      </Box>

      <ToastContainer position="bottom-left" />
    </>
  );
};

export default ManagementClearanceList;

const TableList = ({ list, loading, setActiveRow }) => {
  const [anchorEl, setAnchorEl] = React.useState({});
  const [sideDrawer, setSideDrawer] = useState(false);
  const [page, setPage] = useState(0);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  //   const [rowsPerPage, setRowsPerPage] = React.useState(25);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    setRows(list);
  }, [list]);
  const columns = [
    {
      field: '_id',
      headerName: 'S.No',
      width: 120,
      disableColumnMenu: true,
      sortable: false,
      renderCell: (index) => index.api.getRowIndex(index.row._id) + 1
    },
    {
      field: 'firstName',
      headerName: <Translations text="COMMON.FIRST_NAME" />,
      width: 200,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return <Typography as="span">{row?.roleId?.userId?.firstName} </Typography>;
      }
    },
    {
      field: 'lastName',
      headerName: <Translations text="COMMON.LAST_NAME" />,
      width: 200,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return <Typography as="span">{row?.roleId?.userId?.lastName} </Typography>;
      }
    },
    {
      field: 'permissionsFor',
      headerName: 'Berechtigungen',
      width: 250,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <Typography
            as="span"
            textTransform={'lowercase'}
            sx={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {row?.permissionsFor.join(', ')}{' '}
          </Typography>
        );
      }
    },
    {
      field: 'crdeatedAt',
      headerName: <Translations text="COMMON.CREATED_AT" />,
      disableColumnMenu: true,
      sortable: false,
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Tooltip title={moment(row?.createdAt).format('LLLL')} placement="top">
            <Typography as="span">{dateFormat(row.createdAt)}</Typography>
          </Tooltip>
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
          <Stack direction="row" alignItems="center">
            <IconButton onClick={() => setActiveRow(row?._id)}>
              <Icon icon="tabler:eye" />
            </IconButton>
          </Stack>
        );
      }
    }
  ];

  return (
    <>
      {window.devLog('rows', rows)}
      <DataGrid
        getRowId={(row) => row._id}
        sx={{ height: 640 }}
        rowHeight={52}
        rows={rows}
        columns={columns}
        rowCount={totalRow}
        pagination
        disableSelectionOnClick
        loading={loading}
        hideFooterPagination
        hideFooter
      />
    </>
  );
};

function ShowDetails({ activeRow }) {
  return <>Show details</>;
}
