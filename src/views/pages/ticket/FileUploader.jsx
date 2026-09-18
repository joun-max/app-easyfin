import React, { useRef, useState } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  IconButton,
  CircularProgress,
  Button
} from '@mui/material';

import AttachFileIcon from '@mui/icons-material/AttachFile';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ReplayIcon from '@mui/icons-material/Replay';

import styles from '@/styles/components/ticket.module.css';

function FileUploader({ value = [], onChange, uploadApi, uploadFile, maxFiles = 10 }) {
  const inputRef = useRef();

  const [files, setFiles] = useState([]);

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const updateState = (id, data) => {
    setFiles((prev) => prev.map((f) => (f.localId === id ? { ...f, ...data } : f)));
  };

  const uploadSingleFile = async (localFile) => {
    updateState(localFile.localId, {
      status: 'uploading'
    });

    try {
      /**
       * uploadFile should upload to storage
       * and return
       * {
       *    path:'...',
       * }
       */
      const uploaded = await uploadFile(localFile.file);

      const res = await uploadApi({
        name: localFile.file.name,
        path: uploaded.path,
        fileSize: localFile.file.size,
        fileType: localFile.file.type
      });

      const media = res.data.file;

      updateState(localFile.localId, {
        status: 'success',
        media
      });

      onChange([
        ...value,
        {
          mediaId: media.id,
          name: media.name,
          fileType: media.fileType,
          viewUrl: media.viewUrl
        }
      ]);
    } catch (e) {
      updateState(localFile.localId, {
        status: 'failed'
      });
    }
  };

  const handleFiles = (fileList) => {
    const selected = Array.from(fileList).slice(0, maxFiles);

    const uploadList = selected.map((file) => ({
      localId: Date.now() + Math.random().toString(36).substring(2),
      file,
      status: 'uploading'
    }));

    setFiles((prev) => [...prev, ...uploadList]);

    uploadList.forEach(uploadSingleFile);
  };

  const retryUpload = (file) => {
    uploadSingleFile(file);
  };

  const removeFile = (file) => {
    setFiles((prev) => prev.filter((f) => f.localId !== file.localId));

    if (!file.media) return;

    onChange(value.filter((x) => x.mediaId !== file.media.id));
  };

  return (
    <>
      <Box
        className={styles.dropzone}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}>
        <AttachFileIcon />

        <Typography>Click to upload or drag files here</Typography>

        <input
          hidden
          multiple
          ref={inputRef}
          type="file"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </Box>

      <List className={styles.fileList}>
        {files.map((item) => (
          <ListItem key={item.localId} className={styles.fileItem}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flex: 1
              }}>
              <DescriptionOutlinedIcon />

              <Box flex={1}>
                <Typography noWrap>{item.file.name}</Typography>

                <Typography variant="caption">{formatFileSize(item.file.size)}</Typography>
              </Box>

              {item.status === 'uploading' && (
                <>
                  <CircularProgress size={18} />
                  <Typography>Uploading...</Typography>
                </>
              )}

              {item.status === 'success' && <Typography color="green">Uploaded</Typography>}

              {item.status === 'failed' && (
                <>
                  <Typography color="error">Failed</Typography>

                  <Button size="small" startIcon={<ReplayIcon />} onClick={() => retryUpload(item)}>
                    Retry
                  </Button>
                </>
              )}
            </Box>

            <IconButton onClick={() => removeFile(item)}>
              <CloseIcon />
            </IconButton>
          </ListItem>
        ))}
      </List>
    </>
  );
}

export default FileUploader;
