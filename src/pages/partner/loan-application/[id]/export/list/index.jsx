import { ExportLists } from '@/services/api/private/Intigrations';
import { dateFormat, formatDate } from '@/utils/hepler';
import {
  Button,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';

const ExportList = ({ id }) => {
  const [loading, setLoading] = useState(true);
  const [lists, setLists] = useState([]);
  const router = useRouter();

  useEffect(() => {
    if (id) {
      getExportLists(id);
    }
  }, [id]);

  const getExportLists = async (id) => {
    try {
      let res = await ExportLists(id);
      if (res && res.success) {
        setLists(res.data);
        setLoading(false);
      } else {
        toast.error('Failed to fetch export list');
      }
    } catch (error) {
      toast.error('Somthing went wrong');
    }
  };

  return (
    <>
      {loading && (
        <Stack
          direction="column"
          sx={{ height: '80vh' }}
          justifyContent="center"
          alignItems="center">
          <CircularProgress size="large" />
        </Stack>
      )}
      {!loading && (
        <>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={8}>
            <Typography as="h3" variant="h5">
              Exports
            </Typography>
            <Button variant="outlined" onClick={() => router.back()}>
              Back
            </Button>
          </Stack>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell as="th">S.No</TableCell>
                  <TableCell as="th">Name</TableCell>
                  <TableCell as="th">Case Id</TableCell>
                  <TableCell as="th">Partner Id</TableCell>
                  <TableCell as="th">Exported At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lists &&
                  lists.length > 0 &&
                  lists.map((list, index) => {
                    return (
                      <TableRow key={list?._id}>
                        <TableCell as="td">{index + 1}</TableCell>
                        <TableCell as="td">{list?.intigrationId?.settings?.label}</TableCell>
                        <TableCell as="td">{list?.caseId}</TableCell>
                        <TableCell as="td">{list?.intigrationId?.settings?.partnerId}</TableCell>
                        <TableCell as="td">{dateFormat(list?.createdAt)}</TableCell>
                      </TableRow>
                    );
                  })}

                {lists && lists.length === 0 && (
                  <TableRow alignItems="center">
                    <TableCell colSpan={4} sx={{ height: '40vh' }}>
                      <Typography variant="h4" textAlign="center">
                        {' '}
                        No Record Found
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
      <ToastContainer position="bottom-left" autoClose={5000} />
    </>
  );
};

export default ExportList;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
