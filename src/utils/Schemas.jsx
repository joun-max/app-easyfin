import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';

export const FormInitialstate = {
  applicant: {
    referenceId: '',
    personData: {
      person: {
        title: {
          prof: false,
          dr: false
        },
        gender: '',
        firstName: '',
        lastName: ''
      },
      dob: '',
      birthPlace: '',
      nationality: '',
      notEUCitizen: {
        inGermanySince: '',
        residencePermit: {}
      },
      maritalStatus: {}
    },
    livingSituation: {
      residenseSince: '',
      address: {
        street: '',
        houseNo: '',
        plz: '',
        ort: ''
      },
      previousAddress: {
        street: '',
        houseNo: '',
        plz: '',
        ort: ''
      }
    },
    financialData: {
      taxId: '',
      occupation: {},
      monthlyIncome: '',
      otherInfo: {
        grossAnnualIncomeExpected: '',
        prevGrossAnnualIncome: '',
        socialSecurityNumber: ''
      }
    },
    contactInfo: {
      telephone: {
        phonePrefix: '',
        phoneNumber: ''
      },
      email: '',
      additionalInfo: ''
    }
  },
  basicDetails: {
    salutation: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    employmentStatus: '',
    monthlyIncome: '',
    applyingAlone: '',
    nationality: '',
    residencyStatus: 'NIEDERLASSUNGSERLAUBNIS',
    doFillLoan: false,
    source: '',
    advisor: '',
    externalId: '',
    note: '',
    financingType: '',
    purchasePrice: '',
    maxDownPayment: '',
    foundProperty: '',
    propertyType: '',
    zip: '',
    city: '',
    capitalRaisingPrice: '',
    currentPropertyValue: '',
    modernizationCost: '',
    constructionCost: '',
    landOwned: '',
    landValue: '',
    landPurchasePrice: '',
    reaseEstateAgentFee: '',
    refinanceAmount: ''
  },
  createLoan: {
    customer: '',
    applyingAlone: 'yes',
    advisor: '',
    externalId: '',
    note: '',
    financingType: '',
    purchasePrice: '',
    maxDownPayment: '',
    foundProperty: '',
    propertyType: '',
    zip: '',
    city: '',
    capitalRaisingPrice: '',
    currentPropertyValue: '',
    modernizationCost: '',
    constructionCost: '',
    landOwned: '',
    landValue: '',
    landPurchasePrice: '',
    reaseEstateAgentFee: '',
    refinanceAmount: ''
  }
};

export const BasicInfoSchema = yup.object({
  salutation: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  firstName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  lastName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  phone: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  email: yup
    .string()
    .email(<Translations text="ERRORS.INVALID_EMAIL" />)
    .required(<Translations text="ERRORS.EMAIL_REQUIRED" />),
  doFillLoan: yup.boolean(),
  nationality: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  residencyStatus: yup.string().when('nationality', {
    is: true,
    then: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  }),
  monthlyIncome: yup
    .number()
    .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
    .typeError('Only numbers are allowed'),
  employmentStatus: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  applyingAlone: yup.string().when('doFillLoan', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  }),
  financingType: yup.string().when('doFillLoan', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  }),
  // purchasePrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // maxDownPayment: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  zip: yup.number().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  }),
  city: yup.string().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  })
  // capitalRaisingPrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // constructionCost: yup.number().when('financingType', (showFinance, schema) => {
  //   console.log(showFinance);
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // currentPropertyValue: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // modernizationCost: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // refinanceAmount: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // })
});

export const createLoanSchema = yup.object({
  customer: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  applyingAlone: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  financingType: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  advisor: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  // purchasePrice: yup
  //   .number()
  //   .nullable()
  //   .when('financingType', (showFinance, schema) => {
  //     if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //     return schema;
  //   }),
  // constructionCost: yup
  //   .number()
  //   .nullable()
  //   .when('financingType', (showFinance, schema) => {
  //     if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //     return schema;
  //   }),
  // modernizationCost: yup
  //   .number()
  //   .nullable()
  //   .when('financingType', (showFinance, schema) => {
  //     if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //     return schema;
  //   }),
  // maxDownPayment: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  zip: yup.number().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  }),
  city: yup.string().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  })
  // capitalRaisingPrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // constructionCost: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // currentPropertyValue: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // modernizationCost: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // landOwned: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // landValue: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // landPurchasePrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // }),
  // refinanceAmount: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
  //   return schema;
  // })
});

export const projectLoanSchema = yup.object({
  financingType: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),

  zip: yup.number().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  }),
  city: yup.string().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />);
    return schema;
  })

  // })
});

export const applicantOneSchema = yup.object({
  personData: yup.object({
    person: yup.object({
      gender: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
      firstName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
      lastName: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
    })
  })
});

export const childrenSchema = yup.object({
  name: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
  dateOfBirth: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
});
