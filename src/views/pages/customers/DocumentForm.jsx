import React, { useRef } from 'react';
import {
  TextField,
  MenuItem,
  Box,
  Button,
  Switch,
  FormControlLabel,
  Chip,
  Typography,
  FormControl,
  FormLabel,
  Select,
  CircularProgress
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Translations from '@/layouts/components/Translations';
import { CustomerDocumentType, documentCategoy } from '@/data/catalog';

const DocumentForm = ({ onSubmit, close, loading }) => {
  const fileInputRef = useRef(null);

  const schema = Yup.object({
    '@type': Yup.string().required('Document type is required'),
    documentName: Yup.string().required('Document name is required'),
    file: Yup.mixed().required('File is required')
  });

  const formik = useFormik({
    initialValues: {
      '@type': '',
      documentName: '',
      documentCategory: '',
      visibleToCustomer: true,
      file: null
    },
    validationSchema: schema,
    onSubmit: (values) => {
      onSubmit?.(values);
      setTimeout(() => {
        formik.resetForm();
      }, 500);
    }
  });

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      e.preventDefault();
      formik.setFieldValue('tags', [...formik.values.tags, e.target.value.trim()]);
      e.target.value = '';
    }
  };

  const handleDeleteTag = (tagToDelete) => {
    formik.setFieldValue(
      'tags',
      formik.values.tags.filter((tag) => tag !== tagToDelete)
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    formik.setFieldValue('file', file);
  };

  return (
    <Box
      component="form"
      onSubmit={formik.handleSubmit}
      display="flex"
      flexDirection="column"
      gap={2}
      maxWidth={500}>
      {/* Document Type */}
      <FormControl fullWidth>
        <FormLabel className="form-label">Document Type</FormLabel>
        <Select
          size="small"
          native
          name="@type"
          value={formik.values['@type']}
          onChange={formik.handleChange}
          fullWidth>
          <option value={''}>
            <Translations text="COMMON.SELECT" />
          </option>
          {CustomerDocumentType &&
            Object.keys(CustomerDocumentType).map((type) => (
              <option key={type} value={type}>
                {CustomerDocumentType[type]}
              </option>
            ))}
        </Select>
      </FormControl>

      {/* Document Name */}
      <FormControl fullWidth>
        <FormLabel className="form-label">Document Name</FormLabel>
        <TextField
          size="small"
          name="documentName"
          value={formik.values.documentName}
          onChange={formik.handleChange}
          fullWidth
        />
      </FormControl>

      {/* Category */}
      <FormControl fullWidth>
        <FormLabel className="form-label">Document Category</FormLabel>
        <Select
          native
          size="small"
          name="documentCategory"
          value={formik.values.documentCategory}
          onChange={formik.handleChange}
          fullWidth>
          <option value={''}>
            <Translations text="COMMON.SELECT" />
          </option>
          {documentCategoy.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
      </FormControl>

      {/* File Upload */}
      <Box>
        <input type="file" hidden ref={fileInputRef} onChange={handleFileChange} />

        <Button variant="outlined" onClick={() => fileInputRef.current.click()}>
          Select File
        </Button>

        {formik.values.file && (
          <Typography variant="body2" mt={1}>
            Selected: {formik.values.file.name}
          </Typography>
        )}
      </Box>

      {/* Visible Switch */}
      <FormControlLabel
        control={
          <Switch
            checked={formik.values.visibleToCustomer}
            onChange={(e) => formik.setFieldValue('visibleToCustomer', e.target.checked)}
          />
        }
        label="Visible To Customer"
      />

      {/* Submit */}
      <Box>
        <Button type="submit" variant="contained" disabled={loading}>
          Submit {loading && <CircularProgress size={18} sx={{ ml: 1 }} />}
        </Button>
      </Box>
    </Box>
  );
};

export default DocumentForm;
