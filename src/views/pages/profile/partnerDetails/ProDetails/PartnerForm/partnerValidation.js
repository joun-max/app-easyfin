import * as Yup from 'yup';

export const partnerValidationSchema = Yup.object({
  name: Yup.string().required('Required'),

  legalForm: Yup.string().required('Required'),

  birthDate: Yup.date().nullable(),

  phone: Yup.string(),

  street: Yup.string(),

  houseNumber: Yup.string(),

  postalCode: Yup.string(),

  city: Yup.string(),

  country: Yup.string(),

  idType: Yup.string(),

  contractType: Yup.string(),

  createdAt: Yup.date().required('Required'),

  representatives: Yup.array().of(
    Yup.object({
      name: Yup.string(),

      position: Yup.string(),

      birthDate: Yup.date().nullable(),

      email: Yup.string().email('Invalid email'),

      mobile: Yup.string()
    })
  ),

  taxIdentificationNumber: Yup.string(),

  taxNumber: Yup.string(),

  vatId: Yup.string(),

  iban: Yup.string(),

  accountHolder: Yup.string(),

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
