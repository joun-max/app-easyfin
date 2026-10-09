import React, { useEffect } from 'react';
import SocialMediaSection from './partnerDetails/ProDetails/PartnerForm/sections/SocialMediaSection';
import { Formik, Form } from 'formik';
import { Button } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import Translations from '@/layouts/components/Translations';
import { saveBasicInfo } from '@/services/api/private/profile';
import * as Yup from 'yup';

function SocialMedia({ profileData, user }) {
  const validation = Yup.object({
    socialMedia: Yup.object({
      linkedin: Yup.string().url('Invalid URL'),
      xing: Yup.string().url('Invalid URL'),
      instagram: Yup.string().url('Invalid URL'),
      facebook: Yup.string().url('Invalid URL'),
      tiktok: Yup.string().url('Invalid URL'),
      youtube: Yup.string().url('Invalid URL'),
      twitter: Yup.string().url('Invalid URL'),
      snapchat: Yup.string().url('Invalid URL')
    })
  });

  const handleSubmit = async (values, actions) => {
    try {
      let res = await saveBasicInfo(user.roleId, values);

      if (res && res.success) {
        toast.success('Successfully updated social media information');
        actions.setSubmitting(false);
      } else {
        toast.error('Failed to update social media information');
      }

      actions.setSubmitting(false);
    } catch (error) {
      actions.setSubmitting(false);
    }
  };

  const initialData = {
    socialMedia: {
      linkedin: profileData?.socialMedia?.linkedin,
      xing: profileData?.socialMedia?.xing,
      instagram: profileData?.socialMedia?.instagram,
      facebook: profileData?.socialMedia?.facebook,
      tiktok: profileData?.socialMedia?.tiktok,
      youtube: profileData?.socialMedia?.youtube,
      twitter: profileData?.socialMedia?.youtube,
      snapchat: profileData?.socialMedia?.snapchat
    }
  };

  return (
    <Formik
      initialValues={initialData}
      validationSchema={validation}
      onSubmit={handleSubmit}
      enableReinitialize>
      {({ isSubmitting }) => (
        <Form>
          <SocialMediaSection profileData={profileData} user={user} />

          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{
              textTransform: 'none',
              boxShadow: 'none'
            }}>
            <Translations text="COMMON.SUBMIT" />
          </Button>
        </Form>
      )}
    </Formik>
  );
}

export default SocialMedia;
