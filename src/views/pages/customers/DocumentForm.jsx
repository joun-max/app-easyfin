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
  CircularProgress,
  FormHelperText
} from '@mui/material';
import { Form, useFormik } from 'formik';
import * as Yup from 'yup';
import Translations from '@/layouts/components/Translations';
import { CustomerDocumentType, documentCategoy } from '@/data/catalog';
import { Trans } from 'react-i18next';
import { Help } from '@mui/icons-material';

const DocumentForm = ({ onSubmit, close, loading }) => {
  const fileInputRef = useRef(null);

  const schema = Yup.object({
    '@type': Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    documentName: Yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    file: Yup.mixed().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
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
      gap={2}>
      {/* Document Type */}
      <FormControl fullWidth error={formik.touched['@type'] && Boolean(formik.errors['@type'])}>
        <FormLabel className="form-label">
          <Translations text="CUSTOMERS.OVERVIEW.DOCUMENT_TYPE" />
        </FormLabel>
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
        {formik.touched['@type'] && formik.errors['@type'] && (
          <FormHelperText error>{formik.errors['@type']}</FormHelperText>
        )}
      </FormControl>

      {/* Document Name */}
      <FormControl fullWidth>
        <FormLabel className="form-label">
          <Translations text="CUSTOMERS.OVERVIEW.DOCUMENT_NAME" />
        </FormLabel>
        <TextField
          fullWidth
          size="small"
          name="documentName"
          value={formik.values.documentName}
          onChange={formik.handleChange}
          error={formik.touched.documentName && Boolean(formik.errors.documentName)}
          helperText={formik.touched.documentName && formik.errors.documentName}
        />
      </FormControl>

      {/* Category */}
      <FormControl fullWidth>
        <FormLabel className="form-label">
          <Translations text="CUSTOMERS.OVERVIEW.DOCUMENT_CATEGORY" />
        </FormLabel>
        <Select
          fullWidth
          native
          size="small"
          name="documentCategory"
          value={formik.values.documentCategory}
          onChange={formik.handleChange}>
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
          <Translations text="CUSTOMERS.OVERVIEW.SELECT_FILE" />
        </Button>

        {formik.values.file && (
          <Typography variant="body2" mt={1}>
            {formik.values.file.name}
          </Typography>
        )}
      </Box>

      {/* Submit */}
      <Box mt={8}>
        <Button type="submit" variant="contained" disabled={loading}>
          <Translations text="COMMON.SUBMIT" />{' '}
          {loading && <CircularProgress size={18} sx={{ ml: 1 }} />}
        </Button>
      </Box>
    </Box>
  );
};

export default DocumentForm;
