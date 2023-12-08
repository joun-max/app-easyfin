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
  CircularProgress
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import dayjs from 'dayjs';
import { deleteInvitesApi, partnerInvitesApi } from '@/services/api/private';
import Swal from 'sweetalert2';

const List = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [reload, setReload] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    getInvitesListList();
  }, [page]);

  const getInvitesListList = () => {
    partnerInvitesApi(page + 1)
      .then((res) => {
        if (res && res.success) {
          setRows(res.data.invitedPartners.docs);
        }
      })
      .catch((err) => console.log(err));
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
      .catch((err) => {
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
            {row.accepted && <Chip label="Accepted" color="success" sx={{ borderRadius: '6px' }} />}{' '}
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

  return (
    <>
      <Card>
        <CardHeader title="Invites" />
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
