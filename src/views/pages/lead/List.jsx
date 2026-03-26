import React, { useEffect, useState, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Skeleton,
  Typography,
  Chip,
  Tooltip,
  TablePagination
} from '@mui/material';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { getLeads } from '@/services/api/private/leads';
import { dateFormat, widgetTypeRender } from '@/utils/hepler';
import moment from '@/utils/momentWithLocale';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';
import { leadEnum } from '@/utils/LoanAppEnums';

const columns = ['Sno', 'type', 'Customer name', 'partner', 'status', 'createdAt', 'action'];

const SkeletonRow = ({ columnCount }) => (
  <TableRow>
    {Array.from({ length: columnCount }).map((_, i) => (
      <TableCell key={i}>
        <Skeleton variant="text" height={24} />
      </TableCell>
    ))}
  </TableRow>
);

const List = () => {
  const tableRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [totalRow, setTotalRow] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchLeads = async (pageNo = page, limit = rowsPerPage) => {
    try {
      setLoading(true);

      const res = await getLeads(pageNo + 1, limit);

      if (res?.success) {
        setRows(res?.data?.leads || []);
        setTotalRow(res?.data?.totalDocs || 0);
      } else {
        toast.error(res?.response?.data?.error?.message || 'Failed to fetch leads');
      }
    } catch (error) {
      console.error(error);
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, rowsPerPage]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);

    if (tableRef.current) {
      tableRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <>
      <TableContainer ref={tableRef} component={Paper} sx={{ height: '65vh', overflowY: 'auto' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((col, i) => (
                <TableCell key={i}>{col}</TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading
              ? Array.from({ length: 10 }).map((_, idx) => (
                  <SkeletonRow key={idx} columnCount={columns.length} />
                ))
              : rows.map((row, idx) => (
                  <TableRow key={row._id || idx}>
                    <TableCell>
                      <Typography component="p">{page * rowsPerPage + idx + 1}</Typography>
                    </TableCell>

                    <TableCell>
                      <Typography component="p">{widgetTypeRender(row.type)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography component="p">{row?.personData?.firstApplicant?.name}</Typography>
                    </TableCell>

                    <TableCell>
                      <Typography component="p">
                        {row?.user?.firstName} {row?.user?.lastName}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip label={row.status || 'NEW'} color="primary" size="small" />
                    </TableCell>

                    <TableCell>
                      <Tooltip title={moment(row?.createdAt).format('LLLL')}>
                        <Typography component="p">{dateFormat(row.createdAt)}</Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <Link href={`/leads/${row?._id}`} prefetch={false}>
                        <Icon icon="tabler:eye" width="22" height="22" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={totalRow}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </>
  );
};

export default List;
