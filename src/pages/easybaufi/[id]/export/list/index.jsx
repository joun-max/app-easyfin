import { ExportLists } from '@/services/api/private/Intigrations';
import { dateFormat, formatDate } from '@/utils/hepler';
import { Icon } from '@iconify/react';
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
  Typography,
  useTheme
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { AclSubjectEnum } from '@/configs/acl';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import DateTimelineTooltip from '@/views/components/molecules/DateTimelineTooltip';

const ExportList = ({ id }) => {
  const [loading, setLoading] = useState(true);
  const [lists, setLists] = useState([]);
  const router = useRouter();
  const theme = useTheme();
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
              Exports/Imports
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
                  <TableCell as="th">Integration Name</TableCell>
                  <TableCell as="th">Type</TableCell>
                  <TableCell as="th">Europace Link</TableCell>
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
                        <TableCell as="td">
                          {' '}
                          <Typography as="p" sx={{ textTransform: 'capitalize' }}>
                            {index + 1}
                          </Typography>
                        </TableCell>
                        <TableCell as="td">
                          {' '}
                          <Typography as="p" sx={{ textTransform: 'capitalize' }}>
                            {list?.intigrationId?.settings?.label}
                          </Typography>
                        </TableCell>
                        <TableCell as="td">
                          <Typography as="p" sx={{ textTransform: 'capitalize' }}>
                            {list?.type && list?.type.toLowerCase()}
                          </Typography>
                        </TableCell>
                        <TableCell as="td">
                          <Link
                            href={`https://www.europace2.de/vorgang/oeffne/${list?.caseId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: theme.palette.primary.main }}>
                            {list?.caseId}
                            <Icon
                              icon="tabler:external-link"
                              width={22}
                              style={{ marginTop: '-7px', marginLeft: '5px' }}
                            />
                          </Link>
                        </TableCell>
                        <TableCell as="td">
                          {' '}
                          <Typography as="p" sx={{ textTransform: 'capitalize' }}>
                            {list?.intigrationId?.settings?.partnerId}
                          </Typography>
                        </TableCell>
                        <TableCell as="td">
                        
                          <CustomeToolTip
                            title={
                              <DateTimelineTooltip
                                createdAt={list?.createdAt}
                                updatedAt={list?.updatedAt}
                              />
                            }
                            placement="top">
                            <Typography as="p" variant="label2">
                              {dateFormat(list?.createdAt)}{' '}
                            </Typography>
                          </CustomeToolTip>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                {lists && lists.length === 0 && (
                  <TableRow alignItems="center">
                    <TableCell colSpan={5} sx={{ height: '40vh' }}>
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

ExportList.acl = { action: 'manage', subject: AclSubjectEnum.LOAN_APPLICATIONS };

export default ExportList;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
