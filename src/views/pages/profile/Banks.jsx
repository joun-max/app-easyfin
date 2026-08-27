import React, { useEffect, useState } from 'react';
import * as yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import {
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography
} from '@mui/material';
import { uploadProvisionDoc } from '@/services/api/private/profile';
import { toast } from 'react-toastify';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';

const Banks = ({ editBank, editIndex, update, saveNew, data, profileId }) => {
  const initialValue = {
    providerName: '',
    expectations: '',
    currentProvision: '',
    currentProvisionProof: null
  };
  const [docName, setDocName] = useState('');
  const [fileLoader, setFileLoader] = useState(false);
  const schema = yup.object().shape({
    providerName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    expectations: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    currentProvision: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    currentProvisionProof: yup
      .object()
      .shape({
        id: yup
          .string()
          .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
          .typeError(<Translations text="ERRORS.FEILD_REQUIRED" />)
      })
      .typeError(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });

  const formik = useFormik({
    initialValues: initialValue,
    validationSchema: schema,
    validate: (values) => {
      const errors = {};
      // Custom validation for bank name
      const checkVal = data.find((item) => item.providerName === values.providerName);

      if (checkVal && (editIndex === null || editIndex < 0)) {
        errors.providerName = 'Bank existiert bereits';
      }
      return errors;
    },
    onSubmit: (values) => {
      if (editBank || editBank === 0) {
        update(values, editIndex);
      } else {
        saveNew(values);
      }
    }
  });

  useEffect(() => {
    if (editBank || editBank === 0) {
      formik.setFieldValue('providerName', editBank?.providerName);
      formik.setFieldValue('expectations', editBank?.expectations);
      formik.setFieldValue('currentProvision', editBank?.currentProvision);
      formik.setFieldValue(
        'currentProvisionProof',
        editBank?.currentProvisionProof && Object.keys(editBank?.currentProvisionProof).length > 0
          ? editBank?.currentProvisionProof
          : null
      );
      setDocName(
        editBank?.currentProvisionProof && Object.keys(editBank?.currentProvisionProof).length > 0
          ? editBank?.currentProvisionProof.name
          : ''
      );
    }
  }, []);

  const handleProvisionDocumnt = async (e) => {
    e.preventDefault();
    const file = e.target.files[0];

    if (!file) {
      toast.error('Bitte wählen Sie eine Datei');
      return;
    }

    // Check file type (mime type)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'application/pdf'];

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
    try {
      setFileLoader(true);
      let key = `media/partner/provisionProof/${Date.now().toString()}`;
      let contentType = file?.type;
      let type = 'PARTNER_DOCUMENT';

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

        if (upload && upload?.status === 200) {
          let res = await uploadProvisionDoc(profileId, {
            name: file.name,
            path: resUrl?.data?.key,
            fileSize: file.size,
            fileType: file?.type
          });
          if (res && res?.success) {
            setDocName(res?.data?.file?.name);
            formik.setFieldValue('currentProvisionProof', res.data?.file ?? null);
            toast.success('Erfolgreich hochgeladen ', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }

      setFileLoader(false);
    } catch (err) {
      setFileLoader(false);
      if (err.response && err.response.status === 500) {
        // Server error
        toast.error('Server error occurred', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.message === 'Network Error') {
        // Network error handling
        toast.error('Netzwerkfehler, bitte überprüfen Sie Ihre Verbindung', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.code === 'ECONNABORTED') {
        // Timeout error
        toast.error('Zeitüberschreitung der Anfrage', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        // Generic error
        toast.error('Something went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }

      // Log error details for debugging
      console.error('Error details:', err);
    }
    e.target.value = '';
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Bank
          </Typography>
          <FormControl
            fullWidth
            size="small"
            error={formik.touched?.providerName && Boolean(formik.errors?.providerName)}>
            <Select
              name="providerName"
              value={formik.values?.providerName}
              onChange={formik.handleChange}>
              <MenuItem value="DSL Bank">DSL Bank</MenuItem>
              <MenuItem value="ING">ING</MenuItem>
              <MenuItem value="Commerzbank">Commerzbank</MenuItem>
              <MenuItem value="Allianz">Allianz</MenuItem>
              <MenuItem value="DKB">DKB</MenuItem>
              <MenuItem value="MHB">MHB</MenuItem>
              <MenuItem value="Wustenrot">Wüstenrot</MenuItem>
              <MenuItem value="BHW">BHW</MenuItem>
              <MenuItem value="SignalIduna">SignalIduna</MenuItem>
              <MenuItem value="BKM">BKM</MenuItem>
              <MenuItem value="Alte leipziger">Alte leipziger</MenuItem>
              <MenuItem value="BBBank">BBBank</MenuItem>
              <MenuItem value="Deutsche Bank">Deutsche Bank</MenuItem>
              <MenuItem value="Qlick">Qlick</MenuItem>
              <MenuItem value="BNP Paribas">BNP Paribas</MenuItem>
            </Select>
            {formik.touched?.providerName && Boolean(formik.errors?.providerName) && (
              <FormHelperText error> {formik.errors?.providerName}</FormHelperText>
            )}
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Wunsch in %
          </Typography>
          <FormControl fullWidth size="small">
            <TextField
              size="small"
              name="expectations"
              value={formik.values?.expectations}
              onChange={formik.handleChange}
              error={formik.touched?.expectations && Boolean(formik.errors?.expectations)}
              helperText={formik.touched?.expectations && formik.errors?.expectations}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Ist-Situation in %
          </Typography>
          <FormControl fullWidth size="small">
            <TextField
              size="small"
              name="currentProvision"
              value={formik.values?.currentProvision}
              onChange={formik.handleChange}
              error={formik.touched?.currentProvision && Boolean(formik.errors?.currentProvision)}
              helperText={formik.touched?.currentProvision && formik.errors?.currentProvision}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Typography as="p" mb={1}>
            Provision document
          </Typography>
          <label htmlFor="bankProvisionPoof" style={{ cursor: 'pointer' }}>
            <input
              type="file"
              style={{ display: 'none' }}
              id="bankProvisionPoof"
              onChange={(e) => {
                handleProvisionDocumnt(e);
              }}
            />
            <Typography
              sx={(theme) => ({
                border: `1px solid ${theme.palette.primary.main}`,
                borderRadius: '4px',
                padding: '2px 8px',
                color: 'primary.main',
                '&:hover': { backgroundColor: theme.palette.primary.light, color: '#fff' }
              })}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.2em"
                height="1.2em"
                viewBox="0 0 24 24"
                style={{ marginRight: '5px' }}>
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.1}
                  d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5l5 5m-5-5v12"></path>
              </svg>
              <Typography as="span" color="inherit">
                Auswählen...
              </Typography>
            </Typography>
          </label>
          <Typography as="span" marginRight={5} ml={3} mt={1}>
            {fileLoader && <CircularProgress size={20} />}
            {docName}
          </Typography>
          <FormHelperText error>{formik.errors?.currentProvisionProof}</FormHelperText>
        </Grid>
        <Grid item xs={12} textAlign="right">
          <Button variant="contained" type="submit" disabled={fileLoader}>
            <Translations text="COMMON.SUBMIT" />
          </Button>
        </Grid>
      </Grid>
    </form>
  );
};

export default Banks;
