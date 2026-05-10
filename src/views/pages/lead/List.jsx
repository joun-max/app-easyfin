import React, { useEffect, useState, useRef, useMemo, use } from 'react';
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
import { debounce } from 'lodash';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { getLeads } from '@/services/api/private/leads';
import { dateFormat, widgetTypeRender } from '@/utils/hepler';
import moment from '@/utils/momentWithLocale';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';
import { leadEnum } from '@/utils/LoanAppEnums';
import LocalServices from '@/services/LocalServices';
import { useRouter } from 'next/router';

const columns = ['Sno', 'type', 'Customer name', 'partner', 'createdAt', 'action'];

const SkeletonRow = ({ columnCount }) => (
  <TableRow>
    {Array.from({ length: columnCount }).map((_, i) => (
      <TableCell key={i}>
        <Skeleton variant="text" height={24} width={i === 0 ? 20 : 100} />
      </TableCell>
    ))}
  </TableRow>
);

const List = ({ filters, reload, setReload }) => {
  const tableRef = useRef(null);
  const route = useRouter();
  const { q, limit } = route.query;
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [totalRow, setTotalRow] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchLeads = async (pageNo = page, limit = rowsPerPage) => {
    try {
      setLoading(true);

      const res = await getLeads(pageNo + 1, q, filters, rowsPerPage); //customersListApi(p + 1, q, filters, rowsPerPage)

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

  const debouncedGetLeads = useMemo(() => debounce(fetchLeads, 300), [fetchLeads]);
  const memoizedFilters = useMemo(() => filters, [filters]);

  useEffect(() => {
    if (limit) setRowsPerPage(limit);

    debouncedGetLeads(page);

    return () => {
      debouncedGetLeads.cancel();
    };
  }, [q, page, memoizedFilters, limit, route.query]);

  useEffect(() => {
    setPage(0);
  }, [q, memoizedFilters]);

  const handleChangePage = (event, newPage) => {
    setLoading(true);
    setPage(newPage);

    if (tableRef.current) {
      tableRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // const handleChangeRowsPerPage = (event) => {
  //   setRowsPerPage(parseInt(event.target.value, 10));
  //   setPage(0);
  // };
  const handleChangeRowsPerPage = (event) => {
    // setCachedPages({});
    setRowsPerPage(parseInt(event.target.value));
    setPage(0);

    let path = route.pathname;
    let query = route.query;
    route.push(path, { query: { ...query, limit: parseInt(event.target.value) } });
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
                      <Typography as="p" variant="label2">
                        {page * rowsPerPage + idx + 1}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography as="p" variant="label2">
                        {widgetTypeRender(row.type)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {row?.customerId ? (
                        <Link
                          href={`/customers/${row?.customerId}/overview`}
                          className="hover-link">
                          <Typography
                            as="p"
                            variant="label2"
                            color={'primary'}
                            textTransform={'capitalize'}>
                            {row?.personData?.firstApplicant?.name}
                          </Typography>
                        </Link>
                      ) : (
                        <Typography as="p" variant="label2" textTransform={'capitalize'}>
                          {row?.personData?.firstApplicant?.name}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Typography as="p" variant="label2">
                        {row?.user?.id === LocalServices.getServices('user').id ? (
                          <Link
                            href="/profile"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover-link">
                            <Typography
                              as="p"
                              variant="label2"
                              color={'primary'}
                              textTransform={'capitalize'}>
                              {row?.user?.firstName} {row?.user?.lastName}
                            </Typography>
                          </Link>
                        ) : (
                          <Link
                            href={`/partner/${row?.user?.id}/details`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover-link">
                            <Typography
                              as="p"
                              variant="label2"
                              color="primary"
                              textTransform={'capitalize'}>
                              {row?.user?.firstName} {row?.user?.lastName}
                            </Typography>
                          </Link>
                        )}
                      </Typography>
                    </TableCell>

                    {/* <TableCell>
                      <Chip label={row.status || 'NEW'} color="primary" size="small" />
                    </TableCell> */}

                    <TableCell>
                      <Tooltip title={moment(row?.createdAt).format('LLLL')}>
                        <Typography as="p" variant="label2">
                          {dateFormat(row.createdAt)}
                        </Typography>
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
