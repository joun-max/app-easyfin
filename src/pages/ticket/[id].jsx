import { useEffect, useRef, useState } from 'react';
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
  FormControl,
  Paper,
  TextField,
  CardHeader,
  CircularProgress
} from '@mui/material';

import AttachFileIcon from '@mui/icons-material/AttachFile';
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import {
  AttachFile,
  Image,
  PictureAsPdf,
  Description,
  Movie,
  InsertDriveFile,
  OpenInNew
} from '@mui/icons-material';

import {
  addCommentApi,
  removeCommentApi,
  updateTicketAttachment,
  uploadTicketAttachments,
  viewTicket
} from '@/services/api/private/ticket';
import { useRouter } from 'next/router';
import Translations from '@/layouts/components/Translations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import StatusForm from '@/views/pages/ticket/StatusForm';
import { UserRoleEnum, UserRoleEnumName } from '@/utils/userRoleEnum';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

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
  const fileInputRef = useRef(null);
  const [fileUploading, setFileUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState(null);
  const [open, setOpen] = useState(false);
  const [reload, setReload] = useState(false);
  const { t } = useTranslation();
  const [comments, setComments] = useState([]);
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
        setComments(res.data.comments);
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

  const sendMessage = async (message) => {
    try {
      let res = await addCommentApi(ticketId, { comment: message });
      if (res && res.success) {
        setComments((prev) => [
          ...prev,
          {
            message,
            created: new Date()
          }
        ]);
        // setReload((prev) => !prev);
      }
    } catch (error) {
      console.log(error);
    }
  };
  const removeMessage = async (message) => {
    try {
      let res = await removeCommentApi(ticketId, { comment: message });
      if (res && res.success) {
        setReload((prev) => reload);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList);

    for (const file of files) {
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/jpg',
        'video/mp4',
        'video/quicktime', // .mov
        'video/webm'
      ];

      if (!allowedTypes.includes(file.type)) {
        toast.error('Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.');
        return;
      }

      // Check file size (max 2MB for example)
      const maxSizeInMB = 25;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
      if (file.size > maxSizeInBytes) {
        toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
        return;
      }
      const localId = `${file.name}-${Date.now()}-${Math.random()}`;

      setFileUploading(true);

      try {
        let key = `media/tickets/${Date.now().toString()}`;
        let contentType = file?.type;
        let type = 'TICKET';

        let resUrl = await generateSignedUrl({
          key,
          contentType,
          type
        });

        if (resUrl && resUrl.success && resUrl?.data) {
          let upload = await uploadViaSignedUrl({
            file: file,
            contentType: contentType,
            url: resUrl?.data?.signedUrl
          });

          const payload = {
            name: file.name,
            path: resUrl?.data?.key,
            fileSize: file.size,
            fileType: file?.type
          };

          const res = await uploadTicketAttachments(payload);

          if (!res?.success) {
            throw new Error('Upload failed');
          }

          const media = res.data.file;

          let sendMedia = await updateTicketAttachment(ticketId, { attachments: [media?.id] });
          if (sendMedia && sendMedia.success) {
            setReload((prev) => !prev);
          } else {
            toast.error('Failed to attach file');
          }
        }
      } catch (err) {
        console.log(err);
      } finally {
        setFileUploading(false);
      }
    }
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
    <>
      <Box p={3} position="relative">
        <Stack
          sx={{
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: { xs: 1, sm: 0 }
          }}
          justifyContent="space-between"
          alignItems="center"
          mb={3}>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {ticket?.ticketId} - Ticket Details
            </Typography>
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

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6">
                  <Translations text="TICKET.TITLE" />
                </Typography>

                <Typography mt={2}>{ticket?.title || '-'}</Typography>
              </CardContent>
            </Card>
            <Card variant="outlined" sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6">
                  <Translations text="TICKET.DESCRIPTION" />
                </Typography>

                <Typography mt={2}>{ticket?.description || '-'}</Typography>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mt: 3 }}>
              <CardContent>
                <Stack direction="row" justifyContent={'space-between'} alignItems={'center'}>
                  <Typography variant="h6" gutterBottom>
                    <Translations text="TICKET.ATTACHMENTS" /> ({ticket?.attachments?.length || 0})
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => fileInputRef.current.click()}
                    disabled={fileUploading}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 24 24"
                      style={{ marginRight: '8px' }}>
                      <path d="M0 0h24v24H0z" fill="none" />
                      <path
                        fill="none"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 5v14m-7-7h14"
                      />
                    </svg>

                    <Translations text="TICKET.ADD_MORE" />
                    {fileUploading && <CircularProgress size={15} sx={{ marginLeft: '8px' }} />}
                  </Button>
                  <input
                    ref={fileInputRef}
                    hidden
                    multiple
                    type="file"
                    onChange={(e) => e.target.files && handleFiles(e.target.files)}
                  />
                </Stack>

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

                <InfoRow label={t('TICKET.CATEGORY')} value={ticket?.category} />
                <InfoRow label={t('TICKET.STATUS')} value={ticket?.status} />
                <InfoRow label={t('TICKET.PRIORITY')} value={ticket?.priority} />

                <InfoRow
                  label={t('TICKET.CREATEDAT')}
                  value={moment(ticket?.createdAt).format('LL')}
                />

                <InfoRow
                  label={t('TICKET.UPDATED')}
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

                <InfoRow
                  label="Role"
                  value={
                    ticket?.requester?.roleId?.role
                      ? UserRoleEnumName[ticket?.requester?.roleId?.role]
                      : ''
                  }
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardHeader title={t('TICKET.COMMENT')} />
              <CardContent
                sx={{
                  position: 'relative',
                  pb: 0
                }}>
                <Box
                  display="flex"
                  flexDirection="column"
                  gap={2}
                  my={5}
                  px={3}
                  sx={{ overflowY: 'auto', maxHeight: '400px' }}>
                  {comments.map((comment, index) => (
                    <Box
                      key={index}
                      display="flex"
                      justifyContent={index % 2 === 0 ? 'flex-start' : 'flex-end'}>
                      <Box sx={{ maxWidth: '70%' }}>
                        <Stack direction={'column'}>
                          <Box
                            sx={{
                              p: 2,

                              bgcolor: index % 2 === 0 ? '#f2f2f2' : 'primary.light',
                              color: index % 2 === 0 ? 'text.primary' : '#fff',
                              borderRadius: 2
                            }}>
                            <Typography
                              as="p"
                              variant="label1"
                              sx={{
                                color: index % 2 === 0 ? 'text.primary' : '#fff',
                                wordBreak: 'break-all'
                              }}>
                              {comment?.message}
                            </Typography>
                          </Box>

                          <Typography as="p" variant="label4" fontSize={'10px'} textAlign={'right'}>
                            {moment(comment?.created).format('LLL')}
                          </Typography>
                        </Stack>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        <Box
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: 10,

            bgcolor: 'background.paper',
            borderTop: '1px solid',
            borderColor: 'divider',

            px: 3,
            py: 2,

            // prevents content showing behind input
            boxShadow: '0 -6px 12px rgba(0,0,0,0.05)'
          }}>
          <ChatInput onSend={sendMessage} />
        </Box>
      </Box>
      <MuiDrawer open={open} onClose={() => setOpen(false)}>
        <StatusForm
          id={ticketId}
          ticket={ticket}
          close={() => setOpen(false)}
          reload={() => setReload((prev) => !prev)}
        />
      </MuiDrawer>
    </>
  );
}

function InfoRow({ label, value }) {
  return (
    <Stack direction="row" justifyContent="space-between" py={1}>
      <Typography color="text.secondary">{label}</Typography>

      <Typography
        fontWeight={500}
        color={
          label === 'Status'
            ? statusColor[value]
            : label === 'Priority'
              ? priorityColor[value]
              : 'initial'
        }>
        {value || '-'}
      </Typography>
    </Stack>
  );
}

function ChatInput({ onSend, onAttach }) {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    const text = message.trim();

    if (!text) return;

    onSend?.(text);
    setMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 1,
        borderRadius: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        bgcolor: '#fff',
        border: '1px solid',
        borderColor: 'divider'
      }}>
      <Box>
        <svg xmlns="http://www.w3.org/2000/svg" width="25px" height="25px" viewBox="0 0 24 24">
          <path d="M0 0h24v24H0z" fill="none" />
          <g fill="currentColor">
            <path d="m4 19l-.93-.37a1 1 0 0 0 1.125 1.35zm4.706-.936l.474-.881l-.317-.17l-.352.07l.195.98zm-3.082-3.147l.93.37l.163-.414l-.196-.399zM19 12c0 3.246-2.853 6-6.53 6v2c4.641 0 8.53-3.514 8.53-8zM5.941 12c0-3.246 2.854-6 6.53-6V4C7.83 4 3.94 7.514 3.94 12h2zm6.53-6C16.147 6 19 8.754 19 12h2c0-4.486-3.889-8-8.53-8zm0 12c-1.205 0-2.328-.3-3.291-.817l-.948 1.761A8.9 8.9 0 0 0 12.471 20zm-8.276 1.98l4.706-.936l-.39-1.961l-4.706.936l.39 1.962zm2.326-5.506A5.6 5.6 0 0 1 5.94 12h-2c0 1.2.282 2.338.786 3.36zm-1.826.073L3.07 18.631l1.858.738l1.624-4.083l-1.858-.739z" />
            <circle cx="9" cy="12" r="1" />
            <circle cx="12.5" cy="12" r="1" />
            <circle cx="16" cy="12" r="1" />
          </g>
        </svg>
      </Box>

      <TextField
        fullWidth
        multiline
        minRows={1}
        maxRows={6}
        placeholder="Type a message..."
        variant="standard"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        InputProps={{
          disableUnderline: true
        }}
      />

      <IconButton
        color="primary"
        onClick={handleSend}
        disabled={!message.trim()}
        sx={{
          bgcolor: message.trim() ? 'primary.main' : 'grey.300',
          color: '#fff',
          '&:hover': {
            bgcolor: message.trim() ? 'primary.dark' : 'grey.300'
          }
        }}>
        <SendRoundedIcon />
      </IconButton>
    </Paper>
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
