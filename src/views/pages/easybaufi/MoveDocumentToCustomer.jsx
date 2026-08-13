import {
  Alert,
  Box,
  Button,
  Checkbox,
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
import { moveDocToCustomerApi } from '@/services/api/private';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import ModalHeader from '@/views/components/molecules/ModalHeader';

const MoveDocumentToCustomer = ({ activeDocumetSlot, close, customerDetails }) => {
  const [loading, setLoading] = useState(false);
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
      moveToCustomer(values);
    }
  });

  const moveToCustomer = async (values) => {
    try {
      setLoading(true);
      let res = await moveDocToCustomerApi(route?.query?.id, activeDocumetSlot?.id, {
        customers: values?.recipients,
        payload: { ...values, recipients: undefined }
      });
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
    <form onSubmit={formik.handleSubmit}>
      <ModalHeader title={'Move Document'} close={close} />
      <Box className={styles.container}>
        {/* <div className={styles.alert}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2196F3"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <div>
            <Typography as="h6" className={styles.alert_title}>
              Ablauf-/Aktualitätsdaten erkannt
            </Typography>
            <Typography as="p" className={styles.alert_subHeading}>
              Diese Datei wird ins Archiv kopiert. Sobald sie veraltet ist, kann der Broker sie über
              den Mülleimer aus der Unterlagenliste entfernen.
            </Typography>
          </div>
        </div> */}

        <Grid container spacing={2} mb={2}>
          <Grid item xs={12}>
            <Box>
              <Typography variant="subtitle2" mb={1}>
                Empfänger auswählen
              </Typography>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={formik.values.recipients.includes(
                      customerDetails?.firstApplicant?.profileId
                    )}
                    onChange={() => toggleRecipient(customerDetails?.firstApplicant?.profileId)}
                  />
                }
                label={`${customerDetails?.firstApplicant?.firstName} ${customerDetails?.firstApplicant?.lastName}`}
              />

              {customerDetails?.secondApplicant?.profileId && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formik.values.recipients.includes(
                        customerDetails?.secondApplicant?.profileId
                      )}
                      onChange={() => toggleRecipient(customerDetails?.secondApplicant?.profileId)}
                    />
                  }
                  label={`${customerDetails?.secondApplicant?.firstName} ${customerDetails?.secondApplicant?.lastName}`}
                />
              )}

              <FormHelperText error>
                {formik.touched.recipients && formik.errors.recipients}
              </FormHelperText>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <Typography className={styles.label}>Dokumenttyp (blaudirekt)</Typography>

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
      <Box className={styles.footer}>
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
