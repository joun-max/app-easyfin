import { useEffect, useState } from 'react';
import moment from '@/utils/momentWithLocale';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Typography,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Tooltip,
  FormControl
} from '@mui/material';
import {
  AttachFile,
  Image,
  PictureAsPdf,
  Description,
  Movie,
  InsertDriveFile,
  OpenInNew
} from '@mui/icons-material';

import { viewTicket } from '@/services/api/private/ticket';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import StatusForm from '@/views/pages/ticket/StatusForm';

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

export default function TicketView() {
  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState(null);
  const [open, setOpen] = useState(false);
  const [reload, setReload] = useState(false);
  const router = useRouter();
  const { id: ticketId } = router.query;
  const getFileIcon = (type = '') => {
    if (type.startsWith('image/')) return <Image />;
    if (type === 'application/pdf') return <PictureAsPdf />;
    if (type.startsWith('video/')) return <Movie />;
    if (type.includes('word') || type.includes('document') || type.includes('text'))
      return <Description />;

    return <InsertDriveFile />;
  };

  const formatFileSize = (bytes = 0) => {
    if (bytes < 1024) return `${bytes} B`;

    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;

    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(2)} MB`;

    return `${(mb / 1024).toFixed(2)} GB`;
  };

  const loadTicket = async () => {
    if (!ticketId) return;

    try {
      setLoading(true);

      const res = await viewTicket(ticketId);

      if (res && res.success) {
        setTicket(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      loadTicket();
    }
  }, [ticketId, reload]);

  const back = () => {
    router.push('/ticket');
  };

  if (loading) {
    return <TicketViewSkeleton />;
  }

  if (!ticket) {
    return (
      <Box py={8} textAlign="center">
        <Typography>
          <Translations text="TICKET.NO_TICKET_FOUND" />
        </Typography>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            {ticket?.ticketId}
          </Typography>

          <Typography color="text.secondary">{ticket?.title}</Typography>
        </Box>
        <Box>
          <Button
            variant="outlined"
            color="primary"
            onClick={() => setOpen(true)}
            sx={{ marginRight: '12px' }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
              style={{ marginRight: '8px' }}>
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M14 16h5v5M10 8H5V3m14.418 6.003A8 8 0 0 0 5.086 7.976m-.504 7.021a8 8 0 0 0 14.331 1.027"
              />
            </svg>
            <Translations text="TICKET.UPDATE_STATUS" />
          </Button>
          <Button variant="outlined" color="secondary" onClick={back}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
              style={{ marginRight: '8px' }}>
              <path d="M0 0h24v24H0z" fill="none" />
              <g fill="none">
                <path d="M24 0v24H0V0zM12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.019-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                <path
                  fill="currentColor"
                  d="M3.636 11.293a1 1 0 0 0 0 1.414l5.657 5.657a1 1 0 0 0 1.414-1.414L6.757 13H20a1 1 0 1 0 0-2H6.757l3.95-3.95a1 1 0 0 0-1.414-1.414z"
                />
              </g>
            </svg>

            <Translations text="COMMON.BACK" />
          </Button>
        </Box>
      </Stack>

      <Box my={4}>
        <Stack direction="row" spacing={1}>
          <Box>
            <Typography as="p" variant="lable2">
              Status:{' '}
            </Typography>
          </Box>
          <Chip size="small" color={statusColor[ticket?.status]} label={ticket?.status} />
        </Stack>
        <Stack direction="row" spacing={1} mt={3}>
          <Box>
            <Typography as="p" variant="lable2">
              <Translations text="TICKET.PRIORITY" />:{' '}
            </Typography>
          </Box>

          <Chip size="small" color={priorityColor[ticket?.priority]} label={ticket?.priority} />
        </Stack>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6">
                <Translations text="TICKET.DESCRIPTION" />
              </Typography>

              <Typography mt={2}>{ticket?.description || '-'}</Typography>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Translations text="TICKET.ATTACHMENTS" /> ({ticket?.attachments?.length || 0})
              </Typography>

              <Divider sx={{ mb: 2 }} />

              {ticket?.attachments && ticket?.attachments?.length ? (
                <List disablePadding>
                  {ticket?.attachments.map((file) => (
                    <ListItem
                      key={file?._id}
                      divider
                      secondaryAction={
                        <Tooltip title="Open file">
                          <IconButton
                            edge="end"
                            component="a"
                            href={file?.url}
                            target="_blank"
                            rel="noopener noreferrer">
                            <OpenInNew />
                          </IconButton>
                        </Tooltip>
                      }>
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            // bgcolor: 'primary.light',
                            color: 'primary.main'
                          }}>
                          {getFileIcon(file?.fileType)}
                        </Avatar>
                      </ListItemAvatar>

                      <ListItemText
                        primary={<Typography fontWeight={600}>{file?.name}</Typography>}
                        secondary={`${file?.fileType} • ${formatFileSize(file?.fileSize)}`}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary" textAlign="center" py={4}>
                  <AttachFile
                    sx={{
                      display: 'block',
                      mx: 'auto',
                      mb: 1,
                      fontSize: 40
                    }}
                  />
                  <Translations text="TICKET.NO_ATTACHMENTS_AVAILABLE" />
                </Typography>
              )}
            </CardContent>
          </Card>

          {ticket?.internalNotes && (
            <Card variant="outlined" sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6">
                  <Translations text="TICKET.INTERNAL_NOTES" />
                </Typography>

                <Typography mt={2}>{ticket?.internalNotes}</Typography>
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6">
                {' '}
                <Translations text="TICKET.TICKET_INFORMATION" />
              </Typography>

              <Divider sx={{ my: 2 }} />

              <InfoRow label={<Translations text="TICKET.CATEGORY" />} value={ticket?.category} />

              <InfoRow
                label={<Translations text="TICKET.CREATEDAT" />}
                value={moment(ticket?.createdAt).format('LL')}
              />

              <InfoRow
                label={<Translations text="TICKET.UPDATED" />}
                value={moment(ticket?.updatedAt).format('LL')}
              />
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6">
                <Translations text="TICKET.REQUESTER" />
              </Typography>

              <Divider sx={{ my: 2 }} />

              <InfoRow
                label="Name"
                value={`${ticket?.requester?.userId?.firstName || ''} ${
                  ticket?.requester?.userId?.lastName || ''
                }`}
              />

              <InfoRow label="Email" value={ticket?.requester?.userId?.email} />

              <InfoRow label="Company" value={ticket?.requester?.companyId?.companyName} />

              <InfoRow label="Role" value={ticket?.requester?.roleId?.name} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <MuiDrawer open={open} onClose={() => setOpen(false)}>
        <StatusForm
          id={ticketId}
          ticket={ticket}
          close={() => setOpen(false)}
          reload={() => setReload((prev) => !prev)}
        />
      </MuiDrawer>
    </Box>
  );
}

function InfoRow({ label, value }) {
  return (
    <Stack direction="row" justifyContent="space-between" py={1}>
      <Typography color="text.secondary">{label}</Typography>

      <Typography fontWeight={500}>{value || '-'}</Typography>
    </Stack>
  );
}

function TicketViewSkeleton() {
  return (
    <Box p={3}>
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Skeleton width={180} height={40} />
          <Skeleton width={300} />
        </Box>

        <Stack direction="row" spacing={1}>
          <Skeleton variant="rounded" width={80} height={32} />
        </Stack>
      </Stack>

      <Box mt={4}>
        <Stack direction="row" spacing={1} mb={3}>
          <Skeleton variant="rounded" width={80} height={32} />
          <Skeleton variant="rounded" width={80} height={32} />
        </Stack>
        <Stack direction="row" spacing={1}>
          <Skeleton variant="rounded" width={80} height={32} />
          <Skeleton variant="rounded" width={80} height={32} />
        </Stack>
      </Box>

      <Grid container spacing={3} mt={1}>
        <Grid item xs={12} md={8}>
          {[1, 2, 3].map((item) => (
            <Card key={item} variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Skeleton width={180} height={32} />

                <Skeleton height={24} />
                <Skeleton height={24} />
                <Skeleton width="80%" height={24} />
              </CardContent>
            </Card>
          ))}
        </Grid>

        <Grid item xs={12} md={4}>
          {[1, 2].map((item) => (
            <Card key={item} variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Skeleton width={160} height={32} />

                {[1, 2, 3, 4].map((row) => (
                  <Stack key={row} direction="row" justifyContent="space-between" mt={2}>
                    <Skeleton width={80} />
                    <Skeleton width={120} />
                  </Stack>
                ))}
              </CardContent>
            </Card>
          ))}
        </Grid>
      </Grid>
    </Box>
  );
}
