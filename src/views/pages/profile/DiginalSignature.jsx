import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';

import DrawIcon from '@mui/icons-material/Draw';

import Translations from '@/layouts/components/Translations';
import configs from '@/configs/config';
import { toast } from 'react-toastify';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { saveBasicInfo } from '@/services/api/private/profile';

function DiginalSignature({ profileData, user, onUploadSignature }) {
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [signetureLoading, setSignetureLoading] = useState(false);
  const [digitalSigneture, setDigitalSigneture] = useState(
    profileData?.digitalSignature?.viewUrl || null
  );

  useEffect(() => {
    setSignetureLoading(true);
    setDigitalSigneture(profileData?.digitalSignature?.viewUrl || null);
    setTimeout(() => {
      setSignetureLoading(false);
    }, 3000);
  }, [profileData?.digitalSignature?.viewUrl]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  const handleProfilePicture = async (e) => {
    debugger;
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
          let res = await saveBasicInfo(user.roleId, {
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
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        mt: 0.5
      }}>
      <Box
        sx={{
          width: 320,
          height: 120,
          border: '1px dashed #ff9800',
          borderRadius: 1,

          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',

          backgroundImage: `
              linear-gradient(45deg, #f1f1f1 25%, transparent 25%),
              linear-gradient(-45deg, #f1f1f1 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, #f1f1f1 75%),
              linear-gradient(-45deg, transparent 75%, #f1f1f1 75%)
            `,
          backgroundSize: '16px 16px',
          backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0'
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

      <>
        <input
          ref={fileInputRef}
          type="file"
          id="profilePic"
          style={{ display: 'none' }}
          onChange={handleProfilePicture}
        />

        <Button
          variant="contained"
          startIcon={<DrawIcon />}
          onClick={handleUploadClick}
          sx={{
            textTransform: 'none',
            boxShadow: 'none'
          }}>
          <Translations text="PARTNER.UPLOAD_SIGNATURE" />
        </Button>
      </>
    </Box>
  );
}

export default DiginalSignature;
