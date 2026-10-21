import { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { saveBasicInfo } from '@/services/api/private/profile';
import configs from '@/configs/config';
import { toast } from 'react-toastify';
import Translations from '@/layouts/components/Translations';

export default function DigitalSignatureSection({ formik, roleId, profileData }) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const signature = formik.values.digitalSignature;
  const [signetureLoading, setSignetureLoading] = useState(false);
  const [digitalSigneture, setDigitalSigneture] = useState(null);

  useEffect(() => {
    setSignetureLoading(true);
    setDigitalSigneture(profileData?.digitalSignature?.viewUrl || null);
    setTimeout(() => {
      setSignetureLoading(false);
    }, 3000);
  }, [profileData]);

  useEffect(() => {
    if (!(signature instanceof File)) {
      setPreviewUrl(typeof signature === 'string' ? signature : '');
      return;
    }

    const url = URL.createObjectURL(signature);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [signature]);

  const handleUpload = async (e) => {
    e.preventDefault();
    const file = e.target.files[0];

    if (!file) {
      toast.error('Please select a file');
      return;
    }

    // Check file type (mime type)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Only JPEG, PNG, and jpg files are allowed.');
      return;
    }

    // Check file size (max 2MB for example)

    if (file.size > configs.maxFileSizeInKB) {
      toast.error(`File size exceeds ${configs.maxFileSizeInKB} MB.`);
      return;
    }
    try {
      setLoading(true);

      let key = `media/avatars/${Date.now().toString()}`;
      let contentType = file?.type;
      let type = 'DIGITAL_SIGNATURE';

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
          let res = await saveBasicInfo(roleId, {
            digitalSignature: {
              name: file.name,
              path: resUrl?.data?.key,
              fileSize: file.size,
              fileType: file?.type
            }
          });
          if (res && res?.success) {
            if (res?.data?.file?.viewUrl) {
              setDigitalSigneture(resUrl?.fileUrl);
            }
            toast.success('Signature uploaded successfully', {
              position: toast.POSITION.BOTTOM_LEFT
            });
            setLoading(false);
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }

      setLoading(false);
    } catch (err) {
      if (err.response && err.response.status === 500) {
        // Server error
        toast.error('Server error occurred', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.message === 'Network Error') {
        // Network error handling
        toast.error('Network error, please check your connection', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else if (err.code === 'ECONNABORTED') {
        // Timeout error
        toast.error('Request timed out', {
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
    } finally {
      setLoading(false);
    }
    e.target.value = '';
  };

  return (
    <Paper
      elevation={1}
      sx={{
        my: 3,
        p: 3,
        borderRadius: 1,
        backgroundColor: '#fff'
      }}>
      <Typography fontWeight={600} fontSize={16}>
        Digitale Unterschrift
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          lineHeight: 1.15,
          mb: 4
        }}>
        Wird automatisch unter Kündigungsschreiben (Vertrag → „Kündigung erstellen“) und unter dem
        Maklermandat eingesetzt. Foto oder Scan genügt: dunkle Tinte auf weißem Papier, der
        Hintergrund wird freigestellt.
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', sm: 'center' }}>
        {/* Signature preview */}
        <Box
          sx={{
            width: { xs: '100%', sm: 320 },
            height: 120,
            flexShrink: 0,
            border: '1px dashed #ffb74d',
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            backgroundColor: '#fff',
            backgroundImage: `
              linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
              linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
              linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)
            `,
            backgroundSize: '16px 16px',
            backgroundPosition: `
              0 0, 0 8px, 8px -8px, -8px 0px
            `
          }}>
          {signetureLoading && (
            <Stack direction={'column'} justifyContent={'center'} alignItems={'center'}>
              <CircularProgress />
            </Stack>
          )}
          {!digitalSigneture && !signetureLoading && (
            <Typography color="text.secondary">
              <Translations text="PARTNER.NO_SIGNATURE" />
            </Typography>
          )}
          {digitalSigneture && !signetureLoading && (
            <img
              src={digitalSigneture}
              alt="Digital Signature"
              style={{ maxWidth: '100%', maxHeight: '100%' }}
            />
          )}
        </Box>

        {/* Actions */}
        <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
          <Button
            variant="contained"
            size="small"
            startIcon={<UploadFileOutlinedIcon />}
            onClick={() => document.getElementById('digital-signature-upload')?.click()}
            sx={{ textTransform: 'none' }}>
            Unterschrift hochladen
          </Button>

          <input
            id="digital-signature-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={handleUpload}
          />
        </Stack>
      </Stack>

      {formik.errors.digitalSignature && (
        <Typography color="error" variant="caption" display="block" sx={{ mt: 0.5 }}>
          {formik.errors.digitalSignature}
        </Typography>
      )}
    </Paper>
  );
}
