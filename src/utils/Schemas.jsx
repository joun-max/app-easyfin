import * as yup from 'yup';

export const FormInitialstate = {
  applicant: {
    refId: '',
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
  firstName: yup.string().required('Field is required'),
  lastName: yup.string().required('Field is required'),
  phone: yup.string().required('Field is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  doFillLoan: yup.boolean(),
  nationality: yup.string().required('Field is required'),
  residencyStatus: yup.string().when('nationality', {
    is: true,
    then: yup.string().required('Field is required')
  }),
  monthlyIncome: yup.number().required('Field is required').typeError('Only numbers are allowed'),
  employmentStatus: yup.string().required('Field is required'),
  applyingAlone: yup.string().when('doFillLoan', (showFinance, schema) => {
    if (showFinance) return schema.required('Field is required');
    return schema;
  }),
  financingType: yup.string().when('doFillLoan', (showFinance, schema) => {
    if (showFinance) return schema.required('Field is required');
    return schema;
  }),
  // purchasePrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // maxDownPayment: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  zip: yup.number().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required('Field is required');
    return schema;
  }),
  city: yup.string().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required('Field is required');
    return schema;
  })
  // capitalRaisingPrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // constructionCost: yup.number().when('financingType', (showFinance, schema) => {
  //   console.log(showFinance);
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // currentPropertyValue: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // modernizationCost: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // refinanceAmount: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // })
});

export const createLoanSchema = yup.object({
  customer: yup.string().required('Field is required'),
  applyingAlone: yup.string().required('Field is required'),
  financingType: yup.string().required('Field is required'),
  // purchasePrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // maxDownPayment: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  zip: yup.number().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required('Field is required');
    return schema;
  }),
  city: yup.string().when('financingType', (showFinance, schema) => {
    if (showFinance) return schema.required('Field is required');
    return schema;
  })
  // capitalRaisingPrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // constructionCost: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // currentPropertyValue: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // modernizationCost: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // landOwned: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // landValue: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // landPurchasePrice: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // }),
  // refinanceAmount: yup.number().when('financingType', (showFinance, schema) => {
  //   if (showFinance) return schema.required('Field is required');
  //   return schema;
  // })
});

export const applicantOneSchema = yup.object({
  personData: yup.object({
    person: yup.object({
      gender: yup.string().required('Feild is required'),
      firstName: yup.string().required('Feild is required'),
      lastName: yup.string().required('Feild is required')
    })
  })
});

export const childrenSchema = yup.object({
  name: yup.string().required('Feild is required'),
  dateOfBirth: yup.string().required('Feild is required')
});
