import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Skeleton,
  IconButton,
  CircularProgress,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  TablePagination,
  TableContainer
} from '@mui/material';
import moment from '@/utils/momentWithLocale';
import { getTickets, removeTicket, updateTicketStatus } from '@/services/api/private/ticket';
import { DeleteOutline, EditOutlined, VisibilityOutlined } from '@mui/icons-material';
import Translations from '@/layouts/components/Translations';
import { useRouter } from 'next/router';
import StatusForm from './StatusForm';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import { toast } from 'react-toastify';
import { dateFormat } from '@/utils/hepler';
import Link from 'next/link';
import LocalServices from '@/services/LocalServices';
import DialogAlert from '@/views/components/DialogAlert';

const priorityColor = {
  Low: 'success',
  Medium: 'warning',
  High: 'error'
};

const statusColor = {
  New: 'primary',
  Open: 'info',
  Pending: 'warning',
  Solved: 'success',
  Closed: 'default'
};

const List = ({ reload }) => {
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState([]);
  const [page, setPage] = useState(0); // MUI is 0-based
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [actionAnchor, setActionAnchor] = useState({});
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [openStatus, setOpenStatus] = useState(false);
  const [listReload, setListReload] = useState(false);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
    if (!v) {
      setSelectedTicket(null);
    }
  };
  const router = useRouter();
  const handlePageChange = (_, newPage) => {
    setPage(newPage);
    loadTickets(newPage, rowsPerPage);
  };

  const handleRowsPerPageChange = (event) => {
    const limit = parseInt(event.target.value, 10);

    setRowsPerPage(limit);
    setPage(0);

    loadTickets(0, limit);
  };

  const openActionMenu = (event, ticket) => {
    setActionAnchor((prev) => ({ ...prev, [ticket._id]: event.currentTarget }));
    setSelectedTicket(ticket);
  };

  const closeActionMenu = (id) => {
    setActionAnchor((prev) => ({ ...prev, [id]: null }));
  };

  const handleView = (ticket) => {
    router.push(`/ticket/${ticket?._id}`);
  };

  const handleEdit = (ticket) => {
    setOpenStatus(true);
  };

  const handleStatusClose = () => {
    setSelectedTicket(null);
    setOpenStatus(false);
  };

  const deleteTicket = async (id) => {
    setDeleteLoading(true);
    try {
      let res = await removeTicket(id);
      if (res && res.success) {
        setDeleteConfermation(false);
        setSelectedTicket(null);
        setListReload((prev) => !prev);
        toast.success('Successfully deleted the ticket');
      } else {
        toast.error('Failed to delete ticket');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const loadTickets = async (currentPage = page, currentLimit = rowsPerPage) => {
    try {
      setLoading(true);

      const res = await getTickets({
        page: currentPage + 1, // API is 1-based
        limit: currentLimit
      });

      if (res && res.success) {
        setTickets(res.data.docs || []);
        setTotal(res.data.total || 0);
      }
    } finally {
      setLoading(false);
    }
  };

  const closeTicked = async (ticket) => {
    try {
      const res = await updateTicketStatus(ticket?._id, {
        status: 'Closed'
      });

      if (res && res.success) {
        setTickets((prev) =>
          prev.map((item) =>
            item._id === ticket?._id
              ? {
                  ...item,
                  status: 'Closed'
                }
              : item
          )
        );
      } else {
        toast.error('Failed to update status');
      }
    } catch (err) {
      toast.error('Failed to update status');
      console.log(err);
    } finally {
      setSelectedTicket(null);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [reload, listReload]);

  if (loading) {
    return <TicketSkeleton />;
  }

  if (!tickets.length) {
    return <NoTickets />;
  }

  return (
    <>
      <Paper sx={{ width: '100%', mb: 2, height: '60vh' }}>
        <TableContainer sx={{ height: '60vh', overflowY: 'auto' }}>
          <Table
            stickyHeader
            sx={{ minWidth: 750, tableLayout: { md: 'auto', lg: 'fixed' } }}
            aria-labelledby="tableTitle"
            size="small">
            <colgroup>
              <col style={{ width: '80px' }} /> {/* Ticket ID */}
              <col style={{ width: '280px' }} /> {/* Title */}
              <col style={{ width: '140px' }} /> {/* Category */}
              <col style={{ width: '120px' }} /> {/* Status */}
              <col style={{ width: '120px' }} /> {/* Priority */}
              <col style={{ width: '180px' }} /> {/* Requester */}
              <col style={{ width: '130px' }} /> {/* Created */}
              <col style={{ width: '80px' }} /> {/* Actions */}
            </colgroup>
            <TableHead>
              <TableRow>
                <TableCell>
                  <Translations text="TICKET.TICKETID" />
                </TableCell>
                <TableCell>
                  <Translations text="TICKET.TITLE" />
                </TableCell>
                <TableCell>
                  <Translations text="TICKET.CATEGORY" />
                </TableCell>
                <TableCell>
                  <Translations text="TICKET.STATUS" />
                </TableCell>
                <TableCell>
                  <Translations text="TICKET.PRIORITY" />
                </TableCell>
                <TableCell>
                  <Translations text="TICKET.REQUESTER" />
                </TableCell>
                <TableCell>
                  <Translations text="TICKET.CREATEDAT" />
                </TableCell>
                <TableCell align="center">
                  <Translations text="TICKET.ACTION" />
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {tickets.map((ticket) => (
                <TableRow hover key={ticket?._id}>
                  <TableCell>
                    <Typography
                      as="p"
                      variant="label2"
                      color={'primary.main'}
                      sx={{ position: 'relative', width: 'fit-content' }}>
                      <Link href={`/ticket/${ticket._id}`}>
                        {ticket?.ticketId}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          style={{ position: 'absolute', top: '-5px', right: '-10px' }}>
                          <path
                            fill="currentColor"
                            d="M18 7.05a1 1 0 0 0-1-1L9 6a1 1 0 0 0 0 2h5.56l-8.27 8.29a1 1 0 0 0 0 1.42a1 1 0 0 0 1.42 0L16 9.42V15a1 1 0 0 0 1 1a1 1 0 0 0 1-1Z"
                          />
                        </svg>
                      </Link>
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Tooltip title={ticket?.title} placement="top" arrow>
                      <Typography
                        as="p"
                        variant="label2"
                        sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ticket?.title}
                      </Typography>
                    </Tooltip>
                  </TableCell>

                  <TableCell>
                    <Typography as="p" variant="label2">
                      {ticket?.category}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip size="small" label={ticket?.status} color={statusColor[ticket?.status]} />
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={ticket?.priority}
                      color={priorityColor[ticket?.priority]}
                    />
                  </TableCell>

                  <TableCell>
                    {ticket?.requester?.roleId?._id === LocalServices.getServices('user').roleId ? (
                      <Link href="/profile" target="_blank" rel="noopener noreferrer">
                        <Typography
                          as="p"
                          variant="label2"
                          color={'primary'}
                          sx={{ '&:hover': { textDecoration: 'underline' } }}>
                          {ticket?.requester?.userId?.firstName}{' '}
                          {ticket?.requester?.userId?.lastName}
                        </Typography>
                      </Link>
                    ) : (
                      <Link
                        href={`/partner/${ticket?.requester?.roleId?._id}/details`}
                        target="_blank"
                        rel="noopener noreferrer">
                        <Typography
                          as="p"
                          variant="label2"
                          color="primary"
                          sx={{ '&:hover': { textDecoration: 'underline' } }}>
                          {ticket?.requester?.userId?.firstName}{' '}
                          {ticket?.requester?.userId?.lastName}
                        </Typography>
                      </Link>
                    )}
                  </TableCell>

                  <TableCell>
                    <Tooltip title={moment(ticket?.createdAt).format('LLLL')} placement="top">
                      <Typography as="p" variant="label2">
                        {dateFormat(ticket?.createdAt)}{' '}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="left">
                    <IconButton size="small" onClick={(e) => openActionMenu(e, ticket)}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={25}
                        height={25}
                        viewBox="0 0 24 24">
                        <path d="M0 0h24v24H0z" fill="none" />
                        <path
                          fill="none"
                          stroke="currentColor"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="1.5"
                          d="M12 5.92A.96.96 0 1 0 12 4a.96.96 0 0 0 0 1.92m0 7.04a.96.96 0 1 0 0-1.92a.96.96 0 0 0 0 1.92M12 20a.96.96 0 1 0 0-1.92a.96.96 0 0 0 0 1.92"
                        />
                      </svg>
                    </IconButton>
                    <Menu
                      id={`b-${ticket._id}`}
                      anchorEl={actionAnchor[ticket._id]}
                      open={Boolean(actionAnchor[ticket._id])}
                      onClose={(e) => closeActionMenu(ticket._id, e)}
                      // onClose={closeActionMenu}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right'
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right'
                      }}
                      MenuListProps={{
                        'aria-labelledby': 'basic-button'
                      }}>
                      <MenuItem
                        onClick={() => {
                          handleView(selectedTicket);
                          closeActionMenu();
                        }}>
                        <ListItemIcon>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={18}
                            height={18}
                            viewBox="0 0 24 24">
                            <path d="M0 0h24v24H0z" fill="none" />
                            <g
                              fill="none"
                              stroke="currentColor"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2">
                              <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0-4 0" />
                              <path d="M21 12q-3.6 6-9 6t-9-6q3.6-6 9-6t9 6" />
                            </g>
                          </svg>
                        </ListItemIcon>

                        <ListItemText>
                          <Translations text="TICKET.VIEW" />
                        </ListItemText>
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          handleEdit(selectedTicket);
                          closeActionMenu(ticket._id);
                        }}>
                        <ListItemIcon>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={18}
                            height={18}
                            viewBox="0 0 24 24">
                            <path d="M0 0h24v24H0z" fill="none" />
                            <g
                              fill="none"
                              stroke="currentColor"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2">
                              <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
                              <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3" />
                            </g>
                          </svg>
                        </ListItemIcon>

                        <ListItemText>
                          <Translations text="TICKET.STATUS_CHANGE" />
                        </ListItemText>
                      </MenuItem>

                      <MenuItem
                        onClick={async () => {
                          closeTicked(selectedTicket);
                          closeActionMenu(ticket._id);
                        }}>
                        <ListItemIcon>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={18}
                            height={18}
                            viewBox="0 0 24 24">
                            <path d="M0 0h24v24H0z" fill="none" />
                            <path
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2"
                              d="M12.703 2.703a.99.99 0 0 0-1.406 0l-8.594 8.594a.99.99 0 0 0 0 1.406l8.594 8.594a.99.99 0 0 0 1.406 0l8.594-8.594a.99.99 0 0 0 0-1.406zM8.983 14.7L14.7 8.983m-5.717 0L14.7 14.7"
                            />
                          </svg>
                        </ListItemIcon>

                        <ListItemText>
                          <Translations text="TICKET.CLOSE_TICKET" />
                        </ListItemText>
                      </MenuItem>
                      <MenuItem
                        onClick={async () => {
                          handleOpenDeleteConfirmation(true);
                          closeActionMenu(ticket._id);
                        }}>
                        <ListItemIcon>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={18}
                            height={18}
                            viewBox="0 0 24 24">
                            <path d="M0 0h24v24H0z" fill="none" />
                            <path
                              fill="none"
                              stroke="currentColor"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2"
                              d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                            />
                          </svg>
                        </ListItemIcon>

                        <ListItemText>
                          <Translations text="DELETE" />
                        </ListItemText>
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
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
      <MuiDrawer open={openStatus} onClose={handleStatusClose}>
        <StatusForm
          id={selectedTicket?._id}
          ticket={selectedTicket}
          close={handleStatusClose}
          reload={() => setListReload((prev) => !prev)}
        />
      </MuiDrawer>

      <DialogAlert
        title="Sind Sie sicher, dass Sie dies löschen wollen?"
        subtitle={
          'Dies ist eine irreversible Aktion, wenn Sie diese löschen, können Sie sie nicht wiederherstellen.'
        }
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={'WEITER'}
        action={() => deleteTicket(selectedTicket?._id)}
        loading={deleteLoading}
      />
    </>
  );
};

export default List;

function TicketSkeleton() {
  return (
    <Paper elevation={0}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Ticket ID</TableCell>
            <TableCell>Title</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Requester</TableCell>
            <TableCell>Created</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {[...Array(10)].map((_, index) => (
            <TableRow key={index}>
              {[...Array(8)].map((__, cell) => (
                <TableCell key={cell}>
                  <Skeleton variant="text" width="90%" height={28} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

function NoTickets() {
  return (
    <Box
      sx={{
        py: 10,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column'
      }}>
      <Typography variant="h6">No Tickets Found</Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        You haven't created any support tickets yet.
      </Typography>
    </Box>
  );
}
