import React from 'react';
import { Button, CircularProgress, Stack } from '@mui/material';
import { Check } from '@mui/icons-material';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import moment from '@/utils/momentWithLocale';
import * as Yup from 'yup';
import PersonalDataSection from '@/views/pages/partnerOnboarding/profile/PersonalDataSection';
import RepresentativesSection from '@/views/pages/partnerOnboarding/profile/RepresentativesSection';
import TaxBankSection from '@/views/pages/partnerOnboarding/profile/TaxBankSection';
import DigitalSignatureSection from './components/DigitalSignatureSection';
import SocialMediaSection from './components/SocialMediaSection';
import { updatePartnerOnaboardingProfile } from '@/services/api/private';

const createInitialValues = (profileData) => {
  const profile = profileData?.data ?? profileData ?? {};
  const address = profile.officeAddress ?? {};
  const organization = profile.organization ?? {};

  return {
    name: profile?.name_firm || '',

    legalForm: profile.legalForm ?? '',
    birthDate: profile.dob ? moment(profile.dob).format('YYYY-MM-DD') : '',

    phone: profile.firm_number ?? '',

    // Office address
    officeStreet: address.street ?? '',
    officeHouseNumber: address.houseNo ?? '',
    officeZip: address.plz ?? '',
    officeCity: address.ort ?? '',
    officeCountry: address.land ?? 'Deutschland',
    sameBusinessAddress: profile.businessAddress?.street ? false : true,
    samePrivateAddress: profile.privateAddress?.street ? false : true,
    // Business address
    businessStreet: profile.businessAddress?.street ?? '',
    businessHouseNumber: profile.businessAddress?.houseNo ?? '',
    businessZip: profile.businessAddress?.plz ?? '',
    businessCity: profile.businessAddress?.ort ?? '',
    businessCountry: profile.businessAddress?.land ?? 'Deutschland',

    // Private address
    privateStreet: profile.privateAddress?.street ?? '',
    privateHouseNumber: profile.privateAddress?.houseNo ?? '',
    privateZip: profile.privateAddress?.plz ?? '',
    privateCity: profile.privateAddress?.ort ?? '',
    privateCountry: profile.privateAddress?.land ?? 'Deutschland',

    documentType: profile.idType ?? '',
    contractType: profile.contractType ?? '',
    createdAt: profile.contractCreatedAt
      ? moment(profile.contractCreatedAt).format('YYYY-MM-DD')
      : moment(new Date()).format('YYYY-MM-DD'),

    representatives: (profile.representative ?? []).map((representative, index) => ({
      id: representative._id ?? representative.id ?? `representative-${index}`,
      name: representative.name ?? '',
      position: representative.position ?? '',
      birthDate: representative.dob ?? '',
      email: representative.email ?? '',
      mobile: representative.phone ?? ''
    })),

    taxId: profile.taxId ?? '',
    taxNumber: profile.taxNumber ?? profile.taxIdentificationNo ?? '',
    vatId: profile.ustId ?? '',
    iban: profile.iban ?? '',
    accountHolder: profile.accountHolderName ?? '',

    // The API returns a Media object, but the form needs its ID.
    digitalSignature: profile.digitalSignature?.id ?? profile.digitalSignature ?? null,

    socialMedia: {
      linkedin: profile.socialMedia?.linkedIn ?? '',
      xing: profile.socialMedia?.xing ?? '',
      instagram: profile.socialMedia?.instagram ?? '',
      facebook: profile.socialMedia?.facebook ?? '',
      tiktok: profile.socialMedia?.tiktok ?? profile.socialMedia?.ticktok ?? '',
      youtube: profile.socialMedia?.youtube ?? '',
      x: profile.socialMedia?.x ?? '',
      snapchat: profile.socialMedia?.snapchat ?? ''
    }
  };
};

const socialMediaFields = [
  'linkedin',
  'xing',
  'instagram',
  'facebook',
  'tiktok',
  'youtube',
  'x',
  'snapchat'
];

const socialMediaShape = Object.fromEntries(
  socialMediaFields.map((field) => [
    field,
    Yup.string()
      .trim()
      .url('Bitte geben Sie eine gültige URL ein.')
      .nullable()
      .transform((value) => (value === '' ? undefined : value))
  ])
);

const profileValidationSchema = Yup.object({
  socialMedia: Yup.object().shape(socialMediaShape)
});
function ProfileTab({ roleId, profileData }) {
  const formik = useFormik({
    initialValues: createInitialValues(profileData),
    validationSchema: profileValidationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      handleSubmit(values, setSubmitting);
    }
  });

  const handleSubmit = async (values, setSubmitting) => {
    try {
      let res = await updatePartnerOnaboardingProfile(roleId, values);
      if (res && res.success) {
        toast.success('Profil erfolgreich aktualisiert');
      } else {
        toast.error('Das Profil konnte nicht aktualisiert werden');
      }
    } catch (error) {
      toast.error(`Das Profil konnte nicht aktualisiert werden : ${JSON.stringify(error)}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    formik.resetForm();
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <ProfileActions onCancel={handleCancel} loading={formik.isSubmitting} />

      <Stack spacing={3}>
        <PersonalDataSection formik={formik} />
        {!['natuerlich', 'einzelunternehmen', 'gbr'].includes(formik.values.legalForm) && (
          <RepresentativesSection
            representatives={formik.values.representatives}
            onChange={(representatives) => formik.setFieldValue('representatives', representatives)}
          />
        )}

        <TaxBankSection formik={formik} />
      </Stack>
      <Stack spacing={1.5} sx={{ mt: 1.5 }}>
        <DigitalSignatureSection formik={formik} roleId={roleId} profileData={profileData} />

        <SocialMediaSection formik={formik} />
      </Stack>
    </form>
  );
}

function ProfileActions({ onCancel, loading }) {
  return (
    <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mb: 2 }}>
      <Button
        size="small"
        variant="outlined"
        onClick={onCancel}
        disabled={loading}
        sx={{ textTransform: 'none', fontSize: 15, px: 2 }}>
        Abbrechen
      </Button>

      <Button
        size="small"
        variant="contained"
        startIcon={loading ? <CircularProgress size={15} color="inherit" /> : <Check />}
        type="submit"
        disabled={loading}
        sx={{ textTransform: 'none', fontSize: 15, px: 2 }}>
        Speichern
      </Button>
    </Stack>
  );
}

export default ProfileTab;
