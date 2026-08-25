import React, { useState, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  FormControl,
  FormLabel,
  IconButton,
  Box,
  List,
  ListItem,
  MenuItem,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Button,
  CircularProgress
} from '@mui/material';
import styles from '@/styles/components/ticket.module.css';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { toast } from 'react-toastify';
import {
  createNewticket,
  updateTicket,
  uploadTicketAttachments
} from '@/services/api/private/ticket';
import Translations from '@/layouts/components/Translations';
import { useTranslation } from 'react-i18next';

const CATEGORIES = ['Technical Issue', 'Account Access', 'Feature Request', 'Other'];
const PRIORITIES = [
  { value: 'Low', color: '#6B8F71' },
  { value: 'Medium', color: '#B8863B' },
  { value: 'High', color: '#B84C3C' }
];

function TicketForm({ reload, close, ticket }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState([]);
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      title: ticket?.title || '',
      description: ticket?.description || '',
      category: ticket?.category || 'Technical Issue',
      priority: ticket?.priority || 'Medium',
      attachments: ticket?.attachments || []
    },
    validationSchema: Yup.object({
      title: Yup.string()
        .required('Title is required')
        .max(75, 'Title cannot exceed 75 characters'),
      description: Yup.string().required('Description is required'),
      category: Yup.string().nullable(),
      priority: Yup.string().required()
    }),
    onSubmit: (values) => {
      if (ticket?._id) {
        editTicketSubmit(ticket._id, values);
      } else {
        submitForm(values);
      }
    }
  });

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const fileInputRef = useRef(null);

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

      setUploadingFiles((prev) => [
        ...prev,
        {
          localId,
          name: file.name,
          size: file.size,
          status: 'uploading'
        }
      ]);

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

          // Store only successful uploads in formik
          formik.setFieldValue('attachments', [
            ...formik.values.attachments,
            {
              mediaId: media.id,
              name: media.name,
              fileType: media.fileType,
              viewUrl: media.viewUrl,
              size: file.size
            }
          ]);

          setUploadingFiles((prev) =>
            prev.map((item) =>
              item.localId === localId
                ? {
                    ...item,
                    status: 'success',
                    mediaId: media.id
                  }
                : item
            )
          );
        } else {
          setUploadingFiles((prev) =>
            prev.map((item) =>
              item.localId === localId
                ? {
                    ...item,
                    status: 'failed'
                  }
                : item
            )
          );
        }
      } catch (err) {
        setUploadingFiles((prev) =>
          prev.map((item) =>
            item.localId === localId
              ? {
                  ...item,
                  status: 'failed'
                }
              : item
          )
        );
      }
    }
  };

  const removeFile = (file) => {
    setUploadingFiles((prev) => prev.filter((item) => item.localId !== file.localId));

    if (file.mediaId) {
      formik.setFieldValue(
        'attachments',
        formik.values.attachments.filter((item) => item.mediaId !== file.mediaId)
      );
    }
  };

  const submitForm = async (values) => {
    try {
      let sendData = {
        ...values,
        attachments: values.attachments.map((item) => item?.mediaId).filter(Boolean)
      };
      setLoading(true);
      let res = await createNewticket(sendData);
      if (res && res.success) {
        toast.success('Successfully submited ticket');
        formik.resetForm();
        setLoading(false);
        close();
        reload();
      } else {
        toast.error('Failed to submit form');
      }
    } catch (error) {
      console.log(error);
      toast.error('Failed to submit form');
    } finally {
      setLoading(false);
    }
  };

  const editTicketSubmit = async (id, values) => {
    try {
      let sendData = {
        ...values,
        attachments: values.attachments.map((item) => item?.mediaId).filter(Boolean)
      };
      setLoading(true);
      let res = await updateTicket(id, sendData);
      if (res && res.success) {
        toast.success('Successfully updated ticket');
        formik.resetForm();
        setLoading(false);
        close();
      } else {
        toast.error('Failed to submit form');
      }
    } catch (error) {
      console.log(error);
      toast.error('Failed to submit form');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit} className={styles.form_ticket}>
      <Box>
        <FormControl fullWidth sx={{ marginBottom: '12px' }}>
          <Typography as="p" className="form-label">
            <Translations text="TICKET.TITLE" />
          </Typography>
          <TextField
            fullWidth
            size="small"
            name="title"
            placeholder={t('TICKET.TITLE_PALCEHOLDER')}
            value={formik.values.title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.title && Boolean(formik.errors.title)}
            helperText={formik.touched.title && formik.errors.title}
          />
        </FormControl>
        <FormControl fullWidth sx={{ marginBottom: '12px' }}>
          <Typography as="p" className="form-label">
            <Translations text="TICKET.DESCRIPTION" />
          </Typography>
          <TextField
            multiline
            rows={6}
            fullWidth
            size="small"
            name="description"
            placeholder={t('TICKET.DISCREPTION_PALCEHOLDER')}
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.description && Boolean(formik.errors.description)}
            helperText={formik.touched.description && formik.errors.description}
          />
        </FormControl>
        <FormControl fullWidth size="small" sx={{ marginBottom: '12px' }}>
          <Typography id="category-label" className="form-label">
            <Translations text="TICKET.CATEGORY" />
          </Typography>

          <Select
            labelId="category-label"
            id="category"
            name="category"
            value={formik.values.category}
            onChange={formik.handleChange}>
            {CATEGORIES.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl fullWidth sx={{ marginBottom: '12px' }}>
          <FormLabel className="form-label">Priority</FormLabel>

          <ToggleButtonGroup
            exclusive
            fullWidth
            value={formik.values.priority}
            onChange={(_, value) => {
              if (value) {
                formik.setFieldValue('priority', value);
              }
            }}
            className={styles.priorityGroup}>
            {PRIORITIES.map((item) => (
              <ToggleButton
                key={item.value}
                value={item.value}
                className={`${styles.priorityBtn} ${
                  formik.values.priority === item.value ? styles[item.value.toLowerCase()] : ''
                }`}>
                <span className={styles.dot} style={{ backgroundColor: item.color }} />
                {item.value}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </FormControl>

        <Box sx={{ marginBottom: '12px' }}>
          <Typography className={'form-label'}>
            <Translations text="TICKET.ATTACHMENTS" />
          </Typography>

          <Box
            className={styles.dropzone}
            onClick={() => fileInputRef.current.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}>
            <AttachFileIcon className={styles.uploadIcon} />

            <Typography className={styles.uploadText}>
              <span className={styles.highlight}>
                <Translations text="TICKET.CLICK_TO_UPLOAD" />
              </span>{' '}
              <Translations text="TICKET.OR_DRAG" />
            </Typography>

            <input
              ref={fileInputRef}
              hidden
              multiple
              type="file"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
          </Box>

          {uploadingFiles.map((file) => (
            <ListItem key={file.localId} className={styles.fileItem} disablePadding>
              <Box className={styles.fileInfo}>
                <DescriptionOutlinedIcon />

                <Typography className={styles.fileName}>{file.name}</Typography>

                <Typography className={styles.fileSize}>{formatFileSize(file.size)}</Typography>

                {file.status === 'uploading' && (
                  <Typography color="primary">
                    <Translations text="TICKET.UPLOADING" />
                    ...
                  </Typography>
                )}

                {file.status === 'success' && (
                  <Typography color="green">
                    <Translations text="TICKET.UPLOADED" />
                  </Typography>
                )}

                {file.status === 'failed' && (
                  <Typography color="error">
                    <Translations text="TICKET.FAILED" />
                  </Typography>
                )}
              </Box>

              <IconButton onClick={() => removeFile(file)} size="small">
                <CloseIcon />
              </IconButton>
            </ListItem>
          ))}
        </Box>
      </Box>
      <Box mt={5}>
        <Button variant="contained" type="submit" disable={loading}>
          {loading ? (
            <CircularProgress size={15} sx={{ marginRight: '8px' }} />
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={18}
              height={18}
              viewBox="0 0 24 24"
              style={{ marginRight: '8px' }}>
              <path d="M0 0h24v24H0z" fill="none" />
              <g fill="none">
                <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                <path
                  fill="currentColor"
                  d="M20.25 3.532a1 1 0 0 1 1.183 1.329l-6 15.5a1 1 0 0 1-1.624.362l-3.382-3.235l-1.203 1.202c-.636.636-1.724.186-1.724-.714v-3.288L2.309 9.723a1 1 0 0 1 .442-1.691l17.5-4.5Zm-2.114 4.305l-7.998 6.607l3.97 3.798zm-1.578-1.29L4.991 9.52l3.692 3.53l7.875-6.505Z"
                />
              </g>
            </svg>
          )}
          <Translations text="COMMON.SUBMIT" />
        </Button>
      </Box>
    </form>
  );
}

export default TicketForm;
