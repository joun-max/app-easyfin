import React, { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Skeleton,
  Stack,
  Typography,
  Chip,
  Tooltip,
  IconButton,
  TablePagination
} from '@mui/material';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { getLeads } from '@/services/api/private/leads';
import { dateFormat } from '@/utils/hepler';
import moment from '@/utils/momentWithLocale';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';

const columns = ['Sno', 'type', 'partnerId', 'status', 'company', 'createdAt', 'action'];

const DummyData = [
  {
    type: 'UNKNOW',
    partnerId: 6001,
    rawLead: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '6547893210'
    },
    status: 'new',
    company: 'Example Corp',
    createdAt: '29-04-2025'
  },
  {
    type: 'UNKNOW',
    partnerId: 6002,
    rawLead: {
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '6547893210'
    },
    status: 'new',
    company: 'Tech Solutions',
    createdAt: '29-04-2025'
  }
];

const SkeletonRow = ({ columnCount }) => (
  <TableRow>
    {Array.from({ length: columnCount }).map((_, i) => (
      <TableCell key={i} sx={{ padding: '16px 12px' }}>
        <Skeleton variant="text" />
      </TableCell>
    ))}
  </TableRow>
);

const List = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [totalRow, setTotalRow] = useState(0);
  const [order, setOrder] = React.useState('desc');
  const [orderBy, setOrderBy] = React.useState('caseId');
  const [selected, setSelected] = React.useState([]);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);

  useEffect(() => {
    fetchLeads();
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000); // 2 second delay
    return () => clearTimeout(timer);
  }, []);

  const fetchLeads = async () => {
    debugger;
    try {
      let res = await getLeads(page + 1);
      if (res && res.success) {
        setRows(res?.data?.leads);
        setTotalRow(res?.data?.totalDocs);
      } else {
        if (res && !res.success && res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to fetch leads.');
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error);
    }
  };
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    if (cachedPages[newPage]) {
      // If data for the page exists, use it instead of fetching
      setRows(cachedPages[newPage]);
    } else {
      getApplications(newPage);
    }
    if (tableRef.current) {
      tableRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value));
    setPage(0);
    setCachedPages({});
    let path = route.pathname;
    let query = route.query;
    route.push(path, { query: { ...query, limit: parseInt(event.target.value) } });
  };

  return (
    <>
      <TableContainer
        component={Paper}
        sx={{
          height: '65vh',
          overflowY: 'auto',
          boxShadow:
            '0px 2px 6px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
        }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell as="td" sx={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                S.No
              </TableCell>
              <TableCell as="td" sx={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                Lead type
              </TableCell>
              <TableCell as="td" sx={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                Partner
              </TableCell>
              <TableCell as="td" sx={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                Company
              </TableCell>

              <TableCell as="td" sx={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                Status
              </TableCell>
              <TableCell as="td" sx={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                CreatedAt
              </TableCell>
              <TableCell as="td" sx={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: rows.length }).map((_, idx) => (
                  <SkeletonRow key={idx} columnCount={columns.length} />
                ))
              : rows.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <Typography as="p" variant="label1">
                        {page * rowsPerPage + idx + 1}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography as="p" variant="label1">
                        {row.type}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography as="p" variant="label1">
                        {row.partnerId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography as="p" variant="label1">
                        {row.company}
                      </Typography>
                    </TableCell>
                    {/* <TableCell>
                    <Typography as="p" variant="label1">
                      {row.rawLead?.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {row?.rawLead?.email && (
                      <Stack
                        direction={'row'}
                        mb={1}
                        sx={{ justifyContent: 'start', alignItems: 'center', gap: 3 }}>
                        <Icon icon="fontisto:email" width="20" height="20" />
                        <Typography as="p" variant="label1">
                          {row?.rawLead?.email}
                        </Typography>
                      </Stack>
                    )}
                    {row?.rawLead?.phone && (
                      <Stack
                        direction={'row'}
                        sx={{ justifyContent: 'start', alignItems: 'center', gap: 3 }}>
                        <Icon icon="iconamoon:phone-thin" width="20" height="20" />
                        <Typography as="p" variant="label1">
                          {row?.rawLead?.phone}
                        </Typography>
                      </Stack>
                    )}
                  </TableCell> */}
                    <TableCell>
                      <Typography as="p" variant="label1">
                        <Chip
                          label={row.status === 'new' ? 'New' : ''}
                          color="primary"
                          size="small"
                        />
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={moment(row?.createdAt).format('LLLL')} placement="top">
                        <Typography as="p" variant="label1">
                          {dateFormat(row.createdAt)}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${row?.id}`} prefetch={false}>
                        <Icon icon="tabler:eye" width="22" height="22" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        labelRowsPerPage={<Translations text="COMMON.ROW_PER_PAGE" />}
        labelDisplayedRows={({ from, to, count }) =>
          `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
        }
        rowsPerPageOptions={[25, 50, 75, 100]}
        component="div"
        count={totalRow}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          background: '#f6f6f7',
          boxShadow: '0 1px 6px rgba(0, 0, 0, .2)'
        }}
      />
    </>
  );
};

export default List;
