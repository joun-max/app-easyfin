import React, { useEffect, useState } from 'react';
import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  TablePagination,
  Skeleton
} from '@mui/material';
import { UAParser } from 'ua-parser-js';
import dayjs from 'dayjs';
import moment from '@/utils/momentWithLocale';
import { useRouter } from 'next/router';
import { destorySessionApi, getUserSessionApi } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';
import { toast, ToastContainer } from 'react-toastify';

const formatLocation = (ip) => {
  // Replace with GeoIP response from backend
  if (ip === '::1' || ip === '127.0.0.1') return 'Localhost';
  return ip || 'Unknown';
};

const getDeviceName = (userAgent) => {
  const parser = new UAParser(userAgent);

  const browser = parser.getBrowser();
  const os = parser.getOS();
  const device = parser.getDevice();

  let deviceName = browser.name || 'Unknown';

  if (device.type) {
    deviceName += ` (${device.type})`;
  } else {
    deviceName += ` (${os.name || 'Unknown'})`;
  }

  return deviceName;
};

export default function Sessions({ currentAccessKey }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0); // MUI is 0-based
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  const router = useRouter();
  const handlePageChange = (_, newPage) => {
    setPage(newPage);
    getSessions(newPage, rowsPerPage);
  };

  const handleRowsPerPageChange = (event) => {
    const limit = parseInt(event.target.value, 10);

    setRowsPerPage(limit);
    setPage(0);

    getSessions(0, limit);
  };

  const getSessions = async (currentPage = page, currentLimit = rowsPerPage) => {
    try {
      setLoading(true);

      const res = await getUserSessionApi({
        page: currentPage + 1, // API is 1-based
        limit: currentLimit
      });

      if (res && res.success) {
        setSessions(res.data.docs || []);
        setTotal(res.data.total || 0);
      }
    } finally {
      setLoading(false);
    }
  };

  const onLogout = async (id) => {
    try {
      let res = await destorySessionApi(id);
      if (res && res.success) {
        getSessions();
      } else {
        toast.error('Failed to remove session');
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getSessions();
  }, []);

  if (loading) {
    return <TicketSkeleton />;
  }

  return (
    <Paper
      sx={{
        borderRadius: 2,
        overflow: 'hidden'
      }}>
      <Box p={3}>
        <Typography variant="h6" fontWeight={600}>
          Active Sessions
        </Typography>
      </Box>

      <TableContainer sx={{ height: '50vh', overflowY: 'auto' }}>
        <Table
          stickyHeader
          sx={{ minWidth: 750, tableLayout: { md: 'auto', lg: 'fixed' } }}
          aria-labelledby="tableTitle"
          size="small">
          <colgroup>
            <col style={{ width: '100px' }} /> {/* Ticket ID */}
            <col style={{ width: '140px' }} /> {/* Title */}
            <col style={{ width: '140px' }} /> {/* Category */}
            <col style={{ width: '120px' }} /> {/* Status */}
            <col style={{ width: '80px' }} /> {/* Actions */}
          </colgroup>
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: '#A0A0A0' }}>
                <Translations text="SESSION.DEVICE" />
              </TableCell>
              <TableCell sx={{ color: '#A0A0A0' }}>
                <Translations text="SESSION.LOCATION" />
              </TableCell>
              <TableCell sx={{ color: '#A0A0A0' }}>
                <Translations text="SESSION.CREATED" />
              </TableCell>
              <TableCell sx={{ color: '#A0A0A0' }}>
                <Translations text="SESSION.UPDATED" />
              </TableCell>
              <TableCell align="right" sx={{ color: '#A0A0A0' }}>
                <Translations text="COMMON.ACTION" />
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {sessions.map((session) => {
              // const current = session.accessKey === currentAccessKey;

              return (
                <TableRow key={session._id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontWeight={500}>{getDeviceName(session.userAgent)}</Typography>

                      {/* {current && <Chip label="Current" size="small" color="success" />} */}
                    </Box>
                  </TableCell>

                  <TableCell>{formatLocation(session.ipAddress)}</TableCell>

                  <TableCell>{moment(session.createdAt).format('LLLL')}</TableCell>

                  <TableCell>
                    {moment(session.lastUsedAt || session.updatedAt).format('LLLL')}
                  </TableCell>

                  <TableCell align="right">
                    {/* {!current && ( */}
                    {!session?.revokedAt && (
                      <Button color="error" size="small" onClick={() => onLogout?.(session._id)}>
                        Logout
                      </Button>
                    )}

                    {/*  )} */}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage={<Translations text="COMMON.ROW_PER_PAGE" />}
        labelDisplayedRows={({ from, to, count }) =>
          `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
        }
        sx={{
          background: '#f6f6f7',
          boxShadow: '0 1px 6px rgba(0, 0, 0, .2)'
        }}
      />
    </Paper>
  );
}

function TicketSkeleton() {
  return (
    <Paper elevation={0}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Device</TableCell>
            <TableCell>Location</TableCell>
            <TableCell>Created</TableCell>
            <TableCell>Last Active</TableCell>
            <TableCell>Action</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {[...Array(10)].map((_, index) => (
            <TableRow key={index}>
              {[...Array(5)].map((__, cell) => (
                <TableCell key={cell}>
                  <Skeleton variant="text" width="90%" height={28} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ToastContainer position="bottmo-left" />
    </Paper>
  );
}
