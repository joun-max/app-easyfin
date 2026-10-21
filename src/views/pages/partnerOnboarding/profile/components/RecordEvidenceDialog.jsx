import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Grid,
  Typography,
  TextField,
  MenuItem,
  Button,
  IconButton,
  CircularProgress,
  Stack,
  FormLabel
} from '@mui/material';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { UploadFile, Close } from '@mui/icons-material';
import configs from '@/configs/config';
import { toast } from 'react-toastify';
import { permitRecordCertificateApi } from 'MyProject/src/services/api/private/profile';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { ERLAUBNIS_KATALOG } from '@/utils/erlaubnisKatalog';
const initialRecord = {
  title: '',
  date: '2026-10-09',
  hours: '',
  creditsTo: 'construction-supervisor',
  cycle: '',
  provider: '',
  certificate: null
};

export default function RecordEvidenceDialog({
  open,
  onClose,
  onCapture,
  permit = null,
  profileId,
  cycle
}) {
  const [form, setForm] = useState({
    ...initialRecord,
    date: cycle?.bisJahr,
    cycle: cycle?.zyklus,
    creditsTo: cycle?.erlaubnisKey
  });
  const [errors, setErrors] = useState({});
  const [docLoading, setDocLoading] = useState(false);
  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };
  useEffect(() => {
    setForm({
      ...initialRecord,
      date: cycle?.bisJahr,
      cycle: cycle?.zyklus,
      creditsTo: cycle?.erlaubnisKey
    });
  }, [cycle]);

  // const handleFileChange = (event) => {
  //   const file = event.target.files?.[0];

  //   if (!file) return;

  //   if (file.size > 3 * 1024 * 1024) {
  //     setErrors((prev) => ({
  //       ...prev,
  //       certificate: 'File must be 3 MB or smaller.'
  //     }));
  //     event.target.value = '';
  //     return;
  //   }

  //   updateField('certificate', file);
  //   event.target.value = '';
  // };

  const handleFileChange = async (e, document) => {
    const file = e?.target?.files?.[0];
    setDocLoading(true);
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    try {
      if (file.size > configs.maxFileSizeInKB) {
        setErrors((prev) => ({
          ...prev,
          certificate: `File size exceeds ${configs.maxFileSizeInKB} MB.`
        }));
        toast.error(`File size exceeds ${configs.maxFileSizeInKB} MB.`);
        return;
      }
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          certificate: 'Invalid file type. Only JPEG, PNG, JPG, WEBP and PDF files are allowed.'
        }));
        toast.error('Invalid file type. Only JPEG, PNG, JPG, WEBP and PDF files are allowed.');
        return;
      }

      const key = `media/partner/permit`;

      const contentType = file.type;

      const type = 'PERMITS_DOCUMENT';

      const resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (!resUrl || !resUrl.success || !resUrl.data) {
        toast.error('Failed to get AWS signed URL');
        return;
      }

      const upload = await uploadViaSignedUrl({
        file,
        contentType,
        url: resUrl.data.signedUrl
      });

      if (!upload || upload.status !== 200) {
        toast.error('Failed to upload document');
        return;
      }

      const response = await permitRecordCertificateApi(profileId, {
        // documentKey: document.key,
        name: file.name,
        path: resUrl.data.key,
        fileSize: file.size,
        fileType: file.type
      });

      if (response?.success) {
        updateField('certificate', response.data.file);

        toast.success(`uploaded successfully`);
      } else {
        toast.error(response?.message || 'Failed to save document');
      }
    } catch (error) {
      console.error('Permit document upload error:', error);

      toast.error(error?.message || 'Failed to upload document');
    } finally {
      setDocLoading(false);

      if (e?.target) {
        e.target.value = '';
      }
    }
  };

  const handleSubmit = () => {
    const nextErrors = {};
    const hours = Number(form.hours);

    if (!form.title.trim()) {
      nextErrors.title = 'Ein Titel ist erforderlich.';
    }

    if (!form.date) {
      nextErrors.date = 'Das Datum ist erforderlich.';
    }

    if (!form.hours || !Number.isFinite(hours) || hours <= 0 || hours > 200) {
      nextErrors.hours = 'Geben Sie einen Wert ein, der größer als 0 und höchstens 200 ist.';
    }

    if (!form.creditsTo) {
      nextErrors.creditsTo = 'Wählen Sie eine Kreditzuweisung aus.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;
    console.log('form', form);
    onCapture({
      ...form,
      title: form.title.trim(),
      hours
    });

    setForm(initialRecord);
    setErrors({});
  };

  const handleClose = () => {
    setForm(initialRecord);
    setErrors({});
    onClose();
  };

  return (
    <MuiDrawer open={open} onClose={handleClose}>
    
      <Stack direction={'column'} height={'100%'}>
        <ModalHeader title={'Weiterbildungsnachweis erfassen'} close={handleClose} />

        <Box sx={{ pt: '8px !important' }}>
          <Box
            component="form"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit();
            }}>
            <Grid container spacing={1.5}>
              <Grid item xs={12}>
                <FormLabel className="form-label required">Titel der Maßnahme</FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  // placeholder="Title of the measure"
                  value={form.title}
                  error={Boolean(errors.title)}
                  helperText={errors.title}
                  onChange={(event) => updateField('title', event.target.value)}
                />
              </Grid>

              <Grid item xs={6}>
                <FormLabel className="form-label">Datum</FormLabel>

                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  value={form.date}
                  error={Boolean(errors.date)}
                  helperText={errors.date || 'Bestimmt den Jahressatz, in den der Nachweis läuft'}
                  onChange={(event) => updateField('date', event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={6}>
                <FormLabel className="form-label required">Stunden</FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  // placeholder="Hours"
                  value={form.hours}
                  error={Boolean(errors.hours)}
                  helperText={errors.hours || 'Mehr als 0 und höchstens 200'}
                  inputProps={{ min: 0.01, max: 200, step: 0.25 }}
                  onChange={(event) => updateField('hours', event.target.value)}
                />
              </Grid>

              <Grid item xs={6}>
                <FormLabel className="form-label required">Rechnet an auf</FormLabel>
                <TextField
                  select
                  fullWidth
                  size="small"
                  // label="credits to"
                  value={form.creditsTo}
                  error={Boolean(errors.creditsTo)}
                  helperText={
                    errors.creditsTo ||
                    'Ohne Zuordnung würde der Nachweis jede Erlaubnis gleichzeitig erfüllen'
                  }
                  onChange={(event) => updateField('creditsTo', event.target.value)}>
                  <MenuItem value={permit?.permitKey}>
                    {ERLAUBNIS_KATALOG?.[permit?.permitKey]?.label}
                  </MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={6}>
                <FormLabel className="form-label">Zyklus (optional)</FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Cycle (optional)"
                  value={form.cycle}
                  helperText={'Leer = zählt auf das Jahr des Datums; „2024-2026“ für § 34c'}
                  onChange={(event) => updateField('cycle', event.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <FormLabel className="form-label">Anbieter</FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Provider"
                  value={form.provider}
                  onChange={(event) => updateField('provider', event.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  component="label"
                  variant="outlined"
                  // size="small"
                  disabled={docLoading}
                  startIcon={<UploadFile />}
                  sx={{ textTransform: 'none', fontSize: 12 }}>
                  Zertifikat hochladen {docLoading && <CircularProgress size={15} />}
                  <input
                    hidden
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                  />
                </Button>

                <Typography
                  component="div"
                  fontSize={12}
                  fontWeight={600}
                  color="text.secondary"
                  sx={{ mt: 0.5 }}>
                  {form.certificate
                    ? form.certificate.name
                    : 'Optional — Zertifikat der Maßnahme (PDF/Bild, max. 3 MB)'}
                </Typography>

                {errors.certificate && (
                  <Typography color="error" fontSize={12}>
                    {errors.certificate}
                  </Typography>
                )}
              </Grid>
            </Grid>
          </Box>
        </Box>

        <Box sx={{ mt: 'auto', display: 'flex', justifyContent: 'space-between' }}>
          <Button variant="contained" onClick={handleSubmit} disabled={docLoading}>
            Erfassung
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={handleClose}
            sx={{ textTransform: 'none', fontSize: 12 }}>
            Abbrechen
          </Button>
        </Box>
      </Stack>
    </MuiDrawer>
  );
}
