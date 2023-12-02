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
  MenuItem,
  Select,
  Stack,
  Typography
} from '@mui/material';
import AllLeadHeader from './AllLeadHeader';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';
import { dateFormat } from '../../../../utils/hepler';
import LeadForm from '@/views/components/forms/LeadForm';

const Assigned = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);

  useEffect(() => {
    getAssigned();
  }, [reload]);

  const getAssigned = async () => {
    console.log('CALLED');
    //mock.restore()
    setLoading(true);
    // try {
    //   axios
    //     .get(`${process.env.API_URL}/store/assigned-lead/${user._id}`)
    //     .then(res => {
    //       setLoading(false)
    //       setRows(res.data.data)
    //       console.log(res.data.data)
    //     })
    //     .catch(err => {
    //       console.log(err)
    //       setLoading(false)
    //     })
    // } catch (error) {
    //   console.log('ERROR',error)
    //   setLoading(false)
    // }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      width: 70,
      renderCell: (index) => index.api.getRowIndex(index.row._id) + 1
    },
    { field: 'leadType', headerName: 'Lead Type', width: 200 },
    {
      field: 'referrer',
      headerName: 'Referrer',
      width: 200
    },
    { field: 'fullName', headerName: 'Name', width: 200 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'phone', headerName: 'Phone', width: 200 },
    { field: 'sourceKey', headerName: 'Source', width: 200 },

    {
      field: 'updatedAt',
      headerName: 'Updated At',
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
            <Link href={`/lead/${row._id}`}>
              <IconButton>
                <Icon icon="tabler:eye" />
              </IconButton>
            </Link>
          </Stack>
        );
      }
    }
  ];

  const newApplicantForm = (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }

    setSideDrawer((prevState) => !prevState);
  };

  return (
    <>
      <Card>
        <CardHeader
          title="All Leads"
          action={
            <Button variant="contained" onClick={newApplicantForm}>
              Add new
            </Button>
          }
        />
        <CardContent>
          <AllLeadHeader />
          <DataGrid
            getRowId={(row) => row._id}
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
            <Typography as="p">Basic Information</Typography>
          </Box>
          <Box>
            <IconButton onClick={newApplicantForm}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        <LeadForm />
      </Drawer>
    </>
  );
};

export default Assigned;
