import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography
} from '@mui/material';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { CustomerDocumentType, documentCategoy } from '@/data/catalog';
import styles from '@/styles/components/DocumentMetaDataForm.module.css';
import * as yup from 'yup';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import { useState } from 'react';
import { moveCaseDocsToCustomerApi, moveDocToCustomerApi } from '@/services/api/private';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { useAuth } from '@/hooks/useAuth';
import { saveCustomerDocument } from '@/services/api/private/Customer';
import configs from '@/configs/config';

const MoveDocumentToCustomer = ({ close, selectedDocuments }) => {
  const [loading, setLoading] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);
  const { applicantData } = useAuth();
  const firstApplicantProfileId =
    applicantData?.households?.['0']?.applicants?.firstApplicant?.externalId;
  const secondApplicantProfileId =
    applicantData?.households?.['0']?.applicants?.secondApplicant?.externalId;
  const firstApplicantName =
    applicantData?.households?.['0']?.applicants?.firstApplicant?.personData?.person?.firstName +
    ' ' +
    applicantData?.households?.['0']?.applicants?.firstApplicant?.personData?.person?.lastName;
  const secondApplicantName =
    applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person?.firstName +
    ' ' +
    applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person?.lastName;
  const route = useRouter();
  const initialValues = {
    recipients: [],
    '@type': 'Ausweis',
    documentName: '',
    documentCategory: 'Baufinanzierung',
    expireDate: '',
    tag: ''
  };
  const schema = yup.object({
    recipients: yup
      .array()
      .min(1, <Translations text="ERRORS.FEILD_REQUIRED" />)
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    '@type': yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    documentName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });
  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: schema,
    onSubmit: (values) => {
      // console.log(values);
      moveToCustomer(values);
    }
  });

  const moveToCustomer = async (data) => {
    try {
      setLoading(true);
      let sendData = {
        docs: selectedDocuments,
        title: data?.documentName,
        category: data?.documentCategory,
        type: data?.['@type'],
        recipients: data?.recipients
      };
      let res = await moveCaseDocsToCustomerApi(route.query.id, sendData);

      if (res && res.success) {
        toast.success('Dokument wurde erfolgreich verschoben');
        close();
      } else {
        toast.error('Das Verschieben des Dokuments ist fehlgeschlagen');
      }
    } catch (error) {
      toast.error('Das Verschieben des Dokuments ist fehlgeschlagen');
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecipient = (profileId) => {
    const selected = formik.values.recipients;

    if (selected.includes(profileId)) {
      formik.setFieldValue(
        'recipients',
        selected.filter((id) => id !== profileId)
      );
    } else {
      formik.setFieldValue('recipients', [...selected, profileId]);
    }
  };

  return (
    <form
      onSubmit={formik.handleSubmit}
      style={{ display: 'flex', flexDirection: 'column', height: '100%',gap:"12px" }}>
      <ModalHeader title={<Translations text="EASYBAUFI.MOVE_DOCUMENT" />} close={close} />
      <Box className={styles.container}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12}>
            <Box>
              <Typography variant="subtitle2" mb={1}>
                Empfänger auswählen
              </Typography>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={formik.values.recipients.includes(firstApplicantProfileId)}
                    onChange={() => toggleRecipient(firstApplicantProfileId)}
                  />
                }
                label={firstApplicantName}
              />

              {secondApplicantProfileId && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formik.values.recipients.includes(secondApplicantProfileId)}
                      onChange={() => toggleRecipient(secondApplicantProfileId)}
                    />
                  }
                  label={secondApplicantName}
                />
              )}

              <FormHelperText error>
                {formik.touched.recipients && formik.errors.recipients}
              </FormHelperText>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <Typography className={styles.label}>Dokumenttyp</Typography>

              <Select
                native
                fullWidth
                size="small"
                name="@type"
                value={formik.values['@type']}
                onChange={formik.handleChange}>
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
            <Typography className={styles.successText}>✓ Direktes Mapping</Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              {' '}
              <Typography className={styles.label}>Kategorie (Vertragssparte)</Typography>
              <Select
                native
                fullWidth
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

            <Typography className={styles.helperText}>Default für Baufinanzierung</Typography>
          </Grid>
        </Grid>

        <Box mb={2}>
          <FormControl fullWidth>
            <Typography className={styles.label}>Dokumentname</Typography>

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
        </Box>

        {/* <Box className={styles.expirationCard}>
          <Box className={styles.expirationHeader}>
            <AccessTimeIcon className={styles.clockIcon} />

            <Typography className={styles.expirationTitle}>
              Ablauf & Aktualität (optional)
            </Typography>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <Typography className={styles.smallLabel}>Gültig bis (Datum)</Typography>

                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  name="expireDate"
                  value={formik.values.expireDate}
                  onChange={formik.handleChange}
                  InputLabelProps={{
                    shrink: true
                  }}
                />
              </FormControl>
              <Typography className={styles.miniHelp}>z.B. Ausweis, Vertrag, Police</Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <Typography className={styles.smallLabel}>Aktualität max. (Tage)</Typography>

                <TextField
                  fullWidth
                  size="small"
                  type="text"
                  placeholder="z.B. 90"
                  name="tag"
                  value={formik.values.tag}
                  onChange={formik.handleChange}
                />
              </FormControl>
              <Typography className={styles.miniHelp}>Schufa 90, Grundbuch 30</Typography>
            </Grid>
          </Grid>
        </Box> */}
      </Box>

      <Box
        sx={{
          flex: '1 1 auto',
          position: 'relative',
          width: '100%',
          height: '30vh'
        }}>
        {iframeLoading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#fff',
              zIndex: 1
            }}>
            <CircularProgress />
          </Box>
        )}

        <iframe
          src={`${configs.api}/media/${selectedDocuments[0]}/view`}
          width="100%"
          height="100%"
          onLoad={() => setIframeLoading(false)}
          style={{
            border: 'none',
            display: 'block'
          }}
        />
      </Box>

      <Box
        mt={'auto'}
        sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Button variant="outlined" color="secondary" onClick={close}>
          Abbrechen
        </Button>
        <Button variant="contained" type="submit">
          → Ins Kundenarchiv kopieren
        </Button>
      </Box>
    </form>
  );
};

export default MoveDocumentToCustomer;
