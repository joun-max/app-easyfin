import { Icon } from '@iconify/react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Stack,
  IconButton,
  Backdrop,
  Chip,
  CircularProgress,
  Tooltip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
// import { toast } from 'react-hot-toast';
import Link from 'next/link';

import { partnerRequestApi } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';

const List = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [totalRow, setTotalRow] = useState(0);
  const [page, setPage] = useState(0);
  const [lastpage, setLastPage] = useState(0);

  useEffect(() => {
    getRequestList();
  }, []);

  const getRequestList = () => {
    setLoading(false);
    partnerRequestApi(1)
      .then((res) => {
        if (res && res.success) {
          setRows(res.data.partnerRequests.docs);
          setTotalRow(res?.data?.partnerRequests?.totalDocs);
          setLoading(false);
        } else {
          setLoading(false);
          toast.error('Failed to show data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
  };
  const fetchRequestList = (p) => {
    setLoading(false);
    partnerRequestApi(p + 1)
      .then((res) => {
        if (res && res.success) {
          setRows(res.data.partnerRequests.docs);
          setTotalRow(res?.data?.partnerRequests?.totalDocs);
          setLoading(false);
        } else {
          setLoading(false);
          toast.error('Failed to show data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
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
      field: 'name',
      headerName: 'Partner name',
      width: 200,
      disableColumnMenu: true,
      sortable: false
    },
    {
      field: 'email',
      headerName: 'E-mail',
      width: 200,
      renderCell: ({ row }) => {
        return (
          <Tooltip placement="top" title={row?.email}>
            <Typography
              fontWeight={600}
              as="span"
              sx={{
                maxWidth: '200px',
                width: 'fit-content',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
              {row?.email}
            </Typography>
          </Tooltip>
        );
      },
      disableColumnMenu: true,
      sortable: false
    },
    {
      field: 'phoneNumber',
      headerName: 'Phone number',
      width: 200,
      disableColumnMenu: true,
      sortable: false
    },
    {
      field: 'haveCompany',
      headerName: 'Have company',
      disableColumnMenu: true,
      sortable: false,
      width: 200,
      renderCell: ({ row }) => {
        return (
          <>
            {row.haveCompany ? (
              <Translations text="COMMON.YES" />
            ) : (
              <Translations text="COMMON.NO" />
            )}
          </>
        );
      }
    },
    {
      field: 'requested',
      headerName: 'Request/Revision',
      disableColumnMenu: true,
      sortable: false,
      width: 200,
      renderCell: ({ row }) => {
        return (
          <>
            {row.revision === false ? (
              <Chip label="Angefordert" color="info" />
            ) : (
              <Chip label="Revision" color="warning" />
            )}
          </>
        );
      }
    },

    {
      field: 'active',
      headerName: 'Status',
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
            {row.active ? (
              <Chip label="Active" color="success" />
            ) : (
              <Chip label="Non-active" color="primary" />
            )}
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
          <Stack direction="row" alignItems="center">
            <Link href={`/partner/${row.id}/request`}>
              <IconButton>
                <Icon icon="tabler:eye" />
              </IconButton>
            </Link>
          </Stack>
        );
      }
    }
  ];

  const handlePageChange = (params) => {
    setPage(params);
    if (params > lastpage) {
      setLastPage(params);
      fetchRequestList(params + 1);
    }
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" mb={5}>
        <Box>
          <Typography as="h3" variant="h5">
            Partner Angefordert
          </Typography>
        </Box>
      </Stack>
      <Card>
        <CardContent sx={{ padding: 0 }}>
          <DataGrid
            getRowId={(row) => row.id}
            autoHeight
            rowHeight={62}
            rows={rows}
            rowCount={totalRow}
            pagination
            onPageChange={handlePageChange}
            columns={columns}
            pageSize={10}
            disableSelectionOnClick
            loading={loading}
            rowsPerPageOptions={[]}
            localeText={{
              MuiTablePagination: {
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
              }
            }}
          />
        </CardContent>
      </Card>
      <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop>
    </>
  );
};

export default List;
