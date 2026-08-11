import React, { useEffect, useState } from 'react';
import {
  Box,
  IconButton,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  CircularProgress
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { useRouter } from 'next/router';
import { downloadDocumentEP2Api, getCaseDocumentEP2Api } from '@/services/api/private';
import { dateFormat, navigatorCheck } from '@/utils/hepler';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import DateTimelineTooltip from '@/views/components/molecules/DateTimelineTooltip';
import Translations from '@/layouts/components/Translations';

function CaseDocuments() {
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState({});

  const router = useRouter();

  const handleDownload = async (document) => {
    const documentId = document?.id;
    const mediaId = document?.mediaId?.id;

    if (!documentId || !mediaId) return;

    try {
      setDownloadLoading((prev) => ({
        ...prev,
        [documentId]: true
      }));

      const res = await downloadDocumentEP2Api(router.query.id, mediaId);

      if (res?.data) {
        if (res?.data?.data?.url) {
          navigatorCheck(res?.data?.data?.url);
        } else {
          toast.error('Download url missing');
        }
      }
    } catch (error) {
      console.error('Document download failed:', error);
    } finally {
      setDownloadLoading((prev) => ({
        ...prev,
        [documentId]: false
      }));
    }
  };

  const getDocuments = async (id) => {
    try {
      const res = await getCaseDocumentEP2Api(id);

      if (res?.success) {
        setDocuments(res?.data?.data?.documents || []);
      } else {
        setError(true);
      }
    } catch (error) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (router.query.id) {
      getDocuments(router.query.id);
    }
  }, [router.query.id]);

  const handlePreview = (document) => {
    const url = document?.mediaId?.url;

    if (!url) return;

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatFileSize = (size) => {
    const bytes = Number(size);

    if (!bytes) return '-';

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (contentType) => {
    if (contentType === 'application/pdf') {
      return <PictureAsPdfIcon sx={{ color: 'error.main', fontSize: 22 }} />;
    }

    return <InsertDriveFileIcon sx={{ fontSize: 22 }} />;
  };

  const renderSkeletonRows = () => {
    return Array.from({ length: 10 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Skeleton variant="rounded" width={32} height={32} />
            <Skeleton variant="text" width="70%" />
          </Box>
        </TableCell>

        <TableCell>
          <Skeleton variant="text" width={80} />
        </TableCell>

        <TableCell>
          <Skeleton variant="text" width={100} />
        </TableCell>

        <TableCell>
          <Skeleton variant="text" width={80} />
        </TableCell>

        <TableCell align="right">
          <Box display="flex" justifyContent="flex-end" gap={0.5}>
            <Skeleton variant="circular" width={36} height={36} />
            <Skeleton variant="circular" width={36} height={36} />
          </Box>
        </TableCell>
      </TableRow>
    ));
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        Documents
      </Typography>

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          height: '60vh',
          overflowY: 'scroll',
          borderRadius: 2
        }}>
        <Table stickyHeader sx={{ minWidth: 750 }}>
          <colgroup>
            <col style={{ width: '370px' }} />
            <col style={{ width: '120px' }} />
            <col style={{ width: '100px' }} />
            <col style={{ width: '100px' }} />
            <col style={{ width: '100px' }} />
          </colgroup>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>
                <Translations text="EASYBAUFI.DOCUMENTS.DOCUMENT_NAME" />
              </TableCell>

              <TableCell sx={{ fontWeight: 600 }}>
                <Translations text="EASYBAUFI.DOCUMENTS.TYPE" />
              </TableCell>

              <TableCell sx={{ fontWeight: 600 }}>
                <Translations text="EASYBAUFI.DOCUMENTS.SIZE" />
              </TableCell>

              <TableCell sx={{ fontWeight: 600 }}>
                <Translations text="EASYBAUFI.DOCUMENTS.CREATED" />
              </TableCell>

              <TableCell align="right" sx={{ fontWeight: 600 }}>
                <Translations text="EASYBAUFI.DOCUMENTS.ACTIONS" />
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              renderSkeletonRows()
            ) : error ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography color="error" sx={{ py: 3 }}>
                    Failed to load documents.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : documents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography color="text.secondary" sx={{ py: 3 }}>
                    No documents found.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              documents.map((document) => (
                <TableRow key={document.id || document._id} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1.5} sx={{ width: '370px' }}>
                      {getFileIcon(document.contentType)}

                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={500} noWrap>
                          {document.filename}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            width: 'inherit',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                          {document.vorgangsNummer || '-'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">{document.contentType || '-'}</Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">{formatFileSize(document.size)}</Typography>
                  </TableCell>

                  <TableCell>
                    <CustomeToolTip
                      title={<DateTimelineTooltip createdAt={document.erstellungsdatum} />}
                      placement="top">
                      <Typography as="p" variant="label2">
                        {dateFormat(document.erstellungsdatum)}{' '}
                      </Typography>
                    </CustomeToolTip>
                  </TableCell>

                  <TableCell align="right">
                    <Box display="flex" justifyContent="flex-end" gap={0.5}>
                      {/* <Tooltip title="Preview" placement="top"> */}
                      <IconButton
                        size="small"
                        onClick={() => handlePreview(document)}
                        disabled={!document?.mediaId?.url}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      {/* </Tooltip> */}

                      {/* <Tooltip title="Download" placement="top"> */}
                      <span>
                        <IconButton
                          size="small"
                          onClick={() => handleDownload(document)}
                          disabled={!!downloadLoading[document.id]}>
                          {downloadLoading[document.id] ? (
                            <CircularProgress size={20} />
                          ) : (
                            <DownloadIcon fontSize="small" />
                          )}
                        </IconButton>
                      </span>
                      {/* </Tooltip> */}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default CaseDocuments;
