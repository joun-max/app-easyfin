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
  Button
} from '@mui/material';
import styles from '@/styles/components/ticket.module.css';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import CloseIcon from '@mui/icons-material/Close';

const CATEGORIES = ['Technical Issue', 'Account Access', 'Feature Request', 'Other'];
const PRIORITIES = [
  { value: 'Low', color: '#6B8F71' },
  { value: 'Medium', color: '#B8863B' },
  { value: 'High', color: '#B84C3C' }
];

function TicketForm() {
  const [loading, setLoading] = useState(false);
  const formik = useFormik({
    initialValues: {
      title: '',
      description: '',
      category: '',
      priority: 'Medium',
      attachments: []
    },
    validationSchema: Yup.object({
      title: Yup.string().required('Title is required'),
      description: Yup.string().required('Description is required'),
      category: Yup.string().nullable(),
      priority: Yup.string().required()
    }),
    onSubmit: (values) => {
      console.log(values);
    }
  });

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const fileInputRef = useRef(null);

  const handleFiles = (fileList) => {
    const uploadedFiles = Array.from(fileList).map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).substring(2, 8)}`,
      name: file.name,
      size: file.size,
      file
    }));

    formik.setFieldValue('attachments', [...formik.values.attachments, ...uploadedFiles]);
  };

  const removeFile = (id) => {
    formik.setFieldValue(
      'attachments',
      formik.values.attachments.filter((item) => item.id !== id)
    );
  };

  return (
    <form onSubmit={formik.handleSubmit} className={styles.form_ticket}>
      <Box>
        {console.log(formik.values)}
        <FormControl fullWidth sx={{ marginBottom: '12px' }}>
          <Typography as="p" className="form-label">
            Title
          </Typography>
          <TextField
            fullWidth
            size="small"
            name="title"
            placeholder="Short summary of the issue"
            value={formik.values.title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.title && Boolean(formik.errors.title)}
            helperText={formik.touched.title && formik.errors.title}
          />
        </FormControl>
        <FormControl fullWidth sx={{ marginBottom: '12px' }}>
          <Typography as="p" className="form-label">
            Description
          </Typography>
          <TextField
            multiline
            rows={6}
            fullWidth
            size="small"
            name="description"
            placeholder="What's happening? Include any steps to reproduce, error messages, or context that will help us help you"
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.description && Boolean(formik.errors.description)}
            helperText={formik.touched.description && formik.errors.description}
          />
        </FormControl>
        <FormControl fullWidth size="small" sx={{ marginBottom: '12px' }}>
          <Typography id="category-label" className="form-label">
            Category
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
          <Typography className={'form-label'}>Attachments</Typography>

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
              <span className={styles.highlight}>Click to upload</span> or drag files here
            </Typography>

            <input
              ref={fileInputRef}
              hidden
              multiple
              type="file"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
          </Box>

          {!!formik.values.attachments.length && (
            <List className={styles.fileList}>
              {formik.values.attachments.map((file) => (
                <ListItem key={file.id} className={styles.fileItem} disablePadding>
                  <Box className={styles.fileInfo}>
                    <DescriptionOutlinedIcon className={styles.fileIcon} />

                    <Typography className={styles.fileName} noWrap>
                      {file.name}
                    </Typography>

                    <Typography className={styles.fileSize}>{formatFileSize(file.size)}</Typography>
                  </Box>

                  <IconButton
                    size="small"
                    className={styles.removeFile}
                    onClick={() => removeFile(file.id)}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </Box>
      <Box mt={5}>
        <Button variant="contained" type="submit">
          Submit
        </Button>
      </Box>
    </form>
  );
}

export default TicketForm;
