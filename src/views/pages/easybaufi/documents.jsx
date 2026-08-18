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
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Checkbox,
  Button
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import { useRouter } from 'next/router';
import { downloadDocumentEP2Api, getCaseDocumentEP2Api } from '@/services/api/private';
import { dateFormat, navigatorCheck } from '@/utils/hepler';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import DateTimelineTooltip from '@/views/components/molecules/DateTimelineTooltip';
import Translations from '@/layouts/components/Translations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import MoveDocumentToCustomer from './MoveDocumentToCustomer';

function CaseDocuments() {
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState({});
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [moveDocumentDrawerOpen, setMoveDocumentDrawerOpen] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const menuOpen = Boolean(menuAnchorEl);

  const handleMenuOpen = (event, document) => {
    setMenuAnchorEl(event.currentTarget);
    setSelectedDocument(document);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setSelectedDocument(null);
  };
  const handleMoveDocument = () => {
    setMoveDocumentDrawerOpen(true);
    setMenuAnchorEl(null);
  };
  const router = useRouter();

  const handleSelectDocument = (documentId) => {
    setSelectedDocuments((prev) => {
      if (prev.includes(documentId)) {
        return prev.filter((id) => id !== documentId);
      }

      return [...prev, documentId];
    });
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedDocuments(documents.map((document) => document.id || document._id));
    } else {
      setSelectedDocuments([]);
    }
  };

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
          </Box>
        </TableCell>
        <TableCell>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Skeleton variant="rounded" width={32} height={32} />
            <Skeleton variant="text" width="70%" />
          </Box>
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Documents
        </Typography>
        <Box display="flex" gap={3} alignItems="center">
          <Typography variant="label4" color="text.secondary">
            {selectedDocuments.length} / {documents.length}{' '}
            <Translations text="EASYBAUFI.DOCUMENTS.SELECTED" />
          </Typography>
          {selectedDocuments.length > 0 && (
            <Button variant="outlined" onClick={handleMoveDocument}>
              Move Document
            </Button>
          )}
        </Box>
      </Box>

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
            <col style={{ width: '50px' }} />
            <col style={{ width: '370px' }} />
            <col style={{ width: '120px' }} />

            <col style={{ width: '100px' }} />
            <col style={{ width: '100px' }} />
          </colgroup>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={
                    selectedDocuments.length > 0 && selectedDocuments.length < documents.length
                  }
                  checked={documents.length > 0 && selectedDocuments.length === documents.length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell sx={{ fontWeight: 600 }}>
                <Translations text="EASYBAUFI.DOCUMENTS.DOCUMENT_NAME" />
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
                    <Translations text="EASYBAUFI.DOCUMENT_ERROR" />
                  </Typography>
                </TableCell>
              </TableRow>
            ) : documents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography color="text.secondary" sx={{ py: 3 }}>
                    <Translations text="EASYBAUFI.NO_DOC_FOUND" />
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              documents.map((document) => (
                <TableRow
                  key={document.id || document._id}
                  hover
                  selected={selectedDocuments.includes(document.id || document._id)}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedDocuments.includes(document.id || document._id)}
                      onChange={() => handleSelectDocument(document.id || document._id)}
                    />
                  </TableCell>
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
                    <IconButton size="small" onClick={(event) => handleMenuOpen(event, document)}>
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Menu
        anchorEl={menuAnchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}>
        <MenuItem
          disabled={!selectedDocument?.mediaId?.url}
          onClick={() => {
            handlePreview(selectedDocument);
            handleMenuClose();
          }}>
          <ListItemIcon>
            <VisibilityIcon fontSize="small" />
          </ListItemIcon>

          <ListItemText primary={<Translations text="COMMON.PREVIEW" />} />
        </MenuItem>

        <MenuItem
          disabled={!selectedDocument || !!downloadLoading[selectedDocument?.id]}
          onClick={() => {
            handleDownload(selectedDocument);
            handleMenuClose();
          }}>
          <ListItemIcon>
            {selectedDocument && downloadLoading[selectedDocument?.id] ? (
              <CircularProgress size={18} />
            ) : (
              <DownloadIcon fontSize="small" />
            )}
          </ListItemIcon>

          <ListItemText primary={<Translations text="COMMON.DOWNLOAD" />} />
        </MenuItem>
      </Menu>
      <MuiDrawer open={moveDocumentDrawerOpen} onClose={() => setMoveDocumentDrawerOpen(false)}>
        <MoveDocumentToCustomer
          close={() => setMoveDocumentDrawerOpen(false)}
          selectedDocuments={selectedDocuments}
        />
      </MuiDrawer>
    </Box>
  );
}

export default CaseDocuments;
