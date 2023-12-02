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
  CircularProgress,
  Chip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import dayjs from 'dayjs';
import { ActiveCompanyApi } from '@/services/api/private';

const List = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [reload, setReload] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    getActiveList(page + 1);
  }, [page]);

  const getActiveList = (p) => {
    setLoading(true);
    ActiveCompanyApi(p)
      .then((res) => {
        if (res && res.success) {
          setLoading(false);

          setRows(res.data.companies.docs);
        }
      })
      .catch((err) => {
        setLoading(false);
      });
  };

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      width: 70,
      renderCell: (index) => index.api.getRowIndex(index.row.id) + 1
    },
    { field: 'name', headerName: 'Partner name', width: 200 },
    {
      field: 'email',
      headerName: 'E-mail',
      width: 200
    },
    { field: 'phoneNumber', headerName: 'Phone number', width: 200 },
    {
      field: 'haveCompany',
      headerName: 'Have company',
      width: 200,
      renderCell: ({ row }) => {
        return <>{row.haveCompany ? 'Yes' : 'No'}</>;
      }
    },
    {
      field: 'active',
      headerName: 'Status',
      width: 150,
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
      renderCell: ({ row }) => {
        return (
          <Stack direction="row" alignItems="center">
            <Link href={`/companies/${row.id}/show`}>
              <IconButton>
                <Icon icon="tabler:eye" />
              </IconButton>
            </Link>
          </Stack>
        );
      }
    }
  ];

  return (
    <>
      <Card>
        <CardHeader title=" Approved partner list" />
        <CardContent>
          <DataGrid
            getRowId={(row) => row.id}
            autoHeight
            rowHeight={62}
            rows={rows}
            columns={columns}
            pageSize={10}
            disableSelectionOnClick
            rowsPerPageOptions={[10, 25, 50]}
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
